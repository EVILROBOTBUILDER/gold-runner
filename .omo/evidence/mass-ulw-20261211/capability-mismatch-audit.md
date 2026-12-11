# Capability mismatch audit — 2026-12-11

Method: live `GET /models` for opencode-go default/botspace and opencode Zen default/botspace, fingerprints only; compared `modalities.input`, `capabilities.reasoning.supported`, `limit.context`, `limit.output` with `~/.omo/agent/models.json`.

| Provider/model | Config | Live API | Disposition |
|---|---|---|---|
| opencode-go/hy4-flash | listed | not in default listing | GATED: default workspace listing has 4 free models; keep catalog for botspace but do not route default |
| opencode-go/muse-spark-1.3-contributor | listed + 5 chain refs | not in default listing | FIX: repoint OmO oracle/momus refs to opencode-go-botspace/muse-spark-1.3-contributor; gateway default spark fallbacks GATED (needs live-service window) |
| opencode-go/deepseek-v4.1-flash | listed | not in default listing | GATED: available in botspace; no default route |
| opencode/text-embedding-3-small | maxTokens 8192 | API output 0 | GATED: embedding model has no output budget; engine requires positive maxTokens; prior invalid-maxTokens lesson |
| opencode-botspace/flint-v1.1-free | reasoning false | reasoning supported | FIX |
| opencode-botspace/iceman-free | input text+image, reasoning false | text-only, reasoning supported | FIX |
| opencode-botspace/seaglass-alpha-free | reasoning false | reasoning supported | FIX |
| opencode-botspace/subq-savant-1.4-free | reasoning false | reasoning supported | FIX |

No keys printed. No paid probes.

## Applied fixes and re-audit
- Repo-first commit `d4a5793`: `opencode-botspace` flint/iceman-free/seaglass/savant reasoning corrected to true; iceman-free input corrected to text-only (API truth); OmO oracle/momus spark refs repointed from non-listed default Go to `opencode-go-botspace/muse-spark-1.3-contributor`. Live synced; `validate-omo-config.py --check-live` PASS (1 expected orphan-auth warning).
- Capability re-audit: 0 modality/reasoning mismatches remain. 4 listing-only GATED rows remain (`opencode-go` hy4-flash/spark/deepseek; `opencode` hy4-flash-free), all non-default or Zen-throttle listings; no paid probes, no route change to those rows.
- Gateway has 4 `opencode-go-default/muse-spark-1.3-contributor` fallback refs (non-primary); changing them needs a live-service restart window and remains Chair-gated.
