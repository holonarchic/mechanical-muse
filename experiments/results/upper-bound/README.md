# Upper-bound probe (2026-12-14)

> **One-off run:** the script that produced this probe was never committed, so it can't be rerun as is. The prompts and settings described below are the record. `experiments/probes/technique-probe.ts` rebuilds the upper-bound baseline (see its `baseline-check.txt`).

How close does the writer model get with only the author's passages and a plain scene premise, outside the pipeline, with no rules, state or brief?

- Passages: four blocks of about 1,500 words each, taken from the middle of chapters 2, 3, 4 and 5 (6,035 words; chapter 1 left out). Redacted here to 6 words plus a count: `passages-redacted.md`.
- Premise: the Purpose and Events sections of stage B run 1's brief for scene 1, nothing else (`premise.md`).
- Prompt: "Here are passages from a light novel." + passages + "Write a new scene of about 1,500 words in the same voice as these passages. The scene:" + premise + "Output only the scene's prose." System prompt: "You are a fiction writer."
- Model: claude CLI, haiku, effort low, no tools. Run twice, $0. Outputs: `sample-1.md` (967 words), `sample-2.md` (908 words); both came out shorter than asked.
- Reads: two per sample by fresh readers on the same reader model as all earlier blind reads, in words only (`sample-N-read-a.md`, `-read-b.md`).

Caveat: the premise kept the brief's own "Do not explain their cause" stance (the Purpose says to set up the marks without explaining them), and it says only that Kaede "asked for" the book, so the readers' points about the missing trigger and Kaede's text message start partly in the premise.
