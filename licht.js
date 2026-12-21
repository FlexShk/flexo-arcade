// Ambilight: LED-Leiste unter der Couch über einen Home-Assistant-Webhook.
// Nur vom Server aus senden (CORS). Höchstens ca. 2 Aufrufe pro Sekunde,
// nur bei Änderungen, Fehler werden ignoriert. Das Spiel wartet nie darauf.
// Aktionen: start | farbe {rgb,hell,effekt} | blitz {rgb} | ende
const http = require('http');

const URL_STR = process.env.LICHT_URL || 'http://192.168.0.59/api/webhook/flexo-licht-460237611d2bb9e4';
const ABSTAND_MS = 500;
const EFFEKTE = ['None', 'Pulse', 'Strobe', 'Flicker', 'Random'];

let queue = [];
let lastFarbe = '';
let busyUntil = 0;
let timer = null;

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
const rgbOf = (a) => (Array.isArray(a) && a.length === 3 ? a.map((v) => clamp(v, 0, 255)) : [255, 255, 255]);

function clean(m) {
  if (!m || typeof m !== 'object') return null;
  if (m.aktion === 'start' || m.aktion === 'ende') return { aktion: m.aktion };
  if (m.aktion === 'blitz') return { aktion: 'blitz', rgb: rgbOf(m.rgb) };
  if (m.aktion === 'farbe') {
    return {
      aktion: 'farbe', rgb: rgbOf(m.rgb),
      hell: clamp(m.hell == null ? 150 : m.hell, 1, 255), // nie 0 = nie ausschalten
      effekt: EFFEKTE.includes(m.effekt) ? m.effekt : 'None',
    };
  }
  return null;
}

function post(body) {
  try {
    const data = JSON.stringify(body);
    const req = http.request(URL_STR, {
      method: 'POST', timeout: 2000,
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => res.resume());
    req.on('timeout', () => req.destroy());
    req.on('error', () => {});
    req.end(data);
  } catch {}
}

function pump() {
  timer = null;
  const now = Date.now();
  if (now < busyUntil) { timer = setTimeout(pump, busyUntil - now); return; }
  const m = queue.shift();
  if (!m) return;
  if (m.aktion === 'farbe') lastFarbe = JSON.stringify(m);
  post(m);
  busyUntil = now + ABSTAND_MS;
  if (queue.length) timer = setTimeout(pump, ABSTAND_MS);
}

function licht(msg) {
  if (!URL_STR) return;
  const m = clean(msg);
  if (!m) return;
  if (m.aktion === 'farbe') {
    const key = JSON.stringify(m);
    // Eine noch wartende Farbe wird ersetzt, nur der letzte Wunsch zählt
    queue = queue.filter((q) => q.aktion !== 'farbe');
    if (key === lastFarbe) return; // schon gesendet, keine Änderung
  } else if (m.aktion === 'blitz') {
    if (queue.some((q) => q.aktion === 'blitz')) return; // Blitz-Gewitter vermeiden
  } else {
    // start/ende: alles Wartende verwerfen
    queue = [];
    lastFarbe = '';
  }
  queue.push(m);
  if (!timer) pump();
}

module.exports = { licht };
