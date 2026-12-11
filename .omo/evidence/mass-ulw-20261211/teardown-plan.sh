#!/bin/bash
# teardown-plan.sh — executor plan for closure (not yet executed)
set -u
# Monitors to stop via kill_bash at closure:
# bash_462 (heartbeat), bash_461 (service failure), bash_460 (ledger tail),
# bash_621 (Swan check-ins), bash_498 (config reload), bash_508 (release watch),
# bash_704 (unit failure watch expanded to morning gate).
# After kill: verify ps -ef has no swan-checkin.sh / tail -n 0 -F / sleep 28800 watchers
# owned by this run, and no child tasks remain.
# Remove only owned run root after processes exit:
# rm -rf /tmp/tmp.1bTsGn6RNg
# Retain worktree /home/mark/omo-wt/ulw-loop-G001 (earlier loop/PR evidence).
# Record receipts in closure-report.md before final gate.
