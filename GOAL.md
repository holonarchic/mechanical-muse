# Testing goal

Set 2026-12-07; updated 2026-12-13 for [SPEC.md](SPEC.md) v1.1: the four-way test and blind pair reading are gone; Claude reads the finished chapters and judges them for discrepancies. Updated 2026-12-15: the read is done by two fresh blind readers and judged in words, as [docs/POST-MORTEM.md](docs/POST-MORTEM.md) requires; discrepancies are no longer counted against a cap.

**Build a harness that gets DeepSeek Flash to write a fanfic chapter of the test text (*Rascal Does Not Dream of Bunny Girl Senpai*, vol. 1) in which the female lead, Mai, has a different character's Adolescence Syndrome (Kaede's), and that reads identically to the original chapter in tone, writing style and content richness.**

This is harder than before: by default, the writer now sees none of the author's prose. If it falls short, we learn how much of a style a context set can carry.

## Who does what

| | Does | Never does |
|---|---|---|
| **DeepSeek Flash**, via DeepSeek's own API | Trains the style; plans and writes the chapter | Gives the final verdict |
| **User** | Picks the premise; approves paid runs; may read the results | Steers a run that counts |
| **Claude** | Builds the harness; adjusts the loop and who gets what context; reads the finished chapters and gives the final verdict | Writes or edits stories or rules; passes its findings to the writer or evaluator |

If the evaluator misses something, we fix how it works; we do not tell it what to look for. Claude's verdict names what is wrong; it never becomes an instruction in a profile.

## The test

**Question:** without interference, can Flash consistently emulate this writing personality?

- **Input:** the book and one premise line ([experiments/kaede-syndrome.yml](experiments/kaede-syndrome.yml)). Every prompt works for any book.
- **Benchmark:** chapter 1, about 11,800 words. Training uses chapters 2–5 only. Starting the work (the curator, from the book and the premise) may read the whole book, for facts.
- **Unattended:** once started, a run uses automatic training, then "write a chapter". Nobody steers it.
- **Starting profiles:** a run may inherit existing profiles, as any work would, whether trained automatically or steered by the user. The profiles it starts from are recorded and frozen, so every run of a test starts from the same ones. Each run starts with an empty work.
- **Consistent:** at least three chapters from the same harness and starting profiles. Failed runs count; no picking the best.
- **Reported with the result:** whether the starting style was trained automatically or steered. A pass from an automatic profile shows Flash found the style itself; a pass from a steered one shows it can keep to a style once shaped.

Between tests, Claude may change the harness, only in ways that would suit any book.

**Why these rules:** the question is whether *Flash* can do it, so nobody steers a run once it starts, and Claude never supplies style: it judges only finished chapters, and its findings never reach the writer or evaluator. Holding chapter 1 back shows it learned the author rather than the chapter. Several runs show it was not luck. The reasoning behind the engine itself is in SPEC.md §13.

## The verdict: a discrepancy read

The check looks for what gives a chapter away, not for what it shares with the book. Two fresh readers (Claude, with no earlier reads, results or notes) each read a finished chapter against chapter 1. They see only this section and the pass bar, the premise, chapter 1 and the chapter under a neutral name. Each lists every **discrepancy**: a concrete place where the chapter departs from the original's manner. Each one quotes the chapter, names what is off, and points to how chapter 1 does it.

| Kind | Examples of what counts |
|---|---|
| **Voice** | The narrator's attitude, humor or self-commentary slips; a line no character in the book would say that way |
| **Rhythm** | Sentence and paragraph length, pacing of dialogue against narration, how scenes open and close |
| **Register** | Word choice too formal, too plain, or in a genre's stock style |
| **Richness** | Thinner detail, interiority or banter than the original for the same kind of moment |
| **Story** | Facts that contradict canon or the premise; the syndrome not driving the plot |

Each discrepancy is **serious** (a reader who knows the book would notice it at once) or **minor**.

## Pass bar *(start)*

| Quality | Test | Pass |
|---|---|---|
| **Tone, style and richness** | Both blind reads | No serious discrepancy, and neither reader would take it for someone else's writing on the first page. Minor discrepancies are listed and weighed in words, never counted |
| **Story** | Both blind reads | No serious continuity or canon error |
| **Length** | Word count (code) | Every chapter within 15% of chapter 1 |
| **Originality** | Longest run of words shared with the book (code) | At most 8, apart from names and stock phrases |

The read is recorded in full with every chapter, so the user can check it. Style measurements by code may be recorded, but decide nothing.

**Weak spot:** Claude knows the book's style from reading chapter 1 and may be lenient or harsh in ways the user would not be. The user may read any chapter and overrule the verdict.

## Content rule

For any book: never sexualize a character who is a minor.

## Stages

| Stage | What | State |
|---|---|---|
| 1. Plumbing | One paid demo scene, on the old prototype | Passed 2026-12-08 |
| 2. Judge tests | Can Flash judge? Two paid tests | Failed the second, 2026-12-08; Claude judges the final chapters instead (2026-12-13) |
| 3. Development | Training, the curator, long stories | Built to SPEC 1.1 on 2026-12-13; tool calls checked on the real API |
| 4. Pilot | One unattended run | Ran on DeepSeek 2026-12-13 ([experiments/kaede-syndrome.yml](experiments/kaede-syndrome.yml)): a partial chapter, stopped by a harness bug (fixed), then by DeepSeek credit |
| 5. Test | Three or more unattended runs | Not passed. Tests 1–6: [docs/RESULTS-2026-12-13.md](docs/RESULTS-2026-12-13.md) |
| 6. Voice conformance (development, Claude only) | Stages A–C and outside-the-pipeline probes, on Haiku and Sonnet, to find what moves the voice before more DeepSeek runs | Under way: [docs/post-mortems/](docs/post-mortems/) |

Every paid run needs the user's approval.
