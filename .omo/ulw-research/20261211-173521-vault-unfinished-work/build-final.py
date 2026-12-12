#!/usr/bin/env python3
SD = '/home/mark/omo/.omo/ulw-research/20261211-173521-vault-unfinished-work'

def bar(x, val, label, maxv=64, h=180, y0=240):
    height = round(val / maxv * h, 2)
    y = y0 - height
    return ('<rect x="' + str(x) + '" y="' + str(y) + '" width="110" height="' + str(height) + '" fill="#1d4ed8"/>'
        + '<text x="' + str(x + 55) + '" y="' + str(y - 8) + '" text-anchor="middle" font-size="14" font-weight="600" fill="#1a2332">' + str(val) + '</text>'
        + '<text x="' + str(x + 55) + '" y="262" text-anchor="middle" font-size="13" fill="#1a2332">' + label + '</text>')

svg = ('<svg class="chart" viewBox="0 0 720 340" role="img" aria-label="Bar chart of unpushed commits per repo">'
    + '<title>Unpushed commits by repo</title>'
    + '<text x="360" y="24" text-anchor="middle" font-size="16" font-weight="600" fill="#1a2332">Unpushed commits by repo</text>'
    + '<g class="ticks" data-tick-step="16" data-tick-min="0" data-tick-max="64">'
    + '<line x1="70" y1="60" x2="690" y2="60" stroke="#e5e7eb"/><text x="62" y="64" text-anchor="end" font-size="12" fill="#6b7280">64</text>'
    + '<line x1="70" y1="105" x2="690" y2="105" stroke="#e5e7eb"/><text x="62" y="109" text-anchor="end" font-size="12" fill="#6b7280">48</text>'
    + '<line x1="70" y1="150" x2="690" y2="150" stroke="#e5e7eb"/><text x="62" y="154" text-anchor="end" font-size="12" fill="#6b7280">32</text>'
    + '<line x1="70" y1="195" x2="690" y2="195" stroke="#e5e7eb"/><text x="62" y="199" text-anchor="end" font-size="12" fill="#6b7280">16</text>'
    + '<line x1="70" y1="240" x2="690" y2="240" stroke="#e5e7eb"/><text x="62" y="244" text-anchor="end" font-size="12" fill="#6b7280">0</text>'
    + '</g>'
    + bar(110, 64, 'fleet-atlas') + bar(255, 12, 'mvt-website')
    + bar(400, 9, 'bifrost') + bar(545, 1, 'bots-fleet')
    + '<text x="26" y="150" text-anchor="middle" font-size="12" fill="#6b7280" transform="rotate(-90 26 150)">commits</text>'
    + '<text x="380" y="300" text-anchor="middle" font-size="12" fill="#6b7280">repo</text>'
    + '</svg>')

HTML = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vault Unfinished-Work Inventory</title>
<style>
:root{--ink:#1a2332;--paper:#fafaf9;--accent:#1d4ed8;--muted:#6b7280;--line:#e5e7eb;--warn:#b45309}
*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.55;font-size:16px;overflow-wrap:anywhere}
main{max-width:860px;margin:0 auto;padding:48px 24px}
header{border-bottom:3px solid var(--accent);padding-bottom:16px;margin-bottom:24px}
h1{font-size:1.7rem;line-height:1.25;margin:0 0 6px}
h2{font-size:1.25rem;margin:34px 0 10px;padding-bottom:6px;border-bottom:2px solid var(--accent)}
p{margin:0 0 12px}
ul,ol{margin:0 0 14px;padding-left:22px}
li{margin-bottom:6px}
.kicker{color:var(--muted);font-size:.9rem}
table{border-collapse:collapse;width:100%;font-size:.95rem;margin:14px 0}
th,td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{background:rgba(29,78,216,.06)}
.warn{color:var(--warn);font-weight:600}
figure{margin:18px 0;border:1px solid var(--line);border-radius:6px;padding:16px;background:var(--paper)}
figcaption{margin-top:10px;font-size:.85rem;color:var(--muted)}
.chart{display:block;max-width:100%;height:auto}
.sources dt{font-weight:600;margin-top:12px}
.sources dd{margin:2px 0 0;color:var(--muted);font-size:.9rem}
footer{margin-top:36px;border-top:1px solid var(--line);padding-top:14px;color:var(--muted);font-size:.85rem}
@media (max-width:640px){main{padding:28px 16px}table{font-size:.88rem}th,td{padding:6px 7px}}
</style>
</head>
<body>
<main>
<header>
<p class="kicker">ROBIN seat research inventory of the vault repos, verified by executed git, database and file commands.</p>
<h1>All unfinished work in the vault repos</h1>
<p class="kicker">Vault-forge Gitea set mirrored under ~/projects, plus ~/omo.</p>
</header>

<section id="headline">
<h2>The fleet is close to done; five real residuals remain</h2>
<p data-claim="C1">The sweep covered {{F1:repos_swept}} vault-forge backed repos and the ~/omo working tree [S1]. {{F2:in_parity}} repos are at parity with vault-forge [S1]. The genuinely unfinished work is small and named [S1].</p>
<ul>
<li data-claim="C5"><span class="warn">QuestHall portrait fix is committed but not live</span> [S3]. The live site serves a bundle built before the fix landed [S3].</li>
<li data-claim="C3">The active workorder is open, and its five decision requests await the swan decision seat [S7].</li>
<li data-claim="C3"><span class="warn">{{F15:overdue_workorders}} overdue workorders are unclosed</span> [S6]. Their deliverable docs all exist, so the gap is the swan ack trail, not missing work [S6].</li>
<li data-claim="C7"><span class="warn">{{F14:gitlink_mismatches}} superproject gitlink mismatches</span> [S4]. ~/projects records stale nested-repo pointers [S4].</li>
<li data-claim="C1"><span class="warn">{{F4:unpushed_repos}} repos carry unpushed commits</span> [S1].</li>
</ul>
<table>
<tr><th>repo</th><th>unpushed commits</th><th>note</th></tr>
<tr><td>fleet-atlas</td><td>{{F5:fleet_atlas_unpushed}}</td><td>push when reviewed</td></tr>
<tr><td>mvt-website</td><td>{{F6:mvt_website_unpushed}}</td><td>push when reviewed</td></tr>
<tr><td>bifrost</td><td>{{F7:bifrost_unpushed}}</td><td>feature branch refactor/bifrost-provider-safe-egress, work in flight</td></tr>
<tr><td>bots-fleet</td><td>{{F8:bots_fleet_unpushed}}</td><td>push</td></tr>
</table>
<p data-claim="C1">The ~/projects superproject itself has diverged from forge on branch registry/stage-b [S1], so a merge decision is owed [S1].</p>
</section>

<section id="parity">
<h2>Forge parity: {{F2:in_parity}} of {{F1:repos_swept}} repos are current</h2>
<p data-claim="C1">The parity sweep ran a read-only fetch, ls-remote and merge-base containment check against vault-forge for every repo carrying a forge remote [S1]. {{F2:in_parity}} repos are in parity and {{F3:diverged_repos}} has diverged while {{F4:unpushed_repos}} carry unpushed commits [S1].</p>
<figure data-chart-source="assets/unpushed.csv">
__SVG__
<figcaption>Unpushed commits per repo, MEASURED against the parity sweep [S1]. hive is excluded: its lead of forge/main is a default-branch artifact; master equals forge/master [S1].</figcaption>
</figure>
</section>

<section id="portrait">
<h2>Portrait repair: {{F12:cabinets_fixed}} of {{F12:cabinets_fixed}} fixed, one not live</h2>
<p data-claim="C5">The resumed games workorder names {{F12:cabinets_fixed}} cabinets [S3]. All {{F12:cabinets_fixed}} carry portrait fix commits, all pushed and clean [S3]. Live bundle parity holds for {{F13:live_parity_match}} of {{F12:cabinets_fixed}} [S3]. QuestHall is the residual: the fix is committed but the live site serves a stale bundle [S3]. One redeploy closes it [S3].</p>
<p data-claim="C3">The workorder also still needs its acceptance line and the decision receipts [S7].</p>
</section>

<section id="workorders">
<h2>Workorders: {{F16:closed_workorders}} closed, {{F15:overdue_workorders}} overdue on paper only</h2>
<p data-claim="C3">Of the workorder files, {{F16:closed_workorders}} are closed [S6]. {{F15:overdue_workorders}} sit at dispatched-pending-swan-ack [S6]: HARNESS-FACTORY-RESEARCH, LOCAL-LANE-POLICY, MONDAY-POLISH, OPENCODE-HARNESS-AUDIT, SPECIALTY-CLAWS, TINSEL-REVIEW.</p>
<p data-claim="C3">Every deliverable doc exists under fleet-control/docs except LOCAL-LANE-POLICY, which was an instruction-surface update [S6]. The open item is therefore the closure trail: swan ack plus a DONE line, not missing work [S6].</p>
<p data-claim="C3">Two dailies are active this week, one carrying Chair gates and one carrying the decision requests [S6]. Two standing watch workorders run continuously [S6]. The morning report artifact is current [S6].</p>
</section>

<section id="checkboxes">
<h2>Checkboxes: {{F10:open_checkbox_files}} files carry {{F11:open_checkbox_lines}} open items</h2>
<p data-claim="C2">The verified recount under fleet-control finds {{F10:open_checkbox_files}} files with open checkboxes and {{F11:open_checkbox_lines}} open checkbox lines [S2]. Hotspots: SQUARESPACE-CHANGES, onboarding-checklist, ornith-auditor AUDIT, THE-DREAM-DOCUMENT, improvement-cycle [S2].</p>
<p data-claim="C2">These are documentation debt, not live commitments; none carries an owner and next step [S2].</p>
</section>

<section id="state">
<h2>State files and stale artifacts</h2>
<ul>
<li data-claim="C4">boulder.json points its active_work_id at a completed work and does not track the portrait work [S6]. Low risk bookkeeping defect; fix by nulling the pointer when the next work starts [S6].</li>
<li data-claim="C7"><span class="warn">{{F14:gitlink_mismatches}} genuine gitlink mismatches between the ~/projects superproject and nested HEADs</span> [S4]: fleet-atlas, fleet-control/bots-fleet, fleet-control/fleet, fleet-control/fleet-monitors, fleet-control/hive, inference/ComfyUI, web-product/jumex-console, web-product/jumex-web [S4].</li>
<li data-claim="C4">Stale worktree dirs arcade-attract and otl-ui remain under ~/worktrees, both clean and without commits [S8].</li>
<li data-claim="C4">omo-harness-config carries one uncommitted change: agent/settings.json drops the openrouter muse-ember free model from lookAt.models [S8]. Land it in the repo or revert it [S8].</li>
<li data-claim="C4">The December research run has full materials but no outcome finalization; its report and synthesis exist [S8].</li>
</ul>
</section>

<section id="contradictions">
<h2>Gaps and contradictions</h2>
<ul>
<li data-claim="C6">The postgres dedup workorder called STILL-LIVE by the archive lane is REFUTED: the live database has no such constraint on fleet_logs.messages, the schema moved to agent_id/timestamp, and pg-dedup.sh is absent [S5]. Annexed as stale [S5].</li>
<li data-claim="C8">The hive unpushed reading is REFUTED as a default-branch artifact; master equals forge/master [S1].</li>
<li data-claim="C9">The original portrait claim of unfinished cabinets is REFUTED by commits and parity evidence; all are fixed [S3].</li>
</ul>
</section>

<section id="method">
<h2>How this report was made</h2>
<p data-claim="C1">Collection was command-only: seven explore lanes swept repo state, workorders, archives, gitlinks and ~/omo artifacts [S8]. The orchestrator then ran the verification passes itself: parity loop, gitlink check, live database query, census recount, per-cabinet git log [S8].</p>
<p data-claim="C6">Every supported claim went through a skeptic debate round, and refuted claims are annexed under Gaps and contradictions [S8]. Numbers are tagged MEASURED against sources [S8]. The fact ledger holds the measured facts and quotes; the claim graph carries the supported, refuted and unresolved claims [S8].</p>
</section>

<section id="sources" class="sources">
<h2>Sources</h2>
<dl>
<dt>[S1] Parity sweep, vault-forge repos</dt>
<dd>Command artifact, git fetch + ls-remote + merge-base. Primary.</dd>
<dt>[S2] Checkbox census recount</dt>
<dd>Command artifact, grep over fleet-control markdown. Primary.</dd>
<dt>[S3] Portrait repair verification</dt>
<dd>Command artifact, git log per cabinet + live-parity.md. Primary.</dd>
<dt>[S4] Gitlink mismatch check</dt>
<dd>Command artifact, git ls-files --stage vs nested HEAD. Primary.</dd>
<dt>[S5] WO-024 live database check</dt>
<dd>Command artifact, postgres psql constraint query. Primary.</dd>
<dt>[S6] Workorder status audit</dt>
<dd>Command artifact over fleet-control/workorders. Primary.</dd>
<dt>[S7] WORKORDER-2026-12-11 decision requests</dt>
<dd>File excerpt, decision requests and acceptance criteria. Primary.</dd>
<dt>[S8] Session state artifacts</dt>
<dd>Command artifact over worktrees, harness config and research-run state. Primary.</dd>
</dl>
</section>

<footer>ROBIN seat, Jumex AI fleet. Deliverables: report.html, SYNTHESIS.md.</footer>
</main>
</body>
</html>
'''

open(SD + '/report.final.src.html', 'w').write(HTML.replace('__SVG__', svg))
print('source written')

