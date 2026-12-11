# Hindsight watch repair verification — 2026-12-11

Root cause: watch retained 2026-12-04 cloud round-robin expectations after Chair moved Hindsight LLM to dam llama GSQ. Repaired `/home/mark/bin/hindsight-watch` lane and key checks; wrappers updated with Swan-approved KNOWN for CPU reranker. Backups: `.bak-20261211-mass-ulw` for all three scripts.

Rerun result (history.log 2026-12-11T01:46:25-0600):
- PASS `hindsight-lane-config(local dam llama GSQ round-robin 4x qwen4-35b-a3b-gsq-iq3xxs)`
- PASS `key-current(4x round-robin local factory key match)`
- PASS health/api, container, recreate-guard, llm probes, embeddings, MCP seats, pages.
- FAIL set now: `rerank-gpu`, `recall-latency`, `xerj-fresh(projects-fast-cloud)`, `xerj-backup`.
- Wrapper KNOWN filter computes NEW = `xerj-backup` only (rerank-gpu Swan R1 b; recall-latency and xerj-fresh already by-design).

xerj-backup diagnosis (Swan R2 c, read-only): latest restic `xerj-data` snapshot 2026-12-09T03:01:28-06:00, 8 snapshots total; 26h threshold exceeded. `fleet-backup.timer` is disabled/inactive. No restore, delete, timer change, or service restart performed. Owner/gate: Chair/Swan backup-window approval.
