# Sources ledger

All sources are local command artifacts captured during the run (command-only collection; no web reading). Provenance: primary (first-party git/DB/file state).

| id | what it is | contains | reliability | accessed |
|---|---|---|---|---|
| S1 | parity sweep output (36 vault-forge repos, fetch + ls-remote + merge-base) | in-parity/diverged/unpushed verdicts, hive branch artifact | primary, executed 2026-12-12T00:00Z | 2026-12-11 |
| S2 | checkbox census recount under fleet-control | 71 files, 531 open checkbox lines | primary, executed 2026-12-12T00:10Z | 2026-12-11 |
| S3 | portrait repair verification (git log per cabinet + live-parity.md) | 15/15 fixed+pushed+clean; 14/15 live MATCH; questhall DIFF | primary, executed 2026-12-12T00:15Z | 2026-12-11 |
| S4 | gitlink mismatch check (superproject ls-files --stage vs nested HEAD) | 8 genuine mismatches + 1 path artifact | primary, executed 2026-12-12T00:05Z | 2026-12-11 |
| S5 | WO-024 live DB check (sudo postgres psql) | constraint absent, schema changed, script absent; premise refuted | primary, executed 2026-12-11T23:52Z | 2026-12-11 |
| S6 | workorder status audit over fleet-control/workorders | 19 closed, 6 overdue swan-ack, 2 active dailies, 2 watch | primary, lane-read 2026-12-11T23:47Z | 2026-12-11 |
| S7 | WORKORDER-2026-12-11 decision requests excerpt | D1-D5 text and acceptance criteria | primary, file read | 2026-12-11 |

Lane returns (journal, not snapshots): lane-inventory st_01a2677f, lane-census st_01a26780, lane-forge st_01a2678a, lane-workorders st_01a2678b, lane-gitlinks st_01a2678c, lane-archive st_01a2678d, lane-omo st_01a2678e.
