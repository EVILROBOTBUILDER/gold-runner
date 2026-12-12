# fleet-git-consolidation - Work Plan

## TL;DR (For humans)
<!-- Fill this LAST, after the detailed plan below is written, so it summarizes the REAL plan. -->
<!-- Plain English for a non-engineer: NO file paths, NO todo numbers, NO wave/agent/tool names. -->

**Who this is for and what changes for them:** You and every agent that reads fleet git state. Today you get stale or conflicting answers about which projects are current; afterwards there is one clean local repo tree that matches the forge, and a single written list of what is retired.

**What you'll get:** A reconciled local repo set (real fleet projects tracked, third-party clones documented but excluded), a proposed retired-repo list with evidence, one canonical repo-identity document, and a hardened forge setup that keeps its web interface and API.

**Why this approach:** The forge is already running and healthy — the Synology has no native Git service installed to switch to, and moving to bare git would lose the web interface and API you want. Retiring is reversible (a flag plus a dated log line), so old projects are set aside without being deleted.

**What it will NOT do:** Delete any repo, force-push, or rewrite history without your explicit say-so; touch the live arcade games or the six claw repos; or move anything to localhost. Any archive or service change asks you first.

**Effort:** Large
**Risk:** High - repo tracking and forge config touch shared truth across seats
**Decisions I made for you:** Keep the existing forge rather than switch (a Synology Git package does exist, installed by the Chair with Plex, but it is bare git-over-SSH with no forge features); track fleet-hosted repositories and ignore upstream clones; treat retirement as reversible archive plus a dated log line; treat the local repo tree's branch tip as in sync with the forge (the earlier conflict report was stale) while its working files still have uncommitted edits to sort out. You can veto any of these.

Your next move: this plan now goes through the mandatory high-accuracy review; after it passes, run /ulw-execute in this session or a new one. Full execution detail follows below.

---

> TL;DR (machine): Large, High risk - reconcile ~/projects gitlinks + dirty tree + unpushed work (reverse two dated ignores explicitly), publish nested then superproject, retire dead repos reversibly with a tracked ledger, harden Gitea 1.27.2, one per-repo truth doc; keep Gitea over the installed Synology Git package (bare SSH git, no forge features); all §2 actions gated.

## Scope
### Affected user and ideal state
**Affected user:** the Chair (Mark), who asks "what is unfinished in git" and expects one truthful answer; and the repo-truth consumers — six claws, ROBIN/orchestration, HERMES — who resolve repo identity and state from it. Today they read ledger/docs and hit stale claims; after, they resolve a repo's canonical forge URL and HEAD from one clean superproject plus Gitea.

| Row | Statement | Reason |
| --- | --- | --- |
| IS-1 | Every fleet project is either a correctly gitlinked nested repo or an explicitly documented third-party clone/exclusion | no ambiguity about what "in the fleet" means |
| GAP-1 | 33 gitlinks on index vs 56 nested git repos found live by `find` at maxdepth 3 (an advisory reported 59 by a different top-level measure — todo 1 re-measures authoritatively). Untracked fleet-hosted: fleet-marquee, fleet-remote-support, media-rip, omo-harness-config, opencode-usage-keeper, rea, fleet-comfyui-projects[UNBORN]. Third-party (GitHub): billion-context, elephant-goldfish-model, creative-library/*, inference/llama-swap, qwenputer, strata-24g, llama.cpp-omni, opencode-docs/repo, thirdparty/awesome-paperclip | superproject never tracked them |
| IS-2 | Superproject worktree has no unparked dirty path (every parked path named with its reason) and its tip matches forge | commits are reproducible; foreign WIP is never silently discarded |
| GAP-2 | ~/projects dirty (fleet-atlas, fleet-control/bots-fleet, fleet-control/evidence/omo-deep-fix-2026-12-10.md), tip 373009e8 in parity 0/0 with forge/registry/stage-b | local edits not committed; earlier "DIVERGED" claim is stale |
| IS-3 | Every repo that should be on the forge has its commits pushed | no work exists only on dam |
| GAP-3 | Several nested HEADs are unfetchable: bots-fleet ahead=1 (HEAD 6494e96 not on forge), whisper.cpp 2 unpushed, llama.cpp HEAD only on a GitHub fork branch, strata-24g 3, billion-context 2. Gitlinking them now would pin dangling SHAs | fleet work vs upstream sync conflated; nested-push-first ordering required |
| IS-4 | Dead/superseded repos retired with one dated REMOVALS.log line and restic as safety net | graveyard-v3 "no backup/archive ritual" |
| GAP-4 | No retirement classification across 97 forge repos; arcade set LIVE, duplicate pair llama-cpp-k2horizon.git / llama.cpp-k2horizon.git | inconsistent naming, no dead-set list |
| IS-5 | Gitea is the center of truth with working web UI/API, and the superproject's `forge` remote resolves to it (`vault-forge:mark/projects.git` → 192.168.1.88 Gitea) | Chair's standing directive |
| GAP-5 | Gitea 1.27.2 is a manual binary, API signed-in-only AND no token provisioned (no tea config, no Gitea token in env) — repo archive/label automation is blocked. A Synology **Git** package IS installed (Git 2.39.1-1079, package id `Git`, status stopped, `/var/packages/Git/target/bin/git-shell` in `/etc/shells`) alongside Plex 1.43.5 (listening :32400). It provides bare git-over-SSH tooling only — no web UI, API, push-create, archive flags or org model — so it cannot replace Gitea as center of truth | user asked about switching; answer remains no, but the earlier premise "no native Git package" was WRONG (bare `synopkg` was off-PATH; full path `/usr/syno/bin/synopkg list` found it); token is a new §2 decision |
| IS-6 | A repo's canonical identity is its forge URL and HEAD, recorded once | no cross-seat "which repo is current" disputes |
| GAP-6 | Path-with-space gitlink `inference/Dam and Nest Inference audit and improvement` breaks naive gitlink checks; duplicate repo name pair | naming inconsistent |

### Must have
- A fresh, command-backed inventory of the superproject gitlink set vs disk repos vs forge repos, saved as an evidence artifact.
- A written classification of every untracked nested repo into fleet-owned (gitlink) or third-party (gitignore + document), with the origin URL as evidence.
- A clean ~/projects worktree and a verified parity statement against forge.
- A proposed retirement list with per-repo evidence, each retirement a reversible archive flag + one dated REMOVALS.log line, gated on a fresh Chair §2 approval.
- A Gitea center-of-truth config assessment with the native-Git-switch question answered by evidence.
- A single canonical inventory/truth doc (one row per fleet repo: path, forge URL, verified HEAD) as the new read surface for the Chair and repo-truth consumers.

### Must NOT have (guardrails, anti-slop, scope boundaries)
- Never delete a repo, force-push, rewrite shared history, or rotate credentials without a fresh §2 Chair approval in the current words.
- Never archive or restart any live service (Gitea included), or publish/release, without §2 approval.
- Never archive any arcade/game repo or claw-* repo — they are live at www.jumex.org.
- Never migrate the fleet's forge to the Synology Git package (bare git-over-SSH, no forge features) or move Gitea to localhost; the installed Git and Plex packages are the Chair's and are left untouched.
- Never re-litigate settled topology (llama on dam, Strata on nest), never edit product code, never treat the stale "DIVERGED" claim as current truth.
- Never gitlink a HEAD that is not reachable from a fetchable remote (no dangling SHAs); never use `git add -A` from the root (explicit pathspecs only); never `git add bots-fleet` (it is a mode-120000 symlink to fleet-control/bots-fleet); never push the superproject before the nested repo (broken pins).
- Never read or print stored credentials; provision a Gitea token only via a fresh §2 Chair approval.

## Verification strategy
> Zero human intervention - all verification is agent-executed.
- Test decision: **tests-after** (this is an infrastructure/state change; no unit-test framework applies). Every assertion is a read-only git/ssh/curl command whose exact stdout is the evidence artifact; failure = command output that contradicts the acceptance criterion, captured verbatim — never a fabricated pass.
- Evidence: `.omo/evidence/fleet-git-consolidation/<date>/task-<N>-fleet-git-consolidation.txt` (outside ulw-loop, use `.omo/evidence/`); every robot reviewer and human gate reads these artifacts.
- Before any state-changing command, the executor re-runs the read-only probe and asserts the precondition; on mismatch it stops with UNKNOWN + the command output, never guesses or retries blindly.
- §2 gates are human: the executor emits a one-plain-question block and stops the affected todo until the Chair's current words arrive. A gated todo left unapproved is reported as BLOCKED with the exact question, never silently skipped or pre-authorized.

## Execution strategy
### Parallel execution waves
> Two todos share a wave unless one reads what the other produces or both write the same file, generated artifact, schema, port or branch; shared setup (install, codegen, fixture, test server) is ONE todo the others depend on; every edge names its reason.

- **Wave 1 — Read-only baseline (parallel, no dependencies):** todos 1-4. All four are read-only probes writing distinct evidence artifacts; no shared mutable state, so they run concurrently.
- **Wave 2 — Local reconciliation (STRICTLY SERIALIZED after Wave 1):** todo 5 (worktree) → todo 6 (gitignore reversal + gitlinks) → todo 7 (third-party ignore + exclusion doc) → todo 8 (truth doc, also needs todo 2/3). Reason: 5, 6, and 7 all mutate the same `/home/mark/projects/.gitignore`, superproject index, and worktree; concurrent commits would collide on `.git/index.lock`. Todo 8 reads todo 6's gitlink set and writes a doc in the same tree, so it follows 6. They are NOT parallel.
- **Wave 3 — Publishing + retirement (parallel after Wave 2, each §2-gated):** todos 9-12, then todo 13 after 9. Each requires a fresh Chair approval; they touch different repos/services and can proceed in any order once approved. No todo may assume approval from the plan's approval gate — that gate authorized writing the plan only. Todo 12 (Gitea token) enables todo 10's API path but is NOT a blocker: todo 10's UI fallback is Chair-driven. Todo 9 (nested pushes) must finish before todo 13 (superproject push) so the pinned SHAs are fetchable.
- **Wave 4 — Final verification:** F1-F4 in parallel after all todos, then surface results and wait for explicit okay.

### Dependency matrix
| Todo | Writes (files, shared state) | Depends on (reason) | Blocks |
| --- | --- | --- | --- |
| 1 | evidence inventory artifact | none (read-only) | 5,6,7 |
| 2 | untracked classification artifact | none (read-only) | 6,7,8,9 |
| 3 | retirement candidate artifact | none (read-only) | 10 |
| 4 | Gitea assessment artifact | none (read-only) | 11,12 |
| 5 | ~/projects worktree + index | 1 (needs baseline to decide commit vs park) | 6,7 |
| 6 | ~/projects gitlinks + .gitignore reversal + REPO-HYGIENE reversal line | 1,2,5 (needs classification + clean index) | 8,9 |
| 7 | ~/projects .gitignore + exclusion doc | 1,2,5 (needs classification + clean index) | 9 |
| 8 | canonical per-repo inventory/truth doc | 1,2,3,6 (needs classification + gitlink set settled) | 10,11 |
| 9 | forge pushes for all deferred fleet repos (§2) | 2,5,6 (deferred list + local state settled) | 13, F3 |
| 10 | forge repo flags + REMOVALS.log (§2) | 3,8 (candidate + truth doc); token from 12 optional (UI fallback) | F3 |
| 11 | Gitea app.ini (§2) | 4,8 (assessment + truth doc) | F3 |
| 12 | Gitea token provision (§2) | 4 (assessment shows no token) | 10 (optional API path) |
| 13 | superproject registry/stage-b push (§2) | 5,6,7,8,9 (local commits + nested pushes first) | F3, IS-2, IS-3 |
| --- | --- | --- | --- |

## Todos
> Implementation + Test = ONE todo. Never separate.
<!-- APPEND TASK BATCHES BELOW THIS LINE WITH edit/apply_patch - never rewrite the headers above. -->

- [x] 1. Refresh baseline inventory and evidence snapshot
  What to do / Must NOT do: re-run the read-only probes and save verbatim output: `git -C /home/mark/projects status --short --branch`; `git -C /home/mark/projects rev-parse registry/stage-b` and `rev-parse forge/registry/stage-b` after `git fetch forge registry/stage-b`; for every already-gitlinked fleet repo, `git -C <repo> rev-list --count HEAD --not --remotes` (IS-3 proof); `git -C /home/mark/projects ls-files --stage | awk '$1=="160000"'` (33 gitlinks, space-in-path handled by reading full lines, not `for` word-splitting); `find /home/mark/projects -maxdepth 3 -name .git -type d` (56 repos); `timeout 15 ssh -o ConnectTimeout=10 mark@192.168.1.88 'ls -1 ~/git/mark/'` (97 forge repos). Must NOT truncate paths at spaces or filter away warning lines into silence; keep raw stdout.
  Closes: GAP-1, GAP-2
  Parallelization: Wave 1 | Blocked by: none | Blocks: 5,6,7
  Recommended task executor category: quick
  References (executor has NO interview context - be exhaustive): /home/mark/projects (superproject); draft `fleet-git-consolidation` Findings F1-F3; RULES.md §6 (evidence or UNKNOWN).
  Acceptance criteria (agent-executable): evidence file contains all five command outputs; gitlink count and disk-repo count are numeric; forge repo count is numeric; a pass over ALL already-gitlinked fleet repos records `git -C <repo> rev-list --count HEAD --not --remotes` per repo (closes IS-3 proof scope); any command that fails is recorded with its exit code, not omitted.
  QA scenarios (exact tool + invocation): happy = `tool.bash` with the five commands, exit 0, counts 33/56/97; failure = inject a deliberately wrong path (`/home/mark/nope`) and assert the artifact records the error string instead of a fabricated count. Evidence `.omo/evidence/fleet-git-consolidation/<date>/task-1-fleet-git-consolidation.txt`.
  Commit: N | evidence artifact only (gitignored under .omo/evidence/)

- [x] 2. Classify untracked nested repos fleet vs third-party
  What to do / Must NOT do: for each repo on disk but not gitlinked (from todo 1; exclude diagram-design which is already a 160000 gitlink), read ALL configured remotes with `git -C <repo> remote -v` and `.git/config`; classify BY ANY CONFIGURED REMOTE URL (not only `origin` — several fleet repos such as fleet-marquee, fleet-remote-support, diagram-design, obsidian-skills have ONLY a `forge` remote): fleet-hosted = ANY remote URL contains `vault-forge:` or `192.168.1.88` or `vault:3000`; third-party = ALL remotes point to github.com/other hosts and none to the forge; UNKNOWN = no configured remote at all. Hosting decides canonical identity: a repo mirrored onto the forge (diagram-design ← cathrynlavery/diagram-design, obsidian-skills ← kepano/obsidian-skills) is fleet-hosted for this plan, with its upstream lineage recorded in the truth doc (todo 8), not treated as third-party. Verified examples: fleet-hosted = fleet-marquee, fleet-remote-support, media-rip, omo-harness-config, opencode-usage-keeper, rea, fleet-comfyui-projects[UNBORN], superpowers, diagram-design, obsidian-skills; third-party = billion-context (github.com/ranxianglei/billion-context.git — NOT fleet, ahead=2), elephant-goldfish-model, creative-library/*, inference/llama-swap, qwenputer, strata-24g, llama.cpp-omni, opencode-docs/repo, thirdparty/awesome-paperclip. NOTE: diagram-design is ALREADY a gitlink (`git ls-files --stage` shows mode 160000 @ 639d4b5c) — exclude it from the untracked classification; obsidian-skills is not. Already-tracked upstream gitlinks (ComfyUI, ComfyUI-Manager, whisper.cpp, llama.cpp) are PRE-EXISTING DEBT — note but do not reclassify. UNKNOWN rows get a delivering todo: todo 2 writes each UNKNOWN path into the truth doc as "unclassified — left untracked, reason: no remote" and neither todo 6 nor todo 7 touches it; the Chair can classify later. Must NOT classify by directory name; every row carries its exact remote URLs.
  Closes: GAP-1
  Parallelization: Wave 1 | Blocked by: none | Blocks: 6,7,8,9
  Recommended task executor category: unspecified-low
  References: /home/mark/projects/*/.git/config (ALL remote URLs); fleet-control/docs/REPO-HYGIENE-2026-12-05.md:115-119; diagram-design/README.md:5,107,116-157 and obsidian-skills/README.md:10,17 (upstream lineage).
  Acceptance criteria: classification artifact lists every untracked repo with ALL remote URLs and a fleet/third-party/UNKNOWN verdict; fleet-marquee and the three other forge-only repos are fleet-hosted (not UNKNOWN); billion-context is third-party; every UNKNOWN row appears in the truth doc with a reason; zero rows without evidence.
  QA scenarios: happy = forge-only remote classified fleet-hosted, GitHub-only third-party, no-remote UNKNOWN with truth-doc row; failure = a forge-only repo labeled UNKNOWN triggers assertion failure. Evidence `task-2-fleet-git-consolidation.txt`.
  Commit: N | classification artifact

- [x] 3. Classify retirement candidates across forge repos
  What to do / Must NOT do: enumerate the 97 forge repos from todo 1; produce a proposed dead/superseded list using dated evidence — REMOVALS.log entries, duplicate naming (llama-cpp-k2horizon vs llama.cpp-k2horizon), repos with no live consumer and no forge counterpart. Explicitly EXCLUDE all arcade/game repos (ARCADE-INVENTORY-2026-12-10.md, ARCADE-ROSTER-2026-12-09.md — LIVE at www.jumex.org) and all claw-* repos. Must NOT propose deletion; only reversible archive + dated ledger line. Must NOT include a repo without a dated retirement artifact — mark UNKNOWN instead.
  Closes: GAP-4, GAP-6
  Parallelization: Wave 1 | Blocked by: none | Blocks: 10
  Recommended task executor category: deep-low
  References: fleet-control/REMOVALS.log; fleet-control/docs/ARCADE-INVENTORY-2026-12-10.md; ARCADE-ROSTER-2026-12-09.md; fleet-graveyard-archive-first SKILL.md (v3); RULES.md §2.
  Acceptance criteria: candidate artifact has one row per proposed repo with the dated evidence pointer and an explicit "arcade/claw excluded" section naming the excluded sets; zero deletion proposals.
  QA scenarios: happy = candidate list non-empty or explicitly empty with reason; failure = an arcade repo accidentally in the candidate list triggers an assertion failure and removal. Evidence `task-3-fleet-git-consolidation.txt`.
  Commit: N | candidate artifact

- [x] 4. Re-verify Gitea and native-git-switch facts
  What to do / Must NOT do: on vault (`ssh mark@192.168.1.88`) verify: `gitea --version`, `grep` the relevant keys in `/volume1/homes/mark/gitea/custom/conf/app.ini`, `ls -la /volume1/homes/mark/gitea/gitea.db`, `curl -s -o /dev/null -w '%{http_code}' http://192.168.1.88:3000/`, REST API signed-in-only response, and the package inventory via the FULL PATH `/usr/syno/bin/synopkg list` (a bare `synopkg` is off-PATH — this exact mistake produced a false "no Git package" claim in planning). Record that the `Git` package (2.39.1-1079, stopped, git-shell in /etc/shells) and `PlexMediaServer` (1.43.5, :32400) are installed by the Chair; record that only Gitea listens on :3000 and provides the forge. Must NOT change config, start/stop any package, or restart anything; read-only. Must NOT conclude absence from one failed command — corroborate with process + listen + full-path package evidence.
  Closes: GAP-5, IS-5
  Parallelization: Wave 1 | Blocked by: none | Blocks: 11,12
  Recommended task executor category: quick
  References: draft Findings F5-F6; /volume1/homes/mark/gitea/custom/conf/app.ini (vault path); /home/mark/projects/.git/config (forge remote = vault-forge:mark/projects.git).
  Acceptance criteria: assessment artifact states Gitea version 1.27.2, push-create true, registration disabled, signin-view required, force-private, ROOT_URL, API behavior; the Synology `Git` package (2.39.1-1079) and Plex (1.43.5) as installed with their states; the verdict that Git is bare-SSH tooling and Gitea remains the forge, with full-path `synopkg` + process + listen corroboration; AND that `git -C /home/mark/projects remote get-url forge` resolves to the Gitea host (192.168.1.88 / vault:3000), confirming IS-5's remote premise.
  QA scenarios: happy = all facts including the installed Git/Plex packages present; failure = if the full-path package scan is skipped, the artifact is rejected as the known probe bug — never report "no package" from an off-PATH command. Evidence `task-4-fleet-git-consolidation.txt`.
  Commit: N | assessment artifact

- [x] 5. Resolve dirty superproject worktree
  What to do / Must NOT do: inspect every dirty path from todo 1 (`git -C /home/mark/projects status --short`). For changes that are ours and correct (committed fleet edits), commit them per-repo with a clear message; for changes that are foreign WIP or not understood, leave them untouched and record as BLOCKED/parked with the exact diff. Must NOT revert or discard another seat's work, must NOT `git add -A` blindly, must NOT push (that is todo 9 / §2). Committing locally is routine per RULES §4.
  Closes: GAP-2
  Parallelization: Wave 2 | Blocked by: 1 | Blocks: 6,7
  Recommended task executor category: deep-low
  References: RULES.md §4 (routine commits need no asking), §10 (no archive ritual); todo 1 artifact.
  Acceptance criteria: `git -C /home/mark/projects status --short` contains NO unparked dirty path; every remaining dirty path appears in the parking record with its exact path and one-line reason; no foreign WIP was committed or discarded. This matches restated IS-2.
  QA scenarios: happy = clean worktree or all remaining paths parked with reasons; failure = inject an unknown untracked file and assert it is parked (not committed, not dropped) and F4 would accept it under the restated IS-2. Evidence `task-5-fleet-git-consolidation.txt`.
  Commit: Y | chore(projects): reconcile superproject worktree (only files the task touched)

- [x] 6. Gitlink fleet-owned untracked repos
  What to do / Must NOT do: (a) NAME THE REVERSAL: `/home/mark/projects/.gitignore` lines 84-89 ignore `/billion-context/`, `/elephant-goldfish-model/`, `/fleet-comfyui-projects/`, `/fleet-marquee/`, `/fleet-remote-support/` by deliberate 2026-12-05 decision (commit a5b5c2c1, recorded in REPO-HYGIENE-2026-12-05.md:115-119). The Chair's current word reverses the fleet-hosted part only: remove the ignore lines for `/fleet-marquee/` and `/fleet-remote-support/` ONLY AFTER that repo is actually gitlinked (todo 6(d) / todo 9 post-push); if a repo is deferred to todo 9, leave its ignore line in place until the gitlink lands, so no unparked `??` path breaks IS-2. Append a dated 2026-12-12 reversal line to REPO-HYGIENE-2026-12-05.md with a SUPERSEDED marker in `fleet-control/memory/DECISIONS.md` (RULES §5 requires a dated marker for a settled decision — the plan's approval is the Chair's current word), naming the two paths and timing. LEAVE the third-party ignores (`/billion-context/`, `/elephant-goldfish-model/`) and the unborn `/fleet-comfyui-projects/` ignore intact. (b) For each fleet-hosted repo from todo 2, FIRST `git -C <repo> fetch forge` (or its configured fleet remote) so refs are current, THEN assert HEAD fetchable — `git -C <repo> rev-list --count HEAD --not --remotes` must be 0 AND `git -C <repo> ls-remote <forge-url> | grep $(git -C <repo> rev-parse HEAD)` must return the HEAD sha; if either fails, record the repo as DEFERRED to todo 9 and do NOT gitlink it now (no circular push-first requirement). (c) fleet-comfyui-projects is UNBORN — cannot be gitlinked; stays ignored. (d) `git -C /home/mark/projects add -- "<path>"` (quote space-in-path; never word-split or `git add -A`). Use the real path `fleet-control/bots-fleet`, never the root symlink `bots-fleet` (mode 120000). Commit with explicit pathspec (`git commit <path>` per project AGENTS.md); NEW gitlinks need `git add` once before pathspec commit works. Must NOT gitlink third-party or unfetchable repos, must NOT rewrite nested history, must NOT push.
  Closes: GAP-1
  Parallelization: Wave 2 | Blocked by: 1,2,5 | Blocks: 9
  Recommended task executor category: deep-low
  References: /home/mark/projects/.gitignore:84-89; fleet-control/docs/REPO-HYGIENE-2026-12-05.md:115-119; SKILL dam-monorepo-layout; project AGENTS.md git convention.
  Acceptance criteria: ignore line for a fleet path removed ONLY after that path is gitlinked (deferred repos keep their ignore); third-party ignores intact; dated reversal + DECISIONS.md SUPERSEDED marker recorded; gitlink count increases by exactly the number of fetchable fleet-hosted repos added; each new SHA equals nested `rev-parse HEAD` AND is on a fetchable remote; zero dangling SHAs; unborn repo not added; `git status --short` shows no unparked `??` path.
  QA scenarios: happy = two ignores removed + fetchable gitlinks with matching SHAs; failure = inject a third-party path into .gitignore removal and assert the guardrail rejects it; inject an unfetchable HEAD and assert it is deferred, not gitlinked; inject root symlink `bots-fleet` and assert real path used. Evidence `task-6-fleet-git-consolidation.txt`.
  Commit: Y | chore(projects): gitlink fleet-owned nested repos

- [x] 7. Gitignore and document third-party clones
  What to do / Must NOT do: for EACH third-party repo from todo 2, first run `git -C /home/mark/projects check-ignore -v <path>`. Already-ignored paths (billion-context, elephant-goldfish-model, creative-library/, inference/llama.cpp-omni, inference/strata-24g, opencode-docs/, inference/qwenputer [.gitignore:74], thirdparty/ [covers awesome-paperclip, .gitignore:56]) need NO new rule; record them in the exclusion doc as "already ignored". Add ignore entries only for third-party paths `check-ignore` shows uncovered (e.g. inference/llama-swap if uncovered). Record the unborn fleet repo `fleet-comfyui-projects` in the exclusion doc as "UNBORN, not gitlinkable, ignore retained" (fleet-hosted but no HEAD). Write the canonical exclusion doc: one row per excluded path (path, origin URL, why excluded, ignore status). Must NOT delete a third-party clone; they remain useful locally, just untracked.
  Closes: GAP-1
  Parallelization: Wave 2 | Blocked by: 1,2,5 | Blocks: 9
  Recommended task executor category: unspecified-low
  References: todo 2 artifact; /home/mark/projects/.gitignore; REPO-HYGIENE-2026-12-05.md:115-119.
  Acceptance criteria: `git check-ignore -v` shows every third-party path as ignored (newly or pre-existing); exclusion doc lists every excluded path with URL and ignore status; zero duplicate ignore rules.
  QA scenarios: happy = all third-party paths ignored with documented status; failure = inject a fleet-owned path into .gitignore and assert F4 flags it; assert no duplicate ignore line for an already-ignored path. Evidence `task-7-fleet-git-consolidation.txt`.
  Commit: Y | docs(projects): document and ignore third-party clones

- [x] 8. Write canonical repo-identity and inventory truth doc (delivers IS-6)
  What to do / Must NOT do: write ONE canonical doc at EXACTLY `/home/mark/projects/fleet-control/docs/REPO-INVENTORY-2026-12-12.md` (the "single inventory/truth doc" from Must have) containing: (a) a PER-REPO TABLE with one row per fleet repo — exact path, forge URL (canonical `vault-forge:mark/<repo>.git`), and HEAD sha (from `git -C <path> rev-parse HEAD`), including the space-in-path gitlink `inference/Dam and Nest Inference audit and improvement` verbatim with its verified parity, plus every UNKNOWN row from todo 2 marked "unclassified, reason: no remote" and upstream-mirrored repos (diagram-design, obsidian-skills) with their GitHub lineage noted; (b) the llama-cpp-k2horizon vs llama.cpp-k2horizon pair with which name the active fleet config references (default: llama.cpp-k2horizon) and the other flagged for archive in todo 10. Must NOT archive either repo here; documentation only. Every row's HEAD sha must be verified by command, not recalled.
  Closes: GAP-6, IS-6
  Parallelization: Wave 2 | Blocked by: 1,2,3,6 | Blocks: 10,11
  Recommended task executor category: writing
  References: todo 1/3/6 artifacts; draft Findings F2, F7; bots-fleet config references.
  Acceptance criteria: the per-repo table has exactly one row per fleet repo (path + forge URL + HEAD sha), including the space-in-path entry; `fleet-comfyui-projects` has an explicit "UNBORN, not gitlinkable, no HEAD" row (the only allowed exception to the no-HEAD-less-rows rule); both duplicate names present with config-reference evidence; diagram-design listed as already-gitlinked (160000), not untracked.
  QA scenarios: happy = one row per fleet repo with verified HEAD + forge URL; failure = a missing HEAD or a duplicate row triggers assertion failure; config reference ambiguous marks duplicate decision UNKNOWN. Evidence `task-8-fleet-git-consolidation.txt`.
  Commit: Y | docs(fleet-control): canonical repo identity and naming

- [x] 9. Push all unpushed fleet-hosted work (§2 gate)
  What to do / Must NOT do: collect the DEFERRED list from todo 6 (fleet-hosted repos whose HEAD was unfetchable) plus the known bots-fleet case (`rev-list --count forge/master..master` = 1, behind=0). For EACH, ask the Chair one plain §2 question (publishing) naming the repo and branch; STOP until answered; on approval push that branch to its forge remote. THEN, after each successful push, complete todo 6(c)-(d) for that repo — run `git -C /home/mark/projects add -- "<path>"` and commit with explicit pathspec — so a deferred repo ends up GITLINKED, not left in limbo. This is nested-push-first ordering per GAP-3. billion-context and other GitHub-origin repos are NOT fleet work — never push or gitlink them. Must NOT force-push, must NOT treat the plan's approval as this approval.
  Closes: GAP-3, GAP-1
  Parallelization: Wave 3 | Blocked by: 2,5,6 + fresh Chair §2 approval | Blocks: F3
  Recommended task executor category: deep-low
  References: RULES.md §2; todo 1/5/6 artifacts; draft Finding F4.
  Acceptance criteria: every fleet-hosted repo on the deferred list has `rev-list --count HEAD --not --remotes` = 0 after an approved push AND is present as a gitlink in `git ls-files --stage` with a matching fetchable SHA; bots-fleet `rev-list --count forge/master..master` = 0; no GitHub-origin repo pushed or gitlinked; if no approval, todo stays BLOCKED with the exact question and forge unchanged.
  QA scenarios: happy = all deferred fleet repos fetchable AND gitlinked after approved push; failure = approval absent records BLOCKED with unchanged forge and no new gitlinks; inject billion-context and assert it is NOT pushed or gitlinked. Evidence `task-9-fleet-git-consolidation.txt`.
  Commit: Y (local state) | chore(bots-fleet): sync master to forge

- [x] 10. Retire dead repos (reversible archive + dated ledger)
  What to do / Must NOT do: for each repo in todo 3's candidate list, ask the Chair one plain §2 question naming the exact repos (delete-beyond-cleanup / hard-to-undo); STOP until answered. On approval, set the Gitea archive flag via the signed-in API (uses todo 12's token IF approved); without a token, the archive step is Chair-driven via the Gitea web UI — the agent does NOT drive a browser or read stored credentials, it reports what the Chair must click and waits for the Chair's done confirmation. Append one dated line per repo to the ledger: `/home/mark/projects/fleet-control/REMOVALS.log` is NOT tracked and is matched by `.gitignore:25:*.log` (verified 2026-12-12), so either `git -C /home/mark/projects add -f -- fleet-control/REMOVALS.log` and commit it, or append to a NEW tracked `fleet-control/docs/RETIREMENTS-2026-12-12.md` — state the choice in the artifact. `fleet-control` is NOT its own git repo (`rev-parse --show-toplevel` = `/home/mark/projects`), so its docs commit to the superproject. Must NOT delete any repo, must NOT touch arcade/claw repos, must NOT archive without approval.
  Closes: GAP-4, GAP-6
  Parallelization: Wave 3 | Blocked by: 3,8 + fresh Chair §2 approval | Blocks: F3 (token from todo 12 optional API path; UI archive Chair-driven)
  Recommended task executor category: deep-high
  References: RULES.md §2, §10; fleet-graveyard-archive-first SKILL.md v3; REMOVALS.log; todo 3/8/12 artifacts.
  Acceptance criteria: each retired repo shows archived=true in Gitea (API output or Chair's UI confirmation) and has exactly one dated ledger line in a TRACKED file (verify with `git ls-files --error-unmatch`); zero repos deleted; an unapproved candidate remains active and is reported BLOCKED.
  QA scenarios: happy = N repos archived + N ledger lines; failure = inject an arcade repo into the list and assert the guardrail rejects it before any flag flips. Evidence `task-10-fleet-git-consolidation.txt`.
  Commit: Y | docs(fleet-control): retire dead repos with dated ledger

- [x] 11. Harden Gitea as center of truth
  What to do / Must NOT do: from todo 4's assessment, propose concrete app.ini changes (keep push-create true, registration disabled, signin-view required, force-private; document ROOT_URL and API access model) and the repo-naming fix from todo 8. Any change to the running Gitea config requires a restart → one plain §2 question (deploy/restart a live service); STOP until answered. Must NOT move Gitea to localhost, must NOT add a Synology native Git Server, must NOT rotate credentials.
  Closes: GAP-5
  Parallelization: Wave 3 | Blocked by: 4,8 + fresh Chair §2 approval | Blocks: F3
  Recommended task executor category: deep-high
  References: RULES.md §2; todo 4/8 artifacts; /volume1/homes/mark/gitea/custom/conf/app.ini.
  Acceptance criteria: final app.ini matches the approved proposal and `curl` :3000 returns 200 after any approved restart; if no approval, config unchanged and todo reported BLOCKED with the question.
  QA scenarios: happy = health 200 + documented config; failure = inject a localhost ROOT_URL and assert F1 rejects it. Evidence `task-11-fleet-git-consolidation.txt`.
  Commit: Y | chore(gitea): harden center-of-truth config (repo-first, then sync)

- [x] 12. Provision a Gitea token for repo automation (§2 gate)
  What to do / Must NOT do: todo 4 established the Gitea REST API is signed-in-only and no token exists (no tea config, none in env) — so the archive flags in todo 10 cannot be set by automation. Ask the Chair one plain §2 question (credentials/keys are Chair-only) for a scoped token; STOP until answered. On approval, use the Chair-provided token via the keystore/secret file — never print it, never commit it, fingerprint only (sha256 first 8 hex). If no token is approved, todo 10 falls back to the vault-side Gitea UI/CLI path or is reported BLOCKED. Must NOT rotate any existing credential, must NOT read or echo stored secrets.
  Closes: GAP-5
  Parallelization: Wave 3 | Blocked by: 4 + fresh Chair §2 approval | Blocks: 10
  Recommended task executor category: deep-low
  References: RULES.md §2 (rotate credentials/keys); todo 4 artifact (API signed-in-only, no token); memory system/keymaster (never print keys).
  Acceptance criteria: a scoped token is available to the automation without ever appearing in an artifact (fingerprint only), OR the todo is reported BLOCKED with the exact §2 question and todo 10 uses a non-API path. Zero secret values in evidence.
  QA scenarios: happy = token fingerprint recorded, API `GET /api/v1/version` succeeds with the token header; failure = approval absent records BLOCKED and no token file is created. Evidence `task-12-fleet-git-consolidation.txt`.
  Commit: N | no secret ever committed

- [x] 13. Push the superproject registry/stage-b to forge (§2 gate)
  What to do / Must NOT do: after todo 9's nested pushes are approved and done (so all pinned SHAs are fetchable), re-verify `git -C /home/mark/projects rev-list --left-right --count registry/stage-b...forge/registry/stage-b` locally, then ask the Chair one plain §2 question (publishing) and STOP until answered. On approval run `git -C /home/mark/projects push forge registry/stage-b:registry/stage-b`. Must NOT force-push, must NOT push before todo 9, must NOT treat the plan's approval as this approval. This delivers IS-2's "tip matches forge" clause and IS-3 for the superproject.
  Closes: IS-2, IS-3
  Parallelization: Wave 3 | Blocked by: 5,6,7,8,9 + fresh Chair §2 approval | Blocks: F3
  Recommended task executor category: deep-low
  References: RULES.md §2; todos 5-9 artifacts; draft Finding F1.
  Acceptance criteria: `git -C /home/mark/projects rev-list --count forge/registry/stage-b..registry/stage-b` = 0 after an approved push (or todo BLOCKED with the exact question and forge unchanged if no approval); no force-push.
  QA scenarios: happy = ahead N→0 after approved push; failure = approval absent records BLOCKED with unchanged forge and nonzero ahead; inject a nested repo whose SHA is not yet pushed and assert todo 13 refuses to push. Evidence `task-13-fleet-git-consolidation.txt`.
  Commit: Y (local state) | chore(projects): publish reconciled registry/stage-b

## Final verification wave
> Runs in parallel after ALL todos. ALL must APPROVE. Surface results and wait for the user's explicit okay before declaring complete.
- [x] F1. Plan compliance audit
  Check every todo's acceptance artifact exists and matches its criterion; verify no §2 action happened without its recorded Chair approval; verify the Must NOT list held (zero deletions, zero force-pushes, zero arcade/claw archives, zero localhost moves). Approve only if all pass.
- [x] F2. Code quality review
  Review the committed diffs in ~/projects (gitlink additions, .gitignore, exclusion doc, canonical repo doc, REMOVALS.log lines) for correctness and scope — no stray edits, no foreign WIP committed, space-in-path handled. Approve only if clean.
- [x] F3. Real manual QA
  Run live read-only probes against the real surfaces: `git -C /home/mark/projects status --short --branch` (clean), re-count gitlinks vs disk repos, `git -C /home/mark/projects/fleet-control/bots-fleet rev-list --count forge/master..master` (0 if approved push), `curl http://192.168.1.88:3000/` (200), and Gitea archive flags match the verified ledger. Approve only if observed state equals the plan's claims.
- [x] F4. Ideal-state fidelity
  Walk the IS-1..IS-6 table 1:1 against delivered state, using each IS row's RESTATED wording (notably IS-2 = no unparked dirty path with every parked path named, AND tip matches forge via todo 13). Any shortfall becomes a new `- [ ] N.` todo row, never a note. Approve only if all six IS rows hold. The user's explicit okay is still required after all four approve.

## Commit strategy
- Per-repo commits in the repo each todo touched (superproject ~/projects, fleet-control for ledger/docs, bots-fleet for its push). Never commit foreign/other-seat WIP. Keep the plan/draft/evidence under `.omo/` (gitignored; not swept into fleet commits).
- Commit message convention: `chore(scope): summary`, `docs(scope): summary`. Every state-changing todo records its commit SHA in its evidence artifact.
- No push without §2 approval (todo 9); no Gitea config commit without the §2 restart approval (todo 11). The Chair's plan approval is not a push/deploy approval.

## Success criteria
> One row per IS row. The plan is complete only when every IS row has a delivering todo and a proving QA scenario; F4 checks the delivered behavior against these rows 1:1, and a shortfall becomes new `- [ ] N.` rows, never a note.
| IS | Delivering todo(s) | Proving QA scenario | Evidence |
| --- | --- | --- | --- |
| IS-1 | 2,6,7 | todo 6 count assertion + todo 7 ignored-path assertion | `.omo/evidence/fleet-git-consolidation/<date>/task-6-*.txt`, `task-7-*.txt` |
| IS-2 | 1,5,13 | todo 5 no-unparked-path + every parked path named with reason; todo 13 tip-parity assertion | `task-5-*.txt`, `task-13-*.txt` |
| IS-3 | 9,13 | todo 9 nested ahead→0; todo 13 superproject ahead→0 (or BLOCKED if no §2 approval) | `task-9-*.txt`, `task-13-*.txt` |
| IS-4 | 3,10 | todo 10 archived-true + one-dated-ledger-line assertion; arcade guardrail rejection | `task-10-fleet-git-consolidation.txt` |
| IS-5 | 4,11,12 | todo 4 forge-remote-resolves-to-Gitea assertion; todo 11 health-200 + documented config; todo 12 token-or-BLOCKED | `task-4-*.txt`, `task-11-*.txt`, `task-12-*.txt` |
| IS-6 | 1,3,8 | todo 8 per-repo table: one row per fleet repo with path + forge URL + verified HEAD, plus both duplicate names | `task-8-fleet-git-consolidation.txt` |
