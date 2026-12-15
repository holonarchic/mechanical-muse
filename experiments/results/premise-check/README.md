# Premise check (2026-12-14)

> **One-off run:** the script that produced this probe was never committed, so it can't be rerun as is. The prompts and settings described below are the record. `experiments/probes/technique-probe.ts` rebuilds the upper-bound baseline (see its `baseline-check.txt`).

Does the grave register come from the wound premise? The upper-bound probe repeated with an everyday scene in place of the wound scene.

- Premise (`premise.md`): stage B run 1's scene 2 brief (the morning Enoden ride with Yuuma, Mai boarding, Sakuta caught staring), Purpose and Events only. Every stage B brief carries wounds, so none was wound-free as written; this one had the fewest. Removed from it: the forum thread and the new mark in the Purpose, the "Sets up" sentence about the phone, thread and marks, the T-001 note, the bruise at her jaw (event 3), and the forum thread and bruise in event 4, which became "She scrolls through her phone."
- Passages, prompt and system prompt: the same as the upper-bound probe (`passages-redacted.md`, 6,035 words, redacted to 6 words plus a count).
- Writers: claude CLI, haiku at effort low (as the engine and the first probe) and sonnet at default effort (as the Sonnet probe). Two samples each, no tools, $0.
- Outputs: `haiku-sample-1.md` (1,047 words), `haiku-sample-2.md` (980), `sonnet-sample-1.md` (1,321), `sonnet-sample-2.md` (1,093).
- Reads: two per sample by fresh readers on the same reader model as all earlier blind reads, under neutral names (`key.json`), not told the model, judged in words only (`*-read-a.md`, `*-read-b.md`). The reader prompt is the usual one, with one added line saying this scene is everyday and the syndrome need not appear.
