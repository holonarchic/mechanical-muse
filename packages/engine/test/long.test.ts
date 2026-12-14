import { test } from 'node:test'
import assert from 'node:assert/strict'
import { capFor, lintProject } from '../../core/src/index.ts'
import { Reader } from '../src/inference.ts'
import { listPackets, readPacket } from '../src/run.ts'
import { withFake } from './helpers.ts'

test('long story: 100 scenes on the fake API grow past the first act with no hand edits, and nothing outgrows its limit', async (t) => {
  const { lib, host } = await withFake(t)
  lib.createProfile('style')
  lib.createWork('saga', { parents: ['style'] })
  lib.updateProfile('works/saga', { settings: { limits: { maxCalls: 2000, minutes: 45 }, inference: { recentWords: 1200 } } }, 'room for a long run; recent text that fills within 60 short scenes')
  const r = new Reader(lib, 'saga', host('works/saga'))
  r.accept((await r.ask({ note: 'A harbor saga.', start: true })).id)
  const done = await r.writeChapter({ scenes: 100, acceptActs: true })
  assert.equal(done.length, 100)
  const s = r.story
  assert.ok(s.list('outline/acts').length > 30) // the curator wrote every act after the first
  assert.ok(r.chapters().length > 30) // chapters broke where the acts said
  assert.equal(r.world.pending().length, 0)
  // Every file stays within its limit; the timeline was archived as it grew.
  assert.deepEqual(lintProject(s).filter((i) => i.severity === 'error'), [])
  for (const f of [...s.list('state'), ...s.list('outline')]) {
    const cap = capFor(s, f)
    if (cap) assert.ok(s.tokens(s.read(f)) <= cap, f)
  }
  assert.ok(s.exists('state/timeline-archive.md'))
  // Packets do not grow with the book: once the recent text is full (60 short fake scenes), the planner's packet stays the same size.
  const planner = listPackets(r.logDir).filter((p) => p.agent === 'planner')
  const size = (i: number) => readPacket(r.logDir, planner[i].file).tokens
  assert.ok(size(planner.length - 1) < size(69) * 1.1, `${size(69)} → ${size(planner.length - 1)}`)
})
