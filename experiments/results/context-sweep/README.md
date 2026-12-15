# Context sweep (2026-12-14)

> **One-off run:** the script that produced this probe was never committed, so it can't be rerun as is. The prompts and settings described below are the record. `experiments/probes/technique-probe.ts` rebuilds the upper-bound baseline (see its `baseline-check.txt`).

Does the amount and kind of context in the writer's packet change how close its prose comes to the author's voice?

Source packet: stage B run 1, writer, ch01/s04 · take 1 · part 2/2 (`2026-12-14T02-24-48-594Z-0017-writer-d9b68d6ee8a0.json`). Its user message splits into 18 blocks in this order: book, 7 lore, recent, brief, so-far, 6 reference passages, task. The split rebuilds the logged message exactly. The system prompt (`system.md`) and the task block are the same in every variant; the task asks for about 847 words, as logged.

| Variant | What the writer got | Input words (system + user) |
|---|---|---|
| V1 | reference passages + task, with the brief's events 4–7 pasted into the task | 5,428 |
| V2 | brief + reference passages + task | 6,097 |
| V3 | the full packet as logged | 11,233 |
| V4 | the full packet without the recent story text (so-far kept) | 8,725 |
| V5 | the full packet without recent and without so-far | 7,931 |
| V6 | skipped: the reference passages already sit right before the task | — |

Each variant was run twice on the claude CLI (haiku, effort low, no tools, the engine's own flags), $0. `V*-user.md` are the user messages with book passages redacted to their first 6 words plus a count; `V*-sample-*.md` are the outputs.

Reads: two fresh readers on the same reader model as all earlier blind reads, each given about 1,500 words of chapter 1 and all ten samples shuffled under neutral labels (`key.json` maps them back). Judged in words only: `read-a.md`, `read-b.md`.
