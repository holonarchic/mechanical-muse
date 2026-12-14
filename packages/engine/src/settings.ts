/** Every agent the engine can call. Each has its own prompt and recipe (packet.ts). */
export const AGENTS = ['scene-setter', 'writer', 'evaluator', 'comparer', 'planner', 'record-keeper', 'curator'] as const
export type AgentName = (typeof AGENTS)[number]

export const EFFORTS = ['none', 'low', 'high', 'max']
export const REFERENCE_FOR_WRITER = ['none', 'passages'] as const

export interface Connection {
  model: string
  effort: string
  /** Hard limit on the packet, in tokens. */
  maxInput: number
  /** Hard limit on each answer, in tokens. Hidden reasoning counts toward it. */
  maxOutput: number
}

/**
 * Every setting. Engine defaults, then each profile in the chain, broadest first.
 * Values marked (start) in SPEC.md are starting values, to be tuned.
 */
export interface Settings {
  /** What the writer sees of the reference (SPEC §3). */
  referenceForWriter: (typeof REFERENCE_FOR_WRITER)[number]
  /** Values for {{name}} in items, so shared items carry no book's names. */
  placeholders: Record<string, string>
  /**
   * The work is set in the reference's world (a sequel or fanfic), so the planner and record
   * keeper may search it for facts. False when the reference is only a source of style.
   */
  referenceWorld: boolean
  /** Longest run of words a profile item or a draft may share with the reference. */
  maxSharedRun: number
  training: {
    /** Scenes drafted each round. */
    scenes: number
    /** Practice prompts the scene-setter makes per profile. */
    prompts: number
    /** Most edits the evaluator may propose in one round. */
    maxEdits: number
    /** Scenes an edit must win, in both orders, to stay (automatic mode). */
    winsNeeded: number
    /** Words asked for in each practice scene. */
    sceneWords: number
    /** Reference passages the scene-setter, evaluator and comparer read. */
    readerPassages: number
    /** Reference passages the evaluator reads next to the drafts, and their length in words. */
    evaluatorPassages: number
    evaluatorPassageWords: number
    /** Full passages the writer gets when referenceForWriter is `passages`. */
    writerPassages: number
    /** What one Optimize run may spend, in dollars, before it stops (SPEC §8). */
    budget: number
    /** Rounds one Optimize run tries at most. */
    maxRounds: number
    /** Losing rounds in a row after which training stops (SPEC §8: two). */
    patience: number
    /** Every this many indexed passages, one is held out for the discriminator and never shown to the writer in training. */
    holdoutEvery: number
    /** Unseen author passages each practice draft is tested against, each in both orders. */
    realsPerScene: number
    /** How much the discriminator's score must fall for an edit to stay (or may rise for a removal to go through). */
    discriminatorMargin: number
    /** Training stops once the discriminator's score for the current context set is at or below this (0.5: it cannot tell). */
    discriminatorTarget: number
  }
  inference: {
    /** Words of recent story text the writer and planner see. */
    recentWords: number
    /** The writer sees only the last this many words of story text before what it writes, for continuity: never its own earlier prose in bulk, which pulls its voice toward itself (post-mortem 2026-12-14-stage-b). 0: none. */
    carryWords: number
    /** Scene length asked of the writer. 0: the writer decides. */
    sceneWords: number
    /** Lore the writer may get, in tokens. */
    loreTokens: number
    /** Words of the author's passages the writer gets, chosen by the brief's kinds of moment, when referenceForWriter is `passages`. */
    exemplarWords: number
    /** Length of the reference passages that are indexed by kind of moment and given as exemplars. */
    passageWords: number
    /** A scene is written in parts of about this many words, near what the writer's model writes well in one call. 0: in one call. */
    partWords: number
  }
  /** Hard limits on one run. Retries count. */
  limits: { maxCalls: number; minutes: number }
  agents: Record<AgentName, Connection>
}

const flash = (maxInput: number, maxOutput = 16000): Connection => ({ model: 'deepseek-flash', effort: 'low', maxInput, maxOutput })

export const DEFAULT_SETTINGS: Settings = {
  referenceForWriter: 'none',
  referenceWorld: false,
  placeholders: {},
  maxSharedRun: 8,
  training: {
    scenes: 3,
    prompts: 9,
    maxEdits: 3,
    winsNeeded: 2,
    sceneWords: 600,
    readerPassages: 4,
    evaluatorPassages: 2,
    evaluatorPassageWords: 1500,
    writerPassages: 3,
    budget: 0.5,
    maxRounds: 6,
    patience: 2,
    holdoutEvery: 5,
    realsPerScene: 2,
    discriminatorMargin: 0.05,
    discriminatorTarget: 0.6,
  },
  inference: { recentWords: 2500, carryWords: 60, sceneWords: 0, loreTokens: 4000, exemplarWords: 4000, passageWords: 800, partWords: 700 },
  limits: { maxCalls: 80, minutes: 45 },
  agents: {
    'scene-setter': flash(30000),
    writer: flash(40000),
    evaluator: flash(40000),
    comparer: flash(30000),
    planner: flash(60000),
    'record-keeper': flash(30000),
    curator: flash(200000, 32000),
  },
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

/** Lay settings over a base. A name the base does not have, or a value of the wrong kind, is an error. */
export function mergeSettings<T>(base: T, over: unknown, from: string, path = ''): T {
  if (over === undefined || over === null) return base
  const bad = (want: string): never => {
    throw new Error(`${from}: ${path || 'settings'} must be ${want}`)
  }
  if (path === 'placeholders') {
    if (!isObject(over) || !Object.values(over).every((v) => typeof v === 'string')) return bad('names with text values')
    return { ...base, ...over } as T
  }
  if (isObject(base)) {
    if (!isObject(over)) return bad('a group of settings')
    const out: Record<string, unknown> = { ...base }
    for (const [k, v] of Object.entries(over)) {
      const p = path ? `${path}.${k}` : k
      if (!Object.hasOwn(base, k)) throw new Error(`${from}: there is no setting "${p}" (known: ${Object.keys(base).join(', ')})`)
      out[k] = mergeSettings(base[k], v, from, p)
    }
    return out as T
  }
  if (typeof base === 'number') return typeof over === 'number' && Number.isFinite(over) && over >= 0 ? (over as T) : bad('a number')
  if (typeof base !== typeof over) return bad(`a ${typeof base}`)
  if (path.endsWith('.effort') && !EFFORTS.includes(over as string)) return bad(EFFORTS.join(', '))
  if (path === 'referenceForWriter' && !REFERENCE_FOR_WRITER.includes(over as never)) return bad(REFERENCE_FOR_WRITER.join(', '))
  return over as T
}
