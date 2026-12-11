# C002 defect and gate ledger (2026-12-11)

## Fixed (root cause)
- **Default Go auth mis-mapping (REAL).** ~/.omo/agent/auth.json had opencode-go key = botspace fingerprint 79e18703 while opencode-go-default = 69cc5578. This collapsed "both Go accounts" into one identity. Fix: copied default key into opencode-go (backup auth.json.bak-20261211-dualgo). Re-probe: /inference/go/v1/models 200, default fp 69cc5578 count=4 (ember+iceman), botspace fp 79e18703 count=10 (ember+iceman), opencode-go alias now 69cc5578. No secrets printed/rotated.

## Swan decisions applied (disposition)
- D1 ddg fallback: ACCEPTED. No code change.
- D2 cabinet signoff: ACCEPTED (26/26 HTTP 200 this slice).
- D3 websearch/oc-web: BLOCKED+ACCEPTED by Swan.
- D4 xs-dispatch-5 live blocked: BLOCKED+ACCEPTED by Swan.
- D5 context7 shape ambiguity: AMBIGUOUS+flagged (monitor only).
- Keeper missing_from_listing (default spark, zen hy4-flash-free): monitor-only listing/catalog drift; no chat-outage proof.
- /otl-mame-rollback/ and /punchout-rollback/ 404: named out-of-scope unless escalated.

## In-scope defects remaining
- None found this slice beyond the auth mapping (fixed). Pi auth --json format unparseable in this probe (unverified, not asserted broken).

## Deployment/re-prove
- Auth fix is local config; reproved by live /models metadata on both accounts. No service restart required.
- Botspace free-lane task dispatched: st_01a263ee (unspecified-low, background).
