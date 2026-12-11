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
