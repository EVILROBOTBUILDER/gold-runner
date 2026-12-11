# Repo parity audit — dam, 2026-12-11 (read-only)

Auditor: read-only fleet audit. Method per repo: `git status --short`,
`git log --oneline -1`, `git remote -v`, `git fetch --all --prune`, then
`git rev-list --left-right --count HEAD...<remote-branch>` (left=ahead of
remote, right=behind) plus `git merge-base --is-ancestor` both ways.
No commits, sweeps, or edits made; `git fetch` only refreshed remote-tracking refs.
No secrets printed (remotes are SSH `vault-forge:` aliases).

## Summary

| Repo | HEAD | Upstream parity | Tree | Class |
|---|---|---|---|---|
| `~/projects/omo-harness-config` | `7eadc52` | 0 ahead / 0 behind vs `forge/main` | clean | **CLEAN** |
| `~/projects/opencode-usage-keeper` | `6f1617c` | 0 / 0 vs `forge/master` | clean | **CLEAN** |
| `~/projects/fleet-control/hive` | `8bf2bc6` | 0 / 0 vs `origin/master` and `forge/master` | 8 untracked inbox files | **NAMED-GATE** (parity clean) |
| memory repo `/home/mark/.omo/memory/agents/omo-e4c5b6ac/repo` | `2989ff8` | no remote configured — parity unverifiable | clean | **NAMED-GATE** |
| `~/projects` (outer, `registry/stage-b`) | `373009e8` | 0 / 0 vs `forge/registry/stage-b` | 26 dirty entries (recorded, not swept) | **NAMED-GATE** (parity clean) |

Counts: **BROKEN 0 · NAMED-GATE 4 findings across 3 repos · CLEAN 2 repos.**
No repo has unpushed commits on its upstream branch. No detached HEAD anywhere
(all repos on a named branch: `main`, `master`, `master`, `main`, `registry/stage-b`).

---

## 1. omo-harness-config — CLEAN

Commands: `git -C ~/projects/omo-harness-config log --oneline -1`, `git remote -v`,
`git fetch --all --prune`, `git rev-list --left-right --count HEAD...forge/main`,
`git status --short`.

```
7eadc52 routing: move hy4-flash to fallback_models in quick/deep-low to satisfy validator (no dup, no single-point)
forge	vault-forge:mark/omo-harness-config.git (fetch)
forge	vault-forge:mark/omo-harness-config.git (push)
* main 7eadc52 [forge/main] routing: move hy4-flash to fallback_models ...
## main...forge/main
(status --short count: 0)
upstream-parity: 0 0 ; HEAD_ancestor_of_upstream=yes ; upstream_ancestor_of_HEAD=yes
```

Finding: **CLEAN** — HEAD identical to `forge/main` (`7eadc52`), clean tree, no unpushed commits.

## 2. opencode-usage-keeper — CLEAN

Commands: same set, upstream `forge/master`.

```
6f1617c probe: skip completion-probing Zen models (Zen=websearch+embeddings only, Chair 2026-12-11)
forge	vault-forge:mark/opencode-usage-keeper.git (fetch)
forge	vault-forge:mark/opencode-usage-keeper.git (push)
* master 6f1617c [forge/master] probe: skip completion-probing Zen models ...
## master...forge/master
(status --short count: 0)
upstream-parity: 0 0 ; HEAD_ancestor_of_upstream=yes ; upstream_ancestor_of_HEAD=yes
```

Finding: **CLEAN** — HEAD identical to `forge/master`, clean tree, no unpushed commits.

## 3. hive — NAMED-GATE (upstream parity CLEAN; untracked inbox + remote hygiene)

Path: `~/projects/fleet-control/hive`. Branch `master`, upstream `origin/master`.

```
8bf2bc6 ledger: Zen ruling applied fleet-wide (OmO/pi/claw/keeper); keeper Zen-skip verified; Strata audit triaged
forge	vault-forge:mark/hive.git (fetch/push)
origin	vault-forge:mark/hive.git (fetch/push)
* master 8bf2bc6 [origin/master] ledger: Zen ruling applied fleet-wide ...
upstream-parity (HEAD...origin/master): 0 0
rev-list HEAD...forge/master: 0 0
rev-list HEAD...forge/main: 324 0   (master is 324 ahead of main, 0 behind; main is ancestor of HEAD)
forge/main = 46da040 "ledger 2026-12-08: qwen4 vocab fix proven end-to-end"
```

Commands: `git status --short`, `git rev-list --left-right --count HEAD...forge/main`,
`ls -l comms/inbox-raccoon/ comms/inbox-robin/`.

```
?? comms/inbox-raccoon/hermes-nest-onceover-2026-12-10.md
?? comms/inbox-raccoon/swan-chair-order-listen-2026-12-09.md
?? comms/inbox-raccoon/swan-org-vault-db-2026-12-09.md
?? comms/inbox-robin/2026-12-09-workerbee-test2-receipt.md
?? comms/inbox-robin/hornet-status-recs-robin-2026-12-09-2217.md
?? comms/inbox-robin/swan-handoff-omo-robin-2026-12-09.md
?? comms/inbox-robin/swan-org-vault-db-2026-12-09.md
?? comms/inbox-robin/swan-research-omo-2026-12-09.md
(count: 8; mtimes Dec 9–10, several mode 600)
```

Findings:
- **CLEAN (parity):** `master` is 0/0 vs both `origin/master` and `forge/master` after fetch
  (`forge/master` advanced `f8ed4d5..8bf2bc6` on fetch, matching local HEAD). Zero unpushed commits.
- **NAMED-GATE (untracked comms inbox):** 8 incoming-mail files (swan/hornet/workerbee → robin/raccoon)
  sit untracked since Dec 9–10. Other inbox files in the same dirs are tracked, so this looks like
  undrained delivered mail, not in-progress edits. Recorded only — owner (swan desk / ROBIN inbox
  drain) decides commit-or-drain; not swept per instructions. Not counted BROKEN: no commits exist
  to be unpushed; these are other-seat deliveries.
- **NAMED-GATE (remote/branch hygiene):** two remotes (`origin`, `forge`) point at the identical URL
  `vault-forge:mark/hive.git`; stale remote-tracking refs `bare/main` (`b5f7646`) and `bare/master`
  (`f251b87`) remain although no `bare` remote is configured (`.git/config` shows only origin+forge,
  each `+refs/heads/*:refs/remotes/<name>/*`); branch `main` sits 324 commits behind `master`
  (ancestor, no divergence). Cosmetic/structural — gate: pick one remote name, prune stale refs,
  retire or fast-forward `main`. No data at risk: `master` parity is exact on both remotes.

## 4. Memory repo — NAMED-GATE (no remote by harness design; parity unverifiable)

Path located via persona projection: `/home/mark/.omo/memory/agents/omo-e4c5b6ac/repo`
(`system/persona.md` under it). Branch `main`, HEAD `2989ff8`, 644 commits total.

Commands: `git remote -v`, `git rev-parse --abbrev-ref --symbolic-full-name '@{u}'`,
`cat .git/config`, `git status --short`, `git rev-list --count HEAD`.

```
2989ff8 chore(facts): extract 9 facts
(git remote -v: empty)
fatal: no upstream configured for branch 'main'
## main
(status --short count: 0)
.git/config [omo] agentId = omo-e4c5b6ac, ownerOnly = 1 ; [user] omo-e4c5b6ac@omo.local
```

Finding: **NAMED-GATE**, not BROKEN. Evidence it is deliberate, not a broken remote:
`system/memory-continuity.md:11` — "ROBIN compliance: memory repo (auto-committed) + session archive
in Gitea (fleet-sessions, hash-verified 2026-12-09)"; `system/commit-discipline.md:8` — "memory repo
(auto-commits via memory tool)". The `.git/config` is harness-managed (`[omo]` section) with no remote
section at all — there is no detached or erroring remote to repair. Risk recorded: 644 commits exist
only on dam until the separate `fleet-sessions` Gitea archive is confirmed to cover this repo;
off-host parity for this repo itself is **unverifiable from git alone**. Gate: Chair/harness confirms
local-only + fleet-sessions coverage, or adds a Gitea remote. Tree is clean; no uncommitted work.

## 5. projects outer — NAMED-GATE (upstream parity CLEAN; dirty tree recorded, not swept)

Path: `~/projects`, branch `registry/stage-b`, upstream `forge/registry/stage-b`, HEAD `373009e8`.

Commands: `git rev-list --left-right --count HEAD...forge/registry/stage-b`,
`git diff --stat`, `git diff --submodule=short`, `git status --short | wc -l`.

```
373009e8 scripts: add 1920x1080 desktop companion to the arcade deep-QA harness
forge	vault-forge:mark/projects.git (fetch/push)
* registry/stage-b 373009e8 [forge/registry/stage-b] scripts: add 1920x1080 ...
upstream-parity: 0 0 ; HEAD_ancestor=yes ; upstream_ancestor=yes
HEAD...forge/master: 803 ahead / 5 behind ; HEAD...forge/ulw/next-steps-t3: 27 ahead / 0 behind
status --short count: 26
warning: could not open directory 'fleet-control/evidence/cachyos-audit-2026-12-08/sddm-remnants/var-lib-sddm/': Permission denied (x2)
```

```
git diff --stat (11 files, 12 insertions, 9 deletions):
 fleet-atlas | 2 +- ; fleet-control/bots-fleet | 2 +- ; fleet-control/fleet | 2 +-
 fleet-control/fleet-monitors | 2 +- ; fleet-control/hive | 2 +- ; inference/ComfyUI | 2 +-
 inference/llama.cpp | 0 ; web-product/jumex-console | 2 +- ; web-product/jumex-web | 2 +-
 fleet-control/evidence/omo-deep-fix-2026-12-10.md | 2 +- ; fleet-control/memory/DECISIONS.md | 3 +++
git diff --submodule=short fleet-control/hive:
-Subproject commit 288fab40ea7a5d9aae90f18798815bf0619e5e8c
+Subproject commit 8bf2bc6530426d37a86db5e6ad7eaf1d49acf7a4
```

Untracked (15): `fleet-control/evidence/changeover-*.json` (4), `changeover-window-plan-2026-12-11.md`,
`otl-live-2026-12-09/`, `preservation-2026-12-11/`, `rcmp-report-brief-2026-12-11.md`,
`ulw-plan-fronts-waves/`, `inference/eval-suites/`, `inference/llama-swap/`, `media-rip/`, `rea/`,
`omo-harness-config/`, `opencode-usage-keeper/`. Verified via `git -C <d> rev-parse --show-toplevel`:
`omo-harness-config`, `opencode-usage-keeper`, `rea`, `inference/llama-swap`, `media-rip` are standalone
nested repos (own toplevel); `inference/eval-suites/` is a plain untracked dir (toplevel = outer).

Findings:
- **CLEAN (parity):** `registry/stage-b` is 0/0 vs `forge/registry/stage-b` after fetch; zero unpushed commits.
- **NAMED-GATE (recorded WIP, not swept):** 8 gitlink pointers lag their nested repos' pushed HEADs
  (e.g. hive gitlink `288fab40` vs hive HEAD `8bf2bc6`, which hive §3 proves is pushed), 2 tracked file
  edits (`fleet-control/memory/DECISIONS.md` +3 lines; `fleet-control/evidence/omo-deep-fix-2026-12-10.md`
  1 line), `inference/llama.cpp` dirty-content flag with 0-line diff, and 15 untracked evidence dirs /
  standalone nested repos. Attribution (other-seat vs this fleet) cannot be settled read-only — recorded
  verbatim, nothing committed. Gate: owning seat lands gitlink bumps + DECISIONS edit in one outer commit,
  and decides gitlink registration for the standalone nested repos.
- **NAMED-GATE (minor):** status emits 2x `Permission denied` for
  `fleet-control/evidence/cachyos-audit-2026-12-08/sddm-remnants/var-lib-sddm/` — evidence-tree hygiene,
  does not affect parity.

---

## Method notes / probe-bug guard

- Ahead/behind verified with `--left-right --count` (two numbers) after an initial single-total
  `rev-list --count` reading was discarded as ambiguous; ancestor checks (`merge-base --is-ancestor`
  both directions) agree with the left/right counts on every repo.
- `git fetch --all --prune` ran clean on all remoted repos (rc=0; only the standard
  post-quantum-KEX SSH warning). Hive's fetch visibly advanced `forge/main`, `origin/main`,
  `forge/master` to current — post-fetch 0/0 is the parity claim.
- Classification rule applied: unpushed commits / broken remote = BROKEN; recorded foreign
  WIP, deliberate local-only design, and branch/remote hygiene = NAMED-GATE.
  Result: BROKEN 0 under that rule — every remoted repo is exactly at its upstream HEAD.
