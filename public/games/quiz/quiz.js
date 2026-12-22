// Flexo Quiz – Fernseher. Rechnet das ganze Spiel und schickt jedem Handy seinen Zustand.
import { AVATARS, LADDER, SAFE, LETTERS, COLORS, MODES, JOKERS, fmt, value, safeStep } from './common.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const TOTAL = LADDER.length;
const MAX_PLAYERS = 8;

// ---- Zustand --------------------------------------------------------
let ws;
let bank = { kinder: [], erwachsene: [] };
let mode = localStorage.getItem('fq_mode') || 'kinder';
if (!MODES[mode]) mode = 'kinder';
let phase = 'lobby';         // lobby | intro | question | suspense | reveal | final
let qIndex = 0;              // 0..11
let questions = [];          // die 12 Fragen dieser Runde
let cur = null;              // { q, bild, answers[4], correct, tier, info }
let shown = 0;               // wie viele Antworten schon eingeblendet sind
let open = false;            // Antworten freigegeben?
let timerEnd = 0;
let gen = 0;                 // gegen veraltete Zeitgeber
const players = new Map();   // id -> Spieler
let joinOrder = 0;

function later(ms, fn) { const g = gen; setTimeout(() => { if (g === gen) fn(); }, ms); }

function newPlayer(id, name, av) {
  return { id, name, av, step: 0, order: joinOrder++, online: true, answer: null, answeredAt: 0,
    jokers: { fifty: true, crowd: true, chute: true }, removed: [], crowd: null, chute: false,
    result: null, fell: false, right: 0, time: 0, moved: false };
}
const active = () => [...players.values()].filter((p) => p.online);
const avatar = (p) => AVATARS[p.av] || AVATARS[0];

// ---- Fragen ---------------------------------------------------------
async function loadQuestions() {
  try {
    const data = await (await fetch('fragen.json', { cache: 'no-cache' })).json();
    for (const k of Object.keys(bank)) bank[k] = (data[k] || []).filter((q) => q && q.frage && Array.isArray(q.antworten) && q.antworten.length === 4);
  } catch (e) { console.error('fragen.json konnte nicht geladen werden', e); }
}
function usedSet() { try { return new Set(JSON.parse(localStorage.getItem('fq_used') || '[]')); } catch { return new Set(); } }
function markUsed(ids) {
  const list = [...usedSet(), ...ids].slice(-400);
  localStorage.setItem('fq_used', JSON.stringify(list));
}
// Fragen-Id: aus Pool + Fragetext + richtiger Antwort (damit die Datei ohne Ids auskommt;
// Bilderfragen wie „Welches Tier ist das?“ haben denselben Text)
const qid = (pool, q) => pool + ':' + q.frage + ':' + q.antworten[0];

function pickQuestions() {
  const used = usedSet();
  const chosen = [];
  const taken = new Set();
  for (let i = 0; i < TOTAL; i++) {
    const tier = i < 4 ? 1 : i < 8 ? 2 : 3;
    let pool = mode, want = tier;
    if (mode === 'familie') {
      // abwechselnd Kinder- und Erwachsenenfragen, Kinderfragen eine Stufe schwerer
      if (i % 2 === 0) { pool = 'kinder'; want = Math.min(3, tier + 1); } else { pool = 'erwachsene'; want = Math.max(1, tier - 1); }
    }
    const all = bank[pool].filter((q) => !taken.has(qid(pool, q)));
    // erst passende Stufe + ungespielt, dann passende Stufe, dann Nachbarstufen
    const tries = [
      (q) => (q.stufe || 2) === want && !used.has(qid(pool, q)),
      (q) => (q.stufe || 2) === want,
      (q) => Math.abs((q.stufe || 2) - want) === 1 && !used.has(qid(pool, q)),
      (q) => Math.abs((q.stufe || 2) - want) <= 1,
      () => true,
    ];
    let q = null;
    for (const t of tries) { const c = all.filter(t); if (c.length) { q = c[Math.floor(Math.random() * c.length)]; break; } }
    if (!q) break;
    taken.add(qid(pool, q));
    chosen.push({ ...q, pool, tier });
  }
  markUsed([...taken]);
  return chosen;
}
function prepare(q) {
  const order = shuffle([0, 1, 2, 3]);
  return { q: q.frage, bild: q.bild || '', answers: order.map((i) => q.antworten[i]), correct: order.indexOf(0), tier: q.tier, info: q.info || '' };
}

// ---- Verbindung ------------------------------------------------------
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'quiz' })); sendPhase(); };
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
function wsSend(m) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }
// Ambilight (LED-Leiste), Server drosselt und leitet an Home Assistant weiter
function licht(m) { wsSend({ t: 'licht', ...m }); }
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const FRAGE_LICHT = { aktion: 'farbe', rgb: [20, 40, 200], hell: 120 };
function sendTo(to, msg) { if (to !== 'kb') wsSend({ ...msg, to }); }
function sendPhase() { wsSend({ t: 'phase', phase: phase === 'lobby' || phase === 'final' ? 'lobby' : 'quiz' }); }
function toMenu() { wsSend({ t: 'menu' }); }

function onMsg(m) {
  const p = players.get(m.id);
  switch (m.t) {
    case 'goto': if (m.display !== location.pathname) location.href = m.display; break;
    case 'join': join(m.id, m.name, m.char); break;
    case 'leave':
      if (!p) break;
      if (phase === 'lobby' || phase === 'final') players.delete(m.id); else p.online = false;
      afterChange(); checkAllAnswered(); break;
    case 'leaveLobby': if (p && (phase === 'lobby' || phase === 'final')) { players.delete(m.id); afterChange(); } break;
    case 'mode': if (phase === 'lobby' || phase === 'final') setMode(m.m); break;
    case 'start': if (p && (phase === 'lobby' || phase === 'final')) startGame(); break;
    case 'next': if (p && phase === 'reveal') nextQuestion(); break;
    case 'answer': if (p) answer(p, m.a); break;
    case 'joker': if (p) useJoker(p, m.j); break;
    case 'hi': if (p) push(p); break;
  }
}

function join(id, name, char) {
  let p = players.get(id);
  const av = Math.max(0, Math.min(AVATARS.length - 1, Number(char) || 0));
  if (p) { p.online = true; p.name = name; if (phase === 'lobby' || phase === 'final') p.av = av; }
  else {
    if (active().length >= MAX_PLAYERS) { sendTo(id, { t: 'state', full: true }); return; }
    p = newPlayer(id, name, av);
    players.set(id, p);
  }
  afterChange();
}
function setMode(m) {
  if (!MODES[m]) return;
  mode = m; localStorage.setItem('fq_mode', m);
  afterChange();
}

// ---- Ablauf ----------------------------------------------------------
function setPhase(p) { phase = p; gen++; sendPhase(); }

function startGame() {
  if (!active().length) return;
  for (const [id, p] of players) if (!p.online) players.delete(id);
  questions = pickQuestions();
  if (!questions.length) { showToast('Keine Fragen gefunden (fragen.json)'); return; }
  for (const p of players.values()) Object.assign(p, newPlayer(p.id, p.name, p.av), { order: p.order });
  qIndex = 0;
  showScreen('game');
  licht({ aktion: 'farbe', rgb: [40, 90, 255], hell: 170, effekt: 'Pulse' });
  intro();
}

function intro() {
  setPhase('intro');
  cur = prepare(questions[qIndex]);
  shown = 0; open = false;
  for (const p of players.values()) Object.assign(p, { answer: null, answeredAt: 0, removed: [], crowd: null, chute: false, result: null, fell: false, moved: false });
  render(); pushAll();
  later(qIndex === 0 ? 3200 : 2400, question);
}

function question() {
  setPhase('question');
  licht({ ...FRAGE_LICHT, effekt: 'None' });
  render(); pushAll();
  // Antworten nacheinander einblenden, dann freigeben
  const step = () => {
    shown++; render(); pushAll();
    if (shown < 4) later(650, step);
    else later(400, () => {
      open = true;
      timerEnd = Date.now() + MODES[mode].time * 1000;
      render(); pushAll();
      startTimerBar(MODES[mode].time);
      licht({ ...FRAGE_LICHT, hell: 150, effekt: 'Pulse' }); // Antwortzeit läuft
      tick();
    });
  };
  later(1800, step);
}

function tick() {
  if (phase !== 'question' || !open) return;
  const left = Math.max(0, Math.ceil((timerEnd - Date.now()) / 1000));
  $('timerNum').textContent = left;
  document.body.classList.toggle('tense', left <= 5);
  // letzte 5 s: schneller pulsieren, selbst getaktet (Server lässt max. 2 Befehle/s durch)
  if (left <= 5 && left > 0) licht({ ...FRAGE_LICHT, hell: Math.floor(Date.now() / 500) % 2 ? 210 : 60, effekt: 'None' });
  if (left <= 0) { suspense(); return; }
  later(250, tick);
}

function answer(p, a) {
  if (phase !== 'question' || !open || p.answer !== null || !p.online) return;
  a = a === 'pass' ? 'pass' : Number(a);
  if (a !== 'pass' && (!(a >= 0 && a < 4) || p.removed.includes(a))) return;
  p.answer = a; p.answeredAt = Date.now();
  render();
  push(p);
  checkAllAnswered();
}
function checkAllAnswered() {
  if (phase !== 'question' || !open) return;
  const act = active();
  if (act.length && act.every((p) => p.answer !== null)) later(600, suspense);
}

function useJoker(p, j) {
  if (phase !== 'question' || !open || p.answer !== null || !JOKERS[j] || !p.jokers[j]) return;
  p.jokers[j] = false;
  if (j === 'fifty') {
    const wrong = shuffle([0, 1, 2, 3].filter((i) => i !== cur.correct));
    p.removed = wrong.slice(0, 2);
  } else if (j === 'crowd') {
    p.crowd = crowdVote(p.removed);
  } else if (j === 'chute') {
    p.chute = true;
  }
  showToast(`${avatar(p).emoji} ${p.name}: ${JOKERS[j].emoji} ${JOKERS[j].name}-Joker!`);
  render();
  push(p);
}
// Simuliertes Studiopublikum: je schwerer die Frage, desto unsicherer
function crowdVote(removed) {
  const pRight = [0, 0.72, 0.55, 0.42][cur.tier || 2] + (Math.random() * 0.16 - 0.08);
  const w = [0, 1, 2, 3].map((i) => (removed.includes(i) ? 0 : i === cur.correct ? 0 : 0.3 + Math.random()));
  const sumW = w.reduce((a, b) => a + b, 0) || 1;
  const res = w.map((x) => (x / sumW) * (1 - pRight));
  res[cur.correct] += pRight;
  const pct = res.map((x) => Math.round(x * 100));
  pct[cur.correct] += 100 - pct.reduce((a, b) => a + b, 0);
  return pct;
}

function suspense() {
  if (phase !== 'question') return;
  setPhase('suspense');
  document.body.classList.add('tense');
  render();
  for (const p of players.values()) push(p);
  later(3000, reveal);
}

function reveal() {
  setPhase('reveal');
  document.body.classList.remove('tense');
  for (const p of players.values()) {
    if (p.answer === null || p.answer === 'pass') { p.result = 'pass'; continue; }
    if (p.answer === cur.correct) {
      p.result = 'right'; p.step = Math.min(TOTAL, p.step + 1); p.right++; p.time += p.answeredAt - (timerEnd - MODES[mode].time * 1000); p.moved = true;
    } else {
      p.result = 'wrong';
      if (!p.chute) { const s = safeStep(p.step); p.fell = s < p.step; p.step = s; }
    }
  }
  const ps = [...players.values()].filter((p) => p.result !== 'pass');
  const right = ps.filter((p) => p.result === 'right').length;
  licht({ aktion: 'blitz', rgb: right * 2 >= ps.length && right ? [0, 255, 60] : [255, 0, 0] });
  const r = ranking();
  if (r.length > 1 && r[0].step > r[1].step) licht({ aktion: 'farbe', rgb: hexRgb(avatar(r[0]).color), hell: 150, effekt: 'None' });
  else licht({ ...FRAGE_LICHT, effekt: 'None' });
  render();
  for (const p of players.values()) {
    push(p);
    if (p.result === 'right') sendTo(p.id, { t: 'buzz', ms: [60, 60, 60] });
    if (p.result === 'wrong') sendTo(p.id, { t: 'buzz', ms: 400 });
  }
  later(cur.info ? 9000 : 7000, nextQuestion);
}

function nextQuestion() {
  if (phase !== 'reveal') return;
  qIndex++;
  if (qIndex >= questions.length) finish(); else intro();
}

function ranking() {
  return [...players.values()].sort((a, b) => b.step - a.step || b.right - a.right || a.time - b.time);
}

function finish() {
  setPhase('final');
  const r = ranking();
  r.forEach((p, i) => { p.place = i === 0 || r[i - 1].step !== p.step || r[i - 1].right !== p.right ? i + 1 : r[i - 1].place; });
  showScreen('final');
  if (r.length) licht({ aktion: 'farbe', rgb: hexRgb(avatar(r[0]).color), hell: 190, effekt: 'Pulse' });
  renderFinal(r);
  for (const p of players.values()) push(p);
}

// ---- Handy-Zustand ----------------------------------------------------
function push(p) {
  const st = {
    t: 'state', phase, mode, name: p.name, av: p.av, step: p.step, value: value(p.step), safe: value(safeStep(p.step)),
    q: qIndex + 1, total: TOTAL, open, jokers: p.jokers, chute: p.chute, removed: p.removed, crowd: p.crowd,
    answer: p.answer, players: active().length,
  };
  if (phase === 'question' || phase === 'suspense' || phase === 'reveal') {
    st.question = cur.q; st.answers = shown >= 4 ? cur.answers : cur.answers.slice(0, shown);
    st.left = Math.max(0, timerEnd - Date.now());
  }
  if (phase === 'reveal') { st.correct = cur.correct; st.result = p.result; st.fell = p.fell; }
  if (phase === 'final') { st.place = p.place; st.right = p.right; }
  sendTo(p.id, st);
}
function pushAll() { for (const p of players.values()) push(p); }
function afterChange() { render(); pushAll(); }

// ---- Anzeige ----------------------------------------------------------
function showScreen(id) { for (const s of document.querySelectorAll('.scr')) s.classList.toggle('on', s.id === id); }
let toastTimer;
function showToast(text) {
  $('toast').textContent = text; $('toast').classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('on'), 2200);
}
const chip = (p, cls = '') => `<span class="${cls}" style="background:${avatar(p).color}">${avatar(p).emoji}</span>`;

function startTimerBar(sec) {
  const bar = $('timerBar');
  bar.style.transition = 'none'; bar.style.transform = 'scaleX(1)';
  void bar.offsetWidth;
  bar.style.transition = `transform ${sec}s linear`; bar.style.transform = 'scaleX(0)';
}

function render() {
  if (phase === 'lobby') return renderLobby();
  if (phase === 'final') return;
  const md = MODES[mode];
  $('qNo').innerHTML = `${md.emoji} Frage <b>${qIndex + 1}</b> von ${TOTAL}`;

  // Einleitung
  const isIntro = phase === 'intro';
  $('intro').classList.toggle('on', isIntro);
  $('intro').innerHTML = isIntro ? `Frage ${qIndex + 1}<small>${qIndex === 0 ? 'Los geht\'s! Wer klettert am höchsten?' : qIndex === TOTAL - 1 ? 'Die letzte Frage – um 100.000 Taler!' : SAFE.includes(qIndex + 1) ? 'Wer hier richtig liegt, erreicht eine sichere Stufe 🔒' : ['Weiter geht\'s!', 'Jetzt wird\'s spannend …', 'Konzentration!', 'Bereit?'][qIndex % 4]}</small>` : '';
  for (const id of ['qCard', 'answers', 'info']) $(id).style.display = isIntro ? 'none' : '';
  $('players').style.visibility = isIntro ? 'hidden' : '';

  if (!isIntro && cur) {
    const img = cur.bild && /[./]/.test(cur.bild) ? `<img src="${esc(cur.bild)}" alt="">` : esc(cur.bild);
    $('qImg').innerHTML = img;
    $('qText').textContent = cur.q;
    let html = '';
    cur.answers.forEach((a, i) => {
      const cls = ['ans'];
      if (i < shown) cls.push('show');
      const pickers = [...players.values()].filter((p) => p.answer === i);
      if (phase === 'suspense' && pickers.length) cls.push('picked');
      if (phase === 'reveal') { if (i === cur.correct) cls.push('right'); else if (pickers.length) cls.push('wrong'); else cls.push('dim'); }
      const chips = phase === 'suspense' || phase === 'reveal' ? pickers.map((p) => chip(p)).join('') : '';
      html += `<div class="${cls.join(' ')}"><div class="l" style="background:${COLORS[i]}">${LETTERS[i]}</div><div class="tx">${esc(a)}</div><div class="chips">${chips}</div></div>`;
    });
    $('answers').innerHTML = html;
    $('info').textContent = phase === 'reveal' && cur.info ? '💡 ' + cur.info : phase === 'suspense' ? 'Alle Antworten sind eingeloggt … und die richtige ist …' : phase === 'question' && open ? 'Antworte am Handy! Unsicher? Lieber passen 🛑 – dann bleibst du stehen.' : '';
  }
  $('timer').classList.toggle('on', phase === 'question' && open);

  // Spielerleiste
  $('players').innerHTML = [...players.values()].map((p) => {
    let st = '', cls = 'pl';
    if (!p.online) cls += ' off';
    if (phase === 'question' && open) { st = p.answer !== null ? '🔒' : '🤔'; if (p.answer !== null) cls += ' locked'; }
    if (phase === 'suspense') st = p.answer === 'pass' || p.answer === null ? '🛑' : '🔒';
    if (phase === 'reveal') { st = p.result === 'right' ? '✅' : p.result === 'wrong' ? (p.fell ? '⬇️' : '❌') : '🛑'; cls += p.result === 'right' ? ' good' : p.result === 'wrong' ? ' bad' : ''; }
    const jk = Object.keys(JOKERS).filter((j) => p.jokers[j]).map((j) => JOKERS[j].emoji).join('');
    return `<div class="${cls}"><div class="av" style="background:${avatar(p).color}">${avatar(p).emoji}</div>${esc(p.name)} <span class="st">${st}</span><span class="st jk" style="opacity:.7">${p.chute && phase !== 'reveal' ? '🪂' : ''}${jk ? ' ' + jk : ''}</span></div>`;
  }).join('');

  $('players').classList.toggle('many', players.size > 4);
  renderLadder();
}

function renderLadder() {
  let html = '';
  for (let s = TOTAL; s >= 0; s--) {
    const who = [...players.values()].filter((p) => p.step === s);
    const cls = ['rung'];
    if (SAFE.includes(s)) cls.push('safe');
    if (s === TOTAL) cls.push('top');
    if (s === 0) cls.push('start');
    if (s === qIndex + 1 && phase !== 'final') cls.push('now');
    html += `<div class="${cls.join(' ')}"><span class="n">${s || ''}</span><span class="v">${s ? fmt(LADDER[s - 1]) : 'Start'}</span><span class="who">${who.map((p) => chip(p, phase === 'reveal' && p.moved ? 'up' : '')).join('')}</span></div>`;
  }
  $('ladder').innerHTML = html;
}

function renderLobby() {
  $('modeName').textContent = `${MODES[mode].emoji} ${MODES[mode].name}`;
  const list = active();
  $('lobbyPlayers').innerHTML = list.map((p) => `<div class="lp"><div class="av" style="background:${avatar(p).color}">${avatar(p).emoji}</div>${esc(p.name)}</div>`).join('');
  $('lobbyHint').innerHTML = list.length ? `${list.length} Spieler bereit · Start am Handy mit <b>Quiz starten</b>` : 'Warte auf Mitspieler …';
}

function renderFinal(r) {
  const best = r[0];
  $('champ').innerHTML = best ? `<span class="big">${avatar(best).emoji}</span>${r.filter((p) => p.place === 1).map((p) => esc(p.name)).join(' & ')} ${r.filter((p) => p.place === 1).length > 1 ? 'sind' : 'ist'} Flexo-Champion!<br><b>${fmt(value(best.step))} Taler</b>` : '';
  const heights = [24, 18, 13];
  const w = `calc(${r.length > 4 ? 84 : 60}vw / ${Math.max(3, r.length)})`;
  $('podium').innerHTML = r.map((p) => `<div class="pod"><div class="av" style="background:${avatar(p).color}">${avatar(p).emoji}</div>${esc(p.name)}<span class="tal">${fmt(value(p.step))} Taler</span><span style="opacity:.7;font-size:2.2vh">${p.right} von ${TOTAL} richtig</span><div class="blk" style="width:${w};height:${heights[p.place - 1] || 8}vh">${p.place}.</div></div>`).join('');
  const c = $('confetti'); c.innerHTML = '';
  const bits = ['🎉', '⭐', '✨', '🎊', '🪙'];
  for (let i = 0; i < 28; i++) {
    const e = document.createElement('i');
    e.textContent = bits[i % bits.length];
    e.style.left = Math.random() * 100 + 'vw';
    e.style.animationDuration = 4 + Math.random() * 4 + 's';
    e.style.animationDelay = -Math.random() * 8 + 's';
    c.append(e);
  }
  later(60000, backToLobby);
}
function backToLobby() {
  setPhase('lobby');
  for (const [id, p] of players) { if (!p.online) players.delete(id); else Object.assign(p, newPlayer(p.id, p.name, p.av), { order: p.order }); }
  showScreen('lobby');
  afterChange();
}

// ---- QR-Code (wie im Startmenü) ----------------------------------------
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

// ---- Tastatur (zum Testen am Fernseher) ----------------------------------
// K = Tastaturspieler, 1–4 = Antwort, 0 = passen, Enter = Start/Weiter, M = Modus, Esc = Menü
addEventListener('keydown', (e) => {
  if (e.code === 'KeyK' && !players.has('kb')) join('kb', 'Tastatur', 5);
  if (e.code === 'KeyM' && (phase === 'lobby' || phase === 'final')) { const k = Object.keys(MODES); setMode(k[(k.indexOf(mode) + 1) % k.length]); }
  if (e.code === 'Enter') { if (phase === 'lobby' || phase === 'final') startGame(); else if (phase === 'reveal') nextQuestion(); }
  if (e.code === 'Escape' && (phase === 'lobby' || phase === 'final')) toMenu();
  const kb = players.get('kb');
  if (kb && /^Digit[0-4]$/.test(e.code)) { const n = Number(e.code.slice(5)); answer(kb, n === 0 ? 'pass' : n - 1); }
});

// Zum Testen von außen
window.fq = { get phase() { return phase; }, players, join, answer, useJoker, startGame, finish, onMsg, get cur() { return cur; }, bank };

await loadQuestions();
renderLobby();
setupQr();
connect();
