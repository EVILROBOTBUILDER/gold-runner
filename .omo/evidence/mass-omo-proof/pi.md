# pi (dam) lane health — post-fix proof

- Host / seat: dam, pi (`/home/mark/bin/pi`, version `1.8.0`)
- Probe window (UTC): 2026-12-11T02:02:59Z (file read) · 2026-12-11T02:03:29Z (loader) · 2026-12-11T02:04:02Z (snapshot compare)
- Method: READ-ONLY. Read `~/.pi/agent/models.json` + `~/.pi/agent/settings.json`, ran loader probe `pi --list-models`. No edits, no restarts, no config writes. Keys: lengths only, never values. Desktop activity exports: counts/metadata only, no fact bodies read into this file.
- Ground truth (Chair Desktop evidence, Console screenshots 2026-12-10): botspace ENABLED = `beam-contributor`, `claude-haiku-5-5`, `deepseek-v4.1-flash`, `hy4-flash`, `iceman-contributor-free`, `mimo-v2.6-flash`, `muse-ember-1.1-free`, `muse-spark-1.3-contributor`, `subq-savant-1.4-free` (+ "New models" toggle ON). OFF incl. `gpt-6-luna`, minimax family, pro variants, qwens, `text-embedding-3-small` (botspace).
- Activity exports present: `~/Desktop/botspace.json` (items=1000, truncated=true), `~/Desktop/default.json` (items=1000, truncated=true). Bodies not reproduced here.
- Snapshot: `~/.omo/ulw-runs/omo-hindsight-BlDTpH/account-models-sanitized.json` present (30 entries, mtime 2026-12-10T19:08:02Z).
- File mtimes: `models.json` 2026-12-11T01:44:35Z (9396 bytes, post-fix today) · `settings.json` 2026-12-09T18:15:33Z (205 bytes).

## Verdict rows

| # | Check | Result |
|---|-------|--------|
| 1 | Loader probe `pi --list-models` exit code | PASS — `exit_code: 0`, stdout 422 lines, stderr 0 lines (unpiped; see §1) |
| 2 | Providers present; `opencode-botspace` (zen) ABSENT? | PASS (literal) — no provider named `opencode-botspace` in file or loader; `opencode-go-botspace` present in both; zen rides bare `opencode` (see §2) |
| 3 | llama-factory `qwen4-35b-a3b-iq2` contextWindow == 131072 | PASS — file 131072; loader shows 131.1K (see §3) |
| 4 | llama-factory inkling input == [text, image] | PASS — file `["text","image"]`; loader images=yes (see §3) |
| 5 | Botspace catalog within Console ENABLED set | FAIL (1 outlier) — 9/10 in-set; `gpt-6-luna` present in file + loader botspace catalogs but OFF in Console (see §4) |
| 6 | defaultProvider / defaultModel from settings | `llama-factory` / `qwen4-35b-a3b-iq2` (see §5) |
| 7 | Remaining ctx/caps mismatches vs account snapshot | No numeric ctx/max/cost mismatches on mapped entries; remaining: `gpt-6-luna` workspace mismatch, modality collapses, loader-only providers, iq4xs anomaly (see §6–§7) |

Overall: loader healthy (rc 0, full catalog loads). Post-fix iq2/inkling rows pass. One Console-set violation remains in the botspace catalog (`gpt-6-luna`).

## §1 Loader probe (verbatim rc)

```
$ command -v pi; pi --version
/home/mark/bin/pi
1.8.0
exit_code: 0

$ pi --list-models        (unpiped, true rc)
exit_code: 0
stdout_lines: 422  stderr_lines: 0
```

- `pi --help` confirms the loader equivalent exists: `--list-models [search]  List available models (with optional fuzzy search)`; help exit code 0.
- Loader header: `provider  model  context  max-out  thinking  images`.
- Relevant loader rows (verbatim values):

```
llama-factory         inkling-2-mini-ud-q4xl                              262.1K   16.4K    no        yes
llama-factory         qwen4-35b-a3b-iq2                                   131.1K   16.4K    no        no
llama-factory         qwen4-35b-a3b-iq4xs                                 4.1K     16.4K    no        no
```

## §2 Providers present — file vs loader

File `~/.pi/agent/models.json` providers (5): `llama-factory`, `opencode`, `opencode-go-botspace`, `opencode-go-default`, `strata-nest`.

Loader `pi --list-models` providers (7): `llama-factory` (3), `opencode` (7), `opencode-go` (10), `opencode-go-botspace` (10), `opencode-go-default` (4), `openrouter` (386), `strata-nest` (1).

| Provider | In file | In loader | File count | Loader count | Delta |
|----------|---------|-----------|------------|--------------|-------|
| `llama-factory` | yes | yes | 3 | 3 | identical |
| `opencode` (zen) | yes | yes | 4 | 7 | loader adds `flint-v1.1-free`, `iceman-free`, `subq-savant-1.4-free` |
| `opencode-go` | **no** | yes | — | 10 | loader-only |
| `opencode-go-botspace` | yes | yes | 10 | 10 | identical ids |
| `opencode-go-default` | yes | yes | 4 | 4 | identical |
| `openrouter` | **no** | yes | — | 386 | loader-only |
| `strata-nest` | yes | yes | 1 | 1 | identical |
| `opencode-botspace` (zen-botspace) | **ABSENT** | **ABSENT** | — | — | no such provider in either surface |

- Answer to "(opencode-botspace zen ABSENT?)": literal provider `opencode-botspace` is ABSENT in both file and loader. Botspace chat rides `opencode-go-botspace`; Zen rides bare `opencode`. No merged zen-botspace provider exists.
- File-only vs loader: no file provider or file model is missing from the loader (`file_only=[]` for every shared provider). Loader-only surfaces are `opencode-go`, `openrouter`, and 3 extra `opencode` models. Settings declares extension `/home/mark/.local/share/opencode-console/cli/pi-extension.js` — correlation noted; injection mechanism itself was not probed (out of read-only scope).
- Policy flag (no action taken, read-only): `openrouter` appears at loader level (386 models) although absent from `models.json`. Chair doctrine on record: OpenRouter = tools-only, never chat routing. Presence in the loader catalog is not routing, but it is a surface to keep an eye on.
- Key fields (lengths only, all nonempty): `llama-factory.apiKey` len=22 · `opencode.apiKey` len=25 · `opencode-go-botspace.apiKey` len=26 · `opencode-go-default.apiKey` len=25 · `strata-nest.apiKey` len=20. No key values printed anywhere in this proof.

## §3 llama-factory rows (post-fix)

| Model (file) | contextWindow | input | maxTokens | reasoning | Loader row | Check |
|--------------|---------------|-------|-----------|-----------|------------|-------|
| `qwen4-35b-a3b-iq2` | **131072** | `["text"]` | 16384 | false | 131.1K / 16.4K / thinking no / images no | PASS: contextWindow == 131072 |
| `inkling-2-mini-ud-q4xl` | 262144 | **`["text","image"]`** | 16384 | false | 262.1K / 16.4K / thinking no / images yes | PASS: input == [text, image] exactly |
| `qwen4-35b-a3b-iq4xs` | 4096 | `["text"]` | 16384 | false | 4.1K / 16.4K / thinking no / images no | FLAG: contextWindow (4096) < maxTokens (16384) — internally inconsistent; measurement-only model, but caps row does not cohere |

Also present: `strata-nest` → `qwen4-35b-a3b-compact`, contextWindow 262144, input `["text"]`, maxTokens 16384 (loader count 1, identical to file).

## §4 Botspace catalog vs Console ENABLED set

File provider `opencode-go-botspace` and loader provider `opencode-go-botspace` carry identical 10 ids; loader bare `opencode-go` carries the same 10.

| Model id | In Console ENABLED set | In file `opencode-go-botspace` | In loader `opencode-go-botspace` | In loader `opencode-go` |
|----------|------------------------|----------------------------------|-------------------------------------|--------------------------|
| `beam-contributor` | yes | yes | yes | yes |
| `claude-haiku-5-5` | yes | yes | yes | yes |
| `deepseek-v4.1-flash` | yes | yes | yes | yes |
| `gpt-6-luna` | **NO (OFF)** | **yes** | **yes** | **yes** |
| `hy4-flash` | yes | yes | yes | yes |
| `iceman-contributor-free` | yes | yes | yes | yes |
| `mimo-v2.6-flash` | yes | yes | yes | yes |
| `muse-ember-1.1-free` | yes | yes | yes | yes |
| `muse-spark-1.3-contributor` | yes | yes | yes | yes |
| `subq-savant-1.4-free` | yes | yes | yes | yes |

- Result: 9/9 ENABLED models present (none missing); 1 out-of-set entry present (`gpt-6-luna`, ctx 1050000 / max 128000 / input [text,image] / cost in 0.1 out 0.5 in file). Catalog is therefore NOT fully within the enabled set.
- Not botspace violations (different provider/workspace, listed to prevent conflation): file `opencode-go-default` ids (`beam-contributor`, `iceman-contributor-free`, `muse-ember-1.1-free`, `subq-savant-1.4-free`) are all inside the enabled set; file `opencode` (zen) ids (`deepseek-v4.1-flash`, `gpt-6-luna`, `seaglass-alpha-free`, `tidepool-alpha-free`) include `gpt-6-luna`/`seaglass`/`tidepool` outside the botspace set — zen catalog, not botspace.

## §5 Settings defaults

From `~/.pi/agent/settings.json` (sanitized; only non-secret keys shown):

- `defaultProvider` = `llama-factory`
- `defaultModel` = `qwen4-35b-a3b-iq2`
- `extensions` = `["/home/mark/.local/share/opencode-console/cli/pi-extension.js"]`
- `lastChangelogVersion` = `1.8.0`

Default session target thus resolves to the post-fix iq2 row in §3.

## §6 Snapshot compare (ctx / caps)

Snapshot shape: 30 entries, fields `account` (default|botspace), `provider` (opencode-go|opencode), `type` (chat|transcription|decision|embedding|image), `id`, `context`, `output`, `input`, `input_cost`, `output_cost`. Mapping used: file `opencode-go-botspace` ↔ (botspace, opencode-go); file `opencode-go-default` ↔ (default, opencode-go); file `opencode` ↔ (default, opencode); chat type only.

Numeric result: **every mapped overlapping entry matches on context, output/maxTokens, and cost** — botspace-go 9/9, default-go 4/4, default-zen 4/4. Zero numeric ctx mismatches remain for mapped providers.

Per-model detail (botspace-go; default-go/default-zen identical pattern):

| Model | ctx | max/output | cost | Caps note |
|-------|-----|------------|------|-----------|
| `beam-contributor` | OK | OK | OK | input_ok |
| `claude-haiku-5-5` | OK | OK | OK | COLLAPSED: snapshot adds `application/pdf`; pi input=[text,image] |
| `deepseek-v4.1-flash` | OK | OK | OK | input_ok |
| `gpt-6-luna` | — | — | — | FILE_ONLY under botspace mapping: no (botspace, opencode-go) snapshot entry; snapshot carries it only as (default, opencode), ctx 1050000/output 128000/cost 0.1/0.5 — numerically identical to the file botspace row, wrong workspace vs both snapshot and Console |
| `hy4-flash` | OK | OK | OK | input_ok |
| `iceman-contributor-free` | OK | OK | OK | input_ok |
| `mimo-v2.6-flash` | OK | OK | OK | COLLAPSED: snapshot adds audio/* + video/* modalities; pi=[text,image] |
| `muse-ember-1.1-free` | OK | OK | OK | COLLAPSED: snapshot adds `video/mp4`, `application/pdf`; pi=[text,image] |
| `muse-spark-1.3-contributor` | OK | OK | OK | COLLAPSED: snapshot adds `video/mp4`, `application/pdf`, audio/*; pi=[text,image] |
| `subq-savant-1.4-free` | OK | OK | OK | COLLAPSED: snapshot adds `application/pdf`; pi=[text,image] |

Default-zen collapses: `gpt-6-luna` adds `application/pdf` in snapshot (pi=[text,image]); `deepseek-v4.1-flash`, `seaglass-alpha-free`, `tidepool-alpha-free` input_ok. Default-go collapses: `muse-ember-1.1-free`, `subq-savant-1.4-free` as above; others input_ok.

Caps reading: no false-negative image caps (no snapshot-image model is text-only in pi). "COLLAPSED" = pi's two-value schema [text,image] narrows snapshot's expanded modality lists (pdf/audio/video not representable); expected schema narrowing, recorded for completeness — not a ctx error.

Snapshot entries outside the mapped file providers (chat unless noted): botspace/opencode zen chat — `flint-v1.1-free`, `iceman-free`, `seaglass-alpha-free`, `subq-savant-1.4-free`, `tidepool-alpha-free` (of these, loader `opencode` does surface `flint-v1.1-free`, `iceman-free`, `subq-savant-1.4-free`, `seaglass-alpha-free`, `tidepool-alpha-free`); non-chat — botspace/opencode `jev-1.13-free` (decision), `gemini-nano-banana-3` (image); default/opencode `gpt-transcribe`, `grok-voice-transcribe-2.0` (transcription), `jev-1.13-free`, `jev-1.14` (decision), `text-embedding-3-small` (embedding), `gemini-nano-banana-3` (image). Absence from the chat `models.json` providers is type separation, not a chat-catalog mismatch. Note snapshot botspace-zen chat ids are NOT in botspace Console ENABLED set — snapshot and Console disagree there; per task ground truth, Console wins.

Thinking caps (loader-level, snapshot has no reasoning field → UNKNOWN vs snapshot): all file-defined models carry `reasoning=false` → loader thinking=no, including every `opencode-go-botspace` row. Loader-injected `opencode-go`/`opencode`/`openrouter` rows mostly show thinking=yes (exceptions in `opencode`: `deepseek-v4.1-flash`, `gpt-6-luna`, `seaglass-alpha-free`, `tidepool-alpha-free` = no). Same model ids therefore diverge between duplicate providers: e.g. `beam-contributor` thinking=no under `opencode-go-botspace` vs yes under `opencode-go`.

## §7 Remaining mismatches / flags (complete list)

1. **`gpt-6-luna` in botspace catalogs** — present in file `opencode-go-botspace`, loader `opencode-go-botspace`, and loader `opencode-go`; OFF in botspace Console ENABLED set; no (botspace, opencode-go) row in account snapshot. Only remaining enabled-set violation.
2. **`qwen4-35b-a3b-iq4xs` caps anomaly** — contextWindow 4096 < maxTokens 16384 (file and loader agree). No snapshot row exists for llama-factory models, so no snapshot compare possible; internal inconsistency flagged.
3. **Loader-only providers** — `opencode-go` (10) and `openrouter` (386) load despite being absent from `models.json`; loader `opencode` has 3 models beyond file. File catalog alone does not fully describe the live loader catalog.
4. **Duplicate-provider thinking divergence** — identical ids show thinking=no via file-defined providers vs thinking=yes via loader-injected providers (§6).
5. **Modality collapses** — snapshot pdf/audio/video modalities narrowed to pi [text,image] for haiku/mimo/ember/spark/subq/gpt-6-luna rows (§6). Schema narrowing, not numeric error; no image false-negatives.
6. **Snapshot-vs-Console divergence** — snapshot lists botspace-zen chat ids (`flint-v1.1-free`, `iceman-free`, `seaglass-alpha-free`, `tidepool-alpha-free`, extra `subq-savant-1.4-free`) outside the Console ENABLED set. Recorded; Console treated as ground truth per task.

No other ctx/caps mismatches found against the snapshot for mapped providers: context, output caps, and costs all match.

## Evidence pointers

- `~/.pi/agent/models.json` (9396 B, mtime 2026-12-11T01:44:35Z)
- `~/.pi/agent/settings.json` (205 B, mtime 2026-12-09T18:15:33Z)
- `~/.omo/ulw-runs/omo-hindsight-BlDTpH/account-models-sanitized.json` (10568 B, 30 entries, mtime 2026-12-10T19:08:02Z)
- Loader: `pi --list-models` rc 0, 422 stdout lines, 0 stderr lines (2026-12-11T02:03:29Z)
- Desktop exports (counts only): `botspace.json` items=1000 truncated=true · `default.json` items=1000 truncated=true
