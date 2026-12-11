# Catalog corrections (declared vs measured)

| provider | model | declared | measured |
|---|---|---|---|
| llama-factory | inkling-2-mini-ud-q4xl | contextWindow=262144 | OVERSTATED - under-window request rejected |
| llama-factory | qwen4-35b-a3b-iq2 | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| llama-factory | qwen4-35b-a3b-gsq-iq3xxs | contextWindow=262144 | over-window accepted (understated or silent truncation) |
| strata-nest | qwen4-35b-a3b-compact | contextWindow=262144 | unverified_ctx - client timeout (ctx_under) |
| strata-nest | qwen4-35b-a3b-compact | contextWindow=262144 | unverified_ctx - client timeout (ctx_over) |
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
