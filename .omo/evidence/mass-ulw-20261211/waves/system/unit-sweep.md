# Unit sweep — dam + nest (read-only) — 2026-12-11 ~01:42 CST
## 1. Failed user units — dam: FAIL (2 failed), nest: PASS (0)
```
$ systemctl --user --failed --no-pager | head -30
UNIT                       LOAD   ACTIVE SUB    DESCRIPTION
● fleet-truth-hourly.service loaded failed failed Fleet truth hourly — Hindsight+XERJ probes into the master ledger
● hindsight-watch.service    loaded failed failed Hindsight bench hourly watch — health, LLM/key, embeddings, MCP, auto-memory, pages
2 loaded units listed.

$ ssh -o BatchMode=yes mark@nest 'systemctl --user --failed --no-pager | head -20'
UNIT LOAD ACTIVE SUB DESCRIPTION
0 loaded units listed.
```
## 2. Retired-enabled matches — PASS (none)
```
$ systemctl --user list-unit-files --no-pager | grep -E 'enabled.*retired|retired.*enabled' | head -20
(empty, rc=0)
```
## 3. Timers — dam: PASS (15 listed, no dead entries); nest: PASS (7)
```
$ systemctl --user list-timers --no-pager | head -40
NEXT                            LEFT LAST                              PASSED UNIT                           ACTIVATES
Fri 2026-12-11 02:00:00 CST    17min Thu 2026-12-10 02:00:04 CST            - fleet-nightshift.timer         fleet-nightshift.service
Fri 2026-12-11 02:00:00 CST    17min Fri 2026-12-11 01:00:28 CST    42min ago psd-resync.timer               psd-resync.service
Fri 2026-12-11 02:02:27 CST    19min Fri 2026-12-11 01:32:27 CST    10min ago fleet-budget-report.timer      fleet-budget-report.service
Fri 2026-12-11 02:05:00 CST    22min Fri 2026-12-11 01:05:00 CST    37min ago fleet-truth-hourly.timer       fleet-truth-hourly.service
Fri 2026-12-11 02:32:04 CST    49min Fri 2026-12-11 01:32:04 CST    10min ago hindsight-watch.timer          hindsight-watch.service
Fri 2026-12-11 03:07:00 CST 1h 24min Thu 2026-12-10 03:07:04 CST            - claw-git-sweep.timer           claw-git-sweep.service
Fri 2026-12-11 03:15:00 CST 1h 32min Thu 2026-12-10 03:19:04 CST            - fleet-atlas-g3.timer           fleet-atlas-g3.service
Fri 2026-12-11 04:31:31 CST 2h 49min Thu 2026-12-10 04:34:43 CST            - comfy-update.timer             comfy-update.service
Fri 2026-12-11 04:34:14 CST 2h 51min Thu 2026-12-10 04:33:46 CST            - web-audit.timer                web-audit.service
Fri 2026-12-11 05:00:00 CST 3h 17min Thu 2026-12-10 05:00:04 CST            - otl-daily-verify.timer         otl-daily-verify.service
Fri 2026-12-11 05:30:00 CST 3h 47min Thu 2026-12-10 05:30:30 CST            - fleet-improvement-scan.timer   fleet-improvement-scan.service
Fri 2026-12-11 05:45:00 CST  4h 2min Thu 2026-12-10 05:45:04 CST            - fleet-morning-gate.timer       fleet-morning-gate.service
Fri 2026-12-11 08:00:00 CST       6h Thu 2026-12-10 20:00:31 CST 5h 41min ago go-models-watch.timer          go-models-watch.service
Fri 2026-12-11 12:13:15 CST      10h Thu 2026-12-10 12:10:56 CST      13h ago arch-update.timer              arch-update.service
Mon 2026-12-14 00:00:00 CST   2 days -                                      - drkonqi-coredump-cleanup.timer drkonqi-coredump-cleanup.service
15 timers listed.
```
## 4. Nest timers (drift check) — PASS
```
$ ssh -o BatchMode=yes mark@nest 'systemctl --user list-timers --no-pager | head -40'
NEXT                            LEFT LAST                              PASSED UNIT                           ACTIVATES
Fri 2026-12-11 02:07:35 CST    25min Fri 2026-12-11 01:37:35 CST 4min 57s ago hermes-hindsight-monitor.timer hermes-hindsight-monitor.service
Fri 2026-12-11 02:40:00 CST    57min Thu 2026-12-10 02:40:44 CST            - hindsight-backup.timer         hindsight-backup.service
Fri 2026-12-11 03:00:00 CST 1h 17min Thu 2026-12-10 03:00:44 CST            - nightly-backup.timer           nightly-backup.service
Fri 2026-12-11 03:30:00 CST 1h 47min Thu 2026-12-10 03:30:30 CST            - hindsight-retention.timer      hindsight-retention.service
Fri 2026-12-11 04:00:00 CST 2h 17min Thu 2026-12-10 04:00:44 CST            - vaultwarden-backup.timer       vaultwarden-backup.service
Fri 2026-12-11 07:30:00 CST 5h 47min Thu 2026-12-10 07:30:30 CST            - hermes-health.timer            hermes-health.service
Fri 2026-12-11 13:11:26 CST      11h Thu 2026-12-10 12:31:23 CST      13h ago arch-update.timer              arch-update.service
7 timers listed.
```

## Verdicts
- Failed units: **FAIL** on dam — fleet-truth-hourly.service, hindsight-watch.service (both loaded/failed); nest **PASS** (0 failed).
- Retired-enabled matches: **PASS** (no output, rc=0, both would-be patterns).
- Timer collisions: **PASS** — no unit double-listed; observation: fleet-nightshift.timer and psd-resync.timer both fire next at 02:00:00 (distinct services, same-minute overlap, not a collision).
- Nest unit state: **PASS** — 0 failed, all 7 timers have recent LAST runs, no stale drift.
- GATED: none.
Scope honored: read-only systemctl/ssh only; sole write is this file.