# OmO capability matrix report (2026-12-11)

## Version

omo 5.1.106 (engine senpi 2026.12.9) before and after - `omo update --dry-run` reports it is the newest stable release, so no upgrade was performed.

```
target: 5.1.106
current: 5.1.106 (omo 5.1.106 (engine: senpi 2026.12.9; scheme nodef))
action: no install performed - already newest stable
doctor: PASS plugin manifest / extension / lsp-daemon
acceptance: PASS (current == newest)
negative-check: PASS (5.1.101 != 5.1.106 correctly rejected)
```

## Per-model capability table (measured, before run)

Verdicts per territory; `-` = not probed for that pair; an all-uppercase unverified row means no probe row exists.
Every catalog (provider, model) pair appears exactly once.

| provider | model | text | tools | reasoning | stream | identity | image | ctx_under | ctx_over |
|---|---|---|---|---|---|---|---|---|---|
| llama-factory | inkling-2-mini-ud-q4xl | pass | pass | - | - | pass | pass | pass | pass |
| llama-factory | qwen4-35b-a3b-iq2 | pass | pass | - | - | pass | - | pass | fail |
| llama-factory | qwen4-35b-a3b-gsq-iq3xxs | pass | pass | - | - | pass | pass | pass | fail |
| strata-nest | qwen4-35b-a3b-compact | pass | pass | - | - | pass | - | pass | fail |
| opencode-go | iceman-contributor-free | pass | pass | pass | pass | pass | - | pass | fail |
| opencode-go | beam-contributor | pass | pass | pass | pass | pass | - | - | - |
| opencode-go-botspace | iceman-contributor-free | pass | pass | pass | pass | pass | - | pass | fail |
| opencode-go-botspace | beam-contributor | pass | pass | pass | pass | pass | - | - | - |
| opencode-go-botspace | hy4-flash | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | subq-savant-1.4-free | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | claude-haiku-5-5 | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | deepseek-v4.1-flash | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | mimo-v2.6-flash | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | muse-ember-1.1-free | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | muse-spark-1.3-contributor | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-botspace | gpt-6-luna | - | - | - | - | - | unsupported | - | - |
| opencode | text-embedding-3-small | fail | fail | unverified | fail | pass | - | fail | fail |
| opencode | hy4-flash-free | fail | fail | unverified | fail | fail | fail | - | - |
| opencode | jev-1.13 | fail | fail | unverified | fail | pass | fail | fail | fail |
| opencode | jev-1.13-free | fail | fail | unverified | fail | pass | fail | fail | fail |
| opencode | jev-1.14 | fail | fail | unverified | fail | pass | fail | fail | fail |
| openrouter | meta/muse-ember-1.1:free | pass | pass | unverified | pass | pass | unsupported | - | - |
| openrouter | nvidia/nemotron-3.5-super-vl:free | pass | pass | unverified | pass | pass | unsupported | - | - |
| openrouter | nvidia/nemotron-3.5-lightning:free | pass | pass | unverified | pass | pass | - | - | - |
| openrouter | nvidia/nemotron-3-ultra-550b-a55b:free | pass | pass | unverified | pass | pass | - | - | - |
| openrouter | scaledown/toolcall:free | fail | pass | unverified | fail | pass | - | - | - |
| openrouter | openrouter/free | pass | pass | unverified | pass | pass | unsupported | pass | fail |
| openrouter | google/gemma-4-26b-a4b-it:free | fail | fail | unverified | fail | pass | fail | fail | pass |
| openrouter | google/gemma-4-31b-it:free | fail | fail | unverified | fail | pass | fail | fail | pass |
| openrouter | nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free | pass | pass | unverified | pass | pass | unsupported | pass | pass |
| openrouter | recursive/flint-v1.1:free | pass | pass | unverified | pass | pass | - | pass | pass |
| openrouter | liquid/lfm-3-1.7b:free | fail | fail | unverified | fail | pass | - | fail | pass |
| opencode-botspace | flint-v1.1-free | fail | fail | fail | fail | fail | - | fail | fail |
| opencode-botspace | iceman-free | fail | fail | fail | fail | fail | - | fail | fail |
| opencode-botspace | seaglass-alpha-free | fail | fail | fail | fail | fail | - | - | - |
| opencode-botspace | subq-savant-1.4-free | fail | fail | fail | fail | fail | fail | - | - |
| opencode-botspace | jev-1.13 | fail | fail | unverified | fail | pass | fail | fail | fail |
| opencode-botspace | jev-1.13-free | fail | fail | unverified | fail | pass | fail | fail | fail |
| opencode-botspace | jev-1.14 | fail | fail | unverified | fail | pass | fail | fail | fail |
| opencode-go-default | beam-contributor | pass | pass | pass | pass | pass | - | - | - |
| opencode-go-default | iceman-contributor-free | pass | pass | pass | pass | pass | - | pass | fail |
| opencode-go-default | muse-ember-1.1-free | pass | pass | pass | pass | pass | unsupported | - | - |
| opencode-go-default | subq-savant-1.4-free | pass | pass | pass | pass | pass | pass | - | - |

Models with no probe row: 0


## Catalog corrections (declared vs measured)

# Catalog corrections (declared vs measured)

| provider | model | declared | measured |
|---|---|---|---|
| llama-factory | qwen4-35b-a3b-iq2 | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| llama-factory | qwen4-35b-a3b-gsq-iq3xxs | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| strata-nest | qwen4-35b-a3b-compact | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| opencode-go | iceman-contributor-free | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| opencode-go-botspace | iceman-contributor-free | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| opencode-go-botspace | hy4-flash | input declares image | image probe: unsupported |
| opencode-go-botspace | subq-savant-1.4-free | input declares image | image probe: unsupported |
| opencode-go-botspace | claude-haiku-5-5 | input declares image | image probe: unsupported |
| opencode-go-botspace | deepseek-v4.1-flash | input declares image | image probe: unsupported |
| opencode-go-botspace | mimo-v2.6-flash | input declares image | image probe: unsupported |
| opencode-go-botspace | muse-ember-1.1-free | input declares image | image probe: unsupported |
| opencode-go-botspace | muse-spark-1.3-contributor | input declares image | image probe: unsupported |
| opencode-go-botspace | gpt-6-luna | input declares image | image probe: unsupported |
| opencode | hy4-flash-free | input declares image | image probe: fail |
| opencode | jev-1.13 | input declares image | image probe: fail |
| opencode | jev-1.13-free | input declares image | image probe: fail |
| opencode | jev-1.14 | input declares image | image probe: fail |
| openrouter | meta/muse-ember-1.1:free | input declares image | image probe: unsupported |
| openrouter | nvidia/nemotron-3.5-super-vl:free | input declares image | image probe: unsupported |
| openrouter | openrouter/free | input declares image | image probe: unsupported |
| openrouter | openrouter/free | contextWindow=200000 | over-window accepted (understated or silent truncation) |
| openrouter | google/gemma-4-26b-a4b-it:free | input declares image | image probe: fail |
| openrouter | google/gemma-4-31b-it:free | input declares image | image probe: fail |
| openrouter | nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free | input declares image | image probe: unsupported |
| opencode-botspace | flint-v1.1-free | reasoning=true | reasoning probe: fail |
| opencode-botspace | iceman-free | reasoning=true | reasoning probe: fail |
| opencode-botspace | seaglass-alpha-free | reasoning=true | reasoning probe: fail |
| opencode-botspace | subq-savant-1.4-free | input declares image | image probe: fail |
| opencode-botspace | subq-savant-1.4-free | reasoning=true | reasoning probe: fail |
| opencode-botspace | jev-1.13 | input declares image | image probe: fail |
| opencode-botspace | jev-1.13-free | input declares image | image probe: fail |
| opencode-botspace | jev-1.14 | input declares image | image probe: fail |
| opencode-go-default | iceman-contributor-free | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| opencode-go-default | muse-ember-1.1-free | input declares image | image probe: unsupported |

## Context-window verdicts (declared vs measured)

| model | under | over | verdict |
|---|---|---|---|
| flint-v1.1-free | fail | fail | inconclusive (rate-limited or protocol error) |
| google/gemma-4-26b-a4b-it:free | fail | pass | overstated |
| google/gemma-4-31b-it:free | fail | pass | overstated |
| iceman-contributor-free | pass | fail | understated or silent truncation |
| iceman-free | fail | fail | inconclusive (rate-limited or protocol error) |
| inkling-2-mini-ud-q4xl | pass | pass | confirmed |
| jev-1.13 | fail | fail | inconclusive (rate-limited or protocol error) |
| jev-1.13-free | fail | fail | inconclusive (rate-limited or protocol error) |
| jev-1.14 | fail | fail | inconclusive (rate-limited or protocol error) |
| liquid/lfm-3-1.7b:free | fail | pass | overstated |
| nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free | pass | pass | confirmed |
| openrouter/free | pass | fail | understated or silent truncation |
| qwen4-35b-a3b-compact | pass | fail | understated or silent truncation |
| qwen4-35b-a3b-gsq-iq3xxs | pass | fail | understated or silent truncation |
| qwen4-35b-a3b-iq2 | pass | fail | understated or silent truncation |
| recursive/flint-v1.1:free | pass | pass | confirmed |
| text-embedding-3-small | fail | fail | inconclusive (rate-limited or protocol error) |

## Routing

Every chain in omo.jsonc with its primary, ladder and justification is in `route-map.md` (33 chains, share report max 24.24% <= 25% cap; before the re-spread 63.64% single-model concentration). Each justification cites the primary model capability from the matrix above.

## Before/after diff summary

- unchanged: 260
- improved: 1
- regressed: 10
- newly missing: 3

No release delta: the rerun is a reproducibility pass; regressions are rate-limit noise or live catalog drift, each named with evidence in `diff.md`.

## MCP server status

# MCP server status (2026-12-11T21:52:23.689518+00:00)

| server | verdict | detail |
|---|---|---|
| ssh | READY | serverInfo={"name": "SSH MCP Server", "version": "2.29.0"} |
| playwright | READY | serverInfo={"name": "Playwright", "version": "1.66.0-alpha-2026-11-18"} |
| filesystem | READY | serverInfo={"name": "secure-filesystem-server", "version": "2.4.1"} |
| git | READY | serverInfo={"name": "mcp-git", "version": "2026.11.18"} |
| opencode_console | FAIL | HTTPError: HTTP Error 403: Forbidden |
| hindsight-bench | READY | HTTP 200: event: message data: {"jsonrpc":"2.0","id":1,"result":{"protocolVersion":"2025-06-18","capabilities":{"experimental":{},"logging":{},"prompts":{"listChanged":true},"resources":{"subscribe":false,"lis |

## Explicit unverified list

None - every catalog model carries at least one probe row.

