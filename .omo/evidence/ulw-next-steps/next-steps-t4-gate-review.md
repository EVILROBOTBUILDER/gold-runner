# Gate Review — plan todo 4 (OTL3D Phase 2 lobby parity), commits 0eb89eb7 + 657cd3dc

- recommendation: REJECT (verdict: needs-fix, failure_class: product, confidence: 0.8)
- originalIntent: Wire the 3D client's lobby to the real ot-server (rooms browser,
  in-room seats, garage, weapons, campaign, quick play) with honest offline/refusal
  states — no invented server fields, bridge.ts untouched.
- desiredOutcome: Commits on ulw/next-steps-t4 (feature: hud.ts+main.ts only; evidence:
  10 files), typecheck+build exit 0, a CDP walk whose PASS steps are click-asserted and
  whose FAIL steps are root-caused per step (harness flaw vs server-honest vs defect),
  deploy staged-only, ports cleaned up.
- userOutcomeReview: The lobby wiring itself is real and works — independently
  re-observed end-to-end on my own build (login whoami, rooms refresh reply, garage
  respec reply, weapons honest refusal, 91 campaign rows, quick-play handoff to
  battle), and every claimed message/field exists in crates/ot-server/src/lobby.rs.
  One shipped defect blocks approval: the new offline path (main.ts onDrop wiring,
  introduced by 0eb89eb7) hot-flaps forever behind the shipped relay topology when
  the server is down — pill strobing, lobby re-rendering ~10-20x/s, real clicks
  timing out on replaced nodes. The executor's root-cause doc attributes the C1-C3
  failures solely to the MatchState-replay cascade; with session isolation fixed,
  the offline clicks still cannot complete, so the attribution is incomplete and
  the claimed C1/C3 offline-honest-state outcome is not met in the shipped topology.

## Verdict block

```json
{
  "verdict": "needs-fix",
  "failure_class": "product",
  "confidence": 0.8,
  "evidence": [
    "own build: npm run typecheck exit 0; npm run build exit 0 -> dist/assets/index-DlGy5Fs4.js (base /otl3d/)",
    "own walk (/tmp/gatewalk/gate-walk.mjs): P1-P6, P7, P8 PASS, pageerrors=0",
    "offline flap: /tmp/gatewalk/probe3-out.txt — pill transitions=8067 in ~45s, lobbyMut=1344 in t+30..45s window",
    "offline click timeout: /tmp/gatewalk/probe2-out.txt — BACK locator.click 30s timeout, element detached retrying",
    "server replay logic: crates/ot-server/src/lobby.rs establish() seated_room fallback -> match_state_message",
    "relay shape: tools/wire-relay.mjs:112 net.connect, :153-162 tcp error/close -> ws.close (accept-then-close)"
  ],
  "repro": [
    "node /tmp/gatewalk/offline-probe3.mjs  (spawn ot-server+serve, login, SIGKILL server, watch #lobby-screen mutations + pill transitions)",
    "node /tmp/gatewalk/gate-walk.mjs       (full lobby tour + offline phase; P9 click times out on Node detachment)"
  ]
}
```

## Blockers

1. violatedCriterion: `C1-offline-honest-state` / `C3-offline-quickplay-refusal` (claimed
   walk criteria: "abort the socket -> offline pill + honest status, zero throws";
   "offline QUICK PLAY refuses honestly", root-caused in task-4-walk-root-causes.md
   solely to the MatchState-replay cascade).
   observation: With the cascade removed (fresh guest key), the pill does go offline
   and banners render with zero pageerrors — but the new main.ts onDrop handler
   (re-arm + renderLobby() + wire.reconnect() per drop, added by 0eb89eb7; absent
   pre-commit) plus the shipped relay's accept-then-close on upstream refusal
   produce a permanent false-open flap: 8067 pill transitions in ~45s, lobby subtree
   ~1344 mutations (t+30..45s), and real clicks on BACK/QUICK PLAY time out with
   "element was detached from the DOM, retrying" — offline lobby controls are
   unusable in the shipped server-down topology, and the 25s reconnect budget never
   exhausts because every flap looks like a successful reconnect.
   evidencePointer: `/tmp/gatewalk/probe3-out.txt` (t+45000ms lobbyMut=1344,
   "total 8067"); `/tmp/gatewalk/probe2-out.txt` (30s click timeouts);
   `client3d/src/main.ts` onDrop (0eb89eb7 diff); `tools/wire-relay.mjs:112,153-162`;
   `client3d/src/wire/bridge.ts:545-575` (reconnect loop breaks on any open).

## Checked artifact paths

- worktree /home/mark/worktrees/next-steps-t4, HEAD 657cd3dc; `git show --stat` both
  commits (0eb89eb7 = hud.ts+main.ts only, +1149/-39; 657cd3dc = 10 evidence files);
  `git diff --name-only 47504f42..0eb89eb7` confirms wire/bridge.ts untouched
- full feature diff read (0eb89eb7 hud.ts + main.ts): handlers for RoomList, RoomState,
  MatchState, LeftRoom, GarageUpdate, GarageAllocateUpdate/GarageRespecUpdate,
  WeaponUpdate, MissionList reply; senders ListRooms/CreateRoom(6 args)/JoinRoom/
  LeaveRoom/GarageList/RespecGarage/WeaponList/MissionList/AddAI/SetReady/StartMatch
- field cross-checks vs server builders: LobbyRoomRow ⊆ room_summary_json
  (lobby.rs:8237), LobbyWeaponRow ⊆ weapon_json (lobby.rs:7013), LobbyMissionRow ⊆
  MissionList rows (lobby.rs:1498), LobbyGarageView/Track ⊆ garage_json (lobby.rs:6932)
  — no invented server fields in any of the four spot-checks
- `.omo/evidence/task-4-lobby-walk.log` (full read), `task-4-walk-root-causes.md`,
  `task-4-serve.mjs`, `task-4-lobby-walk.mjs` (spawn mechanics), shots
  02-rooms.png (viewed: real room-browser capture, WIRE·LIVE, "Player · LV 1",
  NOT-IN-THIS-SLICE honest buttons), 04-garage.png, 06-campaign.png (exist, non-trivial sizes)
- server logic read: lobby.rs establish() (~3113-3181, seated_room fallback replays
  match_state_message on login), auth.rs:1809 + lobby.rs:11632 (WeaponUpdate
  ok:false "the weapons list is unavailable here"), lobby.rs:7562 GarageRespecUpdate
- own artifacts: /tmp/gatewalk/gate-walk.mjs + shots g1-g6a, offline-probe.mjs
  (1568 body mutations/2s, BACK node replaced, programmatic click navigates),
  offline-probe2.mjs, offline-probe3.mjs + probe-out.txt, probe2-out.txt, probe3-out.txt
- port/cleanliness probes: ss before/after (8790/8791/9346/9347/27000/27001 all free),
  `git status` clean in both t4 worktree and main checkout (/home/mark/omo, branch main)

## Per-element findings (all independently observed unless marked)

1. Commit scope: exactly as claimed. bridge.ts untouched (name-only diff). Worktree
   and main-mirror checkout both clean at review end (dirty_worktree PASS).
2. Typecheck + build: re-run by me in client3d — both exit 0. My dist hash
   `index-DlGy5Fs4.js`, served under stripped /otl3d/ prefix parity with production
   base (stale_state: my walk ran on MY build of committed source; executor walked
   the pre-commit dirty tree whose status line matches the committed files).
3. Real handler wiring: confirmed by diff read + my live walk (P1-P6). Starters send
   the exact frames the server logs received in the executor's log and in mine.
4. No invented fields: four payloads cross-checked field-by-field (above).
5. Login (A1 adjudication): executor harness flaw CONFIRMED. Seeding
   `otl.playerName` before load gives whoami "GATE-QA-1 · LV 1" and pill LIVE
   (my P1); their screenshot shows "Player · LV 1" — the name seed never happened.
6. Rooms refresh (A3) + bad-code refusal (A4) + leave (A6): CONFIRMED live by me
   (P2 refresh renders reply; refusal/leave paths are the same needWire/status
   machinery, code-read).
7. Garage respec (A7): CONFIRMED — real RespecGarage reply landed ("RESPEC DONE."
   observed in my P4 banner capture; my P3 wait fired on the outgoing status text,
   a weakness in my probe, noted). Server frame GarageRespecUpdate {ok, refunded,
   replayed, garage} exists (lobby.rs:7562).
8. Weapons (A8 adjudication): server-honest CONFIRMED. MemoryStore answers
   WeaponUpdate ok:false; my run rendered "ARSENAL REFUSED: the weapons list is
   unavailable here" (P4) — exact server string (auth.rs:1809). 442-row render
   against a DB store remains a follow-up, correctly out of scope here.
9. Campaign (A9): CONFIRMED — 91 camp-play controls in my run (P5), matching claim.
10. Quick play (A10 adjudication): flow CONFIRMED (P6: lobby removed, #hud visible);
    their step failure was the post-handoff #whoami read — harness logging bug, as claimed.
11. Campaign PLAY (B1) + offline cascade (C1-C3) root cause: CONFIRMED in server
    code — establish() falls back to seated_room(account) when no explicit room id
    and re-sends match_state_message (lobby.rs ~3130-3181); the walk reused one guest
    key after A10 seated it in a match. My fresh-key phase (P7) logged in clean with
    no replay, then pill went offline on server kill (P8) — isolating the cascade.
12. Offline honest refusal code path: needWire() (main.ts) gates quickplay/rooms/
    garage/weapons/campaign with "OFFLINE — X needs a live server connection..."
    and sends nothing; garage panel renders OFFLINE banner (observed P8/probe2).
13. BLOCKER (above): offline flap loop in shipped topology. Executor attribution
    for C1-C3 is first-cause correct but incomplete: post-isolation, BACK/QUICK PLAY
    real clicks still time out (probe2) because onDrop re-renders the lobby on every
    false-open flap (~180 pill transitions/s measured). C3's refusal text is
    code-verified but was not live-clickable in this topology.
14. Console audit (C4): CONFIRMED — zero pageerrors in every one of my runs.

## remove-ai-slops / programming pass (direct, over diff + evidence scripts)

Skills `remove-ai-slops`/`programming` not available this session; applied their
documented criteria directly. Findings: no tautological or deletion-only tests
(the commit adds no unit tests; evidence walk scripts assert DOM/state changes
after real clicks — behavior, not implementation mirror). No unnecessary production
extraction: hud.ts builders are the existing render pattern of the file. No
placeholder/stub shipped as feature (every button sends a frame or an honest
reason). Minor maintenance notes (not blockers): per-type renderLobby() calls in
handleLobbyMessage duplicate the switch in renderLobby (drift risk if a new screen
is added); P3-style "status changed" assertions can fire on the outgoing optimistic
text — reply-text assertions (as in A7's intent) are the stronger pattern.

## Evidence gaps / not inspected

- Deploy claim ("DELIVERED-FALLBACK staging-only, nest untouched"): NOT INSPECTED —
  no nest access or deploy artifact in the worktree evidence.
- C3 live click-through of the refusal text: blocked by the blocker flap in the
  relay topology; code-inspected only (needWire path above).
- Physical-mouse click loss rate offline: inferred from node-replacement rates +
  Playwright detachment retries, not measured with a human-path input device.
- Executor's wire-probe output file: only the script is committed (no output log);
  its Q1/Q2 claims were instead verified via server code + my own probes.
- Shots 04-garage.png / 06-campaign.png: existence + size verified; 02-rooms.png
  viewed directly; the other two not opened (walk log + my own g2/g4 captures cover
  the same surfaces).

## Adversarial classes

- misleading_success_output: PASS for wiring claims — my own walk on my own build
  (P1-P8) reproduced login/rooms/garage/weapons/campaign/quickplay/offline-pill
  with click-asserted state changes, pageerrors=0.
- stale_state: PASS — served dist built by me from committed 0eb89eb7
  (index-DlGy5Fs4.js); executor's walk predates the commit on the same two files
  (their walk-start git status), so executor captures are pre-commit-tree evidence,
  superseded by mine on committed source.
- dirty_worktree: PASS — t4 worktree clean, main mirror checkout clean on `main`,
  all gate ports (8790/8791/9346/9347/27000/27001) free after my runs; my probe
  scripts live in /tmp/gatewalk (outside both checkouts), servers/browsers killed.
