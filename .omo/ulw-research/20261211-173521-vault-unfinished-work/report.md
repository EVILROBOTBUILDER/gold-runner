# All unfinished work in the vault repos

ROBIN seat research inventory of the vault repos, verified by executed git, database and file commands. Vault-forge Gitea set mirrored under ~/projects, plus ~/omo.

## The fleet is close to done; five real residuals remain

The sweep covered 36 vault-forge backed repos and the ~/omo working tree [S1]. 31 repos are at parity with vault-forge [S1]. The genuinely unfinished work is small and named [S1].

- QuestHall portrait fix is committed but not live [S3]. The live site serves a bundle built before the fix landed [S3].
- The active workorder is open, and its five decision requests await the swan decision seat [S7].
- 6 overdue workorders are unclosed [S6]. Their deliverable docs all exist, so the gap is the swan ack trail, not missing work [S6].
- 8 superproject gitlink mismatches [S4]. ~/projects records stale nested-repo pointers [S4].
- 4 repos carry unpushed commits [S1].

| repo | unpushed commits | note |
| --- | --- | --- |
| fleet-atlas | 64 | push when reviewed |
| mvt-website | 12 | push when reviewed |
| bifrost | 9 | feature branch refactor/bifrost-provider-safe-egress, work in flight |
| bots-fleet | 1 | push |

The ~/projects superproject itself has diverged from forge on branch registry/stage-b [S1], so a merge decision is owed [S1].

## Forge parity: 31 of 36 repos are current

The parity sweep ran a read-only fetch, ls-remote and merge-base containment check against vault-forge for every repo carrying a forge remote [S1]. 31 repos are in parity and 1 have diverged while 4 carry unpushed commits [S1]. The hive lead of forge/main is a default-branch artifact, not unpushed work; master equals forge/master [S1].

## Portrait repair: 15 of 15 fixed, one not live

The resumed games workorder names 15 cabinets [S3]. All 15 carry portrait fix commits, all pushed and clean [S3]. Live bundle parity holds for 14 of 15 [S3]. QuestHall is the residual: the fix is committed but the live site serves a stale bundle [S3]. One redeploy closes it [S3]. The workorder also still needs its acceptance line and the decision receipts [S7].

## Workorders: 19 closed, 6 overdue on paper only

Of the workorder files, 19 are closed [S6]. 6 sit at dispatched-pending-swan-ack [S6]: HARNESS-FACTORY-RESEARCH, LOCAL-LANE-POLICY, MONDAY-POLISH, OPENCODE-HARNESS-AUDIT, SPECIALTY-CLAWS, TINSEL-REVIEW. Every deliverable doc exists under fleet-control/docs except LOCAL-LANE-POLICY, which was an instruction-surface update [S6]. The open item is therefore the closure trail: swan ack plus a DONE line, not missing work [S6]. Two dailies are active this week, one carrying Chair gates and one carrying the decision requests [S6]. Two standing watch workorders run continuously [S6]. The morning report artifact is current [S6].

## Checkboxes: 71 files carry 531 open items

The verified recount under fleet-control finds 71 files with open checkboxes and 531 open checkbox lines [S2]. Hotspots: SQUARESPACE-CHANGES, onboarding-checklist, ornith-auditor AUDIT, THE-DREAM-DOCUMENT, improvement-cycle [S2]. These are documentation debt, not live commitments; none carries an owner or a next step [S2].

## State files and stale artifacts

- boulder.json points its active_work_id at a completed work and does not track the portrait work [S6]. Low-risk bookkeeping defect; fix by nulling the pointer when the next work starts [S6].
- 8 genuine gitlink mismatches between the ~/projects superproject and nested HEADs [S4]: fleet-atlas, fleet-control/bots-fleet, fleet-control/fleet, fleet-control/fleet-monitors, fleet-control/hive, inference/ComfyUI, web-product/jumex-console, web-product/jumex-web [S4].
- Stale worktree dirs arcade-attract and otl-ui remain under ~/worktrees, both clean and with no commits [S8].
- omo-harness-config carries one uncommitted change: agent/settings.json drops the openrouter muse-ember free model from lookAt.models [S8]. Land it in the repo or revert it [S8].
- The December research run has full materials but no outcome finalization; its report and synthesis exist [S8].

## Gaps and contradictions

- The postgres dedup workorder called STILL-LIVE by the archive lane is REFUTED: the live database has no such constraint on fleet_logs.messages, the schema moved to agent_id/timestamp, and pg-dedup.sh is absent [S5]. Annexed as stale [S5].
- The hive unpushed reading is REFUTED as a default-branch artifact; master equals forge/master [S1].
- The original portrait claim of unfinished cabinets is REFUTED by commits and parity evidence; all are fixed [S3].

## How this report was made

Collection was command-only: seven explore lanes swept repo state, workorders, archives, gitlinks and ~/omo artifacts [S8]. The orchestrator then ran the verification passes itself: parity loop, gitlink check, live database query, census recount, per-cabinet git log [S8]. Every supported claim went through a skeptic debate round, and refuted claims are annexed under Gaps and contradictions [S8]. Numbers are tagged MEASURED against sources [S8]. The fact ledger holds the measured facts and quotes; the claim graph carries the supported, refuted and unresolved claims [S8].

## Sources

- [S1] Parity sweep, vault-forge repos. Command artifact, git fetch plus ls-remote plus merge-base. Primary.
- [S2] Checkbox census recount. Command artifact, grep over fleet-control markdown. Primary.
- [S3] Portrait repair verification. Command artifact, git log per cabinet plus live-parity.md. Primary.
- [S4] Gitlink mismatch check. Command artifact, git ls-files --stage versus nested HEAD. Primary.
- [S5] Postgres dedup workorder live database check. Command artifact, psql constraint query. Primary.
- [S6] Workorder status audit. Command artifact over fleet-control/workorders. Primary.
- [S7] Active workorder decision requests. File excerpt, decision requests and acceptance criteria. Primary.
- [S8] Session state artifacts. Command artifact over worktrees, harness config and research-run state. Primary.

---

ROBIN seat, Jumex AI fleet. Deliverables: report.html, report.md, SYNTHESIS.md.

