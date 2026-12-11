# File Garbage & Disk Pressure Sweep — 2026-12-11 (read-only)

Scope: /home/mark/projects, /home/mark/omo, df -h. No deletes performed.
Note: `find` on projects emits one benign permission-denied line under
`fleet-control/evidence/cachyos-audit-2026-12-08/sddm-remnants/var-lib-sddm` (root-owned); all scans completed otherwise.

## 1. *.bak files — PASS (trivial)

Command: `find /home/mark/projects -name '*.bak' -type f | head -30`
Count: **10** total. Top paths:
```
projects/fleet-control/bots-fleet/hive/archive/bak/...robin-flat.wav.bak
projects/fleet-control/fleet/registry/evidence/2026-12-08/desktop-noprompt/bash_profile.bak
projects/inference/ComfyUI/custom_nodes/comfyui-rmbg/models/sam3/model/decoder.py.bak
projects/inference/ComfyUI/custom_nodes/comfyui-rmbg/models/sam3/sam/transformer.py.bak
projects/rea/sessions/rea-setup-audit-2026-11-24/ghidra*-project/REAProbe.rep/... (~6, IDA-repo internal)
```
/home/mark/omo: 0 .bak files. All 10 are inside archive/evidence/vendor trees — no sweep needed.

## 2. Empty files — GATED (high count, mostly legitimate)

Command: `find /home/mark/projects -type f -empty | head -30`
Count: **13,616** total; first 30 include `workspace/quota-log/*.log`, `workspace/doc-processing-corpus/outputs/ocr_json/*.txt`, and node_modules `.npmignore`/`.gitkeep` files. The large bulk is node_modules scaffolding + intentional empty logs/corpus stubs — not garbage. Gated: would need a per-tree breakdown before any cleanup proposal; zero disk cost (0 bytes each).
/home/mark/omo: 2 empty files.

## 3. Broken symlinks — PASS (trivial)

Command: `find /home/mark/projects -type l ! -exec test -e {} \; -print | head -30`
Count: **10** total, all under `projects/fleet-remote-support/artifacts/squashfs-root/` (extracted-squashfs artifacts pointing at absent root-filesystem paths — expected for a chroot-style extract).
/home/mark/omo: 0 broken links.

## 4. Disk headroom — PASS

Command: `df -h /home/mark /home/mark/models | head -10`
```
Filesystem      Size  Used Avail Use% Mounted on
/dev/nvme1n1p2  3.7T  1.6T  2.2T  43% /home
```
/home/mark/models resolves to /home (same filesystem). **2.2T free, 43% used** — no disk pressure.

## Verdict

| Item | Result |
|------|--------|
| .bak files | PASS — 10 total, all in archive/vendor trees |
| Empty files | GATED — 13,616, dominated by node_modules/log stubs; 0-byte cost |
| Broken symlinks | PASS — 10 total, all squashfs-extract artifacts |
| Disk headroom | PASS — 2.2T avail on 3.7T /home |

No action recommended. Overall: PASS.