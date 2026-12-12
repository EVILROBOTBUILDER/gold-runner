#!/usr/bin/env python3
"""Allow the two blocked install scripts for the exact npm install, once."""
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
PREFIX = "/home/mark/.local/lib/openclaw-npm/openclaw-2026.12.9"


def emit(text):
    with open(LOG, "a", encoding="utf-8") as handle:
        handle.write(text)
    sys.stdout.write(text)
    sys.stdout.flush()


def run(cmd):
    emit("\n$ " + cmd + "\n")
    proc = subprocess.run(cmd, shell=True, executable="/bin/bash", stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    emit(proc.stdout)
    if not proc.stdout.endswith("\n"):
        emit("\n")
    emit("EXIT=" + str(proc.returncode) + "\n")
    if proc.returncode != 0:
        emit("STOP: failed command: " + cmd + "\n")
        sys.exit(proc.returncode)


emit("\n=== Enable the two blocked install scripts for this exact package (no config edit) ===\n")
run('npm install --global --prefix "' + PREFIX + '" --no-audit --no-fund --allow-remote=all --allow-scripts=esbuild,openclaw openclaw@2026.12.9')
run('/usr/bin/node "' + PREFIX + '/lib/node_modules/openclaw/openclaw.mjs" --version')
emit("\nDONE_SCRIPTS: openclaw/esbuild install scripts allowed for this install\n")
