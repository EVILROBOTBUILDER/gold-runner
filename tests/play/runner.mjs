// Plays Gold Runner through its own input handling, in one process.
// The page must be served with ?test so src/main.ts exposes window.__otl.
//
//   bun tests/play/runner.mjs http://127.0.0.1:4197/goldrunner/?test=1
//
// Every step is verified against the live position; a step that fails to move the hero where the
// plan promised aborts the attempt and the route is replanned from where he actually stands. All
// input is released before any fall is awaited, because a held direction drifts the hero while he
// is in the air.
const url = process.argv[2] ?? "http://127.0.0.1:4197/goldrunner/?test=1";
const view = new Bun.WebView({ width: 1280, height: 800 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = (code) => view.evaluate(code);

const press = (type, key) => ev(`window.dispatchEvent(new KeyboardEvent('${type}',{key:'${key}',bubbles:true}))`);
const releaseAll = async () => { for (const d of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) await press("keyup", d); };
const st = () => ev("window.__otl.st()");

function planTo(goal) {
  return ev(`(() => {
    const goal = ${JSON.stringify(goal)};
    const R = window.__otl.rows(), RN = R.length, CN = R[0].length;
    const solid = (x, y) => y < 0 || y >= RN || x < 0 || x >= CN || R[y][x] === '#' || R[y][x] === 'X';
    const lad = (x, y) => y >= 0 && y < RN && x >= 0 && x < CN && (R[y][x] === 'L' || R[y][x] === 'R');
    const onLad = (x, y) => lad(x, y) || lad(x, y + 1);
    const k = (x, y) => x + ',' + y;
    const h = window.__otl.st();
    const s = [Math.floor(h.x), Math.floor(h.y)];
    const prev = new Map([[k(s[0], s[1]), null]]);
    const q = [s];
    const fall = (x, y) => { let fy = y; while (fy + 1 < RN && !solid(x, fy + 1) && !lad(x, fy)) fy++; return fy; };
    while (q.length) {
      const [x, y] = q.shift();
      const add = (nx, ny, how) => {
        if (solid(nx, ny)) return;
        const fy = ny > y ? fall(nx, ny) : ny;
        const kk = k(nx, fy);
        if (prev.has(kk)) return;
        prev.set(kk, { from: k(x, y), how });
        q.push([nx, fy]);
      };
      add(x - 1, y, 'left'); add(x + 1, y, 'right');
      if (onLad(x, y)) { add(x, y - 1, 'up'); add(x, y + 1, 'down'); }
      if (!solid(x, y + 1) && !lad(x, y)) add(x, y + 1, 'fall');
    }
    if (!prev.has(goal)) return { ok: false };
    const path = [];
    let c = goal;
    while (prev.get(c)) { path.unshift({ tile: c, how: prev.get(c).how }); c = prev.get(c).from; }
    return { ok: true, path };
  })()`);
}

async function doStep(s) {
  const [tx, ty] = s.tile.split(",").map(Number);
  if (s.how === "fall") {
    await releaseAll();
    let last = (await st()).y, stable = 0;
    const t0 = Date.now();
    while (Date.now() - t0 < 2500) {
      await sleep(60);
      const c = await st();
      if (Math.abs(c.y - last) < 0.01) { if (++stable >= 3) return; } else stable = 0;
      last = c.y;
    }
    return;
  }
  if (s.how === "right" || s.how === "left") {
    const dir = s.how === "right" ? "ArrowRight" : "ArrowLeft";
    const s0 = await st();
    for (let n = 0; n < 16; n++) {
      const c = await st();
      if (dir === "ArrowRight" ? c.x >= tx - 0.02 : c.x <= tx + 0.02) break;
      if (c.y > s0.y + 0.3) break;
      await press("keydown", dir); await sleep(26); await press("keyup", dir);
      await sleep(12);
    }
    await press("keyup", dir);
    return;
  }
  const dir = s.how === "up" ? "ArrowUp" : "ArrowDown";
  for (let n = 0; n < 18; n++) {
    const c = await st();
    if (s.how === "up" ? c.y <= ty + 0.05 : c.y >= ty - 0.1) break;
    await press("keydown", dir); await sleep(42); await press("keyup", dir);
    await sleep(12);
  }
  await press("keyup", dir);
}

async function playGoal(goal, attempts = 4) {
  const trail = [];
  for (let i = 0; i < attempts; i++) {
    const p = await planTo(goal);
    if (!p.ok) return { ok: false, why: "no path", trail };
    for (const s of p.path) {
      await doStep(s);
      await sleep(50);
      const c = await st();
      if (c.mode !== "playing") return { ok: false, why: "mode " + c.mode, trail };
      const [tx, ty] = s.tile.split(",").map(Number);
      const okNow = s.how === "left" || s.how === "right"
        ? Math.abs(Math.floor(c.x) - tx) <= 1
        : Math.abs(Math.floor(c.y) - ty) <= 1;
      if (!okNow) { trail.push({ step: s.tile, how: s.how, at: [c.x, c.y] }); break; }
    }
    const fin = await st();
    const [gx, gy] = goal.split(",").map(Number);
    if (Math.floor(fin.x) === gx && Math.floor(fin.y) === gy) return { ok: true, trail };
  }
  return { ok: false, why: "attempts exhausted", trail };
}

await view.navigate(url);
await sleep(1200);
await ev("(() => { window.__keys = []; window.addEventListener('keydown', e => window.__keys.push({k: e.key, t: Math.round(performance.now())})); return true })()");
await press("keydown", "Enter");
await press("keyup", "Enter");
await sleep(500);

const rounds = [];
for (let n = 0; n < 12; n++) {
  const now = await st();
  if (now.mode !== "playing") { rounds.push({ stop: now.mode }); break; }
  const golds = await ev("window.__otl.gold()");
  const goal = golds.length ? golds[0] : "22,1";
  const res = await playGoal(goal);
  const after = await st();
  rounds.push({ goal, ok: res.ok, why: res.why, goldBefore: now.gold, goldAfter: after.gold, at: [after.x, after.y], mode: after.mode });
  if (golds.length && after.gold === now.gold) break;
}
const fin = await st();
const keys = await ev("window.__keys || []");
console.log('KEYS ' + JSON.stringify(keys));
console.log(JSON.stringify({ gold: fin.gold, score: fin.score, lives: fin.lives, mode: fin.mode, level: fin.level, at: [fin.x, fin.y], rounds }, null, 1));
await releaseAll();
process.exit(0);

