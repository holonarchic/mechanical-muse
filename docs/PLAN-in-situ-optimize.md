# Plan: training in situ, through an "Optimize" redo (draft for approval, 2026-12-22)

Status: **proposed, not built.** Nothing in the code has changed. This replaces the four-item plan of 2026-12-15 (docs/JUDGEMENT-REVIEW-2026-12-15.md); its items are re-sorted at the end.

## The idea (the user's, 2026-12-22)

Training stops being a separate phase before writing. While reading, the user can ask for a redo of a take with **Optimize** on. With or without the user's criticism, a reviewer finds what keeps the take from the style. It updates the work's context set, and the writer redoes the take from the updated set. Later scenes inherit the change. User-steered and automatic training become one mechanism. The only difference is who supplies the criticism and who decides whether it stays.

## How it maps onto the code

| Piece of the idea | Existing code it reuses | Change |
|---|---|---|
| "Context state" | The **work's own profile items** (`works/<name>/profile/profile.yml`, with undo history). These are the style rules the writer gets | None to the format. Story state (`state/`) and the outline aren't touched: those stay with the record keeper and the curator |
| Reviewer | The **evaluator**, `Trainer.propose` in `training.ts`. Its steered mode already turns user comments into 1 to 3 item edits, and its automatic mode finds faults against the reference passages and the discriminator's notes | Move `propose`/`#parseProposals` into a shared function both paths call. Its input becomes a real take and its brief, not practice drafts |
| Criticism given | Steered comments: a highlighted quote plus a note, the same shape as the Training page uses | The reader gets the same highlight-and-comment box on a take |
| Criticism not given | Automatic mode: the evaluator compares the take with the reference passages of the brief's kinds of moment, and the discriminator's notes on the take | The discriminator runs on the take: 2 unseen author passages of the same kind, both orders (4 calls) |
| Redo | `Reader.write(scene, { fix })`, which retry and contradiction fixes already use | A `context(edits)` option, so the redo uses the proposed edits before they are saved |
| Keep or drop the edits | Steered rounds: the user picks blind between before and after | **The take the user keeps decides.** Keep the optimized take: its edits go into the work's profile, logged with undo. Keep any other take, or retry: the edits are dropped and logged as tried |
| Automatic training | `writeChapter`'s scene loop | A work setting, `inference.optimize: off | auto` (default `off`). With `auto`, after each scene's take, Write a chapter runs one optimize redo, and the comparer decides between the two takes. The winner is kept, with its edits if it is the redo |

Recurring faults matter more than one-off ones, but one take is a single scene. So the reviewer also sees the last two kept scenes, read-only, and its rule that edits must suit any scene stays.

## Files

- `packages/engine/src/training.ts`: pull proposal-making out of `Trainer` into a function both the Trainer and the Reader call. Practice-round training stays (see question 3).
- `packages/engine/src/inference.ts`: add `optimizeRedo(scene, takeN, { comments? })`. It returns the new take and its pending edits, saved as `takes/<scene>/NN.edits.json`. `keep()` applies the pending edits of the take it keeps. `writeChapter()` gets the `auto` path.
- `packages/engine/src/settings.ts`: `inference.optimize`.
- `packages/engine/src/server.ts`, `ui/index.html`: an Optimize button beside Retry, with the comment box. The pending edits show beside the new take, so the user sees what would change before keeping it.
- `SPEC.md` §5 and §8, README, a sequence diagram: describe the flow.
- Tests on the fake API: a redo with comments, a redo without them, keep applies the edits, retry or keeping the old take drops them, undo, and `auto` in Write a chapter.

## Questions only you can answer (recommendation first)

1. **What may an optimize redo change?** Recommended: only the work's own style items. Not the story state, the outline or the parent profiles. Moving a rule to a shared profile stays a manual step.
2. **Rejecting the redo.** Recommended: its edits are dropped, but logged, so the reviewer sees next time what was tried and lost (the history input it already has).
3. **The existing Training page** (practice prompts, rounds on a profile with no manuscript). Recommended: keep it as it is, for shaping a style before any work exists. In-situ optimize becomes the main path. CLAUDE.md says automatic training must stay in the pipeline, and `auto` keeps it there.
4. **GOAL.md's test** runs unattended, with nobody steering. Recommended: a test run uses only `auto`. Your own Optimize redos happen outside test runs, and they count as a "steered" starting profile, as GOAL.md already allows.

## The 2026-12-15 items under this design

| Item | Still needed? |
|---|---|
| 1. Keep or drop by a reasoned check, not a score | **Only for `auto`.** When you optimize, the take you keep decides. With `auto`, the comparer's choice between two takes replaces the discriminator's score margin, so the noisy 0.05 margin and 0.6 stop don't apply to in-situ training |
| 2. Critics also say what the author does that the draft doesn't | **Yes**, for redos without your criticism. It is one line in the discriminator's task |
| 3. Practise on the premise's heavy scenes | **No longer needed.** In-situ training works on the real scenes, heavy ones included |
| 4. A comparative read in the judge | Unchanged and optional. It's about how tests are judged, not the engine |

## Validation once built

Typecheck and tests (free). Then, only with your go-ahead: one `auto` chapter on `cli:haiku` on your laptop ($0, about 30 minutes of plan usage), with blind reads and a post-mortem.
