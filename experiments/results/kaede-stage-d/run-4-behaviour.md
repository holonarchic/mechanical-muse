# kaede-stage-d, run 4: behaviour

74 calls, 2026-12-26T15:54:46.153Z to 2026-12-26T23:04:56.032Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 80014 / 80014 | 24108 | 2.2 |
| planner | 6 | 1 (error: 6720s deadline reached) | 7121 / 8148 | 5118 | 3.1 |
| writer | 37 | 0 | 12076 / 13402 | 2542 | 10.8 |
| evaluator | 11 | 0 | 10109 / 13150 | 1102 | 1.6 |
| comparer | 10 | 0 | 11156 / 11999 | 176 | 0.8 |
| record-keeper | 9 | 1 (error: EPERM, Permission denied: 'C:\Use) | 6822 / 7678 | 10315 | 411.5 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 920 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 220 · works/kaede-stage-d-run-4 rules and settings (user) 87 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 572 · outline/acts/act-1.md (user) 1473 · state/key-facts.md (user) 378 · state/threads.md (user) 285 · brief template (user) 340 · task (user) 615 · recent story text (user) 3319 in 5/6. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 473 · item minors (system) 27 · outline/book.md (user) 570 · state/key-facts.md (user) 380 · state/characters/mai-sakurajima.md (user) 611 · state/characters/sakuta-azusagawa.md (user) 660 · state/world/fujisawa-station.md (user) 171 in 6/37 · state/world/minegahara-high.md (user) 153 in 13/37 · state/world/azusagawa-apartment.md (user) 182 · state/world/sakurajima-apartment.md (user) 128 in 27/37 · brief ch01/s01 (user) 948 in 6/37 · bunny-vol1 passage 2 (user) 1293 in 4/37 · bunny-vol1 passage 4 (user) 1268 in 11/37 · bunny-vol1 passage 7 (user) 1298 in 16/37 · bunny-vol1 passage 8 (user) 1261 in 19/37 · bunny-vol1 passage 20 (user) 1279 in 4/37 · bunny-vol1 passage 25 (user) 1294 in 6/37 · task (user) 167 · where this scene stands (user) 126 in 19/37 · item reflection-one-line-after-dialogue (system) 153 in 35/37 · item gesture-over-named-feeling (system) 116 in 35/37 · why the last take of this scene was sent back (user) 88 in 11/37 · bunny-vol1 passage 9 (user) 1272 in 2/37 · bunny-vol1 passage 15 (user) 1278 in 10/37 · bunny-vol1 passage 32 (user) 1287 in 2/37 · state/characters/yuuma-kunimi.md (user) 325 in 13/37 · where the story stands (user) 112 in 31/37 · brief ch01/s02 (user) 1104 in 7/37 · bunny-vol1 passage 3 (user) 1315 in 5/37 · bunny-vol1 passage 5 (user) 1330 in 7/37 · bunny-vol1 passage 6 (user) 1275 in 13/37 · your last answer (user) 1071 in 9/37 · bunny-vol1 passage 13 (user) 1272 in 8/37 · state/characters/kaede-azusagawa.md (user) 410 in 24/37 · state/world/family-restaurant.md (user) 123 in 6/37 · brief ch01/s03 (user) 1111 in 6/37 · brief ch01/s04 (user) 910 in 10/37 · bunny-vol1 passage 10 (user) 1275 in 10/37 · bunny-vol1 passage 11 (user) 1271 in 10/37 · bunny-vol1 passage 18 (user) 1279 in 15/37 · bunny-vol1 passage 19 (user) 1251 in 18/37 · item clipped-banter-with-a-sting (system) 219 in 15/37 · bunny-vol1 passage 21 (user) 1226 in 12/37 · brief ch01/s05 (user) 1266 in 8/37 · bunny-vol1 passage 16 (user) 1261 in 5/37 · bunny-vol1 passage 17 (user) 1302 in 8/37 · bunny-vol1 passage 22 (user) 1261 in 3/37 · bunny-vol1 passage 26 (user) 1279 in 3/37. Left out: where the story stands ×6
- **evaluator**: prompts/evaluator.md (system) 639 · bunny-vol1 passage 2 (system) 1293 in 3/11 · bunny-vol1 passage 4 (system) 1268 in 5/11 · bunny-vol1 passage 7 (system) 1298 in 7/11 · bunny-vol1 passage 8 (system) 1261 in 7/11 · bunny-vol1 passage 20 (system) 1279 in 3/11 · bunny-vol1 passage 25 (system) 1294 in 3/11 · task (user) 294 · what the author does, described from the passages before the take was read (user) 658 in 6/11 · writing rules of works/kaede-stage-d-run-4 (user) 335 in 6/11 · brief ch01/s01 (user) 948 in 2/11 · the take of ch01/s01 (user) 2224 in 2/11 · your last answer (user) 518 in 1/11 · bunny-vol1 passage 3 (system) 1315 in 2/11 · bunny-vol1 passage 5 (system) 1330 in 2/11 · bunny-vol1 passage 6 (system) 1275 in 4/11 · earlier optimize commits (user) 305 in 4/11 · brief ch01/s02 (user) 1104 in 1/11 · the take of ch01/s02 (user) 1885 in 1/11 · bunny-vol1 passage 13 (system) 1272 in 2/11 · bunny-vol1 passage 15 (system) 1278 in 2/11 · brief ch01/s03 (user) 1111 in 1/11 · the take of ch01/s03 (user) 2101 in 1/11 · bunny-vol1 passage 10 (system) 1275 in 2/11 · bunny-vol1 passage 11 (system) 1273 in 2/11 · bunny-vol1 passage 18 (system) 1279 in 4/11 · bunny-vol1 passage 19 (system) 1250 in 4/11 · brief ch01/s04 (user) 910 in 1/11 · the take of ch01/s04 (user) 2653 in 1/11 · bunny-vol1 passage 16 (system) 1261 in 2/11 · bunny-vol1 passage 17 (system) 1302 in 2/11 · bunny-vol1 passage 21 (system) 1226 in 2/11 · brief ch01/s05 (user) 1266 in 1/11 · the take of ch01/s05 (user) 1741 in 1/11. Left out: earlier optimize commits ×2
- **comparer**: prompts/comparer.md (system) 165 · bunny-vol1 passage 2 (system) 1293 in 2/10 · bunny-vol1 passage 4 (system) 1268 in 4/10 · bunny-vol1 passage 7 (system) 1298 in 6/10 · bunny-vol1 passage 8 (system) 1261 in 6/10 · bunny-vol1 passage 20 (system) 1279 in 2/10 · bunny-vol1 passage 25 (system) 1294 in 2/10 · version A (user) 2150 · version B (user) 2150 · task (user) 49 · bunny-vol1 passage 3 (system) 1315 in 2/10 · bunny-vol1 passage 5 (system) 1330 in 2/10 · bunny-vol1 passage 6 (system) 1275 in 4/10 · bunny-vol1 passage 13 (system) 1272 in 2/10 · bunny-vol1 passage 15 (system) 1278 in 2/10 · bunny-vol1 passage 10 (system) 1275 in 2/10 · bunny-vol1 passage 11 (system) 1273 in 2/10 · bunny-vol1 passage 18 (system) 1279 in 4/10 · bunny-vol1 passage 19 (system) 1250 in 4/10 · bunny-vol1 passage 16 (system) 1261 in 2/10 · bunny-vol1 passage 17 (system) 1302 in 2/10 · bunny-vol1 passage 21 (system) 1226 in 2/10
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 381 · state/characters/mai-sakurajima.md (user) 594 · state/characters/sakuta-azusagawa.md (user) 643 · state/world/fujisawa-station.md (user) 172 in 2/9 · state/world/minegahara-high.md (user) 153 in 4/9 · state/world/azusagawa-apartment.md (user) 183 · state/world/sakurajima-apartment.md (user) 129 in 7/9 · state/threads.md (user) 256 · brief ch01/s01 (user) 948 in 2/9 · manuscript/ch01/s01.md (user) 1930 in 2/9 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 311 in 3/9 · state/timeline.md (user) 194 in 7/9 · brief ch01/s02 (user) 1104 in 2/9 · manuscript/ch01/s02.md (user) 1948 in 2/9 · state/characters/kaede-azusagawa.md (user) 417 in 5/9 · state/world/family-restaurant.md (user) 123 in 1/9 · brief ch01/s03 (user) 1111 in 1/9 · manuscript/ch01/s03.md (user) 2281 in 1/9 · brief ch01/s04 (user) 910 in 2/9 · manuscript/ch01/s04.md (user) 2182 in 2/9 · brief ch01/s05 (user) 1266 in 2/9 · manuscript/ch01/s05.md (user) 1864 in 2/9

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 11, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 5, search_story 1, write_brief 9, search_reference 0 | 1 of 6 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 2, write_state 38, flag 5, append_timeline 8, search_reference 0 | 1 of 9 |

Reference lookups:

- planner · ch01/s03 · brief: search_story {"pattern":"bad edit|handling it|knows her would|walk me to class","folder":"manuscript"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 10 time(s):

- evaluator · ch01/s01 · optimize take 1
- writer · ch01/s02 · take 1 · part 1/2
- writer · ch01/s03 · take 2 · part 1/2
- writer · ch01/s03 · take 2 · part 2/2
- writer · ch01/s04 · take 1 · part 2/2
- writer · ch01/s04 · take 2 · part 2/2
- writer · ch01/s04 · take 3 · part 1/2
- writer · ch01/s04 · take 3 · part 2/2
- writer · ch01/s05 · take 2 · part 2/2
- writer · ch01/s05 · take 3 · part 1/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 749 | 0.88 | 8 | 7 | 48% |
| ch01/s01 · take 1 · part 2/2 | 847 | 758 | 0.89 | 18 | 7 | 48% |
| ch01/s01 · take 2 · part 1/2 | 847 | 594 | 0.70 | 24 | 11 | 37% |
| ch01/s01 · take 2 · part 2/2 | 847 | 682 | 0.81 | 9 | 6 | 68% |
| ch01/s01 · take 3 · part 1/2 | 847 | 656 | 0.77 | 14 | 8 | 52% |
| ch01/s01 · take 3 · part 2/2 | 847 | 682 | 0.81 | 14 | 7 | 62% |
| ch01/s02 · take 1 · part 1/2 | 847 | 604 | 0.71 | 23 | 8 | 58% |
| ch01/s02 · take 1 · part 1/2 | 847 | 598 | 0.71 | 19 | 8 | 56% |
| ch01/s02 · take 1 · part 2/2 | 847 | 672 | 0.79 | 21 | 10 | 26% |
| ch01/s02 · take 2 · part 1/2 | 847 | 795 | 0.94 | 30 | 7 | 43% |
| ch01/s02 · take 2 · part 2/2 | 847 | 701 | 0.83 | 35 | 10 | 9% |
| ch01/s02 · take 3 · part 1/2 | 847 | 642 | 0.76 | 22 | 7 | 67% |
| ch01/s02 · take 3 · part 2/2 | 847 | 716 | 0.85 | 25 | 12 | 9% |
| ch01/s03 · take 1 · part 1/2 | 847 | 553 | 0.65 | 12 | 6 | 42% |
| ch01/s03 · take 1 · part 2/2 | 847 | 875 | 1.03 | 21 | 7 | 54% |
| ch01/s03 · take 2 · part 1/2 | 847 | 721 | 0.85 | 12 | 6 | 62% |
| ch01/s03 · take 2 · part 1/2 | 847 | 710 | 0.84 | 9 | 5 | 60% |
| ch01/s03 · take 2 · part 2/2 | 847 | 818 | 0.97 | 15 | 7 | 68% |
| ch01/s03 · take 2 · part 2/2 | 847 | 825 | 0.97 | 15 | 7 | 69% |
| ch01/s04 · take 1 · part 1/2 | 847 | 1090 | 1.29 | 20 | 7 | 54% |
| ch01/s04 · take 1 · part 2/2 | 847 | 1013 | 1.20 | 13 | 6 | 71% |
| ch01/s04 · take 1 · part 2/2 | 847 | 722 | 0.85 | 25 | 6 | 65% |
| ch01/s04 · take 2 · part 1/2 | 847 | 1139 | 1.34 | 14 | 6 | 66% |
| ch01/s04 · take 2 · part 2/2 | 847 | 735 | 0.87 | 12 | 6 | 69% |
| ch01/s04 · take 2 · part 2/2 | 847 | 597 | 0.70 | 19 | 5 | 69% |
| ch01/s04 · take 3 · part 1/2 | 847 | 481 | 0.57 | 12 | 6 | 62% |
| ch01/s04 · take 3 · part 1/2 | 847 | 589 | 0.70 | 12 | 6 | 67% |
| ch01/s04 · take 3 · part 2/2 | 847 | 766 | 0.90 | 14 | 7 | 72% |
| ch01/s04 · take 3 · part 2/2 | 847 | 638 | 0.75 | 12 | 6 | 72% |
| ch01/s05 · take 1 · part 1/2 | 847 | 574 | 0.68 | 19 | 6 | 38% |
| ch01/s05 · take 1 · part 2/2 | 847 | 623 | 0.74 | 8 | 6 | 62% |
| ch01/s05 · take 2 · part 1/2 | 847 | 563 | 0.66 | 22 | 8 | 38% |
| ch01/s05 · take 2 · part 2/2 | 847 | 688 | 0.81 | 6 | 6 | 67% |
| ch01/s05 · take 2 · part 2/2 | 847 | 821 | 0.97 | 6 | 7 | 67% |
| ch01/s05 · take 3 · part 1/2 | 847 | 678 | 0.80 | 16 | 8 | 50% |
| ch01/s05 · take 3 · part 1/2 | 847 | 800 | 0.94 | 19 | 10 | 43% |
| ch01/s05 · take 3 · part 2/2 | 847 | 566 | 0.67 | 19 | 7 | 56% |

Median ratio of words written to target: 0.81.
