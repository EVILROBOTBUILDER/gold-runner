# Zen probes — Jev wiring + effort (2026-12-11, orchestrator-executed)

Probar: default Zen key (fp 69cc5578), codes only.

| Probe | Result | Verdict |
|---|---|---|
| POST /zen/v1/chat/completions jev-1.13-free | 429 FreeUsageLimitError | Routed on Zen (free pool capped today) — jev lives on Zen per Chair architecture |
| POST /zen/v1/chat/completions jev-1.14 | 400 ModelProtocolUnsupported | Decision-protocol model; chat is wrong shape (expected) |
| POST /zen/v1/systemone jev-1.13-free (list questions) | 422 schema detail | **Endpoint LIVE on Zen host**, schema-validating |
| POST /zen/v1/systemone (dict questions, text vals) | 422 model_attributes_type | questions = dict of objects |
| POST /zen/v1/systemone (tagged {'type':'question','prompt':...}) | 400 api_usage_error | Past schema → semantic reject (state/questions fields incomplete); model ACCEPTED (no not-included/protocol error) |
| POST /inference/go/openai/v1/decisions jev-1.13-free w/ Zen key | 400 "isn't included in OpenCode Go" | Cross-host confirmed dead end |
| POST /zen/v1/chat/completions hy4-flash-free effort=high | 429 capped | Zen effort flip still unverifiable (pool capped) |
| POST /zen/v1/chat/completions deepseek-v4.1-flash | 403 workspace-disabled | Zen deepseek entry correctly removed from senpi catalog (ef7fad0) |

**T5 verdict:** Jev decision wiring = Zen host `POST /zen/v1/systemone` with
`jev-1.13-free`; endpoint live + schema-validating + model-accepted. Remaining
unknown: exact question-object semantics (`type` discriminator values + required
fields beyond prompt/text; `state` shape). One focused probe session with the
SystemOne docs/example payloads closes it — no longer an architecture question.
Gateway typesafe entry (T2, landed) shape matches manifest; endpoint target for
any future decision wiring is Zen, not Go.
