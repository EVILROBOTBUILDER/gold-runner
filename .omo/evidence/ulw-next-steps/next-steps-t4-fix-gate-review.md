# Gate Review (fix verification) — todo 4 flap fix, commit 65295f1f

- recommendation: APPROVE (verdict: confirmed, failure_class: none, confidence: 0.95)
- originalIntent: Fix the single gate blocker on todo 4 (OTL3D Phase 2 lobby):
  behind the shipped accept-then-close relay with the server down, the offline
  path hot-flapped (~8067 pill transitions/45s, lobby re-render storm, BACK /
  QUICK PLAY clicks timing out on detached nodes) — without touching
  bridge.ts or inventing server fields.
- desiredOutcome: Commit 65295f1f (client3d/src/main.ts only) makes offline
  flap-resistant: open-then-immediate-close (<1.5s) counts as a failed attempt
  with capped exponential backoff; failed attempts touch only same-value-
  guarded pill/status (no lobby re-render); LoginOk clears the episode (no
  false RECONNECTED claim); a 25s watchdog exhausts into exactly one
  stable-offline render with honest, clickable controls.
- userOutcomeReview: The shipped fix does what the gate's sole blocker
  demanded, verified entirely on my own build and my own probes: pill
  transitions over 45s offline = 2 (gate pre-fix: 8067), lobby DOM mutations
  in the t+30..45s window = 0, and BACK / QUICK PLAY complete in ~30-40ms with
  an honest OFFLINE refusal — not only after the 25s budget (my early-window
  probe at t+6s, mid-reconnect, also clicked clean at 38ms/29ms), which the
  executor's probe never measured. Server-return recovery also works
  mid-session (restart at t+6s -> pill LIVE at t+7s, no reload). No regression:
  the independent gate walk passes 9/9 on my build, including P9, the offline
  quickplay-refusal step that timed out pre-fix.

## Verdict block

```json
{
  "verdict": "confirmed",
  "failure_class": "none",
  "confidence": 0.95,
  "evidence": [
    "own build: npm run typecheck exit 0; npm run build exit 0 -> dist/assets/index-B6m49OOY.js (byte-size 541807, matches claimed hash)",
    "scope: git show --stat 65295f1f = main.ts +104/-15 (numstat exact) + 7 evidence files; git diff 47504f42..HEAD --name-only shows bridge.ts untouched across feature+fix",
    "own passive probe (/tmp/av-t4/passive-out.txt): loaded JS = index-B6m49OOY.js; 2 pill transitions/45s; lobby mutations per window 1,0,0,1(stable render),0; BACK 40ms; QUICK PLAY 28ms honest OFFLINE refusal; pill stable 'WIRE · OFFLINE (NO CONNECTION)'; pageerrors=0",
    "own early-window probe (/tmp/av-t4/early-out.txt): at t+6s mid-reconnect, BACK 38ms, QUICK PLAY 29ms honest refusal, 1 pill transition so far, pageerrors=0",
    "own recovery probe (/tmp/av-t4/recovery-out.txt): server SIGKILL, restarted t+6s -> pill LIVE at t+7s without reload, pageerrors=0",
    "own regression (/tmp/av-t4/gatewalk-out.txt): independent gate-walk.mjs on my build 9/9 PASS incl. P9 offline refusal in-place, pageerrors=0",
    "executor artifacts read + viewed: task-4-fix-offline-stable.png is a real capture (OFFLINE pill, garage offline banner, honest status); task-4-fix-*.log/*.png all present with non-trivial sizes"
  ],
  "repro": [
    "cd /home/mark/worktrees/next-steps-t4/client3d && npm run typecheck && npm run build",
    "cd /tmp/av-t4 && node offline-probe.mjs passive   (45s offline behind task-4-serve.mjs accept-then-close pipe)",
    "cd /tmp/av-t4 && node offline-probe.mjs early     (clicks at t+6s mid-reconnect)",
    "cd /tmp/av-t4 && node recovery-probe.mjs          (server restart inside budget -> LIVE)",
    "cd /tmp/gatewalk && node gate-walk.mjs            (independent P1-P9 regression)"
  ]
}
```

## Blockers

None. The gate's sole todo-4 blocker (C1-offline-honest-state /
C3-offline-quickplay-refusal flap) is resolved in the shipped topology by
commit 65295f1f, reproduced independently above.

## Checked artifact paths

- worktree /home/mark/worktrees/next-steps-t4 HEAD 65295f1f; `git show --stat`
  + full main.ts diff read (episode state, enterStableOffline,
  clearOfflineEpisode, onDrop flap guard, onReconnected no longer claims
  RECONNECTED, onGiveUp -> enterStableOffline); numstat main.ts +104/-15 exact
- scope: `git diff --name-only 47504f42..HEAD -- client3d/src/wire/bridge.ts`
  empty (bridge untouched); fix diff adds no sendMessage/new message types
  (grep of added lines) — no invented server fields
- relay shape re-read: tools/wire-relay.mjs net.connect + tcp error/close ->
  ws.close (accept-then-close); serve pipe task-4-serve.mjs mirrors it
- gate report under review: .omo/evidence/ulw-next-steps/next-steps-t4-gate-review.md
  (sole blocker = offline flap); executor fix evidence:
  .omo/evidence/task-4-fix-offline-probe.{log,mjs}, task-4-fix-regression-gatewalk.log,
  task-4-fix-{offline-stable,offline-clicks,regression-offline,regression-rooms}.png
  (stable png viewed directly)
- own artifacts: /tmp/av-t4/offline-probe.mjs, recovery-probe.mjs,
  passive-out.txt, early-out.txt, recovery-out.txt, gatewalk-out.txt,
  shots/stable-0f2a3c2a.png, shots/early-f7ac3c7f.png; prior reviewer's
  /tmp/gatewalk/gate-walk.mjs + probe2/probe3-out.txt (pre-fix baseline 8067)
- cleanliness: git status clean in t4 worktree AND main mirror checkout
  (/home/mark/omo, branch main) after all runs; ports 8791/8793/8897/27001/
  27003/27017 free; no stray ot-server/serve processes (my probe processes
  self-terminated in finally blocks)

## Per-element findings

1. Scope/build: exact claim. main.ts only (+104/-15), bridge.ts untouched,
   typecheck+build exit 0 on my run, bundle index-B6m49OOY.js identical to
   claimed (stale_state PASS — my probes recorded the loaded JS URL from
   performance entries and it is my fresh build's hash).
2. Flap fix behavior (misleading_success_output PASS — my own counts, not
   their log): 2 pill transitions/45s vs gate's 8067; late-window (t+30..45s)
   lobby mutations 0; windows 1,0,0 then exactly 1 mutation at the stable
   render (~25s watchdog) — matches "one stable-offline render" claim.
3. Clickability: BACK/QUICK PLAY ~30-40ms both late (t+45s) and early (t+6s
   mid-reconnect) — stronger than the executor's late-only measurement.
   QUICK PLAY refuses with the exact honest OFFLINE status; nothing sent.
4. Recovery (claim-adjacent, untested by executor): server restart inside
   budget -> LIVE in ~1s via LoginOk clearing the episode; onReconnected no
   longer strobes RECONNECTED (observed: exactly 1 transition, straight to
   RECONNECTING; no RECONNECTED text in any of my runs).
5. Regression: independent gate-walk 9/9 on my build (login, rooms refresh,
   garage respec reply, weapons honest refusal, 91 campaign rows, quick-play
   handoff, offline pill, P9 offline refusal in-place), pageerrors=0.
   Fresh guest key per session in all my probes (randomBytes hex).
6. dirty_worktree PASS: both checkouts clean; writes confined to the t4
   worktree (dist gitignored), /tmp/av-t4, and this gitignored evidence dir.

## remove-ai-slops / programming pass (direct, over diff + evidence scripts)

Skills `remove-ai-slops`/`programming` not available this session; applied
their documented criteria directly. Findings: no tautological, deletion-only,
or implementation-mirroring tests (commit adds no unit tests; the probe
scripts assert DOM/state/click outcomes after real input — behavior, not
mirrors). No unnecessary production extraction: the episode guard lives inside
existing main.ts handlers; setPill/setStatus same-value guards are two-line
changes at the existing seams. No placeholder shipped as feature (stable-
offline render is fully wired; recovery path works). Minor maintenance notes
(not blockers): the offline episode is now the subtlest state machine in
main.ts (four flags + two timers + watchdog) — the in-code comments carry the
why well; FLAP_OPEN_MS=1500 and the 25s/8s constants are magic-but-commented.
After stable-offline, recovery requires reload — stated honestly in the UI
copy ("reload to retry"), accepted as designed.

## Evidence gaps / not inspected

- Physical-mouse click-loss rate offline: inferred from node-attachment
  (0 late mutations, instant real clicks at two windows), not measured with a
  human-path input device — same inference class as the original gate review.
- Deploy/staging claim from the original todo 4: NOT re-inspected (outside
  this fix's scope; no deploy artifact in the fix commit).
- Post-stable-offline (t>25s) server-return behavior: by design no retry
  (honest reload copy); verified by code read + the t+30s stable render in my
  passive probe, not by a restart-after-stable experiment.
- Slow-flap shapes (open held >1.5s then close): not probed; the shipped
  relay's close is immediate, which is the topology the blocker named.
- One discarded run: my first passive-probe attempt crashed on a bug in my
  own harness (window referenced from Node); fixed and rerun clean — the
  crashed run is not counted as evidence either way.
