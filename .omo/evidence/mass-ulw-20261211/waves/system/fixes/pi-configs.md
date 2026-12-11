# Pi Seat MCP Config Fix — Hindsight :8897 → :8899

**Date:** 2026-12-11
**Scope:** `/home/mark/projects/fleet-control/fleet/configs/pi-seat-mcp-standard.json` and `pi-seat-mcp-maintenance.json` (only these two files written).

## Exact edits (identical in both files)

| Field | Before | After |
|-------|--------|-------|
| `hindsight.env.HINDSIGHT_URL` | `http://192.168.1.100:8897` | `http://192.168.1.100:8899` |
| `hindsight.description` | `Fleet verified memory (nest :8897): recall claims, write a fact with its evidence (Jev-gated before it becomes recallable)` | `Fleet verified memory (nest :8899): recall claims, write a fact with its evidence (Jev-gated before it becomes recallable)` |

No other fields touched.

## Verification output

### JSON parse (`python3 -m json.tool`)

```
pi-seat-mcp-standard.json     → exit 0
pi-seat-mcp-maintenance.json  → exit 0
```

### `grep -nE '8897|8899'`

```
pi-seat-mcp-standard.json:
17:        "HINDSIGHT_URL": "http://192.168.1.100:8899"
21:      "description": "Fleet verified memory (nest :8899): recall claims, write a fact with its evidence (Jev-gated before it becomes recallable)"

pi-seat-mcp-maintenance.json:
25:        "HINDSIGHT_URL": "http://192.168.1.100:8899"
29:      "description": "Fleet verified memory (nest :8899): recall claims, write a fact with its evidence (Jev-gated before it becomes recallable)"
```

Zero `8897` matches in either file — no live claim of the retired bridge remains. Only `:8899` (live BEE-gateway bench) is present.

## Stop condition

Both files parse as JSON (exit 0), contain `:8899` URL and description, contain no `:8897` claim, and this report exists. ✅