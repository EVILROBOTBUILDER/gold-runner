#!/usr/bin/env python3
"""Retry signed-npm install with an explicit per-command remote-fetch opt-in."""
import datetime
import os
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
PREFIX = "/home/mark/.local/lib/openclaw-npm/openclaw-2026.12.9"
VERIFY = "/home/mark/.local/lib/openclaw-npm/.verify-2026.12.9"
GITROOT = "/home/mark/openclaw-2f47962"
STATE = "/home/mark/.openclaw-bee-clean/openclaw.json"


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


emit("\n=== Recovery: explicit per-command remote opt-in (no config edits) ===\n")
emit("# " + datetime.datetime.now().astimezone().isoformat() + "\n")
run("npm config get allow-remote")
run("npm config get replace-registry-host")
run("npm view openclaw@2026.12.9 version dist.shasum dist.integrity dist.signatures --json")
run('cd "' + VERIFY + '" && npm install --package-lock-only --ignore-scripts --no-audit --no-fund --allow-remote=all openclaw@2026.12.9')
run('cd "' + VERIFY + '" && npm audit signatures')

emit("\n=== Install signed package into versioned prefix ===\n")
run('npm install --global --prefix "' + PREFIX + '" --no-audit --no-fund --allow-remote=all openclaw@2026.12.9')
run('npm ls -g --prefix "' + PREFIX + '" --depth=0 openclaw')
run('ls -l "' + PREFIX + '/bin/openclaw"')
run('readlink -f "' + PREFIX + '/bin/openclaw"')
run('/usr/bin/node "' + PREFIX + '/lib/node_modules/openclaw/openclaw.mjs" --version')

emit("\n=== Confirm no git checkout / claw state / bind config drift ===\n")
run('git -C "' + GITROOT + '" rev-parse HEAD')
run('stat -c \'%Y %n\' "' + STATE + '"')
run("systemctl --user cat openclaw-gateway-bee.service | sha256sum")

emit("\nDONE_INSTALL: signed npm package installed at " + PREFIX + "\n")
