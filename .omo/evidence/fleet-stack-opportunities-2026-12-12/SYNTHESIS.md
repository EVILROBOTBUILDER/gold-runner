# Fleet stack opportunity synthesis — 2026-12-12

Status: in progress. Sources are read-only web research plus live probes. No fleet changes are made by this synthesis.

## Verified so far

### Web / frontend (web.md, verified live by orchestrator)
- `www.jumex.org/` and a game page both return `cache-control: no-cache`; hashed game assets can be cached long while HTML stays fresh (opportunity 1).
- HSTS is `max-age=31536000` without `includeSubDomains`; no CSP, Referrer-Policy, or Permissions-Policy headers on the apex (opportunities 5–6). Reproduced with `curl -sSI -m 8 https://www.jumex.org/`.
- 28 game pages carry `user-scalable=no` (risk R2, accessibility).
- Dam runs a stock Caddy with no vhosts while nest Caddy 2.11.7 owns the edge (risk R1); node v24.22.1 locally.
- Vite 8.3.6 / TypeScript 7.0.2 current, no churn needed; games have no test harness, mvt-website Astro 7 does.

### Inference (inference.md, corrected and verified live by orchestrator)
- dam factory `:8010/health` = `OK` 200; nest Strata `:11550/health` = status ok, qwen4-35b-a3b-compact loaded, 262144 ctx, 200.
- llama-swap already v281 (commit 510e87a); do not list upgrade as outstanding. AuthFile hot-reload and Unix socket listener are optional future hardening.
- llama.cpp build 12977 vs upstream b13171 (web source); rebuild is a live-swap decision, not done here.
- RTX 4090 21.5/24 GiB resident with one llama-server; speculative decoding and quant tuning need benchmarks.
- Strata CLI absence on dam is expected (nest-side service), not a dead lane.

### Harness and routing (harness.md, live claims reproduced)
- `validate-omo-config.py --check-live` => PASS after commits `02735c3`, `db1fb69`; OmO 5.1.106 (engine senpi 2026.12.9), pi 1.9.1 locally (upstream 1.10.0).
- Quick primary is local `llama-factory/qwen4-35b-a3b-gsq-iq3xxs`; Muse Spark leads visual-engineering, librarian, and explore; equal-family counts under the 25% per-model cap. Family concentration (Muse >30% combined) is a real finding, not a validator failure.
- Risks worth scheduling: six unpinned `npx` MCP servers, plain-HTTP hindsight-bench, GSQ long-context silent-truncation risk, and the OpenClaw 2026.12.2 -> 2026.12.9 security lag.
- Sources: https://github.com/code-yeongyu/oh-my-openagent/releases, https://omo.dev/docs, https://docs.openclaw.ai/releases/2026.12.9, https://modelcontextprotocol.io/docs/draft/tutorials/security/security_best_practices, https://owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html.

### Model/provider (models.md, live claims reproduced)
- Cost cap PASS; no Zen chat in routing PASS; no MiMo in routing PASS, but `mimo-v2.6-flash` remains in BOTH catalogs (verified `grep -c` = 1 in each) — remove from catalogs is a concrete cleanup.
- `gpt-6-luna` blacklisted-but-cataloged is a stale/contradictory entry; deepseek-v4.1-flash and hy4-flash are high-value abundant workers; new zero-cost OpenRouter entries (Decider, Span-01 Lite, Nemotron rerank/embed) are not yet cataloged.
- Sources: https://julien.cloud/opencode-go-models/, https://opencode.ai/docs/console/go, https://openrouter.ai/docs/api_reference/models, https://openrouter.ai/collections/free-models, https://openrouter.ai/pricing.md.

### Security (security.md, live claims reproduced where local)
- OpenClaw gateway LAN binding `0.0.0.0:18789` is a confirmed warning but is a deliberate Chair boundary — do NOT move to localhost.
- dam Node v24.22.1 is behind the 2026-12-09 security release; nest is on 26.15.0. `arch-audit` debt on both hosts (dam includes HIGH pam/libxml2/openssl). Caddy 2.11.7 behind 2.11.8/2.11.9 security batch.
- OpenClaw CVE-2026-145077, pnpm traversal, and SQLite cluster are already mitigated; plugin SDK deprecation deadline 2026-12-31.
- The auditor's Gitea-version UNKNOWN is resolved by earlier live probe: `/volume1/homes/mark/gitea-bin/gitea --version` = 1.27.2.
- Sources: OpenClaw release notes, Arch security advisories, Caddy release advisories, OWASP/CVE records listed in security.md.

### Gitea / git operations (gitea.md, live claims reproduced)
- Vault binary is Gitea 1.27.2; upstream latest is 28.4.0 (web source in gitea.md). Issue search returns 8 open items (verified `items= 8`), all just created by this run's backlog-lane; `otl-v3` default is `master` (verified live via API).
- 97 private repos; 7 minimal branch protections block force-push but have no CI/status/approval gate; 0 runners, 0 workflows in protected repos, 0 releases, no backup artifacts found. These are concrete center-of-truth opportunities.
- Token handling verified: token-file SHA-256 prefix `ab60e369` (auditor) and token-value prefix `c4920e98` (orchestrator) are both correct and different hashes; no value printed.
- Sources: https://blog.gitea.com/release-of-1.27.2/, https://docs.gitea.com/1.27/usage/access-control/protected-branches/, https://docs.gitea.com/1.27/administration/backup-and-restore/, https://docs.gitea.com/1.27/usage/actions/quickstart/, https://api.github.com/repos/go-gitea/gitea/releases/latest.

## Delivery resolution (verified live by orchestrator)
- OpenClaw: npm-package path installed 2026.12.9 (1ffc7c2); `openclaw --profile bee health --json` ok=true; listener still `0.0.0.0:18789` (pid 2887233); unit `Result=success`, `ExecMainStatus=0`; plaintext-secret findings 0. The earlier dev/stable build failures are recorded as evidence, not hidden.
- llama-swap v281, dam/nest pacman sets, and the three cleanup deletions were verified earlier and remain current.
- gitea.db backup repair: re-enabled timer enabled+active; the catch-up exposed a pre-existing gitea.db failure and a repair lane is still running. This is reported as an open defect, not a completed item.

## Final prioritized opportunities
1. **Security updates (high impact, low-medium effort)** — dam Node v24.22.1 behind 24.24.0 security release; Caddy 2.11.7 behind 2.11.8/2.11.9 (host-root escape); arch-audit debt on both hosts; OpenClaw plugin SDK deprecation by 2026-12-31. Evidence: security.md + live version probes. Do NOT bind gateway to localhost (Chair boundary).
2. **Close the Gitea CI gap (high impact, medium effort)** — 97 repos, zero runners/workflows/releases, 7 protections that block force-push but enforce no approval/status checks, and no backup artifacts. Evidence: gitea.md + live API. Add Gitea Actions runners and backup artifacts.
3. **Web edge hardening (high impact, low effort)** — long-cache hashed game assets while keeping HTML no-cache; add CSP in report-only then enforce, Referrer-Policy, Permissions-Policy, and HSTS includeSubDomains. Evidence: web.md + `curl -sSI https://www.jumex.org/`.
4. **Catalog hygiene (medium impact, low effort)** — remove `mimo-v2.6-flash` from both catalogs (no MiMo in routes already passes), resolve `gpt-6-luna` blacklisted-but-cataloged, add newer zero-cost OpenRouter entries. Evidence: models.md + live grep.
5. **Keep routing equal and cheap (medium impact, low effort)** — current spread passes validator but Muse family >30% combined; DeepSeek/Hy4 are abundant and can absorb more; Muse Spark stays on research/visual, IQ3 stays fast worker. Evidence: harness.md + validator PASS.
6. **Inference tuning (medium impact, medium effort)** — llama.cpp b13171 rebuild and benchmark speculative decoding / quant choices on the 4090; only after benchmark evidence, never blind live swaps. Evidence: inference.md + `nvidia-smi`.
7. **Accessibility (medium impact, low effort)** — remove `user-scalable=no` on 28 game pages. Evidence: web.md.

## Method
Every finding cites a web URL and a live command/output; auditor claims were treated as unverified until reproduced. No secret values appear in this report.

## Method
Every finding must cite a web URL and a live command/output. Auditor claims are treated as unverified until reproduced by the orchestrator. No secret values appear in this report.
