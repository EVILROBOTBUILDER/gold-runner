# Gate review — Hindsight Hermes monitor fix (878929c7)

- recommendation: APPROVE (verdict: confirmed)
- task: st_01a262b7 (adversarial verification of worker DoneClaim)
- worktree: /home/mark/worktrees/next-steps-hindfix (branch ulw/next-steps-hindfix), commit 878929c704fb42ee249c9a46df9adb52292cb86b "fix(hindsight): script-owned monitor writes + freshness assert" (local, not pushed — verified HEAD matches)
- verifier: independent, read-only probes on nest (mark@192.168.1.100) + one self-triggered service run

## originalIntent
Fix the Hermes Hindsight monitor on nest so its two output writes (latest.md rewrite + log append) are owned by the launching script instead of end-of-turn LLM tool calls, with a freshness assert — diagnosing why cycles silently wrote nothing or half-wrote.

## desiredOutcome
Every 30-min cycle (and manual starts) always advances both output files with a matching timestamp stamp, preserves any Hermes-written report, records hermes_exit, exits 2 on freshness failure, and propagates a hermes failure that produced no report. Timer, task file, secrets, and docker bench untouched.

## userOutcomeReview
The shipped artifact delivers exactly that. I reproduced the failure class live (hermes exit 1 after writing its report — iteration budget) and the wrapper completed both writes and exited 0 with the stamp in both files. A prior executor run at 19:26:56 shows the complementary path (hermes_exit=0, hermes_wrote_latest=0, both files still advanced by the wrapper). Journal history independently corroborates the claimed diagnosis (19:15 direct run: status=1/FAILURE with the LLM's own "log append was NOT executed" message).

## Skill-perspective check (remove-ai-slops / programming, applied directly — skills not loaded this turn)
- No tests added or removed; repo has no test suite by design (project rules). No deletion-only/tautological tests exist to flag.
- Wrapper is production shell, not test scaffolding; the extraction (script owns writes) is the fix itself, not unnecessary normalization. No scope drift: wrapper, unit ExecStart line only; timer/task/secrets/docker verified unchanged by hash/mtime/StartedAt.
- Maintenance burden: single 4.7KB script with diagnosis header; freshness assert fails loud (exit 2). One wording overstatement (see NOTES) creates minor false confidence about redaction breadth — noted, not blocking.

## Checks performed (all reproduced by reviewer)

### 1. Hashes (nest vs worktree vs claim)
- wrapper nest `69f29b4e…f265629a` == wt == claim prefix 69f29b4e…
- unit nest `8fc60df7…340e907` == wt == claim prefix 8fc60df7…; ExecStart → wrapper confirmed via `systemctl --user cat`
- timer `0237dff0…51aa4` nest == wt == claim (unchanged)
- task file `082a202c…b9332d756` nest == wt == claim (unchanged)
- secrets-hindsight.env mode 600, mtime 2026-12-10 15:32 (untouched)
- backups: `hermes-hindsight-monitor.service.bak-20261211-hindfix` (373B), `hindsight-monitor-wrapper.sh.bak-20261211-v1` (4722B) present

### 2. Reviewer's own run (misleading_success_output probe)
- Triggered `systemctl --user start hermes-hindsight-monitor.service` at 19:28:24 CST; finished 19:29:25, Result=success, ExecMainStatus=0.
- Pre: latest.md 5128B / log 51590B (mtime 19:27:18). Post: latest.md 19360B / log 75669B (mtime 19:29:25). BOTH advanced.
- latest.md header: `ts: 2026-12-10T19:28:24-06:00`, `hermes_exit: 1`, `hermes_wrote_latest: 1` — salvage case reproduced live (hermes budget-exit after writing report; wrapper completed log).
- Stamp `log_stamp: 2026-12-10T19:28:24-06:00 hermes_exit=1` present exactly once in latest.md and once in log.

### 3. Guard + health after my run
- `~/bin/hindsight-bench-recreate --check` → PASS (sha256:859db874…), exit 0 — run by reviewer post-run.
- `/health` → 200 both pre- and post-run.

### 4. Redaction spot-check (counts only, no values printed)
- Captured-output section of latest.md (208 lines): 0 unredacted `HINDSIGHT_API_TENANT_API_KEY=…` (≥8 chars), 0 unredacted `Bearer …` tokens.
- 3 lines contain ≥40-char tokens; all classify as benign (2 session-id lines, sha64 lines); residual after excluding `local-<hex>` ids and 64-hex hashes = 0.

### 5. Scope (stale_state / scope probes)
- docker hindsight-bench StartedAt=2026-12-11T01:12:07.533Z == claimed 01:12:07Z, status running.
- Timer/task/secrets hashes + mtimes unchanged (above). Journal shows the full run history consistent with the claim (19:15 pre-fix failure, 19:22–19:27 executor runs, my 19:28 run).

## Evidence gaps
- Freshness-failure exit-2 path not triggered live (would require sabotaging outputs; out of read-only mandate). Code-inspected instead: asserts non-empty, mtime ≥ start, log growth, stamp in both files → exit 2. Accepted as code-level evidence.
- Hermes-failure-without-report propagation path likewise code-inspected only.

## NOTES (non-blocking)
- Claim wording "redacts key-shaped ≥8 chars" overstates breadth: wrapper redacts two specific patterns (`HINDSIGHT_API_TENANT_API_KEY=…`, `Bearer …`). Spot-check found no other secret-shaped strings in this cycle's capture, so no exposure occurred. Recommend claim/PR wording be narrowed; not a criterion failure.
- Diagnosis header in wrapper cites 2026-12-10 cycles while fix date is 2026-12-11 (CST dates) — cosmetic.

## Blockers
None. No success criterion is failed by the artifact; every claimed element was reproduced independently.
