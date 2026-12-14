/** Safety margin applied to the chars/4 token estimate. */
export const TOKEN_MARGIN = 0.1

/** Hard size limits on story files, in tokens; the first matching glob wins (SPEC §7). */
export const CAPS: Record<string, number> = {
  'outline/book.md': 4000,
  'outline/acts/*.md': 6000,
  'state/threads.md': 3000,
  'state/timeline.md': 3000,
  'state/key-facts.md': 1500,
  'state/characters/*.md': 800,
  'state/world/*.md': 800,
  'takes/*/brief.md': 4000,
}

/** Timeline lines within this many scenes of the newest stay in timeline.md; older ones are archived. */
export const TIMELINE_WINDOW = 30

/** Names of profiles, references and works, which are also folder names. */
export function checkName(name: unknown, what: string): string {
  if (typeof name !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(name)) throw new Error(`The ${what} name must be lower-case letters, digits and hyphens (got ${JSON.stringify(name)})`)
  return name
}
