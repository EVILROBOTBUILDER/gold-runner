# C1 own-surface verification — 2026-12-11

These probes were run by the main session, not trusted from DAG node reports.

| Surface | Literal invocation | Observed | Verdict |
|---|---|---|---|
| omo config validator | cd /home/mark/projects/omo-harness-config && python3 validate-omo-config.py --check-live | PASS, 1 expected orphan-auth warning; live files byte-identical | PASS |
| usage keeper | cd /home/mark/projects/opencode-usage-keeper && cargo test | test result: ok. 17 passed; 0 failed | PASS |
| dam factory | ssh mark@192.168.1.110 curl :8010/health + /v1/models (Bearer local-factory-keyless) | health 200; models=5 incl gsq+iq2 | PASS |
| nest Strata | ssh mark@nest curl :11550/health | 200; model qwen4-35b-a3b-compact, ctx 262144, images false, loaded true | PASS |
| Hindsight | ssh mark@nest curl :8899/health | 200 | PASS |
| hermes timer | ssh mark@nest systemctl --user is-active hermes-health.timer | active | PASS |
| gateway | curl http://127.0.0.1:18789/health | {"ok":true,"status":"live"} | PASS |
| web | curl six jumex.org URLs with sha256 prefix | / /otl/ /otl3d/ /goldrunner/ 200 with expected hashes; two named rollback 404s GATED | PASS/GATED |
| git parity | omo-harness-config HEAD == forge/main | d14f439 pushed | PASS |

DAG baseline matrix: /home/mark/omo/.omo/evidence/mass-ulw-20261211/waves/baseline/baseline-matrix.md (corrected 11550=Strata, 8899=Hindsight; verified by re-reading after sdk.amend).
Config defects from baseline fixed and re-proved: /home/mark/omo/.omo/evidence/mass-ulw-20261211/fixes/omo-config-fix.md, commit d14f439.
Named gates: orphan auth inceptionlabs/typesafe Chair-gated per Swan S2; rollback 404s out-of-scope; endpoint liveness for unreferenced models GATED.
