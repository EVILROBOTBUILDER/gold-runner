# OmO harness defects — disposition 2026-12-11

Source spec: `/home/mark/Desktop/omo-harness-defect-spec-2026-12-11.md`
(sha256 d56a08f4d8cea1dcf94586918b804f2dc8a0a2817c711147d5c411233f4288c6,
RACCOON read-only sweep). Dispositions below are ROBIN's, each with its own
evidence. Config changes are repo-first in `~/projects/omo-harness-config`
(commits `87956de`, `acdaa4d`, `14cf95d`) and synced to `~/.omo`.

| ID | Verdict | Action taken | Evidence |
|----|---------|--------------|----------|
| D01 | CONFIRMED, cause corrected by probe | GSQ keeps 128K in the catalog; quick leads with ember | Measured: one 144009-token request returns 400 exceed_context_size_error with n_ctx=131072; two concurrent 84K-token requests BOTH return 200, so slots are independent and the earlier 'shared unified KV' explanation was wrong (corrected in docs/2026-12-11-defect-analysis.md). Real cause: a 60559-token child baseline plus weak compaction pushes a single request past 131072. |
| D02 | CONFIRMED stale-session | Source chain already clean; new spawns carry no self-reference | `grep` on source after edits: GSQ appears only as its own model entry and as a rung, never as a fallback of itself; validator PASS. Deferred reload is D10. |
| D03 | FIXED (config) | `subq-savant-1.4-free` removed from **every** `fallback_models` tail; remains a cold-start primary only | `omo.jsonc` diff: 12 savant fallback refs removed. Savant still primary for two agent chains. |
| D04 | FIXED (config) | `muse-spark-1.3-contributor` removed from every `fallback_models` tail | Same diff: 10 spark fallback refs removed; spark remains primary for oracle/momus and a second rung inside plan-consultant/reviewer (agent chains, not mid-session takeover tails). |
| D05 | FIXED (state) | Purged 6 dead `modelThinkingLevels` entries (`opencode-go/minimax-m3`, `opencode/subq-savant-1.4-free`, `opencode/tidepool-alpha-free`, `opencode/gpt-6-luna`, `opencode-go/mimo-v2.6-flash`, `opencode-go/muse-ember-1.1-free`) | `/home/mark/.omo/agent/state.json.bak-20261211-stalepurge`; 8 entries remain, all catalog-resolvable. Legacy `opencode-go` provider kept where its ids are valid (`iceman-contributor-free` resolves). |
| D06 | OPEN — factory gate | Not changed: requires a llama-server restart | `ps` proof the resident GSQ runs `--spec-type draft-mtp --parallel 4`; iq2 crash reports are from the 02:34–04:51 window before the GSQ flip (`ttl 0`). Image-bearing sessions cannot be blocked at router level today (no per-route modality gate). |
| D07 | OPEN — documented | `opencode/hy4-flash-free` left in place as the last rung | Its 429 carried `retryAfterMs≈19.6h`; it is last in every chain it appears in, so the waste is one hop when all above fail. Dropping it would remove the free emergency rung the Chair routes by name. |
| D08 | FIXED (config, proven) | All six `npx` MCP servers now set `npm_config_cache=/home/mark/.omo/agent/cache/npm`; `agent/mcp.json` is versioned; validator now fails any npx server without it | Probe: `npx -y @modelcontextprotocol/server-sequential-thinking@2.2.0` with that env returns a valid `initialize` response, stderr empty; no EROFS. |
| D09 | NO KNOB — mitigated | rea exposes no TTL env (`grep` of `rea-agents` for `REA_*TTL*` = none); mcp logs rotate at 1 MB, so churn is bounded | Removed the dead `github-official` log pair; the running broker recreated a small `github-official.log` afterwards (1.8 KB), so the removal is cosmetic, not permanent. |
| D10 | CONFIRMED, observed live | Reproduced: `change_detected … "deferred":true` for `models.json` + `omo.jsonc` at 17:28Z while children ran | Reload happens on idle; the repo remains the detail source (validator is the parse oracle). No upstream fix available locally. |
| D11 | OPEN — Chair gate | Orphan auth entries `inceptionlabs`, `typesafe` untouched | Validator warning only; values never read or printed. |
| D12 | CONFIRMED and FIXED (routing) | `strata-nest/qwen4-35b-a3b-compact` removed from all dam chains | nest `ss -tlnp`: Strata binds **127.0.0.1:11550 only**, so dam gets curl exit 7. The lane is healthy on nest (`{"status":"ok",…262144}`) — reachable from dam only through a tunnel or a non-loopback bind. Removing the always-failing rung also removes a wasted hop. |
| D13 | RESOLVED — process gone | No spinning RPC host remains; current hosts idle | `ps`: the 86% CPU PID 1893644 no longer exists; live RPC hosts 0.2% and 0.0%. Main `omo` PID 214469 shows 20.6% lifetime average over 21h — watch item, not a spin. |
| D14 | DOWNGRADED to watch | mcp logs already rotate at 1 MB (`.log` + `.log.1`); logs total 14 MB | `du`: logs 14M, sessions 174M, memory 434M; `/home` has 2.2T free. Removed the dead github-official log pair. |
| D15 | OPEN — owned by fleet lanes | Not touched by this pass | `fleet-morning-gate`, `fleet-truth-hourly`, `hindsight-watch` remain red on the named gates (`xerj-backup`, Chair-gated). |
| D16 | FIXED (docs) | README already states “OpenRouter entries: tools-only, free-only”; added the `agent/mcp.json` row and the npx cache rule | README section “Rules”. |
| D17 | INFO — no action | Compaction works; failures tracked under D01 | — |

## New finding — D18 (HIGH): ~60K token child baseline

`provider_error` text, session `01a26626`: *“the conversation is estimated at
60559 of 65536 tokens, leaving fewer than 1024 tokens for a response.”* That is
a fresh child whose user prompt is nine words long. Every spawned worker
therefore spends ~60K of its window before doing any work, which:

- halves the usable window on 128K local models,
- makes two concurrent local children overflow a single 131072-token KV,
- explains the “GSQ is unreliable” symptom without any model fault.

The projection is dominated by the ROBIN memory blocks (`system/` ≈ 24K tokens)
plus tool schemas and instruction files. Trimming the memory projection is the
highest-leverage next fix and is queued as its own task.

## Queued for a Chair window (live-service changes, not taken)

1. llama-factory `llama-swap.yaml` GSQ entry: `--ctx-size 524288` (with
   `--kv-unified-per-slot 131072`) so four slots can each hold a full 128K
   session. Editing the file now would hot-reload the model (`--watch-config`
   is on), so it is held.
2. Optional: `--parallel 2` for GSQ if VRAM is tight after (1).

## Verification run

- `python3 validate-omo-config.py` → PASS (1 known auth warning); the repo `agent/mcp.json` npx-cache check now runs in this always-on path (negative test proven: stripping `npm_config_cache` FAILs, restoring PASSes)
- `quick` variant also moved high→low with the model swap (ember clamps to low anyway)
- `python3 validate-omo-config.py --check-live` → PASS, live files byte-identical
- `npx` MCP probe → valid `initialize` response, no EROFS
- Fresh child probe after the routing fix → see task record

## D18 follow-up — memory projection trimmed 2026-12-11 (measured)

Projection before: 94,878 chars across system/*.md (agreements 20,952 · routing 20,837 ·
model-budget 11,190 · fleet-takeover 7,641). After compacting routing (3,308), model-budget (~2.9K)
and fleet-takeover (~2.8K): **63,725 chars ≈ 15.9K tokens**, a cut of ~7.8K tokens from every child's
baseline. agreements.md is protected by the memory tool ("agreement event receipts cannot be
removed") and stays at full size by design. Git history holds every superseded version.
