# Cut list: from the v1.0 code to SPEC 1.1 (minimal)

Written 2026-12-13 against commit 84e93fb, for whoever does the cut (SPEC §11, stage 1). **Status: done on 2026-12-13** (stage 1); tests and typecheck pass. The cut changes no behavior that SPEC 1.1 keeps; new features (curator, ownership, optimize on demand) come after it, in stages 3 to 5.

Order: delete first, then merge, then simplify. Run `npm test` and `npm run typecheck` after each step. Tests for removed parts go with them; tests for kept parts must still pass unchanged, unless the part they test was merged.

## 1. Delete

| What | Where | Note |
|---|---|---|
| The four-way test | `engine/src/fourway.ts`; `fourway` command in `cli.ts`; `POST /api/fourway/pick` in `server.ts`; its page in `ui/index.html`; its cases in `test/training.test.ts` | |
| Held-back prompts and the held-back check | `training.ts`: `heldBack` on prompts and session, `heldBackCheck`, `finished`; `prompts/checker.md`; the `checker` agent | Replace `finished` with the stop rule in SPEC §8 |
| Term check, glossary, describer | `training.ts`: `checkTerm`, `glossary`, `#addGlossary`, `#glossaryText`; `prompts/describer.md`; the `describer` agent | |
| Recompare | `training.ts` `recompare`, and its command and route | A diagnostic for the judge tests |
| Excerpts on items | `Item.excerpt` in `profiles.ts`; the excerpt check in `library.ts` `checkCopying`; `--excerpt` in `cli.ts`; `referenceForWriter: excerpts` | `referenceForWriter` becomes `none` or `passages` |
| Write a chapter's evaluator loop | `inference.ts` `#evaluate`, `#rewrite`, `#closer`, `#readerInputs`; `inference.rewrites` setting | `writeChapter` becomes Continue + Keep in a loop |
| `state/index.md` | `append_index` in `tools.ts`; its format in `prompts/templates/state.md` and `templates/work/state/index.md`; step 1 of `prompts/record-keeper.md`; its validator in `core/src/lint.ts` or `anchors.ts` if any | |
| Scout's dossier | `core/src/scout.ts`; the `dossier` input in `plan()` and in the planner's recipe; `scout` in `StoryConfig` | Keep `findBeat` (in `outline.ts`) |
| Per-scene snapshots, recalculate, release | `inference.ts` `recalculate`, `releaseHandEdit`, the `history/` copies in `keep`/`afterKeep` and `setUpStory`; `POST /api/work/recalculate`, `/api/work/release` | Undo comes from the change log (stage 3) |
| Forks | `inference.ts` `fork`; `POST /api/work/fork`; the button in the UI | |
| Settings | `variation` (practice is fixed: mostly far, one near), `training.heldBack`, `training.prompts` if only used for held-back, `training.notesToWriter`, `training.checkTerms`, `training.rewordings`, `training.passesToEnd`, `inference.rewrites` | Every remaining setting must be read somewhere |
| Dead code and old names | `renderProposals` in `proposals.ts`; "Gate C", "G2", "G3" in comments in `proposals.ts`, `caps.ts`, `snapshot.ts` | |
| Old docs | Move `docs/SPEC-v0.1-dsh.md`, `docs/SPEC-v0.2.md`, `docs/HANDOFF-2026-12-08.md` and `requirements.xlsx` to `docs/archive/` | Update links in README and GOAL |

## 2. Merge

| From | Into | How |
|---|---|---|
| The continuity checker | The record keeper | One agent, one call after Keep: it stages state changes and returns contradictions, which become flags. Delete `prompts/continuity.md` and the `continuity` agent; add a "flag contradictions" step to `prompts/record-keeper.md` and a `flag` tool to `keeperTools` |
| Story setup | The curator (stage 3) | Until stage 3, keep `setUpStory` as is, but don't extend it. In stage 3 it becomes a curator request; then delete `prompts/story-setup.md` and the `story-setup` agent |
| The brief written twice | One file | `plan()` writes `takes/<scene>/brief.md` directly; `write_brief` targets it |
| `StoryConfig` | Constants | Make the caps and timeline window constants in `core`, and fix the comment that says the engine fills them from the profile. `scout` goes with the dossier |

## 3. Keep, and note for stage 3 (done 2026-12-13)

- `hand-edits.json` stays until `[user]` line ownership replaces it in stage 3; then delete it and `handEdits()`.
- `proposals.ts` (stage, then apply) is the base for the curator's diff.
- `plannerTools` and `keeperTools` are the base for the curator's tools.

## Afterwards

- Agents: curator (stage 3), planner, writer, record keeper, scene-setter, evaluator, comparer.
- Update README's code map and status table, `.alignment.yml`'s description, the diagrams in `docs/diagrams/`, and every `SPEC §n` reference in code comments (§ numbers changed in 1.1).
- [GOAL.md](../../GOAL.md) and [docs/archive/PLAN-stage-1.md](PLAN-stage-1.md) were revised on 2026-12-13: no four-way test or held-back checks; Claude reads the finished chapters for discrepancies.
