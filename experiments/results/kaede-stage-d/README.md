# kaede-stage-d

Five runs: run 1; run 2, after the reviewer fix; run 3, where a split vote keeps the new take; runs 4 and 5, where the reviewer describes the author before it reads the take (run 4 was cut short, run 5 is the full chapter).

## Run 1

One unattended chapter with `optimize: auto` on the stand-in model (`cli:haiku`, $0), run 2026-12-21, 27 minutes, at commit 12a5970.

- `run-1.md`, `run-1.json`, `run-1-behaviour.md`, `profiles.lock.json`: as written by the run.
- `run-1-optimize.json`: the work's `log/optimize.json`. Book passages in it are cut to their first 6 words plus a word count.
- `read-standin.md`: the user's read, by a stand-in reader while the user is away. `read-blind-1.md`, `read-blind-2.md`: the blind readers. All are the readers' own words; one quote of the book in `read-blind-1.md` was cut the same way.

**Isolation of the reads.** Each reader was a fresh subagent told only the premise, the two files and its task, and opened only those two files. The app also put this into their context by itself: CLAUDE.md, the memory index, the git status (branch, recent commit titles and the untracked folder name `kaede-stage-d`), and the user's earlier messages about Optimize. So they could tell the chapter came from this project. They were not shown any earlier read, result or finding.

**Optimize.** 3 commits in 7 scenes: 1 kept (s02), 2 reverted (s01, s04). In s03, s05, s06 and s07 the reviewer's answer was rejected three times for a quote that was not word for word, so those scenes had no Optimize. In s05 and s07 the rejected "author" quote was text from this run's own earlier scene.

## Run 2

The same experiment at commit cc14d0f (the reviewer no longer gets kept scenes; a finding or edit with an unfound quote is dropped), `cli:haiku`, $0, 2026-12-21 23:41 to 2026-12-22 00:11, 30 minutes. It started from the same profiles (`profiles.lock.json`).

- `run-2.md`, `run-2.json`, `run-2-behaviour.md`: as written by the run.
- `run-2-optimize.json`: the work's `log/optimize.json`, with book passages cut as for run 1.
- `run-2-read-standin.md`, `run-2-read-blind-1.md`, `run-2-read-blind-2.md`: the reads. In each, one stretch of the book of 9 or 10 words was cut the same way (two of them short quotes the reader had put side by side).

**Isolation of the reads.** Each reader was a separate `claude -p` process in an empty temp folder holding only `original.md` (chapter 1) and `chapter-x.md`, with customizations off (`--safe-mode`) and `Read` as its only tool. A probe confirmed that such a process gets no CLAUDE.md, memory, git status or earlier messages. Same model and task wording as run 1. The folder was deleted afterwards.

**Optimize.** 6 commits in 7 scenes: 1 kept (s03), 5 reverted. s04 had none.

| Scene | Optimize | Comparer, original first / new take first |
|---|---|---|
| s01 | o001 reverted | B / B: split |
| s02 | o002 reverted | B / B: split |
| s03 | o003 kept | B / A: the new take both times |
| s04 | none: three answers rejected | |
| s05 | o004 reverted | B / B: split |
| s06 | o005 reverted | B / B: split |
| s07 | o006 reverted | A / A: split |

- All five reverts are split votes: the comparer chose the same position in both orders, so a different take each time. It never preferred the original in both.
- In s04 the rejected "author" quotes were text from the take under review and once from the brief.
- s01, s02, s03, s05 and s06 were written again after the record keeper found contradictions, so s03's winning take is not the text in the chapter.

## Run 3

The same experiment at commit 40cac1c (a split vote is a tie that keeps the new take and its commit), `cli:haiku`, $0, 2026-12-22 00:18 to 00:45, 27 minutes. Same starting profiles.

- `run-3.md`, `run-3.json`, `run-3-behaviour.md`: as written by the run.
- `run-3-optimize.json`: the work's `log/optimize.json`, with book passages cut as before.
- `run-3-read-standin.md`, `run-3-read-blind-1.md`, `run-3-read-blind-2.md`: the reads, isolated as in run 2 (separate read-only `claude -p` processes in a temp folder with only the two texts, deleted afterwards). One 9-word quote of the book was cut in each.

**Optimize.** 7 commits in 7 scenes: 6 kept (2 wins, 4 ties), 1 reverted.

| Scene | Optimize | Comparer, original first / new take first |
|---|---|---|
| s01 | o001 reverted | A / B: the original both times |
| s02 | o002 kept, tie | A / A |
| s03 | o003 kept, tie | B / B |
| s04 | o004 kept, win | B / A: the new take both times |
| s05 | o005 kept, win | B / A: the new take both times |
| s06 | o006 kept, tie | B / B |
| s07 | o007 kept, tie | B / B |

s03 and s06 were written again after the record keeper found contradictions, so their compared takes are not the text in the chapter.

## Run 4 (cut short)

The same experiment at commit d57d123 (the reviewer describes the author's passages in a call without the take, then reviews the take against that; a rule that restates one in force is sent back), `cli:haiku`, $0, 2026-12-26. Same starting profiles.

The computer went to sleep during scene 5, and on waking the run stopped at its 6,720-second deadline. It has 5 of 7 scenes, so it was not read and is not a verdict on the change. Kept as history.

- `run-4.md`, `run-4.json`, `run-4-behaviour.md`, `run-4-optimize.json`: as for the other runs.

**Optimize.** 5 commits in 5 scenes: s01 kept (tie), s02 reverted, s03 kept (tie), s04 kept (win), s05 reverted.

## Run 5

The full chapter at the same commit, `cli:haiku`, $0, 2026-12-26 16:05 to about 16:36, 30 minutes. Same starting profiles.

The computer slept again during the last call, the record keeper's check of s07's rewritten take. The chapter text was already complete; that one take was not checked for contradictions and the state was not updated after it. The run's own clock (to 21:47) includes the sleep.

- `run-5.md`, `run-5.json`, `run-5-behaviour.md`: as written by the run.
- `run-5-optimize.json`: the work's `log/optimize.json`. Book quotes over 8 words, in the findings and in `description`, are cut to their first 6 words plus a word count.
- `run-5-read-standin.md`, `run-5-read-blind-1.md`, `run-5-read-blind-2.md`: the reads, isolated as in runs 2 and 3.

**Optimize.** 7 commits in 7 scenes: 4 kept (all ties), 3 reverted.

| Scene | Optimize | Comparer, original first / new take first |
|---|---|---|
| s01 | o001 kept, tie | B / B |
| s02 | o002 kept, tie | B / B |
| s03 | o003 reverted | A / B: the original both times |
| s04 | o004 reverted | A / B: the original both times |
| s05 | o005 kept, tie | A / A |
| s06 | o006 reverted | A / B: the original both times |
| s07 | o007 kept, tie | A / A |

- s04, s05 and s07 were written again after the record keeper found contradictions, so their compared takes are not the text in the chapter.
- No rule was sent back for restating one in force, in either run: the reviewer changed rules by name instead. Five of run 5's seven commits rewrite `narration-dry-aside-between-lines`.
- That rule began (o001) as "one brief, dry observation or deadpan reaction that undercuts what was just said" and ended (o007) as "a single short fragment or one plain physical detail, with no reflection on the line before it".
- The opening lines the readers quote as the author's narrator or banter ("which he decided was not technically following", "Technically, the platform has two sides", "Very convenient for her", "a golden retriever") are in s01's take 2, written under o001, and not in its take 1. The comparer's vote between those two takes was a split.
