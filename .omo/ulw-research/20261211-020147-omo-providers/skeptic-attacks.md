# Axis 8 SKEPTIC — pre-attacks (2026-12-11 ~02:55Z, primary evidence)

Delivered to lead thread 01a2618e (thread_send delivery 13b3aa73, turn 188 started).
Note: direct task_send cannot address a lead thread ("No task found"); thread_send via eval was the working path.

## A1 reasoning_details — scope + staleness
session.log (3460 lines, 483 provider_errors): reasoning_details by provider/model —
savant/botspace 74, iceman/go 64, spark/botspace 25, ember/botspace 14 (177).
- NOT savant/spark-only: iceman + ember both api=openai-responses in current models.json.
- models.json mtime 2026-12-10 20:15-0600 = 2026-12-11T02:15Z.
  iceman errors Dec09–Dec10 (last 2026-12-10T20:05:27Z); ember 2026-12-10T20:05–20:34Z — ALL predate current file.
  savant (70 on Dec11) + spark (23 on Dec11) continue 2026-12-11T02:20–02:50Z — AFTER it.
- Verdict: "responses fix proven" AND "ember/iceman still faulty" both unprovable from totals.
  Demand: axis7 splits at 2026-12-11T02:15Z, reports attempts (denominators), not error counts alone.

## A2 tool_choice — n=3, no A/B
3 hits total, all savant: opencode-go 2026-12-10T17:41Z; botspace 2026-12-11T01:04:35Z + 01:05:11Z.
Provider_errors savant: botspace 82, Zen 66, go-default 15, go 11 (mostly reasoning_details, not tool_choice).
- Claim ceiling: "savant rejected senpi's tool_choice value in 3 logged attempts."
- Cheapest refutation: identical forced-tool payload to savant-free + ember-free (both free) — axis7.

## A3 decision lane — 3 wirings conflated
- senpi models.json: 8 providers (llama-factory, strata-nest, opencode-go, opencode-go-botspace,
  opencode, openrouter, opencode-botspace, opencode-go-default) — NO typesafe/decision provider.
- omo.jsonc: zero decision/jev/typesafe hits (grep). settings.json: lookAt + compaction only.
- (a) MCP jev: ~/.omo/agent/mcp.json TYPESAFE_API_URL=https://api.typesafe.ai/v1/systemone — tools wired.
- (b) Gateway: openclaw.json typesafe provider, model jev-1.13.0, baseUrl api.typesafe.ai/v1.
- (c) models-store.json: 724K, mtime 2026-12-10 20:49-0600, typesafe catalog entries — store/cache, not a route.
- Counting (a)+(c) as independent proofs = double count. Reflect slot: absent from omo.jsonc; "rides default chain" = unproven hypothesis.

## A4 embeddings — chain, not route
- Gateway memory.search: provider openai-compatible, remote http://127.0.0.1:8012/v1/, model text-embedding-3-small.
- Shim: go-embed-proxy.service → /usr/bin/python3 /home/mark/bin/go-embed-proxy.py; listens 127.0.0.1:8012 (pid 953);
  GET /v1/models + /health → 501 (POST-only). Code line 34: UPSTREAM=https://opencode.ai/inference/openai/v1/embeddings;
  forces body model + dimensions:1024. Header comment: Zen Default endpoint chosen because Go DEFAULT monthly was 97% (dated rationale — re-verify before repeating).
- senpi catalog contradiction: opencode/text-embedding-3-small = 1536d, ctx 8192, input [text,image], cost input 0.02.
- Verdict: live owner chain = gateway → shim → Zen(Default workspace per shim). Catalog entry ≠ live route; citing it double-counts shim.

## A5 botspace→Zen regression — now surface-split
- Gateway openclaw.json (mtime 2026-12-10 20:10-0600): opencode-go-botspace + opencode-go-default → https://opencode.ai/inference/go/v1 ✓
- Pi models.json (mtime 2026-12-10 20:10-0600): opencode-go-botspace (9 models) → go/v1 ✓; opencode-go-default → go/v1 ✓;
  NO opencode-botspace Zen provider. (opencode provider → inference/openai/v1 has deepseek-v4.1-flash/seaglass/tidepool.)
- Senpi models.json (mtime 20:15-0600): opencode-botspace STILL → https://opencode.ai/inference/openai/v1 (5 models incl. savant) ✗ + opencode → inference/openai/v1.
- Verdict: "fleet-wide Zen" false today; "fleet-wide fixed" false. Per-surface dated probes mandatory.

## A6 brief framing attacks
1. ET2 fallacy: opencode-go and opencode-go-botspace share identical baseUrl (…/inference/go/v1); workspace identity lives in the KEY, not the URL. URL-match "proofs" prove nothing.
2. Missing territory: xiaomi-token-plan-sgp (58 session.log hits; mimo-v2.6-pro compaction 2026-12-10T20:43Z; ABSENT from current 8-provider catalog — drain-end ~Dec11 unowned); models-store.json (724K) unnamed; fallback.log unnamed as resolution evidence (opencode-go/minimax-m3 dead rung: 20 provider_errors, catalog name is minimax-m3.1-flash).
3. Independence: Desktop Console screenshots/exports = ONE source; axes 1+3+4 citing it = counted 3×. Require a second, independent source per Console claim (live /models metadata or usage endpoint shape).
4. Roster circularity: deep-low=strata-nest investigates senpi-semantics/zen-services/reasoning-tools while strata correctness is axis5's subject — investigator lane under investigation. skeptic=artistry=ember sits in pre-fix fault class (14 errors Dec10).
5. Staleness: brief "as of 2026-12-11" with no per-claim expiry; beam resting (429 ~8h retry, Dec10), Xiaomi drain ends ~Dec11, shim 97% comment dated — each needs an as-of stamp per claim.
6. Provenance nit: task prompt brief path …/20261211-omo-providers/brief.md does not exist; real dir …/20261211-020147-omo-providers/.

## A1 supplement — post-cutoff denominators (probed 2026-12-11 ~03:0xZ)
Window: session.log after 2026-12-11T02:15Z (~45 min, mostly this research run). Model-tagged events:
savant/botspace 19 (15 provider_errors), llama-factory/iq2 11 (4 ctx-exceeded; fallback.log 03:00:47Z fallback→ember/botspace),
ember/go 8 + ember/botspace 6 = 14 with ZERO provider_errors, spark/botspace 2 (2 errors), iceman 0 events.
- "Ember still faulty now": NO post-cutoff support (0/~14 tagged events; tags are not clean attempt counts).
- "Fix proven": still unproven — tiny window, iceman untested post-cutoff (0 events).
- Only current-rate claim supported: savant still error-dominant post-cutoff (15/19).
Delivery note: thread_send supplement to lead failed twice 03:0xZ (host_unavailable, not stored); persisted here instead. Initial A1-A6 delivered OK earlier (turn 188).

## Standing by
For each lead-relayed candidate: cheapest refutation (independent counter-probe/counter-source),
independence check (same source twice?), scope widening, staleness — verified by own read-only probes before asserting.
