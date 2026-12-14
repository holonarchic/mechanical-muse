import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { budgetFor, hostFactory } from '../src/app.ts'
import { ClaudeCodeClient, parseReply, systemPrompt, transcript } from '../src/claude-code.ts'
import { type Experiment, runExperiment } from '../src/experiment.ts'
import { Limiter } from '../src/limits.ts'
import { noUsage } from '../src/limits.ts'
import { fakeDeepSeek } from './fake-deepseek.ts'
import { BOOK, tempLibrary } from './helpers.ts'

const FAKE = [process.execPath, join(import.meta.dirname, 'fake-claude.ts')]
const limiter = () => new Limiter({ maxCalls: 12, deadlineMs: 20_000, maxTokensPerCall: 4000 })

test('a reply with a <tool_calls> block becomes tool calls; a broken block is reported back to the agent', () => {
  const r = parseReply('Reading first.\n<tool_calls>[{"name": "read_story_file", "arguments": {"path": "a.md"}}]</tool_calls>', noUsage())
  assert.equal(r.finishReason, 'tool_calls')
  assert.equal(r.message.content, 'Reading first.')
  assert.deepEqual(r.message.tool_calls?.map((c) => [c.function.name, JSON.parse(c.function.arguments)]), [['read_story_file', { path: 'a.md' }]])
  const bad = parseReply('<tool_calls>[{"name": oops}]</tool_calls>', noUsage())
  assert.match(bad.message.tool_calls![0].function.name, /unreadable <tool_calls> block/)
  assert.equal(parseReply('Just prose.', noUsage()).finishReason, 'stop')
  // Later turns replay the whole exchange.
  const t = transcript([
    { role: 'system', content: 'S' },
    { role: 'user', content: 'U' },
    { role: 'assistant', content: null, tool_calls: r.message.tool_calls },
    { role: 'tool', tool_call_id: r.message.tool_calls![0].id, content: 'file text' },
  ])
  assert.match(t, /<user>\nU\n<\/user>[\s\S]*<tool_calls>\[\{"name":"read_story_file"[\s\S]*<tool_result id="call_\d+">\nfile text/)
  assert.equal(transcript([{ role: 'system', content: 'S' }, { role: 'user', content: 'U' }]), 'U')
})

test('a call written in <invoke><parameter name="tool_calls"> markup is read, and the made-up results after it are dropped', () => {
  const r = parseReply('Writing it.\n<invoke>\n<parameter name="tool_calls">[{"name": "write_brief", "arguments": {"content": "# Brief"}}]</parameter>\n</invoke>\n<tool_result>\nBrief written and accepted.\n</tool_result>', noUsage())
  assert.equal(r.finishReason, 'tool_calls')
  assert.equal(r.message.content, 'Writing it.')
  assert.deepEqual(r.message.tool_calls?.map((c) => [c.function.name, JSON.parse(c.function.arguments)]), [['write_brief', { content: '# Brief' }]])
})

test('a signed-out Claude Code stops the run at once with a clear message', async () => {
  process.env.FAKE_CLAUDE_FAIL = 'auth'
  try {
    const c = new ClaudeCodeClient({ limiter: limiter(), command: FAKE, retryDelayMs: 1 })
    await assert.rejects(c.chat({ model: 'cli:haiku', effort: 'low', maxTokens: 100, messages: [{ role: 'user', content: 'hi' }] }), /sign in/)
    assert.equal(c.limiter.total.calls, 1)
  } finally {
    delete process.env.FAKE_CLAUDE_FAIL
  }
})

test('a reply that runs past the output cap is tried again, then given back as cut off', async () => {
  process.env.FAKE_CLAUDE_FAIL = 'cap'
  try {
    const c = new ClaudeCodeClient({ limiter: limiter(), command: FAKE, retryDelayMs: 1 })
    const r = await c.chat({ model: 'cli:haiku', effort: 'low', maxTokens: 123, messages: [{ role: 'user', content: 'hi' }] })
    assert.equal(r.finishReason, 'length')
    assert.equal(r.message.content, null)
    assert.equal(c.limiter.total.calls, 3)
  } finally {
    delete process.env.FAKE_CLAUDE_FAIL
  }
})

test('the tool instructions ask for every independent call in one block', () => {
  const s = systemPrompt({ model: 'cli:haiku', effort: 'low', maxTokens: 1, messages: [{ role: 'system', content: 'You plan.' }], tools: [{ name: 'read_story_file', description: 'Read.', parameters: {} }] })
  assert.match(s, /Put every call you can already make in that one block/)
})

test('with cli:haiku, the whole GOAL run goes through Claude Code, with no key and nothing charged', async (t) => {
  const lib = tempLibrary()
  const fake = await fakeDeepSeek()
  t.after(fake.close)
  const log = join(mkdtempSync(join(tmpdir(), 'muse-cc-log-')), 'calls.jsonl')
  process.env.FAKE_DEEPSEEK_URL = fake.url
  process.env.FAKE_CLAUDE_LOG = log
  t.after(() => {
    delete process.env.FAKE_DEEPSEEK_URL
    delete process.env.FAKE_CLAUDE_LOG
  })
  const factory = hostFactory(lib.root, { model: 'cli:haiku', claudeCommand: FAKE, retryDelayMs: 1 })
  lib.addReference('book', BOOK, { kind: 'text', exclude: [1] })
  lib.createProfile('style', { reference: 'book' })
  const x: Experiment = { name: 'harbor', reference: 'book', premise: 'Mara cannot count.', benchmark: 1, profile: 'style', scenes: 2, training: { rounds: 0, budget: 0 } }
  const r = await runExperiment(lib, factory, x, 1, () => {})
  assert.deepEqual(r.scenes, ['ch01/s01', 'ch01/s02'])
  assert.equal(r.model, 'cli:haiku')
  const calls = readFileSync(log, 'utf8').trim().split('\n').map((l) => JSON.parse(l) as { args: string[]; input: string })
  assert.ok(calls.length > 10)
  for (const c of calls) {
    // Haiku, none of Claude Code's own tools, settings or MCP servers.
    assert.equal(c.args[c.args.indexOf('--model') + 1], 'haiku')
    assert.equal(c.args[c.args.indexOf('--tools') + 1], '')
    assert.ok(c.args.includes('--strict-mcp-config') && c.args.includes('--no-session-persistence'))
    // Each call carries its agent's output cap.
    assert.match(String((c as any).maxOutput), /^\d+$/)
  }
  // The curator's tool calls went out and their results came back in later calls.
  assert.ok(calls.some((c) => /<tool_result id=/.test(c.input)))
  assert.equal(budgetFor(lib.root).state().spent, 0)
})

test('an agent may finish in the same reply as its last tool calls, unless one fails', async () => {
  const r = parseReply('<tool_calls>[{"name": "save", "arguments": {}}]</tool_calls>\n<final>All saved.</final>', noUsage())
  assert.equal(r.final, 'All saved.')
  const { runAgent } = await import('../src/agent.ts')
  const replies = [r, parseReply('Done after all.', noUsage())]
  const client = { limiter: limiter(), chat: async () => replies.shift()! }
  let saved = 0
  const ok = await runAgent(client, { model: 'cli:haiku', effort: 'low', maxTokens: 100, messages: [{ role: 'user', content: 'go' }], tools: [{ name: 'save', description: 'Save', parameters: {}, run: () => (saved++, 'Saved.') }] })
  assert.deepEqual([ok.text, ok.stopReason, saved, replies.length], ['All saved.', 'completed', 1, 1])
  // A failed call means the agent is asked again.
  const again = [parseReply('<tool_calls>[{"name": "save", "arguments": {}}]</tool_calls><final>Saved.</final>', noUsage()), parseReply('Fixed it.', noUsage())]
  const c2 = { limiter: limiter(), chat: async () => again.shift()! }
  const res = await runAgent(c2, { model: 'cli:haiku', effort: 'low', maxTokens: 100, messages: [{ role: 'user', content: 'go' }], tools: [{ name: 'save', description: 'Save', parameters: {}, run: () => { throw new Error('disk full') } }] })
  assert.equal(res.text, 'Fixed it.')
})
