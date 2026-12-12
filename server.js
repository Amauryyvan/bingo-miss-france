// Serveur du bingo : sert la page et synchronise les joueurs en direct (SSE).
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ADMIN_HASH = "042acff83a2283a596e8a27695f04f15654355e631af5279a91d0ff83fb1151b";
const DATA = path.join(__dirname, "data.json");
const PUB = path.join(__dirname, "public");

let state = { players: {}, contests: {}, rulings: {}, config: {} };
try { const o = JSON.parse(fs.readFileSync(DATA, "utf8")); for (const k of Object.keys(state)) if (o[k]) state[k] = o[k]; } catch (e) {}
if (!state.config.game) {
  state.config.game = { startAt: Date.parse("2026-12-12T21:10:00+01:00"), endAt: 0, link: "", paused: false };
}
if (!state.config.game.link && process.env.RENDER_EXTERNAL_URL) state.config.game.link = process.env.RENDER_EXTERNAL_URL;

const clients = new Set();
let bTimer = null, sTimer = null;
function broadcast() {
  if (bTimer) return;
  bTimer = setTimeout(() => {
    bTimer = null;
    const msg = "data: " + JSON.stringify(state) + "\n\n";
    for (const res of clients) { try { res.write(msg); } catch (e) {} }
  }, 80);
}
function persist() {
  if (sTimer) return;
  sTimer = setTimeout(() => { sTimer = null; fs.writeFile(DATA, JSON.stringify(state), () => {}); }, 2000);
}

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".png": "image/png", ".ico": "image/x-icon" };

function handleWrite(req, res) {
  let body = "";
  req.on("data", (c) => { body += c; if (body.length > 40000) req.destroy(); });
  req.on("end", () => {
    let j; try { j = JSON.parse(body); } catch (e) { res.writeHead(400); return res.end("bad json"); }
    const m = /^(players|contests|rulings|config)\/([A-Za-z0-9_-]{1,80})$/.exec(String(j.path || ""));
    if (!m) { res.writeHead(400); return res.end("bad path"); }
    const col = m[1], id = m[2], admin = req.headers["x-admin"] === ADMIN_HASH;
    const uid = String(j.uid || "");
    if ((col === "config" || col === "rulings") && !admin) { res.writeHead(403); return res.end("admin only"); }
    if ((col === "players" || col === "contests") && !admin && id !== uid) { res.writeHead(403); return res.end("not yours"); }
    if (j.op === "delete") { delete state[col][id]; }
    else if (j.op === "set" && j.data && typeof j.data === "object" && !Array.isArray(j.data)) { state[col][id] = j.data; }
    else { res.writeHead(400); return res.end("bad op"); }
    broadcast(); persist();
    res.writeHead(200, { "content-type": "application/json" }); res.end("{}");
  });
}

http.createServer((req, res) => {
  const url = (req.url || "/").split("?")[0];
  if (url === "/events") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache, no-transform", connection: "keep-alive", "x-accel-buffering": "no" });
    res.write("retry: 2000\n\ndata: " + JSON.stringify(state) + "\n\n");
    clients.add(res);
    const hb = setInterval(() => { try { res.write(": hb\n\n"); } catch (e) {} }, 20000);
    req.on("close", () => { clearInterval(hb); clients.delete(res); });
    return;
  }
  if (url === "/api/write" && req.method === "POST") return handleWrite(req, res);
  if (url === "/healthz") { res.writeHead(200); return res.end("ok"); }
  let f = url === "/" ? "/index.html" : url;
  const full = path.normalize(path.join(PUB, f));
  if (!full.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(full, (err, buf) => {
    if (err) { res.writeHead(404); return res.end("introuvable"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(full)] || "application/octet-stream", "cache-control": "no-cache" });
    res.end(buf);
  });
}).listen(PORT, () => console.log("Bingo sur le port " + PORT));
