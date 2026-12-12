# Gold Runner — 10-12h Perfection Work Plan
Date: 2026-12-12. Source audit: lane st_01a26887 (deep-low, read-only, file:line cited). Repo: /home/mark/omo (Vite 8 + TS, single-file src/main.ts, base /goldrunner/).
Budget: 10-12 hours total. Commit per phase (build green each phase); no phase claims done without fresh browser capture.

## Verified current state (audit-corrected)
- REFUTED vs AGENTS.md: How-to-Play blank-screen bug is FIXED in current code (Mode includes how, showScreen toggles #screen-how). Help text is truthful (Tunnels stay dug for the rest of the level). Do not re-fix; P4 becomes verify-only polish.
- CONFIRMED defects: input leaks (no event.repeat guard :819-835, startGame never clearInput :296, dig re-fires while held :616); scoring duplication WITH value mismatch (code gold +100 :389, drop +50 :461, time x10/s :484, kill +200 :552 vs UI table TUNNEL FALL 200 / GUARDIAN 300 index.html:95); hard-coded 24 in level maps :68,89 vs COLS; exit check COLS-2 :474; dead field game.last :217; fragile loop/timers (rAF :894-902, dt clamp 50ms, setTimeout 2200ms :497-503, bannerTimer 999 sentinel); AudioContext resume unhandled :141, never closed; no test script by design.

## Phases (hours sum 10.5 avg, range 10-12)
P1 Cleanup and truth — 1.5h: delete game.last; reconcile score table vs code values (decide single source, edit BOTH code :389,461,484,552 and index.html:95 in same commit); keep truthful tunnel wording. Acceptance: npm run build green (tsc noUnusedLocals), grep shows one value set.
P2 Input correctness — 1.5h: event.repeat guard in keydown :819-835; clearInput() in startGame :296; dig debounce one-per-press :616. Acceptance: manual hold-space single-dig; fresh game no carried keys; capture mid-dig.png unchanged visually.
P3 Geometry parametrize — 1.5h: replace literal 24 with COLS in level-2/3 normalization :68,89; audit exit check :474. Acceptance: build green; temporary COLS+2 rebuild still loads all 3 levels (then revert constant).
P4 Help UI verify/polish — 1h: confirm HOW TO PLAY shows panel and BACK returns (already functional); accessibility pass on user-scalable=no if trivially safe. Acceptance: screenshots/how.png captured.
P5 Loop/timer robustness — 2.5h: visibilitychange auto-pause; cancel/harden rAF lifecycle (:894-902); unify bannerTimer 999 sentinel with setTimeout 2200ms flow (:497-503, :589, :826, :857) in ONE refactor. Acceptance: background tab pauses level clock; no double rAF after game over/restart; 10-cycle start/restart soak without leak.
P6 Audio hardening — 1h: catch resume() rejection :141; close AudioContext on pagehide/game-over. Acceptance: no unhandled rejection in console during mute/unmute/restart cycle (browser console capture).
P7 Verification captures + soak — 1-2h: fresh captures title/mid-dig/help into screenshots/; full playthrough each level to exit; score table vs awarded points spot-check per event. Acceptance: 3+ fresh pngs dated 2026-12-12+, build green, git status clean except intended files.

## QA invocations (real surface, exact)
cd /home/mark/omo && npm install
npm run build   (tsc && vite build -> dist/ served under /goldrunner/)
npm run dev     (http://localhost:5173/goldrunner/)  OR  npm run preview
Browser capture: open /goldrunner/ -> screenshots/title.png; start game + dig -> screenshots/mid-dig.png; HOW TO PLAY -> screenshots/how.png. Each phase re-runs build + its captures before commit.

## Stop condition
Stop when P1-P7 PASS with build green + fresh captures committed. Any phase failing capture twice: stop, record exact console/network evidence, escalate — never claim fixed from code reading alone.
