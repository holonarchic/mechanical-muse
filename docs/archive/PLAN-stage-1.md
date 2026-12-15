# Plan: stage 1 paid runs

Written 2026-12-09; revised 2026-12-13 for [SPEC.md](../../SPEC.md) v1.1, which cuts the four-way test and the held-back checks. **Status: approved 2026-12-13, then carried out:** stage 2 passed on the real DeepSeek API on 2026-12-13 (see [RESULTS-2026-12-13.md](../RESULTS-2026-12-13.md)). Archived 2026-12-15. Each paid step needs the user's approval ([GOAL.md](../../GOAL.md)).

This covers SPEC §11 stage 2, "Proof on DeepSeek": train a style by hand, and check that tool calls work on the real API. It runs after the code cut ([CUT-LIST.md](CUT-LIST.md)), which is free.

## Setup (free)

- Add the book as a reference, with chapter 1 left out: it is the benchmark.
- Profiles: `light-novel` → `bunny-style`, with the reference set on `bunny-style`.
- Defaults: `deepseek-flash`, low effort, `referenceForWriter: none` (the writer never sees the book).

## Steps

| Step | Calls | Tokens in / out (est.) | The user's part |
|---|---|---|---|
| 1. Scene prompts: the scene-setter writes the practice prompts | 1 | 5k / 7k | Check that they are new scenes, not retellings |
| 2. Five steered rounds. Each: 3 drafts, comments, proposals, 3 redrafts, blind picks | ~38 (7–8 per round) | 75k / 250k | Comment and pick every round; the slow part |
| 3. Tool-call check: start a small work from the book and a premise, Continue once, Keep | ~6 | 230k / 45k | None |
| **Total** | **~45** | **~310k / ~300k** | |

The estimates assume about 7k output tokens per call, about 95% of it hidden reasoning, as in the two judge tests (52k/342k and 81k/368k over 48 calls each). Step 3's input is mostly the whole book, read once to start the work.

## Cost

DeepSeek's current rates were not confirmed from its own price page; third-party figures disagree.

| Assumed price ($ per M tokens, in / out) | Steps 1–3 |
|---|---|
| 0.30 / 1.20 (V4.1 Flash peak, per Oct 2026 sources) | about $0.45 |
| 0.15 / 0.60 (same, off-peak) | about $0.23 |
| Worst case: every call hits its output cap, peak prices | about $1.10 |

**Safeguard:** set the overall budget to $1.50 after entering the real prices from DeepSeek's page. The engine warns at $1.20 and stops at $1.50. The engine's default prices are stand-ins set high, so with them it would count about twice the peak estimate.

## How it runs

- The user drives the rounds on the Training page (`npm run muse -- serve --spend`): the comments and picks are the user's.
- Claude runs steps 1 and 3 on request, reports what came back, and checks the packets held what they should. Claude writes no rules or comments.
- After step 1, the estimate is redone with real prices and real token counts.
- The final verdict on finished chapters comes later, in the pilot and test (GOAL.md), as Claude's discrepancy read.

## Sources for prices

- [DeepSeek Models & Pricing](https://api-docs.deepseek.com/quick_start/pricing) (official; check here first)
- [Puter: DeepSeek API pricing (Oct 2026)](https://developer.puter.com/tutorials/deepseek-api-pricing/)
- [DEV: DeepSeek V4 API pricing](https://dev.to/hassann/deepseek-v4-api-pricing-2j8f)
- [DEV: DeepSeek API pricing 2026](https://dev.to/khushi_dubey/deepseek-api-pricing-2026-models-token-costs-and-how-to-optimize-536f)
