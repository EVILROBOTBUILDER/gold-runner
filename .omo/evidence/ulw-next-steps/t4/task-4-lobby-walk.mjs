// Phase-2 lobby walk — CDP harness per fleet-control/evidence/
// arcade-mobile-qa-2026-12-10.md Method: headless Chrome on a dedicated CDP
// port with the doc's exact flags (--headless=new --no-sandbox
// --enable-unsafe-swiftshader --use-angle=swiftshader --remote-allow-origins=*),
// driven over CDP by Playwright, viewport 1280x800. The doc's original script
// is gone; this is the minimal recreation under .omo/evidence (recorded here).
//
// Usage: node .omo/evidence/task-4-lobby-walk.mjs   (run from anywhere; paths
// resolve relative to this file). Exit 0 = every step PASS, zero pageerrors.
import { chromium } from "playwright";
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const EVD = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(EVD, "../..");
const SHOTS = join(EVD, "shots");
const LOG_PATH = join(EVD, "task-4-lobby-walk.log");
const FRONT = join(EVD, "task-4-next-steps-all-fronts.png");
const CHROME = "/home/mark/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome";
const HTTP_PORT = 8790;
const CDP_PORT = 9346;
const TCP_PORT = 27000;
const URL_ = `http://127.0.0.1:${HTTP_PORT}/otl3d/`; // production subpath parity (vite base /otl3d/)
const QA_TAG = "t4";

mkdirSync(SHOTS, { recursive: true });
rmSync(join(EVD, ".chrome-profile"), { recursive: true, force: true });

const lines = [];
const log = (s) => {
  lines.push(s);
  console.log(s);
};
const results = [];
const expect = (cond, msg) => {
  if (!cond) throw new Error(msg);
};
async function step(name, fn) {
  try {
    await fn();
    results.push({ name, ok: true });
    log(`PASS  ${name}`);
  } catch (err) {
    results.push({ name, ok: false, err: String(err?.message ?? err) });
    log(`FAIL  ${name}: ${err?.message ?? err}`);
  }
}

const pageErrors = [];
const consoleErrors = [];
const allowConsole = (t) =>
  /WebSocket connection to .* failed/i.test(t) || /ERR_CONNECTION_REFUSED|Failed to load resource/i.test(t);

const shots = [];
async function shot(page, file, label) {
  const path = join(SHOTS, file);
  await page.screenshot({ path });
  shots.push({ path, label });
  log(`shot  ${file} — ${label}`);
}

const children = [];
function start(bin, args, label) {
  const p = spawn(bin, args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
  const push = (d) => {
    for (const raw of String(d).split("\n")) if (raw.trim()) log(`[${label}] ${raw}`);
  };
  p.stdout.on("data", push);
  p.stderr.on("data", push);
  children.push({ p, label });
  return p;
}
async function stop(p) {
  if (!p || p.exitCode !== null) return "already exited";
  p.kill("SIGTERM");
  const code = await Promise.race([
    new Promise((r) => p.once("exit", (c) => r(`exit ${c}`))),
    new Promise((r) => setTimeout(() => r("still alive after 5s"), 5000)),
  ]);
  if (code === "still alive after 5s") p.kill("SIGKILL");
  return code;
}

log(`invocation: node .omo/evidence/task-4-lobby-walk.mjs`);
log(`root: ${ROOT}`);
log(`cdp lane: ${CHROME} --headless=new --no-sandbox --enable-unsafe-swiftshader --use-angle=swiftshader --remote-allow-origins=* --remote-debugging-port=${CDP_PORT}`);
log(`serving: ${URL_} (task-4-serve.mjs ${HTTP_PORT} -> 127.0.0.1:${TCP_PORT}, dist client3d/dist)`);
const git0 = spawnSync("git", ["status", "--short"], { cwd: ROOT, encoding: "utf8" });
log(`git status at walk start (dirty_worktree probe):\n${git0.stdout || "(clean)"}`);

let serve = null;
let otServer = null;
let chrome = null;
let browser = null;
let page = null;
let exitCode = 1;

try {
  otServer = start(join(ROOT, "target/debug/ot-server"), [`127.0.0.1:${TCP_PORT}`], "ot-server");
  serve = start("node", [join(EVD, "task-4-serve.mjs"), String(HTTP_PORT), `127.0.0.1:${TCP_PORT}`, join(ROOT, "client3d/dist")], "serve");
  chrome = start(
    CHROME,
    [
      "--headless=new",
      "--no-sandbox",
      "--enable-unsafe-swiftshader",
      "--use-angle=swiftshader",
      "--remote-allow-origins=*",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${join(EVD, ".chrome-profile")}`,
      "--window-size=1280,800",
      "about:blank",
    ],
    "chrome",
  );

  let version = null;
  for (let i = 0; i < 75 && !version; i++) {
    try {
      version = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/version`)).json();
    } catch {
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  expect(version, "CDP endpoint never came up");
  log(`cdp up: ${version.Browser}`);

  browser = await chromium.connectOverCDP(`http://127.0.0.1:${CDP_PORT}`);
  const context = browser.contexts()[0];
  page = await context.newPage();
  await page.setViewportSize({ width: 1280, height: 800 });
  page.on("pageerror", (e) => pageErrors.push(String(e.message ?? e)));
  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });

  const status = async () => ((await page.textContent("#lobby-status")) ?? "").trim();
  const screenText = async () => (await page.textContent("#lobby-screen")) ?? "";
  const waitLive = () =>
    page.waitForFunction(() => document.querySelector("#wire-pill")?.dataset.state === "live", null, { timeout: 15000 });
  const waitScreen = (re) =>
    page
      .waitForFunction(
        (pat) => new RegExp(pat).test(document.querySelector("#lobby-screen")?.textContent ?? ""),
        re.source,
        { timeout: 15000 },
      )
      .catch(() => {
        throw new Error(`screen never matched ${re}`);
      });
  const waitStatus = (re) =>
    page
      .waitForFunction(
        (pat) => new RegExp(pat).test(document.querySelector("#lobby-status")?.textContent ?? ""),
        re.source,
        { timeout: 15000 },
      )
      .catch(() => {
        throw new Error(`status never matched ${re}`);
      });

  // --- session A: the lobby walk ------------------------------------------
  await page.goto(URL_, { waitUntil: "load" });
  await step("A1 home: PLAY AS GUEST logs in (LoginOk -> wire pill LIVE)", async () => {
    await page.click("#playbtn");
    await waitLive();
    const who = (await page.textContent("#whoami")) ?? "";
    expect(who.includes(`OTL-QA-${QA_TAG}`), `whoami "${who}" lacks the QA account name`);
    const terrain = (await page.textContent("#terrain-src")) ?? "";
    expect(/FIXTURE/.test(terrain), `terrain label "${terrain}" must read FIXTURE before any live Turn`);
    for (const sel of ["#nav-rooms", "#nav-garage", "#nav-weapons", "#nav-campaign", "#nii-leaderboards", "#nii-firing", "#nii-community", "#nii-options", "#nii-exit", "#quickplay", "#browseskip"]) {
      expect(await page.locator(sel).count(), `missing control ${sel}`);
    }
    await shot(page, "01-lobby-home.png", "lobby home — nav rail + quick play, wire LIVE, terrain FIXTURE");
  });

  await step("A2 not-in-slice control answers honestly (no dead div)", async () => {
    const before = await status();
    await page.click("#nii-leaderboards");
    await waitStatus(/NOT IN THIS SLICE/);
    const after = await status();
    expect(before !== after || /NOT IN THIS SLICE/.test(after), "status did not change");
  });

  await step("A3 rooms browser renders + REFRESH changes state", async () => {
    await page.click("#nav-rooms");
    await waitScreen(/ROOM BROWSER/);
    for (const sel of ["#rooms-refresh", "#rooms-create", "#lb-join-code", "#rooms-join"]) {
      expect(await page.locator(sel).count(), `missing control ${sel}`);
    }
    await shot(page, "02-rooms.png", "MULTIPLAYER room browser — refresh/create/join-by-code");
    await page.click("#rooms-refresh");
    await waitStatus(/REFRESHING/);
  });

  await step("A4 bad join code: no request sent, honest refusal", async () => {
    await page.fill("#lb-join-code", "not-a-code");
    await page.click("#rooms-join");
    await waitStatus(/BAD ROOM CODE/);
    const statusNow = await status();
    expect(/Nothing was sent/.test(statusNow), `unexpected status: ${statusNow}`);
  });

  await step("A5 CREATE ROOM -> in-room seat view (host controls live)", async () => {
    await page.click("#rooms-create");
    await waitScreen(/OTL-[0-9A-F]{4}/);
    const text = await screenText();
    expect(text.includes(`OTL-QA-${QA_TAG}`), "our own seat is missing from the seat list");
    expect(await page.locator('[data-act="room-start"]:not([disabled])').count(), "host START MATCH not enabled");
    expect(await page.locator('[data-act="room-bot"]:not([disabled])').count(), "host ADD BOT not enabled");
    expect(await page.locator('[data-act="room-leave"]:not([disabled])').count(), "LEAVE ROOM not enabled");
    await shot(page, "03-room.png", "in-room seat view — host controls enabled");
  });

  await step("A6 LEAVE ROOM returns to the browser with a status", async () => {
    const before = await screenText();
    await page.click('[data-act="room-leave"]');
    await waitStatus(/LEFT THE ROOM/);
    await waitScreen(/ROOM BROWSER/);
    expect((await screenText()) !== before, "screen did not change after leave");
  });

  await step("A7 GARAGE renders server data + RESPEC click gets a real reply", async () => {
    await page.click("#nav-garage");
    await waitScreen(/TANK GARAGE/);
    await waitScreen(/LEVEL/);
    const panels = await page.locator("#lobby-screen .lb-panel").count();
    expect(panels > 0, "no garage track panels rendered");
    await shot(page, "04-garage.png", "TANK GARAGE — tracks from GarageUpdate, respec control");
    const before = await status();
    await page.click('[data-act="garage-respec"]');
    await waitStatus(/RESPEC (DONE|REFUSED)|SERVER:/);
    const after = await status();
    expect(before !== after, "respec click left the status unchanged (dead control)");
  });

  await step("A8 WEAPONS renders the real arsenal (read-only, labeled)", async () => {
    await page.click("#nav-weapons");
    await waitScreen(/ARSENAL/);
    await page.waitForFunction(
      () => document.querySelectorAll("#weapon-rows .lb-row").length > 0,
      null,
      { timeout: 15000 },
    );
    const rows = await page.locator("#weapon-rows .lb-row").count();
    expect(rows > 0, "no weapon rows");
    expect(/READ-ONLY ARSENAL/.test(await screenText()), "read-only limitation not labeled");
    log(`      weapons rows rendered: ${rows}`);
    await shot(page, "05-weapons.png", `ARSENAL — ${rows} rows, read-only labeled`);
  });

  await step("A9 CAMPAIGN renders the mission catalogue", async () => {
    await page.click("#nav-campaign");
    await waitScreen(/CAMPAIGN/);
    await page.waitForFunction(
      () => document.querySelectorAll("#mission-rows .lb-row").length > 0,
      null,
      { timeout: 15000 },
    );
    const plays = await page.locator('[data-act="camp-play"]').count();
    expect(plays > 0, "no campaign PLAY controls");
    log(`      campaign PLAY controls: ${plays}`);
    await shot(page, "06-campaign.png", `CAMPAIGN — ${plays} mission rows with PLAY entry controls`);
  });

  await step("A10 QUICK PLAY drives the full flow into the battle", async () => {
    await page.click('[data-act="nav"][data-screen="home"]');
    await waitScreen(/FIRST TIME IN OPENTANKS LIVE/);
    await page.click("#quickplay");
    await page.waitForFunction(() => !document.getElementById("lobby"), null, { timeout: 30000 });
    const stripHidden = await page.evaluate(() => document.getElementById("strip")?.style.display === "none");
    expect(!stripHidden, "battle HUD stayed hidden after entering battle");
    const who = (await page.textContent("#whoami")) ?? "";
    log(`      battle entered; whoami still "${who.trim()}"`);
    await shot(page, "07-battle-quickplay.png", "QUICK PLAY -> MatchState -> lobby handed off to battle");
  });

  // --- session B: campaign entry (fresh load) ------------------------------
  await step("B1 campaign PLAY launches a mission room", async () => {
    await page.goto(URL_, { waitUntil: "load" });
    await page.click("#playbtn");
    await waitLive();
    await page.click("#nav-campaign");
    await waitScreen(/CAMPAIGN/);
    await page.waitForFunction(
      () => document.querySelectorAll("#mission-rows .lb-row").length > 0,
      null,
      { timeout: 15000 },
    );
    const enabled = page.locator('[data-act="camp-play"]:not([disabled])').first();
    if (await enabled.count()) {
      await enabled.click();
      await page.waitForFunction(() => !document.getElementById("lobby"), null, { timeout: 30000 });
      log("      mission launched into battle");
      await shot(page, "08-campaign-entry.png", "campaign PLAY -> mission room -> battle entry");
    } else {
      const disabled = await page.locator('[data-act="camp-play"][disabled]').count();
      expect(disabled > 0, "no PLAY controls at all");
      const titles = await page.locator('[data-act="camp-play"][disabled]').first().getAttribute("title");
      expect(/Locked/.test(titles ?? ""), `locked PLAY lacks its reason: ${titles}`);
      log("      all missions locked for a fresh account — honest disabled state with reason");
      await shot(page, "08-campaign-entry.png", "campaign PLAY locked with reason (fresh account, honest state)");
    }
  });

  // --- session C: socket abort -> honest offline lobby ---------------------
  await step("C1 abort the socket -> offline pill + honest status, zero throws", async () => {
    await page.goto(URL_, { waitUntil: "load" });
    await page.click("#playbtn");
    await waitLive();
    await stop(serve);
    serve = null;
    await page.waitForFunction(() => document.querySelector("#wire-pill")?.dataset.state === "offline", null, {
      timeout: 15000,
    });
    await waitStatus(/CONNECTION LOST/);
    const terrain = (await page.textContent("#terrain-src")) ?? "";
    expect(/FIXTURE/.test(terrain), `stale_state probe: terrain label "${terrain}" must stay FIXTURE offline`);
    await shot(page, "09-offline.png", "socket aborted — OFFLINE pill, CONNECTION LOST, terrain still labeled FIXTURE");
  });

  await step("C2 offline garage: banner + gate message, controls refuse honestly", async () => {
    const before = await status();
    await page.click("#nav-garage");
    await waitStatus(/OFFLINE — the garage needs/);
    const after = await status();
    expect(before !== after, "status did not change on offline garage click");
    expect((await page.locator("#lobby-screen .lb-offline").count()) > 0, "offline banner missing from garage screen");
    await shot(page, "10-offline-garage.png", "offline GARAGE — banner + gate status, no silent pretend");
  });

  await step("C3 offline QUICK PLAY refuses honestly", async () => {
    await page.click('[data-act="nav"][data-screen="home"]');
    await waitScreen(/FIRST TIME IN OPENTANKS LIVE/);
    await page.click("#quickplay");
    await waitStatus(/OFFLINE — QUICK PLAY needs/);
  });

  await step("C4 console audit: zero pageerrors, only allowlisted network noise", async () => {
    expect(pageErrors.length === 0, `pageerrors: ${pageErrors.join(" | ")}`);
    const unexpected = consoleErrors.filter((t) => !allowConsole(t));
    log(`      console errors captured: ${consoleErrors.length} (allowlisted ${consoleErrors.length - unexpected.length})`);
    for (const t of consoleErrors) log(`      console: ${t.slice(0, 200)}`);
    expect(unexpected.length === 0, `unexpected console errors: ${unexpected.join(" | ")}`);
  });
} catch (err) {
  results.push({ name: "HARNESS", ok: false, err: String(err?.message ?? err) });
  log(`FAIL  harness: ${err?.message ?? err}`);
} finally {
  // --- contact sheet -------------------------------------------------------
  try {
    if (page && shots.length) {
      const items = shots
        .map((s) => {
          const b64 = readFileSync(s.path).toString("base64");
          return `<figure style="margin:0"><figcaption style="font:12px monospace;color:#9fe">${s.label}</figcaption><img src="data:image/png;base64,${b64}" style="width:100%;border:1px solid #333"></figure>`;
        })
        .join("");
      const sheet = await browser.contexts()[0].newPage();
      await sheet.setViewportSize({ width: 1600, height: 1200 });
      await sheet.setContent(
        `<html><body style="background:#111;color:#eee;font-family:monospace;margin:0;padding:14px">
<h2 style="margin:0 0 10px">task-4 · Phase-2 lobby walk — all fronts (${results.filter((r) => r.ok).length}/${results.length} steps PASS)</h2>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${items}</div>
</body></html>`,
        { waitUntil: "load" },
      );
      await sheet.screenshot({ path: FRONT, fullPage: true });
      await sheet.close();
      log(`fronts: ${FRONT}`);
    }
  } catch (err) {
    log(`FAIL  contact sheet: ${err?.message ?? err}`);
    results.push({ name: "CONTACT SHEET", ok: false, err: String(err?.message ?? err) });
  }

  // --- cleanup receipt -----------------------------------------------------
  if (browser) await browser.close().catch(() => {});
  const receipt = [];
  receipt.push(`browser.close: done`);
  for (const { p, label } of [...children].reverse()) {
    receipt.push(`${label} (pid ${p.pid}): ${await stop(p)}`);
  }
  rmSync(join(EVD, ".chrome-profile"), { recursive: true, force: true });
  for (const r of receipt) log(`cleanup ${r}`);

  const failed = results.filter((r) => !r.ok);
  log("");
  log(`RESULT: ${results.length - failed.length}/${results.length} steps PASS, pageerrors=${pageErrors.length}, unexpected console errors=${consoleErrors.filter((t) => !allowConsole(t)).length}`);
  for (const f of failed) log(`  FAILED: ${f.name} — ${f.err}`);
  exitCode = failed.length === 0 && pageErrors.length === 0 ? 0 : 1;
  writeFileSync(LOG_PATH, lines.join("\n") + "\n");
  console.log(`log: ${LOG_PATH}`);
  process.exit(exitCode);
}
