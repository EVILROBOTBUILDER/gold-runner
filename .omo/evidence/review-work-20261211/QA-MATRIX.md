# Review QA matrix — OmO harness defect fixes (2026-12-11)

Change set: `omo-harness-config` 23f51b5..f9f4d95, gateway `openclaw.json`, live sync to `~/.omo`.
Review worktree: `/home/mark/review/omo-harness-defects` (locked). Full diff:
`/home/mark/omo/.omo/evidence/review-work-20261211/review.diff`.

| # | Scenario | Exact command / action | Expected | Observed | Verdict | Artifact |
|---|---|---|---|---|---|---|
| R1 | Validator on final tree | `python3 validate-omo-config.py` in the repo worktree | PASS (1 known auth warning) | PASS | PASS | `R1R2-validator.txt` |
| R2 | Repo == live | `python3 validate-omo-config.py --check-live` | PASS, no drift | PASS | PASS | `R1R2-validator.txt` |
| R3 | Fresh child on final tree | child `st_01a26631`, category `quick`, nine-word prompt | answers, no provider error | `opencode-go-botspace/muse-ember-1.1-free`, 11.56 s, `HEALTHY`, 0 tools, 63 353 tokens | PASS | `R3-fresh-child.txt` |
| R4 | MCP npx without EROFS | run the exact `mcp.json` command+env for `sequential-thinking`, send `initialize` + `tools/list` | initialize OK, tools listed, no EROFS | initialize OK 2.2.0, 1 tool `sequentialthinking`, `EROFS in stderr: False` | PASS | `R4-mcp-npx.txt` |
| R5 | GSQ capacity claims | (a) 3 concurrent ~8K prompts (b) one 144 009-token request (c) two concurrent ~84K requests | (a) all 200 (b) 400 `exceed_context_size_error`, `n_ctx=131072` (c) both 200 — disproves the shared-KV theory | exactly that; (c) 22.7 s / 13.9 s | PASS | `R5-gsq-capacity.txt` |
| R6 | Claw lanes on GSQ | `curl :18789/health`; read `openclaw.json` defaults | health 200; `subagents.model` and `utilityModel.primary` = GSQ; iq2 out of both | exactly that; utility fallbacks = spark only | PASS | `R6-gateway.txt` |
| R7 | No new provider errors | filter `session.log` for `provider_error` after 17:30Z | empty | empty | PASS | `R7-provider-errors.txt` |
| R8 | Strata unreachable from dam | `ss -tlnp` on nest + `curl` from dam | bind `127.0.0.1` only; dam `000` exit 7; nest health 200 | exactly that | PASS | `R8-strata-bind.txt` |
| R9 | Chain hygiene | scan `fallback_models` for savant/spark; count `strata-nest`; print quick chain | none; 0 refs; ember first | none; 0; ember first | PASS | `R9-chain-hygiene.txt` |

## Notes recorded while running QA

- R3 confirms the D18 baseline finding independently: a nine-word child still spends ~63K tokens.
- R5(c) disproved my own earlier explanation (shared unified KV). The commit message of `14cf95d` still
  carries the wrong rationale; `docs/2026-12-11-defect-analysis.md` (f9f4d95) and the evidence file
  record the correction. History was not rewritten.
- Config reload after the change: no `reload_completed` since 17:30Z (D10, deferred by running
  children), yet fresh children resolve the new chains — spawns read current config even while the
  long-lived main session keeps its old registration.
- Gateway config is now versioned at `bots-fleet/configs/openclaw/openclaw.gateway.json` (commit
  `2d6ff06c`, no inline secrets, five env refs).
