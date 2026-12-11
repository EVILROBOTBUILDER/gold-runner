# OmO config fix/re-probe record — 2026-12-11

Failing evidence: baseline omo-config.md rows 5, 10, 9, 18 (maxTokens>contextWindow; duplicate chain refs; settings drift; orphan auth key names).
Repo: /home/mark/projects/omo-harness-config. Live: ~/.omo/omo.jsonc, ~/.omo/agent/models.json, ~/.omo/agent/settings.json.

| Check | Before | After |
|---|---|---|
| hy4-flash-free maxTokens/contextWindow | 1048576 / 1000000 (invalid) | 1000000 / 1000000 (PASS) |
| [native]/categories/quick GSQ refs | 2 | 1 |
| [opencode]/agents/oracle deepseek fallbacks | 2 | 1 |
| settings live vs repo | drift (live botspace/hy4-flash + favoriteModels) | byte-identical, botspace/muse-ember-1.1-free |
| orphan auth key names | inceptionlabs, typesafe | kept, Chair-gated per Swan S2 |

Re-probe commands:
- cd /home/mark/projects/omo-harness-config && python3 validate-omo-config.py -> PASS with 1 expected warning
- cd /home/mark/projects/omo-harness-config && python3 validate-omo-config.py --check-live -> PASS with 1 expected warning
- cmp repo/live files -> identical (implied by --check-live bytes)
- config-reload.log: last reload_completed 2026-12-11T07:07:40Z; no validation_rejected in tail
