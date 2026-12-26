# Review: the judgement criteria and the criticism they give (2026-12-15)

Question (the user's): is the voice plateau caused by how output is judged, and by whether the judgement gives criticism the writer can use? Evidence: stage B's training log and packets (`experiments/results/kaede-stage-b/`), the editor probe's flag step (`experiments/results/editor-probe/*/flag-sample-*-step-1.md`), the technique probe's reads, and `packages/engine/src/training.ts`.

Short answer: yes, in three places. The critics in the pipeline find real faults, but (1) noise decides whether a fix is kept, (2) the criticism only ever says what to remove, never what the author adds, and (3) the development judge can't see partial progress. Each is fixable without Claude supplying any style.

## 1. Good criticism is thrown away by a noisy keep/drop rule

Stage B round 1. The discriminator's tells were specific and mostly right: lyrical closing lines, atmospheric openers, narration that explains a feeling the dialogue already carried, and "polished, sitcom-like" banter where the author is "jokey" with "abrupt cuts". The evaluator turned them into one sensible rule (`end-on-a-flat-line`).

The rule was dropped because the discriminator's score went from 0.89 to 0.90. The keep margin is 0.05. But a round's score rests on 12 binary calls (3 scenes × 2 author passages × 2 orders), and the sampling noise on 12 calls alone is about ±0.14. Round 2 then scored the same rule-free profile at 0.56, under the 0.6 target, and training stopped with "nothing to fix". So noise decided both the drop and the stop. Training has never had a fair test of whether its criticism works.

## 2. The criticism is one-sided: it subtracts, it never adds

Everything the in-pipeline critics say is about what to take out of the draft:

- **The discriminator** is asked "what gave the other one away": a fault of the imitation.
- **The evaluator** is allowed to name "something the author does that the drafts never do", but its findings in stage B are all about removal: cut the closing image, cut the mood opener, cut the explanation.
- **The flag step** (editor probe) lists draft paragraphs only, so it can only flag what is there. Sonnet's flags read "ornate", "decorative", "lyrical padding", with the fix "the author would state it plainly". Haiku's say the same: "cut it to a few short beats", "tighten".

That matches the outcomes. Prose made plainer reads closer: the readers ranked the plainer, drier version of each pair higher, and the editor pass helped a little. But every blind read names the same missing pieces, all of them things to add:

- the narrator's comic asides and self-mockery;
- the leering;
- the name gag;
- teasing from Mai;
- endings that deflate with a joke.

No critic in the pipeline is asked to look for what is absent, so nothing ever puts these back. Stripping the house style can't produce the author's signature. It only yields a plainer house style.

## 3. The development judge can't register partial progress

The blind read asks for every discrepancy against chapter 1, plus a first-page verdict. That has three effects:

- **Fault-finding always finds faults.** Every read so far ends with "a reader would notice within the first page", whatever changed. A plateau in these reads is partly the instrument.
- **Story and voice are mixed.** Canon slips (a name form, a train stop) carry the first-page verdict as often as voice does, so a voice gain can hide behind one canon slip.
- **The comparative read is what showed movement.** In the technique probe, the comparative reads (which of these is closest, and why) were the only measure that showed movement: the editor pass beat its own drafts for both readers. The discrepancy reads called every arm a fail. CLAUDE.md bans ranks, but a pairwise "which is closer, and why", answered with quotes, is still a judgement in words.

## Proposed changes (none made yet)

1. **Keep or drop an edit by a reasoned check, not a score.** For each scene, the comparer sees the before and after drafts and the tells that prompted the edit. It says in words whether the named fault is gone and whether a new one appeared. Keep the edit when that holds in most scenes. Drop the "target" stop entirely. This is the "reasoned discriminator" the stage B post-mortem already planned.
2. **Make the criticism contrastive: what the author adds, not only what to cut.** The discriminator and the flag step also answer: "Where in this draft would the author have done something the draft doesn't do at all? Point to the place in the draft and to the moment in the author's passage that shows it." This works for any book and names no style, because the evidence comes from the author's passages.
3. **Practice where the voice breaks.** Training's practice scenes are everyday, like a convenience store or a phone call. The voice breaks where the premise turns grave. Practice prompts should come from the work's own premise and kinds of moment, including the heavy ones.
4. **Development judge.** Add a pairwise comparative read against the previous best as the progress measure. Report Story apart from voice, so a canon slip doesn't hide a voice gain. Keep the discrepancy read for the pass bar.

## How to test it cheaply (Claude only, $0)

Re-run the flag arm of the editor probe on the same two Sonnet drafts, with the flag prompt also asking for additions. Have the same Opus readers do a comparative read: flag-additive, flag (subtractive), edit, and the drafts. If the additive flags put asides or comic deflation back in, and the readers notice, change 2 goes into the pipeline. Changes 1 and 3 are code changes to training, and are tested by a stage D run on cli:haiku.
