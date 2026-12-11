# Claw Gateway Audit — `~/.openclaw-bee-clean/openclaw.json` (2026-12-11)

Read-only audit. No edits, no restarts, no paid/expensive probes. Secrets never
printed; key fingerprints are sha256 first 8 hex chars where noted.
File: 1866 lines, valid JSON, top-level keys include `gateway`, `agents`, `models`.

## Summary

| Class | Count |
|---|---|
| BROKEN | 0 |
| NAMED-GATE | 1 |
| CLEAN | 6 (F1–F5, F7) |

Surfaced checked: (1) Zen refs, (2) every agent model block + providers block,
(3) gateway health/service, (4) decisionModel resolution.

---

## F1 — CLEAN — Zero `"opencode/` (Zen chat) references

Command:
```
grep -c '"opencode/' ~/.openclaw-bee-clean/openclaw.json
```
Output:
```
0
```
Corroborating re-probe (the literal grep only matches provider id `opencode`,
not `opencode-zen` — checked both before calling this clean):
```
grep -n '"opencode-zen/' ~/.openclaw-bee-clean/openclaw.json   → (no hits)
grep -n 'opencode-zen'    ~/.openclaw-bee-clean/openclaw.json   → 1007: "opencode-zen": {
grep -n 'seaglass'        ~/.openclaw-bee-clean/openclaw.json   → only inside that provider block (L1012)
```
No Zen chat model (`opencode/...` or `opencode-zen/...`) appears in any
chat/routing chain. Chair ruling 2026-12-11 satisfied for chains. See F6 for
the residual unreferenced provider block.

## F2 — CLEAN — Every agent primary/fallbacks; none is a Zen chat model

Parsed `agents.defaults` + all 7 `agents.entries`; Go providers serve chat,
local lanes serve utility/subagents/sensitive. Line = `openclaw.json` primary line.

| Agent | Primary (line) | Fallbacks |
|---|---|---|
| defaults.model | `opencode-go-botspace/muse-ember-1.1-free` (L55) | `opencode-go-botspace/muse-spark-1.3-contributor` (L57), `opencode-go-botspace/hy4-flash` (L58) |
| defaults.imageModel | `opencode-go-default/muse-ember-1.1-free` (L98) | `opencode-go-default/beam-contributor` (L100), `opencode-go-default/muse-spark-1.3-contributor` (L101) |
| defaults.utilityModel | `llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs` (L109) | `opencode-go-default/muse-spark-1.3-contributor` (L111) |
| defaults.subagents.model | `llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs` (L126) | — (single string) |
| main (BEE) | `opencode-go-botspace/muse-ember-1.1-free` (L137) | spark-contributor (L139), `hy4-flash` (L140) |
| swan | `opencode-go-botspace/muse-ember-1.1-free` (L163) | spark-contributor (L165), `hy4-flash` (L166) |
| wasp | `opencode-go-botspace/muse-ember-1.1-free` (L192) | spark-contributor (L194), `hy4-flash` (L195) |
| hornet | `opencode-go-botspace/muse-ember-1.1-free` (L220) | spark-contributor (L222), `hy4-flash` (L223) |
| workerbee | `opencode-go-botspace/muse-ember-1.1-free` (L248) | spark-contributor (L250), `hy4-flash` (L251) |
| sensitive | `strata-native-nest/qwen4-35b-a3b-compact` (L280) | `[]` (empty, L281 — see F7) |
| raccoon | `opencode-go-botspace/muse-ember-1.1-free` (L336) | spark-contributor (L338), `hy4-flash` (L339) |

Command:
```
grep -n '"primary"\|"decisionModel"\|"utilityModel"\|"imageModel"\|"modelPolicy"' ~/.openclaw-bee-clean/openclaw.json
```
Output (excerpt):
```
55:  "primary": "opencode-go-botspace/muse-ember-1.1-free",
98:  "primary": "opencode-go-default/muse-ember-1.1-free",
109: "primary": "llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs",
280: "primary": "strata-native-nest/qwen4-35b-a3b-compact",
336: "primary": "opencode-go-botspace/muse-ember-1.1-free",
```
Extra `models` catalog keys (not in primary/fallback chains, all resolve — F3):
defaults.models L62/L68/L79/L84/L90; workerbee.models `opencode-go-default/muse-spark-1.3-contributor` (L255);
raccoon.models `opencode-go-botspace/mimo-v2.6-flash` (L343); wasp/hornet `models: {}` (empty).

## F3 — CLEAN — Every referenced provider exists; every model id resolves in its provider

Providers block `models.providers` (L559–L1020), model ids per provider:

| Provider (line) | baseUrl | Model ids |
|---|---|---|
| `opencode-go-default` (L559) | `https://opencode.ai/inference/go/v1` | iceman-contributor-free, muse-spark-1.3-contributor, muse-ember-1.1-free, beam-contributor |
| `opencode-go-botspace` (L679) | `https://opencode.ai/inference/go/v1` | iceman-contributor-free, muse-spark-1.3-contributor, mimo-v2.6-flash, muse-ember-1.1-free, beam-contributor, hy4-flash, deepseek-v4.1-flash, claude-haiku-5-5, subq-savant-1.4-free |
| `typesafe` (L899) | `https://api.typesafe.ai/v1` | jev-1.13.0 |
| `strata-native-nest` (L919) | `http://192.168.1.100:11550/v1` | qwen4-35b-a3b-compact |
| `llama-factory-dam` (L947) | `http://127.0.0.1:8010/v1` | qwen4-35b-a3b-iq2, qwen38-27b-ud-q4xl, qwen4-35b-a3b-gsq-iq3xxs |
| `opencode-zen` (L1007) | `https://opencode.ai/inference/v1` | seaglass-alpha-free (unreferenced — F6) |

Command (Python JSON parse; provider = prefix before `/`, id must be in that
provider's `models[].id`): every ref in F2/F5 plus all `models` catalog keys
(defaults, workerbee, raccoon) → `OK`. Zero `MISS` results, zero missing
providers. Metadata-only check; no completions probed.

## F4 — CLEAN — Gateway up (service active, /health live)

Port/bind from config: `gateway.port=18789`, `gateway.bind=lan` (L14–L15 area;
controlUi origin `http://192.168.1.110:18789`).

Commands:
```
systemctl --user status openclaw-gateway-bee.service --no-pager -n 20
curl -s -m 3 http://127.0.0.1:18789/health
curl -s -m 3 http://192.168.1.110:18789/health
```
Output:
```
● openclaw-gateway-bee.service - OpenClaw Gateway (profile: bee)
  Active: active (running) since Fri 2026-12-11 00:11:03 CST; 13h ago
{"ok":true,"status":"live"}      (127.0.0.1, HTTP 200)
{"ok":true,"status":"live"}      (192.168.1.110 LAN bind, HTTP 200)
```
Root `/` also HTTP 200 (control UI, build `2026.12.2`). Gateway is UP on both
loopback and its LAN bind. No restart performed or needed.

## F5 — CLEAN — decisionModel references resolve

| Scope | decisionModel | Line | Resolution |
|---|---|---|---|
| defaults | `typesafe/jev-1.13.0` | L128 | provider `typesafe` (L899) exists; model `jev-1.13.0` present |
| main | `typesafe/jev-1.13.0` | L147 | same, resolves |
| sensitive | `strata-native-nest/qwen4-35b-a3b-compact` | L288 | provider `strata-native-nest` (L919) exists; model present |
| swan/wasp/hornet/workerbee/raccoon | (none set — inherit defaults) | — | inherit `typesafe/jev-1.13.0` |

Command: Python resolution check over all `decisionModel` values →
`typesafe/jev-1.13.0 → True`, `strata-native-nest/qwen4-35b-a3b-compact → True`.
Not completion-probed (typesafe is not a free local lane; config-level
resolution is the in-scope check).

## F6 — NAMED-GATE — Residual unreferenced Zen provider block `opencode-zen`

Command:
```
sed -n '1000,1035p' ~/.openclaw-bee-clean/openclaw.json | sed -E 's/"apiKey": "[^"]*"/"apiKey": "<redacted>"//'
grep -n 'opencode-zen' ~/.openclaw-bee-clean/openclaw.json
```
Output:
```
1007: "opencode-zen": {
      "baseUrl": "https://opencode.ai/inference/v1",
      "apiKey": "<redacted sha256:69cc5578…>",
      "models": [ { "id": "seaglass-alpha-free", "name": "Seaglass Alpha (free, Zen)", …
```
Facts: the block catalogues a Zen chat model (`seaglass-alpha-free`, L1012),
but `grep '"opencode-zen/'` = 0 refs — no agent, default, image/utility,
subagent, or decisionModel chain references it, so it is **not** a routing
violation today (hence not BROKEN). It is also not clean: the 2026-12-11 ruling
record is "Zen provider catalogs purged of chat models," and this block
survives that purge. Its apiKey fingerprint (`69cc5578`) matches
`opencode-go-default`'s fingerprint — same key value reused across both
provider entries (fingerprint only; values not printed).
**Gate:** purge-vs-retain of this provider block is a config-edit call for the
Chair/owning seat — flagged, not acted on (read-only audit).

## F7 — CLEAN — sensitive has no fallbacks, by enforced policy (not a gap)

Command: read `openclaw.json:278-290`.
```
280: "primary": "strata-native-nest/qwen4-35b-a3b-compact",
281: "fallbacks": []
283: "modelPolicy": { "allow": [ "strata-native-nest/qwen4-35b-a3b-compact" ] }
288: "decisionModel": "strata-native-nest/qwen4-35b-a3b-compact",
```
Description at L276: "RULE-008 local-only lane." Empty fallbacks + allow-list
pinning the single nest-local model is the intended local-only posture; no
cloud/Zen fallback exists to leak sensitive work. CLEAN.
