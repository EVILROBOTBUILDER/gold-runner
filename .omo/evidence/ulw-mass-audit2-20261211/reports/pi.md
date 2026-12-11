# pi on dam — read-only audit (2026-12-11)

Host: dam (linux, mark). Files: ~/.pi/agent/models.json, settings.json, auth.json.
pi binary: /home/mark/bin/pi -> 1.9.1. Method: file reads + pi auth check +
metadata GETs only (/health, /v1/models, /props). No paid completions, no model
loads/swaps on local lanes. Secrets never printed; fingerprints are sha256 first-8.

## Findings

### 1. Zen (opencode) provider has 0 chat models — CLEAN
- Command: python parse of models.json providers.
- Output:
  PROVIDER opencode: baseUrl=https://opencode.ai/inference/openai/v1 n=0 ids=[]
  models.json:313 "opencode": {
- Verdict: CORRECT per Chair ruling 2026-12-11 (Zen = websearch + embeddings only;
  embeddings ride the :8012 shim, not pi). Empty Zen chat list is desired.
- Cross-check: GET Zen /v1/models (browser UA) returned 200 with 3 ids
  (jev-1.13-free, text-embedding-3-small, jev-1.14) — none in pi catalog, so no
  Zen chat model is selectable in pi.

### 2. Default provider/model — CLEAN (local, allowed)
- Command: python read of settings.json.
- Output:
  settings.json:6 "defaultProvider": "llama-factory",
  settings.json:7 "defaultModel": "qwen4-35b-a3b-iq2"
- Default is local llama-factory (127.0.0.1:8010). Allowed. Not Zen chat.
  See Finding 6 for a thinking-level fault on this default.

### 3. Go provider model ids resolve — CLEAN
- Command: metadata GET <baseUrl>/models per Go provider, auth key from auth.json
  (never printed) + browser UA (first probe w/o UA: 403 — probe bug, re-probed).
- Output:
  opencode-go-botspace 200 n=10 want_missing []
    catalog (9): beam-contributor, claude-haiku-5-5, deepseek-v4.1-flash, hy4-flash,
      iceman-contributor-free, mimo-v2.6-flash, muse-ember-1.1-free,
      muse-spark-1.3-contributor, subq-savant-1.4-free
  opencode-go-default 200 n=4 want_missing []
    catalog (4): beam-contributor, iceman-contributor-free,
      muse-ember-1.1-free, subq-savant-1.4-free
- Locations: models.json:80 (botspace), models.json:239 (go-default).

### 4. auth.json providers present; no stub keys — CLEAN
- Command: python parse of auth.json (names/lengths/fingerprints only).
- Output:
  AUTH opencode-go-botspace: type=api_key keylen=51 fp=79e18703
  AUTH opencode-go-default: type=api_key keylen=51 fp=69cc5578
  AUTH opencode:             type=api_key keylen=51 fp=69cc5578
- opencode (Zen) key == opencode-go-default key (same fingerprint); harmless,
  Zen has 0 catalog models anyway.

### 5. Inline apiKey values are env references, not stubs — CLEAN
- Command: python format classification of each provider inline apiKey.
- Output:
  llama-factory        $LLAMA_FACTORY_API_KEY        (present in env)
  strata-nest          $STRATA_NEST_API_KEY          (present in env)
  opencode-go-botspace $OPENCODE_API_KEY_BOTSPACE    (absent in this shell)
  opencode-go-default  $OPENCODE_API_KEY_DEFAULT     (absent in this shell)
  opencode             $OPENCODE_API_KEY_DEFAULT     (absent in this shell)
- No literal secret in models.json. Go env vars absent here, but pi resolves real
  keys from auth.json (proven by Finding 7).

### 6. pi doctor does not exist; default iq2 rejects thinking=medium — BROKEN
- Command: pi doctor (rc=1); pi --help / pi doctor --help (rc=0, no doctor
  subcommand; "doctor" treated as a prompt).
- Output:
  400: {"code":400,"message":"reasoning_effort \"medium\" is not supported by the
  chat template, supported levels: low, high, xhigh","type":"invalid_request_error"}
- Cause: pi sent "doctor" as prompt to default qwen4-35b-a3b-iq2 (settings.json:6-7)
  at default thinking medium, rejected by iq2 template (low/high/xhigh only).
  Catalog entry models.json:20-22 declares "reasoning": true with no level limits.
- Impact: default pi invocation at thinking=medium vs default local model errors.
  Fix = owner config change (restrict levels for iq2 / change default thinking).
  Flagged only — read-only audit, not fixed here.

### 7. pi auth check — all providers ready — CLEAN
- Command: pi auth check --provider <p> --json (no --credentials), x5 providers.
- Output:
  llama-factory rc0 {"status":"ready","authType":"api_key"}
  strata-nest rc0 {"status":"ready","authType":"api_key"}
  opencode-go-botspace rc0 {"status":"ready",...}
  opencode-go-default rc0 {"status":"ready",...}
  opencode rc0 {"status":"ready",...}
- Without --provider/--model: rc=2 usage error (correct). pi --version -> 1.9.1.

### 8. Local lanes metadata — CLEAN
- Commands: short GETs with env-resolved keys (unauthenticated first probe: 401 —
  probe bug, re-probed with key). No loads/swaps.
- Output:
  dam8010_health 200 OK (127.0.0.1:8010/health)
  llama-factory /v1/models 200 [(inkling-2-mini-ud-q4xl,262144),
    (qwen38-27b-ud-q4xl,65536), (qwen4-35b-a3b-gsq-iq3xxs,262144),
    (qwen4-35b-a3b-iq2,131072), (qwen4-35b-a3b-iq4xs,32768)]
  nest11550_health 200 {"status":"ok","model":"qwen4-35b-a3b-compact",
    "max_context":262144,"loaded":true,"images":false}
  strata-nest /v1/models 200 [(qwen4-35b-a3b-compact, None)]
  strata-nest /props 200 {"total_slots":1,"model_alias":"qwen4-35b-a3b-compact",...}
- llama-factory /props via swap :8010 = 404 "no model id could be identified";
  direct :11452 refused — probe-path artifact of llama-swap, not a lane fault
  (/health 200 + authed /v1/models 200 prove lane).

### 9. GSQ catalog contextWindow 131072 < swap-advertised 262144 — NAMED-GATE
- Command: compare models.json llama-factory entries vs live swap context_window.
- Output:
  pi catalog: qwen4-35b-a3b-gsq-iq3xxs contextWindow=131072
  live swap:  qwen4-35b-a3b-gsq-iq3xxs context_window=262144
- All other local entries match live (inkling 262144, qwen38 65536, iq2 131072,
  iq4xs 32768). Mismatch only shrinks pi window for GSQ; fix is lane-owner config
  change consistent with swap config — gated, not broken.

### 10. pi extension in settings exists — CLEAN
- Command: stat /home/mark/.local/share/opencode-console/cli/pi-extension.js
  (settings.json extensions[0]).
- Output: exists, 778055 bytes.

## Tally
- BROKEN: 1 (Finding 6)
- NAMED-GATE: 1 (Finding 9)
- CLEAN: 8 (Findings 1,2,3,4,5,7,8,10)
- Surfaces: models.json (5 providers), settings.json defaults, auth.json
  (3 providers, fingerprints only), pi auth check x5, pi --version/--help,
  dam llama-factory :8010 (/health,/v1/models), nest strata :11550
  (/health,/v1/models,/props), Go botspace/default + Zen metadata /models.
