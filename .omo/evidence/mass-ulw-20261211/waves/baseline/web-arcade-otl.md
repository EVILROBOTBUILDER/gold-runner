# Baseline probe: jumex.org arcade surfaces

Date: 2026-12-11 · Method: HTTP GET only, status + sha256 prefix (first 12 hex chars).
No page bodies captured. Task: st_01a2640a (mass-ulw baseline wave).

| # | URL | HTTP status | sha256 prefix | Verdict |
|---|-----|-------------|---------------|---------|
| 1 | https://www.jumex.org/ | 200 | bc5daeaedcb4 | PASS |
| 2 | https://www.jumex.org/otl/ | 200 | 9c49011b1057 | PASS |
| 3 | https://www.jumex.org/otl3d/ | 200 | 359d1b412057 | PASS |
| 4 | https://www.jumex.org/goldrunner/ | 200 | b3674fc812fa | PASS |
| 5 | https://www.jumex.org/otl-mame-rollback/ | 404 | 37ec4665a810 | GATED |
| 6 | https://www.jumex.org/punchout-rollback/ | 404 | 37ec4665a810 | GATED |

Notes:
- Rows 1-4: all four live pages returned 200 — expected, PASS.
- Rows 5-6: both rollback paths return 404 with identical hash (same 404 body served
  twice). Expected out-of-scope: these are gated/owner-controlled paths not yet
  deployed on the server; owner gates them until rollback builds are published.
  GATED = correctly absent, not a failure.
- Both 404s share sha256 prefix 37ec4665a810, confirming one common 404 page.
- Verify command run verbatim (curl, --max-time 10, status + sha256sum only).