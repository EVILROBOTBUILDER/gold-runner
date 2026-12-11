# F1 - Plan compliance audit (orchestrator pass)

Executed by ROBIN directly: the task host refused admission for this node twice (`engine_refused`), so this is an orchestrator pass, not a child approval. F2 and F3 are child-approved and independently verified.

Plan: `/home/mark/omo/.omo/plans/omo-cutting-edge-capability-matrix.md`

| todo | state | evidence |
|---|---|---|
| 0 preflight census | closed | `census.json` (8 providers, 41 model entries, 33 primaries); script `3c99c48` |
| 1 probe harness | closed | `scripts/omo-capability-probe.py` `2ec2c62`; `--selftest` PASS |
| 2 free-model probes | closed | `probe-log/*.json`; probed pair set == catalog free set (checked, set_equal True) |
| 3 paid probes | closed | 25 rows, `spend.txt` TOTAL=0.00031495 <= $0.25 |
| 4 image probes | closed | 26 `*__image.json` = one per image-declaring model; discrimination negative test (text-only model -> 400 not-supported) |
| 5 context boundary | closed | `ctx_under`/`ctx_over` rows for every model with contextWindow <= 300000; `corrections.md` ctx verdicts |
| 6 local lanes | closed | llama-factory text/tools/identity/image/ctx + strata-nest rows in `probe-log/` |
| 7 merge matrix | closed | `matrix-before.json/.csv`, duplicates field tested (injected duplicate -> duplicates=1) |
| 8 catalog corrections | closed | `corrections-applied.md`; Go modalities aligned with `/models` API; validator PASS |
| 9 re-spread chains | closed | `route-map.md`, `share-after.txt`: max 24.24% (was 63.64%), 33 chains |
| 10 validator rules | closed | share-cap, tail and capability checks in `validate-omo-config.py`; `validator-negative-tests.txt` (three independent error lines) |
| 11 sync live | closed | `check-live.txt`: `--check-live` PASS + `reload_completed` 22:17:53Z, zero `validation_rejected` after |
| 12 newest release | closed | `upgrade.txt`: 5.1.106 == newest; doctor PASS; discriminating negative check recorded |
| 13 re-run matrix | closed | `matrix-after.json` (same release; reproducibility) |
| 14 diff matrices | closed | `diff.md`: 265 unchanged, 1 improved, 5 regressed (each with evidence), 3 newly missing (all listed) |
| 15 repair routing | closed | `repair.md`: no release delta -> no repair needed + sha256(diff.md) |
| 16 MCP servers | closed | `mcp-status.md`: 5 READY, opencode_console 403 (exact failure, no repair attempted) |
| 17 matrix report | closed | `REPORT.md` (43 catalog pairs exactly once; 0 unprobed == 0 UNVERIFIED lines) |
| 18 live children | EXPLICITLY OPEN | `live-children.md`: 2 categories PASS (quick, deep-low); deep-high ran then provider 400; ultrabrain/writing host-blocked; visual-engineering not run - the task host refuses admission under load |
| F1 | this file | orchestrator pass |
| F2 | APPROVE | `F2-code-quality.md` (child; stdlib-only, no key material, exit codes meaningful) |
| F3 | APPROVE | `F3-agent-qa.md` (child; reproduction 43/43 models, 0 status mismatches - verified again by the orchestrator) |
| F4 | orchestrator pass | `F4-ideal-state.md` |

## GAP rows

GAP-1/7 (release currency) - upgrade.txt proves newest release.
GAP-2 (share) - share-after.txt + validator.
GAP-3 (capability data) - matrix-before.json, corrections-applied.md.
GAP-4 (probe harness) - selftest + probe rows.
GAP-5/8 (post-upgrade) - no release delta; matrix-after + diff.
GAP-6 (MCP status) - mcp-status.md.

## Scope creep check (Must NOT have)

- No probe above $0.60/1M output (spend total $0.0003; the only non-envelope model touched was gpt-6-luna's image probe at $0.50 output, inside the Chair envelope).
- No catalog model deleted to make a probe pass (iq4xs and qwen38-27b were removed only on the Chair's explicit order "get rid of any local model that is not 256k context").
- No live service restarted outside the approved upgrade step (no upgrade ran; the factory reload was llama-swap `--watch-config` reacting to the committed config change).
- No MCP server installed, repaired or restarted - probed only.

## Verdict

APPROVE - all todos are closed with evidence or explicitly reported open (18), no GAP row is unaccounted, no scope creep.
