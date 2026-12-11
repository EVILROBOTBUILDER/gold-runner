# OpenClaw gateway health — 2026-12-11T10:05Z

Invocation: `openclaw --profile bee health`
Result:
- Telegram, Buzz, A2A configured.
- Gateway event loop ok: max=21ms p99=21ms util=0.322 cpu=0.006; check duration 8ms.
- Agents: main, swan, wasp, hornet, workerbee, sensitive, raccoon (7).
- Heartbeat interval disabled for hornet by design.
- One historical delivery failure (`outbound-prepared-v1: 1`), not queued for retry; no current failure in this run's Swan check-ins (all status ok, fallback false).
- Hornet session store 267 entries with recent Hermes/hornet A2A sessions.

Verdict: PASS with one historical delivery note; no live-service change.
