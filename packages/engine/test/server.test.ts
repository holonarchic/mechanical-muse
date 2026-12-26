import { test } from 'node:test'
import assert from 'node:assert/strict'
import { request } from 'node:http'
import { startServer } from '../src/server.ts'
import { BOOK, tempLibrary, withFake } from './helpers.ts'
import { safePort } from './ports.ts'

const post = (url: string, path: string, body: unknown) => fetch(url + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
const json = async (res: Response) => ({ status: res.status, body: await res.json() })

/** A raw request with any Host header, which fetch does not allow. */
const withHost = (url: string, host: string) =>
  new Promise<number>((resolve, reject) => {
    const u = new URL(url)
    request({ host: u.hostname, port: u.port, path: '/api/state', headers: { host } }, (res) => resolve(res.statusCode ?? 0)).on('error', reject).end()
  })

test('the app answers only to this computer, takes only JSON posts, and refuses paid actions without --spend', async (t) => {
  const lib = tempLibrary()
  const s = await startServer(lib, { port: await safePort() })
  t.after(s.close)
  assert.equal(await withHost(s.url, 'evil.example:80'), 403)
  assert.equal(await withHost(s.url, new URL(s.url).host), 200)
  assert.match(await (await fetch(s.url + '/')).text(), /Mechanical Muse/)
  const form = await fetch(s.url + '/api/profile/new', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: 'name=x' })
  assert.equal(form.status, 415)
  const st = await json(await fetch(s.url + '/api/state'))
  assert.deepEqual([st.body.paid, st.body.profiles], [false, ['base']])
  assert.equal((await json(await post(s.url, '/api/profile/new', { name: 'style' }))).status, 200)
  await post(s.url, '/api/profile/edit', { ref: 'style', edits: [{ op: 'set', name: 'pace', item: { text: 'Brisk.', for: ['writer'], nearTask: false, required: false, priority: 0, examples: [] } }] })
  const p = await json(await fetch(s.url + '/api/profile?ref=style'))
  assert.deepEqual(p.body.resolved.items.map((i: { name: string }) => i.name), ['minors', 'pace'])
  assert.equal((await json(await post(s.url, '/api/profile/undo', { ref: 'style' }))).body.undone, 'set pace')
  await post(s.url, '/api/work/new', { name: 'tale' })
  const paid = await json(await post(s.url, '/api/work/chapter', { name: 'tale' }))
  assert.deepEqual([paid.status, /Paid actions are off/.test(paid.body.error)], [403, true])
})

test('Redo through the app: Optimize commits edits to the work\'s rules and writes a new take; Reoptimize reverts first; packets are viewable', async (t) => {
  const { lib, factory } = await withFake(t)
  lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  lib.createProfile('style', { reference: 'book' })
  lib.createWork('tale', { parents: ['style'] })
  const s = await startServer(lib, { port: await safePort(), hostFactory: factory })
  t.after(s.close)
  const last = async (res: Response) => JSON.parse((await res.text()).match(/event: done\ndata: (.*)/)![1])
  const first = await last(await post(s.url, '/api/work/continue', { name: 'tale' }))
  const opt = await last(await post(s.url, '/api/work/redo', { name: 'tale', scene: first.scene, mode: 'optimize', comments: [{ quote: '', text: 'Too many tags.' }] }))
  assert.equal(opt.take.n, 2)
  assert.equal(opt.commit.id, 'o001')
  assert.ok(lib.resolve('works/tale').items.some((i) => i.name === 'dialogue-tags' && i.from === 'works/tale'))
  const again = await last(await post(s.url, '/api/work/redo', { name: 'tale', scene: first.scene, mode: 'reoptimize' }))
  assert.equal(again.commit.revertOf, 'o001')
  assert.equal(again.commit.reviewed, 1) // the take the reverted commit read, not the take it wrote
  const commits = (await json(await fetch(s.url + '/api/work/commits?name=tale'))).body
  assert.deepEqual(commits.map((c: { id: string; reverted?: { by: string } }) => [c.id, c.reverted?.by ?? null]), [['o001', 'reoptimize'], ['o002', null]])
  const plain = await last(await post(s.url, '/api/work/redo', { name: 'tale', scene: first.scene }))
  assert.equal(plain.commit, undefined)
  const packets = (await json(await fetch(s.url + '/api/packets?work=tale'))).body
  assert.ok(packets.some((p: { agent: string }) => p.agent === 'evaluator'))
  const one = (await json(await fetch(`${s.url}/api/packet?work=tale&file=${encodeURIComponent(packets[0].file)}`))).body
  assert.ok(one.messages.length === 2 && Array.isArray(one.included))
})

test('reading through the app: Continue streams, Keep returns at once', async (t) => {
  const { lib, factory } = await withFake(t)
  lib.createWork('tale')
  const s = await startServer(lib, { port: await safePort(), hostFactory: factory })
  t.after(s.close)
  const res = await post(s.url, '/api/work/continue', { name: 'tale' })
  assert.match(res.headers.get('content-type') ?? '', /event-stream/)
  const raw = await res.text()
  assert.ok((raw.match(/event: text/g) ?? []).length > 1)
  const done = JSON.parse(raw.match(/event: done\ndata: (.*)/)![1])
  assert.equal(done.scene, 'ch01/s01')
  assert.equal((await json(await post(s.url, '/api/work/keep', { name: 'tale', scene: 'ch01/s01', take: done.take.n }))).status, 200)
  const w = (await json(await fetch(s.url + '/api/work?name=tale'))).body
  assert.deepEqual([w.chapters[0].scenes[0].id, w.next], ['ch01/s01', 'ch01/s02'])
})
