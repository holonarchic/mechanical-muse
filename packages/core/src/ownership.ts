/**
 * Who owns a fact (SPEC §7). A line the user wrote, or accepted from the curator,
 * ends with ` [user]`. The record keeper never changes or removes such a line on its
 * own: a change to it waits for the user. Headings, blank lines and `as of:` lines
 * are structure, not facts, and are never marked.
 */
export const OWNER_MARK = '[user]'
const MARK = /\s+\[user\]\s*$/

export const isOwned = (line: string): boolean => MARK.test(line)
export const unmark = (line: string): string => line.replace(MARK, '')
export const unmarkText = (text: string): string => text.split('\n').map(unmark).join('\n')

/** A line that states a fact, and so can be owned. */
export function isFactLine(line: string): boolean {
  const t = line.trim()
  if (!t || /^#/.test(t) || /^as of:/i.test(t) || /^```/.test(t)) return false
  return true
}

/**
 * Mark as the user's every fact line of `after` that is new or changed since
 * `before`. Lines that did not change keep whatever owner they had.
 */
export function markOwned(before: string, after: string): string {
  const old = new Map<string, string>()
  for (const l of before.split('\n')) old.set(unmark(l).trimEnd(), l)
  return after
    .split('\n')
    .map((l) => {
      const plain = unmark(l).trimEnd()
      if (!isFactLine(plain)) return plain
      const was = old.get(plain)
      if (was !== undefined) return isOwned(was) ? `${plain} ${OWNER_MARK}` : plain
      return `${plain} ${OWNER_MARK}`
    })
    .join('\n')
}

/** Owned lines of `before` that `after` changes or removes. */
export function ownedLinesTouched(before: string, after: string): string[] {
  const kept = new Set(after.split('\n').map((l) => l.trimEnd()))
  return before
    .split('\n')
    .map((l) => l.trimEnd())
    .filter((l) => isOwned(l) && !kept.has(l))
}

/** Put back the marks a rewrite dropped from lines it did not otherwise change. */
export function keepMarks(before: string, after: string): string {
  const owned = new Set(before.split('\n').filter(isOwned).map((l) => unmark(l).trimEnd()))
  return after
    .split('\n')
    .map((l) => (!isOwned(l) && owned.has(l.trimEnd()) ? `${l.trimEnd()} ${OWNER_MARK}` : l))
    .join('\n')
}
