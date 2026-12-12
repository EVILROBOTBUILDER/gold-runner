# SYNTHESIS: All unfinished work in the vault repos

**Run:** ulw-research 20261211-173521-vault-unfinished-work · ROBIN seat · 2026-12-11T23:35Z start
**Lane:** template-strict · formats html + md · meaning check off (fidelity pairs skipped by brief)
**Claim graph:** 12 claims — 6 verified-supported, 3 refuted-and-annexed, 3 supported-not-in-verified.
**Fact ledger:** 16 measured facts (F1-F16) + 4 active quotes (Q1-Q4), sources S1-S8, all command-primary.

## Headline

The fleet is close to done. Of 36 vault-forge backed repos swept, 31 are at parity and the
genuinely unfinished work is small and named. Five residuals:

1. QuestHall portrait fix is committed but NOT live (live serves a bundle built before the
   fix landed). One redeploy closes it. [S3]
2. WORKORDER-2026-12-11 is open: five decision requests await the swan decision seat, and the
   workorder needs its DONE acceptance line. [S7]
3. 6 overdue workorders sit at dispatched-pending-swan-ack, but every deliverable doc exists —
   the gap is the closure trail (swan ack + DONE line), not missing work. [S6]
4. 8 superproject gitlink mismatches: ~/projects records stale nested-repo pointers. [S4]
5. 4 repos carry unpushed commits: fleet-atlas 64, mvt-website 12, bifrost 9 (feature branch,
   work in flight), bots-fleet 1. ~/projects itself diverged on registry/stage-b; a merge
   decision is owed. [S1]

## Axis findings

- git-state / forge-parity [S1]: 31 in-parity, 1 diverged (~/projects), 4 local-ahead. hive's
  lead of forge/main (324 commits) is a default-branch artifact, NOT unpushed work;
  master == forge/master.
- workorder-trail [S6][S7]: 19 closed, 6 overdue on paper only (HARNESS-FACTORY-RESEARCH,
  LOCAL-LANE-POLICY, MONDAY-POLISH, OPENCODE-HARNESS-AUDIT, SPECIALTY-CLAWS, TINSEL-REVIEW).
  boulder.json active_work_id is stale (points at a completed work). Two active dailies, two
  standing watch workorders; morning report current.
- doc-checkboxes [S2]: 71 files / 531 open checkbox lines under fleet-control. Documentation
  debt; none carries an owner and next step. Hotspots: SQUARESPACE-CHANGES,
  onboarding-checklist, ornith-auditor AUDIT, THE-DREAM-DOCUMENT, improvement-cycle.
- superproject-drift [S4]: 8 genuine gitlink mismatches (fleet-atlas, fleet-control/{bots-fleet,
  fleet, fleet-monitors, hive}, inference/ComfyUI, web-product/{jumex-console, jumex-web}).
- omo-worktrees [S8]: arcade-attract + otl-ui stale worktree dirs (clean, no commits);
  omo-harness-config has one uncommitted settings.json change (lookAt.models); run
  20261211-122550 has materials but no outcome finalization.
- stale-archive [S5]: WO-2026-06-29-024 (postgres dedup) REFUTED as STILL-LIVE — live DB has
  no such constraint, schema moved, pg-dedup.sh absent. Annexed stale.

## Refuted and annexed (skeptic debate, 7 attack rounds)

- C6: WO-024 STILL-LIVE premise refuted by live psql check [S5].
- C8: hive unpushed reading refuted as default-branch artifact [S1].
- C9: original portrait-unfinished claim refuted by commits + parity [S3]; all 15 cabinets fixed.

## Method

Command-only collection (seven explore lanes), orchestrator verification passes (parity loop,
gitlink check, live DB query, census recount, per-cabinet git log), skeptic debate before
synthesis. Every number MEASURED against a source snapshot; gates: static, fidelity, layout,
visual all PASS; proofread via writing lane.

## Deliverables

- report.html (analyst register, chart, citations) — fidelity 0 defects
- report.md — fidelity 0 defects
- This SYNTHESIS.md

