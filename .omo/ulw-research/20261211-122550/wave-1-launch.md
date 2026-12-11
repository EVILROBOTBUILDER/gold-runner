# Wave 1 launch — 2026-12-11T12:26Z

Team ulw-research-omo-mainline created with 8 members across 5 axes + 2 skeptics + 1 writer.
Admission result: 4 of 8 admitted (mainline, plugins, services, sdks); gapdiff, skeptic-a, skeptic-b and
writer were refused by the host with engine_refused — the known admission wedge, not a model fault
(this session's resident-child budget is exhausted after a day of heavy spawns).

Deviation recorded: the planned 13-worker scaling floor was not reachable; the first wave runs at 4 members.
Recovery plan: let the admitted members return, then revive the refused ones one at a time with task_send
once slots free, per the documented wedge lever (cancel a resident child, spawn, resume it).
