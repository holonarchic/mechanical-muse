# Mechanical Muse: specification

**Version:** 1.1 (2026-12-13), draft for review
**Status:** v1.0 was built 2026-12-08 and tested on a fake API only; not yet run on DeepSeek. Not built yet: read ahead and the drift check (§6). v1.1 adds two ways to prompt at inference (story and world), the curator agent, fact ownership, outline growth, original works and the on-demand optimizer; none of that is built. [README.md](README.md) maps the design to the code. §13 gives the reasoning. "What changed in 1.1" at the end lists every change.

[GOAL.md](GOAL.md) is the test the engine must pass. [requirements.xlsx](requirements.xlsx) holds past test results; its requirements still describe v0.2.

Numbers marked *(start)* are starting values, to be tuned in stage 1 without changing the design.

---

## 1. What it is

A standalone engine for writing long fiction with language models: like SillyTavern, but built around a manuscript instead of a chat.

| Phase | What happens |
|---|---|
| **Prep** | The user gathers a reference text, a style guide (both optional) and a configuration |
| **Training** | The writer's context is refined until it reliably writes in the wanted style. It can also run later, on demand, as an optimizer (§5) |
| **Inference** | The user reads and grows a long story in a reader, not a chat window. Two inputs: **Story** steers what happens next; **World & style** changes the story world and the writing configuration (§6) |

Training changes no model weights. It improves the **context set**: the rules, instructions and examples given to the writer. It works like an autoencoder with a frozen decoder: the evaluator encodes a style into the context set, and the writer decodes it.

## 2. Principles

1. **Minimum enforcement, maximum adherence.** Leave the writer as free as possible, but never let its own taste override the chosen style.
2. **Distill, don't imitate.** The writer learns a style it can apply to anything, not a text to copy.
3. **Every agent gets what its task needs and nothing else.**
4. **Memory lives in files.** Every model call starts fresh.
5. **It works for any book.** No prompt or code is specific to one.
6. **Code makes no style judgments.** It moves files, enforces limits, checks copied wording and logs.

## 3. Prep: the library

The library manages profiles, references and works. Users can create, view, edit, duplicate and archive all three at any time, including during training.

### Profiles

A **profile** is a set of settings and context items. An **item** is one named rule, instruction, style note or example. A profile stores only what differs from its parents.

```
base ──→ light-novel ──→ bunny-girl-style ──→ kaede-fanfic (a work)
              slow-burn ─────────────────────────↗
```

- **Inheritance is free.** A profile may have any number of parents, to any depth. There are no fixed tiers.
- **Conflicts:** a profile overrides its ancestors, and later parents override earlier ones. An ancestor reached by two routes counts once.
- **Blocked:** loops, and parent orders that contradict each other.
- A child can add, replace or switch off an inherited item by name. The library shows where each one came from.
- Editing a parent changes all its children. Every edit can be undone.
- Shared items use placeholders such as `{{char}}`, so one book's names do not reach another.
- **Connection settings** (model, effort, limits) can be a separate profile, so changing models does not disturb a style.
- One item is fixed in every profile and cannot be switched off: never sexualize a character who is a minor.

### References

A profile may name a reference: text in the style being learned. The evaluator reads it. The setting `referenceForWriter` says what the writer sees:

| Value | The writer gets |
|---|---|
| `none` (default) | Nothing |
| `excerpts` | Short excerpts, each attached to a rule |
| `passages` | Full passages |

For fanfic, facts may be taken from a reference into the work's lorebook, but not prose.

### Works

A **work** is one story. It has its own profile, plus a manuscript, outline and story state, which are not inherited.

A work starts one of two ways:

| Start | From | Agent |
|---|---|---|
| **From a reference** | A reference book and a premise | Story setup (may read the whole book, for facts) |
| **Original** | The user's own notes: premise, characters, places, tone, as much or as little as they like | The curator (§6), which writes the first outline and state for the user to accept |

An original work needs no reference. Its style comes from its profile; its world from the user's notes.

```
workspace/                          (layout may change when built)
├── profiles/<name>/                parents, settings, items, edit history
├── references/<name>/
├── works/<name>/
│   ├── profile/                    this work's own settings and items
│   ├── outline/  manuscript/  state/
│   └── log/                        every packet and version
└── archive/
```

## 4. The context model

Every feature must follow these rules. They come from research on other models and tasks, so we verify them on Flash.

| Finding | Rule |
|---|---|
| Accuracy falls as instructions pile up; earlier ones tend to be followed better ([IFScale](https://arxiv.org/abs/2507.11538)) | Few active rules, most important first |
| Longer inputs are less reliable, and similar-but-wrong material makes it worse ([Chroma](https://research.trychroma.com/context-rot)) | Send only what the task needs; no near-duplicates |
| Chat models drift from instructions within eight rounds ([Li et al.](https://arxiv.org/abs/2402.10962)) | No chat history; every packet is built fresh |
| Personas fade to the model's defaults over long dialogues ([2512.12775](https://arxiv.org/abs/2512.12775)) | Limit recent story text; check for drift (§6) |
| Examples greatly help style matching ([2509.24930](https://arxiv.org/abs/2509.24930)), though imitating ordinary authors stays hard ([2509.14543](https://arxiv.org/abs/2509.14543)) | Do not assume rules are enough; test it (§5) |

**Each packet:**
- Holds only what the agent's recipe allows. Anything else is refused.
- Puts stable text first and the task last. An item can ask to sit next to the task.
- Stays within a size limit. Optional items drop first; nothing required is cut silently.
- Does not grow with the book.
- Is logged and can be viewed: what went in, what was left out and why.

**What each agent sees:**

| Agent | Gets | Never gets |
|---|---|---|
| **Scene-setter** (training) | The reference or guideline, the variation setting | |
| **Writer** | Its profile's items; in training, a scene prompt; at inference, the brief, relevant lore and recent story text | The reference (unless `referenceForWriter` allows it), glossary, scores |
| **Evaluator** | Drafts, its context set, varied passages from across the reference or the guideline, the user's comments, the glossary | Held-back scenes, the benchmark |
| **Blind describer** (training) | Two sets of drafts, unlabeled | The rule being tested |
| **Comparer** | Two unlabeled versions, the reference or guideline | Which version is newer |
| **Checker** (training) | A held-back scene's draft, the reference or guideline | The context set |
| **Planner** (inference) | Outline, story state, the user's direction, manuscript search. For the next act: `outline/book.md`, open threads, the user's notes | The reference |
| **Continuity checker** | Draft, brief, relevant state and passages | Style items |
| **Record keeper** | The kept scene and current state | The reference |
| **Curator** (inference) | The user's world & style note; the formats of state files; a listing of state and outline files, with tools to read and search them and the manuscript; the work's own profile items and settings | The reference (except for facts when setting up from one), recent story text in bulk, other profiles' items |

**Quoting the reference.** During training, the evaluator's notes may quote the reference; the writer sees them only for its next draft. What the writer keeps is stricter. When `referenceForWriter` is `none`, code rejects any profile item (rule, example or glossary-derived wording) that shares a run of more than 8 words with the reference. The writer's output is always checked for copied wording.

## 5. Training

### Two modes

| | Automatic | Steered |
|---|---|---|
| **Needs** | A reference or guideline | Nothing |
| **Faults found by** | The evaluator | The user, highlighting text and commenting |
| **Evaluator's job** | Find faults, propose edits | Turn comments into proposed edits; ask if unclear |
| **Blocks?** | No. The user can watch, pause or take over | Yes, until the user approves |

### Scenes to practice on

The writer writes **new scenes**, never recreations of the reference. The **variation** setting says how different:

| Variation | Stays the same | Changes |
|---|---|---|
| Near | World, genre, tone, kind of interaction | Events |
| Medium | Genre, tone, kind of interaction | Also world and characters |
| Far (default) | Broad background, tone, kind of interaction | Also the situation and imagery |

Tone stays fixed because an author's manner changes with it. Training runs mostly at far, with held-back scenes at every level.

A draft passes only if the author's mannerisms appear **and** nothing is borrowed. Code checks wording; an agent checks plot and imagery.

### A round

1. The writer drafts three different scenes with the current context set. In the first round it has no style rules, unless the user supplied some, so we see its own habits.
2. The evaluator or user finds faults. Those that recur across scenes matter most.
3. The evaluator proposes one to three edits to single items, never a whole new guide. Edits go to the profile being trained.
4. The writer redoes the scenes.
5. The edits stay if the user prefers the result. In automatic mode, they must win an unlabeled comparison, in both orders, on at least two of the three scenes *(start)*.

Every draft is kept, so a good version is never lost.

### Agreeing on terms

The evaluator and writer may mean different things by the same word. A new or failing rule is therefore judged by **what it makes the writer do**:

1. The writer drafts unrelated scenes with and without the rule.
2. The blind describer says what changed.
3. If that is not what was meant, the evaluator rewords the rule.

Wordings that work go in a **glossary** for the evaluator.

If rewording fails, the rule may get **examples**: two or three before/after pairs about unrelated events, taken from the writer's own drafts. They must help on scenes unlike them. If the writer borrows their phrases, images or structure, they are removed.

### Earning a place

- **Correct only the gap.** No rule for what the writer already does.
- **Remove what does nothing.** Before training ends, each rule is taken out in turn; if the writing is no worse, it is deleted. A supplied style guide is trimmed the same way.
- **Say what to do.** "Don't" rules can suggest the very thing they forbid.

### When it ends

Four scene prompts are held back and never used for edits. Training ends when fresh drafts of all four pass twice in a row, or when the user is satisfied. After a failure the evaluator learns only that it failed, so the scenes stay a fair test.

### The four-way test

Run once in stage 1, to choose the default for `referenceForWriter`. The writer drafts the same four new scenes four ways, and the user reads them blind:

| Version | If it wins |
|---|---|
| Rules only | Distillation works; keep the reference hidden |
| Rules + before/after pairs | Examples help, but need not be the author's |
| Rules + short real excerpts | Some of the style cannot be put into rules |
| Full real passages, no rules | Training is not earning its cost |

### On demand: the optimizer

Training is not only a step before reading. The user can run it at any time on a work, as an **optimizer**: it takes the work's current instructions as they stand and rewords, trims or adds examples until the writer follows them better. Changes made in World & style (§6) apply at once; optimizing them is the user's choice, never a gate.

| Question | Rule |
|---|---|
| **What it works on** | Items marked *untested* first (§6); the user may pick other items, or the whole profile |
| **Measured against** | The work's reference, if it has one. Otherwise the work's own tone and style instructions serve as a guideline (a reference of kind `guideline`), or the user steers |
| **Practice scenes** | Mostly far, as in any training, plus one near prompt from the work's own world *(start)* |
| **Where edits go** | The work's own profile. Moving an item up to a shared profile is a separate user action |
| **While it runs** | Reading, Keep, Edit and Revise go on. Continue uses the profile as it stood when the round began; a new version takes effect when the round ends |
| **When it stops** | The usual end rule (held-back scenes pass twice), the user stopping it, or its own budget cap *(start: $0.50 per run)*, whichever comes first. Every run also draws from the one overall budget |
| **After** | The optimizer's own edits stay only if they win, as in any round; otherwise the item stays as the user accepted it. An item tested this way loses its *untested* mark |

The first version tunes style items only. Tuning world instructions, measured by how often the continuity checker flags a contradiction, is a later stage (§11).

## 6. Inference: the reader

A page like a web novel reader: chapters, clean text, remembered place. A side panel stays hidden until opened.

The user prompts in two places, kept apart on purpose:

| Input | For | Lasts | Agent |
|---|---|---|---|
| **Story** (by Continue) | What happens next: steering, a beat, a turn | The next scene, or the rest of the chapter if the user ticks "keep for this chapter" | Planner, then writer |
| **World & style** (side panel) | Anything outside the story: lore, characters, places, rules of the world, tone, writing settings | Until changed | Curator |

If a Story direction reads like lasting lore ("she is afraid of water"), the planner says so and offers to move it to World & style. It never stores it itself.

| Action | What happens |
|---|---|
| **Continue** | The user may say what happens next. Text streams onto the page, to keep, retry or edit |
| **World & style** | The user writes a note. The curator turns it into proposed changes, shown as a diff, to accept per file or all at once |
| **Optimize** | Run the optimizer (§5) on this work's instructions |
| **Revise** | Select text and say what to change. The new version appears in place, to accept or reject |
| **Edit** | Type directly on the page |
| **Read ahead** (optional) | The next scene is written while the user reads this one |
| **Story state** | View and edit lore, characters and style |
| **Make this a rule** | Highlight text and say what is wrong. The curator turns it into a proposed style item, *untested*, which the user may then optimize |
| **Versions and forks** | Every retry is kept. The story can fork at any scene |
| **Write a chapter** | Several scenes unattended, with the evaluator's revision loop on |

**Behind Continue:** the planner chooses what matters and writes a brief; the writer writes. There is no evaluator loop, because training has already taught the style.

**Nothing blocks reading.** After a scene is kept, the continuity check and state update run in the background. Serious contradictions are flagged.

**Chapters:** the outline's act plan says where chapters break. The user can start a new chapter early, or keep the current one going.

**When the outline runs out:** if the outline has no beat for the next scene, the planner drafts the next act from `outline/book.md`, the open threads and the user's notes, and shows it for approval before writing. The user can also ask for this through World & style at any time. Approving it is the user's call; the story never runs on an outline nobody has seen.

**Drift:** at the end of every chapter *(start)*, the held-back scenes are rerun as if at this point in the story, with its recent text in context. A drop is flagged, never fixed on its own; the user may run the optimizer.

### World & style: the curator

The curator handles every request from outside the story. Each request is one fresh packet and its own tool calls, with no chat history (§4): a note in, a diff out.

**Tools.** All of them stage changes; nothing changes until the user accepts.

| Tool | Changes |
|---|---|
| `read_story_file`, `search_story` | Nothing: reads state, outline and manuscript |
| `write_state` | One state file, in its checked format |
| `write_outline` | `outline/book.md` or an act |
| `propose_item` | Adds, replaces or switches off one item in the work's own profile. The copy check (§4) applies. New and changed items are marked *untested* |
| `propose_setting` | One setting of the work's own profile, from an allowed list: scene length, recent text, lore size, `referenceForWriter`, variation |

**Limits.** The curator may not change parent profiles, connection settings, limits or the budget, or the fixed item. It writes lore in plain, checkable terms, so the optimizer and the continuity checker have something to test. Facts the note does not give are left out, never invented, unless the user asks it to fill gaps.

**Where things go.** How the story is *written* (voice, rhythm, register) is a profile item. What the story *is* (premise, themes, mood, where it is heading) goes in `outline/book.md`, which the planner reads. People, places and rules of the world go in state (§7).

**Original works.** For a work with no outline yet, the curator writes `outline/book.md`, the first act and the starting state from the user's notes, in the same formats story setup uses.

## 7. Story state

| What | Rule |
|---|---|
| **Outline** | Looks forward only. Grows an act at a time, with the user's approval (§6) |
| **Manuscript** | One file per scene; the only history of events |
| **Characters and places** | The present state; replaced, not appended to |
| **World topics** | `state/world/<topic>.md`, free-form within the size limit: places, factions, rules of the world, objects. One topic per file, named by what it is |
| **Threads and timeline** | Finished or old entries are archived |
| **Index** | Pointers to things later scenes may need. No rolling summary, which loses detail with each rewrite |

- **Choosing lore:** the planner picks entries, keywords catch what it misses, and key facts are always included.
- **Revising an old scene:** each scene saves the state as it stood. The engine recalculates from there and flags later scenes that now conflict. It does not rewrite them.
- Quotes from earlier scenes must be word for word; code checks.

### Who owns a fact

| Written by | Marked | The record keeper |
|---|---|---|
| The user, by hand or by accepting a curator change | `[user]` at the end of the line or field | Never changes or removes it. If a scene changes it (a character moves, learns something), it proposes the change for the user to accept |
| The story, through the record keeper | Nothing | Updates it freely |

Ownership is per line, not per file, so a character the user has enriched still has their place, knowledge and wants kept up to date. This replaces v1.0's lock on a whole hand-edited file.

### Secrets

A line marked `[secret]` is true but not yet revealed to the reader. The writer gets it with that mark and keeps it hidden. Only a brief may reveal it; once a kept scene does, the record keeper removes the mark.

### World changes are never lost

Every accepted World & style change is also written to `log/world-changes.jsonl`. When the state is restored from a saved point (revising an old scene, or forking), the engine replays every later world change on top, then recalculates. A fork takes the whole log; the user can undo any entry in it.

Every accepted change can be undone, like a profile edit.

### Retcons

A world change may contradict scenes already written. The continuity checker reruns on the scenes that mention what changed and flags those that now conflict. Like revising an old scene, it never rewrites them; the user may Revise them or leave them.

## 8. Cost and safety

- **One overall budget.** The user sets a spending budget once, and every run draws from it: training, inference and tests. The app shows what has been spent, warns as the budget runs low, and stops at the limit until the user raises it *(start: warn at 80%)*. In development, before the app exists, each paid run is still approved on its own.
- Everything is tested on a fake API first.
- Hard limits on calls, time and output size apply to every run. Retries count.
- All operational calls go to DeepSeek's own API. The key stays in `.env` and is never shown.
- DeepSeek and the user write the content. Claude builds the engine and never writes rules, stories or verdicts.
- The app answers only to this computer.
- The fixed item (never sexualize a minor) reaches every agent that writes story content or plans it: writer, planner (including the next act), scene-setter, story setup and curator.
- Tool calls are checked by code before anything is staged: paths, formats, size limits, quotes and copied wording. A rejected call goes back to the agent to fix, within the run's limits.

## 9. Not planned

Roleplay or chat, dependence on one book, lorebook trigger odds, recursive triggers, and large lists of toggles. A World & style request is not a chat: it has no history, and its answer is a diff, not a reply.

Not planned yet, and possible later: a real MCP server exposing the same tools to other programs, and export formats.

## 10. From the current code

| Keep | Change | Drop |
|---|---|---|
| Packet assembly and logs | Tiers and presets → profiles | Real passages for the writer by default |
| Story records, search, quote checks | Practice → training | Recreating passages from notes |
| Planner, continuity checker, record keeper | Scene loop → Continue, and "write a chapter" | The Flash judge |
| DeepSeek client and limits | Client gains streaming | The author quotes in the evaluator's notes to the writer |
| Copied-wording check | Scoring → blind reading by the user | |

## 11. Build order

| Stage | Delivers | Done when |
|---|---|---|
| **1. Steered training** | Profiles, a basic training page, packet viewing, kept versions | A style has been trained by hand, and the four-way test is read |
| **2. Automatic training** | The evaluator works alone | We know how often it agrees with the user's stage 1 verdicts |
| **3. Reader** | §6 and §7 | A chapter can be written, revised and read without leaving the page |
| **4. Library** | Full management of profiles, references and works | No file needs editing by hand |
| **5. Proof on DeepSeek** | The stage 1 paid plan ([docs/PLAN-stage-1.md](docs/PLAN-stage-1.md)), plus one check that tool calls work on the real API with thinking on | Stage 1 is done, and the planner and record keeper finish with tool calls on DeepSeek |
| **6. World mode** | The curator, the World & style input, staged diffs, state and outline tools, fact ownership, secrets, the world-change log, retcon flags | Lore added in words shows up in the next scene, and nothing is lost after a revise or a fork |
| **7. Style edits and original works** | Profile items and settings from the curator, *untested* marks, Make this a rule, starting an original work | An original story can be started from notes and its tone changed in words |
| **8. Optimizer** | Training on demand on a work (§5), with its own budget cap, while reading goes on | One run measurably improves blind picks over the untested version |
| **9. Long fiction** | Next-act planning, "keep for this chapter", chapter breaks from the outline, read ahead, the drift check, a long run (100+ scenes) on the fake API | A story grows past its first act without editing the outline by hand |
| **Later** | Tuning world instructions by continuity flags; an MCP server over the same tools | When wanted |

Stages 6 and 7 may swap. Stage 9 can start alongside stage 8.

The GOAL.md test needs stages 1 and 2, and "write a chapter" from stage 3.

## 12. Main risks

| Risk | How we find out |
|---|---|
| Rules alone cannot carry a style | The four-way test |
| Flash is a poor evaluator. As a judge it told real from imitation only 11 times in 16 | Compare its verdicts with the user's |
| Writing feels slow. About 95% of the judge's output was hidden reasoning | Time it in stage 1; try lower effort; read ahead |
| Tool calls fail or loop on the real API (never run yet) | Stage 5's check |
| The curator invents lore or overreaches | Every change is a diff the user accepts; watch how often users reject or edit them |
| A planned next act drifts from what the user wants | It is always shown for approval first |
| Long stories outgrow the state's size limits | Stage 9's long run on the fake API |

## 13. Why it is designed this way

Read this before changing the design. A decision can be revisited once its reason no longer holds.

**The intent:** reading and growing a long story should feel like reading a web novel, not talking to a chatbot. The user shapes the style once, reuses it across works, and is then left alone to read. They can still change the world or the style in words at any time, and tune it when they choose.

**Source:** *User* = the user's idea or requirement. *Agreed* = Claude proposed it and the user accepted it.

| Decision | Why | Instead of | Source |
|---|---|---|---|
| **Training and inference are separate** | Style work is slow and repetitive; reading must not be interrupted. Settling style first lets Continue skip the evaluator. *Revised in 1.1:* training can also run during reading, on demand, as an optimizer (below); it still never blocks reading | v0.2's evaluator loop on every scene | User; skipping the evaluator agreed |
| **Profiles inherit** | Setting up a new work should not mean redoing the whole configuration | Configuring each work separately | User |
| **Inheritance is free** | Works do not all divide into the same levels | v0.2's general, genre, voice and story tiers; a single parent each | User |
| **Automatic and steered training** | With a reference or guideline, the loop can run without the user. Taste with nothing to compare against needs the user | Automatic only | User |
| **Reference hidden from the writer by default** | The aim is to distill a style, not copy a text. Visible passages also hide whether the rules work | v0.2 gave the writer real passages | User |
| **...but it is a setting, tested four ways** | Prose carries rhythm and timing that rules describe badly, and research favors examples. Our trials do not settle it | Deciding by argument | Agreed |
| **New scenes, not recreations** | Inference is always new scenes. In our trials, notes made from real scenes leaked the author's wording or flattened the prose. The cost: style is harder to separate from content | v0.2's practice, the truer autoencoder | Agreed |
| **Variation setting** | Success is the author's mannerisms in a quite different scene. A similar scene could pass by imitation | Scenes close to the reference | User; levels agreed |
| **Rules judged by effect, with a glossary** | A model has its own idea of what a style word means, so the evaluator and writer must be brought to agree | Trusting a rule's wording | User's concern; method agreed |
| **Examples come last, as varied before/after pairs** | The writer may miss the link between an example and its rule, and stick to the example. Changing everything but the rule makes the link plain | Sample prose beside the rules | User's concern; method agreed |
| **Minimum enforcement, maximum adherence** | Over-instruction stifles the writer and weakens attention; under-instruction lets its own taste take over | A full style guide from the start | User; method agreed |
| **Faults must recur; edits are small** | In trial T-16, one quiet scene taught the guide that the author is "a little flat". Small edits also show what helped | Rewriting the guide after each passage | Agreed |
| **A fixed context model** | It takes little to make output drift, because attention is sparse. Every later feature must respect this | Adding context feature by feature | User; rules agreed |
| **The user judges the final test** | Flash failed its second judge test (69%; it needed 80%). Little context and poor fakes may be to blame, so this does not prove it cannot judge | The Flash judge | Agreed |
| **Steered training is built first** | It tests the riskiest assumption cheaply, and the user's verdicts then show how far to trust the evaluator | Reader or automation first | Agreed |
| **No separate Author's Note or card import** | Placement and the library already cover them. World & style (1.1) writes into the same items and state; it adds no new kind of context | Copying SillyTavern's features | User |
| **Notes may quote the reference; profile items may not** | Fidelity is what counts, so a quote that helps one redo is fine. A quote kept in a profile would follow the writer through a whole novel, repeat as a habit, and blur the four-way test | Banning all quotes | User; the split agreed |
| **Tests inherit profiles, automatic or steered** | Inheritance is how every work starts, so the test should start the same way. Freezing the starting profiles keeps runs comparable | Retraining from nothing for each run | User |
| **One overall budget** | Approving each run would interrupt reading | Per-run or per-session approval | User |
| **Few extras** | Settings pile up and go unused | SillyTavern's trigger odds, recursion and toggles | User |
| **Two inputs: Story and World & style** (1.1) | Steering the next scene and changing the world are different jobs. Lore typed into Continue was used once and lost | One box for everything | User |
| **Style changes apply at once; optimizing is optional** (1.1) | The user wants to change tone in words and see it. Training becomes an optimizer they run when they want better conformance | Every style change must win a comparison first | User |
| **One curator, stateless, answering with a diff** (1.1) | Keeps §4's rules: no chat history, a recipe like every agent, nothing changes without the user. Reuses the record keeper's stage-then-apply pattern | A chat assistant with memory; changes applied directly | Agreed; awaiting review |
| **Facts owned per line** (1.1) | v1.0's lock on a whole hand-edited file froze characters the user had touched | Locking whole files | Agreed; awaiting review |
| **A log of world changes, replayed after restores** (1.1) | Revising an old scene or forking restored an older state and silently dropped later user lore | Snapshots alone | Agreed; awaiting review |
| **The outline grows an act at a time, with approval** (1.1) | Story setup writes one act; a long story needs more, but must not run on a plan nobody has seen | Writing the whole outline up front; or no outline past act 1 | Agreed; awaiting review |
| **Original works start from notes** (1.1) | Not every story has a reference book | Story setup only | Agreed; awaiting review |

## What changed in 1.1

- §1, §6: two inputs at inference, Story and World & style; the curator; Optimize; Make this a rule now goes through the curator; chapter breaks; next-act planning; the drift check runs every chapter.
- §3: original works, started from notes.
- §4: the curator's row; the planner also plans the next act.
- §5: training on demand, as an optimizer.
- §7: world topics; ownership per line (`[user]`); secrets (`[secret]`); the world-change log; retcon flags. Replaces "hand edits win" by whole file.
- §8: the fixed item reaches the curator; tool calls are checked before staging.
- §9: a World & style request is not a chat; MCP server and export are possible later.
- §11: stages 5 to 9.
- §12, §13: new risks and decisions.
