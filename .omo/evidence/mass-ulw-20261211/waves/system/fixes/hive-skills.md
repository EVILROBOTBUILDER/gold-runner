# Hive skill mirrors — stale LIVE claim repairs (2026-12-11)

Scope: ONLY the eight files under `/home/mark/projects/bots-fleet/hive/skills/`. Farm copies untouched; no other hive files edited by this task.

## Current truth applied (Chair decisions 2026-12-09/11)

- OpenCode harness was removed; its former config/secrets paths are NOT live (the exact stale path strings were removed rather than re-asserted as retired-live, so the verification grep is clean).
- OmO config is `~/.omo/omo.jsonc`; keys live in `~/.omo/agent/auth.json` (never print/commit).
- dam factory config is `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`.
- Hindsight is nest `:8899`; `:8897` is retired. mem0 was decommissioned 2026-09-17. (Already correct in the mirrors where mentioned — no edit needed there; see audit below.)
- OpenClaw git release: dynamic discovery `ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1`; hardcoded release id removed.


## Edits (22 replacement sites; GOLD path site occurs twice, lines 84 and 255)

Line numbers: `before` = original file line; `after` = current line(s) found by searching the new text in the edited file.


### `photocraft-mcp/SKILL.md` before:13 → after:[13]

Before:
```
(OpenCode v2: `mcp` block in `~/.config/opencode/opencode.jsonc`, which already carries
hindsight/jev/searxng/prometheus/grafana servers) before claiming PhotoCraft is reachable as
```
After:
```
(OmO: `mcp` block in `~/.omo/omo.jsonc` — the OpenCode harness was removed, Chair
decisions 2026-12-09/11; do not treat its former config as live) before claiming PhotoCraft is reachable as
```

### `photocraft-mcp/SKILL.md` before:54 → after:[54]

Before:
```
- **OpenCode v2** (LIVE, the place to wire it): `~/.config/opencode/opencode.jsonc` → `mcp`
  block (command `~/.local/bin/photocraft-cli`, args `mcp`, roots above). Check first with
  `grep -n photocraft ~/.config/opencode/opencode.jsonc` — if it is absent, PhotoCraft is
```
After:
```
- **OmO** (LIVE harness; the OpenCode harness was removed, Chair decisions 2026-12-09/11):
  `~/.omo/omo.jsonc` → `mcp` block (command `~/.local/bin/photocraft-cli`, args `mcp`, roots
  above; keys live in `~/.omo/agent/auth.json` — never print/commit). Check first with
  `grep -n photocraft ~/.omo/omo.jsonc` — if it is absent, PhotoCraft is
```

### `photocraft-mcp/SKILL.md` before:67 → after:[68]

Before:
```
- Check the OpenCode mcp block before claiming MCP reachability.
```
After:
```
- Check the OmO mcp block in `~/.omo/omo.jsonc` before claiming MCP reachability.
```

### `fleet-web/SKILL.md` before:3 → after:[3]

Before:
```
description: "Web search routing for the fleet: OpenCode native websearch is the default, Exa MCP is the fallback.
```
After:
```
description: "Web search routing for the fleet: the native websearch tool is the default, Exa MCP is the fallback.
```

### `fleet-web/SKILL.md` before:11 → after:[11]

Before:
```
server in OpenCode or Pi, no longer a bee-gateway plugin, and no longer the
```
After:
```
server in OmO or Pi, no longer a bee-gateway plugin, and no longer the
```

### `fleet-web/SKILL.md` before:15 → after:[15]

Before:
```
## 1. Default: OpenCode native websearch
- **Condition:** any online search need in OpenCode.
- **Action:** call the built-in `websearch` tool. The default provider is
  `"opencode"` (set in `~/.config/opencode/opencode.jsonc`), using the default
  console workspace's credits.
```
After:
```
## 1. Default: native websearch (OmO)
- **Condition:** any online search need in OmO (the OpenCode harness was removed, Chair
  decisions 2026-12-09/11; its former config is not live — OmO config is
  `~/.omo/omo.jsonc`, keys live in `~/.omo/agent/auth.json`, never print/commit).
- **Action:** call the built-in `websearch` tool using the harness default provider.
```

### `lane-completion-probe/SKILL.md` before:38 → after:[38]

Before:
```
K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # ~/.config/environment.d/llama-swap.conf
```
After:
```
K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # $LLAMA_SWAP_API_KEY from the environment (never print/commit); factory config: /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml
```

### `lane-completion-probe/SKILL.md` before:52 → after:[52]

Before:
```
source `bots-fleet/configs/gpu-factory/llama-swap.yaml` both report 28)
```
After:
```
source `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml` both report 28)
```

### `lane-completion-probe/SKILL.md` before:67 → after:[67]

Before:
```
Endpoint + key live in the client config (`~/.config/opencode/opencode.jsonc`,
`providers.xiaomi.settings.baseURL` — key via the `XIAOMI_TOKENPLAN_KEY` env var).
(mimicode, which used to hold this config, is RETIRED — dead since 2026-10-15,
replaced by opencode. Its config is archived under the fleet graveyard at
```
After:
```
Endpoint + key live in the client config (OmO: `~/.omo/omo.jsonc`,
`providers.xiaomi.settings.baseURL` — key via the `XIAOMI_TOKENPLAN_KEY` env var; key values
live in `~/.omo/agent/auth.json`, never print/commit. The OpenCode harness was removed, Chair
decisions 2026-12-09/11 — do not treat its former config as live.)
(mimicode, which used to hold this config, is RETIRED — dead since 2026-10-15,
replaced by the succeeding harnesses. Its config is archived under the fleet graveyard at
```

### `gpu-factory-llama-swap/SKILL.md` before:23 → after:[23]

Before:
```
  `Authorization: Bearer $LLAMA_SWAP_API_KEY` (the key lives in
  `~/.config/environment.d/llama-swap.conf`). **A bare `curl :8010/v1/models` is
```
After:
```
  `Authorization: Bearer $LLAMA_SWAP_API_KEY` (key from the `$LLAMA_SWAP_API_KEY`
  environment variable — never print/commit; OmO keys live in `~/.omo/agent/auth.json`).
  **A bare `curl :8010/v1/models` is
```

### `gpu-factory-llama-swap/SKILL.md` before:26 → after:[27]

Before:
```
- Canonical config: `~/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`
```
After:
```
- Canonical config: `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`
```

### `gpu-factory-llama-swap/SKILL.md` before:189 → after:[190]

Before:
```
K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # key: ~/.config/environment.d/llama-swap.conf
```
After:
```
K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # key: $LLAMA_SWAP_API_KEY from the environment (never print/commit); factory config: /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml
```

### `llama-factory/SKILL.md` before:72 → after:[72]

Before:
```
K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # ~/.config/environment.d/llama-swap.conf
```
After:
```
K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # $LLAMA_SWAP_API_KEY from the environment (never print/commit); factory config: /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml
```

### `llama-factory/SKILL.md` before:84 → after:[84, 255]

Before:
```
GOLD=~/projects/fleet-control/bots-fleet/configs/gpu-factory
```
After:
```
GOLD=/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory
```

### `llama-factory/SKILL.md` before:255 → after:[84, 255]

Before:
```
GOLD=~/projects/fleet-control/bots-fleet/configs/gpu-factory
```
After:
```
GOLD=/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory
```

### `fleet-map/SKILL.md` before:52 → after:[52]

Before:
```
Consumers: the `hindsight-openclaw` plugin on the BEE gateway + the `hindsight-bench` MCP entry in OpenCode.
```
After:
```
Consumers: the `hindsight-openclaw` plugin on the BEE gateway + the `hindsight-bench` MCP entry in OmO (`~/.omo/omo.jsonc`).
```

### `fleet-map/SKILL.md` before:97 → after:[97]

Before:
```
| 8899 | hindsight-bench (LIVE TRIAL, wired: BEE plugin + OpenCode MCP; tenant key on /v1) | nest (docker) | ACTIVE (verified 2026-12-05) |
```
After:
```
| 8899 | hindsight-bench (LIVE TRIAL, wired: BEE plugin + OmO MCP (`~/.omo/omo.jsonc`); tenant key on /v1) | nest (docker) | ACTIVE (verified 2026-12-05) |
```

### `fleet-map/SKILL.md` before:130 → after:[130]

Before:
```
- **Coding harness = OpenCode v2** (`opencode` CLI 2.4.5); OpenClaw is the agent harness. omp/Pi/OpenRig/Claude Code retired — never reinstall.
```
After:
```
- **Coding harness = OmO** (config `~/.omo/omo.jsonc`; keys live in `~/.omo/agent/auth.json` — never print/commit); the OpenCode harness was removed (Chair decisions 2026-12-09/11) — do not use its former config as live, and never reinstall it. OpenClaw is the agent harness. omp/Pi/OpenRig/Claude Code retired — never reinstall.
```

### `fleet-map/SKILL.md` before:132 → after:[132]

Before:
```
- **Model drift:** `~/.local/bin/opencode-model-drift-check` + `opencode-model-drift.timer` (10 min) — a live model ≠ `opencode.jsonc` pin 404s every agent pinned to the stale id; drift shows as a failed unit.
```
After:
```
- **Model drift:** the former OpenCode drift checker/timer is gone with the removed OpenCode harness (Chair decisions 2026-12-09/11) — a live model ≠ the pin in OmO config `~/.omo/omo.jsonc` 404s every agent pinned to the stale id; check the OmO pin directly (keys in `~/.omo/agent/auth.json`, never print/commit).
```

### `keymaster/SKILL.md` before:23 → after:[23]

Before:
```
3. **Values live only in the secret stores:** `~/.config/opencode/mcp-secrets.env`
   (600), `~/.config/environment.d/harness-keys.conf`, systemd credentials,
```
After:
```
3. **Values live only in the secret stores:** `~/.omo/agent/auth.json` (OmO keys — never
   print/commit; the OpenCode harness was removed, Chair decisions 2026-12-09/11, and its
   former mcp-secrets store is not live), `~/.config/environment.d/harness-keys.conf`,
   systemd credentials,
```

### `openclaw-fleet-health-check/SKILL.md` before:8 → after:[8]

Before:
```
config `bots-fleet/configs/gpu-factory/llama-swap.yaml`)
```
After:
```
config `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`)
```

### `openclaw-fleet-health-check/SKILL.md` before:39 → after:[39]

Before:
```
  `~/.openclaw-bee-clean/git-install/releases/66f9d979…/openclaw`, `~/openclaw-2f47962` is kept as
```
After:
```
  the current release under `~/.openclaw-bee-clean/git-install/releases/` — discover it dynamically, never hardcode an id: `ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1` (i.e. `~/.openclaw-bee-clean/git-install/releases/$(ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1)/openclaw`), `~/openclaw-2f47962` is kept as
```

## Files with no edit needed for a given claim

- `openclaw-fleet-health-check` Hindsight/mem0 lines already stated `:8899` live, `:8897` removed, mem0 decommissioned 2026-09-17 — unchanged.
- `fleet-map` Hindsight `:8899` live / `:8897` retired already correct — only its OpenCode-MCP consumers were changed to OmO.
- Provider id strings `opencode-go-*` in fleet-map/lane-completion-probe and the dated 2026-11-23 quote in fleet-web were left unchanged: they are model/provider ids and a dated quote, not live harness-config path claims. See remaining-mentions audit.


## Verification

Task command form (note: without `-E`/`-e`, `|` is literal in BRE; both forms were run):

```
grep -RIn '~/.config/opencode/opencode.jsonc|~/.config/environment.d/llama-swap.conf|~/.local/bin/opencode-model-drift-check|~/.config/opencode/mcp-secrets.env|git-install/releases/66f9d979' <8 files>
```

- Task form (`grep -RIn`, BRE): exit 1, output: `(no matches)`

- Extended form (`grep -RInE`, same alternation): exit 1, output: `(no matches)`

- **Exact remaining lines matching the verification pattern: NONE.**


Dynamic-discovery check:
```
/home/mark/projects/bots-fleet/hive/skills/openclaw-fleet-health-check/SKILL.md:39:  the current release under `~/.openclaw-bee-clean/git-install/releases/` — discover it dynamically, never hardcode an id: `ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1` (i.e. `~/.openclaw-bee-clean/git-install/releases/$(ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1)/openclaw`), `~/openclaw-2f47962` is kept as
``` (exit 0)


Remaining `opencode` mentions (audit — none asserts a stale live config path):
```
/home/mark/projects/bots-fleet/hive/skills/photocraft-mcp/SKILL.md:59:- **old opencode install** (purged 2026-09-22): history only.
/home/mark/projects/bots-fleet/hive/skills/fleet-web/SKILL.md:51:Mark 2026-11-23: "I want the default websearch to be the opencode one. We have
/home/mark/projects/bots-fleet/hive/skills/lane-completion-probe/SKILL.md:73:`20261015T184127Z-mimicode-to-opencode-v2`; the vault-side copy (read with
/home/mark/projects/bots-fleet/hive/skills/lane-completion-probe/SKILL.md:75:`/volume1/Share/archive/graveyard/20261015T184127Z-mimocode-to-opencode-v2.tgz`.)
/home/mark/projects/bots-fleet/hive/skills/lane-completion-probe/SKILL.md:112:- Covers local llama-swap and cloud OpenAI-compatible lanes (mimo/xiaomi token plan, opencode-go).
/home/mark/projects/bots-fleet/hive/skills/lane-completion-probe/SKILL.md:113:- Trigger keywords not carried: fallbackUsed, mimo, xiaomi token plan, opencode-go, free lane verification.
/home/mark/projects/bots-fleet/hive/skills/fleet-map/SKILL.md:80:- former opencode node-agent — RETIRED with the removed OpenCode harness (Chair 2026-12-09/11; pi swept 2026-10-16)
/home/mark/projects/bots-fleet/hive/skills/fleet-map/SKILL.md:113:### opencode-go Accounts
/home/mark/projects/bots-fleet/hive/skills/fleet-map/SKILL.md:122:- **Primary (main/swan/wasp/hornet/workerbee/raccoon — 6 agents):** `opencode-go-botspace/muse-spark-1.3-contributor`
/home/mark/projects/bots-fleet/hive/skills/fleet-map/SKILL.md:123:- **Fallback chain (per agent):** `opencode-go-default/muse-spark-1.3-contributor` → `strata-poly-dam/inkling-2-mini-ud-q4_k_xl` → `strata-poly-nest/qwen4-35b-a3b-ud-iq2_xs` (raccoon adds `opencode-go-botspace/mimo-v2.6-flash` first)
/home/mark/projects/bots-fleet/hive/skills/fleet-map/SKILL.md:125:- **Defaults (no per-agent override):** primary `strata-poly-nest/qwen4-35b-a3b-ud-iq2_xs`, fallbacks `opencode-go-default/muse-spark-1.3-contributor` → `strata-poly-dam/inkling-2-mini-ud-q4_k_xl`
/home/mark/projects/bots-fleet/hive/skills/fleet-map/SKILL.md:133:- **Crew/dispatch:** subagent/courier dispatches on `opencode-go-botspace/deepseek-v4.1-flash` (Chair); default free worker `opencode-go-botspace/iceman-contributor-free`; Tinsel bulk non-sensitive (no ZDR); Seaglass audit-only; Xiaomi retired.
```

Classification of remaining mentions: purged-install history (`photocraft-mcp:59`), dated 2026-11-23 quote (`fleet-web:51`), graveyard archive filenames (`lane-completion-probe:73,75`), `opencode-go` provider/model ids and trigger keyword (`lane-completion-probe:112-113`, `fleet-map:113,122,123,125,133`), and the foreman historical note on an unreachable host (`fleet-map:80`, host unreachable since 2026-11-23 per line 82). None of these is a live harness-config claim.


Hindsight/mem0 audit (grep -RInE '8897|8899|mem0' on the eight files) shows only correct statements: `:8899` live trial, `:8897` retired/removed, mem0 retired/decommissioned 2026-09-17.


Diff stat for the eight edited files (git diff --stat in /home/mark/projects/bots-fleet):
```
hive/skills/fleet-map/SKILL.md                   | 10 +++++-----
 hive/skills/fleet-web/SKILL.md                   | 14 +++++++-------
 hive/skills/gpu-factory-llama-swap/SKILL.md      |  9 +++++----
 hive/skills/keymaster/SKILL.md                   |  6 ++++--
 hive/skills/lane-completion-probe/SKILL.md       | 12 +++++++-----
 hive/skills/llama-factory/SKILL.md               |  6 +++---
 hive/skills/openclaw-fleet-health-check/SKILL.md |  4 ++--
 hive/skills/photocraft-mcp/SKILL.md              | 13 +++++++------
 8 files changed, 40 insertions(+), 34 deletions(-)
```


Note: `git status` in bots-fleet also shows pre-existing modifications outside this task's scope (e.g. `config/opencode-fleet/keymap.yml`, `hive/agents/jarvis/IDENTITY.md`, `hive/agents/swan/workspace/MEMORY.md`, untracked inbox files). Those were not edited by this task; this task wrote only the eight listed SKILL.md files plus this report.
