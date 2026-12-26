# Mechanical Muse: specification

**Version:** 1.2 (2026-12-22): Optimize moves into the reader. 1.1 was 2026-12-13
**Status:** Every stage in §11 is built (2026-12-13) and tested on a fake API; stage 2 passed on the real DeepSeek API. §3, §4, §8 and §9 were brought up to date with the code on 2026-12-15 (kinds of moment, the discriminator, `referenceWorld`, Claude stand-ins). On 2026-12-22, with the user's approval, boxed training was replaced by Optimize in the reader (§5, §8; plan: [docs/PLAN-in-situ-optimize.md](docs/PLAN-in-situ-optimize.md)). Paid results: [docs/RESULTS-2026-12-13.md](docs/RESULTS-2026-12-13.md). §13 gives the reasoning; "Changes from 1.0" at the end sums up the difference.

This spec is strictly minimal: every part does one job that no other part does. A feature not in it is not built. §10 lists what was cut and may come back later.

[GOAL.md](GOAL.md) is the test the engine must pass.

---

## 1. What it is

A standalone engine for writing long fiction with language models: like SillyTavern, but built around a manuscript instead of a chat.

The user does three things:

| Mode | What the user does | What happens |
|---|---|---|
| **Story** | Reads, and says what should happen next | The next scene is planned and written, to keep, redo or revise |
| **World & style** | Says anything about the story from outside it: lore, characters, places, tone, settings | The curator turns it into proposed changes to the story world and the writing profile, shown as a diff to accept |
| **Optimize** | Redoes a take with Optimize, with or without saying what is wrong | The reviewer reads the author and the take, edits the writer's rules, and the writer tries again |

Optimize changes no model weights. It improves the **writing context**: the instructions given to the writer. The **story context** (outline, state, manuscript, briefs) is what the story is; Optimize never touches it.

## 2. Principles

1. **Minimum enforcement, maximum adherence.** Leave the writer as free as possible, but never let its own taste override the chosen style.
2. **Distill, don't imitate.** The writer learns a style it can apply to anything, not a text to copy.
3. **Every agent gets what its task needs and nothing else.**
4. **Memory lives in files.** Every model call starts fresh. No chat history, anywhere.
5. **It works for any book.** No prompt or code is specific to one.
6. **Code makes no style judgments.** It moves files, enforces limits, checks copied wording and logs.
7. **One part per job.** If two parts do the same job, one goes.

## 3. The library

Users can create, view, edit, copy and archive profiles, references and works at any time.

### Profiles

A **profile** is a set of settings and **items**. An item is one named instruction to an agent, optionally with before/after examples. A profile stores only what differs from its parents.

- A profile may have any number of parents. A profile overrides its ancestors; later parents override earlier ones; an ancestor reached twice counts once. Loops and contradictory orders are refused.
- A child can add, replace or switch off an inherited item by name. The library shows where each one came from.
- Every edit can be undone.
- Shared items use placeholders such as `{{char}}`, so one book's names do not reach another.
- One item is fixed in every profile and cannot be switched off: never sexualize a character who is a minor.

### References

A profile may name a **reference**: a book or a written guideline in the style being learned. It is optional. The reviewer and comparer read its passages (§8), and the curator may take facts (never prose) from it. The setting `referenceForWriter` says whether the writer sees passages of it: `none` (default) or `passages`, chosen by the kinds of moment the brief names. The scene-setter indexes the reference's passages by **kind of moment** (what a stretch does as storytelling) once per reference. The setting `referenceWorld` says the work is set in the reference's world (a sequel or fanfic): then the planner and record keeper may search the reference for facts, never prose.

### Works

A **work** is one story: its own profile, plus an outline, a manuscript and story state, which are not inherited. Every work starts empty; the user fills it through World & style, from notes, from a reference, or both.

```
workspace/
├── budget.json
├── profiles/<name>/        profile.yml, history.jsonl
├── references/<name>/
├── works/<name>/
│   ├── profile/            this work's own settings and items
│   ├── outline/  manuscript/  state/
│   ├── takes/<scene>/      every take and its brief
│   └── log/                packets, flags, world changes
└── archive/
```

## 4. The context model

| Finding | Rule |
|---|---|
| Accuracy falls as instructions pile up ([IFScale](https://arxiv.org/abs/2507.11538)) | Few active items, most important first |
| Longer inputs are less reliable, and near-duplicates make it worse ([Chroma](https://research.trychroma.com/context-rot)) | Send only what the task needs |
| Chat models drift from instructions within eight rounds ([Li et al.](https://arxiv.org/abs/2402.10962)) | No chat history; every packet is built fresh |
| Examples greatly help style matching ([2509.24930](https://arxiv.org/abs/2509.24930)) | Do not assume rules are enough; let items carry examples |

**Each packet** holds only what the agent's recipe allows (anything else is refused), puts stable text first and the task last, stays within a size limit (optional parts drop first, nothing required is cut silently), does not grow with the book, and is logged where the user can view it.

**The agents.** Seven, each with one job:

| Agent | Job | Gets | Never gets |
|---|---|---|---|
| **Curator** | World & style requests | The user's note (and a highlighted passage, if any); the formats of state files; a listing of outline and state; the work's own items and settings; tools to read and search the story; reference facts when asked | Other profiles; recent story text in bulk |
| **Planner** | Brief for the next scene, naming its kinds of moment | Outline, key facts, threads, recent story text, the user's direction; tools to read and search the story; a reference search only if `referenceWorld` | The reference's prose |
| **Writer** | Prose | The profile's items; the work's outline (`outline/book.md`); a brief, lore and the last lines before the scene; when a scene is written in parts, which events are done and the last lines; reference passages of the brief's kinds of moment only if `referenceForWriter` allows | The reviewer's reasoning; its own earlier prose in bulk |
| **Record keeper** | Bring the state up to date after a kept scene, and flag contradictions | The kept scene, its brief, the state it touches, the timeline's end; a reference search only if `referenceWorld` | Style items |
| **Scene-setter** | Name and tag the reference's kinds of moment | The reference | |
| **Reviewer** (the `evaluator` agent) | Optimize: say what the author does in this scene's kinds of moment, where the take departs, and commit one to three rule edits that say what to do | The take, its brief, the writing context, the commit history (reverted commits marked as rejected), author passages of the brief's kinds of moment, the user's comments | Held-back chapters |
| **Comparer** | In `auto`, say which of two takes is closer to the author's passages, and why, in both orders | Two unlabeled takes, author passages of the same kinds of moment | Which is newer |

**Tools.** Agents act through tools. Code checks every call before anything is staged (paths, formats, size limits, word-for-word quotes, copied wording). A rejected call goes back to the agent to fix, within the run's limits.

**Copied wording.** When `referenceForWriter` is `none`, code rejects any item that shares a run of more than 8 words with the reference. The writer's output is always checked for copied wording, and copies are flagged.

## 5. Story mode: the reader

A page like a web novel reader: chapters, clean text, remembered place. A side panel holds World & style, the story state and Optimize.

| Action | What happens |
|---|---|
| **Continue** | The user may say what should happen next. The planner writes a brief; the writer's text streams onto the page |
| **Redo** | Another take from the same brief. Every take is kept. Three options: **Redo** (plain), **Optimize** and **Reoptimize** (§8) |
| **Keep** | The take joins the manuscript. The record keeper runs in the background |
| **Revise** | Select text and say what to change. The new version appears in place, to accept or reject |
| **Edit** | Type directly on the page |
| **Write a chapter** | Continue and Keep, several scenes in a row, unattended; with `optimize: auto`, one Optimize per scene (§8) |

- **A direction lasts one scene.** Anything meant to last belongs in World & style. If a direction reads like lasting lore, the planner says so; it never stores it.
- **Chapters** break where the outline says. The user can start one early.
- **When the outline runs out,** Continue stops and asks the curator for the next act, which the user accepts like any World & style change. The story never runs on an outline nobody has seen.
- **Nothing blocks reading.** Background work and flags never stop the user from reading or continuing.

## 6. World & style mode: the curator

Every request from outside the story goes to the curator. One request is one fresh packet and its tool calls: a note in, a diff out. It is not a chat.

| Tool | Stages |
|---|---|
| `read_story_file`, `search_story` | Nothing; reads outline, state and manuscript |
| `write_state` | One state file, in its checked format |
| `write_outline` | `outline/book.md` or an act |
| `propose_item` | Add, replace or switch off one item in the work's own profile, marked *untested* |
| `propose_setting` | One setting of the work's own profile, from an allowed list |

- The user accepts the diff per file or all at once. Nothing changes before that.
- The curator never changes parent profiles, connection settings, limits, the budget or the fixed item.
- **Where things go.** How the story is written (voice, rhythm, register): an item. What the story is (premise, themes, where it is heading): `outline/book.md`. Tone and mood are how it is written, so they are items. People, places and rules of the world: state (§7).
- It writes only what the note or the reference gives, in plain, checkable terms. It invents only when asked to fill gaps.
- **Starting a work** is a curator request like any other: from notes, or from a reference and a premise. Either way it writes `outline/book.md`, the first act and the starting state.
- **Complaints about style** are World & style notes too: highlight a passage and say what is wrong, and the curator proposes an item.

## 7. Story state

| What | Rule |
|---|---|
| **Outline** | `book.md` and one file per act. Looks forward only |
| **Manuscript** | One file per scene; the only history of events |
| **Characters** | One file each, a present-tense snapshot with fixed fields |
| **World** | `state/world/<topic>.md`, one topic per file: places, factions, rules, objects |
| **Key facts** | Facts every scene must respect; always sent to the writer |
| **Threads** | Open plot threads with where they were planted and paid off; finished ones are archived |
| **Timeline** | One line per event that matters for chronology; old lines are archived |

Every file has a size limit, checked by code.

- **Lore for the writer:** key facts always; the files the planner lists in the brief; files whose names appear in the brief or direction, to catch what it missed.
- **Who owns a fact.** A line the user wrote or accepted from the curator ends with `[user]`. The record keeper never changes or removes it; if a scene changes it, the record keeper proposes the change and the user accepts it. Other lines it updates freely.
- **Undo.** Every accepted change (curator or record keeper) is logged with what it replaced, and can be undone.
- **Contradictions.** The record keeper flags a kept scene that contradicts the state. When the user accepts a world change, scenes that mention what changed are checked again and flagged if they now conflict. When an earlier scene is revised, the record keeper reruns on it. Nothing is ever rewritten on its own.
- Quotes from earlier scenes must be word for word; code checks.

## 8. Optimize: training in the reader

A style can only be judged on long text, so training happens while a work is written. Every take can be redone three ways:

| Redo option | What happens |
|---|---|
| **Redo** (plain) | Another take with the same writing context |
| **Optimize** | The reviewer reads the take (and the user's comments, if any) and commits one to three edits to the work's own items, as one *optimize commit*. The writer then writes a new take with them |
| **Reoptimize** | Reverts this scene's last optimize commit in force, like `git revert`, then optimizes again from the take that commit reviewed. The reviewer sees the reverted commit as tried and rejected |

**The reviewer leads toward the author.** Its order is fixed:

1. In a call of its own, with only the author's passages of the scene's kinds of moment, describe what the author does in every part of the prose, quoting the passages. It does not see the take, so the description is not shaped by the take's faults.
2. Then, with the take, go through the description and say where the take departs from it, quoting the take.
3. Then the edits. Each says what to do, carries a before/after example (before copied from the take), and names the author passage it comes from.

Code checks the form, never the style: quotes must be found word for word; a rule that only prohibits ("Do not…", "Never…") is sent back; an edit with no example or no author passage is sent back; a rule that restates one in force (most of its content words recur) is sent back, to change that rule by name instead; copied wording is refused. A finding or edit whose quote isn't found is dropped, not the whole review. With the user's comments, the comments say what is wrong, and the reviewer still writes the fix as what to do.

**Commits.** Edits take effect when Optimize runs. Each commit is logged with what it replaced (`log/optimize.json`), and any commit can be reverted. A revert stops, and says why, if a later commit or a hand edit has changed the same rule since.

**Unattended (`inference.optimize: auto`).** Write a chapter gives each scene one Optimize. The comparer reads the original and the new take in both orders against the author's passages; if the original wins both, the commit is reverted and the original kept. Otherwise the new take and its commit stay; a split (a different take chosen in each order) is logged as a tie, since the comparer could not tell them apart (post-mortem 2026-12-22-stage-d-run-2). The verdict and its reasons are logged with the commit.

| Question | Rule |
|---|---|
| **Measured against** | The reference's passages of the scene's kinds of moment, if there is one. Without one, Optimize needs the user's comments |
| **Where edits go** | The work's own profile. Moving an item to a shared profile is the user's action |
| **Untested items** | Items the curator proposed keep the *untested* mark until the user removes it; Optimize and revert may switch them off |

Every take is kept, so a good version is never lost.

## 9. Cost and safety

- **One overall budget.** Every paid call draws from it. The app shows what has been spent, warns at 80% *(start)*, and stops at the limit until the user raises it.
- Hard limits on calls, time and output size apply to every run. Retries count.
- Everything is tested on a fake API first. The engine's model calls go to DeepSeek's own API; the key stays in `.env` and is never shown. For development tests only, Claude stands in for every agent (`--model=cli:<model>` through Claude Code, or a `claude-*` model through the Anthropic API); its results say nothing final about DeepSeek.
- The fixed item reaches every agent that plans or writes story content: curator, planner, writer.
- DeepSeek and the user write the content. Claude builds the engine and never writes rules or stories. For the GOAL.md test, two fresh blind readers (Claude) give the verdict, in words, by reading finished chapters for discrepancies; their findings never reach the writer or reviewer. While the user is away, an isolated stand-in subagent gives the user's read (GOAL.md).
- The app answers only to this computer.

## 10. Not in this spec

Cut from v1.0 or the 1.1 drafts. Each may come back if a real need shows up; until then, none is built.

| Cut | Why |
|---|---|
| Story setup as its own agent | The curator starts works |
| Continuity checker as its own agent | The record keeper already reads the scene against the state |
| Blind describer, term check and glossary | Refinements of training; the reviewer and comparer cover the core |
| Boxed training: practice prompts and rounds, removal rounds, the discriminator and held-out passages, `muse train` | A style can only be judged on long text; training moved into the reader (§8, 2026-12-22) |
| Checker and held-back prompts | The stop rule and the user's judgment replace them |
| The four-way test | A one-off experiment. `referenceForWriter` stays `none` unless the user changes it; the GOAL.md test is judged by Claude's discrepancy read of finished chapters, outside the engine |
| Excerpts attached to items | `passages` and item examples cover it |
| `state/index.md` | Written but never read |
| Scout's dossier | The planner's choice and the keyword catch already pick lore |
| Per-scene state snapshots and recalculation | The change log gives undo; the record keeper reruns on a revised scene |
| Forks | Every take is kept; copying a work covers the rest |
| Read ahead, drift check | Not needed for a usable first version |
| Secrets, sticky steering | Not needed for a usable first version |
| The variation setting, and toggles such as `notesToWriter`, `checkTerms` | Fixed behavior instead of settings |
| A second settings system for the story store | Constants, or profile settings |
| A real MCP server, export formats, roleplay or chat, trigger odds, recursive triggers | Not wanted now |

## 11. Build order

| Stage | Delivers | Done when |
|---|---|---|
| **1. The cut** | The code matches this spec: [docs/archive/CUT-LIST.md](docs/archive/CUT-LIST.md) | Tests and typecheck pass; nothing in §10 remains |
| **2. Proof on DeepSeek** | One paid steered round, plus a check that tool calls work on the real API with thinking on | A round finishes and the planner and record keeper finish with tool calls |
| **3. World & style** | The curator, its tools, the diff view, `[user]` ownership, the change log, starting a work from notes or a reference | A work can be started and changed in words, and the next scene uses it |
| **4. Optimize** | Redo with Optimize and Reoptimize, optimize commits and revert, `optimize: auto` in Write a chapter (rebuilt 2026-12-22) | One `auto` chapter on a Claude stand-in, read by the stand-in and two blind readers (GOAL.md) |
| **5. Long story** | Next act through the curator, chapter breaks from the outline, a 100-scene run on the fake API | A story grows past its first act without hand edits |

Every paid run needs the user's approval.

## 12. Main risks

| Risk | How we find out |
|---|---|
| Rules alone cannot carry a style | The user's read of Optimize takes; switch `referenceForWriter` to `passages` if they fail |
| Flash is a poor reviewer or comparer | Compare its verdicts with the user's |
| Tool calls fail or loop on the real API | Stage 2 |
| The curator invents or overreaches | Every change is a diff the user accepts; watch how often they reject or edit them |
| Long stories outgrow the size limits | Stage 5's long run |

## 13. Why it is designed this way

Read this before changing the design. A decision can be revisited once its reason no longer holds. *User* = the user's requirement. *Agreed* = Claude proposed it and the user accepted it.

| Decision | Why | Instead of | Source |
|---|---|---|---|
| **Strictly minimal: one part per job** | Parts pile up and go unused; each costs attention, code and tests | Keeping every v1.0 part | User |
| **Three modes: Story, World & style, Optimize** | Steering the next scene, changing the world, and tuning the style are different jobs. Lore typed into Continue was used once and lost | One box for everything | User |
| **Style changes apply at once; optimizing is optional** | The user wants to change tone in words and see it. Training is a tool to improve conformance, run on demand | Every change must win a comparison first | User |
| **One curator, stateless, answering with a diff** | Keeps §4: no chat history, a recipe like every agent, nothing changes without the user | A chat assistant; changes applied directly | Agreed |
| **The curator starts works and writes every act** | One agent for everything outside the story, instead of story setup plus planner plus curator | Separate agents | Agreed |
| **The record keeper also flags contradictions** | It already reads the scene against the state | A separate continuity checker | Agreed |
| **Facts owned per line; a change log for undo** | A lock on a whole file froze characters the user touched. One log replaces snapshots and replay | File locks; per-scene snapshots | Agreed |
| **Training happens in the reader, as Optimize** | A style config can only be judged once it has composed long text. Boxed rounds on practice prompts were judged on short scenes, and a noisy score dropped good rules | Boxed training rounds (removed 2026-12-22) | User |
| **The reviewer leads positively** | A review that only finds faults pushes the writer away from something without showing where to go. Each edit says what to do, with an example and the author's passage | Fault lists and prohibitions | User; method agreed |
| **Reoptimize reverts like git** | The user can back out an optimize and try again; the rejected commit stays in history so it is not proposed again | Undo only by hand | User |
| **Edits small, and in `auto` they must not lose** | Small edits show what helped; in trial T-16 one quiet scene taught the guide the author is "a little flat". An edit is reverted when the comparer prefers the original in both orders. A split is a tie and keeps the edit: on the stand-in, five of six verdicts were splits, and requiring a win threw away rules with no evidence against them | Rewriting the guide after each passage | User; method agreed |
| **Edits may remove** | Minimum enforcement: the reviewer may switch an item off, and revert takes edits back out | Removal rounds (removed with boxed training) | User; method agreed |
| **Reference hidden from the writer by default** | The aim is to distill a style. Visible passages also hide whether the instructions work | Giving the writer real passages | User |
| **Profiles inherit freely** | Setting up a new work should not mean redoing the configuration; works do not divide into fixed tiers | Configuring each work; fixed tiers | User |
| **Optimize in Continue only when asked; in Write a chapter only with `auto`** | Reading must not wait; unattended test runs need the loop | A reviewer on every scene | User |
| **The user judges rounds; Claude judges the final test** | Flash failed its second judge test (69%; it needed 80%). The final check looks for discrepancies that give a chapter away, which a careful reader can name and the user can check; it needs no machinery in the engine | The Flash judge; the four-way test and blind pairs | User |
| **One overall budget** | Approving each run would interrupt reading | Per-run approval | User |

## Changes in 1.2 (2026-12-22)

- **Replaced:** boxed training by Optimize in the reader (§5, §8): Redo with three options, optimize commits and revert, `optimize: auto`.
- **Changed:** the evaluator is now the reviewer, which leads toward the author; the comparer decides in `auto`; mood leaves `outline/book.md` for the writing context.
- **Cut:** practice prompts, practice and removal rounds, the discriminator, held-out passages (§10).

## Changes from 1.0

- **Added:** World & style and the curator (§6); `[user]` ownership and the change log (§7); training on demand with *untested* marks and a stop rule (§8); principle 7.
- **Merged:** story setup into the curator; the continuity checker into the record keeper; Make this a rule into World & style; next-act planning into the curator.
- **Cut:** everything in §10.
- **Agents:** from 10 to 7.
