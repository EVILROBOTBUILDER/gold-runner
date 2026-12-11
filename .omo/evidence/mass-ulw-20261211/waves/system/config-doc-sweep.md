# Config/doc drift sweep — 2026-12-11 (read-only)

Scope read-only: /home/mark/projects/fleet-control, /home/mark/.omo/agent/skills.
Skill-lint corpus actually scanned: ~/.agents/skills/fleet + ~/projects/bots-fleet/hive/skills.

## Exact commands run
1. `python3 /home/mark/projects/bots-fleet/tools/skill-review.py 2>&1 | tail -30` → rc=0, "Verdict: ACTION NEEDED"
2. `grep -RInE 'mem0|:8091|:18090|:11437|zen/go/v1' /home/mark/projects/fleet-control /home/mark/.omo/agent/skills 2>/dev/null | head -30`
3. Same grep `| wc -l` → 7611 raw; text-only `--exclude-dir=.git -I` → 7609 fleet-control + 0 skills, 722 fleet files.

## Retired-term counts (text-only, excl. .git; patterns overlap, do not sum)
mem0 6669 lines/561 files · :8091 471/197 · :18090 92/47 · :11437 405/156 · zen/go/v1 580/261.
Top files: fleet/.backup.log 1524, bots-fleet/ops/claw-fleet-audit/audit.log 851,
hive/archive/ledger-topics/memory-metrics.md 231 — bulk is logs/ledgers/archives, not live config.
skill-review tail: farm=55 hive=56; parity hive_only=['reverse-engineer-anything'];
overlap 0.36 gpu-factory-llama-swap <-> llama-factory; dead paths on 9 farm skills (below).

## Findings
FAIL-1 Parity: hive-only `reverse-engineer-anything` (hive/skills/reverse-engineer-anything/SKILL.md:2),
absent from farm (55 vs 56). Tool verdict ACTION NEEDED.
FAIL-2 Dead paths asserted LIVE in farm skills (hive mirrors identical; all verified MISSING):
- ~/.config/opencode/opencode.jsonc — photocraft-mcp/SKILL.md:54-56 ("LIVE, the place to wire it"),
  fleet-web/SKILL.md:18, lane-completion-probe/SKILL.md:67. Dir holds only go-keys.env.
- ~/.config/environment.d/llama-swap.conf — gpu-factory-llama-swap/SKILL.md:24,189,
  llama-factory/SKILL.md:72, lane-completion-probe/SKILL.md:38.
- ~/.local/bin/opencode-model-drift-check — fleet-map/SKILL.md:132.
- ~/.config/opencode/mcp-secrets.env — keymaster/SKILL.md:23.
- ~/.openclaw-bee-clean/git-install/releases/66f9d979… — openclaw-fleet-health-check/SKILL.md:39;
  actual releases: 43fc9aef-…, d1dacad1-… (~/openclaw-2f47962 does exist).
GATED-1 fleet-postgres-backup-fix/SKILL.md:35,81 — ~/.cache/fleet-backup-staging missing is by-design
("a zero-failure run deletes it"); tool flags it, claim itself is self-consistent.
GATED-2 fleet-web dead refs `search`, `company-research` (fleet-web/SKILL.md:27,44-45): both exist at
~/.omo/agent/skills/{search,company-research}/SKILL.md, but tool known-name roots (skill-review.py:25-26,
31-41) exclude ~/.omo/agent/skills → tool blind spot, not a stale claim.
GATED-3 Coverage gap: skill-review.py:25-26 scans only farm+hive; in-scope ~/.omo/agent/skills (48 dirs)
is not linted by it at all.
GATED-4 Overlap 0.36 gpu-factory-llama-swap <-> llama-factory — needs human merge call.
PASS-1 ~/.omo/agent/skills: retired-term grep 0 lines / 0 files.
PASS-2 Current-truth anchors: fleet-control/AGENTS.md:24 ("RETIRED, never present as live: mem0,
muse-shim, memory-llm :11437…"); bots-fleet/hive/agents/wasp/BOOT.md:23-24,54 (do-not-probe).
PASS-3 Correctly-labelled retired mentions: configs/gpu-factory/nest-units/
memory-llm.service.RETIRED-20260916:2,4; config/opencode-fleet/keymap.yml:63-64,86-87 (audit comments);
jarvis/HANDOFF.md:10-14 superseded banner over its :20,:36 mem0 inventory.
FAIL-3 Stale live-claim: hive/agents/swan/workspace/MEMORY.md:92-93,101,271 asserts hindsight :8897
UP/live — contradicted by its own :4 correction and wasp/BOOT.md:54.
FAIL-4 hive/agents/jarvis/IDENTITY.md:33 present-tense "Claw bots: memory-core + mem0 (pgvector, nest)"
vs :31-32 same file: mem0 decommissioned 2026-09-17.
FAIL-5 Retired stack still wired: fleet/configs/mem0/docker-compose.mem0.yml:1,9,12 (mem0-fleet,
"8091:8000", env_file .env.mem0 = fleet/docker/.env.mem0:11); build/volume paths :5 (/home/mark/mem0-src)
and :19 (/home/mark/mem0-patch) verified MISSING.
GATED-5 zen/go/v1 (580/261) NOT proven retired: live render.py:29 (config/opencode-fleet),
emergency-recovery/{dam:5,411;nest:6,165}/openclaw.json, farm prompt-craft/SKILL.md:39.
fleet/map/topics/TQ-33…md:59: zen and inference serve identical 37-model catalogs;
fleet/map/OPEN-QUESTIONS.md:241 leaves endpoint choice to Mark. Drift = two-tree split (TQ-33:10,26).
GATED-6 fleet/tests/fixtures/good-scrape.yml:27 scrapes :8091/health (+:18790-93,:11436 nearby) —
test fixture only, not live config.

## Verdict
FAIL overall (skill-review ACTION NEEDED): 1 parity break + 5 dead LIVE paths + 2 stale present-tense
claims + 1 retired-but-wired compose stack. PASS: in-scope skill tree clean, anchors correct.
GATED: zen endpoint ruling (Mark's, OPEN-QUESTIONS:241), backup-staging by-design absence,
fleet-web refs (tool blind spot), overlap pair, fixture scrape targets.
