# Gate Review — todo 16 Strata utility-worker DESIGN note (commit 86025315)

- **recommendation:** APPROVE
- **blockers:** [] (none — no success criterion failed; see NOTES for non-blocking slips)
- **failure_class:** none
- **confidence:** 0.92
- **attemptDir note:** no JS-eval tool in this session and `.omo/evidence/ulw/` absent/empty on
  this host; report written to the documented fallback path `.omo/evidence/<goal>-gate-review.md`.
- **reviewer mode:** read-only re-probes only (`ssh mark@192.168.1.100`, local greps/python).
  No files edited except this report. No key material read or reproduced (gateway apiKey value
  never printed; launch-json never opened by this reviewer).

## AdversarialVerify block

```yaml
verdict: PASS
failure_class: none
confidence: 0.92
evidence:
  - "Claim 1 live numbers reproduced exactly at 2026-12-10T20:07-06:00 (5 min after worker probe): RTX 2080 Ti 11264 MiB, process pid 6147 = 10184 MiB, card free 601 MiB; engine args '--max-ctx 262144 --kv int8' (engine 0.1.77), serve '--parallel 1' (control 0.1.78); /health {max_context:262144, images:false, loaded:true}."
  - "Engine log ~/.local/state/strata/launch/compact-256k.engine.log: 'trunk 2.11 GiB, experts 8.00 GiB', 'experts: 7730 in VRAM (6.31 GiB), 2510 in pinned host memory (1.69 GiB)', 'mixers state arena 562.0 MiB for 1 slot(s)' (many lines), '1574.9 MiB for 3 slot(s)', elastic quote verbatim incl. 'KV grows to 16640 cells (0 chunks from free card memory, 20 taken from the experts)'."
  - "Sizing arithmetic recomputed from doc inputs in python: KV128=1321 MiB, KV256=2642 MiB, today slot=3204, added 128k slot=1846; 128kx4 guaranteed=14364 (−3100, −27.5%); agg131072 4-slot=10401 (+863, 7.7%); agg262144 budget-worst=11759 (−495) — every table row in doc §1.4 matches to the MiB."
  - "Bible §7 (fleet-control/docs/strata-bible.md:278-281): 1.29 GiB@128K / 2.58@256K / 5.16@512K and nest 10.0–10.2 GiB@128K confirmed verbatim."
  - "No --kv-unified analogue: engine binary strings count kv-unified=0, kv_unified=0; '--parallel'=8, '--max-ctx'=1, '--elastic'=1, 'one KvElastic per slot'=1. serve/server.py (control 0.1.78) grep -ci unified = 1, sole hit line 3981 g.ok()…get('unified'); vram_fit.fit_start call at server.py:4086 with parallel override at 4095-4096."
  - "Dec-7 precedent in engine log: 21 'engine started' lines on 2026-12-07 containing '--parallel 3', first 14:11:47 last 19:51:20, engine 0.1.76, args '--max-ctx 262144 --kv int8 --vision …Vision.strata --parallel 3'; 6 vision 'cudaMalloc (vision weights): out of memory; the CPU encoder reads it' lines interleaved with 3-slot arena lines."
  - "Secret scan of shipped doc: sk-key=0, api_key-value=0, bearer=0, long-hex>=32=0, long-token>=40=0. Only key-mentions are the Appendix redaction notes (doc lines 286, 293, 299). Doc contains NO key material."
  - "Consumer wiring verified live: gateway provider strata-native-nest baseUrl http://192.168.1.100:11550/v1, contextWindow 262144, catalog input [text,image] vs live images:false (doc §3 overstatement warning correct); sensitive primary=strata-native-nest/qwen4-35b-a3b-compact, fallbacks=[], allow-only that model. Hermes top-level fallback_providers exists (config.yaml ~2585, cloud-only entries), default muse-ember-1.1-free."
  - "Scope: commit 86025315 = 1 file (fleet-control/docs/STRATA-UTILITY-DESIGN.md, 315 lines per wc -l and show --stat), branch ulw/next-steps-t16, HEAD=8602531580773cdd2e80b12b2f84bcb7751e940d, worktree clean; git ls-remote forge ulw/next-steps-t16 = empty (exit 0) — not pushed. Unit ActiveEnterTimestamp 2026-12-10 11:31:17 CST unchanged through worker window; start.sh still '--parallel 1 … --vision off'."
repro:
  - "ssh nest: nvidia-smi --query-gpu=name,memory.total,memory.used,memory.free --format=csv + --query-compute-apps=pid,used_memory"
  - "ssh nest: ps -eo pid,etime,args | grep strata (engine 0.1.77 '--max-ctx 262144 --kv int8'; serve '--parallel 1'); curl -s 127.0.0.1:11550/health"
  - "ssh nest: systemctl --user show strata-qwen4 -p ActiveEnterTimestamp -p MemoryPeak (18688946176 B = 17.4 GiB, matches doc 17.4G peak); /proc/6147/environ filtered to STRATA_Q4_NO_CHUNK|SPLIT_OWN|PLE_BATCH (all =1 present)"
  - "python3 recompute of §1.4 from doc inputs (10184, 2642, 562, 1321, 525, 11264) — all rows exact"
  - "ssh nest: strings <engine 0.1.77 binary> | grep -c each of kv-unified/kv_unified/--parallel/--max-ctx/--elastic/'one KvElastic per slot'"
  - "ssh nest: grep counts/samples on ~/.local/state/strata/launch/compact-256k.engine.log (2026-12-07 engine-started+parallel-3 = 21, first/last timestamps, cudaMalloc lines with line numbers 249-387 vision, 1776/1792 arena)"
  - "local: python json parse of ~/.openclaw-bee-clean/openclaw.json printing only non-secret strata/sensitive fields; git show --stat 86025315; git ls-remote forge ulw/next-steps-t16; regex secret-scan counts over the doc"
```

## Original intent / desired outcome / user outcome review

- **originalIntent:** Per plan todo 16 (`/home/mark/omo/.omo/plans/next-steps-all-fronts.md:267-274`)
  and the Chair direction quoted in the doc: design (design only, zero lane changes) how nest
  Strata (`strata-qwen4` :11550) becomes the utility worker for claws + Hermes instead of lead —
  "128k context, 4 sessions conditional on continued good behavior" — with slot/session sizing
  on the 11 GB 2080 Ti including the dam-iq2 `--kv-unified` caveat verified read-only, per-seat
  routing (triage / OCR-adjacent / embedding-adjacent vs cloud), failure isolation from the
  sensitive lane, and exact later-increment config deltas. Hard constraints: recommend only
  proven-fit configs (fallback = today's 262144×1), no Strata-on-dam / llama-on-nest proposals,
  sensitive local-only chain untouched.
- **desiredOutcome:** A design note the Chair can approve/reject on evidence: honest fit/OOM
  verdict for 128k×4, a conditional 4-slot shape that fits by construction or is labeled
  unproven with a gate, measurable condition + rollback to today's proven config.
- **userOutcomeReview:** The shipped doc delivers exactly that outcome. It refuses the literal
  reading ("128k guaranteed ×4" NO-GO, −3100 MiB) with arithmetic this reviewer reproduced to
  the MiB, substitutes a router-enforced aggregate-budget design whose 131072-token preferred
  form fits at 10401 MiB (+863 margin), keeps today's 262144×1 as proven fallback, defines a
  measurable behavioral gate with rollback, and documents Dec-7 prior-art failure on this card.
  A Chair reading only this doc gets a correct, probe-backed decision picture. No criterion in
  plan todo 16 acceptance (slot model ✓, sizing table incl. OOM row ✓, per-seat routing with
  sensitive exempt ✓, later-increment delta list ✓, topology-purity self-check ✓) is failed.

## Per-claim verification

| # | Claim | Result | Evidence pointer |
|---|---|---|---|
| 1 | Live nest numbers (GPU/VRAM/args/health/log placement) | ✅ VERIFIED exact | Re-probe 20:07-06:00: 11264/10184/601 MiB, pid 6147, `--max-ctx 262144 --kv int8`, `--parallel 1`, images:false/loaded:true; log trunk 2.11 GiB, experts 6.31 GiB on card, arena 562.0 MiB/1 slot. Doc probe stamp 2026-12-10T20:01–20:03-06:00 — fresh, not stale. |
| 2 | Sizing verdict (128k×4 guaranteed busts by ~3.1 GiB; conditional agg design fits ~10401) | ✅ VERIFIED with NOTE N1 | Independent recompute matches every §1.4 row exactly. 10401 MiB is the aggregate-≤131072 row; aggregate-≤262144 row is 11759 budget-worst (−495) but elastic-eviction soft-fit (experts reclaimable 6.31 GiB − 640 MiB floor = 5.69 GiB ≫ 495 MiB), disclosed in table with decode-cliff warning. Task paraphrase conflates the two rows; doc table itself is correct. |
| 3 | No --kv-unified analogue; Dec-7 parallel-3 precedent ~21 restarts | ✅ VERIFIED with NOTE N2 | Binary strings kv-unified=0/kv_unified=0; serve unified sole hit server.py:3981 unrelated. Engine log: exactly 21 Dec-7 parallel-3 starts 14:11:47–19:51:20, engine 0.1.76, vision on; 6 vision cudaMalloc CPU-fallback lines in that era. NOTE N2: the 2 quoted `cudaMalloc(&arena_)` OOM lines sit at log lines 1776/1792 dated 2026-12-08 (journal 14:56:35/16:12:55), not Dec-7 — doc §1.5 "log contains … and two arena OOM lines" + "settled the same day" dates them by paragraph implication. Precedent substance unaffected (Dec-8 OOMs strengthen it). |
| 4 | Doc completeness vs todo 16 (slot model, call classes incl. vision-off honesty, consumer wiring, sensitive fallbacks[] preserved, gate+rollback, risks incl. bench CPU coupling + prefill UNKNOWN) | ✅ VERIFIED | Read doc fully (315 lines). §1 slot model + sizing; §2 classes table (OCR ❌ vision OFF live-verified images:false, embeddings ❌ no route — honest negatives); §3 strata-native-nest present + sensitive `fallbacks: []` verified in live gateway config and explicitly "must not alter"; §4 gate table + rollback to 262144×1; §5 bench CPU coupling (bench healthy, db_acquire 1.7 live vs 1.2 at probe) and §1.1 prefill UNKNOWN labeled twice. |
| 5 | Scope: zero nest/dam mutations, commit = 1 file, not pushed | ✅ VERIFIED | Appendix A probe list matches read-only methods used; unit uptime continuous 11:31→probe, start.sh unchanged parallel-1/vision-off, gateway/Hermes configs unchanged (no strata entry added to Hermes fallbacks). Commit 86025315: 1 file, +315. `git ls-remote forge ulw/next-steps-t16` empty. This reviewer's only nest scratch (/tmp/dec7j.txt) removed. |

## NOTES (non-blocking; no criterion violated)

- **N1 — headline vs table tension (agg 262k):** Verdict-up-front #3 says aggregate ≤262,144
  "fits by construction at today's footprint +3 arenas"; §1.4 table shows that configuration at
  11759 MiB budget-worst, fitting only via elastic expert eviction (⚠️ soft-fit). The table,
  §3 ("≤131,072 preferred"), and Gate-1 "unproven" flag disclose this precisely, so the design
  is not oversold where it counts. Suggest one-line headline correction in the later wiring
  increment. Evidence: doc lines 23-26 vs 108-109.
- **N2 — arena-OOM dating:** doc §1.5 implies the two `cudaMalloc(&arena_)` lines belong to the
  Dec-7 episode; log context dates them 2026-12-08 14:56/16:12 (preceding relay line
  2026-12-08 14:56:31 engine start; journal corroborates). Vision cudaMalloc fallbacks are
  Dec-7 era. Precedent conclusion unchanged.
- **N3 — cosmetic roundings:** "~10.1 KiB/token" recomputes to 10.32 KiB/token from the stated
  GiB figures (2% low, decorative only — all budgeting uses the GiB/MiB figures, which are
  exact); prose "3.1 GiB" vs exact 3100 MiB = 3.03 GiB (table MiB and 27.5% exact); arena
  525 MiB/slot is the 3-slot average (1574.9/3) vs 506.5 marginal — doc §1.1 discloses the
  ~506–525 range and 525 is the conservative choice.
- **N4 — citation slip:** doc §1.2 cites "serve server.py #465" for slot=session semantics;
  line 465 is the engine-stall comment. The semantics are correctly supported by the
  server.py:4081 comment ("every request slot a session of its own") and fit_start at 4086.
- **N5 — evidence gaps (exact):** (a) No worker code-review report artifact was included in the
  gate input; direct re-verification performed instead (coverage never substitutes for it).
  (b) Plan's executor evidence path `.omo/evidence/task-16-next-steps-all-fronts.log` was not
  among input artifacts — not needed, all claims re-derived from live surfaces. (c) Historical
  transient snapshots (bench 65.5% CPU, db_acquire_ms 1.2 at probe time) cannot be re-observed
  after the fact; live values are same-ballpark (db_acquire_ms 1.7). (d) Authenticated
  /v1/models, 128k prefill timing, and `--parallel 4` behavior remain unprobed — doc labels all
  three UNKNOWN/not-probed, which is the honest disposition, Gate-0 territory.

## remove-ai-slops / programming pass (direct, this reviewer)

Skills `remove-ai-slops`/`programming` are not available in this session's skill list; criteria
applied from the gate brief directly. Diff is docs-only (315-line markdown, zero code, zero
tests): no tautological/deletion-only/implementation-mirroring tests exist to remove; no
production extraction/normalization-layer slop. Overfit scan: every load-bearing number traced
to a live probe, engine log line, bible §7, or gateway/Hermes config read in this session —
no invented metrics found (only N3 roundings). Maintenance/scope check: doc adds no code paths,
creates no false confidence — it explicitly labels conditional/unproven elements (Gate-1,
prefill UNKNOWN, catalog drift) and preserves the sensitive chain. No scope drift: single file,
design-only, topology purity verified by grep + full read.

## Checked artifact paths

- `/home/mark/worktrees/next-steps-t16/fleet-control/docs/STRATA-UTILITY-DESIGN.md` (full read, 315 lines; secret-scan counts only)
- `/home/mark/worktrees/next-steps-t16/fleet-control/docs/strata-bible.md` §7 (lines 269-281)
- `/home/mark/worktrees/next-steps-t16/fleet-control/evidence/qwen4-lane-resize-2026-12-10.md` (dam kv-unified precedent)
- `~/.openclaw-bee-clean/openclaw.json` (non-secret fields only: strata-native-nest provider, sensitive model/fallbacks/allow, catalog input)
- `/home/mark/omo/.omo/plans/next-steps-all-fronts.md:267-274` (todo 16 brief + acceptance)
- nest (read-only ssh): `nvidia-smi`, `ps` args, `curl :11550/health`, `systemctl --user show strata-qwen4`, `/proc/6147/environ` (3 named flags), `~/bin/strata-qwen4-start.sh` (filtered lines), engine binary `strings` counts, `serve/server.py` greps + lines 460-470/4075-4100, `~/.local/state/strata/launch/compact-256k.engine.log` counts/context, `journalctl --user -u strata-qwen4` Dec-7/Dec-8 windows, `~/.hermes/config.yaml` fallback lines (key-filtered), `curl :8899/health`, `docker ps`
- git: `show --stat 86025315`, `ls-remote forge ulw/next-steps-t16`, worktree status
