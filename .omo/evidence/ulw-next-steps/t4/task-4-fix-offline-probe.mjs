// T4 flap-fix offline probe (executor, 2026-12-11): server SIGKILL behind
// the shipped accept-then-close relay shape; count pill transitions over
// 45s, lobby mutations per window, and real BACK/QUICK PLAY clicks in the
// stable-offline late window. Fresh random guest key (session isolation).
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import crypto from "node:crypto";

const ROOT = "/home/mark/worktrees/next-steps-t4";
const CHROME = "/home/mark/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome";
const HTTP_PORT = 8793, TCP_PORT = 27003;
const URL_ = `http://127.0.0.1:${HTTP_PORT}/otl3d/`;
const SHOT = (n) => `/home/mark/worktrees/next-steps-t4/.omo/evidence/task-4-fix-${n}.png`;
const guestKey = crypto.randomBytes(16).toString("hex");
const fails = [];
const check = (name, ok, detail) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}: ${detail}`);
  if (!ok) fails.push(name);
};

const server = spawn(`${ROOT}/target/debug/ot-server`, [`127.0.0.1:${TCP_PORT}`], { cwd: ROOT, stdio: "ignore" });
const serve = spawn("node", [`${ROOT}/.omo/evidence/task-4-serve.mjs`, String(HTTP_PORT), `127.0.0.1:${TCP_PORT}`, `${ROOT}/client3d/dist`], { cwd: ROOT, stdio: "ignore" });
async function waitUp() {
  for (let i = 0; i < 50; i++) { try { const r = await fetch(URL_); if (r.ok) return; } catch {} await new Promise((r) => setTimeout(r, 200)); }
  throw new Error("serve down");
}
let browser;
try {
  await waitUp();
  browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push(String(e)));
  await page.addInitScript((key) => {
    localStorage.setItem("otl.playerName", "T4FIX-QA");
    localStorage.setItem("otl3d-guest-key", key);
  }, guestKey);
  await page.goto(URL_, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#playbtn", { timeout: 20000 });
  await page.click("#playbtn");
  await page.waitForFunction(() => document.querySelector("#wire-pill")?.dataset.state === "live", null, { timeout: 20000 });
  console.log(`live ok guest=${guestKey.slice(0, 8)}…`);
  // Sit on the garage screen so BACK (nav home) is present offline.
  await page.click("#nav-garage");
  await page.waitForFunction(() => document.body.innerText.includes("TANK GARAGE"), null, { timeout: 10000 });
  console.log("garage screen live ok");
  await page.evaluate(() => {
    window.__lobbyMut = 0; window.__pillLog = [];
    const host = document.querySelector("#lobby-screen") || document.body;
    new MutationObserver((ms) => { window.__lobbyMut += ms.length; }).observe(host, { subtree: true, childList: true });
    const pill = document.querySelector("#wire-pill");
    if (pill) new MutationObserver(() => { window.__pillLog.push(pill.textContent?.trim()); }).observe(pill, { childList: true, characterData: true, subtree: true });
  });
  const t0 = Date.now();
  server.kill("SIGKILL");
  const windows = [];
  for (const mark of [3000, 8000, 16000, 30000, 45000]) {
    const wait = mark - (Date.now() - t0);
    if (wait > 0) await page.waitForTimeout(wait);
    const snap = await page.evaluate(() => ({
      mut: window.__lobbyMut ?? -1,
      pill: document.querySelector("#wire-pill")?.textContent?.trim(),
      pillState: document.querySelector("#wire-pill")?.dataset.state,
    }));
    console.log(`t+${mark}ms windowMut=${snap.mut} pill="${snap.pill}" state=${snap.pillState}`);
    windows.push(snap.mut);
    await page.evaluate(() => { window.__lobbyMut = 0; });
    if (mark === 30000) await page.screenshot({ path: SHOT("offline-stable") });
  }
  const transitions = await page.evaluate(() => (window.__pillLog ?? []).filter((v, i, a) => v !== a[i - 1]));
  console.log("pill transitions:", JSON.stringify(transitions), "total", transitions.length);
  check("pill-transitions-bounded", transitions.length < 50, `${transitions.length} in 45s (gate was 8067)`);
  check("late-window-dom-stable", windows[4] === 0, `t+30..45s lobbyMut=${windows[4]}`);
  const pillFinal = await page.evaluate(() => document.querySelector("#wire-pill")?.textContent?.trim());
  check("pill-stable-offline", /OFFLINE/.test(pillFinal ?? "") && transitions[transitions.length - 1] === pillFinal, `"${pillFinal}"`);
  // Real clicks in the stable window (we are ~45s in, past the 25s budget).
  const tBack = Date.now();
  await page.click('[data-act="nav"][data-screen="home"]:visible', { timeout: 2000 });
  const backMs = Date.now() - tBack;
  await page.waitForSelector("#quickplay:visible", { timeout: 2000 });
  check("back-click", backMs < 2000, `BACK completed in ${backMs}ms, home rendered`);
  const tQuick = Date.now();
  await page.click("#quickplay", { timeout: 2000 });
  const quickMs = Date.now() - tQuick;
  const status = await page.evaluate(() => document.querySelector("#lobby-status")?.textContent?.trim());
  check("quickplay-click-refusal", quickMs < 2000 && /OFFLINE/.test(status ?? ""), `QUICK PLAY in ${quickMs}ms, status="${status}"`);
  await page.screenshot({ path: SHOT("offline-clicks") });
  check("pageerrors-zero", errs.length === 0, `${errs.length} pageerrors ${errs.slice(0, 2).join(";")}`);
} catch (e) {
  console.log("PROBE FAIL:", String(e).slice(0, 600));
  fails.push("probe-exception");
} finally {
  try { await browser?.close(); } catch {}
  try { server.kill("SIGKILL"); } catch {}
  try { serve.kill("SIGKILL"); } catch {}
  console.log(fails.length ? `RESULT FAIL (${fails.join(",")})` : "RESULT PASS");
  process.exit(fails.length ? 1 : 0);
}
