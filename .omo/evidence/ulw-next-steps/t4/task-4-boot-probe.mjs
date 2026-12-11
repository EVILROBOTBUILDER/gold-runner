// One-shot boot diagnostic: load the served client3d page and dump what the
// DOM + console actually did. Used to chase the A1 "#playbtn missing" failure.
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { join } from "node:path";

const CHROME = "/home/mark/.cache/ms-playwright/chromium-1228/chrome-linux64/chrome";
const CDP = 9347;
const profile = "/home/mark/worktrees/next-steps-t4/.omo/evidence/.probe-profile";
rmSync(profile, { recursive: true, force: true });

const chrome = spawn(
  CHROME,
  ["--headless=new", "--no-sandbox", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
   "--remote-allow-origins=*", `--remote-debugging-port=${CDP}`, `--user-data-dir=${profile}`,
   "--window-size=1280,800", "about:blank"],
  { stdio: "ignore" },
);
let version = null;
for (let i = 0; i < 75 && !version; i++) {
  try { version = await (await fetch(`http://127.0.0.1:${CDP}/json/version`)).json(); } catch { await new Promise((r) => setTimeout(r, 200)); }
}
const browser = await chromium.connectOverCDP(`http://127.0.0.1:${CDP}`);
const page = await browser.contexts()[0].newPage();
await page.setViewportSize({ width: 1280, height: 800 });
const events = [];
page.on("console", (m) => events.push(`console.${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => events.push(`pageerror: ${e.message}`));
page.on("requestfailed", (r) => events.push(`requestfailed: ${r.url()} ${r.failure()?.errorText}`));
const resp = await page.goto("http://127.0.0.1:8790/otl3d/", { waitUntil: "load" });
await new Promise((r) => setTimeout(r, 2500));
const diag = await page.evaluate(() => ({
  readyState: document.readyState,
  appHtml: (document.getElementById("app")?.innerHTML ?? "(no #app)").slice(0, 400),
  playbtn: !!document.getElementById("playbtn"),
  scripts: Array.from(document.scripts).map((s) => s.src || "(inline)"),
}));
console.log("HTTP:", resp?.status());
console.log(JSON.stringify(diag, null, 2));
console.log("events:", events.length ? events.join("\n") : "(none)");
await browser.close();
const exited = new Promise((r) => chrome.once("exit", r));
chrome.kill("SIGTERM");
await exited;
try {
  rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 300 });
} catch {
  /* chrome may still be flushing */
}
