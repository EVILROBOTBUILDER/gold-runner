#!/usr/bin/env python3
import json
import subprocess
import sys
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

BASE = "http://127.0.0.1:11452"
LOG = Path("/home/mark/omo/.omo/evidence/gsq-256k-20261211/run.log")


def stamp():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def log(line):
    with LOG.open("a") as f:
        f.write(f"{stamp()} {line}\n")
    print(line, flush=True)


def get(path, timeout=20):
    with urllib.request.urlopen(f"{BASE}{path}", timeout=timeout) as r:
        return r.status, r.read().decode("utf8", "ignore")


def complete(prompt, max_tokens=4, timeout=900):
    body = json.dumps({"model": "x", "prompt": prompt, "max_tokens": max_tokens, "stream": False}).encode()
    req = urllib.request.Request(f"{BASE}/v1/completions", data=body, headers={"Content-Type": "application/json"})
    t = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            json.loads(r.read())
            return ("OK", r.status, round(time.time() - t, 1))
    except Exception as e:
        payload = getattr(e, "read", lambda: b"")()[:200].decode("utf8", "ignore")
        return ("ERR", str(e)[:80], payload, round(time.time() - t, 1))


def main():
    LOG.parent.mkdir(parents=True, exist_ok=True)
    log("=== GSQ 256K x2 proof run ===")
    log("host " + subprocess.run(["hostname"], capture_output=True, text=True).stdout.strip())
    log("nvidia-smi " + subprocess.run(
        ["nvidia-smi", "--query-gpu=memory.used,memory.total", "--format=csv,noheader"],
        capture_output=True, text=True).stdout.strip())
    flags = subprocess.run(["ps", "-eo", "args"], capture_output=True, text=True).stdout
    for line in flags.splitlines():
        if "llama-server" in line and "11452" in line:
            keep = [p for p in line.split() if p.startswith(("--ctx-size", "--parallel", "--kv-unified", "262144", "131072"))]
            log("server flags: " + " ".join(keep))
            break

    _, props = get("/props")
    d = json.loads(props)
    n_ctx = d.get("default_generation_settings", {}).get("n_ctx")
    slots = d.get("total_slots")
    log(f"/props n_ctx={n_ctx} total_slots={slots}")
    if n_ctx != 262144 or slots != 2:
        log("FAIL props do not match 256K x2")
        return 1

    log("test A: single prompt ~156K tokens")
    big = "Answer in one word: ok?\n" + ("The river runs past the old mill and the fox waits. " * 12000)
    log(f"  chars={len(big)} est_tokens={len(big)//4}")
    log("  result " + str(complete(big)))

    log("test B: two concurrent prompts ~120K tokens each")
    filler = "The river runs past the old mill and the fox waits by the water. "
    def lane(tag):
        p = "Answer in one word: ok?\n" + filler * 7400
        res = complete(p)
        return f"  {tag} est_tokens={len(p)//4} result={res}"
    with ThreadPoolExecutor(2) as ex:
        for line in ex.map(lane, ["laneA", "laneB"]):
            log(line)

    log("nvidia-smi after " + subprocess.run(
        ["nvidia-smi", "--query-gpu=memory.used,memory.total", "--format=csv,noheader"],
        capture_output=True, text=True).stdout.strip())
    log("=== done ===")
    return 0


if __name__ == "__main__":
    sys.exit(main())
