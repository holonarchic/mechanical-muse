# works/kaede-stage-a2-run-2: behaviour

49 calls, 2026-12-14T01:27:11.435Z to 2026-12-14T01:49:50.697Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 79913 / 79913 | 17410 | 1.6 |
| planner | 7 | 0 | 6725 / 7560 | 5006 | 4.2 |
| writer | 29 | 0 | 14686 / 17612 | 2316 | 8.7 |
| record-keeper | 12 | 0 | 7012 / 8044 | 8641 | 8.5 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 846 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 198 · works/kaede-stage-a2-run-2 rules and settings (user) 82 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 643 · item minors (system) 27 · outline/book.md (user) 599 · outline/acts/act-1.md (user) 1225 · state/key-facts.md (user) 237 · state/threads.md (user) 143 · brief template (user) 340 · task (user) 622 · recent story text (user) 3371 in 6/7. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 452 · item minors (system) 27 · outline/book.md (user) 598 · state/key-facts.md (user) 240 · state/characters/mai-sakurajima.md (user) 546 · state/characters/sakuta-azusagawa.md (user) 568 · state/world/shonandai-library.md (user) 153 in 5/29 · state/characters/kaede-azusagawa.md (user) 382 · state/world/azusagawa-apartment.md (user) 222 · state/world/minegahara-high.md (user) 165 in 9/29 · brief ch01/s01 (user) 848 in 5/29 · bunny-vol1 passage 1 (user) 1260 in 2/29 · bunny-vol1 passage 2 (user) 1293 in 2/29 · bunny-vol1 passage 4 (user) 1268 in 7/29 · bunny-vol1 passage 6 (user) 1275 in 11/29 · bunny-vol1 passage 8 (user) 1260 in 11/29 · task (user) 156 · this scene so far (user) 1144 in 15/29 · why the last take of this scene was sent back (user) 132 in 11/29 · bunny-vol1 passage 13 (user) 1272 in 7/29 · bunny-vol1 passage 15 (user) 1278 in 9/29 · your last answer (user) 1102 in 5/29 · recent story text (user) 3371 in 24/29 · brief ch01/s02 (user) 1080 in 4/29 · bunny-vol1 passage 3 (user) 1315 in 2/29 · bunny-vol1 passage 7 (user) 1297 in 6/29 · state/world/family-restaurant.md (user) 153 in 7/29 · brief ch01/s03 (user) 1224 in 4/29 · bunny-vol1 passage 18 (user) 1278 in 8/29 · bunny-vol1 passage 10 (user) 1275 in 5/29 · bunny-vol1 passage 19 (user) 1251 in 12/29 · state/world/enoden-line.md (user) 169 in 16/29 · brief ch01/s04 (user) 868 in 4/29 · bunny-vol1 passage 11 (user) 1270 in 5/29 · bunny-vol1 passage 20 (user) 1279 in 4/29 · bunny-vol1 passage 25 (user) 1294 in 7/29 · bunny-vol1 passage 40 (user) 1320 in 4/29 · bunny-vol1 passage 21 (user) 1226 in 5/29 · state/characters/fumika-nanjou.md (user) 380 in 8/29 · state/world/fujisawa-station.md (user) 164 in 8/29 · brief ch01/s05 (user) 1141 in 3/29 · bunny-vol1 passage 32 (user) 1287 in 8/29 · bunny-vol1 passage 35 (user) 1246 in 3/29 · brief ch01/s06 (user) 1151 in 5/29 · bunny-vol1 passage 22 (user) 1261 in 9/29 · bunny-vol1 passage 23 (user) 1265 in 6/29 · bunny-vol1 passage 26 (user) 1279 in 6/29 · brief ch01/s07 (user) 1233 in 4/29 · bunny-vol1 passage 29 (user) 1275 in 4/29 · bunny-vol1 passage 39 (user) 1238 in 4/29. Left out: recent story text ×5
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 240 · state/characters/mai-sakurajima.md (user) 532 · state/characters/sakuta-azusagawa.md (user) 565 · state/world/shonandai-library.md (user) 154 in 2/12 · state/characters/kaede-azusagawa.md (user) 376 · state/world/azusagawa-apartment.md (user) 220 · state/world/minegahara-high.md (user) 167 in 4/12 · state/threads.md (user) 135 · brief ch01/s01 (user) 848 in 2/12 · manuscript/ch01/s01.md (user) 2192 in 2/12 · task (user) 41 · state/timeline.md (user) 244 in 10/12 · brief ch01/s02 (user) 1080 in 2/12 · manuscript/ch01/s02.md (user) 2299 in 2/12 · state/world/family-restaurant.md (user) 153 in 3/12 · brief ch01/s03 (user) 1224 in 2/12 · manuscript/ch01/s03.md (user) 2383 in 2/12 · state/world/enoden-line.md (user) 170 in 6/12 · brief ch01/s04 (user) 868 in 2/12 · manuscript/ch01/s04.md (user) 2583 in 2/12 · state/characters/fumika-nanjou.md (user) 387 in 3/12 · state/world/fujisawa-station.md (user) 164 in 3/12 · brief ch01/s05 (user) 1141 in 1/12 · manuscript/ch01/s05.md (user) 2303 in 1/12 · brief ch01/s06 (user) 1151 in 2/12 · manuscript/ch01/s06.md (user) 2434 in 2/12 · brief ch01/s07 (user) 1233 in 1/12 · manuscript/ch01/s07.md (user) 2184 in 1/12

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 11, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 15, search_story 0, write_brief 7, search_reference 0 | 0 of 7 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 2, write_state 46, flag 9, append_timeline 13, search_reference 0 | 0 of 12 |

## Retries

The same call made again straight after (a rejected answer or a failed check), 5 time(s):

- writer · ch01/s01 · take 2 · part 1/2
- writer · ch01/s05 · take 1 · part 2/2
- writer · ch01/s06 · take 1 · part 2/2
- writer · ch01/s07 · take 1 · part 1/2
- writer · ch01/s07 · take 1 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 818 | 0.97 | 60 | 14 | 0% |
| ch01/s01 · take 1 · part 2/2 | 847 | 769 | 0.91 | 37 | 9 | 32% |
| ch01/s01 · take 2 · part 1/2 | 847 | 455 | 0.54 | 44 | 13 | 0% |
| ch01/s01 · take 2 · part 1/2 | 847 | 622 | 0.73 | 47 | 15 | 0% |
| ch01/s01 · take 2 · part 2/2 | 847 | 786 | 0.93 | 29 | 7 | 37% |
| ch01/s02 · take 1 · part 1/2 | 847 | 906 | 1.07 | 28 | 9 | 44% |
| ch01/s02 · take 1 · part 2/2 | 847 | 696 | 0.82 | 13 | 7 | 56% |
| ch01/s02 · take 2 · part 1/2 | 847 | 662 | 0.78 | 67 | 12 | 0% |
| ch01/s02 · take 2 · part 2/2 | 847 | 877 | 1.04 | 36 | 8 | 41% |
| ch01/s03 · take 1 · part 1/2 | 847 | 968 | 1.14 | 23 | 7 | 61% |
| ch01/s03 · take 1 · part 2/2 | 847 | 742 | 0.88 | 27 | 7 | 63% |
| ch01/s03 · take 2 · part 1/2 | 847 | 839 | 0.99 | 26 | 10 | 44% |
| ch01/s03 · take 2 · part 2/2 | 847 | 716 | 0.85 | 34 | 7 | 59% |
| ch01/s04 · take 1 · part 1/2 | 847 | 855 | 1.01 | 29 | 10 | 32% |
| ch01/s04 · take 1 · part 2/2 | 847 | 1033 | 1.22 | 17 | 7 | 44% |
| ch01/s04 · take 2 · part 1/2 | 847 | 734 | 0.87 | 35 | 9 | 29% |
| ch01/s04 · take 2 · part 2/2 | 847 | 947 | 1.12 | 19 | 8 | 48% |
| ch01/s05 · take 1 · part 1/2 | 847 | 669 | 0.79 | 23 | 9 | 50% |
| ch01/s05 · take 1 · part 2/2 | 847 | 883 | 1.04 | 24 | 8 | 58% |
| ch01/s05 · take 1 · part 2/2 | 847 | 893 | 1.05 | 25 | 8 | 58% |
| ch01/s06 · take 1 · part 1/2 | 847 | 817 | 0.96 | 19 | 7 | 55% |
| ch01/s06 · take 1 · part 2/2 | 847 | 831 | 0.98 | 22 | 8 | 58% |
| ch01/s06 · take 1 · part 2/2 | 847 | 820 | 0.97 | 21 | 8 | 58% |
| ch01/s06 · take 2 · part 1/2 | 847 | 778 | 0.92 | 18 | 6 | 61% |
| ch01/s06 · take 2 · part 2/2 | 847 | 894 | 1.06 | 20 | 7 | 52% |
| ch01/s07 · take 1 · part 1/2 | 847 | 796 | 0.94 | 12 | 7 | 63% |
| ch01/s07 · take 1 · part 1/2 | 847 | 743 | 0.88 | 12 | 7 | 63% |
| ch01/s07 · take 1 · part 2/2 | 847 | 790 | 0.93 | 19 | 8 | 32% |
| ch01/s07 · take 1 · part 2/2 | 847 | 751 | 0.89 | 21 | 7 | 31% |

Median ratio of words written to target: 0.94.
