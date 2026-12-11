# Claim graph — OmO mainline / plugins / services / SDKs

| claim_id | statement | risk tier | status | fact_ids | sources | counter-search | notes |
|---|---|---|---|---|---|---|---|
| C1 | Our runtime is omo 5.1.101 with engine senpi 2026.12.6 | normal | supported | `omo --version`; `package.json` | O1, O2 | n/a (direct command) | local ground truth |
| C2 | The upstream mainline release is **v5.1.106**, published 2026-12-11T11:09:46Z, so our install is **five patch releases behind** | high | supported | GitHub releases API | O3, O4 | looked for a newer tag: `releases/latest` returns v5.1.106; release list shows v5.1.101 dated 2026-12-06 | two independent reads of the same first-party API (latest + list) — single domain, first-party, exception recorded |
| C3 | The engine channel is also behind: npm `@code-yeongyu/senpi` latest = 2026.12.11, ours = 2026.12.6 | high | supported | npm dist-tags | O5, O1 | checked the omo package name too: `omo` dist-tag is `2.0.0`, a different package, so the engine package is the right anchor | local packaged version vs registry |
| C4 | 5.1.102–5.1.106 ship changes that touch us: `thread_send` receipt names (`new_turn`/`steer`/`follow_up`), removal of `gpt-5-nano`/`gpt-5-mini` fallbacks in favour of `gpt-6-luna`, PostHog single-sink CI check, extension freshness check | normal | supported | release body | O6 | none needed — first-party release note read verbatim | the gpt-5-nano item matters because our own catalog blacklists it |
| C5 | Our install passes its own doctor on the required surfaces: plugin manifest, extension, LSP daemon all PASS | normal | supported | `omo doctor` | O7 | ran doctor, not just the config read | |
| C6 | The config carries agents native does not have: doctor reports `sisyphus`/`hephaestus` unknown in the native agent set and advises routing through categories | high | supported | doctor INFO line | O7 | cross-checked against the agent list doctor printed | our `[opencode]` block is dead weight for a native-only install |
| C7 | 14 MCP servers are configured; 8 expose tools in this session (concat, context7, exa, postgres, rea, sequential-thinking, strata-mcp-nest, xerj); ssh, playwright, filesystem, git, opencode_console and hindsight-bench expose none | high | partial | session tool inventory | O8 | logs show filesystem/git/ssh writing entries, so "no tools" means "not admitted this session", not "broken" — recorded as partial | needs a per-server initialize probe to close |
| C8 | The plugin tree ships 28 skills, a conditional-skill set, one product extension (`plugin/extensions/omo.js`), a runtime with at least `dag` and `agent-toolkit-sdk` SDKs, and a per-skill `scripts/report-tools.mjs` toolchain | normal | supported | directory reads | O9 | | |
| C9 | Both SDK roots exist on disk with an `sdk.js` entrypoint | normal | supported | `ls` of the two roots | O10 | | import not exercised in this pass — see gap |
| C10 | A dead TUI process and a 2.1 GB shard host are the largest live consumers; 3 sessions are attached to one shard | normal | supported | doctor | O7 | | housekeeping, not a defect |

## verified-claims

- C2: upstream mainline is v5.1.106 (2026-12-11T11:09Z) and our 5.1.101 is five releases behind — first-party GitHub API, two endpoints agree.
- C3: engine channel behind — npm dist-tag 2026.12.11 vs packaged 2026.12.6.
- C6: config references agents the native harness does not implement.
- C1, C5, C8, C9, C10: local first-party observations (commands and directory reads).

## Unresolved / refuted annex

- C7 stays **partial**: the six servers with no exposed tools were not probed with a JSON-RPC initialize in this run (admission budget). Recorded as unproven rather than missing.
