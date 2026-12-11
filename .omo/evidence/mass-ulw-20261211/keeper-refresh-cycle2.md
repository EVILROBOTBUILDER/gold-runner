# Usage keeper refresh after config fixes — 2026-12-11T08:50Z

Invocation: `cd /home/mark/projects/opencode-usage-keeper && ./target/release/opencode-usage-keeper --once`, then `--digest`.

- samples=6, listings=29, probes=19; clean 30d bad requests = 0.
- Go/default and Go/botspace listed models probed HTTP 200; Zen/botspace free alphas returned HTTP 429 `capped` (expected free-limit class, not auth/protocol failure).
- Drift open=4 new=0: `go/default/deepseek-v4.1-flash`, `go/default/hy4-flash`, `go/default/muse-spark-1.3-contributor`, `zen/default/hy4-flash-free` — the same listing-only gates recorded in capability-mismatch-audit.md; no route change to those rows.
- No new incident introduced by d4a5793 capability/spark-route fixes.

Verdict: PASS with four named listing gates; no fake blocker.
