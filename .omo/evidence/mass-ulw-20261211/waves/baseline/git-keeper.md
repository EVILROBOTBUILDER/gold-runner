# Git keeper gates and parity — baseline (mass-ulw-20261211)

Captured: 2026-12-11T01:30:22-06:00 (2026-12-11T07:30:22Z)
Scope: read-only on the three repos and remotes below; this file is the only write.
No commit or push was performed by this check.

## opencode-usage-keeper cargo gates

Repo: `/home/mark/projects/opencode-usage-keeper`
Branch: `master`

| Gate | Command | Exit code | Result |
|---|---|---:|---|
| fmt | `cargo fmt --check` | 0 | clean, no diff output |
| test | `cargo test` | 0 | **17 passed; 0 failed; 0 ignored** (matches expectation) |
| clippy | `cargo clippy --all-targets -- -D warnings` | 0 | clean (`Finished dev profile`) |
| build | `cargo build` | 0 | `Finished dev profile [unoptimized + debuginfo]` |

`cargo test` detail (tail):

```
running 17 tests
test p3_tests::hard_bad_classification ... ok
test p4_tests::tag_newer_cases ... ok
test tests::classify_windows ... ok
test p4_tests::tracker_parse_fixture ... ok
test p4_tests::tracker_hash_whitespace_stable ... ok
test tests::extract_array_shape ... ok
test tests::chain_and_catalog_refs_extract ... ok
test tests::drift_rules_fire_both_directions_and_skip_capped ... ok
test tests::extract_nested_meters ... ok
test tests::metrics_parse_and_pct ... ok
test tests::fingerprint_is_short_and_stable ... ok
test tests::parse_listings_shapes ... ok
test tests::probe_skip_and_classify ... ok
test tests::seeded_drift_fixture_ref_missing_from_listing ... ok
test tests::strip_jsonc_handles_comments_urls_and_trailing_commas ... ok
test p3_tests::streak_resets_only_on_hard_bad ... ok
test p3_tests::thresholds_fire_and_dedupe ... ok

test result: ok. 17 passed; 0 failed; 0 ignored; 0 measured; 0 filtered out
```

Note: `cargo build` is the debug/dev profile gate as specified. The live
systemd unit runs the release binary (see below); no release rebuild/restart
was performed in this read-only check.

## Live unit state — opencode-usage-keeper

`systemctl --user` for `opencode-usage-keeper.service`:

- `is-active`: `active` (exit 0)
- `is-enabled`: `enabled` (exit 0)
- `ActiveState=active`, `SubState=running`
- `UnitFileState=enabled`
- `MainPID=1158995`
- `NRestarts=0`
- `ExecMainStatus=0`
- `ExecMainStartTimestamp=Fri 2026-12-11 00:36:35 CST`
- `ActiveEnterTimestamp=Fri 2026-12-11 00:36:35 CST`
- `FragmentPath=/home/mark/.config/systemd/user/opencode-usage-keeper.service`
- Unit file: `Description=OpenCode Usage Keeper (P1 recorder)`,
  `WorkingDirectory=/home/mark/projects/opencode-usage-keeper`,
  `ExecStart=/home/mark/projects/opencode-usage-keeper/target/release/opencode-usage-keeper`,
  `Restart=on-failure`, `RestartSec=30`

## Git parity (local HEAD vs remote HEAD)

Parity method: `git -C <repo> rev-parse HEAD` compared with
`git ls-remote vault-forge:<...>.git HEAD`. All three match.

| Repo | Path | Branch | Local HEAD | Remote (`ls-remote HEAD`) | Parity | Working tree |
|---|---|---|---|---|---|---|
| opencode-usage-keeper | `/home/mark/projects/opencode-usage-keeper` | `master` | `a73ddeec8f2810c22e96e7f525ce56ed0f97d60e` | `a73ddeec8f2810c22e96e7f525ce56ed0f97d60e` | **MATCH** | clean (`git status --short` empty) |
| omo-harness-config | `/home/mark/projects/omo-harness-config` | `main` | `286f76e9846cb952c0af9f42a07ef41e9fb972b0` | `286f76e9846cb952c0af9f42a07ef41e9fb972b0` | **MATCH** | clean (`git status --short` empty) |
| omo (gold-runner) | `/home/mark/omo` | `main` | `f59dbd33f4cfaae022365d931ec6744b3901ba86` | `f59dbd33f4cfaae022365d931ec6744b3901ba86` | **MATCH** | dirty — untracked foreign WIP only (below) |

Latest local commits (`git log -1 --format='%H %ci %s'`):

- keeper: `a73ddeec8f2810c22e96e7f525ce56ed0f97d60e 2026-12-11 00:35:18 -0600 keeper P4 fix: once-upstream one-shot gate, documented label variant`
- harness-config: `286f76e9846cb952c0af9f42a07ef41e9fb972b0 2026-12-11 00:43:04 -0600 fix: remove duplicate GSQ fallback from quick chain (validator PASS)`
- omo: `f59dbd33f4cfaae022365d931ec6744b3901ba86 2026-12-11 01:21:04 -0600 ulw-loop: close G001 with quality gate artifacts`

Remotes (`git remote -v`):

- keeper: `forge vault-forge:mark/opencode-usage-keeper.git (fetch/push)`
- harness-config: `forge vault-forge:mark/omo-harness-config.git (fetch/push)`
- omo: `origin vault-forge:mark/gold-runner.git (fetch/push)`

Required parity commands as specified:

```
git -C /home/mark/projects/omo-harness-config rev-parse HEAD
# 286f76e9846cb952c0af9f42a07ef41e9fb972b0
git ls-remote vault-forge:mark/omo-harness-config.git HEAD
# 286f76e9846cb952c0af9f42a07ef41e9fb972b0	HEAD
git -C /home/mark/omo status --short
# see Foreign WIP section — recorded, not touched
```

(SSH `ls-remote` emitted the usual post-quantum key-exchange warning on
stderr; exit code 0 and HEAD output unaffected.)

## Foreign WIP in `/home/mark/omo` — must not be swept

`git -C /home/mark/omo status --short` at capture time: **29 untracked entries,
no modified/staged tracked files**. All of it is foreign/unrelated WIP
(evidence, drafts, plans, research from other runs). It was recorded only —
nothing was added, removed, committed, or pushed. A later commit in this
repo must stage its intended paths explicitly; never `git add -A` / sweep.

```
?? .omo/drafts/
?? .omo/evidence/dam-iq2-gate-review.md
?? .omo/evidence/hermes-service-agent-gate-review.md
?? .omo/evidence/hindsight-damllama-gate-review.md
?? .omo/evidence/hindsight-hermes-monitor-gate-review.md
?? .omo/evidence/mass-omo-proof/
?? .omo/evidence/mass-ulw-20261211/
?? .omo/evidence/nas-phase0-inventory-gate-review.md
?? .omo/evidence/next-steps-t9-hindsight-diagnosis-gate-review.md
?? .omo/evidence/st_01a262c3-gate-review.md
?? .omo/evidence/st_01a262d3-gate-review.md
?? .omo/evidence/strata-utility-design-gate-review.md
?? .omo/evidence/task-13-after-desktop1920x1080-live.png
?? .omo/evidence/task-13-after-mobile390x844-live.png
?? .omo/evidence/task-13-before-mobile390x844.png
?? .omo/evidence/task-13-next-steps-all-fronts.png
?? .omo/evidence/task-14-next-steps-all-fronts.png
?? .omo/evidence/task-15-next-steps-all-fronts.png
?? .omo/evidence/task-3-gate-review.md
?? .omo/evidence/task-5-next-steps-all-fronts.png
?? .omo/evidence/todo17-gate-review.md
?? .omo/evidence/todo8-lookat-diagnosis-gate-review.md
?? .omo/evidence/ulw-loop-20261211/
?? .omo/evidence/ulw-next-steps/
?? .omo/evidence/zen-probes-2026-12-11.md
?? .omo/plans/hermes-service-agent.md
?? .omo/plans/hermes-service-agent.notepad.md
?? .omo/ulw-loop/
?? .omo/ulw-research/
```

Note: `.omo/evidence/mass-ulw-20261211/` contains this deliverable itself and
is part of the untracked set above; that does not license sweeping the other
28 entries.

## Verdict

- Cargo gates: fmt 0, test 0 (17 passed), clippy 0, build 0.
- Live keeper unit: active/running, enabled, no restarts, status 0.
- Parity: keeper, harness-config, and omo local HEADs all match their
  vault-forge remotes.
- Keeper and harness-config working trees clean; omo has 29 untracked
  foreign-WIP entries that must not be swept into any commit.
- No commits or pushes made in this check.
