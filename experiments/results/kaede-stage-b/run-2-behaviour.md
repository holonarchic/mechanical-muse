# works/kaede-stage-b-run-2: behaviour

43 calls, 2026-12-14T02:32:32.006Z to 2026-12-14T02:54:04.402Z. Model: cli:haiku.

## Calls

| agent | calls | not completed | packet tokens (mean / max) | output tokens (mean) | minutes |
|---|---|---|---|---|---|
| curator | 1 | 0 | 79966 / 79966 | 22484 | 1.9 |
| planner | 8 | 0 | 6960 / 7767 | 4640 | 4.1 |
| writer | 24 | 0 | 14879 / 18352 | 2738 | 7.9 |
| record-keeper | 10 | 0 | 7568 / 8558 | 10869 | 8.8 |

## Inputs

Mean tokens per input over the calls that had it, and how often it was left out to fit.

- **curator**: prompts/curator.md (system) 895 · item minors (system) 27 · state formats (system) 306 · outline formats (system) 198 · works/kaede-stage-b-run-2 rules and settings (user) 86 · outline and state (user) 62 · bunny-vol1 (user) 78224 · the reader (user) 65 · task (user) 103
- **planner**: prompts/planner.md (system) 643 · item minors (system) 27 · outline/book.md (user) 493 · outline/acts/act-1.md (user) 1218 · state/key-facts.md (user) 303 · state/threads.md (user) 279 · brief template (user) 340 · task (user) 612 · recent story text (user) 3290 in 7/8 · your last answer (user) 1334 in 1/8. Left out: recent story text ×1
- **writer**: prompts/writer.md (system) 452 · item minors (system) 27 · outline/book.md (user) 491 · state/key-facts.md (user) 313 · state/characters/mai-sakurajima.md (user) 596 · state/characters/sakuta-azusagawa.md (user) 586 · state/world/shichirigahama-station.md (user) 135 in 10/24 · state/world/azusagawa-apartment.md (user) 200 · state/world/fujisawa-station.md (user) 194 in 12/24 · state/world/sakurajima-apartment.md (user) 164 · brief ch01/s01 (user) 963 in 5/24 · bunny-vol1 passage 2 (user) 1292 in 3/24 · bunny-vol1 passage 3 (user) 1315 in 7/24 · bunny-vol1 passage 4 (user) 1268 in 7/24 · bunny-vol1 passage 20 (user) 1279 in 3/24 · bunny-vol1 passage 25 (user) 1294 in 5/24 · task (user) 159 · this scene so far (user) 1238 in 13/24 · your last answer (user) 1334 in 4/24 · why the last take of this scene was sent back (user) 133 in 7/24 · bunny-vol1 passage 6 (user) 1275 in 6/24 · bunny-vol1 passage 32 (user) 1286 in 9/24 · state/world/minegahara-high.md (user) 201 in 4/24 · state/characters/kaede-azusagawa.md (user) 427 in 19/24 · recent story text (user) 3532 in 19/24 · brief ch01/s02 (user) 1196 in 2/24 · bunny-vol1 passage 8 (user) 1260 in 2/24 · bunny-vol1 passage 9 (user) 1274 in 2/24 · brief ch01/s03 (user) 1166 in 2/24 · bunny-vol1 passage 10 (user) 1276 in 7/24 · bunny-vol1 passage 15 (user) 1277 in 5/24 · bunny-vol1 passage 40 (user) 1320 in 2/24 · brief ch01/s04 (user) 1091 in 5/24 · bunny-vol1 passage 7 (user) 1297 in 3/24 · bunny-vol1 passage 11 (user) 1270 in 8/24 · bunny-vol1 passage 13 (user) 1272 in 3/24 · bunny-vol1 passage 18 (user) 1280 in 8/24 · bunny-vol1 passage 19 (user) 1250 in 5/24 · bunny-vol1 passage 35 (user) 1246 in 4/24 · brief ch01/s05 (user) 1222 in 3/24 · bunny-vol1 passage 21 (user) 1227 in 7/24 · brief ch01/s06 (user) 1335 in 2/24 · bunny-vol1 passage 34 (user) 1353 in 2/24 · bunny-vol1 passage 39 (user) 1238 in 2/24 · brief ch01/s07 (user) 1291 in 5/24 · bunny-vol1 passage 12 (user) 896 in 2/24 · bunny-vol1 passage 14 (user) 1286 in 5/24 · bunny-vol1 passage 24 (user) 1401 in 5/24 · bunny-vol1 passage 26 (user) 1279 in 2/24 · bunny-vol1 passage 29 (user) 1275 in 5/24 · bunny-vol1 passage 31 (user) 1245 in 3/24. Left out: recent story text ×5
- **record-keeper**: prompts/record-keeper.md (system) 635 · state formats (system) 306 · state/key-facts.md (user) 312 · state/characters/mai-sakurajima.md (user) 593 · state/characters/sakuta-azusagawa.md (user) 583 · state/world/shichirigahama-station.md (user) 135 in 4/10 · state/world/azusagawa-apartment.md (user) 200 · state/world/fujisawa-station.md (user) 193 in 5/10 · state/world/sakurajima-apartment.md (user) 165 · state/threads.md (user) 278 · brief ch01/s01 (user) 963 in 2/10 · manuscript/ch01/s01.md (user) 2363 in 2/10 · task (user) 41 · state/world/minegahara-high.md (user) 202 in 2/10 · state/characters/kaede-azusagawa.md (user) 421 in 8/10 · state/timeline.md (user) 239 in 8/10 · brief ch01/s02 (user) 1196 in 1/10 · manuscript/ch01/s02.md (user) 2913 in 1/10 · brief ch01/s03 (user) 1166 in 1/10 · manuscript/ch01/s03.md (user) 2857 in 1/10 · brief ch01/s04 (user) 1091 in 2/10 · manuscript/ch01/s04.md (user) 2535 in 2/10 · brief ch01/s05 (user) 1222 in 1/10 · manuscript/ch01/s05.md (user) 2570 in 1/10 · brief ch01/s06 (user) 1335 in 1/10 · manuscript/ch01/s06.md (user) 2860 in 1/10 · brief ch01/s07 (user) 1291 in 2/10 · manuscript/ch01/s07.md (user) 2380 in 2/10

## Tools

| agent | offered | calls by tool | calls with no tool use |
|---|---|---|---|
| curator | read_story_file, search_story, write_state, write_outline, propose_item, propose_setting, read_reference, search_reference | read_story_file 0, search_story 0, write_state 10, write_outline 3, propose_item 0, propose_setting 0, read_reference 0, search_reference 0 | 0 of 1 |
| planner | read_story_file, search_story, write_brief, search_reference | read_story_file 18, search_story 1, write_brief 7, search_reference 0 | 1 of 8 |
| record-keeper | read_story_file, write_state, flag, append_timeline, search_reference | read_story_file 3, write_state 55, flag 9, append_timeline 10, search_reference 0 | 0 of 10 |

Reference lookups:

- planner · ch01/s06 · brief: search_story {"pattern":"counselor|pamphlet|monthly","folder":"manuscript"}

## Retries

The same call made again straight after (a rejected answer or a failed check), 5 time(s):

- writer · ch01/s01 · take 1 · part 2/2
- planner · ch01/s02 · brief
- writer · ch01/s04 · take 1 · part 1/2
- writer · ch01/s05 · take 1 · part 2/2
- writer · ch01/s07 · take 2 · part 2/2

## Writer output

| call | target words | wrote | ratio | paragraph words (median) | sentence words (median) | dialogue paragraphs |
|---|---|---|---|---|---|---|
| ch01/s01 · take 1 · part 1/2 | 847 | 796 | 0.94 | 11 | 7 | 61% |
| ch01/s01 · take 1 · part 2/2 | 847 | 822 | 0.97 | 7 | 6 | 68% |
| ch01/s01 · take 1 · part 2/2 | 847 | 816 | 0.96 | 14 | 6 | 61% |
| ch01/s01 · take 2 · part 1/2 | 847 | 807 | 0.95 | 13 | 7 | 54% |
| ch01/s01 · take 2 · part 2/2 | 847 | 783 | 0.92 | 14 | 6 | 64% |
| ch01/s02 · take 1 · part 1/2 | 847 | 1137 | 1.34 | 19 | 8 | 45% |
| ch01/s02 · take 1 · part 2/2 | 847 | 843 | 1.00 | 23 | 7 | 44% |
| ch01/s03 · take 1 · part 1/2 | 847 | 973 | 1.15 | 15 | 6 | 60% |
| ch01/s03 · take 1 · part 2/2 | 847 | 949 | 1.12 | 21 | 6 | 59% |
| ch01/s04 · take 1 · part 1/2 | 847 | 903 | 1.07 | 12 | 7 | 49% |
| ch01/s04 · take 1 · part 1/2 | 847 | 792 | 0.94 | 16 | 7 | 45% |
| ch01/s04 · take 1 · part 2/2 | 847 | 922 | 1.09 | 19 | 6 | 54% |
| ch01/s04 · take 2 · part 1/2 | 847 | 868 | 1.02 | 15 | 9 | 50% |
| ch01/s04 · take 2 · part 2/2 | 847 | 855 | 1.01 | 14 | 6 | 59% |
| ch01/s05 · take 1 · part 1/2 | 847 | 868 | 1.02 | 13 | 6 | 53% |
| ch01/s05 · take 1 · part 2/2 | 847 | 932 | 1.10 | 12 | 7 | 60% |
| ch01/s05 · take 1 · part 2/2 | 847 | 897 | 1.06 | 11 | 7 | 58% |
| ch01/s06 · take 1 · part 1/2 | 847 | 841 | 0.99 | 14 | 6 | 55% |
| ch01/s06 · take 1 · part 2/2 | 847 | 1069 | 1.26 | 19 | 7 | 39% |
| ch01/s07 · take 1 · part 1/2 | 847 | 712 | 0.84 | 15 | 6 | 58% |
| ch01/s07 · take 1 · part 2/2 | 847 | 921 | 1.09 | 9 | 5 | 48% |
| ch01/s07 · take 2 · part 1/2 | 847 | 740 | 0.87 | 9 | 6 | 74% |
| ch01/s07 · take 2 · part 2/2 | 847 | 985 | 1.16 | 8 | 6 | 65% |
| ch01/s07 · take 2 · part 2/2 | 847 | 926 | 1.09 | 10 | 6 | 63% |

Median ratio of words written to target: 1.02.
