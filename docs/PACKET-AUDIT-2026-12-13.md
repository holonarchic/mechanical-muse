# Packet audit, 2026-12-13

After five tests the chapters still read as "grave, clipped literary minimalism" against chapter 1's "chatty, joking light novel" (both blind reads). The user asked why this was not found on paper before testing. This audit does that on-paper check, from the model's side.

For each agent, I took one real logged packet from today's Haiku runs and asked two questions:
1. Could a capable model produce what this agent must produce from this packet alone, for this book's manner?
2. What can its output express, and what can it structurally never express?

Sources:
- the packets under `workspace/works/kaede-voice-3-run-1/log/packets/` (fifth test) and `workspace/profiles/bunny-style/training/packets/` (fifth-test training);
- [SPEC.md](../SPEC.md) §4 (the context model) and §8 (Optimize);
- the prompts in [prompts/](../prompts/).

It is analysis only; nothing in the harness was changed.

*Status: written in full before the user closed this line of work, on 2026-12-13 at about 23:59 UTC. It was not reviewed against a sixth-test result, because that run was stopped before its first scene.*

## A measurement first, because it changes the diagnosis

Code measurements decide nothing under GOAL.md, but this one corrects a claim in the post-mortem. By paragraph shape, chapter 1 is as short and dialogue-heavy as the generated chapters:

| | Paragraphs | Words a paragraph | Paragraphs of 60+ words | Paragraphs that open with dialogue |
|---|---|---|---|---|
| Chapter 1 | 763 | 15.4 | 18 | 468 (61%) |
| Fifth test | 555 | 14.2 | 10 | 330 (59%) |

So the compression rules match the book's **surface form**. That is why the comparer keeps them; its reason in the fifth test's training was that B was "closer to the reference's light banter and clipped sentences".

The post-mortem said compression causes the "clipped" manner. That is only partly right. The book is also built of short lines. The difference the blind reads describe is **what the short lines say**:
- the narrator's asides, jokes and explanations;
- provocation and teasing in the dialogue;
- a casual register.

The generated short lines instead report action and withhold feeling. The failure is in content and stance, not paragraph shape. Only one trained rule directly forbids that content: `narration-reports-and-moves-on`, which says meaning is carried by gesture and the spoken line, never by what it meant.

## Agent by agent

### Curator: starts the work

**Packet (fifth test, 80,521 tokens):**
- `prompts/curator.md`, the `minors` item, state and outline formats;
- the work's rules and settings, and a listing of outline and state;
- **the whole book (78,224 tokens)**;
- the premise note, and the task.

**1. Can it do its job?** Yes, for facts and for naming the manner: it has everything. It wrote a correct "Mood and voice" line in `outline/book.md` ("Light-novel comedy, teasing and quick, with a cold edge underneath") and plausible voice adjectives in each character file.

What is misleading: the task says "every fact the story needs must be in these files", in one pass, under tight caps (800 tokens a snapshot, 1,500 for key facts). The curator cannot know what later scenes will need. It left out Nasuno and the phone's backstory, and the writer later invented around both.

**2. What can its output express?**
- Facts in its own words.
- The manner only as a **description**: a mood line, voice adjectives, or a rule.
- Its prompt forbids carrying prose ("Take facts from a reference, never its prose"; "Never quote the reference's prose in a rule").

**Structural limit:** it is the only story agent that sees the book, it runs once, and it can hand on the author's manner only as adjectives. Whatever it does not write down is lost for the rest of the run.

### Planner: writes the brief

**Packet (ch01/s02, 5,341 tokens):**
- `prompts/planner.md`, `minors`;
- `outline/book.md`, the act file, key facts, threads;
- recent story text (1,710 tokens);
- the brief template, and the task.

It can read state files with tools. It never sees the reference (SPEC §4).

**1. Can it do its job?** For plot, yes. For manner, no. It sees the mood line but no prose by the author, and it is told to produce the brief template, which has no section for tone, register or non-event material. The template's sections are:
- purpose, beats, POV and setting, setting palette, cast state;
- threads, callbacks, lore, must-not;
- ends on.

Its rules, "write every beat in order" for the writer and "Ends on: the image or beat the scene lands on", define a scene as a sequence of events ending on an image.

**2. What can its output express?** Events, constraints, callbacks to earlier scenes, an ending image.

**Structural limits:**
- It **cannot** express a scene's proportion of commentary to action, a joke's placement, an aside, or tone. The template has nowhere to put them.
- The brief is the writer's main instruction (1,300 tokens in s03), so this limit becomes the writer's.
- "Ends on: the image" also contradicts the trained rule `scene-ends-on-a-line`.

### Writer: writes the scene

**Packet (fifth test, ch01/s03, about 7,900 tokens):**
- `prompts/writer.md` and `minors`;
- 8 profile items (about 1,000 tokens of instructions);
- 3 reference passages (about 1,700 tokens, about 1,300 words);
- key facts and 4–5 state files (including each character's "voice in dialogue" adjectives);
- recent story text, the brief (1,307 tokens), and the task.

In the sixth test it also gets `outline/book.md`.

**1. Can it do its job?** Not for this book's manner. The packet's instructions point one way and its examples are too few to point the other:
- The rules all describe what to remove or how to cut, and the four before/after pairs all shorten a sentence.
- No rule and no example shows an addition: an aside, a joke beat, an explanation, a "……" silence.
- The author's prose is about 1,300 words, against about 2,300 tokens of rules and brief that say what to do.
- `writer.md` tells it to "follow" the rules and "learn the manner" from the passages. When they disagree, a model follows the explicit instruction.

The character voice adjectives ("Quick, sarcastic, teasing, deflects with a joke") were present and did not produce that voice. In both blind reads, Sakuta never provokes.

**2. What can its output express?** Anything. It is the one agent with no structural limit on its output. What limits it is its input.

### Record keeper: updates state, flags contradictions

**Packet (ch01/s02, 4,892 tokens):**
- `prompts/record-keeper.md` and state formats;
- key facts, the state files the planner chose and the ones the brief names;
- threads, the last 10 timeline lines;
- the brief, the scene, and the task.

**1. Can it do its job?** It can check the scene against the state, and only against the state. It never sees the reference (SPEC §4), and its prompt says "Flag only what you can source; do not judge style".

In the fifth test it flagged no contradictions, while the blind reader found three serious canon errors (the cat, the phone, the basketball team). All three concern facts the state never held.

**2. What can its output express?** Contradictions between scene and state, and state updates.

**Structural limits:**
- It **cannot** express a canon error the state does not cover.
- It cannot express any problem of manner.
- So the send-back for contradictions (2c324dd) can never fire on the failures the blind reads find most.

### Evaluator: finds faults and proposes edits in training

**Packet (fifth-test training, 11,403 tokens):**
- `prompts/evaluator.md`;
- **2 passages of about 2,400 tokens each**;
- the context set (941), earlier rounds (957);
- 3 drafts of about 950 tokens each (600-word practice scenes);
- spoken lines side by side (803), its last answer, and the task.

**1. Can it do its job?** It can see the gap: it has long stretches of the author next to the drafts. But it cannot **say** the main gap in the form the task demands:
- **Faults must quote the draft.** The JSON asks for `"quote": "exact words from a draft"`, and code checks it. You can quote what a draft does, not what it never does. "The narrator never comments on what is happening" has no quote. It is the biggest gap in both blind reads, and it is unstatable as a fault.
- **An example's "before" must be copied from a draft**, and the "after" is the evaluator's own text (a rule may not copy the reference's wording). So an example can only show the model's own sentence changed. Today all four pairs are deletions. An additive pair is possible in principle (a plain line, then the line with an aside), but the evaluator is working from faults it can quote, which are things present, so it proposes cuts.
- **"Correct only the gap. Make no rule for what the writer already does."** This is right, but with faults restricted to what is present, "the gap" in practice means excess, not absence.
- **Rules must suit any scene, with no characters.** The book's narrator is a person, Sakuta, and his commentary is the manner. A rule can describe a narrator's stance in general terms, but the practice scenes have no Sakuta to try it on (see the scene-setter).

**2. What can its output express?**
- Rules about what to stop doing.
- Deletions shown as examples.
- Dialogue moves, since the side-by-side spoken lines arrived; that is where its only additive rules came from ("answer with a question or tease").

**Structural limit:** it cannot express an absence as a fault, so the loop can trim but not add.

### Comparer: says which of two versions is closer

**Packet (fifth-test training, 3,961 tokens):**
- `prompts/comparer.md` (89 tokens);
- **4 passages of about 570 tokens each** (350-word slices);
- version A, version B, and the task.

**1. Can it do its job?** It can rank two drafts by surface likeness to four short slices. Its stated reason in this round was form: "short tagged dialogue, quick back-and-forth, and understated beats". Short slices show form well and stance poorly: a 350-word slice rarely holds a full commentary paragraph in context.

**2. What can its output express?** "A" or "B", in both orders (SPEC §8).

**Structural limits:**
- It **cannot** express "neither is close" or "how far".
- A rule wins by being less unlike the author than the model's default, never by being like the author.
- With two drafts by the same model, the comparison measures the rule's effect on the model, not the distance to the book.

### Scene-setter: writes practice prompts (training)

**Packet (5,049 tokens):** `prompts/scene-setter.md`, `minors`, 8 passages, and the task: "far: 8, near: 1".

**1. Can it do its job?** It writes good prompts for practice in the abstract. But SPEC §8 asks for scenes "mostly far from it in situation and imagery", for originality, and the prompts it wrote all share a shape:
- strangers (Ren, Aoi, Mizuki);
- a conflict;
- an explicit stake ("If they leave without talking, their friendship may not survive the week").

**2. What can its output express?** Situations with stakes, for unnamed characters.

**Structural limits:**
- Practice never contains the book's narrator, a running joke, a scene of pure banter, or an explanatory aside, because the prompts are dramatic set-ups about strangers.
- Training therefore learns how to write *a* tense scene in short lines, not how *this narrator* talks.
- The far setting is deliberate, but it means the narrator's persona is never practised.

## The pipeline as a whole

The book's manner enters the pipeline once, as the whole text, in the curator's packet. After that it travels only as:
- **descriptions**: a mood line and voice adjectives;
- **rules**: subtractive by construction (faults quote drafts; examples edit drafts);
- **short slices of the author**: 1,300 words to the writer, 1,700 to the comparer, 4,800 to the evaluator.

None of these routes can carry the *content* of the narration, which is what the blind reads find missing:
- adjectives don't carry it (test five);
- the rules can't ask for what drafts lack;
- the slices are outweighed by instructions in the writer's packet and too short to show stance in the comparer's.

Meanwhile **the optimisation target is not the verdict**:
- Training optimises: "is draft B less unlike four 350-word slices than draft A, at 600 words, about strangers?"
- The verdict asks: "would a reader who knows the book notice, across 11,800 words, with these characters?"

A rule can win the first every time and never move the second. That has been the record so far: rules kept in rounds 5, 8, 12, 14 and 19; the blind verdict unmoved.

This was all knowable from SPEC §4, §8 and the prompts, without a run.

## The post-mortem's planned changes, checked against the audit

The post-mortem listed six places to look. The sixth test adds a seventh, which is in progress: the writer gets `book.md`.

| # | Change | What it does, by the audit | Fixes a structural limit, or treats a symptom? |
|---|---|---|---|
| 0 | Writer gets `book.md` (sixth test) | Adds one more description of the manner to the writer's packet. Character voice adjectives were already there and did not work. | **Symptom.** A description is the route already shown not to carry the manner. A small effect at most is expected. |
| 1 | Carry the manner to the writer (a brief section, or book.md) | Same route as 0, at scene level. | **Symptom**, unless the section carries prose rather than adjectives. |
| 2 | More author prose for the writer | Raises the one route that does carry manner (examples), against the instructions. | **Structural, partly.** It changes the balance in the writer's packet. It is limited by the originality check and by passages being chosen by position, not by kind of moment. |
| 3 | Training can undo itself (re-test removals, stronger evidence, longer excerpts) | Stops the ratchet. Longer excerpts expose compression's cost. | **Partly.** It fixes the one-way ratchet, but the loop still can't express absences or rank against the author. |
| 4 | Let a scene hold more than beats | Gives the brief a place for non-event material and drops the conflicting "Ends on" image. | **Structural** for the brief: it removes a limit on what the planner can express. |
| 5 | Canon basics in state | Fills the specific gaps (pets, possessions, clubs). | **Symptom.** The limit is that nothing after the curator can consult the book. Some other fact will be missing next time. |
| 6 | Two readers a chapter | Measures noise. | Neither. It is measurement, not pipeline. |

### Missing from the list

These are the limits the audit finds that no planned change touches. All are generic.

1. **Absence cannot be a fault.**
   - The evaluator's fault format needs a draft quote.
   - A fault backed by a *passage* quote ("the author does this here; no draft does") would let the loop ask for what drafts lack.
   - The rule text would still be in the evaluator's own words, so this need not break the originality rule.
2. **Examples cannot be additive in practice.**
   - The schema allows a "before" line from a draft and an "after" that adds something, but the evaluator only reaches for cuts.
   - Making room for additive examples, or for short author-manner demonstrations written fresh by the evaluator, is a change to what the evaluator is shown and asked, not to what it should find.
3. **The comparer has no absolute signal.**
   - A discrimination check would give one: can the comparer tell a real author passage from a draft on the same kind of moment?
   - That measures distance to the book, where the current A/B ranking cannot.
4. **Practice scenes never include the narrator's persona.**
   - Practice prompts are about strangers in dramatic set-ups.
   - Prompts that cover the *kinds of moment* the reference has (banter, explanation, a comic beat, an aside) would let training practise stance as well as form. Their proportions can be read off the reference, still far in situation.
5. **The planner never sees the author.**
   - It decides each scene's mix of event and non-event, but has only adjectives to go on.
   - A passage or two in its packet, or a manner section it must fill, would give it something to plan from.
6. **Nothing downstream of the curator can look up canon.**
   - SPEC §4 lets the curator get "reference facts when asked".
   - The same for the planner and record keeper, as facts not prose, would close the canon gap in general rather than patch it fact by fact.
7. **Training's target is not the verdict.**
   - Every round could end with a small "would a reader notice?" check on a longer excerpt, by the same blind setup as the chapter read.
   - That would show whether kept rules move the verdict at all.
8. **The model is a stand-in.**
   - All of this is measured on Haiku.
   - Before any conclusion about GOAL.md, the most structural change should be checked once on Flash.

## Summary

- **The diagnosis, sharpened:** the pipeline can carry the book's facts and its surface form, but not the **content and stance of its narration**. Every route the manner could take after the curator is either a description, a subtraction, or a short slice outweighed by instructions.
- **Most of the planned changes treat symptoms.** The structural ones are 2 (more author prose to the writer) and 4 (a brief that can hold more than beats), and partly 3.
- **The deepest limits are not on the list:**
  - the evaluator cannot state an absence;
  - the comparer cannot say how far a draft is from the author;
  - practice never exercises the narrator;
  - nothing after the curator can look up the book.
