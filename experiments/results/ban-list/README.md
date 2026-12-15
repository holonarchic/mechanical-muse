# Ban-list probe (2026-12-14)

> **One-off run:** the script that produced this probe was never committed, so it can't be rerun as is. The prompts and settings described below are the record. `experiments/probes/technique-probe.ts` rebuilds the upper-bound baseline (see its `baseline-check.txt`).

Can the voice be steered by naming registers to avoid, instead of describing the one wanted? And if one register is banned, does the writing just move to the next default?

- Ban list (`ban-list.md`): 8 lines, each a fault the blind readers named across the stage A, A2 and B chapter reads and the probe reads, phrased as a habit with no book names, characters or plot. The reads each line came from are listed beside it.
- Prompt (`prompt-head.md`, passages elided): "Do not write in these ways:" and the 8 lines, then the upper-bound probe's prompt unchanged: the same 6,035 words of passages (`passages-redacted.md`), the same wound premise (`premise.md`), the same request for about 1,500 words. System prompt "You are a fiction writer."
- Writers: claude CLI, haiku at effort low and sonnet at default effort, as in the two earlier probes. Two samples each, no tools, $0.
- Outputs: `haiku-sample-1.md` (698 words), `haiku-sample-2.md` (917), `sonnet-sample-1.md` (1,304), `sonnet-sample-2.md` (1,372).
- Reads: two per sample by fresh readers on the same reader model as all earlier blind reads, under neutral names (`key.json`), told neither the model nor that a ban list was used, judged in words only, plus a closing paragraph naming the register each scene is actually in (`*-read-a.md`, `*-read-b.md`).

Compare with `../upper-bound/` (haiku, no ban list) and `../upper-bound-sonnet/` (sonnet, no ban list).
