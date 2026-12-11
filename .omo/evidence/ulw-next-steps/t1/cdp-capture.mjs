// Minimal CDP capture: node cdp-capture.mjs <mode:repro|fixed> <outPrefix>
// Launches headless chromium on CDP 9345, loads preview with cache-bust, clicks, screenshots, reports console errors + visibility.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';

const mode = process.argv[2] || 'repro';
const prefix = process.argv[3] || '/home/mark/worktrees/next-steps-t1/.omo/evidence/task-1-next-steps-all-fronts';
const PORT = 9345;
const bust = Date.now();
const URL = 'http://127.0.0.1:4173/goldrunner/?v=' + bust;
const profile = '/tmp/gr-cdp-' + bust;

const chrome = spawn('/usr/bin/chromium', [
  '--headless=new', '--no-sandbox', '--disable-gpu', '--enable-unsafe-swiftshader',
  '--remote-debugging-port=' + PORT, '--remote-allow-origins=*',
  '--user-data-dir=' + profile, '--window-size=1280,900', URL,
], { stdio: 'ignore' });

const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function waitJson() {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch('http://127.0.0.1:' + PORT + '/json/list');
      const j = await r.json();
      const page = j.find(t => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('CDP json/list never ready');
}

const wsUrl = await waitJson();
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

let nextId = 1;
const pending = new Map();
const consoleMsgs = [];
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(JSON.stringify(m.error))) : p.res(m.result); }
  else if (m.method === 'Runtime.consoleAPICalled') {
    const txt = (m.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
    consoleMsgs.push(m.params.type + ': ' + txt);
  } else if (m.method === 'Runtime.exceptionThrown') {
    consoleMsgs.push('exception: ' + (m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || ''));
  } else if (m.method === 'Log.entryAdded') {
    consoleMsgs.push('log:' + m.params.entry.level + ': ' + m.params.entry.text);
  }
};
function send(method, params = {}) {
  const id = nextId++;
  return new Promise((res, rej) => { pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
}
async function evalJs(expr) {
  const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error('eval failed ' + expr + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
  return r.result.value;
}
async function shot(name) {
  const r = await send('Page.captureScreenshot', { format: 'png' });
  const p = prefix + '-' + name + '.png';
  writeFileSync(p, Buffer.from(r.data, 'base64'));
  return p;
}
async function waitFor(fnExpr, label, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try { if (await evalJs(fnExpr)) return true; } catch {}
    await sleep(150);
  }
  throw new Error('timeout waiting ' + label);
}

const report = { mode, url: URL, bust, steps: [], errors: [] };
try {
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable'); await send('Log.enable');
  // hard reload proof: bypass cache, then navigate fresh
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Page.navigate', { url: URL });
  await waitFor("!!document.querySelector('#btn-how')", 'btn-how present');
  await waitFor("performance.getEntriesByType('resource').some(r=>r.name.includes('assets/index-')) && document.querySelector('canvas') && document.querySelector('canvas').width>300", 'bundle executed (canvas sized)');
  await waitFor("document.querySelector('#screen-title') && !document.querySelector('#screen-title').classList.contains('hidden')", 'title visible initially');
  report.initial = await evalJs("({howHidden:document.querySelector('#screen-how').classList.contains('hidden'),titleHidden:document.querySelector('#screen-title').classList.contains('hidden'),bundle:performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.includes('assets'))})");
  report.steps.push('initial ' + JSON.stringify(report.initial));

  if (mode === 'repro') {
    await evalJs("document.querySelector('#btn-how').click(); true");
    await sleep(500);
    report.afterHow = await evalJs("({howHidden:document.querySelector('#screen-how').classList.contains('hidden'),howVisible:!!(document.querySelector('#screen-how').offsetWidth),titleHidden:document.querySelector('#screen-title').classList.contains('hidden'),anyScreenVisible:[...document.querySelectorAll('.screen')].filter(s=>!s.classList.contains('hidden')).map(s=>s.id)})");
    report.steps.push('afterHow ' + JSON.stringify(report.afterHow));
    report.screenshots = [await shot('repro')];
  } else {
    // fixed flows
    await evalJs("document.querySelector('#btn-how').click(); true");
    await waitFor("!document.querySelector('#screen-how').classList.contains('hidden')", 'how visible');
    report.howOpen = await evalJs("({howHidden:false,titleHidden:document.querySelector('#screen-title').classList.contains('hidden'),howText:document.querySelector('#screen-how').innerText.slice(0,400)})");
    report.steps.push('howOpen ' + JSON.stringify(report.howOpen));
    const s1 = await shot('how-open');

    await evalJs("document.querySelector('#btn-how-back').click(); true");
    await waitFor("!document.querySelector('#screen-title').classList.contains('hidden') && document.querySelector('#screen-how').classList.contains('hidden')", 'back to title');
    report.backToTitle = await evalJs("({titleHidden:false,howHidden:true})");
    report.steps.push('backToTitle ' + JSON.stringify(report.backToTitle));
    const s2 = await shot('back-title');

    await evalJs("document.querySelector('#btn-play').click(); true");
    await sleep(600);
    report.playing = await evalJs("({hudHidden:document.querySelector('#hud')?.classList.contains('hidden'),titleHidden:document.querySelector('#screen-title').classList.contains('hidden'),howHidden:document.querySelector('#screen-how').classList.contains('hidden')})");
    report.steps.push('playing ' + JSON.stringify(report.playing));
    const s3 = await shot('playing');

    // stress: back via title btn? go to title via btn-title is on over screen only; use reload? Instead keyboard? Simplest: reload, then toggle HOW x5 + resize mid-HOW
    await send('Page.navigate', { url: URL + '&stress=1' });
    await waitFor("!!document.querySelector('#btn-how')", 'btn-how after stress reload');
    await waitFor("performance.getEntriesByType('resource').some(r=>r.name.includes('assets/index-')) && document.querySelector('canvas') && document.querySelector('canvas').width>300", 'bundle executed after stress reload');
    await waitFor("!document.querySelector('#screen-title').classList.contains('hidden')", 'title after stress reload');
    report.stressBundle = await evalJs("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>n.includes('assets'))");
    for (let i = 0; i < 5; i++) {
      await evalJs("document.querySelector('#btn-how').click(); true");
      await sleep(120);
      await evalJs("document.querySelector('#btn-how-back').click(); true");
      await sleep(120);
    }
    await evalJs("document.querySelector('#btn-how').click(); true");
    await waitFor("!document.querySelector('#screen-how').classList.contains('hidden')", 'how visible for resize');
    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(400);
    const s4 = await shot('stress-resize');
    report.stress = await evalJs("({howHidden:document.querySelector('#screen-how').classList.contains('hidden'),viewport:innerWidth+'x'+innerHeight})");
    report.steps.push('stress ' + JSON.stringify(report.stress));
    await send('Emulation.clearDeviceMetricsOverride', {});
    report.screenshots = [s1, s2, s3, s4];
  }
} catch (e) {
  report.fatal = String(e && e.stack || e);
}
report.console = consoleMsgs;
report.errors = consoleMsgs.filter(c => /^(error|exception|log:error)/i.test(c.trim()));
// also treat Runtime exception already captured
mkdirSync(prefix.substring(0, prefix.lastIndexOf('/')), { recursive: true });
writeFileSync(prefix + '.log', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
try { ws.close(); } catch {}
try { chrome.kill('SIGKILL'); } catch {}
process.exit(report.fatal ? 1 : 0);
