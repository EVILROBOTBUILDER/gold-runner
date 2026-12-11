# dam llama-swap factory probe — baseline 2026-12-11

Probed read-only via `ssh mark@192.168.1.110`. No models loaded, evicted, or switched.

## Surfaces

| Surface | Verdict | Detail |
|---|---|---|
| `/health` | **PASS** | HTTP 200, body `OK` |
| `/v1/models` unauthenticated | **PASS (GATED as designed)** | HTTP 401 — auth enforced |
| `/v1/models` authenticated | **PASS** | HTTP 200, 5 models |
| GSQ presence (`qwen4-35b-a3b-gsq-iq3xxs`) | **PASS** | In roster, status `loaded` (resident, ttl 0 + preload) |
| IQ2 presence (`qwen4-35b-a3b-iq2`) | **PASS** | In roster, status `unloaded` (ttl 3600) |
| Bounded smoke completion | **PASS** | HTTP 200, content `SMOKE_OK`, 0.43s |

## Process / config

```
$ ssh -o BatchMode=yes mark@192.168.1.110 "ps aux | grep -i llama-swap | grep -v grep"
mark  317317  0.1  0.2 2894416 76804 ?  Ssl  Dec10  0:56 /home/mark/bin/llama-swap --config /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml --listen 0.0.0.0:8010 --watch-config False
```

Config: `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`
("golden config restored 2026-12-08, factory back on dam, Chair order").

Auth mechanism: `apiKeys: ["local-factory-keyless"]` — requests need `Authorization: Bearer local-factory-keyless`. `/health` is not gated.

Resident backend (llama-server, started 01:31, actively serving — log shows completed 32,625-token task, draft acceptance 0.825):

```
mark 1229682 95.8 6.7 ... /home/mark/opencode/llama-mainline/build/bin/llama-server -dev CUDA0
  --model /home/mark/models/gguf/qwen4-35b-a3b-gsq-rco-iq3xxs/Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS-00001-of-00002.gguf
  --mmproj .../mmproj-Qwen4-35B-A3B-BF16.gguf --host 127.0.0.1 --port 11452 ...
```

## Commands + literal outputs

### 1. Health

```
$ ssh -o BatchMode=yes mark@192.168.1.110 "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8010/health"
200

$ ssh -o BatchMode=yes mark@192.168.1.110 "curl -s http://127.0.0.1:8010/health"
OK
```

### 2. /v1/models — unauthenticated (auth gate)

```
$ ssh -o BatchMode=yes mark@192.168.1.110 "curl -s -m 5 -o /dev/null -w 'noauth:%{http_code}\n' http://127.0.0.1:8010/v1/models"
noauth:401
```

### 3. /v1/models — authenticated (factory key from config)

```
$ ssh -o BatchMode=yes mark@192.168.1.110 "curl -s -m 5 -w '\nhttp:%{http_code}\n' -H 'Authorization: Bearer local-factory-keyless' http://127.0.0.1:8010/v1/models"
http:200
```

Roster (id | status | context_length), count = **5**:

```
inkling-2-mini-ud-q4xl      | unloaded | 262144
qwen38-27b-ud-q4xl          | unloaded | 65536
qwen4-35b-a3b-gsq-iq3xxs    | loaded   | 131072
qwen4-35b-a3b-iq2           | unloaded | 131072
qwen4-35b-a3b-iq4xs         | unloaded | 32768
```

GSQ/IQ2 presence: **both present**. GSQ is the loaded resident (group `factory` is exclusive swap; GSQ pinned `ttl: 0` + `hooks.on_startup.preload`). IQ2 is the WING fallback (ttl 3600, currently unloaded). Also present: iq4xs (test wing, retuned 32k, `-ncmoe 13`), qwen38-27b-ud-q4xl, inkling-2-mini-ud-q4xl (group `inkling`).

### 4. Bounded smoke completion (resident GSQ — no load/evict/swap)

Payload sent via base64 to avoid ssh quoting corruption (first attempt with inline JSON was mangled by nested shell quotes → llama-swap 404 `no model id could be identified`; that was a client-side quoting bug, not a server fault):

```
$ ssh -o BatchMode=yes mark@192.168.1.110 'echo <b64 of payload> | base64 -d | curl -s -m 90 \
    -w "\nhttp:%{http_code} time:%{time_total}s\n" \
    -H "Authorization: Bearer local-factory-keyless" -H "Content-Type: application/json" \
    -d @- http://127.0.0.1:8010/v1/chat/completions'
```

Payload: `{"model":"qwen4-35b-a3b-gsq-iq3xxs","messages":[{"role":"user","content":"Reply with exactly: SMOKE_OK"}],"max_tokens":256,"temperature":0}`

Run 1 (max_tokens 16 — budget consumed by reasoning_content, `content` empty, finish_reason `length`):

```
http:200 time:0.359099s
usage: completion_tokens=16, prompt_tokens=30, cached_tokens=13
```

Run 2 (max_tokens 256 — definitive):

```
{"choices":[{"finish_reason":"stop","index":0,"message":{"role":"assistant","content":"SMOKE_OK","reasoning_content":"The user wants me to reply with exactly \"SMOKE_OK\". Simple instruction."}}],"created":1796974348,"model":"/home/mark/models/gguf/qwen4-35b-a3b-gsq-rco-iq3xxs/Qwen4-35B-A3B-GSQ-RCO-IQ3_XXS-00001-of-00002.gguf","system_fingerprint":"b13148-3a4d30417","object":"chat.completion","usage":{"completion_tokens":23,"prompt_tokens":30,"total_tokens":53,"prompt_tokens_details":{"cached_tokens":13}},...}
http:200 time:0.426890s
```

**Smoke result: PASS** — exact expected content `SMOKE_OK`, finish_reason `stop`, ~0.43s end-to-end, prompt cache hit (13/17 tokens cached).

## Notes

- Config comment warns: `ttl: 0` does NOT block explicit other-model requests in the exclusive factory group — a request naming iq2/iq4xs/qwen38 would trigger a swap. Smoke deliberately targeted the resident GSQ id only.
- `test-iq4xs` profile is STAGED INACTIVE (pins `qwen4-35b-a3b-iq2` → `qwen4-35b-a3b-iq4xs`); not activated.
- GSQ log tail corroborates live serving: `draft acceptance = 0.82542 (643 accepted / 779 generated)`, 32,625-token task completed just before probe.