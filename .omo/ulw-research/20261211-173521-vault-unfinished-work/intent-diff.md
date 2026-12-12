# Intent diff

| intent_id | expected truth | observed reality | diff | violated invariant | intent source | observations | status | claims |
|---|---|---|---|---|---|---|---|---|
| T1 | every repo dir is clean+pushed or has explainable dirty state | 16 repos non-clean (OBS-GITSTATE): 12 dirty, 5 with unpushed, 1 with stashes | VIOLATED (unfinished work exists) | chair expects vault clean | Chair ask 2026-12-11 | OBS-GITSTATE | violated | C-GITSTATE |
| T2 | no local commit missing from vault-forge | pending lane-forge parity sweep | unknown | parity invariant | Chair ask | (lane-forge st_01a2678a) | unknown | C-PARITY |
| T3 | open checkboxes in live docs have owner+next step | 69 files/477 open, 3 pending workorders, 16 stale (OBS-CENSUS) | VIOLATED | every open item owned | Chair ask | OBS-CENSUS | violated | C-CENSUS |
| T4 | boulder active_work_id matches open work | VIOLATED: active_work_id points at completed work; portrait-repair work untracked | stale pointer + missing active work | boulder consistency | ulw-execute | OBS-BOULDER | violated | C-BOULDER |
| T5 | WORKORDER-2026-12-11 items closed/owned | OPEN: 5 decision requests D1-D5 (Swan seat) + portrait-start repair (owner ROBIN, 15 cabinets) | VIOLATED | workorder closure | Chair/swan 2026-12-11 | OBS-WORKORDER | violated | C-WO |
