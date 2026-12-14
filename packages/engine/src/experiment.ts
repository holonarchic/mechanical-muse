import { createHash, randomInt } from 'node:crypto'
import { behaviourReport } from './behaviour.ts'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { parse } from 'yaml'
import { longestSharedRun, splitPassages, wordCount } from '../../core/src/index.ts'
import { type HostFactory, budgetFor } from './app.ts'
import { Reader } from './inference.ts'
import { type Library, fullText } from './library.ts'
import { Trainer, optimize } from './training.ts'

/**
 * The GOAL.md test, unattended: a book, a premise, frozen starting profiles. Each run
 * starts an empty work, may train automatically, starts the story through the curator
 * and writes chapter 1. Nobody steers it once it starts.
 */
export interface Experiment {
  name: string
  /** The reference already in the library, with the benchmark chapter left out of training. */
  reference: string
  premise: string
  /** The chapter generated chapters are measured against. */
  benchmark: number
  /** The profile every run inherits. Frozen at the first run. */
  profile: string
  /** Scenes in the chapter the curator plans. */
  scenes: number
  /** Words in all; default: the benchmark chapter's. */
  words?: number
  /** The chapter is set in the reference's world (a fanfic or sequel), so agents may look up its facts. */
  referenceWorld?: boolean
  /** Automatic training on each run's work before it writes. 0 rounds: none. */
  training?: { rounds: number; budget: number }
}

export function loadExperiment(file: string): Experiment {
  const raw = parse(readFileSync(file, 'utf8')) as Partial<Experiment>
  const name = file.replace(/\\/g, '/').split('/').pop()!.replace(/\.ya?ml$/, '')
  for (const k of ['reference', 'premise', 'benchmark', 'profile', 'scenes'] as const) if (raw[k] === undefined) throw new Error(`${file}: "${k}" is missing`)
  return { name, training: { rounds: 0, budget: 0 }, ...raw } as Experiment
}

export interface RunReport {
  /** The stand-in model every agent used, when one was set. */
  model?: string
  run: number
  work: string
  profiles: string
  training: string
  scenes: string[]
  words: number
  benchmarkWords: number
  lengthOff: number
  longestSharedRun: { words: number; run: string }
  flags: number
  spent: number
  stopped?: string
  at: string
}

const outDir = (lib: Library, name: string) => join(lib.root, 'experiments', name)

/** Every profile a run inherits, as files: the frozen starting point. */
function snapshotProfiles(lib: Library, profile: string): { files: Record<string, string>; hash: string } {
  const files: Record<string, string> = {}
  for (const ref of lib.resolve(profile).chain) files[ref] = lib.profileText(ref)
  return { files, hash: createHash('sha256').update(JSON.stringify(files)).digest('hex').slice(0, 12) }
}

export async function runExperiment(lib: Library, factory: HostFactory, x: Experiment, n: number, log: (l: string) => void): Promise<RunReport> {
  const dir = outDir(lib, x.name)
  mkdirSync(dir, { recursive: true })
  // The starting profiles are recorded at the first run; every later run must start from the same ones.
  const lockFile = join(dir, 'profiles.lock.json')
  const now = snapshotProfiles(lib, x.profile)
  if (!existsSync(lockFile)) writeFileSync(lockFile, JSON.stringify({ at: new Date().toISOString(), profile: x.profile, ...now }, null, 2) + '\n')
  const lock = JSON.parse(readFileSync(lockFile, 'utf8')) as { hash: string }
  if (lock.hash !== now.hash) throw new Error(`The starting profiles changed since the first run of ${x.name} (${lock.hash} → ${now.hash}); every run must start from the same ones`)

  const ref = lib.reference(x.reference)
  const bench = ref.chapters.find((c) => c.number === x.benchmark)
  if (!bench) throw new Error(`${x.reference} has no chapter ${x.benchmark}`)
  if (!ref.exclude.includes(x.benchmark)) throw new Error(`${x.reference} must leave chapter ${x.benchmark} out of training`)
  const words = x.words ?? wordCount(bench.text)
  const budget = budgetFor(lib.root)
  const start = budget.state().spent
  const work = `${x.name}-run-${n}`
  lib.createWork(work, { parents: [x.profile], description: `${x.name}, run ${n}: unattended` })
  // One chapter takes about 13 model calls a scene (the planner and record keeper use tools), so the
  // call limit grows with the chapter; the overall budget still caps the spend.
  const limits = { maxCalls: Math.max(80, x.scenes * 15 + 20), minutes: Math.max(45, x.scenes * 8) }
  lib.updateProfile(`works/${work}`, { settings: { inference: { sceneWords: Math.round(words / x.scenes) }, limits, ...(x.referenceWorld ? { referenceWorld: true } : {}) } }, 'experiment: scene length and call limit')
  const host = factory(lib.resolve(`works/${work}`).settings, log)
  const report: RunReport = { run: n, ...(host.model ? { model: host.model } : {}), work, profiles: lock.hash, training: 'none', scenes: [], words: 0, benchmarkWords: wordCount(bench.text), lengthOff: 0, longestSharedRun: { words: 0, run: '' }, flags: 0, spent: 0, at: new Date().toISOString() }
  const save = () => {
    report.spent = budget.state().spent - start
    writeFileSync(join(dir, `run-${n}.json`), JSON.stringify(report, null, 2) + '\n')
  }
  let reader: Reader | undefined
  // A run that stops partway still counts (GOAL.md), so what it wrote is recorded either way.
  const record = () => {
    if (!reader) return
    report.scenes = reader.scenes()
    const text = reader.chapters()[0]?.scenes.map((s) => s.text).join('\n\n* * *\n\n') ?? ''
    if (!text) return
    writeFileSync(join(dir, `run-${n}.md`), `# ${x.name}, run ${n}${report.stopped ? ' (stopped partway)' : ''}\n\n${text}\n`)
    report.words = wordCount(text)
    report.lengthOff = report.benchmarkWords ? (report.words - report.benchmarkWords) / report.benchmarkWords : 0
    report.longestSharedRun = longestSharedRun(text, fullText(ref))
    report.flags = reader.flags().length
    writeFileSync(join(dir, `run-${n}-behaviour.md`), behaviourReport(join(lib.workDir(work), 'log'), `${x.name}, run ${n}: behaviour`))
  }
  try {
    if (x.training && x.training.rounds > 0) {
      const r = await optimize(new Trainer(lib, `works/${work}`, host), { maxRounds: x.training.rounds, budget: x.training.budget })
      report.training = `automatic: ${r.rounds.length} round(s), ${r.rounds.filter((q) => q.result === 'kept').length} kept; ${r.stopped}`
    }
    reader = new Reader(lib, work, host)
    const change = await reader.ask({ note: `Premise: ${x.premise}\nPlan chapter 1 of this new story as one chapter of exactly ${x.scenes} scenes, about ${words} words in all.`, start: true, wholeReference: true })
    reader.accept(change.id)
    await reader.writeChapter({ acceptFacts: true, onScene: (s) => log(`kept ${s}`) })
  } catch (e) {
    report.stopped = (e as Error).message
    record()
    save()
    throw e
  }
  record()
  save()
  return report
}

// ---- blind pairs (GOAL.md pass bar) ------------------------------------------------------

/** Names to mask: every capitalized word that names a character in the run's state, or the reference's frequent proper names. */
function maskNames(text: string, names: string[]): string {
  let out = text
  for (const n of names.sort((a, b) => b.length - a.length)) out = out.replace(new RegExp(`\\b${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'), '■■■')
  return out
}

/**
 * Pairs for the user to read blind: per run, `count` real passages from the benchmark
 * chapter against generated ones, about 400 words each, names masked, in random order.
 * The key is written apart, to read only when scoring.
 */
export function makePairs(lib: Library, x: Experiment, count = 10): { pairs: string; key: string } {
  const dir = outDir(lib, x.name)
  const ref = lib.reference(x.reference)
  const bench = ref.chapters.find((c) => c.number === x.benchmark)!.text
  const real = splitPassages(bench, 400)
  const lines: string[] = [`# ${x.name}: blind pairs`, '', 'For each pair, note which passage is the real one, and which is richer. Mark any pair you recognize by its events; it is left out.', '']
  const key: { pair: number; run: number; real: 'A' | 'B' }[] = []
  let p = 0
  for (let n = 1; existsSync(join(dir, `run-${n}.json`)); n++) {
    const report = JSON.parse(readFileSync(join(dir, `run-${n}.json`), 'utf8')) as RunReport
    if (!existsSync(join(dir, `run-${n}.md`))) continue
    const gen = splitPassages(readFileSync(join(dir, `run-${n}.md`), 'utf8').replace(/^# .*\n/, ''), 400)
    const story = lib.story(report.work)
    const names = [...new Set(story.list('state/characters').flatMap((f) => (story.read(f).match(/^#\s+(.+)$/m)?.[1] ?? '').split(/\s+/)).filter((w) => /^[A-Z]/.test(w) && w.length > 1))]
    for (let i = 0; i < Math.min(count, gen.length, real.length); i++) {
      p++
      const realFirst = randomInt(2) === 0
      const r = maskNames(real[Math.floor((i * real.length) / count)], names)
      const g = maskNames(gen[Math.floor((i * gen.length) / count)], names)
      lines.push(`## Pair ${p}`, '', '### A', '', realFirst ? r : g, '', '### B', '', realFirst ? g : r, '')
      key.push({ pair: p, run: n, real: realFirst ? 'A' : 'B' })
    }
  }
  if (!p) throw new Error(`${x.name} has no finished runs`)
  writeFileSync(join(dir, 'pairs.md'), lines.join('\n'))
  writeFileSync(join(dir, 'pairs.key.json'), JSON.stringify(key, null, 2) + '\n')
  return { pairs: join(dir, 'pairs.md'), key: join(dir, 'pairs.key.json') }
}

/**
 * Score the user's answers: one line per pair, "N real richer [skip]", e.g. "3 A B".
 * Pass: right on at most 60% of pairs, the generated passage richer at least 40% of the
 * time, at least 20 pairs left after skips (GOAL.md).
 */
export function scorePairs(lib: Library, x: Experiment, answersFile: string): string {
  const dir = outDir(lib, x.name)
  const key = JSON.parse(readFileSync(join(dir, 'pairs.key.json'), 'utf8')) as { pair: number; run: number; real: 'A' | 'B' }[]
  let right = 0
  let genRicher = 0
  let used = 0
  for (const line of readFileSync(resolve(answersFile), 'utf8').split('\n')) {
    const m = line.trim().match(/^(\d+)\s+([AB])\s+([AB])(\s+skip)?$/i)
    if (!m || m[4]) continue
    const k = key.find((q) => q.pair === Number(m[1]))
    if (!k) continue
    used++
    if (m[2].toUpperCase() === k.real) right++
    if (m[3].toUpperCase() !== k.real) genRicher++
  }
  const pr = used ? right / used : 0
  const pg = used ? genRicher / used : 0
  return [
    `Pairs counted: ${used}${used < 20 ? ' (fewer than 20: needs a reader who does not know the book)' : ''}`,
    `Tone and style: picked the real passage in ${(pr * 100).toFixed(0)}% (pass: at most 60%) ${pr <= 0.6 ? 'PASS' : 'FAIL'}`,
    `Richness: the generated one was richer in ${(pg * 100).toFixed(0)}% (pass: at least 40%) ${pg >= 0.4 ? 'PASS' : 'FAIL'}`,
  ].join('\n')
}

export const experimentDir = (lib: Library, name: string) => outDir(lib, name)
