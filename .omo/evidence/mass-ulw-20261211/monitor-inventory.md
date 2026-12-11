# Monitor inventory for closure teardown — 2026-12-11

| Purpose | Monitor | Bash session | Teardown |
|---|---|---|---|
| 8h audit heartbeat (30m) | mon_GREK5GXXHBSZ3J9K | bash_462 | kill_bash at final closure |
| 8h service failure watch (120s) | mon_HCGK02AVK7P5HPWJ | bash_461 | kill_bash at final closure |
| Fleet ledger tail | mon_F1H282ZDYBCKT99X | bash_460 | kill_bash at final closure |
| Swan 30m check-ins | mon_WQGX4FYJNWVRAS9H | bash_621 | kill_bash at final closure (restarted 08:27 for readable evidence line) |
| OmO config reload validation | mon_JHHKFY17ZMQ6B40Z | bash_498 | kill_bash at final closure |
| Six-repo release watch 3x/day | mon_B8QCKF6A4WDADR83 | bash_508 | kill_bash at final closure |
| Repaired watch unit failure watch (3 units) | mon_NCCN05WE06PFMZQF | bash_704 | kill_bash at final closure (expanded 12:10 to include fleet-morning-gate) |

Run root: /tmp/tmp.1bTsGn6RNg (remove only at final closure after owned processes exit). Worktree /home/mark/omo-wt/ulw-loop-G001 is retained for earlier loop evidence/PR, not this run's temp root.

Closure receipt must verify: no listed bash session alive, no `swan-checkin.sh` process, no watcher tails, run root removed, worktree retained, no unhandled child tasks.

## Change receipt
- 08:27Z: swan-checkin.sh evidence line changed from matrix tail-fragment to matrix heading; old watcher mon_7GPKHVDSRN07VW0N / bash_468 killed (verified 0 processes), restarted as mon_WQGX4FYJNWVRAS9H / bash_621. Backup: swan-checkin.sh.bak-20261211-evidence-line.

## Change receipt 12:10Z
- Old unit watcher `bash_581` killed; new watcher `bash_704` monitors fleet-truth-hourly, hindsight-watch, and fleet-morning-gate every 10 min. No other monitor changed.
