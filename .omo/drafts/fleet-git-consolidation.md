---
slug: fleet-git-consolidation
status: drafting
intent: unclear
review_required: true
plan_path: .omo/plans/fleet-git-consolidation.md
plan_sha256: f9c58d82374bcc157d924da017a218ecc3571601e8578698b4ba4baac751a1e2
review_round_id: round-4
post_review_correction: 2026-12-12 Chair corrected the 'no native Git package' premise — Git 2.39.1-1079 + Plex installed on vault 2026-12-11. Facts corrected in GAP-5, D1, F6, todo 4, TL;DR; structure rechecked 13/4/0 placeholders. Verdict unchanged.
review_final_status: OKAY (round 4, st_01a267b0, 26m47s; no blockers; 4 non-blocking notes verified and applied post-review)
sha256_note: round-1 9e9a2a20 REJECT (3 blockers fixed); round-2 7b5fc15b/ad71930d REJECT (3 blockers fixed); round-3 cbdfdb60 REJECT (2 blockers: no superproject push for IS-2 tip clause; Wave 2 parallel index-lock collision — both verified on disk and fixed; plus REMOVALS.log untracked+ignored discovery, fetch-before-rev-list, Chair-driven UI fallback). Round-4 plan hash 1429a084 (13 todos now).
review_round_limit: 5
pending-action: write and review .omo/plans/fleet-git-consolidation.md
review:
  plan_reviewer:
    status: approved-round4-notes-applied
    workspace_root: /home/mark/omo
    runtime_home: /home/mark/.omo
    target: .omo/plans/fleet-git-consolidation.md
    round_id: round-4
    plan_sha256: 1429a08448d578b03422093dde846fef05b481e6a457d76cfb175c2b12e8cfcd
    round-3-result: REJECT (2 blockers: IS-2 tip clause without a superproject-push todo; Wave 2 parallel commits to the same .git/index.lock). Both verified against disk and fixed, plus 3 non-blocking findings.
    round-4-result: OKAY - no blockers. 4 non-blocking notes applied post-review: UNBORN repo row in truth doc, deferred repo keeps ignore until gitlinked, diagram-design already gitlink + qwenputer/thirdparty already ignored, IS-3 proof over all gitlinked repos. Final plan hash 05b607b1.
    round-1-result: REJECT (3 blockers: billion-context classification circularity; .gitignore 2026-12-05 ignore block unaddressed; IS-6 no per-repo table). All 3 + 6 non-blocking findings verified against disk and fixed in round 2.
    round-2-result: REJECT (3 blockers: strict-origin rule vs forge-only remotes; deferred repos never gitlinked; IS-2 clean vs parking). All 3 + 2 non-blocking verified against disk and fixed in round 3.
    launch_id: null
    session: null
    result: null
approach: Normalize ~/projects superproject (gitlink set + dirty tree + third-party repos), classify and retire dead repos under graveyard-v3, and tighten the existing vault Gitea 1.27.2 as center of truth. Do NOT switch to a Synology native Git Server: none is installed and it would be a downgrade to bare SSH git.
---

# Draft: fleet-git-consolidation

## Affected user and ideal state
<!-- Who this output touches, how each uses git truth today and after; IS-n / GAP-n -->
- **Chair (Mark):** owns the fleet; today he asks "what is unfinished in git" and gets a stale research answer (8 gitlink mismatches, 24 untracked repos, unpushed work); after, one command/inventory answers it and Gitea is the single source for repo state.
  - IS-1: every fleet project is either a correctly gitlinked nested repo or an explicitly documented third-party clone/exclusion — reason: no ambiguity about what "in the fleet" means.
  - GAP-1: 33 gitlinks on index vs 56 nested repos on disk; 24 disk repos not gitlinked, including fleet-owned ones (fleet-comfyui-projects, fleet-marquee, fleet-remote-support, elephant-goldfish-model, billion-context, media-rip, rea, omo-harness-config, opencode-usage-keeper, creative-library/*) — reason: superproject never tracked them.
  - IS-2: superproject worktree is clean and its tip matches forge; reason: commits are reproducible.
  - GAP-2: `~/projects` worktree dirty (fleet-atlas, fleet-control/bots-fleet, fleet-control/evidence/omo-deep-fix-2026-12-10.md plus untracked/ignored) though tip 373009e8 is in parity 0/0 with forge/registry/stage-b — reason: local edits not committed.
  - IS-3: every repo that should be on the forge has its commits pushed; reason: no work exists only on dam.
  - GAP-3: bots-fleet master is ahead=1 (unpushed); other ahead counts belong to upstream GitHub clones (whisper.cpp ahead=2 behind=432, creative-library/* behind upstream) — reason: split between fleet work and third-party sync.
  - IS-4: dead/superseded repos are retired with one dated REMOVALS.log line and restic as the safety net; reason: graveyard-v3 "no backup/archive ritual".
  - GAP-4: no retirement classification exists for the 97 forge repos; arcade set is LIVE (www.jumex.org) and must be excluded from retirement.
  - IS-5: Gitea is the center of truth with a working web UI/API and the fleet remotes point at it; reason: Chair's standing directive.
  - GAP-5: Gitea 1.27.2 is a manually installed binary (not a DSM package); REST API is signed-in-only; user asked about switching to a "native Synology Git application" — none is installed (synopkg unavailable, no Git package), so switching is not an available upgrade.
- **Six claws + ROBIN + HERMES (consumers of repo truth):** today they read ledger/docs and hit stale claims; after they resolve repo identity/state via Gitea + a clean superproject inventory.
  - IS-6: a repo's canonical identity is its forge URL and HEAD, recorded once; reason: no cross-seat "which repo is current" disputes.
  - GAP-6: duplicate/hyphen-vs-dot repo pair `llama-cpp-k2horizon.git` vs `llama.cpp-k2horizon.git` on forge, plus a path-with-space gitlink (`inference/Dam and Nest Inference audit and improvement`) that breaks naive gitlink checks — reason: naming inconsistent.

## Components (topology ledger)
| id | outcome | status | evidence |
|---|---|---|---|
| C1 | `~/projects` superproject gitlink set reconciles with disk | active | `git ls-files --stage` 33 gitlinks; `find ... -name .git` 56 repos |
| C2 | Dirty superproject worktree resolved (committed or explicitly parked) | active | `git status --short --branch` on ~/projects |
| C3 | Unpushed fleet work pushed (bots-fleet master ahead=1) | active | `git rev-list --count forge/master..master` |
| C4 | Third-party clones excluded/ignored vs fleet repos gitlinked | active | origin URLs (github.com/Comfy-Org, ggml, mostlygeek, etc.) |
| C5 | Dead/superseded repos retired under graveyard-v3 | active | fleet-control/REMOVALS.log; ARCADE-INVENTORY-2026-12-10.md (live set) |
| C6 | Gitea tightened as center of truth | active | gitea 1.27.2, app.ini, gitea.db 12MB, :3000 |
| C7 | Native-Synology-Git switch decision | deferred (no package) | synopkg unavailable; only gitea binary running |

## Open assumptions (announced defaults — vetoable at approval)
- "Properly into local git" = superproject tracks fleet repos as gitlinks, third-party clones are gitignored/documented, no orphan repos — default from monorepo layout doctrine.
- "Archive the old ones" = retire-by-dated-ledger + Gitea archive flag (reversible), NOT delete; restic nightly is the safety net — default from graveyard-v3; the user's explicit "archive" word is the doctrine's stated exception.
- "Old" = superseded/retired by evidence (REMOVALS.log, duplicate naming, repo on disk with no forge counterpart and no active consumer); the ~35 arcade cabinets are LIVE at www.jumex.org and are explicitly OUT.
- Gitea stays; no migration to Synology native Git Server. A Git package IS installed (Git 2.39.1-1079, id `Git`, stopped, git-shell in /etc/shells) alongside Plex (1.43.5, :32400), installed by the Chair 2026-12-11 — but it is bare git-over-SSH with no web UI/API/push-create/archive flags, so it cannot be the center of truth. The earlier 'none installed' claim was a probe bug: bare `synopkg` is off-PATH; use `/usr/syno/bin/synopkg list`.
- The ~/projects divergence reported in the earlier research is STALE — live tips are equal (373009e8, 0/0); plan treats parity as current truth and re-verifies at execution.

## Findings (cited)
- F1: `~/projects` branch registry/stage-b, tip 373009e8, parity 0/0 with forge/registry/stage-b (live fetch+rev-list).
- F2: 33 gitlinks on index, 56 nested .git dirs on disk, 24 disk repos not gitlinked (comm -13); one gitlink `inference/Dam and Nest Inference audit and improvement` has a space (loop artifact).
- F3: superproject worktree dirty: fleet-atlas, fleet-control/bots-fleet, fleet-control/evidence/omo-deep-fix-2026-12-10.md (git status).
- F4: bots-fleet master ahead=1, behind=0 vs forge/master; all other ahead counts are upstream GitHub clones, not fleet work (git rev-list).
- F5: vault SSH works (mark@192.168.1.88, hostname Datahouse); Gitea HTTP 200 at :3000, REST API signed-in-only; `gitea --version` = 1.27.2; config: push-create user/org true, registration disabled, require-signin-view, force-private, ROOT_URL http://vault:3000, SSH :22; DB at /volume1/homes/mark/gitea/gitea.db (12MB).
- F6 (CORRECTED 2026-12-12): bare `synopkg` is off-PATH; `/usr/syno/bin/synopkg list` shows `Git-2.39.1-1079` and `PlexMediaServer-1.43.5.11079-720011079` installed. `synopkg status Git` = stopped; `/var/packages/Git/target/bin/git-shell` is in /etc/shells; `/usr/bin/git` is 2.39.1. Plex listens :32400. Only Gitea binary on :3000 provides the forge. Original F6 'no Git DSM package' was WRONG — a null from a probe bug, not a fact.
- F7: 97 bare repos on vault including 35 arcade/games (LIVE, ARCADE-INVENTORY-2026-12-10.md), 7 claw-*, duplicate pair llama-cpp-k2horizon.git vs llama.cpp-k2horizon.git.
- F8: graveyard-v3 doctrine = "do not archive — change it + one dated ledger line", restic nightly safety net (fleet-graveyard-archive-first SKILL.md); RULES §2 reserves delete-beyond-cleanup / big-hard-to-undo for a Chair question.
- F9: advisory lanes (architect/ultrabrain) host-refused (architect 404; ultrabrain engine_refused) — findings here are verified by orchestrator probes, not those lanes.

## Decisions (with rationale)
- D1 (CORRECTED): Keep Gitea, do not migrate the forge to the Synology Git package — it exists and is the Chair's, but is bare git-over-SSH with no forge features; switch = downgrade. Rationale: F5/F6 corrected.
- D2: Plan the superproject normalization as the primary work — gitlink the fleet-owned untracked repos, gitignore/document the third-party clones. Rationale: F2.
- D3: Retirement is reversible archive-flag + dated REMOVALS.log line, never delete; Chair §2 approval gated. Rationale: F8.
- D4: Arcade/game repos explicitly OUT of scope for retirement. Rationale: F7 + live inventory.
- D5: Treat ~/projects parity as current (F1) and re-verify at execution; do not carry the stale "DIVERGED" claim.

## Scope IN
- Superproject gitlink reconciliation, dirty-tree cleanup, unpushed fleet pushes, third-party exclusion.
- Retirement classification + reversible archive for dead/superseded repos (Chair §2 gated).
- Gitea center-of-truth hardening (push-create, access, repo naming/duplicates) within config the Chair approves.
- One dated REMOVALS.log line per retired repo; one inventory doc as the new truth surface.

## Scope OUT (Must NOT have)
- Never delete a repo, force-push, rewrite shared history, or rotate credentials without a fresh §2 Chair approval.
- Never archive/deploy/restart any live service (Gitea included) without §2 approval.
- Never archive any arcade/game repo or claw-* repo; they are live.
- Never re-add a Synology native Git Server or move Gitea to localhost.
- Never re-litigate settled topology (llama on dam, Strata on nest) or edit product code.

## Open questions
- Q1 (owner-decision, §2): Which named repos may be archived/retired — the executor must produce a proposed list with evidence and the Chair must approve names before any archive flag flips. Default: propose only repos with no forge counterpart + no live consumer + dated retirement evidence; zero deletions.
- Q2 (owner-decision, §2): Any Gitea config change that touches live service (restart) needs one plain Chair question at execution; plan bakes in the gate, does not pre-authorize.
- Q3: The `llama-cpp-k2horizon` vs `llama.cpp-k2horizon` duplicate — which name is canonical? Default: keep the local-clone name that matches the active fleet config (llama.cpp-k2horizon), flag the other for archive; executor verifies config references before acting.

## Approval gate
status: approved
approved_at: 2026-12-12
approver: Chair (Mark), via question tool header Approval, option "Approve"
approach: Normalize ~/projects superproject gitlinks + dirty tree + unpushed work; classify and retire dead repos via reversible Gitea archive + dated ledger; tighten Gitea 1.27.2 as center of truth; explicitly decline the native-Synology-Git switch (no package, downgrade). All destructive/§2 actions gated on fresh Chair approval in the plan.
next-workflow-action: create .omo/plans/fleet-git-consolidation.md from this draft, append column-zero todos, run plan-reviewer high-accuracy review, then hand off.
