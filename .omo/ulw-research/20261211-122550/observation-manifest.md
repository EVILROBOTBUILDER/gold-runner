# Observation manifest — OmO research run 2026-12-11

| id | source | layer | observer group | independence basis | observed_at | valid_at | artifact | anchor |
|---|---|---|---|---|---|---|---|---|
| O1 | `omo --version` (binary 5.1.101) | executed | local-install | command output | 2026-12-11T12:26Z | run start | `obs-local-version.txt` | `omo 5.1.101 (engine: senpi 2026.12.6; scheme nodef)` |
| O2 | `plugin/../package.json` | file read | local-install | on-disk manifest | 2026-12-11T12:26Z | run start | `obs-local-version.txt` | `name = omo`, `version = 5.1.101` |
| O3 | GitHub releases `latest` for `code-yeongyu/oh-my-openagent` | HTTP read | upstream-api | first-party API, endpoint A | 2026-12-11T12:27Z | 2026-12-11T11:09:46Z | `rel-latest.json` | `tag_name: v5.1.106`, `published_at: 2026-12-11T11:09:46Z` |
| O4 | GitHub releases list `?per_page=5` | HTTP read | upstream-api | first-party API, endpoint B | 2026-12-11T12:27Z | same | (same cell output) | `v5.1.106 2026-12-11`, `v5.1.101 2026-12-06` |
| O5 | npm registry dist-tags `@code-yeongyu/senpi` | HTTP read | upstream-registry | second domain (registry.npmjs.org) | 2026-12-11T12:27Z | run start | (cell output) | `{"latest":"2026.12.11"}` |
| O6 | release body v5.1.106 | HTTP read | upstream-api | first-party release note | 2026-12-11T12:28Z | 2026-12-11 | `obs-release-5.1.106.txt` | quotes: `thread_send … report delivery.kind as new_turn, steer or follow_up`; `no longer point at gpt-5-nano / gpt-5-mini` |
| O7 | `omo doctor` | executed | local-install | self-check | 2026-12-11T12:29Z | run start | `obs-doctor.txt` | `PASS plugin manifest`, `PASS extension`, `PASS lsp-daemon runtime`; `INFO … agent sisyphus: omo has no agent of that name` |
| O8 | session MCP tool inventory + `mcp.json` | file read + session surface | local-install | two reads (config vs exposed tools) | 2026-12-11T12:30Z | run start | `obs-mcp-inventory.txt` | `servers: 14`; exposed tools from 8 namespaces |
| O9 | `plugin/` tree listing | directory read | local-install | on-disk | 2026-12-11T12:26Z | run start | (cell output) | `extensions runtime scripts skills skills-conditional`; 28 skill dirs |
| O10 | SDK root listings | directory read | local-install | on-disk | 2026-12-11T12:31Z | run start | `obs-mcp-inventory.txt` | `dag/`: `library.js sdk.js`; `agent-toolkit-sdk/`: `sdk.js` |
| O11 | `plugin/CHANGELOG.md` head | file read | local-install | packaged changelog | 2026-12-11T12:26Z | 2026-12-06 | `obs-local-version.txt` | `## [2026.12.6] - 2026-12-06` |

## Contamination notes

- O3/O4 come from the same domain (github.com) and the same API; they corroborate each other but are **one
  source domain**. C2 is therefore a documented single-source exception: first-party release metadata is the
  correct primary source for "what is the latest release".
- O5 is a second domain (npmjs.org) and backs C3 independently of GitHub.
- O8's "no tools exposed" half is a session-surface observation, not a service probe: recorded as partial.
