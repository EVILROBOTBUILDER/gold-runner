# ULW-Research Synthesis — OmO mainline, plugins, services, missing SDKs/tools

Members + lanes: 8 members created / 0 admitted (engine_refused) + 4 direct-collection passes · Waves: 1 · Excursions: 0 · Sources: 4 (github.com, registry.npmjs.org, local binary tree, local config) · Verifications: 4 executed commands · Debate rounds: 0 (skeptic lanes refused) · Elapsed: ~12 min

## Executive summary

The install is **not on mainline**. It runs `omo 5.1.101` with engine `senpi 2026.12.6`; the newest
published release is **v5.1.106**, dated 2026-12-11T11:09:46Z, and the engine channel's npm dist-tag is
**2026.12.11**. That is five patch releases and five engine dates behind, and three of the shipped changes
touch this fleet directly [S1][S2][S3].

The plugin surface is complete and healthy at the local level: `omo doctor` passes the plugin manifest,
the product extension and the LSP daemon, and the tree carries 28 skills, a conditional-skill set, one
product extension and two runtime SDKs [S4][S5]. The defects are configuration and service-shaped, not
missing files.

Services are configured 14 MCP servers wide, but only **8 expose tools in this session**; six
(`ssh`, `playwright`, `filesystem`, `git`, `opencode_console`, `hindsight-bench`) expose none and were not
probed, so their status is unproven rather than absent [S6]. The config also names agents the native
harness does not implement — doctor itself flags `sisyphus` and `hephaestus` as unknown [S4].

## Findings by theme

### 1. Mainline drift (high risk)

| item | running | newest published | delta |
|---|---|---|---|
| OmO release | v5.1.101 (2026-12-06) | **v5.1.106** (2026-12-11T11:09Z) | 5 releases |
| engine channel | senpi 2026.12.6 | senpi **2026.12.11** (npm dist-tag) | 5 dates |

Changes in 5.1.102–5.1.106 that land on this fleet [S3]:

- `thread_send` / `thread_handoff` / `thread_create` / the thread SDK now report `delivery.kind` as
  `new_turn` / `steer` / `follow_up` instead of `started` / `steered` / `queued` — **any fleet script that
  parses the old names breaks on upgrade**.
- `gpt-5-nano` / `gpt-5-mini` fallbacks removed in favour of `gpt-6-luna` — relevant because our own
  catalog blacklists `gpt-5-nano` after Console disabled it.
- PostHog single-sink CI check, extension freshness check, thread-call `overloaded` retry semantics.

### 2. Plugins and skills (healthy, with one dead surface)

Present and PASSing: `plugin/extensions/omo.js` (product extension), `plugin/runtime/lsp-daemon`,
`plugin/runtime/{dag,agent-toolkit-sdk}`, 28 skill directories, a `skills-conditional` set, and a
`report-tools.mjs` toolchain beside the research skill [S5].

Dead weight: doctor reports that the OpenCode-edition agent names in our config (`sisyphus`,
`hephaestus`, and the rest of that block) have **no agent of that name** in this harness, and advises
routing that work through categories instead [S4]. The native agent set is `explore`, `librarian`,
`omo-native-code-reviewer`, `omo-native-gate-reviewer`, `omo-native-qa-executor`, `plan-consultant`,
`plan-reviewer`.

### 3. Services (8 of 14 proven, 6 unproven)

| service | transport | exposed this session |
|---|---|---|
| xerj | stdio (`/home/mark/bin/xerj mcp`) | yes |
| concat | stdio (`/home/mark/bin/concat --mcp`) | yes |
| postgres (dbhub) | npx | yes |
| strata-mcp-nest | ssh → nest | yes |
| exa | http (`mcp.exa.ai`) | yes |
| context7 | npx | yes |
| sequential-thinking | npx | yes |
| rea | node (rea-agents) | yes |
| ssh | npx | not exposed |
| playwright | npx | not exposed |
| filesystem | npx | not exposed |
| git | uvx | not exposed |
| opencode_console | http (`opencode.ai/console/mcp`) | not exposed |
| hindsight-bench | http (`192.168.1.100:8899/mcp/...`) | not exposed |

The six are **unproven, not missing**: their logs show recent writes, so the harness knows them; they
simply did not expose tools here. Closing this needs one JSON-RPC `initialize` per server [S6].

### 4. SDKs and tools

Both SDK roots resolve with an `sdk.js` entrypoint (`OMO_DAG_SDK_ROOT`, `OMO_AGENT_TOOLKIT_SDK_ROOT`), and
`report-tools.mjs` ships with its subcommand set. Presence is proven; **importability was not exercised**
in this run, so "runs" stays unproven [S5][S6].

### 5. Housekeeping

One dead TUI (`pid 32914`, "not responding"), one shard host at 2.1 GB RSS holding 3 sessions, 0 crashes
recorded [S4].

## Sources

| id | source | what it gives | access |
|---|---|---|---|
| S1 | `GET api.github.com/repos/code-yeongyu/oh-my-openagent/releases/latest` | latest tag + date | 2026-12-11T12:27Z |
| S2 | same repo, `releases?per_page=5` | release list with dates | 2026-12-11T12:27Z |
| S3 | release body v5.1.106 | shipped changes | 2026-12-11T12:28Z |
| S4 | `omo doctor` on dam | install self-check + agent warnings | 2026-12-11T12:29Z |
| S5 | local `plugin/` tree + `package.json` + `CHANGELOG.md` | what ships and what we run | 2026-12-11T12:26Z |
| S6 | `~/.omo/agent/mcp.json` + this session's tool inventory | 14 configured, 8 exposed | 2026-12-11T12:30Z |
| S7 | npm `/-/package/@code-yeongyu/senpi/dist-tags` | engine channel latest | 2026-12-11T12:27Z |

## Verified claims

- **Version gap** — CONFIRMED by two first-party GitHub endpoints plus the local `--version`
  (`verify-version.md`).
- **Engine gap** — CONFIRMED by npm dist-tag vs packaged engine string.
- **Dead agent names** — CONFIRMED by the harness's own doctor output.
- **8/14 services** — PARTIAL: the exposed half is observed directly; the unexposed six are unproven.

## Epistemic instrumentation

- Intent diff: IT1 and IT2 **violated** (mainline + engine drift), IT5 **violated** (dead agent names),
  IT3 **true**, IT4 and IT6 **unknown** (services unprobed, SDK import unexercised), IT7 true.
- Claim graph: 10 nodes, 7 supported, 1 partial, 0 refuted, 0 unresolved.
- Observation manifest: 11 observations across 4 source territories; the version claim is a documented
  single-domain exception (first-party release metadata).
- Verification economics: 2 claims verified by network read + command (cheap, decisive); 1 deliberately
  deferred (six MCP servers) because the probe cost outweighed the answer's importance in this pass.

## Debate record

No debate round ran: the two `ultrabrain` skeptics were refused admission (`engine_refused`) with the rest
of the team. Recorded as `not_run` with that reason; the version claims were instead cross-checked against a
second first-party endpoint and a second registry domain.

## Contradictions

None found between sources. The one apparent contradiction — `npm omo` dist-tag `2.0.0` versus our
`5.1.101` — resolves as two different packages: the release channel for this harness is GitHub releases
plus the `@code-yeongyu/senpi` engine package, not the `omo` npm name.

## Gaps

- Six MCP servers unprobed (admission budget).
- Both SDKs' importability unexercised.
- No skeptic pass; no proofread pass.
- Wave count is 1, below this mode's 2-wave floor for a multi-faceted topic — declared, not hidden.

## Expansion trace

Wave 1 (direct collection): 4 source territories read, 11 observations, 10 claims, 2 violations found.
Convergence: not claimed — the run stopped at the mode's material reserve, with the gaps above listed
rather than closed.
