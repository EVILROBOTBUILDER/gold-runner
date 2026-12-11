# Gateway utility/subagent lane change — 2026-12-11

User directive: "whatever is being used on iq2 by the claws should be moved to the iq3".

Applied to `/home/mark/.openclaw-bee-clean/openclaw.json`:
- `agents.defaults.subagents.model`: `llama-factory-dam/qwen4-35b-a3b-iq2` -> `llama-factory-dam/qwen4-35b-a3b-gsq-iq3xxs`.
- `agents.defaults.utilityModel`: primary already GSQ; removed `llama-factory-dam/qwen4-35b-a3b-iq2` from fallbacks, leaving `opencode-go-default/muse-spark-1.3-contributor`.
- The iq2 model catalog entry remains available for measurement; it was not deleted.
- Gateway health was probed before/after: `{"ok":true,"status":"live"}`; no restart performed.
- Backup: `openclaw.json.bak-20261211-iq2-to-gsq`.
- Verification: JSON parse PASS; only two iq2 references remain, both in the provider catalog entry; gateway health 200.
