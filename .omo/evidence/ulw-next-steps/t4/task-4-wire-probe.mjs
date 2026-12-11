// Raw wire probe: answers two questions the browser walk could not.
//  1) What does WeaponList actually reply? (A8 rendered no rows.)
//  2) Does a relogin while seated in a match replay MatchState? (explains the
//     B1/C1 "lobby vanished after reload" failures if true.)
// Codec: same PlayerIO grammar + 9n unwrap as client3d/src/wire/bridge.ts
// (count-based key), which the browser walk proved correct (LoginOk parsed).
// Usage: node .omo/evidence/task-4-wire-probe.mjs   (spawns ot-server + serve)
import { spawn } from "node:child_process";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const EVD = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(EVD, "../..");
const WS_URL = "ws://127.0.0.1:8790/otl3d/wire";
const children = [];
function start(bin, args, label) {
  const p = spawn(bin, args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
  p.stdout.on("data", (d) => process.stdout.write(`[${label}] ${d}`));
  p.stderr.on("data", (d) => process.stdout.write(`[${label}] ${d}`));
  children.push(p);
  return p;
}

// --- frame encode -----------------------------------------------------------
const P_STR_SHORT = 0xc0, P_INT = 0x04, P_TRUE = 0x01, P_FALSE = 0x00;
function putInt(out, v) {
  if (v >= 0 && v <= 63) { out.push(0x80 | v); return; }
  const width = v >= -128 && v <= 127 ? 1 : v >= -32768 && v <= 32767 ? 2 : 4;
  out.push(P_INT | ((width - 1) & 0x03));
  for (let i = width - 1; i >= 0; i--) out.push((v >> (i * 8)) & 0xff);
}
function putStr(out, s) {
  const raw = Buffer.from(s, "utf8");
  if (raw.length < 0x40) out.push(P_STR_SHORT | (raw.length & 0x3f));
  else {
    const width = raw.length <= 0xff ? 2 : 3;
    out.push(0x0c | ((width - 1) & 0x03));
    if (width === 2) out.push((raw.length >> 8) & 0xff, raw.length & 0xff);
    else out.push((raw.length >> 16) & 0xff, (raw.length >> 8) & 0xff, raw.length & 0xff);
  }
  for (const b of raw) out.push(b);
}
function frameEncode(msg) {
  const out = [];
  putInt(out, msg.args.length);
  putStr(out, msg.type);
  for (const a of msg.args) {
    if (a.t === "str") putStr(out, a.v);
    else if (a.t === "int") putInt(out, a.v);
    else if (a.t === "bool") out.push(a.v ? P_TRUE : P_FALSE);
    else throw new Error("unsupported " + a.t);
  }
  return Buffer.from(out);
}

// --- frame decode (same pattern ladder as bridge.ts) ------------------------
function beUint(raw) { let v = 0; for (const b of raw) v = v * 256 + b; return v; }
function signExtend(raw) { let v = raw.length && raw[0] & 0x80 ? -1 : 0; for (const b of raw) v = v * 256 + b; return v; }
function decodeValue(buf, pos) {
  const b = buf[pos];
  if ((b & 0xc0) === 0xc0) { const n = b & 0x3f; return { arg: { t: "str", v: buf.slice(pos + 1, pos + 1 + n).toString("utf8") }, next: pos + 1 + n }; }
  if ((b & 0xc0) === 0x80) return { arg: { t: "uint", v: b & 0x3f }, next: pos + 1 };
  if ((b & 0xfc) === 0x10) { const n = (b & 0x03) + 1; const len = beUint(buf.slice(pos + 1, pos + 1 + n)); return { arg: { t: "bytes", v: buf.slice(pos + 1 + n, pos + 1 + n + len) }, next: pos + 1 + n + len }; }
  if ((b & 0xfc) === 0x0c) { const n = (b & 0x03) + 1; const len = beUint(buf.slice(pos + 1, pos + 1 + n)); return { arg: { t: "str", v: buf.slice(pos + 1 + n, pos + 1 + n + len).toString("utf8") }, next: pos + 1 + n + len }; }
  if ((b & 0xfc) === 0x08) { const n = (b & 0x03) + 1; return { arg: { t: "int", v: beUint(buf.slice(pos + 1, pos + 1 + n)) | 0 }, next: pos + 1 + n }; }
  if ((b & 0xfc) === 0x04) { const n = (b & 0x03) + 1; return { arg: { t: "int", v: signExtend(buf.slice(pos + 1, pos + 1 + n)) | 0 }, next: pos + 1 + n }; }
  if (b === 0x03) return { arg: { t: "double", v: buf.readDoubleBE(pos + 1) }, next: pos + 9 };
  if (b === 0x02) return { arg: { t: "float", v: buf.readFloatBE(pos + 1) }, next: pos + 5 };
  if (b === 0x01) return { arg: { t: "bool", v: true }, next: pos + 1 };
  if (b === 0x00) return { arg: { t: "bool", v: false }, next: pos + 1 };
  throw new Error("unknown tag 0x" + b.toString(16));
}
function decodeFrame(buf) {
  let pos = 0;
  const cnt = decodeValue(buf, pos); pos = cnt.next;
  const type = decodeValue(buf, pos); pos = type.next;
  const args = [];
  for (let i = 0; i < cnt.arg.v; i++) { const a = decodeValue(buf, pos); pos = a.next; args.push(a.arg); }
  return { type: type.arg.v, args, consumed: pos };
}

// --- 9n unwrap (bridge.ts rule: ONE key from the TOTAL arg count) -----------
const rotl32 = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;
function keyFor(count) {
  if (count === 2) return rotl32(0x9a7c5eae, 7);
  return rotl32(((((count - 2) * 0x18d) ^ 0x9a7c5f23) >>> 0), 7);
}
function ksBytes(key, len) {
  let state = key >>> 0;
  const out = new Uint8Array(len);
  for (let i = 0; i < len; i++) { state = (Math.imul(state, 0x41c64e6d) + 0x3039) >>> 0; out[i] = (state >>> 16) & 0xff; }
  return out;
}
function decryptStr(b64, n) {
  const raw = Buffer.from(b64, "base64");
  const ks = ksBytes(keyFor(n), raw.length);
  const out = Buffer.alloc(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw[i] ^ ks[i];
  return out.toString("utf8");
}
function decryptArg(arg, n) {
  if (arg.t === "str") return { t: "str", v: decryptStr(arg.v, n) };
  return arg;
}
function unwrap9n(frame) {
  if (frame.type !== "9n" || frame.args.length < 2) return frame;
  if (frame.args[0].t !== "str" || frame.args[0].v !== "2") return frame;
  const count = frame.args.length;
  return { type: decryptStr(frame.args[1].v, count), args: frame.args.slice(2).map((a) => decryptArg(a, count)) };
}

// --- drive ------------------------------------------------------------------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
function open(name) {
  return new Promise((res, rej) => {
    const ws = new WebSocket(WS_URL);
    ws.binaryType = "arraybuffer";
    const msgs = [];
    ws.onopen = () => res({ name, ws, msgs });
    ws.onerror = (e) => rej(new Error(`${name} ws error ${e.message ?? ""}`));
    ws.onmessage = (ev) => {
      try {
        const u = unwrap9n(decodeFrame(Buffer.from(ev.data)));
        msgs.push(u);
        console.log(`  <- ${name} ${u.type} (${u.args.length} args)`);
      } catch (err) {
        console.log(`  <- ${name} UNDECODED ${ev.data.byteLength}B: ${err.message}`);
      }
    };
  });
}
const send = (c, msg) => c.ws.send(frameEncode(msg));
const got = (c, type, after = 0, ms = 5000) =>
  new Promise((res, rej) => {
    const check = () => {
      const hit = c.msgs.filter((m) => m.type === type);
      if (hit.length > after) return res(hit[after]);
      return null;
    };
    const first = check();
    if (first) return;
    const t = setTimeout(() => rej(new Error(`timeout: ${type} after ${after}`)), ms);
    const iv = setInterval(() => {
      const hit = check();
      if (hit) { clearTimeout(t); clearInterval(iv); res(hit); }
    }, 50);
  });
const key = () => Array.from({ length: 32 }, () => "0123456789abcdef"[Math.floor(Math.random() * 16)]).join("");
const strArg0 = (m) => (m.args[0] && m.args[0].t === "str" ? m.args[0].v : "");

let exitCode = 1;
try {
  start(join(ROOT, "target/debug/ot-server"), ["127.0.0.1:27000"], "ot-server");
  start("node", [join(EVD, "task-4-serve.mjs"), "8790", "127.0.0.1:27000", join(ROOT, "client3d/dist")], "serve");
  await wait(800);

  // Q1: WeaponList reply shape.
  console.log("Q1: WeaponList reply");
  const c1 = await open("q1");
  const k1 = key();
  send(c1, { type: "LoginGuest", args: [{ t: "str", v: k1 }, { t: "str", v: "OTL-QA-t4" }] });
  await got(c1, "LoginOk");
  send(c1, { type: "WeaponList", args: [] });
  const wu = await got(c1, "WeaponUpdate", 0, 8000);
  const payload = strArg0(wu);
  let parsed = null;
  try { parsed = JSON.parse(payload); } catch { /* print raw */ }
  console.log(`  WeaponUpdate bytes=${payload.length} head=${payload.slice(0, 240)}`);
  if (parsed) {
    console.log(`  ok=${parsed.ok} error=${JSON.stringify(parsed.error ?? null)} weapons=${Array.isArray(parsed.weapons) ? parsed.weapons.length : "n/a"} unlocked=${parsed.unlocked} total=${parsed.total}`);
    if (Array.isArray(parsed.weapons) && parsed.weapons[0]) console.log(`  row0 keys: ${Object.keys(parsed.weapons[0]).join(",")}`);
  }

  // Q2: MatchState replay on relogin while seated.
  console.log("Q2: MatchState replay on relogin");
  send(c1, { type: "CreateRoom", args: [
    { t: "str", v: "probe room" }, { t: "str", v: "" }, { t: "bool", v: false },
    { t: "int", v: 2 }, { t: "str", v: JSON.stringify({ mode: "deathmatch", players: 2 }) },
    { t: "str", v: JSON.stringify({ id: "generated", name: "GENERATED MAP", theme: "divide" }) },
  ] });
  await got(c1, "RoomState");
  send(c1, { type: "AddAI", args: [{ t: "int", v: 0 }] });
  await wait(300);
  send(c1, { type: "SetReady", args: [{ t: "bool", v: true }] });
  await wait(300);
  send(c1, { type: "StartMatch", args: [] });
  await got(c1, "MatchState", 0, 8000);
  console.log("  match started; dropping the socket");
  c1.ws.close();
  await wait(500);

  const c2 = await open("q2");
  send(c2, { type: "LoginGuest", args: [{ t: "str", v: k1 }, { t: "str", v: "OTL-QA-t4" }] });
  await got(c2, "LoginOk", 0, 8000);
  await wait(3000);
  const replay = c2.msgs.map((m) => m.type);
  console.log(`  relogin frames: ${replay.join(", ")}`);
  console.log(`  VERDICT replay MatchState: ${replay.includes("MatchState") ? "YES — explains B1/C1" : "NO"}`);
  c2.ws.close();
  exitCode = 0;
} catch (err) {
  console.error("PROBE FAIL:", err.message);
  exitCode = 1;
} finally {
  for (const p of children) p.kill("SIGTERM");
  await wait(300);
  for (const p of children) if (p.exitCode === null) p.kill("SIGKILL");
  process.exit(exitCode);
}
