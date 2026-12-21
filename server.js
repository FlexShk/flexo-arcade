// FlexoKart – kleiner Spielserver
// Liefert die Spielseite (Fernseher) und den Handy-Controller aus
// und leitet die Eingaben der Handys per WebSocket an das Spiel weiter.
const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');
const { licht } = require('./licht');

const PORT = Number(process.env.PORT || 8080);
// Optional: feste Adresse für den QR-Code, z.B. http://192.168.0.49:8080
const PUBLIC_URL = process.env.PUBLIC_URL || '';
// HTTPS (nur im Heimnetz) – nötig, damit Handys den Neigungssensor freigeben.
// Zertifikat: selbst signiert in CERT_DIR (key.pem, cert.pem). Ohne Zertifikat nur HTTP.
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 0);
const CERT_DIR = process.env.CERT_DIR || path.join(__dirname, 'cert');
// Auto-Abschalten: nach IDLE_MINUTES ohne Rennen und ohne Handy-Eingaben wird IDLE_CMD ausgeführt
// (in der Kiosk-VM: "systemctl poweroff"). Leer = nie abschalten.
const IDLE_MINUTES = Number(process.env.IDLE_MINUTES || 20);
const IDLE_CMD = process.env.IDLE_CMD || '';
const { exec } = require('child_process');
let lastActivity = Date.now();
let gamePhase = 'lobby';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
};

const STATIC = {
  '/vendor/three.module.js': path.join(__dirname, 'node_modules/three/build/three.module.js'),
  '/vendor/three.core.js': path.join(__dirname, 'node_modules/three/build/three.core.js'),
};

function lanAddress() {
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list || []) {
      if (a.family === 'IPv4' && !a.internal) return a.address;
    }
  }
  return 'localhost';
}

function serveFile(res, file) {
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); res.end('Nicht gefunden'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}

// Eine kaputte Anfrage (z. B. "GET //") darf nie den ganzen Server mitreißen
function handler(req, res) {
  handle(req, res).catch((e) => {
    console.error('Anfrage fehlgeschlagen:', req.url, e.message);
    if (!res.headersSent) res.writeHead(400);
    res.end();
  });
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  let p = url.pathname;

  if (p === '/qr.svg') {
    const target = url.searchParams.get('u') || '';
    if (!/^https?:\/\/[^\s]{1,200}$/.test(target)) { res.writeHead(400); res.end(); return; }
    const svg = await QRCode.toString(target, { type: 'svg', margin: 1, color: { dark: '#1b1b3a', light: '#ffffff' } });
    res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    res.end(svg);
    return;
  }
  if (p === '/info') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ publicUrl: PUBLIC_URL, lan: `http://${lanAddress()}:${PORT}`, lanHost: lanAddress(), httpsPort: httpsServer ? HTTPS_PORT : 0 }));
    return;
  }
  if (STATIC[p]) return serveFile(res, STATIC[p]);
  // Three.js-Zusatzmodule (glTF-Lader, BufferGeometryUtils) aus node_modules
  if (p.startsWith('/vendor/jsm/')) {
    const base = path.join(__dirname, 'node_modules/three/examples/jsm');
    const f = path.normalize(path.join(base, p.slice('/vendor/jsm/'.length)));
    if (!f.startsWith(base + path.sep) || !f.endsWith('.js')) { res.writeHead(403); res.end(); return; }
    return serveFile(res, f);
  }
  if (p.endsWith('/')) p += 'index.html';
  if (p === '/play' || p === '/p') p = '/play.html';
  const file = path.normalize(path.join(__dirname, 'public', p));
  if (!file.startsWith(path.join(__dirname, 'public'))) { res.writeHead(403); res.end(); return; }
  serveFile(res, file);
}

const server = http.createServer(handler);
let httpsServer = null;
if (HTTPS_PORT) {
  try {
    httpsServer = https.createServer({
      key: fs.readFileSync(path.join(CERT_DIR, 'key.pem')),
      cert: fs.readFileSync(path.join(CERT_DIR, 'cert.pem')),
    }, handler);
  } catch (e) {
    console.error('HTTPS aus – kein Zertifikat gefunden:', e.message);
  }
}

// ---- WebSocket-Vermittlung -------------------------------------------
// Es gibt genau einen "display" (Fernseher), der das Spiel rechnet,
// und beliebig viele "controller" (Handys).
const wss = new WebSocketServer({ noServer: true });
for (const srv of [server, httpsServer].filter(Boolean)) {
  srv.on('upgrade', (req, socket, head) => wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req)));
}
let display = null;
const controllers = new Map(); // id -> ws
// Startwert aus der Uhrzeit: Nummern wiederholen sich so auch nach einem Server-Neustart nicht,
// und kein Handy kann mit einer alten Nummer den Platz eines anderen übernehmen.
let nextId = Math.floor(Date.now() / 1000);
let currentGame = null; // null = Startmenü

function loadGames() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'public/games/games.json'), 'utf8')); } catch { return []; }
}
// Alle Bildschirme und Handys zu einem Spiel (oder ins Menü) schicken
function switchTo(gameId) {
  const g = gameId ? loadGames().find((x) => x.id === gameId && !x.soon) : null;
  if (gameId && !g) return;
  const prev = currentGame;
  currentGame = g ? g.id : null;
  // Ambilight: Lichtzustand merken bzw. wiederherstellen
  if (currentGame && currentGame !== prev) licht({ aktion: 'start' });
  if (!currentGame && prev) licht({ aktion: 'ende' });
  lastActivity = Date.now();
  const msg = { t: 'goto', game: currentGame, display: g ? g.display : '/', controller: g ? g.controller : '/play' };
  send(display, msg);
  for (const c of controllers.values()) send(c, msg);
}
function sendCount() { send(display, { t: 'count', n: controllers.size }); }

function send(ws, msg) {
  if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
}

// Lebt die Verbindung noch? Fragt per Ping nach und wartet höchstens ms auf die Antwort.
function isAlive(ws, ms = 1500) {
  return new Promise((resolve) => {
    if (ws.readyState !== 1) { resolve(false); return; }
    const done = (alive) => { clearTimeout(timer); ws.off('pong', onPong); ws.off('close', onClose); resolve(alive); };
    const onPong = () => done(true), onClose = () => done(false);
    const timer = setTimeout(() => done(false), ms);
    ws.on('pong', onPong); ws.on('close', onClose);
    ws.ping();
  });
}

// Handy anmelden. Kommt es nach einem Abriss zurück, behält es seine Nummer (und damit seinen Spieler),
// auch wenn der Server die alte, tote Verbindung noch nicht bemerkt hat.
async function addController(ws, resumeId) {
  let id = Number.isSafeInteger(resumeId) && resumeId > 0 ? resumeId : nextId++;
  const old = controllers.get(id);
  if (old) {
    if (await isAlive(old)) id = nextId++; // z. B. duplizierter Browser-Tab: eigener Spieler
    if (ws.readyState !== 1) return;
  }
  const prev = controllers.get(id);
  if (id >= nextId) nextId = id + 1;
  ws.role = 'controller';
  ws.id = id;
  controllers.set(id, ws);
  if (prev) {
    prev.terminate();
    // Der Spieler bleibt stehen, bis das Handy sich wieder meldet. Tut es das nicht, ist er weg.
    if (prev.player) setTimeout(() => { if (!ws.player && controllers.get(id) === ws) send(display, { t: 'leave', id }); }, 3000);
  }
  send(ws, { t: 'welcome', id, displayOnline: !!display, game: currentGame });
  sendCount();
}

wss.on('connection', (ws) => {
  ws.role = null;
  ws.missed = 0;
  ws.on('pong', () => { ws.missed = 0; });
  ws.on('error', (e) => console.error('WebSocket-Fehler:', e.message)); // danach folgt immer 'close'
  ws.on('message', (raw) => {
    try { onMessage(ws, raw); } catch (e) { console.error('Nachricht verworfen:', e.message); }
  });

  function onMessage(ws, raw) {
    const msg = JSON.parse(raw);
    if (!msg || typeof msg !== 'object') return;

    if (msg.t === 'hello') {
      if (msg.role === 'display') {
        if (display && display !== ws) send(display, { t: 'replaced' });
        display = ws; ws.role = 'display';
        currentGame = msg.game || null;
        gamePhase = 'lobby'; // läuft doch etwas, meldet das Spiel seine Phase gleich danach
        sendCount();
        // bereits verbundene Handys neu anmelden
        for (const [id, c] of controllers) {
          if (c.player) send(display, { t: 'join', id, ...c.player });
        }
        // Handys sagen, dass der Fernseher (wieder) da ist
        for (const c of controllers.values()) send(c, { t: 'displayBack', game: currentGame });
      } else {
        addController(ws, msg.resumeId);
      }
      return;
    }

    if (msg.t === 'launch') { switchTo(String(msg.game || '')); return; }
    if (msg.t === 'menu') { switchTo(null); return; }

    if (ws.role === 'controller') {
      lastActivity = Date.now();
      if (msg.t === 'join') {
        ws.player = { name: String(msg.name || 'Flitzer').slice(0, 12), char: Number(msg.char) || 0 };
      }
      send(display, { ...msg, id: ws.id });
    } else if (ws.role === 'display') {
      if (msg.t === 'licht') { if (currentGame && msg.aktion !== 'start' && msg.aktion !== 'ende') licht(msg); return; }
      if (msg.t === 'phase') { gamePhase = msg.phase; lastActivity = Date.now(); return; }
      // Nachricht an ein Handy oder an alle
      if (msg.to === 'all') {
        for (const c of controllers.values()) send(c, msg);
      } else if (controllers.has(msg.to)) {
        send(controllers.get(msg.to), msg);
      }
    }
  }

  ws.on('close', () => {
    if (ws.role === 'display' && display === ws) {
      display = null;
      gamePhase = 'lobby'; // ohne Fernseher läuft kein Spiel, das die VM wach halten müsste
      for (const c of controllers.values()) send(c, { t: 'displayGone' });
    }
    if (ws.role === 'controller' && controllers.get(ws.id) === ws) {
      controllers.delete(ws.id);
      send(display, { t: 'leave', id: ws.id });
      sendCount();
    }
  });
});

// Verbindungen am Leben halten (manche WLAN-Router trennen sonst).
// Handys, die zweimal hintereinander nicht antworten, sind weg.
setInterval(() => {
  for (const ws of wss.clients) {
    if (ws.role === 'controller' && ws.missed >= 2) { ws.terminate(); continue; }
    ws.missed++;
    try { ws.ping(); } catch {}
  }
}, 10000);

if (IDLE_CMD) {
  setInterval(() => {
    const idleMin = (Date.now() - lastActivity) / 60000;
    if (gamePhase !== 'race' && gamePhase !== 'countdown' && idleMin >= IDLE_MINUTES) {
      console.log(`${IDLE_MINUTES} Minuten nichts los – schalte ab: ${IDLE_CMD}`);
      lastActivity = Date.now();
      licht({ aktion: 'ende' });
      setTimeout(() => exec(IDLE_CMD, (err) => { if (err) console.error('Abschalten fehlgeschlagen:', err.message); }), 1500);
    }
  }, Math.max(500, Math.min(30000, IDLE_MINUTES * 60000)));
}

if (httpsServer) httpsServer.listen(HTTPS_PORT, () => console.log(`HTTPS für Handys: https://${lanAddress()}:${HTTPS_PORT}/play`));
server.listen(PORT, () => {
  console.log(`FlexoKart läuft: http://${lanAddress()}:${PORT}  (Fernseher)`);
  console.log(`Handys: http://${lanAddress()}:${PORT}/play`);
});
