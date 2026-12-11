# Swan decision receipt — 2026-12-11 mass-ulw config residuals

Gateway proof: status=ok, summary=completed, provider=opencode-go-botspace, model=muse-ember-1.1-free, fallbackUsed=false, finalAssistantVisibleText non-empty.
Source: /home/mark/omo/.omo/evidence/mass-ulw-20261211/decisions/swan-settings-decision.json

Verbatim reply:
S1: c — fleet-wide ember default is botspace/muse-ember-1.1-free (current default); align repo+live to it and drop stale hy4/iceman favoriteModels.
S2: e — credential deletion is not routine cleanup; keep orphan inceptionlabs/typesafe entries Chair-gated with owner/date until owner proves them dead.
DONE

## Applied
- S1: repo agent/settings.json defaultProvider=opencode-go-botspace, defaultModel=muse-ember-1.1-free; favoriteModels absent in repo and removed from live by sync.
- S2: auth.json untouched; orphan key names inceptionlabs, typesafe recorded as Chair-gated credential cleanup (owner: Chair/Mark; review date: 2026-12-12). No key values read or printed.
- Config fixes: hy4-flash-free maxTokens 1048576 -> 1000000; duplicate GSQ in [native]/categories/quick removed; duplicate deepseek fallback in [opencode]/agents/oracle removed.
- Validator hardened: maxTokens<=contextWindow, no duplicate chain refs, optional --check-live byte parity, orphan auth key-name warning.
- Re-probe: validate default PASS; validate --check-live PASS (1 expected orphan-auth warning); live files byte-identical to repo.
