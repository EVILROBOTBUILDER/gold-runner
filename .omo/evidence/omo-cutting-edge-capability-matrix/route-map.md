# Route map - measured re-spread (2026-12-11)

Source of truth: capability matrix `.omo/evidence/omo-cutting-edge-capability-matrix/matrix-before.json` (45 models, 278 probe rows).
Share arithmetic: `scripts/omo-share-report.py` (per bare model id; denominator = all 33 chain primaries in [native]+[opencode]).
Before: muse-ember-1.1-free 21/33 = 63.64% (OVER CAP). After: max 24.24% (iceman-contributor-free 8, muse-ember-1.1-free 8); cap 25%.
Chair instructions applied: savant stays the default model with its opposite-Go-account mirror as immediate backup (4M context); paid models lead the judgment seats (oracle/momus/etc) with deepseek and hy4-flash kept off them.
Provider alternation: ladders alternate opencode-go-botspace / opencode-go-default refs; no spark anywhere in a tail; savant appears in a tail only as that mirror.

| block | kind | chain | primary | ladder | why |
|---|---|---|---|---|---|
| native | cate | artistry | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | creative/visual: ember leads; ladder alternates accounts |
| native | cate | deep-high | opencode-go-botspace/subq-savant-1.4-free | subq-savant-1.4-free, iceman-contributor-free, beam-contributor, muse-ember-1.1-free | reasoning-heavy: savant primary with opposite-account mirror (Chair 2026-12-11) |
| native | cate | deep-low | opencode-go-botspace/subq-savant-1.4-free | subq-savant-1.4-free, iceman-contributor-free, beam-contributor, muse-ember-1.1-free | general coding: ember tool-capable (tools pass); ladder carries only passed models |
| native | cate | quick | opencode-go-botspace/beam-contributor | beam-contributor, iceman-contributor-free, iceman-contributor-free, muse-ember-1.1-free, muse-ember-1.1-free, hy4-flash | Chair free-lineup rule: beam(botspace) -> beam(default) -> iceman(botspace) -> iceman(default) -> ember(botspace) -> ember(default) -> hy4-flash(botspace) |
| native | cate | ultrabrain | opencode-go-botspace/subq-savant-1.4-free | subq-savant-1.4-free, iceman-contributor-free, beam-contributor, muse-ember-1.1-free | reasoning-heavy: savant passes tools+reasoning+image (matrix rows); 4M ctx (verified: models.opencode.ai OpenCode Go catalog + subq.ai model page) |
| native | cate | unspecified-high | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | general: ember tool-capable, balanced by iceman on the other account |
| native | cate | unspecified-low | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | general light: iceman (free, 262144 ctx, tools+reasoning pass) |
| native | cate | visual-engineering | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | visual surface: ember is the visual research expert; image passes on its openrouter mirror (matrix image row) |
| native | cate | writing | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | prose: muse is the writing model (Chair 2026-12-11) |
| native | agen | explore | opencode-go-botspace/beam-contributor | iceman-contributor-free, hy4-flash, muse-ember-1.1-free | fast read/recon: beam text+tools pass |
| native | agen | librarian | opencode-go-botspace/beam-contributor | iceman-contributor-free, hy4-flash, muse-ember-1.1-free | docs/research reads: beam text+tools pass |
| native | agen | plan-consultant | opencode-go-botspace/muse-spark-1.3-contributor | iceman-contributor-free, claude-haiku-5-5, muse-ember-1.1-free | paid judgment seat: spark leads, haiku backs it (Chair 2026-12-11: paid models for oracle/momus/etc; never deepseek/hy4) |
| native | agen | plan-reviewer | opencode-go-botspace/claude-haiku-5-5 | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | plan review: haiku - paid, different family from the consultant |
| opencode | cate | visual-engineering | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | visual surface: ember is the visual research expert; image passes on its openrouter mirror (matrix image row) |
| opencode | cate | ultrabrain | opencode-go-botspace/subq-savant-1.4-free | subq-savant-1.4-free, iceman-contributor-free, beam-contributor, muse-ember-1.1-free | reasoning-heavy: savant passes tools+reasoning+image (matrix rows); 4M ctx (verified: models.opencode.ai OpenCode Go catalog + subq.ai model page) |
| opencode | cate | deep-low | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | general coding: ember tool-capable (tools pass); ladder carries only passed models |
| opencode | cate | deep-high | opencode-go-botspace/subq-savant-1.4-free | subq-savant-1.4-free, iceman-contributor-free, beam-contributor, muse-ember-1.1-free | reasoning-heavy: savant primary with opposite-account mirror (Chair 2026-12-11) |
| opencode | cate | artistry | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | creative/visual: ember leads; ladder alternates accounts |
| opencode | cate | quick | opencode-go-botspace/beam-contributor | beam-contributor, iceman-contributor-free, iceman-contributor-free, muse-ember-1.1-free, muse-ember-1.1-free, hy4-flash | Chair free-lineup rule: beam(botspace) -> beam(default) -> iceman(botspace) -> iceman(default) -> ember(botspace) -> ember(default) -> hy4-flash(botspace) |
| opencode | cate | unspecified-low | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | general light: iceman (free, 262144 ctx, tools+reasoning pass) |
| opencode | cate | unspecified-high | opencode-go-botspace/deepseek-v4.1-flash | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | general: ember tool-capable, balanced by iceman on the other account |
| opencode | cate | writing | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | prose: muse is the writing model (Chair 2026-12-11) |
| opencode | agen | sisyphus | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | executor: iceman tools pass, 262144 ctx |
| opencode | agen | hephaestus | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | builder: iceman tools pass |
| opencode | agen | oracle | opencode-go-botspace/muse-spark-1.3-contributor | iceman-contributor-free, claude-haiku-5-5, muse-ember-1.1-free | judgment: spark (paid strong arm) leads, haiku backs it, never deepseek/hy4 (Chair 2026-12-11) |
| opencode | agen | librarian | opencode-go-botspace/beam-contributor | iceman-contributor-free, hy4-flash, muse-ember-1.1-free | docs/research reads: beam text+tools pass |
| opencode | agen | explore | opencode-go-botspace/beam-contributor | iceman-contributor-free, hy4-flash, muse-ember-1.1-free | fast read/recon: beam text+tools pass |
| opencode | agen | multimodal-looker | opencode-go-botspace/muse-ember-1.1-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free, hy4-flash | image+text surface: ember (visual expert) |
| opencode | agen | prometheus | opencode-go-botspace/subq-savant-1.4-free | subq-savant-1.4-free, iceman-contributor-free, beam-contributor, muse-ember-1.1-free | reasoning-heavy: savant |
| opencode | agen | metis | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | analysis: iceman tools pass |
| opencode | agen | momus | opencode-go-botspace/muse-spark-1.3-contributor | iceman-contributor-free, claude-haiku-5-5, muse-ember-1.1-free | critic: spark (paid strong arm) leads, haiku backs it, never deepseek/hy4 (Chair 2026-12-11) |
| opencode | agen | atlas | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | orchestrator: iceman tools pass |
| opencode | agen | sisyphus-junior | opencode-go-default/iceman-contributor-free | iceman-contributor-free, beam-contributor, muse-ember-1.1-free | executor: iceman tools pass |

Chains covered: 33.
