import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import {
  SCENE_ID,
  type Story,
  actFiles,
  archiveThreads,
  archiveTimeline,
  checkWrite,
  findBeat,
  findQuote,
  keepMarks,
  listProposals,
  markOwned,
  outlineScenes,
  ownedLinesTouched,
  renderIssues,
  resource,
  sharedRuns,
  wordCount,
} from '../../core/src/index.ts'
import { type Library, type Reference, fullText, referencePassages, spread, trainingText } from './library.ts'
import { type MomentIndex, briefMoments, ensureMoments, momentPassages, pickExemplars } from './moments.ts'
import type { Input } from './packet.ts'
import type { ContextSet } from './profiles.ts'
import { type Comment, type Commit, applyCommit, describeAuthor, review, renderHistory, revertCommit } from './optimize.ts'
import { describeEdit } from './profiles.ts'
import { AnswerError, ask, extractJson, type Host, nonEmpty, run } from './run.ts'
import { type Contradiction, type FactSource, briefPath, keeperTools, loreList, plannerTools } from './tools.ts'
import { type WorldChange, World, curate } from './world.ts'

export interface Take {
  n: number
  text: string
}

export interface Flag {
  scene: string
  what: string
  at: string
}

const dash = (scene: string) => scene.replace('/', '-')
const SCENE = new RegExp(`^${SCENE_ID.source}$`)
const sceneKey = (id: string) => id.match(/\d+/g)!.map(Number)

/**
 * Whether narration breaks the person the brief asks for: "first person" or "third
 * person", or undefined when it matches or the brief names neither. Dialogue is left
 * out; only the narration's pronouns count.
 */
export function personMismatch(pov: string, prose: string): string | undefined {
  const want = /\b(first[- ]person|\bI\b narrat)/i.test(pov) ? 'first' : /\b(third|close third|3rd)\b/i.test(pov) ? 'third' : undefined
  if (!want) return undefined
  const narration = prose.replace(/"[^"]*"|“[^”]*”|「[^」]*」|『[^』]*』/g, ' ')
  const count = (re: RegExp) => (narration.match(re) ?? []).length
  const first = count(/\b(I|me|my|myself|mine)\b/g)
  const words = narration.split(/\s+/).filter(Boolean).length || 1
  // About one first-person pronoun every 40 words of narration means first-person narration.
  const isFirst = first / words > 1 / 40
  if (want === 'third' && isFirst) return 'third person, and the narration is in the first person'
  if (want === 'first' && !isFirst && words > 200) return 'first person, and the narration is not'
  return undefined
}

/** Lines that are notes from the writer to itself, not prose: TODOs, bracketed asides, "fix this". */
export function notesToSelf(prose: string): string[] {
  return prose
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && ((!/["“”「」]/.test(l) && /\b(for|in|into|until) (the )?(next part|part (one|two|three|\d))\b/i.test(l)) || /\b(TODO|FIXME)\b|\bnote to self\b|\bwriter'?s note\b|\bthat'?s a repeat\b/i.test(l) || /^\[[^\]]*\]$/.test(l) || (l.length < 60 && /(^|[.!?]\s+)(fix|rewrite|cut)( this| that)?\.?$/i.test(l))))
}

/** Sentences of 7 words or more that appear word for word earlier in this take or in earlier scenes. */
export function repeatedSentences(prose: string, earlier: string[]): string[] {
  const norm = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()
  const sentences = (t: string) => t.split(/(?<=[.!?…」”"])\s+/).map((x) => x.trim()).filter((x) => x.split(/\s+/).length >= 7)
  const seen = new Set(earlier.flatMap(sentences).map(norm))
  const out: string[] = []
  for (const x of sentences(prose)) {
    const k = norm(x)
    if (seen.has(k) && !out.includes(x)) out.push(x)
    seen.add(k)
  }
  return out
}

/** Spoken lines of 4 words or more said word for word earlier in this take or in earlier scenes. */
export function repeatedLines(prose: string, earlier: string[]): string[] {
  const norm = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim()
  const lines = (t: string) => [...t.matchAll(/"([^"\n]+)"|“([^”\n]+)”|「([^」\n]+)」/g)].map((m) => (m[1] ?? m[2] ?? m[3]).trim()).filter((x) => norm(x).split(' ').length >= 4)
  const seen = new Set(earlier.flatMap(lines).map(norm))
  const out: string[] = []
  for (const x of lines(prose)) {
    const k = norm(x)
    if (seen.has(k) && !out.includes(x)) out.push(x)
    seen.add(k)
  }
  return out
}

/** A take shorter than this share of the words asked for is flagged. */
export const SHORT_TAKE = 0.75

/** The numbered events of a brief ("## Events", or "## Beats" in older briefs). */
/** What a later part of a scene is told about the parts before it: which events are done, and the last lines only. */
export function soFar(text: string, part: number, from: number, events: number, words: number): string {
  const w = text.split(/\s+/).filter(Boolean)
  const tail = words > 0 ? w.slice(Math.max(0, w.length - words)).join(' ') : ''
  return [
    events && from > 1 ? `Events 1 to ${from - 1} of the brief have happened in this scene already (${part} part${part === 1 ? '' : 's'} written).` : `${part} part${part === 1 ? '' : 's'} of this scene written already.`,
    tail ? `It ends: …${tail}` : '',
  ].filter(Boolean).join('\n')
}

export function briefEvents(brief: string): string[] {
  const section = brief.match(/^##\s*(?:Events|Beats)\s*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/m)?.[1] ?? ''
  return section.split('\n').filter((l) => /^\s*\d+[.)]\s/.test(l)).map((l) => l.replace(/^\s*\d+[.)]\s*/, '').trim())
}

/** Continue stops here: the outline has no scene after the last one written (SPEC §5). */
export class OutlineEnded extends Error {
  override name = 'OutlineEnded'
}

/**
 * Inference for one work (SPEC §5, §7). Continue: the planner writes a brief, the
 * writer writes, and nothing else stands in the way of reading. After a scene is
 * kept, the record keeper updates the state and flags contradictions in the background.
 */
export class Reader {
  readonly lib: Library
  readonly work: string
  host: Host
  readonly story: Story
  readonly ref: string
  readonly world: World
  /** Work started after a scene was kept. The app awaits it before the next Continue. */
  background: Promise<void> = Promise.resolve()

  constructor(lib: Library, work: string, host: Host) {
    this.lib = lib
    this.work = work
    this.host = host
    this.story = lib.story(work)
    this.ref = `works/${work}`
    this.world = new World(lib, work, this.story)
  }

  get logDir(): string {
    return join(this.story.root, 'log')
  }

  context(): ContextSet {
    return this.lib.resolve(this.ref)
  }

  reference(ctx = this.context()): Reference | undefined {
    return ctx.reference && this.lib.hasReference(ctx.reference) ? this.lib.reference(ctx.reference) : undefined
  }

  /** The reference's chapters not held back, for agents after the curator to search for facts. */
  facts(ctx = this.context()): FactSource | undefined {
    const ref = this.reference(ctx)
    if (!ref || ref.kind === 'guideline' || !ctx.settings.referenceWorld) return undefined
    return { name: ref.name, text: trainingText(ref), full: fullText(ref), maxSharedRun: ctx.settings.maxSharedRun }
  }

  /** The reference's kinds of moment, indexed once (one scene-setter call per batch of passages). */
  async moments(ctx = this.context()): Promise<MomentIndex | undefined> {
    const ref = this.reference(ctx)
    if (!ref || ref.kind === 'guideline') return undefined
    return ensureMoments(this.lib, ref, this.host, ctx.settings, this.logDir)
  }

  // ---- reading ----------------------------------------------------------------------

  scenes(): string[] {
    return this.story.order().filter((id) => this.story.resolveScene(id))
  }

  chapters(): { chapter: string; scenes: { id: string; text: string }[] }[] {
    const out: { chapter: string; scenes: { id: string; text: string }[] }[] = []
    for (const id of this.scenes()) {
      const chapter = id.split('/')[0]
      if (out.at(-1)?.chapter !== chapter) out.push({ chapter, scenes: [] })
      out.at(-1)!.scenes.push({ id, text: this.story.sceneText(id) })
    }
    return out
  }

  /**
   * The next scene. With an outline, the next scene it plans, so chapters break where
   * the outline says; undefined when the outline has run out. `newChapter` starts the
   * next chapter early. Without an outline, the next number.
   */
  nextScene(newChapter = false): string | undefined {
    const last = this.scenes().at(-1)
    const planned = outlineScenes(this.story)
    const p2 = (n: number) => String(n).padStart(2, '0')
    if (planned.length) {
      if (!last) return planned[0]
      const [lc, ls] = sceneKey(last)
      const after = planned.filter((id) => {
        const [c, s] = sceneKey(id)
        return newChapter ? c > lc : c > lc || (c === lc && s > ls)
      })
      if (after[0]) return after[0]
      if (newChapter) return `ch${p2(lc + 1)}/s01`
      return undefined
    }
    if (!last) return 'ch01/s01'
    const [ch, s] = sceneKey(last)
    return newChapter ? `ch${p2(ch + 1)}/s01` : `ch${p2(ch)}/s${p2(s + 1)}`
  }

  takes(scene: string): Take[] {
    const dir = join(this.story.root, 'takes', dash(scene))
    if (!existsSync(dir)) return []
    return readdirSync(dir)
      .filter((f) => /^\d+\.md$/.test(f))
      .sort()
      .map((f) => ({ n: Number(f.slice(0, -3)), text: readFileSync(join(dir, f), 'utf8').trim() }))
  }

  flags(): Flag[] {
    return this.story.exists('log/flags.json') ? (JSON.parse(this.story.read('log/flags.json')) as Flag[]) : []
  }

  #flag(scene: string, what: string): void {
    this.story.write('log/flags.json', JSON.stringify([...this.flags(), { scene, what, at: new Date().toISOString() }], null, 2) + '\n')
    this.host.log(`FLAG ${scene}: ${what}`)
  }

  clearFlags(scene?: string): void {
    this.story.write('log/flags.json', JSON.stringify(scene ? this.flags().filter((f) => f.scene !== scene) : [], null, 2) + '\n')
  }

  // ---- context for the planner and writer -------------------------------------------

  /** The last `words` words of story text before a scene, across scene breaks. Does not grow with the book. */
  recent(scene: string, words: number): string {
    if (words <= 0) return ''
    const before = this.story.scenesBefore(scene)
    const parts: string[] = []
    let count = 0
    for (let i = before.length - 1; i >= 0 && count < words; i--) {
      const text = this.story.sceneText(before[i])
      const w = text.split(/\s+/)
      const take = w.slice(Math.max(0, w.length - (words - count)))
      parts.unshift(take.join(' '))
      count += take.length
    }
    return parts.join('\n\n* * *\n\n')
  }

  /**
   * Lore for the writer (SPEC §7): key facts always; the entries the planner chose;
   * entries whose names appear in the brief or direction, which catch what it missed.
   * Within the lore limit, keyword matches go first.
   */
  lore(brief: string, direction = ''): Input[] {
    const s = this.story
    const limit = this.context().settings.inference.loreTokens
    const chosen = loreList(brief).filter((p) => s.exists(p))
    // Names under "Must not" are what the scene must avoid, not lore it needs.
    const text = `${brief.replace(/^##\s*Must not\s*\n[\s\S]*?(?=^##\s|(?![\s\S]))/m, '')}\n${direction}`.toLowerCase()
    const named = [...s.list('state/characters'), ...s.list('state/world')].filter((p) => {
      const base = p.split('/').pop()!.slice(0, -3)
      const heading = s.read(p).match(/^#\s+(.+)$/m)?.[1] ?? ''
      return [base.replace(/-/g, ' '), heading.toLowerCase(), heading.split(' ')[0]?.toLowerCase()].some((n) => n && n.length > 2 && text.includes(n))
    })
    const out: Input[] = []
    let used = 0
    const add = (p: string, why: string, force = false) => {
      if (out.some((i) => i.source.startsWith(p))) return
      const t = s.read(p)
      const n = s.tokens(t)
      if (!force && used + n > limit) return
      used += n
      out.push({ name: 'lore', source: `${p} (${why})`, text: t })
    }
    if (s.exists('state/key-facts.md') && s.read('state/key-facts.md').trim()) add('state/key-facts.md', 'key facts', true)
    for (const p of chosen) add(p, 'chosen by the planner')
    for (const p of named) add(p, 'named in the brief')
    return out
  }

  // ---- Continue ---------------------------------------------------------------------

  /** The planner chooses what matters and writes a brief. */
  async plan(scene: string, direction = ''): Promise<string> {
    const s = this.story
    const ctx = this.context()
    s.remove(briefPath(scene))
    // The scene being planned is a planned scene: briefs may name it, and only it, before it exists.
    if (!s.order().includes(scene)) s.write('manuscript/order.md', s.readOr('manuscript/order.md').trimEnd() + `\n- ${scene}\n`)
    // The book's outline and the act this scene is in, plus the next: the packet does not grow with the book.
    const acts = actFiles(s)
    const at = Math.max(0, acts.indexOf(findBeat(s, scene)?.actFile ?? acts.at(-1) ?? ''))
    const outline = ['outline/book.md', ...acts.slice(at, at + 2)].filter((p) => s.exists(p) && s.read(p).trim())
    const stateFiles = ['state/key-facts.md', 'state/threads.md'].filter((p) => s.exists(p) && s.read(p).trim())
    const listing = [...s.list('state/characters'), ...s.list('state/world')]
    const kinds = await this.moments(ctx)
    // A reply with no write_brief call (a model that loops or forgets the tool) gets the usual retries.
    const res = await ask(
      this.host,
      {
        agent: 'planner',
        label: `${scene} · brief`,
        task: [
          `Write the brief for ${scene} with the write_brief tool.`,
          direction ? `The reader wants this to happen next: ${direction}` : 'The reader gave no direction: follow the outline.',
          listing.length ? `State files you may list under "## Lore" for the writer: ${listing.join(', ')}` : '',
          kinds ? `Kinds of moment, for "## Moments" (use these names):\n${kinds.kinds.map((k) => `- ${k.name}: ${k.description}`).join('\n')}` : '',
        ]
          .filter(Boolean)
          .join('\n\n'),
        settings: ctx.settings,
        items: ctx.items,
        inputs: [
          ...outline.map((p) => ({ name: 'outline', source: p, text: s.read(p) })),
          ...stateFiles.map((p) => ({ name: 'state', source: p, text: s.read(p) })),
          { name: 'recent', source: 'recent story text', text: this.recent(scene, ctx.settings.inference.recentWords) },
          ...(direction ? [{ name: 'direction', source: 'the reader', text: direction }] : []),
          { name: 'template', source: 'brief template', text: resource('templates/brief.md').text },
        ],
      },
      { logDir: this.logDir, tools: plannerTools(s, scene, this.facts(ctx), kinds?.kinds.map((k) => k.name)) },
      (r) => {
        if (!s.readOr(briefPath(scene))) throw new AnswerError('no brief was written. Call the write_brief tool with the whole brief, then answer')
        return r
      },
    )
    const brief = s.readOr(briefPath(scene))
    if (!brief) throw new Error('The planner finished without writing a brief')
    // A direction lasts one scene. If it reads like lasting lore, the planner says so; it never stores it.
    const lasting = res.text.match(/^Lasting:\s*(.+)$/m)?.[1]
    if (lasting && direction) this.#flag(scene, `your direction reads like lasting lore; to keep it, tell World & style: ${lasting.trim()}`)
    return brief
  }

  /**
   * The author's passages for a scene: of the kinds of moment its brief names, about
   * `exemplarWords` words. Without an index, passages spread across the book.
   */
  exemplars(ctx: ContextSet, brief: string, index: MomentIndex | undefined): Input[] {
    return ctx.settings.referenceForWriter === 'passages' ? this.authorPassages(ctx, brief, index) : []
  }

  /** The author's passages of the brief's kinds of moment, whatever the writer may see: what Optimize and the comparer measure against. */
  authorPassages(ctx: ContextSet, brief: string, index: MomentIndex | undefined): Input[] {
    const ref = this.reference(ctx)
    if (!ref) return []
    const turn = this.scenes().length
    if (!index || ref.kind === 'guideline') {
      const all = referencePassages(ref, ctx.settings.inference.passageWords)
      return spread(all, Math.max(1, Math.round(ctx.settings.inference.exemplarWords / ctx.settings.inference.passageWords)), turn).map((text, i) => ({ name: 'reference', source: `${ref.name} passage ${i + 1}`, text }))
    }
    const kinds = briefMoments(brief, index)
    return pickExemplars(index, momentPassages(ref, index.words), kinds, ctx.settings.inference.exemplarWords, turn).map((p) => ({ name: 'reference', source: `${ref.name} passage ${p.n + 1}${p.kind ? ` (${p.kind})` : ''}`, text: p.text }))
  }

  #writerInputs(ctx: ContextSet, scene: string, brief: string, direction: string, index: MomentIndex | undefined): Input[] {
    return [
      ...this.exemplars(ctx, brief, index),
      // The work as a whole, as the curator described it: what the story is and where it is heading. How it is written lives in the rules.
      ...(this.story.readOr('outline/book.md').trim() ? [{ name: 'book', source: 'outline/book.md', text: this.story.read('outline/book.md') }] : []),
      ...this.lore(brief, direction),
      // Only the last lines before the scene, for continuity: the writer's own earlier prose in bulk pulls its voice toward itself.
      { name: 'recent', source: 'where the story stands: the last lines before this scene', text: this.recent(scene, ctx.settings.inference.carryWords) },
      { name: 'brief', source: `brief ${scene}`, text: brief },
    ]
  }

  #saveTake(scene: string, text: string): Take {
    const n = (this.takes(scene).at(-1)?.n ?? 0) + 1
    this.story.write(`takes/${dash(scene)}/${String(n).padStart(2, '0')}.md`, text + '\n')
    return { n, text }
  }

  /**
   * The writer writes the scene from its brief, in parts of about `partWords` words, each
   * seeing the scene so far, so the length is built into the loop rather than asked for.
   * The text streams to `onText`. Every take is kept.
   */
  async write(scene: string, o: { direction?: string; onText?: (piece: string) => void; fix?: { answer: string; why: string } } = {}): Promise<Take> {
    const ctx = this.context()
    const brief = this.story.readOr(briefPath(scene))
    if (!brief) throw new Error(`${scene} has no brief yet`)
    const words = ctx.settings.inference.sceneWords
    const ref = this.reference(ctx)
    const index = ctx.settings.referenceForWriter === 'passages' ? await this.moments(ctx) : undefined
    // The brief's point of view sits next to the task too: a writer that drifts from the brief drifts here first.
    const pov = brief.match(/^##\s*POV[^\n]*\n+([^\n#][^\n]*)/m)?.[1]?.trim()
    const inputs = this.#writerInputs(ctx, scene, brief, o.direction ?? '', index)
    const earlier = this.story.scenesBefore(scene).map((id) => this.story.sceneText(id))
    const source = ref ? fullText(ref) : ''
    const takeN = (this.takes(scene).at(-1)?.n ?? 0) + 1
    const parts = words && ctx.settings.inference.partWords ? Math.max(1, Math.round(words / ctx.settings.inference.partWords)) : 1
    const events = briefEvents(brief)
    // Faults code can check without judging style: the brief's person, notes the writer left to
    // itself, sentences and spoken lines repeated word for word, the author's wording copied.
    const problems = (text: string, before: string[]) => [
      ...(pov && personMismatch(pov, text) ? [`the brief asks for ${personMismatch(pov, text)}`] : []),
      ...notesToSelf(text).map((n) => `it holds a note to yourself, not prose: "${n}"`),
      ...repeatedSentences(text, before).map((r) => `it repeats a sentence word for word: "${r}"`),
      ...repeatedLines(text, before).map((r) => `a character says a line already said word for word: "${r}". A callback may echo a line; it must not repeat it`),
      ...(source ? sharedRuns(text, source, ctx.settings.maxSharedRun).map((c) => `it copies the author's wording: "${c}". Say it your own way`) : []),
    ]
    let text = ''
    for (let i = 0; i < parts; i++) {
      const last = i === parts - 1
      const target = words ? Math.round(words / parts) : 0
      const from = Math.floor((i * events.length) / parts) + 1
      const to = Math.max(from, Math.floor(((i + 1) * events.length) / parts))
      const task =
        parts === 1
          ? [`Write scene ${scene}${words ? `, about ${words} words` : ''}. Output only the scene's prose.`]
          : [
              `Write part ${i + 1} of ${parts} of scene ${scene}, about ${target} words.`,
              events.length ? `This part covers ${from === to ? `event ${from}` : `events ${from} to ${to}`} of the brief's ${events.length}, with whatever the scene passes through on the way.` : '',
              i === 0 ? 'Start the scene.' : 'Continue straight on from the last sentence of the scene so far. Do not repeat or sum up what it already says.',
              last ? 'End the scene in this part.' : 'Do not end the scene: stop when this part\'s events are done; the next part goes on from there.',
              "Output only this part's prose.",
            ]
      if (pov) task.push(`Point of view and tense, as the brief says: ${pov}`)
      const order = {
        agent: 'writer' as const,
        label: `${scene} · take ${takeN}${parts > 1 ? ` · part ${i + 1}/${parts}` : ''}`,
        task: task.filter(Boolean).join('\n'),
        settings: ctx.settings,
        items: ctx.items,
        referenceText: source || undefined,
        inputs: [
          ...inputs,
          ...(text ? [{ name: 'so-far', source: 'where this scene stands', text: soFar(text, i, from, events.length, ctx.settings.inference.carryWords) }] : []),
          ...(o.fix ? [{ name: 'notes', source: 'why the last take of this scene was sent back', text: o.fix.why }] : []),
        ],
      }
      let res = await run(this.host, order, { logDir: this.logDir, onText: o.onText })
      const check = (t: string) => [
        ...problems(t, [...earlier, text]),
        ...(target && wordCount(t) < target * 0.6 ? [`it is ${wordCount(t)} words; this ${parts > 1 ? 'part' : 'scene'} should be about ${target}. Give its events their full room, in the author's manner, not new events`] : []),
      ]
      const found = check(res.text)
      if (found.length) {
        this.host.log(`  ${parts > 1 ? `part ${i + 1}` : 'the take'} has faults code can see (${found.length}); asking again`)
        o.onText?.('\n\n[asked again: ' + found.join('; ').slice(0, 200) + ']\n\n')
        res = await run(this.host, { ...order, rejected: { answer: res.text, why: `${found.join('; ')}. Write it again without these` } }, { logDir: this.logDir, onText: o.onText })
        for (const p of check(res.text)) this.#flag(scene, `the take still has a fault: ${p}`)
      }
      const piece = nonEmpty(res.text)
      text = text ? `${text}\n\n${piece}` : piece
      if (parts > 1 && !last) o.onText?.('\n\n')
    }
    if (words && wordCount(text) < words * SHORT_TAKE) this.#flag(scene, `the take is ${wordCount(text)} words; the scene should be about ${words}`)
    const take = this.#saveTake(scene, text)
    this.#checkCopying(scene, take.text, ctx)
    return take
  }

  /** The writer's output is always checked for copied wording (SPEC §4). */
  #checkCopying(scene: string, text: string, ctx: ContextSet): void {
    const ref = this.reference(ctx)
    const copied = ref ? sharedRuns(text, fullText(ref), ctx.settings.maxSharedRun) : []
    if (copied.length) this.#flag(scene, `copies the reference's wording: ${copied.map((c) => `"${c}"`).join('; ')}`)
  }

  /** Continue: plan the next scene and write it. The take is shown to keep, retry or edit. */
  async continue(o: { direction?: string; newChapter?: boolean; onText?: (piece: string) => void } = {}): Promise<{ scene: string; take: Take }> {
    await this.background
    const scene = this.nextScene(o.newChapter)
    if (!scene) throw new OutlineEnded(`The outline has no scene after ${this.scenes().at(-1)}. Ask World & style for the next act, and accept it, to go on`)
    await this.plan(scene, o.direction)
    return { scene, take: await this.write(scene, o) }
  }

  /** Another take of the same scene, from the same brief and the same rules: Redo, plain. */
  async retry(scene: string, o: { onText?: (piece: string) => void } = {}): Promise<Take> {
    return this.write(scene, o)
  }

  // ---- Redo: plain, Optimize, Reoptimize (SPEC §5, §8) -------------------------------

  /** Every optimize commit of this work, oldest first. */
  commits(): Commit[] {
    return this.story.exists('log/optimize.json') ? (JSON.parse(this.story.read('log/optimize.json')) as Commit[]) : []
  }

  #saveCommits(commits: Commit[]): void {
    this.story.write('log/optimize.json', JSON.stringify(commits, null, 2) + '\n')
  }

  /**
   * Redo a scene. Plain: another take with the same rules. Optimize: the reviewer reads a take
   * (the latest, unless one is named), with the reader's comments if any, and commits edits to
   * the work's writing rules; the writer then writes a new take with them. Reoptimize: the
   * scene's last commit still in force is reverted first, then Optimize runs on the take that
   * commit reviewed.
   */
  async redo(scene: string, o: { mode?: 'plain' | 'optimize' | 'reoptimize'; comments?: Comment[]; take?: number; onText?: (piece: string) => void } = {}): Promise<{ take: Take; commit?: Commit }> {
    const mode = o.mode ?? 'plain'
    if (!this.story.readOr(briefPath(scene))) throw new Error(`${scene} has no brief yet`)
    if (mode === 'plain') return { take: await this.write(scene, { onText: o.onText }) }
    let reviewed = o.take
    let revertOf: string | undefined
    if (mode === 'reoptimize') {
      const commits = this.commits()
      const last = [...commits].reverse().find((c) => c.scene === scene && !c.reverted)
      if (!last) throw new Error(`${scene} has no optimize commit in force to revert: use Optimize`)
      revertCommit(this.lib, this.ref, commits, last.id, 'reoptimize', 'the reader asked to optimize again')
      this.#saveCommits(commits)
      reviewed ??= last.reviewed
      revertOf = last.id
    }
    const commit = await this.optimize(scene, { take: reviewed, comments: o.comments ?? [], mode, revertOf })
    const take = await this.write(scene, { onText: o.onText })
    const commits = this.commits()
    const saved = commits.find((c) => c.id === commit.id)!
    saved.take = take.n
    this.#saveCommits(commits)
    return { take, commit: saved }
  }

  /** The reviewer reads one take and commits its edits to the work's writing rules. The story context is never touched. */
  async optimize(scene: string, o: { take?: number; comments?: Comment[]; mode?: Commit['mode']; revertOf?: string } = {}): Promise<Commit> {
    const takes = this.takes(scene)
    const reviewed = o.take !== undefined ? takes.find((t) => t.n === o.take) : takes.at(-1)
    if (!reviewed) throw new Error(`${scene} has no take${o.take !== undefined ? ` ${o.take}` : ''} to optimize from`)
    const comments = (o.comments ?? []).map((c) => ({ quote: (c.quote ?? '').trim(), text: String(c.text ?? '').trim() })).filter((c) => c.text)
    for (const c of comments) if (c.quote && findQuote(reviewed.text, c.quote).match === 'missing') throw new Error('The highlighted text is not in the take')
    const ctx = this.context()
    const brief = this.story.readOr(briefPath(scene))
    const passages = this.authorPassages(ctx, brief, await this.moments(ctx))
    if (!passages.length && !comments.length) throw new Error('This work has no reference to measure against: comment on the take to say what is wrong')
    const commits = this.commits()
    const mode = o.mode ?? 'optimize'
    const description = passages.length ? await describeAuthor(this.host, { ctx, label: `${scene} · describe the author`, logDir: this.logDir, passages }) : []
    const { findings, edits } = await review(this.host, {
      ctx,
      ref: this.ref,
      scene,
      label: `${scene} · ${mode} take ${reviewed.n}`,
      logDir: this.logDir,
      take: reviewed.text,
      brief,
      passages,
      description,
      comments,
      history: renderHistory(commits),
      max: ctx.settings.inference.optimizeEdits,
      check: (e) => this.lib.checkCopying(this.lib.resolve(this.ref, e)),
    })
    const id = `o${String(commits.length + 1).padStart(3, '0')}`
    const { prior, after } = applyCommit(this.lib, this.ref, edits, `optimize ${id} (${scene}): ${edits.map(describeEdit).join('; ')}`)
    const commit: Commit = { id, scene, reviewed: reviewed.n, mode, comments, ...(description.length ? { description } : {}), findings, edits, prior, after, ...(o.revertOf ? { revertOf: o.revertOf } : {}), at: new Date().toISOString() }
    this.#saveCommits([...commits, commit])
    this.host.log(`  ${id}: ${edits.map(describeEdit).join('; ')}`)
    return commit
  }

  /** The reader takes a commit back out by hand. */
  revert(id: string): Commit {
    const commits = this.commits()
    const c = revertCommit(this.lib, this.ref, commits, id, 'user')
    this.#saveCommits(commits)
    return c
  }

  /**
   * Unattended Optimize: one optimize redo, then the comparer reads both takes against the
   * author's passages, in both orders, and says which is closer and why. The commit is reverted
   * and the first take stays only if the first take wins both orders. A split (each order picks
   * a different take) means the comparer cannot tell them apart: the new take and its commit stay
   * (post-mortem 2026-12-22-stage-d-run-2).
   */
  async #autoOptimize(scene: string, take: Take): Promise<Take> {
    let res: { take: Take; commit?: Commit }
    try {
      res = await this.redo(scene, { mode: 'optimize', take: take.n })
    } catch (e) {
      if (!(e instanceof AnswerError)) throw e
      this.#flag(scene, `Optimize found nothing it could use: ${e.message}`)
      return take
    }
    const ctx = this.context()
    const passages = this.authorPassages(ctx, this.story.readOr(briefPath(scene)), await this.moments(ctx))
    const vote = (a: string, b: string, which: string) =>
      ask(
        this.host,
        {
          agent: 'comparer',
          label: `${scene} · optimize · ${which}`,
          task: 'Which version is closer to how the author writes? Return only JSON: {"why": "two or three sentences, with a short quote from each version", "closer": "A" or "B"}',
          settings: ctx.settings,
          inputs: [...passages, { name: 'version-a', source: 'version A', text: a }, { name: 'version-b', source: 'version B', text: b }],
        },
        { logDir: this.logDir },
        (r) => {
          const v = extractJson(r.text) as { closer?: unknown; why?: unknown } | undefined
          if (v?.closer !== 'A' && v?.closer !== 'B') throw new AnswerError('the answer must be the JSON object with "closer" set to "A" or "B"')
          return { closer: v.closer, why: typeof v.why === 'string' ? v.why : '' }
        },
      )
    const first = await vote(take.text, res.take.text, 'first order')
    const second = await vote(res.take.text, take.text, 'second order')
    const loses = first.closer === 'A' && second.closer === 'B'
    const tie = first.closer === second.closer
    const commits = this.commits()
    const c = commits.find((x) => x.id === res.commit!.id)!
    c.verdict = { kept: loses ? 'original' : 'optimized', ...(tie ? { tie: true } : {}), why: [first.why, second.why] }
    if (loses) revertCommit(this.lib, this.ref, commits, c.id, 'auto', 'the comparer preferred the original take in both orders')
    this.#saveCommits(commits)
    this.host.log(`  ${scene}: ${c.id} ${loses ? 'reverted: the comparer preferred the original take in both orders' : tie ? 'kept: a tie (the comparer chose a different take in each order)' : 'kept: the comparer preferred the new take in both orders'}`)
    return loses ? take : res.take
  }

  /** Keep a take: it joins the manuscript; the record keeper follows in the background. */
  /** Contradictions the record keeper found in a take kept with `hold`, its state changes not applied. */
  #held = new Map<string, Contradiction[]>()

  keep(scene: string, takeN: number, text?: string, o: { hold?: boolean } = {}): void {
    if (!SCENE.test(scene)) throw new Error(`"${scene}" is not a scene id like ch01/s01`)
    const take = this.takes(scene).find((t) => t.n === takeN)
    if (!take) throw new Error(`${scene} has no take ${takeN}`)
    const s = this.story
    const final = (text ?? take.text).trim()
    s.write(`manuscript/${scene}.md`, final + '\n')
    if (!s.order().includes(scene)) s.write('manuscript/order.md', s.readOr('manuscript/order.md').trimEnd() + `\n- ${scene}\n`)
    this.background = this.background.then(() => this.afterKeep(scene, o)).catch((e) => this.#flag(scene, `the background update failed: ${(e as Error).message}`))
  }

  /**
   * After a scene is kept, the record keeper brings the state up to date and flags
   * contradictions, in one call. Hand edits win: a state file the user edited is
   * never overwritten.
   */
  async afterKeep(scene: string, o: { hold?: boolean } = {}): Promise<void> {
    await this.#keepRecords(scene, this.story.readOr(briefPath(scene)), this.context(), o.hold)
  }

  /** With `hold`, a take that contradicts the state changes nothing: its contradictions wait in #held for a rewrite. */
  async #keepRecords(scene: string, brief: string, ctx: ContextSet, hold = false): Promise<void> {
    const s = this.story
    s.remove('work/proposed')
    const contradictions: Contradiction[] = []
    const threads = s.exists('state/threads.md') ? [{ name: 'state', source: 'state/threads.md', text: s.read('state/threads.md') }] : []
    const tail = s.readOr('state/timeline.md').split('\n').filter((l) => l.startsWith('- ')).slice(-10).join('\n')
    await run(
      this.host,
      {
        agent: 'record-keeper',
        label: `${scene} · state`,
        task: `Propose the state updates for ${scene}. Rewrite snapshots whole with as of: ${scene}. Flag anything in it that contradicts the state.`,
        settings: ctx.settings,
        inputs: [
          { name: 'formats', source: 'state formats', text: resource('templates/state.md').text },
          ...this.lore(brief).map((i) => ({ ...i, name: 'state' })),
          ...threads,
          ...(tail ? [{ name: 'state', source: 'state/timeline.md (last 10)', text: tail }] : []),
          { name: 'brief', source: `brief ${scene}`, text: brief },
          { name: 'scene', source: `manuscript/${scene}.md`, text: s.sceneText(scene) },
        ],
      },
      { logDir: this.logDir, tools: keeperTools(s, scene, contradictions, this.facts(ctx)) },
    )
    if (hold && contradictions.length) {
      this.#held.set(scene, contradictions)
      s.remove('work/proposed')
      return
    }
    for (const c of contradictions) this.#flag(scene, `contradiction: "${c.anchor}" vs ${c.contradicts}`)
    // The user's facts are theirs (SPEC §7): a change to a [user] line waits for the user.
    const waiting: { target: string; content: string; previous: string }[] = []
    for (const p of listProposals(s)) {
      const next = p.kind === 'append' ? p.previous.trimEnd() + '\n' + p.content : keepMarks(p.previous, p.content)
      const touched = ownedLinesTouched(p.previous, next)
      if (touched.length) {
        waiting.push({ target: p.target, content: next, previous: p.previous })
        this.#flag(scene, `the record keeper wants to change your facts in ${p.target} (${touched.map((l) => `"${l.trim()}"`).join('; ')}); accept or reject it in World & style`)
      } else this.world.write(p.target, next, 'record-keeper')
    }
    if (waiting.length) this.world.propose('record-keeper', `state after ${scene}`, waiting.map((w) => ({ kind: 'file', ...w })), `Changes to your facts after ${scene}.`)
    s.remove('work/proposed')
    archiveThreads(s)
    archiveTimeline(s)
  }

  // ---- Revise, Edit, state ----------------------------------------------------------

  /** Revise: the writer rewrites the selected text as asked. The new version is offered in place. */
  async revise(scene: string, selection: string, instruction: string, o: { onText?: (piece: string) => void } = {}): Promise<string> {
    const s = this.story
    const text = s.sceneText(scene)
    if (findQuote(text, selection).match === 'missing') throw new Error('The selected text is not in the scene')
    const ctx = this.context()
    const brief = s.readOr(briefPath(scene))
    const ref = this.reference(ctx)
    const res = await run(
      this.host,
      {
        agent: 'writer',
        label: `${scene} · revise`,
        task: 'Rewrite only the selected passage, as the reader asks. It must fit the text around it. Output only the new passage.',
        settings: ctx.settings,
        items: ctx.items,
        referenceText: ref ? fullText(ref) : undefined,
        inputs: [...this.lore(brief, instruction), ...(brief ? [{ name: 'brief', source: `brief ${scene}`, text: brief }] : []), { name: 'draft', source: `manuscript/${scene}.md`, text }, { name: 'selection', source: 'selected text', text: selection }, { name: 'instruction', source: 'the reader', text: instruction }],
      },
      { logDir: this.logDir, onText: o.onText },
    )
    return nonEmpty(res.text)
  }

  /** Accept a revision or a direct edit: the scene changes; later scenes may now conflict, so they are flagged. */
  replace(scene: string, selection: string, replacement: string): void {
    const text = this.story.sceneText(scene)
    const at = text.indexOf(selection)
    if (at === -1) throw new Error('The selected text is not in the scene')
    this.edit(scene, text.slice(0, at) + replacement + text.slice(at + selection.length))
  }

  /**
   * The scene changes; later scenes may now conflict, so they are flagged. When paid
   * calls are allowed, the record keeper reruns on the revised scene (SPEC §7).
   */
  edit(scene: string, text: string): void {
    if (!this.story.resolveScene(scene)) throw new Error(`There is no scene ${scene}`)
    this.world.write(`manuscript/${scene}.md`, text.trim() + '\n', 'user')
    const later = this.scenes().slice(this.scenes().indexOf(scene) + 1)
    for (const id of later) this.#flag(id, `${scene} was changed; this scene may now conflict with it`)
    if (this.host.client) this.background = this.background.then(() => this.afterKeep(scene)).catch((e) => this.#flag(scene, `the background update failed: ${(e as Error).message}`))
  }

  /** The user edits lore, characters or other state. Checked like any write; the lines they change become theirs. */
  editState(path: string, content: string): void {
    const rel = path.replace(/\\/g, '/')
    if (!/^state\/[\w./-]+\.md$/.test(rel) || rel.includes('..')) throw new Error('Only files under state/ can be edited here')
    const next = markOwned(this.story.readOr(rel), content.replace(/\r\n/g, '\n'))
    const errors = checkWrite(this.story, rel, next).filter((i) => i.severity === 'error')
    if (errors.length) throw new Error(renderIssues(errors))
    this.world.write(rel, next, 'user')
  }

  // ---- World & style ----------------------------------------------------------------

  /** A World & style request: the curator proposes a change for the user to accept (SPEC §6). */
  async ask(req: Parameters<typeof curate>[3]): Promise<WorldChange> {
    return curate(this.lib, this.work, this.host, req)
  }

  /**
   * Accept a proposed change. Scenes that mention what changed are checked again in
   * the background and flagged if they now conflict (SPEC §7).
   */
  accept(id: string, parts?: number[]): string[] {
    const files = this.world.accept(id, parts)
    const state = files.filter((f) => f.startsWith('state/'))
    if (state.length && this.host.client && this.scenes().length) this.background = this.background.then(async () => void (await this.recheck(state))).catch((e) => this.#flag(id, `the check after ${id} failed: ${(e as Error).message}`))
    return files
  }

  /** The record keeper reads the latest scenes that mention the changed files against the new state, and flags conflicts. Nothing is rewritten. */
  async recheck(paths: string[], most = 3): Promise<string[]> {
    const s = this.story
    const names = paths.flatMap((p) => {
      const base = p.split('/').pop()!.slice(0, -3).replace(/-/g, ' ')
      const heading = s.readOr(p).match(/^#\s+(.+)$/m)?.[1] ?? ''
      return [base, heading.toLowerCase(), heading.split(' ')[0]?.toLowerCase() ?? ''].filter((n) => n.length > 2 && !['key facts', 'key', 'threads'].includes(n))
    })
    const scenes = this.scenes()
      .filter((id) => names.length === 0 || names.some((n) => s.sceneText(id).toLowerCase().includes(n)))
      .slice(-most)
    const ctx = this.context()
    for (const scene of scenes) {
      const flags: Contradiction[] = []
      const [read, , flag] = keeperTools(s, scene, flags)
      await run(
        this.host,
        {
          agent: 'record-keeper',
          label: `${scene} · check`,
          task: `The state below was just changed by the reader. Do not change the state. Read ${scene} against it, and flag anything in the scene that now contradicts it.`,
          settings: ctx.settings,
          inputs: [
            { name: 'formats', source: 'state formats', text: resource('templates/state.md').text },
            ...paths.filter((p) => s.exists(p)).map((p) => ({ name: 'state', source: p, text: s.read(p) })),
            { name: 'scene', source: `manuscript/${scene}.md`, text: s.sceneText(scene) },
          ],
        },
        { logDir: this.logDir, tools: [read, flag] },
      )
      for (const c of flags) this.#flag(scene, `now conflicts with the changed state: "${c.anchor}" vs ${c.contradicts}`)
    }
    return scenes
  }

  // ---- Write a chapter --------------------------------------------------------------

  /**
   * Write a chapter (SPEC §5): Continue and Keep, scene after scene, unattended,
   * until the chapter the outline gives ends, or `scenes` are written. When the
   * outline runs out, the curator proposes the next act; an unattended run may accept
   * it itself (`acceptActs`), otherwise it stops there for the user. An unattended run
   * may also accept the record keeper's changes to accepted facts (`acceptFacts`).
   */
  async writeChapter(o: { scenes?: number; direction?: string; newChapter?: boolean; acceptActs?: boolean; acceptFacts?: boolean; onScene?: (scene: string) => void }): Promise<string[]> {
    if (o.scenes === undefined && !outlineScenes(this.story).length) throw new Error('This work has no outline to say where the chapter ends: start it through World & style, or give a number of scenes')
    const done: string[] = []
    let chapter: string | undefined
    for (let i = 0; o.scenes === undefined || i < o.scenes; i++) {
      await this.background
      let next = this.nextScene(i === 0 && o.newChapter)
      // The chapter asked for is written: the outline running out after it is not this run's business.
      if (!next && o.scenes === undefined && done.length) break
      if (!next) {
        const change = await this.ask({ note: 'Write the next act.', nextAct: true })
        this.#flag(this.scenes().at(-1) ?? 'ch01/s01', `the outline ran out; the next act is proposed as ${change.id}`)
        if (!o.acceptActs) break
        this.accept(change.id)
        next = this.nextScene()
        if (!next) throw new Error(`The next act (${change.id}) planned no scene after ${this.scenes().at(-1)}`)
      }
      if (o.scenes === undefined) {
        const ch = next.split('/')[0]
        chapter ??= ch
        if (ch !== chapter) break
      }
      const { scene, take: first } = await this.continue({ direction: i === 0 ? o.direction : '', newChapter: i === 0 && o.newChapter })
      const take = this.context().settings.inference.optimize === 'auto' ? await this.#autoOptimize(scene, first) : first
      // Unattended, a take that contradicts the story so far goes back to the writer once.
      this.keep(scene, take.n, undefined, { hold: true })
      await this.background
      const held = this.#held.get(scene)
      if (held) {
        this.#held.delete(scene)
        this.host.log(`  ${scene} contradicts the story so far (${held.length}); asking again`)
        const why = `${held.map((c) => `"${c.anchor}" contradicts ${c.contradicts}`).join('; ')}. Write the whole scene again, consistent with the story so far`
        const retake = await this.write(scene, { fix: { answer: take.text, why } })
        this.keep(scene, retake.n)
        await this.background
      }
      // An unattended run may accept the record keeper's changes to the user's facts itself.
      if (o.acceptFacts) for (const c of this.world.pending().filter((x) => x.by === 'record-keeper')) this.world.accept(c.id)
      done.push(scene)
      o.onScene?.(scene)
    }
    return done
  }
}

