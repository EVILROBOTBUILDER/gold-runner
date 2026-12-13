// Plays Gold Runner through its own input handling, in one process.
// The page must be served with ?test so src/main.ts exposes window.__otl.
//
//   bun tests/play/runner.mjs http://127.0.0.1:4197/goldrunner/?test=1
//
// The planner carries the dug set and allows diagonal ladder moves, because level 1's route needs
// both: digU opens the soil above a ladder, and an upright from the ladder top lands the hero on
// supported ground instead of dropping him. Without diagonals the same search exhausts 60k states.
//
// Execution is receding-horizon: one step at a time, verified against the live position, replanned
// from wherever the hero actually is. A climb is pulsed and stops the moment its target row is
// reached, so a ladder that continues past the target does not carry him beyond it.
const url = process.argv[2] ?? "http://127.0.0.1:4197/goldrunner/?test=1";
const view = new Bun.WebView({ width: 1280, height: 800 });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ev = (code) => view.evaluate(code);

const press = (type, key) => ev(`window.dispatchEvent(new KeyboardEvent('${type}',{key:'${key}',bubbles:true}))`);
const releaseAll = async () => { for (const d of ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"]) await press("keyup", d); };
const st = () => ev("window.__otl.st()");

const DIRS = {
  left: ["ArrowLeft"], right: ["ArrowRight"], up: ["ArrowUp"], down: ["ArrowDown"],
  upleft: ["ArrowUp", "ArrowLeft"], upright: ["ArrowUp", "ArrowRight"],
  downleft: ["ArrowDown", "ArrowLeft"], downright: ["ArrowDown", "ArrowRight"],
};

function plan(goal, avoidFirst) {
  return ev(`(() => {
    const goal = ${JSON.stringify(goal)};
    const avoid = ${JSON.stringify(avoidFirst ?? null)};
    const R = window.__otl.rows(), RN = R.length, CN = R[0].length;
    const base = (x, y) => (y < 0 || y >= RN || x < 0 || x >= CN) ? '#' : R[y][x];
    const solid = (x, y, dug) => { const t = base(x, y); if (t === '#') return true; if (t === 'X') return !dug.includes(x + ',' + y); return false; };
    const lad = (x, y) => { const t = base(x, y); return t === 'L' || t === 'R' || t === 'E'; };
    const onLad = (x, y) => lad(x, y) || lad(x, y + 1);
    const fallTo = (x, y, dug) => { let fy = y; while (fy + 1 < RN && !solid(x, fy + 1, dug) && !lad(x, fy)) fy++; return fy; };
    const h = window.__otl.st();
    const start = { x: Math.floor(h.x), y: Math.floor(h.y), dug: [] };
    const keyOf = (s) => s.x + ',' + s.y + '|' + s.dug.join(';');
    const seen = new Set([keyOf(start)]);
    const q = [{ s: start, path: [] }];
    let explored = 0;
    while (q.length && explored < 120000) {
      const { s, path } = q.shift(); explored++;
      if (s.x + ',' + s.y === goal && !(avoid && path.length === 0)) {
        return { ok: true, path, dug: s.dug, explored };
      }
      const push = (nx, ny, how, ndug, climbing) => {
        if (solid(nx, ny, ndug)) return;
        const fy = climbing ? ny : fallTo(nx, ny, ndug);
        const st2 = { x: nx, y: fy, dug: ndug };
        const kk = keyOf(st2);
        if (seen.has(kk)) return;
        if (path.length === 0 && avoid && (nx + ',' + fy) === avoid) return;
        seen.add(kk);
        q.push({ s: st2, path: [...path, { tile: nx + ',' + fy, how }] });
      };
      push(s.x - 1, s.y, 'left', s.dug, false);
      push(s.x + 1, s.y, 'right', s.dug, false);
      if (onLad(s.x, s.y)) {
        push(s.x, s.y - 1, 'up', s.dug, true);
        push(s.x, s.y + 1, 'down', s.dug, true);
        push(s.x - 1, s.y - 1, 'upleft', s.dug, true);
        push(s.x + 1, s.y - 1, 'upright', s.dug, true);
        push(s.x - 1, s.y + 1, 'downleft', s.dug, true);
        push(s.x + 1, s.y + 1, 'downright', s.dug, true);
      }
      if (!solid(s.x, s.y + 1, s.dug) && !lad(s.x, s.y)) push(s.x, s.y + 1, 'fall', s.dug, false);
      if (s.dug.length < 3) {
        for (const [dx, dy, how] of [[-1, 0, 'digL'], [1, 0, 'digR'], [0, 1, 'digD'], [0, -1, 'digU']]) {
          const tx = s.x + dx, ty = s.y + dy;
          if (base(tx, ty) === 'X' && !s.dug.includes(tx + ',' + ty)) {
            const ndug = [...s.dug, tx + ',' + ty];
            push(s.x, s.y + (dy === 1 ? 1 : 0), how, ndug, false);
          }
        }
      }
    }
    return { ok: false, explored };
  })()`);
}

async function step(s) {
  const [tx, ty] = s.tile.split(",").map(Number);
  await releaseAll();
  if (s.how === "digU") { await press("keydown", " "); await sleep(70); await press("keyup", " "); await sleep(160); return; }
  if (s.how === "digD" || s.how === "digL" || s.how === "digR") {
    const d = s.how === "digD" ? "ArrowDown" : s.how === "digL" ? "ArrowLeft" : "ArrowRight";
    await press("keydown", d); await press("keydown", " "); await sleep(70);
    await press("keyup", " "); await press("keyup", d); await sleep(160); return;
  }
  if (s.how === "fall") {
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
  const dirs = DIRS[s.how] ?? [];
  if (!dirs.length) return;
  const rising = dirs.includes("ArrowUp");
  const falling = dirs.includes("ArrowDown");
  for (let n = 0; n < 30; n++) {
    const c = await st();
    const okx = dirs.includes("ArrowRight") ? c.x >= tx - 0.05 : dirs.includes("ArrowLeft") ? c.x <= tx + 0.05 : Math.floor(c.x) === tx;
    const oky = rising ? c.y <= ty + 0.02 : falling ? c.y >= ty - 0.02 : Math.floor(c.y + 0.02) === ty;
    if (okx && oky) break;
    if ((rising && Math.floor(c.y) < ty) || (falling && Math.floor(c.y) > ty)) break;
    for (const d of dirs) await press("keydown", d);
    await sleep(rising || falling ? 34 : 26);
    for (const d of dirs) await press("keyup", d);
    await sleep(10);
  }
  for (const d of dirs) await press("keyup", d);
}

async function walkTo(goal, budget = 60) {
  let prevTile = null;
  const trail = [];
  for (let i = 0; i < budget; i++) {
    const now = await st();
    if (now.mode !== "playing") return { ok: false, why: "mode " + now.mode, trail };
    const here = Math.floor(now.x) + "," + Math.floor(now.y);
    if (here === goal) return { ok: true, trail };
    const p = await plan(goal, prevTile);
    if (!p.ok) return { ok: false, why: "no path", trail };
    const next = p.path[0];
    prevTile = here;
    await step(next);
    await sleep(40);
    trail.push({ step: next.tile, how: next.how });
  }
  return { ok: false, why: "budget", trail };
}

await view.navigate(url);
await sleep(1200);
await ev("(() => { window.__keys = []; window.addEventListener('keydown', e => window.__keys.push({k: e.key, t: Math.round(performance.now())})); return true })()");
await press("keydown", "Enter");
await press("keyup", "Enter");
await sleep(500);

const rounds = [];
for (let n = 0; n < 40; n++) {
  const now = await st();
  if (now.mode !== "playing") { rounds.push({ stop: now.mode }); break; }
  const golds = await ev("window.__otl.gold()");
  const goal = golds.length ? golds[0] : "22,1";
  const res = await walkTo(goal, 90);
  const after = await st();
  const rec = { goal, ok: res.ok, why: res.why, goldBefore: now.gold, goldAfter: after.gold, at: [Number(after.x.toFixed(2)), after.y], mode: after.mode, level: after.level };
  rounds.push(rec);
  console.log("ROUND " + JSON.stringify(rec));
  if (golds.length && after.gold === now.gold && !res.ok) break;
  if (golds.length === 0 && after.level !== now.level) break;
}

const fin = await st();
const keys = await ev("window.__keys || []");
console.log("KEYS " + keys.length);
console.log(JSON.stringify({ gold: fin.gold, score: fin.score, lives: fin.lives, mode: fin.mode, level: fin.level, at: [Number(fin.x.toFixed(2)), fin.y], rounds }, null, 1));
await releaseAll();
process.exit(0);
