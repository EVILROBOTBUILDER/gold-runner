# Live child resolution proof (todo 18)

Config: re-spread applied and live (reload_completed 22:17:53Z, check-live PASS).
Prompt for every child: "Reply with exactly: CHILDOK".

| category | resolved model (from task record) | fallback used | duration | result | verdict |
|---|---|---|---|---|---|
| quick | opencode-go-botspace/beam-contributor | none (resolved == primary) | 54.32s | CHILDOK | PASS |
| deep-low | opencode-go-botspace/subq-savant-1.4-free | none | 44.27s | CHILDOK | PASS |
| explore (direct agent) | opencode-go-botspace/beam-contributor | none | 3.42s | CHILDOK | PASS |
| deep-high | opencode-go-default/subq-savant-1.4-free:high (mirror) | yes - botspace primary unavailable | 3m29s | ran; then provider 400 validation_error (input/3/output schema) | FAIL (provider); resolution proven |
| writing | opencode-go-botspace/muse-ember-1.1-free | none | earlier host errors; later attempt 3 | CHILDOK (st_01a26773) after the per-model protocol fix | PASS |
| visual-engineering | opencode-go-botspace/muse-ember-1.1-free | none | earlier 400 reasoning_details; later attempt 3 | CHILDOK (st_01a26774) after the per-model protocol fix | PASS |
| ultrabrain | opencode-go-botspace/subq-savant-1.4-free:max | none | attempt 3 | CHILDOK (st_01a26775) after the per-model protocol fix | PASS |

## Defects recorded

- D-1: task-host admission refuses new children intermittently (`engine_refused`, `host_busy: event loop not answering`), while other children run fine in the same window; `omo daemon gc` reaped 0; a later spawn was admitted. Not a model capability result.
- D-2 (FIXED 2026-12-11): cross-protocol history replay failed with `400 messages[2].reasoning_details: cannot preserve this message field across protocols`. Root cause: the Go endpoint serves different protocols per model (responses for ember/savant/spark, messages for haiku, chat-completions for the rest) while the catalog pinned everything to chat completions. Fix: per-model `api` set from the API's own `recommended_api` (13 entries in omo-harness-config); after the fix, writing, visual-engineering and ultrabrain all completed with CHILDOK on the same run.

Every resolved model equals the category's live chain primary (or the savant mirror); no fallback was used except the recorded deep-high mirror.
