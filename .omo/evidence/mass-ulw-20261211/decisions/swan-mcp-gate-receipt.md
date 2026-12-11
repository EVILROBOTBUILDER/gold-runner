# Swan MCP gate decision receipt — 2026-12-11

Gateway proof: status=ok, summary=completed, provider=opencode-go-botspace, model=muse-ember-1.1-free, fallbackUsed=false. Source: `decisions/swan-mcp-gate.json`.

Verbatim:
M1: a — read-only verify first, repoint only to an exact-matching existing fleet env, no rotation
DONE

## Applied
- Read-only contract probe: `@bytebase/dbhub@2.1.0 --help` states config via `--config`, `--dsn`, `DSN`, or `.env` DSN. Probe process was killed after the check (0 remaining dbhub processes).
- Exact existing source found: `/home/mark/.config/fleet/dbhub.toml` mode 600, two sqlite sources (`opencode`, `magic-context`); `dbhub --config=...` initialized tool registry successfully. No credential values printed or rotated.
- Changed `/home/mark/.omo/agent/mcp.json` postgres server to `npx -y @bytebase/dbhub@2.1.0 --config=/home/mark/.config/fleet/dbhub.toml`; removed the stale `~/.config/opencode/mcp-secrets.env` bash wrapper. Backup: `~/.omo/agent/mcp.json.bak-20261211-mass-ulw`.
- Verification: `python3 -m json.tool mcp.json` exit 0; grep for `mcp-secrets.env` returns no matches. No live-service restart performed; new MCP launches use the corrected config.
