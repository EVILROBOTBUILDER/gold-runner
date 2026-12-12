#!/usr/bin/env python3
"""Point bee gateway ExecStart at the npm package and restart it, with rollback."""
import json
import os
import re
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
STAGED = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/rollback/55-exec-npm-2026.12.9.conf.new"
DROPIN = "/home/mark/.config/systemd/user/openclaw-gateway-bee.service.d/55-exec-npm-2026.12.9.conf"
UNIT = "openclaw-gateway-bee.service"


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


try:
    with open("/tmp/openclaw-doctor-verify.json", encoding="utf-8") as handle:
        doc = json.load(handle)
    msg = doc.get("error", {}).get("message", "")
    msg = re.sub(r"(?i)(token|secret|password|api[_-]?key|credential)(\W+)\S+", r"\1\2[REDACTED]", msg)
    emit("\n=== Gateway restart required: CLI/Gateway version mismatch ===\n")
    emit("DOCTOR_MISMATCH_REDACTED=" + msg + "\n")
except Exception as exc:
    emit("\n=== Gateway restart required: doctor mismatch (capture unavailable: " + str(exc) + ") ===\n")

emit("# Only ExecStart is overridden; port 18789, bind config, config path and state dir are unchanged.\n")
emit("# ROLLBACK: rm " + DROPIN + "; systemctl --user daemon-reload; systemctl --user restart " + UNIT + "\n")

run("systemctl --user cat " + UNIT + " | sha256sum")
run('install -m 0644 "' + STAGED + '" "' + DROPIN + '"')
run('sha256sum "' + DROPIN + '" "' + STAGED + '"')
run("systemctl --user cat " + UNIT + " | sha256sum")
run("systemctl --user daemon-reload")
code, out = run("systemctl --user show " + UNIT + " -p ExecStart --no-pager", check=False)
if "openclaw-2026.12.9" not in out:
    emit("ROLLBACK: effective ExecStart does not point at the npm package\n")
    run('rm -f "' + DROPIN + '"')
    run("systemctl --user daemon-reload")
    emit("STOP: ExecStart override not effective\n")
    sys.exit(1)

code, out = run("systemctl --user restart " + UNIT, check=False)
if code != 0:
    emit("ROLLBACK: gateway restart failed\n")
    run('rm -f "' + DROPIN + '"')
    run("systemctl --user daemon-reload")
    run("systemctl --user restart " + UNIT, check=False)
    emit("STOP: gateway restart failed\n")
    sys.exit(1)

code, out = run("systemctl --user is-active " + UNIT, check=False)
if out.strip() != "active":
    emit("ROLLBACK: gateway not active after restart\n")
    run('rm -f "' + DROPIN + '"')
    run("systemctl --user daemon-reload")
    run("systemctl --user restart " + UNIT, check=False)
    emit("STOP: gateway not active after restart\n")
    sys.exit(1)

code, out = run("ss -ltnp | grep -F ':18789'", check=False)
if "0.0.0.0:18789" not in out:
    emit("ROLLBACK: listener not on 0.0.0.0:18789 after restart\n")
    run('rm -f "' + DROPIN + '"')
    run("systemctl --user daemon-reload")
    run("systemctl --user restart " + UNIT, check=False)
    emit("STOP: listener check failed\n")
    sys.exit(1)

code, out = run("openclaw --profile bee health --json > /tmp/openclaw-health-verify.json 2>/tmp/openclaw-health-verify.err; echo HEALTH_EXIT=$?", check=False)
try:
    with open("/tmp/openclaw-health-verify.json", encoding="utf-8") as handle:
        health = json.load(handle)
    ok = bool(health.get("ok"))
except Exception:
    ok = False
emit("HEALTH_OK=" + str(ok).lower() + "\n")
if not ok:
    emit("ROLLBACK: health not ok after gateway restart\n")
    run('rm -f "' + DROPIN + '"')
    run("systemctl --user daemon-reload")
    run("systemctl --user restart " + UNIT, check=False)
    emit("STOP: health check failed after restart\n")
    sys.exit(1)

emit("\nDONE_GATEWAY_SWITCH: gateway runs npm package 2026.12.9 on 0.0.0.0:18789 and health ok\n")
