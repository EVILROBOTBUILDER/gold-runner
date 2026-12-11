# OmO harness config audit — baseline

Date: 2026-12-11. Scope (read-only): `/home/mark/.omo/agent/{auth.json,models.json}`,
`/home/mark/.omo/omo.jsonc`, `/home/mark/.omo/agent/settings.json`,
`/home/mark/projects/omo-harness-config`. Secrets never printed: auth values appear
only as 8-char SHA-256 fingerprints (`sha256(value)[:8]`) plus length.

## Validator output (verbatim)

Command: `cd /home/mark/projects/omo-harness-config && python3 validate-omo-config.py`

```
PASS: all config checks green
```
Exit code 0, zero warnings printed. Note the validator loads the **repo** copies
(`agent/models.json`, `omo.jsonc`, `agent/settings.json` under the repo root), not the
live `~/.omo/` files — see rows 2, 4, 26.

## Findings table

| # | Item (exact file / command) | Observed identity / status | Verdict | Evidence path |
|---|---|---|---|---|
| 1 | `python3 validate-omo-config.py` in `/home/mark/projects/omo-harness-config` | rc=0, `PASS: all config checks green`, 0 warnings | PASS | `/home/mark/projects/omo-harness-config/validate-omo-config.py` |
| 2 | Validator coverage | Validates repo copies only; live `~/.omo/agent/settings.json` is never loaded by it (repo settings differ, row 26) | GATED | `/home/mark/projects/omo-harness-config/validate-omo-config.py` (ROOT-relative loads) |
| 3 | Parse: live `/home/mark/.omo/agent/models.json` (22260 B, whole-file sha8 `83d64ad7`) | Valid JSON; `providers` dict, 8 providers, 41 models | PASS | `/home/mark/.omo/agent/models.json` |
| 4 | Parse: live `/home/mark/.omo/omo.jsonc` (18505 B, sha8 `2e16496e`) | Valid JSONC (after `//`-comment/trailing-comma strip); keys `telemetry`, `[native]`, `_migrations`, `[opencode]` | PASS | `/home/mark/.omo/omo.jsonc` |
| 5 | Parse: live `/home/mark/.omo/agent/settings.json` (896 B, sha8 `fcafb0c9`) | Valid JSON | PASS | `/home/mark/.omo/agent/settings.json` |
| 6 | Parse: live `/home/mark/.omo/agent/auth.json` (1189 B, sha8 `91b34108`) | Valid JSON; 10 provider entries, each `{type,key}` | PASS | `/home/mark/.omo/agent/auth.json` |
| 7 | Live vs repo sync: `models.json` | Byte-identical (sha8 `83d64ad7` both sides, parsed-equal) | PASS | `/home/mark/.omo/agent/models.json` vs `/home/mark/projects/omo-harness-config/agent/models.json` |
| 8 | Live vs repo sync: `omo.jsonc` | Byte-identical (sha8 `2e16496e` both sides, parsed-equal) | PASS | `/home/mark/.omo/omo.jsonc` vs `/home/mark/projects/omo-harness-config/omo.jsonc` |
| 9 | Live vs repo sync: `settings.json` | **Drift**: live sha8 `fcafb0c9` (896 B) vs repo sha8 `7de580da` (796 B). Only-live key: `favoriteModels`. Diff keys: `defaultProvider` live=`opencode-go-botspace` repo=`opencode-go`; `defaultModel` live=`hy4-flash` repo=`iceman-contributor-free`. Violates README sync procedure (repo is source of truth) | FAIL | `/home/mark/.omo/agent/settings.json` vs `/home/mark/projects/omo-harness-config/agent/settings.json` |
| 10 | models.json child-schema probe (standalone) | No standalone probe script exists in repo (only `validate-omo-config.py` + docs); inline probe replicating validator §2 against **live** models.json returned 0 issues (row 11) | GATED | `/home/mark/projects/omo-harness-config/` (file inventory) |
| 11 | models.json child schema (inline probe on live file): every model has `id`, `input`⊆{text,image}, `contextWindow`>0, `maxTokens`≥0, `cost` dict | 41/41 models clean on all fields; 0 malformed ids (no leading `~`/whitespace); 0 duplicate `(provider,id)`; `input` histogram: 24×`[text,image]`, 17×`[text]`; all 41 have full cost keys `{input,output,cacheRead,cacheWrite}` | PASS | `/home/mark/.omo/agent/models.json` |
| 12 | Paid cost envelope (README: output ≤ $0.60/1M inclusive) | Max output cost = 0.60, max input = 0.15 across catalog; no entry exceeds envelope | PASS | `/home/mark/.omo/agent/models.json` |
| 13 | OpenRouter entries free-only (README Chair directive) | All 11 `openrouter/*` models cost `{0,0,0,0}` and ids end `:free` (except `openrouter/free` router) | PASS | `/home/mark/.omo/agent/models.json` |
| 14 | OpenRouter tools-only enforcement | No machine field in models.json expresses a tools-only restriction; cannot verify from config alone | GATED | `/home/mark/.omo/agent/models.json` |
| 15 | Provider endpoint: `llama-factory` (5 models) | `baseUrl=http://127.0.0.1:8010/v1`, api=`openai-completions`, `apiKey` is env-ref (len 22, sha8 `bcc26772`, starts `$`) — not a literal secret | PASS | `/home/mark/.omo/agent/models.json` |
| 16 | Provider endpoint: `strata-nest` (1 model) | `baseUrl=http://192.168.1.100:11550/v1`, api=`openai-completions`, `apiKey` env-ref (len 20, sha8 `78db99b3`, starts `$`) | PASS | `/home/mark/.omo/agent/models.json` |
| 17 | Provider endpoint: `opencode-go` (5 models) | `baseUrl=https://opencode.ai/inference/go/v1`; blacklist `[minimax-m3.1-flash, gpt-6-luna, gpt-5.6-luna]` | PASS | `/home/mark/.omo/agent/models.json` |
| 18 | Provider endpoint: `opencode-go-botspace` (9 models) | `baseUrl=https://opencode.ai/inference/go/v1`; same blacklist as row 17 | PASS | `/home/mark/.omo/agent/models.json` |
| 19 | Provider endpoint: `opencode-go-default` (4 models) | `baseUrl=https://opencode.ai/inference/go/v1`; blacklist `[minimax-m3.1-flash]` | PASS | `/home/mark/.omo/agent/models.json` |
| 20 | Provider endpoint: `opencode` (2 models) | `baseUrl=https://opencode.ai/inference/openai/v1`; blacklist `[gpt-5, gpt-5-nano, deepseek-v4-flash, minimax-m3.1-flash]` | PASS | `/home/mark/.omo/agent/models.json` |
| 21 | Provider endpoint: `opencode-botspace` (4 models) | `baseUrl=https://opencode.ai/inference/openai/v1`; blacklist `[minimax-m3.1-flash]` | PASS | `/home/mark/.omo/agent/models.json` |
| 22 | Provider endpoint: `openrouter` (11 models) | `baseUrl=https://openrouter.ai/api/v1`, no blacklist field | PASS | `/home/mark/.omo/agent/models.json` |
| 23 | Auth fingerprint: `opencode` | `type` len7 sha8 `2e9bc6c9`; `key` len51 sha8 `69cc5578` | PASS | `/home/mark/.omo/agent/auth.json` |
| 24 | Auth fingerprint: `opencode-go` | `type` len7 sha8 `2e9bc6c9`; `key` len51 sha8 `69cc5578` | PASS | `/home/mark/.omo/agent/auth.json` |
| 25 | Auth fingerprint: `opencode-go-default` | `type` len7 sha8 `2e9bc6c9`; `key` len51 sha8 `69cc5578` (identical to rows 23–24) | PASS | `/home/mark/.omo/agent/auth.json` |
| 26 | Auth fingerprint: `opencode-go-botspace` | `type` len7 sha8 `2e9bc6c9`; `key` len51 sha8 `79e18703` | PASS | `/home/mark/.omo/agent/auth.json` |
| 27 | Auth fingerprint: `opencode-botspace` | `type` len7 sha8 `2e9bc6c9`; `key` len51 sha8 `79e18703` (identical to row 26) | PASS | `/home/mark/.omo/agent/auth.json` |
| 28 | Auth fingerprint: `openrouter` | `type` len7 sha8 `2e9bc6c9`; `key` len73 sha8 `07864cb6` | PASS | `/home/mark/.omo/agent/auth.json` |
| 29 | Auth fingerprint: `typesafe` | `type` len7 sha8 `2e9bc6c9`; `key` len108 sha8 `f16372ce`. **No `typesafe` provider in models.json, no ref in omo.jsonc** — orphan/stale auth entry | FAIL | `/home/mark/.omo/agent/auth.json` (absent from `/home/mark/.omo/agent/models.json`) |
| 30 | Auth fingerprint: `inceptionlabs` | `type` len7 sha8 `2e9bc6c9`; `key` len35 sha8 `9569aae9`. **No `inceptionlabs` provider in models.json, no ref in omo.jsonc** — orphan/stale auth entry | FAIL | `/home/mark/.omo/agent/auth.json` (absent from `/home/mark/.omo/agent/models.json`) |
| 31 | Auth fingerprint: `llama-factory` | `type` len7 sha8 `2e9bc6c9`; `key` len21 sha8 `b167fe03` (catalog additionally carries env-ref `apiKey`, row 15) | PASS | `/home/mark/.omo/agent/auth.json` |
| 32 | Auth fingerprint: `strata-nest` | `type` len7 sha8 `2e9bc6c9`; `key` len64 sha8 `d22f9ce6` (catalog env-ref per row 16) | PASS | `/home/mark/.omo/agent/auth.json` |
| 33 | Auth↔catalog provider mapping | Auth-only (stale): `inceptionlabs`, `typesafe`. Catalog-only (no auth entry): none — all 8 catalog providers have an auth entry | FAIL | `/home/mark/.omo/agent/auth.json` vs `/home/mark/.omo/agent/models.json` |
| 34 | Shared-key aliasing across providers | `opencode`=`opencode-go`=`opencode-go-default` (sha8 `69cc5578`); `opencode-go-botspace`=`opencode-botspace` (sha8 `79e18703`). Consistent with two underlying accounts aliased to 5 provider names; intent not documented in repo | GATED | `/home/mark/.omo/agent/auth.json` |
| 35 | Routing ref resolution (all agents+categories, both sections) | 185 refs, 17 unique; **0 unresolved, 0 dead/blacklisted** (`minimax-m3`, `~recursive/flint-latest:free` absent); every `provider/id` resolves to a live catalog entry | PASS | `/home/mark/.omo/omo.jsonc` vs `/home/mark/.omo/agent/models.json` |
| 36 | Self-referential fallbacks | None: no block lists its primary in its own `fallback_models` (both sections, all 33 blocks) | PASS | `/home/mark/.omo/omo.jsonc` |
| 37 | Fallback presence | All 9 `[opencode]` categories and 11 `[opencode]` agents have `fallback_models`; all 9 `[native]` categories have `fallback_models`; 4 `[native]` agents use multi-entry `models` lists (2–6) with no `fallback_models` key — passes validator's agent rule (chain ≥2) | PASS | `/home/mark/.omo/omo.jsonc` |
| 38 | `[native]/categories/quick` primary chain | primary=`llama-factory/qwen4-35b-a3b-gsq-iq3xxs`; models[8]=`[llama-factory/qwen4-35b-a3b-gsq-iq3xxs, opencode-go-botspace/muse-ember-1.1-free, opencode-go-botspace/beam-contributor, opencode-go-default/iceman-contributor-free, opencode-go-botspace/deepseek-v4.1-flash, opencode-go-botspace/hy4-flash, llama-factory/qwen4-35b-a3b-gsq-iq3xxs, strata-nest/qwen4-35b-a3b-compact]`; fallback=`[opencode-go-botspace/subq-savant-1.4-free, opencode/hy4-flash-free]`. **Duplicate entry**: primary repeated at position 7 (wasted rung; last commit `286f76e` removed the duplicate only from the `[opencode]` chain) | FAIL | `/home/mark/.omo/omo.jsonc` (`[native].categories.quick`) |
| 39 | `[opencode]/categories/quick` primary chain | primary=`llama-factory/qwen4-35b-a3b-gsq-iq3xxs`, variant=`high`; fallback_models[9]=`[opencode-go-botspace/muse-ember-1.1-free, opencode-go-default/muse-ember-1.1-free, opencode-go-botspace/beam-contributor, opencode-go-default/iceman-contributor-free, opencode-go-botspace/deepseek-v4.1-flash, opencode-go-botspace/hy4-flash, strata-nest/qwen4-35b-a3b-compact, opencode-go-botspace/subq-savant-1.4-free, opencode/hy4-flash-free]`; no duplicates | PASS | `/home/mark/.omo/omo.jsonc` (`[opencode].categories.quick`) |
| 40 | `[native]/categories/deep-low` primary chain | primary=`opencode-go-botspace/muse-ember-1.1-free`; models[8]=`[opencode-go-botspace/muse-ember-1.1-free, opencode-go-default/muse-ember-1.1-free, opencode-go-botspace/beam-contributor, opencode-go-default/iceman-contributor-free, opencode-go-botspace/deepseek-v4.1-flash, opencode-go-botspace/hy4-flash, strata-nest/qwen4-35b-a3b-compact, llama-factory/qwen4-35b-a3b-gsq-iq3xxs]`; fallback=`[opencode-go-botspace/subq-savant-1.4-free, opencode/hy4-flash-free]`; no duplicates | PASS | `/home/mark/.omo/omo.jsonc` (`[native].categories.deep-low`) |
| 41 | `[opencode]/categories/deep-low` primary chain | primary=`opencode-go-botspace/muse-ember-1.1-free`, variant=`medium`; fallback_models[9] mirrors row 40 chain + `subq-savant-1.4-free`, `opencode/hy4-flash-free`; no duplicates, no self-ref | PASS | `/home/mark/.omo/omo.jsonc` (`[opencode].categories.deep-low`) |
| 42 | `[native].model_profile` | `opencode-go-botspace/muse-ember-1.1-free` — present in catalog | PASS | `/home/mark/.omo/omo.jsonc` |
| 43 | `[opencode].$schema` | `https://raw.githubusercontent.com/code-yeongyu/oh-my-openagent/dev/assets/omo.schema.json` (pinned to `dev` branch — schema-validity of the whole file against it not executed offline) | GATED | `/home/mark/.omo/omo.jsonc` |
| 44 | settings.json live refs | `defaultProvider/defaultModel`=`opencode-go-botspace/hy4-flash` ∈ catalog; `lookAt.models`[3] all ∈ catalog and all `image`-capable; `compaction.model`=`opencode-go-botspace/muse-ember-1.1-free` ∈ catalog; `favoriteModels` (`opencode-go/hy4-flash`, `opencode-go-default/iceman-contributor-free`) both ∈ catalog | PASS | `/home/mark/.omo/agent/settings.json` vs `/home/mark/.omo/agent/models.json` |
| 45 | settings.json repo default | repo `defaultProvider/defaultModel`=`opencode-go/iceman-contributor-free` ∈ catalog (stale only via drift, row 9) | PASS | `/home/mark/projects/omo-harness-config/agent/settings.json` |
| 46 | Stale backup in source-of-truth repo | `/home/mark/projects/omo-harness-config/omo.jsonc.bak-2026-12-11` (12167 B, sha8 `1d17b2e8`) present; working tree otherwise clean (`git status` empty, HEAD `286f76e`) | GATED | `/home/mark/projects/omo-harness-config/omo.jsonc.bak-2026-12-11` |
| 47 | Schema-invalid entries (any surface) | None found: validator §1–4 green on repo copies; inline child-schema probe green on live catalog (row 11); all 185 routing refs resolve (row 35). Full JSON-Schema validation against the `$schema` URL (row 43) not run | GATED | `/home/mark/.omo/omo.jsonc`, `/home/mark/.omo/agent/models.json` |

## Summary

- PASS: 35 rows. FAIL: 5 rows (#9 settings drift, #29/#30/#33 orphan auth
  `typesafe`+`inceptionlabs`, #38 duplicate rung in `[native]` quick chain).
  GATED: 7 rows (#2 validator covers repo not live settings, #10 no standalone
  child-schema probe, #14 tools-only unverifiable from config, #34 shared-key
  aliasing intent undocumented, #43/#47 full `$schema` validation not run,
  #46 stale `.bak` file).
- Real defects: (1) live `settings.json` has drifted from the versioned source of
  truth — default model/provider and `favoriteModels` exist only live;
  (2) two auth entries (`typesafe` sha8 `f16372ce`, `inceptionlabs` sha8 `9569aae9`)
  map to no catalog provider and no routing ref; (3) `[native]` quick chain repeats
  its llama-factory primary at position 7.
- No secret values were printed; all auth material above is 8-char SHA-256
  fingerprints plus lengths.
