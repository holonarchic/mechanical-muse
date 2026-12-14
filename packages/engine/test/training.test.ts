import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Trainer, optimize } from '../src/training.ts'
import { agentOf, type FakeRequest } from './fake-deepseek.ts'
import { BOOK, withFake } from './helpers.ts'

const text = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')
const CHAPTER_1 = 'rain came down on the old harbor town'
const CHAPTER_2 = 'lighthouse keeper brought bread'

async function trainer(t: Parameters<typeof withFake>[0], o: Parameters<typeof withFake>[1] = {}) {
  const env = await withFake(t, o)
  env.lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  env.lib.createProfile('style', { reference: 'book' })
  return { ...env, tr: new Trainer(env.lib, 'style', env.host('style')) }
}

test('scene prompts: mostly far from the reference, one near', async (t) => {
  const { tr } = await trainer(t)
  await tr.makePrompts()
  const p = tr.session().prompts
  assert.equal(p.length, 9)
  assert.deepEqual(p.map((x) => x.variation), [...Array(8).fill('far'), 'near'])
  assert.deepEqual(await tr.makePrompts(), [])
})

test('a steered round: drafts, comments on highlighted text, proposed edits, a redo, and a blind choice', async (t) => {
  const { tr, fake, lib } = await trainer(t)
  await tr.makePrompts()
  let r = await tr.startRound('steered')
  assert.equal(r.scenes.length, 3)
  assert.throws(() => tr.comment(r.n, { scene: r.scenes[0], quote: 'not in the draft', text: 'x' }), /not in the draft/)
  tr.comment(r.n, { scene: r.scenes[0], quote: 'said Rin', text: 'Too many tags.' })
  r = await tr.propose(r.n)
  assert.equal(r.state, 'proposed')
  assert.deepEqual(r.proposals.map((e) => e.name), ['dialogue-tags'])
  const evaluator = text(fake.of('evaluator').at(-1)!)
  assert.match(evaluator, /<comments[^>]*>\n- p0\d "said Rin": Too many tags\./)
  assert.match(evaluator, /no rules yet/)
  r = await tr.approve(r.n)
  assert.equal(r.state, 'compare')
  const redo = fake.of('writer').at(-1)!
  assert.match(text(redo), /name="dialogue-tags"/)
  assert.match(text(redo), /<notes[^>]*>\nCut the tags\./)
  for (const id of r.scenes) r = tr.pick(r.n, id, r.shownFirst[id] === 'after' ? 'A' : 'B')
  assert.deepEqual([r.state, r.result], ['done', 'kept'])
  assert.ok(lib.resolve('style').items.some((i) => i.name === 'dialogue-tags' && i.from === 'style'))
  assert.match(lib.history('style').at(-1)!.what, /round 1: set dialogue-tags/)
  // Every draft is kept.
  for (const id of r.scenes) assert.ok(tr.draft(r.n, id, 'before') && tr.draft(r.n, id, 'after'))
  // The writer never saw the reference; the evaluator never saw the benchmark chapter.
  assert.ok(fake.of('writer').every((q) => !text(q).includes('<reference')))
  assert.ok(fake.requests.every((q) => !text(q).includes(CHAPTER_1)))
  assert.ok(fake.of('evaluator').some((q) => text(q).includes(CHAPTER_2)))
})

test('steered: the evaluator may ask; preferring the old drafts drops the edit', async (t) => {
  let asked = false
  const { tr, lib } = await trainer(t, { reply: (r) => (agentOf(r) === 'evaluator' && !asked ? ((asked = true), '{"question": "Which tags do you mean?", "edits": []}') : undefined) })
  tr.addPrompt('A woman returns a library book forty years late.')
  let r = await tr.startRound('steered')
  tr.comment(r.n, { scene: r.scenes[0], quote: '', text: 'The tags.' })
  r = await tr.propose(r.n)
  assert.deepEqual([r.state, r.question], ['question', 'Which tags do you mean?'])
  r = await tr.answer(r.n, 'Said, mostly.')
  assert.equal(r.state, 'proposed')
  r = await tr.approve(r.n)
  r = tr.pick(r.n, r.scenes[0], r.shownFirst[r.scenes[0]] === 'before' ? 'A' : 'B')
  assert.equal(r.result, 'dropped')
  assert.ok(!lib.resolve('style').items.some((i) => i.name === 'dialogue-tags'))
})

test('automatic training: comparison in both orders; it stops when two rounds in a row win nothing', async (t) => {
  const { tr, fake, lib } = await trainer(t)
  const why = await tr.train(5)
  const [r1, r2, r3] = tr.rounds()
  assert.equal(r1.result, 'kept')
  assert.ok(Object.values(r1.votes).every((v) => v.winner === 'after'))
  assert.deepEqual([r2.result, r3.result], ['dropped', 'dropped']) // The same rule again: no better.
  assert.equal(tr.rounds().length, 3)
  assert.equal(why, 'two rounds in a row won nothing')
  // Comparers' answer formats offer every choice, so the example does not hand them a verdict.
  assert.ok(fake.of('comparer').every((q) => text(q).includes('"closer": "A" or "B"')))
  assert.match(text(fake.of('evaluator').at(-1)!), /Round 1: tried set dialogue-tags.*→ kept/)
  assert.ok(lib.resolve('style').items.some((i) => i.name === 'dialogue-tags'))
})

test('automatic training picks up a round that a call limit stopped, without redoing finished steps', async (t) => {
  const { tr, fake, lib, host } = await trainer(t)
  await tr.makePrompts()
  const full = structuredClone(lib.loadProfile('style').settings)
  lib.updateProfile('style', { settings: { ...full, limits: { maxCalls: 6, minutes: 45 } } }, 'small limit')
  await assert.rejects(new Trainer(lib, 'style', host('style')).train(1), /model calls/)
  const stopped = tr.rounds()[0]
  assert.notEqual(stopped.state, 'done')
  const before = Object.fromEntries(stopped.scenes.map((id) => [id, tr.draft(1, id, 'before')]))
  lib.updateProfile('style', { settings: full }, 'limit back')
  await new Trainer(lib, 'style', host('style')).train(1)
  const [r] = tr.rounds()
  assert.equal(tr.rounds().length, 1)
  assert.equal(r.result, 'kept')
  // The drafts made before the stop were kept, not written again.
  for (const id of r.scenes) assert.equal(tr.draft(1, id, 'before'), before[id])
})

test('earning a place: an item that makes no difference is deleted; one that helps stays', async (t) => {
  const { tr, lib } = await trainer(t)
  tr.addPrompt('Two neighbors share one ladder.')
  lib.editProfile('style', [{ op: 'set', name: 'helps', item: { text: 'Be brief.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }], 'add')
  const [kept] = await tr.prune('automatic')
  assert.equal(kept.result, 'dropped') // The removal was dropped: the item stays.
  assert.ok(lib.resolve('style').items.some((i) => i.name === 'helps'))

  const env = await trainer(t, { reply: (r) => (agentOf(r) === 'comparer' ? '{"closer": "A"}' : undefined) })
  env.tr.addPrompt('Two neighbors share one ladder.')
  env.lib.editProfile('style', [{ op: 'set', name: 'idle', item: { text: 'Be brief.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }], 'add')
  const [gone] = await env.tr.prune('automatic')
  assert.equal(gone.result, 'kept')
  assert.ok(!env.lib.resolve('style').items.some((i) => i.name === 'idle'))
})

test('proposed rules may not copy the reference; examples the writer borrows from are taken off', async (t) => {
  const copying = { question: null, faults: [], edits: [{ op: 'set', name: 'x', text: 'Write like: the lighthouse keeper brought bread and bad news, and set both.' }] }
  const { tr, fake } = await trainer(t, { reply: (r) => (agentOf(r) === 'evaluator' ? JSON.stringify(copying) : undefined) })
  tr.addPrompt('A pilot lands in the wrong country.')
  const r = await tr.startRound('automatic')
  await assert.rejects(tr.propose(r.n), /no usable answer.*copies the reference/s)
  assert.match(text(fake.of('evaluator').at(-1)!), /Your last answer could not be used/)

  const after = 'Rin spoke up from beside the open door at last'
  const example = { question: null, faults: [], edits: [{ op: 'set', name: 'tags', text: 'Fewer tags.', examples: [{ before: 'said Rin from the doorway', after }] }] }
  const env = await trainer(t, {
    reply: (q) => {
      if (agentOf(q) === 'evaluator') return JSON.stringify(example)
      if (agentOf(q) === 'writer' && text(q).includes('<example>')) return `${after}, and nothing else happened. Written with: tags.`
      return undefined
    },
  })
  env.tr.addPrompt('A pilot lands in the wrong country.')
  const s = await env.tr.startRound('automatic')
  await env.tr.propose(s.n)
  const done = await env.tr.approve(s.n)
  const tried = done.tried[0]
  assert.ok(tried.op === 'set' && tried.item.examples.length === 0)
})

test('Optimize on demand: a work, untested items first, then edit rounds, until the stop rule or the budget cap', async (t) => {
  const env = await withFake(t)
  env.lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  env.lib.createProfile('style', { reference: 'book' })
  env.lib.createWork('tale', { parents: ['style'] })
  env.lib.story('tale').write('outline/book.md', 'A harbor story where nobody can count the boats.\n')
  env.lib.editProfile('works/tale', [{ op: 'set', name: 'quiet', item: { text: 'End quietly.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [], untested: true } }], 'from the curator')
  const tr = new Trainer(env.lib, 'works/tale', env.host('works/tale'))
  const report = await optimize(tr, { maxRounds: 6, budget: 10 })
  assert.equal(report.rounds[0].kind, 'prune')
  assert.match(report.rounds[0].tried, /quiet/)
  assert.equal(report.rounds[0].result, 'dropped') // the writing was worse without it: it stays
  const quiet = env.lib.resolve('works/tale').items.find((i) => i.name === 'quiet')
  assert.ok(quiet && !quiet.untested) // it has been through a round
  assert.equal(report.rounds[1].kind, 'edit')
  assert.equal(report.stopped, 'two rounds in a row won nothing')
  // The near practice prompt is set in the work's own world; edits go to the work's own profile.
  assert.match(text(env.fake.of('scene-setter').find((q) => /Write \d+ new scene prompts/.test(text(q)))!), /<world source="works\/tale outline\/book.md">/)
  assert.ok(env.lib.resolve('works/tale').items.some((i) => i.name === 'dialogue-tags' && i.from === 'works/tale'))
  assert.ok(!env.lib.resolve('style').items.some((i) => i.name === 'dialogue-tags'))

  const capped = await optimize(new Trainer(env.lib, 'works/tale', env.host('works/tale')), { budget: 0 })
  assert.deepEqual([capped.rounds.length, /budget cap/.test(capped.stopped)], [0, true])
})

test('without a reference, the profile\'s own items are the standard; with neither, only steered rounds run', async (t) => {
  const env = await withFake(t)
  env.lib.createProfile('bare')
  await assert.rejects(optimize(new Trainer(env.lib, 'bare', env.host('bare'))), /run steered rounds instead/)
  env.lib.editProfile('bare', [{ op: 'set', name: 'brisk', item: { text: 'Keep it brisk.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }], 'add')
  await optimize(new Trainer(env.lib, 'bare', env.host('bare')), { maxRounds: 2, budget: 10 })
  assert.match(text(env.fake.of('comparer')[0]), /<standard source="rules of bare">\n- Keep it brisk\./)
  assert.match(text(env.fake.of('scene-setter')[0]), /<standard/)
})

test('a proposed rule may not use a placeholder that nothing fills in', async (t) => {
  const bad = { question: null, faults: [], edits: [{ op: 'set', name: 'tags', text: 'Let {{speaker}} speak without a tag.' }] }
  const { tr, fake } = await trainer(t, { reply: (r) => (agentOf(r) === 'evaluator' && !text(r).includes('Your last answer could not be used') ? JSON.stringify(bad) : undefined) })
  tr.addPrompt('A pilot lands in the wrong country.')
  const r = await tr.startRound('automatic')
  await tr.propose(r.n)
  assert.match(text(fake.of('evaluator').at(-1)!), /uses \{\{speaker\}\}, which nothing fills in/)
})

test('the evaluator hears the reference and the drafts talk, side by side', async (t) => {
  const talky = ['1', '"Is this seat taken?" she asked.', '"Only by my dignity," he said. "Sit anyway."', '1', '"You are very strange," she said.', '"Thank you," he said. "I practice."', '"That was not praise."']
  const draft = '"Hello," said Mara. "Hello again," said Teo. "Goodbye," said Mara.'
  const { lib, fake, host } = await withFake(t, { reply: (q) => (agentOf(q) === 'writer' ? draft : undefined) })
  lib.addReference('talk', talky.join('\n'), { kind: 'text', exclude: [] })
  lib.createProfile('voice', { reference: 'talk' })
  await new Trainer(lib, 'voice', host('voice')).train(1)
  const e = text(fake.of('evaluator')[0])
  assert.match(e, /In the reference:\n- Is this seat taken\?/)
  assert.match(e, /In the drafts:\n- Hello,/)
})

test('with enough of the author held out, training is measured against the author: prompts by kind of moment, a discriminator in both orders, its tells for the evaluator', async (t) => {
  const env = await withFake(t)
  // A book long enough to hold passages back: chapter 1 is the benchmark, chapters 2-3 train.
  const para = (c: number, i: number) => (i % 2 ? `Chapter ${c}, line ${i}: the tide came in.` : `Chapter ${c} paragraph ${i}: the tide came in and somebody said something about it, as people in that town did.`)
  const book = [1, 2, 3].map((c) => `1\n\n${Array.from({ length: 30 }, (_, i) => para(c, i)).join('\n\n')}`).join('\n\n')
  env.lib.addReference('long', book, { kind: 'text', exclude: [1] })
  env.lib.createProfile('style', { reference: 'long' })
  env.lib.updateProfile('style', { settings: { referenceForWriter: 'passages', inference: { passageWords: 60 }, training: { prompts: 4 } } }, 'setup')
  const tr = new Trainer(env.lib, 'style', env.host('style'))
  const index = await tr.moments()
  assert.ok(index && tr.discriminatorMode(index))
  await tr.makePrompts()
  const prompts = tr.session().prompts
  assert.equal(prompts.length, 4)
  assert.ok(prompts.every((p) => p.kinds?.length === 1 && p.variation === 'near'))
  const r = await tr.automaticRound()
  // The discriminator saw each draft beside an unseen author passage, in both orders, before and after.
  assert.equal(r.discriminated!.before!.calls.length, 3 * 2 * 2)
  assert.ok(r.discriminated!.before!.calls.every((c) => tr.isHeldOut(c.real)))
  assert.ok(r.discriminated!.after!.score < r.discriminated!.before!.score)
  assert.equal(r.result, 'kept')
  assert.match(r.why!, /the discriminator told drafts from the author 1\.00 with the old set, 0\.80 with the edit/)
  // The evaluator heard what gave the drafts away; the writer never saw a held-out passage.
  assert.match(text(env.fake.of('evaluator')[0]), /<tells source="what gave the drafts away[^"]*">\n- p0\d \(sure 5 of 5\): too tidy/)
  const passages = (await import('../src/moments.ts')).momentPassages(env.lib.reference('long'), 60)
  const held = passages.filter((_, i) => tr.isHeldOut(i))
  assert.ok(env.fake.of('writer').every((q) => held.every((h) => !text(q).includes(h))))
})
