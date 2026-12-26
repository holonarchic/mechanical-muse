# Plan: training in situ, through Redo (draft 2 for approval, 2026-12-22)

Status: **approved 2026-12-22 (all four recommendations) and built** on branch `claude/project-thread-uakbq9`. Draft 2 takes in the user's changes to draft 1:

- drop boxed training altogether;
- tell story context and writing context apart;
- make Optimize a kind of Redo, with Reoptimize to revert and try again;
- make the reviewer lead toward the author, not only find faults.

## The idea

A style config can only be judged on a full long-form text. So training happens only while a work is being written. Every take can be redone three ways:

| Redo option | What it does |
|---|---|
| **Redo** (plain) | Another take from the same brief and the same writing context. This is today's Retry |
| **Optimize** | The reviewer reads the take, with the user's comments if there are any. It changes the writing context, logged as one *optimize commit*, and the writer redoes the take with the new context |
| **Reoptimize** | Reverts the last optimize commit made on this scene, like `git revert`, then runs Optimize again from the reverted context. The reverted commit is shown to the reviewer as tried and rejected |

Edits take effect when Optimize runs, not when a take is kept. The user's control is Reoptimize, or reverting any commit from the history (profile edits already have undo). That keeps the model simple: the writing context is always what the latest commits say.

## 1. Two contexts, kept apart

| | **Writing context**: how the story is written | **Story context**: what the story is |
|---|---|---|
| What's in it | The work's own profile items (rules and their before/after examples), and the settings for author passages | `outline/` (book and acts), `state/`, the manuscript, briefs |
| Who changes it | Optimize and Reoptimize; the user by hand; the curator's `propose_item` | The curator, the record keeper, the planner (briefs), the user |
| Optimize may touch it | Yes, only this | Never |

The code already stores the two separately. The leak is `outline/book.md`. Its format asks for "themes and mood", and the writer reads it. Stage B traced the grave register partly to the curator writing a dread-first mood there.

**Change:** mood leaves the story context.
- `prompts/templates/outline.md` drops "mood" from book.md's format.
- The curator puts tone into writing items instead, and its prompt already says voice goes there.
- `packet.ts` sends the writer the outline's facts and shape, with no tone section.

## 2. Redo with three options

- `inference.ts`: `redo(scene, { mode: 'plain' | 'optimize' | 'reoptimize', comments? })` replaces `retry`.
  - Optimize: the reviewer proposes 1 to 3 item edits, which are applied with `lib.editProfile` under a commit id that the scene's take records (`takes/<scene>/NN.json`). The writer then writes the new take.
  - Reoptimize: finds this scene's last optimize commit, reverts exactly its edits through the profile history, and runs Optimize.
- `server.ts`, `ui/index.html`: Retry becomes a Redo button with the three options, plus a highlight-and-comment box for Optimize. Each optimized take shows the edits it made.
- **Unattended** (Write a chapter, and the GOAL.md test): the setting `inference.optimize: off | auto`. With `auto`, each scene gets one Optimize. The comparer then reads the two takes and says in words which is closer to the author's passages, and why. If the original wins, the commit is reverted and the original kept. This is the "reasoned keep/drop" from the 2026-12-15 review, in place of the noisy discriminator score.

## 3. The reviewer leads toward the author

Today the evaluator mostly lists faults ("ornate", "lyrical padding"), and its rules come out as prohibitions ("Do not add a closing image"). That pushes the writer away from something without showing where to go. The change is to the order and form of its task, and supplies no style:

1. **What the author does first.** For the kinds of moment in this scene's brief, it reads the author's passages of those kinds and says what the author does in such a moment, citing the passage. The author's text is the only source.
2. **Then where the take departs from that,** quoting the take.
3. **Each edit is a positive instruction.** It says what to do, carries a before/after example (before is copied from the take; after is the same moment done the author's way), and names the author passage it's drawn from.
   - Code refuses an edit whose text is only prohibitions ("Do not…", "Never…", "Avoid…" with no instruction).
   - Code refuses an edit that has no example or names no passage.
   - These are mechanical checks on form, not judgements of style.
4. With the user's comments, the comments say what is wrong. The reviewer still has to write the fix as what to do, from the author's passages.

The discriminator gives up its role. Its "what gave it away" note was purely negative, and its score was noise. In `auto` the comparer decides, and the reviewer reads the author directly.

## 4. Boxed training goes

| Goes | Where |
|---|---|
| Practice prompts, practice rounds, removal rounds, the Optimize run on a profile, the discriminator score, `discriminatorMargin`, `discriminatorTarget`, held-out passages, `muse train` and `muse optimize` | `training.ts` (most of it), `settings.ts`, `cli.ts`, `app.ts`, the Training page in `ui/` and `server.ts`, their tests |
| Kept and moved | The evaluator's proposal parsing and its checks (copied wording, word-for-word "before", placeholders), into a small `optimize.ts` used by the reader |
| Pruning | Not lost. Reoptimize and revert take items out, and the reviewer may still propose `off` or `remove` |

Profiles stay: a work can still inherit a style profile. A profile gets better by being the parent of works that were optimized, with its items moved up by hand, as today.

Docs to update in the same change:
- SPEC.md §4 (agents), §5 (the reader) and §8, which becomes "Optimize: training in the reader";
- GOAL.md: a test run is `write a chapter` with `optimize: auto`, starting from frozen profiles;
- CLAUDE.md: its "automatic training is part of the pipeline" rule now means `auto`;
- README and the sequence diagrams for steered and automatic training, which get replaced.

## Questions only you can answer (recommendation first)

1. **When an edit takes effect.** Recommended: when Optimize runs, with Reoptimize or revert to back out. The alternative is to apply edits only when the take is kept, but Reoptimize then has nothing to revert.
2. **What Reoptimize reverts.** Recommended: the last optimize commit made on this scene only, not other scenes' later commits. If a later scene's commit touched the same item, the revert stops and says so rather than undoing that one too.
3. **Mood out of book.md.** Recommended yes: tone lives in writing items only.
4. **The GOAL.md test.** Recommended: `optimize: auto`, starting profiles frozen. Your own Optimize redos happen outside test runs and count as a steered starting profile.

## Validation once built

Typecheck and tests on the fake API (free). Then, only with your go-ahead: one `auto` chapter on `cli:haiku` on your laptop ($0, about 30 minutes of plan usage), with blind reads and a post-mortem.
