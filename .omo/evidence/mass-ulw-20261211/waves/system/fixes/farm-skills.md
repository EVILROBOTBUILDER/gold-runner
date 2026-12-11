# Farm fleet skills — stale LIVE claim repairs

- Date (verification): 2026-12-11T01:50:07-06:00
- Scope (only these eight files edited under `/home/mark/.agents/skills/fleet/`):
  `photocraft-mcp/SKILL.md`, `fleet-web/SKILL.md`, `lane-completion-probe/SKILL.md`,
  `gpu-factory-llama-swap/SKILL.md`, `llama-factory/SKILL.md`, `fleet-map/SKILL.md`,
  `keymaster/SKILL.md`, `openclaw-fleet-health-check/SKILL.md`
- Truth applied (Chair decisions 2026-12-09/11):
  - OpenCode harness removed — its former config/secrets paths are RETIRED, never LIVE.
  - OmO config: `~/.omo/omo.jsonc`; keys: `~/.omo/agent/auth.json` (never print/commit).
  - Dam factory config: `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`
  - Hindsight: nest `:8899` (live); `:8897` retired.
  - mem0: decommissioned 2026-09-17.
  - OpenClaw release: discover dynamically — `ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1` (no hardcoded release id).
- `fleet-web` dead skill-name refs (`search`, `company-research`, `defuddle`, `research-engine`
  in Related Skills / §2) were NOT edited, per scope blind-spot instruction.

Note on authorship/timing: baseline reads at session start showed the stale lines under
"Before" below. During this session the files' mtimes advanced to 2026-12-11 01:49:35–01:49:42
(first seven; `fleet-map` further edited at 01:49:57 for the node-agent line) — i.e. a parallel
writer landed most of the same repairs mid-session; this session re-read, verified every
resulting line, directly edited `fleet-map/SKILL.md:80`, and re-ran verification. Final
file state is what is reported under "After".

## Edits (file:line before → after)

### photocraft-mcp/SKILL.md
- `:13` Before: `(OpenCode v2: mcp block in ~/.config/opencode/opencode.jsonc, which already carries hindsight/jev/searxng/prometheus/grafana servers)`
  After: `(OmO: mcp block in ~/.omo/omo.jsonc — the OpenCode harness was removed, Chair decisions 2026-12-09/11; do not treat its former config as live)`
- `:54-56` Before: `- **OpenCode v2** (LIVE, the place to wire it): ~/.config/opencode/opencode.jsonc → mcp block … Check first with grep -n photocraft ~/.config/opencode/opencode.jsonc`
  After (`:55-57`): `` `~/.omo/omo.jsonc` → mcp block … keys live in ~/.omo/agent/auth.json — never print/commit … grep -n photocraft ~/.omo/omo.jsonc ``, headed **OmO** (LIVE harness; OpenCode removed).
- Reference (~`:68`) Before: `Check the OpenCode mcp block before claiming MCP reachability.`
  After: `Check the OmO mcp block in ~/.omo/omo.jsonc before claiming MCP reachability.`

### fleet-web/SKILL.md
- `:3` Before: `description: "… OpenCode native websearch is the default, Exa MCP is the fallback. …"`
  After: `description: "… the native websearch tool is the default, Exa MCP is the fallback. …"`
- Mark note Before: `… no longer an MCP server in OpenCode or Pi …`
  After: `… no longer an MCP server in OmO or Pi …`
- `:15-18` Before: `## 1. Default: OpenCode native websearch / any online search need in OpenCode / The default provider is "opencode" (set in ~/.config/opencode/opencode.jsonc)`
  After: `## 1. Default: native websearch (OmO) / any online search need in OmO (OpenCode harness removed, Chair 2026-12-09/11; former config not live — OmO config ~/.omo/omo.jsonc, keys ~/.omo/agent/auth.json, never print/commit) / call the built-in websearch tool using the harness default provider.`
- Untouched per scope: dead skill-name refs (`search`/`company-research` §2 + Related Skills) and the historical 2026-11-23 Provenance quote.

### lane-completion-probe/SKILL.md
- `:38` Before: `K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # ~/.config/environment.d/llama-swap.conf`
  After: `K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # $LLAMA_SWAP_API_KEY from the environment (never print/commit); factory config: /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`
- `:52` Before: ``source `bots-fleet/configs/gpu-factory/llama-swap.yaml```
  After: ``source `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml` ``
- `:67` Before: `Endpoint + key live in the client config (~/.config/opencode/opencode.jsonc, providers.xiaomi.settings.baseURL …) … replaced by opencode.`
  After (`:67-69`): `Endpoint + key live in the client config (OmO: ~/.omo/omo.jsonc, … live in ~/.omo/agent/auth.json, never print/commit. The OpenCode harness was removed, Chair …`

### gpu-factory-llama-swap/SKILL.md
- `:24` Before: ``Authorization: Bearer $LLAMA_SWAP_API_KEY` (the key lives in ~/.config/environment.d/llama-swap.conf)``
  After (`:24`): `environment variable — never print/commit; OmO keys live in ~/.omo/agent/auth.json`).`
- `:26→27` Before: ``Canonical config: `~/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml` ``
  After: ``Canonical config: `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml` ``
- `:189→190` Before: `K=…   # key: ~/.config/environment.d/llama-swap.conf`
  After: `K=…   # key: $LLAMA_SWAP_API_KEY from the environment (never print/commit); factory config: /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`

### llama-factory/SKILL.md
- `:72` Before: `K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # ~/.config/environment.d/llama-swap.conf`
  After: `K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # $LLAMA_SWAP_API_KEY from the environment (never print/commit); factory config: /home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml`
- `:84`, `:255` Before: `GOLD=~/projects/fleet-control/bots-fleet/configs/gpu-factory`
  After: `GOLD=/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory`

### fleet-map/SKILL.md
- `:52` Before: `… the hindsight-bench MCP entry in OpenCode.`
  After: `… the hindsight-bench MCP entry in OmO (~/.omo/omo.jsonc). … (the old Jev-gated bridge :8897 stays retired)` — `:8899` LIVE claim retained (correct).
- `:97` Before: `| 8899 | hindsight-bench (LIVE TRIAL, wired: BEE plugin + OpenCode MCP; …)`
  After: `| 8899 | hindsight-bench (LIVE TRIAL, wired: BEE plugin + OmO MCP (~/.omo/omo.jsonc); …)`
- `:80` Before: `- opencode node-agent (pi swept 2026-10-16)`
  After: `- former opencode node-agent — RETIRED with the removed OpenCode harness (Chair 2026-12-09/11; pi swept 2026-10-16)` (direct edit this session)
- `:130` Before: `- **Coding harness = OpenCode v2** (opencode CLI 2.4.5); OpenClaw is the agent harness. …`
  After: `- **Coding harness = OmO** (config ~/.omo/omo.jsonc; keys live in ~/.omo/agent/auth.json — never print/commit); the OpenCode harness was removed (Chair decisions 2026-12-09/11) — do not use its former config as live, and never reinstall it. …`
- `:132` Before: `- **Model drift:** ~/.local/bin/opencode-model-drift-check + opencode-model-drift.timer (10 min) — a live model ≠ opencode.jsonc pin …`
  After: `- **Model drift:** the former OpenCode drift checker/timer is gone with the removed OpenCode harness (Chair decisions 2026-12-09/11) — a live model ≠ the pin in OmO config ~/.omo/omo.jsonc 404s every agent pinned to the stale id; check the OmO pin directly (keys in ~/.omo/agent/auth.json, never print/commit).`

### keymaster/SKILL.md
- `:23` Before: `3. **Values live only in the secret stores:** ~/.config/opencode/mcp-secrets.env (600), ~/.config/environment.d/harness-keys.conf, …`
  After (`:23-25`): ``3. **Values live only in the secret stores:** `~/.omo/agent/auth.json` (OmO keys — never print/commit; the OpenCode harness was removed, Chair decisions 2026-12-09/11, and its former mcp-secrets store is not live), `~/.config/environment.d/harness-keys.conf`, …``

### openclaw-fleet-health-check/SKILL.md
- `:8` Before: ``config `bots-fleet/configs/gpu-factory/llama-swap.yaml` ``
  After: ``config `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml` ``
- `:39` Before: ``live code is ~/.openclaw-bee-clean/git-install/releases/66f9d979…/openclaw``
  After: ``live code is the current release under ~/.openclaw-bee-clean/git-install/releases/ — discover it dynamically, never hardcode an id: `ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1` (i.e. `~/.openclaw-bee-clean/git-install/releases/$(ls -1 ~/.openclaw-bee-clean/git-install/releases | tail -1)/openclaw`)``
- Already correct, verified unchanged in substance: `:142` mem0 `(retired) (:8091, decommissioned 2026-09-17)`; `:143-147` old Jev-gated Hindsight bridge `:8897` REMOVED, `hindsight-openclaw` LIVE TRIAL on nest `:8899`; `:207-208` same `:8897` retired / `:8899` live table rows.

## Verification output

Baseline (session start, required-pattern grep) — 12 stale lines:

```
/home/mark/.agents/skills/fleet/photocraft-mcp/SKILL.md:13:(OpenCode v2: `mcp` block in `~/.config/opencode/opencode.jsonc`, which already carries
/home/mark/.agents/skills/fleet/photocraft-mcp/SKILL.md:54:- **OpenCode v2** (LIVE, the place to wire it): `~/.config/opencode/opencode.jsonc` → `mcp`
/home/mark/.agents/skills/fleet/photocraft-mcp/SKILL.md:56:  `grep -n photocraft ~/.config/opencode/opencode.jsonc` — if it is absent, PhotoCraft is
/home/mark/.agents/skills/fleet/fleet-web/SKILL.md:18:  `"opencode"` (set in `~/.config/opencode/opencode.jsonc`), using the default
/home/mark/.agents/skills/fleet/lane-completion-probe/SKILL.md:38:K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # ~/.config/environment.d/llama-swap.conf
/home/mark/.agents/skills/fleet/lane-completion-probe/SKILL.md:67:Endpoint + key live in the client config (`~/.config/opencode/opencode.jsonc`,
/home/mark/.agents/skills/fleet/gpu-factory-llama-swap/SKILL.md:24:  `~/.config/environment.d/llama-swap.conf`). **A bare `curl :8010/v1/models` is
/home/mark/.agents/skills/fleet/gpu-factory-llama-swap/SKILL.md:189:K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # key: ~/.config/environment.d/llama-swap.conf
/home/mark/.agents/skills/fleet/llama-factory/SKILL.md:72:K="Authorization: Bearer $LLAMA_SWAP_API_KEY"   # ~/.config/environment.d/llama-swap.conf
/home/mark/.agents/skills/fleet/fleet-map/SKILL.md:132:- **Model drift:** `~/.local/bin/opencode-model-drift-check` + `opencode-model-drift.timer` (10 min) — a live model ≠ `opencode.jsonc` pin 404s every agent pinned to the stale id; drift shows as a failed unit.
/home/mark/.agents/skills/fleet/keymaster/SKILL.md:23:3. **Values live only in the secret stores:** `~/.config/opencode/mcp-secrets.env`
/home/mark/.agents/skills/fleet/openclaw-fleet-health-check/SKILL.md:39:  `~/.openclaw-bee-clean/git-install/releases/66f9d979…/openclaw`, `~/openclaw-2f47962` is kept as
```

After (2026-12-11T01:50:07-06:00); exact remaining lines: **none** —
grep exits 1 (no matches) in both forms:

```
exact task cmd:
exit:1
-E alternation version:
exit:1
broader -E:
exit:1
```

Commands run:

```bash
grep -RIn '~/.config/opencode/opencode.jsonc|~/.config/environment.d/llama-swap.conf|~/.local/bin/opencode-model-drift-check|~/.config/opencode/mcp-secrets.env|git-install/releases/66f9d979' \
  /home/mark/.agents/skills/fleet/photocraft-mcp/SKILL.md \
  /home/mark/.agents/skills/fleet/fleet-web/SKILL.md \
  /home/mark/.agents/skills/fleet/lane-completion-probe/SKILL.md \
  /home/mark/.agents/skills/fleet/gpu-factory-llama-swap/SKILL.md \
  /home/mark/.agents/skills/fleet/llama-factory/SKILL.md \
  /home/mark/.agents/skills/fleet/fleet-map/SKILL.md \
  /home/mark/.agents/skills/fleet/keymaster/SKILL.md \
  /home/mark/.agents/skills/fleet/openclaw-fleet-health-check/SKILL.md
# (GNU BRE treats bare | literally, so the alternation form was also run with -E; both: no matches)
grep -RInE 'opencode\.jsonc|mcp-secrets\.env|llama-swap\.conf|model-drift-check|Coding harness = OpenCode|OpenCode v2.*LIVE' <same eight files>
# broader -E: exit:1 (no matches)
```

No stale path is asserted live in any of the eight files. Historical mentions retained
(word "opencode" in provider/model ids such as `opencode-go-*`, the 2026-11-23 provenance
quote in fleet-web, and RETIRED notes) do not assert the removed harness/config as live.
