# Gate Review - fleet-git-consolidation checkbox 13 (push superproject registry/stage-b to forge)

- Reviewer: omo-native-gate-reviewer (AdversarialVerify, read-only)
- Date: 2026-12-12
- Reviewed artifact: `/home/mark/omo/.omo/evidence/fleet-git-consolidation/2026-12-12/task-13-fleet-git-consolidation.txt`
- Repo under test: `/home/mark/projects` (superproject), branch `registry/stage-b`, remote `forge` = `vault-forge:mark/projects.git`

## recommendation

**APPROVE** (verdict: confirmed)

## blockers

None.

## originalIntent

The Chair said "Push all three"; this brief scopes todo 13 to pushing the superproject branch `registry/stage-b` to `forge` as a fast-forward, without force, without tags, without touching other branches, and without pushing foreign parked WIP in the worktree.

## desiredOutcome

Forge's `refs/heads/registry/stage-b` equals local `registry/stage-b` HEAD, ahead/behind 0/0, no force update, and the foreign unstaged `DECISIONS.md` append remains local-only.

## userOutcomeReview

The user-visible outcome holds. After an independent fresh `git fetch forge`:
- ahead/behind is 0/0 (no divergence, no forced rewrite);
- local and forge refs both resolve to 0ce7a76927ea0729598d8fcb93fe856faee230cb and ls-remote agrees;
- the pushed range contains only this run's consolidation commits (gitlinks, ignores, inventory doc, archive ledger lines);
- the foreign `DECISIONS.md` worktree append is still unstaged and the index is clean, so it was not pushed.
This matches exactly what the DoneClaim asserted; the claim is reproduced from the artifacts, not taken on prose.

## checked artifact paths

- `/home/mark/omo/.omo/evidence/fleet-git-consolidation/2026-12-12/task-13-fleet-git-consolidation.txt` (read in full, 123 lines)
- `/home/mark/projects/.git` refs via git: `registry/stage-b`, `forge/registry/stage-b`, `refs/heads/registry/stage-b` on forge
- commits `5a8d7ef7 d92eafb2 d558a2a3 d2085a9e 055f6731 0ce7a769`
- `/home/mark/projects/fleet-control/memory/DECISIONS.md` (worktree vs committed)

## reproduced evidence (re-run this session)

| Check | Claim | Observed |
|---|---|---|
| `git -C /home/mark/projects fetch forge` | exit 0, no ref change | exit 0 |
| `rev-list --left-right --count registry/stage-b...forge/registry/stage-b` | `0\t0` | `0\t0` |
| `rev-parse registry/stage-b` | `0ce7a769...` | `0ce7a76927ea0729598d8fcb93fe856faee230cb` |
| `rev-parse forge/registry/stage-b` | `0ce7a769...` | `0ce7a76927ea0729598d8fcb93fe856faee230cb` |
| `ls-remote forge refs/heads/registry/stage-b` | `0ce7a769...` | `0ce7a76927ea0729598d8fcb93fe856faee230cb\trefs/heads/registry/stage-b` |
| `git log --oneline forge/registry/stage-b..registry/stage-b` | empty | empty (exit 0) |
| `git status --porcelain -- fleet-control/memory/DECISIONS.md` | ` M` unstaged | ` M fleet-control/memory/DECISIONS.md` |
| `git diff --cached --name-only` | empty | empty |
| `git log --oneline 373009e8..0ce7a769` | the 6 consolidation commits | exactly the 6 named commits |
| secret scan of artifact | none | no private key / AKIA / ghp_ / sk- / password= / secret= / bearer / token= match |

Per-commit stats (git show --stat):
- 5a8d7ef7: `.gitignore` (-1), REPO-HYGIENE doc, DECISIONS.md (+4), gitlinks fleet-remote-support/media-rip/opencode-usage-keeper/rea
- d92eafb2: `.gitignore` (+1), REPO-EXCLUSIONS doc
- d558a2a3: REPO-INVENTORY doc (+135)
- d2085a9e: `.gitignore` (-1), gitlinks fleet-marquee/omo-harness-config
- 055f6731: REMOVALS.log (+101)
- 0ce7a769: REMOVALS.log (+1)

DECISIONS.md disambiguation confirmed independently: the committed hunk in 5a8d7ef7 is the 2026-12-12 "SUPERSEDED (partial)" note; the worktree diff is a different +3 append dated 2026-12-09 (OMO/Robin notes), still unstaged.

## adversarial probes

- stale_state: PASS - fetched forge immediately before measuring; refs are current and consistent with ls-remote.
- misleading_success_output: PASS - independent re-fetch still shows 0/0 and equal refs; `forge..local` log is empty, so the update was a true fast-forward (no force, no `+`/forced line).
- dirty_worktree: PASS - staged area empty; foreign WIP is unstaged only; the DECISIONS.md worktree append is provably distinct from the pushed commit content.
- repeated_interruptions: PASS - re-reading rev-list/ls-remote is idempotent; push is already up to date (0/0).

## evidence gaps

None. Every claim in the DoneClaim was reproduced from live git state. (Minor: the artifact's own `git status --short` line renders `M` without the leading space, but the live `--porcelain` output is ` M`, i.e. unstaged modification - consistent with the claim's intent, not a discrepancy.)
