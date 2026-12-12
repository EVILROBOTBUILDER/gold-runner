# Fleet Stack Security / Advisory Opportunity Audit — 2026-12-12

READ-ONLY audit. No patches, upgrades, key rotations, or exposure changes were made.
Hosts audited live: **dam** (192.168.1.110, local), **nest** (192.168.1.100, via ssh), **vault/Datahouse** (192.168.1.88, via ssh — Gitea host).
Zero secret values in this report; only secret-path *names* are listed.

## Live posture collected (exact commands)

```
arch-audit                                        # dam: 22 flagged packages; nest: 16 flagged packages
openclaw --version                                # OpenClaw 2026.12.2 (438cab8)
openclaw --profile bee doctor --lint --json       # 47 checks, 1 warning (gateway LAN bind), ok:false
ss -ltnp                                          # dam + nest listening sockets
node --version; pnpm --version; npm --version     # dam: v24.22.1 / 12.28.0 / 12.2.3 ; nest: v26.15.0
sqlite3 --version                                 # dam: 3.54.1
caddy version                                     # dam + nest: v2.11.7 ; nginx: not installed on dam/nest
uname -r                                          # 7.3.8-1-cachyos on dam + nest
pacman -Q postgresql                              # dam: 18.7-1.1 ; nest docker: postgres:16, postgres:16-mvt-pinned, postgres:17-alpine
pnpm config get enable-global-virtual-store       # dam: undefined (feature off — default)
npm view openclaw version                         # npm latest: 2026.12.10
curl -sI http://192.168.1.88:3000/                # Gitea reachable (200) but /api/version auth-gated
ssh nest/vault "docker ps ..."                    # nest containers inventoried; vault docker CLI not accessible
```

Key listening sockets (dam): `0.0.0.0:18789` (node/OpenClaw gateway), `0.0.0.0:22`, `0.0.0.0:9095/9096/8099/8450` (python3), `*:9100/9115/9400/8010` (llama-swap/llama-server family), `*:1716` (kdeconnectd); everything else loopback or LAN-IP bound. nest: `0.0.0.0:8223/8428/8461/8462/8898/8899/11550/3300/8055` + LAN DNS `192.168.1.100:53/5353`.

Secret-path names present (names only, no values read): `~/.openclaw-bee-clean/credentials/`, `~/.openclaw-bee-clean/gateway.systemd.env` (+ 10 timestamped `.bak` files including `*pre-hindsight-token*`, `*pre-sensitive-nest*`), `~/.openclaw-bee-clean/config-journal-fingerprint.key`, `~/.openclaw-bee-clean/openclaw.json` (+ ~20 `.bak` copies). These backups sit in the profile dir next to live credentials — worth a permissions audit (read-only check recommended, not performed here).

---

## RISKS (real, actionable)

### R1. OpenClaw gateway bound to LAN — `core/doctor/security` warning
- **Evidence:** `openclaw --profile bee doctor --lint --json` → `{"checkId":"core/doctor/security","severity":"warning","message":"WARNING: Gateway bound to \"lan\" (0.0.0.0) (network-accessible)."}`; confirmed by `ss -ltnp`: `0.0.0.0:18789 users:(("node-MainThread",pid=2841891))`.
- **Why it matters:** OpenClaw has ~698 published advisories (ShieldPi, 2026-12-11), including repeated gateway auth-bypass/CSRF classes (GHSA-879p-family CSRF against local admin APIs, CVE-2026-29613 webhook auth bypass behind proxies, GHSA-g8p2-7wf7-98mq 1-click token exfil). LAN binding turns every gateway-surface bug into a network-reachable one for anything on 192.168.1.0/24.
- **Impact:** High. **Effort:** Low (doctor's own fixHint: bind loopback + `ssh -N -L 18789:127.0.0.1:18789` or Tailscale Serve/Funnel).
- **Status:** NOT mitigated — doctor flags it on every run.

### R2. Node v24.22.1 on dam is behind the 2026-12-09 security release
- **Evidence:** `node --version` → v24.22.1; https://nodejs.org/en/blog/vulnerability/december-2026-security-releases fixes 24.x in **v24.24.0** with 4 HIGH CVEs: CVE-2026-143941 (HTTP/2 `respondWithFD()` use-after-free, remote unauthenticated crash), CVE-2026-143942 (TLS renegotiation `authorized:true` impersonation), CVE-2026-143943 (bracketed IPv6 skips IP SAN matching), CVE-2026-143948 (PEM `Proc-Type` stdin prompt DoS blocking the event loop).
- **Amplifier:** the process serving the LAN-bound OpenClaw gateway (R1) is node. nest is already on v26.15.0 (patched) — dam is the laggard.
- **Impact:** High (remote crash/DoS on an internet-adjacent, LAN-exposed service). **Effort:** Low-Medium (upgrade node 24.x → 24.24.0+; check how node is installed on dam — not a pacman package per `pacman -Q`).

### R3. Arch/CachyOS package debt on both hosts (arch-audit)
- **Evidence (dam, 22 pkgs):** HIGH: `libxml2` (DoS), `pam` (**arbitrary filesystem access**); MEDIUM incl. `openssl` (arbitrary command execution + certificate verification bypass), `postgresql` (DoS), `systemd` (info disclosure), `perl` (signature forgery, dir traversal), `cpio`/`openjpeg2`/`libgig` (code execution), `wget`, `coreutils`, `giflib`, `libheif`, `libtiff`, `ansible-core`, `apr`, `openvpn`, `sox`, `upx`, `xdg-utils`. nest (16 pkgs) has the same HIGH pair plus `grafana` (multiple issues) and `kexec-tools`.
- **Impact:** High for `pam` (local privilege boundary) and `openssl` (TLS verification bypass on a host running TLS services); Medium elsewhere. **Effort:** Low (`sudo pacman -Syu` — standard rolling-release update; NOT performed, read-only audit).
- **Status:** NOT mitigated — this is the single largest advisory surface in the fleet.

### R4. Caddy v2.11.7 on dam + nest is behind the November security batch
- **Evidence:** `caddy version` → v2.11.7 on both hosts. https://github.com/caddyserver/caddy/security/advisories + release notes: **v2.11.8** (2026-11-04) fixes GHSA-r766-rf9f-588h (**High**: `Host`/`:authority` with dot-segments escapes a `{host}`-based root → arbitrary file read, RCE with php_fastcgi), GHSA-jf74-f69g-hcj9 (private keys exposed when data dir falls back to `./caddy`), GHSA-25cw-38mq-q7m6, GHSA-69hv-5jfc-mvmv, GHSA-f278-mgc7-46j3; **v2.11.9** (2026-11-05) adds FastCGI `env`/HTTP_*, `client_auth` merge-drop and go-jose fixes (GHSA-q34h-28rj-5hjm, GHSA-9cr8-wmhh-39pm, GHSA-mgcc-cww5-fp2q).
- **Impact:** High **if** any site config uses `{host}` in file paths or php_fastcgi (config not inspected in this read-only pass — see U2); Low-Medium otherwise. **Effort:** Low (upgrade to 2.11.9).

---

## OPPORTUNITIES (upgrade / hardening with clear payoff)

### O1. OpenClaw 2026.12.2 → 2026.12.10
- `npm view openclaw version` → **2026.12.10**; local is 2026.12.2 (8 releases behind).
- ShieldPi (https://www.shieldpi.io/map/package/npm/openclaw, checked 2026-12-11): 698 advisories; "version 2026.11.4 or later fixes all but 9 of them"; 9 advisories have **no fixed release yet**, and 4 advisories name fix versions npm doesn't serve (2026.1.20, 2026.2.18, 2026.3.25, 2026.4.4). 2026.12.2 already clears the High CVE-2026-145077 / GHSA-pw3x-g8v8-fvj2 delegation-approval bypass (affected only `<2026.10.33` and `2026.11.1–<2026.11.4` — https://cve.armis.com/CVE-2026-145077), so this is drift hygiene + whatever the 9 unfixed advisories get patched with, not an emergency.
- **Impact:** Medium. **Effort:** Low.

### O2. Plugin SDK deprecation deadline 2026-12-31
- `openclaw doctor` emitted `DEP_PLUGIN_SDK` warnings: `createOpenClawCodingTools` → `createOpenClawCodingToolsAsync`, `ensureAuthProfileStoreWithoutExternalProfiles` → async variant. "Final compatibility day: 2026-12-31. Removal ships in the first January 2027 stable release."
- Any plugin using the legacy contract (hindsight plugin loads on every doctor run) breaks in January. **Impact:** Medium (breakage, not security). **Effort:** Medium (plugin-side migration). **Deadline: 19 days.**

### O3. MCP server / SDK currency
- Fleet-relevant 2026 advisories:
  - `mcp-server-git`: GHSA-33p6-82cm-6c2c, GHSA-j4hr-p3xr-v32q, GHSA-f3r7-67gq-3pp6 (all **High**, published 2026-12-05; nested-submodule helper execution, config-based hooks running programs despite hook hardening, repo-root symlink retarget) — https://github.com/modelcontextprotocol/servers/security/advisories
  - MCP TypeScript SDK cluster (CVE-2026-111767/68/69/70/71, GHSA-f897-62hf-6gxq body-size limit, CVE-2026-104850 OAuth credential redirection) — fixed in sdk 1.30.1/1.31.0/1.32.0 and server 2.1.0/2.3.0 — https://threatdeck.net/mcp-servers/advisories/
  - `awslabs postgres-mcp-server` <1.1.7: GHSA-fph8-pg5w-78fv, **Critical** OS command execution via `COPY ... TO PROGRAM` when connected as superuser — https://github.com/awslabs/mcp/security/advisories/GHSA-fph8-pg5w-78fv
- The fleet runs MCP servers (concat, context7, exa, postgres, sequential-thinking, strata, xerj per session config); their package versions were not inventoried in this pass (see U3). **Impact:** Medium-High if mcp-server-git or postgres-mcp is deployed with a privileged DB role. **Effort:** Low-Medium (inventory + bump).

### O4. pnpm hygiene
- pnpm 12.28.0 on dam. Recent advisories (https://github.com/pnpm/pnpm/security/advisories): GHSA-pr7v-3fmr-r8wp (Low, 12.25.x only), GHSA-w8f5-6m3h-r453 (Moderate, standalone executables trusting compromised eMudhra intermediates), GHSA-jg5c-8mvg-5wph (**Critical** GVS version-segment traversal — confirmed affected npm range `>=12.0.0, <=12.4.1`, **no fix published** as of the advisory; precondition `enable-global-virtual-store=true`).
- **Already mitigated locally:** `pnpm config get enable-global-virtual-store` → `undefined` (off by default) on dam, and 12.28.0 is above the confirmed-affected range. Keep GVS off until a fix ships.
- **Impact:** Low given current config. **Effort:** Zero (maintain the default; re-check after any pnpm major).

---

## UPDATES AVAILABLE (version deltas, verified live vs. published)

| Component | Live | Fixed/current | Source |
|---|---|---|---|
| Node (dam) | 24.22.1 | **24.24.0** (2026-12-09 security release) | nodejs.org/en/blog/vulnerability/december-2026-security-releases |
| Node (nest) | 26.15.0 | 26.15.0 — **current** | nodejs.org/en/blog/release/v26.15.0 |
| OpenClaw | 2026.12.2 | 2026.12.10 on npm | `npm view openclaw version`; shieldpi.io |
| Caddy (dam+nest) | 2.11.7 | **2.11.9** (2.11.8/2.11.9 security batch) | github.com/caddyserver/caddy/releases |
| Arch packages (dam+nest) | 22 / 16 flagged | `pacman -Syu` | `arch-audit` output above |
| SQLite (dam) | 3.54.1 | 3.54.1+ — **patched** vs. all CVE-2026-1193xx (fixed in 3.54.0) | sqlite.org/cves.html |
| PostgreSQL (dam) | 18.7-1.1 | arch-audit still flags a DoS update → pending repo update | `arch-audit`, `pacman -Q postgresql` |
| Gitea (vault) | **UNKNOWN** | 28.4.0 / 1.27.3 are the current security lines | blog.gitea.com |

## Already-mitigated conditions (flagged by audits, no action needed)

1. **OpenClaw CVE-2026-145077 / GHSA-pw3x-g8v8-fvj2** (delegation approval bypass, High): affected `<2026.10.33`, `2026.11.1–<2026.11.4`; local 2026.12.2 is outside both ranges.
2. **pnpm Critical GVS traversal (GHSA-jg5c-8mvg-5wph)**: precondition `enable-global-virtual-store=true` is OFF (`pnpm config get` → undefined) and local 12.28.0 > confirmed-affected `12.4.1`.
3. **SQLite CVE cluster (CVE-2026-119371..119379, 119591, 145577, 145576)**: all fixed in 3.54.0; local 3.54.1. Note CVE-2026-119586 (`.recover` shell injection) is a CLI-usage issue through 3.54.1 — avoid piping `.recover` output into another CLI without `--safe`.
4. **nest Node**: v26.15.0 is the December security release itself.
5. **Port exposure**: the vast majority of listeners are loopback-bound (llama-server 11452, xerj 9200-9202, postgres 5432/54329, vaultwarden 8080, onlyoffice 8485, greenbone 9392/9443, omo ports). LAN-wide binders beyond R1 (ssh:22, python3 8099/8450/9095/9096, llama 8010/9100/9115/9400, kdeconnect 1716 on dam; 8223/8428/8461/8462/8898/8899/11550/3300/8055 on nest) are internal-LAN services — no internet exposure observed from these hosts; treat as accepted internal surface, but R1 is the one the project's own doctor calls out.

## UNKNOWN (could not be established read-only)

- **U1. Gitea version on vault (192.168.1.88:3000).** `/api/version` redirects to login (auth-gated); no `gitea` binary on dam/nest/vault PATH; docker CLI not accessible on vault (nginx runs there; container runtime present per systemd but `docker` not in the ssh user's PATH). **This matters most:** Gitea 28.4.0 (2026-11-15) fixed a ~20-CVE batch including CVE-2026-125423 (**RCE** via repo auto-init symlink → git hook overwrite as the Gitea system user) and CVE-2026-123006 (password-hash/salt/email disclosure via repo search); 1.27.3 (2026-08-29) fixed Actions approval bypasses enabling runner code execution. The fleet's git origin (`vault-forge`) depends on this instance. **Action for owner:** log into the Gitea admin UI (or `/admin`) and read the version; if `< 28.4.0` (or `< 1.27.3` on the 1.x line), upgrade is the top priority in this report. Sources: https://blog.gitea.com/release-of-28.4.0/, https://blog.gitea.com/release-of-1.27.3/
- **U2. Caddy site configs.** Whether any vhost uses `{host}` in `root` or `php_fastcgi` decides if R4 is High or Low. Configs not read in this pass.
- **U3. MCP server package versions in the fleet.** Session config names the servers; installed versions were not enumerated (would require walking each server's install dir — out of scope for the time budget; O3 covers what to check).
- **U4. Full openclaw doctor JSON tail.** Output truncated at ~3.8KB in capture; the visible finding set is 1 warning (gateway bind) + 2 tool-allowlist warnings (`memory_search/memory_get/ask_user` unavailable) + plugin deprecation notices; `ok:false` with 47 checks run / 30 skipped — additional findings beyond the truncation point are unverified.
- **U5. `grafana` advisories on nest** ("multiple issues", Medium per arch-audit) — specific CVEs not pulled; grafana container/image version not checked.

## Sources (current, fetched 2026-12-12)

1. https://blog.gitea.com/release-of-28.4.0/ (2026-11-15, ~20 CVEs incl. CVE-2026-125423 RCE, CVE-2026-123006 hash disclosure)
2. https://blog.gitea.com/release-of-1.27.3/ (2026-08-29, Actions/runner-exec CVE batch)
3. https://github.com/openclaw/openclaw/security/advisories + https://github.com/advisories?query=openclaw + https://www.shieldpi.io/map/package/npm/openclaw (698 advisories; 2026.11.4 clears all but 9)
4. https://cve.armis.com/CVE-2026-145077 and https://www.vulncheck.com/advisories/openclaw-2026.9.2-before-2026.10.33-approval-bypass-via-openclaw-tool-delegation (affected ranges; local version unaffected)
5. https://nodejs.org/en/blog/vulnerability/december-2026-security-releases + https://nodejs.org/en/blog/release/v24.24.0 (2026-12-09; 17 flaws, 4 high)
6. https://github.com/caddyserver/caddy/security/advisories + https://github.com/caddyserver/caddy/releases/ (v2.11.8 2026-11-04, v2.11.9 2026-11-05; GHSA-r766-rf9f-588h High)
7. https://github.com/pnpm/pnpm/security/advisories + GHSA-jg5c-8mvg-5wph full advisory text (Critical GVS traversal; affected `>=12.0.0 <=12.4.1`, no fix, GVS off by default)
8. https://www.sqlite.org/cves.html (CVE table; all listed core CVEs fixed in 3.54.0; CVE-2026-119586 CLI `.recover` caveat)
9. https://github.com/modelcontextprotocol/servers/security/advisories + https://threatdeck.net/mcp-servers/advisories/ (mcp-server-git High batch 2026-12-05; MCP TS SDK CVE cluster)
10. https://github.com/awslabs/mcp/security/advisories/GHSA-fph8-pg5w-78fv (postgres-mcp-server Critical, fixed 1.1.7)

*No secret values were read, recorded, or rotated. All commands above are read-only.*