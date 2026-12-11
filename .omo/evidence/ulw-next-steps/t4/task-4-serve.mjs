// Minimal static host + WS<->TCP wire pipe for the Phase-2 lobby walk.
// Same contract as tools/wire-relay.mjs (including the PeerInfo-first-frame
// rule), but serving client3d/dist — the relay hardcodes client/dist.
// Invocation recorded in task-4-lobby-walk.log.
// Usage: node task-4-serve.mjs <listenPort> <serverHost:port> <distDir>
import { WebSocketServer } from "ws";
import net from "node:net";
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const listenPort = Number(process.argv[2] ?? 8790);
const [host, port] = (process.argv[3] ?? "127.0.0.1:27000").split(":");
const serverPort = Number(port ?? 27000);
const distDir = path.resolve(process.argv[4] ?? "client3d/dist");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    let rel = decodeURIComponent(url.pathname);
    // Production parity: the dist is built with vite base "/otl3d/" (Caddy
    // proxies /otl3d -> here, wire-relay.mjs strips the same way for /otl-v3).
    if (rel === "/otl3d" || rel.startsWith("/otl3d/")) rel = rel.slice("/otl3d".length) || "/";
    else if (rel === "/otl-v3" || rel.startsWith("/otl-v3/")) rel = rel.slice("/otl-v3".length) || "/";
    else if (rel === "/otl" || rel.startsWith("/otl/")) rel = rel.slice("/otl".length) || "/";
    // The page's socket URL derives its own prefix from location.pathname:
    // under /otl3d/ it dials /otl3d/wire, so accept the prefixed pipe too.
    if (rel === "/wire" || (rel.startsWith("/otl3d/wire"))) {
      if (req.headers.upgrade?.toLowerCase() !== "websocket") {
        res.writeHead(426, { "content-type": "text/plain" }).end("upgrade required");
      }
      return;
    }
    const target = path.join(distDir, rel.endsWith("/") || !path.extname(rel) ? "index.html" : rel);
    if (!target.startsWith(distDir)) {
      res.writeHead(403).end("forbidden");
      return;
    }
    let body;
    try {
      body = await readFile(target);
    } catch {
      body = await readFile(path.join(distDir, "index.html"));
    }
    res.writeHead(200, { "content-type": MIME[path.extname(target)] ?? "application/octet-stream" });
    res.end(body);
  } catch (err) {
    res.writeHead(500).end(String(err));
  }
});

// One bare PlayerIO frame of strings: count(int, 0x04 form) type(string,
// 0xC0 short form) values… — copied from tools/wire-relay.mjs stringFrame.
function stringFrame(type, values) {
  const str = (s) => {
    const body = Buffer.from(s, "utf8");
    if (body.length > 63) throw new Error("short-frame string too long");
    return Buffer.concat([Buffer.from([0xc0 | body.length]), body]);
  };
  const parts = [Buffer.from([0x04, values.length]), str(type)];
  for (const value of values) parts.push(str(value));
  return Buffer.concat(parts);
}

const wss = new WebSocketServer({ noServer: true });
server.on("upgrade", (req, socket, head) => {
  const p = (req.url ?? "").split("?")[0];
  if (p !== "/wire" && p !== "/otl3d/wire" && p !== "/otl-v3/wire" && p !== "/otl/wire") {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
});
wss.on("connection", (ws) => {
  const tcp = net.connect(serverPort, host);
  let tcpOpen = false;
  const pending = [];
  tcp.on("connect", () => {
    tcpOpen = true;
    tcp.write(stringFrame("PeerInfo", ["127.0.0.1"]));
    for (const buf of pending) tcp.write(buf);
    pending.length = 0;
  });
  tcp.on("data", (buf) => ws.send(buf));
  ws.on("message", (data) => {
    const buf = Buffer.from(data);
    if (!tcpOpen) pending.push(buf);
    else tcp.write(buf);
  });
  const close = () => {
    tcp.destroy();
    try {
      ws.close();
    } catch {
      /* already closing */
    }
  };
  tcp.on("close", close);
  tcp.on("error", close);
  ws.on("close", close);
});

server.listen(listenPort, "127.0.0.1", () => {
  console.log(`task-4-serve: http://127.0.0.1:${listenPort} (dist ${distDir}) + ws /wire -> ${host}:${serverPort}`);
});
