import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Reader, briefEvents } from '../src/inference.ts'
import { briefMoments, pickExemplars, readMoments } from '../src/moments.ts'
import { referenceTool } from '../src/tools.ts'
import { agentOf, type FakeRequest } from './fake-deepseek.ts'
import { BOOK, withFake } from './helpers.ts'

const text = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')
const index = { hash: 'x', words: 800, kinds: [{ name: 'talk', description: '' }, { name: 'travel', description: '' }], tags: [['talk'], ['travel'], ['talk'], ['travel'], ['talk']] }

test('a brief names its kinds of moment and its events; exemplars come from those kinds first', () => {
  const brief = '# Brief: ch01/s01\n\n## Events\n1. One.\n2) Two.\n\n## Moments\n- travel, then talk\n\n## Lore\n'
  assert.deepEqual(briefEvents(brief), ['One.', 'Two.'])
  assert.deepEqual(briefEvents('## Beats\n1. Old.\n'), ['Old.'])
  assert.deepEqual(briefMoments(brief, index), ['travel', 'talk'])
  const passages = Array.from({ length: 5 }, (_, i) => `passage ${i} ` + 'word '.repeat(98))
  const got = pickExemplars(index, passages, ['travel'], 200)
  assert.deepEqual(got.map((g) => g.kind), ['travel', 'travel'])
  // Different scenes see different passages of a kind.
  assert.notDeepEqual(pickExemplars(index, passages, ['talk'], 100, 1).map((g) => g.n), pickExemplars(index, passages, ['talk'], 100, 0).map((g) => g.n))
})

test('search_reference returns paragraphs as facts, cut short', () => {
  const tool = referenceTool({ name: 'book', text: 'The cat is called Nasuno.\n\nNothing here.', full: '', maxSharedRun: 8 })
  assert.match(tool.run({ pattern: 'nasuno' }), /called Nasuno/)
  assert.equal(tool.run({ pattern: 'dragon' }), 'No matches.')
})

test('with passages, the reference is indexed once by kind of moment; the scene is written in parts, with exemplars next to the task', async (t) => {
  const env = await withFake(t)
  env.lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  env.lib.createProfile('style', { reference: 'book' } as never)
  env.lib.updateProfile('style', { settings: { referenceForWriter: 'passages', inference: { passageWords: 30, partWords: 100, sceneWords: 300 } } }, 'setup')
  env.lib.createWork('tale', { parents: ['style'] })
  const r = new Reader(env.lib, 'tale', env.host('works/tale'))
  await r.continue()
  const ref = env.lib.reference('book')
  assert.ok(readMoments(env.lib, ref, 30), 'the index is kept with the reference')
  const planner = text(env.fake.of('planner')[0])
  assert.match(planner, /Kinds of moment, for "## Moments"[\s\S]*- talk: two people talk about something that matters/)
  const writers = env.fake.of('writer')
  assert.ok(writers.length >= 3, 'three parts')
  const first = text(writers[0])
  assert.match(first, /Write part 1 of 3 of scene ch01\/s01, about 100 words\.\nThis part covers event 1 of the brief's 3/)
  assert.match(first, /<reference source="book passage \d+ \((talk|travel)\)">/)
  // The author's passages come after the brief, right before the task.
  assert.ok(first.indexOf('<reference') > first.indexOf('<brief'))
  assert.ok(first.indexOf('<reference') < first.indexOf('<task>'))
  assert.match(text(writers.at(-1)!), /<so-far source="where this scene stands">/)
  assert.match(text(writers.at(-1)!), /End the scene in this part\./)
  // The reference is only a source of style unless the work is set in its world: no fact search.
  assert.ok(!env.fake.of('planner').some((q) => (q.tools ?? []).some((x) => x.function.name === 'search_reference')))
  env.lib.updateProfile('works/tale', { settings: { referenceWorld: true } }, 'fanfic')
  await r.continue()
  assert.ok(env.fake.of('planner').some((q) => (q.tools ?? []).some((x) => x.function.name === 'search_reference')))
  assert.equal(env.fake.of('scene-setter').length > 0 && env.fake.of('scene-setter').every((q) => agentOf(q) === 'scene-setter'), true)
})

test('lore named only under "Must not" is left out; tool calls are logged with the packet', async (t) => {
  const env = await withFake(t)
  env.lib.createProfile('style')
  env.lib.createWork('tale', { parents: ['style'] })
  const r = new Reader(env.lib, 'tale', env.host('works/tale'))
  r.story.write('state/characters/teo-ruiz.md', '# Teo Ruiz\nas of: start\nwhere: the lighthouse\n')
  const brief = '# Brief: ch01/s01\n\n## Events\n1. Mara waits.\n\n## Must not\n- Show Teo.\n'
  assert.ok(!r.lore(brief).some((i) => i.source.includes('teo-ruiz')))
  assert.ok(r.lore(brief.replace('Mara waits', 'Teo waits')).some((i) => i.source.includes('teo-ruiz')))
  await r.continue()
  const { listPackets, readPacket } = await import('../src/run.ts')
  const planner = listPackets(r.logDir).find((p) => p.agent === 'planner')!
  const log = readPacket(r.logDir, planner.file)
  assert.ok(log.tools?.includes('write_brief'))
  assert.ok(log.toolCalls?.some((c) => c.name === 'write_brief' && /Brief written/.test(c.result)))
})

test('Moments takes kind names only; a later part sees which events are done and the last lines, not the scene so far', async () => {
  const { momentFaults } = await import('../src/tools.ts')
  const { soFar } = await import('../src/inference.ts')
  const brief = '# Brief: ch01/s01\n\n## Moments\n- banter\n- quiet reflection (restrained, light)\n\n## Context\n- x\n'
  assert.deepEqual(momentFaults(brief, ['banter', 'quiet reflection']), ['quiet reflection (restrained, light)'])
  assert.deepEqual(momentFaults(brief.replace(' (restrained, light)', ''), ['Banter', 'quiet reflection']), [])
  const text = Array.from({ length: 300 }, (_, i) => `w${i}`).join(' ')
  const s = soFar(text, 1, 3, 6, 60)
  assert.match(s, /Events 1 to 2 of the brief have happened/)
  assert.match(s, /…w240 [\s\S]*w299$/)
  assert.ok(!s.includes('w239 '))
})
