# works/kaede-stage-b-run-1: behaviour

32 calls, 2026-12-14T02:15:03.509Z to 2026-12-14T02:31:03.653Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 79966 / 79966 | 38563 | 3.3 |
| planner | 8 | 0 | 7349 / 8931 | 4499 | 4.1 |
| writer | 16 | 0 | 15283 / 18754 | 2169 | 4.7 |
| record-keeper | 7 | 0 | 7114 / 8087 | 9549 | 5.3 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 895 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 198 · works/kaede-stage-b-run-1 rules and settings (user) 86 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 643 · item minors (system) 27 · outline/book.md (user) 675 · outline/acts/act-1.md (user) 1435 · state/key-facts.md (user) 346 · state/threads.md (user) 174 · brief template (user) 340 · task (user) 629 · recent story text (user) 3379 in 7/8 · your last answer (user) 986 in 1/8. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 452 · item minors (system) 27 · item minors-never-sexualized (system) 80 · outline/book.md (user) 674 · state/key-facts.md (user) 351 · state/characters/mai-sakurajima.md (user) 589 · state/characters/sakuta-azusagawa.md (user) 563 · state/world/shonandai-library.md (user) 143 in 2/16 · state/characters/kaede-azusagawa.md (user) 359 in 11/16 · state/world/azusagawa-apartment.md (user) 259 · state/world/sakurajima-apartment.md (user) 131 · brief ch01/s01 (user) 802 in 2/16 · bunny-vol1 passage 1 (user) 1260 in 2/16 · bunny-vol1 passage 2 (user) 1292 in 2/16 · bunny-vol1 passage 3 (user) 1315 in 4/16 · bunny-vol1 passage 4 (user) 1268 in 4/16 · bunny-vol1 passage 6 (user) 1275 in 7/16 · task (user) 152 · this scene so far (user) 1116 in 9/16 · state/characters/yuuma-kunimi.md (user) 248 in 2/16 · state/world/enoden-line.md (user) 178 in 5/16 · state/world/shichirigahama-station.md (user) 136 in 12/16 · recent story text (user) 3389 in 14/16 · brief ch01/s02 (user) 1049 in 2/16 · bunny-vol1 passage 25 (user) 1294 in 2/16 · bunny-vol1 passage 32 (user) 1287 in 4/16 · state/world/minegahara-high.md (user) 161 in 3/16 · brief ch01/s03 (user) 1114 in 3/16 · bunny-vol1 passage 7 (user) 1297 in 3/16 · bunny-vol1 passage 8 (user) 1260 in 3/16 · bunny-vol1 passage 13 (user) 1272 in 3/16 · bunny-vol1 passage 15 (user) 1278 in 6/16 · your last answer (user) 1218 in 2/16 · brief ch01/s04 (user) 1210 in 2/16 · bunny-vol1 passage 11 (user) 1271 in 4/16 · bunny-vol1 passage 18 (user) 1277 in 2/16 · bunny-vol1 passage 19 (user) 1251 in 6/16 · bunny-vol1 passage 20 (user) 1279 in 2/16 · bunny-vol1 passage 21 (user) 1226 in 4/16 · bunny-vol1 passage 40 (user) 1320 in 2/16 · brief ch01/s05 (user) 1176 in 2/16 · bunny-vol1 passage 10 (user) 1275 in 2/16 · bunny-vol1 passage 35 (user) 1246 in 2/16 · brief ch01/s06 (user) 973 in 2/16 · bunny-vol1 passage 22 (user) 1261 in 2/16 · bunny-vol1 passage 26 (user) 1279 in 5/16 · bunny-vol1 passage 29 (user) 1275 in 5/16 · brief ch01/s07 (user) 1189 in 3/16 · bunny-vol1 passage 12 (user) 896 in 3/16 · bunny-vol1 passage 14 (user) 1286 in 3/16 · bunny-vol1 passage 31 (user) 1245 in 3/16. Left out: recent story text ×2
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 346 · state/characters/mai-sakurajima.md (user) 572 · state/characters/sakuta-azusagawa.md (user) 553 · state/world/shonandai-library.md (user) 144 in 1/7 · state/characters/kaede-azusagawa.md (user) 354 in 5/7 · state/world/azusagawa-apartment.md (user) 257 · state/world/sakurajima-apartment.md (user) 125 · state/threads.md (user) 166 · brief ch01/s01 (user) 802 in 1/7 · manuscript/ch01/s01.md (user) 2053 in 1/7 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 249 in 1/7 · state/world/enoden-line.md (user) 176 in 2/7 · state/world/shichirigahama-station.md (user) 135 in 5/7 · state/timeline.md (user) 233 in 6/7 · brief ch01/s02 (user) 1049 in 1/7 · manuscript/ch01/s02.md (user) 2535 in 1/7 · state/world/minegahara-high.md (user) 162 in 1/7 · brief ch01/s03 (user) 1114 in 1/7 · manuscript/ch01/s03.md (user) 2757 in 1/7 · brief ch01/s04 (user) 1210 in 1/7 · manuscript/ch01/s04.md (user) 2390 in 1/7 · brief ch01/s05 (user) 1176 in 1/7 · manuscript/ch01/s05.md (user) 2394 in 1/7 · brief ch01/s06 (user) 973 in 1/7 · manuscript/ch01/s06.md (user) 2270 in 1/7 · brief ch01/s07 (user) 1189 in 1/7 · manuscript/ch01/s07.md (user) 2133 in 1/7

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 4, search_story 0, write_state 12, write_outline 2, propose_item 1, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 16, search_story 0, write_brief 8, search_reference 0 | 0 of 8 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 2, write_state 37, flag 0, append_timeline 7, search_reference 0 | 0 of 7 |

## Retries

The same call made again straight after (a rejected answer or a failed check), 3 time(s):

- writer · ch01/s03 · take 1 · part 2/2
- planner · ch01/s06 · brief
- writer · ch01/s07 · take 1 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 655 | 0.77 | 63 | 17 | 0% |
| ch01/s01 · take 1 · part 2/2 | 847 | 720 | 0.85 | 21 | 8 | 59% |
| ch01/s02 · take 1 · part 1/2 | 847 | 794 | 0.94 | 22 | 7 | 65% |
| ch01/s02 · take 1 · part 2/2 | 847 | 927 | 1.09 | 34 | 9 | 40% |
| ch01/s03 · take 1 · part 1/2 | 847 | 969 | 1.14 | 18 | 7 | 51% |
| ch01/s03 · take 1 · part 2/2 | 847 | 817 | 0.96 | 10 | 6 | 69% |
| ch01/s03 · take 1 · part 2/2 | 847 | 918 | 1.08 | 7 | 6 | 74% |
| ch01/s04 · take 1 · part 1/2 | 847 | 788 | 0.93 | 28 | 7 | 62% |
| ch01/s04 · take 1 · part 2/2 | 847 | 867 | 1.02 | 15 | 6 | 70% |
| ch01/s05 · take 1 · part 1/2 | 847 | 818 | 0.97 | 25 | 7 | 57% |
| ch01/s05 · take 1 · part 2/2 | 847 | 842 | 0.99 | 20 | 7 | 65% |
| ch01/s06 · take 1 · part 1/2 | 847 | 547 | 0.65 | 23 | 10 | 44% |
| ch01/s06 · take 1 · part 2/2 | 847 | 1009 | 1.19 | 18 | 7 | 51% |
| ch01/s07 · take 1 · part 1/2 | 847 | 626 | 0.74 | 17 | 9 | 38% |
| ch01/s07 · take 1 · part 2/2 | 847 | 833 | 0.98 | 6 | 5 | 62% |
| ch01/s07 · take 1 · part 2/2 | 847 | 829 | 0.98 | 6 | 5 | 62% |

Median ratio of words written to target: 0.98.
