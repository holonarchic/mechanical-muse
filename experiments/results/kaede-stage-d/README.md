# kaede-stage-d

One unattended chapter with `optimize: auto` on the stand-in model (`cli:haiku`, $0), run 2026-12-21, 27 minutes, at commit 12a5970.

- `run-1.md`, `run-1.json`, `run-1-behaviour.md`, `profiles.lock.json`: as written by the run.
- `run-1-optimize.json`: the work's `log/optimize.json`. Book passages in it are cut to their first 6 words plus a word count.
- `read-standin.md`: the user's read, by a stand-in reader while the user is away. `read-blind-1.md`, `read-blind-2.md`: the blind readers. All are the readers' own words; one quote of the book in `read-blind-1.md` was cut the same way.

**Isolation of the reads.** Each reader was a fresh subagent told only the premise, the two files and its task, and opened only those two files. The app also put this into their context by itself: CLAUDE.md, the memory index, the git status (branch, recent commit titles and the untracked folder name `kaede-stage-d`), and the user's earlier messages about Optimize. So they could tell the chapter came from this project. They were not shown any earlier read, result or finding.

**Optimize.** 3 commits in 7 scenes: 1 kept (s02), 2 reverted (s01, s04). In s03, s05, s06 and s07 the reviewer's answer was rejected three times for a quote that was not word for word, so those scenes had no Optimize. In s05 and s07 the rejected "author" quote was text from this run's own earlier scene.
