# Live config share report — 2026-12-11

## Command 1

```
$ cd /home/mark/omo && python3 scripts/omo-share-report.py
model                                     count    share%
---------------------------------------------------------
iceman-contributor-free                       8     24.24
muse-ember-1.1-free                           8     24.24
beam-contributor                              6     18.18
subq-savant-1.4-free                          6     18.18
muse-spark-1.3-contributor                    3      9.09
claude-haiku-5-5                              1      3.03
deepseek-v4.1-flash                           1      3.03
total chain primaries: 33  cap: 25%  (per bare model id)
```
Exit code: 0

## Command 2

```
$ cd /home/mark/projects/omo-harness-config && python3 validate-omo-config.py --check-live
PASS: all config checks green
```
Exit code: 0
