# Senpi lane health proof vs Desktop ground truth

- Generated: 2026-12-11T02:06:48Z (probe window 2026-12-11T02:02:56Z–2026-12-11T02:06:48Z)
- Scope: read-only probes only. No edits, no restarts, no config writes. No keys printed (no key values in this file). No Desktop export fact bodies read — only file metadata, top-level keys, and item counts.
- Sources read: `~/.omo/omo.jsonc` (11462 bytes, mtime 2026-12-11T01:00:32Z), `~/.omo/agent/models.json` (21840 bytes, mtime 2026-12-11T01:49:40Z), `~/.omo/agent/settings.json` (759 bytes, mtime 2026-12-11T01:59:16Z), `~/.omo/agent/logs/fallback.log`, `~/.omo/agent/logs/session.log`.
- Ground truth enabled set (Chair botspace Console screenshots 2026-12-10, per task): beam-contributor, claude-haiku-5-5, deepseek-v4.1-flash, hy4-flash, iceman-contributor-free, mimo-v2.6-flash, muse-ember-1.1-free, muse-spark-1.3-contributor, subq-savant-1.4-free (+ New models toggle ON). OFF includes gpt-6-luna, minimax family, pro variants, qwens, text-embedding-3-small (botspace).

## Summary (PASS/FAIL per row)

| # | Row | Verdict | Evidence time (UTC) |
|---|-----|---------|---------------------|
| 0 | Desktop ground-truth exports present, 1000 items each | PASS | 2026-12-11T02:06:34Z |
| 1 | Validator rerun | PASS | 2026-12-11T02:02:56Z |
| 2 | Child probe `--list-models` rc + stderr | PASS | 2026-12-11T02:03Z (filtered rerun) |
| 3 | Botspace catalog entries ALL within enabled set | FAIL | 2026-12-11T02:04Z |
| 4 | Enabled models ALL cataloged (botspace) | PASS | 2026-12-11T02:04Z |
| 5 | gpt-6-luna cataloged-but-OFF (flag) | FAIL (flagged) | 2026-12-11T02:04Z |
| 6 | Chains `[native]` refs resolve (0 dangling) | PASS | 2026-12-11T02:04Z–02:05Z |
| 7 | Chains `[opencode]` refs resolve (0 dangling) | PASS | 2026-12-11T02:04Z–02:05Z |
| 8 | Post-flip `fallback.log` validation_warning count + last ts | FAIL* | 2026-12-11T02:05Z–02:06Z |
| 9 | Post-flip `session.log` reasoning_details count since 2026-12-11T01:42Z (flip a765e81) | FAIL | 2026-12-11T02:06:34Z snapshot |
| 10 | Savant tool_choice lines still occurring? | PASS (none since flip) | 2026-12-11T02:06:34Z |
| 11 | lookAt chain subset of enabled set | PASS | 2026-12-11T02:04Z |

\* Row 8 detail below: 1 warning falls after the task-stated 01:42:00Z threshold (at 01:42:11Z) but 0 after the a765e81 committer timestamp (2026-12-11T01:49:49Z). Both counts are given so either threshold reading is checkable.

## Row 0 — Desktop ground-truth exports — PASS — 2026-12-11T02:06:34Z

- `~/Desktop/botspace.json`: 1904611 bytes, mtime 2026-12-10T19:15:03Z, top-level keys [items, truncated, until], `items_len=1000`, `truncated=true`.
- `~/Desktop/default.json`: 1754093 bytes, mtime 2026-12-10T19:14:49Z, top-level keys [items, truncated, until], `items_len=1000`, `truncated=true`.
- Only metadata/counts were read; no item bodies were printed or relied on. The enabled set above is taken from the task's Chair-screenshot ground truth.

## Row 1 — Validator rerun verbatim — PASS — 2026-12-11T02:02:56Z

Command: `python3 ~/projects/omo-harness-config/validate-omo-config.py`

Verbatim stdout:

```
PASS: all config checks green
```

Exit code: `VALIDATOR_RC=0` (rc printed by the invoking shell wrapper immediately after the validator line).

## Row 2 — Child probe (`--list-models`) rc + stderr — PASS — 2026-12-11T02:03Z

Command (cwd `/home/mark/omo`):

```
/home/mark/.omo/binary-runtime/5.1.101/omo --no-extensions --no-skills --no-prompt-templates --no-context-files --list-models
```

- rc: `0`
- stderr: empty — `STDERR_LEN 0`, `STDERR_REPR ''`
- stdout lines: `2046`
- Method note: first direct run completed but its stdout was truncated by the tool harness; the rc/stderr figures above are from a filtered rerun using python subprocess capture with identical argv and cwd, printing only rc, stderr length/repr, line count, and botspace/gpt-6-luna lines. A later grep cross-check (`2>/dev/null`, providers opencode*/opencode-go*/opencode-botspace*) at 2026-12-11T02:05Z returned the same botspace-go set as `models.json` (row 3).
- Probe botspace-go lines (verbatim provider/model pairs):
  - `opencode-go-botspace beam-contributor`
  - `opencode-go-botspace claude-haiku-5-5`
  - `opencode-go-botspace deepseek-v4.1-flash`
  - `opencode-go-botspace gpt-6-luna`
  - `opencode-go-botspace hy4-flash`
  - `opencode-go-botspace iceman-contributor-free`
  - `opencode-go-botspace mimo-v2.6-flash`
  - `opencode-go-botspace muse-ember-1.1-free`
  - `opencode-go-botspace muse-spark-1.3-contributor`
  - `opencode-go-botspace subq-savant-1.4-free`

## Row 3 — Botspace catalog entries ALL within enabled set? — FAIL — 2026-12-11T02:04Z

Provider inspected: `opencode-go-botspace` in `~/.omo/agent/models.json` (baseUrl host `opencode.ai`, api `openai-completions`; no key values printed). Catalog entries (10, in file order):

iceman-contributor-free, beam-contributor, hy4-flash, subq-savant-1.4-free, **gpt-6-luna**, claude-haiku-5-5, deepseek-v4.1-flash, mimo-v2.6-flash, muse-ember-1.1-free, muse-spark-1.3-contributor

- Within enabled set: 9/10.
- Outside enabled set: `gpt-6-luna` (1 entry) → strict "ALL within" = **FAIL**.
- The probe `--list-models` output (row 2) shows the identical 10-entry botspace-go set, so catalog and live listing agree.
- Transparency note (distinct provider, not counted in this row's verdict): a separate provider named `opencode-botspace` exists in `models.json` with 5 ids — flint-v1.1-free, iceman-free, seaglass-alpha-free, subq-savant-1.4-free, tidepool-alpha-free. It is a different provider entry from `opencode-go-botspace`; the Console-enabled names match the go-botspace set (9/9, row 4).

## Row 4 — Enabled models ALL cataloged? — PASS — 2026-12-11T02:04Z

- Enabled set (9): beam-contributor, claude-haiku-5-5, deepseek-v4.1-flash, hy4-flash, iceman-contributor-free, mimo-v2.6-flash, muse-ember-1.1-free, muse-spark-1.3-contributor, subq-savant-1.4-free.
- Missing from `opencode-go-botspace` catalog: `(none)` — 9/9 cataloged in `models.json` and present in probe output (row 2). **PASS**.

## Row 5 — gpt-6-luna cataloged-but-OFF (flag) — FAIL (flagged) — 2026-12-11T02:04Z

- Ground truth: gpt-6-luna is OFF in the botspace Console enabled set.
- Yet cataloged in custom providers: `opencode-go-botspace` (row 3) and `opencode` (`GPT6LUNA_HIT opencode gpt-6-luna` in `models.json`).
- Probe confirms live listing: `opencode-go-botspace gpt-6-luna 1.1M ...` and `opencode gpt-6-luna 1.1M ...` (2026-12-11T02:03Z filtered rerun; also in 02:05Z cross-check).
- Verdict: **FAIL / flagged** — an OFF model remains cataloged under botspace (and under `opencode`). No chat chains reference it (rows 6–7 unique-ref lists contain no gpt-6-luna), so exposure is catalog-only as far as chain refs show.

## Row 6 — Chains `[native]` refs resolve — PASS — 2026-12-11T02:04Z–02:05Z

Source: `~/.omo/omo.jsonc` block `[native]` (keys: model_profile, categories, agents), parsed as JSONC.

- Total provider/model-like ref occurrences: 42. Unique refs (7):
  - opencode-go-botspace/claude-haiku-5-5
  - opencode-go-botspace/deepseek-v4.1-flash
  - opencode-go-botspace/hy4-flash
  - opencode-go-botspace/muse-ember-1.1-free
  - opencode-go-botspace/muse-spark-1.3-contributor
  - opencode-go-botspace/subq-savant-1.4-free
  - opencode/hy4-flash-free
- Dangling vs custom catalog (`models.json` providers): **0**.
- All 7 unique refs also appear in the `--list-models` probe output (02:05Z cross-check: botspace-go lines + `opencode hy4-flash-free`). **PASS — 0 dangling.**

## Row 7 — Chains `[opencode]` refs resolve — PASS — 2026-12-11T02:04Z–02:05Z

Source: `~/.omo/omo.jsonc` block `[opencode]` (keys: $schema, agents, categories), parsed as JSONC.

- Total provider/model-like ref occurrences: 68. Unique refs (10):
  - opencode-go-botspace/claude-haiku-5-5
  - opencode-go-botspace/deepseek-v4.1-flash
  - opencode-go-botspace/hy4-flash
  - opencode-go-botspace/iceman-contributor-free
  - opencode-go-botspace/muse-ember-1.1-free
  - opencode-go-botspace/muse-spark-1.3-contributor
  - opencode-go-botspace/subq-savant-1.4-free
  - opencode-go/iceman-contributor-free
  - opencode-go/muse-spark-1.3-contributor
  - opencode/hy4-flash-free
- Dangling vs custom catalog (`models.json` providers): **0**.
- All 10 unique refs also appear in the `--list-models` probe output (02:05Z cross-check). **PASS — 0 dangling.**
- Combined [native]+[opencode]: 110 ref occurrences, 0 dangling.

## Row 8 — Post-flip state: `fallback.log` validation_warning — FAIL* — 2026-12-11T02:05Z–02:06Z

Method: parsed JSON lines in `~/.omo/agent/logs/fallback.log` (625 lines at 2026-12-11T02:05:09Z meta check; log mtime 2026-12-11T01:59:54Z at that check), matched on `event == validation_warning`, compared on the `ts` field (not raw line text).

- Count (total): **14**
- First ts: `2026-12-10T22:44:39.929Z`
- Last ts: **`2026-12-11T01:42:11.244Z`**
- Distinct warning messages: 3 — muse-spark-1.3-contributor:medium unsupported (10×), muse-spark-1.3-contributor:high unsupported (3×), deepseek-v4.1-flash:medium unsupported (1×). Last warning (truncated): `Fallback chain entry "opencode-go-botspace/muse-spark-1.3-contributor:medium" uses thinking level "medium", which is unsupported by opencode-go-botspace/muse-spark-1.3-contributor.`
- Since task threshold `2026-12-11T01:42:00Z`: **1** (the 01:42:11Z line above).
- Since a765e81 committer timestamp `2026-12-11T01:49:49Z` (git -C ~/projects/omo-harness-config log -1 a765e81 → `a765e81af9ad1319ddbda48aa7ea5955fcf32128 2026-12-10T19:49:49-06:00 routing: botspace reasoning flips (discover review + effort probes; xhigh/max clamped to high)`): **0**, and no validation_warning after 01:42:11Z through the 02:06:34Z snapshot.
- Verdict: **FAIL*** at the task-stated 01:42Z threshold (one post-threshold warning), **PASS** on cessation after the commit timestamp. Headline count+last-ts as requested: **14 total, last 2026-12-11T01:42:11.244Z**.

## Row 9 — Post-flip state: `session.log` reasoning_details since 2026-12-11T01:42Z flip a765e81 — FAIL — 2026-12-11T02:06:34Z snapshot

Method: parsed JSON lines in `~/.omo/agent/logs/session.log` (3270 parsed lines at 02:05Z parse; 3269 `wc -l` at 02:05:09Z), matched raw line containing `reasoning_details`, compared on `ts` field. Threshold: `ts >= 2026-12-11T01:42:00Z`. Note: an earlier awk attempt compared whole lines (`$0 >= "2026-12-11T01:42"`) and inflated counts; it was discarded and replaced by this ts-field parse.

- Total reasoning_details lines: 145 (02:05Z parse). Before threshold: 132. First ever: `2026-12-09T19:19:57.040Z`.
- **Since 2026-12-11T01:42:00Z: 15** at the 2026-12-11T02:06:34Z snapshot (13 at the 02:05Z parse, last then 2026-12-11T02:01:42.439Z — the log is live and the count grew during probing; snapshot time is stated for reproducibility).
- Since-flip first ts: `2026-12-11T01:46:50.818Z`; since-flip last ts: `2026-12-11T02:06:34.564Z`.
- Since-flip models: `{subq-savant-1.4-free: 15}` — all of them. Providers: `{opencode-go-botspace: 15}`. Events: `{provider_error: 15}`.
- Last since-flip error (truncated): `400: {"type":"invalid_request_error","message":"messages[2].reasoning_details: cannot preserve this message field across protocols; stateful assistant history requires matching provider_metadata"}`
- Supplementary, since a765e81 committer ts `2026-12-11T01:49:49Z`: **13** (first 2026-12-11T01:53:06.139Z, last 2026-12-11T02:06:34.564Z, all subq-savant-1.4-free).
- Supplementary, `fallback.log` reasoning_details since 01:42:00Z: 1 (`cooldown_noted` at 2026-12-11T01:59:54.869Z; 79 total, first 2026-12-10T05:30:45.888Z).
- Verdict: **FAIL** — reasoning_details provider errors on savant via botspace are still occurring after the flip (both thresholds), as of the 02:06:34Z snapshot.

## Row 10 — Savant tool_choice lines still occurring? — PASS (none since flip) — 2026-12-11T02:06:34Z

Method: same ts-field parse as row 9, matched on raw line containing `tool_choice`; savant subset = line also contains `savant` (case-insensitive).

- `session.log` tool_choice total: 3. Since `2026-12-11T01:42:00Z`: **0**. Since `2026-12-11T01:49:49Z`: **0**.
- First: `2026-12-10T17:41:16.415Z`. Last: **`2026-12-11T01:05:11.694Z`** (before the flip), model `subq-savant-1.4-free`, provider `opencode-go-botspace`, error (truncated): `Upstream request failed: [model_rejected_request] Invalid value for 'tool_choice'.`
- Savant-and-tool_choice lines: session 3 total / 0 since flip; fallback 0 total / 0 since flip. `fallback.log` tool_choice total: 0.
- Verdict: **PASS** — answer to "still occurring?": **No** — zero tool_choice lines at/after the flip threshold in either log through the 02:06:34Z snapshot. (Contrast row 9: savant reasoning_details errors do continue.)

## Row 11 — lookAt chain subset of enabled set — PASS — 2026-12-11T02:04Z

Source: `~/.omo/agent/settings.json` (759 bytes), `lookAt` field:

```json
{"models":["opencode-go-botspace/muse-spark-1.3-contributor","opencode-go-botspace/muse-ember-1.1-free","opencode-go-botspace/claude-haiku-5-5"],"enabled":true}
```

- Chain length: 3, `enabled: true`.
- Model ids: muse-spark-1.3-contributor ✓ enabled, muse-ember-1.1-free ✓ enabled, claude-haiku-5-5 ✓ enabled. All three are also in the `opencode-go-botspace` catalog (row 3).
- Subset of enabled set: **3/3 → PASS**.
- Bonus (same file): `compaction.model` = `opencode-go-botspace/muse-ember-1.1-free`, also enabled/cataloged.

## Method / reproducibility notes

- JSONC files (`omo.jsonc`, `models.json`, `settings.json`) were parsed after stripping `//`/`/* */` comments outside strings and trailing commas; no config was written.
- Chain-ref census: every string value under `[native]` / `[opencode]` was classified provider/model-like iff it contains `/` with a provider-like first segment and no whitespace; resolution was checked against the `models.json` custom catalog (provider exists and model id listed) and cross-checked for presence in `--list-models` stdout.
- Log counts were computed by parsing each JSON line and comparing the `ts` field; whole-line string comparison counts from the discarded first awk attempt (which wrongly reported 145 reasoning_details "since flip" and 3 tool_choice "since flip") must not be used.
- `session.log` is live: reasoning_details since-flip count was 13 at the 02:05Z parse and 15 at 02:06:34Z. Re-runs after this file's timestamp may show higher counts; threshold, first/last ts, and model/provider breakdowns above pin the snapshot.
- Flip timestamps: task-stated threshold `2026-12-11T01:42Z` used for headline counts; commit a765e81 committer ts in `~/projects/omo-harness-config` is `2026-12-10T19:49:49-06:00` = `2026-12-11T01:49:49Z`. Both are reported wherever they change a count (rows 8–10).
