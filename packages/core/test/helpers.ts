import { cpSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Story } from '../src/story.ts'

export const FIXTURE = fileURLToPath(new URL('./fixtures/salt-house', import.meta.url))

/** Read-only use of the fixture. */
export function fixture(): Story {
  return new Story(FIXTURE)
}

/** A throwaway copy for tests that write. */
export function fixtureCopy(): Story {
  const dir = mkdtempSync(join(tmpdir(), 'muse-'))
  cpSync(FIXTURE, dir, { recursive: true })
  return new Story(dir)
}
