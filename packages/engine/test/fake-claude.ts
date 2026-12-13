/**
 * A stand-in for `claude -p`, run as a script. It reads the system prompt file and the
 * transcript the engine sends, rebuilds the chat the fake DeepSeek expects, asks it
 * (FAKE_DEEPSEEK_URL), and prints the answer as Claude Code's JSON result would.
 * Each call's arguments are appended to FAKE_CLAUDE_LOG, one JSON line each.
 */
import { appendFileSync, readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const arg = (name: string) => args[args.indexOf(name) + 1]
let input = ''
for await (const chunk of process.stdin) input += chunk
if (process.env.FAKE_CLAUDE_LOG) appendFileSync(process.env.FAKE_CLAUDE_LOG, JSON.stringify({ args, input, maxOutput: process.env.CLAUDE_CODE_MAX_OUTPUT_TOKENS }) + '\n')
if (process.env.FAKE_CLAUDE_FAIL === 'cap') {
  const cap = process.env.CLAUDE_CODE_MAX_OUTPUT_TOKENS
  console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: true, stop_reason: 'stop_sequence', result: `API Error: Claude's response exceeded the ${cap} output token maximum. To configure this behavior, set the CLAUDE_CODE_MAX_OUTPUT_TOKENS environment variable.`, usage: { input_tokens: 5, output_tokens: Number(cap) } }))
  process.exit(1)
}
if (process.env.FAKE_CLAUDE_FAIL === 'auth') {
  console.log(JSON.stringify({ type: 'result', is_error: true, result: 'Not logged in · Please run /login' }))
  process.exit(1)
}

const full = readFileSync(arg('--system-prompt-file'), 'utf8')
const cut = full.indexOf('\n\n# Tools\n')
const system = cut === -1 ? full : full.slice(0, cut)
const tools = [...full.slice(cut).matchAll(/^### ([\w-]+)$/gm)].map((m) => ({ type: 'function', function: { name: m[1], parameters: {} } }))

const messages: any[] = [{ role: 'system', content: system }]
if (!input.includes('<user>')) messages.push({ role: 'user', content: input })
else {
  for (const m of input.matchAll(/<(user|assistant)>\n([\s\S]*?)\n<\/\1>|<tool_result id="([^"]+)">\n([\s\S]*?)\n<\/tool_result>/g)) {
    if (m[1] === 'user') messages.push({ role: 'user', content: m[2] })
    else if (m[1] === 'assistant') {
      const call = m[2].match(/<tool_calls>([\s\S]*)<\/tool_calls>/)
      const calls = call ? JSON.parse(call[1]).map((c: any, i: number) => ({ id: `x${i}`, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.arguments) } })) : []
      const text = (call ? m[2].slice(0, call.index) : m[2]).trim()
      messages.push({ role: 'assistant', content: text || null, reasoning_content: 'hm', ...(calls.length ? { tool_calls: calls } : {}) })
    } else messages.push({ role: 'tool', tool_call_id: m[3], content: m[4] })
  }
}

const res = await fetch(`${process.env.FAKE_DEEPSEEK_URL}/chat/completions`, {
  method: 'POST',
  body: JSON.stringify({ model: arg('--model'), max_tokens: 1000, reasoning_effort: arg('--effort') ?? 'none', messages, ...(tools.length ? { tools } : {}) }),
})
const m = (await res.json()).choices[0].message
const calls = (m.tool_calls ?? []).map((c: any) => ({ name: c.function.name, arguments: JSON.parse(c.function.arguments) }))
const result = `${m.content ?? ''}${calls.length ? `\n<tool_calls>${JSON.stringify(calls)}</tool_calls>` : ''}`
const usage = { input_tokens: 50, output_tokens: 10, cache_read_input_tokens: 40, cache_creation_input_tokens: 0, output_tokens_details: { thinking_tokens: 0 } }
console.log(JSON.stringify({ type: 'result', subtype: 'success', is_error: false, result, usage, total_cost_usd: 0.0001, stop_reason: 'end_turn' }))
