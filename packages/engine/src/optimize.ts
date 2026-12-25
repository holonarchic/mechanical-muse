import { findQuote } from '../../core/src/index.ts'
import type { Library } from './library.ts'
import type { Input } from './packet.ts'
import { type ContextSet, type Edit, type Entry, ITEM_NAME, type Item, describeEdit, fill, parseItem, toRaw } from './profiles.ts'
import { AnswerError, type Host, ask, extractJson } from './run.ts'

/**
 * Optimize (SPEC §8): training in the reader. A reviewer reads one take of a scene, with the
 * user's comments if there are any, and changes the work's writing context (its own profile
 * items) by one to a few edits. The edits are one *optimize commit*: they apply at once, and
 * Reoptimize or a revert takes exactly them back out. The story context (outline, state,
 * manuscript, briefs) is never touched here.
 */

/** A highlighted passage of the take, and what the user says about it. An empty quote: about the whole take. */
export interface Comment {
  quote: string
  text: string
}

/** What the reviewer found: what the author does, from a passage, and where the take departs from it. */
export interface Finding {
  author: string
  authorQuote: string
  take: string
  takeQuote: string
}

/** One thing the author does, described from the passages before the take is read, with the words that show it. */
export interface Trait {
  what: string
  quote: string
}

export interface Commit {
  id: string
  scene: string
  /** The take the reviewer read. */
  reviewed: number
  /** The take written with the commit's edits. */
  take?: number
  mode: 'optimize' | 'reoptimize'
  comments: Comment[]
  /** What the author does, described from the passages alone, before the reviewer read the take. */
  description?: Trait[]
  findings: Finding[]
  edits: Edit[]
  /** The work profile's own entries the edits touched, before and after (null: no entry). */
  prior: Record<string, Entry | null>
  after: Record<string, Entry | null>
  /** For Reoptimize: the commit it reverted first. */
  revertOf?: string
  reverted?: { at: string; by: 'reoptimize' | 'auto' | 'user'; why?: string }
  /** Unattended: the comparer's choice between the reviewed take and the new one, in both orders. */
  /** tie: the comparer chose a different take in each order, so it could not tell them apart. */
  verdict?: { kept: 'original' | 'optimized'; tie?: boolean; why: string[] }
  at: string
}

/** A rule made only of prohibitions pushes away from something without saying where to go. */
const PROHIBITION = /^(do not|don't|dont|never|avoid|no|stop|refrain|without)\b/i

/** True when every sentence of the rule forbids and none says what to do. Code checks the form, never the style. */
export function onlyProhibits(text: string): boolean {
  const sentences = text
    .split(/(?<=[.!?;:])\s+|\n+/)
    .map((s) => s.replace(/^[-*\d.)\s]+/, '').trim())
    .filter(Boolean)
  return sentences.length > 0 && sentences.every((s) => PROHIBITION.test(s))
}

/** The context set as the reviewer reads it: every rule, where it comes from, and what is switched off. */
export function renderContextSet(ctx: ContextSet, ref: string): string {
  const own = ctx.items.filter((i) => !i.fixed)
  const lines = own.map((i) => {
    const from = i.from === ref ? 'this work' : `inherited from ${i.from}`
    const extra = [i.nearTask ? 'sits next to the task' : '', i.required ? 'required' : '', i.priority ? `priority ${i.priority}` : ''].filter(Boolean).join(', ')
    return [`## ${i.name} (${from}${extra ? `; ${extra}` : ''})`, i.text, ...i.examples.map((e) => `example before: ${e.before}\nexample after: ${e.after}`)].join('\n')
  })
  return [
    `The writer sees the author's passages: ${ctx.settings.referenceForWriter === 'passages' ? 'yes' : 'no'}.`,
    own.length ? lines.join('\n\n') : '(no rules yet: the writer is using its own habits)',
    ...(ctx.off.length ? [`Switched off: ${ctx.off.map((o) => `${o.name} (by ${o.by})`).join(', ')}`] : []),
  ].join('\n\n')
}

/** Earlier commits, for the reviewer: what was tried, and what was reverted. */
export function renderHistory(commits: Commit[]): string {
  return commits
    .slice(-8)
    .map((c) => `${c.id} (${c.scene}): ${c.edits.map(describeEdit).join('; ') || 'nothing'}${c.reverted ? ` → reverted (${c.reverted.by}${c.reverted.why ? `: ${c.reverted.why}` : ''})` : ' → in force'}`)
    .join('\n')
}

export interface ReviewOrder {
  ctx: ContextSet
  /** The work's profile ref, works/<name>. */
  ref: string
  scene: string
  label: string
  logDir: string
  take: string
  brief: string
  /** The author's passages of the scene's kinds of moment, as `reference` inputs. Empty: no reference. */
  passages: Input[]
  /** What the author does, described from the passages before the take (describeAuthor). */
  description: Trait[]
  comments: Comment[]
  history: string
  max: number
  /** Throws when the edits would make a profile that copies the reference or does not resolve. */
  check: (edits: Edit[]) => void
}

/**
 * Step 1 of a review: the reviewer reads only the author's passages and describes what they
 * do, in every part of the prose, without the take, so the description is not shaped by the
 * take's faults (post-mortem 2026-12-22-stage-d-run-3). Quotes must be found word for word;
 * a point whose quote is not found is dropped.
 */
export async function describeAuthor(host: Host, o: { ctx: ContextSet; label: string; logDir: string; passages: Input[] }): Promise<Trait[]> {
  const task = [
    "Read only the author's passages. Describe what the author does in them, in every part of the prose: the narration between and around the spoken lines, how people talk, how a moment opens and ends, and anything else that marks this writing. Say what each thing adds, not only what it leaves out.",
    'Each point quotes a few exact words from a passage that show it.',
    'Return only JSON: {"description": [{"what": "what the author does", "quote": "exact words from a passage"}]}',
  ].join('\n\n')
  return ask(host, { agent: 'evaluator', label: o.label, task, settings: o.ctx.settings, inputs: o.passages }, { logDir: o.logDir }, (res) => {
    const v = extractJson(res.text) as { description?: unknown } | undefined
    const raw = Array.isArray(v?.description) ? (v.description as Record<string, unknown>[]) : []
    const traits = raw.map((t) => ({ what: String(t?.what ?? '').trim(), quote: String(t?.quote ?? '').trim() })).filter((t) => t.what)
    const found = traits.filter((t) => t.quote && o.passages.some((p) => findQuote(p.text, t.quote).match !== 'missing'))
    if (!found.length)
      throw new AnswerError(traits.length ? `no point's "quote" was found word for word in the passages (${traits.map((t) => `"${t.quote}"`).join('; ')}). Copy a few exact words` : 'the answer must be the JSON object with "description" listing what the author does')
    return found
  })
}

export const renderDescription = (traits: Trait[]) => traits.map((t) => `- ${t.what} ("${t.quote}")`).join('\n')

/** Content words of a rule, for telling whether two rules make the same point. */
const STOP = new Set('that this with from into then them they their than when what which while each line lines short plain keep one two let the and for not any'.split(' '))
const contentWords = (t: string) => new Set((t.toLowerCase().match(/[a-z]+/g) ?? []).filter((w) => w.length >= 4 && !STOP.has(w)))

/**
 * The rule in force that a new rule restates, if any: one whose content words mostly recur in
 * the other's (at least 0.4 of the shorter rule's). A check on form: it compares words, not
 * style. On stage D's 23 rules it caught only pairs that make the same point, and about half of them.
 */
export function restates(text: string, inForce: { name: string; text: string }[]): string | undefined {
  const a = contentWords(text)
  for (const r of inForce) {
    const b = contentWords(r.text)
    const shared = [...a].filter((w) => b.has(w)).length
    const n = Math.min(a.size, b.size)
    if (n && shared / n >= 0.4) return r.name
  }
  return undefined
}

/**
 * The reviewer leads toward the author: first what the author does in such moments, from the
 * passages; then where the take departs; then edits that say what to do, each with an example
 * from the take done the author's way and the passage it comes from.
 */
export async function review(host: Host, o: ReviewOrder): Promise<{ findings: Finding[]; edits: Edit[] }> {
  const hasAuthor = o.passages.length > 0
  const task = [
    o.comments.length
      ? "The reader commented on this take. Their comments say what is wrong. Your edits must still say what to do instead, from the author's passages."
      : `Find what most keeps this take from reading as the author's work.`,
    hasAuthor
      ? "1. The description says what the author does, read from the passages before anyone looked at this take. Go through it point by point: for each, say whether the take does it, quoting the author's passage and the take. Something the author does that the take never does is a gap.\n2. Then propose edits to the writer's rules that lead the writer to what the author does, biggest gap first."
      : "1. Say where the take departs from what the reader wants, quoting the take.\n2. Then propose edits to the writer's rules that lead the writer there.",
    `If a rule in force already makes a point, change that rule by its name ("set" with its name) rather than adding another that says the same thing.`,
    `Propose 1 to ${o.max} edits, each to a single rule. "set" adds or replaces a rule in this work; "off" switches an inherited rule off; "remove" deletes this work's own rule. A rule says what to do. A rule made only of "do not" sentences is refused. Each "set" carries at least one example: "before" copied word for word from the take, "after" the same moment done the author's way.${hasAuthor ? ' Each "set" also names the author\'s words it is drawn from, in "from_author".' : ''} Rules must suit any scene of this story: no events from this take.`,
    `Return only JSON: {"findings": [{"author": "what the author does", "author_quote": "exact words from an author's passage", "take": "what the take does instead", "take_quote": "exact words from the take"}], "edits": [{"op": "set", "name": "lower-case-name", "text": "what to do", "examples": [{"before": "...", "after": "..."}], "from_author": "exact words from an author's passage", "why": "..."}]}`,
  ].join('\n\n')
  return ask(
    host,
    {
      agent: 'evaluator',
      label: o.label,
      task,
      settings: o.ctx.settings,
      inputs: [
        ...o.passages,
        ...(o.description.length ? [{ name: 'description', source: 'what the author does, described from the passages before the take was read', text: renderDescription(o.description) }] : []),
        { name: 'context-set', source: `writing rules of ${o.ref}`, text: renderContextSet(o.ctx, o.ref) },
        { name: 'history', source: 'earlier optimize commits', text: o.history },
        { name: 'brief', source: `brief ${o.scene}`, text: o.brief },
        ...(o.comments.length ? [{ name: 'comments', source: "the reader's comments", text: o.comments.map((c) => `- ${c.quote ? `"${c.quote}": ` : ''}${c.text}`).join('\n') }] : []),
        { name: 'drafts', source: `the take of ${o.scene}`, text: o.take },
      ],
    },
    { logDir: o.logDir },
    (res) => parseReview(res.text, o),
  )
}

export function parseReview(text: string, o: Pick<ReviewOrder, 'ctx' | 'take' | 'passages' | 'max' | 'check' | 'comments'>): { findings: Finding[]; edits: Edit[] } {
  const v = extractJson(text) as { findings?: unknown; edits?: unknown } | undefined
  if (!v || typeof v !== 'object') throw new AnswerError('the answer must be the JSON object')
  const author = o.passages.map((p) => p.text)
  const inAuthor = (q: string) => author.some((p) => findQuote(p, q).match !== 'missing')
  const inTake = (q: string) => findQuote(o.take, q).match !== 'missing'
  const raw = Array.isArray(v.findings) ? (v.findings as Record<string, unknown>[]) : []
  const where = author.length ? ` Author quotes come only from the author's passages (the <reference> inputs); take quotes come only from the take (<drafts>). Copy a few exact words, or pick another place you can copy exactly.` : ''
  // A finding or an edit whose quote is not found is dropped, not the whole review (post-mortem 2026-12-22-stage-d).
  const unfound: string[] = []
  const findings: Finding[] = raw
    .map((f) => ({ author: String(f?.author ?? ''), authorQuote: String(f?.author_quote ?? ''), take: String(f?.take ?? ''), takeQuote: String(f?.take_quote ?? '') }))
    .filter((f) => {
      const bad = (f.takeQuote && !inTake(f.takeQuote) && `take_quote "${f.takeQuote}"`) || (author.length && (!f.authorQuote || !inAuthor(f.authorQuote)) && `author_quote "${f.authorQuote}"`)
      if (bad) unfound.push(bad)
      return !bad
    })
  if (!findings.length && !o.comments.length)
    throw new AnswerError(raw.length ? `no finding's quotes were found word for word (${unfound.join('; ')}).${where}` : '"findings" must say what the author does and where the take departs, before any edit')
  if (!Array.isArray(v.edits) || !v.edits.length) throw new AnswerError('"edits" must list at least one edit')
  if (v.edits.length > o.max) throw new AnswerError(`propose at most ${o.max} edits`)
  const parsed: (Edit | null)[] = (v.edits as Record<string, unknown>[]).map((e) => {
    const name = String(e?.name ?? '')
    if (!ITEM_NAME.test(name)) throw new AnswerError(`rule name "${name}" must be lower-case letters, digits and hyphens`)
    const why = typeof e.why === 'string' ? e.why : undefined
    if (e.op === 'off' || e.op === 'remove') return { op: e.op, name, why } as Edit
    if (e.op !== 'set') throw new AnswerError(`op must be set, off or remove (got ${JSON.stringify(e.op)})`)
    const ruleText = String(e.text ?? '').trim()
    if (!ruleText) throw new AnswerError(`"${name}" has no text`)
    if (onlyProhibits(ruleText)) throw new AnswerError(`"${name}" only says what not to do. Say what the writer should do instead, as the author does it`)
    const same = restates(ruleText, o.ctx.items.filter((i) => !i.fixed && i.name !== name).map((i) => ({ name: i.name, text: i.text })))
    if (same) throw new AnswerError(`"${name}" says what the rule in force "${same}" already says. Change "${same}" by its name instead ("set" with name "${same}"), or make a different point`)
    const examples = Array.isArray(e.examples) ? (e.examples as { before?: unknown; after?: unknown }[]) : []
    if (!examples.length) throw new AnswerError(`"${name}" needs an example: "before" from the take, "after" the same moment done the author's way`)
    for (const ex of examples) {
      if (typeof ex?.before !== 'string' || typeof ex.after !== 'string' || !ex.after.trim()) throw new AnswerError('each example needs "before" and "after"')
      if (!inTake(ex.before)) {
        unfound.push(`"${name}" example before "${ex.before}"`)
        return null
      }
    }
    if (author.length) {
      const from = typeof e.from_author === 'string' ? e.from_author : ''
      if (!from) throw new AnswerError(`"${name}" must name the author's words it is drawn from, copied word for word from a passage ("from_author")`)
      if (!inAuthor(from)) {
        unfound.push(`"${name}" from_author "${from}"`)
        return null
      }
    }
    const unfilled = fill(ruleText, o.ctx.settings.placeholders).unfilled
    if (unfilled.length) throw new AnswerError(`"${name}" uses ${unfilled.map((u) => `{{${u}}}`).join(', ')}, which nothing fills in. Say it without them`)
    let item: Item
    try {
      item = parseItem(name, toRaw({ text: ruleText, examples: examples as Item['examples'] })) as Item
    } catch (err) {
      throw new AnswerError((err as Error).message)
    }
    return { op: 'set', name, item, why }
  })
  const edits = parsed.filter((e): e is Edit => e !== null)
  if (!edits.length) throw new AnswerError(`no edit's quotes were found word for word (${unfound.join('; ')}).${where}`)
  try {
    o.check(edits)
  } catch (err) {
    throw new AnswerError(`${(err as Error).message}. Rules and examples must say it in other words`)
  }
  return { findings, edits }
}

const same = (a: Entry | null | undefined, b: Entry | null | undefined) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null)

/** Apply edits to a work's own profile as one commit. Returns the entries before and after. */
export function applyCommit(lib: Library, ref: string, edits: Edit[], what: string): { prior: Record<string, Entry | null>; after: Record<string, Entry | null> } {
  const own = lib.loadProfile(ref).items
  const prior = Object.fromEntries(edits.map((e) => [e.name, structuredClone(own[e.name] ?? null)]))
  lib.editProfile(ref, edits, what)
  const now = lib.loadProfile(ref).items
  const after = Object.fromEntries(edits.map((e) => [e.name, structuredClone(now[e.name] ?? null)]))
  return { prior, after }
}

/**
 * Take one commit back out, like `git revert`: each rule it touched goes back to what it was.
 * Refused when a later commit still in force, or a hand edit, changed one of the same rules.
 */
export function revertCommit(lib: Library, ref: string, commits: Commit[], id: string, by: NonNullable<Commit['reverted']>['by'], why?: string): Commit {
  const c = commits.find((x) => x.id === id)
  if (!c) throw new Error(`There is no optimize commit ${id}`)
  if (c.reverted) throw new Error(`${id} is already reverted`)
  const names = Object.keys(c.after)
  const later = commits.slice(commits.indexOf(c) + 1).filter((x) => !x.reverted && Object.keys(x.after).some((n) => names.includes(n)))
  if (later.length) throw new Error(`${id} cannot be reverted alone: ${later.map((x) => x.id).join(', ')} changed the same rule since. Revert ${later.length > 1 ? 'those' : 'that'} first`)
  const own = lib.loadProfile(ref).items
  const changed = names.filter((n) => !same(own[n], c.after[n]))
  if (changed.length) throw new Error(`${id} cannot be reverted: ${changed.join(', ')} changed by hand since`)
  const back: Edit[] = names.map((name) => {
    const p = c.prior[name]
    if (p === null) return { op: 'remove', name }
    if ('off' in p) return { op: 'off', name }
    return { op: 'set', name, item: p }
  })
  lib.editProfile(ref, back, `revert ${id} (${by})`)
  c.reverted = { at: new Date().toISOString(), by, ...(why ? { why } : {}) }
  return c
}
