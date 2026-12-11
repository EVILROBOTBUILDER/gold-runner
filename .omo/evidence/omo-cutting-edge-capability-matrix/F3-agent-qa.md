# F3 Agent QA Report — OmO Cutting-Edge Capability Matrix

Date: 2026-12-11
Scope: read-only on config; report only. Artifacts under `.omo/evidence/omo-cutting-edge-capability-matrix/`.

## (a) Self-test probe

Command: `cd /home/mark/omo && python3 scripts/omo-capability-probe.py --selftest`

Literal output:
```
SELFTEST PASS: row schema valid; base64 PNGs decode; key scrubber removes fake sk- string
```
Result: PASS (exit 0, no error).

## (b) Fresh live probe

Command: `cd /home/mark/omo && python3 scripts/omo-capability-probe.py --provider opencode-go-botspace --model subq-savant-1.4-free --territory text --out /tmp/f3-qa`

Literal stdout (truncated by tool; full verdict written to file):
```
{
  "provider": "opencode-go-botspace",
  "model": "subq-savant-1.4-free",
  "territory": "text",
  "status": 200,
  "verdict": "pass",
  "latency_ms": 1302.0,
  "evidence": "reply text: 'PROBEOK-1'",
  ...
}
```

Verdict written to `/tmp/f3-qa/opencode-go-botspace__subq-savant-1.4-free__text.json`:
- status: 200
- verdict: pass
- latency_ms: 1302.0
- evidence: "reply text: 'PROBEOK-1'"
- usage: prompt_tokens 40, completion_tokens 51, total_tokens 91, reasoning_tokens 43, cost 0
- max_tokens: 4194304
- billing_source: go-plus

Verdict: PASS.

## (c) Reproduction check

Command: `cd /home/mark/omo && python3 /tmp/tmp.YjHvH964M1/merge-matrix.py .omo/evidence/omo-cutting-edge-capability-matrix/probe-log-after matrix-after-check`

Literal output:
```
{
  "rows": 271,
  "duplicates": 0,
  "models": 43,
  "corrections": 0
}
```

Comparison against `matrix-after.json`:
- model count: matrix-after = 43, matrix-after-check = 43 → equal
- same model set: True
- per-model mismatches: 0
- rows: matrix-after = 271, matrix-after-check = 271 → equal
- duplicates: matrix-after = 0, matrix-after-check = 0 → equal

Result: PASS (counts and per-model statuses equal).

## (d) Live-children proof state (from /tmp/tmp.YjHvH964M1/live-children.md)

Config: re-spread applied and live (reload_completed 22:17:53Z, check-live PASS). Prompt for every child: "Reply with exactly: CHILDOK".

| category | resolved model | fallback used | duration | result | verdict |
|---|---|---|---|---|---|
| quick | opencode-go-botspace/beam-contributor | none | 54.32s | CHILDOK | PASS |
| deep-low | opencode-go-botspace/subq-savant-1.4-free | none | 44.27s | CHILDOK | PASS |
| deep-high | opencode-go-botspace/subq-savant-1.4-free:high | none | - | host refused / queued (task host could not open child session; engine_refused; queued host_busy) | RESOLUTION RECORDED, EXECUTION HOST-BLOCKED |
| ultrabrain | opencode-go-botspace/subq-savant-1.4-free:max | none | 16.07s | "The task host could not open the child session." | RESOLUTION RECORDED, EXECUTION HOST-BLOCKED |
| writing | opencode-go-botspace/muse-ember-1.1-free:low | none | 43.35s | "The task host could not open the child session." | RESOLUTION RECORDED, EXECUTION HOST-BLOCKED |
| visual-engineering | not attempted | - | - | task host wedged (host_busy: event loop not answering) | NOT RUN |

Proven categories (resolved + executed CHILDOK): quick, deep-low.
Host-blocked categories (resolution recorded, execution blocked by task-host fault): deep-high, ultrabrain, writing.
Not run: visual-engineering (host wedged).

Host fault note: the task host accepts connections but its event loop stops answering after one or two children; errored sessions leave a lease behind that this session cannot cancel. Every resolved model equals the category's live chain primary; zero fallbacks were used.

## Verdict

APPROVE
```