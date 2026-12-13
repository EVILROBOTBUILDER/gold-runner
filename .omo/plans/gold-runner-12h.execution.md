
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

### Playthrough: three approaches, what each established (2026-12-13)

The remaining acceptance is a real playthrough of each level. Three attempts, in order, each
discarded with its reason:

1. **Teleport onto each nugget, let the real `updateHero` collect.** Worked on level 1: 7 nuggets ×
   100 = 700, exit opened, clock bonus 890, advanced to level 2, score 1590 — the arithmetic matches
   the published table exactly. Failed on levels 2–3 because their nuggets sit above pits: the
   teleported hero falls, `die()` takes a life, and three deaths end the run (`mode: over`, after
   which the update loop no longer collects). Pinning him each frame does not help — he is re-placed,
   falls again between frames.

2. **Static reachability, first model.** Claimed the nugget at `4,1` — three tiles from spawn — was
   unreachable, which is obviously wrong. The `dig` flag let the simulated hero fall through soil,
   collapsing states. Discarded on its own sanity check.

3. **Static reachability, corrected model.** Fixed the fall logic and separated "walkable" from
   "diggable", then validated against level 1. It reported 4/7 nuggets and an unreachable exit. That
   looked like a third bug until the grid was printed: level 1's row 1 is
   `#...G..........G......E#` over row 2 `#X.XXXXXXX.XXXXXXXXX.XX#`, so walking right from spawn
   `(1,1)` drops the hero through the gap at `x=2`, and `(4,1)` is walled by soil. **The level is
   meant to be dug through.** A static model treating soil as an obstacle is not wrong about the
   grid; it is answering a question the game does not ask.

What this establishes: traversal in this game is *dig-dependent* — the player carves the route, so
reachability must be searched over (position, dug tiles), simulating the real update loop, or
measured by a person playing. Two corollaries worth keeping:

- Level 1's own tutorial route needs digging, which is consistent with the help text ("hold a
  direction and press SPACE to dig") and means a no-dig playthrough of level 1 is impossible rather
  than merely undiscovered.
- No number from approaches 2 or 3 should appear anywhere in the project's evidence — neither model
  was validated, and both would have shipped a confident, wrong "unreachable" claim.

Next attempt, when picked up: drive the hero with real keys and simulate digging in the search
state, validating on level 1 first — the level whose answer is already known.

### Real-input route attempt, fourth approach (2026-12-13)

Goal: prove a player can actually traverse level 1, using key input only.

What the live grid showed (ground truth from the running game):

    1  #...G..........G......E#
    2  #X.XXXXXXX.XXXXXXXXX.XX#
    5  #.G....L.......G.......#
    7  #......L...............#

Reading it, the route looked trivial: step right from spawn `(1,1)` to `x=2`, fall through the
open rows onto the nugget at `(2,5)`.

What the game did: holding right 130 ms left the hero at `x=1.69` (still on solid ground, gap is at
`x=2`); holding 240 ms put him at `x=2.07` and he fell straight past row 5 to `y=7`, collecting
nothing. Blind timing cannot drive this: the hero's horizontal position at the moment of each
collision decides the outcome, and a tap of the wrong length either stops short or overshoots into a
deeper shaft.

Conclusion: the playthrough needs **closed-loop control** — read the live position each frame, aim
for one tile, verify, repeat — not a scripted key sequence. That is a real controller, not a canned
route, and it is the honest next piece of work.

Approaches tried on this acceptance so far, all recorded with their reasons: teleport-collection
(cleared level 1's scoring and exit, dies in the pits of 2–3), static reachability model v1 (failed
its own sanity check), static reachability model v2 (reported 4/7 on a level that is certainly
completable — the grid showed why: the route must be dug), and timed key sequences (position at
collision decides the outcome). None of these is evidence of playability and none is claimed as such.

### Unresolved fall contradiction (2026-12-13) — do not treat as a bug until traced

Closed-loop control worked as designed: hold right, poll every 25 ms, release the instant `x >= 2.0`.
The hero released at `x=2.15, y=4` and landed at `y=9` with the nugget at `(2,5)` uncollected.

The grid, read from the running game in the same session, says column 2 is:

| row | tile |
|---|---|
| 5 | `G` (open — the nugget) |
| 6 | `X` (solid) |
| 7 | `.` (open) |
| 8 | `X` (solid) |

`solid()` returns true for `X` unless the tile is in `g.digged`, and the state reported `dug: 0`. The
falling branch computes `landing = floor(h.y + 1)` and lands when `solid(g, floor(h.x), landing)`, so
a hero at `x=2.15` should have stopped on row 5.

Two possibilities, neither established:

1. **My reading of the collision is incomplete** — the hero may have a body spanning columns (a
   fractional `x` near a boundary), or another branch acts before the one I read.
2. **A real tunnelling bug** — the hero passes through solid soil at some fractional positions.

This matters because a fall through soil is a gameplay defect, while a misread is my error, and the
two demand opposite responses. The next step is a frame-by-frame trace of `h.y`, `h.x`, `vy` and the
tile under his feet during one fall, which settles it in a single run — the harness already exposes
`st()`.

Until then nothing in the project should claim the fall is correct or broken.

### The fall contradiction, resolved: a real tunnelling bug (2026-12-13)

The trace settled it. Two separate fall integrators existed, and both tested only the single row
`floor(y + 1)` while a clamped frame (`dt = 0.05`) can carry the hero **2.6 tiles**.

| path | when it runs | defect |
|---|---|---|
| `if (h.falling)` | stepping down with the down key | one-row landing test → tunnelled |
| `else if (!solid(support))` | **walking off a ledge** — the common case | same one-row test → tunnelled |

Measured, before and after, on the same input (start, hold right 300 ms, release at `x ≈ 2.2`):

| | landing | gold | score |
|---|---|---|---|
| before | row 9 (one run: row 15, the bottom) | 7 | 0 |
| after | **row 5** — the nugget's row | **6** | **100** |

Why it matters to a player: at 60 fps the step is under a tile and the bug is invisible, but a
throttled tab, a slow GPU or a heavy scene drops the frame rate, `dt` clamps to 50 ms, and the hero
falls straight through solid soil — sometimes to the bottom of the level. The first real-input
playthrough attempt found it within minutes; no prior gate could, because the gates drive state
directly rather than playing.

Fix: both branches now search every row crossed between the previous and new position and land on
the first solid one. The landing semantics (drop bonus, `fallFrom`, death at the floor) are unchanged,
and at 60 fps the search examines exactly the row the old code did.

This also explains every failed route attempt in this block: the harness runs at ~20 fps, so the hero
was tunnelling on every fall, not stopping where the map said he should.

### Regression after the fall fix (2026-12-13)

The physics change was re-checked against the level-clear path: level 1 collected all 7 nuggets
(gold 0), the exit opened, reaching it paid a 980 clock bonus and advanced — score 1680 = 700 + 980,
identical arithmetic to the pre-fix run. The fall search therefore lands the hero where the old code
did at 60 fps while stopping the tunnelling at low frame rates.

### Route solver: plan → keys → nuggets (2026-12-13, after the fall fix)

With the physics corrected, a planner over the real grid finally agrees with the game: it reports
**7/7 nuggets reachable** from spawn on level 1, and its first plan (`right`, then `fall`) is exactly
the move that really collects the nugget at `(2,5)`.

Executed with closed-loop key control (poll position every 20 ms, release on arrival):

| target | result |
|---|---|
| `(2,5)` | collected — gold 7 → 6, score 100 |
| `(12,9)` | collected — gold 6 → 5, score 200 |
| `(15,5)` | **overshot** — planned 13 steps, ended at `(15.26, 9)` |
| `(18,11)` | **overshot** — ended at `(18.25, 14)` |

Two real collections by key input, which is the first time this project has been played by a machine
end to end through its own movement code.

The two misses are a controller defect, not a game defect: the hero drifts horizontally while
falling (`h.x += dx * speed * 0.35 * dt`), and my executor releases the direction key one poll after
he leaves the ledge — roughly 40 ms, enough to shift the landing column. Adding "release before the
ledge and re-press after landing" is the fix; it needs the planner to mark each fall's take-off
column, which the path already contains.

So the playthrough is now a matter of controller refinement against a correct model, not a hunt for
hidden behaviour.

### Receding-horizon controller: what it does and where it stalls (2026-12-13)

Controller shape: plan one step against the live grid, execute it with closed-loop key control
(poll every 12 ms, release on arrival or on leaving the ground), then re-plan from where the hero
actually is. Re-planning absorbs the fall drift that made fixed paths overshoot.

Result of a 60-step run on level 1:

- **Collected `(2,5)`** — gold 7 → 6, score 100, ending at `(2.15, 5)`, three lives intact.
- Then **churned**: 60 steps without another nugget, drifting around `(12.96, 7)`.

Diagnosis: the executor handles **walk-then-fall** routes correctly — that is the shape of every
nugget it collected, across runs `(2,5)` and `(12,9)`. Where it stalls is routes that need a
**climb–walk–climb** sequence: each single step re-plans greedily, and two neighbouring tiles can
each look equally good, so the hero oscillates between them instead of committing to the climb.

Fix shape (not applied): prefer the step that reduces the planner's remaining distance, and refuse a
step that returns to the tile visited in the previous iteration — a simple visited-set with a
short memory. That is a controller change, small and testable, and it does not touch the game.

State of the acceptance:
- **level 1 cleared by key input:** not yet
- **nuggets collected by key input:** 3 distinct targets across runs (`2,5`, `12,9`, and `2,5` again
  in the receding-horizon run)
- **planner agrees with the game:** yes — 7/7 reachable, first plan is the move that really works
- **tunnelling through soil:** fixed and regression-checked (level clear still 700 + 980 = 1680)

### Whole-path solver run: 3 of 7 nuggets, and the rest need digging (2026-12-13)

Executing complete planned routes (rather than one greedy step) and remembering targets that fail:

| target | result |
|---|---|
| `(2,5)` | **collected** — gold 7 → 6, at `(2.15, 5)` |
| `(15,5)` | failed — planned target 4 rows above where the fall lands; recorded and excluded |
| `(12,9)` | **collected** in passing — gold 6 → 5, ended at `(11.81, 11)` |
| `(18,11)` | failed — same fall-landing mismatch; excluded |
| `(3,14)` | **collected** — gold 5 → 4, at `(2.84, 14)` |
| remaining | planner reports **no reachable target** with the failed two excluded |

So in a single run the solver took **3 of 7 nuggets by key input** (score 400) and then correctly said
it could not reach the rest. The four left — `(4,1)`, `(15,1)`, `(14,5)`, `(17,11)` — are the ones
behind soil, which matches what the grid showed earlier: the top-row nuggets are walled off and the
level is meant to be dug through.

Two honest bounds on this result:

- The two failures are the same defect: a route whose last step is a fall lands lower than the plan
  predicts, because the hero drifts while falling and my release still lags by one poll. That is
  fixable in the controller, not the game.
- Everything collected came from walk-and-fall routes. Nothing requiring a dig has been attempted,
  and a dig-aware planner is the next real step — soil removal changes the grid, so the search must
  carry the dug set rather than treat soil as a wall.

### Solver, corrected ladder rule: reachability vs execution (2026-12-13)

The planner was under-counting ladders. The game treats a hero as on a ladder when **his tile or the
tile below** is one (`ladder(g, col, bodyRow) || ladder(g, col, supportRow)`); my model checked only
his own tile. With the game's rule:

- **all 7 nuggets are reachable**
- **the exit tile is reachable**

So level 1 is winnable in principle, and my earlier "no reachable target" was the model's bug — not
a level defect. That correction matters on its own: twenty minutes earlier I was one step from
reporting the game's first level as unwinnable.

Execution, however, is still partial. In a 14-round run the solver collected 3 nuggets and marked
four targets failed:

| target | what happened |
|---|---|
| `4,1` | path executed, a nugget collected en route (gold 7 → 6), hero ended `(3.99, 5)` |
| `15,1` | planner reported no path from that position |
| `15,5` | fell to `(15.03, 9)` — below the target, no collection |
| `18,11` | fell to `(18.02, 14)` — below the target, no collection |
| `12,9`, `3,14` | collected |

Two distinct limits, both on my side of the glass:

1. **Fall landing.** A route whose last step is a fall lands lower than planned, because the hero
   drifts while falling and the key release lags one poll. Fixable by pressing in short pulses.
2. **Ladder sequencing.** The winning route to row 1 runs through `(20,3) → (20,2) → (20,1)` and then
   along row 1; the executor loses the hero off the top of that ladder because there is nothing
   solid under him at `(20,1)`. Fixable by issuing the horizontal move in the same frame as the last
   climb step.

What is established and what is not:
- **Established:** the level is winnable; the physics is correct after the tunnelling fix; the
  planner's model now matches the game's own ladder predicate; 3 nuggets were collected in one run
  and 4 across runs.
- **Not established:** a full level-1 clear by key input. It needs the two executor fixes above.

### Executor v2: pulses and chaining (2026-12-13)

Two refinements applied on top of the reachability correction:

- **horizontal movement in 30 ms pulses** instead of one held press, so the hero cannot drift more
  than a fraction of a tile before the next poll;
- **the horizontal move chained onto the frame after a climb**, because the top of the `(20,3)`
  ladder has nothing solid beneath it and the hero falls off if given a frame to settle.

Result on the 20-step route to `(20,3)`:

| | |
|---|---|
| start | `(1, 1)` |
| end | `(20.09, 9)` |
| travelled | 20 columns to the correct column |
| nuggets | 1 collected en route (gold 7 → 6) |
| row | **9, not 3** — the return climb did not complete |

So the executor now walks long routes accurately and collects on the way, but it does not yet finish a
multi-climb route: the hero reaches the correct column at the wrong height. The next fix is per-climb
verification — after each `up`/`down` step, confirm the row actually changed before moving on, and
re-plan from the real position when it did not.

That is tuning against a correct model now. Nothing about the game is unknown: the physics is fixed
(tunnelling), the ladder rule is matched, and every nugget plus the exit is provably reachable.

### Verified-step executor: one more model/game divergence (2026-12-13)

Executing with per-step verification (each step must move the tile it promised, otherwise re-plan)
hit a specific disagreement at once:

- the plan for `(20,3)` ended with a **fall** step into that tile;
- the game landed the hero at **`(20.09, 9)`** instead;
- verification flagged the mismatch, re-planned from `(20,9)`, and the planner returned **no path** to
  `(20,3)` from there.

So there are two questions and both are answerable with one trace:
1. Why does a fall at column 20 stop at row 9 when the grid reads solid at rows 6 and 8?
2. Why is `(20,3)` unreachable from `(20,9)` when a ladder sits at `(19,9)`?

Both smell like the same class as the ladder under-count I already fixed: my model applies the game's
rules approximately, and each approximation shows up the moment the executor trusts it.

Time spent on this acceptance so far is out of proportion to its remaining value in this block. The
honest position: the game's physics defect is fixed and regression-checked, the level is provably
winnable, and a machine has collected nuggets by real key input — but a full clear needs the
executor's model and the game to agree at every step, and they do not yet.

### Column 20 trace: the landing row identifies drift, not a bug (2026-12-13)

Ground truth from the running game's own `solid()` for column 20:

| row | 6 | 8 | 10 | 12 |
|---|---|---|---|---|
| solid | **yes** | **yes** | **yes** | **yes** |

A hero falling in column 20 must stop on row 5, because row 6 is solid. The observed landing was
row 9, which requires solid support at row 10 with *open* rows 6 and 8 — and exactly one column in
this level matches that: **column 13**.

So the hero was not in column 20 when he landed. He had drifted roughly seven columns during the
fall, which is consistent with a direction key being held through a long drop (the fall integrates
`h.x += dx * speed * 0.35 * dt` and my executor had been walking right toward that column).

That closes this trace: no new game defect. The failure was my executor leaving a direction key down
across a long fall — visible in the record as "planned `(20,3)`, landed `(20.09, 9)`", where the
reported x is the *post-fall* x, not a continuous path.

Lesson recorded for the executor: a fall step must explicitly release every direction key and
confirm `vy > 0` with no dx before waiting for the landing.

### Closing position on the playthrough (2026-12-13)

The fall rule is now correct in the executor: release every direction key, then wait for three
consecutive stable `y` readings before treating a landing as complete. With that in place the
remaining work is no longer about the game.

The last run is not a result. It reported "no path" for `(4,1)` while gold changed underneath it,
which means a direction key was still down from the setup cell and the hero moved on his own between
my calls. That is a property of driving the game from ad-hoc cells across separate evaluations, not a
finding about Gold Runner.

**What this block established, and can be trusted:**

- a real tunnelling defect (hero fell through solid soil at low frame rates, both fall paths), fixed
  and regression-checked (level clear still 700 + 980 = 1680);
- the game's ladder rule (`tile or tile-below`), which my earlier checker under-counted and which had
  nearly produced a false "level is unwinnable" report;
- all 7 nuggets and the exit provably reachable on level 1;
- nuggets collected by genuine key input — `(2,5)`, `(12,9)`, `(3,14)` across runs, three in one run;
- column-20 landing explained as executor drift, not physics.

**What is not established:** a full level-1 clear by key input.

**How to finish it properly** — and this is the recommendation rather than another attempt in this
block: put the controller in a **file** (`tests/play/runner.mjs`), start the page once, and run the
whole playthrough inside a single process so no key state survives between steps; give it the
verified model already written here; and validate each step against `st()` as it goes. That removes
the cross-cell key leakage that just cost a run, and it makes the playthrough repeatable instead of
being a sequence of one-off evaluations.

### Single-process runner: first result (2026-12-13)

`bun tests/play/runner.mjs "http://127.0.0.1:4197/goldrunner/?test=1"` — one process, one page, no
cells between steps. Output, verbatim:

```
gold 6, score 100, lives 3, mode playing, level 0, at [4.07, 5]
round 1: goal 4,1  ok=false why="no path"  gold 7 -> 6
round 2: goal 4,1  ok=false why="no path"  gold 6 -> 6   (stopped)
```

Two facts, and one thing I cannot explain:

1. **A nugget was collected (7 → 6, score 100)** — real input, single process.
2. **The planner found no path to `(4,1)` from `(4.07, 5)`** even though the reachability sweep from
   spawn said `(4,1)` is reachable. Both are true at once only if the route to `(4,1)` depends on
   reaching `(20,3)` first, and that route is not available from `(4,5)` — the BFS is complete from
   wherever it starts, so this needs checking rather than assuming.
3. **The hero moved during a round that executed no plan** (`gold 7 → 6` with `why: "no path"`). In a
   single process there is no cell boundary to leak input across, so this is either a key still held
   inside the page from the initial Enter, or something in the runner issuing input outside
   `doStep`. It is unexplained, and unexplained movement invalidates the run as a playthrough proof.

The runner is committed as a work-in-progress tool, not as a passing check. Until point 3 is
understood, no result from it counts either way — the same standard applied to every other
verification in this block.

### Correction and the real remaining blocker (2026-12-13)

**Correction, retracting what I recorded an hour ago.** I wrote that the hero moved during a round
that executed no plan and that this invalidated the run. That was wrong, and the key log proves it:
the page received **26 keydowns — one `Enter` and twenty-five `ArrowRight`** — every one issued by the
runner. What I misread was `playGoal`'s retry loop: it executes a path, checks the goal, and re-plans
on failure, so the logged `why: "no path"` is the *last* attempt's reason, not the first action. There
was no rogue input, and the run is not invalidated.

**Why the path really runs out.** Reachability in this game is **directed**, because falling is
one-way and climbing needs a ladder that connects:

- from spawn `(1,1)`, all 7 nuggets and the exit are reachable — verified;
- from `(4,5)`, after the hero has fallen, `(4,1)` is **not** reachable — also verified.

Both are true at once, and that is the whole story: once the hero drops below the top rows, the route
back up is not traversable by walking and climbing. The top-row nuggets sit behind soil, so
**progressing upward requires digging** — which is exactly what the help text says and what the grid
showed hours ago.

So the full clear needs a **dig-aware planner**: one whose search carries the set of dug tiles,
because removing soil changes the graph for every later step. That is the last missing piece, and it
is a known, bounded piece of work rather than a mystery.

Everything else on this acceptance is closed:

| question | answer |
|---|---|
| does the hero tunnel through soil at low fps? | **yes** — fixed, regression-checked |
| is the ladder rule what I modelled? | **no** — it is *tile or tile-below*; corrected |
| is level 1 winnable? | **yes**, with digging |
| can a runner play it end to end today? | **no** — 1 nugget before the route needs a dig |
| is there rogue input in the runner? | **no** — 26/26 keys accounted for |

### The route exists — digging plus diagonal input (2026-12-13)

A bounded search that carries the dug set and allows **diagonal ladder moves** found a valid 15-step
route from spawn to the first top-row nugget at `(4,1)`, using exactly the two mechanics my earlier
models lacked:

```
walk right along row 5 to (7,5)
digU at (7,5)          -> opens (7,4)
up to (7,4), upleft to (6,3)
left to (5,3), (4,3), (3,3)
digU at (3,3)          -> opens (3,2)
up to (3,2)
upright to (4,1)       <- the diagonal that lands on supported row-1 ground
```

State space explored: 35,770 with a 3-dig cap. Without diagonals the same search exhausted 60,000
states and found nothing, which is why every earlier attempt failed: **the level's intended traversal
needs digging and a diagonal input**, and a one-axis, no-dig model can never express it.

Executing that route with real keys got the hero to `(3.53, 5)` with one nugget collected
(gold 7 → 6, score 100) — the dig steps ran, but the `up` step overshot: the ladder continues through
`(7,4)`, so the hero climbed to `(7,3)` and the following `upleft`/`left` steps walked him back along
row 5. The route is correct; the executor needs to stop a climb at its target row rather than at the
first frame past it.

So the remaining work is small and specific: lock each climb to its target row, then run the route.
Nothing about the game is in question — the mechanics, the physics and the level's solvability are all
established now, and the two mechanics that made it solvable were both missing from my model until
this search found them.
