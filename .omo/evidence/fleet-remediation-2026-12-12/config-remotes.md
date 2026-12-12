# Fleet Remote Remediation — 2026-12-12

Scope: git remote config only on four repos. No file edits, commits, pushes, or object-writing fetches.

Repair: re-pointed `origin` to the SSH forge URL already present as `forge` (`vault-forge:mark/<repo>.git`) where origin and forge repo names matched (all four matched; no discrepancy).

## /home/mark/projects/fleet-router

### Before

remote -v:
```
forge	vault-forge:mark/fleet-router.git (fetch)
forge	vault-forge:mark/fleet-router.git (push)
origin	http://vault:3000/mark/fleet-router.git (fetch)
origin	http://vault:3000/mark/fleet-router.git (push)
```

Probes (before):
- forge HEAD: `414f5c7f20adbf1439eac83a1829b2a87ac5dc33	HEAD`
- origin HEAD: `ERR: fatal: could not read Username for 'http://vault:3000': terminal prompts disabled` (failed: terminal prompts disabled)
- local HEAD: `414f5c7f20adbf1439eac83a1829b2a87ac5dc33` on branch `master`, status: clean

### After

remote -v:
```
forge	vault-forge:mark/fleet-router.git (fetch)
forge	vault-forge:mark/fleet-router.git (push)
origin	vault-forge:mark/fleet-router.git (fetch)
origin	vault-forge:mark/fleet-router.git (push)
```

Probes (after):
- forge HEAD: `414f5c7f20adbf1439eac83a1829b2a87ac5dc33	HEAD`
- origin HEAD: `414f5c7f20adbf1439eac83a1829b2a87ac5dc33	HEAD` (success, equals forge: true)
- fetch origin --dry-run: success (exit 0)
- local HEAD: `414f5c7f20adbf1439eac83a1829b2a87ac5dc33` on branch `master`, status: clean (unchanged)

## /home/mark/projects/superpowers

### Before

remote -v:
```
forge	vault-forge:mark/superpowers.git (fetch)
forge	vault-forge:mark/superpowers.git (push)
origin	http://vault:3000/mark/superpowers.git (fetch)
origin	http://vault:3000/mark/superpowers.git (push)
```

Probes (before):
- forge HEAD: `52b104f6e26e2a3cc057be53a05e89e9a1cd5feb	HEAD`
- origin HEAD: `ERR: fatal: could not read Username for 'http://vault:3000': terminal prompts disabled` (failed: terminal prompts disabled)
- local HEAD: `52b104f6e26e2a3cc057be53a05e89e9a1cd5feb` on branch `master`, status: clean

### After

remote -v:
```
forge	vault-forge:mark/superpowers.git (fetch)
forge	vault-forge:mark/superpowers.git (push)
origin	vault-forge:mark/superpowers.git (fetch)
origin	vault-forge:mark/superpowers.git (push)
```

Probes (after):
- forge HEAD: `52b104f6e26e2a3cc057be53a05e89e9a1cd5feb	HEAD`
- origin HEAD: `52b104f6e26e2a3cc057be53a05e89e9a1cd5feb	HEAD` (success, equals forge: true)
- fetch origin --dry-run: success (exit 0)
- local HEAD: `52b104f6e26e2a3cc057be53a05e89e9a1cd5feb` on branch `master`, status: clean (unchanged)

## /home/mark/projects/web-product/condo

### Before

remote -v:
```
forge	vault-forge:mark/condo.git (fetch)
forge	vault-forge:mark/condo.git (push)
origin	http://vault:3000/mark/condo.git (fetch)
origin	http://vault:3000/mark/condo.git (push)
```

Probes (before):
- forge HEAD: `189d6d42621cf236882febf4f632f460633916bc	HEAD`
- origin HEAD: `ERR: fatal: could not read Username for 'http://vault:3000': terminal prompts disabled` (failed: terminal prompts disabled)
- local HEAD: `189d6d42621cf236882febf4f632f460633916bc` on branch `master`, status: clean

### After

remote -v:
```
forge	vault-forge:mark/condo.git (fetch)
forge	vault-forge:mark/condo.git (push)
origin	vault-forge:mark/condo.git (fetch)
origin	vault-forge:mark/condo.git (push)
```

Probes (after):
- forge HEAD: `189d6d42621cf236882febf4f632f460633916bc	HEAD`
- origin HEAD: `189d6d42621cf236882febf4f632f460633916bc	HEAD` (success, equals forge: true)
- fetch origin --dry-run: success (exit 0)
- local HEAD: `189d6d42621cf236882febf4f632f460633916bc` on branch `master`, status: clean (unchanged)

## /home/mark/projects/web-product/mvt-website

### Before

remote -v:
```
forge	vault-forge:mark/mvt-website.git (fetch)
forge	vault-forge:mark/mvt-website.git (push)
origin	http://vault:3000/mark/mvt-website.git (fetch)
origin	http://vault:3000/mark/mvt-website.git (push)
```

Probes (before):
- forge HEAD: `2f221ff86f525c0ddaaea87c9f3dc893de81599f	HEAD`
- origin HEAD: `ERR: fatal: could not read Username for 'http://vault:3000': terminal prompts disabled` (failed: terminal prompts disabled)
- local HEAD: `661fd655e2c90599e99c605a71187a802ad53fd6` on branch `astro-7`, status: clean

### After

remote -v:
```
forge	vault-forge:mark/mvt-website.git (fetch)
forge	vault-forge:mark/mvt-website.git (push)
origin	vault-forge:mark/mvt-website.git (fetch)
origin	vault-forge:mark/mvt-website.git (push)
```

Probes (after):
- forge HEAD: `2f221ff86f525c0ddaaea87c9f3dc893de81599f	HEAD`
- origin HEAD: `2f221ff86f525c0ddaaea87c9f3dc893de81599f	HEAD` (success, equals forge: true)
- fetch origin --dry-run: success (exit 0)
- local HEAD: `661fd655e2c90599e99c605a71187a802ad53fd6` on branch `astro-7`, status: clean (unchanged)

## Verification summary

All four `origin` remotes now point to SSH forge URLs; `git ls-remote origin HEAD` succeeds non-interactively and matches forge HEAD; `git fetch origin --dry-run` exits 0; no branch/commit touched (HEAD values unchanged).
