# kaede-stage-d

Three runs: run 1; run 2, after the reviewer fix; run 3, where a split vote keeps the new take.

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
