# kaede-stage-d, run 5: behaviour

94 calls, 2026-12-26T23:05:56.511Z to 2026-12-26T23:35:27.360Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 80014 / 80014 | 17868 | 1.5 |
| planner | 8 | 0 | 7295 / 9091 | 4873 | 4.0 |
| writer | 46 | 0 | 12910 / 15533 | 2553 | 13.5 |
| evaluator | 15 | 0 | 10153 / 14670 | 1314 | 2.4 |
| comparer | 14 | 0 | 10873 / 11517 | 180 | 1.1 |
| record-keeper | 10 | 1 (error: EPERM, Permission denied: 'C:\Use) | 7554 / 8507 | 8833 | 318.6 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 920 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 220 · works/kaede-stage-d-run-5 rules and settings (user) 87 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 542 · outline/acts/act-1.md (user) 1223 · state/key-facts.md (user) 522 · state/threads.md (user) 144 · brief template (user) 340 · task (user) 638 · recent story text (user) 3471 in 7/8 · your last answer (user) 1259 in 1/8. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 473 · item minors (system) 27 · outline/book.md (user) 541 · state/key-facts.md (user) 547 · state/characters/mai-sakurajima.md (user) 527 · state/characters/sakuta-azusagawa.md (user) 539 · state/world/fujisawa-station.md (user) 176 in 27/46 · state/world/azusagawa-apartment.md (user) 168 · state/world/sakurajima-apartment.md (user) 188 · state/characters/rio-futaba.md (user) 260 · state/world/minegahara-high.md (user) 238 in 24/46 · brief ch01/s01 (user) 1033 in 4/46 · bunny-vol1 passage 2 (user) 1292 in 4/46 · bunny-vol1 passage 3 (user) 1315 in 8/46 · bunny-vol1 passage 4 (user) 1268 in 4/46 · bunny-vol1 passage 20 (user) 1279 in 4/46 · bunny-vol1 passage 25 (user) 1294 in 4/46 · task (user) 175 · where this scene stands (user) 126 in 23/46 · item narration-dry-aside-between-lines (system) 229 in 44/46 · state/characters/yuuma-kunimi.md (user) 302 in 10/46 · where the story stands (user) 111 in 42/46 · brief ch01/s02 (user) 920 in 4/46 · bunny-vol1 passage 6 (user) 1275 in 10/46 · bunny-vol1 passage 8 (user) 1260 in 10/46 · bunny-vol1 passage 9 (user) 1274 in 4/46 · bunny-vol1 passage 10 (user) 1277 in 22/46 · state/characters/fumika-nanjou.md (user) 337 in 38/46 · state/characters/kaede-azusagawa.md (user) 372 in 28/46 · brief ch01/s03 (user) 1180 in 6/46 · bunny-vol1 passage 13 (user) 1272 in 10/46 · bunny-vol1 passage 15 (user) 1278 in 9/46 · your last answer (user) 1007 in 12/46 · state/world/family-restaurant.md (user) 152 in 11/46 · brief ch01/s04 (user) 1158 in 6/46 · bunny-vol1 passage 7 (user) 1297 in 4/46 · bunny-vol1 passage 18 (user) 1277 in 4/46 · bunny-vol1 passage 32 (user) 1286 in 20/46 · item dialogue-clipped-volleys (system) 164 in 2/46 · why the last take of this scene was sent back (user) 121 in 9/46 · bunny-vol1 passage 11 (user) 1268 in 11/46 · bunny-vol1 passage 19 (user) 1252 in 13/46 · bunny-vol1 passage 35 (user) 1246 in 11/46 · brief ch01/s05 (user) 1396 in 10/46 · bunny-vol1 passage 27 (user) 1350 in 6/46 · bunny-vol1 passage 34 (user) 1353 in 10/46 · item close-on-a-pointed-line (system) 136 in 22/46 · item exposition-in-short-beats (system) 216 in 22/46 · bunny-vol1 passage 21 (user) 1226 in 9/46 · bunny-vol1 passage 41 (user) 1358 in 4/46 · brief ch01/s06 (user) 1195 in 5/46 · bunny-vol1 passage 39 (user) 1238 in 5/46 · brief ch01/s07 (user) 1355 in 11/46 · bunny-vol1 passage 12 (user) 896 in 8/46 · bunny-vol1 passage 14 (user) 1286 in 11/46 · bunny-vol1 passage 22 (user) 1261 in 8/46 · bunny-vol1 passage 26 (user) 1279 in 8/46 · bunny-vol1 passage 29 (user) 1275 in 11/46 · bunny-vol1 passage 23 (user) 1265 in 3/46 · bunny-vol1 passage 40 (user) 1320 in 3/46. Left out: where the story stands ×4
- **evaluator**: prompts/evaluator.md (system) 639 · bunny-vol1 passage 2 (system) 1292 in 2/15 · bunny-vol1 passage 3 (system) 1315 in 4/15 · bunny-vol1 passage 4 (system) 1268 in 2/15 · bunny-vol1 passage 20 (system) 1279 in 2/15 · bunny-vol1 passage 25 (system) 1294 in 2/15 · task (user) 300 · what the author does, described from the passages before the take was read (user) 722 in 8/15 · writing rules of works/kaede-stage-d-run-5 (user) 446 in 8/15 · brief ch01/s01 (user) 1033 in 1/15 · the take of ch01/s01 (user) 2576 in 1/15 · bunny-vol1 passage 6 (system) 1275 in 4/15 · bunny-vol1 passage 8 (system) 1260 in 4/15 · bunny-vol1 passage 9 (system) 1274 in 2/15 · bunny-vol1 passage 10 (system) 1278 in 8/15 · earlier optimize commits (user) 503 in 7/15 · brief ch01/s02 (user) 920 in 1/15 · the take of ch01/s02 (user) 2283 in 1/15 · bunny-vol1 passage 13 (system) 1272 in 4/15 · bunny-vol1 passage 15 (system) 1278 in 2/15 · brief ch01/s03 (user) 1180 in 1/15 · the take of ch01/s03 (user) 2208 in 1/15 · bunny-vol1 passage 7 (system) 1297 in 2/15 · bunny-vol1 passage 18 (system) 1277 in 2/15 · bunny-vol1 passage 32 (system) 1286 in 7/15 · brief ch01/s04 (user) 1158 in 1/15 · the take of ch01/s04 (user) 1915 in 1/15 · bunny-vol1 passage 19 (system) 1252 in 4/15 · bunny-vol1 passage 27 (system) 1350 in 2/15 · bunny-vol1 passage 34 (system) 1353 in 2/15 · brief ch01/s05 (user) 1396 in 1/15 · the take of ch01/s05 (user) 2342 in 1/15 · bunny-vol1 passage 11 (system) 1268 in 2/15 · bunny-vol1 passage 21 (system) 1226 in 2/15 · bunny-vol1 passage 35 (system) 1246 in 2/15 · bunny-vol1 passage 39 (system) 1238 in 2/15 · brief ch01/s06 (user) 1195 in 1/15 · the take of ch01/s06 (user) 1668 in 1/15 · bunny-vol1 passage 12 (system) 896 in 3/15 · bunny-vol1 passage 14 (system) 1286 in 3/15 · bunny-vol1 passage 22 (system) 1261 in 3/15 · bunny-vol1 passage 26 (system) 1279 in 3/15 · bunny-vol1 passage 29 (system) 1275 in 3/15 · brief ch01/s07 (user) 1355 in 2/15 · the take of ch01/s07 (user) 1552 in 2/15 · your last answer (user) 1067 in 1/15. Left out: earlier optimize commits ×1
- **comparer**: prompts/comparer.md (system) 165 · bunny-vol1 passage 2 (system) 1292 in 2/14 · bunny-vol1 passage 3 (system) 1315 in 4/14 · bunny-vol1 passage 4 (system) 1268 in 2/14 · bunny-vol1 passage 20 (system) 1279 in 2/14 · bunny-vol1 passage 25 (system) 1294 in 2/14 · version A (user) 2068 · version B (user) 2068 · task (user) 49 · bunny-vol1 passage 6 (system) 1275 in 4/14 · bunny-vol1 passage 8 (system) 1260 in 4/14 · bunny-vol1 passage 9 (system) 1274 in 2/14 · bunny-vol1 passage 10 (system) 1278 in 8/14 · bunny-vol1 passage 13 (system) 1272 in 4/14 · bunny-vol1 passage 15 (system) 1278 in 2/14 · bunny-vol1 passage 7 (system) 1297 in 2/14 · bunny-vol1 passage 18 (system) 1277 in 2/14 · bunny-vol1 passage 32 (system) 1286 in 6/14 · bunny-vol1 passage 19 (system) 1252 in 4/14 · bunny-vol1 passage 27 (system) 1350 in 2/14 · bunny-vol1 passage 34 (system) 1353 in 2/14 · bunny-vol1 passage 11 (system) 1268 in 2/14 · bunny-vol1 passage 21 (system) 1226 in 2/14 · bunny-vol1 passage 35 (system) 1246 in 2/14 · bunny-vol1 passage 39 (system) 1238 in 2/14 · bunny-vol1 passage 12 (system) 896 in 2/14 · bunny-vol1 passage 14 (system) 1286 in 2/14 · bunny-vol1 passage 22 (system) 1261 in 2/14 · bunny-vol1 passage 26 (system) 1279 in 2/14 · bunny-vol1 passage 29 (system) 1275 in 2/14
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 541 · state/characters/mai-sakurajima.md (user) 524 · state/characters/sakuta-azusagawa.md (user) 528 · state/world/fujisawa-station.md (user) 176 in 6/10 · state/world/azusagawa-apartment.md (user) 168 · state/world/sakurajima-apartment.md (user) 189 · state/characters/rio-futaba.md (user) 256 · state/world/minegahara-high.md (user) 234 in 5/10 · state/threads.md (user) 160 · brief ch01/s01 (user) 1033 in 1/10 · manuscript/ch01/s01.md (user) 2282 in 1/10 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 294 in 2/10 · state/timeline.md (user) 245 in 9/10 · brief ch01/s02 (user) 920 in 1/10 · manuscript/ch01/s02.md (user) 2145 in 1/10 · state/characters/fumika-nanjou.md (user) 332 in 8/10 · state/characters/kaede-azusagawa.md (user) 358 in 6/10 · brief ch01/s03 (user) 1180 in 1/10 · manuscript/ch01/s03.md (user) 2208 in 1/10 · state/world/family-restaurant.md (user) 146 in 3/10 · brief ch01/s04 (user) 1158 in 2/10 · manuscript/ch01/s04.md (user) 1986 in 2/10 · brief ch01/s05 (user) 1396 in 2/10 · manuscript/ch01/s05.md (user) 1793 in 2/10 · brief ch01/s06 (user) 1195 in 1/10 · manuscript/ch01/s06.md (user) 1668 in 1/10 · brief ch01/s07 (user) 1355 in 2/10 · manuscript/ch01/s07.md (user) 1898 in 2/10

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 12, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 11, search_story 2, write_brief 9, search_reference 0 | 0 of 8 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 1, write_state 42, flag 6, append_timeline 9, search_reference 1 | 1 of 10 |

Reference lookups:

- planner · ch01/s01 · brief: search_story {"pattern":"Enoden|Mai|sleeve|Fujisawa","folder":"manuscript"}
- planner · ch01/s04 · brief: search_story {"pattern":"chest|scar|hospital"}
- record-keeper · ch01/s07 · state: search_reference {"pattern":"Ofuna"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 14 time(s):

- writer · ch01/s03 · take 1 · part 1/2
- writer · ch01/s03 · take 1 · part 2/2
- planner · ch01/s04 · brief
- writer · ch01/s05 · take 1 · part 1/2
- writer · ch01/s05 · take 1 · part 2/2
- writer · ch01/s05 · take 3 · part 1/2
- writer · ch01/s05 · take 3 · part 2/2
- writer · ch01/s06 · take 2 · part 1/2
- writer · ch01/s07 · take 1 · part 1/2
- writer · ch01/s07 · take 1 · part 2/2
- evaluator · ch01/s07 · optimize take 1
- writer · ch01/s07 · take 2 · part 1/2
- writer · ch01/s07 · take 2 · part 2/2
- writer · ch01/s07 · take 3 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 738 | 0.87 | 20 | 9 | 41% |
| ch01/s01 · take 1 · part 2/2 | 847 | 990 | 1.17 | 14 | 8 | 41% |
| ch01/s01 · take 2 · part 1/2 | 847 | 797 | 0.94 | 13 | 10 | 45% |
| ch01/s01 · take 2 · part 2/2 | 847 | 728 | 0.86 | 19 | 7 | 41% |
| ch01/s02 · take 1 · part 1/2 | 847 | 733 | 0.87 | 14 | 7 | 68% |
| ch01/s02 · take 1 · part 2/2 | 847 | 791 | 0.93 | 7 | 7 | 58% |
| ch01/s02 · take 2 · part 1/2 | 847 | 659 | 0.78 | 16 | 5 | 66% |
| ch01/s02 · take 2 · part 2/2 | 847 | 771 | 0.91 | 9 | 6 | 51% |
| ch01/s03 · take 1 · part 1/2 | 847 | 938 | 1.11 | 12 | 8 | 49% |
| ch01/s03 · take 1 · part 1/2 | 847 | 951 | 1.12 | 11 | 7 | 49% |
| ch01/s03 · take 1 · part 2/2 | 847 | 608 | 0.72 | 8 | 6 | 72% |
| ch01/s03 · take 1 · part 2/2 | 847 | 553 | 0.65 | 8 | 7 | 71% |
| ch01/s03 · take 2 · part 1/2 | 847 | 821 | 0.97 | 22 | 9 | 41% |
| ch01/s03 · take 2 · part 2/2 | 847 | 835 | 0.99 | 7 | 6 | 69% |
| ch01/s04 · take 1 · part 1/2 | 847 | 532 | 0.63 | 13 | 6 | 58% |
| ch01/s04 · take 1 · part 2/2 | 847 | 728 | 0.86 | 19 | 7 | 69% |
| ch01/s04 · take 2 · part 1/2 | 847 | 681 | 0.80 | 15 | 7 | 56% |
| ch01/s04 · take 2 · part 2/2 | 847 | 674 | 0.80 | 11 | 6 | 67% |
| ch01/s04 · take 3 · part 1/2 | 847 | 598 | 0.71 | 18 | 7 | 71% |
| ch01/s04 · take 3 · part 2/2 | 847 | 793 | 0.94 | 17 | 7 | 58% |
| ch01/s05 · take 1 · part 1/2 | 847 | 999 | 1.18 | 13 | 8 | 72% |
| ch01/s05 · take 1 · part 1/2 | 847 | 866 | 1.02 | 10 | 8 | 70% |
| ch01/s05 · take 1 · part 2/2 | 847 | 698 | 0.82 | 11 | 7 | 69% |
| ch01/s05 · take 1 · part 2/2 | 847 | 702 | 0.83 | 10 | 8 | 68% |
| ch01/s05 · take 2 · part 1/2 | 847 | 533 | 0.63 | 11 | 7 | 68% |
| ch01/s05 · take 2 · part 2/2 | 847 | 578 | 0.68 | 16 | 7 | 70% |
| ch01/s05 · take 3 · part 1/2 | 847 | 671 | 0.79 | 19 | 7 | 68% |
| ch01/s05 · take 3 · part 1/2 | 847 | 661 | 0.78 | 16 | 6 | 76% |
| ch01/s05 · take 3 · part 2/2 | 847 | 716 | 0.85 | 18 | 7 | 78% |
| ch01/s05 · take 3 · part 2/2 | 847 | 597 | 0.70 | 16 | 9 | 70% |
| ch01/s06 · take 1 · part 1/2 | 847 | 566 | 0.67 | 6 | 6 | 66% |
| ch01/s06 · take 1 · part 2/2 | 847 | 535 | 0.63 | 9 | 6 | 66% |
| ch01/s06 · take 2 · part 1/2 | 847 | 484 | 0.57 | 10 | 5 | 65% |
| ch01/s06 · take 2 · part 1/2 | 847 | 605 | 0.71 | 11 | 6 | 64% |
| ch01/s06 · take 2 · part 2/2 | 847 | 695 | 0.82 | 11 | 5 | 76% |
| ch01/s07 · take 1 · part 1/2 | 847 | 506 | 0.60 | 15 | 6 | 71% |
| ch01/s07 · take 1 · part 1/2 | 847 | 504 | 0.60 | 18 | 6 | 64% |
| ch01/s07 · take 1 · part 2/2 | 847 | 543 | 0.64 | 6 | 5 | 79% |
| ch01/s07 · take 1 · part 2/2 | 847 | 520 | 0.61 | 5 | 4 | 80% |
| ch01/s07 · take 2 · part 1/2 | 847 | 641 | 0.76 | 13 | 6 | 62% |
| ch01/s07 · take 2 · part 1/2 | 847 | 643 | 0.76 | 14 | 6 | 66% |
| ch01/s07 · take 2 · part 2/2 | 847 | 683 | 0.81 | 7 | 4 | 81% |
| ch01/s07 · take 2 · part 2/2 | 847 | 654 | 0.77 | 7 | 5 | 84% |
| ch01/s07 · take 3 · part 1/2 | 847 | 722 | 0.85 | 15 | 5 | 63% |
| ch01/s07 · take 3 · part 2/2 | 847 | 592 | 0.70 | 8 | 5 | 83% |
| ch01/s07 · take 3 · part 2/2 | 847 | 549 | 0.65 | 7 | 4 | 77% |

Median ratio of words written to target: 0.8.
