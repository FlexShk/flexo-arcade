// Kritzel-Raten – Fernseher
// Der Fernseher rechnet das Spiel: Spieler, Reihenfolge, Begriffe, Punkte.
// Das Handy des Malers schickt Striche, die anderen Handys schicken Rateversuche.
import { KATEGORIEN, wordsOf } from './words.js';
import { check, shown, pattern } from './match.js';
import { AVATARE, SPIELERFARBEN, BW, BH, MIN_SPIELER, MAX_SPIELER } from './shared.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);

const CHOOSE_TIME = 15;   // Sekunden zum Aussuchen des Begriffs
const REVEAL_TIME = 6;    // Auflösung nach jedem Bild
const END_TIMEOUT = 180;  // Siegerehrung → zurück in die Lobby
const OPTIONS = { rounds: [1, 2, 3], time: [60, 80, 100, 120], mode: ['tippen', 'auswahl'] };

// ---------- Zustand ---------------------------------------------------------
const players = new Map(); // id -> { id, name, char, color, score, drawn, online, got, gotPts, lockUntil, wrongOpts, joinNo }
let joinNo = 0;
let settings = loadSettings();
let phase = 'lobby', phaseEnds = 0, turn = 0, round = 1;
let drawerId = null, word = '', choices = [], revealed = new Set(), options = [];
let used = new Set();
let firstRight = false, turnStart = 0, revealText = '', allGotAt = 0;
const feed = [];

function loadSettings() {
  const d = { cat: 'klassiker', rounds: 2, time: 80, mode: 'tippen' };
  try { return { ...d, ...JSON.parse(localStorage.getItem('kritzel_settings') || '{}') }; } catch { return d; }
}
function saveSettings() { try { localStorage.setItem('kritzel_settings', JSON.stringify(settings)); } catch {} }

const now = () => performance.now() / 1000;
const left = () => Math.max(0, Math.ceil(phaseEnds - now()));
const online = () => [...players.values()].filter((p) => p.online);
const guessers = () => online().filter((p) => p.id !== drawerId);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Netzwerk --------------------------------------------------------
let ws;
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'kritzel' })); sendPhase(); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
const wsSend = (m) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); };
function sendTo(to, msg) { if (typeof to === 'number') wsSend({ ...msg, to }); }
// Ambilight (LED-Leiste), Server drosselt und leitet an Home Assistant weiter
const licht = (m) => wsSend({ t: 'licht', ...m });
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let lichtTense = false;
function buzz(id, ms = 80) { sendTo(id, { t: 'buzz', ms }); }
// 'race' hält die Kiosk-VM wach, solange gespielt wird
function sendPhase() { wsSend({ t: 'phase', phase: phase === 'lobby' || phase === 'end' ? 'lobby' : 'race' }); }
function toMenu() { wsSend({ t: 'menu' }); }

function onMsg(m) {
  const p = players.get(m.id);
  switch (m.t) {
    case 'join': return join(m);
    case 'leave': return leave(m.id);
    case 'goto': location.href = m.display; return;
    case 'start': case 'again':
      if (p && (phase === 'lobby' || phase === 'end')) startGame();
      return;
    case 'set':
      if (p && phase === 'lobby') changeSetting(m.key, m.val);
      return;
    case 'pick':
      if (phase === 'choose' && m.id === drawerId) pickWord(m.i | 0);
      return;
    case 'd':
      if (phase === 'draw' && m.id === drawerId) drawMsg(m);
      return;
    case 'guess':
      if (p && phase === 'draw' && m.id !== drawerId) guess(p, String(m.text || '').slice(0, 60));
      return;
    case 'choice':
      if (p && phase === 'draw' && m.id !== drawerId) choice(p, m.i | 0);
      return;
    case 'skip':
      if (phase === 'draw' && m.id === drawerId) endTurn('skip');
      return;
  }
}

function join(m) {
  let p = players.get(m.id);
  const name = String(m.name || 'Kritzler').slice(0, 12);
  const char = Math.max(0, Math.min(AVATARE.length - 1, Number(m.char) || 0));
  if (p) {
    Object.assign(p, { name, char, online: true });
  } else {
    if (online().length >= MAX_SPIELER) { sendTo(m.id, { t: 'full' }); return; }
    const usedColors = new Set(online().map((x) => x.color));
    const color = SPIELERFARBEN.find((c) => !usedColors.has(c)) || SPIELERFARBEN[players.size % SPIELERFARBEN.length];
    p = { id: m.id, name, char, color, score: 0, drawn: 0, online: true, got: false, gotPts: 0, lockUntil: 0, wrongOpts: [], joinNo: joinNo++ };
    // wer mitten im Spiel dazukommt, malt ab der aktuellen Runde mit
    if (phase !== 'lobby' && phase !== 'end') p.drawn = round - 1;
    players.set(m.id, p);
    if (phase !== 'lobby') addFeed('info', `${p.name} ist dazugekommen`);
  }
  renderAll();
  pushStates();
}

function leave(id) {
  const p = players.get(id);
  if (!p) return;
  if (phase === 'lobby' || phase === 'end') players.delete(id);
  else {
    p.online = false;
    addFeed('info', `${p.name} ist weg`);
    if (id === drawerId && (phase === 'choose' || phase === 'draw')) endTurn('drawerGone');
    else if (online().length < MIN_SPIELER) backToLobby();
    else checkAllGot();
  }
  renderAll();
  pushStates();
}

function changeSetting(key, val) {
  if (key === 'cat' && KATEGORIEN.some((k) => k.id === val)) settings.cat = val;
  else if (OPTIONS[key] && OPTIONS[key].includes(val)) settings[key] = val;
  else return;
  saveSettings();
  renderLobby();
  pushStates();
}

// ---------- Spielablauf -----------------------------------------------------
function setPhase(ph, secs = 0) {
  phase = ph;
  phaseEnds = now() + secs;
  sendPhase();
}

function startGame() {
  if (online().length < MIN_SPIELER) return;
  for (const [id, p] of players) if (!p.online) players.delete(id);
  for (const p of players.values()) Object.assign(p, { score: 0, drawn: 0, got: false });
  turn = 0; round = 1; used = new Set(); feed.length = 0;
  $('lobby').classList.remove('on');
  $('end').classList.remove('on');
  licht({ aktion: 'farbe', rgb: [255, 230, 170], hell: 150, effekt: 'None' });
  nextTurn();
}

function nextDrawer() {
  const list = online().filter((p) => p.drawn < settings.rounds).sort((a, b) => a.drawn - b.drawn || a.joinNo - b.joinNo);
  return list[0] || null;
}

function nextTurn() {
  const d = nextDrawer();
  if (!d || online().length < MIN_SPIELER) return endGame();
  round = d.drawn + 1;
  turn++;
  drawerId = d.id;
  for (const p of players.values()) Object.assign(p, { got: false, gotPts: 0, lockUntil: 0, wrongOpts: [] });
  // drei Begriffe zur Auswahl, ohne Wiederholung im selben Spiel
  let pool = wordsOf(settings.cat).filter((w) => !used.has(w));
  if (pool.length < 3) { used = new Set(); pool = wordsOf(settings.cat).slice(); }
  choices = shuffle(pool.slice()).slice(0, 3);
  word = ''; revealed = new Set(); options = [];
  clearBoard();
  setPhase('choose', CHOOSE_TIME);
  addFeed('info', `${d.name} ist dran mit Malen`);
  lichtTense = false;
  licht({ aktion: 'farbe', rgb: hexRgb(d.color), hell: 150, effekt: 'None' });
  buzz(d.id, 200);
  renderAll();
  pushStates();
}

function pickWord(i) {
  const entry = choices[Math.max(0, Math.min(choices.length - 1, i))];
  used.add(entry);
  word = entry;
  revealed = new Set();
  firstRight = false;
  allGotAt = 0;
  turnStart = now();
  // Auswahl-Modus: 8 Antworten (richtige + 7 aus derselben Kategorie)
  if (settings.mode === 'auswahl') {
    const others = shuffle(wordsOf(settings.cat).filter((w) => w !== entry)).slice(0, 7);
    options = shuffle([entry, ...others]).map(shown);
  }
  setPhase('draw', settings.time);
  renderAll();
  pushStates();
}

function revealLetter() {
  const w = shown(word);
  const hidden = [...w].map((ch, i) => i).filter((i) => /[\p{L}\p{N}]/u.test(w[i]) && !revealed.has(i));
  if (hidden.length <= 2) return;
  revealed.add(hidden[Math.floor(Math.random() * hidden.length)]);
  renderTop();
  pushStates();
}

function scoreRight(p) {
  const frac = Math.max(0, (phaseEnds - now()) / settings.time);
  let pts = Math.round((50 + 50 * frac) / 5) * 5;
  if (!firstRight) { pts += 20; firstRight = true; }
  p.got = true; p.gotPts = pts; p.score += pts;
  licht({ aktion: 'blitz', rgb: hexRgb(p.color) });
  const d = players.get(drawerId);
  if (d) d.score += 15;
  addFeed('right', `${p.name} hat's erraten! +${pts}`);
  buzz(p.id, 250);
  if (d) buzz(d.id, 60);
  checkAllGot();
  renderAll();
  pushStates();
}

function guess(p, text) {
  if (p.got || !text.trim()) return;
  const r = check(text, word);
  if (r === 'right') return scoreRight(p);
  if (r === 'close') {
    addFeed('close', `🔥 ${p.name} ist knapp dran!`);
    sendTo(p.id, { t: 'fb', kind: 'close', text });
  } else {
    addFeed('wrong', text, p);
    sendTo(p.id, { t: 'fb', kind: 'wrong', text });
  }
  renderFeed();
}

function choice(p, i) {
  if (p.got || now() < p.lockUntil || !options[i] || p.wrongOpts.includes(i)) return;
  if (options[i] === shown(word)) return scoreRight(p);
  p.wrongOpts.push(i);
  p.lockUntil = now() + 3;
  addFeed('wrong', options[i], p);
  buzz(p.id, 150);
  renderFeed();
  pushState(p);
}

function checkAllGot() {
  if (phase !== 'draw') return;
  const g = guessers();
  if (g.length && g.every((p) => p.got) && !allGotAt) allGotAt = now();
}

function endTurn(why) {
  const d = players.get(drawerId);
  if (d) d.drawn++;
  const w = word ? shown(word) : '';
  const got = guessers().filter((p) => p.got);
  if (why === 'drawerGone') revealText = 'Der Maler ist weg …';
  else if (why === 'skip') revealText = 'Übersprungen';
  else if (!got.length) revealText = 'Keiner hat\'s erraten';
  else if (got.length === guessers().length) revealText = 'Alle haben\'s erraten! 🎉';
  else revealText = `${got.length} von ${guessers().length} haben's erraten`;
  if (w) addFeed('info', `Das Wort war: ${w}`);
  setPhase('reveal', REVEAL_TIME);
  renderAll();
  pushStates();
}

function endGame() {
  drawerId = null; word = '';
  setPhase('end', END_TIMEOUT);
  const best = [...players.values()].sort((a, b) => b.score - a.score)[0];
  if (best) licht({ aktion: 'farbe', rgb: hexRgb(best.color), hell: 190, effekt: 'Pulse' });
  renderAll();
  pushStates();
  for (const p of online()) buzz(p.id, 300);
}

function backToLobby() {
  drawerId = null; word = '';
  for (const [id, p] of players) if (!p.online) players.delete(id);
  setPhase('lobby');
  clearBoard();
  renderAll();
  pushStates();
}

function tick() {
  const t = now();
  if (phase === 'choose' && t >= phaseEnds) pickWord(Math.floor(Math.random() * choices.length));
  else if (phase === 'draw') {
    const frac = (phaseEnds - t) / settings.time;
    const w = shown(word);
    const letters = [...w].filter((ch) => /[\p{L}\p{N}]/u.test(ch)).length;
    // Tipps: bei halber Zeit ein Buchstabe, bei einem Viertel noch einer (nur im Tipp-Modus)
    if (settings.mode === 'tippen' && letters >= 4) {
      const want = (frac < 0.5 ? 1 : 0) + (frac < 0.25 && letters >= 6 ? 1 : 0);
      if (revealed.size < want) revealLetter();
    }
    if (phaseEnds - t < 10 && !lichtTense) {
      lichtTense = true;
      const d = players.get(drawerId);
      if (d) licht({ aktion: 'farbe', rgb: hexRgb(d.color), hell: 180, effekt: 'Pulse' });
    }
    if (t >= phaseEnds || (allGotAt && t - allGotAt > 1.5)) endTurn('time');
  } else if (phase === 'reveal' && t >= phaseEnds) nextTurn();
  else if (phase === 'end' && t >= phaseEnds) backToLobby();
  renderTop();
}

// ---------- Zustand an die Handys -------------------------------------------
function rankOf(p) {
  return 1 + online().filter((o) => o.score > p.score).length;
}

function pushState(p) {
  if (!p.online) return;
  const d = players.get(drawerId);
  const m = {
    t: 'state', phase, left: left(), round, rounds: settings.rounds,
    you: { name: p.name, char: p.char, color: p.color, score: p.score, rank: rankOf(p) },
    n: online().length, min: MIN_SPIELER, max: MAX_SPIELER,
    drawer: d ? { name: d.name, char: d.char } : null,
    role: phase === 'choose' || phase === 'draw' ? (p.id === drawerId ? 'draw' : 'guess') : 'none',
  };
  if (phase === 'lobby' || phase === 'end') {
    m.settings = settings;
    m.cats = KATEGORIEN.map((k) => ({ id: k.id, name: k.name, emoji: k.emoji, info: k.info }));
    m.opts = OPTIONS;
  }
  if (phase === 'choose' && p.id === drawerId) m.choices = choices.map(shown);
  if (phase === 'draw') {
    if (p.id === drawerId) { m.word = shown(word); m.gotCount = guessers().filter((x) => x.got).length; m.guessers = guessers().length; }
    else {
      m.hint = pattern(shown(word), revealed);
      if (p.got) m.word = shown(word);
      m.got = p.got; m.gotPts = p.gotPts;
      if (settings.mode === 'auswahl') { m.options = options; m.wrong = p.wrongOpts; m.lock = Math.max(0, p.lockUntil - now()); }
    }
  }
  if (phase === 'reveal') { m.word = shown(word); m.revealText = revealText; m.gotPts = p.id === drawerId ? 0 : p.gotPts; }
  if (phase === 'end') m.ranking = online().sort((a, b) => b.score - a.score).map((o) => ({ name: o.name, char: o.char, score: o.score }));
  sendTo(p.id, m);
}
function pushStates() { for (const p of players.values()) pushState(p); }

// ---------- Zeichenfläche ---------------------------------------------------
const cv = $('cv'), ctx = cv.getContext('2d');
let strokes = [], cur = null, scale = 1;

function resizeBoard() {
  const r = $('board').getBoundingClientRect();
  cv.width = Math.round(r.width); cv.height = Math.round(r.height);
  scale = cv.width / BW;
  redraw();
}
function clearBoard() { strokes = []; cur = null; redraw(); }
function redraw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  for (const s of strokes) drawStroke(s, 0);
}
function drawStroke(s, from) {
  const p = s.p;
  ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (p.length === 2 && from === 0) { ctx.beginPath(); ctx.arc(p[0], p[1], s.w / 2, 0, Math.PI * 2); ctx.fill(); return; }
  ctx.beginPath();
  const start = Math.max(0, from - 2);
  ctx.moveTo(p[start], p[start + 1]);
  for (let i = start + 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.stroke();
}
const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Number(v) || 0));
function readPts(arr) {
  const out = [];
  if (!Array.isArray(arr)) return out;
  for (let i = 0; i + 1 < arr.length && i < 400; i += 2) out.push(num(arr[i], -50, BW + 50), num(arr[i + 1], -50, BH + 50));
  return out;
}
// a: s = Strich beginnt, m = weitere Punkte, u = rückgängig, c = alles löschen
function drawMsg(m) {
  if (m.a === 's') {
    const c = /^#[0-9a-f]{6}$/i.test(m.c) ? m.c : '#1b1b1b';
    cur = { c, w: num(m.w, 1, 60), p: readPts(m.p) };
    if (cur.p.length < 2) { cur = null; return; }
    strokes.push(cur);
    drawStroke(cur, 0);
  } else if (m.a === 'm' && cur) {
    const from = cur.p.length;
    cur.p.push(...readPts(m.p));
    if (cur.p.length > 20000) cur.p.length = 20000;
    drawStroke(cur, from);
  } else if (m.a === 'u') {
    strokes.pop(); cur = null; redraw();
  } else if (m.a === 'c') {
    clearBoard();
  }
}

// ---------- Anzeige ---------------------------------------------------------
function avatar(p) { return AVATARE[p.char] || AVATARE[0]; }

function addFeed(kind, text, p) {
  feed.push({ kind, text, name: p ? p.name : '', color: p ? p.color : '' });
  if (feed.length > 30) feed.shift();
  renderFeed();
}

function renderFeed() {
  const box = $('feed');
  box.textContent = '';
  for (const f of feed.slice(-14)) {
    const d = document.createElement('div');
    d.className = f.kind;
    if (f.name) {
      const b = document.createElement('b'); b.textContent = f.name + ': '; b.style.color = f.color;
      d.append(b, document.createTextNode(f.text));
    } else d.textContent = f.text;
    box.append(d);
  }
}

function playerRow(p, extra) {
  const d = document.createElement('div');
  d.className = 'pl';
  d.style.borderLeftColor = p.color;
  const e = document.createElement('span'); e.className = 'e'; e.textContent = avatar(p);
  const n = document.createElement('span'); n.className = 'n'; n.textContent = p.name;
  d.append(e, n);
  if (extra) extra(d);
  return d;
}

function renderPlayers() {
  const box = $('players');
  box.textContent = '';
  const list = [...players.values()].sort((a, b) => b.score - a.score || a.joinNo - b.joinNo);
  for (const p of list) {
    box.append(playerRow(p, (d) => {
      if (p.id === drawerId && (phase === 'choose' || phase === 'draw')) d.classList.add('drawer');
      if (p.got) d.classList.add('got');
      if (!p.online) d.classList.add('off');
      const tag = document.createElement('span'); tag.className = 'tag';
      tag.textContent = p.id === drawerId && phase !== 'end' ? '🖍️' : p.got ? '✅' : '';
      const s = document.createElement('span'); s.className = 's'; s.textContent = p.score;
      d.append(tag, s);
    }));
  }
}

function renderLobby() {
  const box = $('lobbyPlayers');
  box.textContent = '';
  const list = online();
  for (const p of list) box.append(playerRow(p));
  for (let i = list.length; i < Math.max(4, Math.min(MAX_SPIELER, list.length + 1)); i++) {
    const d = document.createElement('div'); d.className = 'pl empty';
    const e = document.createElement('span'); e.className = 'e'; e.textContent = '🙂';
    const n = document.createElement('span'); n.className = 'n'; n.textContent = 'frei';
    d.append(e, n); box.append(d);
  }
  const k = KATEGORIEN.find((c) => c.id === settings.cat) || KATEGORIEN[0];
  const s = $('settings');
  s.textContent = '';
  const line = (label, val) => { const d = document.createElement('div'); const b = document.createElement('b'); b.textContent = val; d.append(label + ' ', b); s.append(d); };
  line('Begriffe:', `${k.emoji} ${k.name}`);
  line('Jeder malt:', `${settings.rounds}×`);
  line('Zeit pro Bild:', `${settings.time} s`);
  line('Raten:', settings.mode === 'auswahl' ? 'aus 8 Antworten wählen' : 'Wort eintippen');
}

function renderTop() {
  const d = players.get(drawerId);
  let hint = '';
  if (phase === 'draw') hint = pattern(shown(word), revealed).replace(/ /g, '\u2003');
  else if (phase === 'reveal' && word) hint = shown(word);
  $('hint').textContent = hint;
  $('hint').style.color = phase === 'reveal' ? '#6dff9e' : '#fff';
  $('hint').style.letterSpacing = phase === 'reveal' ? '.3vh' : '';
  const len = hint.length;
  $('hint').style.fontSize = (len > 28 ? 3.4 : len > 20 ? 4.4 : 6) + 'vh';
  const showTimer = phase === 'choose' || phase === 'draw' || phase === 'reveal';
  $('timer').textContent = showTimer ? left() : '–';
  $('timer').classList.toggle('hurry', phase === 'draw' && left() <= 10);
  $('turn').textContent = phase === 'lobby' ? '' : `Runde ${Math.min(round, settings.rounds)}/${settings.rounds}` + (d && phase !== 'end' ? `\n${d.name} malt` : '');
  $('turn').style.whiteSpace = 'pre';
}

function renderBoardMsg() {
  const box = $('boardMsg');
  const d = players.get(drawerId);
  box.textContent = '';
  const add = (cls, text) => { const e = document.createElement('div'); e.className = cls; e.textContent = text; box.append(e); return e; };
  if (phase === 'choose' && d) {
    add('', avatar(d)).style.fontSize = '14vh';
    add('big', `${d.name} ist dran!`);
    add('small', 'Begriff wird am Handy ausgesucht …\nAlle anderen: Handy bereithalten und raten!').style.whiteSpace = 'pre-line';
    box.classList.add('on');
  } else if (phase === 'reveal') {
    add('small', 'Das Wort war');
    add('big', word ? shown(word) : '–');
    add('', revealText);
    const got = [...players.values()].filter((p) => p.got).map((p) => `${p.name} +${p.gotPts}`);
    if (got.length) add('small', got.join('   ·   '));
    box.classList.add('on');
  } else box.classList.remove('on');
}

function renderEnd() {
  const box = $('rank');
  box.textContent = '';
  const medals = ['🥇', '🥈', '🥉'];
  online().sort((a, b) => b.score - a.score).forEach((p, i) => {
    box.append(playerRow(p, (d) => {
      const s = document.createElement('span'); s.className = 's'; s.textContent = `${medals[i] || ''} ${p.score}`;
      d.append(s);
    }));
  });
}

function renderAll() {
  $('lobby').classList.toggle('on', phase === 'lobby');
  $('end').classList.toggle('on', phase === 'end');
  renderPlayers();
  renderLobby();
  renderTop();
  renderBoardMsg();
  renderFeed();
  if (phase === 'end') renderEnd();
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

// ---------- Tastatur / Gamepad ---------------------------------------------
addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && (phase === 'lobby' || phase === 'end')) toMenu();
  if (e.code === 'Escape' && phase !== 'lobby' && phase !== 'end') backToLobby();
  if (e.code === 'Enter' && (phase === 'lobby' || phase === 'end')) startGame();
});
const padPrev = {};
function pollGamepads() {
  for (const gp of navigator.getGamepads ? navigator.getGamepads() : []) {
    if (!gp) continue;
    const p = padPrev[gp.index] || {};
    const cur = { sel: gp.buttons[8]?.pressed, start: gp.buttons[9]?.pressed };
    if (cur.sel && !p.sel && (phase === 'lobby' || phase === 'end')) toMenu();
    if (cur.start && !p.start && (phase === 'lobby' || phase === 'end')) startGame();
    padPrev[gp.index] = cur;
  }
}

addEventListener('resize', resizeBoard);
resizeBoard();
renderAll();
setupQr();
connect();
// Kein Animations-Loop nötig: gezeichnet wird nur, wenn Striche kommen. Das schont die iGPU.
setInterval(() => { tick(); pollGamepads(); }, 250);
// Handys bekommen jede Sekunde die Restzeit
setInterval(() => { if (phase === 'choose' || phase === 'draw') pushStates(); }, 1000);

// Zum Testen von außen
window.kr = { players, onMsg, get phase() { return phase; }, get word() { return word; }, get strokes() { return strokes; }, settings };
