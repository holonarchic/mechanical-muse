# Post-mortems

Every test gets a post-mortem before the next change is made. That covers every experiment, ablation, training run and probe. The post-mortem examines what each agent actually did. Its job is to confirm or rule out the hypotheses the test was run for, and to name the one change the next test makes.

Two words are kept apart. The **judge** is the blind readers who grade a test: it exists for development only and is never part of a run. Inside the pipeline, the **reviewer** proposes rule edits (Optimize) and the **comparer** decides, in `auto`, whether an Optimize stays. The user's read, given by an isolated stand-in subagent while the user is away, decides the pass (GOAL.md).

**No metric scoring of semantic output.** Whether writing sounds like the author is judged in words: a verdict, the reasons for it, and quotes. Never by a count, a rank or a percentage. Counts of discrepancies, hit rates and scores are not the measure and are not compared across tests. Only checks that aren't semantic stay numeric: length, the copied-run check, call counts and sizes.

Post-mortems live in `docs/post-mortems/<date>-<test>.md`, and they are committed. Trained profiles are not: they are disposable test output, kept in the ignored `workspace/`.

## 1. Before the test

Write down what the test is for in the post-mortem file, before any results exist:

- **Hypotheses:** what the test should show if each one is true, and what would rule it out.
- **The one change** from the previous test. If more than one thing changed, list them all and say which results can't be told apart.
- **The setup:** model, profile, experiment file, commit, and what was paid (it should normally be nothing).

## 2. Evidence to gather

| Evidence | Where it comes from |
|---|---|
| Run report: words, length off, longest shared run, flags, stop reason | `experiments/<name>/run-N.json` |
| **Behaviour sheet:** calls, inputs and their sizes, tools offered and used, reference lookups, retries, and the writer's output against its targets | `run-N-behaviour.md`, written with each run, or `muse behaviour works/<name>` |
| Optimize log: for each commit, the reviewer's findings (author quote, take quote) and edits, and the comparer's reasons in both orders, or why it was reverted | `log/optimize.json`, `muse commits <work>` |
| Blind reads: 2 per chapter, by fresh readers that see only GOAL.md's verdict and pass-bar sections, the premise, chapter 1 and the chapter under a neutral name | `run-N-read-a.md`, `run-N-read-b.md` |
| Packets read in full: at least one early and one late call for each agent | `muse packet works/<name> <file> --full` |

Book text is never committed. Quote it in at most 8 words, and redact passages to their first 6 words plus a word count.

## 3. The examination

Work through these in order. Each answer must cite the evidence for it: a packet file, a sheet line or a reader's quote.

1. **Results against the pass bar.** Length, originality and flags. Then each reader's verdict and reasons, with the discrepancies they name. Compare with the previous test in words: which faults are gone, which remain, which are new, and whether the voice moved toward the author or only changed.
2. **Agent by agent.** For each agent, answer three questions. Did it get what it needed? Look at the inputs, anything left out, and whether it was offered tools. Did it do its job? Look at the reply against its prompt, its tool use and its retries. What did it do that nobody asked for?
3. **Trace every fault the readers agree on to where it started.** For each fault the readers agree on, find the first point where it appears: the outline or state (curator), the brief (planner), the draft (writer), or a missing fact that a lookup would have given. A fault in the draft that the brief asked for belongs to the planner.
4. **Hypotheses.** Mark each one confirmed, ruled out or still open, and give the evidence. A hypothesis is only ruled out by a result that would have been different if it were true.
5. **Noise.** List the flags and checks that fired with nothing wrong, so the next reading can discount them.
6. **The next change.** Name one change, the hypothesis it tests, and what result would confirm it or rule it out. Changes that fix plumbing (noise, crashes, limits) can go along with it, but they must be listed.

## 4. Template

```markdown
# Post-mortem: <test> (<date>)

## What the test was for
Hypotheses, the one change, the setup.

## Results
Table: run, words, length off, shared run, flags. Then each read's verdict and the faults the readers agree on, in words.

## What each agent did
Curator · planner · writer · record keeper · scene-setter · reviewer · comparer: inputs, job, surprises.

## Where the faults start
Fault → first appearance → why.

## Hypotheses
Confirmed / ruled out / open, with evidence.

## Noise

## Next change
```
