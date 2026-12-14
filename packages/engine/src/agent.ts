import type { ChatMessage, ModelClient, ToolSpec } from './client.ts'
import { type Usage, addUsage, noUsage } from './limits.ts'

export interface Tool extends ToolSpec {
  /** Returns text for the model. A thrown error is shown to the model so it can fix its call. */
  run(args: Record<string, unknown>): string
}

export interface AgentOptions {
  model: string
  effort: string
  maxTokens: number
  messages: { role: 'system' | 'user'; content: string }[]
  tools?: Tool[]
  /** Stream the answer's visible text as it arrives. */
  onText?: (piece: string) => void
}

export interface AgentResult {
  text: string
  /** `completed`, or why the agent stopped. An answer cut off by the output cap is not completed. */
  stopReason: string
  usage: Usage
  model: string
  startedAt: string
  durationMs: number
  /** Every tool call the agent made, with its arguments and the start of what it got back. */
  toolCalls: { name: string; args: string; result: string }[]
}

/** One fresh agent: its packet, then its own tool calls, until it answers. The client's limiter bounds it. */
export async function runAgent(client: ModelClient, o: AgentOptions): Promise<AgentResult> {
  const started = Date.now()
  const usage = noUsage()
  const messages: ChatMessage[] = [...o.messages]
  const tools = o.tools ?? []
  const specs = tools.map(({ name, description, parameters }) => ({ name, description, parameters }))
  const toolCalls: AgentResult['toolCalls'] = []
  const done = (text: string, stopReason: string): AgentResult => ({ text, stopReason, usage, model: o.model, startedAt: new Date(started).toISOString(), durationMs: Date.now() - started, toolCalls })
  for (;;) {
    const reply = await client.chat({ model: o.model, effort: o.effort, maxTokens: o.maxTokens, messages, tools: specs }, o.onText)
    addUsage(usage, reply.usage)
    const { message, finishReason } = reply
    if (finishReason === 'tool_calls' && message.tool_calls) {
      messages.push(message)
      let failed = false
      for (const c of message.tool_calls) {
        const out = callTool(tools, c.function.name, c.function.arguments)
        toolCalls.push({ name: c.function.name, args: c.function.arguments.slice(0, 2000), result: out.slice(0, 400) })
        if (out.startsWith('Error:')) failed = true
        messages.push({ role: 'tool', tool_call_id: c.id, content: out })
      }
      // The agent finished with its last calls; it is asked again only if one failed.
      if (reply.final !== undefined && !failed) return done(reply.final, 'completed')
      continue
    }
    return done(message.content ?? '', finishReason === 'stop' ? 'completed' : finishReason)
  }
}

function callTool(tools: Tool[], name: string, raw: string): string {
  const tool = tools.find((t) => t.name === name)
  if (!tool) return `Error: there is no tool "${name}".`
  try {
    const args: unknown = JSON.parse(raw || '{}')
    if (typeof args !== 'object' || args === null || Array.isArray(args)) throw new Error('the arguments must be a JSON object')
    return tool.run(args as Record<string, unknown>)
  } catch (e) {
    return `Error: ${(e as Error).message}`
  }
}
