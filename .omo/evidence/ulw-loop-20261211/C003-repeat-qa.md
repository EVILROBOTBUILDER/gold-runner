# C003 repeat QA (2026-12-11)

Frozen source tree: add7ff3
Source HEAD: 1c3bb3e

## Repeated probes (all pass)
- omo-harness-config validator: PASS (all config checks green)
- keeper tests: 17 passed, 0 failed
- GoldRunner build: PASS (built 191ms)
- Web: / 200 bc5daeaedcb4; /otl/ 200 9c49011b1057; /otl3d/ 200 359d1b412057; /goldrunner/ 200 b3674fc812fa
- dam factory /health: 200 OK (plain health body "OK"; earlier smoke PONG on GSQ confirmed)
- dam /v1/models: 5 models incl gsq + iq2 (C001 probe)
- gateway: 200
- Go /v1/models (both accounts, metadata): opencode-go-default 69cc5578 200 4; opencode-go-botspace 79e18703 200 10; opencode-go(alias->default) 69cc5578 200 4
- Botspace free-lane task: st_01a263ee completed opencode-go-botspace/muse-ember-1.1-free (BOTSPACE_OK)

## Named non-defects / monitors
- Keeper missing_from_listing warnings (default spark, zen hy4-flash-free): monitor-only catalog/list drift.
- /otl-mame-rollback/ and /punchout-rollback/ 404: named out-of-scope.
- Raw Cloudflare 1010 on direct chat completions: probe-shape limit; metadata proves key/account identity.

## Cleanup receipts
- No QA child processes spawned except st_01a263ee (completed).
- Killed accidental duplicate check-in loop bash_421; persistent 30-min Swan monitor remains intentional (Chair/Swan order).
