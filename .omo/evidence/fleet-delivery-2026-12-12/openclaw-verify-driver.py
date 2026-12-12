#!/usr/bin/env python3
"""Final verification for the signed-npm OpenClaw 2026.12.9 update."""
import json
import os
import re
import subprocess
import sys

LOG = "/home/mark/omo/.omo/evidence/fleet-delivery-2026-12-12/openclaw-npm-update.txt"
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


def walk(obj):
    if isinstance(obj, dict):
        yield obj
        for value in obj.values():
            yield from walk(value)
    elif isinstance(obj, list):
        for value in obj:
            yield from walk(value)


emit("\n=== Final verification after gateway restart ===\n")
code, version = run("openclaw --version", check=False)
run("ss -ltnp | grep -F ':18789'")
run("systemctl --user is-active " + UNIT)
run("systemctl --user show " + UNIT + " -p Result -p MainPID -p ExecStart --no-pager")

run("openclaw --profile bee health --json > /tmp/openclaw-health-final.json 2>/tmp/openclaw-health-final.err; echo HEALTH_EXIT=$?", check=False)
try:
    health = json.load(open("/tmp/openclaw-health-final.json", encoding="utf-8"))
    health_ok = bool(health.get("ok"))
except Exception:
    health_ok = False
emit("HEALTH_OK=" + str(health_ok).lower() + "\n")

run("openclaw --profile bee doctor --lint --json > /tmp/openclaw-doctor-final.json 2>/tmp/openclaw-doctor-final.err; echo DOCTOR_EXIT=$?", check=False)
try:
    doctor = json.load(open("/tmp/openclaw-doctor-final.json", encoding="utf-8"))
    objects = list(walk(doctor))
    findings = [obj for obj in objects if ("checkId" in obj or "severity" in obj) and ("message" in obj or "detail" in obj or "checkId" in obj)]
    plaintext_findings = []
    plaintext_values = []
    for obj in objects:
        for key, value in obj.items():
            lowkey = str(key).lower()
            if "plaintext" in lowkey and "secret" in lowkey:
                plaintext_values.append(value if isinstance(value, (bool, int)) else type(value).__name__)
        blob = json.dumps(obj).lower()
        if "plaintext" in blob and "secret" in blob and ("checkid" in blob or "severity" in blob):
            plaintext_findings.append(obj)
    emit("DOCTOR_OK=" + str(bool(doctor.get("ok"))).lower() + "\n")
    emit("DOCTOR_FINDINGS_TOTAL=" + str(len(findings)) + "\n")
    emit("DOCTOR_PLAINTEXT_SECRET_FINDINGS=" + str(len(plaintext_findings)) + "\n")
    emit("DOCTOR_PLAINTEXT_SECRET_KEYS=" + json.dumps(plaintext_values) + "\n")
    doctor_parsed = True
except Exception as exc:
    emit("DOCTOR_PARSE_ERROR=" + type(exc).__name__ + "\n")
    doctor_parsed = False

code, failed = run("systemctl --user list-units --failed --no-legend", check=False)
failed_count = len([line for line in failed.splitlines() if line.strip()])
emit("FAILED_USER_UNITS=" + str(failed_count) + "\n")

checks = {
    "version_2026_12_9": "2026.12.9" in version,
    "listener_0_0_0_0_18789": "0.0.0.0:18789" in run("ss -ltnp | grep -F ':18789'")[1],
    "health_ok": health_ok,
    "doctor_plaintext_secret_findings_0": doctor_parsed and len(plaintext_findings) == 0 and all(v == 0 for v in plaintext_values if isinstance(v, int)),
    "failed_units_0": failed_count == 0,
}
for name, passed in checks.items():
    emit(name + "=" + str(passed).lower() + "\n")
if not all(checks.values()):
    emit("STOP: final verification failed\n")
    sys.exit(1)
emit("\nALL_VERIFICATIONS_PASS: OpenClaw 2026.12.9, listener 0.0.0.0:18789, health ok, doctor plaintext-secret findings 0, failed units 0\n")
