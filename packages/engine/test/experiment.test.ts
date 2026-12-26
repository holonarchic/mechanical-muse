import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Experiment, experimentDir, runExperiment } from '../src/experiment.ts'
import type { FakeRequest } from './fake-deepseek.ts'
import { BOOK, withFake } from './helpers.ts'

const text = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')

test('the GOAL test runs unattended: frozen profiles, an empty work, Optimize on every scene, the curator starts it from the book, a chapter is written', async (t) => {
  const { lib, factory, fake } = await withFake(t)
  lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  lib.createProfile('style', { reference: 'book' })
  const x: Experiment = { name: 'harbor', reference: 'book', premise: 'Mara cannot count.', benchmark: 1, profile: 'style', scenes: 2, optimize: 'auto' }
  const r1 = await runExperiment(lib, factory, x, 1, () => {})
  assert.deepEqual(r1.scenes, ['ch01/s01', 'ch01/s02'])
  // Optimize on every scene: a review, a second take, and the comparer in both orders; a take that does not win both is reverted.
  assert.match(r1.optimize, /^optimize auto: 2 commit\(s\), 2 kept$/)
  assert.equal(fake.of('evaluator').length, 4) // per scene: describe the author, then review
  assert.equal(fake.of('comparer').length, 4)
  assert.ok(fake.of('evaluator').every((q) => !text(q).includes('rain came down on the old harbor')))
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

})
