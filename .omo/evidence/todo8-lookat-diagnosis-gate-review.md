# Gate Review — Todo 8 look_at diagnosis (adversarial verification)

- recommendation: APPROVE
- blockers: [] (none; NOTES below are non-blocking, tied to no stated criterion)
- reviewer role: final gate reviewer (read-only probes; only write is this report)
- artifacts under review: config repo `~/projects/omo-harness-config`
  commits `a1609ac` (lookAt.enabled=true pin) and merge `980303e`
  (orchestrator diagnosis `.omo/evidence/todo8-lookat-diagnosis-2026-12-11.md`,
  worker diagnosis `docs/look-at-todo8-diagnosis-2026-12-11.md`)

## originalIntent

Diagnose why `look_at` is "registered but inactive" in fresh senpi peer
threads, determine whether the cause is config-broken or by-design runtime
behavior, and apply only the config change the evidence justifies.

## desiredOutcome

A correct, evidence-backed mechanism explanation reproduced from the
binary and live logs (not invented), a correct-by-construction fix scope
(pin only if justified), and reconciliation where the orchestrator and
worker diagnoses differ.

## userOutcomeReview

The shipped artifact satisfies the intent from the user's seat: look_at
is inactive in every current senpi session BY DESIGN because all 41
catalog models are coded `[text, image]` and the binary gate requires a
text-only session model; vision sessions are served by native image
attach via `read`. No user-visible capability was lost, no config lie
was introduced, and the single applied change (explicit `enabled: true`)
is behavior-neutral today and honestly labeled as such. A user reading
either doc gets the same mechanism and the same unblock path.

## Claim-by-claim verification (all reproduced independently)

### Claim 1 — binary gate formula: VERIFIED (verbatim)
`strings` extract from `~/.omo/binary-runtime/5.1.101/omo` (line 732129 of
strings output), `syncToolActivation`:
`shouldBeActive=loadLookAtEnabled(ctx,store2)&&ctx.model!==undefined&&!ctx.model.input.includes("image")&&resolveVisionModel(loadLookAtChain(ctx,store2),ctx.modelRegistry.getAvailable())!==undefined`;
fires on `session_start` + `model_select`. Matches the brief's formula
exactly, and both docs quote it faithfully (worker doc's quotation is
char-accurate; orchestrator doc's rendering is equivalent).

### Claim 2 — enabled default true: VERIFIED (verbatim)
Binary extract of host `getLookAtSettings`:
`enabled:project2?.enabled??global2?.enabled??true, models:project2?.models??global2?.models`;
`loadLookAtEnabled = store.getOverride().enabled ?? ctx.getLookAtSettings().enabled`;
`loadLookAtChain = override.models ?? settings.lookAt.models ?? [...DEFAULT_LOOK_AT_CHAIN]`.
Pre-pin live settings were models-only → enabled resolved true before the
pin, as both docs state.

### Claim 3 — chain ⊆ Console ENABLED ∩ senpi catalog: VERIFIED
- Screenshots viewed directly (`~/Desktop/Screenshot_20261210_133012.png`,
  `_133035.png`): ENABLED (blue) = beam-contributor, claude-haiku-5-5,
  deepseek-v4.1-flash, hy4-flash, iceman-contributor-free, mimo-v2.6-flash,
  muse-ember-1.1-free, muse-spark-1.3-contributor, subq-savant-1.4-free,
  New models. All three chain ids (spark-1.3-contributor,
  ember-1.1-free, claude-haiku-5-5) are ENABLED. Orchestrator doc's
  ENABLED enumeration matches; its OFF enumeration omits
  deepseek-v4-pro / gemini-4-argon / hy4 (non-flash) without falsely
  claiming them enabled — incomplete list, no false claim (NOTE-2).
- Live catalog census (`~/.omo/agent/models.json`, my own parse): 8
  providers, 41 models, ALL 41 coded `["text","image"]`, zero text-only;
  all 3 chain ids present under `opencode-go-botspace`. Worker doc says
  "43 entries" — count differs by 2 (catalog changed since; commit
  `4c70cf9` removed gpt-6-luna), substance identical (NOTE-1).

### Claim 4 — worker vs orchestrator reconciliation: AGREE on mechanism; worker stronger on evidence
- Mechanism/fix-location: both docs agree the blocker is gate term 3
  (`!ctx.model.input.includes("image")`), enabled defaults true, chain
  never reached. No factual contradiction on mechanism.
- Difference A (fix scope): worker recommends route (b) no config change
  ("adding lookAt.enabled:true would be a no-op"); orchestrator applied
  the pin labeled "behavior-neutral today... prevents future
  merger/default drift". Worker doc committed 19:55 CST, pin at 19:59 —
  worker could not have endorsed a pin that did not yet exist. Both
  statements are true simultaneously; the pin is a disclosed no-op, not
  a contradiction. Orchestrator is correct that a pin is harmless
  durability; worker is correct that it changes nothing today.
- Difference B (peer session model): orchestrator marks peer 79b464ec's
  model UNKNOWN (honest); worker reproduced live in its own session
  `st_01a262cb` (ember). Verified: session dir + log exist
  (`.../children/st_01a262cb/sessions/st_01a262cb/2026-12-11T01-50-32.237Z_*.jsonl`)
  and contain the exact error string
  `Tool look_at is registered but inactive...` with `/tmp/lookat-red.png`
  referenced. Worker's repro claim is true, not invented.
- Difference C (timing): worker claims settings written 19:42:11 CST,
  deferred reload, `reload_completed` 01:42:28Z, and that
  `routine_settings_change_suppressed` never occurs. Verified against
  `~/.omo/agent/logs/config-reload.log`: `change_detected` settings.json
  at 2026-12-11T01:42:11.685Z, `reload_deferred` (2 subagents running),
  `reload_completed` at 01:42:28.382Z; grep count for
  `routine_settings_change_suppressed` = 0. Worker correct; the stale
  background claim it corrects was wrong. Host start 19:04:29 CST
  confirmed via process list.
- Worker quotations of `resolveVisionModel` fallback, `DEFAULT_LOOK_AT_CHAIN`
  (`["gpt-5.6-terra:off","gemini-3.1-pro-preview:low","gemini-3.5-flash","kimi-k3.1-pro"]`)
  all verified verbatim in binary. Orchestrator's "gpt-5.6-terra... 403
  upstream default" — the 403 detail was not independently reproduced
  (NOTE-3); immaterial since settings chain overrides the default.

### Claim 5 — pin integrity + validator: VERIFIED
- `git show a1609ac`: exactly one file, `agent/settings.json`, +2/−1:
  adds `"enabled": true` to lookAt (plus trailing-comma line). Nothing
  else. Scope exact.
- md5 live == repo: both `25ccac850eb4563dd86e61ca82a8be93`
  (`~/.omo/agent/settings.json` == `~/projects/omo-harness-config/agent/settings.json`);
  live parsed lookAt = chain (spark/ember/haiku) + `enabled: True`.
- Validator rerun by reviewer: `python3 validate-omo-config.py` →
  `PASS: all config checks green`, exit 0.
- `git status -sb`: `main...forge/main` with no ahead count → pushed
  state consistent with brief.

### Claim 6 — inactivity by design; no config override exists: VERIFIED
Binary gate is a hard conjunction; settings feed only `enabled`
(`loadLookAtEnabled`) and `models` (`loadLookAtChain`). The `/lookat`
toggle path (extracted `validateEntries`/`renderState`/`chainSource`)
flips only the session override + resync. No settings key can bypass
`!ctx.model.input.includes("image")`. Recoding a vision model to
`["text"]` was rejected by both docs — rationale sound: it would lie to
the engine, break native image attach (the serving path for vision
sessions), and contradict account truth. Upstream change to
`syncToolActivation` is the only route to model-callable look_at in
vision sessions, as worker doc states.

## Adversarial classes

- misleading_success_output: NOT FOUND. Every binary quotation in both
  docs reproduced verbatim from `strings` on the 5.1.101 binary; the
  worker's live-repro error string reproduced from its own session log;
  reload-log claims reproduced. Orchestrator usage-count figures
  (activity exports) were not re-derived — non-load-bearing for the
  verdict (NOTE-4).
- stale_state: NOT A DEFECT. Settings mtime 19:59:16 CST postdates host
  start (19:04:29 CST), but reload_completed events at 02:11–02:12Z show
  the watcher absorbed later changes, and the pin is behavior-neutral
  (default true), so even a stale host cannot flip the conclusion.
  Worker's timing-exclusion experiment (fresh session 01:50Z after
  01:42Z reload still inactive) is log-verified.
- scope: EXACT. `git show a1609ac` = one key in one file; merge 980303e
  adds only the two diagnosis docs. No collateral config change; the
  later `4c70cf9` (luna removal) is a separate todo, not part of this pin.

## Skill-perspective pass (remove-ai-slops / programming criteria, applied directly)

Skills `remove-ai-slops` and `programming` were not loadable in this
reviewer context (only `bun` listed); applied their documented criteria
from the brief directly.

- Overfit/slop sweep over diff + docs + config: no tests exist or were
  added (none claimed); no tautological/deletion-only tests; no
  production extraction/parsing/normalization introduced. The pin is the
  one candidate for "unnecessary change" — it is explicitly labeled
  behavior-neutral in both commit message and orchestrator doc, with a
  stated durability rationale (future merger/default drift). Disclosed
  no-op hardening with a falsifiable rationale is not slop; it creates no
  false confidence because both docs state plainly that it changes
  nothing today. NOTE-5 (judgment call, not a blocker).
- Programming criteria: only change is one JSON key; validator green;
  no maintenance burden introduced (explicit true is clearer than
  relying on a default). No scope drift found.

Does the shipped code-review evidence show the same skill check? The two
diagnosis docs themselves perform the substance of the check (worker doc
explicitly rejects the no-op fix on minimal-scope grounds; orchestrator
doc labels the pin behavior-neutral). No separate code-review report
artifact was supplied for this gate; my direct pass above substitutes
and reaches the same conclusion. Recorded as coverage-by-direct-check.

## NOTES (non-blocking; no criterion violated)

1. Worker doc catalog count "43" vs live 41 — stale count, substance
   (all `[text,image]`) verified. Evidence: my census of
   `~/.omo/agent/models.json`.
2. Orchestrator OFF-list omits deepseek-v4-pro, gemini-4-argon, hy4 —
   incomplete enumeration, no false positive claim. Evidence:
   `_133012.png`.
3. Orchestrator "403 upstream default" detail not reproduced; default
   chain never used under settings override. Evidence: binary
   `loadLookAtChain` extract.
4. Orchestrator activity-export usage counts not re-derived;
   non-load-bearing. Worker `GET /models` 200 n=10 claim not rerun;
   immaterial because gate term 3 fails before chain resolution and
   chain-in-catalog is independently verified.
5. Pin necessity is a judgment call (durability vs strict no-op);
   both docs disclose semantics honestly. Cannot be tied to a failed
   success criterion.

## Checked artifact paths

- `~/projects/omo-harness-config` commits `a1609ac`, `980303e`, `0f56892`, `0686833`, `cfcf118` (existence), `4c70cf9` (context)
- `~/projects/omo-harness-config/.omo/evidence/todo8-lookat-diagnosis-2026-12-11.md`
- `~/projects/omo-harness-config/docs/look-at-todo8-diagnosis-2026-12-11.md`
- `~/.omo/binary-runtime/5.1.101/omo` (strings extracts: gate, enabled merge, chain loaders, resolveVisionModel, DEFAULT_LOOK_AT_CHAIN)
- `~/Desktop/Screenshot_20261210_133012.png`, `~/Desktop/Screenshot_20261210_133035.png` (viewed)
- `~/.omo/agent/settings.json` + repo copy (md5 `25ccac85…`, parsed lookAt)
- `~/.omo/agent/models.json` (census: 8 providers / 41 models / all `[text,image]`)
- `~/.omo/agent/logs/config-reload.log` (01:42Z sequence; suppression count 0)
- `~/.omo/agent/projects/omo-e4c5b6acfafe/senpi-task/children/st_01a262cb/sessions/st_01a262cb/2026-12-11T01-50-32.237Z_*.jsonl` (inactive error verbatim)
- `~/projects/omo-harness-config/validate-omo-config.py` (rerun: PASS, exit 0)

## Exact evidence gaps

- Orchestrator activity-export counts and "403 upstream" detail:
  referenced artifacts not re-derived (non-load-bearing; see NOTE-3/4).
- Worker authenticated `GET /models` result: not rerun (no credential
  probe in read-only scope); triangulated via catalog + screenshots.
- Peer thread 79b464ec's session model: still UNKNOWN (no record
  located) — mechanism is model-independent, so this gap does not
  affect the verdict; worker's own-session repro covers the symptom.

## Verdict block

```json
{
  "verdict": "APPROVE",
  "failure_class": null,
  "evidence": [
    "binary strings: syncToolActivation gate verbatim (enabled && model!==undefined && !input.includes(image) && resolveVisionModel!==undefined), fires session_start/model_select",
    "binary strings: getLookAtSettings enabled merge project?.enabled ?? global?.enabled ?? true; loadLookAtChain override ?? settings ?? DEFAULT_LOOK_AT_CHAIN (verbatim list)",
    "screenshots _133012/_133035 viewed: spark-1.3, ember-1.1-free, claude-haiku-5-5 all ENABLED (blue)",
    "live catalog census: 8 providers, 41/41 models [text,image], 0 text-only; all 3 chain ids present",
    "worker session st_01a262cb log contains exact 'registered but inactive' error + lookat-red.png refs",
    "config-reload.log: change_detected 01:42:11Z, reload_deferred, reload_completed 01:42:28Z; routine_settings_change_suppressed count=0",
    "md5 live settings == repo settings (25ccac85...); parsed lookAt.enabled=true; validator rerun PASS exit 0",
    "git show a1609ac: single-key diff only; branch main...forge/main not ahead (pushed)"
  ],
  "repro": [
    "strings -a ~/.omo/binary-runtime/5.1.101/omo | grep -E 'syncToolActivation|shouldBeActive|loadLookAt|resolveVisionModel|DEFAULT_LOOK_AT_CHAIN'",
    "python3 census of ~/.omo/agent/models.json providers->models input coding",
    "grep 'registered but inactive' in st_01a262cb session jsonl",
    "grep 2026-12-11T01:42 + count routine_settings_change_suppressed in ~/.omo/agent/logs/config-reload.log",
    "python3 ~/projects/omo-harness-config/validate-omo-config.py -> PASS"
  ],
  "confidence": 0.93
}
```

Reconciliation verdict: both docs agree on mechanism; worker doc is
evidentiary stronger (live repro + reload-log forensics, both verified),
orchestrator doc is accurate on binary behavior and Console state, and
its pin is the only scope difference — disclosed behavior-neutral,
correctly applied. Neither doc invents binary behavior on any
load-bearing claim.
