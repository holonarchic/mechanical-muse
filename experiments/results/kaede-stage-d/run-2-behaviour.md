# kaede-stage-d, run 2: behaviour

84 calls, 2026-12-22T04:41:34.120Z to 2026-12-22T05:10:31.596Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 2 | 0 | 80106 / 80198 | 8993 | 1.6 |
| planner | 8 | 0 | 7539 / 9789 | 5391 | 3.6 |
| writer | 39 | 0 | 11694 / 13331 | 2578 | 12.1 |
| evaluator | 11 | 0 | 12039 / 13359 | 927 | 1.4 |
| comparer | 12 | 0 | 11049 / 11735 | 168 | 0.9 |
| record-keeper | 12 | 0 | 7108 / 8148 | 10966 | 9.9 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 920 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 220 · works/kaede-stage-d-run-2 rules and settings (user) 87 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 136 · your last answer (user) 118 in 1/2
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 503 · outline/acts/act-1.md (user) 1407 · state/key-facts.md (user) 442 · state/threads.md (user) 270 · brief template (user) 340 · task (user) 638 · recent story text (user) 3485 in 7/8 · your last answer (user) 1573 in 1/8. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 473 · item minors (system) 27 · outline/book.md (user) 501 · state/key-facts.md (user) 432 · state/characters/mai-sakurajima.md (user) 458 · state/characters/sakuta-azusagawa.md (user) 445 · state/world/shonandai-library.md (user) 79 in 6/39 · state/characters/kaede-azusagawa.md (user) 267 · state/characters/rio-futaba.md (user) 195 · state/world/azusagawa-apartment.md (user) 132 · state/world/minegahara-high.md (user) 110 in 19/39 · brief ch01/s01 (user) 947 in 6/39 · bunny-vol1 passage 1 (user) 1260 in 4/39 · bunny-vol1 passage 2 (user) 1292 in 4/39 · bunny-vol1 passage 3 (user) 1315 in 10/39 · bunny-vol1 passage 4 (user) 1268 in 10/39 · bunny-vol1 passage 6 (user) 1275 in 17/39 · task (user) 153 · where this scene stands (user) 127 in 21/39 · item open-on-a-person-doing-something (system) 201 in 2/39 · item answer-back-with-a-jab (system) 141 in 2/39 · why the last take of this scene was sent back (user) 136 in 10/39 · bunny-vol1 passage 8 (user) 1260 in 4/39 · bunny-vol1 passage 15 (user) 1278 in 9/39 · state/characters/yuuma-kunimi.md (user) 246 in 13/39 · state/world/fujisawa-station.md (user) 165 in 30/39 · state/world/shichirigahama-beach.md (user) 100 in 21/39 · where the story stands (user) 111 in 33/39 · brief ch01/s02 (user) 1121 in 6/39 · bunny-vol1 passage 25 (user) 1294 in 8/39 · bunny-vol1 passage 32 (user) 1287 in 29/39 · item banter-with-a-deflecting-jab (system) 197 in 2/39 · bunny-vol1 passage 40 (user) 1320 in 11/39 · brief ch01/s03 (user) 1216 in 7/39 · bunny-vol1 passage 7 (user) 1297 in 10/39 · bunny-vol1 passage 10 (user) 1277 in 11/39 · your last answer (user) 1011 in 3/39 · item banter-carries-the-hard-line (system) 222 in 24/39 · item reflection-stays-on-the-object (system) 171 in 24/39 · bunny-vol1 passage 11 (user) 1270 in 11/39 · bunny-vol1 passage 18 (user) 1277 in 5/39 · brief ch01/s04 (user) 1706 in 3/39 · bunny-vol1 passage 13 (user) 1272 in 3/39 · state/characters/fumika-nanjou.md (user) 268 in 12/39 · brief ch01/s05 (user) 1024 in 6/39 · bunny-vol1 passage 19 (user) 1250 in 4/39 · bunny-vol1 passage 27 (user) 1350 in 4/39 · item close-reflection-on-a-beat (system) 215 in 2/39 · bunny-vol1 passage 12 (user) 896 in 2/39 · bunny-vol1 passage 21 (user) 1226 in 6/39 · bunny-vol1 passage 34 (user) 1353 in 2/39 · bunny-vol1 passage 35 (user) 1246 in 6/39 · bunny-vol1 passage 41 (user) 1358 in 2/39 · brief ch01/s06 (user) 1163 in 6/39 · bunny-vol1 passage 26 (user) 1279 in 11/39 · item reflection-ends-on-a-detail (system) 188 in 2/39 · bunny-vol1 passage 29 (user) 1275 in 7/39 · bunny-vol1 passage 42 (user) 1291 in 2/39 · brief ch01/s07 (user) 1203 in 5/39 · bunny-vol1 passage 22 (user) 1261 in 5/39 · item reflection-ends-on-the-action (system) 217 in 3/39. Left out: where the story stands ×6
- **evaluator**: prompts/evaluator.md (system) 520 · bunny-vol1 passage 1 (system) 1260 in 1/11 · bunny-vol1 passage 2 (system) 1292 in 1/11 · bunny-vol1 passage 3 (system) 1315 in 2/11 · bunny-vol1 passage 4 (system) 1268 in 2/11 · bunny-vol1 passage 6 (system) 1275 in 3/11 · writing rules of works/kaede-stage-d-run-2 (user) 407 · brief ch01/s01 (user) 947 in 1/11 · the take of ch01/s01 (user) 2082 in 1/11 · task (user) 417 · bunny-vol1 passage 25 (system) 1294 in 2/11 · bunny-vol1 passage 32 (system) 1287 in 10/11 · earlier optimize commits (user) 469 in 10/11 · brief ch01/s02 (user) 1121 in 1/11 · the take of ch01/s02 (user) 2355 in 1/11 · bunny-vol1 passage 7 (system) 1297 in 4/11 · bunny-vol1 passage 10 (system) 1278 in 2/11 · bunny-vol1 passage 15 (system) 1278 in 1/11 · brief ch01/s03 (user) 1216 in 1/11 · the take of ch01/s03 (user) 3067 in 1/11 · bunny-vol1 passage 11 (system) 1272 in 4/11 · bunny-vol1 passage 13 (system) 1272 in 3/11 · bunny-vol1 passage 18 (system) 1277 in 3/11 · brief ch01/s04 (user) 1706 in 3/11 · the take of ch01/s04 (user) 2493 in 3/11 · your last answer (user) 713 in 4/11 · bunny-vol1 passage 19 (system) 1250 in 1/11 · bunny-vol1 passage 27 (system) 1350 in 1/11 · brief ch01/s05 (user) 1024 in 1/11 · the take of ch01/s05 (user) 2392 in 1/11 · bunny-vol1 passage 21 (system) 1226 in 1/11 · bunny-vol1 passage 26 (system) 1279 in 4/11 · bunny-vol1 passage 35 (system) 1246 in 1/11 · brief ch01/s06 (user) 1163 in 1/11 · the take of ch01/s06 (user) 2291 in 1/11 · bunny-vol1 passage 22 (system) 1261 in 3/11 · bunny-vol1 passage 29 (system) 1275 in 3/11 · bunny-vol1 passage 40 (system) 1320 in 3/11 · brief ch01/s07 (user) 1203 in 3/11 · the take of ch01/s07 (user) 1914 in 3/11. Left out: earlier optimize commits ×1
- **comparer**: prompts/comparer.md (system) 165 · bunny-vol1 passage 1 (system) 1260 in 2/12 · bunny-vol1 passage 2 (system) 1292 in 2/12 · bunny-vol1 passage 3 (system) 1315 in 4/12 · bunny-vol1 passage 4 (system) 1268 in 4/12 · bunny-vol1 passage 6 (system) 1275 in 6/12 · version A (user) 2213 · version B (user) 2213 · task (user) 49 · bunny-vol1 passage 25 (system) 1294 in 4/12 · bunny-vol1 passage 32 (system) 1287 in 10/12 · bunny-vol1 passage 7 (system) 1297 in 2/12 · bunny-vol1 passage 10 (system) 1278 in 4/12 · bunny-vol1 passage 15 (system) 1278 in 2/12 · bunny-vol1 passage 11 (system) 1268 in 2/12 · bunny-vol1 passage 19 (system) 1250 in 2/12 · bunny-vol1 passage 27 (system) 1350 in 2/12 · bunny-vol1 passage 21 (system) 1226 in 2/12 · bunny-vol1 passage 26 (system) 1279 in 4/12 · bunny-vol1 passage 35 (system) 1246 in 2/12 · bunny-vol1 passage 22 (system) 1261 in 2/12 · bunny-vol1 passage 29 (system) 1275 in 2/12 · bunny-vol1 passage 40 (system) 1320 in 2/12
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 427 · state/characters/mai-sakurajima.md (user) 453 · state/characters/sakuta-azusagawa.md (user) 439 · state/world/shonandai-library.md (user) 80 in 2/12 · state/characters/kaede-azusagawa.md (user) 264 · state/characters/rio-futaba.md (user) 195 · state/world/azusagawa-apartment.md (user) 132 · state/world/minegahara-high.md (user) 110 in 6/12 · state/threads.md (user) 236 · brief ch01/s01 (user) 947 in 2/12 · manuscript/ch01/s01.md (user) 2140 in 2/12 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 243 in 4/12 · state/world/fujisawa-station.md (user) 159 in 9/12 · state/world/shichirigahama-beach.md (user) 98 in 6/12 · state/timeline.md (user) 244 in 10/12 · brief ch01/s02 (user) 1121 in 2/12 · manuscript/ch01/s02.md (user) 2187 in 2/12 · brief ch01/s03 (user) 1216 in 2/12 · manuscript/ch01/s03.md (user) 2091 in 2/12 · brief ch01/s04 (user) 1706 in 1/12 · manuscript/ch01/s04.md (user) 2493 in 1/12 · state/characters/fumika-nanjou.md (user) 269 in 4/12 · brief ch01/s05 (user) 1024 in 2/12 · manuscript/ch01/s05.md (user) 2303 in 2/12 · brief ch01/s06 (user) 1163 in 2/12 · manuscript/ch01/s06.md (user) 2362 in 2/12 · brief ch01/s07 (user) 1203 in 1/12 · manuscript/ch01/s07.md (user) 1914 in 1/12

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 12, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 1 of 2 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 7, search_story 0, write_brief 7, search_reference 0 | 1 of 8 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 4, write_state 61, flag 13, append_timeline 12, search_reference 0 | 0 of 12 |

## Retries

The same call made again straight after (a rejected answer or a failed check), 9 time(s):

- curator · start the work
- writer · ch01/s03 · take 1 · part 2/2
- writer · ch01/s04 · take 1 · part 2/2
- evaluator · ch01/s04 · optimize take 1
- evaluator · ch01/s04 · optimize take 1
- planner · ch01/s05 · brief
- evaluator · ch01/s07 · optimize take 1
- evaluator · ch01/s07 · optimize take 1
- writer · ch01/s07 · take 2 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 704 | 0.83 | 58 | 15 | 0% |
| ch01/s01 · take 1 · part 2/2 | 847 | 727 | 0.86 | 15 | 7 | 67% |
| ch01/s01 · take 2 · part 1/2 | 847 | 701 | 0.83 | 39 | 13 | 5% |
| ch01/s01 · take 2 · part 2/2 | 847 | 630 | 0.74 | 19 | 10 | 65% |
| ch01/s01 · take 3 · part 1/2 | 847 | 710 | 0.84 | 51 | 14 | 6% |
| ch01/s01 · take 3 · part 2/2 | 847 | 770 | 0.91 | 8 | 8 | 65% |
| ch01/s02 · take 1 · part 1/2 | 847 | 875 | 1.03 | 23 | 10 | 43% |
| ch01/s02 · take 1 · part 2/2 | 847 | 699 | 0.83 | 50 | 11 | 24% |
| ch01/s02 · take 2 · part 1/2 | 847 | 648 | 0.77 | 22 | 7 | 56% |
| ch01/s02 · take 2 · part 2/2 | 847 | 730 | 0.86 | 21 | 8 | 45% |
| ch01/s02 · take 3 · part 1/2 | 847 | 680 | 0.80 | 21 | 6 | 35% |
| ch01/s02 · take 3 · part 2/2 | 847 | 662 | 0.78 | 22 | 9 | 30% |
| ch01/s03 · take 1 · part 1/2 | 847 | 1207 | 1.43 | 9 | 6 | 64% |
| ch01/s03 · take 1 · part 2/2 | 847 | 718 | 0.85 | 8 | 6 | 69% |
| ch01/s03 · take 1 · part 2/2 | 847 | 897 | 1.06 | 17 | 7 | 61% |
| ch01/s03 · take 2 · part 1/2 | 847 | 712 | 0.84 | 10 | 6 | 71% |
| ch01/s03 · take 2 · part 2/2 | 847 | 660 | 0.78 | 9 | 5 | 66% |
| ch01/s03 · take 3 · part 1/2 | 847 | 707 | 0.83 | 9 | 7 | 71% |
| ch01/s03 · take 3 · part 2/2 | 847 | 740 | 0.87 | 6 | 6 | 69% |
| ch01/s04 · take 1 · part 1/2 | 847 | 823 | 0.97 | 14 | 6 | 61% |
| ch01/s04 · take 1 · part 2/2 | 847 | 796 | 0.94 | 12 | 7 | 67% |
| ch01/s04 · take 1 · part 2/2 | 847 | 826 | 0.98 | 16 | 7 | 68% |
| ch01/s05 · take 1 · part 1/2 | 847 | 801 | 0.95 | 25 | 9 | 61% |
| ch01/s05 · take 1 · part 2/2 | 847 | 790 | 0.93 | 11 | 7 | 68% |
| ch01/s05 · take 2 · part 1/2 | 847 | 680 | 0.80 | 13 | 7 | 61% |
| ch01/s05 · take 2 · part 2/2 | 847 | 702 | 0.83 | 17 | 7 | 66% |
| ch01/s05 · take 3 · part 1/2 | 847 | 656 | 0.77 | 11 | 6 | 64% |
| ch01/s05 · take 3 · part 2/2 | 847 | 827 | 0.98 | 18 | 7 | 74% |
| ch01/s06 · take 1 · part 1/2 | 847 | 806 | 0.95 | 27 | 10 | 22% |
| ch01/s06 · take 1 · part 2/2 | 847 | 743 | 0.88 | 11 | 6 | 55% |
| ch01/s06 · take 2 · part 1/2 | 847 | 744 | 0.88 | 28 | 12 | 19% |
| ch01/s06 · take 2 · part 2/2 | 847 | 786 | 0.93 | 13 | 6 | 57% |
| ch01/s06 · take 3 · part 1/2 | 847 | 811 | 0.96 | 21 | 10 | 24% |
| ch01/s06 · take 3 · part 2/2 | 847 | 819 | 0.97 | 11 | 6 | 64% |
| ch01/s07 · take 1 · part 1/2 | 847 | 639 | 0.75 | 16 | 8 | 48% |
| ch01/s07 · take 1 · part 2/2 | 847 | 657 | 0.78 | 15 | 7 | 61% |
| ch01/s07 · take 2 · part 1/2 | 847 | 721 | 0.85 | 10 | 7 | 51% |
| ch01/s07 · take 2 · part 2/2 | 847 | 506 | 0.60 | 7 | 6 | 71% |
| ch01/s07 · take 2 · part 2/2 | 847 | 613 | 0.72 | 10 | 7 | 70% |

Median ratio of words written to target: 0.85.
