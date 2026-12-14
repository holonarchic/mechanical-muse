import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { type FakeOptions, fakeDeepSeek } from './fake-deepseek.ts'

/**
 * A local stand-in for Anthropic's Messages API. Each request is translated to the fake
 * DeepSeek's shape and answered by it, so every agent gets the same canned replies on both
 * providers. Each answer starts with a thinking block, which the next turn must send back.
 */
export async function fakeAnthropic(o: FakeOptions & { status?: number[] } = {}) {
  const deepseek = await fakeDeepSeek({ ...o, failures: 0 })
  const requests: any[] = []
  const statuses = [...(o.status ?? [])]
  let n = 0
  const server = createServer(async (req, res) => {
    let raw = ''
    for await (const chunk of req) raw += chunk
    const body = JSON.parse(raw)
    requests.push({ ...body, auth: req.headers['x-api-key'] })
    const status = statuses.shift()
    if (status) {
      res.writeHead(status, { 'content-type': 'application/json' })
      return res.end(JSON.stringify({ type: 'error', error: { type: 'overloaded_error', message: 'try later' } }))
    }
    const r = await fetch(`${deepseek.url}/chat/completions`, { method: 'POST', body: JSON.stringify(toDeepSeek(body)) })
    const data = await r.json()
    const m = data.choices[0].message
    const content: any[] = [{ type: 'thinking', thinking: '', signature: `sig-${++n}` }]
    if (m.content) content.push({ type: 'text', text: m.content })
    for (const c of m.tool_calls ?? []) content.push({ type: 'tool_use', id: c.id, name: c.function.name, input: JSON.parse(c.function.arguments) })
    const stop = m.tool_calls?.length ? 'tool_use' : 'end_turn'
    const usage = { input_tokens: 50, output_tokens: 10, cache_read_input_tokens: 40, cache_creation_input_tokens: 0, output_tokens_details: { thinking_tokens: 3 } }
    const msg = { id: `msg_${n}`, type: 'message', role: 'assistant', model: body.model, content, stop_reason: stop, stop_sequence: null, usage }
    if (!body.stream) {
      res.writeHead(200, { 'content-type': 'application/json' })
      return res.end(JSON.stringify(msg))
    }
    res.writeHead(200, { 'content-type': 'text/event-stream' })
    const send = (event: string, d: unknown) => res.write(`event: ${event}\ndata: ${JSON.stringify(d)}\n\n`)
    send('message_start', { type: 'message_start', message: { ...msg, content: [], stop_reason: null, usage: { ...usage, output_tokens: 0 } } })
    content.forEach((b, index) => {
      if (b.type === 'thinking') {
        send('content_block_start', { type: 'content_block_start', index, content_block: { type: 'thinking', thinking: '', signature: '' } })
        send('content_block_delta', { type: 'content_block_delta', index, delta: { type: 'signature_delta', signature: b.signature } })
      } else if (b.type === 'text') {
        send('content_block_start', { type: 'content_block_start', index, content_block: { type: 'text', text: '' } })
        send('content_block_delta', { type: 'content_block_delta', index, delta: { type: 'text_delta', text: b.text } })
      } else {
        send('content_block_start', { type: 'content_block_start', index, content_block: { ...b, input: {} } })
        send('content_block_delta', { type: 'content_block_delta', index, delta: { type: 'input_json_delta', partial_json: JSON.stringify(b.input) } })
      }
      send('content_block_stop', { type: 'content_block_stop', index })
    })
    send('message_delta', { type: 'message_delta', delta: { stop_reason: stop, stop_sequence: null }, usage })
    send('message_stop', { type: 'message_stop' })
    res.end()
  })
  await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok))
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  return {
    url,
    requests,
    close: async () => {
      server.closeAllConnections()
      await new Promise((ok) => server.close(ok))
      await deepseek.close()
    },
  }
}

/** Messages API request → the fake DeepSeek's chat request. */
function toDeepSeek(b: any) {
  const messages: any[] = []
  if (b.system) messages.push({ role: 'system', content: typeof b.system === 'string' ? b.system : b.system.map((s: any) => s.text).join('\n\n') })
  for (const m of b.messages) {
    if (m.role === 'user') {
      for (const block of m.content) {
        if (block.type === 'text') messages.push({ role: 'user', content: block.text })
        else if (block.type === 'tool_result') messages.push({ role: 'tool', tool_call_id: block.tool_use_id, content: block.content })
      }
    } else {
      const text = m.content.filter((x: any) => x.type === 'text').map((x: any) => x.text).join('')
      const calls = m.content.filter((x: any) => x.type === 'tool_use').map((x: any) => ({ id: x.id, type: 'function', function: { name: x.name, arguments: JSON.stringify(x.input) } }))
      // A thinking block sent back stands for DeepSeek's reasoning_content, which the fake checks for.
      const thinking = m.content.find((x: any) => x.type === 'thinking')
      messages.push({ role: 'assistant', content: text || null, ...(thinking ? { reasoning_content: thinking.signature } : {}), ...(calls.length ? { tool_calls: calls } : {}) })
    }
  }
  return {
    model: b.model,
    max_tokens: b.max_tokens,
    reasoning_effort: b.thinking?.type === 'disabled' ? 'none' : b.output_config?.effort,
    messages,
    ...(b.tools ? { tools: b.tools.map((t: any) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.input_schema } })) } : {}),
  }
}
