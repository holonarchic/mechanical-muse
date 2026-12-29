# Working on Mechanical Muse

Start with [README.md](README.md) (code map and commands), [GOAL.md](GOAL.md) (the test the engine must pass) and [SPEC.md](SPEC.md) (what it is and why). How tests are recorded: [docs/POST-MORTEM.md](docs/POST-MORTEM.md).

## Standing rules

- **Models.** DeepSeek Flash is the engine's model and the main driver. Claude is for development tests only: `--model=cli:haiku` or `cli:sonnet` (the `claude` CLI, $0 on the plan) or a `claude-*` model through the API. No paid DeepSeek runs without the user's go-ahead.
- **Automatic training is part of the pipeline.** It is Optimize `auto` in Write a chapter (SPEC.md §8). Don't cut or park it to simplify.
- **The book is copyrighted.** It lives only in the ignored `workspace/references/` and `test_texts/`. Never commit it. Quote it in at most 8 words, and redact passages to their first 6 words plus a word count. Generated output must not share a run of more than 8 words with it.
- **Test results are history.** A result that exists in only one place (a worktree, `workspace/`, an unmerged branch) is moved into `experiments/results/<test>/`, never deleted.
- **Every test gets a post-mortem** in `docs/post-mortems/<date>-<test>.md` before the next change, following docs/POST-MORTEM.md. That includes probes and ablations.
- **Judged in words.** Whether writing sounds like the author is a verdict with reasons and quotes, never a count, rank or score. The *judge* is two fresh blind readers plus the user's read, which an isolated stand-in subagent gives while the user is away (GOAL.md; development only). Inside the pipeline, the *reviewer* proposes rule edits and the *comparer* decides whether an Optimize stays.
- **Claude supplies no style.** Claude builds the harness and reads finished output. Its findings never become rules, comments or examples for the writer or reviewer (GOAL.md).
- **Any book.** Harness changes must suit any book. No prompt, rule or code may name this book's characters, places or events.

- **No pull requests.** Commit and push straight to `main` unless the user asks for a PR (the user, 2026-12-29).

## Where things go

| What | Where |
|---|---|
| An experiment config | `experiments/<name>.yml`; run with `npm run muse -- experiment <name> --spend` |
| A probe outside the pipeline | `experiments/probes/`, results in `experiments/results/<probe>/` with a README |
| Run output, blind reads, behaviour sheets | `experiments/results/<test>/` (generated text only) |
| Post-mortems | `docs/post-mortems/` |
| Finished plans, old specs, snapshots | `docs/archive/` |
| Profiles, works, references, budget | `workspace/` (ignored; trained profiles are disposable) |

## Checks

`npm run typecheck` and `npm test` (free: fake DeepSeek and fake Claude). Both must pass before a commit.
