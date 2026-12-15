# Mechanical Muse: specification

**Version:** 1.1 (2026-12-13), minimal draft for review
**Status:** Every stage in §11 is built (2026-12-13) and tested on a fake API; stage 2 passed on the real DeepSeek API. §3, §4, §8 and §9 were brought up to date with the code on 2026-12-15 (kinds of moment, the discriminator, `referenceWorld`, Claude stand-ins). Paid results: [docs/RESULTS-2026-12-13.md](docs/RESULTS-2026-12-13.md). §13 gives the reasoning; "Changes from 1.0" at the end sums up the difference.

This spec is strictly minimal: every part does one job that no other part does. A feature not in it is not built. §10 lists what was cut and may come back later.

[GOAL.md](GOAL.md) is the test the engine must pass.

---

## 1. What it is

A standalone engine for writing long fiction with language models: like SillyTavern, but built around a manuscript instead of a chat.

The user does three things:

| Mode | What the user does | What happens |
|---|---|---|
| **Story** | Reads, and says what should happen next | The next scene is planned and written, to keep, retry or revise |
| **World & style** | Says anything about the story from outside it: lore, characters, places, tone, settings | The curator turns it into proposed changes to the story world and the writing profile, shown as a diff to accept |
| **Optimize** | Asks, whenever they like, for better conformance | Training rewords the writer's instructions until it follows them better |

Training changes no model weights. It improves the **context set**: the instructions given to the writer.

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

A profile may name a **reference**: a book or a written guideline in the style being learned. It is optional. The optimizer measures against it, and the curator may take facts (never prose) from it. The setting `referenceForWriter` says whether the writer sees passages of it: `none` (default) or `passages`, chosen by the kinds of moment the brief names. The scene-setter indexes the reference's passages by **kind of moment** (what a stretch does as storytelling) once per reference. The setting `referenceWorld` says the work is set in the reference's world (a sequel or fanfic): then the planner and record keeper may search the reference for facts, never prose.

### Works

A **work** is one story: its own profile, plus an outline, a manuscript and story state, which are not inherited. Every work starts empty; the user fills it through World & style, from notes, from a reference, or both.

```
workspace/
├── budget.json
├── profiles/<name>/        profile.yml, history.jsonl, training/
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
| **Writer** | Prose | The profile's items; the work's outline (`outline/book.md`); a brief, lore and the last lines before the scene (story), or a scene prompt (training); when a scene is written in parts, which events are done and the last lines; reference passages of the brief's kinds of moment only if `referenceForWriter` allows | Scores, the evaluator's reasoning; its own earlier prose in bulk |
| **Record keeper** | Bring the state up to date after a kept scene, and flag contradictions | The kept scene, its brief, the state it touches, the timeline's end; a reference search only if `referenceWorld` | Style items |
| **Scene-setter** | Name and tag the reference's kinds of moment; write practice prompts for training | The reference or the profile's items | |
| **Evaluator** | Find faults and propose edits in training | Drafts, the context set, reference passages and their spoken lines, the user's comments, and what gave the drafts away to the discriminator | The held-out passages themselves |
| **Comparer** | Say which of two versions conforms better; as the **discriminator**, say which of two passages is the author's and what gave the other away | Two unlabeled texts, the reference or the profile's items | Which is newer; which is the author's |

**Tools.** Agents act through tools. Code checks every call before anything is staged (paths, formats, size limits, word-for-word quotes, copied wording). A rejected call goes back to the agent to fix, within the run's limits.

**Copied wording.** When `referenceForWriter` is `none`, code rejects any item that shares a run of more than 8 words with the reference. The writer's output is always checked for copied wording, and copies are flagged.

## 5. Story mode: the reader

A page like a web novel reader: chapters, clean text, remembered place. A side panel holds World & style, the story state and Optimize.

| Action | What happens |
|---|---|
| **Continue** | The user may say what should happen next. The planner writes a brief; the writer's text streams onto the page |
| **Retry** | Another take from the same brief. Every take is kept |
| **Keep** | The take joins the manuscript. The record keeper runs in the background |
| **Revise** | Select text and say what to change. The new version appears in place, to accept or reject |
| **Edit** | Type directly on the page |
| **Write a chapter** | Continue and Keep, several scenes in a row, unattended |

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
- **Where things go.** How the story is written (voice, rhythm, register): an item. What the story is (premise, themes, mood, where it is heading): `outline/book.md`. People, places and rules of the world: state (§7).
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

## 8. Optimize: training on demand

The user runs training whenever they want better conformance, on a profile or on a work. Changes from World & style apply at once; optimizing is a choice, never a gate.

**A round:**

1. The scene-setter writes practice prompts once per profile: new scenes, never recreations of the reference, mostly far from it in situation and imagery, plus one near the work's own world when optimizing a work.
2. The writer drafts three scenes with the current context set.
3. Faults are found: by the evaluator (automatic) or by the user highlighting and commenting (steered). Faults that recur across scenes matter most.
4. The evaluator proposes one to three edits to single items, never a whole new guide.
5. The writer redoes the scenes.
6. The edits stay only if they win: the user picks blind (steered). In automatic rounds, when the reference has enough held-out passages (every Nth indexed passage, never shown to the writer in training), the discriminator tests each draft against unseen passages of the same kind of moment, in both orders, and the edit stays if it makes the drafts harder to tell from the author. Otherwise the comparer must prefer the new version in both orders on at least two of three scenes *(start)*.

**A removal round** tries the profile without one item, the same way; if the writing is no worse, the item goes. Items marked *untested* go first, then any the user picks. An item that has been through a round loses its *untested* mark.

| Question | Rule |
|---|---|
| **Measured against** | The reference, if there is one; otherwise the profile's own items. With neither, only steered rounds run |
| **Where edits go** | The profile being optimized. Moving an item to a shared profile is the user's action |
| **While it runs** | Reading, Keep, Edit and Revise go on. Continue uses the profile as it stood when the round began |
| **When it stops** | The user stops it, its budget cap is reached *(start: $0.50)*, or two rounds in a row win nothing |

Every draft is kept, so a good version is never lost.

## 9. Cost and safety

- **One overall budget.** Every paid call draws from it. The app shows what has been spent, warns at 80% *(start)*, and stops at the limit until the user raises it.
- Hard limits on calls, time and output size apply to every run. Retries count.
- Everything is tested on a fake API first. The engine's model calls go to DeepSeek's own API; the key stays in `.env` and is never shown. For development tests only, Claude stands in for every agent (`--model=cli:<model>` through Claude Code, or a `claude-*` model through the Anthropic API); its results say nothing final about DeepSeek.
- The fixed item reaches every agent that plans or writes story content: curator, planner, writer, scene-setter.
- DeepSeek and the user write the content. Claude builds the engine and never writes rules or stories. For the GOAL.md test, two fresh blind readers (Claude) give the verdict, in words, by reading finished chapters for discrepancies; their findings never reach the writer or evaluator.
- The app answers only to this computer.

## 10. Not in this spec

Cut from v1.0 or the 1.1 drafts. Each may come back if a real need shows up; until then, none is built.

| Cut | Why |
|---|---|
| Story setup as its own agent | The curator starts works |
| Continuity checker as its own agent | The record keeper already reads the scene against the state |
| Blind describer, term check and glossary | Refinements of training; the comparer and removal rounds cover the core |
| Checker and held-back prompts | The stop rule and the user's judgment replace them |
| The four-way test | A one-off experiment. `referenceForWriter` stays `none` unless the user changes it; the GOAL.md test is judged by Claude's discrepancy read of finished chapters, outside the engine |
| Excerpts attached to items | `passages` and item examples cover it |
| The evaluator's loop in Write a chapter | Style is settled by training, as for Continue |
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
| **4. Optimize on demand** | Training from a work, *untested* marks, the budget cap and stop rule, reading while it runs | One run improves blind picks over the untested version |
| **5. Long story** | Next act through the curator, chapter breaks from the outline, a 100-scene run on the fake API | A story grows past its first act without hand edits |

Every paid run needs the user's approval.

## 12. Main risks

| Risk | How we find out |
|---|---|
| Rules alone cannot carry a style | Blind picks in steered rounds; switch `referenceForWriter` to `passages` if they fail |
| Flash is a poor evaluator or comparer | Compare its verdicts with the user's |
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
| **Training stays: automatic and steered, edits small, must win** | With a reference the loop can run alone; taste with nothing to compare needs the user. Small edits show what helped; in trial T-16 one quiet scene taught the guide the author is "a little flat" | Rewriting the guide after each passage | User; method agreed |
| **Removal rounds** | Minimum enforcement: an item that does nothing goes | Letting items accumulate | User; method agreed |
| **Reference hidden from the writer by default** | The aim is to distill a style. Visible passages also hide whether the instructions work | Giving the writer real passages | User |
| **New scenes, not recreations, for practice** | Story mode is always new scenes. Notes made from real scenes leaked the author's wording or flattened the prose | Recreating passages | Agreed |
| **Profiles inherit freely** | Setting up a new work should not mean redoing the configuration; works do not divide into fixed tiers | Configuring each work; fixed tiers | User |
| **No evaluator in Continue or Write a chapter** | Training settles style; reading must not wait | An evaluator loop on every scene | User; agreed |
| **The user judges rounds; Claude judges the final test** | Flash failed its second judge test (69%; it needed 80%). The final check looks for discrepancies that give a chapter away, which a careful reader can name and the user can check; it needs no machinery in the engine | The Flash judge; the four-way test and blind pairs | User |
| **One overall budget** | Approving each run would interrupt reading | Per-run approval | User |

## Changes from 1.0

- **Added:** World & style and the curator (§6); `[user]` ownership and the change log (§7); training on demand with *untested* marks and a stop rule (§8); principle 7.
- **Merged:** story setup into the curator; the continuity checker into the record keeper; Make this a rule into World & style; next-act planning into the curator.
- **Cut:** everything in §10.
- **Agents:** from 10 to 7.
