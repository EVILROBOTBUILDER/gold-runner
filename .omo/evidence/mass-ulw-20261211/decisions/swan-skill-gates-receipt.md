# Swan skill-corpus decision receipt — 2026-12-11

Gateway proof: status=ok, summary=completed, provider=opencode-go-botspace, model=muse-ember-1.1-free, fallbackUsed=false. Source: `decisions/swan-skill-gates.json`.

Verbatim:
P1: a + copy to farm for 56/56 parity, reversible and prevents hive-only drift
P2: c + 0.36 is moderate overlap not duplication, keep both as distinct scopes — Swan, 2026-12-11
DONE

## Applied
- Copied hive `/projects/bots-fleet/hive/skills/reverse-engineer-anything` to farm `/home/mark/.agents/skills/fleet/reverse-engineer-anything`; commit `04a916b` pushed to `vault-forge:mark/skills.git` master.
- `skill-review.py` now reports `farm=56 hive=56`, `farm_only=[] hive_only=[]`; parity gate cleared.
- P2: gpu-factory-llama-swap and llama-factory retained as distinct scopes; owner Swan, 2026-12-11. Overlap remains a non-blocking note, not a defect.
- Remaining lint findings are pre-existing gates: backup-staging by-design absence and fleet-web tool blind spot (skills exist under ~/.omo/agent/skills).
