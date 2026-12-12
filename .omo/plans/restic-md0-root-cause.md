# restic-md0-root-cause — Work Plan

Goal: find why restic wrote 906M of cache to vault `/root`, redirect it to `/volume1`, prove backups intact and md0 safe.

## Phase 1 — read-only discovery (parallel DAG nodes)
- writer: locate the restic job/config that ran as root and wrote `/root/.cache/restic` (crontab, systemd timers, /volume1 scripts, Hyper Backup config); report exact file:line + user; write `/tmp/restic-md0-ulw.UDRizE/waves/phase1/writer.md`.
- repo: identify actual restic repository path and secret source without printing secrets; prove cache regenerable; write `.../repo.md`.
- baseline: re-probe md0, Gitea 200, Plex :32400; write `.../baseline.md`.

## Phase 2 — fix (depends on phase 1; only if a writable config exists)
- redirect: edit the located config to set cache dir under `/volume1`; run a real restic invocation through that path; assert new cache under `/volume1` and zero new files under `/root/.cache/restic`. If the config is Chair-owned/§2, ask before edit.

## Phase 3 — verification (four SC; evidence to RUN_TMP/evidence/)
- SC1 `df -h /` md0 <=70% and >=500M free.
- SC2 writer config redirected + cache proof.
- SC3 read-only `restic snapshots` succeeds; repo identified; no secret in artifacts.
- SC4 Gitea HTTP 200 + Plex :32400 LISTEN.
- Cleanup receipts; todos close; goal complete.

## Stop
Stop when all four SC pass with captured evidence and the user's md0 problem is solved in observable behavior.
