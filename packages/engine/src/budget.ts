import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Usage } from './limits.ts'

/** US dollars per million tokens. */
export interface Prices {
  input: number
  cached: number
  output: number
}

export interface BudgetState {
  /** Dollars. 0: nothing may be spent until the user sets a budget. */
  limit: number
  spent: number
  /** Share of the limit at which the user is warned. (start) */
  warnAt: number
  /** By model; `default` for any other. Set these from DeepSeek's price page. */
  prices: Record<string, Prices>
  calls: number
}

/** Stand-in prices, to be replaced with DeepSeek's own. Deliberately on the high side, so the budget errs toward stopping early. */
export const DEFAULT_PRICES: Prices = { input: 0.6, cached: 0.1, output: 2.4 }

/**
 * Built-in prices for the Claude stand-in (Anthropic's list prices, cached December 2026).
 * Past 100K prompt tokens Haiku 5.5 costs five times as much; such calls are charged as `<model> (long)`.
 * Prices set with `muse budget prices` win.
 */
export const KNOWN_PRICES: Record<string, Prices> = {
  'claude-haiku-5-5': { input: 0.1, cached: 0.01, output: 0.5 },
  'claude-haiku-5-5 (long)': { input: 0.5, cached: 0.05, output: 2.5 },
}

/** The budget ran out, or none is set. Never retried. */
export class BudgetError extends Error {
  override name = 'BudgetError'
}

/**
 * One overall spending budget (SPEC §9). Every paid call, in writing, optimizing or
 * tests, checks it first and is charged to it after. Kept in the workspace's budget.json.
 */
export class Budget {
  readonly file: string
  readonly #warn: (message: string) => void
  #warned = false

  constructor(file: string, warn: (message: string) => void = () => {}) {
    this.file = file
    this.#warn = warn
    this.#warned = this.#fraction() >= this.state().warnAt
  }

  state(): BudgetState {
    const base: BudgetState = { limit: 0, spent: 0, warnAt: 0.8, prices: { default: DEFAULT_PRICES }, calls: 0 }
    if (!existsSync(this.file)) return { ...base, prices: { ...KNOWN_PRICES, ...base.prices } }
    const saved = JSON.parse(readFileSync(this.file, 'utf8')) as Partial<BudgetState>
    return { ...base, ...saved, prices: { ...KNOWN_PRICES, ...base.prices, ...saved.prices } }
  }

  #save(s: BudgetState): void {
    // Built-in prices are not written out, so a later correction to them takes effect.
    const prices = Object.fromEntries(Object.entries(s.prices).filter(([m, p]) => JSON.stringify(KNOWN_PRICES[m]) !== JSON.stringify(p)))
    s = { ...s, prices }
    mkdirSync(dirname(this.file), { recursive: true })
    writeFileSync(this.file, JSON.stringify(s, null, 2) + '\n')
  }

  #fraction(s = this.state()): number {
    return s.limit > 0 ? s.spent / s.limit : 1
  }

  setLimit(dollars: number): void {
    if (!(Number.isFinite(dollars) && dollars >= 0)) throw new Error('The budget must be a number of dollars')
    this.#save({ ...this.state(), limit: dollars })
    this.#warned = this.#fraction() >= this.state().warnAt
  }

  setWarnAt(share: number): void {
    if (!(share > 0 && share <= 1)) throw new Error('The warning point must be a share between 0 and 1')
    this.#save({ ...this.state(), warnAt: share })
    this.#warned = this.#fraction() >= share
  }

  setPrices(model: string, p: Prices): void {
    for (const v of Object.values(p)) if (!(Number.isFinite(v) && v >= 0)) throw new Error('Prices must be numbers of dollars per million tokens')
    const s = this.state()
    this.#save({ ...s, prices: { ...s.prices, [model]: p } })
  }

  /** Before each call. */
  check(): void {
    const s = this.state()
    if (s.limit <= 0) throw new BudgetError('No spending budget is set. Set one first (muse budget <dollars>, or on the Budget page)')
    if (s.spent >= s.limit) throw new BudgetError(`The budget of $${s.limit.toFixed(2)} is spent ($${s.spent.toFixed(4)}). Raise it to go on`)
  }

  /** After each call, with what the provider reported. */
  charge(model: string, u: Usage): number {
    const s = this.state()
    // cli: models run through Claude Code on the user's plan: nothing per token.
    const p = s.prices[model] ?? (model.startsWith('cli:') ? { input: 0, cached: 0, output: 0 } : (s.prices.default ?? DEFAULT_PRICES))
    const cost = (u.input * p.input + u.cacheRead * p.cached + u.output * p.output) / 1e6
    const next = { ...s, spent: s.spent + cost, calls: s.calls + 1 }
    this.#save(next)
    if (!this.#warned && this.#fraction(next) >= next.warnAt) {
      this.#warned = true
      this.#warn(`WARNING: $${next.spent.toFixed(2)} of the $${next.limit.toFixed(2)} budget is spent`)
    }
    return cost
  }
}
