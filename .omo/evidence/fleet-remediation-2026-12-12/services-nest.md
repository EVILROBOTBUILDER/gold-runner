# nest - hermes-hindsight-monitor repair (2026-12-12)

Host: nest (mark@nest / 192.168.1.100)
Scope: `/home/mark/.hermes/hindsight-monitor-wrapper.sh` + user unit
`hermes-hindsight-monitor.service` (no other service, no Gitea, no config).
Executor: omo senpi-task child st_01a2681c (no delegation).

## Diagnosis (before, read-only)

Unit status at start:

```
○ hermes-hindsight-monitor.service - Hermes Hindsight monitor - probe, analyze, recommend (read-only)
     Loaded: loaded (/home/mark/.config/systemd/user/hermes-hindsight-monitor.service; disabled; preset: enabled)
     Active: inactive (dead) since Fri 2026-12-11 20:29:40 CST; 6min ago
 Invocation: 4644fd755e7b482d91c7da7f8a87575d
TriggeredBy: ● hermes-hindsight-monitor.timer
    Process: 1224924 ExecStart=/home/mark/.hermes/hindsight-monitor-wrapper.sh (code=exited, status=0/SUCCESS)
```

Intermittent failures in the journal (excerpt):

```
Dec 10 16:12:08 nest systemd[698]: Failed to start Hermes Hindsight monitor - probe, analyze, recommend (read-only).
Dec 10 16:43:06 ... Failed to start ...
...
Dec 11 12:15:37 nest systemd[698]: hermes-hindsight-monitor.service: Main process exited, code=exited, status=1/FAILURE
Dec 11 12:15:37 nest systemd[698]: Failed to start Hermes Hindsight monitor - probe, analyze, recommend (read-only).
...
Dec 11 15:20:30 nest systemd[698]: hermes-hindsight-monitor.service: Main process exited, code=exited, status=1/FAILURE
Dec 11 15:20:30 nest systemd[698]: Failed to start Hermes Hindsight monitor - probe, analyze, recommend (read-only).
```

Per-cycle record from `/home/mark/.hermes/output/hindsight-monitor.log`
(each block carries `hermes_exit` and `hermes_wrote_latest`):

```
2026-12-11T12:14:42  hermes_exit: 1  hermes_wrote_latest: 0   (unit FAILED)
2026-12-11T13:46:42  hermes_exit: 1  hermes_wrote_latest: 1   (unit finished OK)
2026-12-11T14:17:42  hermes_exit: 1  hermes_wrote_latest: 0   (unit FAILED)
2026-12-11T15:19:42  hermes_exit: 1  hermes_wrote_latest: 0   (unit FAILED)
2026-12-11T16:52:42  hermes_exit: 1  hermes_wrote_latest: 1   (unit finished OK)
2026-12-11T17:23:42  hermes_exit: 1  hermes_wrote_latest: 1   (unit finished OK)
2026-12-11T18:56:42  hermes_exit: 1  hermes_wrote_latest: 1   (unit finished OK)
2026-12-11T19:27:42  hermes_exit: 1  hermes_wrote_latest: 1   (unit finished OK)
```

Key finding: the deployed wrapper ALREADY treated "report written + exit 1" as
success (`if [ "$HERMES_EXIT" -ne 0 ] && [ "$HERMES_WROTE" -ne 1 ]` propagation
guard). Verified live at 16:53:27:

```
hindsight-monitor-wrapper: ts=2026-12-11T16:52:42-06:00 hermes_exit=1 hermes_wrote_latest=1 latest_mtime=1797029607 log_size=694842->711040
... systemd: Finished Hermes Hindsight monitor ...
```

So the remaining intermittent failures are the OTHER case: hermes exits 1
(iteration budget) having written NO fresh report. Captured output of the
15:19 failing cycle ends with:

```
⚠ Iteration budget reached (10/10) — response may be incomplete
...
NEEDS-HUMAN
- ...
- Report files not overwritten/appended this cycle due to tool-iteration limit; rerun to persist
```

and the wrapper correctly propagated exit 1. Iteration-budget stops dominate:
every exit-1 cycle since the wrapper was deployed contains
`Iteration budget reached`, and at verification the log held 22 such lines,
the newest one (line 12982) predating the fixed run (block starts line 13799).

Root cause: the wrapper passed `--max-turns 10`, too tight for the fixed
6-probe task (the 15:19 cycle had 26 messages / 23 tool calls). When the
budget ran out before the report write, the unit failed; when it ran out
after the write, it succeeded. `hermes chat --help` confirms `--max-turns N`
is the budget knob; `--run-budget 900` remains the time cap.

## Exact edits (wrapper only; unit file untouched)

Backup: `/home/mark/.hermes/hindsight-monitor-wrapper.sh.bak-2026-12-12`
(also existing `.bak-20261211-v1`). Diff:

```diff
--- hindsight-monitor-wrapper.sh.bak-2026-12-12	2026-12-10 19:25:03
+++ hindsight-monitor-wrapper.sh	2026-12-11 20:38:07
@@ -50,7 +50,7 @@
-"$HERMES" chat --query-file "$TASK" --oneshot --max-turns 10 --run-budget 900 >"$CAP_RAW" 2>&1
+"$HERMES" chat --query-file "$TASK" --oneshot --max-turns 20 --run-budget 900 >"$CAP_RAW" 2>&1
@@ -109,6 +109,9 @@
     echo "hindsight-monitor-wrapper: FRESHNESS FAIL:$FAILS" >&2
     exit 2
 fi
+if [ "$HERMES_EXIT" -ne 0 ] && [ "$HERMES_WROTE" -eq 1 ]; then
+    echo "hindsight-monitor-wrapper: hermes exited $HERMES_EXIT after writing a fresh report; treating as success" >&2
+fi
 if [ "$HERMES_EXIT" -ne 0 ] && [ "$HERMES_WROTE" -ne 1 ]; then
     echo "hindsight-monitor-wrapper: hermes exited $HERMES_EXIT without a fresh report; propagating" >&2
```

`bash -n` on the edited script: `SYNTAX-OK`.
Unit file, timer cadence (30 min) and the "exit 1 without report stays
non-zero" contract are unchanged.

## Verification (after)

Restart + systemd result:

```
$ systemctl --user restart hermes-hindsight-monitor.service; echo RESTART-RC=$?
RESTART-RC=0
$ systemctl --user show hermes-hindsight-monitor.service -p Result -p ExecMainStatus -p ActiveState -p SubState
ActiveState=inactive
SubState=dead
Result=success
ExecMainStatus=0
$ systemctl --user is-active hermes-hindsight-monitor.service
inactive            # expected for a Type=oneshot unit after a successful run
```

Journal for the run - no "Failed to start":

```
Dec 11 20:38:09.761302 nest systemd[698]: Starting Hermes Hindsight monitor - probe, analyze, recommend (read-only)...
Dec 11 20:39:04.527992 nest systemd[698]: Finished Hermes Hindsight monitor - probe, analyze, recommend (read-only).
Dec 11 20:39:04.528973 nest systemd[698]: hermes-hindsight-monitor.service: Consumed 8.463s CPU time over 54.766s wall clock time, 182.4M memory peak.
```

Newest wrapper output block (log line 13799) - clean exit, report written:

```
ts: 2026-12-11T20:38:09-06:00
log_stamp: 2026-12-11T20:38:09-06:00 hermes_exit=0
cycle_start: 2026-12-11T20:38:09-06:00
cycle_end: 2026-12-11T20:39:04-06:00
hermes_exit: 0
hermes_wrote_latest: 1
```

Timer still armed (cadence unchanged):

```
Fri 2026-12-11 21:08:09 CST  hermes-hindsight-monitor.timer  hermes-hindsight-monitor.service
```

## Commit

The wrapper is NOT git-tracked: `/home/mark/.hermes` is not a git repository,
and no repo under `/home/mark` (`fleet`, `bots-fleet`, etc.) tracks
`hindsight-monitor-wrapper.sh`. No commit was made.

## Residual defects

1. Wrapper stdout (captured transcript + summary line) is frequently absent
   from the journal, so `journalctl -u hermes-hindsight-monitor.service` often
   shows only systemd's Finished/Failed lines; the authoritative per-cycle
   record is `~/.hermes/output/hindsight-monitor.log`. Likely journald rate
   limiting of the large transcript (no explicit suppression notice observed).
2. By design (per contract), a run that exhausts its budget BEFORE writing any
   report still exits non-zero and fails the unit. The turn budget is now 20
   instead of 10, but this path is not eliminated.
3. Hermes still burns turns on `write_file` overwrite refusals (latest.md must
   be read in full first) and on scratch probe files. Not changed here because
   moving latest.md aside would remove prior-cycle comparison input.
4. The task file tells Hermes to append the report to the log while the wrapper
   also appends the same block, so the log grows with duplicated content. The
   task file is outside this scope.
