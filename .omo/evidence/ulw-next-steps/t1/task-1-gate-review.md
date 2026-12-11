# Gate Review — GoldRunner HOW fix rebased onto forge origin/main (plan todo 1)

- recommendation: APPROVE
- verdict (task contract): confirmed / failure_class: none / confidence: 0.97
- taskId: st_01a26292
- worktree: /home/mark/worktrees/next-steps-t1
- commit under review: 05c7df880c86ca624bff2da0a29f434055935c26 on ad5509bb724acedb0ca9de59bbb1d549a76b0625 (origin/main)

## originalIntent
Fix the known GoldRunner HOW defect on the forge origin/main base: HOW TO PLAY blank-screened the game (`showScreen()` unconditionally hid `#screen-how`; `'how'` was not in `Mode`; the button cast `'how' as Mode`), and correct the dishonest help text claiming "Tunnels refill after a few seconds" when dug tunnels persist for the level. Scope was explicitly minimal: do not rename `digged`, do not change scoring, do not carry the duplicate local base e9c18a6's unrelated churn (screenshot renames / .gitignore) onto origin.

## desiredOutcome
A single commit on origin/main where: (1) clicking HOW TO PLAY shows the How-to-play panel instead of a blank game, BACK returns to title, START enters play; (2) help text honestly states tunnels stay dug for the rest of the level; (3) nothing else changes — two files, no scoring changes, no cast, `digged` untouched; (4) production build passes and the served bundle is the fresh build.

## userOutcomeReview
The shipped commit delivers exactly that outcome. Independently reproduced end-to-end (fresh build + own CDP clicks + screenshots viewed): HOW opens the panel as the only visible screen with the honest tunnel sentence, BACK returns to the title screen, START enters LEVEL 1 play with HUD, 5x HOW/BACK toggling is clean, and HOW stays open at 390x844, all with zero console errors. The one visual imperfection seen (HOW panel bottom clipped at 390x844 height) is pre-existing CSS, declared by the worker, and behavior (panel open, no errors) is clean — not a regression from this diff.

## blockers
None. (No criterion failed; see evidence below.)

## Checked artifacts
- Worktree git state: `git log --oneline -3`, `git show --stat 05c7df8`, full `git show 05c7df8 -- index.html src/main.ts`, `git merge-base origin/main HEAD`, `git diff origin/main HEAD --name-only`, `git log origin/main..HEAD`, ancestry probe of e9c18a6.
- Source: `src/main.ts` (Mode :16, showScreen :266-268, digged :200/228/242/332/335/615, btn-how bindings :858-859, scoring lines), `index.html` (:88 btn-how, :99-106 screen-how/btn-how-back, :102 tunnel text), `vite.config.ts` (base `/goldrunner/`), `package.json` (build = `tsc && vite build`).
- Worker evidence: `.omo/evidence/task-1-rebase.log`, `.omo/evidence/task-1-next-steps-all-fronts.log` (rebase sections, lines 57-93), `.omo/evidence/cdp-capture.mjs`, pngs `task-1-rebase-{how-open,back-title,playing,stress-resize}.png` (all present).
- My own reproduced evidence: fresh `npm run build` output, `dist/assets/index-DHId-XSZ.js` sha256 76f81f30fcdf12812b845e929162ce8b656bff8bdb90a8c010ebebe1189bfb3a, vite preview on 127.0.0.1:4173, independent CDP run log `/tmp/gate-evidence/task-1-gate.log` (GATE_CDP_RC=0, 12/12 checks pass) and screenshots `/tmp/gate-evidence/task-1-gate-{initial,how-open,back-title,playing,stress-resize}.png` (viewed).

## Evidence per claimed element

### 1. Ancestry and scope (claim: rebased onto ad5509b, only two files)
- `git merge-base origin/main HEAD` = ad5509bb724acedb0ca9de59bbb1d549a76b0625 = origin/main; HEAD = 05c7df8. `git log origin/main..HEAD` = only 05c7df8.
- `git show --stat 05c7df8`: `index.html | 2 +-` (1 line), `src/main.ts | 8 ++++----` (4 lines changed) — 2 files, 5 insertions / 5 deletions. `git diff origin/main HEAD --name-only` = exactly `index.html`, `src/main.ts`. No scope creep.
- Diff verified line-by-line: index.html:102 "Tunnels refill after a few seconds." -> "Tunnels stay dug for the rest of the level."; src/main.ts:16 `Mode` gains `'how'`; :268 `howScreen.classList.toggle('hidden', mode !== 'how')` replaces unconditional `classList.add('hidden')`; :858 btn-how now sets `game.mode='how'; showScreen('how')`; :859 btn-how-back sets `game.mode='title'; showScreen('title')`.
- Cast gone: `grep "'how' as Mode" src/main.ts` = 0 hits.
- Duplicate base e9c18a6 genuinely excluded: `git merge-base --is-ancestor e9c18a69 HEAD` = false; commit exists in object store but is not an ancestor. Worker declaration (rebase --skip add/add conflict; screenshot renames/.gitignore not carried) is consistent with origin-shaped tree.

### 2. Tunnel honesty + digged/scored untouched
- `grep -n digged src/main.ts` at HEAD and at origin/main are identical six sites: type decl :200, solid-check :228, creation `digged: []` in buildLevel :242, includes-check :332, `g.digged.push(...)` :335, render/check :615. No splice/pop/filter/clear/refill/removal mentioning digged anywhere (grep = none). Identifier still spelled `digged` (sic) — not renamed.
- Therefore the honest sentence is accurate for origin code, and no refill behavior exists to implement.
- Scoring untouched: full diff contains no score lines; independent diff of score-bearing lines between `git show origin/main:src/main.ts` and HEAD = identical.

### 3. Build + independent runtime verification (adversarial classes)
- stale_state: fresh `npm run build` RC=0 produced `dist/assets/index-DHId-XSZ.js` (18.42 kB), matching the claimed hash exactly — a stale or foreign bundle cannot produce this hash from current source. Preview served at `/goldrunner/` (HTTP 200, dist/index.html references `index-DHId-XSZ.js`). My CDP run used a fresh cache-bust (`?gatev=1796950126147`), `Network.setCacheDisabled`, and asserted the loaded resource name equals the fresh build's bundle in both the initial and stress loads. Pass.
- misleading_success_output: I did not rely on the worker log. My own headless Chromium (independent script, port 9346, prefix `/tmp/gate-evidence/task-1-gate`) clicked the real buttons and asserted: initial title visible / how hidden; HOW click -> visibleScreens exactly `["screen-how"]`, honest text present, old "Tunnels refill" text absent; BACK -> visibleScreens exactly `["screen-title"]`; START (#btn-play) -> HUD visible (`SCORE 0 / LEVEL 1 / GOLD 7/7`), title+how hidden; 5x toggle HOW->BACK all clean; resize to 390x844 (Emulation override) -> HOW still open, viewport `390x844`. Console errors `[]` (single AudioContext autoplay warning from synthetic click, same as worker noted). RC=0. Screenshots viewed: how-open panel with BACK and honest text; back-title GOLD RUNNER title; playing LEVEL 1 "THE FIRST VEIN" with hero/guardians/HUD/touch pad; stress-resize HOW open at mobile size (panel bottom clips — pre-existing CSS, declared, out of scope).
- Corroboration: my how-open and back-title screenshots are byte-identical (sha256) to the worker's `task-1-rebase-how-open.png` / `task-1-rebase-back-title.png`, confirming the worker captures depict this same build's deterministic screens; playing/stress differ only by frame timing.
- scope creep: covered above — 2 files, 1 commit, git status tracked tree clean (`?? .omo/` untracked evidence only, as declared: origin .gitignore lacks `.omo/`, evidence intentionally uncommitted).

### 4. Worker logs/pngs
- `task-1-rebase.log`: mode fixed, bundle `index-DHId-XSZ.js`, howOpen text includes the honest sentence, backToTitle and playing states correct, stress at 390x844, errors []. All four rebase pngs exist on disk.
- `task-1-next-steps-all-fronts.log` rebase section (lines 57-93): origin fix-site inspection, --skip rationale, diff summary, build/preview/CDP notes, and the origin score-table note (TUNNEL FALL 200 / GUARDIAN 300 in origin index.html vs lane note) — consistent with everything I reproduced; the diff changes no scoring values in code or table either way.

### 5. Cleanup
- Preview killed; ports 4173/9345/9346 free and 4173 no longer serving (verified after kill). Gate chromium profiles and my CDP script removed from /tmp (`/tmp/gate-evidence/*` screenshots+log retained under /tmp as evidence pointers). Worktree tracked state unchanged: HEAD 05c7df8 on ad5509b, only untracked `.omo/` (pre-existing worker evidence) present. No product files edited by this review.

## remove-ai-slops / programming pass (direct check)
Skills `remove-ai-slops`/`programming` were not loadable in this session (only the bun skill was offered); applied their criteria directly per gate instructions.
- Production diff is minimal and idiomatic to the codebase: a union-member addition, a toggle replacing an unconditional hide, and two handler bodies setting `game.mode` before `showScreen` (matching the existing btn-title pattern at :857 which also sets mode+screen). No new extraction, parsing, normalization, helpers, or abstraction layers. No speculative hardening.
- No tests were added or removed (repo has no test harness); the CDP capture script lives in untracked `.omo/evidence/`, not shipped code, and asserts user-visible behavior (screen visibility, HUD, console errors) rather than mirroring internals — not a tautological/deletion-only test.
- No scope drift: the declared out-of-scope item (390x844 panel clipping, pre-existing CSS) was left alone, correctly.
- Findings: none that create maintenance burden, false confidence, or scope drift.
- Note: I could not confirm a separate code-review report artifact was supplied in the handoff; coverage above is from my own direct diff/artifact check, which is the authoritative check per gate rules. This is recorded as an evidence gap, not a blocker — no success criterion requires a review-report artifact.

## Evidence gaps (exact, non-blocking)
- No standalone code-review report file was among the provided inputs; skill-perspective coverage is from this review's direct pass (above).
- `game.mode` values themselves are module-private and not directly readable from CDP; mode correctness is established via build (TypeScript `Mode` union + `noUnused` checks pass under `tsc`) plus observable screen states, which is sufficient.
- Mobile panel bottom-clipping at 390x844 was observed in both worker and my screenshots; root CSS was not independently diagnosed beyond confirming it is untouched by this diff (index.html diff is the single text line).

## Verdict block
```
verdict: confirmed
failure_class: none
confidence: 0.97
evidence:
  - git: merge-base(origin/main,HEAD)=ad5509b=origin/main; only 05c7df8 in origin/main..HEAD; diff name-only = index.html+src/main.ts (1 + 4 lines); 'how' as Mode grep=0
  - grep digged HEAD==origin (200/228/242/332/335/615), push-only, no clear/refill; scoring lines identical origin vs HEAD
  - npm run build RC0 -> dist/assets/index-DHId-XSZ.js sha256 76f81f30... (matches claim); preview /goldrunner/ HTTP200 serving that bundle
  - own CDP (cache-bust ?gatev=1796950126147, cache disabled): HOW open visibleScreens=[screen-how]+honest text, BACK->[screen-title], START->HUD LEVEL1 GOLD7/7, 5x toggle clean, 390x844 HOW open, errors=[]; GATE_CDP_RC=0 (12/12 checks); screenshots viewed; how-open/back-title sha256 identical to worker pngs
  - cleanup: preview killed, ports 4173/9345/9346 free, tracked tree clean (?? .omo/ only)
repro:
  - none (claim reproduced as true; no failure to reproduce)
```
