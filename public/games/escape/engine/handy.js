// Handy: zeigt, was der Fernseher schickt, und schickt Tipper zurück. Kein eigener Spielstand.
import { h, uhr, text, lupe, nahansicht, einpassen, wert } from './ui.js';
import { FAELLE, ladeFall, fallBasis, raumBasis as raumPfad, stilSetzen } from './kapitel.js';

const app = document.getElementById('app');
const speicher = sessionStorage, dauer = localStorage;
let ws, myId = Number(speicher.getItem('fk_id')) || 0;
let drin = speicher.getItem('esc_drin') === '1';
let name = dauer.getItem('fk_name') || '', plakate = null;
let s = null, fall = null, def = null, reiter = 'raum', nahId = null, nahRegler = null, nahWeg = null;
let versatz = 0, seq = 1, gelesen = 0, verbunden = false, wahlOffen = null, nahSperre = 0;
const warten = new Map(), lokal = {}, scroll = {};

// ---- Verbindung -----------------------------------------------------
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', role: 'controller', resumeId: myId || undefined }));
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => { offline('Verbindung weg, versuche es neu …'); setTimeout(connect, 1000); };
}
const roh = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const sende = (a, m = {}) => roh({ t: 'esc', a, ...m });
function offline(txt) {
  document.querySelector('.offline')?.remove();
  verbunden = !txt;
  if (txt) app.append(h('div.offline', txt));
}
function beitreten() { roh({ t: 'join', name: name || 'Gast' }); }

async function onMsg(m) {
  switch (m.t) {
    case 'welcome':
      myId = m.id; speicher.setItem('fk_id', myId);
      if (m.game !== 'escape') { location.href = '/play'; return; }
      offline(m.displayOnline ? '' : 'Der Fernseher ist noch nicht bereit …');
      if (drin) beitreten(); else malen();
      break;
    case 'displayBack': if (m.game && m.game !== 'escape') location.href = '/play'; else { offline(''); if (drin) beitreten(); } break;
    case 'displayGone': offline('Fernseher getrennt …'); break;
    case 'goto': speicher.removeItem('esc_drin'); location.href = m.controller; break;
    case 'voll': drin = false; malen(); sagen('Es sind schon vier Ermittler am Fall.'); break;
    case 'buzz': navigator.vibrate?.(m.ms || 120); break;
    case 'sage': sagen(m.text); break;
    case 'antwort': warten.get(m.n)?.(m.erg); warten.delete(m.n); break;
    case 'oeffne': nahOeffnen(m.nah, false); break;
    case 'umsehen': if (s?.ich?.szene === m.szene) glimmen(); break;
    case 'zustand':
      if (!drin || !m.ich) return;
      versatz = m.jetzt - Date.now();
      if (m.fall !== (fall?.id || null)) { fall = m.fall ? await ladeFall(m.fall) : null; stilSetzen(fall); }
      def = fall?.module[m.raum] || null;
      if (s && (s.raum !== m.raum || s.fall !== m.fall)) { nahSchliessen(false); reiter = 'raum'; }
      s = m; malen();
      break;
  }
}
const raumBasis = (id) => raumPfad(fall.id, id);
function beweisInfo(id) {
  for (const [r, d] of Object.entries(fall.module)) if (d.beweise?.[id]) return { ...d.beweise[id], basis: raumBasis(r) };
  return fall.beweise?.[id] || { titel: id, text: '' };
}

// ---- api für Nahansichten ---------------------------------------------
function api() {
  const f = fall.figuren[s.ich.figur];
  return {
    tv: false, z: s.z, ich: s.ich, figurId: f.id, figurName: f.name, hand: s.ich.hand, inventar: s.inventar,
    anzahl: s.anzahl, nummer: s.nummer, basis: raumBasis(s.raum), lokal: (lokal[s.raum + nahId] ??= {}),
    teile: (n) => teile(n, s.anzahl, s.nummer),
    hat: (id) => s.inventar.includes(id), hatBeweis: (id) => s.beweise.includes(id), istGeloest: (id) => s.geloest.includes(id),
    beweise: s.beweise, beweisInfo, spieler: s.spieler,
    jetzt: () => Date.now() + versatz,
    tu, sage: sagen, lupe, schliesse: () => nahSchliessen(true), oeffne: (id) => nahOeffnen(id, true), waehleBeweis,
  };
}
// Welche von n Hinweisteilen sieht dieses Handy? Immer mindestens einen, zusammen immer alle.
function teile(n, anzahl, nummer) {
  const l = []; for (let i = 0; i < n; i++) if (i % anzahl === nummer % anzahl) l.push(i);
  return l.length ? l : [nummer % n];
}
function tu(aktion, daten) {
  return new Promise((ok) => { const n = seq++; warten.set(n, ok); sende('tu', { name: aktion, daten, n }); setTimeout(() => { if (warten.delete(n)) ok(null); }, 6000); });
}
// Beweis aus dem Notizbuch wählen lassen: Promise mit der ID oder null
function waehleBeweis(frage = 'Welcher Beweis?') {
  wahlOffen?.();
  return new Promise((ok) => {
    const zu = (id) => { el.remove(); wahlOffen = null; ok(id); };
    const el = h('div.liste', { style: { zIndex: 50 } }, h('h2', frage), beweisListe((id) => zu(id)), h('button.knopf.dunkel', { onclick: () => zu(null) }, 'Abbrechen'));
    wahlOffen = () => zu(null); app.append(el);
  });
}

// ---- Meldungen ---------------------------------------------------------
let sagTimer = 0;
function sagen(t) {
  document.querySelector('.sagen')?.remove(); clearTimeout(sagTimer);
  const el = h('div.sagen', { onclick: () => el.remove() }, t); app.append(el);
  sagTimer = setTimeout(() => el.remove(), Math.max(3200, t.length * 70));
}

// ---- Nahansicht -----------------------------------------------------------
function nahOeffnen(id, melden = true, stelle) {
  nahSchliessen(false);
  if (!id || !def?.nahansichten[id]) { if (melden) sende('nah', { nah: null }); return; }
  nahId = id;
  if (melden) sende('nah', { nah: id, stelle });
  const d = def.nahansichten[id], blatt = h('div.nah' + (d.breit ? '.breit' : '')), huelle = h('div', blatt);
  const zeigen = d.privat ? null : h('button.klein', { onclick: () => tvZeigen(s.gezeigt?.von !== s.ich.id) }, 'Allen zeigen');
  const el = h('div.nahhuelle', h('div.nahkopf', h('button.klein', { onclick: () => nahSchliessen(true) }, '‹ Zurück'), h('b', wert(d.titel, api()) || ''), zeigen), h('div.nahroll', huelle));
  app.querySelector('.leib').append(el);
  nahRegler = { ...nahansicht(d, blatt, api()), zeigen, el };
  nahWeg = einpassen(huelle, blatt, (b) => Math.min(el.clientWidth / b.offsetWidth, 1.6));
  zeigenKnopf();
}
function nahSchliessen(melden) {
  if (!nahId) return;
  wahlOffen?.(); nahRegler.ende(); nahWeg(); nahRegler.el.remove();
  nahId = null; nahRegler = null; nahSperre = Date.now() + 350;
  if (melden) sende('nah', { nah: null });
}
// Beim Zeigen sieht der Fernseher auch, welcher Reiter usw. hier offen ist (api.lokal)
let gezeigtLokal = '';
const lokalText = () => { try { const t = JSON.stringify(lokal[s.raum + nahId] || {}); return t.length < 20000 ? t : '{}'; } catch { return '{}'; } };
function tvZeigen(an) { gezeigtLokal = lokalText(); sende('zeigen', { an, lokal: JSON.parse(gezeigtLokal) }); }
setInterval(() => { if (nahId && s?.gezeigt?.von === s?.ich?.id && lokalText() !== gezeigtLokal) tvZeigen(true); }, 400);
function zeigenKnopf() {
  const k = nahRegler?.zeigen; if (!k) return;
  const an = s.gezeigt?.von === s.ich.id;
  k.classList.toggle('an', an); k.textContent = an ? 'Am TV ✓' : 'Allen zeigen';
}

// ---- Raumansicht ------------------------------------------------------------
const sichtbar = () => def.szenen[s.ich.szene].stellen.filter((x) => !x.wenn || x.wenn(s.z, api()));
let szeneEl = null, szeneKey = '';
function raumAnsicht() {
  const sz = def.szenen[s.ich.szene], basis = raumBasis(s.raum);
  const ebenen = (sz.ebenen || []).filter((e) => !e.wenn || e.wenn(s.z, api()));
  const nachbarn = Object.entries(def.szenen).filter(([id, x]) => id !== s.ich.szene && (x.offen ? x.offen(s.z, api()) : true));
  const key = JSON.stringify([s.raum, s.ich.szene, wert(sz.bild, api()), ebenen.map((e) => e.bild), s.gesehen, nachbarn.map((n) => n[0])]);
  if (key === szeneKey && szeneEl) return szeneEl;
  const alt = szeneEl?.querySelector('.szene')?.scrollLeft, gleich = szeneKey.startsWith(JSON.stringify([s.raum, s.ich.szene]).slice(0, -1));
  szeneKey = key;
  const pz = (v, g) => (v / g * 100) + '%';
  const marken = sichtbar().filter((x) => s.gesehen.includes(x.id)).map((x) => h('div.marke', { style: { left: pz(x.x + x.b / 2, 1920), top: pz(x.y + x.h / 2, 1080) } }));
  const bild = h('div.bild', { onclick: tippen }, h('img.grund', { src: basis + wert(sz.bild, api()) }),
    ebenen.map((e) => h('img', { src: basis + e.bild, style: { left: pz(e.x || 0, 1920), top: pz(e.y || 0, 1080), width: pz(e.b || 1920, 1920), height: pz(e.h || 1080, 1080) } })), marken);
  const roll = h('div.szene', bild);
  const knopf = h('button.klein.umsehen', { onclick: () => sende('umsehen') }, 'Umsehen');
  szeneEl = h('div', { style: { position: 'absolute', inset: 0 } }, roll, knopf,
    nachbarn.length ? h('div.szenenwahl', nachbarn.map(([id, x]) => h('button.klein', { onclick: () => sende('szene', { szene: id }) }, '→ ' + x.name))) : null);
  const merk = s.raum + s.ich.szene;
  roll.onscroll = () => { scroll[merk] = roll.scrollLeft; };
  const stelle = () => { roll.scrollLeft = scroll[merk] ?? (gleich && alt != null ? alt : (roll.scrollWidth - roll.clientWidth) / 2); };
  requestAnimationFrame(stelle);
  return szeneEl;
}
function tippen(e) {
  if (Date.now() < nahSperre) return;
  const b = e.currentTarget.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 1920, y = (e.clientY - b.top) / b.height * 1080;
  e.currentTarget.append(h('div.ring', { style: { left: x / 19.2 + '%', top: y / 10.8 + '%' }, onanimationend: (ev) => ev.target.remove() }));
  // Kleinste Stelle unter dem Finger, sonst die nächste im Umkreis von 45 Bildpunkten
  const abst = (q) => Math.hypot(Math.max(q.x - x, 0, x - q.x - q.b), Math.max(q.y - y, 0, y - q.y - q.h));
  const st = sichtbar().map((q) => ({ q, d: abst(q) })).filter((o) => o.d < 45).sort((m, n) => m.d - n.d || m.q.b * m.q.h - n.q.b * n.q.h)[0]?.q;
  sende('tipp', { x: Math.round(x), y: Math.round(y) });
  if (!st) return;
  const nah = wert(st.nah, api());
  if (nah) nahOeffnen(nah, true, st.id);
  else {
    sende('nah', { nah: null, stelle: st.id });
    if (st.text) sagen(wert(st.text, api()));
    if (st.tu) tu(st.tu, { stelle: st.id });
  }
}
function glimmen() {
  const b = app.querySelector('.bild'); if (!b) return;
  for (const x of sichtbar()) b.append(h('div.glimmen', { style: { left: x.x / 19.2 + '%', top: x.y / 10.8 + '%', width: x.b / 19.2 + '%', height: x.h / 10.8 + '%' }, onanimationend: (e) => e.target.remove() }));
}

// ---- Listen -------------------------------------------------------------------
function tasche() {
  const g = def.gegenstaende || {};
  return h('div.liste', h('h2', 'Tasche'), s.inventar.length ? null : h('p', 'Noch leer. Alle Fundstücke gehören dem ganzen Team.'),
    s.inventar.map((id) => {
      const x = g[id], an = s.ich.hand === id, andere = s.spieler.find((q) => q.id !== s.ich.id && q.hand === id);
      return h('button.eintrag' + (an ? '.an' : ''), { onclick: () => (x.nah && !an ? nahOeffnen(x.nah) : sende('hand', { was: an ? null : id })) },
        x.bild ? h('img', { src: raumBasis(s.raum) + x.bild }) : null, h('div', h('b', x.name), x.text || '', an ? h('div.leise', 'In deiner Hand' + (andere ? '' : '')) : x.nah ? h('div.leise', 'Tippen zum Ansehen') : null));
    }), s.inventar.length ? h('p.hinweistext', 'Ein Gegenstand in der Hand wird benutzt, wenn du damit eine passende Stelle untersuchst.') : null);
}
function beweisListe(fn) {
  return h('div', [...s.beweise].reverse().map((id) => {
    const b = beweisInfo(id);
    return h('button.eintrag', { onclick: () => fn(id, b) }, b.bild && b.basis ? h('img', { src: b.basis + b.bild }) : null, h('div', h('b', b.titel), b.text));
  }));
}
function notizbuch() {
  return h('div.liste', h('h2', 'Notizbuch'), s.beweise.length ? beweisListe((id, b) => { if (b.bild && b.basis) lupe(b.basis + b.bild, b.titel); }) : h('p', 'Hier sammelt ihr gesicherte Beweise.'));
}
function hinweise() {
  const stufen = ['Anstoß (+1 Minute)', 'Richtung (+2 Minuten)', 'Lösung (+4 Minuten)'];
  return h('div.liste', h('h2', 'Hinweise'), h('p.hinweistext', 'Ein Hinweis kostet Zeit in der Wertung und erscheint auf allen Handys.'),
    s.raetsel.length ? null : h('p', 'Gerade ist kein Rätsel offen. Seht euch weiter um.'),
    s.raetsel.map((x) => h('div.tippkasten', h('b', x.name), x.texte.map((t) => h('p', t)),
      x.stufe < 3 ? h('button.knopf.dunkel', { onclick: (e) => sicher(e.currentTarget, () => sende('hinweis', { raetsel: x.id, stufe: x.stufe + 1 })) }, stufen[x.stufe]) : null)));
}
// Erst der zweite Tipp zählt
function sicher(b, fn, frage = 'Wirklich? Nochmal tippen') {
  if (b.dataset.ja) { if (Date.now() - b.dataset.ja > 400) fn(); return; }
  const alt = b.textContent; b.dataset.ja = Date.now(); b.textContent = frage; b.classList.add('rot');
  setTimeout(() => { delete b.dataset.ja; b.textContent = alt; b.classList.remove('rot'); }, 4000);
}

// ---- Bildschirme -----------------------------------------------------------------
const SYMBOLE = {
  raum: '<svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>',
  tasche: '<svg viewBox="0 0 24 24"><path d="M3 8h18v12H3zM8 8V5h8v3M3 13h18"/></svg>',
  buch: '<svg viewBox="0 0 24 24"><path d="M5 3h14v18H5zM8 3v18M11 8h5M11 12h5"/></svg>',
  tipp: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 1 3.5 10.9V16h-7v-2.1A6 6 0 0 1 12 3z"/></svg>',
};
function malen() {
  const warOffline = document.querySelector('.offline')?.textContent, sag = document.querySelector('.sagen');
  if (!drin) { app.replaceChildren(beitritt()); szeneKey = ''; }
  else if (!s) app.replaceChildren(h('div.voll', h('h1', 'Einen Moment …')));
  else if (s.phase === 'lobby') { nahSchliessen(false); app.replaceChildren(lobby()); szeneKey = ''; }
  else if (s.phase === 'abschluss') { nahSchliessen(false); app.replaceChildren(abschluss()); szeneKey = ''; }
  else spiel();
  if (sag) app.append(sag);
  if (warOffline && !verbunden) offline(warOffline);
}
function beitritt() {
  stilSetzen(null);
  const feld = h('input', { value: name, maxLength: 12, placeholder: 'Dein Name', autocomplete: 'off', oninput: (e) => { name = e.target.value.trim(); } });
  return h('div.voll', { style: { justifyContent: 'center' } }, h('h1', h('small', 'ESCAPE-KRIMI'), 'Wer ermittelt?'), feld,
    h('button.knopf', { onclick: () => {
      dauer.setItem('fk_name', name); speicher.setItem('esc_drin', '1'); drin = true; beitreten(); malen();
      document.documentElement.requestFullscreen?.().catch(() => {});
    } }, 'Mitmachen'), h('button.menueknopf', { onclick: menue }, '‹ Menü'));
}
function fallwahl() {
  if (!plakate) { plakate = []; Promise.all(FAELLE.map((id) => ladeFall(id, false))).then((l) => { plakate = l.filter(Boolean); if (s && !s.fall) malen(); }); }
  return h('div.voll', menueKnopf(), h('h1', h('small', `HALLO ${s.ich.name.toUpperCase()}`), 'Welcher Fall?'),
    h('div.kapitel', plakate.map((f) => h('button.plakat', { onclick: () => sende('fall', { fall: f.id }), style: { backgroundImage: `linear-gradient(transparent 60px, #06080c 132px), url(${fallBasis(f.id)}${f.bild})` } }, h('small', f.zeile), h('b', f.titel), h('span', f.text)))));
}
const menueKnopf = () => h('button.menueknopf', { style: { alignSelf: 'flex-start' }, onclick: menue }, '‹ Menü');
function lobby() {
  if (!s.fall) return fallwahl();
  const besetzt = (i) => s.spieler.find((q) => q.figur === i && q.id !== s.ich.id);
  return h('div.voll', h('div.reihe', { style: { alignSelf: 'stretch', justifyContent: 'space-between' } }, h('button.menueknopf', { onclick: menue }, '‹ Menü'), h('button.menueknopf', { onclick: () => sende('fall', { fall: null }) }, 'Anderer Fall')),
    h('h1', h('small', fall.zeile), fall.titel),
    h('div.wahl', fall.figuren.map((f, i) => h('button' + (i === s.ich.figur ? '.sel' : ''), { disabled: !!besetzt(i), onclick: () => sende('figur', { figur: i }) },
      h('div', { html: fall.portraet(f.id) }), h('b', f.name), h('span', f.beruf), h('span', besetzt(i) ? `gespielt von ${besetzt(i).name}` : f.blick)))),
    h('div.kapitel',
      s.stand ? h('button.knopf', { onclick: () => sende('fortsetzen') }, 'Weiterspielen', h('small', `${s.stand.titel}, ${uhr(s.stand.zeit)} gespielt`)) : null,
      h('button.knopf' + (s.stand ? '.dunkel' : ''), { onclick: (e) => (s.stand ? sicher(e.currentTarget, () => sende('start', { raum: s.kapitel.find((k) => k.da).id }), 'Alten Stand löschen? Nochmal tippen') : sende('start', { raum: s.kapitel.find((k) => k.da).id })) }, 'Ganzen Fall lösen', h('small', `Alle Kapitel, etwa ${fall.dauer}`)),
      h('div.hinweistext', { style: { margin: '8px auto 0' } }, 'Oder ein Kapitel einzeln:'),
      s.kapitel.map((k) => h('button.knopf.dunkel', { disabled: !k.da, onclick: (e) => (s.stand ? sicher(e.currentTarget, () => sende('start', { raum: k.id }), 'Alten Stand löschen? Nochmal tippen') : sende('start', { raum: k.id })) }, `${k.nr}. ${k.titel}`))),
    h('div.hinweistext', 'Am besten zu zweit: Jedes Handy sieht andere Spuren. Redet miteinander!'));
}
function abschluss() {
  const a = s.abschluss;
  return h('div.voll', { style: { justifyContent: 'center' } }, h('h1', a.titel || 'Kapitel abgeschlossen'), h('div.sterne', '★'.repeat(a.sterne) + '☆'.repeat(5 - a.sterne)),
    h('div', `Zeit ${uhr(a.zeit)}`, a.strafe ? `, dazu ${uhr(a.strafe)} für Hinweise und Fehlgriffe` : ''),
    h('button.knopf', { onclick: () => sende('weiter') }, a.naechster ? 'Nächstes Kapitel' : 'Zur Auswahl'),
    a.naechster ? h('button.knopf.dunkel', { onclick: () => sende('lobby') }, 'Pause bis später (wird gespeichert)') : null);
}
function spiel() {
  let leib = app.querySelector('.leib');
  if (!leib) {
    app.replaceChildren(h('div.kopf', h('button.menueknopf', { onclick: menue }, '‹ Menü'), h('div.mitte'), h('div.zeit')), h('div.leib', h('div.inhalt')), h('div.fuss'));
    leib = app.querySelector('.leib'); szeneEl = null; szeneKey = '';
  }
  app.querySelector('.mitte').textContent = def.szenen[s.ich.szene].name || def.titel;
  app.querySelector('.zeit').textContent = uhr(s.zeit);
  const neu = s.beweise.length - gelesen;
  if (reiter === 'buch' || neu < 0) gelesen = s.beweise.length;
  app.querySelector('.fuss').replaceChildren(...[['raum', 'Raum'], ['tasche', 'Tasche', s.inventar.length], ['buch', 'Notizbuch', reiter === 'buch' ? 0 : neu], ['tipp', 'Hinweise']].map(([id, txt, n]) =>
    h('button' + (reiter === id ? '.an' : ''), { onclick: () => { if (id === 'raum' && reiter === 'raum' && nahId) nahSchliessen(true); reiter = id; if (id !== 'raum') nahSchliessen(true); malen(); } }, h('span', { html: SYMBOLE[id] }), txt, n > 0 ? h('span.punkt', n) : null)));
  const inhalt = leib.querySelector('.inhalt');
  if (reiter === 'raum') { const r = raumAnsicht(); if (inhalt.firstChild !== r) inhalt.replaceChildren(r); }
  else {
    const oben = inhalt.dataset.r === reiter ? inhalt.firstChild?.scrollTop : 0;
    inhalt.replaceChildren(reiter === 'tasche' ? tasche() : reiter === 'buch' ? notizbuch() : hinweise());
    inhalt.firstChild.scrollTop = oben || 0;
  }
  inhalt.dataset.r = reiter;
  const u = app.querySelector('.umsehen'); if (u) u.disabled = s.umsehen > Date.now() + versatz;
  if (nahId) { nahRegler.neu(api()); zeigenKnopf(); }
  // Zwischenszene und Pause liegen über allem
  const deckKey = s.pause ? 'pause' : s.film ? 'film' + s.film.i + (s.film.id || '') : '';
  const da = app.querySelector('.decke:not(.menue)');
  if (da?.dataset.k !== deckKey) {
    da?.remove();
    if (s.pause) app.append(h('div.decke', { 'data-k': deckKey }, h('h2', 'Pause'), h('div.hinweistext', 'Die Uhr steht. Der Stand ist gespeichert.'), h('button.knopf', { onclick: () => sende('pause', { an: false }) }, 'Weiter ermitteln')));
    else if (s.film) {
      const k = s.film.karten[s.film.i], i = s.film.i;
      app.append(h('div.decke', { 'data-k': deckKey }, k.titel ? h('h2', k.titel) : null, text(k.text || ''), h('button.knopf', { onclick: () => sende('film', { i }) }, k.knopf || 'Weiter')));
    }
  }
}
function menue() {
  document.querySelector('.menue')?.remove();
  const zu = () => el.remove(), spielt = s?.phase === 'spiel' && drin;
  const el = h('div.decke.menue', { style: { zIndex: 70 } }, h('h2', 'Menü'),
    h('button.knopf', { onclick: zu }, 'Zurück'),
    spielt ? h('button.knopf.dunkel', { onclick: () => { sende('pause', { an: true }); zu(); } }, 'Pause') : null,
    spielt ? h('button.knopf.dunkel', { onclick: (e) => sicher(e.currentTarget, () => { sende('lobby'); zu(); }) }, 'Zur Kapitelauswahl (speichert)') : null,
    drin && s?.phase === 'lobby' ? h('button.knopf.dunkel', { onclick: () => { sende('raus'); drin = false; s = null; speicher.removeItem('esc_drin'); malen(); } }, 'Name ändern') : null,
    h('button.knopf.dunkel', { onclick: (e) => sicher(e.currentTarget, () => { roh({ t: 'menu' }); setTimeout(() => { location.href = '/play'; }, 600); }, 'Für alle beenden? Nochmal tippen') }, 'Zur Spieleauswahl'));
  app.append(el);
}

setInterval(() => { const u = app.querySelector('.umsehen'); if (u && s) u.disabled = s.umsehen > Date.now() + versatz; }, 1000);
// Handy-Display wach halten (nur über HTTPS möglich)
let wach = null;
async function wachHalten() {
  if (document.visibilityState !== 'visible' || (wach && !wach.released)) return;
  try { wach = await navigator.wakeLock.request('screen'); } catch { /* nicht unterstützt */ }
}
document.addEventListener('visibilitychange', wachHalten);
document.addEventListener('click', wachHalten);
malen(); connect();
