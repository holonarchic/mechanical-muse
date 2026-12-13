# Mechanical Muse

A standalone engine for writing long fiction with language models: like SillyTavern, but built around a manuscript instead of a chat. You shape a style once (training), reuse it across works, then read and grow a story in a web-novel reader (inference).

| Read | For |
|---|---|
| [SPEC.md](SPEC.md) | What it is and why it is built this way (v1.1, minimal) |
| [GOAL.md](GOAL.md) | The test it must pass |
| [docs/archive/requirements.xlsx](docs/archive/requirements.xlsx) | Past test results (they describe v0.2) |

## Project alignment

- Specs and implementation history: Jira project [Mechanical Muse (MUSE)](https://holonarchic.atlassian.net/jira/software/projects/MUSE/boards/2)
- Diagrams: [docs/diagrams](docs/diagrams)

## Status

The code matches SPEC v1.1 after the cut in [docs/CUT-LIST.md](docs/CUT-LIST.md). Everything below works against a fake DeepSeek API, which is what the tests use. None of it has yet run on the real API. Every paid run needs the user's approval first.

| Stage (SPEC §11) | State |
|---|---|
| 1. The cut | Done |
| 2. Proof on DeepSeek | Next: [docs/PLAN-stage-1.md](docs/PLAN-stage-1.md) |
| 3. World & style | Not built. Story setup stands in for starting a work until the curator replaces it |
| 4. Optimize on demand | Partly built: steered and automatic rounds, removal rounds, the stop rule. Not built: training from a work, *untested* marks, the training budget cap |
| 5. Long story | Partly built: Continue, Retry, Keep, Revise, Edit, story state, write a chapter. Not built: next act through the curator, chapter breaks from the outline |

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

## A first session

```sh
M="npm run muse --"
$M reference add bunny test_texts/book.txt --exclude=1   # chapter 1 is the benchmark: never used in training
$M profile new light-novel
$M profile new bunny-style --parents=light-novel --reference=bunny
$M train prompts bunny-style --spend                     # the scene-setter writes practice prompts
$M serve --spend                                         # then train on the Training page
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
    log/                           packets/, flags.json, hand-edits.json
  archive/
```

A profile file:

```yaml
parents: [light-novel, slow-burn]    # later parents override earlier ones
reference: bunny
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
  limits.ts budget.ts    per-run hard limits; the one overall budget
  training.ts            rounds (steered, automatic, removal), the stop rule
  inference.ts tools.ts  the reader: Continue, Keep, Revise, state, chapters; the record keeper's flags; story setup
  server.ts ui/          the app, on this computer only
  app.ts cli.ts          hosts for paid runs; the muse command
prompts/                 each agent's job, for any book; templates/
templates/work/          a new work's story skeleton
```
