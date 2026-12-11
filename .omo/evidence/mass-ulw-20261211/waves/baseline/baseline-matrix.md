# Baseline matrix — mass-ulw-20261211 (synthesis of six baseline reports)

Synthesized 2026-12-11 from ONLY the six files below. No PASS was invented where a
source says FAIL or GATED; every source verdict below is repeated verbatim
(PASS / FAIL / GATED, plus source wording in Observed where the source used
non-PASS/FAIL/GATED words such as clean/MATCH/live). Unobserved = not claimed.

Source verification (`wc -c` on the six inputs, run this synthesis):

```
13916 omo-config.md
13193 gateway-claws-hermes.md
 2189 hindsight-strata.md
 5281 dam-factory.md
 1236 web-arcade-otl.md
 7067 git-keeper.md
42882 total
```

All six exist and are non-empty. Correction gate checked: `hindsight-strata.md`
states port 11550 = Strata and port 8899 = Hindsight (rows "Strata / 11550",
"Hindsight / 8899"); no inverse-labelled row was found, so
no correction FAIL finding is recorded and no inverse label is copied. The
gateway report likewise uses `strata-native-nest` at `http://192.168.1.100:11550/v1`.

Columns: surface | exact invocation | observed status/identity | verdict | owner/gate | artifact path

| Surface | Exact invocation | Observed status/identity | Verdict | Owner/gate | Artifact path |
|---|---|---|---|---|---|
| [1] omo config/models/auth/routing — validator | `cd /home/mark/projects/omo-harness-config && python3 validate-omo-config.py` | rc=0, `PASS: all config checks green`, 0 warnings (repo copies only) | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — validator coverage (#2) | `python3 validate-omo-config.py` (ROOT-relative loads) | Validates repo copies only; live `~/.omo/agent/settings.json` never loaded by it (repo settings differ, #9) | GATED | Gate: validator must load live settings to close | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — live parses (#3-6) | JSON/JSONC parse of live files | models.json 22260 B sha8 83d64ad7, 8 providers/41 models; omo.jsonc 18505 B sha8 2e16496e keys telemetry/[native]/_migrations/[opencode]; settings.json 896 B sha8 fcafb0c9; auth.json 1189 B sha8 91b34108, 10 entries each {type,key} | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — models/omo.jsonc sync (#7-8) | sha8 compare live vs repo | Byte-identical both sides (83d64ad7; 2e16496e), parsed-equal | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — settings.json sync (#9) | sha8 compare live vs repo settings.json | Drift: live fcafb0c9 (896 B) vs repo 7de580da (796 B); only-live key `favoriteModels`; defaultProvider live=`opencode-go-botspace` repo=`opencode-go`; defaultModel live=`hy4-flash` repo=`iceman-contributor-free`; violates README sync procedure (repo is source of truth) | FAIL | Gate: README sync procedure, repo is source of truth — reconcile live settings.json into repo or vice versa | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — child-schema probe existence (#10) | Repo file inventory `/home/mark/projects/omo-harness-config/` | No standalone probe script exists (only validate-omo-config.py + docs); inline probe on live file returned 0 issues (#11) | GATED | Gate: add standalone child-schema probe script to repo | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — child schema / cost / OpenRouter free (#11-13) | Inline probe replicating validator §2 against live models.json | 41/41 models clean (id, input subset {text,image} 24x[text,image]/17x[text], contextWindow>0, maxTokens>=0, full cost keys), 0 malformed/duplicate; max output cost 0.60, input 0.15; all 11 openrouter/* cost {0,0,0,0} ids end :free except openrouter/free | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — OpenRouter tools-only (#14) | Inspect models.json for machine field | No machine field expresses tools-only restriction; cannot verify from config alone | GATED | Gate: machine-enforceable field/evidence for tools-only directive | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — provider endpoints (#15-22) | Read models.json providers | llama-factory http://127.0.0.1:8010/v1 env-ref; strata-nest http://192.168.1.100:11550/v1 env-ref; opencode-go* https://opencode.ai/inference/go/v1 with blacklists; opencode* https://opencode.ai/inference/openai/v1 with blacklists; openrouter https://openrouter.ai/api/v1 no blacklist | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — auth fingerprints mapped (#23-28,31-32) | sha256(value)[:8]+length per auth.json entry (no secrets printed) | opencode/opencode-go/opencode-go-default key sha8 69cc5578 len51; opencode-go-botspace/opencode-botspace sha8 79e18703 len51; openrouter 07864cb6 len73; llama-factory b167fe03 len21; strata-nest d22f9ce6 len64; all type sha8 2e9bc6c9 len7 | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — auth typesafe (#29) | Auth fingerprint vs models.json/omo.jsonc | key len108 sha8 f16372ce; no `typesafe` provider in models.json, no ref in omo.jsonc — orphan/stale auth entry | FAIL | Gate: register provider or remove auth entry | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — auth inceptionlabs (#30) | Auth fingerprint vs models.json/omo.jsonc | key len35 sha8 9569aae9; no `inceptionlabs` provider in models.json, no ref in omo.jsonc — orphan/stale auth entry | FAIL | Gate: register provider or remove auth entry | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — auth↔catalog mapping (#33) | Compare auth.json providers vs models.json providers | Auth-only (stale): inceptionlabs, typesafe. Catalog-only: none — all 8 catalog providers have an auth entry | FAIL | Gate: resolve auth-only entries typesafe+inceptionlabs | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — shared-key aliasing (#34) | Compare auth key sha8 across providers | opencode=opencode-go=opencode-go-default (69cc5578); opencode-go-botspace=opencode-botspace (79e18703); two accounts aliased to 5 provider names; intent not documented in repo | GATED | Gate: document aliasing intent in repo | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — routing resolution (#35-37) | Resolve all agents+categories refs (both sections) vs catalog | 185 refs, 17 unique; 0 unresolved, 0 dead/blacklisted; no self-referential fallbacks in 33 blocks; all [opencode] categories/agents and [native] categories have fallback_models, 4 [native] agents use multi-entry models lists (chain >=2) | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — [native] quick chain (#38) | Inspect `[native].categories.quick` in omo.jsonc | primary=`llama-factory/qwen4-35b-a3b-gsq-iq3xxs` repeated at position 7 of models[8] — duplicate/wasted rung; commit 286f76e removed duplicate only from [opencode] chain | FAIL | Gate: apply same duplicate removal to [native] quick chain | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — other chains/model_profile/settings refs (#39-42,44-45) | Inspect [opencode] quick/deep-low, [native] deep-low, model_profile, settings refs | No duplicates/self-refs in those chains; `[native].model_profile`=opencode-go-botspace/muse-ember-1.1-free in catalog; live and repo settings default/lookAt/compaction/favoriteModels refs all in catalog, lookAt all image-capable | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — $schema (#43) | Read `[opencode].$schema` in omo.jsonc | `https://raw.githubusercontent.com/code-yeongyu/oh-my-openagent/dev/assets/omo.schema.json` pinned to dev branch; schema-validity of whole file against it not executed offline | GATED | Gate: run full JSON-Schema validation against $schema URL | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — stale .bak (#46) | `git status` + file inventory in omo-harness-config | `/home/mark/projects/omo-harness-config/omo.jsonc.bak-2026-12-11` (12167 B, sha8 1d17b2e8) present; working tree otherwise clean, HEAD 286f76e | GATED | Gate: remove or gitignore stale .bak in source-of-truth repo | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [1] omo config/models/auth/routing — schema-invalid entries (#47) | Validator §1-4 + inline probe + 185-ref resolution | None found on repo copies/live catalog; full JSON-Schema validation against $schema URL not run | GATED | Gate: run full $schema validation (same gate as #43) | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/omo-config.md |
| [2] gateway — health/service | `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:18789/health`; `systemctl --user is-active openclaw-gateway-bee.service` | 200; body `{"ok":true,"status":"live"}`; active/running, MainPID 1116700 since 2026-12-11 00:11:03 CST, enabled; config mode=local port=18789 bind=lan auth token via env ref OPENCLAW_GATEWAY_TOKEN_BEE, lastTouchedVersion 2026.12.2; journal agentCount=7. Source verdict: "gateway live and active; no health regression at audit time" | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [2] gateway — provider endpoints/keys | JSON parse of `/home/mark/.openclaw-bee-clean/openclaw.json` (54694 B, 0600), fingerprints only | opencode-go-default https://opencode.ai/inference/go/v1 sha256[:12] 69cc5578218d len51; opencode-go-botspace same baseUrl 79e18703f240 len51; opencode-zen https://opencode.ai/inference/v1 same fingerprint as go-default; typesafe https://api.typesafe.ai/v1 env ref TYPESAFE_API_KEY; strata-native-nest http://192.168.1.100:11550/v1 env ref STRATA_POLY_NEST_KEY; llama-factory-dam http://127.0.0.1:8010/v1 unresolved ${...} template len21 | PASS | — (shared-key aspect gated separately below) | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [2] gateway — fallbackUsed evidence | `grep -n -i fallbackUsed openclaw.json`; `journalctl --user -u openclaw-gateway-bee.service --since '-2 hours'` grep fallbackUsed/fallback_used | 0 occurrences in config and 0 in last-2h journal (internal fallback_prepare_harness/fallback_resolve_runtime stage names only); chains configured but no evidence a fallback was taken in last 2 hours | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [2] gateway — llama-factory-dam endpoint regression (GATED #2) | `grep -c provider-error` on last-2h journal | 15 `[provider-error]` lines, all provider=llama-factory-dam: 13x qwen4-35b-a3b-gsq-iq3xxs (utilityModel primary, one code=500 type=server_error 00:54:21), 2x qwen4-35b-a3b-iq2; reasoning emitted despite reasoning:false; no provider-error for opencode-*/typesafe/strata-native-nest; gateway restart 00:11:03 cause not determined in scope | GATED | Owner: Mark (fleet operator) — confirm whether http://127.0.0.1:8010/v1 backend expected down/degraded or utility/subagent routing should move | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [3] claws — chains (7 entries) | JSON parse `agents.entries`+`agents.defaults` in openclaw.json | 7 entries not 6: main(BEE), swan, wasp, hornet, workerbee, raccoon primary `opencode-go-botspace/muse-ember-1.1-free` fallbacks `[muse-spark-1.3-contributor, hy4-flash]`; sensitive primary/fallback `strata-native-nest/qwen4-35b-a3b-compact` (none), local-only policy allow=[that model]; main decisionModel `typesafe/jev-1.13.0`; defaults imageModel go-default chain, utilityModel llama-factory-dam chain, subagents.model llama-factory-dam/qwen4-35b-a3b-iq2, subagents.allowAgents=[main,swan,wasp,hornet,workerbee], systemAgent=hornet | PASS | — (roster-count aspect gated below) | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [3] claws — roster count/allow-lists (GATED #3) | Compare agents.entries count and allow-lists vs in-config descriptions | Config has 7 entries (main/BEE + 6); raccoon self-describes "PROPOSED trial… Advisory only", send=[], yet full cloud chain, in global agentToAgent.allow but not subagents.allowAgents; sensitive local-only no fallbacks, in neither allow-list | GATED | Owner: Mark (fleet operator) — confirm canonical claw roster (raccoon in-scope live? main counted?) before treating divergence as drift | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [2][3] gateway/claws — shared OpenCode key (GATED #4) | Compare key fingerprints+baseUrls in openclaw.json | opencode-go-default and opencode-zen share fingerprint 69cc5578218d len51 at different baseUrls (/inference/go/v1 vs /inference/v1); live primaries use opencode-go-botspace 79e18703f240; no claw chain routes to opencode-zen observed | GATED | Owner: Mark (fleet operator) — confirm shared-key use intentional | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [4] Hermes | Search openclaw.json, `systemctl --user list-unit-files/list-units --all/list-timers --all`, user unit files for `hermes` | No agent entry/provider/model/binding/plugin; no systemd unit (0 files); no timer (0 of 16 timers); only A2A peer stub `channels.a2a.peers.hermes={url:http://127.0.0.1:18789/a2a/v1, token/outboundToken env ref A2A_HERMES_TO_BEE_TOKEN}` pointing back at bee gateway | GATED | Owner: Mark (fleet operator) — confirm expected Hermes unit/host/provider+model, or confirm Hermes intentionally peer-stub-only on bee | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/gateway-claws-hermes.md |
| [5] Hindsight (port 8899) | `ssh -o BatchMode=yes mark@nest "curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://127.0.0.1:8899/health"`; `systemctl --user is-active strata-qwen4.service hermes-health.timer` | HTTP 200, Hindsight health endpoint reachable; hermes-health.timer active | PASS | hermes-health.timer (active) | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/hindsight-strata.md |
| [6] nest Strata (port 11550) | `ssh -o BatchMode=yes mark@nest "curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://127.0.0.1:11550/health"` and `curl -s --max-time 5 http://127.0.0.1:11550/health \| head -c 800` | HTTP 200; JSON model `qwen4-35b-a3b-compact`, max_context 262144, images false, loaded true, api_key true, service strata; strata-qwen4.service active | PASS | systemd --user: strata-qwen4.service | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/hindsight-strata.md |
| [7] dam factory — /health | `ssh -o BatchMode=yes mark@192.168.1.110 "curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8010/health"` and `curl -s http://127.0.0.1:8010/health` | HTTP 200, body `OK`; llama-swap PID 317317 `--config /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml --listen 0.0.0.0:8010` | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/dam-factory.md |
| [7] dam factory — /v1/models unauthenticated | `ssh -o BatchMode=yes mark@192.168.1.110 "curl -s -m 5 -o /dev/null -w 'noauth:%{http_code}' http://127.0.0.1:8010/v1/models"` | HTTP 401 — auth enforced by design (`apiKeys: ["local-factory-keyless"]`, /health not gated) | PASS (GATED as designed) | Gate: designed auth gate — Bearer local-factory-keyless required | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/dam-factory.md |
| [7] dam factory — /v1/models authenticated + roster | `curl -s -m 5 -H 'Authorization: Bearer local-factory-keyless' http://127.0.0.1:8010/v1/models` | HTTP 200, 5 models: inkling-2-mini-ud-q4xl unloaded 262144, qwen38-27b-ud-q4xl unloaded 65536, qwen4-35b-a3b-gsq-iq3xxs loaded 131072, qwen4-35b-a3b-iq2 unloaded 131072, qwen4-35b-a3b-iq4xs unloaded 32768; GSQ loaded resident (ttl 0+preload), IQ2 unloaded (ttl 3600) | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/dam-factory.md |
| [7] dam factory — bounded smoke completion | base64 payload via ssh `curl -s -m 90 -H 'Authorization: Bearer local-factory-keyless' -d @- http://127.0.0.1:8010/v1/chat/completions` model qwen4-35b-a3b-gsq-iq3xxs max_tokens 256 | HTTP 200, content `SMOKE_OK`, finish_reason stop, 0.43s; run 1 max_tokens 16 empty content/finish length (reasoning budget) superseded by run 2 | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/dam-factory.md |
| [8] usage keeper — cargo gates | `cargo fmt --check`; `cargo test`; `cargo clippy --all-targets -- -D warnings`; `cargo build` in `/home/mark/projects/opencode-usage-keeper` | fmt exit 0 clean; test exit 0, 17 passed/0 failed/0 ignored; clippy exit 0 clean; build exit 0 Finished dev profile | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/git-keeper.md |
| [8] usage keeper — live unit | `systemctl --user` is-active/is-enabled/show `opencode-usage-keeper.service` | active/running, enabled, MainPID 1158995, NRestarts=0, ExecMainStatus=0, since 2026-12-11 00:36:35 CST; ExecStart release binary, Restart=on-failure/30s | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/git-keeper.md |
| [9] web/OTL/arcade/GoldRunner — jumex.org | HTTP GET only, status + sha256 prefix, `--max-time 10` (verbatim curl per source) | https://www.jumex.org/ 200 bc5daeaedcb4 | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/web-arcade-otl.md |
| [9] web/OTL/arcade/GoldRunner — jumex.org/otl | HTTP GET only, status + sha256 prefix | https://www.jumex.org/otl/ 200 9c49011b1057 | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/web-arcade-otl.md |
| [9] web/OTL/arcade/GoldRunner — jumex.org/otl3d | HTTP GET only, status + sha256 prefix | https://www.jumex.org/otl3d/ 200 359d1b412057 | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/web-arcade-otl.md |
| [9] web/OTL/arcade/GoldRunner — jumex.org/goldrunner | HTTP GET only, status + sha256 prefix | https://www.jumex.org/goldrunner/ 200 b3674fc812fa | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/web-arcade-otl.md |
| [9] web/OTL/arcade/GoldRunner — otl-mame-rollback | HTTP GET only, status + sha256 prefix | https://www.jumex.org/otl-mame-rollback/ 404 37ec4665a810 — same common 404 body as punchout-rollback; correctly absent/not yet deployed | GATED | Gate: owner gates these paths until rollback builds are published | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/web-arcade-otl.md |
| [9] web/OTL/arcade/GoldRunner — punchout-rollback | HTTP GET only, status + sha256 prefix | https://www.jumex.org/punchout-rollback/ 404 37ec4665a810 — same common 404 body; correctly absent/not yet deployed | GATED | Gate: owner gates these paths until rollback builds are published | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/web-arcade-otl.md |
| [10] git parity — opencode-usage-keeper | `git -C /home/mark/projects/opencode-usage-keeper rev-parse HEAD`; `git ls-remote vault-forge:mark/opencode-usage-keeper.git HEAD` | Local=remote `a73ddeec8f2810c22e96e7f525ce56ed0f97d60e`, branch master; source parity MATCH; working tree clean | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/git-keeper.md |
| [10] git parity — omo-harness-config | `git -C /home/mark/projects/omo-harness-config rev-parse HEAD`; `git ls-remote vault-forge:mark/omo-harness-config.git HEAD` | Local=remote `286f76e9846cb952c0af9f42a07ef41e9fb972b0`, branch main; source parity MATCH; working tree clean | PASS | — | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/git-keeper.md |
| [10] git parity — omo (gold-runner) | `git -C /home/mark/omo rev-parse HEAD`; `git ls-remote vault-forge:mark/gold-runner.git HEAD`; `git -C /home/mark/omo status --short` | Local=remote `f59dbd33f4cfaae022365d931ec6744b3901ba86`, branch main; source parity MATCH; working tree dirty — 29 untracked foreign-WIP entries only, no modified/staged tracked files (must not be swept; see Findings) | PASS | — (foreign-WIP handling gate in Findings) | /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/git-keeper.md |

Notes on faithful transcription:

- [1] omo-config source summary: 35 PASS rows, 5 FAIL rows (#9, #29/#30/#33, #38),
  7 GATED rows (#2, #10, #14, #34, #43/#47 counted as the $schema pair, #46). The
  matrix expands those rows above without upgrading any verdict.
- [2]/[3]/[4] gateway source states no per-row PASS for provider/claw tables; PASS
  above means only "identity observed as recorded, no FAIL/GATED stated for that
  aspect in source" and the source's explicit GATED items 1-4 are carried as
  GATED, never upgraded.
- [8]/[10] keeper source states clean/MATCH/active rather than the word PASS;
  PASS above transcribes exit 0 / MATCH / active, with the source words preserved
  in Observed.
- Correction gate: hindsight-strata.md as read is corrected (11550=Strata,
  8899=Hindsight); no inverse-labelled row was copied and no correction FAIL is
  asserted.

## Findings

Every defect or residual carried from the six sources (FAIL first, then GATED/residual):

1. FAIL — omo-config #9: live `settings.json` drifted from repo source of truth
   (live fcafb0c9 vs repo 7de580da; only-live `favoriteModels`; different
   defaultProvider/defaultModel). Gate: README sync procedure.
2. FAIL — omo-config #29/#30/#33: orphan auth entries `typesafe` (sha8 f16372ce)
   and `inceptionlabs` (sha8 9569aae9) have no provider in models.json and no ref
   in omo.jsonc. Gate: register or remove.
3. FAIL — omo-config #38: `[native].categories.quick` repeats its llama-factory
   primary at position 7 (wasted rung); 286f76e fixed only the [opencode] chain.
   Gate: remove duplicate from [native] chain.
4. GATED — omo-config #2: validator covers repo copies only, never live
   `~/.omo/agent/settings.json`. Gate: extend validator to live files.
5. GATED — omo-config #10: no standalone child-schema probe script in repo
   (inline probe on live catalog was clean). Gate: add probe script.
6. GATED — omo-config #14: OpenRouter tools-only directive has no machine field
   in models.json; unverifiable from config alone. Gate: enforceable field/evidence.
7. GATED — omo-config #34 and gateway-claws-hermes GATED #4: shared-key aliasing
   (opencode family sha8 69cc5578 across go-default/go/opencode and, on gateway,
   opencode-zen at a different baseUrl; botspace family 79e18703) intent
   undocumented/unconfirmed. Owner: gateway source names Mark (fleet operator);
   omo-config source names no owner — document intent.
8. GATED — omo-config #43/#47: full JSON-Schema validation against the pinned
   `dev`-branch `$schema` URL was not executed offline; no schema-invalid entries
   were found by the checks that did run. Gate: run full $schema validation.
9. GATED — omo-config #46: stale backup `omo.jsonc.bak-2026-12-11` (sha8
   1d17b2e8) sits in the source-of-truth omo-harness-config repo. Gate: remove/ignore.
10. GATED — gateway-claws-hermes #1 / Hermes: no Hermes agent/provider/model/
    unit/timer observable in scoped sources; only an A2A peer stub to bee's own
    gateway with env-ref token. Owner: Mark (fleet operator).
11. GATED — gateway-claws-hermes #2: `llama-factory-dam` (127.0.0.1:8010) had 15
    provider errors in 2h (incl. one HTTP 500) on utility/subagent lanes, plus
    reasoning emitted despite `reasoning: false`; cloud lanes unaffected in-window.
    Owner: Mark (fleet operator). Contrast dam-factory probe: same backend later
    answered /health, /v1/models and smoke PASS — degradation is intermittent,
    not resolved by that single probe.
12. GATED — gateway-claws-hermes #3: "six claws" vs 7 configured entries; raccoon
    ("PROPOSED trial", send=[]) carries full cloud chain and partial allow-list
    membership; sensitive is local-only in neither allow-list. Owner: Mark.
13. Residual — gateway restart at 2026-12-11 00:11:03 (new MainPID 1116700);
    cause not determined within the gateway source's scope.
14. Residual — dam-factory notes: `ttl: 0` does not block explicit other-model
    requests in the exclusive factory group (a named iq2/iq4xs/qwen38 request
    would swap the resident GSQ); `test-iq4xs` profile is staged inactive.
    Caution only, no FAIL/GATED stated in source.
15. GATED — web-arcade-otl rows 5-6: `otl-mame-rollback` and `punchout-rollback`
    return 404 (common body, sha256 37ec4665a810); correctly absent, owner-gated
    until rollback builds published. Not a failure.
16. Residual — git-keeper: `/home/mark/omo` working tree has 29 untracked
    foreign-WIP entries (incl. `.omo/evidence/mass-ulw-20261211/` itself) and no
    modified/staged tracked files; parity MATCH holds, but a later commit must
    stage intended paths explicitly, never `git add -A`. Keeper/harness-config clean.
17. Residual — git-keeper: cargo `build` gate is the debug/dev profile; the live
    systemd unit runs the release binary and no release rebuild/restart was
    performed in the read-only check, so release-binary freshness is unverified
    by that gate.
18. Residual — no inverse-labelled source row was found; the correction gate is
    satisfied by the corrected hindsight-strata.md as read (11550=Strata
    `qwen4-35b-a3b-compact`, 8899=Hindsight).
