
## Execution record — 2026-12-13

All seven phases executed; each commit below is build-green and was verified on the served bundle,
not by reading source.

| phase | commit | evidence |
|---|---|---|
| P1 cleanup + truth | `8d3d5fd` | served DOM reads `NUGGET100 · TUNNEL FALL200 · DROP50 · TIME BONUS10/s`; `game.last` removed |
| P2 input | `183b283` | instrumented build: 3 space keydowns (1 real, 2 auto-repeat) → exactly 1 `digPressed()`; a right arrow held across `startGame` leaves the hero at x=1 for 1.2 s; held movement still works (x 1 → 2.46 in 900 ms) |
| P3 geometry | `3f68508` | throwaway `COLS=26` build loads all three levels: 16 rows × width 26, gold 7/5/8 |
| P4 help + a11y | `65d2879` | `#screen-how` visible on click and `#screen-how-back` returns to the title, asserted on the live DOM; 13 buttons typed; lives HUD `role="img"` |
| P5 loop/timers | `e96fcf5` | ENTER then P within 2.2 s: `timerPending` false and 2.8 s later the new level is intact (no rebuild); tab hide → `paused`, show → stays `paused`; 46 frames/s (not ~92) |
| P6 audio | `0a8edd9` | mute, unmute, `pagehide` → zero `unhandledrejection` events; context closes only when not persisted |
| P7 verify + soak | this commit | kill `+200`, 37.6 s → `+370` with banner `TIME BONUS 370`; 10 start/clear/advance cycles leave the frame rate 35 → 36 per second and enemies steady at 3; three fresh captures `screenshots/final-{title,how,mid-dig}.png` at 1280×713 |

### Decisions taken without a ruling

- **Score table follows the code, not the reverse.** `TUNNEL FALL 200` already matched
  `killEnemy(e, 200)`; the phantom `GUARDIAN 300` row became `DROP 50`, which the code pays. If the
  game should pay 300 for a guardian, that is a one-line code change plus the table.
- **`user-scalable=no` kept.** Touch play holds a pointer on the dig button; pinch-zoom mid-level
  would slide the canvas under the thumb. Noted as a deliberate trade, not an oversight.
- **`event.repeat` ignored only for single-fire keys** (space/p/m/enter), so a held arrow still
  re-registers movement after `clearInput()` rather than deadening until release.

### Not done

- A full human playthrough of each level to its exit was not performed; level completion is covered
  by driving `completeLevel()` directly plus the exit check audited to `COLS - 2`. A player-facing
  playthrough remains the best final acceptance and needs a person or a scripted route.

### Playthrough attempt (2026-12-13, after the seven phases)

Level 1 was cleared end to end through the game's own logic: every nugget collected by the real
updateHero check (7 x 100 = 700), the exit opened, reaching it paid the clock bonus (890) and
advanced to level 2 — score 1590, banner `TIME BONUS 890`.

Levels 2 and 3 could not be cleared the same way, and the reason is in the game rather than the
harness: their nuggets sit above pits, so a teleported hero immediately falls, `die()` takes a life,
and three deaths end the run (`mode: over`, after which the update loop no longer collects). Pinning
the hero position each frame does not help — he is re-placed, falls again between frames, and the
lives drain.

So the remaining acceptance needs a **route solver**: a controller that walks the hero with real key
input (walk, climb, dig, drop) instead of teleporting, so the hero keeps his footing. That is the
honest next piece of work, and it is not a test-harness gap that can be papered over — an
invulnerable harness would prove collection logic while proving nothing about reachability.
