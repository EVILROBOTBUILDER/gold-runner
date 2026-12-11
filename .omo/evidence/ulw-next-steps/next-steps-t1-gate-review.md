# Gate Review — plan todo 1 (GoldRunner HOW fix), commit 065341ec

- recommendation: APPROVE (verdict: confirmed, failure_class: none, confidence: 0.93)
- originalIntent: Fix GoldRunner HOW TO PLAY blank-screening the game (Mode lacked
  'how'; showScreen always hid #screen-how) and make the help text honest about
  tunnels (digged[] persists per level; no refill), without implementing refill,
  without renaming `digged`, without changing scoring values. Sweep remaining
  AGENTS.md anti-patterns line-by-line, disposition only, fix none.
- desiredOutcome: Clicking HOW TO PLAY shows a real help screen with a working
  BACK path to title and START still plays, zero console errors; tunnel text
  states tunnels stay dug for the level; commit touches only src/main.ts +
  index.html; repro on original code shows blank game; sweep items verified-present
  with dispositions.
- userOutcomeReview: Shipped artifact satisfies the outcome. Every claim element
  was independently re-observed (own build, own CDP capture, own screenshots);
  the sole blemish is the pre-existing 390x844 panel clip, adjudicated below as
  out-of-scope NOTE, not a blocker.

## Checked artifact paths

- worktree /home/mark/worktrees/next-steps-t1, branch ulw/next-steps-t1,
  HEAD 065341ec292b75e73f13c7581efdfb650f1a05bb (parent e9c18a6)
- git show 065341ec (stat + full diff, read line by line)
- src/main.ts (Mode :16, showScreen :268-278, handlers :869-870, digged :201/:244/:340,
  scoring :389/:461/:484-485/:552, mode gating :594/:802/:822-827/:844)
- index.html (help text :103, .screen/.panel CSS :21/:51-54)
- .omo/evidence/cdp-capture.mjs (full read; harness logic inspected before reuse)
- .omo/evidence/task-1-next-steps-all-fronts.log + ...-repro.log (full read)
- worker screenshots: task-1-next-steps-all-fronts*.png (existence listed; own
  equivalents captured and viewed instead of trusting worker pixels)
- own artifacts: /tmp/gate-verify/gate-{how-open,back-title,playing,stress-resize}.png
  + gate.log (own CDP run, bust 1796946238815); /tmp/gate-preview.log (own preview, killed)

## Per-element findings (all independently observed)

1. Commit scope: `git show --stat` = exactly 2 files (index.html 2+/-, src/main.ts
   8 changed lines), 5+/5-. No package-lock.json churn (revert claim holds: not in diff).
2. Logic correctness: Mode gains 'how' (:16); showScreen toggles #screen-how on
   mode==='how' (:270), symmetric with other screens; btn-how sets game.mode='how'
   + showScreen('how'), btn-how-back sets 'title' — no cast remains. Mode-gating
   audit: update() early-returns unless 'playing' (:594), Enter/P/blur handlers gate
   on playing/paused/title/over (:822-827, :844), render title branch :802 — mode
   'how' is inert everywhere except screen visibility. No flow broken.
3. Tunnel text: index.html:103 now "Tunnels stay dug for the rest of the level."
   (own capture howText confirms rendered string). No refill logic anywhere
   (grep refill/visibilitychange/pagehide = NONE); digged[] created :244, pushed
   :340, never refilled — text is honest, refill correctly NOT implemented.
4. digged untouched: identifier preserved (:201, :229, :337, :340, :633); diff has
   zero digged lines. Scoring untouched: diff has zero scoring lines; values
   100 (:461) / 50 (:389) / 10s (:484) / 200 (:552) match log dispositions.
5. Own build: `npm run build` RC 0, bundle index-2ZxqKFkV.js — byte-identical hash
   to worker's fixed bundle claim.
6. Own capture (own preview :4173, own run of cdp-capture.mjs fixed, cache disabled
   + ?v= bust): initial title visible/bundle 2ZxqKFkV; HOW open {howHidden:false,
   titleHidden:true, honest text present}; BACK -> title {titleHidden:false,
   howHidden:true}; START -> playing {hudHidden:false, LEVEL 1 screenshot viewed};
   5x toggle stress + 390x844 resize mid-HOW {howHidden:false}, errors:[], one
   AudioContext warning (not error). Screenshots viewed: HOW panel complete with
   BACK at desktop; playing screen correct.
7. Repro artifact: task-1...-repro.log JSON shows bundle BE8T8U7k (≠ fixed hash),
   afterHow anyScreenVisible:[] — consistent with original-code blank-screen bug.
   Not re-run by gate (would require stashing fixed code); accepted as corroborating
   evidence only, verdict rests on own fixed-run capture + diff logic.
8. Sweep dispositions: spot-verified in source — bannerTimer 999 sentinels
   (:493/:589/:826/:857), startGame no clearInput (:296; clearInput only
   :844/:856/:868), dig re-fire (:616 per log; mode gate :349 sane), COLS-2 exit,
   duplicated scoring, dead game.last (:217, single occurrence), no
   visibilitychange. All match log.
9. Cleanup/dirty: wt `git status --porcelain` empty; main checkout /home/mark/omo
   clean on main @e9c18a6 (checked pre- and post-run); ports 4173/9345 free before
   gate run and after gate killed own preview; stray chromium observed belongs to
   next-steps-t4 lane (port 9346), not this todo.

## Adversarial classes

- stale_state: PROBED, clean. Own build reproduced hash 2ZxqKFkV; own capture used
  fresh bust URL + Network.setCacheDisabled and its resource list shows the new
  bundle. BE8T8U7k ≠ 2ZxqKFkV proves repro/fixed used different code.
- misleading_success_output: PROBED, not found. Verdict rests on gate's own build +
  capture + viewed screenshots, not worker prose. Console errors [] in both runs;
  the single AudioContext warning is disclosed in worker log and reproduced.
- dirty_worktree: PROBED, clean. Wt-only writes; main checkout clean; evidence
  under gitignored .omo/ (git ls-files empty, check-ignore hits .omo/).
- malformed_input / prompt_injection / cancel_resume / hung_commands /
  flaky_tests / repeated_interruptions: not applicable — no parser/input surface
  changed, no untrusted text executed, bounded idempotent runs, no test suite
  exists (package.json scripts dev/build/preview only, confirmed via build).

## Flagged risk adjudication: 390x844 panel bottom-clip

Verdict: REAL, PRE-EXISTING, OUT OF SCOPE for todo 1 — NOTE (follow-up owed).
Own stress-resize screenshot reproduces it: at 390x844 the HOW panel's lower
bullets and BACK button fall below the viewport (no scroll on .screen). Severity:
moderate usability on narrow phones (BACK hard to reach). But: the .screen/.panel
CSS is byte-identical in parent e9c18a6 (git show verified); the diff touches one
text line only; todo 1's criteria require HOW reachable + back path + honest text,
none of which mandate 390px fit, and the plan forbids fixing sweep items here.
The clip was latent while HOW was unreachable; fixing it belongs to a follow-up
todo (e.g. max-height + overflow:auto on .panel), which F4 should append.

## Slop / overfit pass (remove-ai-slops + programming criteria applied directly — skills unavailable in this runtime; only `bun` skill present)

- No tests added/modified/deleted (repo has none); no tautological, mirroring, or
  deletion-only tests. The CDP harness is evidence-only, gitignored, not shipped.
- Production change is minimal (5+/5-): no new abstraction, extraction, parsing, or
  normalization layer; no helper for a hypothetical need. The mode='how' assignment
  mirrors existing btn-title pattern (:868) — consistent, not novel machinery.
- No scope drift: refill correctly not implemented (text-only fix per plan), sweep
  items dispositioned not fixed, `digged` not renamed, scoring untouched in both
  duplicated places.
- Code-review coverage check: executor log contains no explicit skill-perspective
  section; gate performed the slop/programming pass directly here. Coverage gap in
  report form only — no code finding resulted.

## blockers

None. No success criterion is failed by the artifact.

## Evidence gaps (explicit)

- Original-code repro not re-run by gate (corroborated by repro.log + diff logic;
  not load-bearing for verdict).
- Worker PNGs listed but not pixel-compared; gate viewed its own captures instead.
- AudioContext warning accepted as benign (synthetic-gesture artifact, pre-existing
  lazy-unlock design), not probed with real user gesture.
