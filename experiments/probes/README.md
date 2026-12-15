# Technique probe (2026-12-14)

Do the techniques other people report for keeping an author's voice move this book's voice, where the upper-bound probe, the context sweep and the ban list did not? Each arm is the upper-bound Sonnet probe (`../results/upper-bound-sonnet/`) with one change. The wound premise, the writer model (claude CLI, sonnet, default effort), the system prompt ("You are a fiction writer.") and the asked length (about 1,500 words) stay the same.

Source: a LocalLLaMA thread on emulating an author without fine-tuning (r/LocalLLaMA, "Emulating style of an author"). What it reports, and what this project had already tried:

| Technique from the thread | Already tried here | This probe |
|---|---|---|
| About 3,500 tokens of samples (ttkciar) | Yes, more: 6,035 words in the upper-bound probe; about 4,000 words of exemplars in the pipeline | Kept near 3,500 tokens in `labeled` |
| A few large samples, each a different kind of scene, headed "Example of…" (ttkciar) | Partly. The probe's four blocks are large but picked by position, not kind, and unlabelled. The pipeline picks by kind (`moments.ts`) but in 800-word pieces | `labeled` |
| Prompt assembled per scene (ttkciar) | Yes: the planner names kinds of moment and the writer gets passages of those kinds | — |
| Retrieve the author's own scene and have an editor persona rewrite it with a plot divergence (Graemer71) | No. Every writer call so far writes a scene from nothing | `rewrite` |
| Scene and book summaries in a vector store (Graemer71) | Story setup reads the whole book in one call instead | Not tested: at one book, retrieval by term overlap does the same job |
| Uncensored creative fine-tunes (Gemma, Dolphin, Cydonia) | No: Haiku and Sonnet only, DeepSeek Flash not yet probed | Not tested here |

Two arms come from the stage B post-mortem's outside-research leads instead: `continue` (frame the job as continuing the manuscript) and `edit` (a rewrite pass by an editor persona over a finished draft).

## Arms

- **labeled**: three large samples (about 2,600 words in all), each the passage of one of the book's three commonest kinds of moment (from `references/<ref>/moments.json`) that shares the most terms with the premise, headed "Example of <kind> (<description>)".
- **rewrite**: the 1,500-word window of chapters 2–5 that shares the most rare terms with the premise (BM25-like), given as a source scene under "EDITING MODE", with the premise as the new scene. Rules: keep the narrator, POV, tense and manner; take the events from the premise; never reuse more than eight words in a row.
- **continue**: the upper-bound probe's exact passages, framed as "your manuscript so far", with the premise as "your note for the next scene" and "continue the manuscript".
- **edit**: the two upper-bound Sonnet samples, already read, revised by "this author's editor" with two author passages from `labeled`. The prompt does not name any fault.

## Run

From a checkout of this branch, with the book's workspace:

```sh
node experiments/probes/technique-probe.ts --workspace <path to workspace> --reference bunny-vol1 --model sonnet --samples 2
```

`--dry` writes the redacted prompts and the retrieval choice without a model call. Output goes to `experiments/results/technique-probe/`: `<arm>-sample-N.md`, `<arm>-prompt.md` (book text redacted), `meta.json` (input and output words, copied runs over 8 words against the book, the retrieval ranking), and `baseline-check.txt`, which says whether the rebuilt passages match the upper-bound probe's.

## Reads

The same judge as every earlier test: fresh readers on the same reader model, judged in words only, book quotes at most 8 words.

1. **One discrepancy read per sample**, with the usual reader prompt (verdict; discrepancies under Voice, Rhythm, Register, Richness, Story; what it gets right). Not told the arm or the model. Saved as `<arm>-sample-N-read.md`.
2. **Two comparative reads.** Each reader gets about 1,500 words of chapter 1 and the ten samples (these eight plus `upper-bound-sonnet/sample-1.md` and `sample-2.md`) shuffled under neutral names (`key.json`). They say, in words, which read closest to the author and why, which read furthest and why, and whether any would pass for the author on a first page. Saved as `compare-read-a.md`, `compare-read-b.md`.

The comparative reads are the measure that matters here: the question is whether any arm moves the voice from the baseline, not whether it passes.

## What would count

- **Moves:** both comparative readers put an arm's samples above both baseline samples, for reasons in the narrator's voice (asides, deadpan, comic beats), not only in the dialogue.
- **Doesn't move:** the readers place an arm's samples among the baseline's, or name the same faults as the upper-bound reads.
- **Disqualified:** an arm whose samples copy runs over 8 words, or (for `rewrite`) whose readers say the scene follows a book scene's events.

# Editor probe (2026-12-14, second round)

The technique probe's one consistent gain was the `edit` arm: both edited drafts read closer than their own originals, in both comparative reads. This round asks whether that gain grows with a different procedure, and whether it carries to Haiku. Claude models only; no DeepSeek.

New arms in `technique-probe.ts`, with the same two author passages as `edit` and a prompt that names no fault:

- **edit2**: the `edit` pass run twice, the second over the first's revision.
- **flag**: flag, then redo. One call lists the draft's numbered paragraphs that this author wouldn't have written that way, with one sentence each on what the author would do. A second call rewrites only those paragraphs and keeps the rest word for word.

`--drafts <folder>` names the drafts to revise (`sample-N.md`). Step 1 answers are saved as `<arm>-sample-N-step-1.md`.

```sh
# Sonnet editor over the upper-bound Sonnet drafts
node experiments/probes/technique-probe.ts --workspace <ws> --reference bunny-vol1 --model sonnet --samples 2 --arms edit2,flag --drafts experiments/results/upper-bound-sonnet --baseline experiments/results/upper-bound-sonnet --out experiments/results/editor-probe/sonnet
# Haiku editor (effort low, as the engine) over the upper-bound Haiku drafts
node experiments/probes/technique-probe.ts --workspace <ws> --reference bunny-vol1 --model haiku --effort low --samples 2 --arms edit,flag --drafts experiments/results/upper-bound --baseline experiments/results/upper-bound --out experiments/results/editor-probe/haiku
```

**Status (2026-12-15):** the samples, redacted prompts, `meta.json` and `key.json` are in `experiments/results/editor-probe/` (rescued from the probe's worktree, where they were never committed). No reads of this round are recorded, so its outcome is still open.

Reads: one discrepancy read per new sample, as before. Comparative reads, two readers each, per model group: for Sonnet, edit2 ×2, flag ×2, technique-probe `edit` ×2 and upper-bound-sonnet ×2; for Haiku, edit ×2, flag ×2 and upper-bound ×2. Shuffled under neutral names in each group's `key.json`.

What would count: an arm moves the voice if both readers put its samples above the drafts they came from, for reasons in the narrator (asides, deadpan, comic beats). For Sonnet, edit2 or flag beats `edit` only if both readers put them above `edit`'s samples.
