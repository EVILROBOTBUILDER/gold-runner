# OmO end-to-end proof — synthesis (orchestrator-executed; DAG synthesis node host-killed x2)

Generated: 2026-12-11T02:10:36Z
Ground truth: Chair Desktop screenshots (botspace Console ENABLED) + activity exports (botspace.json/default.json, 1000 items each, read-only aggregation).
Probes: senpi.md, gateway.md, pi.md, hermes.md (DAG nodes, read firsthand by orchestrator) + brain.md, zen.md (orchestrator-executed after node host failures x2).

## Master table (PASS = probe-observed, FAIL = probe-proven mismatch)

| Surface / function | Verdict | Basis (probe file) |
|---|---|---|
| senpi validator + child --list-models probe | PASS | senpi.md rows 1-2 (rerun rc0, stderr empty) |
| senpi chains resolve ([native]+[opencode], 0 dangling) | PASS | senpi.md rows 6-7 |
| senpi catalog ⊆ botspace ENABLED | FAIL | senpi.md row 3: gpt-6-luna cataloged-but-OFF (botspace+opencode) -> D1 |
| senpi catalog ⊇ botspace ENABLED | PASS | senpi.md row 4 (9/9) |
| senpi reasoning warnings post-flip | PASS | senpi.md row 8: 14 total, last 01:42:11Z pre-commit; 0 since a765e81 |
| senpi reasoning_details 400s | FAIL (upstream) | senpi.md row 9: 15 since flip, ALL savant -> D4 |
| savant child tool_choice | QUEUED upstream | senpi.md row 10: 0 since flip in logs; child deaths pre-flip proven |
| lookAt chain ⊆ enabled + enabled=true | PASS | senpi.md row 11; settings pin d77dfcf/a1609ac |
| compaction.model pin (ember) | PASS | senpi.md row 11 bonus; repo d77dfcf |
| gateway service/HTTP/chains/sensitive | PASS | gateway.md rows 1-9 |
| gateway baseUrls (zenfix live) | PASS | gateway.md rows 4-5,7 |
| gateway ctx coded == truth (spot) | PASS | gateway.md rows 10-12 (post-fix) |
| gateway go-default key == default-ws | PASS | gateway.md row 13 (post-fix) |
| gateway botspace disk catalog vs Console | FAIL | gateway.md row 15: missing haiku+savant, extra spark-1.2 (OFF) -> D2 |
| decision lane (typesafe/jev) | FAIL | gateway.md row 14: provider EMPTY, decisionModel dangling -> D3; zen.md: Console decision models OFF on Go; typesafe /models 403 exists |
| pi loader + post-fix rows (iq2 ctx, inkling caps) | PASS | pi.md rows 1-4 |
| pi botspace catalog ⊆ enabled | FAIL | pi.md row 5: gpt-6-luna present -> D1 (pi side) |
| pi iq4xs caps coherence | FAIL | pi.md §3: ctx 4096 < maxTokens 16384 -> D6 |
| pi loader-only surfaces (opencode-go/openrouter injected) | QUEUED | pi.md §2/§7.3: console extension injects; openrouter presence vs tools-only doctrine |
| hermes primary+fallback shape | PASS | hermes.md config table (single fallback block) |
| hermes base_url spellings | PASS | hermes.md: both /models 200 under primary key |
| hermes primary key workspace | FAIL | hermes.md: primary fp 69cc5578218d = DEFAULT-ws; SOUL/fleet ruling = botspace lane -> D4 |
| hermes monitor freshness | PASS | hermes.md freshness table (age ~6min at probe); brain.md latest ts |
| hermes SOUL body doctrine | FAIL (doc) | hermes.md: Strata-primary sections stale vs cloud-primary config -> D5 Chair |
| bench brain (guard/health/recall/stats) | PASS | brain.md: guard PASS, health 200x2, recall 200@39.3s/42, iq2 stats |
| embeddings (shim :8012) | PASS | zen.md: 200, dims=1024 |
| websearch gateway header behavior | PASS (gateway) / ddg-primary (client) | zen.md: 400 no-header / 200 with-header; todo6 verdict stands |
| zen hy4-flash-free lane | QUEUED | senpi.md: 429 FreeUsageLimitError 2026-12-10 (fallback-covered) |

## Defect list (probe-proven; ranked)
- D1 luna cataloged-but-OFF (senpi botspace+opencode, pi file+loader): remove entries (no chains reference it).
- D2 gateway botspace disk drift (missing haiku/savant, extra spark-1.2 OFF): align disk catalog to Console ENABLED.
- D3 decision dangling (typesafe empty + decisionModel refs): populate jev entry in typesafe provider.
- D4 hermes primary key workspace mismatch (default-ws vs botspace ruling): swap primary key to botspace fp 79e18703f240 (in-memory transfer; smoke).
- D5 SOUL.md stale doctrine sections: Chair charter call (do not auto-edit).
- D6 pi iq4xs maxTokens>ctx: set maxTokens=4096.
- D7 pi loader-injected openrouter/opencode-go surfaces: console-extension scope decision (Chair).
- D8 savant reasoning_details + child tool_choice: upstream senpi#3065/#69516 class; savant main-session-only until endpoint accepts child tool-calling.
- D9 hy4-flash-free zen 429 pool: fallback-covered; retest post-pool-reset.

## UNKNOWNs
- Typesafe decision runtime effect (plugin loads; decision calls not probed — payload shape unknown).
- Reasoning_details post-flip trajectory beyond snapshot window (live log growing during senpi probe).
- Deepseek child viability post-cfcf118 (untested by completion).
- Hermes fallback-key /models behavior (probes used primary key per scope).
