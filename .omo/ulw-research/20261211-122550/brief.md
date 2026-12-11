# ULW-Research brief — OmO mainline, plugins, services, missing SDKs/tools

Session: 20261211-122550 · Started 2026-12-11T12:25:50-06:00 · Lead: ROBIN

## Analysis

Core question: What is the current OmO (oh-my-openagent / senpi) mainline, every plugin it ships,
every service our OmO Ultimate setup should be running, and which SDKs/tools are missing here?

Axes (orthogonal):

| id | axis | where | why |
|----|------|-------|-----|
| A1 | upstream mainline: latest release/version, changelog deltas, dist-tags | GitHub `code-yeongyu/oh-my-openagent`, npm registry, docs site | our install is 5.1.101; is that mainline? |
| A2 | plugin inventory: what ships in the runtime (`plugin/extensions`, `runtime`, `skills`, `skills-conditional`) and which we actually load | local tree + `omo doctor` | "all plugins in omo" |
| A3 | services: MCP servers, LSP daemons, websearch, embeddings bridge, relays, A2A/thread daemon, telemetry | `~/.omo/agent/mcp.json`, running processes, unit files, docs | "all services for our OmO Ultimate setup" |
| A4 | SDKs and tools: SDK roots (`dag`, `agent-toolkit-sdk`), report-tools scripts, CLI subcommands, required runtime deps | env, `plugin/runtime/*`, `plugin/scripts`, `omo --help` | "any missing sdks and tools" |
| A5 | gap analysis: our install vs a default/mainline install; OpenCode-era leftovers; fleet needs (Hermes, claws, XERJ, Hindsight) | compare A1–A4 against live state | answers "what is missing" |

Codebase relevant: yes (local install + our configs) · External: yes (upstream repo, npm, docs)
Collection: browser+search · Verification likely: yes (run `omo doctor`, `--version`, `--help`, list MCP) · X/social signal: no

Scale: 5 axes, 4 source territories (local tree, GitHub, npm, docs), target ~2,000-word HTML report with an inventory table.
Precision demand: high — a wrong "missing" claim causes a needless install or a false gap; a wrong "present" claim hides a real gap.
Lifecycle: single research team + skeptic debate round(s); no separate refinement team (ordinary stakes, one domain).

Debate need: contested claims are (a) whether 5.1.101 is mainline, (b) which plugin entries are actually loaded vs present, (c) which services are "required" vs optional, (d) whether a gap is real or already covered elsewhere.

## Deliverable

lane: no-format (self-authored HTML report) · state: new
formats: html (+ md source) · destination: chat + `$SESSION_DIR`
audience: the Chair (operator of this fleet) · length: ~2,000 words, dense, tabular
template: none pointed at → clean analyst register
format description: one accent colour, neutral background, tables for inventory, inline citations `[S<n>]`
answered_by: default for all (no format question sent: the ask is an investigation for the operator, and the
report is written to disk and summarised in chat)

## Fidelity

as of: latest at run start, 2026-12-11 (answered_by: default)
meaning check: on (answered_by: default)
source floor: standard (answered_by: default)
derived numbers: allowed, labelled DERIVED (answered_by: default)
languages: report en; sources en; quotes original (answered_by: default)
identifier classes: version strings, package names, plugin/skill names, commit ids (answered_by: default)
fallback: block-quote (answered_by: default)
asked: none

## Expected truths seeding intent-diff

- IT1: our runtime reports a version and that version is or is not the latest published release.
- IT2: every entry under `plugin/extensions` and `plugin/skills` is accounted for (loaded, conditional, or inert).
- IT3: every service our setup depends on (MCP, LSP, websearch, embeddings, relay, thread daemon) has a live
  probe with a status, not just a config line.
- IT4: each SDK root the skills reference exists on disk and is importable.
- IT5: every "missing" item in the final report names the evidence that it is absent, and every "present" item
  names the probe that shows it working.

## Team roster (8 members, mixed tiers)

| member | category | axis |
|---|---|---|
| mainline | deep-low | A1 upstream releases + npm dist-tags |
| plugins | deep-low | A2 plugin/skill inventory and what loads |
| services | deep-high | A3 services map with live probes |
| sdks | unspecified-low | A4 SDK roots, scripts, CLI surface |
| gapdiff | unspecified-high | A5 parity against a mainline install |
| skeptic-a | ultrabrain | attack evidence quality on mainline/plugins claims |
| skeptic-b | ultrabrain | attack the service/gap claims and independence |
| writer | writing | language pass on the final report |

Lanes (non-members): `explore` local-tree sweep, `librarian` upstream repo deep-dive, 2 web lanes with the
`browser` skill, 1 web lane for the MCP ecosystem.

## Deviations, declared

The scaling floor for a both-territory topic is 13 workers; this run fields 8 members + 4 lanes = 12.
Reason: the runtime's resident-child cap in this session is the binding constraint after a day of heavy
spawns (`engine_refused` observed repeatedly). Recorded here rather than silently.
