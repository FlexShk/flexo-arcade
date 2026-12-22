// FlexoKart – das Spiel, läuft im Browser am Fernseher.
// Rechnet das ganze Rennen; die Handys schicken nur ihre Eingaben.
// Die Strecken kommen als Datendateien aus tracks/, gebaut von engine/track.js.
import * as THREE from 'three';
import { CHARS, ITEMS } from './chars.js';
import { Track } from './engine/track.js';
import { SURF } from './engine/path.js';
import { VC_MAT, bakeGroup, kit } from './engine/bake.js';
import { Perf } from './engine/perf.js';
import { preloadModels, modelFor } from './engine/models.js';
import { Wetter } from './engine/wetter.js';
import { WETTER, wetterVon, zeitText } from './wetterliste.js';
import { TRACKS, DEFAULT_TRACK, LAPS_MIN, LAPS_MAX, LAPS_DEFAULT, loadTrackData } from './tracks/index.js';

// ---------- Einstellungen ------------------------------------------------
const MAX_KARTS = 6;             // mit Computerfahrern aufgefüllt
const MAX_HUMANS = 4;
const TOP_SPEED = 34;
const GRAVITY = 26;

// Drift: Knopf in der Kurve halten, Funken laden sich in Stufen auf, Loslassen gibt Turbo
const DRIFT_MIN_SPEED = 17;      // darunter kein Drift
const DRIFT_STAGES = [
  { t: 0.9, boost: 0.5, color: '#5dff8f' },
  { t: 1.9, boost: 0.9, color: '#ffd23f' },
  { t: 3.2, boost: 1.5, color: '#ff4f8b' },
];

// Grafik-Einstellungen (Iris 540, NUC wird schnell heiß):
// Standard: volle Auflösung (1080p am Fernseher), 30 fps, keine Kantenglättung
// ?q=eco: intern höchstens 720p (kühler)   ?q=hoch: Kantenglättung + 60 fps   ?fps=60 einzeln
// ?mess: Messmodus (auch Taste M)   ?autores=0: keine automatische Auflösung
const params = new URLSearchParams(location.search);
const HIGH = params.get('q') === 'hoch';
const ECO = params.get('q') === 'eco';
const FPS = Number(params.get('fps')) || (HIGH ? 60 : 30);
const LOBBY_FPS = 10;

// Strecke und Runden (am TV gemerkt)
let trackId = params.get('strecke') || localStorage.getItem('fk_track') || DEFAULT_TRACK;
if (!TRACKS.some((t) => t.id === trackId)) trackId = DEFAULT_TRACK;
let LAPS = Number(localStorage.getItem('fk_laps')) || LAPS_DEFAULT;
LAPS = Math.max(LAPS_MIN, Math.min(LAPS_MAX, LAPS));
// Wetter und Tageszeit (am TV gemerkt); ?wetter=regen|schnee|sonne, ?nacht=1|0
let wetterArt = wetterVon(params.get('wetter') || localStorage.getItem('fk_wetter'));
let nacht = (params.get('nacht') ?? localStorage.getItem('fk_nacht')) === '1';

// ---------- Grundgerüst ----------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: HIGH, powerPreference: 'low-power' });
const perf = new Perf(renderer, { show: params.has('mess'), auto: params.get('autores') !== '0' });
const pixelRatio = () => (ECO ? Math.min(1, 1280 / innerWidth) : 1) * perf.scale;
renderer.setPixelRatio(pixelRatio());
renderer.setSize(innerWidth, innerHeight);
renderer.setScissorTest(true);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
const wetter = new Wetter(scene);

const $ = (id) => document.getElementById(id);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Strecke laden ----------------------------------------------------
let track = null, LEN = 1;
let building = false;
async function setTrack(id) {
  building = true;
  $('lobbyTrack').textContent = 'Strecke wird gebaut …';
  await new Promise((r) => setTimeout(r, 30));   // Text erst anzeigen
  const data = await loadTrackData(id);
  if (track) { clearRace(); wetter.zuruecksetzen(); track.dispose(); }
  track = new Track(data, { scene, eco: ECO });
  wetter.anwenden(track, wetterArt.id, nacht);
  LEN = track.LEN;
  trackId = data.id;
  localStorage.setItem('fk_track', trackId);
  mmCache = null;
  perf.extra.Strecke = `${data.name}, ${(LEN / 1000).toFixed(2)} km, Bau ${track.buildTime.toFixed(0)} ms, ${track.tiles.size} Kacheln, ${track.instanceCount} Deko-Teile`;
  console.log(perf.extra.Strecke);
  building = false;
  renderLobby();
  pushStates(true);
}
function cycleTrack(dir) {
  if (building || (phase !== 'lobby' && phase !== 'results')) return;
  const i = TRACKS.findIndex((t) => t.id === trackId);
  if (phase === 'results') backToLobby();
  setTrack(TRACKS[(i + dir + TRACKS.length) % TRACKS.length].id);
}
function setLaps(n) {
  if (phase !== 'lobby' && phase !== 'results') return;
  LAPS = clamp(n, LAPS_MIN, LAPS_MAX);
  localStorage.setItem('fk_laps', LAPS);
  renderLobby(); pushStates(true);
}

function setWetter(id, nachts) {
  if (building || !track || (phase !== 'lobby' && phase !== 'results')) return;
  if (phase === 'results') backToLobby();
  wetterArt = wetterVon(id); nacht = !!nachts;
  localStorage.setItem('fk_wetter', wetterArt.id); localStorage.setItem('fk_nacht', nacht ? '1' : '0');
  wetter.anwenden(track, wetterArt.id, nacht);
  renderLobby(); pushStates(true);
}
const cycleWetter = () => setWetter(WETTER[(WETTER.indexOf(wetterArt) + 1) % WETTER.length].id, nacht);

// ---------- Kart-Modelle ----------------------------------------------------
function animalHead(c, g) {
  const k = kit(g);
  const eye = (x, y, z, r = 0.09) => k.ball(r, '#111', x, y, z, 1, 1, 1, 8);
  const ball = (r, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => k.ball(r, color, x, y, z, sx, sy, sz, 14);
  const cone = (r, h, color, x, y, z, rx = 0, rz = 0) => k.cone(r, h, color, x, y, z, 8, rx, rz);
  switch (c.animal) {
    case 'fuchs':
      ball(0.55, '#ff7a1a');
      cone(0.18, 0.45, '#ff7a1a', -0.3, 0.55, 0, 0, 0.3); cone(0.18, 0.45, '#ff7a1a', 0.3, 0.55, 0, 0, -0.3);
      cone(0.2, 0.45, '#ffffff', 0, -0.08, 0.6, Math.PI / 2);
      eye(-0.2, 0.15, 0.48); eye(0.2, 0.15, 0.48); eye(0, -0.08, 0.83, 0.06);
      break;
    case 'igel':
      ball(0.55, '#e8c39e');
      for (let i = 0; i < 18; i++) {
        const a = rand(-2.2, 2.2), b = rand(0.1, 1.4);
        cone(0.1, 0.45, '#5a3a1e', Math.sin(a) * 0.5 * Math.cos(b - 0.7), 0.15 + Math.sin(b) * 0.4, -Math.cos(a) * 0.45 - 0.05, -0.9 - b * 0.3, Math.sin(a) * 0.8);
      }
      ball(0.12, '#222', 0, -0.05, 0.58);
      eye(-0.2, 0.15, 0.47); eye(0.2, 0.15, 0.47);
      break;
    case 'pinguin':
      ball(0.55, '#1e2333');
      ball(0.42, '#ffffff', 0, -0.05, 0.2, 1, 0.9, 0.9);
      cone(0.12, 0.35, '#ffa41b', 0, -0.05, 0.68, Math.PI / 2);
      eye(-0.17, 0.12, 0.55); eye(0.17, 0.12, 0.55);
      break;
    case 'frosch':
      ball(0.55, '#3ccf4e', 0, 0, 0, 1.25, 0.8, 1);
      for (const x of [-0.3, 0.3]) { ball(0.2, '#ffffff', x, 0.42, 0.15); eye(x, 0.45, 0.33, 0.08); }
      k.torus(0.28, 0.035, '#a8123a', 0, -0.05, 0.47, 0, Math.PI).rotation.z = Math.PI;
      break;
    case 'hase':
      ball(0.55, '#ffffff');
      ball(0.22, '#ffffff', -0.2, 0.85, -0.05, 0.6, 2.0, 0.45); ball(0.22, '#ffffff', 0.2, 0.85, -0.05, 0.6, 2.0, 0.45);
      ball(0.13, '#ffb3d1', -0.2, 0.85, 0.03, 0.4, 1.6, 0.2); ball(0.13, '#ffb3d1', 0.2, 0.85, 0.03, 0.4, 1.6, 0.2);
      ball(0.08, '#ff6fb5', 0, -0.02, 0.55);
      eye(-0.2, 0.15, 0.47); eye(0.2, 0.15, 0.47);
      break;
    case 'baer':
      ball(0.55, '#8b5a2b');
      ball(0.18, '#8b5a2b', -0.38, 0.42, 0); ball(0.18, '#8b5a2b', 0.38, 0.42, 0);
      ball(0.22, '#e8c39e', 0, -0.12, 0.45, 1, 0.8, 0.8);
      ball(0.08, '#222', 0, -0.05, 0.63);
      eye(-0.2, 0.15, 0.47); eye(0.2, 0.15, 0.47);
      break;
  }
}

// Karosserie + Fahrer werden zu EINER Geometrie gebacken (spart Zeichenaufrufe), pro Figur einmal.
const bodyGeoCache = new Map();
let wheelGeo = null;
function kartBodyGeo(charIdx) {
  if (bodyGeoCache.has(charIdx)) return bodyGeoCache.get(charIdx);
  const c = CHARS[charIdx];
  const g = new THREE.Group(), k = kit(g);
  k.box(2.0, 0.5, 3.0, c.kart, 0, 0.6, 0);
  k.box(1.4, 0.45, 1.2, c.kart, 0, 0.6, 1.8);
  k.box(2.3, 0.25, 0.5, c.accent, 0, 0.5, 2.35);       // Stoßstange vorne
  k.box(0.9, 0.7, 0.9, '#222', 0, 1.0, -0.6);          // Sitz
  k.box(2.2, 0.15, 0.6, c.accent, 0, 1.5, -1.5);       // Spoiler
  k.box(0.15, 0.6, 0.15, '#333', -0.7, 1.15, -1.5); k.box(0.15, 0.6, 0.15, '#333', 0.7, 1.15, -1.5);
  k.torus(0.28, 0.06, '#333', 0, 1.15, 0.45, -0.6);    // Lenkrad
  k.ball(0.5, c.kart, 0, 1.45, -0.4, 1, 1.1, 0.9, 14); // Fahrer
  const head = new THREE.Group(); head.position.set(0, 2.25, -0.3); g.add(head);
  animalHead(c, head);
  const geo = bakeGroup(g);
  bodyGeoCache.set(charIdx, geo);
  return geo;
}
function kartWheelGeo() {
  if (wheelGeo) return wheelGeo;
  const g = new THREE.Group(), k = kit(g);
  k.cyl(0.5, 0.5, 0.45, '#1e1e24', 0, 0, 0, 14, 0, Math.PI / 2);
  k.cyl(0.22, 0.22, 0.47, '#d8d8d8', 0, 0, 0, 10, 0, Math.PI / 2);
  wheelGeo = bakeGroup(g);
  return wheelGeo;
}
const shadowGeo = new THREE.CircleGeometry(1.9, 20).rotateX(-Math.PI / 2);
const shadowMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false });
const flameGeo = new THREE.ConeGeometry(0.35, 1.6, 10).rotateX(-Math.PI / 2);
const flameMat = new THREE.MeshBasicMaterial({ color: '#ffb020' });
const bubbleGeo = new THREE.SphereGeometry(2.4, 20, 14);
const bubbleMat = new THREE.MeshLambertMaterial({ color: '#9be7ff', transparent: true, opacity: 0.3, depthWrite: false });

// Drift-Funken: ein Büschel Splitter je Hinterrad, eine Geometrie für alle, Farbe je Ladestufe
const sparkGeo = (() => {
  const v = [];
  for (let i = 0; i < 12; i++) {
    const x = rand(-0.5, 0.5), y = rand(0, 0.9), z = -rand(0, 1.8), r = rand(0.07, 0.16);
    v.push(x - r, y, z, x + r, y, z, x, y + r, z - r * 3, x, y - r, z, x, y + r, z, x, y, z - r * 3);
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
})();
const sparkMats = ['#e8e8f0', ...DRIFT_STAGES.map((s) => s.color)].map((color) => new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));

function makeKart(charIdx) {
  const c = CHARS[charIdx];
  const g = new THREE.Group(); g.rotation.order = 'YXZ';
  const tilt = new THREE.Group(); g.add(tilt);
  let body, wheels = [];
  const glb = modelFor(c);
  if (glb) {
    body = glb.root; wheels = glb.wheels;
  } else {
    body = new THREE.Mesh(kartBodyGeo(charIdx), VC_MAT);
    for (const [x, z, front] of [[-1.15, 1.25, 1], [1.15, 1.25, 1], [-1.2, -1.1, 0], [1.2, -1.1, 0]]) {
      const holder = new THREE.Group(); holder.position.set(x, 0.5, z);
      const w = new THREE.Mesh(kartWheelGeo(), VC_MAT);
      holder.add(w); tilt.add(holder);
      wheels.push({ holder, w, front });
    }
  }
  tilt.add(body);
  const shadow = new THREE.Mesh(shadowGeo, shadowMat); shadow.position.y = 0.1; shadow.scale.set(1, 1, 1.4);
  g.add(shadow);
  const flame = new THREE.Mesh(flameGeo, flameMat); flame.position.set(0, 0.7, -2.2); flame.visible = false;
  tilt.add(flame);
  const bubble = new THREE.Mesh(bubbleGeo, bubbleMat); bubble.position.y = 1.2; bubble.visible = false;
  tilt.add(bubble);
  const sparks = [-1.2, 1.2].map((x) => {
    const m = new THREE.Mesh(sparkGeo, sparkMats[0]); m.position.set(x, 0.1, -1.6); m.visible = false;
    tilt.add(m);
    return m;
  });
  scene.add(g);
  return { group: g, tilt, body, wheels, flame, bubble, shadow, sparks };
}

// ---------- Gegenstände (vom Fahrer gelegt/geworfen) ----------------------------
const puddles = [];   // Schleimpfützen
const balls = [];     // Kicherkugeln
const slimeGeo = new THREE.CircleGeometry(1.6, 16).rotateX(-Math.PI / 2);
const slimeMat = new THREE.MeshLambertMaterial({ color: '#7cff4f', emissive: '#2a8f10', emissiveIntensity: 0.3 });
const ballGeo = new THREE.SphereGeometry(0.7, 14, 10);
const ballMat = new THREE.MeshLambertMaterial({ color: '#d4ff3a', emissive: '#8fbf00', emissiveIntensity: 0.4 });

// ---------- Ton (kleine Pieptöne) -------------------------------------------
let actx = null;
function beep(freq = 440, dur = 0.12, type = 'square', vol = 0.08) {
  try {
    actx = actx || new AudioContext();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch {}
}
addEventListener('pointerdown', () => beep(1, 0.01, 'sine', 0.0001));

// ---------- Spielzustand ----------------------------------------------------
const players = new Map(); // id -> { id, name, char, input }
let karts = [];
let phase = 'lobby';
let phaseTime = 0;
let raceTime = 0;
let worldTime = 0;
let firstHumanFinish = null;
let views = [];
const hostId = () => { const first = players.keys().next(); return first.done ? null : first.value; };

// ---------- Netzwerk ----------------------------------------------------
let ws;
function connect() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${proto}://${location.host}`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'kart' })); ws.send(JSON.stringify({ t: 'phase', phase })); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
function toMenu() { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'menu' })); }
// Ambilight (LED-Leiste): Server leitet an Home Assistant weiter, gedrosselt
function licht(m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'licht', ...m })); }
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const TRACK_LICHT = { 'sonnenwiesen-ring': [60, 200, 80], rebhuhnwegstrasse: [255, 140, 40] };
const trackLicht = () => TRACK_LICHT[trackId] || [80, 180, 255];
let lichtLeader = null, lichtLastLap = false;
function sendTo(to, msg) { if (ws && ws.readyState === 1 && typeof to === 'number') ws.send(JSON.stringify({ ...msg, to })); }

function onMsg(m) {
  if (m.t === 'join') {
    const old = players.get(m.id);
    players.set(m.id, { id: m.id, name: m.name, char: clamp(m.char | 0, 0, CHARS.length - 1), input: old ? old.input : { s: 0, g: 0, b: 0 } });
    renderLobby();
    beep(660, 0.1); beep(990, 0.12);
    pushStates(true);
  } else if (m.t === 'leave' || m.t === 'leaveLobby') {
    players.delete(m.id);
    renderLobby(); pushStates(true);
  } else if (m.t === 'in') {
    const p = players.get(m.id);
    if (p) p.input = { s: clamp(+m.s || 0, -1, 1), g: m.g ? 1 : 0, b: m.b ? 1 : 0, d: m.d ? 1 : 0 };
  } else if (m.t === 'item') {
    const k = karts.find((k) => k.pid === m.id);
    if (k && phase === 'race') useItem(k);
  } else if (m.t === 'goto') {
    location.href = m.display;
  } else if (m.t === 'start') {
    if (players.has(m.id) && (phase === 'lobby' || phase === 'results')) startRace();
  } else if (m.t === 'setup') {
    // Strecke/Runden: nur das Handy des ersten Spielers darf wählen
    if (m.id !== hostId()) return;
    if (m.track && m.track !== trackId && TRACKS.some((t) => t.id === m.track) && !building && (phase === 'lobby' || phase === 'results')) { if (phase === 'results') backToLobby(); setTrack(m.track); }
    if (m.laps) setLaps(Number(m.laps));
    if (m.wetter !== undefined || m.nacht !== undefined) setWetter(m.wetter ?? wetterArt.id, m.nacht ?? nacht);
  }
}

// Tastatur zum Testen am Fernseher: K = Tastaturspieler, Pfeile, Umschalt = Drift, Leertaste, Enter
// T / Shift+T = Strecke wechseln, + / − = Runden, M = Messmodus
// W = Wetter, N = Tag/Nacht
const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyK' && !players.has('kb')) {
    players.set('kb', { id: 'kb', name: 'Tastatur', char: players.size % CHARS.length, input: { s: 0, g: 0, b: 0 } });
    renderLobby();
  }
  if (e.code === 'KeyM') perf.toggle();
  if (e.code === 'KeyW') cycleWetter();
  if (e.code === 'KeyN') setWetter(wetterArt.id, !nacht);
  if (e.code === 'KeyT') cycleTrack(e.shiftKey ? -1 : 1);
  if (e.code === 'Equal' || e.code === 'NumpadAdd' || e.code === 'BracketRight') setLaps(LAPS + 1);
  if (e.code === 'Minus' || e.code === 'NumpadSubtract' || e.code === 'Slash') setLaps(LAPS - 1);
  if (e.code === 'Enter' && players.size && (phase === 'lobby' || phase === 'results')) startRace();
  if (e.code === 'Escape' && phase !== 'race' && phase !== 'countdown') toMenu();
  if (e.code === 'Space') { const k = karts.find((k) => k.pid === 'kb'); if (k && phase === 'race') useItem(k); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });

// Gamepads (USB/Bluetooth): A = beitreten/Gas, B = Bremse, X/Y/RB = Gegenstand, LB = Drift, Start = Rennen starten
// in der Lobby: Steuerkreuz links/rechts = Strecke, hoch/runter = Runden
// und X = Wetter, Y = Tag/Nacht
const padPrev = {};
function pollGamepads() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of pads) {
    if (!gp) continue;
    const id = 'gp' + gp.index;
    const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const prev = padPrev[id] || {};
    const now = { a: btn(0), item: btn(2) || btn(3) || btn(5), x: btn(2), y: btn(3), start: btn(9), sel: btn(8), up: btn(12), down: btn(13), left: btn(14), right: btn(15) };
    const lobbyish = phase !== 'race' && phase !== 'countdown';
    if (now.sel && !prev.sel && lobbyish) toMenu();
    if (!players.has(id) && now.a && !prev.a && lobbyish) {
      const used = new Set([...players.values()].map((p) => p.char));
      const ch = CHARS.findIndex((_, i) => !used.has(i));
      players.set(id, { id, name: 'Pad ' + (gp.index + 1), char: ch < 0 ? 0 : ch, input: { s: 0, g: 0, b: 0 } });
      renderLobby(); beep(660, 0.1);
    }
    const p = players.get(id);
    if (p) {
      let s = Math.abs(gp.axes[0] || 0) > 0.2 ? gp.axes[0] : 0;
      if (now.left) s = -1; if (now.right) s = 1;
      p.input = { s: clamp(s, -1, 1), g: btn(0) || btn(7) ? 1 : 0, b: btn(1) || btn(6) ? 1 : 0, d: btn(4) ? 1 : 0 };
      if (now.item && !prev.item) { const k = karts.find((k) => k.pid === id); if (k && phase === 'race') useItem(k); }
      if (now.start && !prev.start && (phase === 'lobby' || phase === 'results')) startRace();
      if (lobbyish && id === hostId()) {
        if (now.left && !prev.left) cycleTrack(-1);
        if (now.right && !prev.right) cycleTrack(1);
        if (now.up && !prev.up) setLaps(LAPS + 1);
        if (now.down && !prev.down) setLaps(LAPS - 1);
        if (now.x && !prev.x) cycleWetter();
        if (now.y && !prev.y) setWetter(wetterArt.id, !nacht);
      }
    }
    padPrev[id] = now;
  }
}

// ---------- Lobby --------------------------------------------------------
async function setupQR() {
  let base = location.origin;
  try {
    const info = await (await fetch('/info')).json();
    const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
    const host = local ? info.lanHost : location.hostname;
    if (info.publicUrl) base = info.publicUrl;
    else if (info.httpsPort) base = `https://${host}:${info.httpsPort}`; // HTTPS: Neigungssensor am Handy
    else if (local) base = info.lan;
  } catch {}
  const url = base.replace(/\/$/, '') + '/play';
  $('qr').src = '/qr.svg?u=' + encodeURIComponent(url);
  $('url').textContent = url.replace(/^http:\/\//, '');
}
function renderLobby() {
  const box = $('players');
  box.innerHTML = '';
  const list = [...players.values()];
  for (let i = 0; i < MAX_HUMANS; i++) {
    const p = list[i];
    const d = document.createElement('div');
    d.className = 'pl' + (p ? '' : ' emptyslot');
    if (p) {
      d.style.borderLeftColor = CHARS[p.char].kart;
      const e = document.createElement('span'); e.className = 'e'; e.textContent = CHARS[p.char].emoji;
      d.append(e, p.name);
    } else {
      d.textContent = `Platz ${i + 1} frei`;
    }
    box.append(d);
  }
  if (list.length > MAX_HUMANS) {
    const d = document.createElement('div'); d.className = 'pl'; d.textContent = `+${list.length - MAX_HUMANS} schauen zu`; box.append(d);
  }
  if (!building) {
    const t = TRACKS.find((x) => x.id === trackId);
    $('lobbyTrack').textContent = `${t.emoji} ${t.name}`;
    $('lobbyTrackInfo').textContent = `${(track ? LEN / 1000 : t.km).toFixed(1).replace('.', ',')} km · ${t.level}`;
  }
  $('lobbyLaps').textContent = `${LAPS} ${LAPS === 1 ? 'Runde' : 'Runden'}`;
  $('lobbyWetter').textContent = `${wetterArt.emoji} ${wetterArt.name}   ${zeitText(nacht)}`;
  const host = players.get(hostId());
  $('lobbySetupHint').textContent = host ? `Strecke, Runden und Wetter wählt ${host.name} am Handy` : 'Strecke: T   Runden: + / −   Wetter: W   Nacht: N';
}

// ---------- Rennen -------------------------------------------------------
function clearRace() {
  for (const k of karts) scene.remove(k.model.group);
  for (const p of puddles) scene.remove(p.mesh);
  for (const b of balls) scene.remove(b.mesh);
  karts = []; puddles.length = 0; balls.length = 0;
  if (track) for (const b of track.itemBoxes) b.cooldown = 0;
}

function startRace() {
  if (building || !track) return;
  clearRace();
  const humans = [...players.values()].slice(0, MAX_HUMANS);
  const used = new Set(humans.map((h) => h.char));
  const cpuChars = CHARS.map((_, i) => i).filter((i) => !used.has(i));
  const entries = humans.map((h) => ({ human: true, pid: h.id, name: h.name, char: h.char }));
  let c = 0;
  while (entries.length < MAX_KARTS) {
    const ch = cpuChars.length ? cpuChars[c % cpuChars.length] : c % CHARS.length;
    entries.push({ human: false, pid: null, name: CHARS[ch].name, char: ch });
    c++;
  }
  // Menschen starten hinten, damit sie aufholen können
  entries.sort((a, b) => (a.human === b.human ? 0 : a.human ? 1 : -1));
  const m = track.main;
  entries.forEach((e, i) => {
    const row = Math.floor(i / 2), side = i % 2 ? 1 : -1;
    const s = LEN - 8 - row * 6.5;
    const i0 = m.idxAt(s);
    const pos = track.point(s, side * Math.min(3.6, m.W[i0] / 4));
    const k = {
      ...e, pos: new THREE.Vector3(pos.x, 0, pos.z), y: pos.y, vy: 0, air: false, path: 0, idx: i0, ps: s, s, lat: 0, lap: 0, prevS: s,
      h: m.heading(i0), speed: 0, steer: 0, pitch: 0, roll: 0,
      item: null, itemTimer: 0, boost: 0, spin: 0, shield: 0, bonkT: 0, draft: 0,
      drift: 0, driftT: 0, driftStage: 0, slip: 0, hopT: 0,
      finished: false, finishTime: 0, place: i + 1, zone: -1, zoneT: 0,
      cpuSkill: rand(0.86, 0.96), cpuLane: rand(-4, 4), cpuLaneT: rand(2, 5),
      mh: m.heading(i0), wheelRot: 0, camPos: null, camH: 0, camY: pos.y, model: makeKart(e.char),
    };
    k.camH = k.h;
    track.locate(k);
    wetter.kartAusstatten(k.model);
    karts.push(k);
  });
  karts.forEach((k) => { k.prevS = k.s; });
  setupViews();
  setPhase('countdown');
  $('lobby').style.display = 'none';
  $('results').style.display = 'none';
  raceTime = 0; firstHumanFinish = null;
}

function setPhase(p) {
  phase = p; phaseTime = 0;
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'phase', phase: p }));
  pushStates(true);
}

function rollItem(k) {
  const n = karts.length, r = n > 1 ? (k.place - 1) / (n - 1) : 0.5;
  const w = { turbo: 1 + 3 * r, ball: 0.5 + 2 * r, slime: 2 - 1.5 * r, bubble: 1.5 - r };
  let total = 0; for (const v of Object.values(w)) total += v;
  let x = Math.random() * total;
  for (const [key, v] of Object.entries(w)) { x -= v; if (x <= 0) return key; }
  return 'turbo';
}

// Fahrtrichtung: auf trockener Straße genau die Blickrichtung, bei Nässe und Schnee zieht sie verzögert nach
const fahrt = new THREE.Vector3();
function fahrtrichtung(k, dt) {
  if (wetterArt.haft === Infinity) k.mh = k.h;
  else if (!k.air) k.mh += angDiff(k.mh, k.h) * (1 - Math.exp(-wetterArt.haft * dt));
  return fahrt.set(Math.sin(k.mh), 0, Math.cos(k.mh));
}
function forward(k) { return new THREE.Vector3(Math.sin(k.h), 0, Math.cos(k.h)); }

function useItem(k) {
  if (!k.item || k.finished) return;
  const it = k.item; k.item = null;
  if (it === 'turbo') { k.boost = 1.6; if (k.human) beep(880, 0.2, 'sawtooth'); }
  else if (it === 'bubble') { k.shield = 8; }
  else if (it === 'slime') {
    const p = k.pos.clone().addScaledVector(forward(k), -3.2);
    const mesh = new THREE.Mesh(slimeGeo, slimeMat); mesh.position.set(p.x, k.y + 0.1, p.z);
    scene.add(mesh);
    puddles.push({ pos: p, mesh, life: 45, owner: k, safe: 0.6 });
  } else if (it === 'ball') {
    const mesh = new THREE.Mesh(ballGeo, ballMat); scene.add(mesh);
    const b = { s: k.s + 3, lat: k.path ? 0 : k.lat, owner: k, life: 5, safe: 0.4, mesh, pos: new THREE.Vector3(), target: null };
    // Ziel: der nächste Fahrer vor dem Werfer
    let best = null, bd = Infinity;
    for (const o of karts) if (o !== k && !o.finished) {
      const d = progress(o) - progress(k);
      if (d > 0 && d < bd) { bd = d; best = o; }
    }
    b.target = best;
    balls.push(b);
  }
  pushStates();
}

function hit(k) {
  if (k.finished) return;
  if (k.shield > 0) { k.shield = 0; if (k.human) sendTo(k.pid, { t: 'buzz', ms: 60 }); return; }
  k.spin = 1.2; k.speed *= 0.3; k.boost = 0; endDrift(k, false);
  if (k.place === 1 && phase === 'race') licht({ aktion: 'blitz', rgb: [255, 230, 120] });
  if (k.human) { sendTo(k.pid, { t: 'buzz', ms: 300 }); beep(180, 0.3, 'sawtooth'); }
}
// Effekte, die die Strecke auslöst (Schranke, Rebhuhn, Traktor-Windschatten)
const trackFx = {
  get laps() { return LAPS; },
  bonk(k, strength) {
    if (k.bonkT > 0) return;
    k.bonkT = 0.6;
    if (k.human) { sendTo(k.pid, { t: 'buzz', ms: 80 + strength * 120 }); beep(260, 0.12, 'triangle'); }
  },
  draft(k) { k.boost = Math.max(k.boost, 0.6); if (k.human) beep(700, 0.12, 'sawtooth', 0.04); },
};

const progress = (k) => (k.finished ? 1e9 - k.finishTime : k.lap * LEN + (k.s > LEN * 0.7 && k.lap === 0 ? k.s - LEN : k.s));

function cpuInput(k, dt) {
  const m = track.main;
  k.cpuLaneT -= dt;
  const half = m.W[k.idx] / 2;
  if (k.cpuLaneT < 0) { k.cpuLaneT = rand(2, 5); k.cpuLane = rand(-0.6, 0.6); }
  let lane = k.cpuLane * half;
  let gas = 1, brake = 0;
  const hz = !k.path && track.hazardAhead(k, 50);
  if (hz && hz.type === 'stop' && hz.ds < 34) { gas = 0; if (k.speed > 3) brake = 1; }
  if (hz && hz.type === 'avoid') lane = hz.lat > 0 ? hz.lat - 6 : hz.lat + 6;
  lane = clamp(lane, -half + 1.5, half - 1.5);
  const p = track.paths[k.path || 0];
  const look = k.path ? p.point(k.ps + 12 + k.speed * 0.3, 0) : track.point(k.s + 14 + k.speed * 0.3, lane);
  const want = Math.atan2(look.x - k.pos.x, look.z - k.pos.z);
  const d = angDiff(k.h, want);
  // vorausliegende Kurve -> etwas langsamer
  const i2 = m.idxAt(k.s + 25);
  const bend = Math.abs(angDiff(m.heading(m.idxAt(k.s)), m.heading(i2)));
  // Gummiband: wer weit hinter den Menschen liegt, wird schneller und umgekehrt
  let band = 1;
  const humans = karts.filter((o) => o.human);
  if (humans.length) {
    const best = Math.max(...humans.map(progress));
    band = clamp(1 + (best - progress(k)) / 400, 0.9, 1.12);
  }
  k.cpuMax = k.cpuSkill * band;
  if (k.item) { k.itemTimer -= dt; if (k.itemTimer <= 0) useItem(k); }
  if (bend > 0.9 && k.speed > TOP_SPEED * 0.7) gas = 0;
  return { s: clamp(-d * 2.2, -1, 1), g: gas, b: brake };
}

function humanInput(k) {
  if (k.pid === 'kb') {
    return { s: (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), g: keys.ArrowUp ? 1 : 0, b: keys.ArrowDown ? 1 : 0, d: keys.ShiftLeft || keys.ShiftRight ? 1 : 0 };
  }
  const p = players.get(k.pid);
  return p ? p.input : { s: 0, g: 0, b: 0 };
}

// Drift beenden; mit Belohnung gibt es je nach Ladestufe Turbo
function endDrift(k, reward) {
  const stage = reward ? DRIFT_STAGES[k.driftStage - 1] : null;
  k.drift = 0; k.driftT = 0; k.driftStage = 0;
  if (!stage) return;
  k.boost = Math.max(k.boost, stage.boost);
  if (k.human) { sendTo(k.pid, { t: 'buzz', ms: 60 }); beep(780, 0.2, 'sawtooth', 0.06); }
}
function updateDrift(k, inp, dt) {
  k.hopT = Math.max(0, k.hopT - dt);
  if (!k.drift) {
    // Knopf gehalten und eingelenkt: kleiner Hüpfer, ab dann ist die Richtung fest
    if (inp.d && !inp.b && !k.air && k.spin <= 0 && k.speed > DRIFT_MIN_SPEED && Math.abs(inp.s) > 0.25) {
      k.drift = Math.sign(inp.s); k.hopT = 0.25;
      if (k.human) beep(320, 0.08, 'triangle', 0.05);
    }
  } else if (!inp.d) endDrift(k, true);
  else if (inp.b || k.speed < DRIFT_MIN_SPEED * 0.7) endDrift(k, false);
  else if (!k.air) {
    // stark in die Kurve gelenkt lädt schneller als nach außen gehalten
    k.driftT += dt * (0.8 + 0.4 * k.drift * k.steer);
    const next = DRIFT_STAGES[k.driftStage];
    if (next && k.driftT >= next.t) {
      k.driftStage++;
      if (k.human) { sendTo(k.pid, { t: 'buzz', ms: 25 }); beep(520 + k.driftStage * 180, 0.1, 'triangle', 0.06); }
    }
  }
  // Schräglage des Karts, nur fürs Auge; gefahren wird entlang k.h
  const want = k.drift ? k.drift * (0.42 + 0.14 * k.drift * k.steer) : 0;
  k.slip = lerp(k.slip, want, 1 - Math.exp(-9 * dt));
}

function updateKart(k, dt) {
  let inp = k.human ? humanInput(k) : cpuInput(k, dt);
  if (k.finished) inp = k.human ? { s: cpuInput(k, dt).s, g: 0.6, b: 0 } : inp;
  if (inp.d && !inp.b) inp = { ...inp, g: 1 };   // Drift-Knopf gibt selbst Gas, ein Daumen reicht
  k.steer = lerp(k.steer, inp.s, 1 - Math.exp(-8 * dt));
  updateDrift(k, inp, dt);
  k.boost = Math.max(0, k.boost - dt);
  k.shield = Math.max(0, k.shield - dt);
  k.bonkT = Math.max(0, k.bonkT - dt);

  const gr = track.ground(k);
  const surf = gr.surf;
  if (k.spin > 0) {
    k.spin -= dt;
    k.speed *= Math.pow(0.15, dt);
  } else if (!k.air) {
    let max = TOP_SPEED * (k.human ? 1 : k.cpuMax || 0.9);
    if (surf === SURF.grass && k.boost <= 0) max *= 0.5;
    if (surf === SURF.sand) max *= 0.88;
    if (k.boost > 0) { max *= 1.45; k.speed = Math.max(k.speed, max * 0.95); }
    if (inp.b) k.speed -= (k.speed > 0 ? 45 : 14) * wetterArt.bremse * dt;
    else if (inp.g) k.speed += (k.speed < 0 ? 40 : 24 * inp.g) * wetterArt.gas * dt;
    else k.speed -= Math.sign(k.speed) * Math.min(Math.abs(k.speed), 9 * dt);
    // bergauf langsamer, bergab schneller
    k.speed -= Math.sin(k.pitch) * 14 * dt;
    if (k.speed > max) k.speed = Math.max(max, k.speed - 35 * dt);
    k.speed = Math.max(k.speed, -10);
    const grip = clamp(k.speed / 8, -1, 1) * (surf === SURF.sand ? 0.8 : 1);
    if (k.drift) {
      // im Drift zieht das Kart von selbst in die Kurve; Lenken macht sie enger oder weiter
      const t = k.drift * k.steer;
      k.h -= k.drift * (1.05 + (t > 0 ? 0.85 : 0.75) * t) * grip * dt;
    } else k.h -= k.steer * 2.1 * grip * dt * (1 - 0.3 * clamp(k.speed / TOP_SPEED, 0, 1));
  } else {
    k.h -= k.steer * 0.6 * dt;   // in der Luft nur ein bisschen lenken
  }
  k.pos.addScaledVector(fahrtrichtung(k, dt), k.speed * dt);
  track.locate(k);
  if (track.collide(k)) k.speed *= Math.pow(0.4, dt);

  // Höhe: Boden folgen, über Kuppen und Rampen abheben
  const g2 = track.ground(k);
  const gy = g2.y;
  if (k.air) {
    k.vy -= GRAVITY * dt; k.y += k.vy * dt;
    if (gy !== null && k.y <= gy) {
      if (k.vy < -9 && k.human) { sendTo(k.pid, { t: 'buzz', ms: 50 }); }
      // dem Gefälle weiter folgen, sonst hüpft das Kart bergab bei jeder Landung gleich wieder los
      k.y = gy; k.vy = gr.y !== null ? clamp((gy - gr.y) / dt, -30, 0) : 0; k.air = false;
    }
  } else if (gy === null || gy < k.y - 0.02 && (gy - k.y) / dt < k.vy - GRAVITY * dt) {
    k.air = true; k.vy -= GRAVITY * dt; k.y += k.vy * dt;   // Boden fällt schneller weg als die Schwerkraft zieht
  } else {
    k.vy = clamp((gy - k.y) / dt, -30, 30); k.y = gy;
  }
  // ins Wasser gefallen -> zurücksetzen
  const water = track.waterAt(k.pos.x, k.pos.z);
  if (k.y < water - 0.8 || k.y < -40) {
    track.respawn(k, 4);
    k.spin = 0.5; k.camPos = null; endDrift(k, false);
    if (k.human) { sendTo(k.pid, { t: 'buzz', ms: 200 }); beep(300, 0.2, 'sine'); beep(200, 0.3, 'sine'); }
    k.mh = k.h;
  }
  // Neigung des Karts aus dem Höhenprofil (Steigung und Querneigung)
  const p = track.paths[k.path || 0];
  const a = p.wrap(k.idx - 2), b = p.wrap(k.idx + 2);
  const along = Math.cos(angDiff(k.h, p.heading(k.idx)));
  const slope = ((p.Y[b] - p.Y[a]) / (4 * p.SEG)) * along;
  const wantPitch = k.air ? clamp(k.vy / Math.max(10, Math.abs(k.speed)), -0.5, 0.5) : Math.atan(slope);
  const wantRoll = k.air ? 0 : -Math.atan(p.BANK[k.idx]) * along;
  k.pitch = lerp(k.pitch, wantPitch, 1 - Math.exp(-10 * dt));
  k.roll = lerp(k.roll, wantRoll, 1 - Math.exp(-10 * dt));

  // Zone (für die Anzeige)
  {
    const z = track.paths[k.path || 0].ZONE[k.idx];
    if (z !== k.zone) { if (k.zone >= 0 || raceTime < 0.1) k.zoneT = 2.6; k.zone = z; }
  }
  k.zoneT = Math.max(0, k.zoneT - dt);

  // Runden zählen
  if (k.prevS > LEN * 0.75 && k.s < LEN * 0.25) {
    k.lap++;
    if (k.lap > LAPS && !k.finished) {
      k.finished = true; k.finishTime = raceTime;
      if (k.human) { beep(523, 0.15); setTimeout(() => beep(784, 0.3), 150); if (firstHumanFinish === null) firstHumanFinish = raceTime; }
      pushStates();
    } else if (k.human && k.lap === LAPS) beep(1046, 0.25, 'triangle');
  } else if (k.prevS < LEN * 0.25 && k.s > LEN * 0.75) {
    k.lap--;
  }
  k.prevS = k.s;

  // Gegenstände einsammeln
  for (const b of track.itemBoxes) {
    if (b.cooldown > 0) continue;
    if ((k.pos.x - b.pos.x) ** 2 + (k.pos.z - b.pos.z) ** 2 < 2.6 ** 2 && Math.abs(k.y - b.pos.y) < 3) {
      b.cooldown = 3;
      if (!k.item) {
        k.item = rollItem(k); k.itemTimer = rand(1, 4);
        if (k.human) { beep(1200, 0.08); sendTo(k.pid, { t: 'buzz', ms: 40 }); }
        pushStates();
      }
    }
  }
  for (const pad of track.boostPads) {
    if ((k.pos.x - pad.pos.x) ** 2 + (k.pos.z - pad.pos.z) ** 2 < 3 ** 2 && k.boost < 0.7 && !k.air) {
      k.boost = 0.9; if (k.human) beep(700, 0.15, 'sawtooth', 0.05);
    }
  }
  for (let i = puddles.length - 1; i >= 0; i--) {
    const pd = puddles[i];
    if (pd.owner === k && pd.safe > 0) continue;
    if ((k.pos.x - pd.pos.x) ** 2 + (k.pos.z - pd.pos.z) ** 2 < 2.2 ** 2 && !k.air) {
      hit(k); scene.remove(pd.mesh); puddles.splice(i, 1);
    }
  }
}

function updateModel(k, dt) {
  const m = k.model;
  m.group.position.set(k.pos.x, k.y, k.pos.z);
  m.group.rotation.y = k.h - k.slip + (k.spin > 0 ? (1.2 - k.spin) * 12 : 0);
  m.tilt.position.y = Math.sin(k.hopT / 0.25 * Math.PI) * 0.45;
  m.tilt.rotation.x = -k.pitch;
  m.tilt.rotation.z = k.roll - k.steer * 0.08 * clamp(k.speed / TOP_SPEED, 0, 1);
  m.body.position.y = k.air ? 0 : Math.abs(Math.sin(raceTime * 18 + k.char)) * 0.04 * clamp(k.speed / 10, 0, 1);
  // Schatten bleibt am Boden
  const gy = track.ground(k).y;
  m.shadow.visible = gy !== null;
  if (gy !== null) { m.shadow.position.y = gy - k.y + 0.1; const f = clamp(1 - (k.y - gy) / 12, 0.4, 1); m.shadow.scale.set(f, 1, 1.4 * f); }
  k.wheelRot += k.speed * dt / 0.5;
  for (const w of m.wheels) {
    w.w.rotation.x = k.wheelRot;
    if (w.front) w.holder.rotation.y = -k.steer * 0.45 + k.slip * 0.8;
  }
  m.flame.visible = k.boost > 0;
  if (k.boost > 0) m.flame.scale.set(1, 0.8 + Math.random() * 0.6, 1);
  for (const s of m.sparks) {
    s.visible = k.drift !== 0 && !k.air && k.hopT <= 0;
    if (!s.visible) continue;
    s.material = sparkMats[k.driftStage];
    s.rotation.y = k.slip + rand(-0.3, 0.3);
    s.scale.set(Math.random() < 0.5 ? -1 : 1, rand(0.5, 1), rand(0.6, 1)).multiplyScalar(0.7 + 0.25 * k.driftStage);
  }
  m.bubble.visible = k.shield > 0 && (k.shield > 1.5 || Math.floor(k.shield * 8) % 2 === 0);
  wetter.kartBewegen(k);
}

function updateWorld(dt) {
  for (const b of track.itemBoxes) if (b.cooldown > 0) b.cooldown -= dt;
  for (let i = puddles.length - 1; i >= 0; i--) {
    const p = puddles[i]; p.life -= dt; p.safe -= dt;
    if (p.life <= 0) { scene.remove(p.mesh); puddles.splice(i, 1); }
  }
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    b.life -= dt; b.safe -= dt;
    b.s += 62 * dt;
    const half = track.main.W[track.main.idxAt(b.s)] / 2;
    if (b.target) b.lat = lerp(b.lat, clamp(b.target.path ? 0 : b.target.lat, -half - 1, half + 1), 1 - Math.exp(-3 * dt));
    b.pos.copy(track.point(b.s, b.lat));
    b.mesh.position.set(b.pos.x, b.pos.y + 0.8 + Math.abs(Math.sin(b.life * 10)) * 0.8, b.pos.z);
    let done = b.life <= 0;
    for (const k of karts) {
      if (k === b.owner && b.safe > 0) continue;
      if ((k.pos.x - b.pos.x) ** 2 + (k.pos.z - b.pos.z) ** 2 < 2.4 ** 2 && Math.abs(k.y - b.pos.y) < 3) { hit(k); done = true; break; }
    }
    if (done) { scene.remove(b.mesh); balls.splice(i, 1); }
  }
  // Karts schubsen sich
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) {
    const a = karts[i], b = karts[j];
    const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d2 = dx * dx + dz * dz;
    if (d2 < 2.4 * 2.4 && d2 > 0.0001 && Math.abs(a.y - b.y) < 2) {
      const d = Math.sqrt(d2), push = (2.4 - d) / 2;
      a.pos.x -= dx / d * push; a.pos.z -= dz / d * push;
      b.pos.x += dx / d * push; b.pos.z += dz / d * push;
    }
  }
}

function rankKarts() {
  const sorted = [...karts].sort((a, b) => progress(b) - progress(a));
  sorted.forEach((k, i) => { k.place = i + 1; });
}

// Zustand an die Handys schicken (nur bei Änderungen)
function pushStates(force = false) {
  const host = hostId();
  for (const p of players.values()) {
    const k = karts.find((k) => k.pid === p.id);
    const st = { t: 'state', phase, item: k ? k.item : null, place: k ? k.place : 0, lap: k ? clamp(k.lap, 1, LAPS) : 0, laps: LAPS, finished: k ? k.finished : false, drift: k ? k.driftStage : 0, track: trackId, host: p.id === host, building };
    if (phase === 'race' || phase === 'countdown') { if (!k) st.phase = 'lobby'; }
    st.wetter = wetterArt.id; st.nacht = nacht;
    const key = JSON.stringify(st);
    if (force || p.lastState !== key) { p.lastState = key; sendTo(p.id, st); }
  }
}

// ---------- Ansichten (geteilter Bildschirm) --------------------------------
function setupViews() {
  const hud = $('hudLayer'); hud.innerHTML = '';
  views = karts.filter((k) => k.human).map((k) => {
    const cam = new THREE.PerspectiveCamera(70, 1, 0.5, 450);
    const el = document.createElement('div'); el.className = 'vhud shadowtxt';
    el.innerHTML = '<div class="lap"></div><div class="item empty"></div><div class="name"></div><div class="place"></div><div class="zone"></div><div class="big"></div>';
    hud.append(el);
    return { k, cam, el, last: '' };
  });
  layoutViews();
}
function layoutViews() {
  const W = innerWidth, H = innerHeight, n = views.length;
  const hud = $('hudLayer');
  hud.querySelectorAll('.divider').forEach((d) => d.remove());
  const rects = n <= 1 ? [[0, 0, W, H]]
    : n === 2 ? [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]]
    : [[0, 0, W / 2, H / 2], [W / 2, 0, W / 2, H / 2], [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2]];
  views.forEach((v, i) => {
    const [x, y, w, h] = rects[i];
    v.rect = { x, y, w, h };
    v.cam.aspect = w / h; v.cam.updateProjectionMatrix();
    Object.assign(v.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  });
  if (n >= 2) {
    const add = (s) => { const d = document.createElement('div'); d.className = 'divider'; Object.assign(d.style, s); hud.append(d); };
    add({ left: W / 2 - 3 + 'px', top: 0, width: '6px', height: H + 'px' });
    if (n >= 3) add({ left: 0, top: H / 2 - 3 + 'px', width: W + 'px', height: '6px' });
  }
  // Minikarte
  const mm = $('minimap');
  const size = n === 3 ? Math.min(W / 2, H / 2) * 0.9 : Math.min(W, H) * (n === 4 ? 0.22 : 0.26);
  mm.width = mm.height = Math.round(size * Math.min(devicePixelRatio, 2));
  mmCache = null;
  Object.assign(mm.style, { width: size + 'px', height: size + 'px' });
  if (n === 3) Object.assign(mm.style, { left: W * 0.75 - size / 2 + 'px', top: H * 0.75 - size / 2 + 'px' });
  else if (n === 4) Object.assign(mm.style, { left: W / 2 - size / 2 + 'px', top: H / 2 - size / 2 + 'px' });
  else Object.assign(mm.style, { left: W / 2 - size / 2 + 'px', top: H - size - 10 + 'px' });
  if (n === 2) Object.assign(mm.style, { top: '10px' });
}
function applyPixelRatio() { renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); }
addEventListener('resize', () => { applyPixelRatio(); layoutViews(); lobbyCam.aspect = innerWidth / innerHeight; lobbyCam.updateProjectionMatrix(); });

// Minikarte: Strecke einmal in ein Hintergrundbild zeichnen, dann nur noch die Punkte
let mmCache = null;
function drawMinimap() {
  const c = $('minimap'), g = c.getContext('2d');
  if (!mmCache) {
    const lines = track.mapLines();
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const l of lines) for (const [x, z] of l.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const pad = 0.1 * c.width, sc = (c.width - 2 * pad) / Math.max(x1 - x0, z1 - z0);
    const ox = (c.width - (x1 - x0) * sc) / 2, oz = (c.height - (z1 - z0) * sc) / 2;
    const X = (x) => ox + (x - x0) * sc, Z = (z) => oz + (z - z0) * sc;
    const bg = document.createElement('canvas'); bg.width = c.width; bg.height = c.height;
    const b = bg.getContext('2d'); b.lineJoin = 'round'; b.lineCap = 'round';
    for (const l of lines) {
      b.beginPath(); l.pts.forEach(([x, z], i) => (i ? b.lineTo(X(x), Z(z)) : b.moveTo(X(x), Z(z)))); if (l.closed) b.closePath();
      b.setLineDash(l.main ? [] : [c.width * 0.02, c.width * 0.015]);
      b.strokeStyle = 'rgba(27,27,58,.75)'; b.lineWidth = c.width * (l.main ? 0.07 : 0.035); b.stroke();
      b.strokeStyle = l.main ? '#e8e8f0' : '#ffd23f'; b.lineWidth = c.width * (l.main ? 0.035 : 0.016); b.stroke();
    }
    b.setLineDash([]);
    const m = track.main;
    b.fillStyle = '#111'; b.save(); b.translate(X(m.X[0]), Z(m.Z[0])); b.rotate(-m.heading(0)); b.fillRect(-c.width * 0.035, -2, c.width * 0.07, 4); b.restore();
    mmCache = { bg, X, Z };
  }
  const { bg, X, Z } = mmCache;
  g.clearRect(0, 0, c.width, c.height);
  g.drawImage(bg, 0, 0);
  for (const k of [...karts].sort((a, b) => a.human - b.human)) {
    g.beginPath(); g.arc(X(k.pos.x), Z(k.pos.z), c.width * (k.human ? 0.04 : 0.028), 0, Math.PI * 2);
    g.fillStyle = CHARS[k.char].kart; g.fill();
    g.lineWidth = c.width * 0.012; g.strokeStyle = k.human ? '#fff' : '#1b1b3a'; g.stroke();
  }
}

// ---------- Hauptschleife -------------------------------------------------
const lobbyCam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 2, 6000);
let lobbyAngle = 0;
let last = performance.now();
let paused = false;

function step(dt) {
  phaseTime += dt;
  worldTime += dt;
  const msg = $('msg');
  if (phase === 'countdown') {
    const n = 3 - Math.floor(phaseTime);
    const prev = 3 - Math.floor(phaseTime - dt);
    if (n !== prev || phaseTime === dt) {
      if (n > 0) beep(440, 0.15); else beep(880, 0.4);
      if (n === 3) { licht({ aktion: 'farbe', rgb: [255, 0, 0], hell: 160, effekt: 'None' }); lichtLeader = null; lichtLastLap = false; }
      if (n === 1) licht({ aktion: 'farbe', rgb: [255, 200, 0], hell: 170, effekt: 'None' });
      if (n === 0) { licht({ aktion: 'blitz', rgb: [0, 255, 0] }); licht({ aktion: 'farbe', rgb: trackLicht(), hell: 150, effekt: 'None' }); }
    }
    msg.textContent = n > 0 ? n : 'LOS!';
    if (phaseTime >= 3) setPhase('race');
  } else if (phase === 'race') {
    raceTime += dt;
    msg.textContent = phaseTime < 1 ? 'LOS!' : '';
    for (const k of karts) updateKart(k, dt);
    updateWorld(dt);
    rankKarts();
    pushStates();
    const lead = karts.find((k) => k.place === 1);
    if (lead && phaseTime > 4 && !lead.finished) {
      const last = lead.lap === LAPS;
      if (lead !== lichtLeader || last !== lichtLastLap) {
        lichtLeader = lead; lichtLastLap = last;
        licht({ aktion: 'farbe', rgb: hexRgb(CHARS[lead.char].kart), hell: last ? 190 : 150, effekt: last ? 'Pulse' : 'None' });
      }
    }
    const humans = karts.filter((k) => k.human);
    const allDone = humans.length && humans.every((k) => k.finished);
    if (allDone && raceTime - firstHumanFinish > 2.5 || (firstHumanFinish !== null && raceTime - firstHumanFinish > 30)) showResults();
  } else if (phase === 'results') {
    if (phaseTime > 25) backToLobby();
  }
  if (track) track.update(dt, worldTime, phase === 'race' ? karts : [], trackFx);
  if (phase === 'countdown') for (const k of karts) { track.locate(k); }
  for (const k of karts) updateModel(k, dt);
}

function showResults() {
  setPhase('results');
  const win = karts.find((k) => k.place === 1);
  if (win) {
    const rgb = hexRgb(CHARS[win.char].kart);
    licht({ aktion: 'farbe', rgb, hell: 200, effekt: 'Strobe' });
    setTimeout(() => { if (phase === 'results') licht({ aktion: 'farbe', rgb, hell: 180, effekt: 'Pulse' }); }, 1000);
  }
  $('msg').textContent = '';
  const rows = $('resultRows'); rows.innerHTML = '';
  [...karts].sort((a, b) => a.place - b.place).forEach((k) => {
    const r = document.createElement('div'); r.className = 'row';
    const p = document.createElement('span'); p.className = 'p'; p.textContent = k.place + '.';
    const e = document.createElement('span'); e.textContent = CHARS[k.char].emoji;
    const n = document.createElement('span'); n.textContent = k.name + (k.human ? '' : ' (CPU)');
    n.style.color = k.human ? '#fff' : '#aab';
    const t = document.createElement('span'); t.className = 't';
    t.textContent = k.finished ? fmtTime(k.finishTime) : '–';
    r.append(p, e, n, t); rows.append(r);
  });
  $('resultTitle').textContent = `Ergebnis · ${track.data.name} · ${LAPS} ${LAPS === 1 ? 'Runde' : 'Runden'}`;
  $('resultHint').textContent = '„Nochmal!“ auf dem Handy oder Enter drücken';
  $('results').style.display = 'flex';
}
function backToLobby() {
  clearRace(); views = []; $('hudLayer').innerHTML = '';
  $('results').style.display = 'none';
  $('lobby').style.display = 'flex';
  setPhase('lobby');
  licht({ aktion: 'farbe', rgb: trackLicht(), hell: 120, effekt: 'None' });
  renderLobby();
}
const fmtTime = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

function updateHud() {
  for (const v of views) {
    const k = v.k;
    const big = phase === 'race' && k.finished ? `ZIEL! ${k.place}.` : '';
    const zone = k.zoneT > 0 && track.zones[k.zone] ? track.zones[k.zone].name : '';
    const key = `${k.place}|${k.lap}|${k.item}|${big}|${zone}`;
    if (key === v.last) continue;
    v.last = key;
    v.el.querySelector('.place').textContent = k.place + '.';
    v.el.querySelector('.lap').textContent = `Runde ${clamp(k.lap, 1, LAPS)}/${LAPS}`;
    v.el.querySelector('.name').textContent = `${CHARS[k.char].emoji} ${k.name}`;
    const it = v.el.querySelector('.item');
    it.textContent = k.item ? ITEMS[k.item].emoji : '';
    it.classList.toggle('empty', !k.item);
    v.el.querySelector('.zone').textContent = zone;
    v.el.querySelector('.big').textContent = big;
  }
}

const camF = new THREE.Vector3();
function render(dt) {
  const W = innerWidth, H = innerHeight;
  if (!track) return;
  const env = track.data.env || {};
  if (phase === 'lobby' || !views.length) {
    lobbyAngle += dt * 0.05;
    const c = track.center, r = Math.max(260, track.radius * 1.15);
    lobbyCam.position.set(c.x + Math.cos(lobbyAngle) * r, r * 0.55, c.z + Math.sin(lobbyAngle) * r);
    lobbyCam.lookAt(c.x, 0, c.z);
    scene.fog.near = r * 1.2; scene.fog.far = r * 4;
    track.cull(lobbyCam, 6000, 0.6);
    renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H);
    wetter.vorBild(lobbyCam, null, worldTime, H * renderer.getPixelRatio(), false);
    renderer.render(scene, lobbyCam);
    perf.view();
    $('minimap').style.display = 'none';
    return;
  }
  // Sichtweite: bei 3–4 Spielern kürzer und weniger Kleinkram
  const many = views.length >= 3;
  const far = (env.fogFar ?? 430) * (many ? 0.78 : 1) * wetter.sicht;
  scene.fog.near = (env.fogNear ?? 150) * (many ? 0.75 : 1) * wetter.sicht; scene.fog.far = far;
  if (views.length === 3) { renderer.setScissor(W / 2, 0, W / 2, H / 2); renderer.setClearColor('#1b1b3a'); renderer.clear(); }
  for (const v of views) {
    const k = v.k;
    if (k.spin <= 0) v.k.camH += angDiff(k.camH, k.h) * (1 - Math.exp(-6 * dt));
    camF.set(Math.sin(k.camH), 0, Math.cos(k.camH));
    const want = k.pos.clone().addScaledVector(camF, -7.5 - k.speed * 0.04);
    k.camY = lerp(k.camY, k.y, 1 - Math.exp(-(k.air ? 3 : 10) * dt));
    want.y = k.camY + 3.6;
    // Kamera nicht unter den Boden
    const ground = track.terrainY(want.x, want.z);
    want.y = Math.max(want.y, ground + 1.2);
    if (!k.camPos) k.camPos = want.clone();
    k.camPos.lerp(want, 1 - Math.exp(-8 * dt));
    v.cam.position.copy(k.camPos);
    v.cam.fov = 70 + (k.boost > 0 ? 8 : 0);
    v.cam.far = far + 20;
    v.cam.updateProjectionMatrix();
    v.cam.lookAt(k.pos.x + camF.x * 5, k.camY + 1.5, k.pos.z + camF.z * 5);
    track.cull(v.cam, far, many ? 0.7 : 1);
    const r = v.rect;
    const y = H - r.y - r.h; // WebGL zählt von unten
    renderer.setViewport(r.x, y, r.w, r.h); renderer.setScissor(r.x, y, r.w, r.h);
    wetter.vorBild(v.cam, k, worldTime, r.h * renderer.getPixelRatio(), many);
    renderer.render(scene, v.cam);
    perf.view();
  }
  $('minimap').style.display = 'block';
  drawMinimap();
  updateHud();
}

function loop(now) {
  if (!params.has('noloop')) requestAnimationFrame(loop);
  const fps = phase === 'lobby' ? LOBBY_FPS : FPS;
  if (now - last < 1000 / fps - 2) return; // Bilder sparen = weniger Hitze
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (paused || !track) return;
  perf.begin(now);
  pollGamepads();
  // Physik in kleinen Schritten, damit 30 fps genauso fahren wie 60
  const n = Math.ceil(dt / (1 / 60));
  for (let i = 0; i < n; i++) step(dt / n);
  track.updateItemBoxes(worldTime);
  render(dt);
  const racing = phase === 'race' || phase === 'countdown';
  perf.auto = racing && params.get('autores') !== '0';
  if (perf.end(1000 / fps) !== null) applyPixelRatio();
}

// Zum Testen von außen
window.fk = { cpuInput, players, get karts() { return karts; }, get track() { return track; }, startRace, step, render, onMsg, setTrack, setLaps, setWetter, wetter, perf, renderer, scene, setPaused: (p) => (paused = p), get phase() { return phase; } };

renderLobby();
setupQR();
connect();
await preloadModels(CHARS);
await setTrack(trackId);
requestAnimationFrame(loop);
