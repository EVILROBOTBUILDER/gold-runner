# Gate Review — plan todo 19 (upstream watch ops note), commit 7d2bbbfa

- recommendation: APPROVE (verdict: confirmed, failure_class: none, confidence: 0.95)
- originalIntent: Close plan todo 19 with a dated upstream-watch evidence note:
  (a) the opencode#69516 workaround as a verbatim-checkable ops note with the
  model-switch ordering, (b) source-level verification that senpi-task
  `fallback_models` chaining is real in the installed 5.1.101 build, and
  (c) a watch record (owner, cadence, triggers) for the three tracked issues.
- desiredOutcome: One-file docs commit on `ulw/next-steps-t19`, nothing pushed;
  every citation (issue states, upstream lines, bundle offsets, census counts)
  reproducible by an independent reader; UNKNOWNs labeled UNKNOWN.
- userOutcomeReview: Shipped artifact satisfies the outcome. Every claim element
  was independently re-observed from primary sources (GitHub API, upstream raw
  @ v5.1.101, installed bundle bytes, live task records) ~6 minutes after the
  claimed 2026-12-11T00:48Z recheck. No invented citations found. Two
  NOTE-level imprecisions (bundle offset anchors, census integers under live
  churn) do not change any decision the note supports.

## Blockers

None. No success criterion is failed; see NOTES below for the three
non-blocking observations.

## NOTES (non-blocking)

1. Bundle byte offsets are anchor-drifted by up to 65 bytes vs the quoted
   substrings' first index (claimed @812190 vs 812172; @1291248 vs 1291313;
   @811398 vs 811401; @707468 vs 707430; @708771 vs 708733; @656589 vs 656603).
   Every quoted substring exists exactly once in the bundle, so the quotes are
   grep-verifiable regardless of anchor convention.
2. Census integers (167 total / 31 with `fallback_models`) are a point-in-time
   count in a live directory: recheck at 2026-12-11T00:54Z measured 170 / 32.
   Drift is explained by concurrent spawns (this verifier's own record
   `st_01a26297.json`, created 00:53:51Z, carries `fallback_models`). The two
   named-record checks reproduce exactly (see (b) below).
3. Input provenance: the note's header cites
   `evidence/ulw-plan-fronts-waves/librarian-upstream.md` §§1-4; that path does
   not resolve in this worktree or in `/home/mark/omo` (bounded find). The
   second input (`fleet-control/evidence/opencode-docs-summary-2026-12-10.md`)
   exists. (a)(b)(c) content was verified against primary sources
   independently, so this affects provenance only, not the deliverable.

## Checked artifact paths

- worktree /home/mark/worktrees/next-steps-t19, branch ulw/next-steps-t19
- git show --stat 7d2bbbfa; git branch -vv; git ls-remote forge refs/heads/ulw/next-steps-t19
- fleet-control/evidence/upstream-watch-2026-12-10.md (full read, 205 lines)
- upstream raw @ v5.1.101: packages/senpi-task/src/model-chain.ts,
  manager/respawn-rpc-spec.ts, manager/runner.ts (fetched to /tmp/t19check)
- ~/.omo/binary-runtime/5.1.101/plugin/extensions/omo-task.js (size, sha256,
  occurrence counts, offset windows, exact substring indexes)
- ~/.omo/agent/projects/omo-e4c5b6acfafe/senpi-task/tasks/*.json (census recount;
  st_01a25e15.json, st_01a26291.json, st_01a26297.json field checks)
- GitHub API (unauthenticated, 2026-12-11T00:54Z): anomalyco/opencode#69516
  (issue + both comments), code-yeongyu/senpi#3065, code-yeongyu/senpi#1523,
  latest releases of all three repos
- fleet-control/evidence/resume-2026-12-10.md:15; fleet-control/docs/STACK.md:32

## Per-element findings (all independently observed)

0. Commit scope + push state: `git show --stat 7d2bbbfa` = exactly 1 file
   (`fleet-control/evidence/upstream-watch-2026-12-10.md`), 205 insertions,
   nothing else. `git ls-remote forge refs/heads/ulw/next-steps-t19` returned
   empty — branch not on remote, "nothing pushed" holds. Worktree clean.

(a) opencode#69516 ops note — CONFIRMED.
    - API at 00:54Z: state=open, state_reason=null, created 2026-12-09T20:17:15Z,
      updated 2026-12-09T20:31:59Z, 2 comments, labels exactly
      [type/bug, area/providers, inference/go, inference/free-tier, version/v2,
      platform/windows] — all as claimed.
    - Title and error string verbatim in issue body
      (`messages[3].reasoning_details: cannot preserve this message field
      across protocols; stateful assistant history requires matching
      provider_metadata`); model `opencode-go/iceman-contributor-free`, 2.5.0.
    - Bot comment 7564532733 (opencodejr, 20:19:06Z): `lowerAssistantMessage`
      in `packages/ai/src/protocols/openai-chat.ts` replays `reasoning_details`
      without format check — matches note's cause paragraph.
    - Reporter comment 7564887012 (maxmad64bis, 20:31:59Z): format
      `nested-reasoning-summary` (2026-12-05) → `openai-responses-v1`; step and
      `/compact` both 400 on affected model; switch to
      `marketplace/deepseek-v4.1-flash:free`, `/compact` completes, switch back
      finishes `finish=stop`; "/compact while still on the affected model
      reproduces the 400 (verified on a fork of the same history)" — the note's
      workaround order (switch → compact there → switch back) is a faithful
      condensation. UNKNOWN on v2.5.1 correctly preserved (v2.5.1 published
      2026-12-09T20:39:51Z, after last comment; issue still OPEN, no fix comment).

(b) Fallback chaining @ v5.1.101 — CONFIRMED (source + bundle), census
    structurally reproduced.
    - Upstream raw lines verbatim: model-chain.ts:20-21 (snake_case fields),
      :24 buildRuntimeModelChain, :41 fallback spread, :30-37 candidates after
      selected index availability-filtered, :57/:63 chainRungCandidates order;
      respawn-rpc-spec.ts:26 record→fallbackModels via modelSelector;
      runner.ts:101 RPC path, :150-151 toChildSpec passthrough. (Minor: dedup
      is at model-chain.ts:25, the note's parenthetical cites :30-38 — pipeline
      description still accurate.)
    - Bundle: size 1,409,836 and sha256 edaacf1df835a0af619ff642c0… exact;
      `fallback_models` ×61, `fallbackModels` ×23, `set_retry_fallback` ×1 —
      counts exact. All six quoted minified substrings present verbatim and
      unique (offsets anchor-drifted ≤65B, NOTE 1). plugin/package.json
      version 5.1.101 matches tag.
    - Census: `st_01a25e15.json` reproduces field-for-field (beam-contributor,
      fallbacks [opencode/gpt-5-nano, opencode-go/hy4-flash], source agent);
      executor's own `st_01a26291.json` has requested/resolved_model and no
      `fallback_models` key, as stated. Totals drifted 167→170 / 31→32 under
      live churn between 00:48Z and 00:54Z (NOTE 2).
    - Live failure-injection UNKNOWN is honest by design (read-only brief);
      the note does not overclaim end-to-end behavior.

(c) Watch record — CONFIRMED against anchors.
    - Owner ROBIN + twice-daily/anchored cadence corroborated at
      fleet-control/docs/STACK.md:14-17,32 ("twice-daily light scans anchored
      to WO authoring + close verification; monthly deep review retained").
    - Go-models-watch quote verbatim at evidence/resume-2026-12-10.md:15.
    - senpi#3065 OPEN (created 2026-10-10T05:01:17Z, updated 2026-11-02,
      1 comment, title matches web_search/x-opencode-session description);
      senpi#1523 OPEN (created 2026-09-09T13:16:34Z, updated 2026-11-02,
      5 comments, builtin-compaction description matches). Latest releases at
      recheck also match the note header exactly (senpi v2026.12.10
      2026-12-10T00:58:17Z; oh-my-openagent v5.1.101 2026-12-06T14:29:53Z;
      opencode v2.5.1 2026-12-09T20:39:51Z).

## Adversarial classes

- misleading_success_output: tested directly — >=5 upstream citations fetched
  raw and matched verbatim; bundle substrings byte-checked; issue bodies and
  comments read via API, not via the note. No invented citations.
- stale_state: recheck ran 2026-12-11T00:54Z, six minutes after the claimed
  00:48Z recheck. All three issues still OPEN with unchanged updated_at;
  releases unchanged. The note date-stamps its census (see NOTE 2 for drift).

## remove-ai-slops / programming pass

Skills `remove-ai-slops` and `programming` are not in this session's available
skill list; their criteria were applied directly per the gate brief. Diff is
docs-only (one markdown file, no code, no tests): no deletion-only or
tautological tests (none exist; the repo has no test harness for evidence
notes, and none is appropriate), no unnecessary production extraction,
parsing, or normalization. Findings that create maintenance burden or false
confidence: none material — NOTES 1-2 are anchor/count drift on
grep-verifiable, date-stamped claims; the note's own UNKNOWN markings prevent
overreading. No scope drift: commit touches exactly the claimed file.

## Exact evidence gaps (not blockers — outside the claimed criteria)

- End-to-end fallback behavior on actual primary failure: not probed (read-only
  brief); the note labels this UNKNOWN itself.
- opencode v2.5.1 effect on #69516: no local repro run; note labels UNKNOWN.
- `evidence/ulw-plan-fronts-waves/librarian-upstream.md`: not locatable in
  worktree or outer repo (NOTE 3); contents not needed — (a)(b)(c) verified
  against primary sources.
- Census integers 167/31: not exactly reproducible post-churn (measured
  170/32); structural record checks reproduce (NOTE 2).

## Verdict

```yaml
verdict: confirmed
failure_class: none
confidence: 0.95
evidence:
  - "git show --stat 7d2bbbfa: exactly fleet-control/evidence/upstream-watch-2026-12-10.md, 205 insertions; ls-remote forge empty (nothing pushed)"
  - "GitHub API 2026-12-11T00:54Z: opencode#69516 OPEN (reason null, updated 2026-12-09T20:31:59Z), body/bot-comment/reporter-comment 7564887012 verbatim-support the workaround order; senpi#3065/#1523 OPEN with claimed dates/counts; releases match header"
  - "upstream raw @v5.1.101: model-chain.ts:20-21/:24/:41/:57/:63, respawn-rpc-spec.ts:26, runner.ts:101/:150-151 all verbatim as cited"
  - "bundle omo-task.js: size/sha256/counts (61/23/1) exact; six quoted substrings present and unique (±65B anchor drift, NOTE)"
  - "census: st_01a25e15 + st_01a26291 records reproduce field-for-field; totals 170/32 at recheck vs claimed 167/31 (live churn, NOTE)"
  - "STACK.md:32 + resume-2026-12-10.md:15 corroborate ROBIN owner, twice-daily cadence, go-models-watch quote"
repro:
  - "curl API issues 69516/3065/1523 + latest releases (unauthenticated)"
  - "curl raw.githubusercontent.com/code-yeongyu/oh-my-openagent/v5.1.101/packages/senpi-task/src/{model-chain.ts,manager/respawn-rpc-spec.ts,manager/runner.ts}"
  - "grep -o counts + substring index search on ~/.omo/binary-runtime/5.1.101/plugin/extensions/omo-task.js"
  - "python census over ~/.omo/agent/projects/omo-e4c5b6acfafe/senpi-task/tasks/*.json"
```
