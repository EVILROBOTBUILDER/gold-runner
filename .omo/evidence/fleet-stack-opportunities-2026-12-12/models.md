# Fleet stack model/provider opportunity audit - 2026-12-12

Scope: READ-ONLY audit of model/provider availability, cost, capability, and routing opportunity.
No catalog, config, service, or credential was changed. No completion request was sent to any paid lane.
Evidence gathering used local file reads and unauthenticated public metadata GETs only.

Stop condition: this file is written with >=5 current web sources plus live local-state commands/results.

## Method and limits

- Read `/home/mark/.omo/agent/models.json` and `/home/mark/.pi/agent/models.json`.
- Read `/home/mark/.omo/omo.jsonc` and `/home/mark/.omo/agent/settings.json` for live route evidence.
- Fetched public OpenCode Go and OpenRouter metadata/docs; no API key, no POST, no completion, no benchmark/probe.
- Catalog counts: OMO 42 entries, Pi 23 entries.
- Price cap tested as output cost <= $0.60 per 1M tokens.

## Current web sources

| ID | Source | Freshness / relevance |
|---|---|---|
| S1 | https://julien.cloud/opencode-go-models/ | Auto-generated tracker, last generated 2026-12-11 23:06 UTC; 55 tracked Go models, 31 documented, 37 in API metadata, 18 deprecated; release/pricing/request table. Unofficial, cross-references five sources. |
| S2 | https://julien.cloud/opencode-go-models/details/ | Per-model Go details: context, max output, reasoning, tools, attachments, prices, request estimates. |
| S3 | https://opencode.ai/docs/console/go | Official Go docs: plans, free/limited-time model notes, region/training restrictions, endpoint `https://opencode.ai/inference/go/v1/models`, decision/embedding prices. |
| S4 | https://opencode.ai/console/go | Official public Go console page; request allowances and included-model notes were surfaced in current search results. |
| S5 | https://openrouter.ai/docs/api_reference/models | Official Models API docs: `GET /api/v1/models`, no auth required for public catalog, pricing fields, sentinel prices, aliases, and endpoint inspection. |
| S6 | https://openrouter.ai/docs/guides/routing/model-variants/free | Official free-variant docs: `:free` variants and paid-fallback billing warning. |
| S7 | https://openrouter.ai/docs/guides/routing/routers/free-router | Official Free Models Router docs: `openrouter/free` selects only free models when used alone. |
| S8 | https://openrouter.ai/collections/free-models | Current December 2026 free ranking: Muse Ember 1.1, Nemotron 3 Ultra, Nemotron 3.5 Super VL, Decider V1.3, Toolcall, Flint 1.1, Gemma 4 free variants. |
| S9 | https://openrouter.ai/pricing.md | Official pricing text: free 50 requests/day, 20/min; 1,000/day after $10 credits; Standard platform fee 5.5%; per-model prices from Models API. |
| S10 | https://openrouter.ai/api/v1/models?output_modalities=all | Live unauthenticated metadata GET used for exact IDs, context, modalities, and $0/$0 prices. |
| S11 | https://opencode.ai/inference/go/v1/models | Live unauthenticated Go metadata GET used to enumerate Go catalog IDs. |
| S12 | https://models.opencode.ai/providers/opencode-go/ | Models.dev OpenCode Go registry, surfaced in current search results. |

## Live local-state evidence

Commands run (read-only):

```bash
jq -r '[.providers[].models[]?] | length' /home/mark/.omo/agent/models.json
jq -r '[.providers[].models[]?] | length' /home/mark/.pi/agent/models.json
# => 42 and 23

for f in /home/mark/.omo/agent/models.json /home/mark/.pi/agent/models.json; do
  echo "FILE=$f"
  jq -r '.providers | to_entries[] | .key as $p | .value.models[]? |
    select((.cost.output // 0) > 0.6) | [$p,.id,((.cost.output)|tostring)] | @tsv' "$f"
done
# => no rows in either file

jq -r '.providers | to_entries[] | .key as $p | .value.models[]? |
  [$p,.id,((.cost.output // "none")|tostring),(.reasoning|tostring),(.input|join("+"))] | @tsv' \
  /home/mark/.omo/agent/models.json
jq -r '.providers | to_entries[] | .key as $p | .value.models[]? |
  [$p,.id,((.cost.output // "none")|tostring),(.reasoning|tostring),(.input|join("+"))] | @tsv' \
  /home/mark/.pi/agent/models.json
# Full verified lists are summarized below.

for f in /home/mark/.omo/agent/models.json /home/mark/.pi/agent/models.json; do
  echo "FILE=$f"
  jq -r '.providers | to_entries[] | select(.value.blacklist) |
    [.key,(.value.blacklist|join(","))] | @tsv' "$f"
done
# OMO blacklists:
# opencode-go: minimax-m3.1-flash,gpt-6-luna,gpt-5.6-luna
# opencode-go-botspace: minimax-m3.1-flash,gpt-6-luna,gpt-5.6-luna
# opencode: gpt-5,gpt-5-nano,deepseek-v4-flash,minimax-m3.1-flash
# opencode-botspace: minimax-m3.1-flash
# opencode-go-default: minimax-m3.1-flash
# Pi: no blacklist fields.

rg -n 'opencode-botspace/|"opencode/|mimo' /home/mark/.omo/omo.jsonc /home/mark/.omo/agent/settings.json || true
# => no output; no routed Zen chat and no routed MiMo.

curl -fsSL 'https://openrouter.ai/api/v1/models?output_modalities=all' |
  jq -r '.data | map(.id) | map(select(
    . == "meta/muse-ember-1.1:free" or
    . == "nvidia/nemotron-3.5-super-vl:free" or
    . == "nvidia/nemotron-3.5-lightning:free" or
    . == "nvidia/nemotron-3-ultra-550b-a55b:free" or
    . == "scaledown/toolcall:free" or
    . == "openrouter/free" or
    . == "google/gemma-4-26b-a4b-it:free" or
    . == "google/gemma-4-31b-it:free" or
    . == "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free" or
    . == "recursive/flint-v1.1:free" or
    . == "liquid/lfm-3-1.7b:free")) | sort | join("\n")'
# => all 11 OMO OpenRouter IDs still present, all with pricing.prompt=0 and pricing.completion=0.
```

### Policy verification

| Check | Result | Evidence |
|---|---|---|
| Output cost cap <= $0.60/1M | PASS. No entry exceeds cap. Highest is `deepseek-v4.1-flash` at exactly $0.60 output in both catalogs. | Local `jq` over-cap command; S2 DeepSeek details. |
| Free-first policy | PARTIAL. `omo.jsonc:7` model profile is free Muse Ember and `settings.json` default model is free SubQ Savant 1.4, but several primary routes are paid before free fallbacks. | `omo.jsonc` lines 12, 117, 147, 163, 185, 196, 229, 238, 247, 255, 292, 319, 389; S2 prices. |
| No MiMo | FAIL at catalog level, PASS at route level. OMO and Pi both catalog `mimo-v2.6-flash` under `opencode-go-botspace`; neither routes to it. | Local catalog command; `rg` route command; S1/S2 list MiMo as active Go model. |
| No Zen chat | PASS at route level. No route references `opencode-botspace/` or `opencode/`; `jev-1.13`, `jev-1.13-free`, and `jev-1.14` are cataloged as decision-style entries, not routed chat. | `rg` route command; S3 decision-model endpoint section. |
| OpenRouter free IDs current | PASS. All 11 local OpenRouter IDs are present in live API with zero token prices. | Live `curl` command; S5/S10. |

### Catalog comparison highlights

- OMO has 42 entries across 8 providers. Pi has 23 across 5 providers.
- OMO-only providers: `opencode-go`, `openrouter`, `opencode-botspace`, `opencode-go-default`.
- Pi has extra local entries not in OMO: `qwen4-35b-a3b-iq4xs`, `qwen38-27b-ud-q4xl`.
- OMO-only Go botspace entry: `gpt-6-luna`, despite being blacklisted in the same provider.
- Both catalogs contain `mimo-v2.6-flash`; neither blacklists it.
- OMO marks local `strata-nest/qwen4-35b-a3b-compact` as reasoning=true; Pi marks the same entry reasoning=false. This is a metadata mismatch worth separate verification, not a routing/cost issue.

## OPPORTUNITIES

| # | Opportunity | Impact | Effort | Evidence |
|---|---|---|---|---|
| O1 | Remove `opencode-go-botspace/mimo-v2.6-flash` from both catalogs, or get explicit Chair confirmation that "no MiMo" means route-only. | High: closes a clear policy violation in the shipped catalog and prevents accidental future selection. | Low: two catalog entries, then config validator/sync in versioned repo. | Local catalogs both contain MiMo; route `rg` shows no current use; task policy says no MiMo; S2 says MiMo is active on Go. |
| O2 | Remove `opencode-go-botspace/gpt-6-luna` from OMO catalog or remove it from the provider blacklist; current state is self-contradictory. | Medium: prevents misleading availability and heuristic/validator confusion. | Low: one catalog entry or one blacklist line. | OMO `opencode-go-botspace` has model `gpt-6-luna` plus blacklist `gpt-6-luna`; Pi does not include it. S2 price $0.10/$0.50. |
| O3 | Reorder free-first routes so free models are primary and paid models are escalation/fallback only. Target categories: artistry, unspecified-high, visual-engineering, agents explore/librarian, plan-consultant/plan-reviewer. | High: aligns with free-first policy and reduces spend/allowance burn while keeping paid escalation. | Medium: many route lines in `omo.jsonc`; requires validator, reload, and route audit. | `omo.jsonc` primary paid models at lines 12, 117, 147, 163, 185, 196, 229, 238, 247, 255, 292, 319, 389; free fallbacks adjacent; S2/S3 prices and quotas. |
| O4 | Add high-usage zero-cost OpenRouter tool models to the OMO `openrouter` provider: `perplexity/pplx-decider-v1.3:free`, `perplexity/pplx-decider-flash-v1.3:free`, and `respan/span-01-lite` (zero-priced non-variant). | Medium: expands free tool/decision capacity without violating the output-price cap. | Low: three metadata entries, with input normalized to `["text"]`/`["text","image"]` per engine constraint. | S8 current free ranking; live S10 shows $0/$0 for decider variants and $0/$0 for span-01-lite. |
| O5 | Correct Go catalog capability metadata for `muse-ember-1.1-free`: OMO Go entries say text-only; S2 records attachment support and OpenRouter metadata records image input. | Low to medium: makes `lookAt`/multimodal fallback decisions accurate. | Low: catalog field change only. | S2 Muse Ember details; live S10 `text+image+video+file+audio`; OMO Go entries use `["text"]`; OMO OpenRouter entry uses `["text","image"]`. |
| O6 | Keep `openrouter/free` as the only OpenRouter router entry, and do not add paid fallbacks beside `:free` models. | Medium: preserves zero-cost guarantee. | Low: routing rule/documentation only. | S6 and S7: paid fallbacks are billed; `openrouter/free` alone falls back only to free models. |
| O7 | If Pi is ever allowed a cloud emergency fallback, mirror only the free OMO Go/OpenRouter subset rather than the paid botspace set. | Low in normal operation, higher in outage: keeps emergency agent free-first and cost-capped. | Medium: policy decision plus Pi catalog change. | Pi currently has no OpenRouter provider and no `opencode-go-default`; local catalogs; S9 free rate limits. |

## RISKS

| # | Risk | Impact | Effort to mitigate | Evidence |
|---|---|---|---|---|
| R1 | Free Go models are time-limited and region-limited: Beam Contributor, SubQ Savant 1.4 Free, Muse Ember 1.1 Free; Iceman Contributor Free is free in exchange for prompt/completion use. | High if a primary route disappears or privacy policy is unacceptable. | Medium: monitor changelog and keep free fallbacks diverse. | S3 free-model notes and privacy section; S1 changelog shows prior free removals. |
| R2 | Contributor/free tiers have different training and retention terms: Muse Spark 1.3 Contributor and Beam Contributor train on data; Iceman improves model; SubQ retains for misuse review; Muse Ember retains 30 days. | High for sensitive work. | Low: route sensitive work to local ZDR/free lanes or non-training models. | S3 Privacy section. |
| R3 | OpenRouter `:free` models are rate-limited (20/min, 50/day; 1,000/day after $10 credits) and paid fallbacks bill. | Medium: surprise cost or outage under burst load. | Low: use `openrouter/free` alone or free-only fallback arrays. | S6, S7, S9. |
| R4 | Catalog drift: tracker sees 55 models, 37 in API metadata, 31 documented, 18 deprecated; undocumented entries may be entitlement-restricted. | Medium: stale local catalog may reference unavailable IDs. | Medium: refresh against metadata and authenticated `/models` when allowed. | S1; S3 says `/models` is the authoritative entitlement view. |
| R5 | DeepSeek V4.1 Flash output is exactly at the $0.60 cap; any price increase or platform fee accounting would breach a strict cap. | Medium. | Low: treat $0.60 as boundary-only and prefer free/lower-price alternatives. | Local catalogs; S2; S9 platform fee 5.5% on Standard credits. |
| R6 | Blacklist/catalog contradiction for `gpt-6-luna` suggests validator and catalog can diverge. | Medium. | Low: fix one side and add a validator check for model-vs-blacklist consistency. | Local OMO catalog/blacklist command. |
| R7 | Direct entitlement/health was not probed by design; catalog presence does not prove a specific OpenCode Go workspace can call an ID. | Medium. | Low later: authenticated `/models` plus a Chair-approved probe window. | S1 explicitly says tracker cannot verify subscription entitlement; S3 `/models` guidance. |

## UPDATES

- Julien's OpenCode Go tracker was generated 2026-12-11 23:06 UTC and reports no changes since its 2026-12-09 snapshot (S1).
- Recent Go additions: Muse Ember 1.1 Free on 2026-12-09, SubQ Savant 1.4 Free on 2026-12-06, GLM-5.4 and MiniMax M4 on 2026-12-03, Beam Contributor, Hy4 flash and Step 5 on 2026-12-01 (S1/S2).
- Recent Go removals include Hy4 flash Free and Kimi K2.7 Code on 2026-12-01; 18 tracked models are deprecated (S1).
- Hy4 flash has the best tracker value score among benchmarked Go models: $0.07 input / $0.28 output, 60,700 requests/5h, Intelligence Index 24.3; it is already in both local botspace catalogs (S1/S2, local catalogs).
- Muse Ember 1.1 Free is now the top OpenRouter free model by trailing 7-day tokens and is present in both OMO Go and OpenRouter catalogs and Pi Go catalogs (S8, local catalogs).
- New OpenRouter free entries not yet in OMO catalog: Decider V1.3, Decider Flash V1.3, Span-01 Lite, Nemotron 3.5 rerank/embed free variants (S8/S10).
- OpenCode Go docs now list DeepSeek V4.1 Flash Fast as temporary and describe decision/embedding models as list-price, no Go discount (S3).
- Live OpenRouter metadata confirms all 11 OMO OpenRouter free IDs are still present and zero-priced (S10).
- Live Go metadata GET enumerates the current Go catalog IDs, including all local Go entries plus newer models such as `minimax-m4`, `glm-5.4`, and `deepseek-v4.1-flash-fast` (S11).

## UNKNOWN

- Authenticated OpenCode Go entitlement: not checked. No keyed `/models` call and no completion was made by design (S1/S3).
- Whether Chair's "no MiMo" rule means catalog removal or only no routing. Evidence supports route-level compliance but catalog-level violation; this needs a one-line Chair decision before editing.
- Whether `gpt-6-luna` is deliberately blacklisted-but-cataloged as a docs/test artifact or is stale. Treat as defect until clarified.
- Whether Pi's missing cost fields on local/Zen entries are intentional. They do not breach the cap because output cost is absent/zero, but Pi cannot enforce a numeric cap from its own file alone.
- Whether `opencode-botspace` entries such as `flint-v1.1-free`, `iceman-free`, and `seaglass-alpha-free` are considered "Zen chat" under fleet policy. They are not routed, but the provider name says "OpenCode Zen Botspace (Go Plus)"; clarify before adding routes.
- Actual model served by `openrouter/free` is only known from the response; live API lists 21 router members but selection is random and capability-filtered (S7).
- Benchmarks are from vendor/public endpoints via Artificial Analysis and are relative, not OpenCode Go performance measurements (S1).

## Bottom line

Cost cap: PASS. Free-first: PARTIAL. No Zen chat routing: PASS. No MiMo routing: PASS, but no MiMo catalog: FAIL. OpenRouter free IDs: PASS and current. Recommended next step is a Chair decision on O1/O2, then the normal versioned config change, validator pass, and sync; this audit made no configuration edits.
