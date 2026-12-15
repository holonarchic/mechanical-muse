# kaede-stage-c, run 1: behaviour

49 calls, 2026-12-14T03:16:42.415Z to 2026-12-14T03:40:13.507Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 79962 / 79962 | 39610 | 3.5 |
| planner | 7 | 0 | 6922 / 7791 | 5377 | 4.2 |
| writer | 30 | 0 | 11955 / 14519 | 2366 | 8.8 |
| record-keeper | 11 | 0 | 7123 / 8307 | 8614 | 7.5 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 895 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 198 · works/kaede-stage-c-run-1 rules and settings (user) 82 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 665 · item minors (system) 27 · outline/book.md (user) 476 · outline/acts/act-1.md (user) 1247 · state/key-facts.md (user) 287 · state/threads.md (user) 310 · brief template (user) 340 · task (user) 598 · recent story text (user) 3466 in 6/7. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 474 · item minors (system) 27 · item no-sexual-content (system) 76 · outline/book.md (user) 475 · state/key-facts.md (user) 298 · state/characters/mai-sakurajima.md (user) 495 · state/characters/sakuta-azusagawa.md (user) 494 · state/world/enoden-fujisawa-station.md (user) 205 in 4/30 · state/world/azusagawa-apartment.md (user) 229 · state/world/sakurajima-apartment.md (user) 166 · brief ch01/s01 (user) 895 in 4/30 · bunny-vol1 passage 1 (user) 1260 in 2/30 · bunny-vol1 passage 2 (user) 1293 in 2/30 · bunny-vol1 passage 6 (user) 1275 in 8/30 · bunny-vol1 passage 20 (user) 1279 in 10/30 · bunny-vol1 passage 25 (user) 1294 in 8/30 · task (user) 167 · where this scene stands (user) 128 in 14/30 · why the last take of this scene was sent back (user) 104 in 13/30 · bunny-vol1 passage 4 (user) 1268 in 4/30 · bunny-vol1 passage 8 (user) 1260 in 4/30 · bunny-vol1 passage 15 (user) 1278 in 8/30 · bunny-vol1 passage 32 (user) 1287 in 6/30 · state/world/minegahara-high.md (user) 229 in 20/30 · state/characters/kaede-azusagawa.md (user) 357 in 26/30 · where the story stands (user) 109 in 26/30 · brief ch01/s02 (user) 1196 in 2/30 · bunny-vol1 passage 3 (user) 1315 in 2/30 · bunny-vol1 passage 9 (user) 1274 in 2/30 · brief ch01/s03 (user) 1126 in 6/30 · bunny-vol1 passage 5 (user) 1330 in 2/30 · bunny-vol1 passage 18 (user) 1278 in 12/30 · bunny-vol1 passage 22 (user) 1256 in 6/30 · bunny-vol1 passage 7 (user) 1297 in 6/30 · bunny-vol1 passage 19 (user) 1250 in 8/30 · bunny-vol1 passage 27 (user) 1350 in 4/30 · your last answer (user) 1152 in 8/30 · brief ch01/s04 (user) 1346 in 2/30 · bunny-vol1 passage 10 (user) 1275 in 6/30 · bunny-vol1 passage 13 (user) 1272 in 2/30 · brief ch01/s05 (user) 1262 in 4/30 · brief ch01/s06 (user) 1093 in 6/30 · bunny-vol1 passage 11 (user) 1268 in 3/30 · bunny-vol1 passage 12 (user) 896 in 8/30 · bunny-vol1 passage 21 (user) 1226 in 3/30 · bunny-vol1 passage 26 (user) 1279 in 8/30 · bunny-vol1 passage 35 (user) 1246 in 3/30 · bunny-vol1 passage 39 (user) 1238 in 8/30 · bunny-vol1 passage 14 (user) 1286 in 9/30 · bunny-vol1 passage 29 (user) 1275 in 7/30 · bunny-vol1 passage 40 (user) 1319 in 9/30 · brief ch01/s07 (user) 1341 in 6/30 · bunny-vol1 passage 46 (user) 1290 in 4/30. Left out: where the story stands ×4
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 295 · state/characters/mai-sakurajima.md (user) 486 · state/characters/sakuta-azusagawa.md (user) 485 · state/world/enoden-fujisawa-station.md (user) 205 in 2/11 · state/world/azusagawa-apartment.md (user) 223 · state/world/sakurajima-apartment.md (user) 161 · state/threads.md (user) 299 · brief ch01/s01 (user) 895 in 2/11 · manuscript/ch01/s01.md (user) 2302 in 2/11 · task (user) 41 · state/world/minegahara-high.md (user) 230 in 7/11 · state/characters/kaede-azusagawa.md (user) 352 in 9/11 · state/timeline.md (user) 314 in 9/11 · brief ch01/s02 (user) 1196 in 1/11 · manuscript/ch01/s02.md (user) 2050 in 1/11 · brief ch01/s03 (user) 1126 in 2/11 · manuscript/ch01/s03.md (user) 2497 in 2/11 · brief ch01/s04 (user) 1346 in 1/11 · manuscript/ch01/s04.md (user) 2137 in 1/11 · brief ch01/s05 (user) 1262 in 1/11 · manuscript/ch01/s05.md (user) 2177 in 1/11 · brief ch01/s06 (user) 1093 in 2/11 · manuscript/ch01/s06.md (user) 2389 in 2/11 · brief ch01/s07 (user) 1341 in 2/11 · manuscript/ch01/s07.md (user) 2314 in 2/11

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 2, search_story 0, write_state 12, write_outline 2, propose_item 1, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 14, search_story 2, write_brief 9, search_reference 0 | 0 of 7 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 1, write_state 49, flag 6, append_timeline 11, search_reference 0 | 0 of 11 |

Reference lookups:

- planner · ch01/s03 · brief: search_story {"pattern":"mark|bruise|faded|fade","folder":"manuscript"}
- planner · ch01/s03 · brief: search_story {"pattern":"Kaede.*(mark|bruise|red line|fade)|(mark|bruise|red line|fade).*Kaede","folder":"manuscript"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 8 time(s):

- writer · ch01/s03 · take 2 · part 1/2
- writer · ch01/s03 · take 2 · part 2/2
- writer · ch01/s05 · take 1 · part 1/2
- writer · ch01/s05 · take 1 · part 2/2
- writer · ch01/s06 · take 1 · part 1/2
- writer · ch01/s06 · take 2 · part 1/2
- writer · ch01/s07 · take 2 · part 1/2
- writer · ch01/s07 · take 2 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 691 | 0.82 | 11 | 8 | 55% |
| ch01/s01 · take 1 · part 2/2 | 847 | 743 | 0.88 | 13 | 7 | 56% |
| ch01/s01 · take 2 · part 1/2 | 847 | 887 | 1.05 | 7 | 6 | 60% |
| ch01/s01 · take 2 · part 2/2 | 847 | 747 | 0.88 | 15 | 7 | 58% |
| ch01/s02 · take 1 · part 1/2 | 847 | 589 | 0.70 | 15 | 9 | 16% |
| ch01/s02 · take 1 · part 2/2 | 847 | 820 | 0.97 | 15 | 9 | 55% |
| ch01/s03 · take 1 · part 1/2 | 847 | 730 | 0.86 | 20 | 8 | 39% |
| ch01/s03 · take 1 · part 2/2 | 847 | 972 | 1.15 | 7 | 7 | 73% |
| ch01/s03 · take 2 · part 1/2 | 847 | 888 | 1.05 | 18 | 7 | 53% |
| ch01/s03 · take 2 · part 1/2 | 847 | 831 | 0.98 | 19 | 8 | 48% |
| ch01/s03 · take 2 · part 2/2 | 847 | 863 | 1.02 | 12 | 6 | 76% |
| ch01/s03 · take 2 · part 2/2 | 847 | 841 | 0.99 | 12 | 6 | 76% |
| ch01/s04 · take 1 · part 1/2 | 847 | 618 | 0.73 | 14 | 7 | 58% |
| ch01/s04 · take 1 · part 2/2 | 847 | 818 | 0.97 | 15 | 7 | 49% |
| ch01/s05 · take 1 · part 1/2 | 847 | 704 | 0.83 | 12 | 6 | 62% |
| ch01/s05 · take 1 · part 1/2 | 847 | 679 | 0.80 | 12 | 6 | 67% |
| ch01/s05 · take 1 · part 2/2 | 847 | 692 | 0.82 | 15 | 7 | 45% |
| ch01/s05 · take 1 · part 2/2 | 847 | 781 | 0.92 | 20 | 8 | 38% |
| ch01/s06 · take 1 · part 1/2 | 847 | 752 | 0.89 | 12 | 7 | 58% |
| ch01/s06 · take 1 · part 1/2 | 847 | 726 | 0.86 | 11 | 7 | 56% |
| ch01/s06 · take 1 · part 2/2 | 847 | 827 | 0.98 | 7 | 6 | 64% |
| ch01/s06 · take 2 · part 1/2 | 847 | 859 | 1.01 | 7 | 6 | 69% |
| ch01/s06 · take 2 · part 1/2 | 847 | 806 | 0.95 | 10 | 6 | 66% |
| ch01/s06 · take 2 · part 2/2 | 847 | 863 | 1.02 | 7 | 7 | 68% |
| ch01/s07 · take 1 · part 1/2 | 847 | 719 | 0.85 | 9 | 6 | 64% |
| ch01/s07 · take 1 · part 2/2 | 847 | 757 | 0.89 | 12 | 9 | 47% |
| ch01/s07 · take 2 · part 1/2 | 847 | 639 | 0.75 | 9 | 5 | 65% |
| ch01/s07 · take 2 · part 1/2 | 847 | 763 | 0.90 | 10 | 6 | 67% |
| ch01/s07 · take 2 · part 2/2 | 847 | 775 | 0.91 | 8 | 7 | 61% |
| ch01/s07 · take 2 · part 2/2 | 847 | 847 | 1.00 | 36 | 8 | 35% |

Median ratio of words written to target: 0.91.
