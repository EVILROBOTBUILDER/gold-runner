# Process hygiene — 2026-12-11T10:30Z

Checked `ps` for vite/npm run dev/bun serve/http-server and browser processes.
- No dev server or game build process running; game work remains paused.
- One pre-existing headless Chrome on `--remote-debugging-port=9333` from the standing chrome-cdp bridge (started 02:04), not spawned by this run; leave intact.
- No QA-only browser context from this run to close.

Verdict: no orphan QA process owned by this run.
