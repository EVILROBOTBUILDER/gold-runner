# lighttrail — portrait-start fix

- Repo: `/home/mark/Games/lighttrail` (remote `forge` = `vault-forge:mark/light-trail.git`, branch `main`)
- Scope kept: only `index.html` changed; no deploy to nest, no `/var/www` touch, no external assets, no frameworks.

## Root cause (empirically reproduced)

At the QA viewport 390x844 portrait, `#app { width: min(100vw,150vh); height: min(100vh,66.667vw); overflow:hidden }`
letterboxes to 390x260, centered in the 844px-tall viewport. The title-screen content is taller than that box, so
centred grid content overflows the clip box. The `VS BOT` button centre landed at y=629, below the clipped
`#app` box (bottom edge ~552), so `document.elementFromPoint` at the button centre did not hit the button.
Pre-fix QA verdict: **BROKEN** — "start control not touch-reachable at 390x844: programmatic click on 'vs bot' …
fails its own hit test — clipped or off-viewport".

## Fix (3 lines, `index.html` `<style>`, after the existing max-width block)

```css
@media (orientation: portrait) {
  #app { width: 100vw; height: 100dvh; }
}
```

In portrait `#app` now fills the viewport; the canvas already stretches to `100% x 100%` of `#app`, so the
title screen (inset:0) gets the full height and `VS BOT` sits inside the viewport and passes hit-testing.
LightningCSS downlevels this in dist to `@media (orientation:portrait){#app{width:100vw;height:100dvh}}`
plus a `height:100vh` fallback rule and an `(aspect-ratio<=1)` query — verified in the built `dist/index.html`
and in the HTML actually served by the preview server.

## Build output

```
$ npm run build
vite v8.4.2 building client environment for production...
✓ 5 modules transformed.
dist/index.html                 9.60 kB │ gzip: 3.45 kB
dist/assets/index-B2M_7Uhq.js  10.81 kB │ gzip: 4.57 kB
✓ built in 56ms
EXIT:0
```

## QA (verbatim command, log at waves/lighttrail-qa.log)

Command: `python3 /home/mark/projects/fleet-control/scripts/arcade-deep-qa.py --only lighttrail --probe-url http://127.0.0.1:5204/ --probe-slug lighttrail --duration 8 --timeout 20 --out /home/mark/omo/.omo/evidence/portrait-start-20261211/qa-lighttrail --force`

Result (raw output in `lighttrail-qa.log`):

```
RUN  lighttrail lighttrail ...
DONE lighttrail: PASS elapsed=15.63 diff_title_end=0.3513 issues=None
```

- **Verdict: PASS** (`qa-lighttrail/lighttrail.json`)
- **Start mechanism: real touch tap, not programmatic click** —
  `start_info: {via: "touch-tap-button", button: {x: 104.38, y: 491.44, text: "vs bot", w: 116.67, h: 47.63, reachable: true}, touch_reachable: true}`
  (button centre y=491, inside the viewport; pre-fix it was y=629 and unreachable)
- `diff_title_end=0.3513`, no console errors, no page errors, no overflow elements past the 390px viewport.

## Preview lifecycle

- Started with `tool.bash run_in_background`: `npm run preview -- --host 127.0.0.1 --port 5204 --strictPort`
  (serves `/lighttrail/` via base; `/` 302-redirects there). No bare `&`.
- Killed via `kill_bash` (session bash_5). Verified closed: `curl` to `127.0.0.1:5204` returns `000`/connection
  refused and `ss` shows nothing listening on 5204.

## Commit + push proof

- Commit: `2a5db9635fec51ed9ff4468f348b267e70309225` — `fix(arcade): portrait start reachable on lighttrail`
  (1 file changed, 3 insertions — `index.html` only; `dist/` is gitignored)
- Push: `git push forge HEAD` → `03fd724..2a5db96 HEAD -> main` to `vault-forge:mark/light-trail.git`
- Remote parity: `git ls-remote forge HEAD` = `2a5db9635fec51ed9ff4468f348b267e70309225`, identical to local `HEAD`.
  Working tree clean after push.

## Notes

- Pre-existing biome `useButtonType` warnings on `<button>` elements in `index.html` were left untouched (out of scope).
- Landscape rendering is unchanged (the new query only matches portrait).
