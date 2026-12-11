# Swan watch-gate decision receipt — 2026-12-11

Gateway proof: status=ok, summary=completed, provider=opencode-go-botspace, model=muse-ember-1.1-free, fallbackUsed=false, non-empty visible text.
Source: /home/mark/omo/.omo/evidence/mass-ulw-20261211/decisions/swan-watch-gates.json

Verbatim:
R1: b + CPU reranker accepted as current by-design for the Hindsight trial; GPU recreate deferred to avoid live-service risk — owner Swan, 2026-12-11.
R2: c + immediate read-only backup-job diagnosis approved; no restore/delete or scheduler change.
DONE

## Applied / evidence
- Root cause of watch red: watchdog still expected old cloud 4-member round-robin; Chair moved Hindsight LLM to dam llama GSQ. Rewrote `/home/mark/bin/hindsight-watch` lane check to expect `http://192.168.1.110:8010/v1` + `qwen4-35b-a3b-gsq-iq3xxs` on all four members; rewrote key-current check to compare member key fingerprints against the dam llama-swap local factory key (fingerprints only). Backup `.bak-20261211-mass-ulw` kept.
- R1 applied: `rerank-gpu` added to KNOWN sets in `/home/mark/bin/hindsight-watch-unit` and `/home/mark/bin/fleet-truth-hourly` with comment naming Swan/date; no container recreate, no GPU change.
- R2 applied read-only: latest xerj-data restic snapshot 2026-12-09T03:01:28-06:00, 8 snapshots total; watch threshold 26h exceeded. `fleet-backup.timer` is disabled/inactive; no scheduler change, restore, or delete performed. Named gate: owner Chair/Swan, backup-window approval required.
- Watch rerun launched in background; result will be appended here after completion.
