# Portrait-start repair — 15 BROKEN cabinets

Started: 2026-12-11T16:38Z
Run root: /tmp/tmp.oVRMrfcLws
Notepad: /tmp/ulw-next-20261211-103600.6O0fB9.md
Tier: HEAVY (15 repos, real browser QA, cross-repo commits, Chair gates).

## Plan (exhaustively detailed)
1. Append workorder section to WORKORDER-2026-12-11.md; owner ROBIN, paths /home/mark/Games/*, acceptance 15/15 portrait starts, evidence dir, deadline, out-of-scope.
2. Register phased todos: workorder, recon, 15 cabinet fixes, favicon/dead-route regression, final gate.
3. Recon: confirm source repos and existing start-control implementation; inspect one shared pattern before fan-out.
4. Dispatch mass-ulw DAG with 15 disjoint cabinet nodes (one repo each), each owns fix + repo check + portrait capture evidence + scoped commit/push.
5. Verify every artifact myself: read files, re-run repo checks, inspect captures, confirm commits and remotes.
6. Run regression sweep: 26 favicons, dead route, desktop capture sample, gate ledger D2/D5.
7. Final independent gate review, cleanup receipts, close goal.

## Success criteria + QA scenarios
- C1: 15 named cabinets start in 390x844 touch/click and reach in-play state with captured evidence.
- C2: dead route BROKEN, favicons 26/26, no fatal console/page errors, desktop not regressed.
- C3: each touched repo check passes, scoped commit pushed, re-probe record exists.
- C4: D2/D5 gates preserved; no deploy/restart/publish/reboot without Chair approval.

## Now
Writing workorder and todos.

## Todo
(see live todo list)

## Findings
- Deep QA: 15 BROKEN (#6 barrelclimb; #12-#17 invaderline, gardenline, lighttrail, stormtube, twinstick, questhall; #19-#26 tunnelking, territory, marblerun, apexgp, cryptrunner, strikehall, skyjoust, rescuechopper), 2 ISSUES, 9 PASS.
- Cabinet repos are under /home/mark/Games/<CamelCase>/ with forge remotes; live slugs come from inventory doc.
- House final gate passed at 15:23Z; game pause condition lifted.

## Learnings
- Never deploy to nest /var/www without Chair gate; local repo fix + pushed commit is in scope.

## Authority update
- Chair approved the active wave outright; no further Chair gate required for live cabinet deployment within these 15 slugs once verified.
