# Debate log — skeptic attacks on every supported claim

Team was refused (engine_refused, runs aef442bd + 5177fc3b), so debate runs as orchestrator attack rounds with executed-code verdicts (Phase 4).

## Round 1 — C1 parity sweep
ATTACK: the sweep compared local HEAD to forge default-branch HEAD; a repo on a non-default branch would look unpushed when it is not.
DEFENSE/TEST: hive reconciled with rev-list against forge/master AND forge/main.
VERDICT: SURVIVES with correction. hive's 324 lead is a default-branch artifact (master==forge/master); unpushed set is fleet-atlas 64, mvt-website 12, bifrost 9, bots-fleet 1. ~/projects DIVERGED confirmed by merge-base both ways.

## Round 2 — C2 census 71/531
ATTACK: wave-1 lane reported 69/477; which count is right?
DEFENSE/TEST: recount with fixed pattern ^\s*- \[ \] under fleet-control; lane used a narrower scope/pattern.
VERDICT: PARTIAL — both are real counts at different scopes; report carries the verified recount 71/531 and names the lane variant.

## Round 3 — C3 overdue workorders
ATTACK: "6 overdue workorders" implies 6 undone jobs.
DEFENSE/TEST: find deliverable docs under fleet-control/docs for all six names.
VERDICT: SURVIVES, reframed — all six deliverable docs exist (LOCAL-LANE-POLICY excepted); the open item is the swan-ack/closure trail, not missing work.

## Round 4 — C5 portrait repair
ATTACK (on the ORIGINAL claim "13 of 15 unfinished"): evidence dir held only 2 qa dirs.
DEFENSE/TEST: git log per cabinet + live-parity.md. All 15 carry 2026-12-11 fix commits, pushed, clean; 14/15 live MATCH; questhall DIFF (committed, not live).
VERDICT: ORIGINAL REFUTED; corrected claim SURVIVES — repair done except QuestHall live redeploy.

## Round 5 — C6 WO-024 STILL-LIVE
ATTACK: lane-archive called it still-live (missing UNIQUE constraint).
DEFENSE/TEST: live DB query. jumex_fleet has no messages table; fleet_logs.messages lacks the constraint; schema moved to agent_id/timestamp; pg-dedup.sh absent.
VERDICT: REFUTED — stale premise, not open work. Annex.

## Round 6 — C4 boulder stale pointer
ATTACK: does anything depend on active_work_id?
DEFENSE/TEST: read boulder.json + ulw-execute ledger; both works completed, pointer stale, no automation receipt found.
VERDICT: SURVIVES — real but low-risk bookkeeping defect.

## Round 7 — C7 gitlink mismatches
ATTACK: recorded SHAs may legitimately differ if nested repos moved forward after the superproject commit.
DEFENSE/TEST: ls-files --stage vs nested HEAD for all mode-160000 entries; 8 genuine mismatches + 1 path artifact.
VERDICT: SURVIVES — drift is real; direction (nested ahead of recorded) means superproject pointers are stale, which is exactly the unfinished-work signal.
