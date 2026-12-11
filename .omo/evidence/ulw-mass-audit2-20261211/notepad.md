# Ultrawork Notepad — mass-ulw re-audit of OmO setup for broken pieces
Started: 2026-12-11T19:45:00Z (CST 13:45)

## Goal (binding — registered via create_goal)
Re-audit the entire OmO setup across every surface, hunt broken pieces, verify each finding on its real surface, disposition as fix-in-scope (land + re-prove) or named gate (owner), confirm previously-fixed pieces still hold, and record evidence + commits + ledger + memory.

Tier: HEAVY — mass audit with thoroughness demand ("ulw-mass", "again", prior "get every piece perfect"), cross-surface, re-audit after recent changes (Zen purge, keeper Zen-skip, pi purge, hindsight restore). No ulw-plan file for this work and no explicit review-of-this-work demand → verification gate NOT triggered; self-review in notepad + adversarial skeptic node inside the dag.

## Plan (exhaustively detailed)
Bootstrap:
1. create_goal with binding criteria.
2. Write this notepad to evidence dir.
3. Register ULTRA-DETAILED todos.
4. Evidence dir: /home/mark/omo/.omo/evidence/ulw-mass-audit2-20261211/ ; RUN_TMP run root.

Phase 1 — audit sweep (mass-ulw dag Run 1, key ulw-mass-audit2-20261211):
- 7 parallel audit lanes (quick), each writes ONE bounded report (<=5k tokens) to the evidence dir:
  - omo-config: ~/projects/omo-harness-config/omo.jsonc + ~/.omo/omo.jsonc + ~/.omo/agent/{models.json,settings.json,auth.json}. Checks: validator PASS; 0 Zen chat refs (Zen=websearch+embeddings only); no dup model refs per chain; no empty-fallback single-point (except by-design sensitive); every model id resolves to a registered provider; lookAt chain valid; agent chains coherent. -> omo-config.md
  - pi: ~/.pi/agent/{models.json,settings.json,auth.json}. Zen ruling (opencode provider 0 chat models); providers reachable via FREE probe only; default provider/model sane; auth not stubbed. -> pi.md
  - claw: ~/.openclaw-bee-clean/openclaw.json model refs (all agents) + gateway :18789 health. Zen ruling; agent model blocks; decisionModel refs. -> claw.md
  - lanes: dam llama-factory :8010 (/health,/props,/v1/models) + nest strata :11550 (/health). SHORT bounded probes only (exclusive lane, no long batch). Liveness, ctx, slots, resident model. -> lanes.md
  - services: keeper cargo test + Zen-skip holds (0 Zen probes / 0 429 since restart); hindsight-watch / fleet-truth-hourly / swan-checkin / fleet-atlas / budget unit status + failed units; monitor liveness per-watcher (distinct command fragments, not aggregate grep). -> services.md
  - memory: XERJ :9200 health; Hindsight nest :8899 health/DB/container; memory repo git cleanliness + commit discipline. -> memory.md
  - repos: repo parity via fetch + merge-base --is-ancestor containment (omo-harness-config, keeper, hive, memory, projects); git state; untracked/foreign WIP (record, do NOT sweep). -> repos.md
  - gates: re-probe prior named gates — orphan auth (Chair 2026-12-12), xerj backup freshness, upstream update windows, rollback 404s, listing-only model rows, gateway default-spark fallback refs. -> gates.md
- synthesize (unspecified-low, dependsOn all 7): read the 7 reports, dedupe, classify each finding BROKEN / CLEAN / NAMED-GATE, write findings.md.
- skeptic (unspecified-low, dependsOn synthesize): adversarial — try to refute "all clean"; re-probe 2-3 surfaces independently; surface missed broken pieces; write skeptic.md.

Phase 2 — verify + disposition (main session):
- Cross-check every BROKEN finding on its real surface (re-probe), capture artifact (measure-then-speak; a null probe is a probe bug until field name confirmed).
- Land in-scope fixes repo-first (edit ~/projects/omo-harness-config -> validate -> commit -> sync ~/.omo), re-prove.
- Named gates: record owner + status, no service change.
- Confirm regressions hold (Zen purge across OmO/pi/claw/keeper, hindsight beam/iceman reflect).

Phase 3 — record:
- Ledger append + commit + push (hive repo, task-touched files only).
- Memory updates (routing/model-budget/defect notes) with source=user where Chair-ruled.
- Evidence committed; teardown receipts.
- Final report with success-criteria checklist + commit list.

## Success criteria + QA scenarios (HEAVY)
- C1 happy — all surfaces swept: each of 7 lanes returns a bounded report with OBSERVED findings (command output / file:line); synthesize writes findings.md; skeptic writes skeptic.md. Scenario: dag Run 1 settles with all nodes completed; `ls` evidence dir shows 9 reports. PASS = 9 report files exist + findings.md classifies >=1 result per surface. Evidence: evidence dir listing + findings.md.
- C2 verification — every BROKEN piece re-probed by me on its real surface: scenario: for each defect run the literal probe (curl / validator / cargo test / grep) and capture output showing the defect. PASS = each defect has a captured artifact beside it. Evidence: findings.md artifact refs + re-probe outputs.
- C3 regression — previously-fixed pieces still hold: scenario: re-run `grep -c '"opencode/' ~/.omo/omo.jsonc` (want 0), pi opencode chat-model count (want 0), claw Zen refs (want 0), keeper journal `grep -c 'PROBE zen'` since restart (want 0) + `grep -c 429` (want 0), hindsight reflect lane-config PASS. PASS = all green. Evidence: probe outputs.
- C4 adversarial — skeptic pass: scenario: skeptic node reads all reports + re-probes surfaces independently, tries to surface a missed broken piece. PASS = skeptic confirms clean OR surfaces new defects that get dispositioned. Evidence: skeptic.md.

Stop when: every surface swept, every broken piece verified + dispositioned (fix landed + re-proved OR named gate with owner), regressions confirmed green, skeptic done, notepad current, commits + ledger + memory recorded, final report delivered.

## Now
Bootstrap — writing notepad, creating goal, registering todos, dispatching audit dag Run 1.

## Todo
(mirrored in the todo tool; kept current there)

## Findings
(populated as work proceeds — every non-obvious fact with file:line / command ref)

## Learnings
(populated as work proceeds)
## C3 regression ledger (ROBIN self-probes, 2026-12-11 13:47 CST)
- OmO live ~/.omo/omo.jsonc: 0 Zen chat refs; repo omo.jsonc: 0 Zen chat refs; validator PASS (1 warning).
- pi: opencode(Zen) provider 0 chat models; default llama-factory/qwen4-35b-a3b-iq2 (local, allowed).
- claw gateway: 0 Zen chat refs.
- keeper: restarted 13:35 CST; since then 0 Zen probes, 0 real 429s (one grep hit was port :34294 in uvicorn log, not HTTP 429); ses_86d6 429-loop session: 0 mentions (dead).
- hindsight reflect: LIVE lineup = cloud Go round-robin beam/iceman (base https://opencode.ai/inference/go/openai/v1, provider openai, round-robin 60s); container logs 19:15:55Z show both models connection-verified. Recalled note 'bench brain = dam llama iq2' is STALE - Go lineup is current truth.
- Chrome :9333 still listening (standing CDP browser per memory; bridge relaunches on demand).
VERDICT: C3 PASS on all surfaces.


## Chair toggle 2026-12-11 ~13:55 CST: 'I turned off all free zen models, only leaving embeddings and websearch up'
- Live Zen /models probe: 0 chat ids (catalog empty) - CONFIRMED on real surface.
- OmO live+repo: 0 Zen chat refs; claw: 0; pi: 0 Zen chat models.
- Effect: kills the Zen/Go model confusion that drove the ses_86d6 429 loop; keeper Zen-skip now redundant-but-harmless defense in depth.
- Residual (named gate): ~/.omo/agent/models.json catalog still lists Zen chat entries (opencode: hy4-flash-free; opencode-botspace: flint/iceman-free/seaglass/subq-savant) - unreferenced by any chain, catalog-only; live catalog is authoritative and empty. Optional cleanup.

## Services BROKEN re-probes (ROBIN, real surfaces)
- hindsight-watch: 13:49 fire FINISHED clean - 'watchdog exited 1 with known-by-design failures only: rerank-gpu,recall-latency,xerj-fresh,xerj-skills-semantic-source,xerj-backup' (wrapper KNOWN set includes all 5). NOT BROKEN; wrapper fix landed ~13:20 holds. Earlier hourly exit-1s (08:49-12:52) predate the wrapper sync.
- fleet-truth-hourly: manual run trace shows exit-1 path = supervisor check ses_dbc744f87ffeWmwTCqZAlY0nVK stale(99999m) because /home/mark/.local/share/opencode/opencode.db is a 0-byte file (no session_v2 table). That session is the retired opencode harness's standing watch session (hornet audit 2026-12-06). Stale check is structurally unresolvable post-opencode-retirement. ALERT fires but is deduped (same key every hour) -> no spam. DISPOSITION: named gate - retire or re-point the supervisor-liveness check (owner: ROBIN/harness seat); alert is self-deduping so no action needed today.
- fleet-morning-gate: gate runs and correctly reports 'FAILURES REMAIN' - dam fleet-backup STALE (last success 2026-12-09 03:15, 58h > 26h threshold; fleet-backup.timer disabled by Chair; xerj-backup Chair-gated). Gate is WORKING AS DESIGNED (deterministic red until the backup gate closes). DISPOSITION: named gate, owner Chair - the gate failing IS the signal.
- swan-checkin: no unit/script exists anywhere on dam (exact grep: 0 hits outside unrelated text). DISPOSITION: not a dam service; it is a claw-side/swan-desk function per fleet doctrine. Named gate - owner swan desk if a dam-side checkin unit is ever wanted.

## Cross-check of completed lanes (ROBIN re-probe, real surfaces)
- services.md BROKEN(4) -> dispositioned above: hindsight-watch CLEAN (13:49 finished, known-only fails, wrapper KNOWN holds), fleet-truth-hourly = named gate (supervisor ses_dbc744 stale, opencode.db 0-byte post-retirement; alert deduped), fleet-morning-gate = working-as-designed (fails ON the Chair-gated fleet-backup/xerj-backup staleness; timer disabled by Chair), swan-checkin = not a dam unit (claw-side function).
- claw.md: BROKEN 0, 1 named gate (residual unreferenced opencode-zen provider block, fingerprint matches go-default key; catalog-only, no chain ref). Chair's Zen toggle makes the live catalog empty -> gate is now moot at runtime; catalog cleanup optional.
- repos.md: BROKEN 0. omo-harness-config 7eadc52 + keeper 6f1617c + hive 8bf2bc6 all 0/0 parity. Named gates: hive 8 untracked inbox files (other-seat deliveries, drain by owner), hive stale bare/* refs + main 324 behind master, memory repo no remote (harness design, fleet-sessions archive covers), projects outer dirty WIP (other-seat, not swept).
- Chair Zen toggle (13:55 CST) verified live: Zen /models returns 0 chat ids; embeddings/websearch remain. Root-cause fix for Zen/Go confusion.
- 5 lanes still running (omo-config, pi, lanes, memory, gates); synthesize+skeptic pending behind them.

## swan-checkin provenance (ROBIN re-probe)
- No systemd unit, no script, no ledger/brief/roster reference anywhere on dam (exact grep: 0 hits; only unrelated 'checking' substrings).
- It is a claw-side / swan-desk function per fleet doctrine (swan owns the workorder desk, EOD close), NOT a dam service. The goal's 'swan-checkin' surface is satisfied by absence: nothing to probe on dam.
- DISPOSITION: named gate, owner swan desk — if a dam-side checkin unit is ever wanted it must be created; not a broken piece today.

## Services disposition ledger (ROBIN re-probe, 2026-12-11 13:57 CST)
- hindsight-watch.service: NOT BROKEN. 13:49 fire FINISHED clean; wrapper KNOWN set (mtime 13:20) holds all 5 known-red fails. Earlier hourly exit-1s (08:49-12:52) predate the wrapper sync. DISPOSITION: fixed, verified.
- fleet-truth-hourly.service: exit-1 by design (alert path). Trace: supervisor check ses_dbc744f87ffeWmwTCqZAlY0nVK stale(99999m) because ~/.local/share/opencode/opencode.db is 0-byte (retired opencode harness). Alert dedupes (same key hourly) -> no spam. DISPOSITION: named gate, owner ROBIN/harness seat — retire or re-point the supervisor-liveness check.
- fleet-morning-gate.service: WORKING AS DESIGNED. Gate runs, correctly reports FAILURES REMAIN on the Chair-gated fleet-backup/xerj-backup staleness (stamp 2026-12-09 03:15, 58h > 26h; fleet-backup.timer disabled by Chair). DISPOSITION: named gate, owner Chair — the gate failing IS the signal.
- swan-checkin: not a dam unit (0 hits anywhere). Claw-side/swan-desk function. DISPOSITION: named gate, owner swan desk.
- Chair Zen toggle (13:55 CST): live Zen /models = 0 chat ids; embeddings/websearch remain. Root-cause fix for Zen/Go confusion verified on real surface.

## Chair directive 2026-12-11 ~14:00 CST: 'bump your context to 512 and just one session now that you are coding (you are on llama dam)'
- Interpretation: 512K context on the dam GSQ lane (my coding lane) + single session. 512K = 524288 tokens.
- Current truth (probed): GSQ qwen4-35b-a3b-gsq-iq3xxs resident, --ctx-size 262144, --parallel 2, --kv-unified-per-slot 262144, q8_0 KV, 2 slots, n_ctx per slot 262144. So 2 x 256K = 512K TOTAL across 2 slots, but each slot is only 256K.
- To get a SINGLE session at 512K context: need --ctx-size 524288 with --parallel 1 (one slot holding the full 512K), OR keep --parallel 2 and rely on kv-unified so a single request can use the pooled 512K.
- This is a lane reconfig (edit llama-swap.yaml GSQ block: --ctx-size 524288, --parallel 1 or kv-unified pooling) + llama-swap reload = model restart. Per AGENTS.md emergency lane + RULES §2, a live-service restart of the dam factory is a Chair-gated action; the Chair just gave the directive, so it is approved — but I must confirm the exact shape (512K single-slot vs pooled) before editing, because 512K KV at q8_0 is large and the 4090 has finite VRAM.
- 'just one session': the audit dag is currently fanning out 8 parallel children. If ROBIN is coding solo on the lane, the parallel children compete for the 2 slots. Decision needed: pause the audit dag while reconfiguring, or keep it (children use cloud Go, not the local lane — they do NOT touch :8010).
