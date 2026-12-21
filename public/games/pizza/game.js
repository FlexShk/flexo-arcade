// Pizza-Chaos – Fernseher-Seite: rechnet das Spiel und malt die Küche (2D-Canvas)
import { TOPS, TOP, SAUCES, CHEFS, STATIONS, ORDER, assignStations, bakeQuality, BAKE_OK, BAKE_BURNT, MAX_QUEUE } from './shared.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const ROUND_SECONDS = Number(params.get('zeit')) || 180;
const BAKE_SPEED = 1 / 7;       // nach 7 s fertig, ab ~11 s verbrannt
const RIDE_SECONDS = 3;         // so lange dauert eine Lieferung (wenn das Tablett gerade ist)
const FPS = 30, IDLE_FPS = 10;  // wenig Bilder = wenig Hitze im NUC
const CUSTOMERS = ['🐶', '🐱', '🐼', '🐨', '🐵', '🦁', '🐯', '🐮', '🐷', '🐔', '🦉', '🐙'];

// ---------- Zustand ----------------------------------------------------------
const players = new Map(); // id -> { id, name, chef, stations: [], lastState, lastSent }
let phase = 'lobby', phaseTime = 0, round = 0;
let timeLeft = ROUND_SECONDS, coins = 0, served = 0, perfect = 0, missed = 0, wrong = 0;
let orders = [], nextOrderIn = 0, orderNum = 0, pizzaNum = 0;
let st = freshStations();
let fx = []; // schwebende Texte
function freshStations() {
  return { teig: { cur: null }, belag: { q: [] }, ofen: { q: [], slots: [null, null] }, liefer: { q: [], ride: null } };
}
function newPizza() { return { id: ++pizzaNum, rolled: 0, sauce: null, tops: [], bake: 0 }; }

// ---------- Netzwerk ---------------------------------------------------------
let ws;
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'pizza' })); sendPhase(); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
const wsSend = (m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
// Ambilight (LED-Leiste), Server drosselt und leitet an Home Assistant weiter
const licht = (m) => wsSend({ t: 'licht', ...m });
let lichtEng = false;
function sendTo(to, msg) { if (typeof to === 'number') wsSend({ ...msg, to }); }
function buzz(id, ms = 80) { sendTo(id, { t: 'buzz', ms }); }
function buzzStation(station, ms) { for (const p of players.values()) if (p.stations.includes(station)) buzz(p.id, ms); }
function sendPhase() { wsSend({ t: 'phase', phase: phase === 'play' || phase === 'countdown' ? 'race' : 'lobby' }); }
function toMenu() { wsSend({ t: 'menu' }); }

function onMsg(m) {
  if (m.t === 'join') {
    const old = players.get(m.id);
    if (!old && players.size >= 4) { sendTo(m.id, { t: 'full' }); return; }
    players.set(m.id, { id: m.id, name: String(m.name || 'Koch').slice(0, 12), chef: clamp(m.chef | 0, 0, CHEFS.length - 1), stations: old ? old.stations : [] });
    reassign();
  } else if (m.t === 'leave' || m.t === 'leaveLobby') {
    if (players.delete(m.id)) reassign();
    if (!players.size && phase !== 'lobby') backToLobby();
  } else if (m.t === 'goto') {
    location.href = m.display;
  } else if (m.t === 'start') {
    if (players.has(m.id) && (phase === 'lobby' || phase === 'results')) startRound();
  } else if (m.t === 'act') {
    const p = players.get(m.id);
    if (p && phase === 'play') act(p, m);
  }
}

function reassign() {
  const list = [...players.values()];
  const groups = assignStations(list.length, round);
  list.forEach((p, i) => { p.stations = groups[i] || []; });
  renderLobby();
  pushStates(true);
}

// ---------- Aktionen von den Handys ------------------------------------------
function act(p, m) {
  const s = m.s;
  if (!p.stations.includes(s)) return;
  if (s === 'teig') {
    const t = st.teig;
    if (m.a === 'dough' && !t.cur) t.cur = newPizza();
    else if (m.a === 'roll' && t.cur && t.cur.rolled < 1) {
      t.cur.rolled = Math.min(1, Math.round((t.cur.rolled + (m.tilt ? 0.125 : 0.1)) * 1000) / 1000);
      if (t.cur.rolled >= 1) buzz(p.id, 60);
    } else if (m.a === 'sauce' && t.cur && t.cur.rolled >= 1 && SAUCES[m.v]) t.cur.sauce = m.v;
    else if (m.a === 'send' && t.cur && t.cur.sauce) {
      if (st.belag.q.length >= MAX_QUEUE) return buzz(p.id, 200);
      st.belag.q.push(t.cur); t.cur = null;
    } else if (m.a === 'trash' && t.cur) { t.cur = null; addFx('teig', '🗑️', '#fff'); }
  } else if (s === 'belag') {
    const pz = st.belag.q[0];
    if (!pz) return;
    if (m.a === 'top' && TOP[m.v]) {
      pz.tops = pz.tops.includes(m.v) ? pz.tops.filter((x) => x !== m.v) : [...pz.tops, m.v];
    } else if (m.a === 'send') {
      if (!pz.tops.length) return buzz(p.id, 200);
      if (st.ofen.q.length >= MAX_QUEUE) return buzz(p.id, 200);
      st.ofen.q.push(st.belag.q.shift());
    } else if (m.a === 'trash') { st.belag.q.shift(); addFx('belag', '🗑️', '#fff'); }
  } else if (s === 'ofen') {
    const o = st.ofen;
    if (m.a === 'in') {
      const i = o.slots.indexOf(null);
      if (i < 0 || !o.q.length) return buzz(p.id, 200);
      o.slots[i] = o.q.shift();
    } else if (m.a === 'out') {
      const i = m.v | 0, pz = o.slots[i];
      if (!pz) return;
      if (st.liefer.q.length >= MAX_QUEUE) return buzz(p.id, 200);
      o.slots[i] = null; st.liefer.q.push(pz);
      const q = bakeQuality(pz.bake);
      addFx('ofen', q === 'perfekt' ? 'Perfekt!' : q === 'roh' ? 'Noch roh …' : 'Verbrannt!', q === 'perfekt' ? '#7dff8a' : '#ffb0a0');
    }
  } else if (s === 'liefer') {
    const l = st.liefer;
    if (m.a === 'go' && !l.ride && l.q.length) {
      const ord = orders.find((o) => o.id === m.v && o.state === 'open');
      if (!ord) return;
      ord.state = 'riding';
      l.ride = { pizza: l.q.shift(), order: ord, prog: 0, ok: true };
    } else if (m.a === 'bal' && l.ride) l.ride.ok = !!m.ok;
    else if (m.a === 'trash' && !l.ride && l.q.length) { l.q.shift(); addFx('liefer', '🗑️', '#fff'); }
  }
  pushStates();
}

// ---------- Bestellungen -----------------------------------------------------
function humans() { return Math.max(1, players.size); }
function makeOrder() {
  const n = humans();
  const progress = 1 - timeLeft / ROUND_SECONDS; // später schwierigere Bestellungen
  const sauce = Math.random() < 0.72 ? 'tomate' : 'sahne';
  const tops = [];
  if (Math.random() < 0.85) tops.push('kaese');
  // 0–2 weitere Beläge (nur Käse = Margherita), später öfter 2
  let extra = Math.random() < 0.25 + progress * 0.5 ? 2 : 1;
  if (tops.length && Math.random() < 0.15) extra = 0;
  const others = TOPS.map((t) => t.id).filter((t) => t !== 'kaese');
  while (tops.length < extra + (tops.includes('kaese') ? 1 : 0)) {
    const t = pick(others); if (!tops.includes(t)) tops.push(t);
  }
  const usedCust = new Set(orders.filter((o) => o.state !== 'gone').map((o) => o.cust));
  const cust = pick(CUSTOMERS.filter((c) => !usedCust.has(c)));
  const patience = 75 + (4 - n) * 12;
  orders.push({ id: ++orderNum, num: orderNum, cust, sauce, tops, pat: patience, max: patience, state: 'open', react: null, reactT: 0, x: null });
}
function maxOrders() { return [2, 3, 3, 4][humans() - 1]; }
function orderInterval() {
  const base = [30, 24, 20, 17][humans() - 1];
  return base * (1 - 0.3 * (1 - timeLeft / ROUND_SECONDS));
}
function sameRecipe(pz, o) {
  return pz.sauce === o.sauce && pz.tops.length === o.tops.length && o.tops.every((t) => pz.tops.includes(t));
}
function deliver(ride) {
  const { pizza: pz, order: o } = ride;
  const q = bakeQuality(pz.bake);
  if (!sameRecipe(pz, o)) {
    o.state = o.pat > 0 ? 'open' : 'gone';
    o.react = '😠'; o.reactT = 2.5; wrong++;
    addFx('liefer', 'Falsche Pizza!', '#ffb0a0');
    buzzStation('liefer', 300);
    licht({ aktion: 'blitz', rgb: [255, 0, 0] });
    return;
  }
  o.state = 'done'; o.reactT = 2.5; served++;
  licht({ aktion: 'blitz', rgb: [0, 255, 60] });
  if (q === 'perfekt') {
    const tip = Math.round(5 * clamp(o.pat / o.max, 0, 1));
    coins += 10 + tip; perfect++;
    o.react = '😋'; o.gain = `+${10 + tip}`;
  } else {
    coins += 3;
    o.react = q === 'roh' ? '😕' : '🤢'; o.gain = '+3';
  }
}

// ---------- Ablauf -----------------------------------------------------------
function setPhase(p) { phase = p; phaseTime = 0; sendPhase(); pushStates(true); }
function startRound() {
  st = freshStations(); orders = []; fx = [];
  timeLeft = ROUND_SECONDS; coins = 0; served = 0; perfect = 0; missed = 0; wrong = 0;
  nextOrderIn = 0; orderNum = 0;
  reassign();
  $('lobby').classList.remove('on'); $('results').classList.remove('on');
  setPhase('countdown');
  lichtEng = false;
  licht({ aktion: 'farbe', rgb: [255, 120, 20], hell: 150, effekt: 'None' });
  licht({ aktion: 'blitz', rgb: [255, 220, 0] });
}
function targets() { const top = [55, 80, 100, 120][humans() - 1]; return [Math.round(top * 0.35), Math.round(top * 0.65), top]; }
function starsFor(c) { return targets().filter((t) => c >= t).length; }
function endRound() {
  round++; // nächste Runde: Stationen tauschen
  setPhase('results');
  reassign();
  const stars = starsFor(coins);
  licht(stars > 0 ? { aktion: 'farbe', rgb: [0, 220, 60], hell: 180, effekt: 'Pulse' } : { aktion: 'farbe', rgb: [220, 30, 0], hell: 130, effekt: 'None' });
  $('stars').textContent = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);
  const key = `pizza_best_${humans()}`;
  const best = Math.max(coins, Number(localStorage.getItem(key) || 0));
  localStorage.setItem(key, best);
  $('resText').innerHTML = '';
  for (const [k, v] of [['Münzen', `🪙 ${coins}`], ['Ausgeliefert', `🍕 ${served} (davon ${perfect} perfekt)`], ['Verpasst', `😢 ${missed}`], ['Rekord', `🏆 ${best}`]]) {
    const d = document.createElement('div');
    d.textContent = k + ': ';
    const s = document.createElement('span'); s.textContent = v; d.append(s);
    $('resText').append(d);
  }
  $('results').classList.add('on');
}
function backToLobby() {
  $('results').classList.remove('on');
  setPhase('lobby');
  renderLobby();
}

function step(dt) {
  phaseTime += dt;
  for (const f of fx) f.t += dt;
  fx = fx.filter((f) => f.t < 1.6);
  if (phase === 'countdown') {
    const n = 3 - Math.floor(phaseTime);
    $('msg').textContent = n > 0 ? n : 'LOS!';
    if (phaseTime >= 3) { setPhase('play'); licht({ aktion: 'farbe', rgb: [255, 110, 10], hell: 130, effekt: 'Flicker' }); }
    return;
  }
  if (phase === 'results') { if (phaseTime > 120) backToLobby(); return; }
  if (phase !== 'play') return;
  $('msg').textContent = phaseTime < 1 ? 'LOS!' : '';

  timeLeft -= dt;
  // neue Bestellungen
  nextOrderIn -= dt;
  const open = orders.filter((o) => o.state === 'open' || o.state === 'riding').length;
  if (open === 0 && nextOrderIn > 2) nextOrderIn = 2; // nie lange ohne Arbeit
  if (nextOrderIn <= 0 && open < maxOrders() && timeLeft > 15) { makeOrder(); nextOrderIn = orderInterval(); }
  // Geduld der Gäste
  for (const o of orders) {
    if (o.state === 'open') {
      o.pat -= dt;
      if (o.pat <= 0) { o.state = 'gone'; o.react = '😢'; o.reactT = 2.5; missed++; licht({ aktion: 'blitz', rgb: [255, 0, 0] }); }
    }
    if (o.reactT > 0) o.reactT -= dt;
  }
  orders = orders.filter((o) => !((o.state === 'gone' || o.state === 'done') && o.reactT <= 0));
  // Ofen
  for (const pz of st.ofen.slots) {
    if (!pz) continue;
    const before = pz.bake;
    pz.bake += BAKE_SPEED * dt;
    if (before < BAKE_OK && pz.bake >= BAKE_OK) buzzStation('ofen', 150);
    if (before < BAKE_BURNT - 0.12 && pz.bake >= BAKE_BURNT - 0.12) buzzStation('ofen', 400);
  }
  // Lieferung
  const r = st.liefer.ride;
  if (r) {
    if (r.ok) r.prog += dt / RIDE_SECONDS;
    if (r.prog >= 1) { deliver(r); st.liefer.ride = null; }
  }
  if (timeLeft < 20 && !lichtEng && timeLeft > 0) { lichtEng = true; licht({ aktion: 'farbe', rgb: [255, 30, 0], hell: 180, effekt: 'Pulse' }); }
  if (timeLeft <= 0) { timeLeft = 0; endRound(); }
  pushStates();
}

// ---------- Zustand an die Handys --------------------------------------------
const pzView = (pz) => pz && { id: pz.id, rolled: +pz.rolled.toFixed(2), sauce: pz.sauce, tops: pz.tops, bake: +pz.bake.toFixed(2), q: pz.bake > 0 ? bakeQuality(pz.bake) : null };
function pushStates(force = false) {
  const now = performance.now();
  for (const p of players.values()) {
    const m = { t: 'state', phase, chef: p.chef, name: p.name, stations: p.stations, timeLeft: Math.ceil(timeLeft), coins, round };
    if (phase === 'results') m.result = { coins, stars: starsFor(coins), served, perfect, missed };
    if (phase === 'play' || phase === 'countdown') {
      for (const s of p.stations) {
        if (s === 'teig') m.teig = { cur: pzView(st.teig.cur), full: st.belag.q.length >= MAX_QUEUE };
        if (s === 'belag') m.belag = { cur: pzView(st.belag.q[0]), waiting: Math.max(0, st.belag.q.length - 1), full: st.ofen.q.length >= MAX_QUEUE };
        if (s === 'ofen') m.ofen = { next: pzView(st.ofen.q[0]), waiting: st.ofen.q.length, slots: st.ofen.slots.map(pzView), full: st.liefer.q.length >= MAX_QUEUE };
        if (s === 'liefer') {
          const r = st.liefer.ride;
          m.liefer = {
            cur: pzView(st.liefer.q[0]), waiting: Math.max(0, st.liefer.q.length - 1),
            orders: orders.filter((o) => o.state === 'open').map((o) => ({ id: o.id, num: o.num, cust: o.cust, sauce: o.sauce, tops: o.tops, pat: +(o.pat / o.max).toFixed(2) })),
            ride: r && { prog: +r.prog.toFixed(2), ok: r.ok, num: r.order.num, cust: r.order.cust },
          };
        }
      }
    }
    const key = JSON.stringify(m);
    if (key === p.lastState) continue;
    if (!force && now - (p.lastSent || 0) < 180) continue; // höchstens ~5x pro Sekunde
    p.lastState = key; p.lastSent = now;
    sendTo(p.id, m);
  }
}

// ---------- Lobby ------------------------------------------------------------
function renderLobby() {
  const box = $('players'); box.innerHTML = '';
  const list = [...players.values()];
  for (let i = 0; i < 4; i++) {
    const p = list[i];
    const d = document.createElement('div');
    d.className = 'pl' + (p ? '' : ' empty');
    const e = document.createElement('span'); e.className = 'e';
    const n = document.createElement('div');
    if (p) {
      const c = CHEFS[p.chef];
      d.style.borderLeftColor = c.color;
      e.textContent = c.emoji;
      n.textContent = p.name;
      const sm = document.createElement('small');
      sm.textContent = p.stations.map((s) => STATIONS[s].emoji + ' ' + STATIONS[s].name).join(' + ');
      n.append(sm);
    } else { e.textContent = '👨‍🍳'; n.textContent = 'frei'; }
    d.append(e, n); box.append(d);
  }
}
async function setupQr() {
  let base = location.origin;
  try {
    const info = await (await fetch('/info')).json();
    const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
    const host = local ? info.lanHost : location.hostname;
    if (info.publicUrl) base = info.publicUrl;
    else if (info.httpsPort) base = `https://${host}:${info.httpsPort}`;
    else if (local) base = info.lan;
  } catch {}
  const url = base.replace(/\/$/, '') + '/play';
  $('qr').src = '/qr.svg?u=' + encodeURIComponent(url);
  $('url').textContent = url.replace(/^https?:\/\//, '');
}

// ---------- Zeichnen ---------------------------------------------------------
const cv = $('cv'), ctx = cv.getContext('2d');
const W = 1920, H = 1080;
let scale = 1;
function resize() {
  const q = params.get('q') === 'eco' ? 0.667 : 1;
  cv.width = Math.round(innerWidth * q); cv.height = Math.round(innerHeight * q);
  scale = Math.min(cv.width / W, cv.height / H);
}
addEventListener('resize', resize);

// Emoji einmal vorzeichnen (schneller als jedes Bild neu)
const sprites = new Map();
function sprite(emoji) {
  let c = sprites.get(emoji);
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 96;
    const g = c.getContext('2d');
    g.font = '76px "Noto Color Emoji", "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(emoji, 48, 54);
    sprites.set(emoji, c);
  }
  return c;
}
function emo(e, x, y, size) { ctx.drawImage(sprite(e), x - size / 2, y - size / 2, size, size); }
function rr(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function text(t, x, y, size, color = '#fff', align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, "Segoe UI", Roboto, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  const hex = color.length === 4 ? color.replace(/\w/g, (c) => c + c) : color;
  const lum = parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);
  if (lum > 500) { ctx.lineWidth = size / 7; ctx.strokeStyle = 'rgba(27,17,40,.85)'; ctx.strokeText(t, x, y); } // Umriss nur bei heller Schrift
  ctx.fillStyle = color; ctx.fillText(t, x, y);
}
function mix(a, b, t) {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16)), pb = b.match(/\w\w/g).map((h) => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, '0')).join('');
}
function crustColor(b) {
  if (b <= 0) return '#f3d9a4';
  if (b < BAKE_OK) return mix('f3d9a4', 'e8a84e', b);
  if (b <= BAKE_BURNT) return mix('e8a84e', 'c97a2c', (b - BAKE_OK) / (BAKE_BURNT - BAKE_OK));
  return mix('c97a2c', '3a2416', (b - BAKE_BURNT) / 0.5);
}
// Feste Plätze für die Beläge (sieht aus wie gestreut, ist aber immer gleich)
const SPOTS = [[0, 0], [0.5, 0.1], [-0.45, 0.25], [0.15, -0.5], [-0.2, 0.55], [0.4, -0.35], [-0.5, -0.25], [0.3, 0.5], [-0.1, -0.15]];
function drawPizza(pz, x, y, r) {
  const k = 0.45 + 0.55 * pz.rolled;
  const R = r * k;
  ctx.beginPath(); ctx.arc(x, y + R * 0.08, R, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fill();
  ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.fillStyle = crustColor(pz.bake); ctx.fill();
  if (pz.rolled < 1) { // Teigkugel: Glanzpunkt
    ctx.beginPath(); ctx.arc(x - R * 0.3, y - R * 0.3, R * 0.25, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
  }
  if (pz.sauce) {
    ctx.beginPath(); ctx.arc(x, y, R * 0.8, 0, Math.PI * 2); ctx.fillStyle = SAUCES[pz.sauce].color; ctx.fill();
  }
  pz.tops.forEach((t, ti) => {
    const e = TOP[t].emoji;
    for (let j = 0; j < 3; j++) {
      const [sx, sy] = SPOTS[(ti * 3 + j * 4) % SPOTS.length];
      emo(e, x + sx * R * 0.9 + ti * 3, y + sy * R * 0.9, R * 0.42);
    }
  });
  if (pz.bake > BAKE_BURNT) {
    ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(30,15,5,${clamp((pz.bake - BAKE_BURNT) * 1.2, 0, 0.6)})`; ctx.fill();
  }
}

const COLS = { teig: 40, belag: 510, ofen: 980, liefer: 1450 }; // linke Kante jeder Station
const COLW = 430, KY = 330, KH = 640;
let tNow = 0;

function drawBackground() {
  // Wand + Fliesen
  ctx.fillStyle = '#3b2550'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#fff6e5'; ctx.fillRect(0, KY - 20, W, KH + 40);
  ctx.strokeStyle = '#ecdcc0'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, KY - 20); ctx.lineTo(x, KY + KH + 20); ctx.stroke(); }
  for (let y = KY - 20; y < KY + KH + 20; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // Boden
  ctx.fillStyle = '#d95d39'; ctx.fillRect(0, KY + KH + 20, W, H - KY - KH - 20);
}

function drawTopBar() {
  rr(20, 14, W - 40, 70, 22, 'rgba(27,17,40,.8)');
  text('🍕 PIZZA-CHAOS', 50, 50, 40, '#ffd23f', 'left', 900);
  const m = Math.floor(timeLeft / 60), s = Math.floor(timeLeft % 60);
  text(`⏱ ${m}:${String(s).padStart(2, '0')}`, W / 2, 50, 46, timeLeft < 20 ? '#ff8080' : '#fff');
  // Sterne-Leiste
  const tg = targets(), bx = W - 620, bw = 360;
  rr(bx, 36, bw, 28, 14, '#2c2c5a');
  rr(bx, 36, Math.max(28, bw * clamp(coins / tg[2], 0, 1)), 28, 14, '#ffd23f');
  tg.forEach((t, i) => emo(coins >= t ? '⭐' : '☆', bx + bw * (t / tg[2]) - 4, 50, 40));
  text(`🪙 ${coins}`, W - 50, 50, 42, '#ffd23f', 'right');
}

function drawOrders() {
  const list = orders.slice(0, 6);
  const tw = 290, gap = 22, x0 = 40;
  list.forEach((o, i) => {
    if (o.x == null) o.x = W + 50;
    const tx = x0 + i * (tw + gap);
    o.x += (tx - o.x) * 0.15;
    const x = o.x, y = 104;
    const fade = o.state === 'done' || o.state === 'gone' ? clamp(o.reactT / 0.6, 0, 1) : 1;
    ctx.globalAlpha = fade;
    rr(x, y, tw, 196, 20, '#fffdf5');
    rr(x, y, tw, 44, [20, 20, 0, 0], o.state === 'riding' ? '#2e86ff' : '#e2412f');
    text(`#${o.num}`, x + 18, y + 23, 28, '#fff', 'left');
    if (o.state === 'riding') text('🛵 unterwegs', x + tw - 14, y + 23, 22, '#fff', 'right', 700);
    emo(o.react && o.reactT > 0 ? o.react : o.cust, x + 56, y + 108, 84);
    // Rezept
    emo(SAUCES[o.sauce].emoji, x + 130, y + 80, 44);
    text(SAUCES[o.sauce].name, x + 160, y + 80, 22, '#3b2550', 'left', 700);
    o.tops.forEach((t, j) => emo(TOP[t].emoji, x + 130 + j * 50, y + 132, 46));
    // Geduld
    const pr = clamp(o.pat / o.max, 0, 1);
    rr(x + 14, y + 168, tw - 28, 16, 8, '#e6dccb');
    if (o.state === 'open' || o.state === 'riding') rr(x + 14, y + 168, Math.max(16, (tw - 28) * pr), 16, 8, pr > 0.5 ? '#3ccf4e' : pr > 0.25 ? '#ffb020' : '#e2412f');
    if (o.gain && o.state === 'done') text(o.gain, x + tw - 40, y + 108 - (2.5 - o.reactT) * 20, 44, '#ffd23f');
    ctx.globalAlpha = 1;
  });
  if (!list.length && phase === 'play') text('Gleich kommt die erste Bestellung …', W / 2, 200, 36, '#fff');
}

function chefsFor(s) { return [...players.values()].filter((p) => p.stations.includes(s)); }
function drawStationFrame(s) {
  const x = COLS[s], info = STATIONS[s];
  rr(x, KY, COLW, KH, 26, 'rgba(59,37,80,.10)');
  rr(x, KY, COLW, 70, [26, 26, 0, 0], '#3b2550');
  emo(info.emoji, x + 40, KY + 35, 48);
  text(info.name, x + 74, KY + 36, 36, '#ffd23f', 'left', 900);
  // Köche an dieser Station
  const ch = chefsFor(s);
  ch.forEach((p, i) => {
    const c = CHEFS[p.chef];
    const cx = x + 40 + i * 200, cy = KY + KH - 44;
    rr(cx - 30, cy - 30, 190, 60, 30, c.color);
    emo(c.emoji, cx, cy, 48);
    text(p.name, cx + 34, cy + 2, 26, '#fff', 'left');
  });
  if (!ch.length && phase === 'play') text('niemand da', x + COLW / 2, KY + KH - 44, 26, '#a08cb0');
}
function drawQueue(q, x, y) { // wartende Pizzen auf der Theke
  if (!q.length) return;
  rr(x - 10, y - 46, 3 * 92 + 20, 92, 18, '#c9a27a');
  q.slice(0, 3).forEach((pz, i) => drawPizza(pz, x + 46 + i * 92, y, 40));
  if (q.length >= MAX_QUEUE) text('voll!', x + 3 * 92 + 26, y, 26, '#e2412f', 'left');
}

function drawTeig() {
  const x = COLS.teig, cx = x + COLW / 2;
  drawStationFrame('teig');
  rr(x + 30, KY + 100, COLW - 60, 330, 30, '#d8b07a'); // Brett
  const pz = st.teig.cur;
  if (pz) {
    drawPizza(pz, cx, KY + 265, 140);
    if (pz.rolled < 1) {
      const wob = Math.sin(tNow * 8) * 30 * (1 - pz.rolled);
      emo('🥖', cx + wob, KY + 265 + 90, 110);
      rr(x + 60, KY + 455, COLW - 120, 22, 11, '#e6dccb');
      rr(x + 60, KY + 455, (COLW - 120) * pz.rolled, 22, 11, '#3ccf4e');
      text('ausrollen!', cx, KY + 510, 30, '#3b2550', 'center', 800);
    } else if (!pz.sauce) text('Soße?', cx, KY + 480, 34, '#3b2550');
    else text('fertig ➜', cx, KY + 480, 34, '#2b8a3e');
  } else text('Neuer Teig?', cx, KY + 265, 34, '#8a6a4a');
}
function drawBelag() {
  const x = COLS.belag, cx = x + COLW / 2;
  drawStationFrame('belag');
  const [cur, ...rest] = st.belag.q;
  rr(x + 30, KY + 100, COLW - 60, 330, 30, '#e9e2d0');
  if (cur) drawPizza(cur, cx, KY + 265, 140);
  else text('wartet auf Teig', cx, KY + 265, 32, '#a08cb0');
  if (rest.length) drawQueue(rest, x + 50, KY + 505);
}
function drawOfen() {
  const x = COLS.ofen, cx = x + COLW / 2;
  drawStationFrame('ofen');
  // Ofen
  rr(x + 30, KY + 95, COLW - 60, 360, 40, '#7a4b3a');
  rr(x + 50, KY + 115, COLW - 100, 320, 30, '#2a1712');
  const anyIn = st.ofen.slots.some(Boolean);
  if (anyIn) { // Glut
    const g = ctx.createRadialGradient(cx, KY + 420, 10, cx, KY + 420, 260);
    g.addColorStop(0, `rgba(255,140,40,${0.55 + Math.sin(tNow * 6) * 0.08})`); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g; ctx.fillRect(x + 50, KY + 115, COLW - 100, 320);
  }
  st.ofen.slots.forEach((pz, i) => {
    const sx = cx + (i ? 82 : -82), sy = KY + 255;
    ctx.beginPath(); ctx.arc(sx, sy, 76, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fill();
    if (!pz) { text('frei', sx, sy, 26, '#7a5a50'); return; }
    drawPizza(pz, sx, sy, 72);
    if (pz.bake > BAKE_BURNT) for (let k = 0; k < 3; k++) emo('💨', sx - 30 + k * 30, sy - 70 - ((tNow * 40 + k * 20) % 50), 40);
    // Backbalken: grau = roh, grün = perfekt, rot = verbrannt
    const bx = sx - 70, by = sy + 92, bw = 140, max = BAKE_BURNT + 0.4;
    rr(bx, by, bw * (BAKE_OK / max), 18, [9, 0, 0, 9], '#8a8a8a');
    rr(bx + bw * (BAKE_OK / max), by, bw * ((BAKE_BURNT - BAKE_OK) / max), 18, 0, '#3ccf4e');
    rr(bx + bw * (BAKE_BURNT / max), by, bw * (0.4 / max), 18, [0, 9, 9, 0], '#e2412f');
    const mx = bx + bw * clamp(pz.bake / max, 0, 1);
    rr(mx - 4, by - 8, 8, 34, 4, '#fff');
  });
  drawQueue(st.ofen.q, x + 50, KY + 515);
}
function drawLiefer() {
  const x = COLS.liefer, cx = x + COLW / 2;
  drawStationFrame('liefer');
  // Kartons auf der Theke
  rr(x + 30, KY + 100, COLW - 60, 200, 30, '#e9e2d0');
  const q = st.liefer.q;
  if (q[0]) drawPizza(q[0], cx - 90, KY + 200, 80);
  q.slice(1, 3).forEach((_, i) => emo('📦', cx + 60 + i * 80, KY + 200, 80));
  if (!q.length && !st.liefer.ride) text('wartet auf Pizza', cx, KY + 200, 30, '#a08cb0');
  if (q.length >= MAX_QUEUE) text('voll!', cx + 150, KY + 140, 26, '#e2412f');
  // Straße mit Roller
  const ry = KY + 420;
  rr(x + 20, ry - 50, COLW - 40, 100, 20, '#555a66');
  ctx.setLineDash([24, 18]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 40, ry); ctx.lineTo(x + COLW - 40, ry); ctx.stroke(); ctx.setLineDash([]);
  const r = st.liefer.ride;
  emo('🏠', x + COLW - 60, ry - 60, 80);
  if (r) {
    emo(r.order.cust, x + COLW - 60, ry - 115, 46);
    const px = x + 60 + (COLW - 180) * clamp(r.prog, 0, 1);
    const wob = r.ok ? 0 : Math.sin(tNow * 30) * 8;
    emo('🛵', px, ry - 8 + wob, 84);
    emo('🍕', px - 6, ry - 52 + wob, 40);
    if (!r.ok) text('Wackel!', px, ry - 95, 30, '#ff8080');
    text(`zu #${r.order.num}`, cx, ry + 90, 30, '#3b2550');
  } else emo('🛵', x + 60, ry - 8, 84);
}

function drawFx() {
  for (const f of fx) {
    ctx.globalAlpha = clamp(1.6 - f.t, 0, 1);
    text(f.txt, COLS[f.s] + COLW / 2, KY + 120 - f.t * 50, 40, f.color);
    ctx.globalAlpha = 1;
  }
}
function addFx(s, txt, color) { fx.push({ s, txt, color, t: 0 }); }

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#2a1a3a'; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(scale, 0, 0, scale, (cv.width - W * scale) / 2, (cv.height - H * scale) / 2);
  drawBackground();
  drawTopBar();
  drawOrders();
  drawTeig(); drawBelag(); drawOfen(); drawLiefer();
  drawFx();
  if (phase === 'play') text('Ruft euch zu, was gebraucht wird!  Teig → Belag → Ofen → Lieferung', W / 2, H - 38, 30, '#fff', 'center', 700);
}

// ---------- Tastatur / Gamepad (nur Menü und Start) --------------------------
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && phase !== 'play' && phase !== 'countdown') toMenu();
  if (e.code === 'Enter' && players.size && (phase === 'lobby' || phase === 'results')) startRound();
});
const padPrev = {};
function pollGamepads() {
  for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) {
    if (!gp) continue;
    const p = padPrev[gp.index] || {};
    const now = { sel: gp.buttons[8]?.pressed, start: gp.buttons[9]?.pressed };
    if (now.sel && !p.sel && phase !== 'play' && phase !== 'countdown') toMenu();
    if (now.start && !p.start && players.size && (phase === 'lobby' || phase === 'results')) startRound();
    padPrev[gp.index] = now;
  }
}

// ---------- Schleife ---------------------------------------------------------
let last = performance.now(), paused = false;
function loop(now) {
  if (!params.has('noloop')) requestAnimationFrame(loop);
  const fps = phase === 'play' || phase === 'countdown' ? FPS : IDLE_FPS;
  if (now - last < 1000 / fps - 2) return;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (paused) return;
  tNow += dt;
  pollGamepads();
  step(dt);
  render();
}

resize();
renderLobby();
setupQr();
connect();
requestAnimationFrame(loop);

// Zum Testen von außen
window.pc = { players, onMsg, step, render, startRound, setPaused: (p) => (paused = p),
  get phase() { return phase; }, get orders() { return orders; }, get st() { return st; }, get coins() { return coins; },
  set timeLeft(v) { timeLeft = v; }, makeOrder };
