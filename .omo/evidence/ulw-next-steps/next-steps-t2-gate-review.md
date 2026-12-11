# Gate Review — plan todo 2 (OTL spec generator sync), commit 7f6a7d86

- recommendation: APPROVE (verdict: confirmed, failure_class: none, confidence: 0.95)
- originalIntent: Sync the OTL spec generator (V3 register + body) to the committed
  GAME-SPEC.md register so regeneration is safe/idempotent and §13 counts are honest.
- desiredOutcome: Regenerated docs/GAME-SPEC.md agreeing at 187 DONE / 5 PARTIAL / 0 OPEN
  across header, §13.2 and Appendix A.1, PARTIAL set exactly {04.24, 05.5, 05.6, 05.11, 09.10},
  02.5/07.8/07.15/09.2/09.21 DONE with caveats preserved, second run byte-identical,
  flip-gate catches a reopened row, scratch deleted, evidence log real.
- userOutcomeReview: Shipped artifact satisfies the outcome. Every claim element was
  independently re-observed (not taken from executor prose); the only semantic delta in
  the generated doc vs the pre-sync committed doc is the two honest count fixes plus the
  07.8/07.9 v2-verdict normalization addressed below.

## Checked artifact paths

- worktree /home/mark/worktrees/next-steps-t2, branch ulw/next-steps-t2, HEAD 7f6a7d86
- git show 7f6a7d86 (stat + name-status + full diff of gen-game-spec.py and GAME-SPEC.md)
- docs/GAME-SPEC.md (committed, grep + independent python parse)
- crates/ot-sim/tools/gen-game-spec.py (read header, V3 dict via ast, main logic lines 262-336)
- crates/ot-sim/tools/game-spec-body.md (grep "17 rows" hand-edit presence)
- docs/evidence/gameplay-gap-matrix.md (SRC, lines 282-283, verdict legend)
- .omo/evidence/task-2-next-steps-all-fronts.log (full read)
- .omo/evidence/task-2-baseline-regen.diff (head + line counts)
- /tmp/t2-scratch-task2 (absence), /tmp/gate-probe-t2 (own scratch, removed)

## Per-element findings (all independently observed)

1. Commit scope: `git show --stat 7f6a7d86` = exactly 3 files
   (game-spec-body.md, gen-game-spec.py, docs/GAME-SPEC.md), 200+/59-. No stray files.
2. Counts: own appendix-scoped parse of committed GAME-SPEC.md: 192 rows, 187 DONE,
   5 PARTIAL {04.24, 05.11, 05.5, 05.6, 09.10}, 0 OPEN. Header line 331 and §13.2 line 353
   and A.1 line 751 all read 187/5/0. `**carried**` count 0.
3. Closed five: 02.5/07.8/07.15/09.2/09.21 DONE in both Appendix and V3 dict (ast-parsed:
   V3 PARTIAL set identical). Caveat pins present in DONE rows: 02.5 "UNEVIDENCED",
   07.8 "BLOCKED-EXTERNAL" + no-ammo-model, 07.15 "AUTHORED", 09.2 "NOT claimed",
   09.21 "corpus gives no".
4. Idempotence: ran generator twice myself. md5 1daab9ebe478406f2fe41fe2b382b879 before,
   after run 1, after run 2; `git diff` empty; worktree clean except untracked .omo/.
   Matches log md5 exactly. No restore needed (nothing changed).
5. Flip-gate: reproduced in own scratch /tmp/gate-probe-t2. Control regen 187/5 with md5
   byte-identical to committed file; flipping V3 02.5 DONE->PARTIAL yielded 186/6 and row
   02.5 **PARTIAL**. Scratch deleted. Log's captured stdout/diff are real, not asserted-only.
6. Evidence log baseline: md5s in log (b0acd618…, 650fe4ba…, f806ec9d…) exactly equal
   `git show HEAD~1:<file>` md5s for all three files. Baseline diff saved (56+/195-,
   matches saved-diff line counts). Entries are captured output, not prose claims.
7. Scratch: /tmp/t2-scratch-task2 absent (ls: No such file or directory).
8. Dirty worktree: `git status --porcelain` = only `?? .omo/` (evidence + this report,
   untracked). Nothing stray in the commit.

## Adversarial classes

- stale_state: EXPLAINED. Pre-sync committed GAME-SPEC.md carried ~20k chars of
  hand-maintained paragraphs absent from the old body (18296 chars). Baseline regen with
  the stale generator/body reverted them (251-line churn, e.g. menu-table rows).
  Sync rebuilt the body from the committed doc ("17 rows" text now in body) and imported
  the 14 differing Appendix evidence texts into V3, so the final GAME-SPEC.md diff shrinks
  to 13 lines: two count fixes + two verdict normalizations. Generator SRC input unchanged.
- misleading_success_output: NOT FOUND. Log greps were cross-checked with independent
  parses and re-runs. Note: whole-file **DONE** count is 189 (two prose mentions outside
  Appendix); the register-scoped count is 187 and the log's greps were correctly scoped
  (header line, §13.2 heading, A.1 table).
- dirty_worktree: clean as above.

## Flagged risk adjudication: 07.8/07.9 v2-verdict IMPLEMENTED -> MISSING

Verdict: CORRECT per source, not a semantic regression.
SRC docs/evidence/gameplay-gap-matrix.md:282-283 reads:
07.8 `... | count 0, use refused | MISSING |` and 07.9 identically MISSING.
The appendix preamble (GAME-SPEC.md:498) states corpus columns are verbatim from SRC and
"the v2 verdict … describes the v2 crates, not this tree"; column header is "v2 verdict".
The pre-sync IMPLEMENTED was an unsynced hand edit contradicting the authoritative corpus.
v3 status stays **DONE** and row evidence text is unchanged, so no current-state claim moved.

## Slop / overfit pass (remove-ai-slops + programming criteria applied directly — skills unavailable in this runtime; only `bun` skill present)

- No tests added/modified/deleted; no test mirroring, tautologies, or deletion-only tests.
- Production change is a data-dict sync in the generator plus body text; no new abstraction,
  parsing, or normalization layer; diff is the minimum that makes regen faithful.
- NOTE (pre-existing, inherited verbatim, 3 occurrences before and after): 09.21's DONE row
  retains a "**Still PARTIAL:**" caveat sentence from the committed register. Faithful copy,
  not introduced slop; register wording cleanup is out of this todo's scope.
- NOTE: V3 holds 193 entries vs 192 SRC rows (one surplus, unused; counts derive from SRC
  rows joined to V3, hence 187 not 188). Harmless.
- NOTE: generator docstring still cites the old OpentanksLive/… SRC path while SRC points at
  docs/evidence/…. Pre-existing stale comment, untouched by this commit.

## Blockers

None. No violated criterion with evidence.

## Evidence gaps

- None blocking. The executor's scratch flip-gate was reproduced independently rather than
  merely trusted; the baseline diff file was spot-checked (head + counts), not line-audited
  in full — its md5 anchors and the explained churn make full audit unnecessary.
