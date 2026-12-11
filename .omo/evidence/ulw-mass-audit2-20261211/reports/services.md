# Fleet services & monitors audit — dam — 2026-12-11 13:46–13:48 CST

Auditor: read-only. Host: `dam`, up 1d 2h. `systemctl --user is-system-running` → `degraded`
(3 failed user units below; system scope: 0 failed).

Counts: **BROKEN 4 · NAMED-GATE 5 · CLEAN** keeper, budget-report, atlas-g3, go-models-watch, timers.

## 1. opencode-usage-keeper — Zen-skip fix — CLEAN

Cmd: `systemctl --user show opencode-usage-keeper.service -p ActiveState,Result,NRestarts,ExecMainStatus`
```
ActiveState=active  SubState=running  Result=success  NRestarts=0  ExecMainStatus=0
ActiveEnterTimestamp=Fri 2026-12-11 13:35:00 CST   Main PID 2142700
```
Cmd: `journalctl --user -u opencode-usage-keeper.service --since "Fri 2026-12-11 13:35:00 CST" > /tmp/kj.txt; grep -c 'PROBE zen' /tmp/kj.txt; grep -c '429' /tmp/kj.txt; grep -c 'PROBE.*go\|PROBE.*opencode-go' /tmp/kj.txt`
```
59 lines since restart · PROBE zen: 0 · 429: 0 · PROBE go: 14 · lines containing 200: 28
PROBE go/default iceman-contributor-free HTTP 200 ok 2185ms
PROBE go/botspace muse-ember-1.1-free HTTP 200 ok 852ms
probe api=go workspace=botspace model=hy4-flash status=200 class=ok latency_ms=1952
```
All probes since 13:35 restart are Go (default+botspace), HTTP 200. **No Zen probe, no 429 loop.**
NAMED-GATE (note only): drift open-set still carries a stale `zen/default/hy4-flash-free`
missing_from_listing entry (`DRIFT open=4`) — drift bookkeeping, not a probe; probes are clean.

Cmd: `cd ~/projects/opencode-usage-keeper && cargo test --release 2>&1 | tail`
```
running 17 tests ... test result: ok. 17 passed; 0 failed; finished in 0.00s
(incl. tests::probe_skip_and_classify ok)
```
**CLEAN.**

## 2. Failed units & timers

Cmd: `systemctl --user --failed --no-pager`
```
fleet-morning-gate.service  failed failed  Fleet morning gate (05:45, 6am SLA)
fleet-truth-hourly.service  failed failed  Fleet truth hourly — Hindsight+XERJ probes
hindsight-watch.service     failed failed  Hindsight bench hourly watch
3 loaded units listed.   (system scope: 0 loaded units listed)
```

### BROKEN — hindsight-watch.service (exit 1, hourly, ≥5 runs)
Cmd: `journalctl --user -u hindsight-watch.service -n 25`
```
Dec 11 12:49:13 Starting Hindsight bench hourly watch…
Dec 11 12:52:29 hindsight-watch-unit[2077213]: watchdog failed with NEW failures: xerj-backup
Dec 11 12:52:29 hindsight-watch.service: Main process exited, code=exited, status=1/FAILURE
(same at 08:49, 09:50, 10:51, 11:52 — every hour today)
```
Watchdog itself runs (~3m20s/run) and detects; the `xerj-backup` check it reports is the failing
sub-check. Timer fires on cadence (next 13:49). Unit: `ExecMainStatus=1, Result=exit-code`.

### BROKEN — fleet-truth-hourly.service (exit 1, hourly, instant silent fail)
Cmd: `journalctl --user -u fleet-truth-hourly.service -o cat -n 12; systemctl --user cat fleet-truth-hourly.service`
```
Starting Fleet truth hourly… → Main process exited, status=1/FAILURE (within ~1s, NO app output lines)
# /home/mark/.config/systemd/user/fleet-truth-hourly.service
ExecStart=/home/mark/bin/fleet-truth-hourly   (5088 bytes, mtime Dec 11 13:20 — edited today, still failing)
```
Fired 13:05:12, failed 13:05:13; same every hour ≥07:05. Silent exit-1 with zero stdout lines in
journal. Timer waiting, next 14:05 — cadence intact, payload broken.

### BROKEN — fleet-morning-gate.service (exit 1, 3 consecutive daily runs)
Cmd: `journalctl --user -u fleet-morning-gate.service -n 25`
```
Dec 11 05:45:59 Starting… → 05:49:24 exited status=1/FAILURE (OnFailure= triggered)
Dec 10 05:45:04 → 05:45:46 status=1/FAILURE
Dec 09 12:08:22 → 12:08:27 status=1/FAILURE
```
Timer waiting (next Sat 05:45). Fires daily; fails every run observed.

### Timers — no missed fire found
Cmd: `systemctl --user list-timers --all --no-pager` (15 listed, 13 active/waiting)
```
hindsight-watch.timer   LAST 12:49:13 (57m ago) NEXT 13:49:13  hourly ✓
fleet-truth-hourly.timer LAST 13:05:12 NEXT 14:05:00          hourly ✓
fleet-budget-report.timer LAST 13:35:17 NEXT 14:05:17         30-min ✓
go-models-watch.timer   LAST 08:00:13 NEXT 20:00:00           2×/day ✓
fleet-atlas-g3.timer    LAST 03:16:42 NEXT Sat 03:15:00       daily ✓
fleet-morning-gate.timer LAST 05:45:59 NEXT Sat 05:45:00      daily ✓ (service fails, §above)
+ claw-git-sweep, web-audit, comfy-update, otl-daily-verify, fleet-improvement-scan, arch-update, psd-resync — all LAST within cadence
```
NAMED-GATE ×2 (vendor KDE timers, not fleet):
- `drkonqi-sentry-postman.timer`: inactive/dead, UnitFileState=disabled; journal: "skipped, unmet
  condition ConditionPathExistsGlob=/home/mark/.cache/drkonqi/sentry-envelopes/*" — condition-gated,
  `.path` unit is the live trigger. Expected.
- `drkonqi-coredump-cleanup.timer`: active/waiting despite UnitFileState=disabled, LAST `-`,
  NEXT Mon 2026-12-14 00:00. No evidence a fire was due before Dec 14; vendor timer.

## 3. Named units

| unit | state | last run | verdict |
|---|---|---|---|
| hindsight-watch.timer / .service | timer waiting / service **failed** | 12:52:29 exit 1 | **BROKEN** (§2) |
| fleet-truth-hourly.timer / .service | timer waiting / service **failed** | 13:05:13 exit 1 | **BROKEN** (§2) |
| swan-checkin (.service/.timer) | **unit does not exist** | — | **BROKEN (missing)** ↓ |
| fleet-atlas-g3.service | inactive/dead (oneshot) | Dec 11 03:17:21 exit 0 SUCCESS | CLEAN |
| fleet-budget-report.service | inactive/dead (oneshot) | Dec 11 13:35:19 exit 0 | CLEAN (see gate note) |

Cmd (swan-checkin, re-probed 3 ways): `systemctl --user show swan-checkin.service; systemctl --user list-unit-files | grep -i swan; ls ~/.config/systemd/user/; grep -rl swan-checkin ~/bin ~/projects/fleet-control/scripts`
```
Unit swan-checkin.service could not be found.   ·   NO_SWAN_UNITS_AT_ALL (list-units --all)
list-unit-files: no checkin/swan files (only openclaw-gateway-swan.service.d/ drop-in dir exists)
```
No systemd unit, no script ref found in searched trees. If "swan-checkin" is a claw-side function
rather than a dam unit, it needs a named owner/surface — as a dam service it is absent.

Cmd: `journalctl --user -u fleet-atlas-g3.service -n 8`
```
Dec 11 03:17:21 atlas-g3-loop.sh: evidence: evidence/g3-run-20261211-031642.md · Finished … status=0
```

Cmd: `ls -l ~/.local/state/fleet-budget/latest.md; tail -15 ~/.local/state/fleet-budget/report.log`
```
latest.md 1453 bytes 2026-12-11 13:35 (fresh) · meters: rolling 0% weekly 0% monthly 98% (all ok, live read)
```
NAMED-GATE: budget unit ExecStart ends `… >> report.log 2>&1; true`
(`/home/mark/.config/systemd/user/fleet-budget-report.service`) — exit code is masked by design;
judge by artifact (fresh, meters live) — artifact is healthy today. Exit-0 alone proves nothing here.

## 4. Monitors / watchers — distinct-fragment liveness

Cmd: `ps -eo pid,etime,args | grep '[o]pencode-usage-keeper'` (bracket trick, per-fragment, no aggregate)
```
2142700 12:31  /home/mark/projects/opencode-usage-keeper/target/release/opencode-usage-keeper   LIVE ✓
 920706 15:28:47 /bin/bash -c '… find …/hive/comms/inbox-robin …; sleep 15; done'                  LIVE ✓ (ROBIN inbox loop)
    950 1-02:27:26 /usr/bin/python3 -m http.server 8099 --directory /home/mark/projects/fleet-atlas LIVE ✓ (fleet-atlas.service)
```
Per-fragment NO_MATCH (re-probed, expected for timer-oneshots — process exists only during its run):
`[h]indsight-watch`, `[f]leet-truth-hourly`, `[s]wan-checkin`, `[g]o-models-watch`, `[s]tack-watch`
→ NO_MATCH in ps. For the systemd oneshots their liveness probe is the timer (active/waiting + LAST
on cadence, §2): hindsight-watch.timer ✓ truth.timer ✓ go-models.timer ✓ atlas-g3.timer ✓.
`fleet-atlas` fragment matches only the :8099 static server (g3 loop itself is oneshot, last run 03:17 exit 0).
NAMED-GATE: `stack-watch` has no process and no unit — it is a ROBIN lane/function (twice-daily scans
per fleet doctrine), not a dam service; not counted broken, but also not independently proven live here.

Early probe bug noted & corrected: first `pgrep -af '<frag>'` matched the probe's own `sh -c` line
(false positives); re-run with bracket fragments + `grep -v grep` above is the evidence used.

## Summary

- BROKEN (4): hindsight-watch.service, fleet-truth-hourly.service, fleet-morning-gate.service (all exit 1 on cadence), swan-checkin unit absent.
- NAMED-GATE (5): keeper stale zen drift entry; budget-report `;true` exit masking; drkonqi-sentry condition-gated; drkonqi-coredump vendor timer never-yet-fired; stack-watch non-unit lane (+ timer-oneshot ps-absence is by-design, §4).
- CLEAN: opencode-usage-keeper (PROBE zen=0, 429=0, Go 200s, cargo test 17/17), fleet-budget-report artifact, fleet-atlas-g3, go-models-watch, fleet-atlas :8099, inbox-robin loop, all 13 fleet timers firing on cadence.
- No timer found that should have fired but did not. Failures are service payloads, not timers.
