// The behaviour sheet: what every agent did in a run, read from its packet log. It is the evidence
// a post-mortem starts from (docs/POST-MORTEM.md): it reports, it never judges.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { PacketLog } from './run.ts'

const words = (t: string) => (t.match(/\S+/g) ?? []).length
const mean = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0)
const median = (xs: number[]) => {
  if (!xs.length) return 0
  const s = [...xs].sort((a, b) => a - b)
  return s[Math.floor(s.length / 2)]
}
const pct = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)}%` : '-')

/** Every logged call under a folder, oldest first. Packets that never got a reply are kept: they are errors. */
export function readPackets(logDir: string): PacketLog[] {
  const dir = join(logDir, 'packets')
  if (!existsSync(dir)) return []
  return readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as PacketLog)
}

/** The input name without its per-call detail ("lore: Mai.md" → "lore"). */
const source = (s: string) => s.split(/[:(]/)[0].trim()

/** Prose shape: paragraph and sentence lengths, and how much of it is dialogue. Genre-neutral counts only. */
export function proseShape(text: string): { paragraphs: number; paragraphWords: number; sentenceWords: number; dialogue: string } {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p && !/^[#*]/.test(p))
  const sentences = paras.flatMap((p) => p.split(/(?<=[.!?…]["”’)]?)\s+/)).filter((s) => words(s) > 0)
  const spoken = paras.filter((p) => /^["“「『'‘]/.test(p)).length
  return { paragraphs: paras.length, paragraphWords: median(paras.map(words)), sentenceWords: median(sentences.map(words)), dialogue: pct(spoken, paras.length) }
}

/** Markdown: calls, inputs, tools, retries and the writer's output against its targets, per agent. */
export function behaviourReport(logDir: string, title = 'Behaviour'): string {
  const ps = readPackets(logDir)
  if (!ps.length) return `# ${title}\n\nNo calls logged under ${logDir}.\n`
  const agents = [...new Set(ps.map((p) => p.agent))]
  const out: string[] = [`# ${title}`, '', `${ps.length} calls, ${ps[0].at} to ${ps[ps.length - 1].at}. Model: ${[...new Set(ps.map((p) => p.model))].join(', ')}.`, '']

  out.push('## Calls', '', '| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |', '|---|---|---|---|---|---|')
  for (const a of agents) {
    const mine = ps.filter((p) => p.agent === a)
    const bad = mine.filter((p) => p.result !== 'completed')
    out.push(`| ${a} | ${mine.length} | ${bad.length}${bad.length ? ` (${[...new Set(bad.map((p) => (p.result ?? 'no reply').slice(0, 40)))].join('; ')})` : ''} | ${mean(mine.map((p) => p.tokens))} / ${Math.max(...mine.map((p) => p.tokens))} | ${mean(mine.map((p) => p.usage?.output ?? 0))} | ${(mine.reduce((t, p) => t + (p.durationMs ?? 0), 0) / 60000).toFixed(1)} |`)
  }

  out.push('', '## Inputs', '', 'Mean tokens per input over the calls that had it, and how often it was left out to fit.', '')
  for (const a of agents) {
    const mine = ps.filter((p) => p.agent === a)
    const seen = new Map<string, { tokens: number[]; where: string }>()
    for (const p of mine) for (const i of p.included) {
      const k = source(i.source)
      const e = seen.get(k) ?? { tokens: [], where: i.where }
      e.tokens.push(i.tokens)
      seen.set(k, e)
    }
    const left = new Map<string, number>()
    for (const p of mine) for (const o of p.omitted) left.set(source(o.source), (left.get(source(o.source)) ?? 0) + 1)
    out.push(`- **${a}**: ${[...seen].map(([k, e]) => `${k} (${e.where}) ${mean(e.tokens)}${e.tokens.length < mine.length ? ` in ${e.tokens.length}/${mine.length}` : ''}`).join(' · ')}${left.size ? `. Left out: ${[...left].map(([k, n]) => `${k} ×${n}`).join(', ')}` : ''}`)
  }

  out.push('', '## Tools', '', '| agent | offered | calls by tool | calls with no tool use |', '|---|---|---|---|')
  for (const a of agents) {
    const mine = ps.filter((p) => p.agent === a && p.tools?.length)
    if (!mine.length) continue
    const offered = [...new Set(mine.flatMap((p) => p.tools ?? []))]
    const used = new Map<string, number>()
    for (const p of mine) for (const c of p.toolCalls ?? []) used.set(c.name, (used.get(c.name) ?? 0) + 1)
    out.push(`| ${a} | ${offered.join(', ')} | ${offered.map((t) => `${t} ${used.get(t) ?? 0}`).join(', ')} | ${mine.filter((p) => !p.toolCalls?.length).length} of ${mine.length} |`)
  }
  const looked = ps.flatMap((p) => (p.toolCalls ?? []).filter((c) => /search|read_reference/.test(c.name)).map((c) => `- ${p.agent} · ${p.label}: ${c.name} ${c.args.slice(0, 120)}`))
  if (looked.length) out.push('', 'Reference lookups:', '', ...looked)

  const again: string[] = []
  for (let i = 1; i < ps.length; i++) if (ps[i].agent === ps[i - 1].agent && ps[i].label === ps[i - 1].label) again.push(`- ${ps[i].agent} · ${ps[i].label}`)
  out.push('', '## Retries', '', again.length ? `The same call made again straight after (a rejected answer or a failed check), ${again.length} time(s):\n\n${again.join('\n')}` : 'None.')

  const parts = ps.filter((p) => p.agent === 'writer' && p.reply)
  if (parts.length) {
    out.push('', '## Writer output', '', '| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |', '|---|---|---|---|---|---|---|')
    const ratios: number[] = []
    for (const p of parts) {
      const task = p.messages[p.messages.length - 1]?.content ?? ''
      const target = Number(task.match(/about (\d+) words/)?.[1] ?? 0)
      const n = words(p.reply ?? '')
      if (target) ratios.push(n / target)
      const s = proseShape(p.reply ?? '')
      out.push(`| ${p.label} | ${target || '-'} | ${n} | ${target ? (n / target).toFixed(2) : '-'} | ${s.paragraphWords} | ${s.sentenceWords} | ${s.dialogue} |`)
    }
    if (ratios.length) out.push('', `Median ratio of words written to target: ${median(ratios.map((r) => Math.round(r * 100))) / 100}.`)
  }
  return out.join('\n') + '\n'
}
