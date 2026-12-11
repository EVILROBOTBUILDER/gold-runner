# Intent vs reality — OmO research run 2026-12-11

| intent_id | expected truth | observed reality | diff | violated invariant | intent source | observations | status | claims |
|---|---|---|---|---|---|---|---|---|
| IT1 | The install runs the current mainline release | runs 5.1.101; upstream latest is v5.1.106 (2026-12-11T11:09Z) | five patch releases behind, all published after our build date | "mainline" means the newest published release | user request: "omo mainline" | O1, O3, O4 | violated | C2 |
| IT2 | The engine channel tracks the packaged version | packaged engine 2026.12.6; npm latest 2026.12.11 | engine is five days behind its own channel | a shipped runtime should not lag its engine channel by five dates | user request ("mainline") | O1, O5 | violated | C3 |
| IT3 | Every plugin/skill in the tree is accounted for | 28 skills + conditional set + one product extension + runtime SDKs, all present on disk; doctor PASSes the manifest and extension | none — inventory complete at the directory level | an unaccounted plugin is a blind spot | user request ("all plugins in omo") | O7, O9, O10 | true | C8, C9 |
| IT4 | Every service the setup depends on has a live status | 14 MCP servers configured; 8 expose tools this session; 6 expose none and were not probed | status unknown for 6 servers | a config line is not a running service | user request ("all services") | O8 | unknown | C7 |
| IT5 | Config names only what the harness implements | doctor reports `sisyphus`/`hephaestus` (and the OpenCode-edition agent names) as unknown to the native agent set | dead config surface that the harness itself flags | config should not reference non-existent agents | user request ("all plugins/services"), doctor INFO | O7 | violated | C6 |
| IT6 | A complete install has every SDK its skills reference | both SDK roots exist with `sdk.js`; import not exercised in this run | presence proven, importability not | referenced ≠ runnable | user request ("any missing sdks") | O10 | unknown | C9 |
| IT7 | Housekeeping of live processes is sane | one dead TUI, one shard host at 2.1 GB RSS serving 3 sessions, 0 crashes | heavy but not broken | — | local probe | O7 | true | C10 |
