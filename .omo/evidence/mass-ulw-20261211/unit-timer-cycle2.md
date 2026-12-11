# Unit/timer drift audit — 2026-12-11T08:34Z

| Surface | Invocation | Observed | Verdict |
|---|---|---|---|
| Heartbeats | `wc -l heartbeat.jsonl` | 2 events (07:54, 08:24), all 200 | PASS |
| Failed units | `systemctl --user --failed` | `fleet-truth-hourly.service`, `hindsight-watch.service` only | GATED (xerj-backup, Chair-owned) |
| Core services | `is-active` | llama-factory, openclaw-gateway-bee, opencode-usage-keeper, xerj all active | PASS |
| Nightshift | `is-enabled/is-active fleet-nightshift.timer` | disabled / inactive per Swan N1=a | PASS |
| Nest | `systemctl --user is-active` over ssh | strata-qwen4 active, hermes-health.timer active, hindsight-bench Up 3h | PASS |

No new failed unit, no restart, no timer change beyond the approved nightshift disable.
