# Brief — OmO provider connection correctness (2026-12-11)
<analysis>
Core question: How must OmO (senpi harness + fleet seats) be connected to every provider so NO modality, context, or plan-included service is missing — endpoints, keys/workspaces, input modalities, context windows, reasoning settings, and services (chat, responses, decision, embeddings, hosted websearch) all matching what OpenCode actually serves?
Axes:
1. senpi-catalog — live senpi catalog/chains vs Desktop Console truth (enabled sets, ctx, costs): what is cataloged-but-OFF, enabled-but-missing, mis-sized?
2. senpi-semantics — settings/chains resolution: lookAt/compaction/reflection category routing, provider compat fields, per-model api (responses vs completions) correctness.
3. go-agreement — OpenCode Go terms: endpoints for chat/responses/models/decision/embeddings/websearch, x-opencode-session rule + exemptions, usage windows, what the plan includes.
4. zen-services — Zen lane inventory: alphas status, embeddings route, hosted websearch, decision/Jev — what Zen actually serves today vs Go.
5. local-lanes — llama-factory (dam) + strata-nest: correct params (ctx, slots, api shape, vision flags, key handling).
6. gateway-pi-hermes — claw gateway providers/chains, pi catalog+loader injection, hermes custom provider: same truth? key workspace assignments?
7. reasoning-tools — reasoning efforts acceptance per model, tool_choice child fault scope, reasoning_details preserve class + mitigations.
8. skeptic — attack-only: evidence quality, independence, framing.
Codebase relevant: yes · External: yes · Collection: browser (official docs must be READ in browser per skill; local files read directly) · Verification likely: yes (endpoint probes) · X/social signal: no
Scale: 8 axes, territories: local configs/logs (dam), nest/vault read-only, opencode.ai docs+console, GitHub issues · Precision demand: HIGH (wrong claim = broken config) → lifecycle: single team + skeptic passes
Debate need: catalog-vs-truth diffs (luna class), reasoning/tool_choice fault scope, decision-lane wiring, embeddings route ownership.
</analysis>

## Deliverable
lane: plan-pipe (answered_by: user) — findings structured as plan context + candidate todos with verification
formats: PLAN FILE on Desktop (markdown, ulw-plan-ready input) + chat summary (answered_by: user 2026-12-11: 'pipe research into a plan on my desktop that I will give to ulw plan')
destination: Chair (this thread) (answered_by: default)
audience: Chair/ROBIN engineering (answered_by: default)
template: none (answered_by: default)

## Fidelity
as of: latest at run start, 2026-12-11 (answered_by: default)
meaning check: on (answered_by: default)
source floor: standard (answered_by: default)
derived numbers: allowed (answered_by: default)
languages: report en; sources en; quotes original (answered_by: default)
identifier classes: model ids, provider ids, commit ids, endpoint paths (answered_by: default)
fallback: block-quote (answered_by: default)
asked: format (see chat question)

## Expected truths (seed intent-diff)
ET1: Every Console-ENABLED botspace model is cataloged in senpi with correct ctx/input/reasoning; no OFF model is cataloged as available.
ET2: Every provider endpoint/key/workspace assignment matches the service it names (Go vs Zen vs local).
ET3: Plan-included services (Go windows, Zen alphas/embeddings/websearch, decision) are reachable with correct header rules.
ET4: Local lanes (dam llama, nest Strata) parameters match live server truth (ctx/slots/vision).
ET5: Category resolution (reflection/lookAt/compaction/workers) lands on child-viable models.
ET6: Gateway/pi/Hermes connections match the same truth (no shadow catalogs disagreeing).

## Roster (8 members, categories by lane viability evidence 2026-12-11: artistry=ember child-proven; deep-low now routes nest Strata child-proven st_01a262f8; savant/spark children tool_choice/details-faulty — avoided for long lanes, recorded)
skeptic=artistry (attack only), senpi-catalog=artistry, senpi-semantics=deep-low, go-docs=artistry, zen-services=deep-low, local-lanes=artistry, gateway-pi-hermes=artistry, reasoning-tools=deep-low.
