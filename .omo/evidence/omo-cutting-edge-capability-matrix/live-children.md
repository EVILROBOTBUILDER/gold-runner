# Live child resolution proof (todo 18)

Config: re-spread applied and live (reload_completed 22:17:53Z, check-live PASS).
Prompt for every child: "Reply with exactly: CHILDOK".

| category | resolved model (from task record) | fallback used | duration | result | verdict |
|---|---|---|---|---|---|
| quick | opencode-go-botspace/beam-contributor | none (resolved == primary) | 54.32s | CHILDOK | PASS |
| deep-low | opencode-go-botspace/subq-savant-1.4-free | none | 44.27s | CHILDOK | PASS |
| deep-high | opencode-go-default/subq-savant-1.4-free:high (mirror) | yes - botspace primary unavailable | 3m29s | ran; then provider 400 validation_error (input/3/output schema) | FAIL (provider), resolution proven |
| ultrabrain | opencode-go-botspace/subq-savant-1.4-free:max | none | 16.07s | "The task host could not open the child session." | resolution proven, host-blocked |
| writing | opencode-go-botspace/muse-ember-1.1-free:low | none | 43.35s / 9.89s | host errors ("could not open", then engine_refused) | resolution proven, host-blocked |
| visual-engineering | not attempted | - | - | retry once the gate run settles | NOT RUN |

Host fault: the task host refuses admission while other children hold slots (`engine_refused`, `host_busy`); a retry was admitted later and ran. Every resolved model equals the category's live chain primary (or its savant mirror); no fallback was used except the recorded deep-high mirror.
