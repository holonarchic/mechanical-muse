import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'
import { REPO_ROOT } from '../../core/src/index.ts'
import { Budget } from './budget.ts'
import { AnthropicClient } from './anthropic.ts'
import { type ChatReply, type ChatRequest, DeepSeekClient, type ModelClient } from './client.ts'
import { Limiter } from './limits.ts'
import type { Host } from './run.ts'
import type { Settings } from './settings.ts'

/** Makes a host for one run, with that run's hard limits. Undefined when paid runs are not allowed. */
export type HostFactory = (settings: Settings, log: (line: string) => void) => Host

export function budgetFor(workspace: string, log: (line: string) => void = () => {}): Budget {
  return new Budget(join(workspace, 'budget.json'), log)
}

function envFile(): Record<string, string | undefined> {
  const env = join(REPO_ROOT, '.env')
  return existsSync(env) ? parseEnv(readFileSync(env, 'utf8')) : {}
}

/** The provider keys from the repo's .env. They are never shown. */
export interface Keys {
  deepseek?: string
  anthropic?: string
}

export function apiKeys(): Keys {
  const env = envFile()
  return { deepseek: env.DEEPSEEK_API_KEY || undefined, anthropic: env.ANTHROPIC_API_KEY || undefined }
}

/** The DeepSeek key from the repo's .env. It is never shown. */
export function apiKey(): string {
  const key = apiKeys().deepseek
  if (!key) throw new Error('DEEPSEEK_API_KEY is missing from .env')
  return key
}

/**
 * A model that stands in for every agent's own, e.g. claude-haiku-5-5 for development and
 * plumbing checks: MUSE_MODEL in the environment or the repo's .env. Unset: each agent's setting.
 */
export function modelOverride(): string | undefined {
  return process.env.MUSE_MODEL || envFile().MUSE_MODEL || undefined
}

export const isClaude = (model: string) => model.startsWith('claude-')

/** Sends each request to the provider its model belongs to. Each provider's client is made on first use. */
class Router implements ModelClient {
  readonly limiter: Limiter
  readonly #make: (claude: boolean) => ModelClient
  readonly #clients = new Map<boolean, ModelClient>()

  constructor(limiter: Limiter, make: (claude: boolean) => ModelClient) {
    this.limiter = limiter
    this.#make = make
  }

  chat(req: ChatRequest, onText?: (piece: string) => void): Promise<ChatReply> {
    const claude = isClaude(req.model)
    let c = this.#clients.get(claude)
    if (!c) this.#clients.set(claude, (c = this.#make(claude)))
    return c.chat(req, onText)
  }
}

export interface HostOptions {
  /** The DeepSeek key. */
  apiKey?: string
  anthropicKey?: string
  /** Every agent uses this model instead of its own (modelOverride). */
  model?: string
  /** Tests only: fake APIs on this computer. */
  baseUrl?: string
  anthropicBaseUrl?: string
  retryDelayMs?: number
}

/**
 * Hosts for paid runs: DeepSeek's own API (or Anthropic's, for claude- models), the run's
 * limits from its settings, and the workspace's overall budget.
 */
export function hostFactory(workspace: string, o: HostOptions): HostFactory {
  return (settings, log) => {
    const maxTokensPerCall = Math.max(...Object.values(settings.agents).map((a) => a.maxOutput))
    const limiter = new Limiter({ maxCalls: settings.limits.maxCalls, deadlineMs: settings.limits.minutes * 60_000, maxTokensPerCall })
    const common = { limiter, budget: budgetFor(workspace, log), log, retryDelayMs: o.retryDelayMs }
    const client = new Router(limiter, (claude) => {
      if (claude) {
        if (!o.anthropicKey && !o.anthropicBaseUrl) throw new Error('ANTHROPIC_API_KEY is missing from .env')
        return new AnthropicClient({ ...common, apiKey: o.anthropicKey ?? '', baseUrl: o.anthropicBaseUrl })
      }
      if (!o.apiKey && !o.baseUrl) throw new Error('DEEPSEEK_API_KEY is missing from .env')
      return new DeepSeekClient({ ...common, apiKey: o.apiKey ?? '', baseUrl: o.baseUrl })
    })
    if (o.model) log(`Every agent uses ${o.model} for this run`)
    return { client, log, ...(o.model ? { model: o.model } : {}) }
  }
}
