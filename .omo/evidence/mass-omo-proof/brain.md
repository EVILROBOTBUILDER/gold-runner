# Brain probe (orchestrator-executed, DAG node host-failed x2) — 2026-12-11T02:08:55Z

- nest /health (from dam LAN): HTTP 200 {"status":"healthy","database":"connected","db_acquire_ms":1.6,"db_pool_waiting":0,"db_pool_in_use":0,"db_pool_max":100,"db_pool_idle":9}
- nest /health/ready (from dam LAN): HTTP 200 {"status":"healthy","database":"connected","db_acquire_ms":1.3,"db_pool_waiting":0,"db_pool_in_use":0,"db_pool_max":100,"db_pool_idle":9}
- nest recall+stats:
recall: HTTP 422 in -1s results=0
llm-stats HTTP 200: {"bank_id":"jumex-fleet","period":"7d","trunc":"day","start":"2026-12-04T02:08:55.778455+00:00","buckets":[{"time":"2026-12-03T06:00:00+00:00","statuses":{"error":24,"success":15},"total":39,"tokens":{"input":23778,"output":2267,"cached":0,"thoughts":2371,"total":26045},"series":{"inkling-2-mini-sq-10":{"calls":27,"tokens":27382},"text-embedding-3-small":{"calls":12,"tokens":1034}}},{"time":"2026-12-04T06:00:00+00:00","statuses":{"error":122,"success":2497},"total":2619,"tokens":{"input":8402405,"output":1024950,"cached":1888284,"thoughts":4350893,"total":9427355},"series":{"beam-contributor":{"calls":401,"tokens":6852286},"inkling-2-mini-sq-10":{"calls":307,"tokens":1981323},"qwen4-35b-a3b-
- guard --check: PASS rc=0 sha256:859db874… (run 02:08:47Z cell)
- dam /health OK 200; authorized /v1/models 200 ids=[inkling, qwen38-27b-ud-q4xl, iq2, iq4xs]; GPU 15211/24564MiB 80% (02:08:47Z cell)
- monitor latest: ts 2026-12-10T19:58:42-06:00 hermes_exit=1 (wrapper-salvaged, log_stamp present); mtime 19:59:25-06:00
- recall (schema-fixed retry): HTTP 200 in 39.3s results=42 (RecallRequest={query} per openapi)
