# Fleet gates re-probe — 2026-12-11 (read-only)

Auditor: dam host, mark user. Probe time ~2026-12-11T19:55Z. No service changed.
Secrets: fingerprints only (sha256 first 8 hex). Local lanes probed metadata-only
(/health, authenticated /v1/models); no model loaded/swapped, no paid completion.

Summary: BROKEN 1 · NAMED-GATE 6 · CLEAN 4 (11 findings).

---

## 1. Orphan auth entries — NAMED-GATE (Chair-gated cleanup)

Command: python3 set-difference of `~/.omo/agent/auth.json` keys vs
`providers` keys in `~/.omo/agent/models.json` (fingerprints only).

```
AUTH_KEYS ['inceptionlabs','llama-factory','opencode','opencode-botspace',
 'opencode-go','opencode-go-botspace','opencode-go-default','openrouter',
 'strata-nest','typesafe']
CATALOG ['llama-factory','opencode','opencode-botspace','opencode-go',
 'opencode-go-botspace','opencode-go-default','openrouter','strata-nest']
 auth inceptionlabs type=api_key fp=9569aae9
 auth typesafe      type=api_key fp=f16372ce
```

- Orphans (auth entry, NO catalog provider): `inceptionlabs`, `typesafe`.
- All other 8 auth keys have a catalog provider. (opencode/opencode-go/
  opencode-go-default share fp 69cc5578; botspace pair share 79e18703.)
- Owner: Chair. State: cleanup gated — do not delete without Chair ruling
  (these may be dormant lanes intended for return).

## 2. xerj backup freshness — BROKEN (fix is Chair-gated)

Command: `bash -c 'set -a; . ~/.restic.env; set +a; restic snapshots --tag xerj-data --latest 3'`
(repo `/mnt/nas/HUMAN/vault/restic-repo`, per fleet-control/fleet-backup:150).

```
54caa4f5  2026-12-07 03:01:23  dam  xerj-data  16.359 GiB
06975ab9  2026-12-08 07:01:01  dam  xerj-data  16.359 GiB
c856c660  2026-12-09 03:01:28  dam  xerj-data  20.499 GiB
```

- Last xerj-data snapshot: 2026-12-09 03:01 local (−0600). Age at probe
  (2026-12-11T19:55Z): ~2d 17h. Daily 04:00 cadence missed ≥2 cycles.
- Corroboration: `systemctl --user status fleet-backup.timer` → loaded but
  `disabled`, `Active: inactive (dead)`; `~/.fleet-backup.log` mtime
  2026-12-09 03:15:46 −0600, tail ends "Backup complete" that morning.
- Script/stanza exists and worked: fleet/scripts/fleet-backup:136-158
  (`restic backup ~/.xerj-data ~/.xerj/autoindex --tag xerj-data`).
- Owner: Chair (re-enabling a live timer is a §2-class change). State: BROKEN
  until timer re-enabled/run or Chair confirms an intentional pause.

## 3. Upstream update windows

### 3a. senpi / oh-my-openagent — CLEAN
Command: `omo --version` + `git ls-remote --tags --refs https://github.com/code-yeongyu/oh-my-openagent.git | sort -V | tail -3`
```
omo 5.1.106 (engine: senpi 2026.12.9)
5.1.104 / 5.1.106   <- latest tag 5.1.106
```
Local == latest tag. No window needed.

### 3b. llama-swap — NAMED-GATE (version probe inconclusive)
Command: `~/bin/llama-swap --version`; `git ls-remote --tags ... mostlygeek/llama-swap`
```
version: 0 (abcd1234), built at unknown
v279 / v280 / v281   <- latest tags
-rwxr-xr-x 45570208 Dec  8 21:21  /home/mark/bin/llama-swap
```
Local binary reports a placeholder version (`0 (abcd1234)`), so "behind v281"
cannot be proven or refuted from `--version` — this is a probe limitation, not
evidence of currency. Unit live: `llama-factory.service` active, ExecStart
`~/bin/llama-swap --config .../llama-swap.yaml --listen 0.0.0.0:8010 --watch-config`.
Owner: Chair window (rebuild/verify against v281; service restart is §2).

### 3c. llama.cpp — CLEAN
Command: `llama-server --version`; ls-remote ggml-org/llama.cpp tags.
```
version: 1.1.1-dev (build 12977, commit 1579b02545)
1.1.0 / 1.1.1   <- latest stable tags
```
Local is a 1.1.1-dev build — at/ahead of latest stable tag 1.1.1. Not behind.

### 3d. openclaw — NAMED-GATE (behind; update window gated)
Command: `openclaw --version`; ls-remote openclaw/openclaw tags (stable, beta filtered).
```
OpenClaw 2026.12.2 (438cab8)
refs/tags/v2026.12.8 / v2026.12.9   <- latest stable (beta head: 2026.12.12-beta.1)
```
Local 2026.12.2 vs latest stable 2026.12.9. Gateway healthy throughout:
`curl 127.0.0.1:18789/health` → `{"ok":true,"status":"live"} HTTP:200`.
Owner: Chair (§2 live-service restart window; prior T9 window noted for this).

### 3e. hermes-agent — NAMED-GATE (plan-first on nest)
Command: (nest) `~/.local/bin/hermes --version`; ls-remote NousResearch/hermes-agent tags.
```
Hermes Agent v1.0.0 (2026.9.24) · stable · local 2e0157dd...  (nest)
tags ... v2026.9.21 / v2026.9.24 / waived-rc.2-v1.0.2-1 / waived-rc.3-v1.0.2-2
```
Date-stable head (2026.9.24) matches installed build; only newer tags are the
`waived-rc.*-v1.0.2` series — no plain v1.0.1/v1.0.2 tag exists on this remote,
so "behind" is unproven from tags alone. Owner: Chair/nest seat — run
`hermes update --plan` on nest first (per prior T9 note), then decide.

### 3f. Strata (nest) — CLEAN
Command: (nest, login PATH) `strata update --check`; `curl 127.0.0.1:11550/health`.
```
strata 0.2.29 (build 0.1.78)
Update feed sequence 154, stable channel
Engine for q4_lite 0.1.77 is up to date
Control 0.1.78: current (0.1.78)
App latest is 0.2.29
{"status":"ok","model":"qwen4-35b-a3b-compact",...,"loaded":true}
```
Feed-current on every component; service active. No window needed.

## 4. Rollback containers / listing-only model rows

### 4a. Rollback containers — CLEAN
Command: `docker ps -a` (rc 0, docker active).
```
CONTAINER ID  IMAGE  COMMAND  CREATED  STATUS  PORTS  NAMES   <- header only, zero containers
```
No containers exist on dam at all — hence no rollback-container 404s possible.
Object-level probe: `curl 127.0.0.1:8010/v1/models/nonexistent-model-probe` → 404
(correct for an unknown id; unauthenticated /v1/models correctly returns 401 —
auth-gated lane, not a fault).

### 4b. dam model listing vs resident state — NAMED-GATE (anomaly, single snapshot)
Command: authenticated (key never printed) `GET http://127.0.0.1:8010/v1/models`.
```
inkling-2-mini-ud-q4xl      ctx=262144  status={'value':'unloaded'}
qwen38-27b-ud-q4xl          ctx=65536   status={'value':'unloaded'}
qwen4-35b-a3b-gsq-iq3xxs    ctx=524288  status={'value':'unloaded'}
qwen4-35b-a3b-iq2           ctx=131072  status={'value':'unloaded'}
qwen4-35b-a3b-iq4xs         ctx=32768   status={'value':'unloaded'}
HTTP 200; /health -> OK; every row carries context_window (no null-field rows)
```
Anomaly: all five rows report `unloaded` at probe time, including GSQ whose
description says "RESIDENT BRAIN (pinned ttl 0 + preload; flipped 2026-12-11)".
Catalog listing itself is healthy (auth 200, real ctx values, nest row likewise:
`qwen4-35b-a3b-compact ctx=262144 HTTP 200`). Whether GSQ was mid-swap/reload at
that instant is unproven — re-probe status before calling it broken; loading a
model to test was out of bounds for this audit. Owner: Chair/factory seat.

## 5. Gateway default-spark fallback refs — NAMED-GATE (Chair decision)

Command: python3 structural walk of `~/.openclaw-bee-clean/openclaw.json`
(keys/secrets excluded from output); file:line refs from grep.

```
agents/defaults/model        primary=opencode-go-botspace/muse-ember-1.1-free
                             fallbacks=[muse-spark-1.3-contributor, hy4-flash]
agents/defaults/imageModel   fallbacks=[beam-contributor, muse-spark-1.3-contributor]
agents/defaults/utilityModel primary=llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs
                             fallbacks=[muse-spark-1.3-contributor]   <- spark ONLY fallback
agents/entries/{main,swan,wasp,hornet,workerbee,raccoon}/model
                             fallbacks=[muse-spark-1.3-contributor, hy4-flash]  (each)
agents/entries/sensitive/model fallbacks=[]  (strata-native-nest primary)
```
grep anchors: openclaw.json:56-57, 99-101, 110-111, 138-139, 164-165, 193-194,
221-222, 249-250, 337-338 (spark fallback per agent), :594-595/:714-715 (catalog rows).

- State: spark (paid contributor lane) is the FIRST fallback for every cloud
  agent and the ONLY fallback for the gateway utility model. Primaries are all
  free (ember / local GSQ), so this is a policy exposure, not a breakage:
  any primary failure silently lands on a paid lane.
- Owner: Chair. Gate: decide whether spark stays as default fallback, moves
  behind hy4-flash, or is removed per-agent (utilityModel first).
- Related (same class, outside gateway): `~/.omo/omo.jsonc` also carries spark
  refs in fallback position, e.g. :25,:48,:75 `fallback_models`, :267/:319/:386
  `model: opencode-go-botspace/muse-spark-1.3-contributor` — noted for the same
  Chair decision, not separately classified here.

## Method notes
- The first combined probe wave hung on a recursive glob over `~/.omo/**`
  (node_modules JSONs) and was cancelled; all results above come from the
  narrower re-probes. Unauthenticated 401s on :8010/:11550 were re-probed
  authenticated (metadata only) before classifying — per probe-bug rule.
- Zen ruling check (scope note): `~/.omo/agent/models.json` catalog still lists
  chat-capable ids under Zen providers (`opencode`: hy4-flash-free;
  `opencode-botspace`: flint/iceman/seaglass/savant-free) — catalog presence is
  not a routing chain; no Zen chat ref was found in the gateway chains above.
  Chain-level enforcement stays a Chair/config gate, not re-litigated here.
