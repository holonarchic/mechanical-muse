import type { Story } from './story.ts'

/**
 * The record keeper stages its changes under work/proposed/: whole files mirror
 * state/ paths, and `<file>.append` holds lines to append. Applying them is the
 * only way the state changes. Stage 3 builds the curator's diff on this.
 */
export interface Proposal {
  target: string
  kind: 'replace' | 'append'
  content: string
  previous: string
}

export function listProposals(story: Story): Proposal[] {
  return story.list('work/proposed', '').map((f) => {
    const rel = f.slice('work/proposed/'.length)
    const append = rel.endsWith('.append')
    const target = append ? rel.slice(0, -'.append'.length) : rel
    return { target, kind: append ? 'append' : 'replace', content: story.read(f), previous: story.readOr(target) }
  })
}

export function applyProposals(story: Story): string[] {
  const applied: string[] = []
  for (const p of listProposals(story)) {
    const next = p.kind === 'append' ? p.previous.trimEnd() + '\n' + p.content : p.content
    story.write(p.target, next)
    applied.push(p.target)
  }
  return applied
}
