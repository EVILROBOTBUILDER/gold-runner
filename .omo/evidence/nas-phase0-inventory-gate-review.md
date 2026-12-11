# Gate review — NAS Phase 0 inventory (todo 10) — AdversarialVerify

recommendation: REJECT
verdict: FAIL
failure_class: misleading_success_output
confidence: 0.9

## AdversarialVerify verdict block

```json
{
  "verdict": "FAIL",
  "failure_class": "misleading_success_output",
  "evidence": [
    "C1 PASS: ssh mark@192.168.1.88 2026-12-11T02:26:49Z df -h /volume1 = /dev/mapper/cachedev_0 27T 9.4T 17T 36%; ls /volume2 = No such file; cat /proc/mdstat md0/md1 [6/6] [UUUUUU] raid1, md2 [6/6] [UUUUUU] raid10",
    "C2 PASS: df -h / = /dev/md0 2.3G 2.3G 0 100%; du -sh = /usr/local 250M, /var/log 89M, /var/lib 29M, /var/spool 32K, /opt 4.0K (exact); /var/log denied dirs reproduced (nginx/selfcheck/systemd/sssd/samba/cores/synolog/supportservice + synomibclient); doc labels hog UNKNOWN with root/StorageAnalyzer method - honest",
    "C3 PASS: /usr/syno/bin/synopkg list = 31 lines, names/order match doc exactly incl Node.js_v20-20.20.2-1018, Node.js_v22-22.23.4-1011, Node.js_v26-26.13.1-2010 (triplication); 31st HybridShare-1.6.2-2028 present (doc: truncated - disclosed)",
    "C4 PASS: ls /usr/local/etc/rc.d = S99gitea.sh + rc.unslung only; no research-DB entry - manual-start confirmed absent from autostart",
    "C5 FAIL: doc 'Shares (user-visible, /volume1)' 16 names do NOT match ls /volume1 non-@ (9: ActiveBackupforBusiness NetBackup Plex PlexMediaServer Share docker homes surveillance web; all 16 doc names ABSENT at /volume1/<name>); doc list matches EXACTLY ls /volume1/homes/mark minus #recycle/@eaDir - home-folder contents misclassified as shares; method line 'share enumeration from /volume1 listing' is false for top-level listing",
    "C5b NOTE: per-share sizes UNKNOWN with method (du --max-depth=1 /volume1/homes timed out 180s) - specific and consistent with homes-based probe; 180s crawl NOT re-run by verifier (heavy; honesty inferred, not reproduced)",
    "C6 PASS: all 12 claimed dam-side files exist (10 under fleet/scripts + ~/bin/claw-session-export.py + ~/bin/claw-trajectory-export.py); spot-checked archive/sisyphus-memory.sh, nest/pg-backup.sh, fleet-backup + both ~/bin exporters contain psql; doc mentions psql 2x but never 5433 (NOTE)",
    "C7 PASS: git -C /home/mark/projects show --numstat a9a72c42 = 34 insertions 0 deletions 1 file (fleet-control/docs/NAS-PHASE0-INVENTORY-2026-12-10.md); doc method commands df/du/ls/synopkg/cat all read-only, no write-shaped commands in doc prose scan; executor zero-writes not contradicted by any evidence"
  ],
  "repro": [
    "ssh -o BatchMode=yes mark@192.168.1.88 'df -h / /volume1; ls -ld /volume2; cat /proc/mdstat' -> 2026-12-11T02:26:49Z exact match C1/C2",
    "ssh mark@192.168.1.88 'du -sh /usr/local /var/log /var/lib /var/spool /opt; ls -la /usr/local/etc/rc.d/; ls -1 /volume1' -> 250M/89M/29M/32K/4K; S99gitea.sh+rc.unslung; 9 non-@ top-level entries",
    "ssh mark@192.168.1.88 'ls -1 /volume1/homes/mark' -> bin BOTS bots-fleet BOTS-RESCUED-20260821 git git-backups gitea gitea-bin HUMAN iss001-receive iss001-restic-scratch-* iss001-scratch nas-steward qdrant-compose-20260907.tgz tmp = doc share list verbatim (origin of mislabel)",
    "ssh mark@192.168.1.88 '/usr/syno/bin/synopkg list' -> 31 packages incl Node v20/v22/v26",
    "git -C /home/mark/projects/fleet-control show --stat/--numstat a9a72c42 -> 1 file, 34 insertions",
    "local: existence+grep psql over 12 claimed consumer files under /home/mark/projects/fleet-control/fleet/scripts + /home/mark/bin"
  ],
  "confidence": 0.9
}
```

## Blockers

- violatedCriterion: C5 (shares list matches ls /volume1 non-@ entries)
  observation: Doc's 16 "shares" are absent at /volume1/<name>; they are the contents of /volume1/homes/mark. Real non-@ /volume1 entries (homes, docker, web, Share, surveillance, Plex, PlexMediaServer, NetBackup, ActiveBackupforBusiness) are not listed as shares.
  evidencePointer: verifier probe 2026-12-11T02:27Z `ls -1 /volume1/homes/mark` == doc list; `ls -la /volume1` + per-name `[ -e /volume1/<name> ]` ABSENT for all 16. Fix: relabel section as mark-home contents (path /volume1/homes/mark) and add the 9 real top-level shares; fix Method line accordingly.

## Notes (not blockers)

- C6: doc never mentions port 5433 (grep: 0 hits); psql consumer identity itself verified. Add port only if plan cell requires it.
- C2: doc denied-dir list omits /var/log/synomibclient (also denied). Omission, not a false claim.
- C5b: 180s du timeout not reproduced (verifier declined heavy crawl); method specificity + homes-path consistency make it credible.
- No separate code-review report was present in inputs; skills check done directly (below). This gap does not block: diff is docs-only.
- Verifier-side deviation (not executor): one early probe redirected du stderr to vault /tmp/du.err; file removed by verifier immediately, no other vault state touched. Executor scope claim unaffected.

## originalIntent

Phase 0 read-only inventory of vault NAS (192.168.1.88) under freeze: volumes/md health, full root fs, packages, autostart, shares, psql consumers, backups presence — honestly labeled UNKNOWNs — committed as a single doc to feed todo 11.

## desiredOutcome

A trustworthy inventory doc (commit a9a72c42, 34 insertions, 1 file) whose every cell reproduces under independent read-only probes, with zero vault writes.

## userOutcomeReview

6 of 7 claims reproduce exactly (probes ran 2026-12-11T02:26:49Z–02:27:11Z, within a minute of the doc's 02:26:14Z timestamp — stale_state excluded; numbers are measured, not prose). The shares cell is materially wrong: it presents mark's home-folder contents as /volume1 shares and omits the 9 real shares, which would misdirect todo-11 share-level work (paths /volume1/git etc. do not exist). The underlying names are real (under homes/mark), so the fix is a relabel + correct top-level list, not a re-probe. The urgent md0-100% flag, package triplication, and autostart findings — the decision-relevant cells — are all confirmed exact.

## Checked artifact paths

- /home/mark/projects/fleet-control/docs/NAS-PHASE0-INVENTORY-2026-12-10.md (commit a9a72c42, git show --stat/--numstat)
- vault 192.168.1.88 via ssh mark@: df, /proc/mdstat, du, /usr/local/etc/rc.d, ls /volume1, ls /volume1/homes/mark, synopkg list (all read-only)
- /home/mark/projects/fleet-control/fleet/scripts/{archive/sisyphus-memory.sh,security-prep/rotate-opencode-keys.sh,nest/pg-backup.sh,pg-dedup.sh,fleet-backup,fleet-secret-ref,raccoon-intake.py,fpr011-receipt/probe,fpr011-receipt/producer,archive/mem0-query.retired-20260917}, /home/mark/bin/{claw-session-export.py,claw-trajectory-export.py}

## Skills pass (remove-ai-slops + programming, consulted at /home/mark/.omo/binary-runtime/5.1.101/plugin/skills/)

Diff is a single 34-line prose markdown file: no code, no tests, no production extraction/normalization in scope. Category 9 (junk/missing tests): prose file exempt per skill — no behavioral seam, no test required or present. Oversized-module: N/A (34 lines). No overfit/tautological tests, deletion-only tests, or implementation-mirroring artifacts exist to flag. Programming criteria: no .py/.ts/.rs/.go touched. Slop pass result: clean; the C5 defect is a factual mislabel (misleading_success_output class), not a slop category.

## Exact evidence gaps

- Executor zero-vault-writes: cannot be proven negatively after the fact; assessed from doc method (read-only commands only) + absence of contradicting evidence.
- C5b du-180s timeout: not re-run by verifier.
- "Research-DB manual start.sh per prior record": autostart absence reproduced; the prior-record start.sh itself not re-verified (out of claim scope).
- Backup last-success cells: doc honestly marks UNKNOWN/not probed; not independently probed (presence-level only, as documented).
