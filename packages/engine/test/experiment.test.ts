import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Experiment, experimentDir, makePairs, runExperiment, scorePairs } from '../src/experiment.ts'
import type { FakeRequest } from './fake-deepseek.ts'
import { BOOK, withFake } from './helpers.ts'

const text = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')

test('the GOAL test runs unattended: frozen profiles, an empty work, training, the curator starts it from the book, a chapter is written', async (t) => {
  const { lib, factory, fake } = await withFake(t)
  lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  lib.createProfile('style', { reference: 'book' })
  const x: Experiment = { name: 'harbor', reference: 'book', premise: 'Mara cannot count.', benchmark: 1, profile: 'style', scenes: 2, training: { rounds: 1, budget: 1 } }
  const r1 = await runExperiment(lib, factory, x, 1, () => {})
  assert.deepEqual(r1.scenes, ['ch01/s01', 'ch01/s02'])
  assert.match(r1.training, /automatic: 1 round/)
  assert.ok(r1.words > 0 && r1.longestSharedRun.words < 9)
  // The curator read the whole book, benchmark included; the writer never saw it.
  const curator = text(fake.of('curator')[0])
  assert.match(curator, /<reference source="book \(whole\)">/)
  assert.match(curator, /rain came down on the old harbor/)
  assert.match(curator, /exactly 2 scenes/)
  assert.ok(fake.of('writer').every((q) => !text(q).includes('rain came down on the old harbor')))
  // Scene length comes from the benchmark chapter's length.
  assert.ok(lib.loadProfile('works/harbor-run-1').settings.inference)
  const sheet = readFileSync(join(experimentDir(lib, x.name), "run-1-behaviour.md"), "utf8")
  assert.match(sheet, /## Calls[\s\S]*\| writer \|[\s\S]*## Writer output/)
  // The call limit grows with the chapter.
  assert.equal(lib.resolve('works/harbor-run-1').settings.limits.maxCalls, 80)
  await runExperiment(lib, factory, x, 2, () => {})
  // Every run starts from the same profiles.
  lib.editProfile('style', [{ op: 'set', name: 'new', item: { text: 'x', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }], 'changed')
  await assert.rejects(runExperiment(lib, factory, x, 3, () => {}), /starting profiles changed/)

  const { pairs, key } = makePairs(lib, x, 10)
  assert.match(readFileSync(pairs, 'utf8'), /## Pair 1/)
  const k = JSON.parse(readFileSync(key, 'utf8')) as { pair: number; real: 'A' | 'B' }[]
  const answers = join(experimentDir(lib, x.name), 'answers.txt')
  // A reader who always spots the real passage and finds it richer fails both bars.
  writeFileSync(answers, k.map((p) => `${p.pair} ${p.real} ${p.real}`).join('\n'))
  assert.match(scorePairs(lib, x, answers), /Tone and style: picked the real passage in 100% .* FAIL[\s\S]*Richness: .* 0% .* FAIL/)
})
