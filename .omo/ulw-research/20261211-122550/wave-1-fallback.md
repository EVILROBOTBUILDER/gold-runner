# Wave 1 — admission result and fallback (2026-12-11T12:28Z)

`team_create` accepted the 8-member spec but the host admitted **zero usable members**: `gapdiff`,
`skeptic-a`, `skeptic-b`, `writer` returned `engine_refused` at ~32 s, and no member child process is
alive (`pgrep senpi` shows only the two rpc-host daemons). This is the documented admission wedge, not a
model or route failure.

Per the skill's failure-mode table (team creation fails → plain lanes/direct collection, with the reason
journaled), the run continues as **direct collection by the orchestrator**, which is also the only route
left once the resident-child budget is exhausted. The two skeptic passes and the writing proofread are
recorded as `not_run` with this reason unless a slot frees later in the run.
