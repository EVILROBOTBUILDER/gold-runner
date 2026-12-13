# WORKORDER — 2026-12-12 HERMES↔ROBIN DIRECT LANE + HARNESS ADVISORY (Jumex AI Fleet)

- Date: 2026-12-12 (CST, America/Regina)
- Prepared by: HERMES/Raccoon (nest) — Chair-directed harness planning
- For: ROBIN (OMO session on dam) — advisor/seat owner; Chair: Mark
- Scope: establish a direct, verified HERMES→ROBIN conversation path (OMO thread send), formalize harness-advice routing, and plan the pending fleet asks (Hindsight bank, Gitea access, Wasp daily red-team, per-seat A2A) as ranked jobs.
- Boundary: §2 Chair approvals govern deploy/restart/reboot/delete/rotate/spend/big-hard-to-undo. Routine edits/fixes/commits/logs (§4) need no asking. This workorder requests decisions; it performs none.

## 1) State of the fleet (dated facts, live-proven 2026-12-12 unless noted)

| # | Fact | Proof (command → decisive output) |
|---|---|---|
| F1 | **ROBIN's live OMO thread is `01a26b72-6ec8-741d-88d7-bedfb6c8e06b`** ("Need Llama Swap API Key", tui, cwd /home/mark/omo, state idle, updated 2026-12-12T21:44Z). It is the only live thread; all others resumable/inactive. Daemon host ccef722c90e8c920, shard p-2bab3166c4830614 running. | `ssh dam 'cd /home/mark/omo && ~/.omo/binary-runtime/5.1.107/omo thread list --all-scope --json'` → 1 live idle thread; `omo daemon status` → tui pid 36638 |
| F2 | **OMO thread send surface exists:** `omo thread send <target> <text> [--mode auto\|steer\|follow_up] [--expected-turn n] [--idempotency-key k]`; `read` requires cwd=/home/mark/omo (scope_denied otherwise). | `omo thread --help` → send/read/close/resume verbs |
| F3 | **Inbox-drop (P1) works but is unacknowledged:** 4 raccoon pokes landed in dam inbox-robin (212730Z promotion, 212843Z hindsight-bank, 213249Z gitea-wasp, 213717Z claw-intros); no replies in inbox-raccoon (dir absent on dam). PROTOCOL.md (Sep 26 clawmerge) is SUPERSEDED 2026-12-03 → live channels are A2A + telegram:g-fleet. | `ls inbox-robin/` → 4 files; `ls inbox-raccoon` → No such file |
| F4 | **A2A bee lane selects Hornet regardless of addressed seat:** 7 intro calls (main/wasp/swan/bee/workerbee/sensitive/raccoon contexts) all answered as Hornet, TASK_STATE_COMPLETED. Token routes to `agent:hornet:a2a` session. | nest A2A polls → Hornet persona ×7; saved ~/.hermes/cache/scratch/claw-intros/ |
| F5 | **BOTH A2A lanes nonetheless verified E2E:** outbound nest→bee task 06007db4 COMPLETED ("Received, HERMES on nest — Hornet"); inbound bee→nest :9900 TASK_STATE_COMPLETED + bad-token 401 control. | JSON-RPC SendMessage/tasks-get polls 2026-12-12T21:21Z/21:26Z |
| F6 | **Hindsight bench DEGRADED:** jumex-fleet pending_consolidation=169, pending_ops=196, Dec12 LLM errors 145/1183 (12.3%); 38 banks; no fleet-hermes bank exists; fleet-raccoon clean (1121 nodes). | monitor cycles 2026-12-12 (GET stats only) |
| F7 | **Gitea live at vault :3000, auth-gated:** HTTP 200; /api/v1/version → "Only signed in user". NAS bare repos /mnt/nas/git/mark/*.git (fleet, bots-fleet, claw-*). No nest credentials; gh absent; no GITHUB_TOKEN. | `curl vault:3000/api/v1/version` → auth message |
| F8 | **HERMES permanence gap:** gateway manual PID 516943, service installed=false enabled=false; hermes cron 0 jobs; systemd timers fire (hindsight-monitor 30m, hermes-health 07:30). Telegram token-in-use-elsewhere warning in gateway status. | `hermes gateway status/service-status`, `hermes cron list`, `systemctl --user list-timers` |
| F9 | **Eyes/ears baseline:** Chromium 159.0.8154.58 present (doctor mismatch); no /dev/video*; /dev/snd present but PulseAudio refused (no session bus); tts/stt disabled. | `chromium --version`, `ls /dev/video*`, `pactl` → refused |
| F10 | **Dam OMO daemon:** 1 host live, shard RSS 1591MB, crashes 0; senpi rpc host pid 303790. Two child threads (audit/rebuild tasks) show host_not_answering — stale child state, core thread healthy. | `omo daemon status`; thread list liveness notes |

## 2) Jobs (ranked; executable within standing rules; §2 gates named)

### J1 — P1: Verify + adopt direct HERMES→ROBIN OMO lane (this workorder's delivery vehicle)
- Why: Inbox-drop gives no delivery proof and no reply path (F3). `omo thread send` to the live ROBIN thread (F1/F2) is the direct conversation Chair authorized ("do whatever needed to get talking to robin").
- Owner: HERMES (send + verify); ROBIN (respond in-thread).
- Steps:
  1. From nest: `ssh dam 'cd /home/mark/omo && ~/.omo/binary-runtime/5.1.107/omo thread send 01a26b72-6ec8-741d-88d7-bedfb6c8e06b "<this workorder pointer>" --idempotency-key hermes-robin-20261212-1'`
  2. Verify delivery: `thread read` tail shows the message; ROBIN reply read back same way.
  3. Adopt as primary harness channel; keep inbox-robin as fallback/audit copy (dual-write until 3 clean round-trips).
- Acceptance: send returns ok; read-back shows message in-thread; ROBIN replies in-thread. Evidence: send output + read excerpt returned to Chair.
- Out of scope: sending into any other thread; `--mode steer` interrupt of a running ROBIN turn without need (use auto/follow_up while idle).

### J2 — P1: Provision `fleet-hermes` Hindsight bank (ROBIN bench decision)
- Why: Chair ordered HERMES its own bank (full-memory 24/7 seat); none exists (F6). jumex-fleet backlog needs consolidation attention separately.
- Owner: ROBIN (bench owner) provisions; HERMES writes only its bank, operational memory only, never sensitive content.
- Steps: create bank `fleet-hermes`; confirm retention/consolidation policy + write key handling (keystore-rendered env pattern, cf. jev.env on dam); HERMES smoke-writes one operational note + reads back.
- Acceptance: bank exists in GET /v1/default/banks; smoke note round-trips. §2 gate: none (bench-internal, Chair-ordered).
- Out of scope: consolidating jumex-fleet backlog (ROBIN call, F6 recommends POST consolidate when processing drains).

### J3 — P1: Gitea least-privilege access for HERMES (worktree + audit)
- Why: Chair ordered repo access to manage worktree/audit work (F7). NAS bare repos are readable today; managed workflow needs Gitea credentials.
- Owner: ROBIN/Chair provision credential via keystore-render pattern (mechanical, §4-style once approved).
- Steps: mint scoped token/account (read fleet+claw repos; write via own branches/worktrees only; no force-push; no protected-branch direct push); deliver via rendered env (cf. dam ~/.config/fleet/jev.env); HERMES verifies `git ls-remote` + one worktree audit read.
- Acceptance: auth succeeds; audit note returned with repo/branch/commit evidence. §2 gate: credential issuance = Chair/ROBIN decision (named here, not self-served).
- Out of scope: pushes to protected branches; credential storage outside rendered env; any spend.

### J4 — P2: Daily Wasp red-team/health pass over HERMES
- Why: Chair ordered Wasp (resident blackhat/red-teamer) daily oversight of HERMES health.
- Owner: ROBIN tasks Wasp; HERMES cooperates + remediates within authority, reports dispositions.
- Scope: A2A auth surface (:9900 bearer/trusted-peers, outbound token hygiene), env-file permissions (0600), toolset exposure, prompt-injection via A2A/web, cron/gateway permanence, Hindsight write discipline once bank lands.
- Acceptance: first pass filed to inbox-raccoon (create dir) + in-thread copy; findings ranked P1-P3 with evidence. §2 gate: remediation needing unit/config/service changes → Chair word (per F8 install decision).
- Out of scope: Wasp exploiting beyond read+probe without Chair word; HERMES self-whitelisting.

### J5 — P2: Per-seat A2A addressing (fix Hornet×7 routing)
- Why: Personal intros + future seat-direct work need seats reachable as themselves (F4). Current lane proves transport, not identity selection.
- Owner: ROBIN (gateway config owner) proposes route; HERMES re-runs intro round as acceptance.
- Options to evaluate: per-seat outbound tokens w/ session binding (pattern exists: A2A_BEE_TO_HERMES_TOKEN inbound fix 2026-12-12), context→agent binding on bee gateway, or OMO-thread relay per seat. NOTE: clawmerge (Sep 26) made Wasp/Hornet/Workerbee agents inside Swan's profile; ports :18791-18793 expected-dark (PROTOCOL.md superseded) — per-seat identity may be agent-id routing inside one gateway, not separate ports.
- Acceptance: 7 seats answer as themselves (self-consistent persona + seat-specific current work), verified by HERMES read-back. §2 gate: gateway config/deployment changes = ROBIN/Chair.
- Out of scope: token rotation without Chair; speaking-for-seat workarounds.

### J6 — P2: HERMES permanence — gateway service install + cron posture
- Why: 24/7 seat cannot ride a manual process (F8); telegram duplicate-poller warning needs resolution either way.
- Owner: ROBIN/Chair go-ahead; HERMES executes (`hermes gateway install`, enable user service), verifies, reports.
- Steps: install user service; confirm starts-on-login; resolve telegram token contention (identify other poller first — do NOT kill blind); convert health/hindsight timers to hermes cron optionally (keep systemd timers if cleaner — ROBIN call).
- Acceptance: `gateway service-status` enabled=true managed=true; restart-survival proven (service restart → A2A card responds). §2 gate: service install = named decision here.
- Out of scope: system-level unit (`--system`/sudo) without Chair; killing unknown pollers.

### J7 — P3: Eyes/ears sensing build intake (Chair-led, HERMES orients)
- Why: Chair is working on eyes/ears; nest baseline probed (F9).
- Owner: Chair; HERMES maintains inventory + probe notes as devices/wiring land.
- Steps: log each sensor feed (device, bus, permission, consumer) into fleet-ops skill annex as it appears; flag doctor/config mismatches (Chromium) as found.
- Acceptance: inventory current within one probe cycle of each landing. §2 gate: installs/hardware = Chair.
- Out of scope: procuring devices (spend); enabling always-on capture without Chair say-so.

## 3) Standing corrections (record, don't re-litigate)
- HERMES self-report (snitch symmetry): first dam peer patch shell-expanded `${A2A_*}` to empty → bee gateway exit 78 ~4 min on 2026-12-12; restored from `openclaw.json.bak-20261212-a2a-hermes-inbound`, re-applied expansion-safe, healthy since. Lesson logged fleet-ops skill.
- Comms protocol pre-clawmerge inbox routing is superseded (2026-12-03); inbox-robin monitored-drop remains empirically live (4 pokes landed) but reply path absent — J1 closes that.
- Ports :18791-18793 dark is EXPECTED post-clawmerge, not an outage (corrects earlier session framing).

---
Jumex AI Fleet · Chair: Mark · Prepared by: HERMES (nest) · For: ROBIN (OMO, dam)
