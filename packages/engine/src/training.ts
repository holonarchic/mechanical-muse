import { randomInt } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { findQuote, sharedRuns } from '../../core/src/index.ts'
import { type Library, type Reference, fullText, referencePassages, spread } from './library.ts'
import type { Input, Order } from './packet.ts'
import { type ContextSet, type Edit, ITEM_NAME, type Item, describeEdit, fill, parseItem, toRaw } from './profiles.ts'
import { AnswerError, type Host, ask, extractJson, nonEmpty } from './run.ts'
import { budgetFor } from './app.ts'
import { type MomentIndex, ensureMoments, momentPassages, pickExemplars } from './moments.ts'

/** How far a practice prompt strays from the reference: mostly far, one near (SPEC §8). */
export const VARIATIONS = ['far', 'near'] as const
export type Variation = (typeof VARIATIONS)[number]

export interface ScenePrompt {
  id: string
  variation: Variation
  text: string
  /** Kinds of moment the scene holds, from the reference's index (design 2026-12-14). */
  kinds?: string[]
}

/** One discriminator call: an unseen author passage and a draft, unlabeled; which is the author's, and how sure. */
export interface DiscriminatorCall {
  scene: string
  /** Index of the held-out author passage. */
  real: number
  /** Whether the draft was shown as A. */
  draftFirst: boolean
  correct: boolean
  sure: number
  tell: string
}

/** How well the discriminator tells a version's drafts from the author: 0.5 means it cannot; 1 means always, and sure. */
export interface Discriminated {
  score: number
  calls: DiscriminatorCall[]
}

export interface Comment {
  scene: string
  /** Highlighted text, word for word from the draft. Empty: about the whole draft. */
  quote: string
  text: string
}

export interface Round {
  n: number
  mode: 'steered' | 'automatic'
  /** `edit`: try the evaluator's edits. `prune`: try the profile without one item. */
  kind: 'edit' | 'prune'
  state: 'review' | 'question' | 'proposed' | 'compare' | 'done'
  scenes: string[]
  comments: Comment[]
  question?: string
  answers: string[]
  faults: { what: string; scenes: string[]; quote?: string }[]
  /** What the evaluator proposed. */
  proposals: Edit[]
  /** What was tried: the proposals as approved, perhaps changed by the user. */
  tried: Edit[]
  /** Which version is shown as A, per scene. Hidden from the user until the round is decided. */
  shownFirst: Record<string, 'before' | 'after'>
  /** The user's blind choices. */
  picks: Record<string, 'A' | 'B'>
  /** The comparer's choices in both orders. */
  votes: Record<string, { first: 'A' | 'B'; second: 'A' | 'B'; winner: 'before' | 'after' | 'split' }>
  /** Automatic rounds with enough held-out author passages: the discriminator's verdict on each version. */
  discriminated?: { before?: Discriminated; after?: Discriminated }
  result?: 'kept' | 'dropped'
  why?: string
  at: string
}

export interface Session {
  prompts: ScenePrompt[]
  rounds: number
  /** Where the rotation of removal tests stands. */
  pruneAt?: number
}

const pad = (n: number) => String(n).padStart(2, '0')
const shuffle = <T>(list: T[]): T[] => {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Training for one profile (SPEC §8). Everything lives in <profile>/training/: the
 * scene prompts, every round with every draft, and the log of every packet. Nothing is overwritten, so no good version is lost.
 */
const DIALOGUE_LINES = 30

/** Lines inside quotation marks, in order, at most `max`. */
export function spokenLines(text: string, max: number): string[] {
  return [...text.matchAll(/"([^"\n]{2,300})"|“([^”\n]{2,300})”|「([^」\n]{2,300})」/g)].map((m) => (m[1] ?? m[2] ?? m[3]).trim()).filter(Boolean).slice(0, max)
}

export class Trainer {
  readonly lib: Library
  readonly ref: string
  readonly host: Host
  readonly dir: string
  /** Set by the app to stop an automatic run after the step in progress. */
  stopRequested = false

  constructor(lib: Library, ref: string, host: Host) {
    this.lib = lib
    this.ref = ref
    this.host = host
    this.dir = join(lib.profileDir(ref), 'training')
    lib.loadProfile(ref)
  }

  // ---- files ------------------------------------------------------------------------

  #read<T>(rel: string, fallback: T): T {
    const p = join(this.dir, rel)
    return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T) : fallback
  }

  #put(rel: string, value: unknown): void {
    const p = join(this.dir, rel)
    mkdirSync(join(p, '..'), { recursive: true })
    writeFileSync(p, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n')
  }

  session(): Session {
    return this.#read<Session>('session.json', { prompts: [], rounds: 0 })
  }

  #saveSession(s: Session): void {
    this.#put('session.json', s)
  }

  round(n: number): Round {
    const r = this.#read<Round | undefined>(`rounds/${pad(n)}/round.json`, undefined)
    if (!r) throw new Error(`There is no round ${n}`)
    return r
  }

  #saveRound(r: Round): void {
    this.#put(`rounds/${pad(r.n)}/round.json`, r)
  }

  rounds(): Round[] {
    const dir = join(this.dir, 'rounds')
    if (!existsSync(dir)) return []
    return readdirSync(dir).filter((d) => /^\d+$/.test(d)).sort().map((d) => this.round(Number(d)))
  }

  draft(n: number, scene: string, which: 'before' | 'after'): string {
    const p = join(this.dir, 'rounds', pad(n), `${scene}.${which}.md`)
    return existsSync(p) ? readFileSync(p, 'utf8').trim() : ''
  }

  get logDir(): string {
    return this.dir
  }

  // ---- context ----------------------------------------------------------------------

  context(overlay: Edit[] = []): ContextSet {
    return this.lib.resolve(this.ref, overlay)
  }

  reference(ctx = this.context()): Reference | undefined {
    return ctx.reference && this.lib.hasReference(ctx.reference) ? this.lib.reference(ctx.reference) : undefined
  }

  /** Passages for agents that read the reference: varied, from across the training chapters. */
  #readerInputs(ctx: ContextSet, turn: number, count = ctx.settings.training.readerPassages, words = 350): Input[] {
    const ref = this.reference(ctx)
    if (!ref) return []
    return spread(referencePassages(ref, words), count, turn).map((text, i) => ({ name: 'reference', source: `${ref.name} ${ref.kind === 'guideline' ? 'guideline' : `passage ${i + 1}`}`, text }))
  }

  /**
   * What drafts are measured against (SPEC §8): the reference if there is one;
   * otherwise the profile's own items, as a standard. Neither: only steered rounds.
   */
  #standard(ctx: ContextSet): Input[] {
    if (this.reference(ctx)) return []
    const own = ctx.items.filter((i) => !i.fixed && i.for.includes('writer'))
    if (!own.length) return []
    return [{ name: 'standard', source: `rules of ${this.ref}`, text: own.map((i) => `- ${i.text}`).join('\n') }]
  }

  /**
   * The reference's spoken lines next to the drafts', so the evaluator can compare how people
   * talk in each. What it makes of them is its own call (GOAL.md: we never tell it what to look for).
   */
  #dialogue(ctx: ContextSet, turn: number, drafts: string[]): Input[] {
    const ref = this.reference(ctx)
    if (!ref || ref.kind === 'guideline') return []
    const passages = spread(referencePassages(ref, ctx.settings.training.evaluatorPassageWords), ctx.settings.training.evaluatorPassages, turn)
    const book = spokenLines(passages.join('\n'), DIALOGUE_LINES)
    const ours = spokenLines(drafts.join('\n'), DIALOGUE_LINES)
    if (book.length < 3 || ours.length < 3) return []
    const list = (l: string[]) => l.map((x) => `- ${x}`).join('\n')
    return [{ name: 'dialogue', source: 'spoken lines, side by side', text: `In the reference:\n${list(book)}\n\nIn the drafts:\n${list(ours)}` }]
  }

  /** The reference's kinds of moment, when it is a text (indexed once, shared with the reader). */
  async moments(ctx = this.context()): Promise<MomentIndex | undefined> {
    const ref = this.reference(ctx)
    if (!ref || ref.kind === 'guideline') return undefined
    return ensureMoments(this.lib, ref, this.host, ctx.settings, this.logDir)
  }

  /** Held-out passages are for the discriminator only; the writer never sees them in training. */
  isHeldOut(n: number, ctx = this.context()): boolean {
    const every = ctx.settings.training.holdoutEvery
    return every > 0 && n % every === Math.floor(every / 2)
  }

  /**
   * The discriminator needs the author's own passages it has not been shown: with fewer than two held
   * out, or fewer than two left for the writer, automatic rounds fall back to the comparer.
   */
  discriminatorMode(index: MomentIndex | undefined, ctx = this.context()): boolean {
    if (!index) return false
    const held = index.tags.filter((_, n) => this.isHeldOut(n, ctx)).length
    return held >= 2 && index.tags.length - held >= 2
  }

  /** Automatic rounds need something to measure against. */
  canRunAutomatic(ctx = this.context()): boolean {
    return Boolean(this.reference(ctx)) || this.#standard(ctx).length > 0
  }

  /** The work's own world, for the near practice prompt, when optimizing a work. */
  #world(): Input[] {
    const work = this.ref.match(/^works\/(.+)$/)?.[1]
    if (!work) return []
    const book = this.lib.story(work).readOr('outline/book.md').trim()
    return book ? [{ name: 'world', source: `works/${work} outline/book.md`, text: book }] : []
  }

  prompt(id: string): ScenePrompt {
    const p = this.session().prompts.find((x) => x.id === id)
    if (!p) throw new Error(`There is no scene prompt ${id}`)
    return p
  }

  // ---- scene prompts ----------------------------------------------------------------

  /** The user writes a prompt; needed when there is no reference or guideline. */
  addPrompt(text: string, o: { variation?: Variation } = {}): ScenePrompt {
    const s = this.session()
    const p: ScenePrompt = { id: `p${pad(s.prompts.length + 1)}`, variation: o.variation ?? 'far', text: nonEmptyText(text) }
    s.prompts.push(p)
    this.#saveSession(s)
    return p
  }

  /**
   * The scene-setter makes new scenes to practice on, never recreations (SPEC §8):
   * mostly far from the reference, plus one near it.
   */
  async makePrompts(): Promise<ScenePrompt[]> {
    const want = this.context().settings.training.prompts
    const index = await this.moments()
    if (index && this.discriminatorMode(index)) return this.#makeMomentPrompts(index, want)
    const s = this.session()
    const need = new Map<Variation, number>(VARIATIONS.map((v) => [v, 0]))
    const has = (v: Variation) => s.prompts.filter((p) => p.variation === v).length
    need.set('near', Math.max(0, Math.min(1, want) - has('near')))
    need.set('far', Math.max(0, want - Math.min(1, want) - has('far')))
    if (![...need.values()].some(Boolean)) return []
    const scenes = await this.askScenePrompts(need, s.prompts.map((p) => p.text), 'scene prompts')
    const added: ScenePrompt[] = []
    for (const lvl of VARIATIONS) {
      for (const x of scenes.filter((x) => x.variation === lvl).slice(0, need.get(lvl))) {
        added.push({ id: `p${pad(s.prompts.length + added.length + 1)}`, variation: lvl, text: x.prompt.trim() })
      }
    }
    s.prompts.push(...added)
    this.#saveSession(s)
    return added
  }

  /**
   * Practice that runs the real path (design 2026-12-14): every prompt is a new scene in the
   * work's world (or the reference's), with its cast and kind of narration, holding kinds of
   * moment in the proportions the reference has them. Prompts made before kinds existed are
   * set aside, not deleted.
   */
  async #makeMomentPrompts(index: MomentIndex, want: number): Promise<ScenePrompt[]> {
    const s = this.session()
    const have = s.prompts.filter((p) => p.kinds?.length)
    if (have.length >= want) return []
    const ctx = this.context()
    const counts = index.kinds.map((k) => ({ k: k.name, n: index.tags.filter((t) => t.includes(k.name)).length })).filter((x) => x.n > 0)
    const total = counts.reduce((a, b) => a + b.n, 0)
    // Largest remainder: each kind gets its share of the prompts still needed.
    const need = want - have.length
    const share = counts.map((c) => ({ ...c, q: (c.n / total) * need }))
    const slots = share.map((c) => ({ k: c.k, n: Math.floor(c.q), r: c.q - Math.floor(c.q) }))
    for (const c of [...slots].sort((a, b) => b.r - a.r).slice(0, need - slots.reduce((a, b) => a + b.n, 0))) c.n++
    const plan = slots.flatMap((c) => Array.from({ length: c.n }, () => c.k))
    const world = this.#world()
    const answer = await ask(
      this.host,
      {
        agent: 'scene-setter',
        label: 'scene prompts by kind of moment',
        task: [
          `Write ${plan.length} new scene prompts for practice, one per line of the list below, each holding the kind of moment named.`,
          world.length ? 'Set them in the world of the story in <world>, with its people and its kind of narration, as new scenes that story could hold.' : "Set them in the reference's world, with its people and its kind of narration, as new scenes with new events, never ones it already has.",
          `Each prompt is two to four sentences: who is there, what happens, and whose point of view tells it, as the reference does.`,
          `Kinds of moment:\n${index.kinds.map((k) => `- ${k.name}: ${k.description}`).join('\n')}`,
          `The list:\n${plan.map((k, i) => `${i + 1}. ${k}`).join('\n')}`,
          'Return only JSON: {"scenes": [{"kind": "...", "prompt": "..."}]}',
        ].join('\n\n'),
        settings: ctx.settings,
        items: ctx.items,
        inputs: [...this.#readerInputs(ctx, 0, ctx.settings.training.readerPassages * 2), ...world, ...(have.length ? [{ name: 'avoid', source: 'prompts so far', text: have.map((p) => `- ${p.text}`).join('\n') }] : [])],
      },
      { logDir: this.logDir },
      (res) => {
        const v = extractJson(res.text) as { scenes?: { kind?: unknown; prompt?: unknown }[] } | undefined
        if (!Array.isArray(v?.scenes)) throw new AnswerError('the answer must be the JSON object with a "scenes" list')
        const got = v.scenes.filter((x) => typeof x?.prompt === 'string' && x.prompt.trim()).map((x) => ({ kind: String(x.kind ?? ''), prompt: String(x.prompt).trim() }))
        if (got.length < plan.length) throw new AnswerError(`write all ${plan.length} prompts`)
        const ref = this.reference(ctx)
        const copied = ref ? got.flatMap((x) => sharedRuns(x.prompt, fullText(ref), ctx.settings.maxSharedRun)) : []
        if (copied.length) throw new AnswerError(`the prompts copy the reference's wording; say these another way: ${copied.map((c) => `"${c}"`).join('; ')}`)
        return got.slice(0, plan.length)
      },
    )
    const added = answer.map((x, i) => ({ id: `p${pad(s.prompts.length + i + 1)}`, variation: 'near' as Variation, text: x.prompt, kinds: [plan[i]] }))
    s.prompts.push(...added)
    this.#saveSession(s)
    return added
  }

  /** Ask the scene-setter for new prompts: `counts` per variation level. Code checks their number and that nothing is copied. */
  async askScenePrompts(counts: Map<Variation, number>, avoid: string[], label: string): Promise<{ variation: Variation; prompt: string }[]> {
    const ctx = this.context()
    const ref = this.reference(ctx)
    if (!this.canRunAutomatic(ctx)) throw new Error(`Profile ${this.ref} has no reference and no rules of its own, so scene prompts must be written by hand`)
    const world = this.#world()
    const total = [...counts.values()].reduce((a, b) => a + b, 0)
    return ask(
      this.host,
      {
        agent: 'scene-setter',
        label,
        task: `Write ${total} new scene prompts. How many at each variation level: ${VARIATIONS.map((v) => `${v}: ${counts.get(v) ?? 0}`).join(', ')}. Near: the same world, genre, tone and kind of interaction as the reference, with new events. Far: only the broad background, tone and kind of interaction stay; the situation and imagery are new.${world.length ? ' A "near" prompt is set in the world of the story in <world>, as a new scene that story could hold; "far" prompts stay far from it.' : ''}\nReturn only JSON: {"scenes": [{"variation": "far", "prompt": "..."}]}`,
        settings: ctx.settings,
        items: ctx.items,
        inputs: [...this.#readerInputs(ctx, 0, ctx.settings.training.readerPassages * 2), ...this.#standard(ctx), ...world, ...(avoid.length ? [{ name: 'avoid', source: 'prompts so far', text: avoid.map((p) => `- ${p}`).join('\n') }] : [])],
      },
      { logDir: this.logDir },
      (res) => {
        const v = extractJson(res.text) as { scenes?: { variation?: unknown; prompt?: unknown }[] } | undefined
        if (!Array.isArray(v?.scenes)) throw new AnswerError('the answer must be the JSON object with a "scenes" list')
        const got = v.scenes.filter((x) => VARIATIONS.includes(x?.variation as Variation) && typeof x.prompt === 'string' && x.prompt.trim()) as { variation: Variation; prompt: string }[]
        for (const lvl of VARIATIONS) {
          const n = counts.get(lvl) ?? 0
          if (got.filter((x) => x.variation === lvl).length < n) throw new AnswerError(`it needs ${n} prompt(s) at "${lvl}"`)
        }
        const copied = ref ? got.flatMap((x) => sharedRuns(x.prompt, fullText(ref), ctx.settings.maxSharedRun)) : []
        if (copied.length) throw new AnswerError(`the prompts copy the reference's wording; say these another way: ${copied.map((c) => `"${c}"`).join('; ')}`)
        return got
      },
    )
  }

  // ---- writing ----------------------------------------------------------------------

  #writerOrder(ctx: ContextSet, prompt: ScenePrompt, label: string, turn: number, notes?: string, index?: MomentIndex): Order {
    const ref = this.reference(ctx)
    const show = ctx.settings.referenceForWriter === 'passages' && ref
    // With kinds of moment, the writer gets what it gets in a chapter: passages of the scene's kinds, never held-out ones.
    const passages = !show ? [] : index && prompt.kinds?.length ? pickExemplars(index, momentPassages(ref, index.words), prompt.kinds, ctx.settings.inference.exemplarWords, turn, (n) => !this.isHeldOut(n, ctx)).map((p) => p.text) : spread(referencePassages(ref), ctx.settings.training.writerPassages, turn)
    // Drafts tested against the author's passages are as long as one.
    const words = index && prompt.kinds?.length ? index.words : ctx.settings.training.sceneWords
    return {
      agent: 'writer',
      label,
      task: `Write this scene, about ${words} words. Output only the scene's prose.`,
      settings: ctx.settings,
      items: ctx.items,
      referenceText: ref ? fullText(ref) : undefined,
      inputs: [
        ...passages.map((text, i) => ({ name: 'reference', source: `${ref!.name} passage ${i + 1}`, text })),
        { name: 'scene', source: `scene prompt ${prompt.id}`, text: prompt.text },
        ...(notes ? [{ name: 'notes', source: 'evaluator notes for this draft', text: notes }] : []),
      ],
    }
  }

  /** One draft of one scene prompt with the given context set. */
  async draftScene(ctx: ContextSet, prompt: ScenePrompt, label: string, turn: number, notes?: string): Promise<string> {
    const index = prompt.kinds?.length ? await this.moments(ctx) : undefined
    return ask(this.host, this.#writerOrder(ctx, prompt, label, turn, notes, index), { logDir: this.logDir }, (r) => nonEmpty(r.text))
  }

  /** Before/after pairs the writer borrowed from (SPEC §8): the names of items whose examples it copied. */
  #borrowed(ctx: ContextSet, drafts: string[]): string[] {
    const max = ctx.settings.maxSharedRun
    return ctx.items.filter((i) => i.examples.some((e) => drafts.some((d) => sharedRuns(d, e.after, max).length || sharedRuns(d, e.before, max).length))).map((i) => i.name)
  }

  // ---- rounds -----------------------------------------------------------------------

  /** Practice prompts for round n: they rotate, so every prompt gets used. */
  #scenesFor(n: number): string[] {
    const ctx = this.context()
    const all = this.session().prompts
    const practice = all.some((p) => p.kinds?.length) ? all.filter((p) => p.kinds?.length) : all
    const k = Math.min(ctx.settings.training.scenes, practice.length)
    if (!k) throw new Error('There are no practice prompts yet')
    return Array.from({ length: k }, (_, i) => practice[((n - 1) * k + i) % practice.length].id)
  }

  /** Step 1: the writer drafts the round's scenes with the current context set. */
  async startRound(mode: Round['mode'], kind: Round['kind'] = 'edit', pruneItem?: string): Promise<Round> {
    const open = this.rounds().find((r) => r.state !== 'done')
    if (open) throw new Error(`Round ${open.n} is not finished`)
    const s = this.session()
    const n = s.rounds + 1
    const r: Round = { n, mode, kind, state: 'review', scenes: this.#scenesFor(n), comments: [], answers: [], faults: [], proposals: [], tried: [], shownFirst: {}, picks: {}, votes: {}, at: new Date().toISOString() }
    s.rounds = n
    this.#saveSession(s)
    this.#saveRound(r)
    const ctx = this.context()
    for (const id of r.scenes) this.#saveDraft(r, id, 'before', await this.draftScene(ctx, this.prompt(id), `round ${n} · ${id} · before`, n))
    this.#dropBorrowedExamples(ctx, r.scenes.map((id) => this.draft(n, id, 'before')))
    if (kind === 'prune') {
      if (!pruneItem) throw new Error('A prune round needs an item')
      const own = this.lib.loadProfile(this.ref).items[pruneItem]
      r.tried = [{ op: own && !('off' in own) ? 'remove' : 'off', name: pruneItem, why: 'Is the writing worse without it?' }]
      r.state = 'proposed'
      this.#saveRound(r)
      return this.redraft(n)
    }
    return r
  }

  #saveDraft(r: Round, scene: string, which: 'before' | 'after', text: string): void {
    this.#put(`rounds/${pad(r.n)}/${scene}.${which}.md`, text + '\n')
  }

  #dropBorrowedExamples(ctx: ContextSet, drafts: string[]): void {
    const own = this.lib.loadProfile(this.ref).items
    for (const name of this.#borrowed(ctx, drafts)) {
      const e = own[name]
      if (!e || 'off' in e) continue
      this.lib.editProfile(this.ref, [{ op: 'set', name, item: { ...e, examples: [] } }], `removed the examples of ${name}: the writer borrowed from them`)
      this.host.log(`Removed the examples of ${name}: the writer borrowed their wording`)
    }
  }

  /** Steered: the user highlights text in a draft and says what is wrong. */
  comment(n: number, c: Comment): Round {
    const r = this.round(n)
    if (r.state !== 'review') throw new Error(`Round ${n} is not taking comments`)
    if (!r.scenes.includes(c.scene)) throw new Error(`Scene ${c.scene} is not in round ${n}`)
    if (c.quote && findQuote(this.draft(n, c.scene, 'before'), c.quote).match === 'missing') throw new Error('The highlighted text is not in the draft')
    r.comments.push({ scene: c.scene, quote: c.quote.trim(), text: nonEmptyText(c.text) })
    this.#saveRound(r)
    return r
  }

  removeComment(n: number, index: number): Round {
    const r = this.round(n)
    if (r.state !== 'review') throw new Error(`Round ${n} is not taking comments`)
    r.comments.splice(index, 1)
    this.#saveRound(r)
    return r
  }

  #renderContextSet(ctx: ContextSet): string {
    const own = ctx.items.filter((i) => !i.fixed)
    const lines = own.map((i) => {
      const from = i.from === this.ref ? 'this profile' : `inherited from ${i.from}`
      const extra = [i.nearTask ? 'sits next to the task' : '', i.required ? 'required' : '', i.priority ? `priority ${i.priority}` : ''].filter(Boolean).join(', ')
      return [`## ${i.name} (${from}${extra ? `; ${extra}` : ''})`, i.text, ...i.examples.map((e) => `example before: ${e.before}\nexample after: ${e.after}`)].join('\n')
    })
    return [
      `The writer sees the reference: ${ctx.settings.referenceForWriter}.`,
      own.length ? lines.join('\n\n') : '(no rules yet: the writer is using its own habits)',
      ...(ctx.off.length ? [`Switched off: ${ctx.off.map((o) => `${o.name} (by ${o.by})`).join(', ')}`] : []),
    ].join('\n\n')
  }

  #history(): string {
    const lines: string[] = []
    for (const r of this.rounds().filter((x) => x.state === 'done').slice(-8)) {
      lines.push(`Round ${r.n}${r.kind === 'prune' ? ' (removal test)' : ''}: tried ${r.tried.map(describeEdit).join('; ') || 'nothing'} → ${r.result}${r.why ? ` (${r.why})` : ''}`)
    }
    return lines.join('\n')
  }

  /**
   * Steps 2-3: the evaluator finds faults (automatic) or turns the user's comments
   * into edits (steered), and proposes one to three edits to single items.
   */
  async propose(n: number): Promise<Round> {
    const r = this.round(n)
    if (r.state !== 'review' && r.state !== 'question') throw new Error(`Round ${n} is not waiting for proposals`)
    if (r.mode === 'steered' && !r.comments.length) throw new Error('Comment on the drafts first')
    const ctx = this.context()
    const max = ctx.settings.training.maxEdits
    const drafts = r.scenes.map((id) => ({ id, text: this.draft(n, id, 'before') }))
    const steered = r.mode === 'steered'
    const shownPassages = this.#readerInputs(ctx, n, ctx.settings.training.evaluatorPassages, ctx.settings.training.evaluatorPassageWords)
    const task = [
      steered
        ? `The user commented on these drafts. Turn the comments into edits to the context set. If a comment is unclear, ask one question instead.`
        : this.reference(ctx)
          ? `Find what separates these drafts from the author. Faults that recur across scenes matter most; ignore what the writer already does well.`
          : `There is no reference: the context set is the standard. Find where these drafts fail to follow it. Faults that recur across scenes matter most; ignore what the writer already does well.`,
      `Propose 1 to ${max} edits, each to a single item. "set" adds or replaces an item (an inherited item is replaced in this profile only); "off" switches an inherited item off; "remove" deletes this profile's own entry.`,
      steered ? '' : 'A fault may be something the drafts lack: then quote the author\'s passage where it shows, instead of a draft.',
      `Return only JSON: {"question": null, "faults": [{"what": "...", "scenes": ["${drafts[0]?.id ?? 'p01'}"], "quote": "exact words from a draft, or from the author's passage for something the drafts lack"}], "edits": [{"op": "set", "name": "lower-case-name", "text": "...", "near_task": false, "priority": 0, "examples": [], "why": "...", "note": "..."}]}`,
    ]
      .filter(Boolean)
      .join('\n\n')
    const res = await ask(
      this.host,
      {
        agent: 'evaluator',
        label: `round ${n} · proposals`,
        task,
        settings: ctx.settings,
        inputs: [
          // Whole scenes, not excerpts: what a voice is shows over a scene, as the drafts are.
          ...shownPassages,
          { name: 'context-set', source: `context set of ${this.ref}`, text: this.#renderContextSet(ctx) },
          { name: 'history', source: 'earlier rounds', text: this.#history() },
          ...(steered ? [{ name: 'comments', source: 'user comments', text: r.comments.map((c) => `- ${c.scene}${c.quote ? ` "${c.quote}"` : ''}: ${c.text}`).join('\n') }] : []),
          ...(r.question ? [{ name: 'answers', source: 'user answers', text: `You asked: ${r.question}\n${r.answers.map((a) => `The user answered: ${a}`).join('\n')}` }] : []),
          ...drafts.map((d) => ({ name: 'drafts', source: `draft ${d.id}`, text: `Scene prompt: ${this.prompt(d.id).text}\n\n${d.text}` })),
          ...this.#tells(r.discriminated?.before),
          ...this.#dialogue(ctx, n, drafts.map((d) => d.text)),
        ],
      },
      { logDir: this.logDir },
      (res) => this.#parseProposals(res.text, ctx, drafts.map((d) => d.text), steered, max, shownPassages.map((p) => p.text)),
    )
    if ('question' in res) {
      r.state = 'question'
      r.question = res.question
    } else {
      r.state = 'proposed'
      r.faults = res.faults
      r.proposals = res.edits
      delete r.question
    }
    this.#saveRound(r)
    return r
  }

  #parseProposals(text: string, ctx: ContextSet, drafts: string[], steered: boolean, max: number, passages: string[] = []): { question: string } | { faults: Round['faults']; edits: Edit[] } {
    const v = extractJson(text) as { question?: unknown; faults?: unknown; edits?: unknown } | undefined
    if (!v || typeof v !== 'object') throw new AnswerError('the answer must be the JSON object')
    if (steered && typeof v.question === 'string' && v.question.trim()) return { question: v.question.trim() }
    const faults = (Array.isArray(v.faults) ? v.faults : [])
      .filter((f) => typeof f?.what === 'string')
      .map((f) => ({ what: String(f.what), scenes: Array.isArray(f.scenes) ? f.scenes.map(String) : [], ...(typeof f.quote === 'string' && f.quote ? { quote: f.quote } : {}) }))
      .filter((f) => !f.quote || [...drafts, ...passages].some((d) => findQuote(d, f.quote!).match !== 'missing'))
    if (!Array.isArray(v.edits) || !v.edits.length) throw new AnswerError('"edits" must list at least one edit')
    if (v.edits.length > max) throw new AnswerError(`propose at most ${max} edits`)
    const edits: Edit[] = v.edits.map((e: Record<string, unknown>) => {
      const name = String(e?.name ?? '')
      if (!ITEM_NAME.test(name)) throw new AnswerError(`item name "${name}" must be lower-case letters, digits and hyphens`)
      const why = typeof e.why === 'string' ? e.why : undefined
      const note = typeof e.note === 'string' && e.note.trim() ? e.note.trim() : undefined
      if (e.op === 'off' || e.op === 'remove') return { op: e.op, name, why, note } as Edit
      if (e.op !== 'set') throw new AnswerError(`op must be set, off or remove (got ${JSON.stringify(e.op)})`)
      const examples = Array.isArray(e.examples) ? (e.examples as { before?: unknown; after?: unknown }[]) : []
      for (const ex of examples) {
        if (typeof ex?.before !== 'string' || typeof ex.after !== 'string') throw new AnswerError('each example needs "before" and "after"')
        if (!drafts.some((d) => findQuote(d, ex.before as string).match !== 'missing')) throw new AnswerError(`an example's "before" must be copied word for word from the writer's drafts: "${ex.before}"`)
      }
      // A placeholder nothing fills reaches the writer as {{name}}: refuse it.
      const unfilled = fill(String(e.text ?? ''), ctx.settings.placeholders).unfilled
      if (unfilled.length) throw new AnswerError(`"${name}" uses ${unfilled.map((u) => `{{${u}}}`).join(', ')}, which nothing fills in. Known placeholders: ${Object.keys(ctx.settings.placeholders).map((k) => `{{${k}}}`).join(', ') || 'none'}. Say it without them`)
      let item: Item
      try {
        item = parseItem(name, toRaw({ text: String(e.text ?? ''), nearTask: e.near_task === true, priority: typeof e.priority === 'number' ? e.priority : 0, examples: examples as Item['examples'] })) as Item
      } catch (err) {
        throw new AnswerError((err as Error).message)
      }
      return { op: 'set', name, item, why, note }
    })
    try {
      this.lib.checkCopying(this.context(edits))
    } catch (err) {
      throw new AnswerError(`${(err as Error).message}. Rules must say it in other words`)
    }
    return { faults, edits }
  }

  /** Steered: answer the evaluator's question; it then proposes again. */
  async answer(n: number, text: string): Promise<Round> {
    const r = this.round(n)
    if (r.state !== 'question') throw new Error(`Round ${n} has no open question`)
    r.answers.push(nonEmptyText(text))
    this.#saveRound(r)
    return this.propose(n)
  }

  /** Step 4: approve edits (steered, perhaps changed) and have the writer redo the scenes with them. */
  async approve(n: number, edits?: Edit[]): Promise<Round> {
    const r = this.round(n)
    if (r.state !== 'proposed') throw new Error(`Round ${n} has no proposals to approve`)
    r.tried = edits ?? r.proposals
    if (!r.tried.length) throw new Error('Approve at least one edit, or discard the round')
    this.lib.checkCopying(this.context(r.tried))
    this.#saveRound(r)
    return this.redraft(n)
  }

  async redraft(n: number): Promise<Round> {
    const r = this.round(n)
    const ctx = this.context(r.tried)
    const notes = r.tried.map((e) => e.note).filter(Boolean).join('\n')
    for (const id of r.scenes) this.#saveDraft(r, id, 'after', await this.draftScene(ctx, this.prompt(id), `round ${n} · ${id} · after`, n, notes || undefined))
    // A pair the writer copied from comes off the edit before it can be kept.
    const borrowed = this.#borrowed(ctx, r.scenes.map((id) => this.draft(n, id, 'after')))
    r.tried = r.tried.map((e) => (e.op === 'set' && borrowed.includes(e.name) && e.item.examples.length ? { ...e, item: { ...e.item, examples: [] } } : e))
    r.state = 'compare'
    r.shownFirst = Object.fromEntries(r.scenes.map((id) => [id, randomInt(2) === 0 ? 'before' : 'after']))
    this.#saveRound(r)
    return r
  }

  /** Steered step 5: the user picks the better version of each scene, without knowing which is new. */
  pick(n: number, scene: string, choice: 'A' | 'B'): Round {
    const r = this.round(n)
    if (r.state !== 'compare' || r.mode !== 'steered') throw new Error(`Round ${n} is not waiting for your choice`)
    if (!r.scenes.includes(scene)) throw new Error(`Scene ${scene} is not in round ${n}`)
    r.picks[scene] = choice
    this.#saveRound(r)
    if (r.scenes.every((id) => r.picks[id])) {
      const preferred = (id: string) => (r.picks[id] === 'A' ? r.shownFirst[id] : other(r.shownFirst[id]))
      return this.#decide(r, r.scenes.filter((id) => preferred(id) === 'after').length, r.scenes.filter((id) => preferred(id) === 'before').length)
    }
    return r
  }

  /** Automatic step 5: the comparer, unlabeled, in both orders. */
  async compare(n: number): Promise<Round> {
    let r = this.round(n)
    if (r.state !== 'compare') throw new Error(`Round ${n} is not ready to compare`)
    const index = await this.moments()
    if (this.discriminatorMode(index) && r.scenes.every((id) => this.prompt(id).kinds?.length)) {
      r.discriminated ??= {}
      if (!r.discriminated.before) {
        r.discriminated.before = await this.discriminate(n, 'before', index!)
        this.#saveRound(r)
      }
      if (!r.discriminated.after) {
        r.discriminated.after = await this.discriminate(n, 'after', index!)
        this.#saveRound(r)
      }
      r = this.round(n)
      return this.#decideByJudge(r)
    }
    for (const id of r.scenes) {
      if (r.votes[id]) continue // decided before a stop
      r.votes[id] = await this.#comparePair(n, id, `round ${n} · ${id}`)
      this.#saveRound(r)
    }
    const wins = (w: 'before' | 'after') => r.scenes.filter((id) => r.votes[id].winner === w).length
    return this.#decide(r, wins('after'), wins('before'))
  }

  /**
   * The discriminator (design 2026-12-14): for each draft, an unseen author passage of the same kind
   * of moment and the draft, unlabeled, in both orders. It says which is the author's, how
   * sure, and what gave the other away. The score is how often it is right, weighted by how
   * sure: 0.5 means it cannot tell, so lower is closer to the author.
   */
  async discriminate(n: number, which: 'before' | 'after', index: MomentIndex): Promise<Discriminated> {
    const ctx = this.context()
    const ref = this.reference(ctx)!
    const r = this.round(n)
    const passages = momentPassages(ref, index.words)
    const held = passages.map((_, i) => i).filter((i) => this.isHeldOut(i, ctx))
    const shown = passages.map((_, i) => i).filter((i) => !this.isHeldOut(i, ctx))
    // A few passages the discriminator may read as the author's: never the ones it is asked about.
    const standard = spread(shown, ctx.settings.training.readerPassages, n).map((i, k) => ({ name: 'reference', source: `${ref.name} passage ${k + 1}`, text: passages[i] }))
    const calls: DiscriminatorCall[] = []
    for (const [s, id] of r.scenes.entries()) {
      const draft = this.draft(n, id, which)
      const kinds = this.prompt(id).kinds ?? []
      const same = held.filter((i) => index.tags[i].some((k) => kinds.includes(k)))
      const pool = same.length >= ctx.settings.training.realsPerScene ? same : held
      // The same real passages for both versions of a scene, so before and after face the same test.
      const reals = Array.from({ length: Math.min(ctx.settings.training.realsPerScene, pool.length) }, (_, k) => pool[(n + s + k) % pool.length])
      for (const real of reals) {
        for (const draftFirst of [true, false]) {
          const call = await ask(
            this.host,
            {
              agent: 'comparer',
              label: `round ${n} · ${id} · ${which} · real ${real + 1} · ${draftFirst ? 'draft first' : 'real first'}`,
              task: 'One of A and B is another passage by the author of the reference passages. The other was written by someone imitating that author. Their events differ; judge only how each is written. Which is by the author? Return only JSON: {"author": "A" or "B", "sure": 1 to 5, "tell": "what gave the other one away, with a short quote from it"}',
              settings: ctx.settings,
              inputs: [...standard, { name: 'version-a', source: 'version A', text: draftFirst ? draft : passages[real] }, { name: 'version-b', source: 'version B', text: draftFirst ? passages[real] : draft }],
            },
            { logDir: this.logDir },
            (res) => {
              const v = extractJson(res.text) as { author?: unknown; sure?: unknown; tell?: unknown } | undefined
              if (v?.author !== 'A' && v?.author !== 'B') throw new AnswerError('the answer must be the JSON object with "author" set to "A" or "B"')
              const sure = Math.min(5, Math.max(1, Math.round(Number(v.sure) || 1)))
              return { author: v.author, sure, tell: typeof v.tell === 'string' ? v.tell : '' }
            },
          )
          const correct = call.author === (draftFirst ? 'B' : 'A')
          calls.push({ scene: id, real, draftFirst, correct, sure: call.sure, tell: correct ? call.tell : '' })
        }
      }
    }
    const score = calls.length ? calls.reduce((a, c) => a + 0.5 + (c.correct ? 0.5 : -0.5) * (c.sure / 5), 0) / calls.length : 0.5
    this.host.log(`  the discriminator on round ${n}, ${which}: ${score.toFixed(2)} (${calls.filter((c) => c.correct).length} of ${calls.length} right)`)
    return { score, calls }
  }

  /** What gave the drafts away, by the discriminator's own account: for the evaluator. */
  #tells(j: Discriminated | undefined): Input[] {
    const lines = (j?.calls ?? []).filter((c) => c.correct && c.tell.trim()).map((c) => `- ${c.scene} (sure ${c.sure} of 5): ${c.tell.trim()}`)
    return lines.length ? [{ name: 'tells', source: 'what gave the drafts away, according to a discriminator that told them from the author', text: lines.join('\n') }] : []
  }

  /** One before/after pair, judged in both orders. */
  async #comparePair(n: number, id: string, label: string): Promise<Round['votes'][string]> {
    const ctx = this.context()
    const before = this.draft(n, id, 'before')
    const after = this.draft(n, id, 'after')
    const vote = (aIs: 'before' | 'after') =>
      ask(
        this.host,
        {
          agent: 'comparer',
          label: `${label} · ${aIs === 'before' ? 'first' : 'second'} order`,
          task: `${this.reference(ctx) ? 'Which version is closer to how the author writes?' : 'Which version follows the standard better?'} Return only JSON: {"why": "one or two sentences", "closer": "A" or "B"}`,
          settings: ctx.settings,
          inputs: [...this.#readerInputs(ctx, n), ...this.#standard(ctx), { name: 'version-a', source: 'version A', text: aIs === 'before' ? before : after }, { name: 'version-b', source: 'version B', text: aIs === 'before' ? after : before }],
        },
        { logDir: this.logDir },
        (res) => {
          const c = (extractJson(res.text) as { closer?: unknown } | undefined)?.closer
          if (c !== 'A' && c !== 'B') throw new AnswerError('the answer must be the JSON object with "closer" set to "A" or "B"')
          return c
        },
      )
    const first = await vote('before')
    const second = await vote('after')
    const pickFirst = first === 'A' ? 'before' : 'after'
    const pickSecond = second === 'A' ? 'after' : 'before'
    return { first, second, winner: pickFirst === pickSecond ? pickFirst : 'split' }
  }

  /**
   * An edit stays if the new version wins enough scenes. A removal (prune) goes
   * through unless the version with the item wins enough: if the writing is no worse
   * without it, it is deleted (SPEC §8, removal rounds).
   */
  #decide(r: Round, afterWins: number, beforeWins: number): Round {
    const need = Math.min(this.context().settings.training.winsNeeded, r.scenes.length)
    const keep = r.kind === 'prune' ? beforeWins < need : afterWins >= need
    if (keep) this.lib.editProfile(this.ref, r.tried, `round ${r.n}: ${r.tried.map(describeEdit).join('; ')}`)
    // An item that has been through a round loses its untested mark (SPEC §8).
    const own = this.lib.loadProfile(this.ref).items
    const tested = r.tried.map((e) => e.name).filter((name) => {
      const e = own[name]
      return e && !('off' in e) && e.untested
    })
    if (tested.length) this.lib.editProfile(this.ref, tested.map((name) => ({ op: 'set', name, item: { ...(own[name] as Item), untested: false } }) as Edit), `tested in round ${r.n}: ${tested.join(', ')}`)
    r.result = keep ? 'kept' : 'dropped'
    r.why = r.kind === 'prune' ? `with the item won ${beforeWins} of ${r.scenes.length}; needed ${need} to stay` : `the new version won ${afterWins} of ${r.scenes.length}; needed ${need}`
    r.state = 'done'
    this.#saveRound(r)
    this.host.log(`Round ${r.n}: ${r.result} (${r.why})`)
    return r
  }

  /**
   * With the discriminator: an edit stays if the discriminator tells its drafts from the author less often, by
   * at least the margin. A removal goes through unless the discriminator tells the drafts without the
   * item from the author more often by more than the margin.
   */
  #decideByJudge(r: Round): Round {
    const m = this.context().settings.training.discriminatorMargin
    const before = r.discriminated!.before!.score
    const after = r.discriminated!.after!.score
    const keep = r.kind === 'prune' ? after <= before + m : after <= before - m
    if (keep) this.lib.editProfile(this.ref, r.tried, `round ${r.n}: ${r.tried.map(describeEdit).join('; ')}`)
    const own = this.lib.loadProfile(this.ref).items
    const tested = r.tried.map((e) => e.name).filter((name) => {
      const e = own[name]
      return e && !('off' in e) && e.untested
    })
    if (tested.length) this.lib.editProfile(this.ref, tested.map((name) => ({ op: 'set', name, item: { ...(own[name] as Item), untested: false } }) as Edit), `tested in round ${r.n}: ${tested.join(', ')}`)
    r.result = keep ? 'kept' : 'dropped'
    r.why = `the discriminator told drafts from the author ${before.toFixed(2)} with the old set, ${after.toFixed(2)} with the ${r.kind === 'prune' ? 'item removed' : 'edit'} (0.50: it cannot tell)`
    r.state = 'done'
    this.#saveRound(r)
    this.host.log(`Round ${r.n}: ${r.result} (${r.why})`)
    return r
  }

  /** Give up on an open round; its drafts stay. */
  discard(n: number): Round {
    const r = this.round(n)
    if (r.state === 'done') throw new Error(`Round ${n} is already finished`)
    r.state = 'done'
    r.result = 'dropped'
    r.why = 'discarded'
    this.#saveRound(r)
    return r
  }

  // ---- automatic --------------------------------------------------------------------

  /**
   * One unattended round: drafts, faults and edits, redrafts, comparison.
   * A round left open by a limit or a stop is picked up where it was, not started again.
   */
  async automaticRound(): Promise<Round> {
    const open = this.rounds().find((x) => x.state !== 'done')
    if (open && (open.mode !== 'automatic' || open.kind !== 'edit')) throw new Error(`Round ${open.n} is not finished`)
    let r = open ?? (await this.startRound('automatic'))
    if (r.state === 'review') {
      for (const id of r.scenes) if (!this.draft(r.n, id, 'before')) this.#saveDraft(r, id, 'before', await this.draftScene(this.context(), this.prompt(id), `round ${r.n} · ${id} · before`, r.n))
      const index = await this.moments()
      if (this.discriminatorMode(index) && r.scenes.every((id) => this.prompt(id).kinds?.length) && !r.discriminated?.before) {
        const before = await this.discriminate(r.n, 'before', index!)
        r.discriminated = { before }
        this.#saveRound(r)
        // Close enough already: the discriminator cannot tell these drafts from the author.
        if (before.score <= this.context().settings.training.discriminatorTarget) {
          r.state = 'done'
          r.result = 'dropped'
          r.why = `nothing to fix: the discriminator told the drafts from the author only ${before.score.toFixed(2)} (target ${this.context().settings.training.discriminatorTarget})`
          this.#saveRound(r)
          return r
        }
      }
      r = await this.propose(r.n)
    }
    if (r.state === 'question') throw new Error(`Round ${r.n} is waiting for an answer`)
    if (r.state === 'compare') return this.compare(r.n)
    await this.approve(r.n)
    return this.compare(r.n)
  }

  /**
   * Automatic training (SPEC §8): rounds until the user stops it, two rounds in a
   * row win nothing, or `maxRounds` is reached. Limits and the budget stop it too.
   */
  async train(maxRounds: number): Promise<string> {
    if (!this.session().prompts.length) await this.makePrompts()
    let losses = 0
    for (let i = 0; i < maxRounds; i++) {
      if (this.stopRequested) return 'stopped by the user'
      const r = await this.automaticRound()
      losses = r.result === 'kept' ? 0 : losses + 1
      if (losses >= 2) return 'two rounds in a row won nothing'
    }
    return `${maxRounds} round(s) done`
  }

  /** The next of this profile's own items to test for removal, in rotation, so no kept item is safe for good. */
  nextRemoval(): string | undefined {
    // Inherited items count too: a removal switches them off in this profile only.
    const own = this.context().items.filter((i) => !i.fixed && !i.required && i.for.includes('writer')).map((i) => i.name)
    if (!own.length) return undefined
    const s = this.session()
    const at = (s.pruneAt ?? 0) % own.length
    s.pruneAt = at + 1
    this.#saveSession(s)
    return own[at]
  }

  /** Before training ends: try the profile without each of its own items in turn (SPEC §8, removal rounds). */
  async prune(mode: Round['mode'], only?: string[]): Promise<Round[]> {
    const entries = Object.entries(this.lib.loadProfile(this.ref).items).filter(([name, e]) => !('off' in e) && (!only || only.includes(name)))
    // Untested items go first.
    const isUntested = (e: unknown) => Boolean((e as Item).untested)
    const own = [...entries.filter(([, e]) => isUntested(e)), ...entries.filter(([, e]) => !isUntested(e))].map(([name]) => name)
    const out: Round[] = []
    for (const name of own) {
      if (this.stopRequested) break
      const r = await this.startRound(mode, 'prune', name)
      out.push(mode === 'automatic' ? await this.compare(r.n) : r)
      if (mode === 'steered') break // The user judges one at a time.
    }
    return out
  }
}

export interface OptimizeReport {
  rounds: { n: number; kind: Round['kind']; tried: string; result?: string; why?: string }[]
  spent: number
  stopped: string
}

/**
 * Optimize on demand (SPEC §8), on a profile or a work: removal rounds for untested
 * items first, then edit rounds, all automatic. It stops when the user stops it, its
 * budget cap is reached (training.budget), two rounds in a row win nothing, or after
 * training.maxRounds. Edits apply only when a round is decided, so Continue uses the
 * profile as it stood when the round began, and reading goes on meanwhile.
 */
export async function optimize(t: Trainer, o: { maxRounds?: number; budget?: number; patience?: number } = {}): Promise<OptimizeReport> {
  const ctx = t.context()
  if (!t.canRunAutomatic(ctx)) throw new Error(`${t.ref} has no reference and no rules of its own to measure against: run steered rounds instead`)
  const budget = budgetFor(t.lib.root)
  const start = budget.state().spent
  const cap = o.budget ?? ctx.settings.training.budget
  const max = o.maxRounds ?? ctx.settings.training.maxRounds
  const patience = Math.max(1, o.patience ?? ctx.settings.training.patience)
  const spent = () => budget.state().spent - start
  const report: OptimizeReport = { rounds: [], spent: 0, stopped: '' }
  const stop = (why: string) => {
    report.spent = spent()
    report.stopped = why
    t.host.log(`Optimize stopped: ${why} ($${report.spent.toFixed(4)} spent)`)
    return report
  }
  if (!t.session().prompts.length) await t.makePrompts()
  const untested = () => Object.entries(t.lib.loadProfile(t.ref).items).filter(([, e]) => (e as Item).untested).map(([n]) => n)
  // With the discriminator, every kept item is re-tested for removal in turn, between edit rounds.
  const discriminating = t.discriminatorMode(await t.moments())
  let losses = 0
  let edits = 0
  for (let i = 0; i < max; i++) {
    if (t.stopRequested) return stop('stopped by the user')
    if (spent() >= cap) return stop(`its budget cap of $${cap.toFixed(2)} was reached`)
    const next = untested()[0]
    const rotate = !next && discriminating && edits >= 2 ? t.nextRemoval() : undefined
    const r = next ? (await t.prune('automatic', [next]))[0] : rotate ? await t.compare((await t.startRound('automatic', 'prune', rotate)).n) : await t.automaticRound()
    if (!r) break
    edits = r.kind === 'edit' ? edits + 1 : 0
    report.rounds.push({ n: r.n, kind: r.kind, tried: r.tried.map(describeEdit).join('; '), result: r.result, why: r.why })
    if (r.why?.startsWith('nothing to fix')) return stop(r.why)
    // A removal that goes through is a win too: the profile got simpler. With the discriminator, a removal
    // that fails is upkeep, not a loss.
    if (discriminating && r.kind === 'prune' && r.result !== 'kept') continue
    losses = r.result === 'kept' ? 0 : losses + 1
    if (losses >= patience) return stop(patience === 2 ? 'two rounds in a row won nothing' : `${patience} rounds in a row won nothing`)
  }
  return stop(`${max} round(s) done`)
}

const other = (w: 'before' | 'after') => (w === 'before' ? 'after' : 'before')

function nonEmptyText(text: string): string {
  if (!text.trim()) throw new Error('The text is empty')
  return text.trim()
}
