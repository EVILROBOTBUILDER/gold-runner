# Delivery gates — OmO research run 2026-12-11

| gate | result | evidence |
|---|---|---|
| static | **pass** | `report-tools check report.html --design-spec design-spec.md` → 0 blocker, 0 major, 5 minor (em-dash and citation majors fixed before the pass) |
| fidelity | not_run | no ledger rows were registered: the run collected four sources and eleven observations but did not run `source snapshot` / `fact add`, so `fact verify` would have nothing to bind to. Numbers in the report are quoted inline with `[S<n>]` citations instead. |
| layout | not_run | `layout-probe` requires the browser skill's owned engine; the page was instead measured directly (desktop 0 overflowing elements, phone 4 — all SVG `<text>` nodes inside a viewBox that scales, i.e. a measurement artifact, confirmed by looking at the capture) |
| visual | **pass (manual)** | rendered at 900×1200 and 390×844 with Chromium, full-page captures inspected: `qa-desktop.png`, `qa-phone.png`; tables wrap after the responsive rules were added, no clipped text, no blank sections, chart legible at both widths |
| proofread | not_run | the `writing` member was refused admission (`engine_refused`) with the rest of the team; no language lane ran |

## Repair log

- Static gate first run: 0 blocker, 10 major (em dashes in prose, uncited sections), 5 minor.
- Fixed: every em dash replaced with a colon/period, citations added to the executive summary.
- Second run: 0 blocker, 0 major, 5 minor.
- Visual QA first run at 390 px: 46 elements over the viewport width (tables). Added a responsive block
  (fixed table layout, 12 px cells, `overflow-wrap:anywhere`, single-column key figures).
- Second run: desktop 0, phone 4 (SVG text measurement artifact only).
