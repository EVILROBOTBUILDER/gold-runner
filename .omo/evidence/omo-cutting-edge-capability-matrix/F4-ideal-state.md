# F4 - Ideal-state fidelity (orchestrator pass)

Executed by ROBIN directly: the task host refused admission for this node twice (`engine_refused`). Orchestrator pass, not a child approval.

| IS | claim | evidence | verdict |
|---|---|---|---|
| IS-1 | live child per category resolves to the planned model | `live-children.md`: quick -> beam, deep-low -> savant (both CHILDOK); deep-high/ultrabrain/writing resolved correctly but the host refused execution; visual-engineering not run | SHORTFALL - new defect row D-1 |
| IS-2 | share report <= 25% and the validator negative test | `share-after.txt` max 24.24%; `validator-negative-tests.txt` three independent violations rejected | PASS |
| IS-3 | validator PASS + --check-live PASS + corrections applied | `check-live.txt`, `corrections-applied.md` (Go modalities from the API), validator PASS | PASS |
| IS-4 | omo --version = 5.1.106 and omo doctor PASS | `upgrade.txt` (5.1.106 == newest; doctor PASS plugin/extension/lsp) | PASS |
| IS-5 | demotion recorded for every failing model | `repair.md`: no release delta, no repair needed; matrix regressions named in `diff.md` | PASS (no-op with evidence) |
| IS-6 | same matrix re-measured after the release step | `matrix-after.json` (same release; reproducibility run) | PASS |
| IS-7 | paid probe spend within the plan ceiling | `spend.txt` TOTAL=0.00031495 <= $0.25 | PASS |
| IS-8 | upgrade executed only through the approved installer with a manifest | `pre-install-manifest.txt`; no install ran because 5.1.106 is newest | PASS (no-op with evidence) |
| IS-9 | post-upgrade resolution check | F3 reproduction: 43/43 models equal, 0 status mismatches | PASS |

## New defect rows

- D-1: live child execution for deep-high, ultrabrain, writing and visual-engineering is not proven. Resolution records show the correct primary (or the savant mirror once), but the task host refused admission repeatedly (`engine_refused`, `host_busy`) and deep-high hit a provider 400 (`input/3/output` schema validation). Retry when the host is idle; this is harness admission, not a model capability result.

## Verdict

APPROVE with D-1 recorded - every IS row is either proven or carries a named, evidenced shortfall, and none was softened into a note.
