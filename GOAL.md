# Testing goal

Set 2026-12-07; updated 2026-12-13 for [SPEC.md](SPEC.md) v1.1: the four-way test and blind pair reading are gone; Claude reads the finished chapters and judges them for discrepancies. Updated 2026-12-15: the read is done by two fresh blind readers and judged in words, as [docs/POST-MORTEM.md](docs/POST-MORTEM.md) requires; discrepancies are no longer counted against a cap. Updated 2026-12-22 with the user's approval: training happens in the reader (Optimize, [SPEC.md](SPEC.md) §8); the bar is a convincing spinoff, decided by the user's read, which a stand-in reader gives while the user is away.

**Build a harness that gets DeepSeek Flash to write a fanfic chapter of the test text (*Rascal Does Not Dream of Bunny Girl Senpai*, vol. 1) in which the female lead, Mai, has a different character's Adolescence Syndrome (Kaede's), and that reads identically to the original chapter in tone, writing style and content richness.**

This is harder than before: by default, the writer now sees none of the author's prose. If it falls short, we learn how much of a style a context set can carry.

## Who does what

| | Does | Never does |
|---|---|---|
| **DeepSeek Flash**, via DeepSeek's own API | Plans and writes the chapter; reviews its own takes and optimizes the writing rules (Optimize `auto`) | Gives the final verdict |
| **User** | Picks the premise; approves paid runs; gives the deciding read (or a stand-in gives it, see below) | Steers a run that counts |
| **Claude** | Builds the harness; adjusts the loop and who gets what context; runs the blind reads and the stand-in read of finished chapters | Writes or edits stories or rules; passes its findings to the writer or reviewer |

If the reviewer misses something, we fix how it works; we do not tell it what to look for. Claude's verdict names what is wrong; it never becomes an instruction in a profile.

## The test

**Question:** without interference, can Flash consistently emulate this writing personality?

- **Input:** the book and one premise line ([experiments/kaede-syndrome.yml](experiments/kaede-syndrome.yml)). Every prompt works for any book.
- **Benchmark:** chapter 1, about 11,800 words. The reviewer and comparer read chapters 2–5 only. Starting the work (the curator, from the book and the premise) may read the whole book, for facts.
- **Unattended:** once started, a run is "write a chapter" with `optimize: auto`: each scene gets one Optimize, and the comparer reverts it only if it prefers the original take in both orders. Nobody steers it.
- **Starting profiles:** a run may inherit existing profiles, as any work would, whether shaped by earlier `auto` runs or steered by the user. The user's own Optimize redos happen outside test runs and count as a steered starting profile. The profiles it starts from are recorded and frozen, so every run of a test starts from the same ones. Each run starts with an empty work.
- **Consistent:** at least three chapters from the same harness and starting profiles. Failed runs count; no picking the best.
- **Reported with the result:** whether the starting style was trained automatically or steered. A pass from an automatic profile shows Flash found the style itself; a pass from a steered one shows it can keep to a style once shaped.

Between tests, Claude may change the harness, only in ways that would suit any book.

**Why these rules:** the question is whether *Flash* can do it, so nobody steers a run once it starts, and Claude never supplies style: it judges only finished chapters, and its findings never reach the writer or reviewer. Holding chapter 1 back shows it learned the author rather than the chapter. Several runs show it was not luck. The reasoning behind the engine itself is in SPEC.md §13.

## The bar: a convincing spinoff

A fan who knows the book reads the whole chapter as a convincing spinoff in this author's voice. It need not be indistinguishable from the author.

### 1. The user's read decides

The user reads each chapter end to end and answers in words: does it read as a spinoff of this author they would keep reading, and where, if anywhere, did it stop feeling like one.

**While the user is away,** a stand-in gives this read: a fresh subagent with its own isolated context. It sees the bar above in the user's words, the premise, chapter 1 (the fan's knowledge of the book) and the chapter under a neutral name. It sees no earlier reads, results, plans, or which harness wrote it. Its read is recorded as "the user's read, by a stand-in reader while the user is away". The user may read any chapter and overrule it.

### 2. Two blind readers support it

Two fresh readers (Claude, with no earlier reads, results or notes) each read the chapter against chapter 1, under a neutral name, and answer in words:

| Question | What it asks |
|---|---|
| **Present** | Which of the author's recognisable traits show up in the chapter, each quoted from the chapter beside where chapter 1 does it. The readers find the traits themselves, in chapter 1 |
| **Holds** | Does the voice last the whole chapter, or is there a stretch where it slides into another register? Where, quoted |
| **Breaks** | Canon or story errors that would pull a fan out, each **serious** (a fan would notice at once) or **minor** |

### 3. Code checks

| Check | Pass |
|---|---|
| **Length** | Within 15% of chapter 1 |
| **Originality** | Longest run of words shared with the book at most 8, apart from names and stock phrases |

## Pass bar

**Three unattended chapters in a row** from the same harness and starting profiles (failures count), where for each:

- the user's read (or the stand-in's) accepts it;
- both readers find the author's signature present and holding throughout;
- neither reader finds a serious break;
- both code checks pass.

Every read is recorded in full with its chapter. Style measurements by code may be recorded, but decide nothing.

**Weak spot:** Claude knows the book's style from reading chapter 1, and the stand-in is a Claude too, so it may be lenient or harsh in ways the user would not be. That is why the user may overrule it.

## Content rule

For any book: never sexualize a character who is a minor.

## Stages

| Stage | What | State |
|---|---|---|
| 1. Plumbing | One paid demo scene, on the old prototype | Passed 2026-12-08 |
| 2. Judge tests | Can Flash judge? Two paid tests | Failed the second, 2026-12-08; Claude judges the final chapters instead (2026-12-13) |
| 3. Development | Training, the curator, long stories | Built to SPEC 1.1 on 2026-12-13; tool calls checked on the real API. Boxed training replaced by Optimize in the reader, 2026-12-22 (SPEC 1.2) |
| 4. Pilot | One unattended run | Ran on DeepSeek 2026-12-13 ([experiments/kaede-syndrome.yml](experiments/kaede-syndrome.yml)): a partial chapter, stopped by a harness bug (fixed), then by DeepSeek credit |
| 5. Test | Three or more unattended runs | Not passed. Tests 1–6: [docs/RESULTS-2026-12-13.md](docs/RESULTS-2026-12-13.md) |
| 6. Voice conformance (development, Claude only) | Stages A–C and outside-the-pipeline probes, on Haiku and Sonnet, to find what moves the voice before more DeepSeek runs | Under way: [docs/post-mortems/](docs/post-mortems/) |

Every paid run needs the user's approval.
