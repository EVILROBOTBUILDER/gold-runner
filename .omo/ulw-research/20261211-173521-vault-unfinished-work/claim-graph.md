# Claim graph

## verified-claims
- C1: vault parity: 31 of 36 in-parity; 4 repos unpushed (fleet-atlas 64, mvt-website 12, bifrost 9, bots-fleet 1); ~/projects diverged on registry/stage-b
- C2: 71 files carry 531 open checkboxes under fleet-control
- C3: 19 workorders closed; 6 overdue pending swan-ack with deliverables present (closure-trail gap); 2 active dailies; 2 watch
- C4: boulder.json active_work_id points at a completed work; portrait work untracked
- C5: portrait repair done for all 15 cabinets (committed, pushed, clean); 14/15 live parity; QuestHall committed but not live
- C7: 8 genuine superproject gitlink mismatches vs nested HEADs

| claim_id | statement | risk tier | status | fact_ids |
|---|---|---|---|---|
| C1 | Vault parity: 31 of 36 in-parity; unpushed fleet-atlas 64, mvt-website 12, bifrost 9, bots-fleet 1; ~/projects diverged | normal | supported | F1,F2,F3,F4,F5,F6,F7,F8,F9 |
| C2 | 71 files / 531 open checkboxes under fleet-control | normal | supported | F10,F11 |
| C3 | 19 workorders closed; 6 overdue swan-ack pending with deliverables present; 2 active dailies; 2 watch | normal | supported | F15,F16 |
| C4 | boulder active_work_id stale (points at completed work); portrait work untracked | normal | supported | - |
| C5 | Portrait repair: 15/15 fixed+pushed+clean; 14/15 live parity; QuestHall not live | normal | supported | F12,F13,Q1 |
| C6 | WO-024 postgres dedup constraint gap still-live | normal | refuted | Q2 |
| C7 | 8 genuine gitlink mismatches superproject vs nested HEADs | normal | supported | F14 |
| C8 | hive 324 commits unpushed | normal | refuted | F9 |
| C9 | portrait repair 13 of 15 cabinets unfinished (original) | normal | refuted | F12,F13 |
| C10 | worktrees arcade-attract + otl-ui stale (clean, no commits) | normal | supported | - |
| C11 | omo-harness-config settings.json lookAt change uncommitted (pending decision) | normal | supported | - |
| C12 | ulw-research 122550 run has materials but no outcome finalization | normal | supported | - |

Annex (refuted): C6 (schema changed; constraint absent; pg-dedup.sh absent), C8 (default-branch artifact), C9 (commits + parity docs prove completion).
