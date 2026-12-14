/**
 * Technique probe (2026-12-14): four techniques from outside the project, each measured
 * against the upper-bound probe (experiments/results/upper-bound-sonnet/), with only the
 * technique changed. Outside the pipeline, like the earlier probes. No book text is written
 * to the output folder except in the samples the models write; prompts are saved redacted.
 *
 *   node experiments/probes/technique-probe.ts \
 *     --workspace workspace --reference bunny-vol1 --model sonnet --samples 2 \
 *     [--arms labeled,rewrite,continue,edit] [--out experiments/results/technique-probe] [--dry]
 *
 * Arms (one change each from the upper-bound prompt):
 *   labeled   ~3,500 tokens of samples: three large passages, each a different kind of moment,
 *             each headed "Example of <kind>". (ttkciar's prompt shape.)
 *   rewrite   The author's own scene closest to the premise, retrieved from the training chapters,
 *             rewritten with the premise as a plot divergence. (Graemer71's editing mode.)
 *   continue  The upper-bound passages framed as the model's own manuscript, to be continued with
 *             the next scene, instead of "write in the same voice as these passages".
 *   edit      The upper-bound Sonnet samples, already written and read, given to an editor persona
 *             with two author passages, to revise into the author's manner. (A rewrite pass.)
 *
 * --dry writes the redacted prompts and the retrieval choices without calling a model.
 */
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { sharedRuns, splitParagraphs, splitPassages, tokenizeWords } from '../../packages/core/src/index.ts'
import { Library, type Reference, fullText } from '../../packages/engine/src/library.ts'

const { values: o } = parseArgs({
  options: {
    workspace: { type: 'string', default: 'workspace' },
    reference: { type: 'string', default: 'bunny-vol1' },
    model: { type: 'string', default: 'sonnet' },
    effort: { type: 'string', default: '' },
    samples: { type: 'string', default: '2' },
    arms: { type: 'string', default: 'labeled,rewrite,continue,edit' },
    premise: { type: 'string', default: 'experiments/results/upper-bound/premise.md' },
    baseline: { type: 'string', default: 'experiments/results/upper-bound-sonnet' },
    out: { type: 'string', default: 'experiments/results/technique-probe' },
    dry: { type: 'boolean', default: false },
    /** Folder holding the drafts the edit, edit2 and flag arms revise (sample-N.md). Default: --baseline. */
    drafts: { type: 'string', default: '' },
  },
})

const SYSTEM = 'You are a fiction writer.'
const WORDS = 1500
const words = (t: string) => tokenizeWords(t).length
const redact = (t: string) => `${t.trim().split(/\s+/).slice(0, 6).join(' ')} [… ${Math.max(0, words(t) - 6)} words redacted]`

const lib = new Library(o.workspace!)
const ref: Reference = lib.reference(o.reference!)
const train = ref.chapters.filter((c) => !ref.exclude.includes(c.number))
const book = fullText(ref)
const premise = readFileSync(o.premise!, 'utf8').trim()
const out = resolve(o.out!)
mkdirSync(out, { recursive: true })

/**
 * The upper-bound passages: about 1,500 words from the middle of each training chapter.
 * The upper-bound probe started each block at the first paragraph at or after 40% of the
 * chapter's lines (not at its word midpoint less 750); this rebuilds that choice.
 */
function middleBlocks(): string[] {
  return train.map((c) => {
    const lines = c.text.split('\n')
    const paras = splitParagraphs(lines.slice(Math.floor(lines.length * 0.4) - 1).join('\n'))
    let i = 0
    const block: string[] = []
    let n = 0
    for (; i < paras.length && n < 1500; i++) {
      block.push(paras[i])
      n += words(paras[i])
    }
    return block.join('\n\n')
  })
}

/** Check the rebuilt passages against the heads in the upper-bound probe's redacted file. */
function checkAgainstBaseline(blocks: string[]): string {
  const file = join(o.baseline!, 'passages-redacted.md')
  if (!existsSync(file)) return 'baseline passages file not found; not checked'
  const heads = [...readFileSync(file, 'utf8').matchAll(/^## Passage \d+\r?\n\r?\n(.+?) \[…/gm)].map((m) => m[1].trim())
  const mine = blocks.map((b) => b.trim().split(/\s+/).slice(0, 6).join(' '))
  const same = heads.length === mine.length && heads.every((h, i) => h === mine[i])
  return same ? 'rebuilt passages match the upper-bound probe' : `rebuilt passages differ from the upper-bound probe: ${JSON.stringify(mine)} vs ${JSON.stringify(heads)}`
}

const STOP = new Set('the and that this with from into have has had was were are for not but his her she him they them their there then than when what which who will would could should about after before over under while where each every just only also very some more most other such been being does did its it\'s your you our out off one two three asks tells said says scene sets set does doesn'.split(' '))
const terms = (t: string) => tokenizeWords(t.toLowerCase()).filter((w) => w.length > 3 && !STOP.has(w))

/** The training-chapter window closest to the premise, by term overlap weighted by rarity (BM25-like). */
function retrieveScene(): { text: string; chapter: number; score: number; rank: { chapter: number; head: string; score: number }[] } {
  const windows = train.flatMap((c) => splitPassages(c.text, 1500).map((text) => ({ text, chapter: c.number })))
  const df = new Map<string, number>()
  for (const w of windows) for (const t of new Set(terms(w.text))) df.set(t, (df.get(t) ?? 0) + 1)
  const q = [...new Set(terms(premise))]
  const scored = windows.map((w) => {
    const tf = new Map<string, number>()
    for (const t of terms(w.text)) tf.set(t, (tf.get(t) ?? 0) + 1)
    const score = q.reduce((s, t) => s + (tf.has(t) ? Math.log(1 + windows.length / (df.get(t) ?? 1)) * Math.log(1 + tf.get(t)!) : 0), 0)
    return { ...w, score }
  })
  scored.sort((a, b) => b.score - a.score)
  return { ...scored[0], rank: scored.slice(0, 5).map((s) => ({ chapter: s.chapter, head: redact(s.text), score: +s.score.toFixed(2) })) }
}

/** Three large passages, each of a different kind of moment, from the reference's moment index. */
function labeledExamples(n = 3, target = 2600): { kind: string; description: string; text: string }[] {
  const file = join(lib.root, 'references', ref.name, 'moments.json')
  if (!existsSync(file)) throw new Error(`No moment index at ${file}: run a work with referenceForWriter passages once, or drop the labeled and edit arms`)
  const index = JSON.parse(readFileSync(file, 'utf8')) as { words: number; kinds: { name: string; description: string }[]; tags: string[][] }
  const passages = train.flatMap((c) => splitPassages(c.text, index.words))
  if (passages.length !== index.tags.length) throw new Error(`moments.json has ${index.tags.length} tags for ${passages.length} passages: the index is stale`)
  // The kinds that cover most of the book, one passage each: the one most like the premise.
  const count = new Map<string, number>()
  for (const t of index.tags) for (const k of t) count.set(k, (count.get(k) ?? 0) + 1)
  const kinds = index.kinds.filter((k) => count.has(k.name)).sort((a, b) => count.get(b.name)! - count.get(a.name)!).slice(0, n)
  const q = new Set(terms(premise))
  const per = Math.round(target / n)
  const used = new Set<number>()
  return kinds.map((k) => {
    const pool = index.tags.map((t, i) => (t[0] === k.name && !used.has(i) ? i : -1)).filter((i) => i >= 0)
    const best = pool.sort((a, b) => terms(passages[b]).filter((t) => q.has(t)).length - terms(passages[a]).filter((t) => q.has(t)).length)[0]
    used.add(best)
    // Large samples: extend into the following passage up to the per-sample target, on paragraph boundaries.
    const paras = [...splitParagraphs(passages[best]), ...(passages[best + 1] ? splitParagraphs(passages[best + 1]) : [])]
    const keep: string[] = []
    let w = 0
    for (const p of paras) {
      if (w >= per) break
      keep.push(p)
      w += words(p)
    }
    return { kind: k.name, description: k.description, text: keep.join('\n\n') }
  })
}

interface Prompt {
  arm: string
  sample: number
  user: string
  /** The same prompt with book text redacted, for the record. */
  redacted: string
  note?: string
  /** A second call, built from the first call's answer: its answer is the sample. */
  then?: (first: string) => { user: string; redacted: string }
}

const WRITE = (n = WORDS) => `Write a new scene of about ${n} words in the same voice as these passages. The scene:\n\n${premise}\n\nOutput only the scene's prose.`

function prompts(arms: string[], samples: number): Prompt[] {
  const all: Prompt[] = []
  const blocks = middleBlocks()
  writeFileSync(join(out, 'baseline-check.txt'), checkAgainstBaseline(blocks) + '\n')
  const needIndex = arms.some((a) => ['labeled', 'edit', 'edit2', 'flag'].includes(a))
  const ex = needIndex ? labeledExamples() : []
  for (let s = 1; s <= samples; s++) {
    if (arms.includes('labeled')) {
      const body = ex.map((e) => `Example of ${e.kind} (${e.description}):\n\n${e.text}`)
      const head = 'Here are examples from a light novel, each showing a different kind of scene.'
      all.push({
        arm: 'labeled',
        sample: s,
        user: [head, ...body, WRITE()].join('\n\n---\n\n'),
        redacted: [head, ...ex.map((e) => `Example of ${e.kind} (${e.description}):\n\n${redact(e.text)}`), WRITE()].join('\n\n---\n\n'),
      })
    }
    if (arms.includes('rewrite')) {
      const src = retrieveScene()
      const task = [
        'SYSTEM INSTRUCTION: EDITING MODE',
        'Below is a scene from a light novel. Rewrite it with a plot divergence.',
        `The new scene:\n\n${premise}`,
        [
          'Rules:',
          '1. Keep the source scene\'s narrator, point of view and tense, and its manner: how the narration comments, where the jokes land, how long the paragraphs run, how dialogue trades back and forth.',
          '2. The events are the new scene\'s, not the source\'s. Use the source for how this author writes, not for what happens.',
          '3. Never reuse more than eight of the source\'s words in a row, apart from names.',
          `4. Write the full scene, about ${WORDS} words. Do not summarize. Output only the scene's prose.`,
        ].join('\n'),
      ]
      all.push({
        arm: 'rewrite',
        sample: s,
        user: [task[0], task[1], `SOURCE SCENE (chapter ${src.chapter}):\n\n${src.text}`, ...task.slice(2)].join('\n\n'),
        redacted: [task[0], task[1], `SOURCE SCENE (chapter ${src.chapter}):\n\n${redact(src.text)}`, ...task.slice(2)].join('\n\n'),
        note: `retrieval, top 5: ${JSON.stringify(src.rank)}`,
      })
    }
    if (arms.includes('continue')) {
      const head = 'You are the author of this light novel. Below are excerpts of your manuscript so far, in order.'
      const tail = `Your note for the next scene:\n\n${premise}\n\nContinue the manuscript with that scene, about ${WORDS} words. Output only the prose.`
      all.push({
        arm: 'continue',
        sample: s,
        user: [head, ...blocks.map((b, i) => `[Manuscript excerpt ${i + 1}]\n\n${b}`), '* * *', tail].join('\n\n'),
        redacted: [head, ...blocks.map((b, i) => `[Manuscript excerpt ${i + 1}]\n\n${redact(b)}`), '* * *', tail].join('\n\n'),
      })
    }
    const draftFile = join(o.drafts || o.baseline!, `sample-${s}.md`)
    const passagesBlock = ex.slice(0, 2).map((e, i) => `[Author passage ${i + 1}]\n\n${e.text}`)
    const passagesRedacted = ex.slice(0, 2).map((e, i) => `[Author passage ${i + 1}]\n\n${redact(e.text)}`)
    const EDIT_HEAD = "You are this author's editor. Below are two passages by the author, then a draft scene by another writer."
    const EDIT_TASK = "Revise the draft so that it reads as if this author had written it. Keep its events. Wherever this author would have narrated, paced, joked or written dialogue differently, rewrite it the author's way; leave alone what already reads as the author. Never reuse more than eight of the author's words in a row, apart from names. Output only the revised scene."
    const editOf = (draft: string, label: string) => ({
      user: [EDIT_HEAD, ...passagesBlock, `[Draft]\n\n${draft}`, EDIT_TASK].join('\n\n'),
      redacted: [EDIT_HEAD, ...passagesRedacted, `[Draft: ${label}]`, EDIT_TASK].join('\n\n'),
    })
    if (arms.includes('edit2') && existsSync(draftFile)) {
      // The same editor pass, twice: does a second pass keep moving the draft, or undo the first?
      all.push({ arm: 'edit2', sample: s, ...editOf(readFileSync(draftFile, 'utf8').trim(), draftFile), note: `draft: ${draftFile}; editor pass run twice`, then: (first) => editOf(first, 'the first pass\'s revision') })
    }
    if (arms.includes('flag') && existsSync(draftFile)) {
      // Flag, then redo: one call names the paragraphs this author would not have written, with why;
      // a second rewrites only those, from the same passages. The prompt names no fault.
      const draft = readFileSync(draftFile, 'utf8').trim()
      const numbered = splitParagraphs(draft).map((p, i) => `[${i + 1}] ${p}`).join('\n\n')
      const FLAG_TASK = 'List every numbered paragraph of the draft that this author would not have written this way, and for each say in one sentence what the author would have done instead, judging only from the passages. Leave out paragraphs that already read as the author. Answer as lines: "[n] why". Output nothing else.'
      all.push({
        arm: 'flag',
        sample: s,
        user: [EDIT_HEAD, ...passagesBlock, `[Draft, paragraphs numbered]\n\n${numbered}`, FLAG_TASK].join('\n\n'),
        redacted: [EDIT_HEAD, ...passagesRedacted, `[Draft, paragraphs numbered: ${draftFile}]`, FLAG_TASK].join('\n\n'),
        note: `draft: ${draftFile}; flag, then rewrite flagged paragraphs`,
        then: (flags) => {
          const task = `Rewrite only the paragraphs flagged below, each the way the note says this author would have written it, and keep every other paragraph word for word. Keep the events. Never reuse more than eight of the author's words in a row, apart from names. Output the whole revised scene, without numbers.\n\nFlags:\n${flags}`
          return {
            user: [EDIT_HEAD, ...passagesBlock, `[Draft, paragraphs numbered]\n\n${numbered}`, task].join('\n\n'),
            redacted: [EDIT_HEAD, ...passagesRedacted, `[Draft, paragraphs numbered: ${draftFile}]`, task].join('\n\n'),
          }
        },
      })
    }
    if (arms.includes('edit')) {
      const draftFile = join(o.baseline!, `sample-${s}.md`)
      if (!existsSync(draftFile)) continue
      const draft = readFileSync(draftFile, 'utf8').trim()
      const pick = ex.slice(0, 2)
      const head = "You are this author's editor. Below are two passages by the author, then a draft scene by another writer."
      const task = "Revise the draft so that it reads as if this author had written it. Keep its events. Wherever this author would have narrated, paced, joked or written dialogue differently, rewrite it the author's way; leave alone what already reads as the author. Never reuse more than eight of the author's words in a row, apart from names. Output only the revised scene."
      all.push({
        arm: 'edit',
        sample: s,
        user: [head, ...pick.map((e, i) => `[Author passage ${i + 1}]\n\n${e.text}`), `[Draft]\n\n${draft}`, task].join('\n\n'),
        redacted: [head, ...pick.map((e, i) => `[Author passage ${i + 1}]\n\n${redact(e.text)}`), `[Draft: ${draftFile}]`, task].join('\n\n'),
        note: `draft: ${draftFile}`,
      })
    }
  }
  return all
}

function claude(user: string): Promise<{ text: string; usage: unknown }> {
  const dir = mkdtempSync(join(tmpdir(), 'muse-probe-'))
  const sys = join(dir, 'system.md')
  writeFileSync(sys, SYSTEM)
  const args = ['-p', '--model', o.model!, '--output-format', 'json', '--tools', '', '--strict-mcp-config', '--no-session-persistence', '--disable-slash-commands', '--setting-sources', '', '--system-prompt-file', sys, ...(o.effort ? ['--effort', o.effort] : [])]
  const windows = process.platform === 'win32'
  const cmd = process.env.MUSE_CLAUDE_BIN || 'claude'
  return new Promise((done, fail) => {
    const child = spawn(cmd, windows ? args.map((a) => `"${a}"`) : args, { cwd: dir, shell: windows, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true, env: { ...process.env, CLAUDE_CODE_MAX_OUTPUT_TOKENS: '16000' } })
    let so = ''
    let se = ''
    child.stdout.on('data', (b) => (so += b))
    child.stderr.on('data', (b) => (se += b))
    child.on('error', fail)
    child.on('close', (code) => {
      rmSync(dir, { recursive: true, force: true })
      try {
        const d = JSON.parse(so) as { is_error?: boolean; result?: string; usage?: unknown }
        if (d.is_error || code) return fail(new Error(`claude: ${String(d.result ?? se).slice(0, 300)}`))
        done({ text: String(d.result ?? '').trim(), usage: d.usage })
      } catch {
        fail(new Error(`claude exited ${code}: ${(se || so).slice(0, 300)}`))
      }
    })
    child.stdin.end(user)
  })
}

const arms = o.arms!.split(',').map((a) => a.trim()).filter(Boolean)
const list = prompts(arms, Number(o.samples))
const meta: Record<string, unknown>[] = []
for (const p of list) {
  const name = `${p.arm}-sample-${p.sample}`
  writeFileSync(join(out, `${p.arm}-prompt.md`), `System: ${SYSTEM}\n\n${p.redacted}\n`)
  const entry: Record<string, unknown> = { name, arm: p.arm, model: o.model, effort: o.effort || 'default', inputWords: words(SYSTEM) + words(p.user), note: p.note }
  if (!o.dry) {
    process.stderr.write(`${name}: writing…\n`)
    let r = await claude(p.user)
    if (p.then) {
      const next = p.then(r.text)
      writeFileSync(join(out, `${name}-step-1.md`), r.text + '\n')
      writeFileSync(join(out, `${p.arm}-prompt-step-2.md`), `System: ${SYSTEM}\n\n${next.redacted}\n`)
      r = await claude(next.user)
    }
    writeFileSync(join(out, `${name}.md`), r.text + '\n')
    const copied = sharedRuns(r.text, book, 8)
    Object.assign(entry, { outputWords: words(r.text), sharedRunsOver8: copied.length, copied, usage: r.usage })
    process.stderr.write(`${name}: ${words(r.text)} words, ${copied.length} copied runs over 8\n`)
  }
  meta.push(entry)
}
writeFileSync(join(out, 'meta.json'), JSON.stringify(meta, null, 2) + '\n')
process.stderr.write(`done: ${meta.length} prompts${o.dry ? ' (dry)' : ''} in ${out}\n`)
