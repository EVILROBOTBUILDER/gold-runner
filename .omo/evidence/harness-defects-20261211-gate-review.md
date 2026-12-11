# Gate Review — harness defects D01–D17 + claw iq2→GSQ move

- recommendation: APPROVE
- confidence: MEDIUM
- goalId: harness-defects-20261211
- reviewer: omo-native-gate-reviewer (st_01a26634)
- attemptDir: JS-eval status read unavailable in this session (no eval tool; bash attempt failed on shell parsing); fallback path used per brief: `.omo/evidence/harness-defects-20261211-gate-review.md`

## originalIntent
The Chair pasted a read-only 17-row defect spec (D01–D17, RACCOON/Hermes) for the OmO/senpi harness on dam and expected action, not reading: every defect fixed with proof or explicitly parked with a concrete reason, under standing rules ("no fake blockers", "avoiding broken tools is failure — fix them", "all of this work was approved", repo-first config with a validator gate, never restart a live service without a Chair window). Separately: "whatever is being used on iq2 by the claws should be moved to the iq3" (GSQ).

## desiredOutcome
Reliable routing lanes: no session-poisoning fallbacks (savant/spark reasoning_details 400s), no unreachable Strata rung from dam, GSQ context failures explained and mitigated on measured evidence, MCP npx servers working in spawned sessions, dead state entries purged, claw subagent/utility lanes off iq2 onto GSQ — all repo-first, validator-gated, repo==live, no live restart, no secret exposure.

## userOutcomeReview
From the Chair's seat this ships what was asked. The three recurring failure classes behind the provider_error noise are materially removed: savant/spark no longer appear in any `fallback_models` tail (verified by parse, not grep), the dam-unreachable strata-nest rung is gone from every chain (0 refs), and all six npx MCP servers carry a writable `npm_config_cache` with one proven end-to-end (initialize + tools/list, no EROFS). The GSQ context story is now honest: the implementer measured, disproved their own shared-KV theory, corrected it in docs (f9f4d95), and reverted the wrong 64K catalog cap. The quick-chain reversal (ember first, GSQ second) contradicts the Chair's earlier fast-worker ruling but is disclosed in `docs/2026-12-11-defect-analysis.md`, the disposition file, and commit history, and is justified by measurement (single 144009-token request → 400 at n_ctx=131072; trivial child baseline ~60–63K tokens). The Chair should ratify the reversal explicitly — it is flagged here, not hidden. Claw lanes: subagents.model and utilityModel primary are GSQ, iq2 survives only as an unused catalog entry, gateway healthy, no restart taken. Parked items (D06 llama-factory gate, D11 orphan auth, D15 fleet units, D07 hy4-flash-free, D18 60K baseline) each carry a concrete reason rather than silence. Residual risk is concentrated in the validator's pre-commit coverage of mcp.json (see Notes) — a future regression path, not a present failure: the shipped live config is correct and byte-identical to the repo today.

## blockers
None. (No criterion in the brief's constraint list or QA matrix is failed by the shipped artifacts, per reproductions below. Findings that fall short of a stated criterion are recorded as Notes / evidence gaps.)

## Goal breakdown
- [ACHIEVED] D03 savant removed from every fallback tail — parse of final omo.jsonc: 0 savant in any fallback_models; savant remains only as primary (omo.jsonc:44,123). Evidence: R9-chain-hygiene.txt + reviewer parse.
- [ACHIEVED] D04 spark removed from every fallback tail — parse: 0 spark in fallback_models; remains primary (omo.jsonc:276,328,395). Evidence: R9 + reviewer parse.
- [ACHIEVED] D12 strata-nest rung removed from dam chains — 0 strata refs in omo.jsonc; nest binds 127.0.0.1:11550 only; reviewer curl from dam = 000/exit 7, gateway health 200. Evidence: R8-strata-bind.txt + reproduction.
- [ACHIEVED] D01 GSQ context — catalog final = contextWindow 131072 / maxTokens 16384 (agent/models.json GSQ entry, reviewer-read); measured probes in R5 (3×~8K 200; 144009 tokens → 400 exceed_context_size_error n_ctx=131072; 2×~84K both 200) disprove shared-KV; quick demotes GSQ to second rung behind ember. Shared-KV claim corrected in docs/2026-12-11-defect-analysis.md (f9f4d95).
- [ACHIEVED] D08 MCP npx EROFS — all 6 npx servers in agent/mcp.json set npm_config_cache=/home/mark/.omo/agent/cache/npm (reviewer census: postgres, ssh, playwright, filesystem, sequential-thinking, context7); R4 probe: initialize OK 2.2.0, tools=[sequentialthinking], EROFS absent. agent/mcp.json now versioned in repo.
- [ACHIEVED] D05 stale state purge — live state.json modelThinkingLevels = 8 entries, all catalog-resolvable (reviewer check); backup diff = exactly the 6 named removals, no other top-level key changed (state.json.bak-20261211-stalepurge). Partial residue noted below (opencode-go/hy4-flash thinking entry remains; 0 chain refs to it).
- [ACHIEVED] D02 self-ref fallback — reviewer parse: no chain lists its primary inside its own fallback_models; fresh child st_01a26631 resolved ember and answered HEALTHY (R3).
- [ACHIEVED] D16 catalog drift annotation — README gains agent/mcp.json row + npx cache rule; OpenRouter tools-only line pre-existed. (opencode-botspace duplicate providers remain coded — annotation-level disposition accepted.)
- [ACHIEVED] Claw iq2→GSQ — /home/mark/.openclaw-bee-clean/openclaw.json: agents.defaults.subagents.model = llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs; utilityModel.primary = GSQ, fallbacks = [muse-spark-1.3-contributor] (iq2 removed from fallbacks); only remaining iq2 refs are the catalog model entry (id/name), unused by any default. Backup openclaw.json.bak-20261211-iq2-to-gsq present. Gateway health 200 (reviewer curl). No restart.
- [ACHIEVED] Repo-first + sync — HEAD f9f4d95 == forge/main (reviewer git rev-parse), working tree clean; cmp repo vs live identical for omo.jsonc, agent/models.json, agent/mcp.json (reviewer-run).
- [PARTIAL] D07 hy4-flash-free dead rung — kept as last rung in 9 refs, disposition OPEN-documented with reason (one wasted hop; free emergency rung). Parked, not fixed; per brief "fixed or explicitly parked" this is acceptable, but the spec's alternative prong (circuit-aware skip proof) was not produced.
- [PARTIAL] D09 rea TTL churn — no knob exists (per disposition); reviewer confirms rea.log still logs "MCP list refresh requested reason=ttl" ~1/s live. Mitigation is rotation-bounded only. Parked with reason.
- [PARTIAL] D10 reload deferral — observed live, no local fix; repo remains source of truth, validator is parse oracle. Parked with reason.
- [PARTIAL] D06/D11/D13/D14/D15/D17 — D06 parked behind Chair restart window (correctly not taken; --watch-config noted); D11 Chair-gated, untouched; D13 PID gone per disposition (process-level claim, not independently re-runnable now); D14 watch (disk ample); D15 owned by fleet lanes; D17 info. Each has a stated disposition in harness-defects-20261211.md.
- [ACHIEVED] Quick-order reversal disclosed — docs/2026-12-11-defect-analysis.md "Fixes that follow" #1 + disposition D01 + corrected commit f9f4d95. Chair ratification still outstanding (flagged, see userOutcomeReview).

## Constraint compliance
- [ACHIEVED] Repo-first, validate → commit → sync; plain validator PASS and --check-live PASS before commit — reproduced by reviewer both modes, exit 0, only the known D11 auth WARN.
- [ACHIEVED] --check-live proves repo == live — reproduced: PASS + reviewer cmp OK on all three synced files.
- [ACHIEVED] No live-service restart — gateway health probed 200 with no restart (gateway-iq2-to-gsq.md + reviewer curl); llama-swap.yaml untouched in diff; GSQ ctx-size raise explicitly queued for a Chair window.
- [ACHIEVED] No secrets printed — reviewer scans: agent/mcp.json has 0 secret-pattern hits; env keys are only NODE_OPTIONS/REA_FLEET_ENV_VERSION/XERJ_URL/npm_config_cache/npm_config_update_notifier; validator auth check prints key names only. No keys appear in any reviewed artifact.
- [ACHIEVED] Free-first / paid ≤ $0.60/1M output — diff changes no costs; GSQ cost 0/0; ember/iceman/hy4-free rungs are free. No paid model introduced.
- [ACHIEVED] No test/lint weakening; no fabricated evidence — no tests exist to weaken; the one false claim in the range (shared-KV, commit 14cf95d) was corrected on disk by f9f4d95 + docs, not defended. Two weaker disposition claims found (see Notes) but neither is load-bearing.
- [ACHIEVED] No pushed-history rewrite — range is additive commits 87956de→f9f4d95 on top of 23f51b5; HEAD == forge/main.

## QA audit (each artifact opened and, where runnable, reproduced)
- [VERIFIED] R1 validator final tree — R1R2-validator.txt PASS (1 WARN); reviewer re-ran: exit 0, identical output.
- [VERIFIED] R2 repo == live — same file PASS; reviewer re-ran --check-live exit 0 + byte cmp OK.
- [VERIFIED] R3 fresh child — R3-fresh-child.txt: resolved muse-ember-1.1-free, HEALTHY, 0 tools, 11.56s. Artifact is a summary, not raw log; consistent with D18 baseline (63353 tokens). Accepted.
- [VERIFIED] R4 MCP npx — R4-mcp-npx.txt: initialize 2.2.0, 1 tool, EROFS absent. Covers sequential-thinking only; filesystem server (also named in spec D08) not separately probed — see evidence gaps.
- [VERIFIED] R5 GSQ capacity — R5-gsq-capacity.txt matches matrix exactly, including the disproof of the shared-KV theory. Raw HTTP bodies truncated in artifact but error JSON excerpted verbatim (code/type/n_prompt_tokens/n_ctx).
- [VERIFIED] R6 claw lanes — R6-gateway.txt + reviewer JSON walk + curl health 200: subagents.model and utility primary = GSQ; iq2 only in catalog entry.
- [VERIFIED] R7 no new provider errors — artifact itself is assertion-only ("(empty above = none)", no command shown) = weak as shipped; reviewer reproduced independently: 0 provider_error lines in session.log at/after 2026-12-11T17:30Z (log tail reaches 17:45Z, ~15 min window — short but real).
- [VERIFIED] R8 strata bind — R8 artifact + reviewer curl from dam: 000, exit 7.
- [VERIFIED] R9 chain hygiene — artifact truncated mid-chain but assertions (NONE / 0 / ember first) confirmed by reviewer full parse: 0 savant/spark/strata in fallback_models, 0 empty fallback blocks, no self-refs, quick = ember → GSQ → beam → …

## remove-ai-slops / programming pass (reviewer-direct, over diff + validator + artifacts)
Skills consulted: /home/mark/.omo/binary-runtime/5.1.101/plugin/skills/remove-ai-slops/SKILL.md and .../programming/SKILL.md (loaded and applied directly; see evidence gap re code-review report).
- Tests (slops cat. 9 / programming junk classes): the diff adds no test declarations — validator additions are production gate code, QA artifacts are one-shot probes. No tautological, deletion-only, implementation-mirroring, or prose-pin tests exist in the diff. PASS, nothing to cut. The inverse risk is present instead: R7's artifact is a bare assertion (junk-evidence class) — mitigated by reviewer reproduction.
- Over-defensive / duplication (cat. 2,7): new validator mcp.json check reads the live mcp file a second time (separate open/json.loads after the byte-compare loop already read it) — minor duplication, harmless. Its `except json.JSONDecodeError` is narrow and reported via err(), not swallowed. PASS with note.
- Dead code (cat. 6): pre-existing dead expression in validator check_block (`_chain_ok = len(_ms) >= 2 or (isinstance(...) and False)`, validate-omo-config.py ~line 156) — not introduced by this diff; flagged as follow-up only. models.json loses its trailing newline across the range (net churn from the intermediate cap/revert) — cosmetic slop, no behavior.
- Unnecessary extraction/normalization: none. mcp.json enters the repo wholesale (179 lines) — that is the versioning point of the fix, not slop. No new helpers, wrappers, or parsing layers added beyond the 11-line npx-cache check.
- Boundary (cat. 5): the npx-cache check lives inside `if CHECK_LIVE:` and inspects only the live file — see Notes; this is a coverage gap in the gate, recorded there rather than as slop.
- Oversized module (cat. 10): validate-omo-config.py is ~290 lines (>250 pure LOC) — pre-existing single-responsibility checker script; this diff adds 11 lines. Not a blocker; SIZE_OK-style exemption would be the conventional remedy if the file grows.
- Programming axioms: errors are collected and reported (err/warn lists, exit codes), no swallowed exceptions in new code, no secret values read/printed (auth check reads key names only — pre-existing), no new dependencies. The check `if srv.get("command") == "npx"` would AttributeError on a non-dict server entry (crash-with-traceback instead of FAIL) — malformed-input edge, live file is well-formed today; note only.

## Code-review coverage check
No code-review report artifact was present in the input set (review-work-20261211/ contains only R1–R9 txt files and review.diff; no file shows a remove-ai-slops/programming pass). Per instructions this does not substitute for the direct pass above, which was performed by this reviewer. Recorded as an evidence gap, not a blocker: the diff is small (config + 11 validator lines) and was fully re-read here.

## Checked artifact paths
- /home/mark/projects/omo-harness-config (HEAD f9f4d95, clean, == forge/main): omo.jsonc, agent/models.json, agent/mcp.json, validate-omo-config.py, README.md, docs/2026-12-11-defect-analysis.md; git diff 23f51b5..f9f4d95 (6 files, +245/−72)
- /home/mark/omo/.omo/evidence/review-work-20261211/{R1R2-validator.txt,R3-fresh-child.txt,R4-mcp-npx.txt,R5-gsq-capacity.txt,R6-gateway.txt,R7-provider-errors.txt,R8-strata-bind.txt,R9-chain-hygiene.txt,review.diff}
- /home/mark/omo/.omo/evidence/mass-ulw-20261211/harness-defects-20261211.md (D01–D17 dispositions + D18)
- /home/mark/omo/.omo/evidence/mass-ulw-20261211/gateway-iq2-to-gsq.md
- /home/mark/Desktop/omo-harness-defect-spec-2026-12-11.md (source spec D01–D17)
- /home/mark/.openclaw-bee-clean/openclaw.json (+ .bak-20261211-iq2-to-gsq present)
- /home/mark/.omo/agent/state.json (+ .bak-20261211-stalepurge present); live sync cmp for omo.jsonc/models.json/mcp.json
- Skills: /home/mark/.omo/binary-runtime/5.1.101/plugin/skills/remove-ai-slops/SKILL.md, .../programming/SKILL.md
- Live probes reproduced: validator (both modes), byte cmp ×3, gateway health curl 200, dam→nest curl 000/exit7, session.log provider_error scan ≥17:30Z, rea.log tail, chain parse (fallback/self-ref/empty), state catalog-resolution census, mcp secret-pattern scan

## Evidence gaps (exact)
1. No code-review report artifact exists in the input set (see above) — skill-perspective coverage is this reviewer's direct pass only.
2. R4 probed only sequential-thinking; the filesystem MCP server (named alongside it in spec D08) has no initialize/tools probe artifact. All six npx entries share the identical cache env and the validator enforces it, so mechanism risk is low, but "verify both servers" from the spec is unproven for filesystem.
3. R7 artifact shows no command/output (assertion only); reviewer reproduction covers ~15 minutes post-17:30Z. Longer soak unproven.
4. R3 artifact is a summary; no raw child log excerpt, and no grep for self-ref validation warnings in the child session (D02 acceptance wording) — mitigated by reviewer's source parse.
5. D09/D14 disposition claims the github-official log pair was removed; reviewer finds github-official.log present (1830 bytes, mtime 2026-12-11 11:44 local — recreated by the still-running server). Removal did not stick; claim inaccurate, impact negligible (rotation bounds it).
6. D13 (spinning RPC host gone) and D06 (ps proof of draft-mtp flags) rest on disposition prose; not re-runnable artifacts after the fact.
7. currentAttemptDir could not be read (no JS eval tool in this session; bash extraction failed on shell parsing) — fallback report path used per brief.

## Notes (non-blocking)
- Quality/gate coverage: the new npx-cache validator check runs only under --check-live and only over the live file; the pre-commit hook (.git/hooks/pre-commit) runs the plain validator, which never parses repo agent/mcp.json. A future commit could therefore remove npm_config_cache from the repo file, pass the hook, and only fail after sync. Shipped state is correct today (byte-identical + checker green), and README scopes the claim to --check-live accurately — but moving the parse+npx check into the always-on path is the single highest-value follow-up to make "cannot break like this again" literally true. Related edge: --check-live warns (not fails) on a missing live file, then skips the mcp check — a missing live mcp.json would PASS.
- Quality: [opencode] quick primary changed variant "high"→"low" alongside the model swap (omo.jsonc diff) — undisclosed in docs/commit messages; plausibly intentional for ember but should be ratified with the reversal.
- Context: D05's "all catalog-resolvable" is true, but opencode-go/hy4-flash (403-disabled per spec OUTPUT) retains a modelThinkingLevels entry; it has 0 chain refs, so exposure is limited to resumed legacy sessions. Legacy opencode-go provider itself was kept by design decision — spec suggested quarantine; disposition's reasoning (ids still resolve) is recorded.
- Context: gateway utilityModel fallback remains muse-spark-1.3-contributor — the claw lane still has a spark takeover rung of the D04 class. Out of the brief's stated gateway scope (iq2→GSQ only) and disclosed in gateway-iq2-to-gsq.md; worth a Chair decision separately.
- Context: strata-nest provider remains in the models.json catalog with 0 chain refs — dead catalog weight, harmless.
- Security: no findings. No secrets in new mcp.json, diff, or artifacts; auth values never read; backups present for both out-of-repo edits.
- Process: commit 87956de's message enshrines the wrong shared-KV theory in pushed history; f9f4d95 corrects it in a follow-up commit (history not rewritten — correct handling, docs file carries the correction prominently).
