# Review Work — Final Report

## Overall Verdict: PASSED

| Lane | Verdict | Confidence |
|------|---------|------------|
| Manual QA (10 rows, 10 artifacts) | PASS | — |
| Gate review (main change set, `st_01a26634`) | APPROVE | MEDIUM |
| Gate review (delta `e7af75b`, `st_01a26636`) | APPROVE | HIGH |

Change set: `omo-harness-config` `23f51b5..e7af75b`, gateway `openclaw.json`
(now versioned at `bots-fleet/configs/openclaw/openclaw.gateway.json`), live sync to `~/.omo`.
Evidence: `.omo/evidence/review-work-20261211/` (QA matrix + 10 artifacts + full diff),
`.omo/evidence/mass-ulw-20261211/harness-defects-20261211.md` (D01–D18 dispositions).
Reviewer reports: `.omo/evidence/harness-defects-20261211-gate-review.md`,
`.omo/evidence/harness-defects-20261211-delta-gate-review.md`.

## Blocking Issues

None. Both gate reviews returned APPROVE with empty blocking lists.

## Key Findings

**Fixed and reproduced, not asserted**
- savant and spark are out of every `fallback_models` tail (the cross-protocol
  `reasoning_details` 400 on mid-session takeover). Both remain cold-start primaries.
- `strata-nest` is out of all dam chains — proved by `ss -tlnp` on nest
  (`127.0.0.1:11550` only) and `curl` from dam (`000`, exit 7). The lane is healthy on
  nest; it is simply unreachable from dam without a tunnel or a non-loopback bind.
- All six `npx` MCP servers carry a writable `npm_config_cache`; `sequential-thinking`
  completes `initialize` + `tools/list` with no EROFS; `agent/mcp.json` is versioned
  and the cache rule is now enforced in the **always-on** validator path (negative test
  proven twice, by me and independently by the delta reviewer).
- Six dead `modelThinkingLevels` entries purged (backup `state.json.bak-20261211-stalepurge`).
- The claws' iq2 lanes moved to GSQ: gateway `subagents.model` and
  `utilityModel.primary` are GSQ, iq2 is gone from utility fallbacks, gateway health 200,
  no restart taken.

**The correction that matters most**
My first explanation of the GSQ failures (a shared 131072-token KV) was **wrong**.
Two concurrent 84K-token requests both return 200, so slots are independent. A single
request of 144 009 tokens returns `400 exceed_context_size_error, n_ctx=131072`. The
real cause is the ~60 K-token child baseline plus weak compaction pushing one request
past the per-slot ceiling. The wrong rationale still sits in commit `14cf95d`; it is
corrected in `docs/2026-12-11-defect-analysis.md` and the evidence file rather than
rewritten in history.

## Recommendations

1. **Ratify or reverse the `quick` ordering.** It now leads with ember and puts GSQ
   second, with `variant: low`. That reverses your "use the new one for your fast
   worker" ruling on measured grounds (a nine-word child already costs 63 353 tokens;
   GSQ's window is the tight one). It is disclosed in the commit, the evidence file and
   both reviews — but it is your call, and it is the only decision in this set that
   overrides something you said.
2. **Trim the ~60 K child baseline** (D18). That is the leverage: it costs every worker
   half its window, on every lane, and it is what makes local models look unreliable.
   Biggest contributor is the ROBIN memory projection (~24 K tokens).
3. **Chair window for the GSQ server:** `--ctx-size 524288` with
   `--kv-unified-per-slot 131072` raises the per-slot ceiling to a full 128 K. Editing
   `llama-swap.yaml` today would hot-reload the resident model (`--watch-config`).
4. Cosmetic leftovers the reviewers noted: `--check-live` warns instead of failing on a
   missing live file; a both-side-stripped run prints each error twice; the validator
   docstring still numbers `--check-live` as section 5; `strata-nest` remains a dead
   catalog entry with zero chain refs.
