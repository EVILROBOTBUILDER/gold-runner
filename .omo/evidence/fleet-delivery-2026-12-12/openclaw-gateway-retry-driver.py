#!/usr/bin/env python3
"""Re-apply the versioned ExecStart and restart; readiness is checked separately."""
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


emit("\n=== Retry gateway launcher switch with bounded readiness check ===\n")
emit("# Previous immediate listener check was too early: journal shows systemd Started at\n")
emit("# 22:02:24 while the new HTTP server had not bound yet. Readiness is now monitored.\n")
emit("# ROLLBACK: rm " + DROPIN + "; systemctl --user daemon-reload; systemctl --user restart " + UNIT + "\n")
run("ss -ltnp | grep -F ':18789'")
run('install -m 0644 "' + STAGED + '" "' + DROPIN + '"')
run("systemctl --user daemon-reload")
run("systemctl --user show " + UNIT + " -p ExecStart --no-pager")
run("systemctl --user restart " + UNIT)
run("systemctl --user show " + UNIT + " -p MainPID -p Result --no-pager")
emit("\nRESTART_ISSUED: waiting for bounded listener+health readiness monitor\n")
