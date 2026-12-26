# kaede-stage-d, run 3: behaviour

84 calls, 2026-12-22T05:18:25.513Z to 2026-12-22T05:45:17.591Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 80014 / 80014 | 20559 | 1.8 |
| planner | 7 | 0 | 7061 / 7951 | 4291 | 3.2 |
| writer | 41 | 0 | 13050 / 15969 | 2373 | 11.5 |
| evaluator | 12 | 0 | 11798 / 13726 | 928 | 1.6 |
| comparer | 14 | 0 | 10849 / 11751 | 171 | 1.0 |
| record-keeper | 9 | 0 | 7512 / 8222 | 12147 | 8.2 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 920 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 220 · works/kaede-stage-d-run-3 rules and settings (user) 87 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 574 · outline/acts/act-1.md (user) 1413 · state/key-facts.md (user) 351 · state/threads.md (user) 167 · brief template (user) 340 · task (user) 624 · recent story text (user) 3383 in 6/7. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 473 · item minors (system) 27 · outline/book.md (user) 572 · state/key-facts.md (user) 361 · state/characters/sakuta-azusagawa.md (user) 600 · state/characters/mai-sakurajima.md (user) 636 · state/characters/kaede-azusagawa.md (user) 439 · state/world/shonandai-library.md (user) 246 in 8/41 · state/world/azusagawa-apartment.md (user) 223 · state/world/mai-apartment.md (user) 150 · state/world/minegahara-high.md (user) 209 in 30/41 · brief ch01/s01 (user) 862 in 4/41 · bunny-vol1 passage 1 (user) 1260 in 4/41 · bunny-vol1 passage 2 (user) 1293 in 4/41 · bunny-vol1 passage 5 (user) 1335 in 4/41 · bunny-vol1 passage 20 (user) 1279 in 7/41 · bunny-vol1 passage 25 (user) 1294 in 8/41 · task (user) 162 · where this scene stands (user) 129 in 21/41 · item clipped-answers-at-an-angle (system) 148 in 2/41 · state/characters/yuuma-kunimi.md (user) 430 in 27/41 · state/world/fujisawa-station.md (user) 243 in 4/41 · state/world/shichirigahama-station.md (user) 197 in 16/41 · where the story stands (user) 112 in 37/41 · brief ch01/s02 (user) 1125 in 4/41 · bunny-vol1 passage 3 (user) 1315 in 4/41 · bunny-vol1 passage 4 (user) 1267 in 4/41 · bunny-vol1 passage 6 (user) 1275 in 8/41 · bunny-vol1 passage 32 (user) 1287 in 19/41 · item banter-volleys-short (system) 181 in 35/41 · brief ch01/s03 (user) 1168 in 7/41 · bunny-vol1 passage 10 (user) 1277 in 12/41 · bunny-vol1 passage 15 (user) 1278 in 4/41 · bunny-vol1 passage 40 (user) 1320 in 15/41 · item volleys-with-a-jab-not-a-reason (system) 235 in 31/41 · why the last take of this scene was sent back (user) 144 in 6/41 · bunny-vol1 passage 7 (user) 1297 in 3/41 · bunny-vol1 passage 11 (user) 1270 in 21/41 · bunny-vol1 passage 18 (user) 1278 in 14/41 · your last answer (user) 1035 in 9/41 · brief ch01/s04 (user) 926 in 6/41 · bunny-vol1 passage 13 (user) 1272 in 6/41 · bunny-vol1 passage 19 (user) 1252 in 18/41 · item jab-carries-the-feeling (system) 195 in 23/41 · brief ch01/s05 (user) 1052 in 5/41 · bunny-vol1 passage 21 (user) 1226 in 12/41 · item jab-then-cut-away (system) 183 in 17/41 · brief ch01/s06 (user) 1512 in 10/41 · bunny-vol1 passage 35 (user) 1246 in 7/41 · bunny-vol1 passage 39 (user) 1238 in 15/41 · item explanation-after-the-reply (system) 188 in 12/41 · bunny-vol1 passage 12 (user) 896 in 8/41 · bunny-vol1 passage 14 (user) 1286 in 8/41 · bunny-vol1 passage 22 (user) 1261 in 3/41 · bunny-vol1 passage 26 (user) 1279 in 8/41 · brief ch01/s07 (user) 1255 in 5/41 · item plain-beat-no-gloss (system) 210 in 2/41. Left out: where the story stands ×4
- **evaluator**: prompts/evaluator.md (system) 520 · bunny-vol1 passage 1 (system) 1260 in 1/12 · bunny-vol1 passage 2 (system) 1293 in 1/12 · bunny-vol1 passage 5 (system) 1335 in 1/12 · bunny-vol1 passage 20 (system) 1279 in 1/12 · bunny-vol1 passage 25 (system) 1294 in 2/12 · writing rules of works/kaede-stage-d-run-3 (user) 568 · brief ch01/s01 (user) 862 in 1/12 · the take of ch01/s01 (user) 2004 in 1/12 · task (user) 400 · bunny-vol1 passage 3 (system) 1315 in 1/12 · bunny-vol1 passage 4 (system) 1267 in 1/12 · bunny-vol1 passage 6 (system) 1275 in 4/12 · bunny-vol1 passage 32 (system) 1287 in 7/12 · earlier optimize commits (user) 313 in 11/12 · brief ch01/s02 (user) 1125 in 1/12 · the take of ch01/s02 (user) 2508 in 1/12 · bunny-vol1 passage 10 (system) 1278 in 6/12 · bunny-vol1 passage 15 (system) 1278 in 3/12 · bunny-vol1 passage 40 (system) 1320 in 5/12 · brief ch01/s03 (user) 1168 in 3/12 · the take of ch01/s03 (user) 1982 in 3/12 · your last answer (user) 710 in 5/12 · bunny-vol1 passage 11 (system) 1269 in 5/12 · bunny-vol1 passage 13 (system) 1272 in 1/12 · bunny-vol1 passage 18 (system) 1280 in 4/12 · bunny-vol1 passage 19 (system) 1251 in 5/12 · brief ch01/s04 (user) 926 in 1/12 · the take of ch01/s04 (user) 2689 in 1/12 · bunny-vol1 passage 21 (system) 1226 in 4/12 · brief ch01/s05 (user) 1052 in 3/12 · the take of ch01/s05 (user) 2055 in 3/12 · bunny-vol1 passage 35 (system) 1246 in 1/12 · bunny-vol1 passage 39 (system) 1238 in 3/12 · brief ch01/s06 (user) 1512 in 1/12 · the take of ch01/s06 (user) 1822 in 1/12 · bunny-vol1 passage 12 (system) 896 in 2/12 · bunny-vol1 passage 14 (system) 1286 in 2/12 · bunny-vol1 passage 26 (system) 1279 in 2/12 · brief ch01/s07 (user) 1255 in 2/12 · the take of ch01/s07 (user) 1840 in 2/12. Left out: earlier optimize commits ×1
- **comparer**: prompts/comparer.md (system) 165 · bunny-vol1 passage 1 (system) 1260 in 2/14 · bunny-vol1 passage 2 (system) 1293 in 2/14 · bunny-vol1 passage 5 (system) 1335 in 2/14 · bunny-vol1 passage 20 (system) 1279 in 2/14 · bunny-vol1 passage 25 (system) 1294 in 4/14 · version A (user) 2065 · version B (user) 2065 · task (user) 49 · bunny-vol1 passage 3 (system) 1315 in 2/14 · bunny-vol1 passage 4 (system) 1267 in 2/14 · bunny-vol1 passage 6 (system) 1275 in 4/14 · bunny-vol1 passage 32 (system) 1287 in 8/14 · bunny-vol1 passage 10 (system) 1278 in 4/14 · bunny-vol1 passage 15 (system) 1278 in 2/14 · bunny-vol1 passage 40 (system) 1320 in 4/14 · bunny-vol1 passage 11 (system) 1270 in 6/14 · bunny-vol1 passage 13 (system) 1272 in 2/14 · bunny-vol1 passage 18 (system) 1279 in 4/14 · bunny-vol1 passage 19 (system) 1251 in 6/14 · bunny-vol1 passage 21 (system) 1226 in 4/14 · bunny-vol1 passage 35 (system) 1246 in 2/14 · bunny-vol1 passage 39 (system) 1238 in 4/14 · bunny-vol1 passage 12 (system) 896 in 2/14 · bunny-vol1 passage 14 (system) 1286 in 2/14 · bunny-vol1 passage 26 (system) 1279 in 2/14
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 357 · state/characters/sakuta-azusagawa.md (user) 586 · state/characters/mai-sakurajima.md (user) 619 · state/characters/kaede-azusagawa.md (user) 433 · state/world/shonandai-library.md (user) 247 in 2/9 · state/world/azusagawa-apartment.md (user) 223 · state/world/mai-apartment.md (user) 149 · state/world/minegahara-high.md (user) 210 in 7/9 · state/threads.md (user) 176 · brief ch01/s01 (user) 862 in 1/9 · manuscript/ch01/s01.md (user) 2004 in 1/9 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 429 in 6/9 · state/world/fujisawa-station.md (user) 244 in 1/9 · state/world/shichirigahama-station.md (user) 192 in 4/9 · state/timeline.md (user) 236 in 8/9 · brief ch01/s02 (user) 1125 in 1/9 · manuscript/ch01/s02.md (user) 2594 in 1/9 · brief ch01/s03 (user) 1168 in 2/9 · manuscript/ch01/s03.md (user) 2158 in 2/9 · brief ch01/s04 (user) 926 in 1/9 · manuscript/ch01/s04.md (user) 2006 in 1/9 · brief ch01/s05 (user) 1052 in 1/9 · manuscript/ch01/s05.md (user) 1951 in 1/9 · brief ch01/s06 (user) 1512 in 2/9 · manuscript/ch01/s06.md (user) 1645 in 2/9 · brief ch01/s07 (user) 1255 in 1/9 · manuscript/ch01/s07.md (user) 1716 in 1/9

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 11, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 7, search_story 0, write_brief 8, search_reference 0 | 0 of 7 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 2, write_state 54, flag 6, append_timeline 9, search_reference 0 | 0 of 9 |

## Retries

The same call made again straight after (a rejected answer or a failed check), 14 time(s):

- evaluator · ch01/s03 · optimize take 1
- evaluator · ch01/s03 · optimize take 1
- writer · ch01/s03 · take 3 · part 2/2
- writer · ch01/s04 · take 1 · part 2/2
- writer · ch01/s04 · take 2 · part 1/2
- writer · ch01/s05 · take 1 · part 2/2
- evaluator · ch01/s05 · optimize take 1
- evaluator · ch01/s05 · optimize take 1
- writer · ch01/s06 · take 1 · part 1/2
- writer · ch01/s06 · take 2 · part 1/2
- writer · ch01/s06 · take 2 · part 2/2
- writer · ch01/s06 · take 3 · part 2/2
- writer · ch01/s07 · take 1 · part 1/2
- evaluator · ch01/s07 · optimize take 1

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 685 | 0.81 | 63 | 11 | 0% |
| ch01/s01 · take 1 · part 2/2 | 847 | 690 | 0.81 | 30 | 8 | 27% |
| ch01/s01 · take 2 · part 1/2 | 847 | 746 | 0.88 | 71 | 13 | 0% |
| ch01/s01 · take 2 · part 2/2 | 847 | 613 | 0.72 | 19 | 10 | 29% |
| ch01/s02 · take 1 · part 1/2 | 847 | 889 | 1.05 | 24 | 10 | 56% |
| ch01/s02 · take 1 · part 2/2 | 847 | 763 | 0.90 | 23 | 6 | 50% |
| ch01/s02 · take 2 · part 1/2 | 847 | 979 | 1.16 | 9 | 6 | 58% |
| ch01/s02 · take 2 · part 2/2 | 847 | 746 | 0.88 | 16 | 6 | 53% |
| ch01/s03 · take 1 · part 1/2 | 847 | 632 | 0.75 | 7 | 7 | 69% |
| ch01/s03 · take 1 · part 2/2 | 847 | 681 | 0.80 | 7 | 5 | 77% |
| ch01/s03 · take 2 · part 1/2 | 847 | 824 | 0.97 | 14 | 6 | 48% |
| ch01/s03 · take 2 · part 2/2 | 847 | 619 | 0.73 | 11 | 5 | 62% |
| ch01/s03 · take 3 · part 1/2 | 847 | 708 | 0.84 | 15 | 6 | 50% |
| ch01/s03 · take 3 · part 2/2 | 847 | 725 | 0.86 | 7 | 6 | 71% |
| ch01/s03 · take 3 · part 2/2 | 847 | 712 | 0.84 | 7 | 5 | 78% |
| ch01/s04 · take 1 · part 1/2 | 847 | 1287 | 1.52 | 8 | 5 | 62% |
| ch01/s04 · take 1 · part 2/2 | 847 | 833 | 0.98 | 7 | 5 | 69% |
| ch01/s04 · take 1 · part 2/2 | 847 | 541 | 0.64 | 9 | 7 | 66% |
| ch01/s04 · take 2 · part 1/2 | 847 | 871 | 1.03 | 6 | 5 | 69% |
| ch01/s04 · take 2 · part 1/2 | 847 | 646 | 0.76 | 6 | 6 | 66% |
| ch01/s04 · take 2 · part 2/2 | 847 | 712 | 0.84 | 8 | 6 | 77% |
| ch01/s05 · take 1 · part 1/2 | 847 | 609 | 0.72 | 12 | 9 | 48% |
| ch01/s05 · take 1 · part 2/2 | 847 | 766 | 0.90 | 7 | 6 | 75% |
| ch01/s05 · take 1 · part 2/2 | 847 | 778 | 0.92 | 7 | 6 | 76% |
| ch01/s05 · take 2 · part 1/2 | 847 | 676 | 0.80 | 9 | 7 | 48% |
| ch01/s05 · take 2 · part 2/2 | 847 | 639 | 0.75 | 6 | 5 | 79% |
| ch01/s06 · take 1 · part 1/2 | 847 | 647 | 0.76 | 6 | 5 | 69% |
| ch01/s06 · take 1 · part 1/2 | 847 | 699 | 0.83 | 7 | 5 | 71% |
| ch01/s06 · take 1 · part 2/2 | 847 | 545 | 0.64 | 13 | 7 | 50% |
| ch01/s06 · take 2 · part 1/2 | 847 | 536 | 0.63 | 8 | 6 | 72% |
| ch01/s06 · take 2 · part 1/2 | 847 | 568 | 0.67 | 7 | 7 | 71% |
| ch01/s06 · take 2 · part 2/2 | 847 | 571 | 0.67 | 11 | 6 | 50% |
| ch01/s06 · take 2 · part 2/2 | 847 | 502 | 0.59 | 11 | 7 | 53% |
| ch01/s06 · take 3 · part 1/2 | 847 | 611 | 0.72 | 9 | 6 | 63% |
| ch01/s06 · take 3 · part 2/2 | 847 | 622 | 0.73 | 6 | 5 | 65% |
| ch01/s06 · take 3 · part 2/2 | 847 | 517 | 0.61 | 9 | 6 | 52% |
| ch01/s07 · take 1 · part 1/2 | 847 | 642 | 0.76 | 6 | 6 | 69% |
| ch01/s07 · take 1 · part 1/2 | 847 | 580 | 0.68 | 7 | 7 | 63% |
| ch01/s07 · take 1 · part 2/2 | 847 | 637 | 0.75 | 33 | 9 | 22% |
| ch01/s07 · take 2 · part 1/2 | 847 | 531 | 0.63 | 11 | 6 | 65% |
| ch01/s07 · take 2 · part 2/2 | 847 | 635 | 0.75 | 26 | 9 | 0% |

Median ratio of words written to target: 0.76.
