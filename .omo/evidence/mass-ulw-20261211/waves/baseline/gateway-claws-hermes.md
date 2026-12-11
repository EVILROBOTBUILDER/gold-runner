# Gateway / Claws / Hermes baseline audit

- Task: `st_01a26407` — endpoint/key/provider drift audit (read-only)
- Observed at: 2026-12-11T01:30:31-06:00 (system clock at audit)
- Config read: `/home/mark/.openclaw-bee-clean/openclaw.json` (54,694 bytes, mode 0600, mtime 2026-12-11 00:10:33 -06:00)
- Method: `curl http://127.0.0.1:18789/health`, `systemctl --user` for `openclaw-gateway-bee.service` and timers/units, JSON parse of `openclaw.json` with key fingerprints only. No service restarted, no config edited.
- Key handling: only SHA-256[:12] fingerprints + lengths for literal keys, or `source/provider/id` env refs where the value is a reference. No secret values recorded.

## Gateway health

| Check | Observed |
|---|---|
| `curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:18789/health` | `200` |
| Health body | `{"ok":true,"status":"live"}` |
| `systemctl --user is-active openclaw-gateway-bee.service` | `active` |
| Service state | `ActiveState=active`, `SubState=running`, MainPID `1116700`, active since Fri 2026-12-11 00:11:03 CST; enabled |
| Unit | `/home/mark/.config/systemd/user/openclaw-gateway-bee.service` (profile: bee), with drop-ins including `10-db-guard.conf`, `10-secrets.conf`, `45-ipv4first.conf`, `60-delegate.conf` |
| Config gateway | `mode=local`, `port=18789`, `bind=lan`, `auth.mode=token` via env ref `OPENCLAW_GATEWAY_TOKEN_BEE` (source/env, id only), `meta.lastTouchedVersion=2026.12.2` |
| `agentCount` in journal startup (00:11) | `7` — matches 7 agent entries below |

Verdict: gateway live and active; no health regression at audit time.

## Provider endpoints and key fingerprints

Providers from `models.providers` in `openclaw.json`:

| Provider | baseUrl | api | Key form (fingerprint only) | Model ids |
|---|---|---|---|---|
| `opencode-go-default` | `https://opencode.ai/inference/go/v1` | `openai-completions` | literal, sha256[:12]=`69cc5578218d`, len=51, prefix `oc_***` | `iceman-contributor-free`, `muse-spark-1.3-contributor`, `muse-ember-1.1-free`, `beam-contributor` |
| `opencode-go-botspace` | `https://opencode.ai/inference/go/v1` | `openai-completions` | literal, sha256[:12]=`79e18703f240`, len=51, prefix `oc_***` | `iceman-contributor-free`, `muse-spark-1.3-contributor`, `mimo-v2.6-flash`, `muse-ember-1.1-free`, `beam-contributor`, `hy4-flash`, `deepseek-v4.1-flash`, `claude-haiku-5-5`, `subq-savant-1.4-free` |
| `opencode-zen` | `https://opencode.ai/inference/v1` | — | literal, sha256[:12]=`69cc5578218d`, len=51, prefix `oc_***` (same fingerprint as `opencode-go-default`) | `seaglass-alpha-free` |
| `typesafe` | `https://api.typesafe.ai/v1` | — | env ref: source=`env`, provider=`env`, id=`TYPESAFE_API_KEY` | `jev-1.13.0` |
| `strata-native-nest` | `http://192.168.1.100:11550/v1` | `openai-completions` | env ref: source=`env`, provider=`env`, id=`STRATA_POLY_NEST_KEY` | `qwen4-35b-a3b-compact` |
| `llama-factory-dam` | `http://127.0.0.1:8010/v1` | `openai-completions` | literal env-template string, sha256[:12]=`2e140a171f3e`, len=21, prefix `${L***` (not a resolved secret value in-file) | `qwen4-35b-a3b-iq2`, `qwen38-27b-ud-q4xl`, `qwen4-35b-a3b-gsq-iq3xxs` |

Endpoint notes / possible drift:

- `opencode-go-default` and `opencode-go-botspace` share the same baseUrl (`/inference/go/v1`) but have different key fingerprints (`69cc…` vs `79e1…`); primary claw traffic uses the `botspace` provider (below), while defaults' image/utility fallbacks use `go-default`.
- `opencode-zen` uses a different path (`/inference/v1`) but the same key fingerprint as `opencode-go-default` (`69cc5578218d`). No claw chain below routes to `opencode-zen`/`seaglass-alpha-free` as primary or fallback in the observed chains.
- `llama-factory-dam` is the local utility/subagent lane and is the endpoint showing errors (see Regression/fallbackUsed); its in-file key is an unresolved `${…}` template, unlike the resolved `oc_…` OpenCode keys.

## Claw chain model ids (agents.entries + defaults)

Config contains **7** agent entries, not 6: `main` (BEE) plus six others (`swan`, `wasp`, `hornet`, `workerbee`, `sensitive`, `raccoon`). Read as "six claws" = the six non-main entries, with `main`/BEE listed first for completeness.

| Agent | Name | Primary | Fallbacks (in order) | decisionModel |
|---|---|---|---|---|
| `main` | BEE | `opencode-go-botspace/muse-ember-1.1-free` | `opencode-go-botspace/muse-spark-1.3-contributor`, `opencode-go-botspace/hy4-flash` | `typesafe/jev-1.13.0` |
| `swan` | Swan | `opencode-go-botspace/muse-ember-1.1-free` | `opencode-go-botspace/muse-spark-1.3-contributor`, `opencode-go-botspace/hy4-flash` | — |
| `wasp` | WASP | `opencode-go-botspace/muse-ember-1.1-free` | `opencode-go-botspace/muse-spark-1.3-contributor`, `opencode-go-botspace/hy4-flash` | — |
| `hornet` | Hornet | `opencode-go-botspace/muse-ember-1.1-free` | `opencode-go-botspace/muse-spark-1.3-contributor`, `opencode-go-botspace/hy4-flash` | — |
| `workerbee` | Workerbee | `opencode-go-botspace/muse-ember-1.1-free` | `opencode-go-botspace/muse-spark-1.3-contributor`, `opencode-go-botspace/hy4-flash` | — |
| `raccoon` | Raccoon | `opencode-go-botspace/muse-ember-1.1-free` | `opencode-go-botspace/muse-spark-1.3-contributor`, `opencode-go-botspace/hy4-flash` | — |
| `sensitive` | sensitive | `strata-native-nest/qwen4-35b-a3b-compact` | *(none)* | `strata-native-nest/qwen4-35b-a3b-compact` |

Defaults (apply where an entry does not override):

- `agents.defaults.model`: primary `opencode-go-botspace/muse-ember-1.1-free`, fallbacks `[opencode-go-botspace/muse-spark-1.3-contributor, opencode-go-botspace/hy4-flash]` — identical to the six cloud claws above.
- `agents.defaults.imageModel`: primary `opencode-go-default/muse-ember-1.1-free`, fallbacks `[opencode-go-default/beam-contributor, opencode-go-default/muse-spark-1.3-contributor]`.
- `agents.defaults.utilityModel`: primary `llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs`, fallbacks `[llama-factory-dam/qwen4-35b-a3b-iq2, opencode-go-default/muse-spark-1.3-contributor]`.
- `agents.defaults.decisionModel`: `typesafe/jev-1.13.0`; `agents.defaults.subagents.model`: `llama-factory-dam/qwen4-35b-a3b-iq2`; `subagents.allowAgents=[main, swan, wasp, hornet, workerbee]` (excludes `sensitive` and `raccoon`).
- `agents.defaults.systemAgent.agentId`: `hornet`.
- `sensitive` is described in-config as "RULE-008 local-only lane. Local uncensored primary; cloud-free fallbacks" with `modelPolicy.allow=[strata-native-nest/qwen4-35b-a3b-compact]` — its empty fallback list is consistent with that stated policy, not drift.
- `raccoon` is described in-config as "PROPOSED trial… Advisory only" and its `tools.agentToAgent.send=[]`. Global `tools.agentToAgent.allow=[main, swan, wasp, hornet, workerbee, raccoon]` (excludes `sensitive`). It is nonetheless a full live entry with the standard cloud chain.

## Hermes service agent

Scoped sources searched: `openclaw.json` (full text/paths), `systemctl --user list-unit-files`, `list-units --all`, `list-timers --all`, and unit-file contents under `~/.config/systemd/user/*.service` / `*.timer` for the string `hermes` (case-insensitive).

| Aspect | Observed |
|---|---|
| OpenClaw agent entry | **None.** No `hermes` key in `agents.entries`, `agents.defaults.*`, `bindings`, or `plugins.entries`. |
| Provider / model | **None in scoped sources.** No provider, model id, or fallback chain named/attributable to Hermes exists in `openclaw.json`. |
| A2A peer | Present only as a peer stub: `channels.a2a.peers.hermes = { url: "http://127.0.0.1:18789/a2a/v1", token: "${A2A_HERMES_TO_BEE_TOKEN}", outboundToken: "${A2A_HERMES_TO_BEE_TOKEN}" }` — env-template ref only; no secret value recorded, no distinct Hermes endpoint (it points back at this gateway's own A2A URL, like every other peer). |
| systemd unit | **None.** `systemctl --user list-unit-files '*hermes*'` → 0 unit files; `list-units --all | grep -i hermes` → no matches. |
| systemd timer | **None.** `systemctl --user list-timers --all` lists 16 timers (fleet/hindsight/arch/etc.); grep count for `hermes` = 0 lines. |

Conclusion: within the scoped sources, Hermes is **only an A2A peer name + env-token stub on the bee gateway**. There is no observable Hermes provider/model, service, or timer to audit for drift. If a Hermes service is expected to run under a different unit name/host/config, that expectation is not evidenced here — see GATED below.

## Timer state (systemctl --user list-timers --all)

16 timers listed; no `hermes` timer and no `openclaw-gateway-bee` timer (gateway is a long-running service, not timer-activated). Active/waiting timers observed include `hindsight-watch.timer`, `fleet-budget-report.timer`, `fleet-nightshift.timer`, `psd-resync.timer`, `fleet-truth-hourly.timer`, `claw-git-sweep.timer`, `fleet-atlas-g3.timer`, `comfy-update.timer`, `web-audit.timer`, `otl-daily-verify.timer`, `fleet-improvement-scan.timer`, `fleet-morning-gate.timer`, `go-models-watch.timer`, `arch-update.timer`, plus `drkonqi-coredump-cleanup.timer` (waiting) and `drkonqi-sentry-postman.timer` (inactive/dead). `openclaw-gateway-bee.service` itself: enabled and `active (running)` (see Gateway health).

## fallbackUsed / endpoint regression

- `fallbackUsed` (literal): **0 occurrences** in `openclaw.json` (`grep -n -i fallbackUsed` → none) and **0 occurrences** in `journalctl --user -u openclaw-gateway-bee.service --since '-2 hours'` (`grep -c fallbackUsed` → 0; `fallback_used` → 0). Journal lines do contain internal `fallback_prepare_harness` / `fallback_resolve_runtime` stage names (0 ms), but no `fallbackUsed` flag/event.
- Fallback chains are configured (table above) but there is no scoped evidence that a fallback was actually taken in the last 2 hours.
- **Endpoint regression observed — `llama-factory-dam` (http://127.0.0.1:8010/v1):** 15 `[provider-error] Model request failed` lines in the last 2 hours (`grep -c provider-error` → 15), all `provider=llama-factory-dam`, `sessionKey="unknown"`:
  - 13× `model=qwen4-35b-a3b-gsq-iq3xxs` (the `utilityModel` primary) — 00:06, 00:07, 00:53, 00:54, 01:02–01:14 CST journal times; one explicitly `code=500 type=server_error` at 00:54:21.
  - 2× `model=qwen4-35b-a3b-iq2` (the `subagents.model` / utility first fallback) at 00:07:11 and 00:08:01.
  - Related warnings in the same window: `llama-factory-dam` models emitted reasoning while configured `reasoning: false` (reasoning hidden) for both `qwen4-35b-a3b-gsq-iq3xxs` and `qwen4-35b-a3b-iq2`.
- No `[provider-error]` lines for `opencode-go-botspace`, `opencode-go-default`, `opencode-zen`, `typesafe`, or `strata-native-nest` in the last 2 hours.
- Gateway restart observed at 00:11:03 (new MainPID 1116700; previous workers at 23:38/23:53) with successful startup (`agentCount=7`, health 200 after). Cause of restart not determined within scope.

## GATED items (owner named)

1. **GATED — Hermes identity/provider/model/timer not found.** Scoped sources show only an A2A peer stub (`hermes` → `http://127.0.0.1:18789/a2a/v1`, env ref `A2A_HERMES_TO_BEE_TOKEN`); no agent entry, provider, model, systemd unit, or timer. Cannot confirm endpoint/key/provider drift because there is no observable Hermes runtime identity to drift from. **Owner: Mark (fleet operator)** — confirm expected Hermes unit name/host/provider+model, or confirm Hermes is intentionally peer-stub-only on bee.
2. **GATED — `llama-factory-dam` endpoint errors.** 15 provider failures in 2h against the utility/subagent lane (`qwen4-35b-a3b-gsq-iq3xxs` primary, `qwen4-35b-a3b-iq2` fallback), including one HTTP 500. Gateway/cloud lanes unaffected in-window. **Owner: Mark (fleet operator)** — confirm whether `http://127.0.0.1:8010/v1` backend is expected down/degraded or if utility/subagent routing should move.
3. **GATED — "six claws" vs 7 entries.** Config has 7 entries (`main`/BEE + 6). `raccoon` self-describes as "PROPOSED trial… Advisory only" with `send=[]`, yet carries the full standard cloud chain and is in global `agentToAgent.allow` but not in `subagents.allowAgents`; `sensitive` is local-only with no fallbacks and in neither allow-list. **Owner: Mark (fleet operator)** — confirm canonical claw roster (is `raccoon` in-scope live, is `main` counted) before treating count/allow-list divergence as drift.
4. **GATED — shared OpenCode key fingerprint across providers.** `opencode-go-default` and `opencode-zen` share fingerprint `69cc5578218d` (len 51) at different baseUrls (`/inference/go/v1` vs `/inference/v1`), while live claw primaries use `opencode-go-botspace` (`79e18703f240`). **Owner: Mark (fleet operator)** — confirm shared-key use is intentional; no claw chain observed routing to `opencode-zen`.

## Verification commands (re-run)

```bash
curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:18789/health   # expect 200
curl -s http://127.0.0.1:18789/health                                  # {"ok":true,"status":"live"}
systemctl --user is-active openclaw-gateway-bee.service                # expect active
systemctl --user list-timers --all --no-pager | grep -i hermes         # expect no lines (Hermes gated above)
```
