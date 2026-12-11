# SkyJoust portrait-start fix

## Root cause
Portrait viewport kept #app at the landscape aspect ratio (min(100vw,150vh) x min(100vh,66.667vw)), so in portrait the app box was only ~260px tall and the title 1 PLAYER button fell outside the clipped app region, failing its own touch hit-test (touch_reachable=false, programmatic click fallback).

## Fix
Added a portrait media query letting #app fill the viewport, matching the proven pattern in sibling cabinets (e.g. lighttrail):

@media (orientation: portrait) {
  #app { width: 100vw; height: 100dvh; }
}

File: /home/mark/Games/SkyJoust/index.html (3 lines added).

## Build
npm run build in /home/mark/Games/SkyJoust:
vite v8.4.2 ... 5 modules transformed ... built in 60ms
dist/index.html 11.34 kB; dist/assets/index-CV9ZOY9p.js 15.07 kB. Exit 0.

## QA
Command: python3 /home/mark/projects/fleet-control/scripts/arcade-deep-qa.py --only skyjoust --probe-url http://127.0.0.1:5214/ --probe-slug skyjoust --duration 8 --timeout 20 --out /home/mark/omo/.omo/evidence/portrait-start-20261211/qa-skyjoust --force
Result: verdict PASS, elapsed 14.2s, diff_title_end 0.648, issues none.
Start mechanism: touch-tap-button, touch_reachable=true (not programmatic click).
Raw QA log: /home/mark/omo/.omo/evidence/portrait-start-20261211/waves/skyjoust-qa.log
Result JSON: /home/mark/omo/.omo/evidence/portrait-start-20261211/qa-skyjoust/skyjoust.json

## Preview lifecycle
Local Vite preview started on 127.0.0.1:5214 (background), QA run against it, then process killed; port 5214 verified closed (HTTP 000 / connection refused).

## Commit / push
Repo: /home/mark/Games/SkyJoust, branch main.
Commit: e08cc391d43f253348949f349f500cf53080cdd8 - fix(arcade): portrait start reachable on skyjoust
Push: a975c21..e08cc39 main -> main to vault-forge:mark/sky-joust.git.
