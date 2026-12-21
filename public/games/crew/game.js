// Raumschiff-Crew – Spiellogik und Bild am Fernseher.
// Jedes Handy bekommt eigene Schalter, aber die Anweisungen betreffen meist
// die Schalter der ANDEREN – also muss man sich zurufen, wer was drücken soll.
import { AVATARS, TEMPI, WORDSETS } from './crew.js';

const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- Schalter-Namen ----------------------------------------------
// Zwei Wortsätze: "erw" (Technik-Sprache, Standard) und "kids" (Quatsch-Namen).
const WORDS = {
  erw: {
    parts: [
      ['⚛️', 'Plasma-Injektor'], ['🌀', 'Warp-Spule'], ['🧲', 'Graviton-Puffer'], ['🔋', 'Fusions-Drossel'],
      ['📡', 'Subraum-Antenne'], ['💠', 'Photonen-Relais'], ['❄️', 'Kryo-Ventil'], ['🛰️', 'Sensor-Phalanx'],
      ['⚡', 'Ionen-Kondensator'], ['🧪', 'Antimaterie-Pumpe'], ['🛡️', 'Deflektor-Gitter'], ['🔭', 'Tachyonen-Filter'],
      ['🌡️', 'Thermo-Regler'], ['🧭', 'Navigations-Kreisel'], ['🔩', 'Schott-Verriegelung'], ['🌌', 'Hyperraum-Modulator'],
      ['💡', 'Positronen-Matrix'], ['🔆', 'Quanten-Gyroskop'], ['🔌', 'Polaron-Wandler'], ['💨', 'Myonen-Kühler'],
      ['🎛️', 'Phasen-Kompensator'], ['🌊', 'Gezeiten-Stabilisator'], ['☢️', 'Reaktor-Moderator'], ['📶', 'Signal-Verstärker'],
      ['🔒', 'Andock-Klammer'], ['🛞', 'Trägheits-Dämpfer'], ['🧯', 'Notlösch-System'], ['🪫', 'Hilfsenergie-Bus'],
      ['🧬', 'Lebenserhaltung'], ['💫', 'Neutrino-Fokus'], ['🗜️', 'Plasma-Presse'], ['🔦', 'Leitstrahl-Emitter'],
      ['🧊', 'Kühlmittel-Schleuse'], ['🔊', 'Resonanz-Dämpfer'], ['🛸', 'Schub-Vektor'], ['🌐', 'Schild-Frequenz'],
      ['⚙️', 'Haupt-Kupplung'], ['🧮', 'Bordrechner-Cache'], ['☕', 'Kaffee-Notversorgung'], ['📋', 'Bürokratie-Bypass'],
      ['🚽', 'Vakuum-Toilette'], ['🎚️', 'Ladedruck-Regler'], ['🔥', 'Nachbrenner'], ['🪝', 'Fracht-Ausleger'],
      ['🧷', 'Notfall-Sicherung'], ['🎯', 'Ziel-Erfassung'],
    ],
    opts: [
      ['Alpha', 'Beta', 'Gamma'], ['1', '2', '3', '4'], ['Min', 'Mittel', 'Max'], ['Aus', 'Standby', 'Voll'],
      ['Rot', 'Gelb', 'Grün'], ['Backbord', 'Mitte', 'Steuerbord'], ['0 %', '50 %', '100 %'], ['Delta', 'Sigma', 'Omega'],
    ],
    planets: ['Orbitalstation Kepler', 'Nebel von Aurin', 'Eismond Tessar', 'Gasriese Volund', 'Asteroidengürtel Kreos',
      'Wüstenwelt Ashar', 'Ringwelt Pelagos', 'Kolonie Neu-Linz', 'Pulsar Vega-9', 'Ereignishorizont Charon'],
    press: ['auslösen!', 'betätigen!', 'zünden!'],
    on: 'aktivieren!', off: 'deaktivieren!', set: (o) => `auf „${o}“ setzen!`,
    over: 'Hüllenbruch! Mission gescheitert.',
  },
  kids: {
    parts: [
      ['🍌', 'Bananen-Schild'], ['✨', 'Glitzer-Turbo'], ['📡', 'Wackel-Antenne'], ['😂', 'Kicher-Kompressor'],
      ['💨', 'Pups-Düse'], ['🌀', 'Sternen-Mixer'], ['🫧', 'Blubber-Pumpe'], ['🐭', 'Quietsch-Ventil'],
      ['🐌', 'Schnecken-Bremse'], ['🍬', 'Zucker-Reaktor'], ['🧦', 'Socken-Laser'], ['🥒', 'Gurken-Radar'],
      ['🧸', 'Plüsch-Kanone'], ['🐝', 'Brummel-Motor'], ['☕', 'Kakao-Kühler'], ['💎', 'Funkel-Sensor'],
      ['🪱', 'Zappel-Spule'], ['🍿', 'Popcorn-Gebläse'], ['🎡', 'Wirbel-Kurbel'], ['🍝', 'Nudel-Navigator'],
      ['😴', 'Schnarch-Sirene'], ['📯', 'Tröt-Hupe'], ['🟢', 'Glibber-Tank'], ['🌈', 'Regenbogen-Kabel'],
      ['🧲', 'Mond-Magnet'], ['☄️', 'Kometen-Kamm'], ['🍪', 'Krümel-Filter'], ['🦘', 'Hüpf-Generator'],
      ['🤗', 'Kuschel-Gravitator'], ['🐟', 'Fischstäbchen-Funk'], ['🧀', 'Käse-Kompass'], ['🎈', 'Ballon-Booster'],
      ['🦷', 'Zahnputz-Rakete'], ['🍕', 'Pizza-Propeller'], ['🐧', 'Pinguin-Pedal'], ['🎺', 'Trompeten-Tank'],
      ['🥨', 'Brezel-Bremse'], ['🪐', 'Ring-Rüttler'], ['🦆', 'Enten-Echolot'], ['🧁', 'Muffin-Motor'],
      ['🌶️', 'Chili-Zünder'], ['🐢', 'Schildkröten-Schub'],
    ],
    opts: [
      ['1', '2', '3'], ['1', '2', '3', '4'], ['Rot', 'Gelb', 'Blau'], ['Leise', 'Laut', 'Volle Pulle'],
      ['Mini', 'Mittel', 'Mega'], ['Links', 'Mitte', 'Rechts'], ['Grün', 'Lila', 'Orange'],
    ],
    planets: ['Mondbasis Mampf', 'Planet Wackelpudding', 'Gurkennebel', 'Zuckerwatte-Galaxie', 'Schnarchkomet',
      'Planet Pups', 'Sockenstern', 'Kakao-Krater', 'Glitzerwelt', 'Planet Quatsch'],
    press: ['drücken!'],
    on: 'EINschalten!', off: 'AUSschalten!', set: (o) => `auf „${o}“ stellen!`,
    over: 'Raumschiff kaputt!',
  },
};
// Aussehen der Planeten: [hell, dunkel, Ring, Art]  Art: rock | gas | ice
const PLANET_LOOK = [
  ['#c9c9d9', '#5d5d78', false, 'rock'], ['#ff8fc4', '#8a2c63', true, 'gas'], ['#9be8ff', '#2e6c9a', false, 'ice'],
  ['#ffc27a', '#8a4b16', true, 'gas'], ['#a8a090', '#4a4238', false, 'rock'], ['#ffd27a', '#9a5a12', false, 'rock'],
  ['#8fd0ff', '#4a3fa0', true, 'gas'], ['#7be07b', '#24603a', false, 'rock'], ['#d9b3ff', '#5a2f9a', true, 'gas'],
  ['#ff7a5c', '#5a1020', false, 'ice'],
];

// ---------- Spielzustand -------------------------------------------------
const players = new Map(); // id -> Spieler
const controls = new Map(); // id -> Schalter
let phase = 'lobby'; // lobby | play | jump | over
let tempo = localStorage.getItem('crew_tempo') || 'normal';
if (!TEMPI[tempo]) tempo = 'normal';
let sector = 1, hull = 5, progress = 0, needed = 10, nextCtl = 1;
let phaseT = 0, slimeAt = 0, totalDone = 0;
let record = Number(localStorage.getItem('crew_record') || 0);
const HULL_MAX = 5;
let words = localStorage.getItem('crew_words') || 'erw';
if (!WORDS[words]) words = 'erw';
const W_ = () => WORDS[words];

function planet() { const i = (sector - 1) % PLANET_LOOK.length; return [W_().planets[i], ...PLANET_LOOK[i]]; }
function instrDuration() {
  const base = TEMPI[tempo].base;
  return Math.max(base * 0.45, base * (1 - (sector - 1) * 0.08)) * 1000;
}
function panelSize() { return Math.min(6, 3 + sector); }

// ---------- Netzwerk ----------------------------------------------------
let ws;
function connect() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${proto}://${location.host}`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'crew' })); reportPhase(); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
function wsSend(m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }
function sendTo(to, msg) { if (to !== 'kb') wsSend({ ...msg, to }); }
// Ambilight (LED-Leiste), Server drosselt und leitet an Home Assistant weiter
function licht(m) { wsSend({ t: 'licht', ...m }); }
const SEKTOR_LICHT = [[40, 80, 255], [150, 50, 255], [0, 200, 180]];
function toMenu() { wsSend({ t: 'menu' }); }
// Dem Server melden, ob gerade gespielt wird (sonst schaltet er die VM im Leerlauf ab)
function reportPhase() { wsSend({ t: 'phase', phase: phase === 'play' || phase === 'jump' ? 'race' : 'lobby' }); }

function stateMsg() {
  return { t: 'state', phase, sector, tempo, words, n: activePlayers().length, record, hull, planet: planet()[0], done: totalDone };
}
function pushState(to) {
  if (to) sendTo(to, stateMsg());
  else for (const p of players.values()) sendTo(p.id, stateMsg());
}
function activePlayers() { return [...players.values()].filter((p) => !p.gone); }

function onMsg(m) {
  if (m.t === 'join') {
    const old = players.get(m.id);
    const av = clamp(m.char | 0, 0, AVATARS.length - 1);
    if (old) {
      old.name = m.name; old.av = av;
      if (old.gone) { old.gone = 0; }
      pushState(m.id);
      if (phase === 'play' || phase === 'jump') {
        sendPanel(old);
        if (phase === 'play' && !old.instr) scheduleInstr(old, 1500);
      }
    } else {
      const p = { id: m.id, name: m.name, av, panel: [], instr: null, nextAt: 0, score: 0, gone: 0, slime: 0, flash: 0, flashCol: '' };
      players.set(m.id, p);
      pushState(m.id);
      if (phase === 'play' || phase === 'jump') {
        for (let i = 0; i < 3; i++) addControl(p);
        sendPanel(p);
        if (phase === 'play') scheduleInstr(p, 2500);
      }
    }
    renderLobby();
  } else if (m.t === 'leave') {
    const p = players.get(m.id);
    if (!p) return;
    if (phase === 'lobby' || phase === 'over') players.delete(m.id);
    else { p.gone = performance.now(); p.instr = null; } // kurz warten, vielleicht kommt das Handy zurück
    renderLobby();
  } else if (m.t === 'tempo') {
    if (TEMPI[m.v] && (phase === 'lobby' || phase === 'over')) { tempo = m.v; localStorage.setItem('crew_tempo', tempo); renderLobby(); pushState(); }
  } else if (m.t === 'words') {
    if (WORDS[m.v] && (phase === 'lobby' || phase === 'over')) { words = m.v; localStorage.setItem('crew_words', words); renderLobby(); pushState(); }
  } else if (m.t === 'start') {
    if (players.has(m.id) && (phase === 'lobby' || phase === 'over')) {
      if (TEMPI[m.tempo]) { tempo = m.tempo; localStorage.setItem('crew_tempo', tempo); }
      startGame();
    }
  } else if (m.t === 'act') {
    act(m.id, Number(m.c), m.v);
  } else if (m.t === 'slimeGone') {
    const p = players.get(m.id); if (p) p.slime = 0;
  } else if (m.t === 'goto') {
    location.href = m.display;
  }
}

// ---------- Ablauf ------------------------------------------------------
function startGame() {
  sector = 1; hull = HULL_MAX; totalDone = 0;
  for (const p of players.values()) p.score = 0;
  // Handys, die schon lange weg sind, nicht mitnehmen
  for (const [id, p] of players) if (p.gone) players.delete(id);
  licht({ aktion: 'blitz', rgb: [0, 230, 255] });
  startSector();
}

function startSector() {
  phase = 'play';
  progress = 0;
  const n = activePlayers().length;
  needed = 3 * n + 2 + 2 * sector;
  buildPanels();
  const now = performance.now();
  phaseT = now;
  slimeAt = now + rnd(20000, 30000);
  activePlayers().forEach((p, i) => { p.instr = null; p.slime = 0; scheduleInstr(p, 2500 + i * 1200); });
  pushState();
  for (const p of activePlayers()) sendPanel(p);
  reportPhase();
  renderLobby();
  licht({ aktion: 'farbe', rgb: SEKTOR_LICHT[(sector - 1) % SEKTOR_LICHT.length], hell: 140, effekt: 'None' });
  banner(`Sektor ${sector}`, `Ziel: ${planet()[0]}`);
}

function buildPanels() {
  controls.clear();
  const names = shuffle(W_().parts);
  let ni = 0;
  for (const p of activePlayers()) {
    p.panel = [];
    for (let i = 0; i < panelSize(); i++) addControl(p, names[ni++ % names.length]);
  }
}

function addControl(p, part) {
  if (!part) {
    const used = new Set([...controls.values()].map((c) => c.name));
    part = shuffle(W_().parts).find((x) => !used.has(x[1])) || pick(W_().parts);
  }
  const r = Math.random();
  const type = r < 0.34 ? 'button' : r < 0.68 ? 'toggle' : 'select';
  const c = { id: nextCtl++, owner: p.id, type, emoji: part[0], name: part[1], val: 0, opts: null };
  if (type === 'select') { c.opts = pick(W_().opts); c.val = Math.floor(Math.random() * c.opts.length); }
  if (type === 'toggle') c.val = Math.random() < 0.5 ? 1 : 0;
  controls.set(c.id, c);
  p.panel.push(c.id);
  return c;
}

function sendPanel(p) {
  const ctls = p.panel.map((id) => controls.get(id)).filter(Boolean)
    .map((c) => ({ id: c.id, type: c.type, emoji: c.emoji, name: c.name, opts: c.opts, val: c.val }));
  sendTo(p.id, { t: 'panel', ctls });
  sendInstr(p);
}

function sendInstr(p) {
  if (!p.instr) { sendTo(p.id, { t: 'instr', none: true }); return; }
  const left = Math.max(0, p.instr.dur - (performance.now() - p.instr.t0));
  sendTo(p.id, { t: 'instr', text: p.instr.text, emoji: p.instr.emoji, dur: p.instr.dur, left });
}

function scheduleInstr(p, delay) { p.instr = null; p.nextAt = performance.now() + delay; sendInstr(p); }

function makeInstr(p) {
  const busy = new Set(activePlayers().filter((q) => q.instr).map((q) => q.instr.cid));
  let pool = [...controls.values()].filter((c) => !busy.has(c.id) && c.id !== p.lastCid && players.get(c.owner) && !players.get(c.owner).gone);
  if (!pool.length) return null;
  // Meistens einen Schalter von jemand anderem – damit man rufen muss
  if (activePlayers().length > 1 && Math.random() < 0.75) {
    const others = pool.filter((c) => c.owner !== p.id);
    if (others.length) pool = others;
  }
  const c = pick(pool);
  let val = 0, text = '';
  if (c.type === 'button') text = `${c.name} ${pick(W_().press)}`;
  else if (c.type === 'toggle') { val = c.val ? 0 : 1; text = `${c.name} ${val ? W_().on : W_().off}`; }
  else {
    const choices = c.opts.map((_, i) => i).filter((i) => i !== c.val);
    val = pick(choices);
    text = `${c.name} ${W_().set(c.opts[val])}`;
  }
  p.lastCid = c.id;
  return { cid: c.id, val, text, emoji: c.emoji, t0: performance.now(), dur: instrDuration() };
}

function act(pid, cid, v) {
  if (phase !== 'play') return;
  const c = controls.get(cid);
  if (!c || c.owner !== pid) return;
  if (c.type === 'toggle') c.val = v ? 1 : 0;
  else if (c.type === 'select') c.val = clamp(Number(v) | 0, 0, c.opts.length - 1);
  for (const q of activePlayers()) {
    const ins = q.instr;
    if (!ins || ins.cid !== cid) continue;
    if (c.type === 'button' || c.val === ins.val) success(q, players.get(pid));
  }
}

function success(q, actor) {
  q.instr = null;
  q.score++;
  totalDone++;
  progress++;
  q.flash = 1; q.flashCol = '#3ccf4e';
  sendTo(q.id, { t: 'ok' });
  if (actor && actor !== q) { actor.flash = 1; actor.flashCol = '#3ccf4e'; sendTo(actor.id, { t: 'buzz', ms: 40 }); }
  sparkle(q);
  licht({ aktion: 'blitz', rgb: [0, 255, 60] });
  if (progress >= needed) { jump(); return; }
  scheduleInstr(q, 700);
}

function fail(p) {
  p.instr = null;
  p.flash = 1; p.flashCol = '#ff4f6d';
  sendTo(p.id, { t: 'fail' });
  hull--;
  hitShip();
  if (hull <= 0) { gameOver(); return; }
  if (hull === 1) licht({ aktion: 'farbe', rgb: [255, 0, 0], hell: 180, effekt: 'Pulse' });
  pushState();
  scheduleInstr(p, 1500);
}

function jump() {
  phase = 'jump';
  phaseT = performance.now();
  for (const p of players.values()) { p.instr = null; sendInstr(p); }
  hull = Math.min(HULL_MAX, hull + 1);
  licht({ aktion: 'blitz', rgb: [255, 255, 255] });
  banner('Hyperraum-Sprung!', `${planet()[0]} erreicht!`);
  pushState();
}

function gameOver() {
  phase = 'over';
  licht({ aktion: 'farbe', rgb: [255, 20, 0], hell: 140, effekt: 'Flicker' });
  phaseT = performance.now();
  const reached = sector - 1;
  if (reached > record) { record = reached; localStorage.setItem('crew_record', record); }
  for (const p of players.values()) p.instr = null;
  for (const [id, p] of players) if (p.gone) players.delete(id);
  pushState();
  reportPhase();
  showOver();
  renderLobby();
}

function tick(now) {
  if (phase === 'play') {
    for (const p of activePlayers()) {
      if (p.instr && now - p.instr.t0 > p.instr.dur) { fail(p); if (phase !== 'play') return; }
      else if (!p.instr && p.nextAt && now >= p.nextAt) {
        p.nextAt = 0;
        p.instr = makeInstr(p);
        if (!p.instr) p.nextAt = now + 1000;
        sendInstr(p);
      }
    }
    // Weltraum-Schleim ab Sektor 2 (gemütlich ab 3): ein Handy muss frei gewischt werden
    const slimeFrom = tempo === 'gemuetlich' ? 3 : 2;
    if (sector >= slimeFrom && now > slimeAt) {
      slimeAt = now + rnd(18000, 30000);
      const free = activePlayers().filter((p) => !p.slime);
      if (free.length) { const p = pick(free); p.slime = 1; sendTo(p.id, { t: 'slime' }); blob(p); }
    }
    // Handys, die zu lange weg sind: ihre Schalter an die anderen verteilen
    for (const [id, p] of players) {
      if (p.gone && now - p.gone > 12000) {
        players.delete(id);
        const rest = activePlayers();
        if (!rest.length) { phase = 'lobby'; reportPhase(); renderLobby(); return; }
        p.panel.forEach((cid, i) => { const q = rest[i % rest.length]; const c = controls.get(cid); if (c) { c.owner = q.id; q.panel.push(cid); } });
        for (const q of rest) sendPanel(q);
        renderLobby();
      }
    }
  } else if (phase === 'jump' && now - phaseT > 5000) {
    sector++;
    startSector();
  }
}

// ---------- Lobby / Anzeigen (HTML) -------------------------------------
function renderLobby() {
  const show = phase === 'lobby' || phase === 'over';
  $('lobby').style.display = phase === 'lobby' ? 'flex' : 'none';
  if (!show) $('over').style.display = 'none';
  const box = $('players');
  box.textContent = '';
  const list = [...players.values()];
  for (let i = 0; i < Math.max(2, list.length); i++) {
    const p = list[i];
    const d = document.createElement('div');
    d.className = 'pl' + (p ? '' : ' emptyslot');
    const e = document.createElement('span'); e.className = 'e';
    e.textContent = p ? AVATARS[p.av].e : '❔';
    d.append(e, p ? p.name : 'frei');
    if (p) d.style.borderLeftColor = AVATARS[p.av].c;
    box.append(d);
  }
  $('tempo').textContent = `${TEMPI[tempo].emoji} Tempo: ${TEMPI[tempo].name} · Begriffe: ${WORDSETS[words]}`;
  $('record').textContent = record ? `🏆 Rekord: ${record} Planet${record === 1 ? '' : 'en'}` : '';
  $('hint').textContent = list.length >= 2 ? 'Am Handy „Abflug!“ tippen' : list.length === 1 ? 'Allein geht’s auch – zu zweit ist’s lustiger!' : 'Mit dem Handy beitreten (2–6 Spieler)';
}

function showOver() {
  $('over').style.display = 'flex';
  const reached = sector - 1;
  $('overTitle').textContent = W_().over;
  $('overText').textContent = reached ? `Ihr habt ${reached} Planet${reached === 1 ? '' : 'en'} erreicht und ${totalDone} Aufgaben geschafft.` : `Ihr habt ${totalDone} Aufgaben geschafft. Nochmal!`;
  $('overRecord').textContent = reached && reached >= record ? '🏆 Neuer Rekord!' : record ? `Rekord: ${record}` : '';
  const rows = $('overRows'); rows.textContent = '';
  for (const p of [...players.values()].sort((a, b) => b.score - a.score)) {
    const r = document.createElement('div'); r.className = 'row';
    const e = document.createElement('span'); e.textContent = AVATARS[p.av].e;
    const n = document.createElement('span'); n.textContent = p.name;
    const s = document.createElement('span'); s.className = 's'; s.textContent = `${p.score} ✔`;
    r.append(e, n, s); rows.append(r);
  }
}

let bannerText = null;
function banner(a, b) { bannerText = { a, b, t: performance.now() }; }

async function initQr() {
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

// ---------- Bild (Canvas 2D, 1920x1080 logisch) -------------------------
const cv = $('cv');
const g = cv.getContext('2d');
const W = 1920, H = 1080;
function resize() {
  cv.width = Math.min(innerWidth, 1920); cv.height = Math.round(cv.width * H / W);
  cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
}
addEventListener('resize', resize); resize();

const bg = document.createElement('canvas'); bg.width = 480; bg.height = 270;
{
  const b = bg.getContext('2d');
  const gr = b.createLinearGradient(0, 0, 0, 270);
  gr.addColorStop(0, '#120f33'); gr.addColorStop(1, '#2a1650');
  b.fillStyle = gr; b.fillRect(0, 0, 480, 270);
  for (const [x, y, r, c] of [[90, 60, 120, 'rgba(255,79,139,.18)'], [380, 210, 150, 'rgba(46,134,255,.16)'], [250, 120, 90, 'rgba(143,91,255,.12)']]) {
    const n = b.createRadialGradient(x, y, 0, x, y, r); n.addColorStop(0, c); n.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = n; b.fillRect(0, 0, 480, 270);
  }
}
const stars = Array.from({ length: 200 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(0.2, 1) }));
const rocks = []; // Asteroiden
const fx = []; // Funken
let shake = 0, hitFlash = 0;

function hitShip() {
  shake = 1; hitFlash = 1;
  rocks.push({ x: W + 80, y: rnd(380, 600), vx: -1900, vy: 0, r: rnd(50, 70), rot: 0, hit: true });
}
function sparkle(p) {
  const i = activePlayers().indexOf(p);
  const [x, y] = chipPos(i, activePlayers().length);
  for (let k = 0; k < 14; k++) fx.push({ x, y: y - 40, vx: rnd(-250, 250), vy: rnd(-600, -250), life: 1, c: pick(['#ffd23f', '#3ccf4e', '#fff']) });
}
function blob(p) {
  const i = activePlayers().indexOf(p);
  const [x, y] = chipPos(i, activePlayers().length);
  for (let k = 0; k < 10; k++) fx.push({ x, y: y - 40, vx: rnd(-200, 200), vy: rnd(-400, -100), life: 1, c: '#7cff4f' });
}
function chipPos(i, n) {
  const w = 270, gap = 20, total = n * w + (n - 1) * gap;
  return [W / 2 - total / 2 + i * (w + gap) + w / 2, 990];
}

// Raumschiff einmal vorzeichnen (statische Teile), dann nur noch als Bild einsetzen
const SHIP = document.createElement('canvas'); SHIP.width = 900; SHIP.height = 560;
const SX = 450, SY = 280; // Ursprung im Bild
function hullPath(c) {
  c.beginPath();
  c.moveTo(-280, -78); c.lineTo(110, -86);
  c.quadraticCurveTo(330, -78, 400, 6);
  c.quadraticCurveTo(330, 84, 110, 88);
  c.lineTo(-280, 82);
  c.quadraticCurveTo(-298, 2, -280, -78);
  c.closePath();
}
function wing(c, pts, dark) {
  const gr = c.createLinearGradient(pts[0][0], pts[0][1], pts[1][0], pts[1][1]);
  gr.addColorStop(0, dark ? '#294a8c' : '#5aa0ff'); gr.addColorStop(1, dark ? '#101e40' : '#1d3f8a');
  c.fillStyle = gr; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill();
  c.lineWidth = 5; c.strokeStyle = '#141838'; c.stroke();
  // helle Vorderkante
  c.strokeStyle = dark ? 'rgba(150,180,255,.25)' : 'rgba(200,225,255,.8)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(pts[3][0], pts[3][1]); c.lineTo(pts[2][0], pts[2][1]); c.stroke();
  // orange Flügelspitze
  c.fillStyle = '#ff9f1c'; c.beginPath();
  const [a, b] = [pts[1], pts[2]];
  c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] + (pts[3][0] - b[0]) * 0.12, b[1] + (pts[3][1] - b[1]) * 0.12); c.lineTo(a[0] + (pts[0][0] - a[0]) * 0.12, a[1] + (pts[0][1] - a[1]) * 0.12); c.closePath(); c.fill();
}
{
  const c = SHIP.getContext('2d');
  c.translate(SX, SY);
  c.lineJoin = 'round';
  // hinterer (ferner) Flügel
  wing(c, [[-150, 30], [-330, 200], [-250, 206], [40, 50]], true);
  // Rückenflosse
  wing(c, [[-170, -70], [-300, -215], [-235, -220], [-60, -78]], false);
  // Triebwerksblock mit zwei Düsen
  for (const ny of [-38, 38]) {
    const gr = c.createLinearGradient(0, ny - 34, 0, ny + 34);
    gr.addColorStop(0, '#8a90a8'); gr.addColorStop(0.5, '#4a4f68'); gr.addColorStop(1, '#23263a');
    c.fillStyle = gr; c.beginPath();
    c.moveTo(-270, ny - 26); c.lineTo(-345, ny - 34); c.lineTo(-345, ny + 34); c.lineTo(-270, ny + 26); c.closePath(); c.fill();
    c.lineWidth = 5; c.strokeStyle = '#141838'; c.stroke();
    c.fillStyle = '#1a1c2e'; c.beginPath(); c.ellipse(-345, ny, 9, 33, 0, 0, 7); c.fill();
  }
  // Rumpf
  const body = c.createLinearGradient(0, -90, 0, 90);
  body.addColorStop(0, '#f7f9ff'); body.addColorStop(0.35, '#dfe4f4'); body.addColorStop(0.7, '#a9b1cf'); body.addColorStop(1, '#5d6488');
  c.fillStyle = body; hullPath(c); c.fill();
  c.save(); hullPath(c); c.clip();
  // dunkle Unterseite
  c.fillStyle = 'rgba(30,36,80,.28)'; c.fillRect(-320, 48, 760, 60);
  // Glanzlicht oben
  const shine = c.createLinearGradient(0, -86, 0, -40);
  shine.addColorStop(0, 'rgba(255,255,255,.9)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = shine; c.fillRect(-300, -90, 700, 50);
  // Zierstreifen
  const st = c.createLinearGradient(-300, 0, 400, 0);
  st.addColorStop(0, '#ff4f6d'); st.addColorStop(1, '#ff9f1c');
  c.fillStyle = st; c.fillRect(-320, 30, 760, 14);
  c.fillStyle = '#2ee6d6'; c.fillRect(-320, 46, 760, 3);
  // Plattenfugen und Nieten
  c.strokeStyle = 'rgba(40,50,95,.35)'; c.lineWidth = 2;
  for (const px of [-230, -110, 10, 130]) { c.beginPath(); c.moveTo(px, -100); c.lineTo(px, 100); c.stroke(); }
  c.beginPath(); c.moveTo(-320, -48); c.lineTo(200, -48); c.stroke();
  c.fillStyle = 'rgba(40,50,95,.45)';
  for (const px of [-230, -110, 10, 130]) for (let ry = -70; ry <= 70; ry += 20) { c.beginPath(); c.arc(px + 7, ry, 2.2, 0, 7); c.fill(); }
  // Kennung
  c.fillStyle = 'rgba(40,50,95,.55)'; c.font = '900 22px system-ui, sans-serif'; c.textBaseline = 'middle';
  c.fillText('FX-01', -265, 66);
  c.restore();
  c.lineWidth = 6; c.strokeStyle = '#141838'; hullPath(c); c.stroke();
  // Cockpit-Kuppel
  c.save();
  c.beginPath(); c.moveTo(190, -80); c.quadraticCurveTo(300, -110, 360, -30); c.quadraticCurveTo(290, -20, 190, -40); c.closePath();
  const glass = c.createLinearGradient(200, -100, 330, -20);
  glass.addColorStop(0, '#bff4ff'); glass.addColorStop(0.5, '#3aa6d8'); glass.addColorStop(1, '#123a6a');
  c.fillStyle = glass; c.fill(); c.lineWidth = 5; c.strokeStyle = '#141838'; c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(215, -72); c.quadraticCurveTo(270, -90, 305, -68); c.stroke();
  c.restore();
  // vorderer Flügel
  wing(c, [[-170, 46], [-320, 238], [-200, 244], [80, 64]], false);
  // Antennen-Mast
  c.strokeStyle = '#141838'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, -84); c.lineTo(85, -140); c.stroke();
}

function drawShip(t, x, y) {
  g.save();
  g.translate(x, y);
  // Triebwerksflammen (leuchtend, additiv)
  const fl = 1 + Math.sin(t * 31) * 0.1 + Math.sin(t * 17) * 0.06 + (phase === 'jump' ? 1.1 : 0);
  g.globalCompositeOperation = 'lighter';
  for (const ny of [-38, 38]) {
    const glow = g.createRadialGradient(-350, ny, 5, -350, ny, 120 * fl);
    glow.addColorStop(0, 'rgba(120,200,255,.55)'); glow.addColorStop(1, 'rgba(120,200,255,0)');
    g.fillStyle = glow; g.beginPath(); g.arc(-350, ny, 120 * fl, 0, 7); g.fill();
    for (const [len, w, col] of [[230, 30, 'rgba(255,90,60,.55)'], [170, 22, 'rgba(255,190,60,.75)'], [100, 13, 'rgba(255,255,230,.95)']]) {
      const L = len * fl;
      const gr = g.createLinearGradient(-345, 0, -345 - L, 0);
      gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,80,40,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(-345, ny - w); g.quadraticCurveTo(-345 - L * 0.5, ny - w * 0.7, -345 - L, ny); g.quadraticCurveTo(-345 - L * 0.5, ny + w * 0.7, -345, ny + w); g.closePath(); g.fill();
    }
  }
  g.globalCompositeOperation = 'source-over';
  g.drawImage(SHIP, -SX, -SY);
  // Blinklicht an der Antenne
  const blink = (t % 1.2) < 0.25;
  g.fillStyle = blink ? '#ff4f6d' : '#5a2030';
  g.beginPath(); g.arc(85, -144, 9, 0, 7); g.fill();
  if (blink) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,79,109,.35)'; g.beginPath(); g.arc(85, -144, 26, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over'; }
  // Bullaugen mit der Crew
  const crew = activePlayers();
  const n = Math.max(crew.length, 2);
  const x0 = -205, x1 = 150, r = n > 4 ? 31 : 40;
  for (let i = 0; i < n; i++) {
    const px = x0 + i * ((x1 - x0) / (n - 1)), py = -8;
    const ring = g.createLinearGradient(px, py - r - 9, px, py + r + 9);
    ring.addColorStop(0, '#ffffff'); ring.addColorStop(1, '#6a7090');
    g.fillStyle = ring; g.beginPath(); g.arc(px, py, r + 9, 0, 7); g.fill();
    g.lineWidth = 4; g.strokeStyle = '#141838'; g.stroke();
    const p = crew[i];
    const glass = g.createRadialGradient(px - r * 0.3, py - r * 0.4, 2, px, py, r);
    glass.addColorStop(0, p ? (p.flash > 0 ? p.flashCol : '#bdeaff') : '#5a6390');
    glass.addColorStop(1, p ? (p.flash > 0 ? p.flashCol : '#3a86c8') : '#262c55');
    g.fillStyle = glass; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill();
    if (p) {
      g.font = `${r * 1.25}px "Noto Color Emoji", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(AVATARS[p.av].e, px, py + 4 + Math.sin(t * 3 + i) * 3);
      if (p.slime) { g.fillStyle = 'rgba(124,255,79,.65)'; g.beginPath(); g.arc(px, py, r, 0, 7); g.fill(); }
    }
    // Glasreflex
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(px, py, r * 0.72, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  }
  // Schutzschild-Treffer
  if (hitFlash > 0) {
    g.globalCompositeOperation = 'lighter';
    const sh = g.createRadialGradient(40, 0, 200, 40, 0, 420);
    sh.addColorStop(0, 'rgba(255,79,109,0)'); sh.addColorStop(0.85, `rgba(255,79,109,${0.45 * hitFlash})`); sh.addColorStop(1, 'rgba(255,79,109,0)');
    g.fillStyle = sh; g.beginPath(); g.ellipse(40, 0, 430, 270, 0, 0, 7); g.fill();
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
}

// Planeten: je Sektor einmal vorzeichnen
const planetCache = new Map();
function seeded(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
function planetSprite() {
  const idx = (sector - 1) % PLANET_LOOK.length;
  if (planetCache.has(idx)) return planetCache.get(idx);
  const [, c1, c2, ring, kind] = planet();
  const cv2 = document.createElement('canvas'); cv2.width = 1100; cv2.height = 700;
  const c = cv2.getContext('2d'); c.translate(550, 350);
  const R = 240, rr = seeded(idx * 977 + 13);
  const ringPath = (front) => { c.beginPath(); c.ellipse(0, 0, R * 1.85, R * 0.42, -0.28, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); };
  const drawRing = (front) => {
    for (const [w, a] of [[46, 0.35], [26, 0.5], [8, 0.7]]) { c.lineWidth = w; c.strokeStyle = `rgba(255,240,220,${a})`; ringPath(front); c.stroke(); }
  };
  if (ring) drawRing(false);
  // Atmosphäre
  const atm = c.createRadialGradient(0, 0, R * 0.95, 0, 0, R * 1.18);
  atm.addColorStop(0, c1 + '88'); atm.addColorStop(1, c1 + '00');
  c.fillStyle = atm; c.beginPath(); c.arc(0, 0, R * 1.18, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, R, 0, 7); c.clip();
  const base = c.createRadialGradient(-R * 0.4, -R * 0.4, R * 0.1, 0, 0, R * 1.1);
  base.addColorStop(0, c1); base.addColorStop(1, c2);
  c.fillStyle = base; c.fillRect(-R, -R, 2 * R, 2 * R);
  if (kind === 'gas') {
    for (let i = 0; i < 9; i++) {
      const y = -R + (i + rr()) * (2 * R / 9);
      c.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.14)';
      c.beginPath(); c.moveTo(-R, y);
      for (let x = -R; x <= R; x += 20) c.lineTo(x, y + Math.sin(x / 40 + i) * 6);
      c.lineTo(R, y + 22 + rr() * 18); c.lineTo(-R, y + 22 + rr() * 18); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(R * 0.25, R * 0.3, 42, 22, 0, 0, 7); c.fill();
  } else if (kind === 'rock') {
    for (let i = 0; i < 16; i++) {
      const x = (rr() - 0.5) * 1.8 * R, y = (rr() - 0.5) * 1.8 * R, s = 10 + rr() * 34;
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, s, Math.PI * 0.9, Math.PI * 1.7); c.stroke();
    }
  } else {
    c.fillStyle = 'rgba(255,255,255,.75)';
    c.beginPath(); c.ellipse(0, -R * 0.95, R * 0.8, R * 0.28, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(0, R * 0.98, R * 0.7, R * 0.22, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3;
    for (let i = 0; i < 9; i++) { c.beginPath(); let x = (rr() - 0.5) * 1.6 * R, y = (rr() - 0.5) * 1.2 * R; c.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rr() - 0.5) * 90; y += (rr() - 0.5) * 60; c.lineTo(x, y); } c.stroke(); }
  }
  // Schattenseite (Licht von oben links)
  const sh = c.createRadialGradient(-R * 0.55, -R * 0.55, R * 0.5, -R * 0.2, -R * 0.2, R * 1.6);
  sh.addColorStop(0, 'rgba(0,0,20,0)'); sh.addColorStop(0.55, 'rgba(0,0,20,.15)'); sh.addColorStop(1, 'rgba(0,0,20,.8)');
  c.fillStyle = sh; c.fillRect(-R, -R, 2 * R, 2 * R);
  c.restore();
  if (ring) drawRing(true);
  planetCache.set(idx, cv2);
  return cv2;
}

function drawPlanet(t) {
  const f = phase === 'jump' ? 1 : clamp(progress / needed, 0, 1);
  const r = 40 + f * 210;
  const x = 1640 - f * 60, y = 330;
  const s = r / 240;
  g.drawImage(planetSprite(), x - 550 * s, y - 350 * s, 1100 * s, 700 * s);
}

function heart(x, y, s, full) {
  g.fillStyle = full ? '#ff4f6d' : 'rgba(255,255,255,.18)';
  g.beginPath();
  g.moveTo(x, y + s * 0.35);
  g.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.35);
  g.bezierCurveTo(x - s * 0.5, y + s * 0.65, x, y + s * 0.85, x, y + s);
  g.bezierCurveTo(x, y + s * 0.85, x + s * 0.5, y + s * 0.65, x + s * 0.5, y + s * 0.35);
  g.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.35);
  g.fill();
}

function drawHud(now) {
  g.textBaseline = 'middle';
  // oben links: Sektor + Ziel
  g.fillStyle = 'rgba(27,27,58,.75)'; roundRect(30, 26, 820, 120, 28); g.fill();
  g.fillStyle = '#ffd23f'; g.font = '900 46px system-ui, sans-serif'; g.textAlign = 'left';
  g.fillText(`Sektor ${sector}`, 60, 66);
  g.fillStyle = '#fff'; g.font = '700 32px system-ui, sans-serif';
  g.fillText(`Ziel: ${planet()[0]}`, 300, 66);
  // Fortschritt
  const f = phase === 'jump' ? 1 : clamp(progress / needed, 0, 1);
  g.fillStyle = '#2c2c5a'; roundRect(60, 104, 760, 24, 12); g.fill();
  g.fillStyle = '#3ccf4e'; roundRect(60, 104, Math.max(24, 760 * f), 24, 12); g.fill();
  // oben rechts: Hülle
  g.fillStyle = 'rgba(27,27,58,.75)'; roundRect(1500, 26, 390, 90, 28); g.fill();
  g.fillStyle = '#fff'; g.font = '700 28px system-ui, sans-serif'; g.textAlign = 'left';
  g.fillText('Hülle', 1525, 71);
  for (let i = 0; i < HULL_MAX; i++) heart(1640 + i * 52, 48, 46, i < hull);
  // unten: Crew mit Zeit-Ringen
  const crew = activePlayers();
  crew.forEach((p, i) => {
    const [x, y] = chipPos(i, crew.length);
    g.fillStyle = 'rgba(27,27,58,.85)'; roundRect(x - 135, y - 60, 270, 120, 26); g.fill();
    g.fillStyle = AVATARS[p.av].c; roundRect(x - 135, y - 60, 14, 120, 7); g.fill();
    // Zeit-Ring
    let frac = 0;
    if (p.instr) frac = 1 - (now - p.instr.t0) / p.instr.dur;
    const cx = x - 70;
    g.lineWidth = 10; g.strokeStyle = '#2c2c5a'; g.beginPath(); g.arc(cx, y, 42, 0, 7); g.stroke();
    if (frac > 0) {
      g.strokeStyle = frac > 0.5 ? '#3ccf4e' : frac > 0.25 ? '#ffd23f' : '#ff4f6d';
      g.beginPath(); g.arc(cx, y, 42, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); g.stroke();
    }
    if (p.flash > 0) { g.fillStyle = p.flashCol; g.globalAlpha = p.flash * 0.6; g.beginPath(); g.arc(cx, y, 36, 0, 7); g.fill(); g.globalAlpha = 1; }
    g.font = '44px "Noto Color Emoji", sans-serif'; g.textAlign = 'center';
    g.fillText(p.slime ? '🟢' : AVATARS[p.av].e, cx, y + 3);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '800 30px system-ui, sans-serif';
    g.fillText(p.name.slice(0, 9), x - 16, y - 16);
    g.fillStyle = '#ffd23f'; g.font = '700 26px system-ui, sans-serif';
    g.fillText(`${p.score} ✔`, x - 16, y + 22);
  });
}

function roundRect(x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

let last = performance.now(), lastDraw = 0;
function frame(now) {
  requestAnimationFrame(frame);
  tick(now);
  // Lobby: 15 fps, sonst 30 fps – schont die Iris 540
  const fpsGap = phase === 'lobby' ? 66 : 33;
  if (now - lastDraw < fpsGap - 2) return;
  lastDraw = now;
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  const t = now / 1000;
  const s = cv.width / W;
  g.setTransform(s, 0, 0, s, 0, 0);
  g.drawImage(bg, 0, 0, W, H);

  // Sterne
  const speed = phase === 'jump' ? 4200 : phase === 'over' ? 60 : 380;
  g.fillStyle = '#fff';
  for (const st of stars) {
    st.x -= speed * st.z * dt;
    if (st.x < -60) { st.x = W + rnd(0, 60); st.y = rnd(0, H); }
    g.globalAlpha = 0.3 + st.z * 0.7;
    if (phase === 'jump') g.fillRect(st.x, st.y, 60 * st.z, 3);
    else g.fillRect(st.x, st.y, 3 * st.z + 1, 3 * st.z + 1);
  }
  g.globalAlpha = 1;

  if (phase !== 'lobby') drawPlanet(t);

  // Asteroiden
  if (phase === 'play' && Math.random() < dt * 0.25) rocks.push({ x: W + 80, y: rnd(150, 900), vx: rnd(-500, -260), vy: rnd(-30, 30), r: rnd(18, 40), rot: 0 });
  for (let i = rocks.length - 1; i >= 0; i--) {
    const r = rocks[i];
    r.x += r.vx * dt; r.y += r.vy * dt; r.rot += dt * 2;
    if (r.hit && r.x < 980) { rocks.splice(i, 1); for (let k = 0; k < 16; k++) fx.push({ x: r.x, y: r.y, vx: rnd(-500, 300), vy: rnd(-400, 400), life: 1, c: pick(['#a58b6f', '#ff9f1c', '#ff4f6d']) }); continue; }
    if (r.x < -100) { rocks.splice(i, 1); continue; }
    g.save(); g.translate(r.x, r.y); g.rotate(r.rot);
    g.fillStyle = '#8a7560'; g.beginPath();
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2, rr = r.r * (0.8 + ((k * 37) % 5) / 12); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.fill();
    g.fillStyle = '#6b5947'; g.beginPath(); g.arc(r.r * 0.25, -r.r * 0.2, r.r * 0.22, 0, 7); g.fill();
    g.restore();
  }

  // Schiff
  shake = Math.max(0, shake - dt * 2.5); hitFlash = Math.max(0, hitFlash - dt * 1.8);
  const sx = 760 + (Math.random() - 0.5) * shake * 40 + (phase === 'jump' ? Math.min(1, (now - phaseT) / 1500) * 120 : 0);
  const sy = 520 + Math.sin(t * 1.6) * 14 + (Math.random() - 0.5) * shake * 40;
  if (phase !== 'lobby') drawShip(t, sx, sy);
  else drawShip(t, W / 2, 900);

  // Funken
  for (let i = fx.length - 1; i >= 0; i--) {
    const f = fx[i]; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 700 * dt; f.life -= dt * 1.2;
    if (f.life <= 0) { fx.splice(i, 1); continue; }
    g.globalAlpha = f.life; g.fillStyle = f.c; g.fillRect(f.x - 6, f.y - 6, 12, 12);
  }
  g.globalAlpha = 1;
  for (const p of players.values()) p.flash = Math.max(0, p.flash - dt * 2);

  if (phase === 'play' || phase === 'jump') drawHud(now);

  // Banner (Sektor-Start, Sprung)
  if (bannerText && phase !== 'lobby') {
    const a = (now - bannerText.t) / 1000;
    if (a > 3.2) bannerText = null;
    else {
      g.globalAlpha = clamp(Math.min(a * 4, (3.2 - a) * 3), 0, 1);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = '900 120px system-ui, sans-serif'; g.lineWidth = 16; g.strokeStyle = '#1b1b3a';
      g.strokeText(bannerText.a, W / 2, 230); g.fillStyle = '#ffd23f'; g.fillText(bannerText.a, W / 2, 230);
      g.font = '800 54px system-ui, sans-serif'; g.lineWidth = 10;
      g.strokeText(bannerText.b, W / 2, 330); g.fillStyle = '#fff'; g.fillText(bannerText.b, W / 2, 330);
      g.globalAlpha = 1;
    }
  }
  if (phase === 'play' && hull === 1) {
    g.fillStyle = `rgba(255,79,109,${0.12 + Math.sin(t * 6) * 0.08})`; g.fillRect(0, 0, W, H);
  }
}

// ---------- Tastatur am Fernseher ---------------------------------------
// Enter = Start, T = Tempo, Esc = Menü (im Spiel: Spiel abbrechen)
addEventListener('keydown', (e) => {
  if (e.code === 'KeyT' && (phase === 'lobby' || phase === 'over')) {
    const keys = Object.keys(TEMPI); tempo = keys[(keys.indexOf(tempo) + 1) % keys.length];
    localStorage.setItem('crew_tempo', tempo); renderLobby(); pushState();
  }
  if (e.code === 'Enter' && players.size && (phase === 'lobby' || phase === 'over')) startGame();
  if (e.code === 'Escape') { if (phase === 'lobby' || phase === 'over') toMenu(); else gameOver(); }
});

// Zum Testen im Browser: window.crew zeigt den Zustand
window.crew = { players, controls, get phase() { return phase; }, get progress() { return progress; }, get needed() { return needed; }, get hull() { return hull; }, get sector() { return sector; }, act, jump,
  slime(id) { const p = players.get(id); if (p) { p.slime = 1; sendTo(id, { t: 'slime' }); } } };

initQr();
renderLobby();
connect();
requestAnimationFrame(frame);
