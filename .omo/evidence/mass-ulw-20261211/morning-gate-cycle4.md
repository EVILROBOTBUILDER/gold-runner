# Fleet morning gate failure analysis — 2026-12-11T12:10Z

Invocation: `systemctl --user --failed` revealed `fleet-morning-gate.service` in addition to the two known watch units. `journalctl --user -u fleet-morning-gate.service` shows `fleet-nightshift gate` exit 1 at 05:45 CST.

Root cause from `/home/mark/.local/state/fleet-nightshift/morning-report.md`:
- `fleet-truth-hourly.service` and `hindsight-watch.service` still failed after one start attempt (both red on Chair-gated `xerj-backup`; wrappers' KNOWN sets now filter rerank-gpu only).
- `dam fleet-backup STALE` (last success 50h ago >26h) — same xerj/backup gate; `fleet-backup.timer` disabled/inactive, no scheduler change authorized.
- ComfyUI WARN: on-demand down by design; installed core has not booted since update. Not a live-service failure because factory owns the GPU.
- Alertmanager hygiene read failure is explicitly non-fatal in the report.
- Mainline video watch informational.

Verdict: expected failure of a deterministic gate while Chair-gated items remain open. No restart, backup run, timer change, or ComfyUI boot performed. Owner: Chair/Swan via gates-ledger.md.
