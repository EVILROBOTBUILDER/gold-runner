# Fleet doctor gate — 2026-12-11T10:00Z

Invocation: `cd /home/mark/projects/fleet-control/fleet && timeout 180 ./scripts/fleet-doctor`
Result:
- vault-ssh PASS
- forge-http PASS
- forge-token PASS
- pins-verify PASS
- vault-disk PASS (17264G free)
- cold-bundles RETIRED (informational; restic projects-source nightly is the producer, stale NAS bundles retired)

No FAIL gate; no action taken.
