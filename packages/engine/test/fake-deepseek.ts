import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { listenSafe } from './ports.ts'

/** A local stand-in for DeepSeek's API. Records every request and answers each agent with a canned reply. */
export interface FakeRequest {
  auth: string
  model: string
  max_tokens: number
  reasoning_effort: string
  stream?: boolean
  messages: { role: string; content: string | null; reasoning_content?: string }[]
  tools?: { function: { name: string } }[]
}
export type Reply = string | { name: string; args: unknown }

export interface FakeOptions {
  mode?: 'ok' | 'hang' | 'cutoff' | 'errors' | 'broken-stream'
  /** Answer 503 this many times first. */
  failures?: number
  /** Override the canned reply. */
  reply?: (r: FakeRequest) => Reply | undefined
}

export const PROSE = 'The prints smelled of dust. Haruki sneezed.\n\n"Bless you," said Rin from the doorway.'

/** Which agent a request is for, from its prompt's first line. */
export function agentOf(r: FakeRequest): string {
  const system = r.messages[0].content ?? ''
  const names = ['writer', 'evaluator', 'comparer', 'scene-setter', 'planner', 'record keeper', 'curator']
  return names.find((n) => system.startsWith(`You are the ${n}`)) ?? 'unknown'
}
const textOf = (r: FakeRequest) => r.messages.map((m) => m.content ?? '').join('\n')
const task = (r: FakeRequest) => textOf(r).match(/<task>\n([\s\S]*?)\n<\/task>/)?.[1] ?? ''
const rules = (text: string) => [...text.matchAll(/<rule name="([\w-]+)">/g)].map((m) => m[1]).filter((n) => n !== 'minors')

export const CHARACTER = (name: string) => `# ${name}\nas of: start\nwhere: the quay\nwants (now): to count the boats right\n`

/**
 * The curator stages one file or rule per turn, then answers with a summary. Starting a
 * work: an outline, one act of `scenes` scenes, a character, a place and key facts. The
 * next act: one new chapter of three scenes, after the last written one.
 */
export function curatorReply(r: FakeRequest, scenes = 2): Reply {
  const t = task(r)
  const turn = r.messages.filter((m) => m.role === 'tool').length
  const p2 = (n: number) => String(n).padStart(2, '0')
  const tags = '@Mara-Velez ~quay'
  let steps: Reply[]
  if (/Start this work/.test(t)) {
    const act = ['## ch01 The count', ...Array.from({ length: scenes }, (_, i) => `### s${p2(i + 1)} Scene ${i + 1}  ${tags}\n- Mara counts the boats again.`)].join('\n')
    steps = [
      { name: 'write_outline', args: { path: 'outline/book.md', content: '# A harbor story\n\nMara cannot count the boats the same way twice.' } },
      { name: 'write_outline', args: { path: 'outline/acts/act-1.md', content: act } },
      { name: 'write_state', args: { path: 'state/characters/mara-velez.md', content: CHARACTER('Mara Velez') } },
      { name: 'write_state', args: { path: 'state/world/quay.md', content: '# Quay\nas of: start\nWet stone.' } },
      { name: 'write_state', args: { path: 'state/key-facts.md', content: '- The harbor floods every spring.' } },
    ]
  } else if (/Write the next act/.test(t)) {
    const n = Number(t.match(/outline\/acts\/act-(\d+)\.md/)?.[1] ?? 2)
    const ch = Number(t.match(/after ch(\d+)\//)?.[1] ?? 1) + 1
    const act = [`## ch${p2(ch)} Chapter ${ch}`, ...[1, 2, 3].map((i) => `### s${p2(i)} Scene ${i}  ${tags}\n- The count goes on.`)].join('\n')
    steps = [{ name: 'write_outline', args: { path: `outline/acts/act-${n}.md`, content: act } }]
  } else steps = [{ name: 'propose_item', args: { op: 'set', name: 'quiet-endings', text: 'End scenes on a quiet image.' } }]
  return steps[turn] ?? 'Summary: done.'
}

export async function fakeDeepSeek(o: FakeOptions = {}) {
  const requests: FakeRequest[] = []
  let failures = o.failures ?? 0
  let drafts = 0

  const answer = (r: FakeRequest): Reply => {
    const custom = o.reply?.(r)
    if (custom !== undefined) return custom
    const all = textOf(r)
    const t = task(r)
    const fresh = !r.messages.some((m) => m.role === 'tool')
    switch (agentOf(r)) {
      case 'writer':
        // Each draft names the rules it was written with, so the comparer below can prefer more of them.
        return `${PROSE} Draft ${++drafts}.${rules(all).length ? `\n\nWritten with: ${rules(all).join(', ')}.` : ''}`
      case 'scene-setter': {
        // Kinds of moment: name them, then tag every numbered passage in the task's range.
        if (t.includes('Name the kinds of moment')) return JSON.stringify({ kinds: [{ name: 'talk', description: 'two people talk about something that matters' }, { name: 'travel', description: 'someone goes somewhere and notices the way' }, { name: 'quiet', description: 'nothing happens and the narration looks around' }] })
        const range = t.match(/Tag every passage, (\d+) to (\d+)/)
        if (range) return JSON.stringify({ tags: Array.from({ length: Number(range[2]) - Number(range[1]) + 1 }, (_, i) => ({ passage: Number(range[1]) + i, kinds: [i % 2 ? 'talk' : 'travel'] })) })
        const list = t.match(/The list:\n([\s\S]*?)(?:\n\n|$)/)?.[1]
        if (list) return JSON.stringify({ scenes: list.split('\n').map((l, i) => ({ kind: l.replace(/^\d+\.\s*/, ''), prompt: `Practice scene ${i + 1}: two people on the quay argue about the tide, told by one of them.` })) })
        const scenes = [...t.matchAll(/(near|far): (\d+)/g)].flatMap(([, v, n]) => Array.from({ length: Number(n) }, (_, i) => ({ variation: v, prompt: `A ${v} scene number ${i + 1}: two strangers wait out a storm in a ${v}-off station and argue about a lost umbrella.` })))
        return JSON.stringify({ scenes })
      }
      case 'evaluator': {
        // The reviewer: what the author does (quoted from a passage), where the take departs (quoted), one rule that says what to do.
        const take = all.match(/<drafts[^>]*>\n([\s\S]*?)\n<\/drafts>/)?.[1] ?? ''
        const author = all.match(/<reference[^>]*>\n([\s\S]*?)\n<\/reference>/)?.[1] ?? ''
        const words = (x: string) => x.split(/\s+/).slice(0, 4).join(' ')
        // Step 1, describing the author: only the passages, no take.
        if (!all.includes('<drafts')) return JSON.stringify({ description: [{ what: 'lets lines stand untagged', quote: words(author) }] })
        return JSON.stringify({
          findings: [{ author: 'lets lines stand untagged', author_quote: words(author), take: 'tags every line', take_quote: words(take) }],
          edits: [{ op: 'set', name: 'dialogue-tags', text: 'Let most lines of dialogue stand without a tag when the speaker is clear.', examples: [{ before: words(take), after: 'Rin, from the doorway: "Bless you."' }], from_author: words(author), why: 'tags everywhere' }],
        })
      }
      case 'comparer': {
        const a = all.match(/<version-a[^>]*>([\s\S]*?)<\/version-a>/)?.[1] ?? ''
        const b = all.match(/<version-b[^>]*>([\s\S]*?)<\/version-b>/)?.[1] ?? ''
        const n = (s: string) => (s.match(/Written with: ([^.]*)/)?.[1].split(',').length ?? 0)
        return JSON.stringify({ closer: n(b) > n(a) ? 'B' : 'A' })
      }
      case 'planner': {
        const scene = t.match(/brief for (ch\d+\/s\d+)/)?.[1] ?? 'ch01/s01'
        return fresh ? { name: 'write_brief', args: { content: `# Brief: ${scene}\n\n## Purpose\nStub brief.\n\n## Events\n1. A thing happens.\n2. Another thing happens.\n3. It ends.\n\n## Moments\ntalk\n\n## POV / tense / setting\nPOV: Mara, close third, past tense.\n\n## Ends on\nThe end.\n` } } : 'Done.'
      }
      case 'curator':
        return curatorReply(r)
      case 'record keeper': {
        const scene = t.match(/updates for (ch\d+\/s\d+)/)?.[1] ?? 'ch01/s01'
        return fresh ? { name: 'append_timeline', args: { lines: [`- ${scene} | Day 1 | A thing happened.`] } } : 'Done.'
      }
      default:
        return PROSE
    }
  }

  const server = createServer((req, res) => {
    let body = ''
    req.on('data', (d) => (body += d))
    req.on('end', () => {
      const r: FakeRequest = { ...JSON.parse(body), auth: req.headers.authorization ?? '' }
      requests.push(r)
      if (o.mode === 'hang') return
      if (o.mode === 'errors' || failures-- > 0) return void res.writeHead(503).end('overloaded')
      const thinks = r.reasoning_effort !== 'none'
      // Like DeepSeek: with tools and thinking, every earlier assistant message must carry its reasoning.
      if (r.tools && thinks && r.messages.some((m) => m.role === 'assistant' && !m.reasoning_content)) return void res.writeHead(400).end('reasoning_content missing')
      const a = answer(r)
      const call = typeof a === 'string' ? undefined : { id: `call_${requests.length}`, type: 'function', function: { name: a.name, arguments: JSON.stringify(a.args) } }
      const finish_reason = o.mode === 'cutoff' ? 'length' : call ? 'tool_calls' : 'stop'
      const usage = { prompt_tokens: 100, prompt_cache_hit_tokens: 40, prompt_cache_miss_tokens: 60, completion_tokens: 10, completion_tokens_details: { reasoning_tokens: 3 } }
      if (r.stream) {
        res.writeHead(200, { 'content-type': 'text/event-stream' })
        const send = (chunk: unknown) => res.write(`data: ${JSON.stringify(chunk)}\n\n`)
        if (thinks) send({ choices: [{ index: 0, delta: { reasoning_content: 'hm' } }] })
        if (typeof a === 'string') {
          const half = Math.ceil(a.length / 2)
          send({ choices: [{ index: 0, delta: { content: a.slice(0, half) } }] })
          if (o.mode === 'broken-stream') return void setTimeout(() => res.destroy(), 50)
          send({ choices: [{ index: 0, delta: { content: a.slice(half) } }] })
        } else send({ choices: [{ index: 0, delta: { tool_calls: [{ index: 0, id: call!.id, function: { name: call!.function.name, arguments: call!.function.arguments } }] } }] })
        send({ choices: [{ index: 0, delta: {}, finish_reason }] })
        send({ choices: [], usage })
        return void res.end('data: [DONE]\n\n')
      }
      const message = { role: 'assistant', content: typeof a === 'string' ? a : null, ...(thinks ? { reasoning_content: 'hm' } : {}), ...(call ? { tool_calls: [call] } : {}) }
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ choices: [{ index: 0, message, finish_reason }], usage }))
    })
  })
  await listenSafe(server)
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    /** Requests for one agent. */
    of: (agent: string) => requests.filter((r) => agentOf(r) === agent),
    close: () => {
      server.closeAllConnections()
      server.close()
    },
  }
}
