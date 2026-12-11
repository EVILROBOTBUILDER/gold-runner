# C001 audit matrix (2026-12-11)

Source tree: add7ff3
Scope: harness/keeper/GoldRunner + OTL3D/arcade/dam + nest/gateway/pi/routes.

## Artifacts
- C001-audit-harness.raw.txt
- C001-audit-web-dam.raw.txt
- C001-audit-nest-gateway.raw.txt
- C001-audit-arcade-dam.raw.txt
- C001-audit-routes-pi.raw.txt
- C001-matrix.md (this file)

## Matrix
| Surface | Result | Evidence |
|---|---|---|
| omo-harness-config validator | PASS | python3 validate-omo-config.py => all checks green |
| Config repo parity | PASS | main 286f76e == forge/main 286f76e |
| Quick route (Chair ruling) | PASS | quick primary llama-factory/qwen4-35b-a3b-gsq-iq3xxs; ember fallback; botspace+default free lanes present |
| Ember thinking (Chair ruling) | PASS | muse-ember-1.1-free thinking=low, map high/xhigh/max->low (botspace/openrouter/default) |
| Keeper fmt/test/clippy/build | PASS | fmt rc=0; 17 passed; clippy rc=0; release build rc=0 |
| Keeper service/digest | PASS (warns noted) | systemctl active; digest 2026-12-11T06:26:03Z; monthly default 98% warn (known quota pressure) |
| Keeper drift incidents | WARN / named disposition | missing_from_listing go/default/muse-spark-1.3-contributor and zen/default/hy4-flash-free; listing/catalog drift, no chat-outage proof this slice; monitor only |
| GoldRunner build | PASS | npm run build rc=0 (dist built 70ms) |
| Web root/OTL/arcade pages | PASS | / 200 bc5daeaedcb4; /otl/ 200 9c49011b1057; /otl3d/ 200 359d1b412057; /otl-godot-rollback/ 200 49dfdef1cc9c; /goldrunner/ 200 b3674fc812fa |
| Arcade cabinet sweep | PASS | 26/26 title slugs returned HTTP 200 on https://www.jumex.org/<slug>/ |
| Rollback paths | NAMED 404 | /otl-mame-rollback/ 404; /punchout-rollback/ 404 (not claimed healthy; disposition needed only if in scope) |
| Dam llama factory | PASS | /health 200 OK; 5 models; has_gsq true; has_iq2 true; GSQ smoke stop "PONG" (50 tokens) |
| Nest Strata / Hindsight / Hermes | PASS | strata health ok loaded qwen4-35b-a3b-compact 262144; hindsight 200; hermes-health.timer active |
| Gateway | PASS | 127.0.0.1:18789 /health 200; providers on https://opencode.ai/inference/go/v1 (default+botspace), zen on /inference/v1, strata/llama local |
| Dual Go auth mapping | FIXED | Before: opencode-go fingerprint matched botspace (79e18703) -> wrong workspace identity. After: opencode-go 69cc5578 | opencode-go-default 69cc5578 | opencode-go-botspace 79e18703 (backup ~/.omo/agent/auth.json.bak-20261211-dualgo). |
| Dual Go account metadata probe | PASS | default fp 69cc5578 /models 200 count=4 ember+iceman; botspace fp 79e18703 /models 200 count=10 ember+iceman; opencode-go alias now default fp 69cc5578 count=4. |
| Pi auth (dam) | UNVERIFIED FORMAT | pi auth --json --no-refresh returned no parseable provider rows in this probe; no failure asserted. |

## Defects / gates
1. **Fixed:** default Go key mis-mapped to Botspace in OmO auth (identity/routing defect). Corrected locally with backup; no key rotation.
2. **Monitor-only:** keeper missing_from_listing warnings (default spark, zen hy4-flash-free) — catalog/listing drift, not proven chat outage.
3. **Known/named:** /otl-mame-rollback/ and /punchout-rollback/ return 404; out of current loop fix scope unless Chair/Swan escalates.
4. **Constraint:** raw Cloudflare 1010 blocks unauthenticated-style direct completion probes; used /models metadata + harness config evidence instead (no fake blocker).

No QA child processes spawned this slice; Swan 30-min monitor is intentionally persistent (Chair/Swan instruction).
