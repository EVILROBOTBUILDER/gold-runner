# Task 3 - Classify retirement candidates across forge repos

- Date: 2026-12-12 (read-only; no archive flags, no deletions, no Gitea changes)
- Scope source: 97-repo forge inventory, `timeout 20 ssh mark@192.168.1.88 'ls -1 ~/git/mark/'` (97 repo names after dropping the 3 OpenSSH post-quantum warning lines)
- Evidence sources: `/home/mark/projects/fleet-control/REMOVALS.log`; `/home/mark/projects/fleet-control/docs/REPO-HYGIENE-2026-12-05.md`; `/home/mark/projects/fleet-control/docs/ARCADE-INVENTORY-2026-12-10.md`; `/home/mark/projects/fleet-control/docs/ARCADE-ROSTER-2026-12-09.md`; active fleet config references under `/home/mark/projects`.

## Verdict

**Zero of the 97 forge repos has a dated retirement artifact.** I grepped every repo
name (case-insensitive) against REMOVALS.log and read every hit in context: all 16
repos that appear at all appear only in file-, service-, container- or
credential-level cleanup lines inside the repo (e.g. `bak-dedup` batches in
`bots-fleet`, a restic tag `condo-db`, a `Paperclip` API-key rotation), never a line
retiring the repository itself. No dated line says a forge repo is dead, superseded
or archived, so no repo is proposed for retirement on that basis.

The only proposed candidate comes from the **duplicate-naming** route the task
explicitly allows: `llama-cpp-k2horizon.git` vs `llama.cpp-k2horizon.git`.

## Candidate list (archive-only; zero deletion proposals)

| Repo | Basis | Dated evidence pointer | Proposed action (reversible) |
|---|---|---|---|
| `llama-cpp-k2horizon.git` | Duplicate naming; byte-equivalent mirror of `llama.cpp-k2horizon.git` | Forge probe 2026-12-12: both repos HEAD `42adf019f76013dac873b5b43950d54d5ab27216`, commit `2026-09-17 17:12:32 +0400`, 11683 commits, size-pack 390.60 MiB (identical). Active fleet config names the dot form: `2026-10-13` retune evidence (`fleet-atlas/discovery/evidence/2026-10-13-retune.md:33`), `2026-10-25` note (`inference/AGENTS.md:6`, "Not the live engine for any profile"), `2026-12-06` repo audit (`docs/research/2026-12-06/round1-fleet-repo-audit.md:13`) | Archive the hyphen form only, after a dated REMOVALS.log line is written. Canonical = `llama.cpp-k2horizon.git` (the name the fleet config, ledger 2026-10-04 and `inference/AGENTS.md` reference). No deletion. |

Canonical decision: **`llama.cpp-k2horizon.git`** is canonical because every active
fleet config/doc reference uses the dot form (`~/projects/inference/llama.cpp-k2horizon`);
no config references the hyphen form. The two bare repos are otherwise identical
(same HEAD, same commit count, same pack size), so archiving the non-canonical one
loses no unique history.

If the duplicate-naming route is not accepted, the candidate list is **empty**, for
the reason in the Verdict: no repo has a dated retirement artifact.

## Arcade/claw excluded

Excluded from candidacy by instruction (LIVE, never archive):

- **Claw set (8):** `claw-harness`, `claw-hornet`, `claw-main`, `claw-raccoon`, `claw-sensitive`, `claw-swan`, `claw-wasp`, `claw-workerbee`.
- **Arcade cabinets named in ARCADE-INVENTORY-2026-12-10.md (15, live at www.jumex.org):** `invader-line`, `garden-line`, `light-trail`, `storm-tube`, `twin-stick`, `quest-hall`, `bubble-buddies`, `tunnel-king`, `territory`, `marble-run`, `apex-gp`, `crypt-runner`, `strike-hall`, `sky-joust`, `rescue-chopper`.
- **Arcade titles named in ARCADE-ROSTER-2026-12-09.md:** live `opentankslive`/`otl-v3` (/otl/), OTL 3D, `openbert`; Tier 1 `mazemuncher`, `star-swarm`, `rock-drift`, `planet-guard`; Tier 2 `brick-breaker`, `crossing`, `barrelclimb`, `vector-arena`.
- Any other game-shaped forge repo (e.g. `gold-runner`, `fuse-panic`, `jungle-pit`, `lunar-descent`, `canyon-run`, `crate-king`, `rally-duel`, `robo-rooms`, `sky-strike`, `star-hammer`, `steel-post`, `tile-toss`) is likewise excluded as an arcade/game repo; no candidate rests on one.

No arcade repo and no claw repo appears in the candidate list.

## Manual QA (auxiliary CLI surface)

Exact invocation per candidate: `grep -n -i '<repo>' /home/mark/projects/fleet-control/REMOVALS.log`.
Binary observable: a dated line exists, or the candidate is dropped.

Verbatim, candidate:

```
$ grep -n -i 'llama-cpp-k2horizon' /home/mark/projects/fleet-control/REMOVALS.log
$ echo $?
1
```

(no output, exit 1 - no dated retirement line.)

Verbatim, canonical name for contrast:

```
$ grep -n -i 'llama.cpp-k2horizon' /home/mark/projects/fleet-control/REMOVALS.log
$ echo $?
1
```

Verbatim example of a repo that does appear (shows the hit context is not a retirement):

```
$ grep -n -i 'openbert' /home/mark/projects/fleet-control/REMOVALS.log
14:2026-11-10 | nest www.jumex.org | front door swapped: platform tenant home (mvt-portal app/templates/public_home_jumex.html, 'Managed technology…' marketing page incl. MVT case study) replaced at / by jumex-web 3D machine-room build (repo @ 480f1af) per Mark. Platform keeps /paper/* + /assets/*; games /opentank /otl /openbert untouched. ...
$ echo $?
0
```

Line 14 is a front-door deployment note, not a repo retirement.

## Adversarial observables

- **misleading_success_output:** no candidate was admitted on a bare grep hit or an
  assumed name match. The single candidate row carries dated evidence (forge HEAD
  date 2026-09-17 plus dated config docs 2026-10-13 / 2026-10-25 / 2026-12-06); its
  REMOVALS.log grep is recorded verbatim as empty (exit 1), so it is explicitly
  archive-only pending a dated ledger line, never a deletion.
- **stale_state:** REMOVALS.log was re-read at classification time:
  `sha256 d94fb73a87ed24814395c1920b6d933917882f52008267ddacd43695e094523d`,
  `wc -l` = 100, last line dated `2026-12-06` (WORKTREE-MOVE). All classification
  above is against this exact content.

## Assumptions

- "Dated retirement artifact" means a dated REMOVALS.log line retiring a repository;
  file/service cleanups inside a repo do not count.
- The duplicate pair is judged from the bare repos on the forge (identical HEAD,
  count and pack size), so either name preserves all history.
- `REPO-HYGIENE-2026-12-05.md` has no repo-retirement entries (it records commits,
  secrets, quarantine and untracked projects), so it contributed no candidate.

## Cleanup

cleanup: none
