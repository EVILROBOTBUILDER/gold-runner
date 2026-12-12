# F4 - Ideal-state fidelity (final verifier)

Date: 2026-12-12
Verdict: **APPROVE**
Mode: read-only verification (this file is the only write)
Scope: IS-1..IS-6 from the plan's Scope table, walked 1:1 against delivered state.

All commands ran on this workstation against /home/mark/projects and the live forge
(192.168.1.88). Outputs below are from this session, not copied from earlier artifacts.

## Summary

| Row | Statement | Verdict |
| --- | --- | --- |
| IS-1 | Every fleet project gitlinked or explicitly documented exclusion | PASS |
| IS-2 | No unparked dirty path; parked paths named; tip matches forge | PASS |
| IS-3 | Every repo that should be on the forge is pushed | PASS |
| IS-4 | Dead repo retired with dated REMOVALS.log line | PASS |
| IS-5 | Gitea center of truth with web UI/API and forge remote | PASS |
| IS-6 | Canonical per-repo identity doc, one row per fleet repo | PASS |

## IS-1 - every fleet project gitlinked or documented exclusion: PASS

```
$ cd ~/projects && git ls-files -s | awk '$1=="160000"' | wc -l
39
$ grep -c '^| ' fleet-control/docs/REPO-EXCLUSIONS-2026-12-12.md
17        # 16 data rows + header
$ grep -c '^| ' fleet-control/docs/REPO-INVENTORY-2026-12-12.md
41        # 40 data rows + header
```

Disk-vs-index reconciliation (`find . -maxdepth 3 -name .git` = 56 nested repos):
every nested repo is either one of the 39 gitlinks or one of the 16 documented
exclusions (billion-context, 7 creative-library clones, elephant-goldfish-model,
fleet-comfyui-projects, inference/llama.cpp-omni, inference/llama-swap,
inference/qwenputer, inference/strata-24g, opencode-docs/repo,
thirdparty/awesome-paperclip). The only comm mismatch was the path-with-space
gitlink `inference/Dam and Nest Inference audit and improvement`, which awk splits
at the space - it is gitlinked. No fleet project is unaccounted for.

Pointer: 39 gitlinks vs plan GAP-1's 33; 16 exclusions vs GAP-1's third-party list.

## IS-2 - no unparked dirty path, parked paths named, tip matches forge: PASS

```
$ git -C ~/projects fetch forge
$ git -C ~/projects rev-list --left-right --count HEAD...forge/registry/stage-b
0       0
```

tip: registry/stage-b == forge/registry/stage-b == 0ce7a769
(`docs(fleet-control): confirm llama-cpp archive`).

Parking evidence: task-5-fleet-git-consolidation.txt disposition table
(26 dirty paths, 0 committed, 26 parked, each with a per-path reason), and
F3-manual-qa.md probe 3, which re-ran `status --short` and classified every
remaining entry as pre-existing foreign WIP. Current status has 23 entries:
the same tracked-file/submodule modifications plus untracked evidence dirs.
The four repos now gitlinked (media-rip, opencode-usage-keeper, rea,
omo-harness-config) no longer appear as untracked; llama-swap was ignored.

Note (expected, not a failure): ` m fleet-marquee` (feed/lanes.json,
feed/models.py modified) surfaced only after fleet-marquee was gitlinked at
20:09, so it is not in the 19:41 task-5 table; F3 names it as pre-existing
parked foreign WIP and nothing was committed or discarded.
`inference/eval-suites/` stays untracked (not a git repo) as parked.

## IS-3 - all fleet-hosted work pushed: PASS

```
$ git -C ~/projects rev-list --left-right --count HEAD...forge/registry/stage-b
0       0
$ git -C ~/projects/fleet-control/bots-fleet fetch origin
$ git -C ~/projects/fleet-control/bots-fleet rev-list --left-right --count HEAD...origin/master
0       0
```

Caveat: the first bots-fleet count (3 0) used a stale remote-tracking ref; after
a fresh fetch it is 0 0. HEAD 6494e96e is on forge/master.

Deferred repos gitlinked with fetchable SHAs (each: object present, forge remote
configured, SHA reachable from a remote-tracking ref):

| path | gitlink SHA | remote | reachable from |
| --- | --- | --- | --- |
| fleet-marquee | cda025a5 | vault-forge:mark/fleet-marquee.git | forge/master |
| fleet-remote-support | f003a4a4 | vault-forge:mark/fleet-remote-support.git | forge/HEAD |
| media-rip | 2708224d | vault-forge:mark/media-rip.git | forge/HEAD |
| omo-harness-config | 888ec0a2 | vault-forge:mark/omo-harness-config.git | forge/HEAD |
| opencode-usage-keeper | 6f1617cc | vault-forge:mark/opencode-usage-keeper.git | forge/HEAD |
| rea | 7d6bcf64 | vault-forge:mark/rea.git | forge/HEAD |

## IS-4 - dead repo retired with dated ledger line: PASS

```
$ ssh mark@192.168.1.88 'sqlite3 "file:/volume1/homes/mark/gitea/gitea.db?mode=ro" \
    "SELECT id,name,is_archived FROM repository WHERE id IN (47,48) ORDER BY id;"'
47|llama-cpp-k2horizon|1
48|llama.cpp-k2horizon|0
$ git -C ~/projects ls-files --error-unmatch fleet-control/REMOVALS.log
fleet-control/REMOVALS.log
```

REMOVALS.log line 102 (tracked at HEAD 0ce7a769) is the dated 2026-12-12
RETIRE line for Gitea id 47, archive flag set by authenticated API PATCH,
canonical id 48 left active. Zero repos deleted.

## IS-5 - Gitea center of truth with web UI/API and forge remote: PASS

```
$ getent hosts vault-forge ; ssh -G vault-forge | grep hostname
hostname 192.168.1.88
$ curl -s -o /dev/null -w '%{http_code}\n' http://192.168.1.88:3000/
200
$ curl -s -o /dev/null -w '%{http_code}\n' --max-time 8 http://vault:3000/
200
$ git -C ~/projects remote -v
forge   vault-forge:mark/projects.git (fetch)
forge   vault-forge:mark/projects.git (push)
```

Forge remote resolves to the Gitea instance at 192.168.1.88; web UI/API answer 200.

## IS-6 - canonical per-repo identity doc: PASS

```
$ grep -c '^| ' fleet-control/docs/REPO-INVENTORY-2026-12-12.md
41        # 40 data rows + header
```

Re-probed every row's recorded HEAD against `git -C <path> rev-parse HEAD`:
39/40 exact; the 1 mismatch is `fleet-comfyui-projects` (UNBORN, no HEAD), the
single documented exception. Doc is tracked at HEAD (probe 6 of F3 and
`git ls-files` above).

## Assumptions

- `~/projects/fleet-control/bots-fleet`'s upstream is origin/master; a fresh
  fetch is required before judging ahead/behind (stale refs otherwise report 3).
- Parked foreign WIP (dirty submodules, untracked evidence dirs) is expected and
  is not a fidelity failure, per the task brief.
- The forge is reachable over the `vault-forge` ssh alias; both `vault` and
  `192.168.1.88` name the same Gitea host.

## Verdict

APPROVE - 6/6 ideal-state rows hold on the live surface. No FAIL.
