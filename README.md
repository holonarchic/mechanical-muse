# Mechanical Muse

A standalone engine for writing long fiction with language models: like SillyTavern, but built around a manuscript instead of a chat. You shape a style once (training), reuse it across works, then read and grow a story in a web-novel reader (inference).

| Read | For |
|---|---|
| [SPEC.md](SPEC.md) | What it is and why it is built this way (v1.1, minimal) |
| [GOAL.md](GOAL.md) | The test it must pass |
| [CLAUDE.md](CLAUDE.md) | Standing rules for anyone (or any Claude) working here |
| [docs/archive/requirements.xlsx](docs/archive/requirements.xlsx) | Past test results (they describe v0.2) |

## Project alignment

- Specs and implementation history: Jira project [Mechanical Muse (MUSE)](https://holonarchic.atlassian.net/jira/software/projects/MUSE/boards/2)
- Diagrams: [docs/diagrams](docs/diagrams)

## Status

Every stage of SPEC v1.1 is built and tested against a fake DeepSeek API, which is what the tests use. DeepSeek Flash is the engine's model. For now, development tests run on Claude stand-ins only (`cli:haiku`, `cli:sonnet`), and paid DeepSeek runs are paused.

Test records: the first six tests are in [docs/RESULTS-2026-12-13.md](docs/RESULTS-2026-12-13.md), later ones are in [docs/post-mortems/](docs/post-mortems/), and every run's output and blind reads are in [experiments/results/](experiments/results/). Paid runs draw from one overall budget the user sets.

| Stage (SPEC §11) | State |
|---|---|
| 1. The cut | Done |
| 2. Proof on DeepSeek | Done: tool calls work with thinking on (2026-12-13) |
| 3. World & style | Built: the curator and its tools, diffs accepted per file, `[user]` facts, the change log and undo, starting a work from notes or a reference |
| 4. Optimize on demand | Built: on a profile or a work, *untested* items first, the budget cap and stop rule, reading goes on |
| 5. Long story | Built: chapters break where the outline says, the next act through the curator, a 100-scene run on the fake API |
| GOAL.md test | Built: the unattended runner (`muse experiment`) and a behaviour sheet per run. The verdict is two blind reads (GOAL.md) |

## Quick start

Needs Node 22.18 or later.

```sh
npm install
npm test                       # free: fake DeepSeek API
npm run typecheck
npm run muse -- serve          # the app at http://127.0.0.1:4321; add --spend to allow paid actions
npm run muse -- help           # every command
```

Paid commands need `--spend` and draw from one overall budget, which starts at $0. Set it with `muse budget <dollars>` or on the Budget page. Set real prices too (`muse budget prices <model> <input> <cached> <output>`): the defaults are stand-ins, set high on purpose.

The engine's model is DeepSeek Flash (`DEEPSEEK_API_KEY` in `.env`). For development and plumbing checks, Claude Haiku can stand in for every agent, two ways:

- `--model=cli:haiku` (or `MUSE_MODEL=cli:haiku` in `.env`): each call runs `claude -p --model haiku` on this computer, on your Claude plan. No API key, and the budget is charged nothing. Claude Code's own tools, settings and MCP servers are left out, and the engine's tools are emulated with a `<tool_calls>` block. It is slower, one process per call. Sign in to `claude` once first. If `claude` is not on the PATH, set `MUSE_CLAUDE_BIN`.
- `--model=claude-haiku-5-5`: the Anthropic API, with `ANTHROPIC_API_KEY` in `.env`. Haiku's prices are built in, and packet logs and experiment reports name the model that answered. Quality readings meant for the real writer still need a Flash run.

## A first session

```sh
M="npm run muse --"
$M reference add bunny-vol1 "test_texts/<the book>.txt" --exclude=1   # chapter 1 is the benchmark: never used in training
$M profile new light-novel
$M profile new bunny-style --parents=light-novel --reference=bunny-vol1
$M train prompts bunny-style --spend                     # the scene-setter writes practice prompts
$M serve --spend                                         # then train on the Training page
$M work new kaede --parents=bunny-style
$M start kaede --note="<premise>" --from-reference --spend   # the curator proposes the outline and starting state
$M accept kaede c0001                                    # nothing changes until you accept
$M chapter kaede --spend                                 # the outline's first chapter, unattended
```

On the Training page: start a round, highlight text in the drafts, and comment. The evaluator turns your comments into one to three edits. You approve them, the writer redoes the scenes, and you pick the better version of each without knowing which is new. The edits stay only if you prefer the new versions.

## Where things go

```
workspace/                         yours; not in git
  budget.json                      the one overall budget
  profiles/<name>/
    profile.yml                    parents, reference, settings, items (only what differs from the parents)
    history.jsonl                  every edit, for undo
    training/                      prompts, rounds and every draft, packets/
  references/<name>/               meta.yml, chapters/NN.md
  works/<name>/
    profile/                       the work's own profile (ref: works/<name>)
    outline/ manuscript/ state/    the story
    takes/<scene>/                 every take, and the scene's brief
    log/                           packets/, flags.json, changes/ (proposed), changes.jsonl (accepted, for undo)
  archive/
```

A profile file:

```yaml
parents: [light-novel, slow-burn]    # later parents override earlier ones
reference: bunny-vol1
settings:
  referenceForWriter: none           # none | passages
  placeholders: { char: Mai }
items:
  dialogue-rhythm:
    text: Let {{char}} answer a question with a question.
    near-task: true                  # sits next to the task
    priority: 2                      # higher comes first, and is left out last
  old-rule: { off: true }            # switch off an inherited item
```

## Code

```
packages/core/src/       a work's story files and state, quote checks, search, copy checks; no network
packages/engine/src/
  settings.ts            every setting and its default; agents
  profiles.ts            items, inheritance, edits, placeholders, the fixed item
  library.ts             workspace: profiles with history, references, works, the copy check
  packet.ts              recipes: what each agent may see; exact packets, or a refusal
  run.ts                 run an order, log the packet and reply, retry unusable answers
  client.ts agent.ts     DeepSeek calls (streaming too), the tool loop
  anthropic.ts           the Claude stand-in through the API (Anthropic SDK)
  claude-code.ts         the Claude stand-in through Claude Code (cli:<model>); app.ts routes by model name
  limits.ts budget.ts    per-run hard limits; the one overall budget
  training.ts            rounds (steered, automatic, removal), the stop rule
  inference.ts tools.ts  the reader: Continue, Keep, Revise, state, chapters from the outline; the record keeper's flags
  world.ts               World & style: the curator and its tools, proposed changes, [user] facts, the change log
  moments.ts             kinds of moment: the reference's passages indexed by what they do
  experiment.ts          the GOAL.md test: unattended runs
  behaviour.ts           the behaviour sheet: what every agent did in a run, for post-mortems
  server.ts ui/          the app, on this computer only
  app.ts cli.ts          hosts for paid runs; the muse command
prompts/                 each agent's job, for any book; templates/
templates/work/          a new work's story skeleton
```
