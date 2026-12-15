# kaede-stage-c, run 2: behaviour

51 calls, 2026-12-14T03:40:56.840Z to 2026-12-14T04:04:10.124Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 79962 / 79962 | 16349 | 1.4 |
| planner | 8 | 0 | 7316 / 9126 | 4534 | 4.0 |
| writer | 29 | 0 | 11128 / 13615 | 2168 | 8.6 |
| record-keeper | 13 | 0 | 6585 / 7441 | 9090 | 9.6 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 895 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 198 · works/kaede-stage-c-run-2 rules and settings (user) 82 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 669 · outline/acts/act-1.md (user) 1149 · state/key-facts.md (user) 406 · state/threads.md (user) 222 · brief template (user) 340 · task (user) 637 · recent story text (user) 3475 in 7/8 · your last answer (user) 1280 in 1/8. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 474 · item minors (system) 27 · outline/book.md (user) 667 · state/key-facts.md (user) 404 · state/characters/mai-sakurajima.md (user) 394 · state/characters/sakuta-azusagawa.md (user) 503 · state/characters/kaede-azusagawa.md (user) 287 in 25/29 · state/world/shonandai-library.md (user) 85 in 4/29 · state/world/azusagawa-apartment.md (user) 194 · state/world/minegahara-high.md (user) 102 in 13/29 · brief ch01/s01 (user) 845 in 4/29 · bunny-vol1 passage 1 (user) 1260 in 2/29 · bunny-vol1 passage 2 (user) 1292 in 2/29 · bunny-vol1 passage 3 (user) 1315 in 6/29 · bunny-vol1 passage 4 (user) 1268 in 6/29 · bunny-vol1 passage 6 (user) 1275 in 11/29 · task (user) 148 · where this scene stands (user) 127 in 15/29 · why the last take of this scene was sent back (user) 111 in 14/29 · bunny-vol1 passage 8 (user) 1260 in 7/29 · bunny-vol1 passage 15 (user) 1278 in 9/29 · where the story stands (user) 109 in 25/29 · brief ch01/s02 (user) 838 in 5/29 · bunny-vol1 passage 5 (user) 1330 in 7/29 · bunny-vol1 passage 13 (user) 1272 in 5/29 · your last answer (user) 1141 in 3/29 · state/characters/yuuma-kunimi.md (user) 226 in 4/29 · state/world/enoden-train.md (user) 107 in 13/29 · brief ch01/s03 (user) 944 in 4/29 · bunny-vol1 passage 32 (user) 1286 in 9/29 · bunny-vol1 passage 40 (user) 1320 in 4/29 · bunny-vol1 passage 7 (user) 1297 in 4/29 · bunny-vol1 passage 18 (user) 1277 in 4/29 · bunny-vol1 passage 20 (user) 1279 in 4/29 · bunny-vol1 passage 22 (user) 1259 in 5/29 · brief ch01/s04 (user) 970 in 5/29 · bunny-vol1 passage 19 (user) 1251 in 9/29 · bunny-vol1 passage 10 (user) 1275 in 5/29 · bunny-vol1 passage 21 (user) 1226 in 7/29 · bunny-vol1 passage 35 (user) 1246 in 5/29 · state/world/fujisawa-station.md (user) 101 in 6/29 · brief ch01/s05 (user) 1039 in 4/29 · bunny-vol1 passage 11 (user) 1268 in 6/29 · bunny-vol1 passage 25 (user) 1294 in 4/29 · bunny-vol1 passage 12 (user) 896 in 5/29 · bunny-vol1 passage 26 (user) 1279 in 5/29 · state/characters/fumika-nanjou.md (user) 243 in 2/29 · state/world/family-restaurant.md (user) 148 in 7/29 · brief ch01/s06 (user) 1110 in 2/29 · bunny-vol1 passage 34 (user) 1353 in 2/29 · brief ch01/s07 (user) 1233 in 5/29 · bunny-vol1 passage 14 (user) 1286 in 5/29 · bunny-vol1 passage 23 (user) 1265 in 5/29 · bunny-vol1 passage 29 (user) 1275 in 5/29 · bunny-vol1 passage 31 (user) 1245 in 2/29. Left out: where the story stands ×4
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 405 · state/characters/mai-sakurajima.md (user) 392 · state/characters/sakuta-azusagawa.md (user) 498 · state/characters/kaede-azusagawa.md (user) 287 in 11/13 · state/world/shonandai-library.md (user) 85 in 2/13 · state/world/azusagawa-apartment.md (user) 194 · state/world/minegahara-high.md (user) 103 in 6/13 · state/threads.md (user) 218 · brief ch01/s01 (user) 845 in 2/13 · manuscript/ch01/s01.md (user) 2414 in 2/13 · task (user) 41 · state/timeline.md (user) 215 in 11/13 · brief ch01/s02 (user) 838 in 2/13 · manuscript/ch01/s02.md (user) 2202 in 2/13 · state/characters/yuuma-kunimi.md (user) 227 in 2/13 · state/world/enoden-train.md (user) 108 in 6/13 · brief ch01/s03 (user) 944 in 2/13 · manuscript/ch01/s03.md (user) 2427 in 2/13 · brief ch01/s04 (user) 970 in 2/13 · manuscript/ch01/s04.md (user) 2105 in 2/13 · state/world/fujisawa-station.md (user) 102 in 3/13 · brief ch01/s05 (user) 1039 in 2/13 · manuscript/ch01/s05.md (user) 2276 in 2/13 · state/characters/fumika-nanjou.md (user) 244 in 1/13 · state/world/family-restaurant.md (user) 146 in 3/13 · brief ch01/s06 (user) 1110 in 1/13 · manuscript/ch01/s06.md (user) 2096 in 1/13 · brief ch01/s07 (user) 1233 in 2/13 · manuscript/ch01/s07.md (user) 2228 in 2/13

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 12, write_outline 2, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 10, search_story 0, write_brief 9, search_reference 0 | 0 of 8 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 3, write_state 56, flag 8, append_timeline 13, search_reference 3 | 0 of 13 |

Reference lookups:

- record-keeper · ch01/s01 · state: search_reference {"pattern":"Futaba|Shonandai"}
- record-keeper · ch01/s02 · state: search_reference {"pattern":"Kaede.*(hospital|app|marks)|hospital.*Kaede"}
- record-keeper · ch01/s06 · state: search_reference {"pattern":"dying cat|cat.*(drama|commercial)|Sakurajima.*(drama|commercial|cat)"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 4 time(s):

- writer · ch01/s02 · take 2 · part 2/2
- writer · ch01/s04 · take 2 · part 1/2
- planner · ch01/s06 · brief
- writer · ch01/s07 · take 1 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 927 | 1.09 | 13 | 8 | 45% |
| ch01/s01 · take 1 · part 2/2 | 847 | 745 | 0.88 | 10 | 6 | 63% |
| ch01/s01 · take 2 · part 1/2 | 847 | 840 | 0.99 | 29 | 10 | 35% |
| ch01/s01 · take 2 · part 2/2 | 847 | 761 | 0.90 | 27 | 8 | 52% |
| ch01/s02 · take 1 · part 1/2 | 847 | 701 | 0.83 | 11 | 8 | 57% |
| ch01/s02 · take 1 · part 2/2 | 847 | 641 | 0.76 | 9 | 5 | 66% |
| ch01/s02 · take 2 · part 1/2 | 847 | 776 | 0.92 | 10 | 8 | 61% |
| ch01/s02 · take 2 · part 2/2 | 847 | 758 | 0.89 | 14 | 6 | 62% |
| ch01/s02 · take 2 · part 2/2 | 847 | 855 | 1.01 | 12 | 7 | 57% |
| ch01/s03 · take 1 · part 1/2 | 847 | 828 | 0.98 | 10 | 5 | 69% |
| ch01/s03 · take 1 · part 2/2 | 847 | 873 | 1.03 | 19 | 6 | 69% |
| ch01/s03 · take 2 · part 1/2 | 847 | 718 | 0.85 | 11 | 6 | 73% |
| ch01/s03 · take 2 · part 2/2 | 847 | 771 | 0.91 | 12 | 6 | 62% |
| ch01/s04 · take 1 · part 1/2 | 847 | 644 | 0.76 | 39 | 11 | 0% |
| ch01/s04 · take 1 · part 2/2 | 847 | 786 | 0.93 | 19 | 7 | 45% |
| ch01/s04 · take 2 · part 1/2 | 847 | 696 | 0.82 | 27 | 7 | 21% |
| ch01/s04 · take 2 · part 1/2 | 847 | 703 | 0.83 | 32 | 8 | 23% |
| ch01/s04 · take 2 · part 2/2 | 847 | 707 | 0.83 | 28 | 9 | 9% |
| ch01/s05 · take 1 · part 1/2 | 847 | 688 | 0.81 | 7 | 6 | 64% |
| ch01/s05 · take 1 · part 2/2 | 847 | 801 | 0.95 | 13 | 7 | 50% |
| ch01/s05 · take 2 · part 1/2 | 847 | 764 | 0.90 | 9 | 7 | 50% |
| ch01/s05 · take 2 · part 2/2 | 847 | 829 | 0.98 | 11 | 7 | 67% |
| ch01/s06 · take 1 · part 1/2 | 847 | 715 | 0.84 | 14 | 7 | 59% |
| ch01/s06 · take 1 · part 2/2 | 847 | 690 | 0.81 | 28 | 8 | 54% |
| ch01/s07 · take 1 · part 1/2 | 847 | 686 | 0.81 | 20 | 7 | 52% |
| ch01/s07 · take 1 · part 2/2 | 847 | 828 | 0.98 | 16 | 8 | 58% |
| ch01/s07 · take 1 · part 2/2 | 847 | 864 | 1.02 | 24 | 7 | 45% |
| ch01/s07 · take 2 · part 1/2 | 847 | 690 | 0.81 | 19 | 8 | 46% |
| ch01/s07 · take 2 · part 2/2 | 847 | 843 | 1.00 | 14 | 7 | 60% |

Median ratio of words written to target: 0.9.
