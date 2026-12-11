# Hermes (nest) lane config + monitor freshness — proof

- Host probed: `mark@192.168.1.100` (nest), read-only ssh (`cat`/`stat`/`curl` GET, in-memory python yaml parse). No edits, no restarts, no config writes.
- Nest probe time: `2026-12-10T20:05:10-06:00`
- Keys: never printed or copied off-host. Fingerprints are `sha256(key)[:12]` computed in-memory on nest; lengths only otherwise. No fact bodies from monitor outputs are quoted.
- Ground truth (Chair Desktop evidence, botspace Console ENABLED set, screenshots 2026-12-10): `beam-contributor`, `claude-haiku-5-5`, `deepseek-v4.1-flash`, `hy4-flash`, `iceman-contributor-free`, `mimo-v2.6-flash`, `muse-ember-1.1-free`, `muse-spark-1.3-contributor`, `subq-savant-1.4-free` (+ "New models" ON). Activity exports: `~/Desktop/botspace.json`, `~/Desktop/default.json` (1000 items each, per task brief).

## config.yaml primary + fallback

File: `~/.hermes/config.yaml` — size `137264`, mtime `2026-12-10 17:15:03.056448508 -0600`.

| Row | Value |
|---|---|
| `model.default` (primary) | `muse-ember-1.1-free` |
| `model.provider` | `custom` |
| `model.base_url` | `https://opencode.ai/inference/go/openai/v1` |
| Primary key fingerprint | len `51`, `sha256[:12]` = `69cc5578218d` |
| `fallback_providers:` top-level count | `1` (regex `^fallback_providers:`; `^fallback:` count `0`) |
| Fallback entries | `1` — single-instance block confirmed |
| Fallback `[0].provider` | `custom` |
| Fallback `[0].model` | `muse-spark-1.3-contributor` |
| Fallback `[0].base_url` | `https://opencode.ai/inference/go/v1` |
| Fallback `[0].key_env` | `OPENCODE_GO_API_KEY` |
| Fallback key fingerprint (resolved from `~/.hermes/.env`, in-memory) | len `51`, `sha256[:12]` = `79e18703f240`, `same_as_primary=false` |

Ground-truth check: both primary (`muse-ember-1.1-free`) and fallback (`muse-spark-1.3-contributor`) are in the botspace ENABLED set above. Neither lane uses an OFF model (no gpt-6-luna, minimax family, pro variants, or qwens).

## base_url spelling verdict — GET /models (codes only)

Probed on nest with the **primary** key held in-memory only (`Authorization: Bearer …`, no body retained/printed):

| URL | Code |
|---|---|
| `https://opencode.ai/inference/go/openai/v1/models` | `200` |
| `https://opencode.ai/inference/go/v1/models` | `200` |

Verdict: **both spellings serve `GET /models` (200) with the primary key** — the `openai/v1` vs `v1` spelling difference is not decisive at the `/models` endpoint. Config asymmetry is therefore not a breakage at this probe level: primary uses `…/go/openai/v1`, fallback uses `…/go/v1`, and both bases answer 200 on `/models` under the primary key. (Scope note: the fallback key itself was not used for these two probes, per task spec.)

## Hindsight monitor freshness (30-min cadence)

| File | Size | mtime (nest local, `-0600`) |
|---|---|---|
| `~/.hermes/output/hindsight-monitor-latest.md` | `12936` | `2026-12-10 19:59:25.169653778 -0600` |
| `~/.hermes/output/hindsight-monitor.log` | `88605` | `2026-12-10 19:59:25.175718189 -0600` |
| `~/.hermes/hindsight-monitor-wrapper.sh` | `4734` | `2026-12-10 19:25:03.171662354 -0600` |

- Wrapper: **present**, executable (`-rwxr-xr-x`). Its header contract (script-owned writes, always rewrites `hindsight-monitor-latest.md` and appends `hindsight-monitor.log`) matches the output paths above (`OUTDIR=~/.hermes/output`).
- Freshness at probe time `2026-12-10T20:05:10-06:00`: latest.md and log were both written `19:59:25`, i.e. age ≈ `345s` (~5m45s) — **fresh, well within the 30-min cadence**; next cycle expected ≈ `20:29`. Both files advanced together (identical mtime second), consistent with the wrapper writing both per cycle.

## SOUL.md model lines vs config

File: `~/.hermes/SOUL.md` — size `5911`, mtime `2026-12-10 15:36:01.659013816 -0600`.

- **Consistent (header, line 4):** "Your model is Muse Ember 1.1 Free on the botspace cloud lane, with Muse Spark contributor as fallback (Chair 2026-12-10, like the claws)." — matches `config.yaml` primary `muse-ember-1.1-free` + fallback `muse-spark-1.3-contributor`.
- **Stale/conflicting (2026-12-09 body sections, still in file):**
  - Research lane section (~line 79): "It has ONE cloud lane: muse-spark-1.3-contributor … Local Strata remains primary for all service/truth/sensitive work; cloud is for research breadth and overflow only."
  - Filed-copy note (line 104): "Model endpoint: local Strata only (`custom` provider, 127.0.0.1:11550/v1)."
  - Cloud fallback guardrail: fallback lane "engages automatically when the local Strata lane fails."
- Verdict: SOUL.md **header matches config**; the older body doctrine (Strata-primary, spark-only cloud) **conflicts with the current cloud-primary config** and reads as not yet rewritten after the 2026-12-10 ember-default change. Flagged only — this task was read-only, so no SOUL.md edit was made.

## Summary

- Primary lane: `muse-ember-1.1-free` @ `https://opencode.ai/inference/go/openai/v1`, key fp `69cc5578218d` (len 51).
- Fallback: single-instance block, `muse-spark-1.3-contributor` @ `https://opencode.ai/inference/go/v1`, `key_env=OPENCODE_GO_API_KEY`, fp `79e18703f240` (len 51, distinct from primary).
- `/models` verdict: both base spellings `200` under primary key.
- Monitor: wrapper present; latest.md + log both mtime `2026-12-10 19:59:25 -0600`, age ~5m45s at probe — fresh vs 30-min cadence.
- SOUL.md: line 4 matches config; 2026-12-09 Strata-primary sections are stale vs config (documented conflict, no edit per read-only scope).
