# kaede-stage-d, run 1: behaviour

77 calls, 2026-12-22T04:06:54.899Z to 2026-12-22T04:33:15.703Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 80014 / 80014 | 22759 | 2.0 |
| planner | 9 | 0 | 7660 / 9925 | 6246 | 5.0 |
| writer | 33 | 0 | 11646 / 13109 | 2333 | 9.3 |
| evaluator | 17 | 0 | 15417 / 17541 | 1196 | 2.4 |
| comparer | 6 | 0 | 10788 / 11089 | 169 | 0.5 |
| record-keeper | 11 | 0 | 6701 / 7604 | 8735 | 7.7 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 920 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 220 · works/kaede-stage-d-run-1 rules and settings (user) 87 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 542 · outline/acts/act-1.md (user) 1387 · state/key-facts.md (user) 376 · state/threads.md (user) 176 · brief template (user) 340 · task (user) 648 · recent story text (user) 3515 in 8/9 · your last answer (user) 1683 in 2/9. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 473 · item minors (system) 27 · outline/book.md (user) 540 · state/key-facts.md (user) 378 · state/characters/mai-sakurajima.md (user) 430 · state/characters/sakuta-azusagawa.md (user) 490 · state/world/shonandai-library.md (user) 107 in 6/33 · state/characters/kaede-azusagawa.md (user) 301 in 17/33 · state/characters/rio-futaba.md (user) 286 · state/world/minegahara-high.md (user) 110 in 19/33 · brief ch01/s01 (user) 843 in 6/33 · bunny-vol1 passage 1 (user) 1260 in 4/33 · bunny-vol1 passage 2 (user) 1292 in 4/33 · bunny-vol1 passage 3 (user) 1315 in 10/33 · bunny-vol1 passage 4 (user) 1268 in 10/33 · bunny-vol1 passage 6 (user) 1275 in 15/33 · task (user) 155 · where this scene stands (user) 126 in 18/33 · item short-banter-lines (system) 166 in 27/33 · item reflection-ends-flat (system) 130 in 2/33 · item one-comparison-per-passage (system) 162 in 2/33 · why the last take of this scene was sent back (user) 115 in 10/33 · bunny-vol1 passage 8 (user) 1260 in 2/33 · bunny-vol1 passage 15 (user) 1278 in 7/33 · state/characters/yuuma-kunimi.md (user) 297 in 13/33 · state/world/enoden-line.md (user) 127 in 13/33 · state/world/shichirigahama-beach.md (user) 102 in 12/33 · where the story stands (user) 112 in 27/33 · brief ch01/s02 (user) 1032 in 7/33 · bunny-vol1 passage 25 (user) 1294 in 8/33 · bunny-vol1 passage 32 (user) 1287 in 14/33 · item reflection-ends-on-a-beat (system) 153 in 25/33 · bunny-vol1 passage 7 (user) 1297 in 10/33 · bunny-vol1 passage 40 (user) 1320 in 8/33 · your last answer (user) 1088 in 5/33 · brief ch01/s03 (user) 1192 in 2/33 · bunny-vol1 passage 10 (user) 1280 in 2/33 · bunny-vol1 passage 18 (user) 1278 in 11/33 · state/world/fujisawa-apartment.md (user) 129 in 14/33 · state/world/fujisawa-station.md (user) 119 in 14/33 · brief ch01/s04 (user) 1254 in 5/33 · bunny-vol1 passage 11 (user) 1272 in 7/33 · bunny-vol1 passage 13 (user) 1272 in 5/33 · item dialogue-tease-and-move (system) 177 in 2/33 · item gesture-without-gloss (system) 165 in 2/33 · brief ch01/s05 (user) 1161 in 4/33 · bunny-vol1 passage 19 (user) 1250 in 4/33 · bunny-vol1 passage 20 (user) 1279 in 7/33 · bunny-vol1 passage 21 (user) 1226 in 6/33 · state/world/science-room.md (user) 114 in 4/33 · brief ch01/s06 (user) 1173 in 4/33 · bunny-vol1 passage 12 (user) 896 in 4/33 · bunny-vol1 passage 26 (user) 1279 in 6/33 · bunny-vol1 passage 34 (user) 1353 in 2/33 · bunny-vol1 passage 41 (user) 1358 in 4/33 · bunny-vol1 passage 14 (user) 1286 in 2/33 · bunny-vol1 passage 29 (user) 1275 in 5/33 · bunny-vol1 passage 46 (user) 1290 in 2/33 · brief ch01/s07 (user) 1409 in 5/33 · bunny-vol1 passage 22 (user) 1261 in 2/33 · bunny-vol1 passage 23 (user) 1265 in 5/33 · bunny-vol1 passage 28 (user) 1267 in 3/33. Left out: where the story stands ×6
- **evaluator**: prompts/evaluator.md (system) 520 · bunny-vol1 passage 1 (system) 1260 in 3/17 · bunny-vol1 passage 2 (system) 1292 in 3/17 · bunny-vol1 passage 3 (system) 1315 in 4/17 · bunny-vol1 passage 4 (system) 1268 in 4/17 · bunny-vol1 passage 6 (system) 1275 in 7/17 · writing rules of works/kaede-stage-d-run-1 (user) 369 · brief ch01/s01 (user) 843 in 3/17 · the take of ch01/s01 (user) 2124 in 3/17 · task (user) 402 · your last answer (user) 998 in 10/17 · bunny-vol1 passage 25 (system) 1294 in 4/17 · bunny-vol1 passage 32 (system) 1287 in 5/17 · earlier optimize commits (user) 501 in 14/17 · brief ch01/s02 (user) 1032 in 1/17 · kept scene ch01/s01, for faults that recur (user) 2226 in 4/17 · the take of ch01/s02 (user) 2313 in 1/17 · bunny-vol1 passage 7 (system) 1297 in 4/17 · bunny-vol1 passage 10 (system) 1280 in 3/17 · bunny-vol1 passage 15 (system) 1278 in 3/17 · bunny-vol1 passage 18 (system) 1279 in 7/17 · brief ch01/s03 (user) 1192 in 3/17 · kept scene ch01/s02, for faults that recur (user) 1902 in 4/17 · the take of ch01/s03 (user) 2252 in 3/17 · bunny-vol1 passage 11 (system) 1269 in 4/17 · bunny-vol1 passage 13 (system) 1272 in 1/17 · brief ch01/s04 (user) 1254 in 1/17 · kept scene ch01/s03, for faults that recur (user) 2263 in 4/17 · the take of ch01/s04 (user) 2134 in 1/17 · bunny-vol1 passage 19 (system) 1250 in 3/17 · bunny-vol1 passage 20 (system) 1279 in 3/17 · bunny-vol1 passage 21 (system) 1226 in 6/17 · brief ch01/s05 (user) 1161 in 3/17 · kept scene ch01/s04, for faults that recur (user) 2145 in 6/17 · the take of ch01/s05 (user) 1814 in 3/17 · bunny-vol1 passage 12 (system) 896 in 3/17 · bunny-vol1 passage 26 (system) 1279 in 6/17 · bunny-vol1 passage 34 (system) 1353 in 3/17 · bunny-vol1 passage 41 (system) 1358 in 3/17 · brief ch01/s06 (user) 1173 in 3/17 · kept scene ch01/s05, for faults that recur (user) 1824 in 6/17 · the take of ch01/s06 (user) 2126 in 3/17 · bunny-vol1 passage 22 (system) 1261 in 3/17 · bunny-vol1 passage 23 (system) 1265 in 3/17 · bunny-vol1 passage 40 (system) 1320 in 3/17 · brief ch01/s07 (user) 1409 in 3/17 · kept scene ch01/s06, for faults that recur (user) 2195 in 3/17 · the take of ch01/s07 (user) 2175 in 3/17. Left out: earlier optimize commits ×3
- **comparer**: prompts/comparer.md (system) 165 · bunny-vol1 passage 1 (system) 1260 in 2/6 · bunny-vol1 passage 2 (system) 1292 in 2/6 · bunny-vol1 passage 3 (system) 1315 in 4/6 · bunny-vol1 passage 4 (system) 1268 in 4/6 · bunny-vol1 passage 6 (system) 1275 in 4/6 · version A (user) 2078 · version B (user) 2078 · task (user) 49 · bunny-vol1 passage 25 (system) 1294 in 2/6 · bunny-vol1 passage 32 (system) 1287 in 4/6 · bunny-vol1 passage 7 (system) 1297 in 2/6 · bunny-vol1 passage 11 (system) 1273 in 2/6 · bunny-vol1 passage 13 (system) 1272 in 2/6 · bunny-vol1 passage 18 (system) 1277 in 2/6
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 379 · state/characters/mai-sakurajima.md (user) 441 · state/characters/sakuta-azusagawa.md (user) 498 · state/world/shonandai-library.md (user) 108 in 2/11 · state/characters/kaede-azusagawa.md (user) 309 in 6/11 · state/characters/rio-futaba.md (user) 292 · state/world/minegahara-high.md (user) 111 in 7/11 · state/threads.md (user) 193 · brief ch01/s01 (user) 843 in 2/11 · manuscript/ch01/s01.md (user) 2170 in 2/11 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 307 in 5/11 · state/world/enoden-line.md (user) 129 in 4/11 · state/world/shichirigahama-beach.md (user) 103 in 4/11 · state/timeline.md (user) 149 in 9/11 · brief ch01/s02 (user) 1032 in 2/11 · manuscript/ch01/s02.md (user) 1866 in 2/11 · brief ch01/s03 (user) 1192 in 1/11 · manuscript/ch01/s03.md (user) 2252 in 1/11 · state/world/fujisawa-apartment.md (user) 132 in 4/11 · state/world/fujisawa-station.md (user) 130 in 4/11 · brief ch01/s04 (user) 1254 in 1/11 · manuscript/ch01/s04.md (user) 2134 in 1/11 · brief ch01/s05 (user) 1161 in 1/11 · manuscript/ch01/s05.md (user) 1814 in 1/11 · state/world/science-room.md (user) 114 in 2/11 · brief ch01/s06 (user) 1173 in 2/11 · manuscript/ch01/s06.md (user) 2155 in 2/11 · brief ch01/s07 (user) 1409 in 2/11 · manuscript/ch01/s07.md (user) 2027 in 2/11

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 14, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 15, search_story 1, write_brief 9, search_reference 0 | 2 of 9 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 3, write_state 49, flag 7, append_timeline 10, search_reference 3 | 0 of 11 |

Reference lookups:

- record-keeper · ch01/s01 · state: search_reference {"pattern":"Sakurajima"}
- record-keeper · ch01/s01 · state: search_reference {"pattern":"wrist|blouse"}
- record-keeper · ch01/s04 · state: search_reference {"pattern":"Nasuno|seventh floor|Sakurajima.*(apartment|floor)"}
- planner · ch01/s06 · brief: search_story {"pattern":"Scratches don|stop writing|bunny ears|Mai-san|Your hand|Off my phone|Sunday"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 17 time(s):

- evaluator · ch01/s01 · optimize take 1
- evaluator · ch01/s01 · optimize take 1
- writer · ch01/s02 · take 3 · part 2/2
- planner · ch01/s03 · brief
- planner · ch01/s03 · brief
- evaluator · ch01/s03 · optimize take 1
- evaluator · ch01/s03 · optimize take 1
- writer · ch01/s04 · take 1 · part 2/2
- writer · ch01/s05 · take 1 · part 1/2
- writer · ch01/s05 · take 1 · part 2/2
- evaluator · ch01/s05 · optimize take 1
- evaluator · ch01/s05 · optimize take 1
- evaluator · ch01/s06 · optimize take 1
- evaluator · ch01/s06 · optimize take 1
- evaluator · ch01/s07 · optimize take 1
- evaluator · ch01/s07 · optimize take 1
- writer · ch01/s07 · take 2 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 698 | 0.82 | 52 | 14 | 0% |
| ch01/s01 · take 1 · part 2/2 | 847 | 735 | 0.87 | 11 | 6 | 60% |
| ch01/s01 · take 2 · part 1/2 | 847 | 600 | 0.71 | 45 | 10 | 0% |
| ch01/s01 · take 2 · part 2/2 | 847 | 541 | 0.64 | 9 | 6 | 72% |
| ch01/s01 · take 3 · part 1/2 | 847 | 669 | 0.79 | 49 | 14 | 0% |
| ch01/s01 · take 3 · part 2/2 | 847 | 829 | 0.98 | 15 | 8 | 53% |
| ch01/s02 · take 1 · part 1/2 | 847 | 802 | 0.95 | 17 | 6 | 65% |
| ch01/s02 · take 1 · part 2/2 | 847 | 695 | 0.82 | 24 | 6 | 46% |
| ch01/s02 · take 2 · part 1/2 | 847 | 581 | 0.69 | 10 | 6 | 73% |
| ch01/s02 · take 2 · part 2/2 | 847 | 630 | 0.74 | 11 | 6 | 61% |
| ch01/s02 · take 3 · part 1/2 | 847 | 692 | 0.82 | 10 | 5 | 78% |
| ch01/s02 · take 3 · part 2/2 | 847 | 644 | 0.76 | 9 | 6 | 61% |
| ch01/s02 · take 3 · part 2/2 | 847 | 548 | 0.65 | 11 | 6 | 55% |
| ch01/s03 · take 1 · part 1/2 | 847 | 821 | 0.97 | 10 | 6 | 66% |
| ch01/s03 · take 1 · part 2/2 | 847 | 719 | 0.85 | 10 | 6 | 60% |
| ch01/s04 · take 1 · part 1/2 | 847 | 625 | 0.74 | 8 | 5 | 59% |
| ch01/s04 · take 1 · part 2/2 | 847 | 666 | 0.79 | 19 | 7 | 61% |
| ch01/s04 · take 1 · part 2/2 | 847 | 791 | 0.93 | 9 | 6 | 70% |
| ch01/s04 · take 2 · part 1/2 | 847 | 773 | 0.91 | 8 | 6 | 63% |
| ch01/s04 · take 2 · part 2/2 | 847 | 809 | 0.96 | 10 | 6 | 64% |
| ch01/s05 · take 1 · part 1/2 | 847 | 851 | 1.00 | 12 | 7 | 54% |
| ch01/s05 · take 1 · part 1/2 | 847 | 629 | 0.74 | 13 | 8 | 46% |
| ch01/s05 · take 1 · part 2/2 | 847 | 853 | 1.01 | 21 | 7 | 33% |
| ch01/s05 · take 1 · part 2/2 | 847 | 584 | 0.69 | 16 | 6 | 45% |
| ch01/s06 · take 1 · part 1/2 | 847 | 710 | 0.84 | 13 | 9 | 68% |
| ch01/s06 · take 1 · part 2/2 | 847 | 708 | 0.84 | 16 | 6 | 81% |
| ch01/s06 · take 2 · part 1/2 | 847 | 803 | 0.95 | 10 | 6 | 74% |
| ch01/s06 · take 2 · part 2/2 | 847 | 612 | 0.72 | 11 | 6 | 82% |
| ch01/s07 · take 1 · part 1/2 | 847 | 700 | 0.83 | 17 | 8 | 38% |
| ch01/s07 · take 1 · part 2/2 | 847 | 808 | 0.95 | 14 | 7 | 46% |
| ch01/s07 · take 2 · part 1/2 | 847 | 599 | 0.71 | 12 | 6 | 39% |
| ch01/s07 · take 2 · part 2/2 | 847 | 672 | 0.79 | 14 | 6 | 49% |
| ch01/s07 · take 2 · part 2/2 | 847 | 714 | 0.84 | 11 | 6 | 51% |

Median ratio of words written to target: 0.82.
