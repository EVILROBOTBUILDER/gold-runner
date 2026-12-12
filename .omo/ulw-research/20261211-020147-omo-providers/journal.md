# Journal — ulw-research omo-providers (started 2026-12-11T02:49:54.117812+00:00)
## Wave 0 — team creation attempt FAILED (fallback to plain task lanes)
team_create runtime_error: member 'skeptic' failed to start (engine_refused); team runtime state.json missing (revive sends ENOENT); 4 members died at admission (local-lanes, gateway-pi-hermes, reasoning-tools, skeptic); tasklist registration succeeded after schema fix (subject). Per skill failure modes: team creation itself failed -> plain task lanes for all axes, journaled here. Lane viability: artistry/ember + deep-low/strata proven; savant/spark child faults avoided.
Format question asked (waitForAnswer=false); defaults recorded in brief.md until answered.

## 2026-12-11T02:50:29.354691+00:00 — curated lanes dead (evidence)
explore st_01a2630f + librarian st_01a26310 both died in ~3s: reasoning_details preserve 400 on muse-spark-1.3-contributor (messages[2]). Curated-agent routing = spark primary -> child-fault class covers curated lanes too (axis-7 evidence). NOT respawned (identical route = identical death). Coverage absorbed: go-docs member (official docs harvest), senpi-semantics member (binary mechanisms). 8 member lanes running.

## 2026-12-11T02:50:35.308697+00:00 — deliverable redirected by user: plan file on Desktop for ulw-plan input (HTML report superseded by explicit user format choice).

## 2026-12-11T02:55:20.802067+00:00 — deep-low exclusivity (Chair)
"best to only run one deep low at a time" — deep-low routes nest Strata (--parallel 1). Cancelled reasoning-tools (st_01a2630a) + zen-services (st_01a2630c) mid-flight; senpi-semantics (st_01a2630b) kept as sole deep-low. Respawn order after semantics completes: reasoning-tools, then zen-services. Rule recorded: NEVER >1 deep-low lane concurrent.

## 2026-12-11T02:56:21.085006+00:00 — expansion: dam better-quant planning (Chair)
Directive: plan in a better quant for dam, set up right for better quality, ON THE TODO LIST; current IQ2 working for today (no urgency). Folded into: local-lanes axis (expansion sent to st_01a26309) + Desktop plan candidate todo. Research needed: candidate quants VRAM-fit @128kx4-unified on 4090 24GB, quality evidence, setup/rollback steps.

## 2026-12-11T02:56:38.025065+00:00 — local-lanes lane report received (st_01a26309)
OBSERVED (lane probes 2026-12-11T02:50-02:55Z): dam llama 4 models live (iq2 resident 128kx4 unified, inkling vision 262144, qwen38-27b vision 65536, iq4xs 4096 partial-offload); nest Strata Compact 262144 parallel1 vision-off thinking-on; keys fp-verified across clients (dam b167fe0364b2, strata d22f9ce6cb65).
LEAD L1: qwen38-27b-ud-q4xl live in dam swap but cataloged in NO client (senpi/pi-dam/pi-nest/gateway) — missing-model class.
LEAD L2: senpi+gateway code iq2/iq4xs/strata input=[text,image] vs live text-only (pi-dam correct template). Senpi name "(256K)" vs ctx 131072.
LEAD L3: pi-nest iq2 ctx 262144 (live 131072), inkling text-only (live vision), llama-factory auth not_ready ($VAR literal key, env unset in ssh shell).
LEAD L4: dam yaml lacks capabilities blocks for iq2/iq4xs -> API null metadata (client 4096 from cmd text).
LEAD L5: gateway stale byProvider key "local-factory" (deny policy may not bind — UNKNOWN effect).
LEAD L6: senpi reasoning=false on strata/iq2 vs live thinking-on/effort support.
Quant expansion steer delivered to lane AFTER its report (outcome: Delivered as steer) — follow-up may or may not land; if lane ended, quant sub-lane respawns at expansion phase.

## 2026-12-11T02:57:02.644943+00:00 — axis1 senpi-catalog report (relay via thread_send)
OBSERVED: botspace file9 == screenshot ENABLED9 == snapshot botspace-Go9 (three-way exact); loader pin-exact vs extended (opencode-go44, zen104, openrouter424 incl PAID); luna absent file-side (D1 done) but loader-visible 922K via builtin merge; 41/41 cost-complete, input text+image x41 (truth mismatches incl beam/iceman/embedding/flint/ORx5/locals); chains 119/119 resolve; blacklist minimax-m3 dead token (catalog id minimax-m3.1-flash loader-visible); hy4-flash-free NO snapshot entry either account (provenance UNKNOWN, chains x6); opencode-go file5 hybrid matches neither snapshot, header fp == botspace; Desktop botspace None 65x400, beam 47x429, mimo 1x403; mimo-v2.6-flash 0 chain refs; iq2 name 256K vs coded 131072.
LEADS: builtin-merge pinning -> senpi-semantics; luna path + hy4free provenance -> zen-services; dead blacklist token -> plan fix candidate.
EXPANSION (Chair): Strata improvements/better bakes research + dam quant cross-check -> new lane spawned (artistry+browser). Deep-low queue unchanged (semantics keeper; reasoning-tools then zen-services respawn sequentially).

## 2026-12-11T02:58:17.648650+00:00 — plasma-browser-integration crashes DIAGNOSED+FIXED (Chair report)
OBSERVED: coredumpctl 7x SIGABRT plasma-browser-integration-host Dec-10 17:38-20:56; journal fatal = "Failed to create wl_display / could not connect to display" (Qt wayland plugin) + xcb fallback initially missing cursor lib (now present /usr/lib/libxcb-cursor.so.0 ✓). Launcher = Chrome native-messaging manifest /etc/opt/chrome/native-messaging-hosts/org.kde.plasma.browser_integration.json.
ROOT: headless automation Chrome (pid 983, --headless=new --remote-debugging-port=9333, launched Dec-10 by browser tooling) env had NO WAYLAND_DISPLAY/DISPLAY -> every host spawn aborted. Desktop Chrome (pid 757227, KDE session, env WAYLAND_DISPLAY=wayland-1) + its host (757572) healthy, untouched.
FIX: killed stale headless pid 983 tree (bridge relaunches on demand). Residual: future headless launches w/o env will re-crash per spawn (coredump noise only; desktop unaffected). Proper prevent: launch headless chrome with WAYLAND_DISPLAY inherited — bridge-side, noted for omo lane.

## 2026-12-11T02:59:18.757548+00:00 — axis6 gateway/pi/hermes report
OBSERVED: gateway post-zenfix correct; chains 38/38 resolve; default /models live=4 (spark absent) vs gateway catalog lists spark-1.3/1.2 (Dec-10 chats succeeded -> listing!=auth UNKNOWN); typesafe jev-1.13.0 matches plugin manifest/docs shape exactly (manual ctx/input inert for decisions; rotation trap: provider entry owns route, plugin apiKey ignored); sensitive claw strata-only chat BUT inherits cloud decision/image defaults (no override) — privacy defect candidate; pi static mostly true (iq2 text-only correct), extension injects console providers per-session (Botspace OAuth), orphaned opencode-botspace auth (not_ready), pi auth ambient openrouter ready; hermes both spellings chat-200 proven, primary+fallback keys botspace post-swap, ZERO local strata entry in config vs SOUL sensitive-local doctrine (internal tension: who wakes Strata).
UNKNOWNs: default-ws spark chat auth today; hosted TypeSafe acceptance of pinned jev-1.13.0 (needs 1 decision call); pi in-session effective catalogs; hermes gateway supervision form.

## 2026-12-11T03:00:42.954672+00:00 — skeptic round 1 (axis8, st_01a2630e report)
A1 reasoning_details split: savant74/iceman64/spark25/ember14=177 total; iceman+ember ALL predate models.json mtime 2026-12-11T02:15Z; savant/spark continue after. DEMAND (axis7): rates split at 02:15Z instant with ATTEMPT denominators, not error counts.
A2 tool_choice n=3 (all savant), no A/B -> downgrade to 'savant rejected senpi payload 3x' until forced-tool A/B vs savant-free+ember-free.
A3 decision = 3 surfaces (MCP jev via mcp.json TYPESAFE_API_URL / gateway typesafe provider / models-store.json 724K catalog); senpi models.json has NO typesafe provider; counting MCP+catalog as 2 proofs = double count.
A4 embeddings live route: gateway memory_search -> 127.0.0.1:8012 shim (go-embed-proxy.py:34 forces dimensions:1024) -> Zen inference/openai/v1/embeddings. Senpi catalog entry (1536d, [text,image]) is NOT the live route — catalog misleading.
A5 botspace->Zen surface-split: gateway+pi now go/v1; senpi opencode-botspace still Zen endpoint. Fleet-wide claims false; per-surface dated probes required.
A6 brief attacks: ET2 URL=workspace fallacy (key defines workspace, URL identical go-vs-botspace); missing xiaomi lane (58 log hits, no catalog), models-store.json, fallback.log minimax-m3 dead rung x20 errors; screenshots = 1 source counted by axes1/3/4; deep-low=strata semantics circularity mild.

## 2026-12-11T03:03:55.789153+00:00 — lane deaths + recovery
st_01a26308 (go-docs) + st_01a26309 (local-lanes) unrecoverable session loss after auto-retries. go-docs harvested state (from its transcript): sitemap index OBSERVED (docs+console sitemaps), Go page OBSERVED at opencode.ai/docs/console/go/ (plans/windows/session-exemption/validated clients captured), julien tracker OBSERVED (gen 2026-12-10T23:06Z, 31 documented/37 API/49 Models.dev/6 undocumented/18 deprecated/55 tracked), /models+/usage probes 200. Remaining: Go console models docs extraction, session websearch API docs, close-out. -> RESPAWN go-docs with this resume state.
local-lanes core report ALREADY received+journaled (axis5 complete); quant expansion tail (exa searches x2) lost mid-flight -> folded into strata-bakes lane scope (dam-quant cross-check already in its brief).

## 2026-12-11T03:05:26.294641+00:00 — Desktop request-logs 2026-12-11 (Chair-supplied, aggregates only)
File1 (botspace-side window): ember 828, savant 111, spark 17, mimo 9, haiku 7, beam 6, hy4 6, deepseek 6, gpt-5.6-luna 1; statuses 200x930/400x69/403x1. Luna served despite Console OFF (window timing vs toggle UNKNOWN).
File2 (default-side): embedding 671, ember 314, savant 15; 200x978/400x22.
Credential-pattern grep: 0 hits both. Cross-tabs recorded in session (see journal cell output). Feeds axis1/3/4 synthesis: live serving TODAY vs Console toggles.

## 2026-12-11T03:05:32.453477+00:00 — request-logs cross-tab (model x status)
File1: ember 200x825/400x3; savant 200x56/400x55 (~50% fail); spark 200x15/400x2; mimo 200x9; haiku 200x7; beam 200x6; hy4 200x6; deepseek 200x6; gpt-5.6-luna 403x1 (Console-OFF correctly denied); unattributed 400x9.
File2: embedding 200x671 (clean); ember 200x307/400x7; savant 400x15/200x0 (ALL failing on default ws).
Reading: savant lane is ~50% broken TODAY at gateway level (reasoning_details/tool_choice classes per session.log) — Chair's "every model in ranks" bar fails savant specifically. Ember ~99% clean both windows.

## 2026-12-11T03:19:42.946297+00:00 — Strata = one-shot audit/verification lane (Chair)
Directive: "instead use the strata model for one shot auditing and verification lane". Adopted: deep-low (Strata) reserved as one-shot audit lane, serialized one-at-a-time (semantics current holder). Next Strata job after semantics completes: independent audit of axis1+axis5+axis6 load-bearing claims (catalog diffs, local-lane params, gateway/pi/hermes rows) from primary probes — doubles as debate round 2 verification. Then reasoning-tools, zen-services respawns follow in deep-low queue.

## 2026-12-11T03:20:29.874130+00:00 — capacity ruling (Chair): dam handles deep-low overflow
"dam can handle the deep low lane" (after "best to only run one deep low at a time" re Strata parallel-1). Adopted: Strata-primary sessions stay serialized (semantics); overflow deep-low work (audit lane, reasoning-tools) runs on dam iq2 (quick category, 4 slots) in parallel. Zen-services respawn follows on artistry (browser) when admission allows. One-shot audit lane + axis7 relaunched on quick/iq2 this turn.

## 2026-12-11T03:21:16.194634+00:00 — expansion: Q3 RCO for dam (Chair)
Directive: "plan using a q3 rco , deep research for llama". RCO = ThinkingCap RCO finetunes (memory ref rco-models-2026-12-09: Chair 2026-12-09 'really good results with the rco models'; Oct ledger 2026-10-06/07; retired dam profile thinkingcap-rco 27B; absent from current dam catalog + ~/models).
Folded into strata-bakes/dam-quant lane brief at spawn: evaluate Q3 RCO candidate(s) (ThinkingCap RCO 27B Q3-class GGUFs: sizes, 4090 fit @128kx4-unified vs reduced slots/ctx, quality evidence incl Oct fleet results, setup/rollback as plan-ready todo). IQ2 remains working-today baseline.

## 2026-12-11T03:31:11.850485+00:00 — axis7 orchestrator probes (spawn host down; lane respawn queued)
(a) Responses efforts: emberB/iceman omit/low/medium/high ALL HTTP 200 (2026-12-11 ~02:5xZ probes). Acceptance proven; kept-false rationale = responses history-preservation fragility (Dec-10 fix), NOT effort rejection. Flip decision stays conservative.
(b) tool_choice A/B SETTLED: savant accepts required/auto/required+parallel (200) but REJECTS named-tool shape {type:function,function:{name}} with exact child-death error 400 Invalid value for tool_choice. Ember/spark reject required+named ('only auto supported'), accept auto. Deepseek accepts ALL shapes. -> Senpi children send named tool_choice => savant children die; deepseek is the tolerant lane; ember/spark die ONLY if senpi forces required/named (it evidently uses auto for them).
(c) Post-cutoff (02:15Z) reasoning_details rates (tagged denominators): savant 15/19 err (79%), spark 2/2, ember 0/15, iq2 0/17. Replicates skeptic supplement.
Claim revisions: tool_choice ceiling RAISED to 'savant rejects named-tool tool_choice (senpi child shape), accepts required/auto' (A/B proven). Savant main-session-only stands for child-spawn purposes; deepseek = most-compatible child lane at endpoint level.

## 2026-12-11T03:37:01.375909+00:00 — axis3 go-agreement close-out (st_01a26329)
OBSERVED (docs+probes): Go live catalog 37 = 31 chat (incl ember) + 3 decision (jev-1.14/gemini-decision-1/gpt-6-luna-decision) + 3 embedding; console/go table says 30 (omits ember) L1. /zen/go/v1 alias live identical. Decision: POST /inference/go/systemone/v1/systemone {model,state,questions noul|choice|score} + OpenAI-Decisions at /inference/go/openai/v1/decisions; prices jev $0.042in/free-out, cap=cash paid. Embedding Go: POST /inference/go/openai/v1/embeddings (dims param); exemption live-proven (671x200 zero headers). Session header: required except decision+embedding; savant 400s had header 111/111 -> session absence NOT cause (converges axis7). Hosted websearch: workspace feature $0.01/search, NO documented REST endpoint (scriptable=BYO exa/firecrawl keys). Free chat gate docs say OpenCode-only 403 yet Go-free succeed from fleet clients (carve-out unstated L8). Windows 5h20%/weekly50%Mon00UTC/monthly(shared pool, Teams per-member). Keys workspace-bound at creation.
LEADS: L1 30-vs-31, L4 deprecated-vs-listed (needs authed Console list), L6 savant cause (error bodies unread — axis7 A/B now settles mechanism), L7 Step5 expiry UNKNOWN, L8 free carve-out.

## 2026-12-11T03:39:25.886521+00:00 — expansion: test iq4xs on dam (Chair)
"you also have the matching iq4xs to test on dam" — steered to strata-bakes lane (st_01a26328): iq4xs live-test design (fit at current 4096/x1 partial-offload AND retuned 128k configs, A/B vs IQ2_XXS, eviction constraint vs Hindsight bench brain resident on iq2 — test execution needs Chair window; design now).

## 2026-12-11T03:40:51.049733+00:00 — dam iq2 load test (orchestrator, Chair directive)
OBSERVED: 8 concurrent chat completions (4-slot pool) all HTTP 200, wall 2.43s; per-req 0.44-1.55s (queueing after slot 4 as expected); GPU steady 15192/24564MiB (62%->52% util). Dam iq2 handles concurrent load on top of bench-brain residency. Small-payload test; bench consolidation bursts are the real sustained load (llm-stats show success growth since repoint).

## 2026-12-11T03:43:29.703502+00:00 — strata-bakes expansion report (relay)
OBSERVED (lane): nest feed seq154 live + v0.2.29 asset: Control 0.1.78, q4_lite 0.1.77 cuda13 (no 0.1.78 cuda engine). GSQ-RCO nest builds 39-52GB RAM est vs nest 30GiB host -> IQ3_XXS on nest NO-GO pending RAM trial; DFlash2/new-MTP on Compact = safe uplift. Alex +37% primary NOT FOUND (eth-lab medians + v0.2.29 tables stand instead — do not plan on +37%).
DAM (lead candidate correction): vendor TC27B has NO Q3 (IQ4_XS 15.48GB smallest; fleet-proven Oct Q4_K_M 17.44GB); Q3_K_M 13.5GB exists only as mradermacher abliterated repack. Co-lead ISTA GSQ-RCO Qwen4-35B IQ3_XXS GGUF 15.54GB (100.2% BF16 task avg, ISTA card) fits 128kx4 unified cleanly.
IQ4XS TEST DESIGN: kv-unified verified in factory binary; retune N=13 (32kx4) / N=19 (128kx2); bench eviction absorbed by 1800sx2 retries, load cycle ~80s observed. Execution = Chair window (brain interruption).
Full evidence in lane completion tail (st_01a26328).

## 2026-12-11T03:44:07.850340+00:00 — strata-bakes axis COMPLETE (st_01a26328)
Full report received (14/14 tasks). Candidates plan-ready: C1 nest DFlash2/new-MTP on Compact (safe uplift, 0.8GB drafter); C2 nest GSQ-RCO IQ2_S conditional (RAM gate <24GiB peak soak); IQ3_XXS nest deferred. C3 dam ThinkingCap-27B vendor IQ4_XS/Q4_K_M (fleet-proven Oct shape, FIT @128kx4 q4_0 KV); C4 dam ISTA GSQ-RCO IQ3_XXS GGUF 15.54GB (strongest primary 100.2% BF16, FIT); C5 iq4xs retune (N=13 32kx4 / N=19 128kx2, bench-eviction bounded 1800sx2, ~80s swap). Alex +37% UNVERIFIED (retire). No live changes made by lane.

## 2026-12-11T03:46:45.191611+00:00 — axis2 core (orchestrator-executed; semantics lane died x3)
OBSERVED: api=openai-responses ONLY on iceman (x3 providers) + ember (x2); all else completions. Provider compat: supportsDeveloperRole=false everywhere; supportsReasoningEffort=true only opencode-go+botspace (post-flip), false elsewhere incl llama/strata/zen/or/go-default. Binary compat surface includes supportsForcedToolChoice (docs: false = drop forced tool_choice pre-send; retry-without on 400 + stop forcing) + supportsAllowedToolChoice (native-OpenAI-endpoint-gated, inert on opencode.ai).
FIX APPLIED b51e9c3: savant compat.supportsForcedToolChoice=false (3 senpi entries) — senpi drops named/required forcing for savant pre-send; validator PASS, probe clean. Live-child proof queued (first natural savant child post-fix; watch session.log).
Reload census: completed 97 / deferred 35 (subagents running) / rejected 37 (last 01:00Z pre-flip) / suppressed 17 (old) — reload system healthy post-flip.
Remaining axis2 depth (settings merge details, category resolution internals) partially covered by binary extracts in-session; semantics respawn still queued for completeness.

## 2026-12-11T03:49:01.362784+00:00 — MASS-ULW PHASE 2 launched (dag_53d2b84b)
Chair: "ulw-mass the entire list of improvements and look for updates everywhere and get omo 1000% healthy so we can get back to other work". Phase 1 settled (4 completed, brain/zen orchestrator-executed, synthesis orchestrator-written). Phase 2 nodes: updates-sweep / senpi-fixes / pi-fixes / gateway-hermes-fixes (parallel) -> reproof -> final-synthesis. All artistry (lane viability). Fixes bounded to probe-proven defects with backups; gateway restart authorized in-batch.
Known traps briefed in-node: strata CLI at ~/.local/bin/strata (not PATH); dam llama-server build b13148 live (ahead of some upstream tags — verify before recommending update).

## 2026-12-11T03:57:40.472187+00:00 — nest queue cleared (Chair callout)
Chair: "why the fuck are there three jobs sitting on nest" — my serialization fault: semantics/reasoning/zen queued serially on Strata (deep-low) past his dam-capacity ruling; semantics died x3 blocking queue head. Correction: reasoning-tools CLOSED as covered (orchestrator probes: effort matrix + tool_choice A/B + rate splits journaled); zen-services + semantics respawned on cloud artistry lane (parallel, Strata freed). Strata remains one-shot audit lane only.

## 2026-12-11T03:58:50.879412+00:00 — AUDIT verdicts + dam moves
A1 mostly confirmed; drift: live botspace /models=10 incl luna despite OFF toggle.
A5: qwen38 live; cataloged-nowhere refuted for pi/claw (senpi fix pending in Phase2). Senpi vision overclaim confirmed; gateway leg refuted.
A6: gateway spark listing-vs-auth confirmed; typesafe jev shape refuted-vs-manifest; sensitive decision overridden local, imageModel inherits cloud.
Hermes no-strata-entry confirmed by audit but source was capture file; live nest axis6 evidence wins pending Phase2 recheck.
Chair order: zen+semantics respawned on dam quick (st_01a26341, st_01a26342); nest Strata queue empty.

## 2026-12-11T04:01:16.674354+00:00 — PHASE 2 closeout (orchestrator-executed senpi fix; DAG node cancelled by lead)
senpi-fixes node st_01a26338 ran 03:48Z->cancelled with ZERO landed edits (census-proven). Lead applied identical scope: commit b4b7b19 (qwen38 add, 18 input recodes, iq2 128K name, blacklist token x5, strata reasoning+map after 200/200 probes), validator PASS, pushed, synced, child probe rc0 stderr empty.
Reproof (lead): gateway 200, llama 200, hindsight nest 200, hermes config rc0, pi dam 3/3 ready, pi nest llama+strata ready (botspace not_ready -> T8), embed shim GET 501 = POST-only design (T6).
Updates: pi 1.9.1, hermes 1.0.1, openclaw 2026.12.8 available; senpi/llamaswap/llamacpp/strata/Go-catalog current (T9 windows).
DELIVERABLE: /home/mark/Desktop/omo-provider-connection-plan-2026-12-11.md written (T1-T14 plan-ready todos, gates, verification kit). Axis2/axis4 lanes still running on dam -> T12 annex.

## 2026-12-11T04:01:32.453289+00:00 — axis4 zen-services COMPLETE (dam lane st_01a26341)
Zen noauth /models=117 public catalog; authed zen subsets: botspace 6, default 7. Go-lane /inference/go/openai/v1/models: botspace 10 incl luna; go-default 4 = beam/iceman/ember/savant (listing-vs-serving drift both directions, cf Dec-10 serving probes). beam+iceman Go-exclusive.
Alphas: seaglass/flint-v1.1-free/hy4-flash-free -> 429 routed (free pool); tidepool x5 ids -> 400 unavailable + absent from 117 = does not exist API-side. Console toggle state UNVERIFIED (browser bsk CLI absent).
Embeddings: XERJ->shim :8012 (only consumer; forces model+1024, ignores client model) 200/1024; direct default-key native 1536, dims1024 honored; botspace direct 403; noauth 401. Shim moved off Go lane 2026-12-03 (Go default 97% then).
Websearch: no REST endpoint (4 paths 404 +/- header) axis3 confirmed. Decisions: both endpoints live; SystemOne speaks to NO probed model (400s); gpt-6-luna-decision only protocol-valid id -> 403 Console-disabled BOTH workspaces.
Semantics lane (axis2) still running on dam at this write -> T12 annex pending.

## 2026-12-11T04:03:05.451764+00:00 — axis2 semantics COMPLETE (dam lane st_01a26342)
Anchors verified: quick/deep-low chains exact ([opencode] quick lacks deepseek, minor divergence); compaction pin ember + lookAt chain+enabled in settings; 5 api=openai-responses overrides (iceman x3, ember x2); compat reads supportsDeveloperRole/supportReasoningEffort/supportsForcedToolChoice (+30-field doc surface); 10 thinkingLevelMap all clamp xhigh/max->high; 0 model-level defaultThinkingLevel.
Reload: real change -> full session reload at next idle edge; running subagents veto indefinitely (deferred reasons enumerate labels); rejected edits keep running config; RPC/print modes never reload; models.json re-read on /model open. Log: completed 99 (to 78s), deferred 41, rejected 37.
L1 reflection spark anomaly runs130-134 (resolver untraced, minified plugin runtime). L2 live models.json edits during research = lead b4b7b19 landing mid-probe (benign). L5 state.json:145 ember thinking memory=off -> fresh ember sessions reasoning-off despite global high; compaction inherit unverified.

## 2026-12-11T04:03:47.152175+00:00 — julien tracker cross-check (Chair-supplied)
Fetched https://julien.cloud/opencode-go-models/ (generated 2026-12-10 23:06 UTC): no changes since 2026-12-09 snapshot; 31 documented / 37 API / 49 models.dev / 6 undocumented (3 decision + 3 embedding, matches axis3) / 18 deprecated / 55 tracked.
Delta: Hy4 flash Free removed from all Go sources 2026-12-01; zen free pool still routes id (429). Envelope prices confirmed (hy4-flash .28, deepseek .60, minimax-m3.1-flash .60, mimo-flash .28, spark .20, haiku .50). Plan annexed section 11.

## 2026-12-11T04:05:00.827333+00:00 — Chair lane architecture restated
Two free-Go lanes; paid allowed botspace-side only; embeddings+websearch+Jev on Zen API (default Zen key). Plan s0 + s12 amended; T5 addendum: probe jev on Zen host/key; T2: recheck typesafe entry baseUrl vs Zen route. No routing changes.

## 2026-12-11T04:26:16.770871+00:00 — family spread + worker promotion (Chair directives)
Chair: spread families across subagent tree; free models back each other up default<->botspace. Landed e781ee8 (default rungs into quick/deep-low/unspec-low) + 8d20179 (full spread: spark demoted in executor cats on live child fault, haiku out of ultrabrain, mimo into visual, default backups everywhere) + 5485c8b (deepseek-v4.1-flash + hy4-flash = quick/deep workers, botspace).
FOLLOW-UP ~2026-12-13: Chair says both lanes (default+botspace) back open in two days -> add deepseek/hy4 DEFAULT-account rungs to quick/deep-low then (today default listing lacks them; serving unproven since Dec-10).
Raccoon poke channel PROVEN: poke-robin skill v1.1.0 (inbox-drop P1 + monitor wake; A2A lands on hornet session, gateway has no robin agent) + research-library skill installed nest; POKE-TEST-3 monitor-fired in lead session. Telegram reconnected after gateway restart. Library task spec still owed by Chair (relay authorized, text not yet pasted).

## 2026-12-11T04:27:55.709300+00:00 — Chair screenshot: Botspace Go Plus meters (Screenshot_20261210_222705.png)
Botspace workspace: 5h window 0% (resets 0h44m), Weekly 25% (resets 2d19h ~Dec-13), Monthly 33% (renews 24d17h). Settings: Models 10 of 37 on (incl decision+embedding).
Reconciles: 10th on-model beyond ENABLED9 chat = gpt-6-luna API-serving (200-proven today) with decision/embedding OFF on botspace-go (403s consistent). Weekly reset ~Dec-13 aligns Chair "both lanes back open in two days" -> default deepseek/hy4 rungs follow-up timing confirmed.
Limits (Go Plus req/5h): hy4-flash 121,000 ($200/mo), deepseek-v4.1-flash 86,700 ($200), savant FREE inf but tagged LIMITED TIME - do not build primary dependence (already fallback-only in executors; watch deep-high/ultrabrain savant primaries).

## 2026-12-11T04:31:07.236717+00:00 — Chair reliability goal
"goal is not one bad request for 30 days" — 30 consecutive days zero hard-bad requests (ours: auth/workspace 401/403, 404, our-shape 400s, 5xx/timeout, empty-output deaths; 429 caps excluded as provider-metered). Keeper design amended s8: streak state in keeper_meta, digest headline day N/30, clock starts at P1 ship (Dec-11 faults = day-0 baseline).

## 2026-12-11T04:31:54.977671+00:00 — Xiaomi cancel prep (Chair centers on OpenCode + 2 Go Plus)
Census: senpi/gateway/pi-dam xiaomi hits = 0 already. Nest pi single entry xiaomi/mimo-v2.6-flash (openrouter list) removed, backup .bak-20261211-xiaomicancel, grep 0, strata ready. Chair cancels token plan morning 2026-12-12; nothing routed depends on it.

## 2026-12-11T04:32:22.858643+00:00 — OpenRouter house role clarified (Chair)
OpenRouter useful for debugging when nothing else connects + some free image creation usage. Tools-only fence stands; debug-probe + image-gen are sanctioned tool-type uses. Desktop plan s0 amended.

## 2026-12-11T04:36:09.843755+00:00 — "whatever happened last night can never happen again" (Chair)
Root causes of Dec-10/11 overnight breakage (postmortem): reasoning_details replay 400s (api overrides + quick repoint fix), savant tool_choice deaths (compat fix), dead minimax fallback rung (token fixed), catalog/modalities rot (b4b7b19), reflection streak (healed), spawn admission instability (mitigated by cross-account/family chains).
Prevention now building: usage-keeper P1 dispatched (recorder+digest, Rust). Keeper = standing guard: meters/drift/probes recorded forever, 30-day zero-bad-request streak scorekept (design s8). Config discipline already enforced repo-first + validator pre-commit.
