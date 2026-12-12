# F2 - Code quality review: fleet-git-consolidation

- Verifier: F2 (Code quality), omo senpi-task child st_01a2680e
- Date: 2026-12-12
- Repo: /home/mark/projects (outer superproject, branch `registry/stage-b`, remote `forge` = vault-forge:mark/projects.git)
- Mode: read-only
- **VERDICT: APPROVE** (no malformed doc, no unreachable gitlink, no foreign WIP in any of the six commits; two non-blocking staleness notes below)

## Scope

Six pushed commits, HEAD == `forge/registry/stage-b` tip:

```
0ce7a769 docs(fleet-control): confirm llama-cpp archive
055f6731 docs(fleet-control): record approved archive of llama-cpp-k2horizon duplicate (Chair UI pending)
d2085a9e chore(projects): gitlink deferred fleet repos after push
d558a2a3 docs(fleet-control): canonical repo identity and inventory
d92eafb2 chore: ignore inference/llama-swap and document third-party repo exclusions (2026-12-12)
5a8d7ef7 chore(projects): gitlink fleet-owned nested repos
```

Linear ancestry, no merges:

```
5a8d7ef7 parent=373009e8 chore(projects): gitlink fleet-owned nested repos
d92eafb2 parent=5a8d7ef7 chore: ignore inference/llama-swap and document third-party repo exclusions (2026-12-12)
d558a2a3 parent=d92eafb2 docs(fleet-control): canonical repo identity and inventory
d2085a9e parent=d558a2a3 chore(projects): gitlink deferred fleet repos after push
055f6731 parent=d2085a9e docs(fleet-control): record approved archive of llama-cpp-k2horizon duplicate (Chair UI pending)
0ce7a769 parent=055f6731 docs(fleet-control): confirm llama-cpp archive
```

Pushed: `git branch -r --contains 0ce7a769` -> `forge/registry/stage-b`; `git log --oneline -1 forge/registry/stage-b` -> `0ce7a769`. All six are on the forge.

## Checks

### 1. Gitlinks have reachable SHAs - PASS

`git ls-tree <commit> -- <path>` (all mode 160000):

```
fleet-remote-support -> 160000 commit f003a4a47a638ead97786748628ff29da4cc9480
media-rip -> 160000 commit 2708224d8a556039e020ca00df493599822cb81b
opencode-usage-keeper -> 160000 commit 6f1617cca2e42d3661cbe345502dcd8d6e8d8d69
rea -> 160000 commit 7d6bcf64e62a93ce42297cdcc28521d40f1d8cbf
fleet-marquee -> Subproject commit cda025a588def224883fcd63244a11acc5566250   (d2085a9e)
omo-harness-config -> Subproject commit 888ec0a200d2365efcdcf61cecdf2ead1b78cd49  (d2085a9e)
```

Each SHA exists locally and is contained in a fetched remote branch of its nested repo:

```
fleet-remote-support OK local f003a4a4...  remote-contains: forge/HEAD -> forge/master  forge/master
media-rip            OK local 2708224d...  remote-contains: forge/HEAD -> forge/master  forge/master
opencode-usage-keeper OK local 6f1617cc... remote-contains: forge/HEAD -> forge/master  forge/master
rea                  OK local 7d6bcf64...  remote-contains: forge/HEAD -> forge/master  forge/master
fleet-marquee        OK local cda025a5...  remote-contains: forge/master
omo-harness-config   OK local 888ec0a2...  remote-contains: forge/HEAD -> forge/main  forge/main
```

No dangling pointer. The gitlink diffs contain only `Subproject commit <sha>` lines - no worktree content.

### 2. .gitignore - PASS

No duplicate patterns anywhere in the file:

```
$ sort .gitignore | uniq -d
(empty)
```

Third-party ignores preserved (current file):

```
56:/thirdparty/
74:/inference/qwenputer/
75:/inference/qwenputer-rv-store/
84:/billion-context/
85:/creative-library/
86:/elephant-goldfish-model/
87:/fleet-comfyui-projects/
88:/inference/llama.cpp-omni/
89:/inference/llama-swap/
90:/inference/strata-24g/
91:/opencode-docs/
```

The only removals in the six commits are `/fleet-remote-support/` (5a8d7ef7, after its gitlink landed) and `/fleet-marquee/` (d2085a9e, after its gitlink landed). `/inference/llama-swap/` was the only addition (d92eafb2). No third-party rule was removed or duplicated.

### 3. REPO-EXCLUSIONS-2026-12-12.md - PASS (well-formed)

16 numbered rows, every row 5 columns, all paths unique:

```
$ grep -cE '^\| [0-9]+ \|' .../REPO-EXCLUSIONS-2026-12-12.md
16
$ ... | awk -F'|' '{print NF-2}' | sort | uniq -c
     16 5
$ ... | awk -F'|' '{print $3}' | sort | uniq -d
(empty)
```

Every listed path is actually ignored at HEAD (`git check-ignore -q`): qwenputer, strata-24g, llama.cpp-omni, llama-swap, thirdparty/awesome-paperclip, elephant-goldfish-model, opencode-docs/repo, billion-context, creative-library/unslop, fleet-comfyui-projects - all IGNORED.

### 4. REPO-INVENTORY-2026-12-12.md - PASS (well-formed)

40 numbered rows, every row 7 columns, all paths unique:

```
$ grep -cE '^\| [0-9]+ \|' .../REPO-INVENTORY-2026-12-12.md
40
$ ... | awk -F'|' '{print NF-2}' | sort | uniq -c
     40 7
$ ... | awk -F'|' '{print $3}' | sort | uniq -d
(empty)
```

One row per path; UNBORN row (fleet-comfyui-projects) is the single HEAD-less row and says so. HEAD values for the four gitlinks added in 5a8d7ef7 match the gitlink SHAs exactly (fleet-remote-support, media-rip, opencode-usage-keeper, rea).

### 5. REMOVALS.log - PASS (dated lines only)

```
$ wc -l < fleet-control/REMOVALS.log
102
$ grep -cE '^20[0-9]{2}-[0-9]{2}-[0-9]{2}' fleet-control/REMOVALS.log
102
$ grep -vnE '^(20[0-9]{2}-[0-9]{2}-[0-9]{2}|#|$)' fleet-control/REMOVALS.log
(empty)
```

Every line is dated; no undated prose or header lines. 055f6731 tracked the pre-existing log for the first time (101 dated lines + the archive-approval line); 0ce7a769 appended the dated confirmation line (archive flag now SET, HTTP 200, is_archived=1 verified). The two lines are chronologically consistent (NOT YET SET -> ARCHIVED), not contradictory.

### 6. DECISIONS.md - PASS

Committed version (`git show HEAD:fleet-control/memory/DECISIONS.md | tail -4`) ends at the OTL lineage ruling - the foreign 2026-12-09 append is NOT committed. The only 2026-12-12 content in a commit is our marker from 5a8d7ef7:

```
## 2026-12-12 - SUPERSEDED (partial): fleet-hosted gitignore entries
> **SUPERSEDED (partial)** - ... Evidence: ...
```

`git diff -- fleet-control/memory/DECISIONS.md` shows exactly the 3-line foreign append (two 2026-12-09 omo/Robin bullets plus a blank) as an unstaged working-tree change:

```
+
+- 2026-12-09 (Chair via Swan 17:05 MST): **OMO is the harness going forward ...**
+- 2026-12-09 (Chair final word via Swan 17:11 MST): **"omo is now robin ..."**
```

It is not in any of the six commits.

### 7. Stray edits / foreign WIP in commits - PASS

Per-commit `--stat` file sets are exactly the declared scope:

```
5a8d7ef7  .gitignore | REPO-HYGIENE-2026-12-05.md | DECISIONS.md | fleet-remote-support | media-rip | opencode-usage-keeper | rea
d92eafb2  .gitignore | REPO-EXCLUSIONS-2026-12-12.md (new)
d558a2a3  REPO-INVENTORY-2026-12-12.md (new)
d2085a9e  .gitignore | fleet-marquee | omo-harness-config
055f6731  REMOVALS.log (new)
0ce7a769  REMOVALS.log (+1)
```

No unrelated tracked file is touched. Working-tree modifications and untracked files (`M fleet-atlas`, `M fleet-control/bots-fleet`, `M fleet-control/evidence/...`, `m fleet-marquee`, `m omo-harness-config`, untracked evidence JSON/MD, etc.) are uncommitted and absent from all six commits - no foreign WIP was staged.

## Non-blocking observations (do not affect the verdict)

1. **Line-number drift in REPO-EXCLUSIONS.** The `.gitignore:N` references were accurate at d92eafb2 (verified: llama.cpp-omni 89, llama-swap 90, strata-24g 91, opencode-docs 92) but d2085a9e then removed `/fleet-marquee/`, shifting everything below by one (now 88/89/90/91). The doc is well-formed; only some line numbers are stale.
2. **Write-time snapshots in REPO-INVENTORY / REPO-HYGIENE.** Both were written before d2085a9e gitlinked fleet-marquee and omo-harness-config, so they still say those are "not gitlinked"/"still ignored". The docs explicitly frame HEAD/parity as write-time probes, and the rows carry correct SHAs; only the state wording predates the later commit.

Neither is a malformed document nor foreign WIP, so both are notes rather than failures.

## Verdict

**APPROVE.** All six commits are pushed, scoped, and clean: gitlinks point at reachable pushed SHAs, `.gitignore` has no duplicates and retains all third-party rules, both dated docs are well-formed with unique one-row-per-path tables, REMOVALS.log is 102/102 dated lines, DECISIONS.md carries only our SUPERSEDED marker, and no foreign WIP or stray edit appears in any commit.
