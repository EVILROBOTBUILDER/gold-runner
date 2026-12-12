# Harness / model-routing opportunity audit - 2026-12-12

Read-only audit. No OmO/pi/OpenClaw/Hermes config was edited and no service was
restarted. Secret values were never read out; config was inspected with
key/token/secret values masked.

Host: dam (CachyOS, Linux 7.3.8). Fleet identity: Jumex AI Fleet, Chair = Mark.

---

## 1. Live state (measured this session)

### Versions

| Component | Live on dam | Latest published | Verdict |
|---|---|---|---|
| OmO (oh-my-openagent) | 5.1.106 (engine senpi 2026.12.9) | 5.1.106 | current |
| pi (@earendil-works/pi-coding-agent) | 1.9.1 | 1.10.0 (npm `latest`) | 1 minor behind |
| OpenClaw | 2026.12.2 (438cab8) | 2026.12.9 stable (2026.12.12-beta.1 prerelease) | 7 stable releases behind |
| Hermes Agent | not installed on dam; nest evidence says v1.0.0 | 1.0.2 (2026-12-11) | 2 patches behind (nest, unverified live) |
| OpenCode | `opencode` not on PATH on dam | UNKNOWN | UNKNOWN |

Evidence:

```
$ omo --version            -> omo 5.1.106 (engine: senpi 2026.12.9; scheme nodef)
$ omo update --dry-run     -> omo 5.1.106 is the newest stable release
$ pi --version             -> 1.9.1
$ openclaw --version       -> OpenClaw 2026.12.2 (438cab8)
$ command -v hermes        -> missing
$ command -v opencode      -> missing
```

### Routing config (repo `~/projects/omo-harness-config`, source of truth)

```
$ git -C /home/mark/projects/omo-harness-config log --oneline -3
db1fb69 chore(routing): use local IQ3 as fast worker
02735c3 chore(routing): equal-family spread with muse spark on visual and research
436da57 chore(routing): spread category primaries across free model families
```

- `02735c3`: deep-high and ultrabrain lead with SubQ Savant (both Go accounts as
  mirror), unspecified-high to hy4-flash, visual-engineering/explore/librarian to
  Muse Spark, hephaestus to deepseek-v4.1-flash, sisyphus-junior to hy4-flash.
- `db1fb69`: `quick` category and `quick` agent now lead with
  `llama-factory/qwen4-35b-a3b-gsq-iq3xxs` (local GSQ IQ3) instead of beam.
- Live parity after both commits:
  `python3 validate-omo-config.py --check-live` -> `PASS: all config checks green`
  (proves `~/.omo/` files are byte-identical to the repo, including `mcp.json`).
- Working tree clean; HEAD = `db1fb69`.

### Chain-primary share (after the two commits)

```
$ cd /home/mark/omo && python3 scripts/omo-share-report.py
muse-spark-1.3-contributor                    8     24.24
iceman-contributor-free                       6     18.18
subq-savant-1.4-free                          5     15.15
muse-ember-1.1-free                           4     12.12
deepseek-v4.1-flash                           3      9.09
hy4-flash                                     3      9.09
qwen4-35b-a3b-gsq-iq3xxs                      2      6.06
beam-contributor                              1      3.03
claude-haiku-5-5                              1      3.03
total chain primaries: 33  cap: 25%  (per bare model id)
```

"Equal-family spread" is approximately true at the primary level (9 distinct
models, none above the 25% per-model cap), but not equal counts: Muse Spark is
at 24.24% and the Muse family combined (spark + ember) is 12/33 = 36.36%.

### Permission / trust posture ("blanket-allow" rulings)

From `~/.omo/agent/settings.json` (repo copy):

- `"permissionPreset": "full-access"`
- `"defaultProjectTrust": "always"`
- `"followUpMode": "all"`, `"defaultThinkingLevel": "high"`

These are the blanket-allow settings: every project is trusted and the session
runs with the full-access preset. This is a Chair decision, recorded here as
state, not changed.

### MCP servers (15, live = repo)

`xerj, concat, postgres, ssh, strata-mcp-nest, opencode_console, exa,
playwright, filesystem, git, sequential-thinking, context7, rea, hindsight-bench,
opencode-websearch`

From the 2026-12-11 status probe: 5 READY, `opencode_console` FAIL (HTTP 403),
`hindsight-bench` is a plain-HTTP remote endpoint on the LAN.

### Model catalog (from `agent/models.json`)

| Model | input | ctx | max out | reasoning | cost in/out per 1M |
|---|---|---|---|---|---|
| opencode-go-botspace/deepseek-v4.1-flash | text | 1,000,000 | 384,000 | yes | $0.15 / $0.60 |
| opencode-go-botspace/hy4-flash | text | 1,048,576 | 65,536 | yes | $0.07 / $0.281 |
| opencode-go-botspace/muse-spark-1.3-contributor | text | 1,048,576 | 131,072 | yes | $0.10 / $0.20 |
| opencode-go-botspace/subq-savant-1.4-free | text | 4,194,304 | 4,194,304 | yes | free |
| llama-factory/qwen4-35b-a3b-gsq-iq3xxs | text, image | 262,144 | 16,384 | yes | local, free |
| llama-factory/inkling-2-mini-ud-q4xl | text, image | 262,144 | 16,384 | yes | local, free |

---

## 2. Model-capability findings

Measured probe matrix (`.omo/evidence/omo-cutting-edge-capability-matrix/`)
verdicts: text / tools / reasoning / stream / identity / image / ctx_under /
ctx_over.

- **deepseek and hy4 are the abundant-capacity workhorses.** Both pass
  text+tools+reasoning+stream, both carry ~1M-token context, and both are cheap
  (hy4 $0.07/$0.281; deepseek $0.15/$0.60). They are the right bulk readers for
  long research/recon prompts. deepseek's 384K output ceiling is the highest of
  any Go model. Neither is vision-capable on the Go endpoint (image probe
  unsupported; catalog correctly declares text-only).
- **Muse Spark is the research/visual lead by routing, with a caveat.** It is
  primary for `visual-engineering`, `explore`, `librarian` and the paid judgment
  seats (plan-consultant/oracle/momus), passes text+tools+reasoning+stream, and
  has 1M context. But the matrix measured **image unsupported** on
  `opencode-go-botspace/muse-spark-1.3-contributor`, and the catalog declares it
  text-only. "Visual" here means visual-engineering *work* (UI/frontend code),
  not image input. Whether it can see images on any other ref is UNKNOWN.
- **Local GSQ IQ3 is the fast worker.** `quick` now leads with
  `llama-factory/qwen4-35b-a3b-gsq-iq3xxs` on the dam llama lane: free, local,
  text+tools+image pass, latency not subject to cloud rate limits. Its declared
  262,144 context is understated: the probe accepted an over-window request
  (possible silent truncation), so long prompts should be treated as unreliable
  until the true limit is measured.
- Savant (4M context, free) remains the deep-reasoning default with its
  opposite-account mirror; it is text-only on both Go accounts despite the API
  metadata claiming image.

---

## 3. OPPORTUNITIES

Impact / effort are High/Medium/Low; effort = work to land safely.

| # | Opportunity | Impact | Effort | Evidence |
|---|---|---|---|---|
| O1 | Upgrade pi 1.9.1 -> 1.10.0 (`pi update self`) | Low | Low | npm registry `latest` = 1.10.0; live `pi --version` = 1.9.1 |
| O2 | Upgrade OpenClaw 2026.12.2 -> 2026.12.9 in a Chair-approved window (`openclaw update`, then `openclaw doctor --fix`) | High (7 stable releases, security remediations) | Medium (live gateway restart) | docs.openclaw.ai/releases/2026.12.9; live `openclaw --version` |
| O3 | Verify nest Hermes version and update v1.0.0 -> v1.0.2 | Low | Medium (nest access + hermes-health timer) | hermes-agent releases v1.0.2 (2026-12-11); gate review says nest v1.0.0 |
| O4 | Use deepseek-v4.1-flash / hy4-flash as default bulk long-context readers (already in ladders; zero config change) | Medium | Low | matrix pass rows; 1M ctx; cost table |
| O5 | Add family-level share accounting to `scripts/omo-share-report.py` (Muse family currently 36.36% while per-model cap shows 24.24%) | Medium (routing robustness) | Low | share report; route-map.md |
| O6 | Pin every `npx` MCP server to an explicit version and move hindsight-bench to localhost/TLS | High (supply chain + plaintext LAN traffic) | Medium | mcp.json: postgres/ssh/playwright/filesystem/sequential-thinking/context7 = `npx`; hindsight-bench = `http://192.168.1.100:8899` |
| O7 | Configure `runtime_fallback` explicitly (currently unset, engine default off) with the documented conservative values (`retry_on_errors [429,500,502,503,504]`, bounded attempts, cooldown) | Medium (free-tier 429 resilience) | Low | omo.dev/docs Runtime Fallback; omo.jsonc has no `runtime_fallback` key |
| O8 | Re-probe Muse Spark image on every ref before keeping it on `visual-engineering`; move that category to a measured vision model if images are required | Medium | Low | matrix image row = unsupported; catalog crosscheck API claims image |
| O9 | Repair or remove `opencode_console` MCP (persistent 403) | Low | Low | mcp-status.md (2026-12-11) |

---

## 4. RISKS

| # | Risk | Severity | Evidence |
|---|---|---|---|
| R1 | OpenClaw is 7 stable releases behind; v2026.12.9 ships security remediations (channel authorization, sandbox containment, approval bindings, TLS validation) | High | release notes 2026.12.9; live 2026.12.2 |
| R2 | Muse-family concentration is invisible to the per-model cap: 12/33 = 36.36% of primaries are Muse, and Muse Spark alone sits at 24.24% against a 25% cap | Medium | share report; cap is "per bare model id" |
| R3 | Muse Spark leads `visual-engineering` while its measured image capability is unsupported on the Go endpoint | Medium | matrix row; route-map rationale claims visual expertise |
| R4 | Local GSQ IQ3 context (262,144 declared) accepted an over-window request: silent truncation possible on long quick-task prompts | Medium | capability matrix "over-window accepted" |
| R5 | MCP supply chain: 6 servers launched via unpinned `npx`; `hindsight-bench` is plain HTTP on the LAN; `postgres`/`ssh`/`filesystem` grant broad local capability | High | mcp.json; OWASP MCP cheat sheet; MCP security guidance |
| R6 | Blanket allow: `permissionPreset: full-access` + `defaultProjectTrust: always` gives every agent session full tool authority with no per-project gate | Medium (Chair ruling; blast radius) | settings.json |
| R7 | OpenClaw bee gateway binds 0.0.0.0 (LAN) | Medium | fleet-remediation config-openclaw.md (pre-existing, unchanged) |
| R8 | pi one minor behind; OpenClaw/Gateway migrations can silently rewrite config (`doctor --fix` edits are not auto-reverted) | Low | pi/npm; OpenClaw release notes migration caveat |
| R9 | Hermes on nest may be 2 patches behind; live version not verifiable from dam | Low | gate review; releases |
| R10 | Free-tier model rate limits (429) can strand a chain; runtime fallback is off by default | Medium | omo.dev/docs; matrix 429 notes |

---

## 5. UPDATES (version ledger)

| Component | Live | Target | Command (read-only check) |
|---|---|---|---|
| OmO | 5.1.106 | 5.1.106 - none | `omo update --dry-run` |
| pi | 1.9.1 | 1.10.0 | `pi update [self]` |
| OpenClaw | 2026.12.2 | 2026.12.9 (not the .12 beta) | `openclaw update` then `openclaw doctor --fix` |
| Hermes (nest) | v1.0.0 per evidence | 1.0.2 | `hermes --version` on nest, then documented update |
| OpenCode | not on dam | UNKNOWN | locate install first |

---

## 6. UNKNOWN

- Live Hermes version on nest (no access this session; `hermes` absent on dam).
- Where OpenCode v2 is installed and its version (`opencode` absent on dam).
- Whether Muse Spark can accept images on any live route (only the Go botspace
  ref was probed; measured unsupported).
- pi 1.10.0 change contents (registry metadata only; no changelog read).
- Provider quota/abundance claims (deepseek/hy) - not observable read-only.
- Whether the OpenClaw 2026.12.9 migration is clean for the bee/swan/wasp
  profiles until `doctor --fix` is run in a window.
- True usable context of the local GSQ IQ3 lane.

---

## 7. Sources (web, accessed 2026-12-12)

1. OmO releases (v5.1.106, 2026-12-11) - https://github.com/code-yeongyu/oh-my-openagent/releases
2. OmO docs: profiles, category routing, runtime fallback, MCP architecture - https://omo.dev/docs
3. pi npm registry metadata (latest 1.10.0) - https://registry.npmjs.org/@earendil-works%2Fpi-coding-agent/latest
4. OpenClaw v2026.12.9 release notes - https://docs.openclaw.ai/releases/2026.12.9
5. OpenClaw releases index - https://github.com/OpenClaw/openclaw/releases
6. Hermes Agent docs - https://hermesagent.com/docs
7. Hermes Agent releases (v1.0.2) - https://github.com/NousResearch/hermes-agent/releases
8. MCP security best practices - https://modelcontextprotocol.io/docs/draft/tutorials/security/security_best_practices
9. OWASP MCP Security Cheat Sheet - https://cheatsheetseries.owasp.org/cheatsheets/MCP_Security_Cheat_Sheet.html
10. OpenAI, "Designing failover across OpenAI model providers" - https://developers.openai.com/blog/designing-failover-across-openai-model-providers
11. LiteLLM router retries/fallbacks/cooldowns - https://docs.litellm.ai/docs/router/learn/reliability
12. Redis, "LLM router architecture: best practices for 2026" - https://redis.io/blog/llm-router-architecture-best-practices/

## 8. Local evidence paths

- `~/projects/omo-harness-config` (commits `02735c3`, `db1fb69`; validator gate)
- `.omo/evidence/omo-cutting-edge-capability-matrix/` (matrix, route-map, share-live, catalog-crosscheck, mcp-status, local-audit-gsq)
- `.omo/evidence/fleet-remediation-2026-12-12/` (config-omo.md, config-openclaw.md)
- `.omo/evidence/hermes-service-agent-gate-review.md` (nest Hermes v1.0.0)
- `/home/mark/AGENTS.md` (fleet topology and harness roles)

STOP CONDITION: this file exists with >=5 current web sources (12 listed) and
live-state evidence (versions, parity PASS, share report, MCP list, permissions).
