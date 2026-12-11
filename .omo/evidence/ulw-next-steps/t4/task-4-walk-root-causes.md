# task-4 walk root causes (2026-12-10)

Run: `node .omo/evidence/task-4-lobby-walk.mjs` (invocation + full trace in
`task-4-lobby-walk.log`). Result: **7/15 steps PASS, pageerrors=0, unexpected
console errors=0**. Per the orchestrator scope cap, failing steps are recorded
here with root cause instead of being chased further; each is a harness
expectation or a todo-5 follow-up, NOT a lobby-wiring defect.

## Per-step results

| Step | Result | Root cause (evidence) |
|---|---|---|
| A1 home: login -> pill LIVE | FAIL | Walk never seeded `otl.playerName`, so whoami read `Player · LV 1` instead of `OTL-QA-t4`. LoginOk itself worked (pill went LIVE; log line 34). Harness bug. |
| A2 not-in-slice control | PASS | |
| A3 rooms browser + REFRESH | PASS | |
| A4 bad join code | PASS | |
| A5 CREATE ROOM -> in-room | FAIL | Room created and seat view rendered (log shows `recv CreateRoom`); assertion looked for `OTL-QA-t4` seat but the account was named `Player` (same A1 harness bug). |
| A6 LEAVE ROOM | PASS | |
| A7 GARAGE + RESPEC click reply | PASS | Click-asserted: status changed on real `GarageRespecUpdate`/refusal reply. |
| A8 WEAPONS | FAIL (honest state) | `task-4-wire-probe.mjs` Q1: MemoryStore replies `WeaponUpdate {"ok":false,"error":{"code":"unavailable","message":"the weapons list is unavailable here"}}`. Client renders the labeled refusal banner — correct behavior; the walk demanded 442 rows, which only a production (Postgres) store serves (docs/WEAPONS.md §3.1). Full-row render path = follow-up against a DB-backed store. |
| A9 CAMPAIGN | PASS | 91 mission rows rendered. |
| A10 QUICK PLAY -> battle | FAIL (flow passed) | Full flow ran: `recv CreateRoom/AddAI/SetReady/StartMatch` -> MatchState -> lobby handed off, battle HUD restored (log lines 58-63). The step then read `#whoami` AFTER the lobby was removed — locator timeout = harness logging bug. |
| B1 campaign PLAY launch | FAIL | `task-4-wire-probe.mjs` Q2: relogin while seated in a match replays `MatchState` (+Turn), so the client correctly rejoined battle and the lobby was gone before the campaign click. Correct product behavior (rejoin parity); walk session isolation flaw (same guest key across sessions). |
| C1 socket abort -> offline pill | FAIL | Same Q2 replay: MatchState replay removed the lobby right after login, so the offline-pill wait ran with no lobby. |
| C2 offline garage banner | FAIL | Cascade of C1 (no `#lobby-status` in DOM). |
| C3 offline quick play refusal | FAIL | Cascade of C1 (no nav rail in DOM). |
| C4 console audit | PASS | Zero pageerrors across the whole run; zero non-allowlisted console errors. |

## Adversarial probes

- **stale_state** — PASS: fixture terrain label asserted `FIXTURE` at login
  (A1) and the label only flips on a compatible live `Turn`
  (`terrain-src[data-live]`); offline C1 asserted it stays `FIXTURE`.
- **misleading_success_output** — PASS: every PASS step asserts a DOM/state
  change after a real click (status text, screen swap, lobby removal), never a
  build-only claim. A7/A3/A4 are explicit before/after status assertions.
- **dirty_worktree** — PASS: log line "git status at walk start" shows exactly
  `M client3d/src/hud.ts`, `M client3d/src/main.ts`, `?? .omo/` (clean start
  recorded before edits earlier in the session).

## Harness notes (recorded invocation)

- CDP lane: chrome `--headless=new --no-sandbox --enable-unsafe-swiftshader
  --use-angle=swiftshader --remote-allow-origins=*
  --remote-debugging-port=9346`, driven by Playwright `connectOverCDP`
  (arcade-mobile-qa-2026-12-10.md Method; original script gone, recreated
  minimal under `.omo/evidence/`).
- Serve: `task-4-serve.mjs` = client3d/dist static + WS /wire pipe (PeerInfo
  first-frame rule copied from tools/wire-relay.mjs); strips the vite
  `base: /otl3d/` prefix — the first run failed on `/otl3d/assets` 404 ->
  HTML-as-JS (`Unexpected token '<'`), fixed and re-run.
- Wire probe: `node .omo/evidence/task-4-wire-probe.mjs` (spawns its own
  ot-server + serve; exits clean).
