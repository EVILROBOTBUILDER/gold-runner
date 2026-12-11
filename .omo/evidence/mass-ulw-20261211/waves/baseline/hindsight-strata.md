# Hindsight / Strata probe — baseline wave (mass-ulw-20261211)

Date: 2026-12-11 · Target: mark@nest (read-only, BatchMode ssh) · Scope: probes only, no restarts, no model changes.
Truth map: port 11550 = Strata (model `qwen4-35b-a3b-compact`, context 262144, images false); port 8899 = Hindsight.

| # | Service / Port | Command | Status | Identity | Verdict | Owner / Gate |
|---|---------------|---------|--------|----------|---------|--------------|
| 1 | Strata / 11550 | `ssh -o BatchMode=yes mark@nest "curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://127.0.0.1:11550/health"` | HTTP 200 | Strata health endpoint reachable | PASS | systemd --user: `strata-qwen4.service` |
| 2 | Strata / 11550 | `ssh -o BatchMode=yes mark@nest "curl -s --max-time 5 http://127.0.0.1:11550/health \| head -c 800"` | 200, JSON returned | Strata: model `qwen4-35b-a3b-compact`, max_context 262144, images false, loaded true, api_key true, service `strata` | PASS | systemd --user: `strata-qwen4.service` |
| 3 | Hindsight / 8899 | `ssh -o BatchMode=yes mark@nest "curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://127.0.0.1:8899/health"` | HTTP 200 | Hindsight health endpoint reachable | PASS | hermes-health.timer (active) |
| 4 | Unit check | `ssh -o BatchMode=yes mark@nest "systemctl --user is-active strata-qwen4.service hermes-health.timer"` | both `active` | strata-qwen4.service: active; hermes-health.timer: active | PASS | owner of both surfaces |

Bounded JSON (cmd 2, ≤800 bytes, Strata only — NOT Hindsight):

```json
{"status": "ok", "max_context": 262144, "model": "qwen4-35b-a3b-compact", "family": "qwen4", "images": false, "api_key": true, "image_generation": false, "loaded": true, "service": "strata"}
```

Extracted facts (from the 11550 JSON only): model id = `qwen4-35b-a3b-compact`, context length = 262144, images = false. Matches the main-session truth map.

## Verdict summary

- Strata (11550): PASS — healthy (HTTP 200), model loaded, matches truth map; unit `strata-qwen4.service` active.
- Hindsight (8899): PASS — healthy (HTTP 200); `hermes-health.timer` active.
- No gates or failures observed; no restarts or config changes performed.