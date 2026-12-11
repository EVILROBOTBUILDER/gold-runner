# omo-cutting-edge-capability-matrix - Work Plan

## TL;DR (For humans)

**Who this is for and what changes for them:** whoever routes work in this house — the orchestrator that picks a lane and every child agent that inherits the choice — plus the Chair, who pays for the lanes and reads the reports. After this, no lane is chosen because a config file says so; it is chosen because a probe proved what that model can actually do, on the version we are actually running.

**What you'll get:** one measurement harness and one artifact that tests every model we pay for or get free (text, image, tools, reasoning, context, identity), a catalog corrected wherever the measurement disagrees with the label, a routing spread rebuilt from that evidence with no model hogging the tree, and the harness running on the newest release so the proof is about the code we actually ship.

**Why this approach:** measure first, upgrade second, measure again — that is the only order where the upgrade can be judged instead of assumed. And spread by measurement, not by taste: a model earns a rung by passing probes, and loses it by failing them.

**What it will NOT do:** it will not probe anything above $0.60 per 1M output; it will not delete a model from the catalog (failing models are demoted and recorded); it will not restart a live service outside the one upgrade step you approved; it will not touch the six unproven MCP servers beyond recording their status.

**Effort:** Large
**Risk:** Medium — the installer ends the session, and a routing re-spread touches every chain at once.
**Decisions to sanity-check:** the 25% share cap, demote-never-delete, and local lanes being eligible only behind the same probes.

Your next move: approve for execution, or run a high-accuracy review. Full execution detail follows below.

---

> TL;DR (machine): Large / Medium — probe harness + full capability matrix, catalog correction, measured re-spread (25% cap), upgrade to 5.1.106, post-upgrade re-measure and diff.

## Scope
### Affected user and ideal state

**Affected user:** ROBIN, who assigns categories and is blamed when a lane fails; every child agent, which inherits a chain it cannot choose; and the Chair, who pays for the lanes and reads the reports. Today each of them trusts a catalog entry. After this plan, each trusts a probe artifact.

| Row | Statement | Reason |
| --- | --- | --- |
| IS-1 | Every category and agent resolves to a model whose capabilities were measured, with the probe artifact cited beside the assignment | a declared capability is a claim; a failed turn is its cost |
| IS-2 | No model carries more than 25% of chain primaries, and a provider outage cannot take the whole tree | today 23 of 33 chains sit on one model |
| IS-3 | Catalog metadata equals probed reality **for the fields actually probed**; every mismatch is corrected and an explicit unverified-fields list is published | a wrong `input` field routes images at a text-only model; an unprobed field must be labelled, not assumed |
| IS-4 | The harness runs the newest release and its pinned engine, proven by `omo --version` and `omo doctor` | "cutting edge" is the literal ask |
| IS-5 | A model that fails a probe is demoted with the failure recorded; a passing model is rung-eligible | silent failure is what "lies" means here |
| IS-6 | One re-runnable script and one artifact, valid again after the upgrade | a one-off measurement rots on the next release |
| GAP-1 | Install is 5 releases and 5 engine dates behind (`omo update --dry-run`: 5.1.106 available, runtime copy is not the installed binary) | nothing measured on 5.1.106 yet |
| GAP-2 | `muse-ember-1.1-free` is primary on 23 of 33 chains | concentration, not spread |
| GAP-3 | Zero capability probes exist for cloud models; the catalog is declarations only (41 models, 8 providers) | unverified claims are the complaint |
| GAP-4 | No probe harness or artifact in `fleet-control/scripts/` | nothing to re-run |
| GAP-5 | No post-upgrade verification | an unverified upgrade is a new unknown |
| GAP-6 | Six MCP servers were unproven in the earlier research run | recorded so it is not silently dropped |
| IS-7 | Total probe spend is recorded and stays under a named dollar ceiling ($0.25), proven by summing measured `usage` | the Chair pays; a claim of "pennies" is not a receipt |
| IS-8 | After the session-ending install, a fresh session can tell from artifacts alone whether `~/.omo` is pre- or post-install and which config generation is live | the installer kills the session mid-plan |
| IS-9 | Every chain primary still resolves under the post-upgrade catalog (retired ids caught, not assumed) | 5.1.106 retired model ids; a chain can point at a model the new binary rejects |
| GAP-7 | No spend ledger and no pre-install manifest exist | both are needed for IS-7 and IS-8 |
| GAP-8 | No id-resolution check against the post-upgrade catalog | IS-9 is unreachable without one |

### Must have
- One script that probes any provider/model from `models.json` and writes a machine-readable matrix.
- Probes for: text completion, image input, tool/function calling, reasoning-effort acceptance, streaming, identity echo, and a declared-context boundary check.
- A before artifact (5.1.101), an after artifact (5.1.106), and a diff.
- A routing re-spread derived from the matrix, behind a 25% share cap, with per-category fallback ladders that do not repeat a provider twice in a row.
- Catalog corrections with the validator passing, synced live, and `--check-live` clean.
- A written matrix report naming every model's measured state and every demotion.

### Must NOT have (guardrails, anti-slop, scope boundaries)
- No probing of any model above $0.60 per 1M output (the Chair's envelope), and no model outside `models.json`.
- No model deletion from the catalog; failures demote and are recorded (IS-5).
- No second live-service restart beyond the approved installer step; no restart of llama-factory, gateway, Hindsight, XERJ or nest Strata.
- No chain assigned from intuition: every assignment cites a matrix row.
- No new provider, no new SDK, no dependency install for the probe harness (Python stdlib + existing bun/node only).
- No touching the six unproven MCP servers beyond probing their status (GAP-6 is recorded, not fixed here).

## Verification strategy
> Zero human intervention; all verification agent-executed.
- Test decision: tests-after for the harness (the matrix itself is the artifact); the probe run IS the test of each model.
- Evidence: `.omo/evidence/omo-cutting-edge-capability-matrix/` — `matrix-before.json`, `matrix-before.csv`, `matrix-after.json`, `matrix-after.csv`, `diff.md`, `route-map.md`, `probe-log/`.
- Every capability claim in the final report must name the artifact row that proves it; a model with no probe row is `UNVERIFIED`, never "working".
- The upgrade step's acceptance is `omo --version` showing 5.1.106 plus `omo doctor` PASS; a failed install stops the plan and restores nothing (no rollback is attempted because the installer is additive).

## Execution strategy
### Parallel execution waves

| Wave | Todos | Why together |
| --- | --- | --- |
| 0 | 0, then 1 | 0 is the preflight whose credential map and endpoint truth todo 1 consumes; the harness cannot be written before it |
| 1 | 2, 3, 4, 6 | four independent probe territories, disjoint artifacts |
| 2 | 5, 7 | 5 needs the harness and the free/paid results; 7 merges all rows |
| 3 | 8 | catalog correction needs the merged matrix |
| 4 | 10, then 9 | the validator gains the share and capability rules first, so the re-spread is judged by the rules it must satisfy |
| 5 | 11 | sync + live check after both file changes |
| 6 | 12 | the destructive upgrade, alone |
| 7 | 13, 16 | post-upgrade re-measure and the MCP status probe are independent |
| 8 | 14, 15, 17 | diff, repair, documentation |
| 9 | 18 | end-to-end child spawn proof |

### Dependency matrix
| Todo | Writes (files, shared state) | Depends on (reason) | Blocks |
| --- | --- | --- | --- |
| 0 | `census.json`, `scripts/omo-share-report.py` | — | 1,9 |
| 1 | `scripts/omo-capability-probe.py` | 0 (credential map, endpoints, paths) | 2,3,4,5,6 |
| 2 | `probe-log/free-*.json` | 1 (harness) | 7 |
| 3 | `probe-log/paid-*.json` | 1 | 7 |
| 4 | `probe-log/image-*.json` | 1 | 7 |
| 5 | `probe-log/ctx-*.json` | 1, 2 (free rows first) | 7 |
| 6 | `probe-log/local-*.json` | 1 | 7 |
| 7 | `matrix-before.json/.csv` | 2,3,4,5,6 | 8,9,10 |
| 8 | `models.json` | 7 | 11 |
| 9 | `omo.jsonc` | 7,10 (the new validator rules must exist before the re-spread is judged) | 11 |
| 10 | `validate-omo-config.py` | 7 | 9 |
| 11 | live `~/.omo/*` | 8,9,10 | 12 |
| 12 | runtime install | 11 | 13 |
| 13 | `matrix-after.json/.csv` | 12 | 14 |
| 14 | `diff.md` | 7,13 | 15,17 |
| 15 | `omo.jsonc` (repair only) | 14 | 17 |
| 16 | `mcp-status.md` | 12 | 17 |
| 17 | `route-map.md`, report | 14,15,16 | 18 |
| 18 | evidence only | 17 | F1–F4 |

## Todos
> Implementation + Test = ONE todo. Never separate.

- [x] 0. Preflight: pin every assumption before any probe runs
  What to do / Must NOT do: (a) census — exact counts of providers, models and chain primaries across both blocks, and a `scripts/omo-share-report.py` that computes the share cap with the decided arithmetic (per **bare model id**, so `opencode-go-botspace/muse-ember-1.1-free` and `opencode-go-default/muse-ember-1.1-free` count once; denominator = every chain primary in `[native]` + `[opencode]`) and writes `census.json`; (b) credential map — for every provider, record whether its key comes from `~/.omo/agent/auth.json` or an env ref, without printing values; (c) live local endpoints — probe `127.0.0.1:8010/v1/models` (swap) and `192.168.1.100:11550/v1/models` (nest Strata) and record which one answers and which ids it serves, resolving the `:8010` vs `:11563` contradiction in the fleet probe skill; (d) absolute paths — resolve and record the canonical path of `model-budget.md`, `routing.md`, `gsq-256k-lane-2026-12-11.md`, the harness repo, and the evidence dir. Must NOT assume any of the four; Must NOT edit config.
  Closes: GAP-3, GAP-4
  Parallelization: Wave 0 | Blocked by: none | Blocks: 1,2,3,4,5,6,9
  References: `/home/mark/projects/omo-harness-config/agent/models.json`, `/home/mark/.omo/omo.jsonc`, `/home/mark/.omo/agent/auth.json` (names only), `/home/mark/.agents/skills/fleet/lane-completion-probe/SKILL.md` (the `:8010` retired vs restored conflict), `/home/mark/projects/omo-harness-config/README.md`.
  Acceptance criteria (agent-executable): `census.json` exists with provider/model/chain counts and the share arithmetic spelled out; every provider has a `credential_source` field; both endpoint probes have a recorded status; all five paths resolve (`test -f`); no key material in any output (`grep -c 'sk-'` = 0).
  QA scenarios: happy — all four sections populated; failure — an unreachable endpoint is recorded as `unreachable` with its curl exit code rather than omitted, and the run continues. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/census.json`
  Commit: Y | `feat(probe): preflight census, credential map and endpoint truth`
  Recommended task executor category: unspecified-high — four independent discoveries whose answers gate every later wave

- [x] 1. Build the capability probe harness
  What to do / Must NOT do: write `scripts/omo-capability-probe.py` (stdlib `urllib` only) that reads `~/.omo/agent/models.json`, takes `--provider`, `--model`, `--territory text|image|tools|reasoning|stream|identity|ctx`, `--out <dir>`, and emits one JSON row per (model, probe) with: provider, model id, probe, request shape, http status, latency ms, verdict `pass|fail|unsupported|unverified`, a short evidence string (first 120 chars of the reply or the error body), and a UTC timestamp. It must send `x-opencode-session: ses_ulwprobe` on cloud calls, support a `stream` territory, and resolve each provider's key from the source recorded in the preflight credential map (never print or log it). Per-territory predicates, all defined here so no later todo invents one: `text` = reply contains the literal token `PROBEOK-1`; `tools` = the response contains a non-empty `tool_calls` array; `reasoning` = the request carrying `reasoning_effort` is accepted (no 400) and `usage` reports reasoning tokens or an equivalent field; `stream` = at least two SSE chunks arrive and the stream terminates with `[DONE]` or a `finish_reason`; `identity` = the provider's `/models` listing contains the id being probed; `image` = the reply names the colour encoded in a 4x4 PNG (distinct per run) — a 200 with an unrelated answer is `unsupported`, not `pass`. Must NOT install dependencies, must NOT write outside `--out`, must NOT probe a model above $0.60/1M output.
  Closes: GAP-4
  Parallelization: Wave 0 | Blocked by: 0 (credential map, live endpoints, resolved paths) | Blocks: 2,3,4,5,6
  References: `~/.omo/agent/models.json` (providers, `baseUrl`, `compat`, `cost.output`, `input`, `reasoning`, `contextWindow`); `~/.omo/agent/auth.json` key names only (`opencode`, `opencode-go`, `opencode-go-botspace`, `opencode-go-default`, `opencode-botspace`, `openrouter`, `llama-factory`, `strata-nest`); the fleet's existing probe convention in `/home/mark/.agents/skills/fleet/lane-completion-probe/SKILL.md`; the `MissingSessionID` 400 trap recorded in `reference/model-budget.md` (send the session header).
  Acceptance criteria (agent-executable): `python3 scripts/omo-capability-probe.py --selftest` exits 0; `--provider opencode-go-botspace --model muse-ember-1.1-free --territory text --out /tmp/p` writes exactly one JSON file with `verdict=pass` and no key material (`grep -c 'sk-' /tmp/p/*` = 0).
  QA scenarios: happy — the selftest plus one live free probe returns `verdict=pass`; failure — point `--model` at a nonexistent id and assert the row is `verdict=fail` with the provider's error body captured, exit code still 0 (a probe failure is data, not a crash). Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/probe-log/selftest.json`
  Commit: Y | `feat(probe): add the omo capability probe harness`
  Recommended task executor category: unspecified-high — one script every later probe depends on, needs care

- [x] 2. Probe every free model (text, tools, reasoning, identity)
  What to do / Must NOT do: run the harness across every `cost.output == 0` model in `opencode-go`, `opencode-go-botspace`, `opencode-go-default`, `opencode-botspace`, `opencode` (Zen) and `openrouter`-free, territories `text`, `tools`, `reasoning`, `stream`, `identity`. A tools probe must require an actual `tool_calls` array in the response (not a prose mention); a stream probe requires two or more SSE chunks plus a terminator. Must NOT include paid models in this batch.
  Closes: GAP-3
  Parallelization: Wave 1 | Blocked by: 1 | Blocks: 7
  References: todo 1's harness; catalog census in `.omo/evidence/omo-cutting-edge-capability-matrix/`; provider list above.
  Acceptance criteria (agent-executable): `matrix` rows exist for every free catalog id; every row has a verdict; a `python3 -c` one-liner asserts the set of probed `(provider, model)` pairs equals the set of catalog entries with `cost.output == 0`, read from the same `models.json` the harness read.
  QA scenarios: happy — at least one free model passes all four territories; failure — a model that 429s is recorded `fail` with the retry-after text, and the batch continues (no early exit). Evidence `probe-log/free-*.json`
  Commit: Y | `test(probe): free-model capability rows`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 3. Probe the paid models inside the Chair's envelope
  What to do / Must NOT do: same harness for `deepseek-v4.1-flash`, `hy4-flash`, `mimo-v2.6-flash`, `muse-spark-1.3-contributor`, `claude-haiku-5-5` only (`cost.output <= 0.60`). Each probe is `max_tokens=1`. Must NOT probe `gpt-*`, `luna`, `gemini`, `kimi`, `glm`, `minimax` or anything priced above $0.60.
  Closes: GAP-3
  Parallelization: Wave 1 | Blocked by: 1 | Blocks: 7
  References: `reference/model-budget.md` (envelope + "cannot poke anything expensive"); catalog `cost.output` values.
  Acceptance criteria: one row per named model per territory; every row records the provider's own `usage` object; `spend.txt` sums `usage.prompt_tokens` (plus `usage.completion_tokens`, which includes reasoning tokens several providers bill beyond `max_tokens`) times the catalog price, and the running total stays under the $0.25 plan ceiling — **cumulative across the before and after runs**: todo 13 appends to the same `spend.txt` rather than resetting it, and IS-7 is judged on the final total.
  QA scenarios: happy — every named model produces a row; failure — a model refusing tools is `verdict=unsupported` (not `fail`) and the routing step treats it as tools-less. Evidence `probe-log/paid-*.json`
  Commit: Y | `test(probe): paid-model capability rows within the envelope`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 4. Probe image input for every model that declares it
  What to do / Must NOT do: send a 4x4 PNG whose colour is chosen per run (base64, inline data URL) plus "name the colour" with `max_tokens=4`, matching todo 1's predicate to every model whose catalog `input` includes `image`. Record `pass` only if the HTTP status is 200 and the reply is non-empty; record `fail` when the provider answers "image input is not supported" (llama.cpp's mmproj hint) and `unsupported` for a 400 validation error. Must NOT send large images.
  Closes: GAP-3
  Parallelization: Wave 1 | Blocked by: 1 | Blocks: 7
  References: catalog `input` fields; the live server's own evidence for GSQ vision, read two ways: `curl -s http://127.0.0.1:11452/props` and `curl -s http://127.0.0.1:8010/v1/models` with the llama-factory key, where GSQ reports `capabilities.vision: true` and `context_window: 262144`; the `--mmproj` flag itself is at `/home/mark/projects/fleet-control/bots-fleet/configs/gpu-factory/llama-swap.yaml` line 51. (No log file is cited: the previous reference did not exist on disk.)
  Acceptance criteria: exactly one row per image-declaring model; the 1x1 PNG is embedded in the harness constant, not read from disk at runtime.
  QA scenarios: happy — at least one cloud model and GSQ pass; failure — a text-only model deliberately included returns `unsupported` and is recorded, proving the probe discriminates. Evidence `probe-log/image-*.json`
  Commit: Y | `test(probe): image-input capability rows`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 5. Probe the declared context boundary
  What to do / Must NOT do: for each model with `contextWindow <= 300000`, send one request just under the declared window and one just over it, using a generated filler prompt with `max_tokens=1`; record `pass` when under-declared succeeds and over-declared returns a context error. Skip models whose declared window is 1M and mark them `unverified_ctx` explicitly in `corrections.md`. The QA's regression reference is the *current* measured ceiling: 262144 per slot with two concurrent 120K requests returning 200, and a request above the declared window returning the provider's context error (`reference/gsq-256k-lane-2026-12-11.md`), not the older 131072 figure. The harness enforces a hard per-probe prompt-token ceiling (300000) and records `usage` on every row; at most three models per provider are probed, and the running total is added to `spend.txt`.
  Closes: GAP-3
  Parallelization: Wave 2 | Blocked by: 1, 2 | Blocks: 7
  References: the measured GSQ ceiling evidence (`reference/gsq-256k-lane-2026-12-11.md`: 144009 tokens → 400 `exceed_context_size_error`, `n_ctx=131072`).
  Acceptance criteria: every probed model has an `under` and an `over` row; the declared `contextWindow` is marked `confirmed`, `overstated` or `understated`.
  QA scenarios: happy — GSQ over-request fails with the recorded error shape; failure — a provider that silently truncates instead of erroring is recorded `overstated` with the evidence text. Evidence `probe-log/ctx-*.json`
  Commit: Y | `test(probe): context-boundary rows`
  Recommended task executor category: deep-low — mechanical, single-file pattern

- [x] 6. Probe the local lanes
  What to do / Must NOT do: run the harness territories `text`, `tools`, `identity` against `llama-factory` models through `http://127.0.0.1:8010/v1` (swap) and `strata-nest` through `http://192.168.1.100:11550/v1`. Record the ~60K child baseline and the per-slot ceiling as notes, not failures. Must NOT load a second model or restart any lane.
  Closes: GAP-3
  Parallelization: Wave 1 | Blocked by: 1 | Blocks: 7
  References: `reference/gsq-256k-lane-2026-12-11.md`; gateway provider list; `llama-swap.yaml` model ids.
  Acceptance criteria: one row per local model; `identity` row shows the server's own model id; no lane restarted (`systemctl --user is-active llama-factory` unchanged before/after).
  QA scenarios: happy — GSQ answers text and tools; failure — a model absent from the swap catalog returns 404 and is recorded `fail`, proving the probe does not invent a lane. Evidence `probe-log/local-*.json`
  Commit: Y | `test(probe): local lane capability rows`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 7. Merge the rows into one matrix and one CSV
  What to do / Must NOT do: merge every `probe-log/*.json` into `matrix-before.json` and `matrix-before.csv` (columns: provider, model, territory, verdict, evidence, latency_ms), compute per-model status (`CERTIFIED`, `PARTIAL`, `UNVERIFIED`), and list every catalog mismatch (declared vs measured) in `corrections.md`. Must NOT edit `models.json` here.
  Closes: GAP-3, GAP-4
  Parallelization: Wave 2 | Blocked by: 2,3,4,5,6 | Blocks: 8,9,10
  References: probe logs; catalog.
  Acceptance criteria: `jq '.models|length'` equals the number of distinct models probed; every model carries a status; `corrections.md` names each mismatch with both values.
  QA scenarios: happy — the CSV opens with the declared columns and no empty verdict; failure — a duplicated (model, territory) pair is collapsed and counted in a `duplicates` field rather than silently dropped. Evidence `matrix-before.json`, `matrix-before.csv`
  Commit: Y | `feat(probe): merged capability matrix`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 8. Correct the catalog where measurement disagrees
  What to do / Must NOT do: apply only the `corrections.md` rows to `/home/mark/projects/omo-harness-config/agent/models.json` (input arrays, reasoning flags, contextWindow, maxTokens), run the validator, commit. Must NOT sync live (todo 11 is the single sync point), Must NOT change cost fields, add models, or touch `omo.jsonc` here.
  Closes: GAP-3, IS-3
  Parallelization: Wave 3 | Blocked by: 7 | Blocks: 11
  References: `corrections.md`; `validate-omo-config.py` rules (maxTokens <= contextWindow, input enum).
  Acceptance criteria: `python3 validate-omo-config.py` PASS; every correction row is reflected (`python3 -c` asserts the new value for each id); a model with no correction is byte-identical.
  QA scenarios: happy — validator PASS after the edit; failure — introduce one deliberately wrong correction in a scratch copy and confirm the validator rejects it, proving the gate is not bypassed. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/corrections-applied.md`
  Commit: Y | `fix(catalog): align declared capabilities with measured probes`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 9. Re-spread every chain from the matrix
  What to do / Must NOT do: rewrite `omo.jsonc` chains so that (a) no model is primary on more than 25% of chain primaries, (b) a category's fallback ladder never repeats the same provider twice in a row, (c) a model that failed a territory is not primary for a category that needs it (tools-less model never leads a tool-heavy category), (d) `quick` keeps the Chair's free-lineup rule, (e) local models are eligible only where they passed and never lead a fan-out category. Must NOT add savant or spark to any `fallback_models` tail (they poison mid-session takeover), and Must NOT invent a category.
  Closes: GAP-2, IS-2, IS-5
  Parallelization: Wave 4 | Blocked by: 7 | Blocks: 11
  References: `matrix-before.json`; current chains; `reference/routing.md` (free lineup for `quick`, ember as visual expert, no savant/spark tails); validator rules.
  Acceptance criteria: `python3 validate-omo-config.py` PASS; a share calculation script prints max share <= 25%; `grep -c 'subq-savant\|muse-spark' ` inside `fallback_models` = 0; `quick` primary is a free model from both Go accounts.
  QA scenarios: happy — validator PASS and the share report shows a spread; failure — a deliberately over-concentrated draft (one model on every chain) is rejected by the same share script, proving the check works. Evidence `route-map.md`
  Commit: Y | `feat(routing): measured spread with a 25% share cap`
  Recommended task executor category: deep-high — mechanical, single-file pattern

- [x] 10. Make the validator enforce the new rules
  What to do / Must NOT do: extend `validate-omo-config.py` with (a) a share-cap check on chain primaries, (b) a "no savant/spark in fallback tails" check, (c) a "primary capability matches the category's declared need" table (e.g. a category flagged as needing tools must not lead with a `tools-less` model). Must NOT weaken an existing check; Must NOT require network access.
  Closes: IS-2, IS-5, GAP-2
  Parallelization: Wave 4 | Blocked by: 7 | Blocks: 11
  References: `validate-omo-config.py` structure (sections 1–6); `matrix-before.json`.
  Acceptance criteria: plain and `--check-live` both PASS on the good config; a scratch copy with one model on 30% of chains and one savant tail FAILS with both codes named.
  QA scenarios: happy — PASS on the real config; failure — the two injected violations each produce their own error line, proving independence. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/validator-negative-tests.txt`
  Commit: Y | `feat(validator): share cap and capability gates`
  Recommended task executor category: unspecified-high — validator change with negative tests

- [x] 11. Sync live and prove it
  What to do / Must NOT do: copy `omo.jsonc`, `agent/models.json` (and `agent/mcp.json` if touched) to `~/.omo`, run `--check-live`, then watch `~/.omo/agent/logs/config-reload.log` until a `reload_completed` event appears with zero `validation_rejected` lines since the copy (the README sync procedure). Must NOT restart the harness here; spawn behaviour is proven in todo 18.
  Closes: IS-3, GAP-2
  Parallelization: Wave 5 | Blocked by: 8,9,10 | Blocks: 12
  References: `README.md` sync procedure; `--check-live` semantics.
  Acceptance criteria: `python3 validate-omo-config.py --check-live` PASS with no drift line **and** a `reload_completed` line newer than the copy with zero `validation_rejected` since it.
  QA scenarios: happy — PASS; failure — touch a live file by one byte and confirm the drift line appears, then restore. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/check-live.txt`
  Commit: Y | `chore(config): sync the measured routing live`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 12. Upgrade to the newest release
  What to do / Must NOT do: write `pre-install-manifest.txt` (sha256 of `~/.omo/omo.jsonc`, `agent/models.json`, `agent/settings.json`, `agent/mcp.json` plus `omo --version`), record `omo update --dry-run`'s newest version as the target, run `curl -fsSL https://get.omo.dev/install.sh | bash`, then verify `omo --version` equals that captured target and `omo doctor` PASSes with the plugin-manifest, extension and LSP-daemon lines. Must NOT run any other upgrade path, Must NOT restart unrelated units, and if the installer fails mid-way, stop and report the exact output without attempting a rollback.
  Closes: GAP-1, GAP-7, IS-4, IS-8
  Parallelization: Wave 6 | Blocked by: 11 | Blocks: 13
  References: `omo update --dry-run` output (2026-12-11: "5.1.106 is available … Update the installed omo with: curl -fsSL https://get.omo.dev/install.sh | bash"); release notes v5.1.106 (thread receipt rename, retired model ids, overload semantics).
  Acceptance criteria: `omo --version` equals the version captured from `--dry-run` at execution time (never a hardcoded number); `omo doctor` prints PASS for plugin manifest, extension and LSP daemon; `pre-install-manifest.txt` exists; the pre/post version lines are in `upgrade.txt`.
  QA scenarios: happy — version and doctor both prove the upgrade; failure — assert the acceptance check fails against the pre-upgrade version string captured in the manifest, proving the check discriminates rather than always passing. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/upgrade.txt`
  Commit: N (runtime state, not repo) | evidence only
  Recommended task executor category: deep-high — mechanical, single-file pattern

- [x] 13. Re-run the same matrix on the new release
  What to do / Must NOT do: rerun todos 2–6's command set unchanged, writing `matrix-after.json`/`.csv`. Must NOT change the harness to make results pass; if a probe needs a fix, record it as a finding and rerun both sides.
  Closes: IS-6, GAP-5, GAP-8, IS-9
  Parallelization: Wave 7 | Blocked by: 12 | Blocks: 14
  References: todo 1's harness; todo 7's merge step.
  Acceptance criteria: `matrix-after` covers the same model set; every model has a verdict; the file records the post-upgrade version; `omo doctor --models` output is captured in `doctor-models-after.txt`; and an explicit resolution check — `python3 -c` parsing that file plus `omo.jsonc` — exits 0 only when **every** chain primary is present AND not marked unavailable, exiting 1 with the offending id otherwise. Paste both the passing run and a synthetic failing run (one bogus primary injected into a scratch copy of the parse input).
  QA scenarios: happy — same model count before/after; failure — a model that disappears post-upgrade is listed as `MISSING_AFTER` rather than dropped. Evidence `matrix-after.json`
  Commit: Y | `test(probe): post-upgrade matrix`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 14. Diff the two matrices
  What to do / Must NOT do: produce `diff.md` listing per model and territory: unchanged, improved, regressed, newly missing. Must NOT soften a regression into a note; a regression is a routing input.
  Closes: IS-6, GAP-5
  Parallelization: Wave 8 | Blocked by: 7,13 | Blocks: 15,17
  References: both matrices.
  Acceptance criteria: counts per bucket printed and equal to the total model count; every `regressed` row names the failing evidence text.
  QA scenarios: happy — buckets sum to the model count; failure — inject a synthetic model present only in `before` and confirm it appears as `MISSING_AFTER`, proving the diff is not a set intersection. Evidence `diff.md`
  Commit: Y | `docs(probe): before/after capability diff`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 15. Repair routing where the upgrade changed behaviour
  What to do / Must NOT do: diff `doctor-models-after.txt` against `route-map.md` to catch ids the new release retired, and demote or repoint any chain primary that no longer resolves; if nothing regressed, record `no repair needed` with the diff hash. Must NOT re-spread everything again. Must NOT re-spread everything again.
  Closes: IS-5, IS-9
  Parallelization: Wave 8 | Blocked by: 14 | Blocks: 17
  References: `diff.md`; `route-map.md`.
  Acceptance criteria: either `omo.jsonc` diff with a named demotion and validator PASS, or the `no repair needed` line plus `sha256(diff.md)`.
  QA scenarios: happy — validator PASS after any change; failure — simulate a lost-tools regression in a scratch copy and confirm the demotion rule fires and the validator still passes. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/repair.md`
  Commit: Y | `fix(routing): demote regressed models after the upgrade`
  Recommended task executor category: unspecified-low — small conditional repair

- [x] 16. Record the six unproven MCP servers
  What to do / Must NOT do: probe each with one JSON-RPC `initialize` (`ssh`, `playwright`, `filesystem`, `git`, `opencode_console`, `hindsight-bench`) and record READY or the exact failure. Must NOT install, repair, or restart anything.
  Closes: GAP-6
  Parallelization: Wave 7 | Blocked by: 12 | Blocks: 17
  References: `~/.omo/agent/mcp.json`; the earlier research report's service table.
  Acceptance criteria: six rows, each with a command and a verdict; none left `unknown`.
  QA scenarios: happy — at least one server answers `initialize`; failure — a server that times out is recorded with the timeout value, not retried more than twice. Evidence `mcp-status.md`
  Commit: Y | `docs(mcp): measured server status`
  Recommended task executor category: quick — mechanical, single-file pattern

- [x] 17. Write the matrix report and the routing rationale
  What to do / Must NOT do: write `.omo/evidence/omo-cutting-edge-capability-matrix/REPORT.md` with: version before/after, the per-model table (verdict per territory), the corrections applied, the route map with each chain's justification citing a matrix row, the diff summary, the MCP status, and an explicit UNVERIFIED list. Must NOT claim a capability without citing the row.
  Closes: IS-1, IS-6
  Parallelization: Wave 8 | Blocked by: 14,15,16 | Blocks: 18
  References: every artifact above.
  Acceptance criteria: every model in the catalog appears exactly once in the table; every chain in `omo.jsonc` appears in the route map with a citation; `grep -c UNVERIFIED` equals the count of models with no probe row.
  QA scenarios: happy — a cross-check script confirms the table covers the catalog 1:1; failure — delete one row in a scratch copy and confirm the cross-check fails. Evidence `REPORT.md`
  Commit: Y | `docs(report): capability matrix and routing rationale`
  Recommended task executor category: writing — mechanical, single-file pattern

- [x] 18. Prove the routing end to end with live children
  What to do / Must NOT do: spawn one child per category family (`quick`, `deep-low`, `deep-high`, `ultrabrain`, `writing`, `visual-engineering`) with a one-word prompt, and record from each task record: requested model, resolved model, fallback used, duration, and whether the reply matched the probe's capability claim. Must NOT spawn more than two at a time (admission wedge), and Must NOT treat a child's spoken model name as evidence — read the task record.
  Closes: IS-1, IS-2, IS-5
  Parallelization: Wave 9 | Blocked by: 17 | Blocks: F1–F4
  References: `reference/routing.md`; the task record fields (`requested`, `resolved`, `fallback`).
  Acceptance criteria: six rows, each showing the resolved model equals the chain's primary; zero `fallback=true` rows; max share recomputed from the live records is <= 25%.
  QA scenarios: happy — six categories resolve as planned; failure — in a scratch copy of the config (never the live one), point one category at a deliberately invalid model and confirm the fallback is recorded in the task record; if any live file is touched during the experiment, re-run `--check-live` immediately and record it. The live-synced config is never mutated for a test. Evidence `.omo/evidence/omo-cutting-edge-capability-matrix/live-children.md`
  Commit: Y | `test(routing): live child resolution proof`
  Recommended task executor category: quick — mechanical, single-file pattern

## Final verification wave
> Runs in parallel after ALL todos. ALL must APPROVE. Surface results and wait for the user's explicit okay before declaring complete.
- [x] F1. Plan compliance audit — every todo closed or explicitly reported open, every GAP row closed, no scope creep beyond Must NOT have
- [x] F2. Code quality review — the harness is stdlib-only, no key material in any artifact, exit codes meaningful, no dead code
- [x] F3. Agent re-execution QA — re-run todo 18 from a clean session and confirm the same resolutions; re-run the harness once and confirm the matrix reproduces
- [x] F4. Ideal-state fidelity — walk IS-1..IS-6 one by one against the artifacts and report any shortfall as a new `- [x] N.` row, never a note

## Commit strategy
One commit per todo, repo-first in `/home/mark/projects/omo-harness-config` for config and validator changes, and in `/home/mark/omo` for scripts and evidence. Conventional Commits (`feat|fix|test|docs|chore(scope): summary`), each commit carrying its evidence artifact. The upgrade itself produces evidence only, no commit. Push every commit to `vault-forge` in the same session.

## Success criteria
| IS | Delivering todo(s) | Proving QA scenario | Evidence |
| --- | --- | --- | --- |
| IS-1 | 7, 9, 17, 18 | live child per category resolves to the planned model | `.omo/evidence/omo-cutting-edge-capability-matrix/live-children.md` |
| IS-2 | 9, 10, 18 | share report <= 25% and the validator negative test | `route-map.md`, `validator-negative-tests.txt` |
| IS-3 | 8, 11 | validator PASS + `--check-live` PASS + corrections applied | `corrections-applied.md`, `check-live.txt` |
| IS-4 | 12 | `omo --version` = 5.1.106 and `omo doctor` PASS | `upgrade.txt` |
| IS-5 | 9, 15, 18 | demotion recorded for every failing model | `diff.md`, `repair.md` |
| IS-6 | 1, 13, 14, 17 | re-running the harness reproduces the matrix | `matrix-before.json`, `matrix-after.json`, `REPORT.md` |
| IS-7 | 3, 5, 13 | summed measured usage in `spend.txt` under $0.25 | `spend.txt` |
| IS-8 | 12 | pre-install manifest present and version transition recorded | `pre-install-manifest.txt`, `upgrade.txt` |
| IS-9 | 13, 15 | `omo doctor --models` contains every chain primary | `doctor-models-after.txt`, `route-map.md` |
