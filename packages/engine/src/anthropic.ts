import { setTimeout as sleep } from 'node:timers/promises'
import Anthropic from '@anthropic-ai/sdk'
import type { ChatMessage, ChatReply, ChatRequest, ClientOptions, ModelClient } from './client.ts'
import { type Limiter, type Usage, addUsage, noUsage } from './limits.ts'

export const ANTHROPIC_URL = 'https://api.anthropic.com'

/** Anthropic prices double past this many prompt tokens (Haiku 5.5). The budget charges such calls under `<model> (long)`. */
export const LONG_PROMPT = 100_000

/** A stand-in provider for development and plumbing checks: Claude through Anthropic's own API. */
export class AnthropicClient implements ModelClient {
  readonly limiter: Limiter
  readonly #key: string
  readonly #sdk: Anthropic
  readonly #options: ClientOptions

  constructor(options: ClientOptions) {
    const base = options.baseUrl ?? ANTHROPIC_URL
    const local = /^http:\/\/127\.0\.0\.1:\d+$/.test(base)
    if (base !== ANTHROPIC_URL && !local) throw new Error(`Model calls may only go to ${ANTHROPIC_URL}`)
    if (!local && !options.apiKey) throw new Error('The Anthropic API key is missing')
    this.#key = local ? 'local-test' : options.apiKey
    // Retries are ours, so that each one counts toward the run's call limit.
    this.#sdk = new Anthropic({ apiKey: this.#key, baseURL: base, maxRetries: 0, ...(options.fetch ? { fetch: options.fetch } : {}) })
    this.#options = options
    this.limiter = options.limiter
  }

  async chat(req: ChatRequest, onText?: (piece: string) => void): Promise<ChatReply> {
    const { retries = 2, retryDelayMs = 2000, log, budget } = this.#options
    const { limiter } = this
    const params = toParams(req)
    const usage = noUsage()
    for (let attempt = 0; ; attempt++) {
      budget?.check()
      limiter.take(req.maxTokens)
      usage.calls += 1
      log?.(`model call ${limiter.total.calls}/${limiter.limits.maxCalls} (${req.model}, max ${req.maxTokens} output tokens)`)
      let streamed = false
      let problem: string
      try {
        // Always streamed: large output caps would otherwise hit request timeouts.
        const stream = this.#sdk.messages.stream(params, { signal: limiter.signal })
        stream.on('text', (piece) => {
          streamed = true
          onText?.(piece)
        })
        const msg = await stream.finalMessage()
        this.#count(msg.usage, usage, req.model)
        return fromMessage(msg, usage)
      } catch (e) {
        limiter.checkDeadline()
        // The original error is not attached as `cause`: it could hold the key.
        const status = e instanceof Anthropic.APIError ? e.status : undefined
        problem = status ? `Anthropic answered ${status}: ${(e as Error).message}` : `Anthropic could not be reached: ${(e as Error).message}`
        const retryable = !streamed && (e instanceof Anthropic.RateLimitError || e instanceof Anthropic.InternalServerError || e instanceof Anthropic.APIConnectionError)
        if (!retryable) throw new Error(this.#clean(streamed ? `The stream broke off: ${problem}` : problem))
      }
      if (attempt >= retries) throw new Error(this.#clean(problem))
      log?.(`${this.#clean(problem)}; retrying`)
      await sleep(retryDelayMs * 2 ** attempt, undefined, { signal: limiter.signal }).catch(() => limiter.checkDeadline())
    }
  }

  #count(u: Anthropic.Usage, usage: Usage, model: string): void {
    const written = u.cache_creation_input_tokens ?? 0
    const read = u.cache_read_input_tokens ?? 0
    const reported: Usage = {
      calls: 0,
      // Cache writes cost 1.25 times plain input; counted as such so the budget stays on the safe side.
      input: u.input_tokens + Math.ceil(written * 1.25),
      output: u.output_tokens,
      cacheRead: read,
      reasoning: (u as { output_tokens_details?: { thinking_tokens?: number } | null }).output_tokens_details?.thinking_tokens ?? 0,
    }
    this.limiter.report(reported)
    const prompt = u.input_tokens + written + read
    this.#options.budget?.charge(prompt > LONG_PROMPT ? `${model} (long)` : model, reported)
    addUsage(usage, reported)
  }

  /** Redact before shortening, so a cut cannot leave part of the key. */
  #clean(s: string): string {
    return s.replaceAll(this.#key, '[key]').slice(0, 600)
  }
}

const EFFORT: Record<string, Anthropic.OutputConfig['effort']> = { none: 'low', low: 'low', high: 'high', max: 'max' }

/** The engine's chat request, in the Messages API's shape. */
export function toParams(req: ChatRequest): Anthropic.MessageStreamParams {
  const system = req.messages.filter((m) => m.role === 'system').map((m) => m.content as string)
  const messages: Anthropic.MessageParam[] = []
  const push = (role: 'user' | 'assistant', blocks: Anthropic.ContentBlockParam[]) => {
    const last = messages.at(-1)
    // Tool results of one turn go back together in one user message.
    if (last && last.role === role && Array.isArray(last.content)) last.content.push(...blocks)
    else messages.push({ role, content: blocks })
  }
  for (const m of req.messages) {
    if (m.role === 'tool') push('user', [{ type: 'tool_result', tool_use_id: m.tool_call_id, content: m.content }])
    else if (m.role !== 'assistant') {
      if (m.role === 'user') push('user', [{ type: 'text', text: m.content }])
    } else if (m.blocks) push('assistant', m.blocks as Anthropic.ContentBlockParam[])
    else {
      const blocks: Anthropic.ContentBlockParam[] = m.content ? [{ type: 'text', text: m.content }] : []
      for (const c of m.tool_calls ?? []) blocks.push({ type: 'tool_use', id: c.id, name: c.function.name, input: JSON.parse(c.function.arguments || '{}') })
      push('assistant', blocks)
    }
  }
  return {
    model: req.model,
    max_tokens: req.maxTokens,
    ...(system.length ? { system: system.join('\n\n') } : {}),
    messages,
    // The packet's start repeats between an agent's turns.
    cache_control: { type: 'ephemeral' },
    thinking: req.effort === 'none' ? { type: 'disabled' } : { type: 'adaptive' },
    output_config: { effort: EFFORT[req.effort] ?? 'low' },
    ...(req.tools?.length ? { tools: req.tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters as Anthropic.Tool.InputSchema })) } : {}),
  }
}

const FINISH: Record<string, string> = { end_turn: 'stop', stop_sequence: 'stop', tool_use: 'tool_calls', max_tokens: 'length' }

/** The answer, in the engine's shape. The raw blocks ride along, to be sent back unchanged on the next turn. */
export function fromMessage(msg: Anthropic.Message, usage: Usage): ChatReply {
  const text = msg.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('')
  const calls = msg.content.flatMap((b) =>
    b.type === 'tool_use' ? [{ id: b.id, type: 'function' as const, function: { name: b.name, arguments: JSON.stringify(b.input ?? {}) } }] : [],
  )
  const message: Extract<ChatMessage, { role: 'assistant' }> = {
    role: 'assistant',
    content: text || null,
    blocks: msg.content,
    ...(calls.length ? { tool_calls: calls } : {}),
  }
  return { message, finishReason: FINISH[msg.stop_reason ?? ''] ?? String(msg.stop_reason), usage }
}
