#!/usr/bin/env python3
"""Log and execute the signed-npm OpenClaw install path for dam/BEE."""
import datetime
import os
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
ROLLBACK = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/rollback"
PREFIX = "/home/mark/.local/lib/openclaw-npm/openclaw-2026.12.9"
VERIFY = "/home/mark/.local/lib/openclaw-npm/.verify-2026.12.9"
WRAPPER = "/home/mark/.local/bin/openclaw"
GITROOT = "/home/mark/openclaw-2f47962"
STATE = "/home/mark/.openclaw-bee-clean/openclaw.json"

os.makedirs(os.path.dirname(LOG), exist_ok=True)
os.makedirs(ROLLBACK, exist_ok=True)


def emit(text):
    with open(LOG, "a", encoding="utf-8") as handle:
        handle.write(text)
    sys.stdout.write(text)
    sys.stdout.flush()


def run(cmd, check=True):
    emit("\n$ " + cmd + "\n")
    proc = subprocess.run(
        cmd,
        shell=True,
        executable="/bin/bash",
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    emit(proc.stdout)
    if not proc.stdout.endswith("\n"):
        emit("\n")
    emit("EXIT=" + str(proc.returncode) + "\n")
    if check and proc.returncode != 0:
        emit("STOP: failed command: " + cmd + "\n")
        sys.exit(proc.returncode)
    return proc.returncode, proc.stdout


emit("# OpenClaw signed-npm update attempt (dam/BEE)\n")
emit("# Date: " + datetime.datetime.now().astimezone().isoformat() + "\n")
emit("# Task: st_01a2686a; no secret values printed; gateway bind untouched\n")

emit("\n=== Baseline (read-only) ===\n")
run("command -v openclaw")
run("openclaw --version")
run("ss -ltnp | grep -F ':18789'")
run('git -C "' + GITROOT + '" rev-parse HEAD')
run('stat -c \'%Y %n\' "' + STATE + '"')
run('sha256sum "' + WRAPPER + '"')
run("systemctl --user cat openclaw-gateway-bee.service | sha256sum")

emit("\n=== Rollback backup before any change ===\n")
run('cp -a "' + WRAPPER + '" "' + ROLLBACK + '/openclaw.local-bin.2026.12.2.bak"')
run('sha256sum "' + WRAPPER + '" "' + ROLLBACK + '/openclaw.local-bin.2026.12.2.bak"')

emit("\n=== Verify npm registry signatures on exact version ===\n")
run('mkdir -p "' + VERIFY + '"')
run('cd "' + VERIFY + '" && npm install --package-lock-only --ignore-scripts --no-audit --no-fund openclaw@2026.12.9')
run('cd "' + VERIFY + '" && npm audit signatures')

emit("\n=== Install signed package into versioned prefix (git checkout untouched) ===\n")
run('mkdir -p "' + os.path.dirname(PREFIX) + '"')
run('npm install --global --prefix "' + PREFIX + '" --no-audit --no-fund openclaw@2026.12.9')
run('npm ls -g --prefix "' + PREFIX + '" --depth=0 openclaw')
run('ls -l "' + PREFIX + '/bin/openclaw"')
run('readlink -f "' + PREFIX + '/bin/openclaw"')
run('/usr/bin/node "' + PREFIX + '/lib/node_modules/openclaw/openclaw.mjs" --version')

emit("\n=== Confirm no git checkout / claw state / bind config drift ===\n")
run('git -C "' + GITROOT + '" rev-parse HEAD')
run('stat -c \'%Y %n\' "' + STATE + '"')
run("systemctl --user cat openclaw-gateway-bee.service | sha256sum")

emit("\nDONE_INSTALL: signed npm package installed at " + PREFIX + "\n")
