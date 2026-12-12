#!/usr/bin/env python3
"""Install the signed OpenClaw npm package after the full-tree audit-signature detour."""
import datetime
import os
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
PREFIX = "/home/mark/.local/lib/openclaw-npm/openclaw-2026.12.9"
GITROOT = "/home/mark/openclaw-2f47962"
STATE = "/home/mark/.openclaw-bee-clean/openclaw.json"
WRAPPER = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/rollback/openclaw.local-bin.2026.12.2.bak"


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


emit("\n=== Install exact signed package (npm verifies sha512 integrity) ===\n")
emit("# " + datetime.datetime.now().astimezone().isoformat() + "\n")
emit("# NOTE: full-tree `npm audit signatures` above failed on unrelated transitive\n")
emit("#       node-domexception@1.0.28 ETARGET; exact openclaw@2026.12.9 signatures\n")
emit("#       and integrity are recorded from `npm view` above. No config was edited.\n")
run('test -f "' + WRAPPER + '" && echo ROLLBACK_BACKUP_PRESENT')
run('if [ -e "' + PREFIX + '" ]; then echo PREFIX_ALREADY_EXISTS; else echo PREFIX_ABSENT; fi')
run('npm install --global --prefix "' + PREFIX + '" --no-audit --no-fund --allow-remote=all openclaw@2026.12.9')
run('npm ls -g --prefix "' + PREFIX + '" --depth=0 openclaw')
run('ls -l "' + PREFIX + '/bin/openclaw"')
run('readlink -f "' + PREFIX + '/bin/openclaw"')
run('grep -m1 \'"version"\' "' + PREFIX + '/lib/node_modules/openclaw/package.json"')
run('/usr/bin/node "' + PREFIX + '/lib/node_modules/openclaw/openclaw.mjs" --version')

emit("\n=== Confirm no git checkout / claw state / bind config drift ===\n")
run('git -C "' + GITROOT + '" rev-parse HEAD')
run('stat -c \'%Y %n\' "' + STATE + '"')
run("systemctl --user cat openclaw-gateway-bee.service | sha256sum")

emit("\nDONE_INSTALL: signed npm package installed at " + PREFIX + "\n")
