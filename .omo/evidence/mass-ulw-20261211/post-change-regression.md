# Post-change regression sweep — 2026-12-11

| Surface | Invocation | Observed | Verdict |
|---|---|---|---|
| OmO config parity | `python3 validate-omo-config.py --check-live` | PASS, 1 expected orphan-auth warning; live bytes == repo | PASS |
| Config reload | tail `~/.omo/agent/logs/config-reload.log` | change_detected 07:34Z and 07:55Z, reload_deferred while DAG children were considered active; no validation_rejected after 07:35Z; live content byte-identical to repo | PASS — reload_completed 2026-12-11T08:00:34Z durationMs=2673; no validation_rejected |
| Provider errors | scan `session.log` for provider_error after 07:35Z | 0 new errors after config sync; one 07:26Z context-overflow from a bounded DAG node, not a lane fault | PASS |
| Reflection | memory repo git log + log grep | `merge(reflection): step-count reflection-run-168` recent; observation file present; no new reflection failure in session.log | PASS |
| Usage keeper | `opencode-usage-keeper --digest` + systemctl | active; default fp 69cc5578, botspace fp 79e18703; 0 bad requests in 30d; monthly default 98% known, botspace 34% | PASS |
| Gateway | `curl :18789/health` + journal tail | 200 live; last provider-error cluster 06:46-06:47Z before config sync; no new after | PASS |
| Hindsight / XERJ | nest :8899 health + XERJ cluster | 200; XERJ green, unassigned 0 | PASS |
| dam / nest lanes | `/health` on :8010 and :11550 | 200 / 200 | PASS |

No new defect found. Watch for the final `reload_completed` event from the config-reload monitor.

## Continuity events
- 2026-12-11T07:54:31Z first 30-min audit heartbeat: gateway=200 dam=200 nest=200 web=200.
- Config-reload watcher logged `change_detected` at 07:55:23Z, `reload_requested` 07:56:34Z, and `reload_completed` 2026-12-11T08:00:34Z (durationMs=2673); no `validation_rejected` after 07:35Z.

## 08:26Z check
- Heartbeats: 2 (07:54, 08:24), all 200. Provider errors since 08:00Z: 0. Failed units: only `fleet-truth-hourly.service` and `hindsight-watch.service`, both red solely on Chair-gated `xerj-backup`; no new failure.

## 10:35Z journal check
- `journalctl --user -p err --since 2026-12-11T10:00:00`: no entries (0 errors). No new user-unit failure beyond the two Chair-gated watch units.

## 11:30Z checks
- `journalctl --user -p err --since 11:00`: no entries (0 errors).
- Swan 11:30:18 delivery OK via botspace muse-ember-1.1-free, fallbackUsed=false, goal=active heartbeats=8.
