# Gitea opportunity audit - vault Gitea 1.27.2

Generated: 2026-12-12T04:00:03Z
Mode: READ-ONLY. No repository, branch, protection, issue, token, webhook, setting, or server state was changed. All live API calls were HTTP GET; the SSH commands were read-only (`hostname`, `gitea --version`, `awk` over `app.ini`, `find`, `ls`, `crontab -l`).

## Live-state evidence used throughout

Token handling: loaded from `/home/mark/.config/fleet/secrets/gitea-token` into a shell variable by parsing after `=`. The value was never printed. File metadata only: mode `600`, owner `mark:mark`, size 53 bytes, SHA-256 prefix `ab60e3699912`.

Reproducible probe shape (no secret printed):

```bash
TOK=$(awk -F= 'NF>1{print substr($0,index($0,"=")+1); exit}' /home/mark/.config/fleet/secrets/gitea-token)
BASE=http://192.168.1.88:3000/api/v1
auth=(-H "Authorization: token $TOK")
curl "${auth[@]}" "$BASE/version"
curl "${auth[@]}" "$BASE/user"
```

Observed:

| Probe | Result |
|---|---|
| `GET /api/v1/version` | `{"version":"1.27.2"}` |
| `GET /api/v1/user` | `login=mark`, `username=mark`, `is_admin=true` |
| SSH read-only `gitea --version` on vault host `Datahouse` | `gitea version 1.27.2 built with go1.26.5-X:jsonv2 : bindata` |
| `GET /api/v1/users/mark/repos?limit=50&page=1` | 50 items, `X-Total-Count: 97` |
| `GET /api/v1/users/mark/repos?limit=50&page=2` | 47 items, `X-Total-Count: 97` |
| 97 repos | 97 private, 0 fork, 0 mirror, 1 empty, 1 archived, 97 unique names |
| Default branches | 53 `master`, 40 `main`, 4 nonstandard: `mark/hindsight=jumex`, `mark/fleet-atlas=atlas-refactor-20261208`, `mark/fleet-marquee=feat/zen-models-cell`, `mark/masterfleetadmin=agent/hy4` |
| `GET /api/v1/repos/issues/search?state=open&limit=100` | 8 open issues, 0 labels and 0 assignees on each |
| All-97 `GET /api/v1/repos/mark/<repo>/branch_protections` | 7 protected repos, 90 unprotected, 0 API errors |
| `GET /api/v1/repos/mark/otl-v3` | `default_branch=master`, `empty=false`, `mirror=false`, `fork=false`, `private=true` |
| All-97 tags/releases scan | 9 repos have tags; 0 repos have releases; 0 API errors |
| `GET /api/v1/admin/actions/runners` | `{"runners":[],"total_count":0}` |
| `.gitea/workflows` and `.github/workflows` in the 7 protected repos | HTTP 404 in all 14 checks |
| Collaborators in 8 checked repos (7 protected + `otl-v3`) | 0 collaborators in each |
| SSH allowlisted config keys in `/volume1/homes/mark/gitea/custom/conf/app.ini` | `FORCE_PRIVATE=true`, `ROOT_URL=http://vault:3000/`, `OFFLINE_MODE=true`, `DISABLE_REGISTRATION=true`, `REQUIRE_SIGNIN_VIEW=true`; no `LFS_*`, `[actions]`, or `[mirror]` keys present |
| SSH backup inventory | `/volume1/homes/mark/git-backups` contains only the directory itself; no `gitea-dump-*.zip` under `/volume1/homes/mark` at max depth 4; no `gitea` entry in `crontab -l` |

The 8 open issues (all created 2026-12-11, all still open):

```text
mark/jumex-console #1  Add console.jumex.org DNS record at the registrar
mark/fleet-sessions #1 Complete the pending v2 opencode.db SQLite dump (356MB)
mark/fleet-atlas #1    Retire the deprecated build.py that builds 0 pages
mark/fleet-comfyui-projects #1 Populate or retire this empty repository
mark/hive #1           Reconcile the stale default branch (main vs master, master 324 ahead)
mark/fleet-atlas #2    Reconcile the stale default branch
mark/fleet-marquee #1  Reconcile the stale default branch
mark/masterfleetadmin #1 Reconcile the stale default branch
```

The 7 branch protections all have the same minimal shape:

```text
enable_push=true, enable_force_push=false, enable_status_check=false,
status_check_contexts=null, required_approvals=0,
require_signed_commits=false, block_admin_merge_override=false
```

Repos: `mark/fleet`, `mark/bots-fleet`, `mark/hive`, `mark/projects`, `mark/fleet-atlas`, `mark/mvt-website`, `mark/jumex-web`.

## OPPORTUNITIES

### O1. Convert the 7 minimal protections into actual merge gates

- Impact: High. Force pushes are already blocked, but direct pushes remain allowed, no CI status is required, unsigned commits are accepted, and admins can force-merge. The current rules prevent history rewrites only; they do not gate quality.
- Effort: Medium. One API/UI change per repo; first add CI (O2) and at least one collaborator (see UNKNOWN U6), because all 8 checked repos have 0 collaborators.
- Evidence: live protection flags above; docs say status checks require at least one matching context, stale approvals can be dismissed, admins can be forced to follow rules, and signed commits are rejected at server hook time ([Gitea 1.27 Protected branches](https://docs.gitea.com/1.27/usage/access-control/protected-branches/)). With one rule per repo, glob-priority conflicts are not currently an issue.

### O2. Stand up Gitea Actions with a central scoped-workflow repo and runners

- Impact: High. There are zero runners and no workflow directories in any of the 7 protected repos, so there is no automated verification behind the protected branches.
- Effort: Medium-High. Register at least one runner on a separate host, enable Actions per repo, add a source repo under `.gitea/scoped_workflows`, then mark required workflows and add matching status-check patterns to the 7 protections.
- Evidence: live `total_count=0` runners and 14/14 workflow-directory 404s; Gitea docs state Actions are enabled by default since 1.21 but repositories still disable Actions by default, runners should run on separate machines, and Docker execution is recommended ([Actions Quick Start](https://docs.gitea.com/1.27/usage/actions/quickstart/)). Required scoped workflows can gate merges only on branches with a protection rule, which the 7 repos already have ([Scoped Workflows](https://docs.gitea.com/1.27/usage/actions/scoped-workflows/)).

### O3. Finish default-branch normalization and close the 3 stale-default issues

- Impact: Medium. 4/97 repos still use feature-style defaults, while `otl-v3` was already switched to `master`. Mixed conventions make automation, cloned defaults, and release tags ambiguous.
- Effort: Low-Medium. Decide one convention (`master` currently leads 53 vs 40 `main`), confirm each feature branch is intentional, then resolve the 3 open stale-default issues with evidence.
- Evidence: live default-branch distribution and 7 open issues (3 specifically about stale defaults) above; same-day evidence file `/home/mark/omo/.omo/evidence/fleet-improvement-2026-12-12/gitea-otl-branches.txt` records `PATCH /repos/mark/otl-v3 default_branch=master` verified HTTP 200, with 26 branches retained and old default `agent/otl-deep-re` 2 commits ahead. Pro Git recommends stable long-running branches and short-lived topic branches that are merged and deleted ([Branching Workflows](https://git-scm.com/book/en/v2/Git-Branching-Branching-Workflows)).

### O4. Establish a release workflow using annotated tags, Gitea releases, and protected tags

- Impact: Medium. 0/97 repos have a Gitea release; only 9 have tags. Releases are therefore not discoverable as versioned artifacts even where tags exist.
- Effort: Low-Medium. Create annotated tags (`git tag -a`), push them explicitly, create Gitea releases for tagged commits, and add `v*` protected-tag rules where release integrity matters.
- Evidence: live tags/releases scan above; Pro Git says annotated tags are checksummed, carry tagger/date/message, can be signed, and `git push` does not transfer tags unless explicitly pushed ([Git Tagging](https://git-scm.com/book/en/v2/Git-Basics-Tagging)); Gitea FAQ requires `git push --tags` plus `gitea admin repo-sync-releases` after migration ([FAQ](https://docs.gitea.com/1.27/help/faq/)); protected tags can restrict who creates or updates tags ([Protected tags](https://docs.gitea.com/1.27/usage/access-control/protected-tags/)).

### O5. Add an owner/label to the 8 open issues and convert them into tracked work

- Impact: Low-Medium. The issues are correctly filed but have 0 labels and 0 assignees, so none will surface in owned or labeled views.
- Effort: Low. Add labels (for example `ops`, `branch-hygiene`) and assign an owner; then close only with evidence.
- Evidence: live issue search shows 8 open issues and `labels=0`, `assignees=0` for all 8; Gitea permissions model distinguishes issue write from repo admin ([Permissions](https://docs.gitea.com/1.27/usage/access-control/permissions/)).

### O6. Decide and document an explicit LFS policy

- Impact: Medium. `LFS_START_SERVER` and `LFS_ALLOW_PURE_SSH` are absent from `app.ini`, so Gitea defaults apply: LFS server off, pure SSH off. If large binary assets exist in repos, they are currently stored directly in Git history.
- Effort: Low for the decision; Medium to enable and back up an LFS store.
- Evidence: live allowlisted config output; Gitea 1.27 cheat sheet defaults `LFS_START_SERVER=false` and `LFS_ALLOW_PURE_SSH=false` ([Config Cheat Sheet](https://docs.gitea.com/1.27/administration/config-cheat-sheet/)); LFS setup requires `LFS_START_SERVER=true` and an LFS path, with optional pure SSH ([Git LFS setup](https://docs.gitea.com/1.27/administration/git-lfs-setup/)). The live 1.27.2 release includes LFS transfer fixes, relevant if LFS is enabled ([1.27.2 release](https://blog.gitea.com/release-of-1.27.2/)).

### O7. Decide and document an explicit mirroring/offsite policy

- Impact: Medium. All 97 repos report `mirror=false`; no pull mirrors are present. If the forge is meant to be an offsite copy, nothing is currently mirroring it; if it is not, that should be recorded so nobody assumes a mirror exists.
- Effort: Medium. Configure push mirrors with scoped credentials and intervals for selected repos, or document "no mirrors" and rely on O8 backups.
- Evidence: live repo scan `REPOS_MIRROR=0`; no `[mirror]` keys in `app.ini`, so defaults apply. Gitea 1.27 mirror docs describe pull and push mirrors, sync-on-push, and `Synchronize Now` ([Mirror Repository](https://docs.gitea.com/1.27/usage/repository/repo-mirror/)); cheat-sheet defaults include mirror enabled, new pull/push mirrors allowed, default interval 8h, minimum 10m ([Config Cheat Sheet](https://docs.gitea.com/1.27/administration/config-cheat-sheet/)).

### O8. Create and test a real backup/restore procedure

- Impact: Critical. No dumps, no backup files, and no Gitea backup cron entry were found in the searched locations. An instance with 97 private repos and all issues/protections in the Gitea DB currently has no verified recovery path.
- Effort: Medium-High. Use snapshots plus `gitea dump`/native DB dump with the instance stopped for consistency, store off-host, and rehearse restore.
- Evidence: SSH `find`/`crontab` results above; Gitea docs require shutdown during backup and list the ZIP contents (`app.ini`, `custom/`, `data/` including LFS and SQLite, `repos/`, `gitea-db.sql`, `log/`) ([Backup and Restore](https://docs.gitea.com/1.27/administration/backup-and-restore/)); upgrade docs recommend stopping Gitea and backing up DB, config, `APP_DATA_PATH`, and external storage before upgrades ([Upgrade from an old Gitea](https://docs.gitea.com/1.27/installation/upgrade-from-gitea/)).

## RISKS

### R1. No verified backup exists in the inspected locations

- Impact: Critical. A host/disk/DB failure could lose all 97 repos, issues, branch protections, and configuration with no tested restore.
- Effort: Medium to create; High to prove with a full restore drill.
- Evidence: `/volume1/homes/mark/git-backups` empty, no `gitea-dump-*.zip` within `/volume1/homes/mark` max depth 4, no `gitea` cron entry; backup docs require stopped-instance consistency ([Backup and Restore](https://docs.gitea.com/1.27/administration/backup-and-restore/)).

### R2. Instance is far behind current upstream stable

- Impact: High. Live Gitea is 1.27.2 (released 2026-08-14) while the GitHub "latest release" API reports `v28.4.0`, published 2026-11-15. 1.27.2 fixed serious CVEs, but later fixes are not present.
- Effort: High. This is a major-version jump; take a full backup, read changelogs for breaking changes, check deprecated config, test restore, then upgrade in a maintenance window.
- Evidence: live `GET /api/v1/version` and SSH `gitea --version`; [GitHub latest release API](https://api.github.com/repos/go-gitea/gitea/releases/latest); [1.27.2 release notes](https://blog.gitea.com/release-of-1.27.2/) list CVE-2026-73804 (token scope bypass), CVE-2026-73800 (`pull_request_target` workflow execution), CVE-2026-73814 (collaborator privilege escalation), and others; upgrade doc warns DB structure changes are not downgrade-safe ([Upgrade](https://docs.gitea.com/1.27/installation/upgrade-from-gitea/)).

### R3. Branch protections are cosmetic beyond force-push blocking

- Impact: High. Normal pushes are enabled on all 7 protected branches, and no status check, approval, signed-commit, or admin-override block is active. A force-push accident is prevented; a bad direct push is not.
- Effort: Medium. See O1/O2; add collaborators before enabling required approvals.
- Evidence: live protection JSON for all 7 repos; protected-branches docs explain each gate ([Protected branches](https://docs.gitea.com/1.27/usage/access-control/protected-branches/)).

### R4. No CI execution path exists

- Impact: High. Zero runners and zero workflow directories mean status checks cannot be satisfied and the 7 protections cannot enforce tests or builds.
- Effort: Medium-High. Register runners, enable repo Actions, add workflows; docs recommend separate machines and Docker ([Actions Quick Start](https://docs.gitea.com/1.27/usage/actions/quickstart/)). 1.27.2 specifically fixed a `pull_request_target` local reusable-workflow vulnerability, so review workflow trust model before adding CI ([1.27.2 release](https://blog.gitea.com/release-of-1.27.2/)).

### R5. `otl-v3` branch sprawl and unmerged work can be lost or mistaken for truth

- Impact: Medium. `otl-v3` has 26 branches including 18 unmerged `courier/ses_*` branches recorded in same-day audit evidence; the old default `agent/otl-deep-re` remains 2 commits ahead of `master` and is unprotected.
- Effort: Medium. Label/archive the snapshot branches, merge or explicitly abandon the courier backlog, and protect `master`.
- Evidence: live `GET /repos/mark/otl-v3/branches?limit=100` -> 26 branches, `master` and `agent/otl-deep-re` both `protected=false`; same-day evidence file `gitea-otl-branches.txt` records the comparison counts and default switch; topic-branch guidance favors merged/deleted short-lived branches ([Branching Workflows](https://git-scm.com/book/en/v2/Git-Branching-Branching-Workflows)).

### R6. Required approvals would currently be self-approvals only

- Impact: Medium. `mark` is the sole observed admin/owner and all 8 checked repos have 0 collaborators. Enabling `required_approvals` before adding reviewers creates a false sense of review or blocks all merges.
- Effort: Low-Medium. Add and verify collaborators/teams first; use status checks and admin-override block immediately.
- Evidence: live `/user` `is_admin=true`, `GET /repos/<repo>/collaborators` -> 0 for 8 repos; Gitea permission and branch-protection docs distinguish write access, official reviewers, and admin bypass ([Permissions](https://docs.gitea.com/1.27/usage/access-control/permissions/), [Protected branches](https://docs.gitea.com/1.27/usage/access-control/protected-branches/)).

### R7. Write-capable admin token used for audit automation

- Impact: Medium. The token file is mode 600 and was handled safely here, but it authenticates as an admin. Reusing it in scripts or CI broadens blast radius; 1.27.2 also fixed token-scope bypass CVEs.
- Effort: Low. Issue a dedicated least-privilege token or runner token for automation; rotate after the upgrade.
- Evidence: token metadata/fingerprint above, `is_admin=true`, 1.27.2 security release ([1.27.2 release](https://blog.gitea.com/release-of-1.27.2/)).

### R8. Release tags are unprotected and releases are absent

- Impact: Low-Medium. 9 repos have tags and none have protected-tag rules were observed/reported here; tags can be moved or deleted without a release record, undermining reproducibility.
- Effort: Low. Add `v*` protected-tag rules and create releases from annotated tags.
- Evidence: live tags/releases scan; protected-tag rule mechanics ([Protected tags](https://docs.gitea.com/1.27/usage/access-control/protected-tags/)); annotated-tag guidance ([Git Tagging](https://git-scm.com/book/en/v2/Git-Basics-Tagging)).

## UPDATES

### U1. Version currency: 1.27.2 -> latest stable 28.4.0

- Impact: High. Live is 1.27.2; upstream latest stable API is v28.4.0 published 2026-11-15.
- Effort: High. Full backup first, read 1.28/28.x changelogs, verify deprecated config options, then stage upgrade and smoke-test web, API, SSH git transport, protections, and runners.
- Evidence: live version calls; [GitHub latest release API](https://api.github.com/repos/go-gitea/gitea/releases/latest); [Gitea upgrade docs](https://docs.gitea.com/1.27/installation/upgrade-from-gitea/) warn that patch versions are compatible but minor upgrades change DB structure and are not downgrade-safe.

### U2. Security posture within 1.27.x is already at the 1.27.2 patch level

- Impact: Medium (positive). The live patch includes fixes for token-scope/HTTP-signature bypass, `pull_request_target` reusable workflow resolution, Jupyter renderer XSS/RCE-adjacent issues, WebAuthn 2FA enforcement, and collaborator privilege escalation.
- Effort: Low. No patch-within-1.27 action needed; validate with `GET /api/v1/version` after any maintenance.
- Evidence: live version 1.27.2; [1.27.2 release notes](https://blog.gitea.com/release-of-1.27.2/).

### U3. Documentation baseline should follow 1.27 docs until an upgrade is completed

- Impact: Medium. Mixing latest/next docs with a 1.27.2 server risks using features such as newer scoped-workflow or enterprise-only protections that are not present here.
- Effort: Low. Pin runbook links to `/1.27/`; re-baseline after upgrade.
- Evidence: 1.27-specific docs used throughout: [Protected branches](https://docs.gitea.com/1.27/usage/access-control/protected-branches/), [Actions Quick Start](https://docs.gitea.com/1.27/usage/actions/quickstart/), [Backup and Restore](https://docs.gitea.com/1.27/administration/backup-and-restore/), [Config Cheat Sheet](https://docs.gitea.com/1.27/administration/config-cheat-sheet/).

### U4. Configuration defaults currently carry the deployment

- Impact: Medium. No LFS, actions, or mirror keys are set; behavior is upstream default. That is acceptable only if the defaults are deliberate and documented.
- Effort: Low. Record the decision in a runbook, then set keys explicitly when capabilities are enabled.
- Evidence: live allowlisted `app.ini` output; [Config Cheat Sheet](https://docs.gitea.com/1.27/administration/config-cheat-sheet/).

## UNKNOWN

### Unknown U1. Backups outside the inspected paths

- Impact if unresolved: Critical. A snapshot/backup may exist elsewhere, but this audit only searched `/volume1/homes/mark` to depth 4 and `/volume1/homes/mark/git-backups`.
- Effort to resolve: Low. Ask the host owner for the authoritative backup job/location and inspect it read-only.
- Evidence: empty `find` and cron output above; backup docs require shutdown-consistent dumps ([Backup and Restore](https://docs.gitea.com/1.27/administration/backup-and-restore/)).

### Unknown U2. Push-mirror configuration and credentials

- Impact if unresolved: Medium. Repo JSON `mirror=false` covers pull mirrors; it does not prove no push mirrors exist.
- Effort to resolve: Low-Medium. Inspect repository Mirror Settings or an admin API/DB view read-only.
- Evidence: live `REPOS_MIRROR=0`; [Mirror Repository](https://docs.gitea.com/1.27/usage/repository/repo-mirror/) documents push mirrors separately.

### Unknown U3. LFS objects actually stored, and external storage

- Impact if unresolved: Medium. Config keys are absent, but LFS objects could exist from a prior configuration or external storage.
- Effort to resolve: Low. Check `APP_DATA_PATH/lfs`, object storage config, and `.gitattributes` in candidate repos read-only.
- Evidence: live config has no `[lfs]` keys; [LFS setup](https://docs.gitea.com/1.27/administration/git-lfs-setup/) and [Config Cheat Sheet](https://docs.gitea.com/1.27/administration/config-cheat-sheet/).

### Unknown U4. Reverse proxy/TLS in front of `ROOT_URL=http://vault:3000/`

- Impact if unresolved: Medium. Absolute links in issues, notifications, and clone URLs may be wrong if `vault` is not resolvable for clients.
- Effort to resolve: Low. Inspect the reverse-proxy config and test the public URL from a client; no config change was made here.
- Evidence: live `ROOT_URL=http://vault:3000/`, `OFFLINE_MODE=true`, API error URL `http://vault:3000/api/swagger`; [Config Cheat Sheet](https://docs.gitea.com/1.27/administration/config-cheat-sheet/).

### Unknown U5. Actions secrets, variables, and scoped-workflow registrations

- Impact if unresolved: Medium. Runner absence is proven; governance of future CI secrets is not.
- Effort to resolve: Low. Review admin/user/repo Actions settings read-only after runners are planned.
- Evidence: `runners.total_count=0`; [Scoped Workflows](https://docs.gitea.com/1.27/usage/actions/scoped-workflows/) warns that source workflow content is visible in consuming repo logs.

### Unknown U6. Full collaborator/team matrix beyond the 8 checked repos

- Impact if unresolved: Medium. 0 collaborators were found in the 7 protected repos plus `otl-v3`; other repos were not checked, and organization teams were not enumerated.
- Effort to resolve: Low. Run `GET /api/v1/repos/<owner>/<repo>/collaborators` for all 97 repos read-only.
- Evidence: live 8-repo collaborator scan; [Permissions](https://docs.gitea.com/1.27/usage/access-control/permissions/).

### Unknown U7. Intent of the 4 nonstandard default branches

- Impact if unresolved: Medium. They may be deliberate active workstreams, not stale defaults; changing them could disrupt work.
- Effort to resolve: Low. Confirm with repo owners and branch commit histories before closing the related issues.
- Evidence: live default-branch list; 3 of the 4 already have open "Reconcile the stale default branch" issues.

### Unknown U8. Upstream breaking changes between 1.27 and 28.4

- Impact if unresolved: High. A major upgrade may change config keys, templates, or API behavior.
- Effort to resolve: Medium. Read the full 28.x release notes/changelog and run a staged upgrade on a restored copy.
- Evidence: latest-release API identifies v28.4.0; upgrade docs require changelog review and deprecated-config checks ([Upgrade](https://docs.gitea.com/1.27/installation/upgrade-from-gitea/)).

## Web sources consulted (all accessed 2026-12-12)

1. https://blog.gitea.com/release-of-1.27.2/
2. https://github.com/go-gitea/gitea/releases/tag/v1.27.2
3. https://docs.gitea.com/1.27/usage/access-control/protected-branches/
4. https://docs.gitea.com/1.27/administration/backup-and-restore/
5. https://docs.gitea.com/1.27/usage/repository/repo-mirror/
6. https://docs.gitea.com/1.27/usage/actions/quickstart/
7. https://docs.gitea.com/1.27/usage/actions/scoped-workflows/
8. https://docs.gitea.com/1.27/usage/repository/code-owners/
9. https://docs.gitea.com/1.27/administration/git-lfs-setup/
10. https://docs.gitea.com/1.27/administration/config-cheat-sheet/
11. https://docs.gitea.com/1.27/installation/upgrade-from-gitea/
12. https://docs.gitea.com/1.27/help/faq/
13. https://docs.gitea.com/1.27/usage/access-control/protected-tags/
14. https://docs.gitea.com/1.27/usage/access-control/permissions/
15. https://git-scm.com/book/en/v2/Git-Branching-Branching-Workflows
16. https://git-scm.com/book/en/v2/Git-Basics-Tagging
17. https://api.github.com/repos/go-gitea/gitea/releases/latest

Stop condition: written with 17 current web sources, live-state evidence, and no state changes.
