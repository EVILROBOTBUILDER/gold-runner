# Task 2 — Classify untracked nested repos (fleet vs third-party)

Date: 2026-12-12
Scope: read-only classification of nested repos under `/home/mark/projects` that are NOT tracked as 160000 gitlinks in the parent repo.
Derived untracked set via: `git -C /home/mark/projects ls-files --stage | awk '$1=="160000"'` (33 gitlinks) vs `find /home/mark/projects -maxdepth 3 -name .git -type d` (56 `.git` dirs, excluding the parent's own). `diagram-design` excluded (already a tracked gitlink at 639d4b5c).

Classification rule (any configured remote, not just origin):
- fleet-hosted = any remote URL contains `vault-forge` / `192.168.1.88` / `vault:3000`
- third-party = all remotes are github.com / other hosts
- UNKNOWN = no remote (must say "left untracked, reason: no remote")

Untracked repo count: 22. None are UNKNOWN (all have at least one remote).

## Summary table

| # | Exact path (relative to /home/mark/projects) | All configured remote URLs | Verdict |
|---|---------------------------------------------|----------------------------|---------|
| 1 | inference/qwenputer | https://github.com/divagr18/qwenputer.git | third-party |
| 2 | inference/strata-24g | https://github.com/EVILROBOTBUILDER/strata-24g.git | third-party |
| 3 | inference/llama.cpp-omni | https://github.com/tc-mb/llama.cpp-omni | third-party |
| 4 | inference/llama-swap | https://github.com/mostlygeek/llama-swap.git | third-party |
| 5 | thirdparty/awesome-paperclip | https://github.com/EVILROBOTBUILDER/awesome-paperclip.git | third-party |
| 6 | fleet-comfyui-projects | vault-forge:mark/fleet-comfyui-projects.git | fleet-hosted |
| 7 | elephant-goldfish-model | https://github.com/google/elephant-goldfish-model.git | third-party |
| 8 | opencode-docs/repo | https://github.com/anomalyco/opencode.git | third-party |
| 9 | billion-context | https://github.com/ranxianglei/billion-context.git | third-party |
| 10 | fleet-remote-support | vault-forge:mark/fleet-remote-support.git | fleet-hosted |
| 11 | creative-library/unslop | https://github.com/heydamir/unslop | third-party |
| 12 | creative-library/universal-modder | https://github.com/rehan-remade/universal-modder | third-party |
| 13 | creative-library/rea-video | https://github.com/JuneYaooo/rea-video | third-party |
| 14 | creative-library/Concat | https://github.com/jub0t/Concat | third-party |
| 15 | creative-library/pixelfx | https://github.com/patch-gg/pixelfx | third-party |
| 16 | creative-library/huashu-art-motion | https://github.com/alchaincyf/huashu-art-motion | third-party |
| 17 | creative-library/openfilm | https://github.com/openfilm/openfilm | third-party |
| 18 | fleet-marquee | vault-forge:mark/fleet-marquee.git | fleet-hosted |
| 19 | rea | vault-forge:mark/rea.git | fleet-hosted |
| 20 | media-rip | vault-forge:mark/media-rip.git | fleet-hosted |
| 21 | omo-harness-config | vault-forge:mark/omo-harness-config.git | fleet-hosted |
| 22 | opencode-usage-keeper | vault-forge:mark/opencode-usage-keeper.git | fleet-hosted |

Fleet-hosted count: 7 (fleet-comfyui-projects, fleet-remote-support, fleet-marquee, rea, media-rip, omo-harness-config, opencode-usage-keeper).
Third-party count: 15.
UNKNOWN count: 0.

## Evidence (exact `git -C <repo> remote -v` output, re-read at classification time)

### 1. inference/qwenputer
```
$ git -C inference/qwenputer remote -v
origin	https://github.com/divagr18/qwenputer.git (fetch)
origin	https://github.com/divagr18/qwenputer.git (push)
```
Verdict: third-party (all remotes github.com).

### 2. inference/strata-24g
```
$ git -C inference/strata-24g remote -v
origin	https://github.com/EVILROBOTBUILDER/strata-24g.git (fetch)
origin	https://github.com/EVILROBOTBUILDER/strata-24g.git (push)
```
Verdict: third-party.

### 3. inference/llama.cpp-omni
```
$ git -C inference/llama.cpp-omni remote -v
origin	https://github.com/tc-mb/llama.cpp-omni (fetch)
origin	https://github.com/tc-mb/llama.cpp-omni (push)
```
Verdict: third-party.

### 4. inference/llama-swap
```
$ git -C inference/llama-swap remote -v
origin	https://github.com/mostlygeek/llama-swap.git (fetch)
origin	https://github.com/mostlygeek/llama-swap.git (push)
```
Verdict: third-party.

### 5. thirdparty/awesome-paperclip
```
$ git -C thirdparty/awesome-paperclip remote -v
origin	https://github.com/EVILROBOTBUILDER/awesome-paperclip.git (fetch)
origin	https://github.com/EVILROBOTBUILDER/awesome-paperclip.git (push)
```
Verdict: third-party.

### 6. fleet-comfyui-projects (UNBORN, no HEAD)
```
$ git -C fleet-comfyui-projects remote -v
forge	vault-forge:mark/fleet-comfyui-projects.git (fetch)
forge	vault-forge:mark/fleet-comfyui-projects.git (push)
```
Additional observable: `git -C fleet-comfyui-projects rev-parse HEAD` -> fatal: ambiguous argument 'HEAD' (no commits yet on master). Remote is vault-forge (fleet).
Verdict: fleet-hosted.

### 7. elephant-goldfish-model
```
$ git -C elephant-goldfish-model remote -v
origin	https://github.com/google/elephant-goldfish-model.git (fetch)
origin	https://github.com/google/elephant-goldfish-model.git (push)
```
Verdict: third-party.

### 8. opencode-docs/repo
```
$ git -C opencode-docs/repo remote -v
origin	https://github.com/anomalyco/opencode.git (fetch) [blob:none]
origin	https://github.com/anomalyco/opencode.git (push)
```
Verdict: third-party (partial clone; remote host github.com).

### 9. billion-context
```
$ git -C billion-context remote -v
origin	https://github.com/ranxianglei/billion-context.git (fetch)
origin	https://github.com/ranxianglei/billion-context.git (push)
```
Verdict: third-party (verified per task).

### 10. fleet-remote-support
```
$ git -C fleet-remote-support remote -v
forge	vault-forge:mark/fleet-remote-support.git (fetch)
forge	vault-forge:mark/fleet-remote-support.git (push)
```
Verdict: fleet-hosted (only `forge` remote; vault-forge).

### 11. creative-library/unslop
```
$ git -C creative-library/unslop remote -v
origin	https://github.com/heydamir/unslop (fetch)
origin	https://github.com/heydamir/unslop (push)
```
Verdict: third-party.

### 12. creative-library/universal-modder
```
$ git -C creative-library/universal-modder remote -v
origin	https://github.com/rehan-remade/universal-modder (fetch)
origin	https://github.com/rehan-remade/universal-modder (push)
```
Verdict: third-party.

### 13. creative-library/rea-video
```
$ git -C creative-library/rea-video remote -v
origin	https://github.com/JuneYaooo/rea-video (fetch)
origin	https://github.com/JuneYaooo/rea-video (push)
```
Verdict: third-party.

### 14. creative-library/Concat
```
$ git -C creative-library/Concat remote -v
origin	https://github.com/jub0t/Concat (fetch)
origin	https://github.com/jub0t/Concat (push)
```
Verdict: third-party.

### 15. creative-library/pixelfx
```
$ git -C creative-library/pixelfx remote -v
origin	https://github.com/patch-gg/pixelfx (fetch)
origin	https://github.com/patch-gg/pixelfx (push)
```
Verdict: third-party.

### 16. creative-library/huashu-art-motion
```
$ git -C creative-library/huashu-art-motion remote -v
origin	https://github.com/alchaincyf/huashu-art-motion (fetch)
origin	https://github.com/alchaincyf/huashu-art-motion (push)
```
Verdict: third-party.

### 17. creative-library/openfilm
```
$ git -C creative-library/openfilm remote -v
origin	https://github.com/openfilm/openfilm (fetch)
origin	https://github.com/openfilm/openfilm (push)
```
Verdict: third-party.

### 18. fleet-marquee
```
$ git -C fleet-marquee remote -v
forge	vault-forge:mark/fleet-marquee.git (fetch)
forge	vault-forge:mark/fleet-marquee.git (push)
```
Verdict: fleet-hosted (only `forge` remote; vault-forge).

### 19. rea
```
$ git -C rea remote -v
forge	vault-forge:mark/rea.git (fetch)
forge	vault-forge:mark/rea.git (push)
```
Verdict: fleet-hosted (only `forge` remote; vault-forge).

### 20. media-rip
```
$ git -C media-rip remote -v
forge	vault-forge:mark/media-rip.git (fetch)
forge	vault-forge:mark/media-rip.git (push)
```
Verdict: fleet-hosted (only `forge` remote; vault-forge).

### 21. omo-harness-config
```
$ git -C omo-harness-config remote -v
forge	vault-forge:mark/omo-harness-config.git (fetch)
forge	vault-forge:mark/omo-harness-config.git (push)
```
Verdict: fleet-hosted (only `forge` remote; vault-forge).

### 22. opencode-usage-keeper
```
$ git -C opencode-usage-keeper remote -v
forge	vault-forge:mark/opencode-usage-keeper.git (fetch)
forge	vault-forge:mark/opencode-usage-keeper.git (push)
```
Verdict: fleet-hosted (only `forge` remote; vault-forge).

## Already-tracked upstream gitlinks (existing debt — noted, not reclassified)
These are in the 33 gitlinks list and remain tracked; flagging as pre-existing debt per task:
- inference/ComfyUI
- inference/ComfyUI-Manager
- inference/whisper.cpp
- inference/llama.cpp

## Excluded
- diagram-design: already a tracked gitlink (mode 160000 @ 639d4b5c); excluded per scope.

## Verification
- Untracked set derived from gitlinks (33) vs find .git (56 incl. parent; 55 nested), yielding 22 untracked after excluding diagram-design and the 33 tracked gitlinks.
- billion-context verified third-party (github.com/ranxianglei/billion-context.git).
- Every row cites exact `git -C <repo> remote -v` output; zero rows without evidence.
- No UNKNOWN rows (all 22 repos have at least one remote). Rule "left untracked, reason: no remote" applies to none this run.
- No secrets printed.

cleanup: none
