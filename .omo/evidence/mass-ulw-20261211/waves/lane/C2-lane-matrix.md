# C2 lane capability matrix — 2026-12-11

Fingerprints only; no key values printed.

| Workspace | Fingerprint | HTTP | Model count | ids |
|---|---|---:|---:|---|
| opencode-go-default | 69cc5578 | 200 | 4 | iceman-contributor-free, beam-contributor, subq-savant-1.4-free, muse-ember-1.1-free |
| opencode-go-botspace | 79e18703 | 200 | 10 | deepseek-v4.1-flash, muse-spark-1.3-contributor, gpt-6-luna, claude-haiku-5-5, mimo-v2.6-flash, iceman-contributor-free, hy4-flash, beam-contributor, subq-savant-1.4-free, muse-ember-1.1-free |
| opencode-go | 69cc5578 | 200 | 4 | iceman-contributor-free, beam-contributor, subq-savant-1.4-free, muse-ember-1.1-free |

## Capability metadata (live API)

- opencode-go-botspace/muse-ember-1.1-free: modalities.input=["text", "image/jpeg", "image/png", "image/gif", "image/webp", "video/mp4", "application/pdf"]; limit={"context": 1048576, "output": 270000}; reasoning={"supported": true, "effort": ["minimal", "low", "medium", "high", "xhigh", "max"]}
- opencode-go-botspace/hy4-flash: modalities.input=["text", "image/jpeg", "image/png", "image/webp", "image/gif"]; limit={"context": 1048576, "input": 983040, "output": 65536}; reasoning={"supported": true, "effort": ["none", "high"]}
- opencode-go-default/iceman-contributor-free: modalities.input=["text"]; limit={"context": 262144, "output": 131072}; reasoning={"supported": true}

## Gateway provider endpoints and claw chains

- provider opencode-go-default: https://opencode.ai/inference/go/v1
- provider opencode-go-botspace: https://opencode.ai/inference/go/v1
- provider typesafe: https://api.typesafe.ai/v1
- provider strata-native-nest: http://192.168.1.100:11550/v1
- provider llama-factory-dam: http://127.0.0.1:8010/v1
- provider opencode-zen: https://opencode.ai/inference/v1
- claw main: primary=opencode-go-botspace/muse-ember-1.1-free; fallbacks=["opencode-go-botspace/muse-spark-1.3-contributor", "opencode-go-botspace/hy4-flash"]
- claw swan: primary=opencode-go-botspace/muse-ember-1.1-free; fallbacks=["opencode-go-botspace/muse-spark-1.3-contributor", "opencode-go-botspace/hy4-flash"]
- claw wasp: primary=opencode-go-botspace/muse-ember-1.1-free; fallbacks=["opencode-go-botspace/muse-spark-1.3-contributor", "opencode-go-botspace/hy4-flash"]
- claw hornet: primary=opencode-go-botspace/muse-ember-1.1-free; fallbacks=["opencode-go-botspace/muse-spark-1.3-contributor", "opencode-go-botspace/hy4-flash"]
- claw workerbee: primary=opencode-go-botspace/muse-ember-1.1-free; fallbacks=["opencode-go-botspace/muse-spark-1.3-contributor", "opencode-go-botspace/hy4-flash"]
- claw sensitive: primary=strata-native-nest/qwen4-35b-a3b-compact; fallbacks=[]
- claw raccoon: primary=opencode-go-botspace/muse-ember-1.1-free; fallbacks=["opencode-go-botspace/muse-spark-1.3-contributor", "opencode-go-botspace/hy4-flash"]

## Hermes / Hindsight identity (nest, read-only)

- Hermes model default: `muse-ember-1.1-free`; active provider `custom`, base_url `https://opencode.ai/inference/go/openai/v1` (observed).
- Hermes fallback: `muse-spark-1.3-contributor` at `https://opencode.ai/inference/go/v1`; `hermes-health.timer` active (next 07:30 CST).
- Hindsight health :8899 HTTP 200; nest Strata :11550 HTTP 200 model qwen4-35b-a3b-compact ctx 262144 images false.

- omo.jsonc configured refs checked: 17; unresolved within configured providers: none

## Verdict

- default and botspace fingerprints distinct (69cc5578 / 79e18703); `opencode-go` alias resolves to default (69cc5578).
- Both /models probes HTTP 200; all configured refs resolve in the live catalog.
- API metadata is authoritative for capabilities: ember and hy4 accept images; iceman is text-only in the live API, so a text-only config entry for iceman is correct, not a missing-modality defect.
- Gateway six claws + sensitive: five/seven on botspace ember with spark/hy4 fallbacks; sensitive local-only strata with no fallback (segregation by design).
- Hermes active custom endpoint and fallback endpoint recorded as observed; health timer active. No live-service change made.
- Orphan auth key names remain Chair-gated (Swan S2); no key values read or printed.
