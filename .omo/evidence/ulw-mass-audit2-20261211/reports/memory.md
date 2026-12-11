# Memory Stack Audit — dam + nest — 2026-12-11 (read-only)

Auditor: READ-ONLY probes only (curl metadata/free reads, `docker ps/logs/inspect` env keys filtered, `git status/log`). No service restarted, no model loaded/swapped, no paid probe. Secrets never printed in this report (env keys filtered; DB credential value redacted).

Summary counts: BROKEN 0 · NAMED-GATE 3 · CLEAN 5 (findings below)

---

## 1. XERJ — http://127.0.0.1:9200 — CLEAN

Command: `curl -sS -m 10 -i http://127.0.0.1:9200/health`
```
HTTP/1.1 404 Not Found
{"error":{"root_cause":[{"type":"index_not_found_exception","reason":"no such index [health]"...}],"status":404}
```
Probe-bug note (per instructions): `/health` is not a XERJ ES route — ES interprets it as an index name. Re-probed with correct fields before classifying:

Command: `curl -sS http://127.0.0.1:9200/ ; curl -sS http://127.0.0.1:9200/_cluster/health`
```
{"name":"local","cluster_name":"xerj","version":{"number":"8.13.0",...},"tagline":"You Know, for Search"}
{"cluster_name":"xerj","status":"green","timed_out":false,"number_of_nodes":1,"active_primary_shards":247,"active_shards":247,"unassigned_shards":0,...}
```

Command: `curl -sS "http://127.0.0.1:9200/_cat/indices?h=index,docs.count,health" | wc -l; ... | sort | uniq -c` (health field)
```
233
    233 green
```
Sample indices: `projects-fast-cloud2-fleet-atlas-discovery-2 (262)`, `projects-fast-cloud-web-product-condo-docs (1060)`, `projects-fast-fleet-comfyui-projects (2476)` — all `green open`.

Command: `xerj corpus list`
```
no state directory at /home/mark/.xerj-code/state — nothing has been indexed on this machine
this node's autoindex catalog has prefixes: ax, projects-fast, projects-fast-cloud, service-registry, skills-current, skills-semantic
```
**Finding: CLEAN** — engine up, cluster green, 233 indices all green. `/health` 404 is a probe bug, not an outage.

## 2. Hindsight (nest) — hindsight-bench :8899 — CLEAN (up) / NAMED-GATE (reflect execution not exercised)

Command: `ssh mark@nest "docker ps --format '{{.Names}} {{.Status}} {{.Ports}}'"`
```
hindsight-bench Up 29 minutes 9999/tcp, 0.0.0.0:8899->8888/tcp
```
(Note: only ~29 min uptime at probe time — recently (re)started; healthy now, see below.)

Command: `curl -sS http://192.168.1.100:8899/health` and via nest `curl http://127.0.0.1:8899/health`
```
{"status":"healthy","database":"connected","db_acquire_ms":1.5,"db_pool_waiting":0,"db_pool_in_use":0,"db_pool_max":100,"db_pool_idle":5}
```

Command: `ssh mark@nest "docker logs --since 30m hindsight-bench" | grep -iE 'reflect|llm|model|maintenance'`
```
2026-12-11 19:21:22 INFO hindsight_api.engine.maintenance - Scheduled mental model refresh: scheduled 0 model(s), 97 up-to-date
2026-12-11 19:26:24 INFO hindsight_api.engine.maintenance - Scheduled mental model refresh: scheduled 0 model(s), 97 up-to-date
[WORKER_STATS] worker=hindsight-bench slots=0/10 | global: pending=0 ... my_active: none
```

### Reflect-lane reconciliation (the disputed claim) — env is truth

Command: `ssh mark@nest "docker inspect hindsight-bench --format '{{range .Config.Env}}{{println .}}{{end}}' | grep -E '^HINDSIGHT_API_(LLM|REFLECT)_[A-Z_]*(MODEL|PROVIDER|BASE_URL|API_BASE)' | grep -viE 'KEY|TOKEN|SECRET'"`
```
HINDSIGHT_API_LLM_PROVIDER=openai
HINDSIGHT_API_LLM_BASE_URL=https://opencode.ai/inference/go/openai/v1
HINDSIGHT_API_LLM_MODEL=beam-contributor
HINDSIGHT_API_LLM_TEMPERATURE_MENTAL_MODEL_REFRESH=0.4
```
Relevant tuning keys also present: `LLM_MAX_CONCURRENT=4`, `LLM_MAX_RETRIES=2`, `LLM_TIMEOUT=1800`, `REFLECT_MAX_ITERATIONS=3`, `REFLECT_WALL_TIMEOUT=5400`.

**Reconciled verdict:**
- TRUE (prior record, corrected): reflect/LLM lane = **cloud Go `beam-contributor` via `opencode.ai/inference/go/openai/v1`** (`provider=openai` wire-compatible). This is a Go lane, not Zen chat — compliant with the 2026-12-11 Zen ruling.
- FALSE (other prior record): the bench brain LLM is **NOT dam llama iq2 on :8010** — no `:8010`/llama/iq2 value appears in any `LLM_*`/`REFLECT_*` env key, and logs show no llama calls. Do not carry the iq2 claim forward for hindsight-bench.
- UNPROVEN: "beam/iceman round-robin" — env carries exactly one `LLM_MODEL` (`beam-contributor`); no iceman key and no reflect call in the 30m/2h log windows (worker idle, pending=0) to prove rotation. Treat round-robin as **not evidenced**, not as fact.

Embeddings env (separate lane, for completeness):
```
HINDSIGHT_API_EMBEDDINGS_PROVIDER=openai
HINDSIGHT_API_EMBEDDINGS_OPENAI_BASE_URL=https://opencode.ai/inference/openai/v1
HINDSIGHT_API_EMBEDDINGS_OPENAI_MODEL=text-embedding-3-small
HINDSIGHT_API_EMBEDDINGS_OPENAI_DIMENSIONS=1024
```
(Zen embeddings endpoint — allowed under "Zen = websearch + embeddings ONLY"; this is embeddings, not chat.)

DB: `HINDSIGHT_API_DATABASE_URL=postgresql://hindsight_bench:<redacted>@host.docker.internal:5432/hindsight_bench` — credential present, value not reproduced here. `/health` already proves DB connected.

**Findings:**
- Container/health/DB: **CLEAN**
- Reflect model identity (Go beam, not iq2): **CLEAN** (claim reconciled)
- Live reflect *execution* (an actual reflect LLM call): **NAMED-GATE** — read-only audit did not trigger a reflect (would be a write/long job); env + idle-worker logs are the evidence available. No reflect call observed in window is not proof of breakage (pending=0, maintenance 0 scheduled).

## 3. Memory repo — CLEAN (path corrected)

Command: `ls -la ~/.omo/memory/; git -C ~/.omo/memory status`
```
~/.omo/memory/ contents: agents/ runtime/ runtime-sweep.json transient-runs/
fatal: not a git repository (or any parent up to mount point /)
```
Probe-bug/path note: `~/.omo/memory` itself is the runtime parent, **not** the repo. Actual repo (matches skill-root path `~/.omo/memory/agents/omo-e4c5b6ac/repo`):

Command: `git -C ~/.omo/memory/agents/omo-e4c5b6ac/repo status --porcelain=v1 -b; git log --oneline -5`
```
## main
bba08bc merge(reflection): compaction reflection-run-200
9816222 chore(reflection): record OmO validator duplicate/empty-fallback gotcha from Zen→Go routing pass
2989ff8 chore(facts): extract 9 facts
db896f0 routing: remove stale hy4-flash-free known-fault line (Zen purged per ruling)
28fb57f model-budget: Zen ruling — webse…
```
No porcelain lines after `## main` = working tree clean, no uncommitted drift.

**Finding: CLEAN** — repo at `~/.omo/memory/agents/omo-e4c5b6ac/repo`, branch main, clean tree, recent reflection/routing commits landing same-day. (Anyone probing `~/.omo/memory` directly will get a false "not a repo" — probe bug, re-probed at correct path.)

## 4. Embeddings shim — dam :8012 — CLEAN

Command: `curl -sS -i -X POST http://127.0.0.1:8012/v1/embeddings -H 'Content-Type: application/json' -d '{"model":"text-embedding-3-small","input":"hello audit probe"}'`
```
HTTP/1.1 200 OK
Server: BaseHTTP/0.6 Python/3.14.10
{"object":"list","model":"text-embedding-3-small","data":[{"object":"embedding","index":0,"embedding":[-0.0115... (1024-dim vector returned)
```
Command: `curl http://127.0.0.1:8012/v1/models` → `501 Unsupported method ('GET')` — probe bug (shim is POST-only for embeddings; GET /health likewise unsupported). POST embeddings is the real surface and returned 200 with a full vector.

**Finding: CLEAN** — shim up, `text-embedding-3-small` 200. GET 501 is not an outage.

---

## Classification ledger

| # | Surface | Class | Evidence anchor |
|---|---------|-------|-----------------|
| 1 | XERJ cluster/indices | CLEAN | `_cluster/health` green, 233/233 indices green |
| 2 | XERJ `/health` 404 | probe bug, not BROKEN | ES index_not_found on [health]; re-probed root+cluster |
| 3 | Hindsight container + DB | CLEAN | `docker ps` Up, `/health` database:connected 1.5ms |
| 4 | Hindsight reflect model identity | CLEAN (Go beam; iq2 claim FALSE) | `LLM_BASE_URL=.../inference/go/...`, `LLM_MODEL=beam-contributor` |
| 5 | Hindsight iceman round-robin claim | NAMED-GATE | single LLM_MODEL in env; no reflect call in log window to prove rotation |
| 6 | Hindsight live reflect execution | NAMED-GATE | not triggered (read-only); worker idle pending=0 |
| 7 | Memory repo | CLEAN | `git status` clean at `agents/omo-e4c5b6ac/repo`, HEAD bba08bc |
| 8 | Embeddings shim :8012 | CLEAN | POST /v1/embeddings 200, 1024-dim vector |

BROKEN: **0** · NAMED-GATE: **3** (rows 5, 6, + XERJ corpus-list state note below) · CLEAN: **5**

### NAMED-GATE notes (non-blocking, tracked not fixed in this read-only audit)
- `xerj corpus list` reports no local `.xerj-code` state (autoindex prefixes only). Engine indices are green; this CLI-state note does not indicate engine down — flagged so no one misreads it as corpus loss.
- Hindsight reflect execution + iceman rotation: require a triggered reflect (write/long) to prove live — out of scope for read-only audit; env evidence above is the current truth.
- Hindsight container uptime was ~29 min at probe time: healthy now, but a recent restart happened outside this audit; no cause asserted (logs in window show normal maintenance/worker stats only).

No files edited except this report. No keys printed. No paid probes run.
