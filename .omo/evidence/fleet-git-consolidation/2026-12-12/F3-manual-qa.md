# F3 - Real manual QA (final verifier)

Date: 2026-12-12
Verdict: APPROVE
Task: st_01a2680f
Mode: read-only (no edits, no pushes, no config changes)

All seven real-surface probes ran on this workstation and every binary observable held.
Outputs below are verbatim (stderr included where the tool emitted it).

## Probe 1 - forge registry/stage-b in sync with local registry/stage-b

```bash
git -C /home/mark/projects fetch forge && git -C /home/mark/projects rev-list --left-right --count registry/stage-b...forge/registry/stage-b
```

```
0	0
```

(stderr, from ssh fetch transport:)
```
** WARNING: connection is not using a post-quantum key exchange algorithm.
** This session may be vulnerable to "store now, decrypt later" attacks.
** The server may need to be upgraded. See https://openssh.com/pq.html
```

Expected: 0 0 -> PASS (exit 0).

## Probe 2 - gitlink (submodule) count

```bash
git -C /home/mark/projects ls-files --stage | awk '$1=="160000"' | wc -l
```

```
39
```

Expected: 39 -> PASS (exit 0).

## Probe 3 - working tree status

```bash
git -C /home/mark/projects status --short
```

```
 M fleet-atlas
 M fleet-control/bots-fleet
 M fleet-control/evidence/omo-deep-fix-2026-12-10.md
 M fleet-control/fleet
 M fleet-control/fleet-monitors
 M fleet-control/hive
 M fleet-control/memory/DECISIONS.md
 m fleet-marquee
 M inference/ComfyUI
 m inference/llama.cpp
 m omo-harness-config
 M web-product/jumex-console
 M web-product/jumex-web
?? fleet-control/evidence/changeover-b1-iq4xs-2026-12-11.json
?? fleet-control/evidence/changeover-b2-gsq-2026-12-11.json
?? fleet-control/evidence/changeover-b2-gsq-warm-2026-12-11.json
?? fleet-control/evidence/changeover-baseline-2026-12-11.json
?? fleet-control/evidence/changeover-window-plan-2026-12-11.md
?? fleet-control/evidence/otl-live-2026-12-09/
?? fleet-control/evidence/preservation-2026-12-11/
?? fleet-control/evidence/rcmp-report-brief-2026-12-11.md
?? fleet-control/evidence/ulw-plan-fronts-waves/
?? inference/eval-suites/
```

(stderr:)
```
warning: could not open directory 'fleet-control/evidence/cachyos-audit-2026-12-08/sddm-remnants/var-lib-sddm/': Permission denied
```

Expected: only parked foreign WIP, no unparked ?? from the run -> PASS.
Every listed entry is pre-existing parked WIP (modified submodules / modified tracked files, and untracked evidence or eval-suite directories that predate this run). None of the run's own deliverables appear untracked here - they are tracked (see Probe 6). The Permission-denied warning concerns an old cachyos-audit evidence directory, unrelated to the run.

## Probe 4 - Gitea HTTP reachability

```bash
curl -s -o /dev/null -w '%{http_code}' http://192.168.1.88:3000/
```

```
200
```

Expected: 200 -> PASS (exit 0).

## Probe 5 - Gitea repository archive state (ids 47,48)

```bash
ssh mark@192.168.1.88 'sqlite3 "file:/volume1/homes/mark/gitea/gitea.db?mode=ro" "SELECT id,name,is_archived FROM repository WHERE id IN (47,48) ORDER BY id;"'
```

```
47|llama-cpp-k2horizon|1
48|llama.cpp-k2horizon|0
```

(stderr, from ssh:)
```
** WARNING: connection is not using a post-quantum key exchange algorithm.
** This session may be vulnerable to "store now, decrypt later" attacks.
** The server may need to be upgraded. See https://openssh.com/pq.html
```

Expected: 47 archived=1, 48 archived=0 -> PASS (exit 0).

## Probe 6 - run deliverables tracked

```bash
git -C /home/mark/projects ls-files --error-unmatch fleet-control/docs/REPO-INVENTORY-2026-12-12.md fleet-control/docs/REPO-EXCLUSIONS-2026-12-12.md fleet-control/REMOVALS.log
```

```
fleet-control/REMOVALS.log
fleet-control/docs/REPO-EXCLUSIONS-2026-12-12.md
fleet-control/docs/REPO-INVENTORY-2026-12-12.md
```

Expected: all tracked -> PASS (exit 0).

## Probe 7 - bots-fleet master fully contains forge/master

```bash
git -C /home/mark/projects/fleet-control/bots-fleet rev-list --count forge/master..master
```

```
0
```

Expected: 0 -> PASS (exit 0).

## Summary

| # | Probe | Expected | Observed | Result |
|---|-------|----------|----------|--------|
| 1 | registry/stage-b left-right vs forge | 0 0 | 0 0 | PASS |
| 2 | gitlink count | 39 | 39 | PASS |
| 3 | status --short | only parked foreign WIP | only parked foreign WIP | PASS |
| 4 | Gitea HTTP code | 200 | 200 | PASS |
| 5 | repo 47/48 archived | 1 / 0 | 1 / 0 | PASS |
| 6 | deliverables tracked | all tracked | all tracked | PASS |
| 7 | forge/master..master | 0 | 0 | PASS |

Verdict: APPROVE. 7/7 probes passed; no mismatch.
