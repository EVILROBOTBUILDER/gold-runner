---
slug: next-steps-all-fronts
status: approved
intent: unclear
review_required: true
plan_path: .omo/plans/next-steps-all-fronts.md
plan_sha256: null
review_round_id: null
review_round_limit: 5
pending-action: write and review .omo/plans/next-steps-all-fronts.md
review:
  plan_reviewer:
    status: pending
    workspace_root: null
    runtime_home: null
    target: .omo/plans/next-steps-all-fronts.md
    round_id: null
    plan_sha256: null
    launch_id: null
    session: null
    result: null
approach: games-first (Wave 1 games core, Wave 2 harness/memory, Wave 3 games completion, Wave 4 gated infra/owner queue); defaults D1-D6 per approval brief.
---

# Draft: next-steps-all-fronts

## Affected user and ideal state
<!-- Who this output touches (a customer, another programmer, a program or agent consuming it - often more than one) and how each uses it today and will use it after. -->
<!-- IS-n | property of the ideal state: nothing snags, feels odd, regresses, or degrades for them | reason -->
<!-- GAP-n | difference between IS-n and today | reason | closed by todo(s) -->

## Components (topology ledger)
<!-- Lock the SHAPE before depth. One row per top-level component that can succeed or fail independently. -->
<!-- id | outcome (one line) | status: active|deferred | evidence path -->

## Open assumptions (announced defaults)
<!-- Intent is UNCLEAR: research resolves ambiguity, defaults are adopted (not asked), and each is surfaced in the plan's human TL;DR for veto. -->
<!-- assumption | adopted default | rationale | reversible? -->

## Findings (cited - path:lines)

## Decisions (with rationale)

## Scope IN

## Scope OUT (Must NOT have)

## Open questions

## Approval gate
status: drafting
<!-- When exploration is exhausted and unknowns are answered, set status: awaiting-approval. -->
<!-- That durable record is the loop guard: on a later turn read it and resume at the gate instead of re-running exploration. -->
## Routing record (planner, 2026-12-10)
- intent: unclear ("next steps on all fronts" — outcome broad; sequencing/priorities are planner-work, defaults adopted + announced at gate)
- review_required: true (default-on; UNCLEAR nontrivial → automatic high-accuracy review after approval)
- classification: Architecture (multi-front, long-term)
- stance: cold-start (no planning-style episodes in projected memory) -> examples-first at the brief
- grounding wave dispatched: explore-games (st_01a2621d), explore-infra (st_01a2621e), librarian-upstream (st_01a2621f), architect advisory (st_01a2621b), ultrabrain advisory (st_01a2621c); outputs -> /tmp/ulw-plan-fronts/waves/*.md
- status: grounding


## Grounding: explore-infra DONE (st_01a2621e)
- NAS plan Phases 0-4 all Chair-gated; Phase 0 read-only inventory is the natural next step.
- Gitea autostart DONE 12-09 22:36 (S99gitea.sh); research-DB autostart OPEN (manual start.sh).
- Atlas waived=4 stable under P6; formal Chair ruling closes G3 gate.
- Open-questions stubs permanent until Chair restores 2 Desktop sources.
- pg_hba: TCP SCRAM done; local socket trust->peer queued WITH research-DB supervision decision.
- Live confirmations already covered by parent probes 2026-12-10 (vault ports OPEN both, timers firing).

## Grounding: librarian DONE (st_01a2621f) + architect/ultrabrain INCONCLUSIVE (host refusals x2 rounds)
- senpi#3065 OPEN (websearch header) — fix PR #3118 unverifiable (404); no config workaround per issue.
- senpi#2196 CLOSED/completed (PR #2199 merged): models discover + thinkingLevelMap + defaultThinkingLevel SHIPPED in our version.
- opencode#69516 OPEN (exact reasoning_details 400; workaround: switch+compact+switch back).
- fallback_models: no senpi-core change 12.6->dev; OmO-side conversion only. Models-list chaining stands.
- Architect/ultrabrain advisory lanes failed to start twice (task host cannot open child sessions); synthesis proceeds main-session with the gap noted.

## Affected user + ideal state (IS rows)
Affected user: the Chair (daily fleet operation, Christmas games deadline) + Board claws + players.
- IS-1 Harness cannot break silently: config versioned+validated, upstream-watched (senpi#3065 OPEN, #1523), no dead chains.
- IS-2 Websearch served via OpenCode (extension active after host restart; ddg interim until then).
- IS-3 Endpoint-advertised reasoning actually used (senpi#2196 discover/thinkingLevelMap shipped upstream).
- IS-4 Hindsight big-brain healthy: monitor cycles clean, no crash-loops, GPU pressure managed.
- IS-5 Christmas games shipped: honest register (5 PARTIAL dispositioned), OTL3D Phases 2-3 decided+built, attract per Chair scope, deep mobile QA.
- IS-6 Arcade hall x26 fully inventoried (slugs, sources, attract, QA per cabinet).
- IS-7 Vault hardened in gated phases: NAS 0-4, research-DB autostart, pg_hba peer, PG master decision.
- IS-8 Atlas gate formally closed (P6 ruling or de-numbering); open-questions resolved or accepted permanent.

## Gap rows (GAP-n) — condensed
- GAP-1 Websearch: extension staged, host predates it (senpi#3065 no config workaround). Activate+verify at restart.
- GAP-2 Reasoning: all false in catalog; discover path available (PR #2199). Rollout untested.
- GAP-3 Hindsight: monitor live (ROBIN-applies); charter amend = Chair call; llm-error spike + GPU pressure watch.
- GAP-4 OTL 2D: 5 PARTIAL blocked on captures/sign-offs; stale §13 count; generator resurrects closed rows.
- GAP-5 OTL3D: Phase 2 lobby static; battle impostored; no attract; cutover undecided; deep QA absent.
- GAP-6 Arcade: #12-#26 uninventoried; attract gaps (/otl/, /otl3d/, /goldrunner/ + unknown #12-26); QA gaps #12-26 + deep + favicons.
- GAP-7 GoldRunner: HOW blank-screen bug + refill text lie + AGENTS anti-patterns unverified.
- GAP-8 Vault: NAS Phase 0 not started (Chair go); research-DB no autostart; pg_hba local trust; PG master undecided.
- GAP-9 Atlas/open-questions: waived-4 needs formal ruling; 2 stubs need sources or acceptance.
- GAP-10 Lanes/claws: settled (ember/spark fleet-wide, sensitive exempt) — STRATA-utility wiring is next increment, not in this plan's critical path.

## Components ledger
games-otl2d, games-otl3d, arcade-hall, goldrunner, mobile-qa, harness-config, websearch, reasoning, hindsight-evidence-monitor, atlas, vault-nas, upstream-watch. Grounding settled 3/5 lanes (infra, librarian, games persisted); architect+ultrabrain inconclusive (task host session-open failures x2 rounds) — sequencing+contracts synthesized main-session from verified state, gap noted for reviewer.

## Open assumptions / adopted defaults (vetoable at approval)
- D1 Sequencing: games-deadline-first, then harness (websearch+reasoning), then infra gated queue. (Alt: infra-first; parallel-thin.)
- D2 Websearch extension activates at next senpi host restart (Chair picks timing); ddg interim; verify route post-restart.
- D3 Reasoning: senpi models discover on botspace provider (repo-first, backup, smoke-gated); failure = stay false.
- D4 Hindsight monitor stays ROBIN-applies (charter intact); no SOUL amend in this plan.
- D5 Strata-as-utility: design note only this plan; wiring = later increment; sensitive untouched.
- D6 All Chair-only items enter as gated todos (per-item go at execution): NAS Phase 0, research-DB rc.d + pg_hba peer, Atlas P6 ruling, open-questions restore/accept, upstream packet path, Godot letterbox, XP 1.5/1.6, 09.10 sign-off, attract scope, Phase 3 cutover, mvtcondos renewal. Plan generation executes NONE of them.

## Gate state
status: approved 2026-12-10 (ask_user_question: Sequencing=Games-first (Recommended); Approval=Approve plan generation). intent: unclear (examples-first). review_required: true. Defaults D1-D6 as briefed; vetoes: none recorded.

## Approval record (2026-12-10)
- Sequencing: Games-first (Recommended) — Chair pick via ask_user_question.
- Approval: Approve plan generation — authorizes plan writing ONLY, not execution (separate /ulw-execute session).
- Defaults adopted (vetoable): D1 games-first sequencing; D2 websearch extension activates at Chair-picked senpi host restart, ddg interim; D3 reasoning via senpi models discover, smoke-gated, else stays off; D4 Hindsight monitor stays ROBIN-applies (no charter amend); D5 Strata-utility = design note only; D6 all Chair-only items gated per-item at execution.
- Consultant fold: plan-consultant st_01a26222 findings (B-1..B-7, M-1..M-13, m-1..m-8) folded 2026-12-10 before review round 1. Owner questions carried as defaults: Christmas date not in evidence (Wave 1 critical path regardless; flagged in plan Known Limitations); deploy order 13 -> 15-Godot -> 18 (reversible until todo 13 executes).

## Review round state
phase: review_round_initialized
review_round_id: 7d78afb19d4d41dfa76ccddef28cd8ba
plan_sha256: dfcd223402f7628c7916ff285b635515b9e5541c9105315306fe57546ad4c08f
workspace_root: /home/mark/omo
target: .omo/plans/next-steps-all-fronts.md
round_status: active
plan_reviewer:
  status: pending
  round_id: 7d78afb19d4d41dfa76ccddef28cd8ba
  plan_sha256: dfcd223402f7628c7916ff285b635515b9e5541c9105315306fe57546ad4c08f
  launch_id: 1873e5a9704a4ece9c515d7f4696ce04
  session: st_01a26227
  result: approved (round 2, [OKAY] with notes only)
  status_note: launching->in_flight receipt recorded 2026-12-10 (task host session st_01a26225)
pending-action: review .omo/plans/next-steps-all-fronts.md

## Review ledger
- Round 1 (session st_01a26225, plan a053acab6c86…): REJECT. Receipt validated (live hash matched). Blockers: B1 todo 7 cited nonexistent ADOPTION.md (config repo rule lives in README.md lines 5/16/32); B2 Wave-3 todo 15 depended on Wave-4 gated todo 13. Note: /tmp wave citations not durable -> copies now in fleet-control/evidence/ulw-plan-fronts-waves/, plan references updated. Fixes applied (smallest edits): README citation; Wave 3/4 split stated for todo 15 (non-Godot parts Wave 3 after 1+4+5, Godot part Wave 4 after 13); durable evidence paths in todos 6/8/19.
- Round 2 (plan dfcd223402f7…, round 7d78afb19d4d41dfa76ccddef28cd8ba): pending launch. Round-1 blockers B1/B2 targeted for closure verification; ledger frozen except newly-eligible findings and regressions.

## Review result — LOOP CLOSED
- Round 2 (session st_01a26227): APPROVED [OKAY]. Receipt validated: live plan sha256 == recorded dfcd2234... (no drift since sealing).
- Non-blocking notes carried (do not require revision): todo 8 chain-name precision (live settings.json line 21 starts opencode-go-botspace/muse-spark-1.3-contributor; executor confirms beam-contributor scope of the pre-2026-12-11 probe rest before the look_at test); IS-9 row position cosmetic; nest-side paths unverified from dam (executor probes read-only at execution).
- Convergence: round 1 raised 2 eligible blockers, both fixed with smallest edits; round 2 verified closure and approved. No round 3.
