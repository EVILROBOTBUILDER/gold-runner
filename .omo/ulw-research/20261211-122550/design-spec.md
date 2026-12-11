# Design spec — OmO mainline report

Template family: clean analyst report (one accent over neutral tones, styled headings, no emoji, no clipart).
Lineage: inline

## Palette

- background: #fbfcfd
- surface: #ffffff
- ink: #12161c
- muted: #5b6572
- line: #dfe4ea
- accent: #2f6df6
- warning: #b4321f
- success: #1c7a4a
- highlight: #fff4d6

## Type

- body font: system-ui (gothic sans stack)
- heading font: system-ui
- mono: ui-monospace, SFMono-Regular, Menlo, monospace
- scale: h1 30px / h2 19px / h3 15px / body 16px / table 14px / caption 12-13px

## Layout

- max width 980px, page padding 40px 24px 72px
- tables full width, 8px/10px cell padding, 1px bottom rules
- figures: bordered container, contain-fit images, caption below
- breakpoints: single column below 720px; the key figures grid collapses to one column

## Figure standard

Every figure sits in a fixed container styled from this spec; the image scales to fit entirely inside it
with its aspect ratio preserved. Charts carry a title, axis labels, units and value labels.
