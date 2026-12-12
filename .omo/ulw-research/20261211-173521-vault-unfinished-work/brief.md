# ULW-Research Brief: all unfinished work in the vault repo

<analysis>
Core question: What unfinished work exists across the vault repos - the vault-forge Gitea set (29 repos mirrored under ~/projects) plus ~/omo - and what state is each item in?
Axes (8): git-state (dirty/unpushed/stashes) | forge-parity (local vs vault-forge remote) | workorder-trail (workorders, boulder.json, ulw ledgers) | doc-checkboxes (open checkboxes in fleet-control/bots-fleet docs, live vs archive) | superproject-drift (~/projects gitlink drift + nested repos) | stale-archive (archive/legacy/rejected items still open) | omo-worktrees (untracked plans/drafts/ulw state in ~/omo) | skeptic (attack pass).
Codebase relevant: yes · External: no (all sources are local git artifacts; forge parity via git ls-remote) · Collection: command-only (no web reading needed) · Verification likely: yes (parity and dirty claims proven by executed git commands) · X/social signal: no
Scale: 8 axes, single territory (local git + fleet-control docs), target report ~2-4 pages · Precision demand: a wrong "finished" claim hides real unfinished work -> lifecycle: one research team, then skeptic debate before synthesis.
Debate need: contested claims are "X repo is clean/finished" and "item Y is stale, not unfinished"; the skeptic attacks completeness and staleness judgments.
</analysis>

## Axes and owners
1. git-state - member `git-state` (deep-low): dirty trees, unpushed commits, stashes across every repo dir under ~/projects and ~/omo.
2. forge-parity - member `forge-parity` (deep-low): local HEAD vs vault-forge remote for all 29 forge repos (ls-remote + fetch + merge-base containment).
3. workorder-trail - member `workorder-trail` (deep-low): fleet-control/workorders, boulder.json, ulw-execute ledger, ulw-loop artifacts - what is open and owned.
4. doc-checkboxes - member `doc-checkboxes` (unspecified-low): every doc with open `- [ ]` under fleet-control/bots-fleet, classified live vs archive.
5. superproject-drift - member `superproject-drift` (unspecified-low): ~/projects gitlink drift and nested repo state.
6. stale-archive - member `stale-archive` (quick): archive/legacy/rejected dirs still carrying open items; triage stale vs live.
7. omo-worktrees - member `omo-worktrees` (quick): untracked plans/drafts/ulw state in ~/omo.
8. skeptic - member `skeptic` (ultrabrain): attack pass on every supported claim before synthesis.

Wave-1 lanes: `lane-inventory` (explore, full repo inventory sweep), `lane-census` (explore, open-checkbox census across archive/reports).

## Expected truths (intent-diff seeds)
- T1: every repo dir under ~/projects is either clean+pushed or has an explainable dirty state.
- T2: no commit exists locally that is not on vault-forge (parity), or the gap is named.
- T3: every open checkbox in a live plan/workorder has an owner and next step; archive ones are marked stale.
- T4: boulder.json active_work_id matches an actually-open work.
- T5: today's workorder (WORKORDER-2026-12-11) items are all closed or owned.

## Deliverable
lane: template-strict (answered_by: default)
formats: html, md (answered_by: request)
destination: session dir + chat summary (answered_by: default)
audience: Chair and ROBIN seat (answered_by: default)
template: none pointed at - clean analyst-report register (answered_by: default)
format description: inventory report with per-axis findings, claim graph, sources (answered_by: request)

## Fidelity
as of: latest at run start, 2026-12-11 (answered_by: default)
meaning check: off (answered_by: default)
source floor: standard (answered_by: default)
derived numbers: allowed (answered_by: default)
languages: report en; sources en; quotes original (answered_by: default)
identifier classes: commit ids, repo names, file paths (answered_by: default)
fallback: block-quote (answered_by: default)
