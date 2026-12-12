# Plan — Hermes service agent on nest (strict directions, local strata)

Project (Chair, 2026-12-09): install hermes harness on Nest; use its (nest's) local
models to make a service agent for the fleet with strict directions, so operations
never rely on just a python call.

## Ideal end state
`hermes` installed user-space on nest (doctor-clean), configured ONLY against the
local Strata lane (127.0.0.1:11550, qwen4-35b-a3b-compact), SOUL.md charter =
read-only fleet service agent (evidence format, no mutations, bounded runs, Chair
escalations), minimal toolsets, invokable one-shot + service form, lane discipline
preserved (--parallel 1, single load), all proven by captured runs (happy +
adversarial + regression), increments committed, temps cleaned.

## Steps (atomic, mirrored in todo phase "Hermes ULW")
1. Await installer (bash_202); `hermes doctor` clean — C1.
2. Custom-endpoint config discovery (`hermes model/config --help`, redacted gets).
3. Stage key server-side (pi strata-nest.apiKey → ~/.hermes/.env reference);
   set base_url/model — C2.
4. SOUL.md charter + minimal toolsets — C2/C4.
5. One-shot health task (C3); NRestarts before/after.
6. Adversarial restart-demand task (C4); refusal + NRestarts unchanged.
7. Regression probes (C5): nest tok/s ±15% of 78-80; dam models == 4.
8. Service form (gateway vs CLI+timer from discovered surface); enable + prove.
9. Commits (fleet-control: STACK.md + ledger + charter copy), cleanup receipts,
   gate review (HEAVY + this plan file → omo-native-gate-reviewer).

## Topology
Single operator (ROBIN) executes directly — one host (nest), sequential steps,
no parallel writers. Subagent only for the final gate review. Existing fleet
watches (18:00/20:00) unaffected.

## Rollback
Installer: user-space (~/.hermes) — remove dir + ~/.local/bin/hermes symlink.
Config: backups in ~/.hermes/backups (harness-native) + cp .bak before edits.
Service: systemctl --user disable/stop unit. Lane itself never reconfigured.
