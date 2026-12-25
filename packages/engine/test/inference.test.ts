import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Reader, notesToSelf, personMismatch, repeatedLines, repeatedSentences } from '../src/inference.ts'
import { onlyProhibits, restates } from '../src/optimize.ts'
import { PROSE, agentOf, type FakeRequest } from './fake-deepseek.ts'
import { BOOK, withFake } from './helpers.ts'

const text = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')
const MARA = '# Mara Velez\nas of: start\nwhere: the quay\nwants (now): to count the boats right\n'

async function reader(t: Parameters<typeof withFake>[0], o: Parameters<typeof withFake>[1] = {}) {
  const env = await withFake(t, o)
  env.lib.createProfile('style')
  env.lib.editProfile('style', [{ op: 'set', name: 'tags', item: { text: 'Fewer tags.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }], 'add')
  env.lib.createWork('tale', { parents: ['style'] })
  const r = new Reader(env.lib, 'tale', env.host('works/tale'))
  Object.assign(r, { __fake: env.fake })
  r.story.write('state/characters/mara-velez.md', MARA)
  r.story.write('state/key-facts.md', '- The harbor floods every spring.\n')
  return { ...env, r }
}

test('Continue: the planner writes a brief, the writer streams the scene; every take is kept', async (t) => {
  const { r, fake } = await reader(t)
  const pieces: string[] = []
  const { scene, take } = await r.continue({ direction: 'Mara finds a boat that is not hers.', onText: (p) => pieces.push(p) })
  assert.equal(scene, 'ch01/s01')
  assert.ok(pieces.length > 1 && pieces.join('').trim() === take.text)
  const planner = text(fake.of('planner')[0])
  assert.match(planner, /The reader wants this to happen next: Mara finds a boat/)
  assert.doesNotMatch(planner, /name="tags"/)
  const writer = text(fake.of('writer')[0])
  assert.match(writer, /<brief[^>]*>\n# Brief: ch01\/s01/)
  assert.match(writer, /<task>[\s\S]*Point of view and tense, as the brief says: POV: Mara, close third, past tense\.[\s\S]*<\/task>/)
  assert.match(writer, /state\/key-facts.md \(key facts\)/)
  assert.match(writer, /state\/characters\/mara-velez.md \(named in the brief\)/) // "Mara" in the direction
  const again = await r.retry(scene)
  assert.deepEqual(r.takes(scene).map((x) => x.n), [1, 2])
  assert.notEqual(again.text, take.text)
})

test("Keep: the scene joins the manuscript; the record keeper updates the state and flags contradictions behind it; the user's facts wait for the user", async (t) => {
  const keeper = (q: FakeRequest) => {
    if (agentOf(q) !== 'record keeper') return undefined
    const turns = q.messages.filter((m) => m.role === 'tool').length
    if (turns === 0) return { name: 'write_state', args: { path: 'state/characters/mara-velez.md', content: MARA.replace('as of: start', 'as of: ch01/s01').replace('the quay', 'the kitchen') } }
    if (turns === 1) return { name: 'append_timeline', args: { lines: ['- ch01/s01 | Day 1 | A thing happened.'] } }
    if (turns === 2) return { name: 'flag', args: { anchor: 'not in the scene', contradicts: 'x' } }
    if (turns === 3) return { name: 'flag', args: { anchor: 'Haruki sneezed', contradicts: 'state/characters/mara-velez.md where: the quay' } }
    return 'Done.'
  }
  const { r, fake } = await reader(t, { reply: keeper })
  await r.continue()
  r.editState('state/characters/mara-velez.md', MARA.replace('the quay', 'the lighthouse'))
  assert.match(r.story.read('state/characters/mara-velez.md'), /^where: the lighthouse \[user\]$/m) // the line the user changed is theirs
  assert.match(r.story.read('state/characters/mara-velez.md'), /^wants \(now\): to count the boats right$/m)
  assert.throws(() => r.editState('state/characters/mara-velez.md', MARA + 'mood: grim\n'), /Unknown field/)
  r.keep('ch01/s01', 1)
  assert.match(r.story.read('manuscript/ch01/s01.md'), /Haruki sneezed/)
  await r.background
  assert.equal(fake.of('record keeper').length, 5)
  assert.match(fake.of('record keeper')[3].messages.at(-1)!.content ?? '', /not word for word/)
  assert.match(r.story.read('state/timeline.md'), /ch01\/s01 \| Day 1/)
  assert.deepEqual(r.flags().filter((f) => /contradiction/.test(f.what)).map((f) => f.what), ['contradiction: "Haruki sneezed" vs state/characters/mara-velez.md where: the quay'])
  // The record keeper may not move the user's fact on its own: its change waits for the user.
  assert.match(r.story.read('state/characters/mara-velez.md'), /the lighthouse \[user\]/)
  assert.ok(r.flags().some((f) => /wants to change your facts in state\/characters\/mara-velez.md/.test(f.what)))
  const [waiting] = r.world.pending()
  assert.equal(waiting.by, 'record-keeper')
  r.accept(waiting.id)
  assert.match(r.story.read('state/characters/mara-velez.md'), /^where: the kitchen \[user\]$/m)
  r.world.undo()
  assert.match(r.story.read('state/characters/mara-velez.md'), /the lighthouse \[user\]/)
  assert.deepEqual(r.chapters().map((c) => c.scenes.map((s) => s.id)), [['ch01/s01']])
  assert.equal(r.nextScene(), 'ch01/s02')
  assert.equal(r.nextScene(true), 'ch02/s01')
})

test('Revise and Edit: a new version of the selection; later scenes are flagged, not rewritten', async (t) => {
  const { r } = await reader(t, { reply: (q) => (agentOf(q) === 'writer' && text(q).includes('<selection') ? 'Bless you, said nobody.' : undefined) })
  for (let i = 0; i < 2; i++) {
    const { scene, take } = await r.continue()
    r.keep(scene, take.n)
    await r.background
  }
  const replacement = await r.revise('ch01/s01', '"Bless you," said Rin', 'Make it sadder.')
  assert.equal(replacement, 'Bless you, said nobody.')
  await assert.rejects(r.revise('ch01/s01', 'not there', 'x'), /not in the scene/)
  r.replace('ch01/s01', '"Bless you," said Rin', replacement)
  assert.match(r.story.sceneText('ch01/s01'), /said nobody/)
  assert.ok(r.flags().some((f) => f.scene === 'ch01/s02' && /may now conflict/.test(f.what)))
})

test('write a chapter: Continue and Keep, several scenes in a row, with no evaluator', async (t) => {
  const { r, fake } = await reader(t)
  const done = await r.writeChapter({ scenes: 2 })
  assert.deepEqual(done, ['ch01/s01', 'ch01/s02'])
  assert.equal(fake.of('evaluator').length + fake.of('comparer').length, 0)
  assert.equal(r.story.sceneText('ch01/s01'), r.takes('ch01/s01')[0].text)
  assert.equal(r.takes('ch01/s02').length, 1)
  assert.equal(fake.of('record keeper').filter((q) => !q.messages.some((m) => m.role === 'tool')).length, 2) // one call per scene; each makes two requests
})


test("the brief's point of view is checked: one retry, then a flag", async (t) => {
  const first = 'I walked to the station. I could not stop thinking about my sister, and the rain soaked me through.'
  let n = 0
  const { r, fake } = await reader(t, { reply: (q) => (agentOf(q) === 'writer' ? (n++ === 0 ? first : 'Mara walked to the station. "I hate rain," she said.') : undefined) })
  const { take } = await r.continue()
  assert.equal(fake.of('writer').length, 2)
  assert.match(text(fake.of('writer')[1]), /the brief asks for third person/)
  assert.match(take.text, /Mara walked/)
  assert.ok(!r.flags().some((f) => /point of view/.test(f.what))) // fixed on the retry; dialogue "I" doesn't count
  assert.equal(personMismatch('POV: Mara, close third, past tense.', first), 'third person, and the narration is in the first person')
  assert.equal(personMismatch('POV: Mara, close third.', '"I am here," she said. "I said I am."'), undefined)
})

test('notes the writer leaves to itself and repeated sentences are caught by code', () => {
  assert.deepEqual(notesToSelf('She left.\nThat\'s a repeat. Fix.\n[check the date]\nHe was in a fix after all, which nobody minded much at the time.'), ["That's a repeat. Fix.", '[check the date]'])
  const line = 'The station clock had stopped at a quarter past nine that morning.'
  assert.deepEqual(repeatedSentences(`${line} She waited.`, [`Earlier. ${line}`]), [line])
  assert.deepEqual(repeatedSentences('Short line. Short line.', []), [])
})

test('a take well short of the scene length goes back once; shorter repeated sentences are caught too', async (t) => {
  let n = 0
  const long = Array.from({ length: 80 }, (_, i) => `Mara counted boat ${i}.`).join(' ')
  const { r, fake, lib } = await reader(t, { reply: (q) => (agentOf(q) === 'writer' ? (n++ === 0 ? 'Mara walked to the quay.' : long) : undefined) })
  lib.updateProfile('works/tale', { settings: { inference: { sceneWords: 300 } } }, 'scene length')
  const { take } = await r.continue()
  assert.equal(fake.of('writer').length, 2)
  assert.match(text(fake.of('writer')[1]), /it is 5 words; this scene should be about 300/)
  assert.equal(take.text, long)
  assert.deepEqual(repeatedSentences('She kept it there the whole time. She kept it there the whole time.', []), ['She kept it there the whole time.'])
})

test('a planner reply with no write_brief call is sent back, and the retry writes the brief', async (t) => {
  let tries = 0
  const { r, fake } = await reader(t, { reply: (q) => (agentOf(q) === 'planner' && !q.messages.some((m) => m.role === 'tool') && ++tries === 1 ? '_brief_call_placeholder\n\n_brief_call_placeholder' : undefined) })
  await r.continue()
  assert.equal(tries, 2, 'one reply without a call, then the retry')
  assert.match(text(fake.of('planner').at(-1)!), /no brief was written\. Call the write_brief tool/)
})

test('without a direction, the planner cannot raise the lasting-lore flag', async (t) => {
  const { r } = await reader(t, { reply: (q) => (agentOf(q) === 'planner' && q.messages.some((m) => m.role === 'tool') ? 'Done.\nLasting: the harbor floods' : undefined) })
  await r.continue()
  assert.ok(!r.flags().some((f) => /lasting lore/.test(f.what)))
})

test('unattended, a take that contradicts the story so far goes back once, and its state changes wait', async (t) => {
  let keeper = 0
  let writes = 0
  const { r, fake } = await reader(t, {
    reply: (q) => {
      const fresh = !q.messages.some((m) => m.role === 'tool')
      if (agentOf(q) === 'writer') return writes++ === 0 ? PROSE : 'Mara sneezed. Nobody said anything at all.'
      if (agentOf(q) === 'record keeper' && fresh && keeper++ === 0) return { name: 'flag', args: { anchor: 'Haruki sneezed', contradicts: 'state/characters/haruki.md: Haruki left town' } }
      return undefined
    },
  })
  const done = await r.writeChapter({ scenes: 1 })
  assert.deepEqual(done, ['ch01/s01'])
  assert.equal(r.takes('ch01/s01').length, 2)
  assert.match(r.story.sceneText('ch01/s01'), /Mara sneezed/)
  assert.match(text(fake.of('writer')[1]), /"Haruki sneezed" contradicts state\/characters\/haruki\.md/)
  // The first take's contradiction was fixed, not flagged; its state changes were never applied.
  assert.ok(!r.flags().some((f) => /contradiction/.test(f.what)))
})

test('spoken lines repeated across scenes are caught', () => {
  assert.deepEqual(repeatedLines('"Hold it. Don\'t open it," she said. "Fine."', ['"Hold it. Don\'t open it."']), ["Hold it. Don't open it,"])
  assert.deepEqual(repeatedLines('"Fine." "Fine."', []), [])
})

test('the writer sees the work as a whole, as the curator described it', async (t) => {
  const { r, fake } = await reader(t)
  r.story.write('outline/book.md', '# A harbor story\n\nWry and quick, with a cold edge.\n')
  await r.continue()
  assert.match(text(fake.of('writer')[0]), /Wry and quick, with a cold edge/)
})

async function withBook(t: Parameters<typeof withFake>[0], o: Parameters<typeof withFake>[1] = {}) {
  const env = await reader(t, o)
  env.lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  env.lib.updateProfile('style', { reference: 'book' }, 'reference')
  return env
}

test('Optimize: the reviewer reads the author first, then the take, and commits a rule that says what to do; the new take is written with it', async (t) => {
  const { r, fake, lib } = await withBook(t)
  const { scene } = await r.continue()
  const { take, commit } = await r.redo(scene, { mode: 'optimize', comments: [{ quote: 'Haruki sneezed', text: 'Too plain.' }] })
  assert.equal(take.n, 2)
  assert.equal(commit!.id, 'o001')
  assert.equal(commit!.reviewed, 1)
  assert.equal(commit!.take, 2)
  assert.ok(commit!.findings[0].authorQuote)
  const [describe] = fake.of('evaluator')
  assert.ok(!text(describe).includes('<drafts') && text(describe).includes('<reference'), 'the author is described before the take is read')
  const review = text(reviews(fake)[0])
  assert.match(review, /<description[^>]*>\n- lets lines stand untagged/)
  assert.ok(commit!.description?.length)
  assert.match(review, /<reference source="book passage/) // the author's passages, though the writer may not see them
  assert.match(review, /<brief[^>]*>\n# Brief: ch01\/s01/)
  assert.match(review, /<comments[^>]*>\n- "Haruki sneezed": Too plain\./)
  assert.match(review, /The description says what the author does, read from the passages before anyone looked at this take/)
  assert.ok(!review.includes('rain came down on the old harbor'), 'the held-back chapter never reaches the reviewer')
  // The commit is in the work's own rules, with undo history; the story context is untouched.
  assert.ok(lib.resolve('works/tale').items.some((i) => i.name === 'dialogue-tags' && i.from === 'works/tale' && i.examples.length === 1))
  assert.match(lib.history('works/tale').at(-1)!.what, /^optimize o001 \(ch01\/s01\): set dialogue-tags/)
  assert.match(text(fake.of('writer').at(-1)!), /name="dialogue-tags"/)
  assert.ok(fake.of('writer').every((q) => !text(q).includes('<reference')))
  await assert.rejects(r.redo(scene, { mode: 'optimize', comments: [{ quote: 'not in it', text: 'x' }] }), /not in the take/)
})

test('Optimize without a reference needs the reader to say what is wrong', async (t) => {
  const { r } = await reader(t)
  const { scene } = await r.continue()
  await assert.rejects(r.redo(scene, { mode: 'optimize' }), /comment on the take/)
  const { commit } = await r.redo(scene, { mode: 'optimize', comments: [{ quote: '', text: 'Fewer tags.' }] })
  assert.equal(commit!.edits[0].name, 'dialogue-tags')
})

test('a rule that only forbids, or that has no example from the take, is sent back to the reviewer', async (t) => {
  let n = 0
  const { r, fake } = await withBook(t, {
    reply: (q) => {
      if (!isReview(q) || n++ > 1) return undefined
      const take = text(q).match(/<drafts[^>]*>\n([\s\S]*?)\n<\/drafts>/)![1].split(/\s+/).slice(0, 3).join(' ')
      const author = text(q).match(/<reference[^>]*>\n([\s\S]*?)\n<\/reference>/)![1].split(/\s+/).slice(0, 3).join(' ')
      const finding = { author: 'x', author_quote: author, take: 'y', take_quote: take }
      if (n === 1) return JSON.stringify({ findings: [finding], edits: [{ op: 'set', name: 'no-tags', text: 'Do not tag dialogue. Never explain.', examples: [{ before: take, after: 'z' }], from_author: author }] })
      return JSON.stringify({ findings: [finding], edits: [{ op: 'set', name: 'no-tags', text: 'Let lines stand on their own.', examples: [], from_author: author }] })
    },
  })
  const { scene } = await r.continue()
  await r.redo(scene, { mode: 'optimize' })
  const asks = reviews(fake)
  assert.equal(asks.length, 3)
  assert.match(text(asks[1]), /"no-tags" only says what not to do\. Say what the writer should do instead/)
  assert.match(text(asks[2]), /"no-tags" needs an example/)
})

test('rules that only forbid are told apart from rules that say what to do', () => {
  assert.equal(onlyProhibits('Do not add a closing image. Never summarise.'), true)
  assert.equal(onlyProhibits("Don't explain the joke."), true)
  assert.equal(onlyProhibits('End on the last line of dialogue. Do not add a closing image.'), false)
  assert.equal(onlyProhibits('Let the narrator comment on what he sees, briefly and dryly.'), false)
})

test('Reoptimize reverts the scene\'s last commit, then optimizes again from the take it reviewed; revert refuses to undo later work', async (t) => {
  const { r, lib } = await withBook(t)
  const { scene } = await r.continue()
  await r.redo(scene, { mode: 'optimize' })
  const again = await r.redo(scene, { mode: 'reoptimize' })
  assert.equal(again.commit!.revertOf, 'o001')
  assert.equal(again.commit!.reviewed, 1)
  assert.deepEqual(r.commits().map((c) => [c.id, c.reverted?.by ?? null]), [['o001', 'reoptimize'], ['o002', null]])
  assert.match(text(await lastEvaluator(r)), /o001 \(ch01\/s01\): set dialogue-tags[^\n]* → reverted \(reoptimize/)
  // o002 is in force; a hand edit to its rule blocks its revert; undoing the hand edit lets it through.
  lib.editProfile('works/tale', [{ op: 'set', name: 'dialogue-tags', item: { text: 'Mine.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }], 'by hand')
  assert.throws(() => r.revert('o002'), /changed by hand since/)
  lib.undo('works/tale')
  const c = r.revert('o002')
  assert.equal(c.reverted!.by, 'user')
  assert.ok(!lib.resolve('works/tale').items.some((i) => i.name === 'dialogue-tags'))
  await assert.rejects(r.redo(scene, { mode: 'reoptimize' }), /no optimize commit in force/)
})

test('a commit cannot be reverted alone when a later commit changed the same rule', async (t) => {
  const { r } = await withBook(t)
  for (let i = 0; i < 2; i++) {
    const { scene, take } = await r.continue()
    await r.redo(scene, { mode: 'optimize' })
    r.keep(scene, take.n)
    await r.background
  }
  assert.throws(() => r.revert('o001'), /o002 changed the same rule since/)
  r.revert('o002')
  r.revert('o001')
})

test('write a chapter with Optimize auto: the comparer reads both takes in both orders; the commit is reverted only when the original wins both', async (t) => {
  // The comparer prefers version A first, then B: the original wins both orders.
  let votes = 0
  const { r, fake, lib } = await withBook(t, { reply: (q) => (agentOf(q) === 'comparer' ? JSON.stringify({ why: 'drier', closer: votes++ % 2 ? 'B' : 'A' }) : undefined) })
  lib.updateProfile('works/tale', { settings: { inference: { optimize: 'auto' } } }, 'auto')
  const done = await r.writeChapter({ scenes: 1 })
  assert.deepEqual(done, ['ch01/s01'])
  assert.equal(votes, 2)
  assert.match(text(fake.of('comparer')[0]), /<reference source="book passage/)
  const [c] = r.commits()
  assert.deepEqual([c.verdict?.kept, c.verdict?.tie, c.reverted?.by], ['original', undefined, 'auto'])
  assert.equal(r.story.sceneText('ch01/s01'), r.takes('ch01/s01')[0].text)
  assert.ok(!lib.resolve('works/tale').items.some((i) => i.name === 'dialogue-tags'))
})

test('Optimize auto: a split vote is a tie, and the new take and its commit stay', async (t) => {
  // The comparer always prefers version A: a different take in each order.
  const { r, lib } = await withBook(t, { reply: (q) => (agentOf(q) === 'comparer' ? JSON.stringify({ why: 'A is drier.', closer: 'A' }) : undefined) })
  lib.updateProfile('works/tale', { settings: { inference: { optimize: 'auto' } } }, 'auto')
  await r.writeChapter({ scenes: 1 })
  const [c] = r.commits()
  assert.deepEqual([c.verdict?.kept, c.verdict?.tie, c.reverted], ['optimized', true, undefined])
  assert.equal(r.story.sceneText('ch01/s01'), r.takes('ch01/s01')[1].text)
  assert.ok(lib.resolve('works/tale').items.some((i) => i.name === 'dialogue-tags'))
})

test('a note about the scene\'s parts, outside dialogue, is a note to self', () => {
  assert.deepEqual(notesToSelf('Hmm, I keep the rest for part two.\n"Save it for part two," she said.\nShe left.'), ['Hmm, I keep the rest for part two.'])
})

async function lastEvaluator(r: Reader): Promise<FakeRequest> {
  return (r as unknown as { __fake: { of: (a: string) => FakeRequest[] } }).__fake.of('evaluator').filter(isReview).at(-1)!
}

test('a finding or an edit whose quote is not found is dropped, not the whole review; the reviewer never sees earlier kept scenes', async (t) => {
  const { r, fake } = await withBook(t, {
    reply: (q) => {
      if (!isReview(q)) return undefined
      const take = text(q).match(/<drafts[^>]*>\n([\s\S]*?)\n<\/drafts>/)![1].split(/\s+/).slice(0, 3).join(' ')
      const author = text(q).match(/<reference[^>]*>\n([\s\S]*?)\n<\/reference>/)![1].split(/\s+/).slice(0, 3).join(' ')
      return JSON.stringify({
        findings: [{ author: 'x', author_quote: 'words the author never wrote', take: 'y', take_quote: take }, { author: 'x', author_quote: author, take: 'y', take_quote: take }],
        edits: [
          { op: 'set', name: 'made-up', text: 'Let lines stand alone.', examples: [{ before: take, after: 'z' }], from_author: 'words the author never wrote' },
          { op: 'set', name: 'real-one', text: 'Let lines stand alone.', examples: [{ before: take, after: 'z' }], from_author: author },
        ],
      })
    },
  })
  for (let i = 0; i < 2; i++) {
    const { scene, take } = await r.continue()
    if (i === 0) { r.keep(scene, take.n); await r.background; continue }
    const { commit } = await r.redo(scene, { mode: 'optimize' })
    assert.deepEqual(commit!.edits.map((e) => e.name), ['real-one'])
    assert.equal(commit!.findings.length, 1)
  }
  assert.equal(reviews(fake).length, 1)
  assert.ok(!text(reviews(fake)[0]).includes('kept scene'))
})

function isReview(q: FakeRequest): boolean {
  return agentOf(q) === 'evaluator' && text(q).includes('<drafts')
}
function reviews(fake: { of: (a: string) => FakeRequest[] }): FakeRequest[] {
  return fake.of('evaluator').filter(isReview)
}

test('a rule that restates one in force is sent back: change that rule by its name instead', () => {
  const inForce = [{ name: 'jab-carries-the-feeling', text: 'In an emotional exchange, let the feeling come out through a short jab, a deflection, or a plain action, and do not follow it with a sentence that explains what the character felt.' }]
  assert.equal(restates('In an emotional or confrontational exchange, let the reply be a short jab, tease, or flat refusal, then move straight to a plain physical beat. Do not add a sentence that explains what the character thought or felt.', inForce), 'jab-carries-the-feeling')
  assert.equal(restates('Use at most one simile in a passage, kept to a few words inside an otherwise literal sentence.', inForce), undefined)
})
