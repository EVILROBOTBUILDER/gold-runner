# C2/C3 triage — in-scope fixes vs named gates (2026-12-11)

## Fixed at root cause and re-proved
- OmO settings drift: repo canonical now botspace/muse-ember-1.1-free, favoriteModels absent; live synced byte-identical; `validate --check-live` PASS. Swan S1 receipt in decisions/.
- hy4-flash-free maxTokens 1048576 > contextWindow 1000000: set maxTokens=1000000; validator now errors on maxTokens>contextWindow.
- Duplicate chain refs: [native]/categories/quick GSQ duplicate removed; [opencode]/agents/oracle deepseek duplicate removed; validator now errors on duplicate chain refs.
- Stale ignored `omo.jsonc.bak-2026-12-11`: removed (routine cleanup, git history is source of truth); read-back confirmed absent.
- Swan check-in reported goal-status-unavailable: script read stale completed ulw-loop goals.json; repointed to active goal store + mass-ulw evidence; restarted, event rc=0 summary=goal=active...
- Baseline DAG failed twice with context-size errors on two probe nodes: retried with bounded output; report mislabeled 11550/8899: corrected via sdk.amend and re-synthesized; verified corrected matrix.
- GSQ smoke after all changes: HTTP 200, valid completion, 16 completion tokens (reasoning budget), usage total 39.

## Named gates (not fake blockers)
- Orphan auth key names inceptionlabs/typesafe: Swan S2 = Chair-gated credential cleanup, owner Chair/Mark, review date 2026-12-12. No key values read/printed, auth.json untouched.
- /otl-mame-rollback/ and /punchout-rollback/ 404: expected out-of-scope staging paths, owner Chair/deploy gate.
- Unreferenced model endpoint liveness / tools-only policy: GATED in baseline (no machine-consumable policy field; no paid probes per Chair).
- Hermes active custom base_url observed as /inference/go/openai/v1 with /inference/go/v1 fallback; health timer active. Endpoint left unchanged; no live-service restart without Chair window.
- Prior dam utility-lane provider-error cluster (13x GSQ, 07:02-07:07Z) ended with caller_signal_aborted; current health/models/smoke PASS, so monitor-only, no service action.

## Out of scope / paused
- NAS Phases 1-4, Strata utility wiring to claws/Hermes, OTL3D 24h soak, game work — all paused/gated per standing orders.

Verdict: no in-scope defect remains open or ungated.
