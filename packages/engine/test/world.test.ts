import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lintProject } from '../../core/src/index.ts'
import { OutlineEnded, Reader } from '../src/inference.ts'
import { World, renderChange, renderDiff } from '../src/world.ts'
import { agentOf, curatorReply, type FakeRequest } from './fake-deepseek.ts'
import { BOOK, withFake } from './helpers.ts'

const text = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')

async function work(t: Parameters<typeof withFake>[0], o: Parameters<typeof withFake>[1] = {}, withReference = false) {
  const env = await withFake(t, o)
  if (withReference) env.lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  env.lib.createProfile('style', withReference ? { reference: 'book' } : {})
  env.lib.createWork('tale', { parents: ['style'] })
  return { ...env, r: new Reader(env.lib, 'tale', env.host('works/tale')) }
}

test('a work starts empty; the curator starts it from notes as a diff, and nothing changes before the user accepts', async (t) => {
  const { r, fake } = await work(t)
  assert.equal(r.story.read('outline/book.md'), '')
  assert.equal(r.nextScene(), 'ch01/s01')
  const change = await r.ask({ note: 'A harbor town where a woman cannot count the boats.', start: true })
  assert.deepEqual(change.parts.map((p) => p.target), ['outline/book.md', 'outline/acts/act-1.md', 'state/characters/mara-velez.md', 'state/world/quay.md', 'state/key-facts.md'])
  assert.equal(r.story.read('outline/book.md'), '') // nothing yet
  assert.match(renderChange(change), /\+ # A harbor story/)
  const curator = text(fake.of('curator')[0])
  assert.match(curator, /<note source="the reader">\nA harbor town/)
  assert.match(curator, /name="minors"/) // the fixed item reaches the curator
  assert.doesNotMatch(curator, /<reference/) // not asked to read a reference
  r.accept(change.id, [1, 2, 3, 4])
  assert.equal(r.world.pending()[0].parts.filter((p) => p.state === 'pending').length, 1) // per file
  r.world.reject(change.id)
  assert.equal(r.world.pending().length, 0)
  // Accepted facts are the user's; the outline is not state, so it is not marked.
  assert.match(r.story.read('state/characters/mara-velez.md'), /^where: the quay \[user\]$/m)
  assert.match(r.story.read('state/characters/mara-velez.md'), /^as of: start$/m)
  assert.doesNotMatch(r.story.read('outline/book.md'), /\[user\]/)
  assert.equal(r.nextScene(), 'ch01/s01')
  assert.deepEqual(lintProject(r.story).filter((i) => i.severity === 'error'), [])
  // The next scene uses it: the planner sees the outline it accepted.
  const { scene } = await r.continue()
  assert.equal(scene, 'ch01/s01')
  assert.match(text(fake.of('planner')[0]), /Mara cannot count the boats/)
  assert.match(text(fake.of('planner')[0]), /### s01 Scene 1  @Mara-Velez ~quay/)
})

test('undo puts back everything one accepted change did, profile included', async (t) => {
  const { r, lib } = await work(t)
  const start = await r.ask({ note: 'Start.', start: true })
  r.accept(start.id)
  const style = await r.ask({ note: 'Every scene should end quietly.' })
  assert.deepEqual(style.parts.map((p) => [p.kind, p.target]), [['item', 'quiet-endings']])
  r.accept(style.id)
  const item = lib.resolve('works/tale').items.find((i) => i.name === 'quiet-endings')
  assert.ok(item?.untested && item.from === 'works/tale')
  assert.match(r.world.undo(), /c0002/)
  assert.ok(!lib.resolve('works/tale').items.some((i) => i.name === 'quiet-endings'))
  assert.equal(r.world.change(style.id).parts[0].state, 'pending') // it can be accepted again
  r.world.undo()
  assert.equal(r.story.readOr('state/characters/mara-velez.md'), '')
  assert.equal(r.story.read('outline/book.md'), '')
  assert.throws(() => r.world.undo(), /nothing to undo/)
})

test('code checks the curator: every tag needs its file, settings come from an allowed list, the reference gives facts not prose', async (t) => {
  let n = 0
  const reply = (q: FakeRequest) => {
    if (agentOf(q) !== 'curator') return undefined
    const turn = q.messages.filter((m) => m.role === 'tool').length
    const first = q.messages.every((m) => !(m.content ?? '').includes('Your last answer could not be used'))
    if (first) {
      // First attempt: an act whose tag has no file, a forbidden setting and a copied line.
      return [
        { name: 'write_outline', args: { path: 'outline/acts/act-1.md', content: '## ch01 A\n### s01 B  @Teo ~quay\n- Beat.' } },
        { name: 'propose_setting', args: { path: 'limits.maxCalls', value: 999 } },
        { name: 'propose_setting', args: { path: 'inference.sceneWords', value: 900 } },
        { name: 'write_state', args: { path: 'state/world/quay.md', content: '# Quay\nas of: start\nThe lighthouse keeper brought bread and bad news, and set both on the table.' } },
        'Done.',
      ][turn]
    }
    n++
    return [{ name: 'write_state', args: { path: 'state/characters/teo.md', content: '# Teo\nas of: start\nwhere: the quay' } }, { name: 'write_state', args: { path: 'state/world/quay.md', content: '# Quay\nas of: start\nWet stone.' } }, 'Done.'][turn - 0] ?? 'Done.'
  }
  const { r, fake } = await work(t, { reply }, true)
  const change = await r.ask({ note: 'Teo works the quay.' })
  const tools = fake.of('curator').flatMap((q) => q.messages.filter((m) => m.role === 'tool').map((m) => m.content ?? '')).join('\n')
  assert.match(tools, /may not change "limits.maxCalls"/)
  assert.match(tools, /copies the reference's prose/)
  assert.ok(n > 0)
  assert.match(text(fake.of('curator').at(-1)!), /tags a scene with state\/characters\/teo.md, which does not exist/)
  assert.deepEqual(change.parts.map((p) => p.target).sort(), ['inference.sceneWords', 'outline/acts/act-1.md', 'state/characters/teo.md', 'state/world/quay.md'])
  r.accept(change.id)
  assert.equal(r.context().settings.inference.sceneWords, 900)
})

test('a style complaint with a highlighted passage becomes a proposed rule', async (t) => {
  const { r, fake } = await work(t)
  r.accept((await r.ask({ note: 'Start.', start: true })).id)
  const { scene, take } = await r.continue()
  r.keep(scene, take.n)
  await r.background
  const c = await r.ask({ note: 'Too many dialogue tags here.', selection: { scene, text: 'said Rin' } })
  assert.match(text(fake.of('curator').at(-1)!), /<selection source="highlighted in ch01\/s01">\nsaid Rin/)
  assert.equal(c.parts[0].kind, 'item')
})

test('accepting a world change checks the scenes that mention it again, and flags conflicts; nothing is rewritten', async (t) => {
  const reply = (q: FakeRequest) => {
    if (agentOf(q) !== 'record keeper' || !text(q).includes('just changed by the reader')) return undefined
    return q.messages.some((m) => m.role === 'tool') ? 'Done.' : { name: 'flag', args: { anchor: 'Haruki sneezed', contradicts: 'state/characters/mara-velez.md where' } }
  }
  const { r } = await work(t, { reply: (q) => reply(q) ?? (agentOf(q) === 'writer' ? 'Mara counted. Haruki sneezed.' : undefined) })
  r.accept((await r.ask({ note: 'Start.', start: true })).id)
  const { scene, take } = await r.continue()
  r.keep(scene, take.n)
  await r.background
  const before = r.story.sceneText(scene)
  const w = new World(r.lib, 'tale')
  const c = w.propose('curator', 'Mara is at the lighthouse.', [{ kind: 'file', target: 'state/characters/mara-velez.md', content: r.story.read('state/characters/mara-velez.md').replace(/where: .*/, 'where: the lighthouse'), previous: r.story.read('state/characters/mara-velez.md') }], '')
  r.accept(c.id)
  await r.background
  assert.ok(r.flags().some((f) => f.scene === scene && /now conflicts with the changed state/.test(f.what)))
  assert.equal(r.story.sceneText(scene), before)
})

test('chapters break where the outline says; when it runs out, Continue stops and the curator proposes the next act', async (t) => {
  const { r, fake } = await work(t, { reply: (q) => (agentOf(q) === 'curator' ? curatorReply(q, 2) : undefined) })
  r.accept((await r.ask({ note: 'Start.', start: true })).id)
  const curatorCalls = fake.of('curator').length
  assert.deepEqual(await r.writeChapter({}), ['ch01/s01', 'ch01/s02'])
  assert.equal(r.nextScene(), undefined)
  await assert.rejects(r.continue(), OutlineEnded)
  assert.equal(fake.of('curator').length, curatorCalls) // a finished chapter asks for no next act
  // Unattended without permission to accept: it proposes the next act and stops.
  assert.deepEqual(await r.writeChapter({}), [])
  const [act] = r.world.pending()
  assert.deepEqual(act.parts.map((p) => p.target), ['outline/acts/act-2.md'])
  assert.match(text(fake.of('curator').at(-1)!), /outline has run out after ch01\/s02/)
  r.accept(act.id)
  assert.equal(r.nextScene(), 'ch02/s01')
  assert.deepEqual(await r.writeChapter({}), ['ch02/s01', 'ch02/s02', 'ch02/s03'])
  assert.deepEqual(r.chapters().map((c) => c.chapter), ['ch01', 'ch02'])
  // Starting a chapter early skips the rest of this one in the outline.
  assert.equal(r.nextScene(true), 'ch03/s01')
})

test('a direction that reads like lasting lore is flagged, never stored', async (t) => {
  const { r } = await work(t, { reply: (q) => (agentOf(q) === 'planner' && q.messages.some((m) => m.role === 'tool') ? 'Lasting: Mara is afraid of the sea.' : undefined) })
  await r.continue({ direction: 'Mara has always been afraid of the sea.' })
  assert.ok(r.flags().some((f) => /reads like lasting lore.*afraid of the sea/.test(f.what)))
  assert.equal(r.story.readOr('state/characters/mara-velez.md'), '')
})

test('a diff shows what is added and removed', () => {
  assert.equal(renderDiff('a\nb\nc', 'a\nc\nd'), '  a\n- b\n  c\n+ d')
  assert.equal(renderDiff('', 'x'), '+ x')
})

test('accepting facts after a later scene is kept sees that scene: the world reads the same story as the reader', async (t) => {
  const { r } = await work(t)
  r.accept((await r.ask({ note: 'Start.', start: true })).id)
  const file = 'state/characters/mara-velez.md'
  const keepAndAccept = (scene: string) => {
    r.story.write(`manuscript/${scene}.md`, `Scene ${scene}.\n`)
    r.story.write('manuscript/order.md', r.story.readOr('manuscript/order.md').trimEnd() + `\n- ${scene}\n`)
    const previous = r.story.read(file)
    const content = previous.replace(/^as of: .*$/m, `as of: ${scene}`).replace(/^where: .*$/m, `where: the quay, after ${scene}`)
    const change = r.world.propose('record-keeper', `state after ${scene}`, [{ kind: 'file', target: file, content, previous }], 'test')
    r.world.accept(change.id)
  }
  for (const scene of ['ch01/s01', 'ch01/s02', 'ch01/s03']) keepAndAccept(scene)
  assert.match(r.story.read(file), /^as of: ch01\/s03$/m)
})
