# Design spec: vault unfinished-work inventory report

Template family: clean analyst-report register (no reference pointed at; reference defaults apply).
Palette tokens: --ink #1a2332 (body text), --paper #fafaf9 (page), --accent #1d4ed8 (single accent: headings rule, links, chart bars), --muted #6b7280 (captions, secondary), --line #e5e7eb (borders, table rules), --warn #b45309 (open/residual markers only).
Fonts: one gothic family throughout. Body and headings: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif. No serif, no CJK requirement (report is English).
Lineage: inline (every unit-bearing number tagged MEASURED or cited in the same element).
Layout: single column, max-width 860px, generous margins (48px), styled section headings with accent underline rule, no emoji, no clipart.
Responsive: one breakpoint at 640px (reduce margins, table font-size 0.9em).
Figure standard: every figure in a <figure> container with 1px --line border, 16px padding, --paper background, caption below in --muted at 0.85em; images/charts scale inside with object-fit contain, aspect preserved, never stretched or cropped. Every chart carries a title, axis labels, units, and value labels. Every figure has alt text or a caption that states what it shows.
Charts: inline SVG, accent-colored bars, ink axis text, tick group with data-tick-step/data-tick-min/data-tick-max, data-chart-source pointing at the CSV exported from the fact ledger.
Diagrams: styled HTML/CSS boxes and rules in the spec palette and font; no random default-font renders.
