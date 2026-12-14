import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { inspect } from 'node:util'
import { AnthropicClient, toParams } from '../src/anthropic.ts'
import { budgetFor, hostFactory } from '../src/app.ts'
import type { ClientOptions } from '../src/client.ts'
import { type Experiment, runExperiment } from '../src/experiment.ts'
import { Limiter, type RunLimits } from '../src/limits.ts'
import { listPackets, readPacket } from '../src/run.ts'
import { fakeAnthropic } from './fake-anthropic.ts'
import { BOOK, tempLibrary } from './helpers.ts'

const KEY = 'sk-ant-dummy-secret'
const HAIKU = 'claude-haiku-5-5'
const limiter = (o: Partial<RunLimits> = {}) => new Limiter({ maxCalls: 12, deadlineMs: 20_000, maxTokensPerCall: 4000, ...o })
const client = (o: Partial<ClientOptions>) => new AnthropicClient({ apiKey: KEY, limiter: limiter(), retryDelayMs: 1, ...o })
const ask = { model: HAIKU, effort: 'low', maxTokens: 500, messages: [{ role: 'system' as const, content: 'You are the writer.' }, { role: 'user' as const, content: 'hi' }] }
const failure = (p: Promise<unknown>) => p.then(() => assert.fail('expected an error'), (e) => e as Error)

test('only Anthropic or this computer may be called, and this computer never gets the key', async (t) => {
  for (const baseUrl of ['https://example.com', 'https://api.anthropic.com.evil.com', 'http://localhost:80']) {
    assert.throws(() => client({ baseUrl }), /may only go to/)
  }
  const fake = await fakeAnthropic()
  t.after(fake.close)
  const reply = await client({ baseUrl: fake.url }).chat(ask)
  assert.equal(reply.finishReason, 'stop')
  assert.equal(fake.requests.length, 1)
  assert.ok(!JSON.stringify(fake.requests).includes(KEY))
})

test('real calls go to Anthropic; the key never reaches errors or logs; retries count and a wrong key is not retried', async (t) => {
  const lines: string[] = []
  let url = ''
  let n = 0
  const c = client({
    log: (l) => lines.push(l),
    retries: 1,
    fetch: async (u, init) => {
      url = String(u)
      n++
      return new Response(JSON.stringify({ type: 'error', error: { type: 'api_error', message: `boom ${inspect(init?.headers)}` } }), { status: 500 })
    },
  })
  const err = await failure(c.chat(ask))
  assert.equal(url, 'https://api.anthropic.com/v1/messages')
  assert.equal(n, 2)
  assert.equal(c.limiter.total.calls, 2)
  assert.match(err.message, /500/)
  let m = 0
  const refused = await failure(client({ fetch: async () => (m++, new Response(`{"type":"error","error":{"type":"authentication_error","message":"bad key ${KEY}"}}`, { status: 401 })) }).chat(ask))
  assert.equal(m, 1)
  for (const s of [inspect([err, refused], { depth: 9 }), lines.join('\n'), inspect(c, { depth: 9 })]) assert.ok(!s.includes(KEY), s)

  const busy = await fakeAnthropic({ status: [529, 429] })
  t.after(busy.close)
  const reply = await client({ baseUrl: busy.url }).chat(ask)
  assert.equal(reply.usage.calls, 3)
  assert.deepEqual({ ...reply.usage, calls: 0 }, { calls: 0, input: 50, output: 10, cacheRead: 40, reasoning: 3 })
})

test('the engine\'s messages become a Messages API request', () => {
  const p = toParams({
    model: HAIKU,
    effort: 'none',
    maxTokens: 100,
    tools: [{ name: 'read', description: 'Read a file', parameters: { type: 'object', properties: {} } }],
    messages: [
      { role: 'system', content: 'You are the curator.' },
      { role: 'user', content: 'Start.' },
      { role: 'assistant', content: null, tool_calls: [{ id: 't1', type: 'function', function: { name: 'read', arguments: '{"path":"a"}' } }, { id: 't2', type: 'function', function: { name: 'read', arguments: '{}' } }] },
      { role: 'tool', tool_call_id: 't1', content: 'A' },
      { role: 'tool', tool_call_id: 't2', content: 'B' },
      { role: 'assistant', content: 'x', blocks: [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: 'x' }] },
    ],
  })
  assert.equal(p.system, 'You are the curator.')
  assert.deepEqual(p.thinking, { type: 'disabled' })
  assert.deepEqual(p.output_config, { effort: 'low' })
  assert.deepEqual(p.cache_control, { type: 'ephemeral' })
  assert.equal(p.tools?.[0] && 'input_schema' in p.tools[0], true)
  // Both tool results go back in one user message; earlier answers go back unchanged.
  assert.deepEqual(p.messages.map((m) => m.role), ['user', 'assistant', 'user', 'assistant'])
  assert.deepEqual((p.messages[2].content as { type: string }[]).map((b) => b.type), ['tool_result', 'tool_result'])
  assert.deepEqual(p.messages[3].content, [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: 'x' }])
  assert.deepEqual(toParams({ ...ask, effort: 'high' }).thinking, { type: 'adaptive' })
})

test('with a stand-in model, the whole GOAL run goes to Claude and is priced as Claude', async (t) => {
  const lib = tempLibrary()
  const fake = await fakeAnthropic()
  t.after(fake.close)
  // No DeepSeek key or fake at all: a DeepSeek call would fail.
  const factory = hostFactory(lib.root, { anthropicBaseUrl: fake.url, model: HAIKU, retryDelayMs: 1 })
  lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  lib.createProfile('style', { reference: 'book' })
  const x: Experiment = { name: 'harbor', reference: 'book', premise: 'Mara cannot count.', benchmark: 1, profile: 'style', scenes: 2, training: { rounds: 1, budget: 1 } }
  const r = await runExperiment(lib, factory, x, 1, () => {})
  assert.deepEqual(r.scenes, ['ch01/s01', 'ch01/s02'])
  assert.equal(r.model, HAIKU)
  assert.ok(fake.requests.length > 10)
  assert.ok(fake.requests.every((q) => q.model === HAIKU && q.stream === true))
  // Every answer's thinking block came back on the agent's next turn.
  const resent = fake.requests.flatMap((q) => q.messages.filter((m: any) => m.role === 'assistant').flatMap((m: any) => m.content.filter((b: any) => b.type === 'thinking')))
  assert.ok(resent.length > 0 && resent.every((b: any) => /^sig-\d+$/.test(b.signature)))
  // Packet logs name the model that answered.
  const logDir = join(lib.workDir('harbor-run-1'), 'log')
  const packets = listPackets(logDir)
  assert.ok(packets.length > 0)
  assert.equal(readPacket(logDir, packets[0].file).model, HAIKU)
  // Charged at Haiku's prices: 50 in, 40 cached, 10 out per call.
  const s = budgetFor(lib.root).state()
  const perCall = (50 * 0.1 + 40 * 0.01 + 10 * 0.5) / 1e6
  assert.ok(Math.abs(s.spent - perCall * s.calls) < 1e-9, `${s.spent} vs ${perCall * s.calls}`)
  assert.ok(!readFileSync(budgetFor(lib.root).file, 'utf8').includes(HAIKU), 'built-in prices stay out of budget.json')
})
