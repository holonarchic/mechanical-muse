import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { sharedRuns } from '../../core/src/index.ts'
import { type Library, type Reference, fullText, referencePassages, spread } from './library.ts'
import type { Settings } from './settings.ts'
import { AnswerError, type Host, ask, extractJson } from './run.ts'

/**
 * Kinds of moment (design 2026-12-14): the reference, cut into passages of about
 * `passageWords` words (a setting), each tagged with the kinds of moment it shows. The scene-setter
 * names the kinds in its own words, once per reference. The planner picks kinds for a
 * scene from this list, and the writer gets passages of those kinds as exemplars.
 */
/** Passages the scene-setter reads in one call. */
const BATCH = 12
/** How many kinds a reference may have. */
const MIN_KINDS = 3
const MAX_KINDS = 10

export interface Kind {
  name: string
  description: string
}

export interface MomentIndex {
  /** Hash of the passages, so a changed reference is indexed again. */
  hash: string
  words: number
  kinds: Kind[]
  /** For each passage, in order, the names of its kinds. */
  tags: string[][]
}

export const momentPassages = (ref: Reference, words: number): string[] => referencePassages(ref, words)

const hashOf = (passages: string[], words: number) => createHash('sha256').update(`${words}\u0000${passages.join('\u0000')}`).digest('hex').slice(0, 12)
const fileOf = (lib: Library, ref: Reference) => join(lib.root, 'references', ref.name, 'moments.json')

/** The index, if it exists and still matches the reference. */
export function readMoments(lib: Library, ref: Reference, words: number): MomentIndex | undefined {
  const file = fileOf(lib, ref)
  if (!existsSync(file)) return undefined
  const index = JSON.parse(readFileSync(file, 'utf8')) as MomentIndex
  return index.hash === hashOf(momentPassages(ref, words), words) ? index : undefined
}

export function writeMoments(lib: Library, ref: Reference, index: MomentIndex): void {
  writeFileSync(fileOf(lib, ref), JSON.stringify(index, null, 2) + '\n')
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/**
 * Index the reference's kinds of moment, unless an index for these passages exists. First the
 * scene-setter names the kinds from passages spread across the whole book, so later chapters
 * are not left without a name; then it tags every passage, batch by batch, with those kinds only.
 */
export async function ensureMoments(lib: Library, ref: Reference, host: Host, settings: Settings, logDir: string): Promise<MomentIndex> {
  const words = settings.inference.passageWords
  const have = readMoments(lib, ref, words)
  if (have) return have
  const passages = momentPassages(ref, words)
  const sample = spread(passages.map((_, i) => i), Math.min(BATCH, passages.length))
  const kinds = await ask(
    host,
    {
      agent: 'scene-setter',
      label: 'kinds of moment · naming',
      task: [
        "Name the kinds of moment this author's book is made of, from these passages spread across it. A kind is what a stretch of the book does as storytelling. Name kinds from what these passages actually do, whatever they are: a conversation, an action sequence, a description of a place, a letter, a reflection, a summary of time passing, and so on.",
        `Name ${MIN_KINDS} to ${MAX_KINDS} kinds, distinct from each other and broad enough that every passage of the book fits one. Each has a short lower-case name and one sentence on what happens in such a moment and how this author handles it, in your own words, never quoting.`,
        'Return only JSON: {"kinds": [{"name": "...", "description": "..."}]}',
      ].join('\n\n'),
      settings,
      inputs: sample.map((n, i) => ({ name: 'reference', source: `passage ${i + 1}`, text: passages[n] })),
    },
    { logDir },
    (res) => {
      const v = extractJson(res.text) as { kinds?: Kind[] } | undefined
      const got = (Array.isArray(v?.kinds) ? v.kinds : []).filter((k) => typeof k?.name === 'string' && k.name.trim() && typeof k.description === 'string').map((k) => ({ name: norm(k.name), description: k.description.trim() }))
      const unique = got.filter((k, i) => got.findIndex((x) => x.name === k.name) === i)
      if (unique.length < MIN_KINDS || unique.length > MAX_KINDS) throw new AnswerError(`name ${MIN_KINDS} to ${MAX_KINDS} distinct kinds (got ${unique.length})`)
      const thin = unique.filter((k) => k.description.split(/\s+/).length < 6)
      if (thin.length) throw new AnswerError(`give each kind a real one-sentence description: ${thin.map((k) => k.name).join(', ')}`)
      const copied = unique.flatMap((k) => sharedRuns(k.description, fullText(ref), settings.maxSharedRun))
      if (copied.length) throw new AnswerError(`a description copies the reference's wording: ${copied.map((c) => `"${c}"`).join('; ')}`)
      return unique
    },
  )
  const tags: string[][] = passages.map(() => [])
  for (let start = 0; start < passages.length; start += BATCH) {
    const batch = passages.slice(start, start + BATCH)
    const got = await ask(
      host,
      {
        agent: 'scene-setter',
        label: `kinds of moment · passages ${start + 1}–${start + batch.length}`,
        task: [
          `Tag every passage, ${start + 1} to ${start + batch.length}, with the one or two kinds of moment below that fit it best. Use only these names; when none fits well, take the closest.`,
          kinds.map((k) => `- ${k.name}: ${k.description}`).join('\n'),
          'Return only JSON: {"tags": [{"passage": 1, "kinds": ["..."]}]}',
        ].join('\n\n'),
        settings,
        inputs: batch.map((text, i) => ({ name: 'reference', source: `passage ${start + i + 1}`, text })),
      },
      { logDir },
      (res) => {
        const v = extractJson(res.text) as { tags?: { passage?: number; kinds?: string[] }[] } | undefined
        if (!v || !Array.isArray(v.tags)) throw new AnswerError('answer with the JSON asked for, with "tags"')
        const out: string[][] = batch.map(() => [])
        for (const t of v.tags) {
          const i = Number(t?.passage) - start - 1
          if (!Number.isInteger(i) || i < 0 || i >= batch.length || !Array.isArray(t.kinds)) continue
          out[i] = t.kinds.map((k) => norm(String(k))).filter((k) => kinds.some((x) => x.name === k)).slice(0, 2)
        }
        const missing = out.map((g, i) => (g.length ? 0 : start + i + 1)).filter(Boolean)
        if (missing.length) throw new AnswerError(`tag every passage with one of the names given; these have none: ${missing.join(', ')}`)
        return out
      },
    )
    got.forEach((g, i) => (tags[start + i] = g))
  }
  const index: MomentIndex = { hash: hashOf(passages, words), words, kinds, tags }
  writeMoments(lib, ref, index)
  return index
}

/** The kinds a brief's "## Moments" section names, in its order. */
export function briefMoments(brief: string, index: MomentIndex): string[] {
  const section = brief.match(/^##\s*Moments\s*\n([\s\S]*?)(?=^##\s|(?![\s\S]))/m)?.[1] ?? ''
  const text = norm(section)
  return index.kinds
    .map((k) => ({ k: k.name, at: text.indexOf(k.name) }))
    .filter((x) => x.at !== -1)
    .sort((a, b) => a.at - b.at)
    .map((x) => x.k)
}

/**
 * Exemplars for a scene: passages of the kinds asked for, taken in turn, until about
 * `words` words. `turn` rotates which passages of a kind come first, so scenes see
 * different ones. Without kinds, passages spread across the book.
 */
export function pickExemplars(index: MomentIndex, passages: string[], kinds: string[], words: number, turn = 0, allowed: (n: number) => boolean = () => true): { text: string; kind: string; n: number }[] {
  const count = (t: string) => t.split(/\s+/).filter(Boolean).length
  const out: { text: string; kind: string; n: number }[] = []
  let used = 0
  const take = (n: number, kind: string) => {
    if (out.some((o) => o.n === n) || used >= words || !allowed(n)) return false
    out.push({ text: passages[n], kind, n })
    used += count(passages[n])
    return true
  }
  const pools = kinds.map((k) => {
    const pool = index.tags.map((t, n) => (t.includes(k) ? n : -1)).filter((n) => n >= 0)
    const shift = pool.length ? turn % pool.length : 0
    return { k, pool: [...pool.slice(shift), ...pool.slice(0, shift)] }
  })
  for (let round = 0; used < words && pools.some((p) => p.pool.length > round); round++) for (const p of pools) if (p.pool[round] !== undefined) take(p.pool[round], p.k)
  // Fill with passages from across the book: the manner of the whole, not only these kinds.
  const step = Math.max(1, Math.floor(passages.length / 7))
  for (let i = 0; used < words && i < passages.length; i++) take((turn * 5 + i * step) % passages.length, index.tags[(turn * 5 + i * step) % passages.length]?.[0] ?? '')
  return out.sort((a, b) => a.n - b.n)
}
