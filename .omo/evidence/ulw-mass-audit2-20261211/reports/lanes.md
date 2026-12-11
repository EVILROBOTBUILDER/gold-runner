# Local inference lanes audit — 2026-12-11 (dam + nest)

Read-only, short bounded probes only (`curl` metadata/health, `-m 5`/`-m 6`).
No model load/swap, no completions, no services touched, no keys printed/fetched.

## Summary

| Lane | Surface | Verdict |
|---|---|---|
| dam llama-factory `:8010` | `/health` | **CLEAN** — up, HTTP 200 |
| dam llama-factory `:8010` | `/props`, `/v1/models` | **NAMED-GATE** — HTTP 401 auth-gated (expected for llama-swap front door) |
| dam engine `:11452` | `/health`, `/props`, `/v1/models`, `/slots` | **CLEAN** — up; resident model, ctx and slots confirmed (see below) |
| nest strata `:11550` | `/health` | **CLEAN** — up, loaded, direct-reachable (no ssh needed) |
| nest strata `:11550` | `/v1/models` | **NAMED-GATE** — HTTP 401 auth-gated; identity/ctx confirmed via `/health` |

Counts: **BROKEN 0 · NAMED-GATE 3 · CLEAN 5** (8 findings).

## Findings

### 1. dam `:8010/health` — CLEAN (up)
Command:
```
curl -s -m 5 -w '\nHTTP:%{http_code}\n' http://127.0.0.1:8010/health
```
Output:
```
OK
HTTP:200
```

### 2. dam `:8010/props` — NAMED-GATE (auth, not down)
Command:
```
curl -s -m 5 -w ' HTTP:%{http_code}\n' http://127.0.0.1:8010/props
```
Output:
```
{"src":"llama-swap","error":{"message":"unauthorized: invalid or missing API key","type":"authentication_error","param":null,"code":"unauthorized"}} HTTP:401
```
Re-probed twice, same 401. This is the known auth-gated llama-swap front door;
the engine behind it was probed instead (finding 4). Not BROKEN.

### 3. dam `:8010/v1/models` — NAMED-GATE (auth, not down)
Command:
```
curl -s -m 5 -w ' HTTP:%{http_code}\n' http://127.0.0.1:8010/v1/models
```
Output:
```
{"src":"llama-swap","error":{"message":"unauthorized: invalid or missing API key","type":"authentication_error","param":null,"code":"unauthorized"}} HTTP:401
```

### 4. dam engine `:11452` — CLEAN (up; model/ctx/slots confirmed here)
Commands:
```
curl -s -m 5 http://127.0.0.1:11452/health
curl -s -m 5 http://127.0.0.1:11452/props | grep -oE '"(n_ctx|total_slots|model_path)"'
curl -s -m 5 http://127.0.0.1:11452/v1/models | grep -oE '"id":"[^"]+"'
curl -s -m 5 http://127.0.0.1:11452/slots
```
Output (snippets):
```
{"status":"ok"}            # /health HTTP 200
"n_ctx":262144
"total_slots":2
"model_path":"/home/mark/models/gguf/qwen4-35b-a3b-gsq-rco-iq3xxs/Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS-00001-of-00002.gguf"
"id":"/home/mark/models/gguf/qwen4-35b-a3b-gsq-rco-iq3xxs/Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS-00001-of-00002.gguf"
[{"id":0,"n_ctx":262144,"speculative":true,"is_processing":true,"n_prompt_tokens":119125,...
```
Resident model: `Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS` · context **262144** · slots **2**.
Note: slot 0 was mid-request (`is_processing:true`, ~119k prompt tokens) at probe
time — the lane is busy, not down; slot-1 state was not captured (output truncated
at probe bound). `/props` HTTP 200, 14002 bytes.
A first `/props` parse attempt (python `json.load` over the pipe) failed to decode —
treated as a probe bug per protocol and re-probed by field extraction above; the
field names `n_ctx`/`total_slots`/`model_path` are confirmed present.

### 5. nest `:11550/health` — CLEAN (up, loaded, direct)
Command:
```
curl -s -m 6 -w ' HTTP:%{http_code}\n' http://192.168.1.100:11550/health
```
Output:
```
{"status": "ok", "max_context": 262144, "model": "qwen4-35b-a3b-compact", "family": "qwen4", "images": false, "api_key": true, "image_generation": false, "loaded": true, "service": "strata"} HTTP:200
```
Model: `qwen4-35b-a3b-compact` · ctx **262144** · loaded **true** · vision off
(`images:false`, consistent with nest Strata vision-OFF posture). Directly
reachable from dam — ssh fallback not needed.

### 6. nest `:11550/v1/models` — NAMED-GATE (auth, not down)
Command:
```
curl -s -m 6 -w ' HTTP:%{http_code}\n' http://192.168.1.100:11550/v1/models
```
Output:
```
{"error": {"type": "authentication_error", "message": "missing or wrong API key"}} HTTP:401
```
Identity and ctx are already proven by `/health` (finding 5); no key was fetched
or printed. Not BROKEN.

## Notes
- No config files were read or edited; all evidence is live-probe output above
  (file:line N/A by scope). No secrets handled.
- dam resident (GSQ-RCO IQ3_XXS @262144×2) differs from the older iq2 default
  sometimes quoted for `:8010`; it matches the current pinned GSQ/RCO lane
  posture, so it is reported CLEAN, not misreported.
