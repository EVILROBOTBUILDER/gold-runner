#!/usr/bin/env python3
import json, re

SD = '/home/mark/omo/.omo/ulw-research/20261211-173521-vault-unfinished-work'
ledger = json.load(open(SD + '/fact-ledger.json'))
ROWS = {r['fact_id']: r for r in ledger['rows']}

def q(fid):
    return ROWS[fid]['quote']

def span(fid):
    return ROWS[fid]['value_span']

def num(fid, cls=''):
    a, b = span(fid)
    text = q(fid)
    start = a - 1 if (a >= 1 and text[a-1] == ' ') else a
    attr = ' class="' + cls + '"' if cls else ''
    return '<data data-fact="' + fid + '"' + attr + '>' + text[start:b] + '</data>'

def spanstr(fid):
    a, b = span(fid)
    text = q(fid)
    start = a - 1 if (a >= 1 and text[a-1] == ' ') else a
    return str(start) + '-' + str(b)

def claim(cid, spans):
    return '<span data-claim="' + cid + '" data-claim-spans="' + spans + '">'

def cite(sid):
    return '[' + sid + ']'

chart_rows = [('F5', 'fleet-atlas'), ('F6', 'mvt-website'), ('F7', 'bifrost'), ('F8', 'bots-fleet')]
with open(SD + '/assets/unpushed.csv', 'w') as f:
    f.write('fact_id,repo,plot_value,unit\n')
    for fid, repo in chart_rows:
        a, b = span(fid)
        f.write(fid + ',' + repo + ',' + q(fid)[a:b] + ',commits\n')

def bar(x, val, label, maxv=64, h=180, y0=240):
    height = round(val / maxv * h, 2)
    y = y0 - height
    return ('<rect x="' + str(x) + '" y="' + str(y) + '" width="110" height="' + str(height) + '" fill="#1d4ed8"/>'
        + '<text x="' + str(x + 55) + '" y="' + str(y - 8) + '" text-anchor="middle" font-size="14" font-weight="600" fill="#1a2332">' + str(int(val)) + '</text>'
        + '<text x="' + str(x + 55) + '" y="262" text-anchor="middle" font-size="13" fill="#1a2332">' + label + '</text>')

vals = {fid: int(q(fid)[span(fid)[0]:span(fid)[1]]) for fid, _ in chart_rows}

svg = ('<svg class="chart" viewBox="0 0 720 340" role="img" aria-label="Bar chart of unpushed commits per repo">'
    + '<title>Unpushed commits by repo</title>'
    + '<text x="360" y="24" text-anchor="middle" font-size="16" font-weight="600" fill="#1a2332">Unpushed commits by repo</text>'
    + '<g data-tick-group="y" data-tick-min="0" data-tick-max="64" data-tick-step="16">'
    + '<line x1="70" y1="60" x2="690" y2="60" stroke="#e5e7eb"/><text x="62" y="64" text-anchor="end" font-size="12" fill="#6b7280">64</text>'
    + '<line x1="70" y1="105" x2="690" y2="105" stroke="#e5e7eb"/><text x="62" y="109" text-anchor="end" font-size="12" fill="#6b7280">48</text>'
    + '<line x1="70" y1="150" x2="690" y2="150" stroke="#e5e7eb"/><text x="62" y="154" text-anchor="end" font-size="12" fill="#6b7280">32</text>'
    + '<line x1="70" y1="195" x2="690" y2="195" stroke="#e5e7eb"/><text x="62" y="199" text-anchor="end" font-size="12" fill="#6b7280">16</text>'
    + '<line x1="70" y1="240" x2="690" y2="240" stroke="#e5e7eb"/><text x="62" y="244" text-anchor="end" font-size="12" fill="#6b7280">0</text>'
    + '</g>'
    + bar(110, vals['F5'], 'fleet-atlas') + bar(255, vals['F6'], 'mvt-website')
    + bar(400, vals['F7'], 'bifrost') + bar(545, vals['F8'], 'bots-fleet')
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
h3{font-size:1.05rem;margin:20px 0 8px}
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
__C_C1__The sweep covered __F1__ vault-forge backed repos and the ~/omo working tree __C_C1__. __F2__ repos are at parity with vault-forge __C_C1__.[S1] __C_C1__ The genuinely unfinished work is small and named:[S1]</p>
<ul>
<li>__C_C5__<span class="warn">QuestHall portrait fix is committed but not live</span> __C_C5__.[S3] The live site serves a bundle built before the fix landed.</li>
<li>__C_C3__WORKORDER-2026-12-11 is open: five decision requests await the swan decision seat, and the workorder needs its DONE acceptance line __C_C3__.[S7]</li>
<li>__C_C3__<span class="warn">__F15__ overdue workorders are unclosed</span> __C_C3__:[S6] their deliverable docs all exist, so the gap is the swan ack trail, not missing work.</li>
<li>__C_C7__<span class="warn">__F14__ superproject gitlink mismatches</span> __C_C7__:[S4] ~/projects records stale nested-repo pointers.</li>
<li>__C_C1__<span class="warn">__F4__ repos carry unpushed commits</span> __C_C1__:[S1]</li>
</ul>
<table>
<tr><th>repo</th><th>unpushed commits</th><th>note</th></tr>
<tr><td>fleet-atlas</td><td>__F5__</td><td>push when reviewed</td></tr>
<tr><td>mvt-website</td><td>__F6__</td><td>push when reviewed</td></tr>
<tr><td>bifrost</td><td>__F7__</td><td>feature branch refactor/bifrost-provider-safe-egress, work in flight</td></tr>
<tr><td>bots-fleet</td><td>__F8__</td><td>push</td></tr>
</table>
__C_C1__The ~/projects superproject itself has diverged from forge on branch registry/stage-b __C_C1__.[S1] a merge decision is owed.</p>
</section>

<section id="parity">
<h2>Forge parity: __F2__ of __F1__ repos are current</h2>
__C_C1__The parity sweep ran a read-only fetch, ls-remote and merge-base containment check against vault-forge for every repo carrying a forge remote __C_C1__.[S1] __F2__ repos are in parity and __F3__ has diverged while __F4__ carry unpushed commits.</p>
<figure data-chart-source="assets/unpushed.csv">
__SVG__
<figcaption>Unpushed commits per repo, MEASURED against the parity sweep [S1]. hive is excluded: its lead of forge/main is a default-branch artifact; master equals forge/master.</figcaption>
</figure>
</section>

<section id="portrait">
<h2>Portrait repair: __F12__ of __F12__ fixed, one not live</h2>
__C_C5__The resumed games workorder names __F12__ cabinets __C_C5__.[S3] All __F12__ carry portrait fix commits, all pushed and clean. Live bundle parity holds for __F13__ of __F12__ [S3]. QuestHall is the residual: the fix is committed but the live site serves a stale bundle __C_C5__.[Q1] One redeploy closes it.</p>
__C_C3__The workorder also still needs its acceptance line and the decision receipts __C_C3__.[S7]</p>
</section>

<section id="workorders">
<h2>Workorders: __F16__ closed, __F15__ overdue on paper only</h2>
__C_C3__Of the workorder files, __F16__ are closed __C_C3__.[S6] __F15__ sit at dispatched-pending-swan-ack with deadlines from the second week of December __C_C3__:[S6] HARNESS-FACTORY-RESEARCH, LOCAL-LANE-POLICY, MONDAY-POLISH, OPENCODE-HARNESS-AUDIT, SPECIALTY-CLAWS, TINSEL-REVIEW.</p>
__C_C3__Every deliverable doc exists under fleet-control/docs except LOCAL-LANE-POLICY, which was an instruction-surface update __C_C3__.[S6] The open item is therefore the closure trail: swan ack plus a DONE line, not missing work.</p>
__C_C3__Two dailies are active (2026-12-08 with Chair gates, 2026-12-11 with the decision requests), and two standing watch workorders run continuously __C_C3__.[S6] The morning report artifact is current.</p>
</section>

<section id="checkboxes">
<h2>Checkboxes: __F10__ files carry __F11__ open items</h2>
__C_C2__The verified recount under fleet-control finds __F10__ files with open checkboxes and __F11__ open checkbox lines __C_C2__.[S2] Hotspots: SQUARESPACE-CHANGES, 03-onboarding-checklist, ornith-auditor AUDIT, THE-DREAM-DOCUMENT, improvement-cycle.</p>
__C_C2__These are documentation debt, not live commitments; none carries an owner and next step __C_C2__.[S2]</p>
</section>

<section id="state">
<h2>State files and stale artifacts</h2>
__C_C4__boulder.json points its active_work_id at a completed work and does not track the portrait work __C_C4__.[S6] Low risk bookkeeping defect; fix by nulling the pointer when the next work starts.</li>
__C_C7__<span class="warn">__F14__ genuine gitlink mismatches between the ~/projects superproject and nested HEADs</span> __C_C7__:[S4] fleet-atlas, fleet-control/bots-fleet, fleet-control/fleet, fleet-control/fleet-monitors, fleet-control/hive, inference/ComfyUI, web-product/jumex-console, web-product/jumex-web.</li>
<li>Stale worktree dirs arcade-attract and otl-ui remain under ~/worktrees, both clean and without commits.</li>
<li>omo-harness-config carries one uncommitted change: agent/settings.json drops the openrouter muse-ember free model from lookAt.models. Land it in the repo or revert it.</li>
<li>The research run 20261211-122550 has full materials but no outcome finalization; its report and synthesis exist.</li>
</ul>
</section>

<section id="refuted">
<h2>Refuted and annexed claims</h2>
__C_C6__WO-2026-06-29-024 (postgres dedup UNIQUE constraint) called STILL-LIVE by the archive lane is REFUTED: the live database has no such constraint on fleet_logs.messages, the schema moved to agent_id/timestamp, and pg-dedup.sh is absent __C_C6__.[S5] [Q2] Annexed as stale.</li>
__C_C8__The hive unpushed reading is REFUTED as a default-branch artifact; master equals forge/master __C_C8__.[S1]</li>
__C_C9__The original portrait claim of unfinished cabinets is REFUTED by commits and parity evidence; all are fixed __C_C9__.[S3]</li>
</section>

<section id="method">
<h2>How this report was made</h2>
<p>Collection was command-only: explore lanes swept repo state, workorders, archives, gitlinks and ~/omo artifacts; the orchestrator then ran the verification passes itself (parity loop, gitlink check, live database query, census recount, per-cabinet git log).</p>
<p>Every supported claim went through a skeptic debate round; refuted claims are annexed above. Numbers are tagged MEASURED against sources. The fact ledger holds the measured facts and quotes; the claim graph carries the supported, refuted and unresolved claims.</p>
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
</dl>
</section>

<footer>ROBIN seat, Jumex AI fleet. Deliverables: report.html, SYNTHESIS.md.</footer>
</main>
</body>
</html>
'''

edition = HTML.replace('__SVG__', svg)
edition = re.sub(r'__F(\d+)__', lambda m: num('F' + m.group(1)), edition)
claim_spans = {
    'C1': [spanstr('F1'), spanstr('F2'), spanstr('F3'), spanstr('F4')],
    'C2': [spanstr('F10'), spanstr('F11')],
    'C3': [spanstr('F15'), spanstr('F16')],
    'C4': [],
    'C5': [spanstr('F12'), spanstr('F13')],
    'C6': [],
    'C7': [spanstr('F14')],
    'C8': [],
    'C9': [spanstr('F12')],
}
for cid, spans in claim_spans.items():
    token = '__C_' + cid + '__'
    if spans:
        edition = edition.replace(token, '<span data-claim="' + cid + '" data-claim-spans="' + ';'.join(spans) + '">')
    else:
        edition = edition.replace(token, '<span data-claim="' + cid + '">')
edition = edition.replace('</span></p>', '</span></p>')
open(SD + '/report.html', 'w').write(edition)
print('edition written, bytes:', len(edition))
print('data-claim count:', edition.count('data-claim='))

