#!/usr/bin/env python3
"""Point the user CLI wrapper at the signed npm install, with automatic rollback on failure."""
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
LIVE = "/home/mark/.local/bin/openclaw"
BACKUP = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/rollback/openclaw.local-bin.2026.12.2.bak"
STAGED = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/rollback/openclaw.local-bin.2026.12.9.wrapper.new"


def emit(text):
    with open(LOG, "a", encoding="utf-8") as handle:
        handle.write(text)
    sys.stdout.write(text)
    sys.stdout.flush()


def run(cmd, check=True):
    emit("\n$ " + cmd + "\n")
    proc = subprocess.run(cmd, shell=True, executable="/bin/bash", stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    emit(proc.stdout)
    if not proc.stdout.endswith("\n"):
        emit("\n")
    emit("EXIT=" + str(proc.returncode) + "\n")
    if check and proc.returncode != 0:
        emit("STOP: failed command: " + cmd + "\n")
        sys.exit(proc.returncode)
    return proc.returncode, proc.stdout


emit("\n=== Switch user CLI wrapper to signed npm package ===\n")
emit("# ROLLBACK: cp -a " + BACKUP + " " + LIVE + "\n")
run('sha256sum "' + LIVE + '" "' + BACKUP + '" "' + STAGED + '"')
run('install -m 0755 "' + STAGED + '" "' + LIVE + '"')
run('sha256sum "' + LIVE + '" "' + STAGED + '"')
run('ls -l "' + LIVE + '"')
run("command -v openclaw")
code, out = run("openclaw --version", check=False)
if code != 0 or "2026.12.9" not in out:
    emit("ROLLBACK: version check failed; restoring 2026.12.2 wrapper\n")
    run('cp -a "' + BACKUP + '" "' + LIVE + '"')
    run("openclaw --version", check=False)
    emit("STOP: CLI wrapper rollback completed after failed version check\n")
    sys.exit(1)
run("ss -ltnp | grep -F ':18789'")
run("systemctl --user cat openclaw-gateway-bee.service | sha256sum")
emit("\nDONE_SWITCH: openclaw --version resolves to 2026.12.9; gateway bind config unchanged\n")
