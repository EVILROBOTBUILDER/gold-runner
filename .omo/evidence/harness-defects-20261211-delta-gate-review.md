# Gate Review (Delta) — harness-defects-20261211

recommendation: APPROVE
confidence: HIGH

## originalIntent
Close the prior gate review's top follow-up: the `npm_config_cache` check for npx MCP servers ran only under `--check-live`, while the pre-commit hook runs the plain validator — so a future commit could strip the cache, pass the hook, and fail only after sync. Also correct one inaccurate evidence claim (dead `github-official` log pair recreated by the running broker) and disclose the `quick` variant high→low change. Standing requirement: the harness "cannot break like this again".

## desiredOutcome
The npx-cache check fires on the always-on (pre-commit) validator path against the repo `agent/mcp.json`; missing/malformed repo file fails rather than skips; no regression in the rest of the validator; evidence file accurately describes the log-pair removal (cosmetic, recreated) and discloses the variant change.

## userOutcomeReview
From the user's seat: committing a stripped `npm_config_cache` now fails the pre-commit hook before it can be synced live — exactly the failure mode the prior review flagged. I reproduced this myself (below), not just read the claim. The evidence-file corrections are present verbatim. No live restart, no secret output, no history rewrite, no test weakening. The one cosmetic wart (duplicate error lines when repo AND live are both bad under `--check-live`) does not change the gate outcome and is a NOTE, not a blocker.

## Checked artifacts
- `git -C /home/mark/projects/omo-harness-config diff f9f4d95 e7af75b` (delta; commit e7af75b, clean tree, synced)
- `/home/mark/projects/omo-harness-config/validate-omo-config.py` (read in full)
- `/home/mark/projects/omo-harness-config/agent/mcp.json`
- `/home/mark/projects/omo-harness-config/.git/hooks/pre-commit` (runs plain validator, blocks on failure)
- `/home/mark/omo/.omo/evidence/review-work-20261211/R10-npx-gate-always-on.txt`
- `/home/mark/omo/.omo/evidence/review-work-20261211/R1R2-validator.txt`
- `/home/mark/omo/.omo/evidence/mass-ulw-20261211/harness-defects-20261211.md` + its commit diff `0ae1d59` in `/home/mark/omo`

## Independent reproduction (reviewer's own runs, temp copy of the repo; real repo untouched, sha256 a8e02f8a… unchanged)
- Plain validator baseline: PASS (exit 0, 1 known auth warning)
- Strip `npm_config_cache` from `filesystem`, plain validator: FAIL exit 1, `mcp server filesystem runs npx without npm_config_cache (EROFS in spawned sessions)` — pre-commit path catches it
- Same stripped state + `--check-live`: FAIL exit 1 (named server + live-drift error; no contradiction)
- Restore: PASS exit 0; `--check-live` on real repo: PASS exit 0
- Missing repo `agent/mcp.json`: FAIL exit 1 (`missing from repo`) — cannot be skipped
- Malformed JSON: FAIL exit 1 (`parse error`) — cannot be skipped
- Structurally wrong server entry (`{"bad":"npx-string"}`): traceback AttributeError, exit 1 — gate still fires (non-dict robustness is a NOTE, inherited from the pre-existing live check)

## Criteria
- (a) Always-on execution, no skip: ACHIEVED — new section 5 runs before/outside `if CHECK_LIVE:`; missing/malformed/negative all exit 1. Evidence: reproduction above; `validate-omo-config.py:198-212`.
- (b) No contradiction with live check: ACHIEVED on semantics (both fail/pass consistently); duplicate identical lines when repo+live both bad under `--check-live` — NOTE only, exit code unaffected.
- (c) Negative test real: ACHIEVED — rerun by reviewer, named server, exit 1, restore exact (sha256 verified).
- (d) Evidence corrections match file: ACHIEVED — D09 row now reads recreated/cosmetic (1.8 KB); verification section notes always-on check and `quick` variant high→low. Evidence: commit `0ae1d59` diff.
- (e) No regression elsewhere: ACHIEVED — plain and `--check-live` both PASS on the real repo; diff touches only the new section and renumbers the live section header.

## Skill-perspective pass (remove-ai-slops / programming)
Skills `remove-ai-slops` and `programming` were not available in this environment (only the `bun` skill is installed under the skill root; searched `.omo` and projects) — criteria applied directly from the brief.
- Overfit/slop findings: (1) npx-cache logic now duplicated between section 5 (repo) and section 6 (live) with identical wording — minor maintenance burden, a shared helper would be cleaner, but behavior is correct and the live block predates the delta. NOTE. (2) Module docstring still numbers `--check-live` as section 5 — stale doc, NOTE. (3) No useless/tautological/deletion-only tests added; the manual negative test (R10) exercises the real gate and is the right weight for a validator change. No production extraction/normalization bloat.
- Programming criteria: fail-closed on missing/malformed input (good); error messages name the server and the consequence (good). Residual: non-dict `mcpServers` entries crash with a traceback instead of a clean `err()` — still fail-closed, NOTE.

## blockers
(none)

## Evidence gaps
- None for the stated criteria. The both-bad double-report and non-dict traceback were probed by the reviewer and do not violate any stated goal item, constraint, or QA row; recorded as NOTEs above.

## Notes
- NOTE (cosmetic): identical duplicate error lines under `--check-live` when repo and live are both stripped (verified with a fake-HOME both-bad run).
- NOTE (robustness): non-dict server entries produce a traceback (exit 1) rather than a formatted FAIL line; same pattern as the pre-existing live check.
- NOTE (docs): validator docstring section numbering not updated for the new section 5.
