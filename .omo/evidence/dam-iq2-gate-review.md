# Gate review — dam-iq2 expansion DESIGN (docs only), commit e789a546

- recommendation: APPROVE
- verdict: confirmed
- failure_class: none
- confidence: 0.93
- reviewer: omo-native-gate-reviewer (child st_01a262bc, depth 1), READ-ONLY probes only
- verification time: 2026-12-11T01:34Z (19:34 CST), minutes after the docs' probe window 01:29–01:35Z
- attempt-dir resolution: `agentToolkit.status()` → ULW_LOOP_PLAN_MISSING (no ulw-loop plan); fallback path used per brief.

## originalIntent

Original ask: adversarially verify a worker DoneClaim that two DESIGN-only docs were
committed locally (not pushed, no live changes): a Hindsight function census vs dam
llama iq2, and a XERJ auditor/updater design. The user (Chair/parent) wanted an
independent answer to: did the executor actually probe nest + dam as claimed, or are
the numbers invented prose? Deliverable: an AdversarialVerify verdict block with
per-element evidence, marking anything not inspected honestly.

## desiredOutcome

Both docs present at commit e789a546 on `ulw/next-steps-damfuncs` in worktree
`/home/mark/worktrees/next-steps-damfuncs`, exactly 2 files, not pushed, tree clean;
every quantitative claim (env wiring, ctx, volumes, backlog, XERJ zero-doc/families/
memory share) independently reproducible by read-only GETs; zero mutations.

## userOutcomeReview

The shipped artifact satisfies the outcome. Both docs exist at the claimed commit with
the claimed sizes (206 and 242 lines), the branch is absent from the forge remote
(`git ls-remote forge refs/heads/ulw/next-steps-damfuncs` → empty, exit 0), and the
working tree is clean after probing. Every load-bearing live number was reproduced
independently: closed-day Hindsight buckets match to the token, XERJ aggregates match
to the byte, and still-accumulating same-day counters grew monotonically in exactly
the doc's dimensions with zero added errors. No evidence of invented probe results.

## Skill-perspective pass (remove-ai-slops / programming)

Neither skill was loadable this turn (no skill-loader tool exposed); their documented
criteria from the brief were applied directly. The diff is docs-only (448 insertions,
2 markdown files): no tests exist or were added, no production code, no extraction or
normalization layers. Slop check over the diff: no tautological/deletion-only tests,
no implementation-mirroring tests, no prose-pinned assertions — nothing to overfit.
The one false-confidence risk class is invented numbers in design prose; that was
checked by reproduction (below), not by trusting the text. Programming criteria:
no code changed, so no maintenance burden introduced. The docs themselves carry the
correct anti-slop caveats (44/44 slice labelled a 19-minute drain slice, not steady
state; model arithmetic never trusted; recommend-only charter).

## Claim-by-claim verification

### Census (1) — all generation functions ride one global round-robin iq2 slot; no separate slot

- CONFIRMED. Nest env census (65 keys, names + safe classes only): primary + `_1/_2/_3`
  LLM configs all `http://192.168.1.110:8010/v1` + `qwen4-35b-a3b-iq2`, keys len=21,
  `LLM_STRATEGY={"mode":"round-robin","cooldown_seconds":60}`, `MAX_CONCURRENT=4`,
  `JSON_MODE=false`, `STRICT_SCHEMA=false` — all exactly as documented.
- CONFIRMED. No per-function model keys exist (regex over all 65 names:
  REFLECT/CONSOLIDATION/DECISION_MODEL → none).
- CONFIRMED. Bank config GET (jumex-fleet) model/decision key-walk returns only
  booleans: consolidation/reflect/mental_model_refresh/mental_model_delta
  `use_decision_model=true`; recall dedup/prune `false`. No model-name fields.
- CONFIRMED. OpenAPI lists the generation routes the census cites (retain, recall,
  reflect, consolidate, mental-models refresh + dry-runs, verification via
  POST /health/llm) — 103 paths total, matching the doc.

### Census (2) — embeddings direct to opencode.ai; reranker CPU via empty CUDA_VISIBLE_DEVICES; live iq2 ctx 128k×4

- CONFIRMED. `HINDSIGHT_API_EMBEDDINGS_OPENAI_BASE_URL=https://opencode.ai/inference/openai/v1`,
  model `text-embedding-3-small`, dims 1024 (query/passage/global), key len=51.
  No :8012 listener on nest (`ss -ltn` listing contains no 8012).
- CONFIRMED. `CUDA_VISIBLE_DEVICES=''` (empty); `RERANKER_LOCAL_FORCE_CPU='false'`,
  model `hindsight-ai/hs-rerank-1`, fp16=true — mechanism as documented (CPU-bound by
  device hiding, not by flag).
- CONFIRMED. Dam llama-server cmdline (filtered): `--ctx-size 131072 --parallel 4`,
  model file `Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf`; sole GPU compute app,
  15166 MiB of 24564; `:8010/health` 200, unauthenticated `:8010/v1/models` 401 as documented.
- CONFIRMED (companion claim). Dam-side shim serves XERJ: xerj config
  `mode="proxy"`, `default_endpoint="http://127.0.0.1:8012/v1"`, model
  `text-embedding-3-small`, `neural_window_concurrency=3`, `max_total_memtable_mb=8192`;
  :8012 listening on dam.
- Env mtime 2026-12-10T19:11:10 local matches the documented repoint time exactly.

### Census (3) — jumex-fleet 1,552–2,142 llm calls/day, consolidation dominant; 44/44 post-repoint; backlog 459→323

- CONFIRMED (closed days exact). `GET .../llm-requests/stats` (tenant key in-memory,
  never printed): 2026-12-07 = 1552 calls / 16 errors, in 4,451,961 / out 471,409 /
  thoughts 2,884,878; 12-08 = 1575/16, tokens exact; 12-09 = 2013/15, tokens exact.
  All three days match the doc table to the token.
- CONFIRMED with expected live drift (open day). 2026-12-10 bucket at verification:
  2184 calls / 137 errors (doc: 2142/134 at its probe minutes earlier); model split
  grew in place — iq2 228 (doc 214), embeddings 1084 (doc 1063), hs-rerank 178 (doc 171),
  while muse-ember 415, iceman 179, beam 100 are unchanged-exact. Growth-only drift on
  a still-accumulating day is the signature of real counters, not invented numbers.
- CONFIRMED. Consolidation dominant: last-bucket operations consolidation 1008 calls /
  9.69M tokens vs retain 791 / 3.39M, recall 356 calls but only 8,760 tokens,
  dedup 29. No reflect or mental-model series in the last bucket (reflect appears only
  in older buckets of the 7d window); `split_by=status` → HTTP 422 as documented.
- CONFIRMED (superset). Prometheus since-recreate counters at verification:
  iq2 calls consolidation 34 + dedup 7 + retain_extract_facts 14 + verification 1 =
  56/56 success=true, zero error series — the doc's 44/44 (28+7+8+1) grown in exactly
  its dimensions, no errors added. The 19-minute slice claim cannot be re-observed
  historically, but monotonic counter growth with identical shape corroborates it.
- CONFIRMED (trend). Bank stats scalar read: `pending_consolidation=307` (doc 323 at
  probe; 459 at recreate) — still draining; `failed_consolidation=0`,
  `failed_operations=0`, `last_consolidated_at=2026-12-11T01:34:11Z`, observations
  12,576 (doc 12,560), nodes 24,536 (doc 24,502) — all live-drift consistent.

### XERJ design — Phase-0 findings: 57 zero-doc, cloud/cloud2/v2 triplication, live ax-docs, projects-edges 89%

- CONFIRMED EXACTLY. Dam GET `/_cat/indices?format=json&bytes=b`: 233 indices,
  579,066 docs, 3,077,689,476 bytes, **57 zero-doc** — every figure identical to the doc.
- CONFIRMED EXACTLY per family: cloud 95 idx / 204,571 docs / 30 zero; cloud2 69 /
  202,660 / 2; v2 32 / 1,707 / 25; plain projects-fast 23 / 18,043 / 0;
  ax-docs 1 / 7,283 / 111,304,626 bytes (still live, green/open); autoindex-catalog
  104,085; skills 2 / 4,678; service-registry 2 / 102; .xerj-memory-* 8 / 35,937.
- CONFIRMED. Memory namespaces match one-for-one; `.xerj-memory-projects-edges`
  32,140 / 35,937 = 89.4% (doc: 89%).
- CONFIRMED. `/_cluster/health` green, 1 node, 247 active shards, 100%, 0 pending;
  `GET /health` → 404 `index_not_found_exception [health]`, as documented.
- CONFIRMED (text). Charter in the design doc: AUTO = none; ROBIN_APPLIES vs
  CHAIR_GATED table; twice-daily 08:00/20:00 stack-watch cadence; preflight
  abort-if-iq2-not-resident; max 2 iq2 calls/run. These are design commitments read
  verbatim in the doc, not live behavior — verified as written.

### Scope / adversarial classes

- misleading_success_output: NOT FOUND. Numbers reproduce independently; same-day
  drift is growth-only. No invented probe results detected.
- stale_state: timestamps consistent (probe window 01:29–01:35Z; commit
  2026-12-10T19:33:35-06:00 = 01:33:35Z; env mtime matches repoint claim to the second).
  Judged on ballpark+method for live values; closed-day values are exact.
- scope (zero mutations): SUPPORTED, not fully provable. Commit touches only the 2
  docs; tree clean post-probe; every endpoint used by both doc and verifier is GET;
  XERJ aggregates byte-identical between doc probe and verification (no intervening
  writes visible). A historical POST cannot be disproven from read endpoints — see gaps.

## blockers

[]

## Notes (not blockers — no stated criterion fails)

1. Census stale-fix #1 parenthetical "`ss -ltn` shows only :8899" is imprecise shorthand
   (nest listens on many ports); the substantive claim — no :8012 on nest — is true.
2. Doc's since-recreate operations snapshot (consolidation 1 / graph_maintenance 2 /
   retain 4) was not re-probed with a date filter; later activity supersedes it.
   LLM-call counters (the load-bearing slice) corroborate it as a superset.
3. Consolidation range "649–990/day" is already exceeded by the still-open current
   bucket (1008) — live growth, not a doc error.

## Evidence gaps (exact, honest)

- Zero-mutation history: cannot be proven negative from read-only probes; supported by
  commit scope + clean tree + GET-only endpoint surface + byte-identical XERJ aggregates.
- The exact 19-minute 44/44 snapshot is unobservable in the past; verified as a
  monotonic superset (56/56, same dimensions, zero errors) instead.
- Not inspected: Hermes monitor charter/config lines, 38-bank census, wrapper script
  internals, `REFLECT_MAX_COMPLETION_TOKENS` value, whether cloud2/v2 still have live
  writers, autoindex-catalog purpose (all either outside the task's spot-check list or
  flagged UNKNOWN by the docs themselves). No criterion in the task required them.
- Skills `remove-ai-slops`/`programming` not loadable via any tool this turn; criteria
  applied from the brief directly (recorded above). No code-review report or manual QA
  matrix was supplied with the DoneClaim; none is required for a docs-only design artifact.

## Checked artifacts

- `/home/mark/worktrees/next-steps-damfuncs/fleet-control/evidence/hindsight-dam-functions-census-2026-12-11.md` (206 lines, read fully)
- `/home/mark/worktrees/next-steps-damfuncs/fleet-control/evidence/xerj-auditor-updater-design-2026-12-11.md` (242 lines, read fully)
- git: `show --stat e789a546` (2 files, 448 insertions), name-status (both `A`), `ls-remote forge` (empty), `status --porcelain` (clean)
- nest (ssh, GETs only): `~/.config/secrets/hindsight-bench.env` key census + safe classes, `ss -ltn`, `/health`, `/openapi.json`, `/metrics`, `/v1/default/banks/jumex-fleet/llm-requests/stats` (+split_by operation/model/status), `/stats`, `/config` (key-walk only), `/operations` (aggregated counts only)
- dam (ssh, GETs only): `127.0.0.1:9200/_cluster/health`, `/health`, `/_cat/indices`, xerj `config.toml` non-secret lines, `:8010/health`, `:8010/v1/models` (401), `ss -ltn` (8010/8012/9200), llama-server cmdline (filtered), `nvidia-smi`
- No keys printed at any point (lengths/key-names only); no fact or memory bodies fetched.
