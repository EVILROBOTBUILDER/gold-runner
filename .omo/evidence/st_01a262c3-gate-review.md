# Gate Review — Adversarial Verify of DoneClaim a0aae1d8 (st_01a262c3)

- recommendation: APPROVE
- blockers: [] (none — no success criterion failed; NOTEs below are not blockers)
- failure_class: none

## originalIntent
Chair-ordered OmO lane repair verification: audit every lane surface (senpi routing+models, pi, gateway, Hermes), confirm prior orchestrator fixes (gateway zenfix baseUrls, pi zen provider removal, senpi routing cusps) hold on disk, report reasoning-flag and savant-child faults without flipping anything, and trace where the reflect/compaction summarizer model is picked with a recommended pin.

## desiredOutcome
Two committed evidence artifacts (lane-audit-2026-12-11.md 190 lines, reflect-model-trace-2026-12-11.md 37 lines) in worktree /home/mark/worktrees/next-steps-provfix on ulw/next-steps-provfix, not pushed; every claim independently reproducible from disk/logs; no config edits by the worker.

## userOutcomeReview
The shipped artifacts satisfy the outcome. I re-ran every check myself (validator, child probe, mechanicals over models.json/omo.jsonc, fingerprint hashes, log greps, gateway diff, pi/gateway row reads, ssh-to-nest fingerprint) and each audit claim reproduced. The one live divergence — settings.json now HAS a compaction pin the trace says was absent — is explained by a post-commit downstream change (harness-config d77dfcf, 01:42Z, after worker commit 01:10Z) that applied the trace's own recommendation and whose commit message confirms the trace was accurate ("was unset -> session model"). The trace directly caused a correct fix; that is the outcome working as intended, not a defect.

## Per-claim verification (all rerun live by reviewer, read-only)

1. Validator + child probe — PASS. `python3 ~/projects/omo-harness-config/validate-omo-config.py` → "PASS: all config checks green", EXIT:0. `omo --no-extensions --no-skills --no-prompt-templates --no-context-files --list-models` cwd /home/mark/omo → EXIT:0, stdout 2046 lines, stderr 0 bytes. Exact match to audit incl. line count.
2. Senpi mechanical — PASS. Regex-extracted refs from repo omo.jsonc: 10 unique, 0 dangling (list matches audit). Over all 43 senpi models.json entries: cost has input/output/cacheRead/cacheWrite on every entry (badcost=[]), input==["text","image"] on every entry (badinput=[]). Ctx vs sanitized snapshot (~/.omo/ulw-runs/omo-hindsight-BlDTpH/account-models-sanitized.json, mtime 2026-12-10T19:08:02Z matches audit): 27 matched, 0 mismatch; 16 absent = 4 local llama/strata + opencode/hy4-flash-free + 11 openrouter/free — exactly audit's flagged NO-ACCOUNT-ROW/LLAMA-TRUTH categories. Llama truth independently read from fleet-control llama-swap.yaml: iq2 131072, iq4xs 4096, inkling 262144 (+mmproj vision) — senpi coded values match. Blacklists: minimax-m3 on opencode-go, opencode-go-botspace, opencode-go-default (+gpt-5/gpt-5-nano/deepseek-v4-flash on zen) in ~/.omo/agent/models.json.
3. Fingerprints (sha256[:12], keys never printed) — PASS. Senpi ~/.omo/agent/auth.json: opencode & opencode-go-default = 69cc5578218d (default), opencode-go/opencode-go-botspace/opencode-botspace = 79e18703f240 (botspace). Gateway ~/.openclaw-bee-clean/openclaw.json: opencode-go-default apiKey fp = 79e18703f240 (carries BOTSPACE key — audit QUEUED finding confirmed), opencode-zen fp = 69cc5578218d. Hermes nest ~/.hermes/config.yaml via ssh (value hashed in-memory on nest): primary model muse-ember-1.1-free provider custom, api_key fp = 69cc5578218d (DEFAULT key), fallback[0] muse-spark-1.3-contributor custom. All match audit.
4. Reasoning global — PASS with NOTEs. fallback.log validation_warning lines (14 live): spark:high x3, spark:medium x10, deepseek-v4.1-flash:medium x1 — verbatim text "uses thinking level \"high\", which is unsupported by ...". NOTE-1: audit backticks the paraphrase `thinking level unsupported`, not the literal log wording (substance correct). NOTE-2: brief's claim4 adds "savant" to thinking-warning chains — 0 savant validation_warning lines exist and the audit itself only claims spark+deepseek; brief paraphrase overstates, artifact is accurate. session.log reasoning_details live count 132 vs audit 111 at 01:05Z (log grew 3107→3217 lines; method identical grep -c; drift per task tolerance). fallback reasoning_details 78 live vs 73 audit (drift). Savant tool_choice lines at 2026-12-11T01:04:35.808Z and 01:05:11.694Z reproduced verbatim from session.log.
5. Pi rows — PASS. ~/.pi/agent/models.json providers = [llama-factory, strata-nest, opencode-go-botspace, opencode-go-default, opencode]; opencode-botspace absent. inkling-2-mini-ud-q4xl: input=["text"], ctx 262144. qwen4-35b-a3b-iq2: ctx 262144 coded (audit FIX-flag vs llama-swap truth 131072 confirmed — coded value as claimed). iq4xs 4096.
6. Gateway — PASS. `diff openclaw.json.bak-20261211-zenfix openclaw.json` = exactly 2 lines: zen/go/v1 → inference/go/v1 baseUrls. Chains: main/swan/wasp/hornet/workerbee/raccoon primary opencode-go-botspace/muse-ember-1.1-free, fallbacks [muse-spark-1.3-contributor, hy4-flash]; sensitive primary strata-native-nest/qwen4-35b-a3b-compact fallbacks [] (strata-only). llama-factory-dam/qwen4-35b-a3b-iq2 ctx coded 524288.
7. Reflect trace — PASS with NOTE. Live settings.json divergence explained above (post-audit pin d77dfcf). At audit time trace's census was accurate per that commit's own message. docs/settings.md compaction.model row (~L235) verified: `"provider/modelId"` writes summary instead of session model; unknown/malformed/spent/credential-less falls back to session model — matches trace quote. compaction.log: union of keys across 617 live records = exactly trace's 11 keys; 0 records contain model/provider; last record keys [event,generation,level,sessionId,ts] (no model). Trace census 610 records vs live 617 = +7 speculative_invalidated, consistent drift.

## Scope / adversarial classes
- misleading_success_output: defeated — validator and probe rerun by reviewer, not trusted from paste; outputs identical.
- stale_state: handled — all live drifts (log counts, compaction records, settings pin) timestamped and attributable; methods match audit's.
- scope: commit a0aae1d8 = exactly 2 files, 227 insertions; worktree clean; branch has no upstream (not pushed consistent). Config mtimes predate audit generation and match orchestrator sync windows in briefs: omo.jsonc 01:00:32Z, senpi models.json 01:01:53Z, pi models.json 01:03:22Z, snapshot 19:08:02Z Dec10. No evidence worker edited ~/.omo; post-commit settings pin (01:42Z) is downstream of the trace, by harness-config commit citing it.

## remove-ai-slops + programming pass (reviewer direct check)
Diff is 2 prose markdown files; zero code, zero tests added. Category 9 (junk tests): no deletion-only/tautological/implementation-mirroring tests exist to cut; per skill, prose files have no behavioral seam and rightly carry no test — audit instead embeds machine-consumed evidence values (exit codes, counts, fingerprints), each reproduced above. No production extraction/parsing/normalization added; no new abstractions; duplication across per-surface lane tables is the requested one-row-per-lane deliverable, not slop duplication for its own sake. Programming axioms: no code touched, no smells fire. One micro-slop NOTE: audit's backticked `thinking level unsupported` paraphrase (see NOTE-1) presents paraphrase as log text; harmless here because underlying lines exist with equivalent meaning. No separate code-review report was among inputs — this direct pass substitutes; coverage gap recorded, not hidden.

## Checked artifacts
- /home/mark/worktrees/next-steps-provfix/lane-audit-2026-12-11.md (190 lines, read full)
- /home/mark/worktrees/next-steps-provfix/reflect-model-trace-2026-12-11.md (37 lines, read full)
- git commit a0aae1d876a000fa22012b6c4be18f8f2b6696c7 (show --stat: 2 files)
- ~/projects/omo-harness-config/validate-omo-config.py (executed), omo.jsonc (refs), agent/settings.json (pin commit d77dfcf)
- ~/.omo/agent/models.json (43 entries mechanical), auth.json (fingerprints), settings.json (compaction key now present)
- ~/.omo/ulw-runs/omo-hindsight-BlDTpH/account-models-sanitized.json (ctx truth compare)
- ~/.omo/agent/logs/{session,fallback,compaction}.log (greps/census)
- ~/.omo/binary-runtime/5.1.101/docs/settings.md lines 230-245
- ~/.pi/agent/models.json (pi rows), ~/.pi/agent/auth.json (spot fp)
- ~/.openclaw-bee-clean/openclaw.json + .bak-20261211-zenfix (diff, chains, fingerprints)
- nest:~/.hermes/config.yaml via ssh (in-memory fingerprint only)
- ~/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml (ctx truth)

## Evidence gaps (honest not-inspected)
- Hermes fallback key_env value not read (audit also reports env-resolved/not-read) — fallback model/provider verified only.
- Live 429 hy4-flash-free and gateway blanket-ctx QUEUED items taken as audit reports; not re-probed (paid-probe guard respected). These are flagged QUEUED in the artifact, not claimed fixed.
- attemptDir: agentToolkit.status() returned ULW_LOOP_PLAN_MISSING (no ulw-loop plan at .omo/ulw-loop/01a262c3-.../goals.json relative to /home/mark/omo), so fallback path used per instructions.
