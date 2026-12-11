# Static gates on touched files — 2026-12-11T10:12Z

- `bash -n` PASS: hindsight-watch, hindsight-watch-unit, fleet-truth-hourly, swan-checkin.sh.
- `python3 -m py_compile` PASS: validate-omo-config.py.
- `python3 -m json.tool` PASS: mcp.json.
- `cargo fmt --check` PASS; `cargo clippy --all-targets -- -D warnings` PASS (0 warnings).

No errors suppressed; no tests skipped.
