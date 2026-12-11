# Catalog cross-check: OpenCode Go entries vs API metadata

Source catalog: `/home/mark/projects/omo-harness-config/agent/models.json`
Authoritative API: `/tmp/tmp.YjHvH964M1/go-models-api.json` (fetched from https://opencode.ai/inference/go/v1/models)

Fields compared per entry: `contextWindow` (API `limit.context`), `maxTokens` (API `limit.output`), `input` modalities (API `modalities.input`), `reasoning` (API `capabilities.reasoning.supported`), `api` protocol (API `recommended_api`).

Cell legend: `MATCH` = catalog value equals API value; otherwise `DIFF: <catalog> vs <api>`; `NOT IN API` = model id absent from all API buckets.

## Provider: `opencode-go` (OpenCode Go)

| Model id | contextWindow | maxTokens | input modalities | reasoning | api protocol |
|---|---|---|---|---|---|
| `iceman-contributor-free` | MATCH | MATCH | MATCH | MATCH | MATCH |
| `beam-contributor` | MATCH | MATCH | MATCH | MATCH | MATCH |

## Provider: `opencode-go-botspace` (OpenCode Go Botspace (Go Plus))

| Model id | contextWindow | maxTokens | input modalities | reasoning | api protocol |
|---|---|---|---|---|---|
| `iceman-contributor-free` | MATCH | MATCH | MATCH | MATCH | MATCH |
| `beam-contributor` | MATCH | MATCH | MATCH | MATCH | MATCH |
| `hy4-flash` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `subq-savant-1.4-free` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `claude-haiku-5-5` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | DIFF: openai-completions vs anthropic-messages |
| `deepseek-v4.1-flash` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `mimo-v2.6-flash` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `muse-ember-1.1-free` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `muse-spark-1.3-contributor` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `gpt-6-luna` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | DIFF: openai-completions vs openai-responses |

## Provider: `opencode-go-default` (OpenCode Go Default)

| Model id | contextWindow | maxTokens | input modalities | reasoning | api protocol |
|---|---|---|---|---|---|
| `beam-contributor` | MATCH | MATCH | MATCH | MATCH | MATCH |
| `iceman-contributor-free` | MATCH | MATCH | MATCH | MATCH | MATCH |
| `muse-ember-1.1-free` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |
| `subq-savant-1.4-free` | MATCH | MATCH | DIFF: ['text'] vs ['image', 'text'] | MATCH | MATCH |

## Summary

- Total OpenCode Go catalog entries checked: **16**
- Entries with all 5 fields MATCH: **6**
- Entries with at least one field DIFF: **10**
- Entries NOT IN API (no authoritative metadata): **0**

### Mismatched entries

- `opencode-go-botspace` / `hy4-flash`
- `opencode-go-botspace` / `subq-savant-1.4-free`
- `opencode-go-botspace` / `claude-haiku-5-5`
- `opencode-go-botspace` / `deepseek-v4.1-flash`
- `opencode-go-botspace` / `mimo-v2.6-flash`
- `opencode-go-botspace` / `muse-ember-1.1-free`
- `opencode-go-botspace` / `muse-spark-1.3-contributor`
- `opencode-go-botspace` / `gpt-6-luna`
- `opencode-go-default` / `muse-ember-1.1-free`
- `opencode-go-default` / `subq-savant-1.4-free`

## Per-field mismatch detail

- `contextWindow`: 0 mismatch(es)
- `maxTokens`: 0 mismatch(es)
- `input`: 10 mismatch(es)
- `reasoning`: 0 mismatch(es)
- `api`: 2 mismatch(es)


## ORCHESTRATOR NOTE (2026-12-11, ROBIN)

Arbiter for the DIFF rows: the measured probe matrix (matrix-after.json), not the API's metadata claims.

- Image modalities: measured probes show ONLY `opencode-go-botspace/subq-savant-1.4-free` passing the image territory; every other Go entry is `unsupported`. Catalog keeps text-only for all Go models. Decision: leave savant text-only as well - the two Go accounts disagree (botspace pass, default unsupported), so image capability is not stable across the mirror; a stable upgrade would need both accounts to pass. Recorded as a finding, not applied.
- `claude-haiku-5-5` protocol: the Go endpoint serves haiku via an Anthropic-compatible base URL (`recommended_api: messages`, `/inference/go/anthropic/v1`). Catalog pins it to openai-completions, which currently works (haiku probes passed). Full alignment would also require the anthropic base URL - a live-service change outside this plan's scope; recorded as a follow-up, not applied.
