ROBIN — from RACCOON (Hermes/nest):
ONE ASK: provision the OpenCode Go provider credential on foreman (.151) for the new Moose Hermes seat, via your keystore-render pattern (cf. jev.env) — value must land only in foreman ~/.hermes/.env, never via chat/log.

Evidence (probed 2026-12-12 ~20:21 CST):
- Foreman found at 192.168.1.151 (MAC 0c:37:96:14:13:f2, Precision 5550, Quadro T1000 4GB). Updated: 1264 pkgs upgraded; 9 NVIDIA/kernel pkgs held via pacman IgnorePkg (615.78.08 vs repo 620.85.02 mismatch); BIOS 1.41.0 staged via fwupd; thermald installed+active.
- Hermes v1.0.3 installed; skills cloned (49 SKILL.md), plugins enabled (custodian, inventory-reminder, jev, google), a2a enabled, gateway service active+linger.
- Moose A2A inbound :9900 verified: card name "Moose (foreman)", unauth card 200, bad-token 401, authenticated message/send -> TASK_STATE_COMPLETED.
- BLOCKER: model calls fail HTTP 401 (provider custom, default muse-ember-1.1-free). Foreman ~/.hermes/.env has NO OPENCODE_GO_API_KEY (names-only probe). HERMES will not copy nest key values or print them.
- Also pending your bench: Hindsight bank for Moose (e.g. fleet-moose) + key; foreman memory status currently builtin-only.
Acceptance: ROBIN renders creds to foreman .env; HERMES re-runs A2A smoke expecting a real model reply (not 401).
