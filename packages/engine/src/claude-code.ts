import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import type { ChatMessage, ChatReply, ChatRequest, ModelClient, ToolCall, ToolSpec } from './client.ts'
import type { Budget } from './budget.ts'
import { type Limiter, type Usage, addUsage, noUsage } from './limits.ts'

/** Models named `cli:<model>` (e.g. cli:haiku) run through Claude Code on this computer, on the user's Claude plan. */
export const CLI_PREFIX = 'cli:'

export interface ClaudeCodeOptions {
  limiter: Limiter
  budget?: Budget
  log?: (line: string) => void
  /** The command that starts Claude Code. Default: `claude` (MUSE_CLAUDE_BIN overrides it). Tests pass a fake. */
  command?: string[]
  retries?: number
  retryDelayMs?: number
}

/**
 * The <tool_calls> block. Haiku sometimes writes it in its native call markup instead,
 * <invoke><parameter name="tool_calls">[...]</parameter></invoke>, and then makes up the results:
 * that form is read too, and everything after the first block is dropped.
 */
/** Claude Code's answer when a reply runs past CLAUDE_CODE_MAX_OUTPUT_TOKENS. */
const CAPPED = /exceeded the \d+ output token maximum/

const CALL = /<tool_calls>([\s\S]*?)<\/tool_calls>|<parameter name="tool_calls">([\s\S]*?)<\/parameter>/

/**
 * A stand-in provider for development runs: each model call is one `claude -p` with no
 * tools of Claude Code's own and no settings, MCP servers or memory loaded. The engine's
 * tools are emulated: the model asks for them in a <tool_calls> block and gets the results
 * in the next call's transcript. No API key; usage counts against the user's plan, so the
 * budget is charged nothing.
 */
export class ClaudeCodeClient implements ModelClient {
  readonly limiter: Limiter
  readonly #o: ClaudeCodeOptions

  constructor(o: ClaudeCodeOptions) {
    this.limiter = o.limiter
    this.#o = o
  }

  async chat(req: ChatRequest, onText?: (piece: string) => void): Promise<ChatReply> {
    const { retries = 2, retryDelayMs = 2000, log, budget } = this.#o
    const model = req.model.slice(CLI_PREFIX.length)
    const usage = noUsage()
    const dir = mkdtempSync(join(tmpdir(), 'muse-cc-'))
    try {
      const systemFile = join(dir, 'system.md')
      writeFileSync(systemFile, systemPrompt(req))
      const args = [
        '-p', '--model', model, '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--no-session-persistence',
        '--disable-slash-commands', '--setting-sources', '', '--system-prompt-file', systemFile,
        ...(req.effort === 'none' ? [] : ['--effort', req.effort === 'max' ? 'max' : req.effort]),
      ]
      for (let attempt = 0; ; attempt++) {
        budget?.check()
        this.limiter.take(req.maxTokens)
        usage.calls += 1
        log?.(`model call ${this.limiter.total.calls}/${this.limiter.limits.maxCalls} (Claude Code, ${model})`)
        let problem: string
        try {
          const out = await this.#run(args, transcript(req.messages), dir, req.maxTokens)
          const data = JSON.parse(out) as { is_error?: boolean; result?: string; usage?: Record<string, any>; stop_reason?: string }
          if (data.is_error) throw new Error(`Claude Code answered with an error: ${String(data.result).slice(0, 300)}`)
          const u = data.usage ?? {}
          const reported: Usage = {
            calls: 0,
            input: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0),
            output: u.output_tokens ?? 0,
            cacheRead: u.cache_read_input_tokens ?? 0,
            reasoning: u.output_tokens_details?.thinking_tokens ?? 0,
          }
          this.limiter.report(reported)
          // On the user's plan: nothing per token. Still counted, so the call shows in the budget.
          budget?.charge(req.model, reported)
          addUsage(usage, reported)
          const reply = parseReply(String(data.result ?? ''), usage, data.stop_reason)
          if (reply.message.content && onText) onText(reply.message.content)
          return reply
        } catch (e) {
          this.limiter.checkDeadline()
          problem = (e as Error).message
          if (/not signed in|log ?in|authentication/i.test(problem)) throw new Error(`${problem} (run \`claude\` once on this computer and sign in)`)
        }
        // A reply that ran past the agent's output cap (a model stuck repeating itself) is tried
        // again; if every try runs over, it is a cut-off reply, as the API would give.
        const overCap = CAPPED.test(problem)
        if (attempt >= retries) {
          if (overCap) return { message: { role: 'assistant', content: null }, finishReason: 'length', usage }
          throw new Error(problem)
        }
        log?.(`${problem}; retrying`)
        await sleep(retryDelayMs * 2 ** attempt, undefined, { signal: this.limiter.signal }).catch(() => this.limiter.checkDeadline())
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  }

  /** One Claude Code process, in an empty folder so no project files or CLAUDE.md are picked up. */
  #run(args: string[], input: string, cwd: string, maxTokens: number): Promise<string> {
    const [cmd, ...pre] = this.#o.command ?? [process.env.MUSE_CLAUDE_BIN || 'claude']
    const windows = process.platform === 'win32' && !this.#o.command
    // On Windows `claude` is often a .cmd shim, which only a shell can start. No argument holds user text.
    const all = windows ? [...pre, ...args].map((a) => `"${a}"`) : [...pre, ...args]
    return new Promise((resolve, reject) => {
      // The agent's output cap: without it a model that loops runs on for 100k+ tokens.
      const env = { ...process.env, CLAUDE_CODE_MAX_OUTPUT_TOKENS: String(maxTokens) }
      const child = spawn(cmd, all, { cwd, env, shell: windows, signal: this.limiter.signal, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
      let out = ''
      let err = ''
      child.stdout.on('data', (b) => (out += b))
      child.stderr.on('data', (b) => (err += b))
      child.on('error', (e) => reject(new Error(`Claude Code could not be started: ${e.message}`)))
      child.on('close', (code) => {
        if (out.trim().startsWith('{')) resolve(out)
        else reject(new Error(`Claude Code exited with ${code}: ${(err || out).trim().slice(0, 300)}`))
      })
      child.stdin.on('error', () => {})
      child.stdin.end(input)
    })
  }
}

/** The agent's own prompt, then how to call its tools. */
export function systemPrompt(req: ChatRequest): string {
  const system = req.messages.filter((m) => m.role === 'system').map((m) => m.content as string).join('\n\n')
  if (!req.tools?.length) return system
  return `${system}\n\n${toolSection(req.tools)}`
}

function toolSection(tools: ToolSpec[]): string {
  const list = tools.map((t) => `### ${t.name}\n${t.description}\nArguments (JSON Schema): ${JSON.stringify(t.parameters)}`).join('\n\n')
  return `# Tools

You can call these tools:

${list}

To call tools, end your reply with exactly one block like this, holding a JSON array of calls:

<tool_calls>[{"name": "tool_name", "arguments": {"arg": "value"}}, {"name": "other_tool", "arguments": {"arg": "value"}}]</tool_calls>

Put every call you can already make in that one block: all the files you want to read, or all the files you want to write. Each block costs a round trip, so do not spread calls that do not depend on each other over several replies. Then stop. The results come back in <tool_result> blocks, and you go on from there. When you need no more tools, give your final answer with no <tool_calls> block.

If a block holds your last calls and you need none of their results, give your final answer in the same reply, right after the block: <final>your answer</final>. You are then not called again, unless a call fails.`
}

/**
 * The conversation as one prompt. A first call is the packet's user text as it is; later
 * calls replay the earlier turns and tool results, since each call is a fresh process.
 */
export function transcript(messages: ChatMessage[]): string {
  const turns = messages.filter((m) => m.role !== 'system')
  if (turns.every((m) => m.role === 'user')) return turns.map((m) => m.content).join('\n\n')
  const parts: string[] = []
  for (const m of turns) {
    if (m.role === 'tool') parts.push(`<tool_result id="${m.tool_call_id}">\n${m.content}\n</tool_result>`)
    else if (m.role !== 'assistant') parts.push(`<user>\n${m.content}\n</user>`)
    else {
      const calls = (m.tool_calls ?? []).map((c) => ({ name: c.function.name, arguments: JSON.parse(c.function.arguments || '{}') }))
      parts.push(`<assistant>\n${m.content ?? ''}${calls.length ? `\n<tool_calls>${JSON.stringify(calls)}</tool_calls>` : ''}\n</assistant>`)
    }
  }
  parts.push('Continue as the assistant: your next reply only.')
  return parts.join('\n\n')
}

let callId = 0

/** The model's reply: text, and tool calls if it asked for any. A malformed call is passed on, so the agent is told what was wrong. */
export function parseReply(text: string, usage: Usage, stopReason?: string): ChatReply {
  const m = text.match(CALL)
  if (!m) {
    const finish = stopReason === 'max_tokens' ? 'length' : 'stop'
    return { message: { role: 'assistant', content: text.trim() || null }, finishReason: finish, usage }
  }
  const before = text.slice(0, m.index).replace(/<invoke[^>]*>\s*$/, '').trim()
  let calls: ToolCall[]
  try {
    const raw = JSON.parse((m[1] ?? m[2]).trim()) as unknown
    const list = Array.isArray(raw) ? raw : [raw]
    calls = list.map((c: any) => {
      if (typeof c?.name !== 'string') throw new Error('each call needs a "name"')
      return { id: `call_${++callId}`, type: 'function' as const, function: { name: c.name, arguments: JSON.stringify(c.arguments ?? {}) } }
    })
    if (!calls.length) throw new Error('the list of calls was empty')
  } catch (e) {
    // No tool has this name: the agent loop answers "Error: there is no tool ...", with the reason.
    calls = [{ id: `call_${++callId}`, type: 'function', function: { name: `unreadable <tool_calls> block (${(e as Error).message}); write it as a JSON array`, arguments: '{}' } }]
  }
  const final = text.slice(m.index! + m[0].length).match(/<final>([\s\S]*?)(?:<\/final>|$)/)?.[1]?.trim()
  return { message: { role: 'assistant', content: before || null, tool_calls: calls }, finishReason: 'tool_calls', usage, ...(final ? { final } : {}) }
}
