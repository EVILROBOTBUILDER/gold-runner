# Safety Sweep - Secret and Permission Hygiene (Read-Only)
Date: 2026-12-11
Scope (read-only): /home/mark/.omo, /home/mark/projects/omo-harness-config, /home/mark/.openclaw-bee-clean
Write scope: this file only. No secret values printed; modes/counts/fingerprints only.

## Exact commands run
1. stat -c '%a %n' /home/mark/.omo/agent/auth.json /home/mark/.omo/agent/models.json /home/mark/.openclaw-bee-clean/openclaw.json
2. python3 - <<'PY' ... (count auth key names, compare to models provider names, print names only if orphan; counts/names only, no values) ... PY
3. grep -RInE 'sk-[A-Za-z0-9]{16,}|oc_sk_[A-Za-z0-9]{16,}' /home/mark/projects/omo-harness-config /home/mark/.omo/agent/settings.json 2>/dev/null | head -10 | cut -c1-160
   - Execution note: output piped through sed redaction (sk-/oc_sk_ -> [REDACTED]) before display/report so no value could be printed; count form also run.

## Results
| Item | Evidence (no values) | Verdict |
|---|---|---|
| auth.json mode | 600 (stat + ls -rw-------); sha256[:12]=91b341089d9b | PASS |
| models.json mode | 600 (stat + ls -rw-------); sha256[:12]=9832fd243d63 | PASS |
| openclaw.json mode | 600 (stat + ls -rw-------); sha256[:12]=4ebae6539d21 | PASS |
| settings.json mode | 644 (ls -rw-r--r--); sha256[:12]=83e71aeab144; no secret-pattern hits (below) | PASS |
| Auth vs models providers | auth_top_count=10, auth_total_keys_recursive=30, auth_string_leaves=20; models_provider_count=8, models_top_count=1; intersection_count=8 | GATED |
| Auth orphan provider names | inceptionlabs,typesafe (names only; identifiers, not values) | GATED |
| Models orphan provider names | NONE (all 8 model providers have an auth entry) | PASS |
| Secret-pattern scan | grep matches=0 lines, matching_files=0 (harness-config + settings.json); redacted head output empty, exit 1 (no match) | PASS |

## Fingerprints (sha256 truncated to 12 hex chars, content not printed)
- /home/mark/.omo/agent/auth.json sha256[:12]=91b341089d9b
- /home/mark/.omo/agent/models.json sha256[:12]=9832fd243d63
- /home/mark/.openclaw-bee-clean/openclaw.json sha256[:12]=4ebae6539d21
- /home/mark/.omo/agent/settings.json sha256[:12]=83e71aeab144

## Gates
- GATE-CREDENTIAL-ACTION: any rotation, removal, export, copy, reveal, or editing of auth.json/openclaw.json credentials requires explicit owner approval before action. Orphan entries inceptionlabs/typesafe are NOT removed/rotated by this audit.
- GATE-ORPHAN-REVIEW: owner to confirm whether the 2 auth-only providers are intentional (expected unused/fallback) or stale entries; no change made here.
- No other credential action taken in this sweep; read-only verified.

## Summary
- PASS: file modes (600/600/600), models->auth coverage (8/8), secret-pattern scan (0 hits).
- GATED: 2 auth-only provider names pending owner review under GATE-ORPHAN-REVIEW; all credential actions under GATE-CREDENTIAL-ACTION.
- FAIL: none.
