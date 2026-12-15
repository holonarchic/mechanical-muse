# Upper-bound probe, Sonnet writing (2026-12-14)

> **One-off run:** the script that produced this probe was never committed, so it can't be rerun as is. The prompts and settings described below are the record. `experiments/probes/technique-probe.ts` rebuilds the upper-bound baseline (see its `baseline-check.txt`).

The upper-bound probe repeated with one change: the writer is the claude CLI on sonnet at its default effort, where the first probe (`../upper-bound/`) used haiku at low effort. Everything else is identical: the same 6,035 words of passages from the middle of chapters 2–5 (`passages-redacted.md`, redacted to 6 words plus a count), the same premise (`premise.md`, the Purpose and Events of stage B run 1's scene 1 brief), the same prompt and the same system prompt ("You are a fiction writer."). No tools. Run twice, $0 on the plan.

Outputs: `sample-1.md` (1,508 words) and `sample-2.md` (1,334 words), close to the 1,500 asked; the haiku samples were 967 and 908.

Reads: two per sample by fresh readers on the same reader model as all earlier blind reads, given the scene under a neutral name and not told which model wrote it, judged in words only (`sample-N-read-a.md`, `-read-b.md`).

The premise caveat from the first probe stands: the brief's Purpose says not to explain the marks' cause, so the readers' point about the missing online trigger starts partly in the premise.
