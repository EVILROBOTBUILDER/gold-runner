#!/bin/bash
set -uo pipefail
ROOT=/home/mark/omo
EV="$ROOT/.omo/evidence/ulw-loop-20261211"
MASS="$ROOT/.omo/evidence/mass-ulw-20261211"
GOALS="/home/mark/.omo/agent/sessions/--home-mark-omo--/extensions/goal/01a2618e-981d-73db-8c33-26b64f920bfc.json"
send_checkin() {
  local ts summary last rc
  ts=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  summary=$(python3 - "$GOALS" "$MASS" <<'PYIN'
import json,sys,os
try:
    d=json.load(open(sys.argv[1]))
    g=d.get('goal',{})
    status=g.get('status','?')
    obj=g.get('objective','').split('.')[0]
    hb=0
    hp=os.path.join(sys.argv[2],'heartbeat.jsonl')
    if os.path.exists(hp):
        hb=sum(1 for _ in open(hp))
    mx=os.path.join(sys.argv[2],'waves','baseline','baseline-matrix.md')
    state='matrix-ready' if os.path.exists(mx) else 'baseline-dag-running'
    print('goal=%s heartbeats=%s %s | %s' % (status,hb,state,obj[:110]))
except Exception as e:
    print('goal-status-unavailable:%s:%s' % (type(e).__name__,str(e)[:120]))
PYIN
)
  if [ -f "$MASS/waves/baseline/baseline-matrix.md" ]; then
    last=$(tail -n 2 "$MASS/waves/baseline/baseline-matrix.md" | tr '\n' ' ' | cut -c1-180)
  elif [ -f "$MASS/heartbeat.jsonl" ]; then
    last=$(tail -n 1 "$MASS/heartbeat.jsonl" | cut -c1-180)
  else
    last='baseline audit starting'
  fi
  msg="Swan half-hour check-in $ts — ROBIN mass-ulw: $summary. Latest evidence: $last. Snack ration: cookie + coffee. Reply OK if no action needed."
  openclaw --profile bee agent --agent swan --session-key agent:swan:ulw-loop-20261211-checkin -m "$msg" --thinking off --timeout 300 --json >>"$EV/swan-checkin.log" 2>&1
  rc=$?
  printf 'SWAN-CHECKIN %s rc=%s summary=%s\n' "$ts" "$rc" "$summary"
}
send_checkin
while true; do sleep 1800; send_checkin; done
