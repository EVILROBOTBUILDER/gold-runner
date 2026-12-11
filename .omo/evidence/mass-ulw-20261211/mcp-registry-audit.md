# MCP registry audit — 2026-12-11T09:10Z

| Source | Invocation | Observed | Verdict |
|---|---|---|---|
| OmO MCP | parse `/home/mark/.omo/agent/mcp.json` | 16 servers: xerj, concat, postgres, ssh, jev, strata-mcp-nest, opencode_console, exa, playwright, filesystem, git, github-official, sequential-thinking, context7, rea, hindsight-bench | PASS (tools available this session) |
| Claw gateway | `openclaw --profile bee mcp list` | 5 claw-managed servers: claw-cli, comfy, hugging-face, opencode-websearch, xerj | PASS (different seat scope, not drift) |
| OmO config surface | parse `/home/mark/.omo/omo.jsonc` for `mcp` | no top-level `mcp` block; OmO native registry lives in `agent/mcp.json` | PASS (clarifies older docs) |
| Postgres MCP source | read `mcpServers.postgres.args` | repointed to `dbhub.toml` per Swan M1=a; no stale path remains | PASS |

Gate: credential source rewiring touches secret handling; RULES §2 Chair-owned. Owner: Chair/Mark. Evidence: key-name-only scan found current fleet env files under `~/.config/fleet/rendered/` and `~/.config/fleet/` but did not identify an approved dbhub env contract; no secret values read or printed, no edit made.

No paid MCP calls; no key values in this report.

## Closure (M1=a)
- Stale OpenCode env wrapper removed from OmO MCP postgres config; exact dbhub TOML config verified; JSON parse PASS; no process orphan from the probe; no credential rotation. Owner/date for any future credential change remains Chair/Mark.

## Final MCP cleanup (09:20Z)
- Removed dead github-official, jev, and stale Hindsight auth header from OmO MCP after Swan G1=a and read-only checks. Remaining OmO servers: 13, all with resolvable commands/URLs; gateway claw MCP registry unchanged (5 servers).
- `mcp.json` JSON parse PASS; no removed-OpenCode paths; `validate-omo-config.py --check-live` PASS. No credential rotation.
