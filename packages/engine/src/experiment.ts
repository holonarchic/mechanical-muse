import { createHash } from 'node:crypto'
import { behaviourReport } from './behaviour.ts'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { longestSharedRun, wordCount } from '../../core/src/index.ts'
import { type HostFactory, budgetFor } from './app.ts'
import { Reader } from './inference.ts'
import { type Library, fullText } from './library.ts'

/**
 * The GOAL.md test, unattended: a book, a premise, frozen starting profiles. Each run
 * starts an empty work, starts the story through the curator and writes chapter 1, with
 * Optimize on every scene when `optimize` is auto (training in the reader, SPEC §8). Nobody
 * steers it once it starts.
 */
export interface Experiment {
  name: string
  /** The reference already in the library, with the benchmark chapter held back from every agent but the curator. */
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
  /** Optimize while writing: auto runs one Optimize on every scene and the comparer keeps the better take. Default: off. */
  optimize?: 'off' | 'auto'
}

export function loadExperiment(file: string): Experiment {
  const raw = parse(readFileSync(file, 'utf8')) as Partial<Experiment>
  const name = file.replace(/\\/g, '/').split('/').pop()!.replace(/\.ya?ml$/, '')
  for (const k of ['reference', 'premise', 'benchmark', 'profile', 'scenes'] as const) if (raw[k] === undefined) throw new Error(`${file}: "${k}" is missing`)
  // `training:` in older experiment files was boxed training, which is gone (SPEC §8).
  const { training: _retired, ...rest } = raw as Partial<Experiment> & { training?: unknown }
  return { name, optimize: 'off', ...rest } as Experiment
}

export interface RunReport {
  /** The stand-in model every agent used, when one was set. */
  model?: string
  run: number
  work: string
  profiles: string
  /** How the run trained: none, or Optimize on every scene, with how many commits the comparer kept. */
  optimize: string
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
  if (!ref.exclude.includes(x.benchmark)) throw new Error(`${x.reference} must leave chapter ${x.benchmark} out (--exclude)`)
  const words = x.words ?? wordCount(bench.text)
  const budget = budgetFor(lib.root)
  const start = budget.state().spent
  const work = `${x.name}-run-${n}`
  lib.createWork(work, { parents: [x.profile], description: `${x.name}, run ${n}: unattended` })
  // One chapter takes about 13 model calls a scene (the planner and record keeper use tools), so the
  // call limit grows with the chapter; the overall budget still caps the spend.
  // Optimize adds a review, a second take and two comparisons to every scene.
  const auto = x.optimize === 'auto'
  const limits = { maxCalls: Math.max(80, x.scenes * (auto ? 30 : 15) + 20), minutes: Math.max(45, x.scenes * (auto ? 16 : 8)) }
  lib.updateProfile(`works/${work}`, { settings: { inference: { sceneWords: Math.round(words / x.scenes), ...(auto ? { optimize: 'auto' } : {}) }, limits, ...(x.referenceWorld ? { referenceWorld: true } : {}) } }, 'experiment: scene length, call limit and Optimize')
  const host = factory(lib.resolve(`works/${work}`).settings, log)
  const report: RunReport = { run: n, ...(host.model ? { model: host.model } : {}), work, profiles: lock.hash, optimize: 'none', scenes: [], words: 0, benchmarkWords: wordCount(bench.text), lengthOff: 0, longestSharedRun: { words: 0, run: '' }, flags: 0, spent: 0, at: new Date().toISOString() }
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
    const commits = reader.commits()
    report.optimize = auto ? `optimize auto: ${commits.length} commit(s), ${commits.filter((c) => !c.reverted).length} kept` : 'none'
    writeFileSync(join(dir, `run-${n}-behaviour.md`), behaviourReport(join(lib.workDir(work), 'log'), `${x.name}, run ${n}: behaviour`))
  }
  try {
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

export const experimentDir = (lib: Library, name: string) => outDir(lib, name)
