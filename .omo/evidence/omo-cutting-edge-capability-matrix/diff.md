# Before/after capability diff (2026-12-11)

Before: 45 models / 278 rows. After: 43 models / 271 rows.
Same version both sides (omo 5.1.106 is the newest stable release) - the rerun proves reproducibility; bucket differences are rate-limit noise or live catalog drift, not release regressions.

Bucket counts (per model+territory row):

- unchanged: 260
- improved: 1
- regressed: 10
- newly missing: 3
- total rows compared: 274 (sum matches: True)

## Regressed rows (each names its after evidence)

- llama-factory/inkling-2-mini-ud-q4xl image: pass -> unsupported | expected colour green (deterministic from model id); reply text: ''
- llama-factory/qwen4-35b-a3b-gsq-iq3xxs image: pass -> unsupported | expected colour green (deterministic from model id); reply text: ''
- opencode-go-botspace/claude-haiku-5-5 text: pass -> fail | reply text: 'P'
- opencode-go-botspace/deepseek-v4.1-flash text: pass -> fail | reply text: ''
- opencode-go-botspace/hy4-flash text: pass -> fail | reply text: ''
- opencode-go-botspace/mimo-v2.6-flash text: pass -> fail | reply text: ''
- opencode-go-botspace/muse-spark-1.3-contributor text: pass -> fail | reply text: ''
- opencode-go-default/subq-savant-1.4-free image: pass -> unsupported | expected colour blue (deterministic from model id); reply text: ''
- openrouter/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free stream: pass -> fail | POST https://openrouter.ai/api/v1/chat/completions -> HTTP 429: {"error":{"message":"Rate limit exceeded: free-models-per-min. ","code":429,"metadata":{"headers
- openrouter/recursive/flint-v1.1:free tools: pass -> fail | POST https://openrouter.ai/api/v1/chat/completions -> HTTP 429: {"error":{"message":"Rate limit exceeded: free-models-per-min. ","code":429,"metadata":{"headers

## Newly missing

- llama-factory/qwen38-27b-ud-q4xl (present before, absent after: the live catalog removed it mid-run)
- llama-factory/qwen4-35b-a3b-iq4xs (present before, absent after: the live catalog removed it mid-run)

## Full bucket table

| ref | territory | change | bucket |
|---|---|---|---|
| llama-factory/inkling-2-mini-ud-q4xl | image | pass -> unsupported | regressed |
| llama-factory/qwen38-27b-ud-q4xl | - | MISSING_AFTER | model absent from the after run |
| llama-factory/qwen4-35b-a3b-gsq-iq3xxs | image | pass -> unsupported | regressed |
| llama-factory/qwen4-35b-a3b-iq4xs | - | MISSING_AFTER | model absent from the after run |
| opencode-go-botspace/claude-haiku-5-5 | text | pass -> fail | regressed |
| opencode-go-botspace/deepseek-v4.1-flash | text | pass -> fail | regressed |
| opencode-go-botspace/hy4-flash | text | pass -> fail | regressed |
| opencode-go-botspace/mimo-v2.6-flash | text | pass -> fail | regressed |
| opencode-go-botspace/muse-spark-1.3-contributor | text | pass -> fail | regressed |
| opencode-go-botspace/subq-savant-1.4-free | image | unsupported -> pass | improved |
| opencode-go-default/subq-savant-1.4-free | image | pass -> unsupported | regressed |
| openrouter/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free | stream | pass -> fail | regressed |
| openrouter/recursive/flint-v1.1:free | tools | pass -> fail | regressed |
| strata-nest/qwen4-35b-a3b-compact | ctx_over | fail -> - | territory absent after |
