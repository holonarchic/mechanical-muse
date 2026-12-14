# Technique probe: results (2026-12-14)

The protocol is in [../../probes/README.md](../../probes/README.md). The writer was the claude CLI on sonnet at default effort, with no tools. There were 8 calls, at $0 on the plan.

## Run

- **Baseline check:** "rebuilt passages match the upper-bound probe" (`baseline-check.txt`). Before the run I fixed two things in `technique-probe.ts`:
  - The upper-bound probe started each block at the first paragraph at or after 40% of the chapter's lines. The first version of the script started at the word midpoint less 750 words, so two of the four passages came out different.
  - The head check's regex did not allow CRLF line endings.

  The rebuilt passages now start at the same places and match the baseline's word counts on a whitespace count. The `[… N words redacted]` figures in the prompts are a few words higher because the redaction counts tokens instead.
- **Retrieval for `rewrite`:** the chapter 4 window starting "How could he turn their disinterest" (score 28.35). The next four were close: ch. 5, 27.58; ch. 4, 27.40; ch. 3, 27.03; ch. 4, 26.58. Details are in `meta.json`.
- **Copied runs over 8 words against the book:** 0 in all eight samples. No arm is disqualified on copying.
- **Words** (asked for about 1,500):

  | Arm | Sample 1 | Sample 2 |
  |---|---|---|
  | labeled | 1,414 | 1,442 |
  | rewrite | 1,535 | 1,357 |
  | continue | 1,531 | 1,525 |
  | edit | 1,258 | 1,073 |

## Reads

- **Discrepancy reads** (`<arm>-sample-N-read.md`): one fresh Opus reader per sample, working under a neutral name (`key.json`). All eight readers said no: a reader who knows the book would not take any of them for the author. They name the same faults in every arm, and they are the faults the upper-bound reads found:
  - The narration is hushed and literary, not deadpan and digressive.
  - Sakuta is earnest, with no lechery and no self-undercutting.
  - Mai is cold, not impish.
  - Each scene ends on a held solemn image, not a gag.

  Six of the eight also say that Mai's own invisibility leaks into a premise meant to replace it. That starts in the premise ("People's eyes pass over Mai"), not in any arm.
- **Comparative reads** (`compare-read-a.md`, `compare-read-b.md`): ten samples shuffled under neutral names. Here they are closest first:

  | Rank | Reader A | Reader B |
  |---|---|---|
  | 1 | rewrite-2 | edit-2 |
  | 2 | edit-2 | labeled-1 |
  | 3 | *upper-bound-2* | *upper-bound-2* |
  | 4 | edit-1 | rewrite-2 |
  | 5 | continue-1 | edit-1 |
  | 6 | *upper-bound-1* | *upper-bound-1* |
  | 7 | rewrite-1 | continue-1 |
  | 8 | labeled-1 | rewrite-1 |
  | 9 | labeled-2 | labeled-2 |
  | 10 | continue-2 | continue-2 |

## Against "What would count"

- **Moves:** no arm. Neither reader put both of any arm's samples above both baseline samples.
- **edit** comes nearest:
  - edit-2 sits above both baselines in both reads.
  - In both reads, each edit sample ranks above its own draft.
  - Both readers spotted the draft/edit pairs unprompted. Both said the plainer, drier version of each pair reads closer to the author, and that richer prose helped in no pair.

  But that gain is in register, not in the narrator's voice. The readers say the edits still lack the asides, the leering, the name gag and the comic deflation, and they would not pass by the scene's end.
- **rewrite:** split. Reader A ranked rewrite-2 first, for its self-turning asides. Reader B ranked it fourth, saying its cleverness is the writer's, not Sakuta's. rewrite-1 sits below both baselines in both reads.
- **labeled:** split as well. labeled-1 is second for B, for the single "top ten things a healthy young man" line, and eighth for A. labeled-2 is near the bottom in both reads, with canon slips.
- **continue:** doesn't move. continue-2 is furthest in both reads.
- **Would any pass?** Both readers said one or two might hold a knowing reader for a few paragraphs: rewrite-2 and edit-2 for A, edit-2 and labeled-1 for B. Neither reader thought any would last to the end of the scene.

Book text: the prompts are redacted. I scanned the samples and reads for runs over 8 words shared with the book. I cut the reads' few longer book quotes with an ellipsis, and say so in each read's header.
