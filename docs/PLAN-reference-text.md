# Plan: the author's text as the primitive, not rules (draft 1 for approval, 2026-12-29)

Status: **proposed, not built.** Nothing in the code has changed. The user's idea: models read the words of a written rule their own way, so serve literal reference text as what the writer emulates, instead of rules.

## What the writer gets today

- **The author's text:** `referenceForWriter: passages` is on for stage D (from `bunny-style`). Each writer call gets about **4,000 words** of the book (`exemplarWords`), in **800-word passages** (`passageWords`). They are picked by the kinds of moment the planner's brief names, with the rest filled from across the book. Chapter 1 is never shown.
- **The rules:** the inherited `bunny-style` items plus Optimize's commits.
- **So the author's text is already in every writer call.** The rules sit on top of it.

## What earlier tests say about text alone

| Test | Text the writer saw | Result |
|---|---|---|
| Upper-bound probe (stage B) | About 6,000 words of passages, a scene premise, no rules, Haiku | All four readers: the register they reject, with no narrator asides |
| Context sweep (stage B) | Passages only, against fuller packets | Passages only was not clearly better. Every sample lacks "a narrator who jokes in fragments" |
| Technique probe | Labeled "Example of…" samples; rewriting the author's closest scene; continuation framing; on Sonnet | No arm moved the narrator. Only an editor pass over a finished draft moved the register, weakly |
| Test 2, kaede-passages (DeepSeek) | Passages from chapters 2–5 | One run copied an 11-word exchange from them |
| Stage D run 5 | Passages plus a rule that names the narrator's dry aside | **The first time the narrator's humour moved**, in the one scene written under that rule |

So whole passages next to the task did not carry the narrator, on Haiku or Sonnet. This plan is not "more of the same text". It changes **what size of text** is served and **where it sits**. The early tests never tried either.

## The design

### 1. Short exemplars by what the beat does, not long passages by scene kind
- The scene-setter already tags 800-word passages by kind of moment. It would also cut the reference into **beats**: 1–4 sentence spans, each tagged by what it does, in the scene-setter's own words, read off the book. Examples of tags: a narrator's comment after a line, an exchange that escalates, how a scene opens.
- Tags come from the model reading the book, so the code names no kind for any book.
- The writer gets **many short beats** instead of five long passages. These are 30 to 60 beats of the kinds the brief needs, within the same word budget.

### 2. Written beat by beat, each next to its exemplars
- The writer already writes in parts. Each part would carry the beats of the kinds that part needs, just before the task, framed as "this is how this author writes such a beat".

### 3. Rules shrink to what text can't say
- The fixed content rule stays.
- Facts and story context stay where they are (state, brief).
- Style rules default to off. A work may still keep rules the user writes.

### 4. Optimize commits text, not rules
- An optimize commit **pins or unpins exemplars** for a kind of beat instead of writing a rule. An example: "for a narrator's comment after a line, show these 6 beats".
- The reviewer still reads the author first, then the take. Its edit names author beats, quoted, that show what the take lacks.
- Revert, Reoptimize, `auto` and the comparer work as now. A commit just changes which text is shown, not what a rule says.
- Reviewing still yields **words** (the description), but they never reach the writer. Only the author's own text does.

### 5. Copying
- The copy check stays at 8 words on every take.
- Short beats make copying easier, so the writer's task says to write new lines in the manner of the beats, never their words.
- Code flags any take that shares more than 8 words with a beat it was shown. If copying becomes common, the next fix is to show fewer beats of that kind.

## What happens to PR 5

PR 5 (Redo with Optimize and Reoptimize, commits and revert, `auto`, boxed training gone) is the frame this needs. The change is only in what a commit edits. So PR 5 can merge as it is, with `optimize` editing rules, and this plan becomes the next PR. Or PR 5 waits for it. **Recommended: merge PR 5 first**, so each change can be read alone.

## The smallest test first: one probe, before any pipeline change

A probe outside the pipeline, like the technique probe, writes one scene: the stage D s01 brief and state. It runs on Haiku and on Sonnet ($0), 2 samples per arm.

| Arm | The writer gets |
|---|---|
| **now** | Today's packet: the 4,000 words of passages and run 5's three rules |
| **text** | The same 4,000 words of passages, no style rules |
| **beats** | 4,000 words of short beats, tagged by the scene-setter and picked by what the brief's moments need, no style rules |

- **Reads:**
  - The stand-in reader and two blind readers, isolated as in runs 2–5.
  - The blind readers answer Present and Holds, with one question added: does the narrator comment, joke or judge between the lines the way chapter 1's does? They answer in words with quotes.
  - The code checks copied runs against the whole book.
- **What would support the idea:**
  - **beats** carries the narrator's humour where **text** doesn't;
  - and it does so at least as well as **now**, without copying.
- **What would rule it out:** **beats** reads like **text**. Then the size and place of the text isn't what matters, and run 5's lead (a rule that names the trait) is the better path.

If the probe supports it, the next step is the pipeline change (sections 1–4) and a stage E chapter with `optimize: auto`.

## Questions for you (recommendation first)

1. **Run the one-scene probe before changing the pipeline?** Recommended yes. Earlier text-only tests failed, so it's cheap to check that short beats differ before rebuilding Optimize around them.
2. **Style rules default to off once text is the primitive?** Recommended yes, keeping user-written rules and the content rule.
3. **Merge PR 5 first?** Recommended yes.
