// Flexo Inselhüpfer – Party-Brettspiel am Fernseher, Handys als Würfel und Controller
import { CHARS } from '../kart/chars.js';
import { MINIS } from './minis.js';
import { buildBoard, renderBoardLayer, slotOffset, TYPES } from './board.js';
import { W, H, clamp, lerp, easeOut, rndInt, pick, shuffle, text, emoji, panel, token, die, sea, rr, placesFrom } from './gfx.js';

const $ = (id) => document.getElementById(id);
const MAX_PLAYERS = 4;
const REWARDS = [10, 6, 3, 1];
const params = new URLSearchParams(location.search);
const QUALITY = params.get('q') === 'eco' ? 720 / 1080 : 1;

// ---------- Canvas ----------------------------------------------------------
const canvas = $('c');
const g = canvas.getContext('2d');
function resize() {
  canvas.width = Math.round(innerWidth * QUALITY);
  canvas.height = Math.round(innerHeight * QUALITY);
}
addEventListener('resize', resize);
resize();

// ---------- Zustand -----------------------------------------------------------
const lobby = new Map();      // Handy-ID -> { id, name, char }
let players = [];             // Spieler im laufenden Spiel (Menschen + CPU)
let mode = 'lobby';           // lobby | board | mini | final
let runId = 0;                // erhöht sich bei Abbruch → laufende Abläufe enden
let overlay = null;           // Banner, Minispiel-Intro, Ergebnisse …
let mini = null, miniRunning = false;
let lastMini = null;
const lastUi = new Map();
const fields = buildBoard();
const boardLayer = renderBoardLayer(fields);
const B = { star: 11, round: 0, rounds: 0, current: null, dice: null, popups: [], choosing: null };
let miniBag = [];

// ---------- Netzwerk ----------------------------------------------------------
let ws;
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'insel' })); setPhase(mode === 'lobby' ? 'lobby' : 'play'); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
function raw(msg) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); }
function setPhase(phase) { raw({ t: 'phase', phase }); }
// Ambilight (LED-Leiste), Server drosselt und leitet an Home Assistant weiter
function licht(m) { raw({ t: 'licht', ...m }); }
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const MINI_LICHT = [[255, 60, 160], [255, 180, 0], [120, 60, 255], [0, 220, 120], [255, 90, 30], [255, 120, 0], [0, 170, 255]];
let lichtLetzte = false;
function toMenu() { raw({ t: 'menu' }); }
function sendTo(id, msg) { if (id != null && id !== 'kb') raw({ ...msg, to: id }); }
function uiId(id, u) { lastUi.set(id, u); sendTo(id, { t: 'ui', ...u }); }
function ui(p, u) { if (p.pid != null) uiId(p.pid, u); }
function uiAll(u) { for (const id of lobby.keys()) uiId(id, u); }
function buzz(p, ms = 150) { if (p.pid != null && !p.cpu) sendTo(p.pid, { t: 'buzz', ms }); }
const lobbyUi = () => ({ mode: 'lobby', minis: MINIS.map(({ id, name, emoji }) => ({ id, name, emoji })), last: lastMini });

function onMsg(m) {
  if (m.t === 'join') {
    const char = clamp(m.char | 0, 0, CHARS.length - 1);
    lobby.set(m.id, { id: m.id, name: m.name, char });
    const p = players.find((x) => x.pid === m.id);
    if (mode === 'lobby') { uiId(m.id, lobbyUi()); renderLobby(); }
    else if (p) { p.cpu = false; p.name = m.name; ui(p, lastUi.get(m.id) || { mode: 'msg', emoji: '🏝️', title: 'Weiter geht\'s!', text: 'Schau auf den Fernseher.' }); }
    else uiId(m.id, { mode: 'msg', emoji: '⏳', title: 'Gleich bist du dabei', text: 'Gerade läuft ein Spiel. Beim nächsten Mal spielst du mit!' });
  } else if (m.t === 'leave' || m.t === 'leaveLobby') {
    lobby.delete(m.id);
    const p = players.find((x) => x.pid === m.id);
    if (p) p.cpu = true; // CPU übernimmt, bis das Handy wieder da ist
    if (mode === 'lobby') renderLobby();
    else if (players.every((x) => x.cpu) && lobby.size === 0) setTimeout(() => { if (players.every((x) => x.cpu) && lobby.size === 0) toLobby(); }, 15000);
  } else if (m.t === 'act') {
    onAct(m.id, m);
  } else if (m.t === 'goto') {
    location.href = m.display;
  }
}

function onAct(id, m) {
  if (m.a === 'start' && mode === 'lobby' && lobby.has(id)) {
    if (m.game === 'board') runBoard(clamp(m.rounds | 0 || 8, 3, 20));
    else { const def = MINIS.find((x) => x.id === m.mini); if (def) runSingle(def); }
    return;
  }
  const p = players.find((x) => x.pid === id);
  if (mini && miniRunning && p) mini.input(p, m);
  for (const w of waiters.slice()) if ((w.p === null ? !!p : w.p === p) && w.a === m.a) w.res(m);
}

// ---------- Abläufe (async) -----------------------------------------------------
class Cancel extends Error {}
const sleep = (ms, run) => new Promise((res, rej) => setTimeout(() => (run === runId ? res() : rej(new Cancel())), ms));
function waitFor(cond, ms, run) {
  return new Promise((res, rej) => {
    const t0 = performance.now();
    const iv = setInterval(() => {
      if (run !== runId) { clearInterval(iv); rej(new Cancel()); }
      else if (cond() || performance.now() - t0 > ms) { clearInterval(iv); res(); }
    }, 50);
  });
}
let waiters = [];
// Wartet auf eine Aktion eines Spielers (p = null: irgendein Mensch). Ergebnis null = Zeit um / CPU übernimmt.
function waitAct(p, a, ms, run) {
  return new Promise((res, rej) => {
    const w = { p, a, res: (m) => { done(); res(m); } };
    const timer = setTimeout(() => { done(); run === runId ? res(null) : rej(new Cancel()); }, ms);
    const iv = setInterval(() => {
      if (run !== runId) { done(); rej(new Cancel()); }
      else if (p && p.cpu) { done(); res(null); }
    }, 200);
    function done() { clearTimeout(timer); clearInterval(iv); waiters = waiters.filter((x) => x !== w); }
    waiters.push(w);
  });
}

function setupPlayers() {
  const humans = [...lobby.values()].slice(0, MAX_PLAYERS);
  const used = new Set(humans.map((h) => h.char));
  const mk = (slot, pid, cpu, name, char) => ({ slot, pid, cpu, isCpu: cpu, name, char, emoji: CHARS[char].emoji, color: CHARS[char].kart,
    shells: 5, field: 0, trail: [], anim: null });
  players = humans.map((h, i) => mk(i, h.id, false, h.name, h.char));
  const free = shuffle(CHARS.map((_, i) => i).filter((i) => !used.has(i)));
  while (players.length < MAX_PLAYERS) { const c = free.length ? free.shift() : players.length % CHARS.length; players.push(mk(players.length, null, true, CHARS[c].name, c)); }
  // gleiche Figur doppelt? Dann zweite Farbe etwas anders
  players.forEach((p, i) => { if (players.slice(0, i).some((o) => o.color === p.color)) p.color = ['#ffd23f', '#00c2c7', '#ff5e5e', '#b0ff57'][i]; });
}

function toLobby() {
  runId++;
  mode = 'lobby'; overlay = null; mini = null; miniRunning = false; players = [];
  B.current = null; B.dice = null; B.choosing = null; B.popups = [];
  waiters = [];
  $('lobby').style.display = 'flex';
  renderLobby();
  uiAll(lobbyUi());
  setPhase('lobby');
}

function startRun(newMode) {
  const run = ++runId;
  mode = newMode;
  $('lobby').style.display = 'none';
  setupPlayers();
  setPhase('play');
  lichtLetzte = false;
  licht({ aktion: 'farbe', rgb: [0, 200, 200], hell: 150, effekt: 'None' });
  return run;
}

async function runSingle(def) {
  const run = startRun('mini');
  lastMini = def.id;
  try {
    await playMini(def, run, false);
    toLobby();
  } catch (e) { if (!(e instanceof Cancel)) { console.error(e); toLobby(); } }
}

async function runBoard(rounds) {
  const run = startRun('board');
  Object.assign(B, { round: 0, rounds, current: null, dice: null, popups: [], choosing: null, star: pick([11, 13, 17, 19, 23]) });
  miniBag = [];
  try {
    for (const p of players) ui(p, { mode: 'msg', emoji: '🏝️', title: 'Inselhüpfer!', text: 'Sammle die meisten Muscheln. Du würfelst, wenn du dran bist.' });
    await showBanner('🏝️', 'Flexo Inselhüpfer', `${rounds} Runden – wer sammelt die meisten Muscheln?`, 3200, run);
    for (let r = 1; r <= rounds; r++) {
      B.round = r;
      lichtLetzte = r === rounds && rounds > 1;
      await showBanner('🌊', r === rounds ? 'Letzte Runde!' : `Runde ${r} von ${rounds}`, '', 1700, run);
      for (const p of players) await takeTurn(p, run);
      B.current = null;
      if (!miniBag.length) miniBag = shuffle(MINIS);
      mode = 'mini';
      await playMini(miniBag.pop(), run, true);
      mode = 'board';
    }
    await finale(run);
  } catch (e) { if (!(e instanceof Cancel)) { console.error(e); toLobby(); } }
}

async function showBanner(em, title, sub, ms, run) {
  overlay = { kind: 'banner', emoji: em, title, sub, t0: performance.now() };
  await sleep(ms, run);
  overlay = null;
}

// ---------- Brettspiel-Zug ------------------------------------------------------
async function takeTurn(p, run) {
  B.current = p;
  licht({ aktion: 'farbe', rgb: hexRgb(p.color), hell: lichtLetzte ? 180 : 150, effekt: lichtLetzte ? 'Pulse' : 'None' });
  for (const o of players) if (o !== p) ui(o, { mode: 'msg', emoji: p.emoji, title: `${p.name} ist dran`, text: 'Schau auf den Fernseher.' });
  B.dice = { p, spin: true, value: rndInt(1, 6), left: null };
  if (!p.cpu) {
    ui(p, { mode: 'roll', title: 'Du bist dran!', text: 'Schüttel das Handy oder tippe auf den Würfel.' });
    buzz(p, 200);
    await waitAct(p, 'roll', 25000, run);
  } else await sleep(1300, run);
  const n = rndInt(1, 6);
  await sleep(600, run);
  B.dice.spin = false; B.dice.value = n;
  ui(p, { mode: 'msg', emoji: '🎲', title: `Du hast eine ${n}!`, text: 'Schau auf den Fernseher.' });
  await sleep(1000, run);
  B.dice.left = n;
  await moveSteps(p, n, run, false);
  B.dice = null;
  await sleep(250, run);
  await landEffect(p, run);
  await sleep(400, run);
}

async function hop(p, to, run) {
  p.anim = { from: p.field, to, t0: performance.now(), dur: 330 };
  await sleep(340, run);
  p.field = to; p.anim = null;
}

async function moveSteps(p, n, run, forced) {
  for (let s = 0; s < n; s++) {
    const f = fields[p.field];
    let to = f.next[0];
    if (f.next.length > 1 && !forced) to = f.next[await chooseBranch(p, f, run)];
    await hop(p, to, run);
    p.trail.push(f.id);
    if (B.dice) B.dice.left = n - s - 1;
    if (B.star === to) await collectStar(p, run);
  }
}

async function chooseBranch(p, f, run) {
  B.choosing = { p, f };
  let i;
  if (p.cpu) { await sleep(1200, run); i = Math.random() < 0.55 ? 1 : 0; }
  else {
    ui(p, { mode: 'choose', title: 'Welcher Weg?', options: f.choice });
    buzz(p);
    const m = await waitAct(p, 'choose', 20000, run);
    i = m ? clamp(m.i | 0, 0, f.next.length - 1) : 0;
    ui(p, { mode: 'msg', emoji: f.choice[i].emoji, title: f.choice[i].label, text: 'Los geht\'s!' });
  }
  B.choosing = null;
  return i;
}

function fieldPos(id) { return fields[id]; }
function popup(p, txt, color = '#ffd23f') {
  const pos = tokenPos(p);
  B.popups.push({ x: pos.x, y: pos.y - 60, txt, color, t0: performance.now() });
}
function addShells(p, d) {
  const before = p.shells;
  p.shells = Math.max(0, p.shells + d);
  const real = p.shells - before;
  popup(p, `${real >= 0 ? '+' : '−'}${Math.abs(real)} 🐚`, real >= 0 ? '#7dffa0' : '#ff7a7a');
  return real;
}

async function collectStar(p, run) {
  addShells(p, 10);
  buzz(p, 300);
  licht({ aktion: 'blitz', rgb: hexRgb(p.color) });
  const opts = fields.filter((f) => f.type === 'muschel' && f.id !== B.star && Math.abs(f.id - p.field) > 4);
  B.star = null;
  await showBanner('🌟', `${p.name} findet die Sternmuschel!`, '+10 Muscheln – die nächste taucht woanders auf …', 1900, run);
  B.star = pick(opts).id;
}

const EVENTS = [
  { e: '📜', t: 'Flaschenpost!', s: 'Darin steckt ein Muschel-Gutschein: +5', run: (p) => addShells(p, 5) },
  { e: '🦜', t: 'Ein Papagei bringt Geschenke', s: '+3 Muscheln', run: (p) => addShells(p, 3) },
  { e: '🥥', t: 'Bonk! Eine Kokosnuss!', s: 'Vor Schreck fallen 2 Muscheln ins Meer', run: (p) => addShells(p, -2) },
  { e: '💨', t: 'Rückenwind!', s: 'Du segelst 2 Felder weiter', move: 2 },
  { e: '🗺️', t: 'Schatzkarte!', s: 'Jeder gibt dir 1 Muschel', run: (p) => { for (const o of players) if (o !== p && o.shells > 0) { addShells(o, -1); addShells(p, 1); } } },
  { e: '🌧️', t: 'Muschelregen!', s: 'Alle bekommen 2 Muscheln', run: () => { for (const o of players) addShells(o, 2); } },
];

async function landEffect(p, run) {
  const f = fields[p.field];
  if (f.type === 'muschel' || f.type === 'start') { addShells(p, 3); await sleep(900, run); }
  else if (f.type === 'falle') { addShells(p, -3); buzz(p, 400); await showBanner('🦀', 'Zwick! Eine Krabbe!', `${p.name} verliert Muscheln`, 1500, run); }
  else if (f.type === 'glueck') {
    const ev = pick(EVENTS);
    if (ev.run) ev.run(p);
    await showBanner(ev.e, ev.t, ev.s, 2000, run);
    if (ev.move) await moveSteps(p, ev.move, run, true);
  } else if (f.type === 'delfin') {
    await showBanner('🐬', 'Ein Delfin!', 'Er trägt dich 3 Felder weiter', 1400, run);
    await moveSteps(p, 3, run, true);
  } else if (f.type === 'strudel') {
    await showBanner('🌀', 'Strudel!', '3 Felder zurück', 1400, run);
    for (let k = 0; k < 3 && p.trail.length; k++) await hop(p, p.trail.pop(), run);
  }
}

// ---------- Minispiel -----------------------------------------------------------
async function playMini(def, run, rewards) {
  const api = { players, sendUi: (p, u) => ui(p, u), buzz, blitz: (rgb) => licht({ aktion: 'blitz', rgb }) };
  mini = def.create(api); miniRunning = false;
  overlay = { kind: 'intro', def, t0: performance.now() };
  for (const p of players) ui(p, { mode: 'msg', emoji: def.emoji, title: def.name, text: def.howto });
  const mi = Math.max(0, MINIS.indexOf(def));
  licht({ aktion: 'farbe', rgb: MINI_LICHT[mi % MINI_LICHT.length], hell: 150, effekt: 'None' });
  await sleep(5500, run);
  licht({ aktion: 'farbe', rgb: [255, 0, 0], hell: 160, effekt: 'None' });
  setTimeout(() => licht({ aktion: 'farbe', rgb: [255, 200, 0], hell: 170, effekt: 'None' }), 2000);
  overlay = { kind: 'count', t0: performance.now() };
  for (const p of players) ui(p, { mode: 'msg', emoji: '⏳', title: 'Achtung …', text: 'Gleich geht\'s los!' });
  await sleep(3000, run);
  overlay = null;
  licht({ aktion: 'blitz', rgb: [0, 255, 0] });
  licht({ aktion: 'farbe', rgb: MINI_LICHT[mi % MINI_LICHT.length], hell: 150, effekt: 'None' });
  mini.start(); miniRunning = true;
  await waitFor(() => mini.done, 180000, run);
  miniRunning = false;
  const rows = placesFrom(mini.result(), (r) => r.value).map(({ x, place }) => ({ ...x, place, reward: rewards ? REWARDS[place - 1] : null }));
  if (rewards) for (const r of rows) r.p.shells += r.reward;
  for (const r of rows) ui(r.p, { mode: 'msg', emoji: ['🥇', '🥈', '🥉', '🎈'][r.place - 1], title: `Platz ${r.place}!`, text: r.reward ? `+${r.reward} Muscheln` : r.label });
  if (rows[0]) licht({ aktion: 'blitz', rgb: hexRgb(rows[0].p.color) });
  overlay = { kind: 'results', def, rows, t0: performance.now() };
  await sleep(rewards ? 5500 : 6500, run);
  overlay = null; mini = null;
}

async function finale(run) {
  mode = 'final';
  const rows = placesFrom(players, (p) => p.shells).map(({ x, place }) => ({ p: x, place }));
  overlay = { kind: 'final', rows, t0: performance.now() };
  if (rows[0]) {
    const rgb = hexRgb(rows[0].p.color);
    licht({ aktion: 'farbe', rgb, hell: 200, effekt: 'Strobe' });
    setTimeout(() => { if (mode === 'final') licht({ aktion: 'farbe', rgb, hell: 180, effekt: 'Pulse' }); }, 1000);
  }
  for (const r of rows) {
    ui(r.p, { mode: 'end', emoji: ['🏆', '🥈', '🥉', '🎈'][r.place - 1], title: r.place === 1 ? 'Du hast gewonnen!' : `Platz ${r.place}`, text: `${r.p.shells} Muscheln gesammelt` });
    if (r.place === 1) buzz(r.p, 600);
  }
  setPhase('lobby');
  await waitAct(null, 'again', 90000, run);
  toLobby();
}

// ---------- Zeichnen -------------------------------------------------------------
function tokenPos(p) {
  if (p.anim) {
    const a = fieldPos(p.anim.from), b = fieldPos(p.anim.to);
    const k = clamp((performance.now() - p.anim.t0) / p.anim.dur, 0, 1);
    return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) - Math.sin(k * Math.PI) * 60 };
  }
  const same = players.filter((o) => !o.anim && o.field === p.field);
  const off = slotOffset(same.indexOf(p), same.length);
  const f = fieldPos(p.field);
  return { x: f.x + off.x, y: f.y + off.y - 8 };
}

function drawHeader(t) {
  const cw = 390, gap = 16, x0 = 30;
  const leader = Math.max(...players.map((p) => p.shells));
  players.forEach((p, i) => {
    const x = x0 + i * (cw + gap), y = 18;
    const cur = B.current === p;
    panel(g, x, y, cw, 112, 26, cur ? 'rgba(255,210,63,.95)' : 'rgba(27,27,58,.85)');
    token(g, p, x + 58, y + 56, 38);
    text(g, p.name + (p.cpu ? ' 🤖' : ''), x + 110, y + 36, 32, cur ? '#1b1b3a' : '#fff', 'left', !cur);
    text(g, `🐚 ${p.shells}`, x + 110, y + 80, 38, cur ? '#1b1b3a' : '#ffd23f', 'left', !cur);
    if (p.shells === leader && leader > 0) emoji(g, '👑', x + cw - 40, y + 40, 40);
  });
  const rx = x0 + 4 * (cw + gap);
  panel(g, rx, 18, W - rx - 30, 112, 26);
  text(g, 'Runde', rx + (W - rx - 30) / 2, 50, 26, '#cfe6ff', 'center', false, 700);
  text(g, `${Math.max(1, B.round)}/${B.rounds}`, rx + (W - rx - 30) / 2, 92, 44, '#fff');
}

function drawBoard(t, now) {
  sea(g, t);
  g.drawImage(boardLayer, 0, 0);
  // Sternmuschel
  if (B.star != null) {
    const f = fieldPos(B.star);
    const s = 1 + Math.sin(t * 4) * 0.08;
    g.fillStyle = 'rgba(255,240,120,.5)'; g.beginPath(); g.arc(f.x, f.y - 46, 40 * s, 0, Math.PI * 2); g.fill();
    emoji(g, '🌟', f.x, f.y - 48, 54 * s);
  }
  if (B.choosing) {
    const f = B.choosing.f;
    for (const [k, n] of f.next.entries()) {
      const to = fieldPos(n), dx = to.x - f.x, dy = to.y - f.y, d = Math.hypot(dx, dy);
      const x = f.x + (dx / d) * 80, y = f.y + (dy / d) * 80;
      g.save(); g.translate(x, y); g.rotate(Math.atan2(dy, dx));
      g.fillStyle = k ? '#ff9f43' : '#7dffa0';
      g.beginPath(); g.moveTo(26 + Math.sin(t * 8) * 6, 0); g.lineTo(-14, -22); g.lineTo(-14, 22); g.fill();
      g.restore();
    }
    text(g, 'Welcher Weg?', f.x, f.y - 120, 40, '#ffd23f');
  }
  // Figuren (die aktive zuletzt, damit sie oben liegt)
  const order = players.filter((p) => p !== B.current).concat(B.current ? [B.current] : []);
  for (const p of order) { const pos = tokenPos(p); token(g, p, pos.x, pos.y, 34, B.current === p); }
  // Würfel über der aktiven Figur
  if (B.dice) {
    const pos = tokenPos(B.dice.p);
    const y = Math.max(220, pos.y - 140);
    if (B.dice.spin) die(g, (Math.floor(t * 14) % 6) + 1, pos.x, y, 96, Math.sin(t * 17) * 0.35);
    else if (B.dice.left > 0 || B.dice.left == null) die(g, B.dice.left ?? B.dice.value, pos.x, y, 96, 0);
  }
  B.popups = B.popups.filter((pp) => now - pp.t0 < 1400);
  for (const pp of B.popups) { const k = (now - pp.t0) / 1400; g.globalAlpha = 1 - k * k; text(g, pp.txt, pp.x, pp.y - k * 70, 46, pp.color); g.globalAlpha = 1; }
  drawHeader(t);
  if (mode === 'final') return;
  // Legende
  panel(g, 30, H - 74, 1400, 56, 20, 'rgba(27,27,58,.7)');
  const leg = [['muschel', '+3'], ['falle', '−3'], ['glueck', 'Glück'], ['delfin', '+3 Felder'], ['strudel', '−3 Felder']];
  leg.forEach(([ty, l], i) => { emoji(g, TYPES[ty].icon, 70 + i * 200, H - 46, 30); text(g, l, 96 + i * 200, H - 46, 26, '#fff', 'left', false, 700); });
  emoji(g, '🌟', 1110, H - 46, 30); text(g, 'Sternmuschel +10', 1136, H - 46, 26, '#fff', 'left', true, 700);
}

function drawOverlay(now) {
  const o = overlay;
  if (!o) return;
  const age = (now - o.t0) / 1000;
  if (o.kind === 'banner') {
    const s = easeOut(age / 0.25);
    g.save(); g.translate(W / 2, H / 2 + 40); g.scale(s, s);
    panel(g, -560, -150, 1120, o.sub ? 300 : 230, 40);
    emoji(g, o.emoji, -430, o.sub ? 0 : -35, 120);
    text(g, o.title, 60, o.sub ? -50 : -35, o.title.length > 26 ? 50 : 64, '#ffd23f');
    if (o.sub) { g.font = `700 38px system-ui`; text(g, o.sub, 60, 50, o.sub.length > 36 ? 30 : 38, '#fff', 'center', false, 700); }
    g.restore();
  } else if (o.kind === 'intro') {
    g.fillStyle = 'rgba(10,10,40,.72)'; g.fillRect(0, 0, W, H);
    const s = easeOut(age / 0.3);
    g.save(); g.translate(W / 2, H / 2); g.scale(s, s);
    panel(g, -720, -340, 1440, 680, 48);
    text(g, 'MINISPIEL', 0, -270, 40, '#cfe6ff', 'center', false, 800);
    emoji(g, o.def.emoji, 0, -150, 150);
    text(g, o.def.name, 0, -10, 90, '#ffd23f');
    wrap(o.def.howto, 1240).forEach((line, i) => text(g, line, 0, 100 + i * 56, 44, '#fff', 'center', false, 700));
    g.restore();
    // Spieler unten
    players.forEach((p, i) => token(g, p, W / 2 - 300 + i * 200, H - 120, 46));
  } else if (o.kind === 'count') {
    const n = 3 - Math.floor(age);
    const k = age % 1;
    g.globalAlpha = 1 - k * 0.6;
    text(g, n > 0 ? String(n) : 'LOS!', W / 2, H / 2, 260 * (1 + k * 0.3), '#ffd23f');
    g.globalAlpha = 1;
  } else if (o.kind === 'results') {
    g.fillStyle = 'rgba(10,10,40,.6)'; g.fillRect(0, 0, W, H);
    panel(g, W / 2 - 640, 170, 1280, 760, 48);
    text(g, `${o.def.emoji} ${o.def.name} – Ergebnis`, W / 2, 250, 60, '#ffd23f');
    o.rows.forEach((r, i) => {
      const y = 380 + i * 140, k = easeOut((age - i * 0.25) / 0.4);
      if (k <= 0) return;
      g.globalAlpha = k;
      emoji(g, ['🥇', '🥈', '🥉', '🎈'][r.place - 1], W / 2 - 520, y, 80);
      token(g, r.p, W / 2 - 380, y, 48);
      // Name oben, Ergebnis darunter: nichts überdeckt sich, auch bei langen Namen
      text(g, r.p.name, W / 2 - 300, y - 24, 50, '#fff', 'left', true, 900, 640);
      text(g, r.label, W / 2 - 300, y + 30, 34, '#cfe6ff', 'left', false, 800, 640);
      if (r.reward != null) text(g, `+${r.reward} 🐚`, W / 2 + 560, y, 56, '#7dffa0', 'right');
      g.globalAlpha = 1;
    });
  } else if (o.kind === 'final') {
    g.fillStyle = 'rgba(10,10,40,.7)'; g.fillRect(0, 0, W, H);
    text(g, '🏆 Siegerehrung 🏆', W / 2, 140, 90, '#ffd23f');
    const podium = [[1, 0, 380], [2, -440, 280], [3, 440, 200]];
    for (const [place, dx, h] of podium) {
      const x = W / 2 + dx, base = H - 140;
      g.fillStyle = ['#ffd23f', '#d7dbe6', '#e0a060'][place - 1];
      const k = easeOut((age - (3 - place) * 0.5) / 0.6);
      rr(g, x - 190, base - h * k, 380, h * k, 18); g.fill();
      text(g, String(place), x, base - h * k / 2 + 20, 90, '#1b1b3a', 'center', false);
      if (k < 1) continue;
      const winners = o.rows.filter((r) => r.place === place);
      winners.forEach((r, j) => {
        const wx = x + (j - (winners.length - 1) / 2) * 130;
        const bounce = place === 1 ? Math.abs(Math.sin(age * 4)) * 24 : 0;
        token(g, r.p, wx, base - h - 90 - bounce, 64);
        text(g, r.p.name, wx, base - h - 190 - bounce, 44, '#fff', 'center', true, 900, winners.length > 1 ? 125 : 400);
        text(g, `🐚 ${r.p.shells}`, wx, base - h + 34, 36, '#1b1b3a', 'center', false);
      });
    }
    const rest = o.rows.filter((r) => r.place > 3);
    rest.forEach((r, i) => text(g, `${r.place}. ${r.p.name} – 🐚 ${r.p.shells}`, W / 2, H - 60 - i * 50, 36));
    if (age > 4) text(g, 'Am Handy „Weiter“ drücken', W / 2, 240, 38, '#cfe6ff', 'center', false, 700);
  }
}

function wrap(s, maxW) {
  g.font = `700 44px system-ui, sans-serif`;
  const words = s.split(' '), lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

let last = performance.now(), acc = 0;
const t0 = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  // 30 Bilder pro Sekunde reichen und schonen den NUC
  acc += now - last; last = now;
  if (acc < 1000 / 31) return;
  const dt = Math.min(0.1, acc / 1000); acc = 0;
  const t = (now - t0) / 1000;
  if (mini && miniRunning) mini.update(dt);
  g.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  if (mode === 'lobby') sea(g, t);
  else if (mini) mini.draw(g, t);
  else drawBoard(t, now);
  drawOverlay(now);
}
requestAnimationFrame(frame);

// ---------- Lobby (HTML) ----------------------------------------------------------
async function setupQR() {
  let base = location.origin;
  try {
    const info = await (await fetch('/info')).json();
    const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
    const host = local ? info.lanHost : location.hostname;
    if (info.publicUrl) base = info.publicUrl;
    else if (info.httpsPort) base = `https://${host}:${info.httpsPort}`; // HTTPS: Schüttel- und Kippsensor am Handy
    else if (local) base = info.lan;
  } catch {}
  const url = base.replace(/\/$/, '') + '/play';
  $('qr').src = '/qr.svg?u=' + encodeURIComponent(url);
  $('url').textContent = url.replace(/^https?:\/\//, '');
}
function renderLobby() {
  const box = $('players');
  box.innerHTML = '';
  const list = [...lobby.values()];
  for (let i = 0; i < MAX_PLAYERS; i++) {
    const p = list[i];
    const d = document.createElement('div');
    d.className = 'pl' + (p ? '' : ' emptyslot');
    const e = document.createElement('span'); e.className = 'e'; e.textContent = p ? CHARS[p.char].emoji : '🤖';
    const n = document.createElement('span'); n.textContent = p ? p.name : 'CPU';
    d.style.borderLeftColor = p ? CHARS[p.char].kart : '#555';
    d.append(e, n);
    box.append(d);
  }
  if (list.length > MAX_PLAYERS) { const d = document.createElement('div'); d.className = 'more'; d.textContent = `+${list.length - MAX_PLAYERS} schauen zu`; box.append(d); }
}
const ml = $('minis');
for (const m of MINIS) { const d = document.createElement('div'); d.textContent = `${m.emoji} ${m.name}`; ml.append(d); }

// ---------- Tastatur am Fernseher (zum Testen) ---------------------------------------
// K = Tastaturspieler, Enter = Inselspiel (5 Runden), 1–7 = Minispiel, Leertaste/Pfeile = Aktion, Esc = Menü
let kbAlt = 'L';
addEventListener('keydown', (e) => {
  if (e.code === 'KeyK' && !lobby.has('kb')) { lobby.set('kb', { id: 'kb', name: 'Tastatur', char: lobby.size % CHARS.length }); if (mode === 'lobby') renderLobby(); }
  if (mode === 'lobby' && lobby.size) {
    if (e.code === 'Enter') runBoard(5);
    const n = Number(e.key);
    if (n >= 1 && n <= MINIS.length) runSingle(MINIS[n - 1]);
  }
  if (e.code === 'Escape') { if (mode === 'lobby') toMenu(); else toLobby(); }
  if (!lobby.has('kb') || mode === 'lobby') return;
  const u = lastUi.get('kb') || {};
  const act = (m) => onAct('kb', { t: 'act', ...m });
  if (e.code === 'Space') {
    if (u.mode === 'roll') act({ a: 'roll' });
    else if (u.mode === 'choose') act({ a: 'choose', i: 0 });
    else if (u.mode === 'shake') act({ a: 'shake', v: 3 });
    else if (u.mode === 'taplr') { act({ a: 'tap', s: kbAlt }); kbAlt = kbAlt === 'L' ? 'R' : 'L'; }
    else if (u.mode === 'button') act({ a: 'hit' });
    else if (u.mode === 'chests') act({ a: 'pick', i: rndInt(0, (u.n || 5) - 1) });
    else if (u.mode === 'bomb' && u.hot) act({ a: 'throw', i: pick(u.targets).i });
    else if (u.mode === 'tilt' && u.boost) act({ a: 'boost' });
    else if (u.mode === 'end') act({ a: 'again' });
  }
  if (u.mode === 'choose' && e.code === 'ArrowDown') act({ a: 'choose', i: 1 });
  if (u.mode === 'tilt') {
    const map = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (map[e.code]) act({ a: 'tilt', x: map[e.code][0], y: map[e.code][1] });
  }
});
addEventListener('keyup', (e) => {
  const u = lastUi.get('kb') || {};
  if (u.mode === 'tilt' && e.code.startsWith('Arrow')) onAct('kb', { t: 'act', a: 'tilt', x: 0, y: 0 });
});

renderLobby();
setupQR();
connect();
