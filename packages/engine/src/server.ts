import { readFileSync } from 'node:fs'
import { type IncomingMessage, type ServerResponse, createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type HostFactory, budgetFor } from './app.ts'
import { Reader } from './inference.ts'
import type { Library } from './library.ts'
import type { Edit } from './profiles.ts'
import { type Host, listPackets, readPacket } from './run.ts'
import { renderDiff } from './world.ts'
import { unmarkText } from '../../core/src/index.ts'

const UI = fileURLToPath(new URL('./ui/index.html', import.meta.url))

interface Job {
  id: number
  what: string
  state: 'running' | 'done' | 'failed' | 'stopped'
  log: string[]
  result?: unknown
  error?: string
  started: string
}

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

/**
 * The app (SPEC §5, §9): library, reader (with Redo and Optimize), packets and
 * budget. It answers only to this computer. Paid actions need a host factory,
 * which the CLI gives only with --spend.
 */
export async function startServer(lib: Library, o: { port: number; hostFactory?: HostFactory; log?: (line: string) => void }): Promise<{ url: string; close: () => Promise<void> }> {
  const say = o.log ?? (() => {})
  let job: Job | undefined
  let jobs = 0
  let running: { stop: () => void } | undefined
  const readers = new Map<string, Reader>()
  const freeHost = (): Host => ({ client: undefined as never, log: say })

  const hostFor = (ref: string, logTo: string[]): Host => {
    if (!o.hostFactory) throw new HttpError(403, 'Paid actions are off. Restart the app with --spend to allow them')
    budgetFor(lib.root).check()
    return o.hostFactory(lib.resolve(ref).settings, (line) => {
      logTo.push(line)
      if (logTo.length > 400) logTo.splice(0, logTo.length - 400)
      say(line)
    })
  }

  /** One paid job at a time; the page polls /api/job. */
  const startJob = (what: string, ref: string, work: (host: Host, setStop: (f: () => void) => void) => Promise<unknown>): Job => {
    if (job?.state === 'running') throw new HttpError(409, `Busy: ${job.what}`)
    const j: Job = { id: ++jobs, what, state: 'running', log: [], started: new Date().toISOString() }
    const host = hostFor(ref, j.log)
    job = j
    work(host, (f) => (running = { stop: f }))
      .then((result) => Object.assign(j, { state: j.state === 'stopped' ? 'stopped' : 'done', result }))
      .catch((e) => Object.assign(j, { state: 'failed', error: (e as Error).message }))
      .finally(() => (running = undefined))
    return j
  }

  const reader = (name: string, host?: Host): Reader => {
    const r = readers.get(name) ?? new Reader(lib, name, host ?? freeHost())
    if (host) Object.assign(r, { host })
    readers.set(name, r)
    return r
  }

  const routes: Record<string, (q: URLSearchParams, b: Record<string, any>, res: ServerResponse) => unknown> = {
    'GET /api/state': () => ({
      profiles: lib.profiles(),
      references: lib.references(),
      works: lib.works(),
      budget: budgetFor(lib.root).state(),
      job,
      paid: Boolean(o.hostFactory),
    }),

    // ---- library
    'GET /api/profile': (q) => {
      const ref = need(q.get('ref'), 'ref')
      return { ref, profile: lib.loadProfile(ref), resolved: lib.resolve(ref), history: lib.history(ref).map((h) => ({ at: h.at, what: h.what })) }
    },
    'POST /api/profile/new': (_, b) => lib.createProfile(b.name, { parents: b.parents, reference: b.reference || undefined, description: b.description }),
    'POST /api/profile/copy': (_, b) => lib.duplicateProfile(b.from, b.to),
    'POST /api/profile/edit': (_, b) => lib.editProfile(b.ref, b.edits as Edit[], b.what ?? (b.edits as Edit[]).map((e) => `${e.op} ${e.name}`).join('; ')),
    'POST /api/profile/update': (_, b) => {
      const change: Record<string, unknown> = {}
      for (const k of ['parents', 'reference', 'description', 'settings']) if (k in b) change[k] = b[k] === '' ? undefined : b[k]
      lib.updateProfile(b.ref, change, `changed ${Object.keys(change).join(', ')}`)
    },
    'POST /api/profile/undo': (_, b) => ({ undone: lib.undo(b.ref) }),
    'POST /api/archive': (_, b) => ({ to: lib.archive(b.kind, b.name) }),
    'POST /api/reference/add': (_, b) => {
      const r = lib.addReference(b.name, b.text, { kind: b.kind === 'guideline' ? 'guideline' : 'text', exclude: b.exclude })
      return { chapters: r.chapters.length }
    },
    'POST /api/work/new': (_, b) => void lib.createWork(b.name, { parents: b.parents?.length ? b.parents : undefined }),

    'GET /api/job': () => job,
    'POST /api/job/stop': () => {
      if (job?.state !== 'running') throw new HttpError(409, 'Nothing is running')
      running?.stop()
      job.state = 'stopped'
      return job
    },

    // ---- packets
    'GET /api/packets': (q) => listPackets(logDir(q)).toReversed(),
    'GET /api/packet': (q) => readPacket(logDir(q), need(q.get('file'), 'file')),

    // ---- reader
    'GET /api/work': (q) => {
      const r = reader(need(q.get('name'), 'name'))
      const next = r.nextScene()
      return {
        name: r.work,
        chapters: r.chapters(),
        flags: r.flags(),
        next: next ?? null,
        outlineEnded: !next && r.scenes().length > 0,
        takes: next ? r.takes(next) : [],
        commits: r.commits().slice(-20),
        state: r.story.list('state'),
        outline: r.story.list('outline'),
        changes: r.world.pending().map((c) => ({
          ...c,
          parts: c.parts.map((p) => ({ ...p, diff: p.kind === 'file' ? renderDiff(unmarkText(p.previous ?? ''), p.content ?? '') : undefined })),
        })),
        log: r.world.log().slice(-20).map((e) => ({ at: e.at, by: e.by, change: e.change, target: e.target })),
      }
    },
    'GET /api/work/state': (q) => {
      const r = reader(need(q.get('name'), 'name'))
      const path = need(q.get('path'), 'path')
      if (!/^state\/[\w./-]+\.md$/.test(path) || path.includes('..')) throw new HttpError(400, 'Only state files')
      return { path, content: r.story.readOr(path) }
    },
    'POST /api/work/state': (_, b) => void reader(b.name).editState(b.path, b.content),
    'GET /api/work/commits': (q) => reader(need(q.get('name'), 'name')).commits(),
    'POST /api/work/revert': (_, b) => reader(b.name).revert(need(b.id, 'id')),
    'POST /api/work/keep': (_, b) => {
      const r = reader(b.name, hostFor(`works/${b.name}`, []))
      r.keep(b.scene, Number(b.take), b.text)
    },
    'POST /api/work/replace': (_, b) => void reader(b.name).replace(b.scene, b.selection, b.replacement),
    'POST /api/work/edit': (_, b) => void reader(b.name).edit(b.scene, b.text),
    'POST /api/work/clear-flags': (_, b) => void reader(b.name).clearFlags(b.scene),
    'POST /api/work/chapter': (_, b) => startJob(`write a chapter · ${b.name}`, `works/${b.name}`, (host) => reader(b.name, host).writeChapter({ scenes: b.scenes ? Number(b.scenes) : undefined, direction: b.direction, newChapter: Boolean(b.newChapter) })),
    'POST /api/work/chapter-acts': (_, b) => startJob(`write a chapter · ${b.name}`, `works/${b.name}`, (host) => reader(b.name, host).writeChapter({ direction: b.direction, newChapter: Boolean(b.newChapter), acceptActs: true })),
    // ---- World & style (SPEC §6)
    'POST /api/work/world': (_, b) =>
      startJob(`world & style · ${b.name}`, `works/${b.name}`, (host) =>
        reader(b.name, host).ask({
          note: b.note,
          start: Boolean(b.start),
          nextAct: Boolean(b.nextAct),
          wholeReference: Boolean(b.fromReference),
          ...(b.selection ? { selection: { scene: b.scene, text: b.selection } } : {}),
        }),
      ),
    'POST /api/work/accept': (_, b) => {
      const r = reader(b.name, o.hostFactory ? hostFor(`works/${b.name}`, []) : undefined)
      return { files: r.accept(b.id, b.parts) }
    },
    'POST /api/work/reject': (_, b) => void reader(b.name).world.reject(b.id, b.parts),
    'POST /api/work/undo': (_, b) => ({ undone: reader(b.name).world.undo() }),

    // ---- budget
    'POST /api/budget': (_, b) => {
      const budget = budgetFor(lib.root)
      if (b.limit !== undefined) budget.setLimit(Number(b.limit))
      if (b.warnAt !== undefined) budget.setWarnAt(Number(b.warnAt))
      if (b.prices) budget.setPrices(b.prices.model, { input: Number(b.prices.input), cached: Number(b.prices.cached), output: Number(b.prices.output) })
      return budget.state()
    },
  }

  /** Streams text as server-sent events while the writer writes. */
  const streams: Record<string, (b: Record<string, any>, send: (event: string, data: unknown) => void) => Promise<unknown>> = {
    'POST /api/work/continue': async (b, send) => {
      const r = reader(b.name, hostFor(`works/${b.name}`, []))
      return r.continue({ direction: b.direction, newChapter: Boolean(b.newChapter), onText: (t) => send('text', t) })
    },
    'POST /api/work/retry': async (b, send) => reader(b.name, hostFor(`works/${b.name}`, [])).retry(b.scene, { onText: (t) => send('text', t) }),
    // Redo: plain, optimize or reoptimize (SPEC §5, §8). Optimize commits edits to the work's writing rules before the new take.
    'POST /api/work/redo': async (b, send) =>
      reader(b.name, hostFor(`works/${b.name}`, [])).redo(b.scene, { mode: b.mode, comments: Array.isArray(b.comments) ? b.comments : [], take: b.take === undefined ? undefined : Number(b.take), onText: (t) => send('text', t) }),
    'POST /api/work/revise': async (b, send) => ({ replacement: await reader(b.name, hostFor(`works/${b.name}`, [])).revise(b.scene, b.selection, b.instruction, { onText: (t) => send('text', t) }) }),
  }

  const logDir = (q: URLSearchParams) => join(lib.workDir(need(q.get('work'), 'work')), 'log')

  const server = createServer(async (req, res) => {
    try {
      const port = (server.address() as AddressInfo).port
      // Refuse pages on other sites that point at this one (DNS rebinding, cross-site posts).
      if (![`127.0.0.1:${port}`, `localhost:${port}`].includes(req.headers.host ?? '')) throw new HttpError(403, 'This app answers only to this computer')
      const url = new URL(req.url ?? '/', `http://${req.headers.host}`)
      const key = `${req.method} ${url.pathname}`
      if (key === 'GET /') return void res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }).end(readFileSync(UI))
      if (req.method === 'POST' && !(req.headers['content-type'] ?? '').startsWith('application/json')) throw new HttpError(415, 'Send JSON')
      const body = req.method === 'POST' ? await readJson(req) : {}
      if (streams[key]) {
        res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' })
        const send = (event: string, data: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        try {
          send('done', await streams[key](body, send))
        } catch (e) {
          send('error', (e as Error).message)
        }
        return void res.end()
      }
      const route = routes[key]
      if (!route) throw new HttpError(404, `No such page: ${key}`)
      const result = await route(url.searchParams, body, res)
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(result ?? { ok: true }))
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 400
      if (!res.headersSent) res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify({ error: (e as Error).message }))
      else res.end()
    }
  })
  await new Promise<void>((r) => server.listen(o.port, '127.0.0.1', r))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return {
    url,
    close: () =>
      new Promise<void>((r) => {
        server.closeAllConnections()
        server.close(() => r())
      }),
  }
}

function need(v: string | null | undefined, what: string): string {
  if (!v) throw new HttpError(400, `Missing ${what}`)
  return v
}

async function readJson(req: IncomingMessage): Promise<Record<string, any>> {
  let raw = ''
  for await (const chunk of req) {
    raw += chunk
    if (raw.length > 20_000_000) throw new HttpError(413, 'Too big')
  }
  try {
    const v = raw ? JSON.parse(raw) : {}
    if (typeof v !== 'object' || v === null || Array.isArray(v)) throw new Error()
    return v
  } catch {
    throw new HttpError(400, 'The body must be a JSON object')
  }
}
