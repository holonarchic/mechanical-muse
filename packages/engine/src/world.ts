import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { type Story, actNeeds, capFor, checkWrite, markOwned, outlineScenes, renderIssues, resource, sharedRuns, unmarkText } from '../../core/src/index.ts'
import type { Tool } from './agent.ts'
import { type Library, type Reference, fullText } from './library.ts'
import type { Input } from './packet.ts'
import { type ContextSet, type Edit, ITEM_NAME, type Item, describeEdit, parseItem, toRaw } from './profiles.ts'
import { AnswerError, type Host, ask } from './run.ts'
import { AGENTS, type AgentName, DEFAULT_SETTINGS, mergeSettings } from './settings.ts'
import { plannerTools, safeRel } from './tools.ts'

/** Who proposed a change. The user accepts every change that is not theirs. */
export type Author = 'curator' | 'record-keeper' | 'user'

/** One proposed change to one file, item or setting (SPEC §6: the diff, accepted per file or all at once). */
export interface Part {
  n: number
  kind: 'file' | 'item' | 'setting'
  /** file: story path. item: item name. setting: setting path. */
  target: string
  /** file: the proposed content. */
  content?: string
  /** file: the content on disk when it was proposed ('' when new). */
  previous?: string
  edit?: Edit
  value?: unknown
  state: 'pending' | 'accepted' | 'rejected'
}

export interface WorldChange {
  id: string
  at: string
  by: Exclude<Author, 'user'>
  note: string
  summary: string
  parts: Part[]
}

/** One accepted change, with what it replaced, so it can be undone (SPEC §7). */
export interface LogEntry {
  at: string
  by: Author
  change?: string
  kind: 'file' | 'profile'
  target: string
  before: string
  after: string
  /** file: whether it existed before. */
  existed?: boolean
}

/** Settings the curator may propose (SPEC §6). Everything else is the user's alone. */
export const CURATOR_SETTINGS = ['referenceForWriter', 'referenceWorld', 'inference.sceneWords', 'inference.recentWords', 'inference.loreTokens'] as const
const PLACEHOLDER_SETTING = /^placeholders\.[\w-]+$/

/** Story files the curator may write. */
const CURATOR_FILES = /^(outline\/book\.md|outline\/acts\/act-\d+\.md|state\/key-facts\.md|state\/threads\.md|state\/(characters|world)\/[a-z0-9-]+\.md)$/

/**
 * A work's world: proposed changes waiting for the user, and the log of every
 * accepted change with what it replaced. Only this class writes accepted state.
 */
export class World {
  readonly lib: Library
  readonly work: string
  readonly story: Story
  readonly ref: string

  /** Pass the reader's story so both see the same reading order (Story caches it). */
  constructor(lib: Library, work: string, story: Story = lib.story(work)) {
    this.lib = lib
    this.work = work
    this.story = story
    this.ref = `works/${work}`
  }

  get #dir(): string {
    return join(this.story.root, 'log', 'changes')
  }

  changes(): WorldChange[] {
    if (!existsSync(this.#dir)) return []
    return readdirSync(this.#dir)
      .filter((f) => /^c\d+\.json$/.test(f))
      .sort()
      .map((f) => JSON.parse(readFileSync(join(this.#dir, f), 'utf8')) as WorldChange)
  }

  pending(): WorldChange[] {
    return this.changes().filter((c) => c.parts.some((p) => p.state === 'pending'))
  }

  change(id: string): WorldChange {
    const c = this.changes().find((x) => x.id === id)
    if (!c) throw new Error(`There is no change ${id}`)
    return c
  }

  #save(c: WorldChange): void {
    mkdirSync(this.#dir, { recursive: true })
    writeFileSync(join(this.#dir, `${c.id}.json`), JSON.stringify(c, null, 2) + '\n')
  }

  propose(by: WorldChange['by'], note: string, parts: Omit<Part, 'n' | 'state'>[], summary: string): WorldChange {
    const id = `c${String(this.changes().length + 1).padStart(4, '0')}`
    const c: WorldChange = { id, at: new Date().toISOString(), by, note, summary, parts: parts.map((p, i) => ({ ...p, n: i + 1, state: 'pending' })) }
    this.#save(c)
    return c
  }

  /** Accept parts of a change (all pending ones by default). Returns the story files that changed. */
  accept(id: string, which?: number[]): string[] {
    const c = this.change(id)
    const parts = c.parts.filter((p) => p.state === 'pending' && (!which || which.includes(p.n)))
    if (!parts.length) throw new Error(`Change ${id} has nothing pending${which ? ` in parts ${which.join(', ')}` : ''}`)
    // Check every part first, so a change is not half applied.
    for (const p of parts) {
      if (p.kind !== 'file') continue
      const now = unmarkText(this.story.readOr(p.target))
      if (now !== unmarkText(p.previous ?? '')) throw new Error(`${p.target} has changed since this was proposed; ask again`)
    }
    const files: string[] = []
    const profileEdits: Edit[] = []
    const settings: { path: string; value: unknown }[] = []
    for (const p of parts) {
      if (p.kind === 'file') {
        const before = this.story.readOr(p.target)
        // Facts the user accepts become theirs (SPEC §7).
        const content = p.target.startsWith('state/') ? markOwned(before, p.content ?? '') : (p.content ?? '')
        const errors = checkWrite(this.story, p.target, content).filter((i) => i.severity === 'error')
        if (errors.length) throw new Error(`${p.target} cannot be written: ${renderIssues(errors)}`)
        this.write(p.target, content, c.by, c.id)
        files.push(p.target)
      } else if (p.kind === 'item') profileEdits.push(p.edit!)
      else settings.push({ path: p.target, value: p.value })
    }
    if (profileEdits.length || settings.length) {
      const before = this.lib.profileText(this.ref)
      const profile = this.lib.loadProfile(this.ref)
      const s = structuredClone(profile.settings)
      for (const { path, value } of settings) setPath(s, path, value)
      this.lib.saveProfile(this.ref, { ...profile, settings: s }, `${c.id}: settings`)
      if (profileEdits.length) this.lib.editProfile(this.ref, profileEdits, `${c.id}: ${profileEdits.map(describeEdit).join('; ')}`)
      this.#log({ at: new Date().toISOString(), by: c.by, change: c.id, kind: 'profile', target: this.ref, before, after: this.lib.profileText(this.ref) })
    }
    for (const p of parts) p.state = 'accepted'
    this.#save(c)
    return files
  }

  reject(id: string, which?: number[]): void {
    const c = this.change(id)
    for (const p of c.parts) if (p.state === 'pending' && (!which || which.includes(p.n))) p.state = 'rejected'
    this.#save(c)
  }

  /** Write a story file and log what it replaced. */
  write(path: string, content: string, by: Author, change?: string): void {
    const existed = this.story.exists(path)
    const before = this.story.readOr(path)
    if (existed && before === content) return
    this.story.write(path, content)
    this.#log({ at: new Date().toISOString(), by, ...(change ? { change } : {}), kind: 'file', target: path, before, after: content, existed })
  }

  #log(e: LogEntry): void {
    mkdirSync(join(this.story.root, 'log'), { recursive: true })
    appendFileSync(join(this.story.root, 'log', 'changes.jsonl'), JSON.stringify(e) + '\n')
  }

  log(): LogEntry[] {
    const f = join(this.story.root, 'log', 'changes.jsonl')
    return existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l) as LogEntry) : []
  }

  /** Undo the last accepted change: every entry it logged, newest first. */
  undo(): string {
    const entries = this.log()
    const last = entries.at(-1)
    if (!last) throw new Error('There is nothing to undo')
    // A change accepted at once is undone at once: the trailing entries it logged.
    let from = entries.length - 1
    while (last.change && from > 0 && entries[from - 1].change === last.change) from--
    const undone = entries.slice(from)
    for (const e of undone.toReversed()) {
      if (e.kind === 'profile') this.lib.restoreProfile(this.ref, e.before, `undo ${e.change ?? 'change'}`)
      else if (e.existed === false) this.story.remove(e.target)
      else this.story.write(e.target, e.before)
    }
    const rest = entries.slice(0, from)
    writeFileSync(join(this.story.root, 'log', 'changes.jsonl'), rest.map((e) => JSON.stringify(e) + '\n').join(''))
    if (last.change) {
      const c = this.changes().find((x) => x.id === last.change)
      if (c) {
        for (const p of c.parts) if (p.state === 'accepted') p.state = 'pending'
        this.#save(c)
      }
    }
    return `${last.change ?? `${last.by}'s change`}: ${undone.map((e) => e.target).join(', ')}`
  }
}

function setPath(obj: Record<string, unknown>, path: string, value: unknown): void {
  const keys = path.split('.')
  let at = obj
  for (const k of keys.slice(0, -1)) at = (at[k] ??= {}) as Record<string, unknown>
  at[keys.at(-1)!] = value
}

// ---- the curator ----------------------------------------------------------------------

export interface CuratorRequest {
  /** What the user says. For a new work: notes, or a premise. */
  note: string
  /** A highlighted passage, for a complaint about style. */
  selection?: { scene: string; text: string }
  /** Start the work: write outline/book.md, the first act and the starting state. */
  start?: boolean
  /** Write the next act, because the outline has run out (SPEC §5). */
  nextAct?: boolean
  /** Give the curator the whole reference to read, for facts (starting a work from a reference). */
  wholeReference?: boolean
}

interface Staged {
  files: Map<string, string>
  items: Map<string, Edit>
  settings: Map<string, unknown>
}

/** The curator's tools (SPEC §6). Nothing is written: every call stages one part of the diff. */
export function curatorTools(lib: Library, world: World, staged: Staged, ref?: Reference): Tool[] {
  const story = world.story
  const ctx = () => lib.resolve(world.ref)
  const copies = (text: string) => (ref ? sharedRuns(text, fullText(ref), ctx().settings.maxSharedRun) : [])
  const str = (a: Record<string, unknown>, k: string) => {
    const v = a[k]
    if (typeof v !== 'string' || !v.trim()) throw new Error(`"${k}" must be a non-empty string`)
    return v
  }
  const [readFile] = plannerTools(story, 'ch01/s01')
  const tools: Tool[] = [
    { ...readFile, description: 'Read a file of the story (outline/, state/, manuscript/). Shows what you have staged instead, if you staged it.', run: (a) => staged.files.get(safeRel(str(a, 'path'), ['outline', 'state', 'manuscript'])) ?? readFile.run(a) },
    {
      name: 'search_story',
      description: 'Case-insensitive regex search over outline/, state/ and manuscript/. Up to 40 matching lines as path:line: text.',
      parameters: { type: 'object', properties: { pattern: { type: 'string' } }, required: ['pattern'] },
      run(a) {
        let re: RegExp
        try {
          re = new RegExp(str(a, 'pattern'), 'i')
        } catch (e) {
          throw new Error(`Invalid pattern: ${(e as Error).message}`)
        }
        const hits: string[] = []
        for (const f of ['outline', 'state', 'manuscript'].flatMap((d) => story.list(d))) {
          story.read(f).split('\n').forEach((line, i) => {
            if (hits.length < 40 && re.test(line)) hits.push(`${f}:${i + 1}: ${line.trim().slice(0, 240)}`)
          })
        }
        return hits.length ? hits.join('\n') : 'No matches.'
      },
    },
    {
      name: 'write_state',
      description: 'Stage the full new content of one state file: state/key-facts.md, state/threads.md, state/characters/<full-name>.md or state/world/<topic>.md. Checked against its format and size limit.',
      parameters: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] },
      run(a) {
        const path = safeRel(str(a, 'path'), ['state'])
        if (!CURATOR_FILES.test(path)) throw new Error(`${path} is not a state file you may write (key-facts.md, threads.md, characters/<name>.md, world/<topic>.md; lower-case names with hyphens)`)
        const content = str(a, 'content').replace(/\r\n/g, '\n').trimEnd() + '\n'
        const errors = checkWrite(story, path, content).filter((i) => i.severity === 'error')
        if (errors.length) throw new Error(`Rejected. Fix and call again:\n${renderIssues(errors)}`)
        const copied = copies(content)
        if (copied.length) throw new Error(`This copies the reference's prose; state the facts in your own words: ${copied.slice(0, 3).map((c) => `"${c}"`).join('; ')}`)
        staged.files.set(path, content)
        return `Staged ${path}.`
      },
    },
    {
      name: 'write_outline',
      description: 'Stage the full new content of outline/book.md or one act, outline/acts/act-N.md. Checked against its size limit.',
      parameters: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] },
      run(a) {
        const path = safeRel(str(a, 'path'), ['outline'])
        if (!CURATOR_FILES.test(path)) throw new Error(`${path} must be outline/book.md or outline/acts/act-N.md`)
        const content = str(a, 'content').replace(/\r\n/g, '\n').trimEnd() + '\n'
        const errors = checkWrite(story, path, content).filter((i) => i.severity === 'error')
        if (errors.length) throw new Error(`Rejected. Fix and call again:\n${renderIssues(errors)}`)
        const copied = copies(content)
        if (copied.length) throw new Error(`This copies the reference's prose; say it in your own words: ${copied.slice(0, 3).map((c) => `"${c}"`).join('; ')}`)
        if (path.startsWith('outline/acts/')) {
          const { scenes } = actNeeds(content)
          if (!scenes.length) throw new Error('An act needs scenes: "## chNN Title" lines, each followed by "### sNN Title @Name ~place" lines and "- beat" lines')
        }
        staged.files.set(path, content)
        return `Staged ${path}.`
      },
    },
    {
      name: 'propose_item',
      description: "Propose a writing rule for this work: add or replace one (op set), or switch an inherited one off (op off). It goes into this work's own profile, marked untested.",
      parameters: {
        type: 'object',
        properties: {
          op: { type: 'string', enum: ['set', 'off'] },
          name: { type: 'string', description: 'lower-case-with-hyphens' },
          text: { type: 'string', description: 'The rule, as an instruction to the writer (op set)' },
          for: { type: 'array', items: { type: 'string' }, description: 'Agents that get it; default writer' },
        },
        required: ['op', 'name'],
      },
      run(a) {
        const name = str(a, 'name')
        if (!ITEM_NAME.test(name)) throw new Error('The name must be lower-case letters, digits and hyphens')
        let edit: Edit
        if (a.op === 'off') {
          if (!ctx().items.some((i) => i.name === name && !i.fixed)) throw new Error(`There is no inherited rule "${name}" to switch off`)
          edit = { op: 'off', name }
        } else {
          const agents = Array.isArray(a.for) && a.for.length ? (a.for as string[]) : ['writer']
          if (!agents.every((x) => (AGENTS as readonly string[]).includes(x))) throw new Error(`"for" lists agents from: ${AGENTS.join(', ')}`)
          const item = parseItem(name, toRaw({ text: str(a, 'text'), for: agents as AgentName[], untested: true })) as Item
          edit = { op: 'set', name, item }
        }
        try {
          lib.checkCopying(lib.resolve(world.ref, [...staged.items.values(), edit]))
        } catch (e) {
          throw new Error(`${(e as Error).message}. Say it in other words`)
        }
        staged.items.set(name, edit)
        return `Staged ${describeEdit(edit)}.`
      },
    },
    {
      name: 'propose_setting',
      description: `Propose one setting of this work: ${CURATOR_SETTINGS.join(', ')}, or placeholders.<name>. referenceForWriter is none or passages; the inference ones are numbers (sceneWords in words, 0 lets the writer decide).`,
      parameters: { type: 'object', properties: { path: { type: 'string' }, value: {} }, required: ['path', 'value'] },
      run(a) {
        const path = str(a, 'path')
        if (!(CURATOR_SETTINGS as readonly string[]).includes(path) && !PLACEHOLDER_SETTING.test(path)) throw new Error(`You may not change "${path}". Allowed: ${CURATOR_SETTINGS.join(', ')}, placeholders.<name>`)
        const p = lib.loadProfile(world.ref)
        const s = structuredClone(p.settings)
        setPath(s, path, a.value)
        mergeSettings(DEFAULT_SETTINGS, s, 'proposal') // checked the way a profile file is
        staged.settings.set(path, a.value)
        return `Staged ${path} = ${JSON.stringify(a.value)}.`
      },
    },
  ]
  if (ref) {
    tools.push(
      {
        name: 'read_reference',
        description: `Read part of the reference "${ref.name}" for facts (chapters ${ref.chapters.map((c) => c.number).join(', ')}). Never copy its prose.`,
        parameters: { type: 'object', properties: { chapter: { type: 'number' }, part: { type: 'number', description: 'Which 20,000-character part, from 1' } }, required: ['chapter'] },
        run(a) {
          const c = ref.chapters.find((x) => x.number === Number(a.chapter))
          if (!c) throw new Error(`There is no chapter ${a.chapter}`)
          const part = Math.max(1, Number(a.part ?? 1))
          const size = 20000
          const parts = Math.ceil(c.text.length / size)
          if (part > parts) throw new Error(`Chapter ${c.number} has ${parts} part(s)`)
          return `[chapter ${c.number}, part ${part} of ${parts}]\n${c.text.slice((part - 1) * size, part * size)}`
        },
      },
      {
        name: 'search_reference',
        description: 'Case-insensitive regex search over the reference. Up to 30 matching paragraphs, cut to 300 characters, as chNN: text.',
        parameters: { type: 'object', properties: { pattern: { type: 'string' } }, required: ['pattern'] },
        run(a) {
          let re: RegExp
          try {
            re = new RegExp(str(a, 'pattern'), 'i')
          } catch (e) {
            throw new Error(`Invalid pattern: ${(e as Error).message}`)
          }
          const hits: string[] = []
          for (const c of ref.chapters) for (const para of c.text.split(/\n\s*\n/)) if (hits.length < 30 && re.test(para)) hits.push(`ch${String(c.number).padStart(2, '0')}: ${para.trim().slice(0, 300)}`)
          return hits.length ? hits.join('\n') : 'No matches.'
        },
      },
    )
  }
  return tools
}

/** The work's own items and settings, as the curator sees them. */
function renderOwn(lib: Library, ref: string, ctx: ContextSet): string {
  const own = lib.loadProfile(ref)
  const lines = [`Settings of this work: ${JSON.stringify(own.settings)}`, `Inherited from: ${ctx.chain.slice(1).join(', ') || 'nothing'}`, '', 'Rules the writer follows now:']
  for (const i of ctx.items.filter((x) => !x.fixed)) lines.push(`- ${i.name} (${i.from === ref ? 'this work' : `from ${i.from}`}${i.untested ? ', untested' : ''}): ${i.text}`)
  if (ctx.items.every((x) => x.fixed)) lines.push('(none)')
  return lines.join('\n')
}

/** What the outline and state hold: names and sizes only. */
function listing(story: Story): string {
  const files = [...story.list('outline'), ...story.list('state').filter((f) => !/archive/.test(f))]
  const written = story.order().filter((id) => story.resolveScene(id))
  return [
    ...files.map((f) => `${f} (~${story.tokens(story.read(f))} tokens${capFor(story, f) ? ` of ${capFor(story, f)}` : ''})`),
    '',
    written.length ? `Scenes written: ${written.length}, from ${written[0]} to ${written.at(-1)}` : 'No scenes written yet.',
  ].join('\n')
}

/**
 * One World & style request (SPEC §6): a note in, a diff out. One fresh packet and its
 * tool calls; nothing changes until the user accepts. Returns the proposed change.
 */
export async function curate(lib: Library, work: string, host: Host, req: CuratorRequest): Promise<WorldChange> {
  const world = new World(lib, work)
  const s = world.story
  const ctx = lib.resolve(world.ref)
  const ref = ctx.reference && lib.hasReference(ctx.reference) ? lib.reference(ctx.reference) : undefined
  const staged: Staged = { files: new Map(), items: new Map(), settings: new Map() }
  const written = s.order().filter((id) => s.resolveScene(id))
  const last = written.at(-1)
  const lastActFile = s.list('outline/acts').filter((f) => s.read(f).trim()).sort((a, b) => Number(a.match(/(\d+)\.md$/)?.[1]) - Number(b.match(/(\d+)\.md$/)?.[1])).at(-1)
  const nextActN = lastActFile ? Number(lastActFile.match(/(\d+)\.md$/)![1]) + 1 : 1
  const task = [
    req.start
      ? `Start this work from the reader's note${req.wholeReference && ref ? ' and the reference' : ''}. Write outline/book.md, the first act as outline/acts/act-1.md, and the starting state: a state file for every tagged character and place, and state/key-facts.md. Nobody after you sees the reference, so every fact the story needs must be in these files.`
      : req.nextAct
        ? `The outline has run out after ${last}. Write the next act, outline/acts/act-${nextActN}.md, continuing from where the manuscript ends and following outline/book.md. Add state files for any new tagged character or place. Update outline/book.md only if the story's direction changed.`
        : 'Turn the reader\'s note into proposed changes, each in its place.',
    'When you are done, answer with your summary.',
  ].join('\n\n')
  const outline = ['outline/book.md', ...(lastActFile ? [lastActFile] : [])].filter((p) => s.exists(p) && s.read(p).trim())
  const inputs: Input[] = [
    { name: 'formats', source: 'state formats', text: resource('templates/state.md').text },
    { name: 'formats', source: 'outline formats', text: resource('templates/outline.md').text },
    { name: 'listing', source: 'outline and state', text: listing(s) },
    { name: 'own-profile', source: `works/${work} rules and settings`, text: renderOwn(lib, world.ref, ctx) },
    ...outline.map((p) => ({ name: 'outline', source: p, text: s.read(p) })),
    ...(req.wholeReference && ref ? [{ name: 'reference', source: `${ref.name} (whole)`, text: fullText(ref) }] : []),
    ...(req.selection ? [{ name: 'selection', source: `highlighted in ${req.selection.scene}`, text: req.selection.text }] : []),
    { name: 'note', source: 'the reader', text: req.note },
  ]
  const summary = await ask(
    host,
    { agent: 'curator', label: req.start ? 'start the work' : req.nextAct ? `act ${nextActN}` : 'world & style', task, settings: ctx.settings, items: ctx.items, inputs },
    { logDir: join(s.root, 'log'), tools: curatorTools(lib, world, staged, ref) },
    (res) => {
      const problems = checkStaged(s, staged, req, nextActN, last)
      if (problems.length) {
        const have = [...staged.files.keys(), ...[...staged.items.keys()].map((n) => `rule ${n}`), ...[...staged.settings.keys()].map((n) => `setting ${n}`)]
        throw new AnswerError(`${problems.join('\n')}\nStaged so far (kept): ${have.join(', ') || 'nothing'}. Stage what is missing with the tools, then answer again.`)
      }
      return res.text.trim()
    },
  )
  const parts: Omit<Part, 'n' | 'state'>[] = [
    ...[...staged.files].map(([target, content]) => ({ kind: 'file' as const, target, content, previous: s.readOr(target) })).filter((p) => unmarkText(p.previous) !== p.content),
    ...[...staged.items].map(([target, edit]) => ({ kind: 'item' as const, target, edit })),
    ...[...staged.settings].map(([target, value]) => ({ kind: 'setting' as const, target, value })),
  ]
  return world.propose('curator', req.note, parts, summary)
}

/** What code checks before a curator's answer is accepted: every tag has its file, a start has its files, a next act continues the story. */
function checkStaged(s: Story, staged: Staged, req: CuratorRequest, nextActN: number, last: string | undefined): string[] {
  const problems: string[] = []
  const has = (p: string) => staged.files.has(p) || (s.exists(p) && s.read(p).trim() !== '')
  for (const [path, content] of staged.files) {
    if (!path.startsWith('outline/acts/')) continue
    for (const f of actNeeds(content).files) if (!has(f)) problems.push(`${path} tags a scene with ${f}, which does not exist: stage it with write_state`)
  }
  if (req.start) {
    for (const p of ['outline/book.md', 'outline/acts/act-1.md']) if (!staged.files.has(p)) problems.push(`missing ${p}`)
    if (!has('state/key-facts.md')) problems.push('missing state/key-facts.md')
  }
  if (req.nextAct) {
    const act = `outline/acts/act-${nextActN}.md`
    const content = staged.files.get(act)
    if (!content) problems.push(`missing ${act}`)
    else {
      const ids = actNeeds(content).scenes
      const planned = new Set(outlineScenes(s))
      const reused = ids.filter((id) => s.resolveScene(id) || planned.has(id))
      if (reused.length) problems.push(`${act} reuses scene ids that already exist: ${reused.join(', ')}. Continue after ${last}`)
      const key = (id: string) => id.match(/\d+/g)!.map(Number)
      if (last && ids.length && (key(ids[0])[0] < key(last)[0] || (key(ids[0])[0] === key(last)[0] && key(ids[0])[1] <= key(last)[1]))) problems.push(`${act} must start after ${last}`)
    }
  }
  return problems
}

/** A line diff for the user: "  " same, "- " removed, "+ " added. */
export function renderDiff(before: string, after: string): string {
  const a = before.trimEnd().split('\n')
  const b = after.trimEnd().split('\n')
  if (!before.trim()) return b.map((l) => `+ ${l}`).join('\n')
  const m = a.length
  const n = b.length
  const lcs = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) lcs[i][j] = a[i] === b[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1])
  const out: string[] = []
  let i = 0
  let j = 0
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) out.push(`  ${a[i++]}`), j++
    else if (j < n && (i >= m || lcs[i][j + 1] >= lcs[i + 1][j])) out.push(`+ ${b[j++]}`)
    else out.push(`- ${a[i++]}`)
  }
  return out.join('\n')
}

/** A change as text, for the command line. */
export function renderChange(c: WorldChange): string {
  const head = `${c.id} · by the ${c.by} · ${c.at}\nNote: ${c.note}\n${c.summary ? `Summary: ${c.summary}\n` : ''}`
  return (
    head +
    c.parts
      .map((p) => {
        const what = p.kind === 'file' ? p.target : p.kind === 'item' ? `rule ${p.target}` : `setting ${p.target}`
        const body = p.kind === 'file' ? renderDiff(unmarkText(p.previous ?? ''), p.content ?? '') : p.kind === 'item' ? describeEdit(p.edit!) : `= ${JSON.stringify(p.value)}`
        return `\n[${p.n}] ${what} (${p.state})\n${body}`
      })
      .join('\n')
  )
}
