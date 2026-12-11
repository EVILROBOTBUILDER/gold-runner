# Swan nightshift decision receipt — 2026-12-11

Gateway proof: status=ok, summary=completed, provider=opencode-go-botspace, model=muse-ember-1.1-free, fallbackUsed=false, non-empty visible text. Source: `decisions/swan-nightshift-gate.json`. The transmitted prompt lost the backticks around the removed binary name through shell substitution, but the decision and options were unambiguous.

Verbatim reply:
N1: a — restore Chair's 2026-12-04 disabled posture; stop the 02:00 rc=127 failure without a script rewire now.
DONE

## Applied
- `systemctl --user disable --now fleet-nightshift.timer`: symlink removed from timers.target.wants.
- `systemctl --user reset-failed fleet-nightshift.service`.
- Verification: `is-enabled=disabled`, `is-active=inactive`; failed units now only `fleet-truth-hourly.service` and `hindsight-watch.service` (both red on Chair-gated xerj-backup).
- No script rewire, no OpenCode reinstall, no scheduler redesign.
