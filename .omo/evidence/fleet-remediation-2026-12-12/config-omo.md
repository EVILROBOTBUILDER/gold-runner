# OmO config reconciliation - 2026-12-12

Task: st_01a2681d. Repo: /home/mark/projects/omo-harness-config (branch main).

## Findings

- Live `~/.omo/agent/settings.json` had `defaultModel: "hy4-flash"` (and no trailing
  newline) vs repo `subq-savant-1.4-free` - the reported drift. Chair standing:
  repo is source of truth; SubQ Savant stays default.
- Repo working tree carried an uncommitted hunk in `agent/settings.json` removing
  `openrouter/meta/muse-ember-1.1:free` from `lookAt.models` (live already had only
  `llama-factory/inkling-2-mini-ud-q4xl`).
- The retained lookAt ref is valid: catalog entry `llama-factory/inkling-2-mini-ud-q4xl`
  has `input: ["text","image"]`, contextWindow 262144, maxTokens 16384. The validator
  accepts it, so the uncommitted removal was correct and was committed.
- `agent/models.json` (repo and live were byte-identical) held the deprecated
  `hy4-flash-free` entry under provider `opencode`. Removed from the repo and synced
  to live. `grep -rn 'hy4-flash-free'` over omo.jsonc, settings.json, mcp.json and
  /home/mark/.pi/agent/models.json returns no references.
- /home/mark/.pi/agent/models.json contains `hy4-flash` (paid, a different id) and no
  `hy4-flash-free`, so it was left untouched. `models-store.json` is outside scope.

## Commands

```
cp agent/settings.json /home/mark/.omo/agent/settings.json
cp agent/models.json   /home/mark/.omo/agent/models.json
grep -rn 'hy4-flash-free' /home/mark/.omo/omo.jsonc /home/mark/.omo/agent/settings.json \
     /home/mark/.omo/agent/mcp.json /home/mark/.pi/agent/models.json   # no references
python3 validate-omo-config.py                  # PASS
python3 validate-omo-config.py --check-live     # PASS
git add -- agent/settings.json agent/models.json
git commit -m 'config: drop deprecated hy4-flash-free; lookAt to vision-capable inkling only' \
    -- agent/settings.json agent/models.json
```

## Committed diff (a72e0d9)

```diff
diff --git a/agent/models.json b/agent/models.json
@@ -465,23 +465,6 @@
-        {
-          "id": "hy4-flash-free",
-          "name": "Hy4 Flash Free",
-          "reasoning": false,
-          "input": ["text", "image"],
-          "contextWindow": 1000000,
-          "maxTokens": 1000000,
-          "cost": { "input": 0, "output": 0, "cacheRead": 0, "cacheWrite": 0 }
-        },
         {
           "id": "jev-1.13",
diff --git a/agent/settings.json b/agent/settings.json
@@ -18,8 +18,7 @@
   "lookAt": {
     "models": [
-      "llama-factory/inkling-2-mini-ud-q4xl",
-      "openrouter/meta/muse-ember-1.1:free"
+      "llama-factory/inkling-2-mini-ud-q4xl"
     ],
```

## Validator output (after repair)

```
$ python3 validate-omo-config.py
PASS: all config checks green
EXIT=0

$ python3 validate-omo-config.py --check-live
PASS: all config checks green
EXIT=0
```

## Verification

- `diff -q agent/settings.json ~/.omo/agent/settings.json` and same for models.json:
  live-eq-repo.
- `git status --porcelain=v1` after commit: empty.
- Commit: `a72e0d99ec49795924d0fd1c55a1f1622e70170e`.
- Zero references to `hy4-flash-free` in the OmO config and the dam pi catalog.
- No secrets read, printed or modified.
