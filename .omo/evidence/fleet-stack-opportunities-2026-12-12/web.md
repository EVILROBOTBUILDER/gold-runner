# Fleet web stack audit, 2026-12-12

Read only audit. Nothing was edited or deployed. Probes ran from dam
(192.168.1.110) against nest (192.168.1.100), the public names, and the
local repos. Dates below are probe time, Sat 12 Dec 2026 03:55 GMT.

## What the fleet actually runs today

The web surface splits into four shapes, and they do not share much code.

1. Arcade games. Thirty eight Vite projects under `/home/mark/Games/`
   (47 folders total, the rest are Unity, Godot, or engine work) plus the
   `/home/mark/omo` copy of Gold Runner. Every Vite game read has the same
   manifest: `typescript ~7.0.2`, `vite ^8.3.6`, scripts `dev`, `build`
   (`tsc && vite build`), and `preview`. None has a test script. Dist
   output is tiny, for example 18 KB of JS for Gold Runner. Each game
   deploys as its own subpath bundle under `/var/www/jumex-landing/<game>/`
   on nest, wired by hand written `handle_path` blocks in
   `/etc/caddy/conf.d/jumex.conf`.
2. jumex-web. Hand written static HTML at
   `/home/mark/projects/web-product/jumex-web`, no package.json, no build
   step. The home page is 52,916 bytes and pulls three.module.min.js from
   a vendored copy plus one local `js/fleet-scene.js` (18,033 bytes).
   nest serves it from `/var/www/jumex-web` (2.9 MB total) through the
   `@front` handle in `jumex.conf`, with everything else falling through
   to the multi tenant platform on dam :8455.
3. mvt-website. The most modern stack in the fleet. Astro 7.4.14 with
   Directus, local repo `/home/mark/projects/web-product/mvt-website`,
   scripts for `astro check`, ESLint, Prettier, Vitest, and Playwright.
   It deploys as static files on nest at `/var/www/mountainviewterraces`
   and also sits behind Cloudflare in front of
   `www.mountainviewterraces.com` (probe result: `server: cloudflare`,
   `cf-cache-status: DYNAMIC`, full CSP, Sentry reporting endpoint).
   Note the public .com name and the nest served
   `mountainviewterraces.jumex.org` name are different deployments of
   related content. Both were probed, see evidence below.
4. Fleet internal UIs. Python, not Node. `fleet/atlas` style surfaces are
   `SimpleHTTP` or uvicorn apps in Python 3.14 (`Server: SimpleHTTP/0.6
   Python/3.14.10` on dam :8099, `server: uvicorn` on dam :8455 and
   :8460). The fleet control portal at `fleet/apps/fleet-portal` is
   FastAPI plus static files, bound to loopback on nest by design, with a
   unit test file. There is effectively no React in production use. React
   was searched for and not found in any served stack. Node 24.22.1,
   npm 12.2.3, and Bun 1.4.2 are installed on dam and used for the Vite
   and Astro builds.

Edge. nest runs Caddy 2.11.7 (probe: `ssh nest 'caddy version'`). Public
DNS for `*.jumex.org` points at 137.186.184.207, which the router forwards
to nest. Locally the same names resolve to 192.168.1.100 through the LAN
resolver, TTL 300. TLS on `www.jumex.org` is Let's Encrypt, TLS 1.3,
`TLS_AES_128_GCM_SHA256`, valid to Mar 2027. DAM runs stock Caddy with an
empty `/etc/caddy/conf.d/` and serves only the default welcome site root,
which matters below.

## OPPORTUNITIES

### 1. Long cache for hashed game assets, keep HTML uncached

Impact: high on repeat loads. Effort: low, one Caddy header block matched
by path, then recheck.

Right now the site level `Cache-Control "no-cache"` in `jumex.conf`
applies to everything, hashed bundles included. Probe:

```
curl -sk -D - https://www.jumex.org/goldrunner/assets/index-CwIq9VzB.js
cache-control: no-cache
content-length: 18382
etag: "dnh5zqfmpfii-e6m"
```

So every repeat visit revalidates a file whose name already contains a
content hash. web.dev's caching guidance says fingerprinted files should
get `Cache-Control: max-age=31536000, immutable` while friendly URLs such
as `index.html` stay at `max-age=0, must-revalidate` or `no-cache`
(https://web.dev/articles/love-your-cache). Lighthouse says the same for
long lived static assets
(https://developer.chrome.com/docs/lighthouse/performance/uses-long-cache-ttl).
The games are the perfect case: the URL changes when the content changes,
so a year long cache cannot go stale, and each bundle is only 12 to 56 KB
on disk but still costs a round trip from a residential connection.

Concretely: in `jumex.conf`, add a matcher for `*.js`, `*.css`, and
`*.wasm` under the game paths (or a narrow `path */assets/*`) with
`Cache-Control "public, max-age=31536000, immutable"`, and keep
`no-cache` for HTML. Do not apply immutable to unhashed vendor files such
as `three.module.min.js`, `attract.js`, or `fleet-scene.js`, which have
stable names and change in place.

### 2. One shared header and caching snippet for all game subpaths

Impact: medium now, high as the count grows. Effort: low to medium.

`jumex.conf` on nest now carries 30 plus hand copies of the same three
lines per game (handle_path, root, redir), and over 80 `.bak` files sit
in `/etc/caddy/conf.d/`. Every game added since Dec 09 followed the same
copy pattern. A snippet imported by each block would hold the security
headers, the cache rule from item 1, and `encode zstd gzip` in one place.
Caddy docs show the `header` directive supports matchers and deferred
writes, which is what a shared snippet needs
(https://caddyserver.com/docs/caddyfile/directives/header). This also
removes a class of drift where one game gets a fix and its neighbours do
not. Effort is mostly careful editing plus `caddy validate` and a header
probe per path. The backup file habit is good, keep it, but the live
directory should not need a new backup per game.

### 3. Bring the arcade template up to the mvt-website rehearsal standard

Impact: medium. Effort: medium, template first, then roll out.

mvt-website has `astro check`, ESLint, Prettier with `--check` mode,
Vitest, and Playwright. The 38 game projects have none of that: no test
script, no lint, no format check, and TypeScript runs without `strict`
(see UPDATES). The cheap win is not full Playwright suites per game. It
is one shared template change: add a smoke test that builds the game,
serves `dist`, opens the page, and asserts the canvas exists and the
title screen renders without console errors. That catches the known
class of breakage in this fleet, for example the Gold Runner how to play
screen bug documented in `/home/mark/omo/AGENTS.md`, where a screen id
mismatch blanks the game. One template, applied to new games first, then
backfilled. Vite's own performance guide also recommends keeping plugins
audited and builds simple, which a fixed template enforces
(https://vite.dev/guide/performance).

### 4. Self host the arcade fonts, drop the Google Fonts round trips

Impact: medium on game start time, plus privacy. Effort: low.

Every game `index.html` loads Orbitron and Outfit from
`fonts.googleapis.com` with `preconnect`, and the canvas HUD text depends
on Orbitron metrics (project notes say offline fallback changes text
metrics). That is a third party request waterfall on first load, and it
fails or stalls on networks that block Google. web.dev's Core Web Vitals
guidance stresses LCP and load cost on every visit type
(https://web.dev/articles/top-cwv), and the Vite performance guide
recommends reducing request waterfalls. Options in order of effort:
subset and self host the two families (they are variable fonts, a subset
build is small), use `font-display: swap` explicitly (already in the CSS
URL via `display=swap`), or drop the webfont for HUD text and accept
system fonts. Self hosting also removes a cross origin dependency that a
strict CSP would otherwise have to allow. Note this conflicts with
nothing in the project contract: fonts are not game art assets, and the
current code already treats them as optional chrome.

### 5. Add a CSP in report only mode, then enforce per surface

Impact: high for the proxied and script bearing pages, medium for static
games. Effort: medium, staged.

Current jumex headers on `www.jumex.org` (probe, this audit):

```
strict-transport-security: max-age=31536000
x-content-type-options: nosniff
x-frame-options: SAMEORIGIN
```

That is three headers. Missing: `Content-Security-Policy`,
`Referrer-Policy`, `Permissions-Policy`. Contrast with the Cloudflare
fronted MVT .com, which ships a full CSP with a Sentry report endpoint,
`referrer-policy: strict-origin-when-cross-origin`, and HSTS with
`includeSubDomains; preload`. Contrast also with the MVT vhost on nest
itself, which already sets Referrer-Policy and Permissions-Policy. The
jumex vhost is the odd one out.

OWASP's header guidance recommends `Referrer-Policy:
strict-origin-when-cross-origin`, `Permissions-Policy` disabling unused
features, and a CSP that disables inline script where possible
(https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).
Chrome's modern web security guide gives the staged path: ship
`Content-Security-Policy-Report-Only` with a `Reporting-Endpoints`
header, collect violations, then enforce with `object-src 'none'`,
`base-uri 'none'`, and `frame-ancestors` (same origin where framing is
needed, none where it is not). For static hashed pages, script hashes or
nonces are the mechanism, not broad origin allowlists
(https://developer.chrome.com/docs/modern-web-guidance/guides/security/security).
Practical first step for this fleet: report only mode on `www.jumex.org`
and the game paths, since `attract.js` and inline styles will need an
inventory first. The MVT nest vhost is ready for enforcement sooner
because its author already set the companion headers.

### 6. HSTS includeSubDomains on the apex, with care

Impact: medium. Effort: low, but do it deliberately.

`www.jumex.org` sends `max-age=31536000` with no `includeSubDomains`.
Subdomains such as `cms.jumex.org` (401 probe, headers present, HSTS
absent on that response) and `console.jumex.org` either send weaker HSTS
or none, because each vhost defines its own. OWASP recommends
`max-age=63072000; includeSubDomains; preload` and warns to read the
preload requirements first
(https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).
Chrome's guide adds the rollout tip: raise max-age gradually and never
preload until every subdomain is HTTPS ready, because a lock in is hard
to undo
(https://developer.chrome.com/docs/modern-web-guidance/guides/security/security).
This fleet has internal only subdomains (`office.jumex.org` and
`console.jumex.org` use `tls internal`), so `includeSubDomains` needs a
subdomain inventory first. That is the effort. Preload is a later step,
not part of this change.

### 7. Fix the two known dead names, then add an external probe

Impact: medium, mostly trust. Effort: low.

The nest MVT config itself documents that `dev.mvtcondos.com` and
`dev.mvtcondos.ca` still point at the legacy IP 75.159.80.52, which is no
longer reachable publicly, and work only on the LAN through hosts file
entries. The fix is registrar side, repoint the A records to
137.186.184.207. While there, add a small external check: from off LAN,
probe `https://www.jumex.org/`, `https://mountainviewterraces.jumex.org/`,
each game path, and assert 200 plus expected headers. LAN probes cannot
catch DNS or forwarding breakage, and this fleet has already been bitten
by that gap.

## RISKS

### R1. Dam runs a stock Caddy with no vhosts

Impact: high if anyone ships to dam expecting Caddy routing. Effort to
fix: low if the intent is "dam should not serve web traffic", high if the
intent is to move serving to dam.

Evidence: `/etc/caddy/Caddyfile` on dam is the unmodified stock file
serving `/usr/share/caddy` over HTTP, `/etc/caddy/conf.d/` is empty, and
no Caddy process was listening during the probe (`ss -tlnp` showed no
80, 443, 2019, or 8080 listener, and `ps aux | grep caddy` was empty).
All real edge serving happens on nest. The risk is confusion: docs and
registry entries point at `/etc/caddy/Caddyfile` as config source for
`caddy-edge`, which is true on nest and misleading on dam. Decide which
host is the edge (today: nest), then either stop and mask the dam unit
or write the dam file to say, in comments, that nest owns the edge. A
stock welcome page on a future port open is also a small information
leak.

### R2. user-scalable=no on the games blocks pinch zoom

Impact: medium for low vision users, and it is a WCAG failure pattern.
Effort: low per game, template level.

Evidence: `grep -l 'user-scalable=no'` matched 28 game `index.html`
files, including Gold Runner, whose viewport line is:

```
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, user-scalable=no" />
```

Disabling zoom fails WCAG 2.x resize text guidance and hurts users who
need magnification, especially on a canvas game where text is painted.
OWASP and Chrome guidance does not cover this directly, but WCAG 2.2
target size and resize criteria are well established, and the fix here
is known. Keep `touch-action: none` on the canvas itself (that is
correct for gameplay), drop `user-scalable=no` from the meta, and rely
on the canvas sizing code. The touch buttons in Gold Runner already
carry `aria-label` values, which is good practice worth copying fleet
wide. No game was found with `prefers-reduced-motion` handling; jumex-web
index does include one `prefers-reduced-motion` reference, so the pattern
exists in the fleet and can be copied into the game template. Full WCAG
reading: https://www.w3.org/WAI/standards-guidelines/wcag/ (this fetch
returned 403 during the audit, so treat exact criterion numbering as
unverified from source and confirm against the WCAG text before citing
criterion numbers to users).

### R3. No CSP means a single XSS bug owns the origin

Impact: high if a bug lands, low likelihood today on static files.
Effort: medium, see Opportunity 5.

The games are static and the jumex pages are hand written HTML with
vendored scripts, which is a small attack surface. But `console.jumex.org`
proxies a live uvicorn app, `contact.jumex.org` accepts chat posts, and
the MVT platform behind `/api/*` handles survey submissions. None of the
jumex responses carry a CSP. Chrome's security guide frames enforced CSP
plus Trusted Types as the strongest XSS defence, with report only
mode as the safe on ramp
(https://developer.chrome.com/docs/modern-web-guidance/guides/security/security).
OWASP says the same in header terms
(https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html).
Report only first. Do not jump straight to enforcement on pages with
inline scripts and inline styles, which all current pages have.

### R4. tls internal names look public but are not

Impact: medium operational confusion. Effort: low to document, medium to
change.

`console.jumex.org`, `office.jumex.org`, `home.jumex.org`, and the
catch all `:443` use `tls internal`, per nest Caddyfile comments, because
"the registrar DNS record is still pending" for console. Consequence:
from the wider internet those names either fail certificate validation or
resolve only inside the LAN split horizon DNS (local resolver returns
192.168.1.100 for `www.jumex.org` while public resolvers return
137.186.184.207). That split horizon works, but it means a probe from
inside proves nothing about the outside path. The external probe in
Opportunity 7 covers this. If any of these names are meant to be public,
they need real certificates via the public DNS path the MVT vhost already
uses.

### R5. SimpleHTTP server for the fleet atlas

Impact: low to medium. Effort: low.

`http://192.168.1.110:8099/` (Fleet Atlas) answers with
`Server: SimpleHTTP/0.6 Python/3.14.10`, no security headers at all, and
Python's development server semantics. It is LAN bound by intent, and it
has a skip link, which is more accessibility care than most internal
pages here. Still, a static file server with no header control is the
wrong long term shape for a control surface. Serving the same files
through the existing Caddy on nest, or through the fleet portal app,
would inherit headers, caching, and logging for free. Impact is low
because the bind is LAN only today. Keep it that way until it moves.

### R6. 80 plus backup Caddyfiles in the live config directory

Impact: medium operational. Effort: low.

`ssh nest 'ls /etc/caddy/conf.d/'` showed the five live `.conf` files
plus dozens of `.bak` snapshots from Dec 10 and 11 alone, one per game
change. The import glob is `conf.d/*.conf`, so `.bak` files are ignored
by Caddy, which is why this works. It is still a directory where the
wrong rename turns a backup into part of the live config, and where
reviewing "what changed" means reading file names, not history. Move
backups to `/etc/caddy/backups/` outside the import path, or keep them
in the fleet repo. Keep the habit, change the location.

## UPDATES

### U1. Vite 8 and TypeScript 7 are already current, do not churn

The 38 game projects and `/home/mark/omo` all pin `vite ^8.3.6` and
`typescript ~7.0.2`. Vite 8 uses Rolldown and Oxc in place of Rollup and
esbuild, with a compatibility layer for existing `rollupOptions`
(https://vite.dev/blog/announcing-vite8,
https://vite.dev/guide/migration). Current templates use no plugins and
no React, so there is nothing to migrate. The `rolldown-vite`
intermediate step described in the Vite 7 migration guide does not apply
here. Verdict: no action. Spend the effort on Opportunities 1 to 3
instead.

### U2. TypeScript strict mode is off on every game

Evidence: `/home/mark/omo/tsconfig.json` has no `"strict": true`, by
design per project notes, but keeps `noUnusedLocals`,
`noUnusedParameters`, and `erasableSyntaxOnly` on, which makes the build
fail on dead code. The fleet tsconfigs cluster into 4 distinct hashes
across 39 files, dominated by one template (30 copies). Turning on
`strict` fleet wide at once would surface a pile of null and undefined
errors in 38 codebases. The sensible path is template level: turn strict
on for new games, fix what surfaces there, then backfill game by game
when each is next touched. Vite's performance guide recommends
`moduleResolution: bundler` with `allowImportingTsExtensions`, both
already set in the Gold Runner template
(https://vite.dev/guide/performance). That part is done.

### U3. mvt-website is on Astro 7 with a full check toolchain

Evidence: `/home/mark/projects/web-product/mvt-website/package.json`
shows `astro ^7.4.14`, `@astrojs/check`, ESLint 10 with the Astro plugin,
Prettier 3.10 with the Astro plugin, Vitest 5, Playwright 1.65, and
`typescript ^5.9.3` (Astro pins its own TS line, fine). This is the most
current web stack in the fleet and the right reference point. One note:
the deployed public .com site (Cloudflare fronted, `main.306249bd.js`)
does not look like a fresh Astro build from this repo path, while the
nest served `mountainviewterraces.jumex.org` does serve Astro style
multi page output. UNKNOWN below tracks which source builds which name.
No version action needed. The action is to copy its rehearsal habits
(Opportunity 3), not its framework, into the games.

### U4. Node and Bun are current, pick one story for builds

On dam: Node v24.22.1, npm 12.2.3, Bun 1.4.2. All three can install and
build these projects. Vite 8 wants Node 20.19 or newer or Node 22.12 or
newer, satisfied by Node 24. Nothing is broken. The small risk is drift:
one game built with npm, the next with Bun, producing different
`node_modules` behaviour on edge cases. Pick npm for the game template
because `package-lock.json` is the existing lockfile in every repo, and
note Bun as a local speed option only. Effort: a line in the template
README. Impact: low, mostly reproducibility.

### U5. Caddy 2.11.7 on nest, stock on dam

nest runs Caddy v2.11.7 with an admin socket on a unix file, `encode
zstd gzip` on the jumex and MVT vhosts, and HTTP/3 advertised
(`alt-svc: h3=":443"; ma=2592000` on every probe). That is current and
sane. Compression probe: `curl -H 'Accept-Encoding: gzip'` on
`https://www.jumex.org/` returned `content-encoding: gzip`. The games
rely on this too since `encode` is site wide in `jumex.conf`. Note the
OTL blocks hand set `Content-Encoding br` for precompressed `.br` files,
a pattern to avoid copying for new assets since `encode` handles it.
No Caddy upgrade needed. The dam stock config is covered as Risk R1.

## UNKNOWN

### K1. Which build produces www.mountainviewterraces.com

Evidence conflict: public DNS for the .com returns Cloudflare addresses
(172.67.155.7, 104.21.58.25), `server: cloudflare`, `cf-cache-status:
DYNAMIC`, and a 439 byte HTML shell loading `/static/js/main.306249bd.js`.
Nest serves `mountainviewterraces.jumex.org` with `server: Caddy`, a
6,848 byte multi page document, and the Astro repo sits locally with a
`deploy.sh`. These may be the same content through two pipelines, or two
different sites that drifted. The audit did not determine whether the
Cloudflare .com is a legacy HOA platform page kept for the domain, or a
proxied view of the nest site. Impact if drifted: board facing content
differs by URL. Effort to resolve: one owner decision plus a diff of the
two home pages. Until resolved, do not cite either as "the" MVT site.

### K2. Whether console.jumex.org is meant to be public

The nest config says console keeps `tls internal` because DNS is pending,
while the upstream on dam :8460 answers 200 and the name resolves and
responds from the LAN probe. The audit cannot tell from the outside
whether public visitors get a valid certificate. Related: the jumex
console page itself carries only `x-content-type-options` and
`x-frame-options`, no HSTS, no CSP, and it is an operations UI. If it is
meant public, it needs the Opportunity 5 and 6 treatment before anything
else. If it is LAN only, say so in the vhost comment in place of the
stale pending note, and the LAN bind on dam :8460 already enforces it.

### K3. Real user performance data does not exist yet

TTFB numbers in this audit are LAN numbers (0.004 to 0.006 s for
jumex.org) and prove the server is fast, not that users are. There is no
field data source found in the fleet (no CrUX enrolment evidence, no web
analytics beyond what Cloudflare does on the .com). web.dev frames Core
Web Vitals at the 75th percentile of real visits
(https://web.dev/articles/top-cwv), so LAB numbers from one LAN probe
should not be quoted as user experience. Adding privacy respecting field
measurement is a separate decision for the owner, since these are private
fleet sites. Until then, treat Opportunity 1 and 4 as well grounded by
first principles and headers, not by measured user pain.

### K4. jumex-web has no build or test gate

Evidence: `/home/mark/projects/web-product/jumex-web` contains HTML, one
JS file, vendored Three.js, and no package.json. Recent commits are
content features (arcade cabinet cards). There is no check that a broken
vendored path, such as the `/paper/` and `/assets/` routes the nest
config already notes as not resolving, gets caught before deploy.
Drawing content hashes for the vendored Three.js files would enable the
immutable cache rule in Opportunity 1 for those files too. Effort: low.
Impact: low to medium. Listed here because the right shape (tiny build
step versus manual versioned filenames) is a judgement call for the
jumex-web owner, not something this audit should dictate.

## Evidence index

Live probes, 2026-12-12 03:55 GMT, commands as run:

```
curl -sk -D - https://www.jumex.org/
  HTTP/2 200, server: Caddy, content-length: 52916, cache-control: no-cache
  strict-transport-security: max-age=31536000 (no includeSubDomains)
  x-content-type-options: nosniff, x-frame-options: SAMEORIGIN
  No CSP, Referrer-Policy, or Permissions-Policy.
  TTFB 0.0044 s, TLS 1.3 via openssl s_client, Let's Encrypt YE1, expires Mar 2027.

curl -sk -D - https://www.jumex.org/goldrunner/
  HTTP/2 200, content-length: 11528, cache-control: no-cache
  HTML references /goldrunner/assets/index-CwIq9VzB.js and ./attract.js
  viewport includes user-scalable=no, canvas has aria-label.

curl -sk -D - https://www.jumex.org/goldrunner/assets/index-CwIq9VzB.js
  HTTP/2 200, cache-control: no-cache, content-length: 18382
  (hashed asset serving no-cache, see Opportunity 1)

curl -sk -D - https://mountainviewterraces.jumex.org/
  HTTP/2 200, server: Caddy, content-length: 6848
  referrer-policy: strict-origin-when-cross-origin
  strict-transport-security: max-age=31536000; includeSubDomains
  x-frame-options present in config, Permissions-Policy in config.

curl -sk -D - https://www.mountainviewterraces.com/
  HTTP/2 200, server: cloudflare, cf-cache-status: DYNAMIC
  Full CSP with Sentry endpoint, strict-transport-security with preload,
  referrer-policy: strict-origin-when-cross-origin. Size 439 bytes.

curl -sk -D - https://console.jumex.org/
  HTTP/2 200 via uvicorn upstream, content-length: 8784
  x-content-type-options, x-frame-options only. No HSTS on response.

curl -sk -D - https://cms.jumex.org/
  HTTP/2 401 (basic_auth plus LAN gate in config), server: Caddy.

curl -sk -D - https://contact.jumex.org/
  HTTP/2 200, server: Caddy, content-length: 14216, HSTS present.

dig +short @1.1.1.1 www.jumex.org        -> 137.186.184.207
dig +short www.jumex.org (LAN resolver)  -> 192.168.1.100, TTL 300
dig +short @1.1.1.1 www.mountainviewterraces.com -> Cloudflare addresses

ssh nest 'caddy version'                 -> v2.11.7
ssh nest 'cat /etc/caddy/Caddyfile; ls /etc/caddy/conf.d/'
  Live vhosts in jumex.conf, mountainviewterraces.conf, cms, console,
  contact-webhook, demo, greenbone, nextcloud, portal confs.
  Dozens of .bak files alongside (Risk R6).

cat /etc/caddy/Caddyfile  (dam)
  Stock welcome site config, conf.d empty, no Caddy listener (Risk R1).

curl -s -D - http://192.168.1.110:8099/
  Server: SimpleHTTP/0.6 Python/3.14.10, Fleet Atlas, no security headers.

curl -s -D - http://192.168.1.110:8460/
  server: uvicorn, Jumex Console, 8784 bytes.

curl -s http://192.168.1.110:8455/
  404 {"error":"unknown community"} (tenant router, expected off tenant)

Repo reads:
  /home/mark/omo/package.json, Games/*/package.json (38 projects):
    vite ^8.3.6, typescript ~7.0.2, no test script in any.
  /home/mark/omo/tsconfig.json: no strict, noUnusedLocals on.
  projects/web-product/mvt-website/package.json:
    astro ^7.4.14, vitest, playwright, eslint, prettier, astro check.
  projects/web-product/jumex-web/: static HTML, vendor/three.module.min.js,
    js/fleet-scene.js 18033 bytes, index.html 52916 bytes, no build.
  grep -l user-scalable=no Games/*/index.html -> 28 files.
  node v24.22.1, npm 12.2.3, bun 1.4.2 on dam.
```

## Sources

1. Vite 8 announcement, Rolldown and Oxc replace Rollup and esbuild:
   https://vite.dev/blog/announcing-vite8
2. Vite migration guide, Rolldown notes and the rolldown-vite
   intermediate path: https://vite.dev/guide/migration
3. Vite performance guide, plugin audit, request waterfalls,
   TypeScript settings: https://vite.dev/guide/performance
4. web.dev, Love your cache, fingerprinted URLs and immutable caching:
   https://web.dev/articles/love-your-cache
5. web.dev, most effective ways to improve Core Web Vitals:
   https://web.dev/articles/top-cwv
6. Chrome Developers, Lighthouse long cache TTL for static assets:
   https://developer.chrome.com/docs/lighthouse/performance/uses-long-cache-ttl
7. OWASP Secure Headers cheat sheet, HSTS, Referrer-Policy,
   Permissions-Policy, CSP recommendations:
   https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html
8. Chrome modern web guidance, security: staged CSP rollout, report
   only mode, companion headers, HSTS caution:
   https://developer.chrome.com/docs/modern-web-guidance/guides/security/security
9. Caddy header directive docs, matchers and deferred header writes:
   https://caddyserver.com/docs/caddyfile/directives/header

One source could not be read: the W3C WCAG overview at
https://www.w3.org/WAI/standards-guidelines/wcag/ returned HTTP 403 to
the fetcher during this audit. Criterion level claims in Risk R2 rest on
the viewport pattern itself and on jumex-web practice already in the
fleet, not on a fetched WCAG page. Confirm exact criterion numbers
against the WCAG text before using them in user facing copy.
