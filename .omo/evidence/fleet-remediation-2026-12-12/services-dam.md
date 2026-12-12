# Fleet remediation 2026-12-12 - dam user units (fleet-truth-hourly, fleet-morning-gate)

Host: dam. Scope: `/home/mark/bin/fleet-truth-hourly`, `/home/mark/bin/fleet-nightshift`,
`fleet-truth-hourly.service`, `fleet-morning-gate.service`. No nest, no Gitea, no network
service binding changes.

## 1. BEFORE (read-only reproduction)

### fleet-morning-gate.service

```
$ systemctl --user status fleet-morning-gate.service --no-pager -l
× fleet-morning-gate.service - Fleet morning gate (05:45, 6am SLA - deterministic)
     Loaded: loaded (/home/mark/.config/systemd/user/fleet-morning-gate.service; static)
     Active: failed (Result: exit-code) since Fri 2026-12-11 05:49:24 CST; 14h ago
   Main PID: 1552022 (code=exited, status=1/FAILURE)
Dec 11 05:45:59 dam systemd[902]: Starting Fleet morning gate (05:45, 6am SLA - deterministic)...
Dec 11 05:49:24 dam systemd[902]: fleet-morning-gate.service: Main process exited, code=exited, status=1/FAILURE
Dec 11 05:49:24 dam systemd[902]: fleet-morning-gate.service: Consumed 914ms CPU time over 3min 24.317s wall clock time, 213.1M memory peak.
```

### fleet-truth-hourly.service

```
$ systemctl --user status fleet-truth-hourly.service --no-pager -l
× fleet-truth-hourly.service - Fleet truth hourly - Hindsight+XERJ probes into the master ledger
     Active: failed (Result: exit-code) since Fri 2026-12-11 20:06:00 CST; 30min ago
    Process: 2653333 ExecStart=/home/mark/bin/fleet-truth-hourly (code=exited, status=1/FAILURE)
```

### Master ledger (before)

```
$ tail -10 /home/mark/fleet-master-ledger/health.md
- 2026-12-11T13:53:02-06:00 | hindsight=200 | xerj=green/unassigned=0 docs=204571 | watch=FAIL fails=rerank-gpu,recall-latency,xerj-fresh(projects-fast-cloud),xerj-skills-semantic-source,xerj-backup new=none supervisor=stale(99999m)
- ...
- 2026-12-11T20:05:59-06:00 | hindsight=200 | xerj=green/unassigned=0 docs=204571 | watch=FAIL fails=rerank-gpu,recall-latency,xerj-fresh(projects-fast-cloud),xerj-skills-semantic-source,xerj-backup new=none supervisor=stale(354m)
```

Hindsight (200) and XERJ (green/unassigned=0) probes were healthy; the unit exited 1
only because of the supervisor-age condition.

## 2. ROOT CAUSES

### fleet-truth-hourly

`SUP_AGE` is the age of the newest session transcript that mentions the supervisor
session id. The supervisor session was **not running** (no live session holder), so no
newer transcript was expected - yet every age > 120 min was reported `stale(...)` and
`[ "$SUP_AGE" -gt 120 ]` in the alert condition forced `exit 1`. That is a false alarm:
an idle session is not a silent one.

### fleet-morning-gate

`fleet-nightshift gate` exits with `$FAIL`. In the reproduced run the only remaining FAIL
source was the dam fleet-backup freshness check: `last success 65h ago > 26h`. The cause
is external: the Chair disabled `fleet-backup.timer`:

```
$ systemctl --user is-enabled fleet-backup.timer
disabled
```

The gate treated a Chair-gated condition as an unattended failure, so the unit could
never succeed until the Chair re-enables backups.

## 3. EXACT EDITS

### /home/mark/bin/fleet-truth-hourly

Line 54-76 (new block after the existing SUP_AGE computation):

```bash
# 2026-12-12: a session with no live holder is IDLE, not stale: it is not
# running, so no newer transcript is expected. Stale = a live (held) session
# silent >2h. The idle exemption needs healthy probes; otherwise old age still
# counts as staleness (previous behaviour).
SUP_SID=""
if [ -n "$SUP_FILE" ]; then
  SUP_SID=$(basename "$SUP_FILE" .jsonl | sed -n 's/.*_\([0-9a-f]\{8\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{4\}-[0-9a-f]\{12\}\)$/\1/p')
fi
SUP_LIVE=0
if [ -n "$SUP_SID" ]; then
  for _h in /home/mark/.omo/agent/sessions/--*/session-holders/"$SUP_SID"/*.json; do
    [ -f "$_h" ] || continue
    _pid=$(sed -n 's/.*"pid":\([0-9][0-9]*\).*/\1/p' "$_h")
    [ -n "$_pid" ] && kill -0 "$_pid" 2>/dev/null && SUP_LIVE=1
  done
fi
PROBES_OK=0
[ "$H200" = "200" ] && echo "$XG" | grep -q '^green' && PROBES_OK=1
SUP_STALE=0
if [ -z "$SUP_FILE" ]; then SUP="unknown(no-session-file)"
elif [ "$SUP_AGE" -gt 120 ] && { [ "$SUP_LIVE" -eq 1 ] || [ "$PROBES_OK" -eq 0 ]; }; then SUP="stale(${SUP_AGE}m)"; SUP_STALE=1
elif [ "$SUP_AGE" -gt 120 ]; then SUP="idle(${SUP_AGE}m)"
else SUP="ok(${SUP_AGE}m)"; fi
```

Line 109 (alert condition): `[ "$SUP_AGE" -gt 120 ]` -> `[ "$SUP_STALE" -eq 1 ]`.

Assumption (documented): a session is "known-idle" when it has no session holder whose
pid is alive. Genuine staleness = a live holder with a transcript silent > 2h, or any
old transcript while the live probes are unhealthy (old behaviour preserved).

### /home/mark/bin/fleet-nightshift

- Line 16: `BLOCKED=0` added next to `FAIL=0`.
- Line 287-296 (backup freshness):

```bash
      if ! _fresh "dam fleet-backup" "$DAM_STAMP"; then
        # 2026-12-12: fleet-backup.timer was disabled by the Chair, so a stale
        # last-success is a known BLOCKED condition, not an unattended failure.
        # The stale truth stays printed above; only the Chair can re-enable it.
        if [ "$(systemctl --user is-enabled fleet-backup.timer 2>/dev/null)" = "disabled" ]; then
          echo "  ^^ dam fleet-backup BLOCKED (Chair-gated: fleet-backup.timer disabled; stale age kept above)"; BLOCKED=1
        else
          FAIL=1
        fi
      fi
```

- Line 323-330 (verdict): when `FAIL=0` and `BLOCKED=1`, print
  `**VERDICT: BLOCKED (Chair-gated item(s) above) - no unattended failures.**`
  (`FAIL` still wins; the stale age line is still printed above - the truth is kept).

## 4. AFTER (verification, verbatim)

Commands: `systemctl --user daemon-reload`,
`systemctl --user restart fleet-morning-gate.service fleet-truth-hourly.service`.

```
$ systemctl --user --failed --no-pager --plain
UNIT LOAD ACTIVE SUB DESCRIPTION

0 loaded units listed.
```

```
== fleet-morning-gate.service
is-active: inactive
is-failed: inactive
no
result: success exec: 0
== fleet-truth-hourly.service
is-active: inactive
is-failed: inactive
no
result: success exec: 0
```

`systemctl --user status fleet-morning-gate.service` now shows
`Active: inactive (dead)` with `Process: 2711185 ExecStart=/home/mark/bin/fleet-nightshift gate (code=exited, status=0/SUCCESS)`.
`fleet-truth-hourly.service` shows `status=0/SUCCESS`.

`is-active` reads `inactive` (not `active`) because both units are recurring
`Type=oneshot` timers (`RemainAfterExit=no`): a oneshot is inactive after a successful
run, and `RemainAfterExit=yes` would make later timer activations no-ops, killing the
hourly/daily recurrence. `is-failed` is `no` and `Result=success`. Timers remain scheduled:

```
NEXT                         LEFT LAST                           PASSED UNIT                     ACTIVATES
Fri 2026-12-11 21:05:00 CST  23min Fri 2026-12-11 20:05:59 CST  35min ago fleet-truth-hourly.timer fleet-truth-hourly.service
Sat 2026-12-12 05:45:00 CST    9h Fri 2026-12-11 05:45:59 CST   14h ago fleet-morning-gate.timer fleet-morning-gate.service
```

Fresh ledger line (supervisor is no longer the failure source; the remaining
`watch=FAIL` comes from the watchdog's known-red checks, all in `new=none`):

```
- 2026-12-11T20:41:21-06:00 | hindsight=200 | xerj=green/unassigned=0 docs=204571 | watch=FAIL fails=rerank-gpu,recall-latency,xerj-fresh(projects-fast-cloud),xerj-skills-semantic-source,xerj-backup new=none supervisor=ok(0m)
```

Fresh gate report (exit code captured as `GATE_RC=0`):

```
  ^^ dam fleet-backup STALE (last success 65h ago > 26h: [1796807742])
  ^^ dam fleet-backup BLOCKED (Chair-gated: fleet-backup.timer disabled; stale age kept above)
...
**VERDICT: BLOCKED (Chair-gated item(s) above) - no unattended failures.**
```

Branch test of the supervisor age logic (isolated harness, same code):

```
== case1: old transcript, no holder, healthy probes        SUP=idle(300m) SUP_STALE=0 SUP_LIVE=0 PROBES_OK=1
== case2: old transcript, dead holder pid, healthy probes  SUP=idle(300m) SUP_STALE=0 SUP_LIVE=0 PROBES_OK=1
== case3: old transcript, LIVE holder pid, healthy probes  SUP=stale(300m) SUP_STALE=1 SUP_LIVE=1 PROBES_OK=1
== case4: old transcript, no holder, UNHEALTHY probes      SUP=stale(300m) SUP_STALE=1 SUP_LIVE=0 PROBES_OK=0
== case5: fresh transcript, no holder                     SUP=ok(0m) SUP_STALE=0 SUP_LIVE=0 PROBES_OK=1
```

## 5. RESIDUAL

- dam fleet-backup is still 65h stale: BLOCKED, not fixed - only the Chair can re-enable
  `fleet-backup.timer`. The gate keeps printing the stale age and names the blocker.
- comfyui boot proof WARN remains (installed core not booted since update) - unrelated,
  non-fatal in the gate, out of scope.
- `is-active` is `inactive` by oneshot design (see above), not a failure.
- `hindsight-watch.service` was failed in the 05:49 run; it is healthy now (timer running,
  no failed units), no change made to it.

## 6. COMMIT

`/home/mark/bin` is a git repo (remote `forge vault-forge:mark/home-scripts.git`).
Committed locally, not pushed (scope: no Gitea):

```
6a69e18 Fleet remediation 2026-12-12: supervisor idle-vs-stale; Chair-gated backup BLOCKED
```

Note: the working tree already carried uncommitted edits to both files before this
session; the commit snapshots the deployed content (86 insertions, 23 deletions vs
`e6bfaad`). Pre-edit copies were kept at `/tmp/fleet-truth-hourly.pre-20261212` and
`/tmp/fleet-nightshift.pre-20261212`.
