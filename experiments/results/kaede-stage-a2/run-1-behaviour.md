# works/kaede-stage-a2-run-1: behaviour

40 calls, 2026-12-14T01:06:02.103Z to 2026-12-14T01:26:38.185Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 79913 / 79913 | 15424 | 1.4 |
| planner | 7 | 0 | 6485 / 7279 | 6455 | 4.9 |
| writer | 22 | 0 | 14113 / 17726 | 2536 | 7.3 |
| record-keeper | 10 | 0 | 6734 / 7766 | 8996 | 7.5 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 846 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 198 · works/kaede-stage-a2-run-1 rules and settings (user) 82 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 643 · item minors (system) 27 · outline/book.md (user) 483 · outline/acts/act-1.md (user) 1175 · state/key-facts.md (user) 174 · state/threads.md (user) 149 · brief template (user) 340 · task (user) 614 · recent story text (user) 3360 in 6/7. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 452 · item minors (system) 27 · outline/book.md (user) 481 · state/key-facts.md (user) 176 · state/characters/mai-sakurajima.md (user) 535 · state/characters/sakuta-azusagawa.md (user) 509 · state/world/shonandai-library.md (user) 97 in 4/22 · state/world/minegahara-high.md (user) 161 in 13/22 · state/characters/kaede-azusagawa.md (user) 314 in 13/22 · state/world/azusagawa-apartment.md (user) 161 · brief ch01/s01 (user) 851 in 4/22 · bunny-vol1 passage 1 (user) 1260 in 2/22 · bunny-vol1 passage 2 (user) 1292 in 2/22 · bunny-vol1 passage 3 (user) 1315 in 6/22 · bunny-vol1 passage 4 (user) 1268 in 6/22 · bunny-vol1 passage 6 (user) 1275 in 10/22 · task (user) 145 · this scene so far (user) 1163 in 12/22 · why the last take of this scene was sent back (user) 116 in 6/22 · bunny-vol1 passage 8 (user) 1260 in 4/22 · bunny-vol1 passage 15 (user) 1278 in 6/22 · state/characters/yuuma-kunimi.md (user) 272 in 6/22 · state/world/enoden-line.md (user) 142 in 10/22 · state/world/shichirigahama-station.md (user) 112 in 10/22 · recent story text (user) 3282 in 18/22 · brief ch01/s02 (user) 1052 in 4/22 · bunny-vol1 passage 25 (user) 1294 in 2/22 · bunny-vol1 passage 32 (user) 1287 in 9/22 · bunny-vol1 passage 7 (user) 1297 in 5/22 · bunny-vol1 passage 40 (user) 1320 in 7/22 · brief ch01/s03 (user) 1202 in 2/22 · bunny-vol1 passage 13 (user) 1272 in 2/22 · bunny-vol1 passage 18 (user) 1277 in 5/22 · brief ch01/s04 (user) 1111 in 3/22 · bunny-vol1 passage 10 (user) 1275 in 5/22 · bunny-vol1 passage 20 (user) 1279 in 3/22 · your last answer (user) 1383 in 2/22 · brief ch01/s05 (user) 1138 in 2/22 · bunny-vol1 passage 19 (user) 1250 in 2/22 · bunny-vol1 passage 21 (user) 1227 in 7/22 · bunny-vol1 passage 35 (user) 1246 in 4/22 · brief ch01/s06 (user) 1139 in 4/22 · bunny-vol1 passage 11 (user) 1268 in 2/22 · bunny-vol1 passage 14 (user) 1286 in 7/22 · bunny-vol1 passage 39 (user) 1238 in 4/22 · bunny-vol1 passage 12 (user) 896 in 5/22 · bunny-vol1 passage 26 (user) 1279 in 5/22 · bunny-vol1 passage 29 (user) 1275 in 5/22 · brief ch01/s07 (user) 1153 in 3/22. Left out: recent story text ×4
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 177 · state/characters/mai-sakurajima.md (user) 528 · state/characters/sakuta-azusagawa.md (user) 505 · state/world/shonandai-library.md (user) 98 in 2/10 · state/world/minegahara-high.md (user) 160 in 6/10 · state/characters/kaede-azusagawa.md (user) 311 in 6/10 · state/world/azusagawa-apartment.md (user) 161 · state/threads.md (user) 137 · brief ch01/s01 (user) 851 in 2/10 · manuscript/ch01/s01.md (user) 2238 in 2/10 · task (user) 41 · state/characters/yuuma-kunimi.md (user) 273 in 3/10 · state/world/enoden-line.md (user) 143 in 5/10 · state/world/shichirigahama-station.md (user) 111 in 4/10 · state/timeline.md (user) 246 in 8/10 · brief ch01/s02 (user) 1052 in 2/10 · manuscript/ch01/s02.md (user) 2421 in 2/10 · brief ch01/s03 (user) 1202 in 1/10 · manuscript/ch01/s03.md (user) 2556 in 1/10 · brief ch01/s04 (user) 1111 in 1/10 · manuscript/ch01/s04.md (user) 2294 in 1/10 · brief ch01/s05 (user) 1138 in 1/10 · manuscript/ch01/s05.md (user) 2890 in 1/10 · brief ch01/s06 (user) 1139 in 2/10 · manuscript/ch01/s06.md (user) 2699 in 2/10 · brief ch01/s07 (user) 1153 in 1/10 · manuscript/ch01/s07.md (user) 2343 in 1/10

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 10, write_outline 3, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 20, search_story 0, write_brief 10, search_reference 0 | 0 of 7 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 2, write_state 45, flag 7, append_timeline 10, search_reference 2 | 0 of 10 |

Reference lookups:

- record-keeper · ch01/s01 · state: search_reference {"pattern":"Sakurajima|Azusagawa"}
- record-keeper · ch01/s02 · state: search_reference {"pattern":"Shichirigahama|Koshigoe"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 2 time(s):

- writer · ch01/s04 · take 1 · part 2/2
- writer · ch01/s07 · take 1 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 652 | 0.77 | 37 | 20 | 7% |
| ch01/s01 · take 1 · part 2/2 | 847 | 870 | 1.03 | 13 | 8 | 26% |
| ch01/s01 · take 2 · part 1/2 | 847 | 739 | 0.87 | 63 | 14 | 0% |
| ch01/s01 · take 2 · part 2/2 | 847 | 783 | 0.92 | 29 | 9 | 27% |
| ch01/s02 · take 1 · part 1/2 | 847 | 832 | 0.98 | 25 | 7 | 71% |
| ch01/s02 · take 1 · part 2/2 | 847 | 842 | 0.99 | 21 | 7 | 63% |
| ch01/s02 · take 2 · part 1/2 | 847 | 677 | 0.80 | 23 | 6 | 71% |
| ch01/s02 · take 2 · part 2/2 | 847 | 890 | 1.05 | 9 | 6 | 71% |
| ch01/s03 · take 1 · part 1/2 | 847 | 799 | 0.94 | 17 | 9 | 39% |
| ch01/s03 · take 1 · part 2/2 | 847 | 964 | 1.14 | 18 | 8 | 48% |
| ch01/s04 · take 1 · part 1/2 | 847 | 695 | 0.82 | 23 | 9 | 43% |
| ch01/s04 · take 1 · part 2/2 | 847 | 944 | 1.11 | 31 | 9 | 30% |
| ch01/s04 · take 1 · part 2/2 | 847 | 914 | 1.08 | 35 | 9 | 24% |
| ch01/s05 · take 1 · part 1/2 | 847 | 884 | 1.04 | 7 | 7 | 66% |
| ch01/s05 · take 1 · part 2/2 | 847 | 1115 | 1.32 | 10 | 7 | 51% |
| ch01/s06 · take 1 · part 1/2 | 847 | 1030 | 1.22 | 17 | 6 | 62% |
| ch01/s06 · take 1 · part 2/2 | 847 | 868 | 1.02 | 11 | 7 | 76% |
| ch01/s06 · take 2 · part 1/2 | 847 | 980 | 1.16 | 24 | 7 | 67% |
| ch01/s06 · take 2 · part 2/2 | 847 | 868 | 1.02 | 8 | 6 | 74% |
| ch01/s07 · take 1 · part 1/2 | 847 | 755 | 0.89 | 23 | 9 | 33% |
| ch01/s07 · take 1 · part 2/2 | 847 | 1003 | 1.18 | 12 | 7 | 63% |
| ch01/s07 · take 1 · part 2/2 | 847 | 890 | 1.05 | 12 | 8 | 59% |

Median ratio of words written to target: 1.03.
