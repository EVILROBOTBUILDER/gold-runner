# Swan GitHub MCP gate decision receipt — 2026-12-11

Gateway proof: status=ok, summary=completed, provider=opencode-go-botspace, model=muse-ember-1.1-free, fallbackUsed=false. Source: `decisions/swan-github-mcp-gate.json`.

Verbatim:
G1: a — gateway-scope GitHub MCP is already live; removing the dead OmO server avoids token duplication and the stale path.
DONE

## Applied
- Removed dead `github-official` server from `/home/mark/.omo/agent/mcp.json`; gateway-scope GitHub MCP remains live on OpenClaw claws.
- Also removed dead `jev` server (script `~/.config/opencode/mcp/jev.py` missing) and removed Hindsight MCP Authorization header (live endpoint returned 200 without auth).
- Verified: mcp.json parses, no `/home/mark/.config/opencode/` references remain, `validate-omo-config.py --check-live` PASS with only the known orphan-auth warning. Backup: `~/.omo/agent/mcp.json.bak-20261211-mass-ulw`. No secret values printed or rotated.
