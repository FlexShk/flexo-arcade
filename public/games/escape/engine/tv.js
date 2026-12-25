// Fernseher: hält den Spielstand (kern.js), zeichnet Raum, Zwischenszenen und Wertung.
// Adresse zum Entwickeln: ?fall=beispiel oder ?fall=…&raum=raum2 startet einen Raum direkt, ?film=0 überspringt den Vorspann.
import { h, uhr, text, nahansicht, einpassen, wert } from './ui.js';
import { Spiel } from './kern.js';
import { FAELLE, ladeFaelle, fallBasis, raumBasis as raumPfad, stilSetzen } from './kapitel.js';
import { effekt } from './effekte.js';

const SCHLUESSEL = 'escape_stand_'; // + Fall
const frage = new URLSearchParams(location.search);
const buehne = document.getElementById('buehne');
const passe = () => { buehne.style.transform = `scale(${Math.min(innerWidth / 1920, innerHeight / 1080)})`; };
addEventListener('resize', passe); passe();

let ws, adresse = '', letztePhase = '';
const wsSend = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };
const extra = frage.get('fall'); // Entwicklung: direkt in einen Fall oder Raum, ohne zu speichern
const faelle = await ladeFaelle(extra ? [extra] : FAELLE);
const spiel = new Spiel({ faelle, senden: (to, m) => wsSend({ ...m, to }), ereignis, licht: (m) => wsSend({ t: 'licht', ...m }) });
const raumBasis = (id) => raumPfad(spiel.S.fall, id), figuren = () => spiel.fall.figuren, portraet = (id) => spiel.fall.portraet(id);
window.spiel = spiel; // für Tests und Fehlersuche
if (!extra) for (const f of Object.keys(faelle)) try { spiel.staende[f] = JSON.parse(localStorage.getItem(SCHLUESSEL + f)); } catch { /* kaputter Stand zählt als keiner */ }

// ---- Verbindung ---------------------------------------------------------
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { wsSend({ t: 'hello', role: 'display', game: 'escape' }); letztePhase = ''; phaseMelden(); verteilen(); };
  ws.onmessage = (e) => { const m = JSON.parse(e.data); try { onMsg(m); } catch (f) { console.error(f); } };
  ws.onclose = () => setTimeout(connect, 1000);
}
function onMsg(m) {
  if (m.t === 'goto') { if (m.display !== location.pathname) location.href = m.display; return; }
  if (m.t === 'join') {
    if (!spiel.beitreten(m.id, m.name)) { wsSend({ t: 'voll', to: m.id }); return; }
    if (extra && spiel.S.phase === 'lobby') { spiel.waehleFall(extra); spiel.starten(frage.get('raum') || spiel.folge[0]); if (frage.get('film') === '0') spiel.S.film = null; }
    geaendert();
  } else if (m.t === 'leave') { spiel.verlassen(m.id); geaendert(); }
  else if (m.t === 'esc') {
    if (spiel.nachricht(m.id, m)) geaendert();
  }
}
// In Pause und Lobby darf sich die VM nach einer Weile selbst abschalten, der Stand ist gespeichert
function phaseMelden() {
  const p = spiel.S.phase === 'spiel' && !spiel.S.pause ? 'race' : 'lobby';
  if (p !== letztePhase) { letztePhase = p; wsSend({ t: 'phase', phase: p }); }
}
let offen = false;
function geaendert() {
  if (offen) return; offen = true;
  queueMicrotask(() => { offen = false; speichern(); phaseMelden(); verteilen(); malen(); });
}
function verteilen() { for (const p of spiel.spieler.values()) if (p.online) wsSend({ ...spiel.sicht(p.id), to: p.id }); }
function speichern() {
  if (extra || !spiel.S.fall) return;
  const ort = SCHLUESSEL + spiel.S.fall;
  const s = spiel.sichern();
  // Ein beendeter Fall wird nicht mehr zum Weiterspielen angeboten
  if (s && !(s.phase === 'abschluss' && !s.abschluss.naechster)) localStorage.setItem(ort, JSON.stringify(s)); else localStorage.removeItem(ort);
}

// ---- Meldungen ------------------------------------------------------------
const schlange = []; let spricht = null;
const figurVon = (id) => { const p = spiel.spieler.get(id); return p && { ...p, f: figuren()[p.figur] }; };
function ereignis(name, d) {
  const wer = d.von != null ? figurVon(d.von)?.name : '';
  if (name === 'melde') sage(d.text, d.kopf);
  else if (name === 'fund') sage(d.name, d.art === 'beweis' ? 'Neuer Beweis im Notizbuch' : `${wer || 'Das Team'} findet`);
  else if (name === 'geloest') { sage(d.name, 'Gelöst'); spiel.licht({ aktion: 'blitz', rgb: [255, 190, 90] }); }
  else if (name === 'strafe') sage(`${uhr(d.sek)} Minuten Zeitstrafe`, 'Fehlgriff');
  else if (name === 'hinweis') sage(`Hinweis zu „${d.name}“ auf den Handys`, `${wer} fragt nach`);
  else if (name === 'tipp') finger(d);
  else if (name === 'umsehen') { umsehen(d.szene); wsSend({ t: 'umsehen', szene: d.szene, to: 'all' }); }
}
function sage(t, kopf = '') { schlange.push([t, kopf]); if (schlange.length > 5) schlange.shift(); if (!spricht) naechste(); }
function naechste() {
  spricht?.remove(); spricht = null;
  if (spiel.S.phase !== 'spiel') { schlange.length = 0; return; }
  if (spiel.S.film || spiel.S.pause) { if (schlange.length) setTimeout(() => { if (!spricht) naechste(); }, 700); return; }
  const n = schlange.shift(); if (!n) return;
  spricht = h('div.erzaehler', n[1] ? h('small', n[1]) : null, n[0]); buehne.append(spricht);
  setTimeout(naechste, Math.max(schlange.length ? 2600 : 3600, n[0].length * 65));
}
function finger(d) {
  if (d.szene !== spiel.S.tvSzene || !raumEl) return;
  const f = figurVon(d.id); raumEl.append(h('div.finger', { style: { left: d.x + 'px', top: d.y + 'px', '--f': f.f.farbe }, onanimationend: (e) => e.target.remove() }));
}
function umsehen(szene) {
  malen();
  for (const x of spiel.def.szenen[szene].stellen) if (!x.wenn || x.wenn(spiel.r.z, tvApi())) raumEl?.append(h('div.glanz', { style: { left: x.x + 'px', top: x.y + 'px', width: x.b + 'px', height: x.h + 'px' }, onanimationend: (e) => e.target.remove() }));
}

// ---- Bildschirme -------------------------------------------------------------
// Sicht des Spielers, der etwas zeigt; Bedienung ist am TV abgeschaltet
function tvApi(vonId) {
  const S = spiel.S, r = spiel.r, p = spiel.spieler.get(vonId), akt = spiel.aktive(), anzahl = Math.max(1, akt.length), nummer = Math.max(0, akt.findIndex((q) => q.id === vonId));
  const f = figuren()[p?.figur ?? 0], nichts = () => Promise.resolve(null);
  return {
    tv: true, z: r.z, ich: p || {}, figurId: f.id, figurName: f.name, hand: p?.hand, inventar: r.inventar, anzahl, nummer, basis: raumBasis(S.raum), lokal: vonId != null && S.gezeigt?.lokal ? structuredClone(S.gezeigt.lokal) : {},
    teile: (n) => { const l = []; for (let i = 0; i < n; i++) if (i % anzahl === nummer) l.push(i); return l.length ? l : [nummer % n]; },
    hat: (id) => r.inventar.includes(id), hatBeweis: (id) => S.beweise.includes(id), istGeloest: (id) => r.geloest.includes(id),
    beweise: S.beweise, beweisInfo: (id) => spiel.beweisInfo(id), spieler: [...spiel.spieler.values()], jetzt: () => Date.now(),
    tu: nichts, sage() {}, lupe() {}, schliesse() {}, oeffne() {}, waehleBeweis: nichts,
  };
}
let key = '', raumEl = null, g = null, effekte = [], gezeigtNah = null, gezeigtWeg = null, gezeigtKey = '';
const lobbyBild = () => fallBasis(spiel.S.fall) + spiel.fall.bild;

function malen() {
  const S = spiel.S;
  stilSetzen(spiel.fall);
  if (!S.fall) { malenFaelle(); return; }
  if (S.phase === 'lobby') { malenLobby(); return; }
  if (S.phase === 'abschluss') { malenAbschluss(); return; }
  malenRaum();
}
function wechsel(k, el) { if (k === key) return false; key = k; raumEl = null; gezeigtNah = null; gezeigtKey = ''; buehne.replaceChildren(el()); spricht = null; if (schlange.length) naechste(); return true; }

const qrBox = () => h('div.qr', h('img', { src: adresse ? '/qr.svg?u=' + encodeURIComponent(adresse) : '' }), 'QR-Code scannen', h('br'), h('b', adresse.replace(/^https?:\/\//, '')));
function malenFaelle() {
  wechsel('faelle', () => h('div.bildschirm.lobby.faelle', h('div.titel', h('small', 'ESCAPE-KRIMI FÜR 1 BIS 4'), h('h1', 'Welcher Fall?')), qrBox(),
    h('div.plakate', Object.values(faelle).map((f) => h('div.plakat', { style: { backgroundImage: `url(${fallBasis(f.id)}${f.bild})` } }, h('div', h('small', f.zeile), h('b', f.titel), h('span', f.text), h('ol', f.raeume.map((r) => h('li', f.module[r]?.titel || 'Folgt in Kürze'))))))), h('div.fussnote')));
  const n = [...spiel.spieler.values()].map((p) => p.name);
  buehne.querySelector('.fussnote').textContent = n.length ? `Dabei: ${n.join(', ')}. Den Fall wählt ihr am Handy.` : 'QR-Code scannen und mitmachen';
}
function malenLobby() {
  const F = spiel.fall;
  wechsel('lobby' + F.id, () => h('div.bildschirm.lobby', h('div.hintergrund', { style: { backgroundImage: `url(${lobbyBild()})` } }), h('div.vignette'),
    h('div.titel', h('small', F.zeile), h('h1', F.titel)), h('div.unter', F.text), qrBox(), h('div.riege'), h('div.fussnote')));
  const da = new Map([...spiel.spieler.values()].map((p) => [p.figur, p]));
  buehne.querySelector('.riege').replaceChildren(...F.figuren.map((f, i) => h('div.figur' + (da.has(i) ? '.da' : ''), h('div', { html: portraet(f.id) }), h('b', da.get(i)?.name || f.name), h('span', da.has(i) ? f.name : f.beruf))));
  buehne.querySelector('.fussnote').textContent = 'Am Handy: Ermittler wählen, dann den ganzen Fall oder ein einzelnes Kapitel starten';
}

function malenRaum() {
  const S = spiel.S, def = spiel.def, sz = def.szenen[S.tvSzene], basis = raumBasis(S.raum), a = tvApi();
  if (wechsel('raum' + S.fall + S.raum + S.tvSzene, () => {
    const c = h('canvas', { width: 960, height: 540 });
    const el = h('div.bildschirm.raum', h('img.grund'), h('div.ebenen'), c, h('div.vignette'), h('div.leiste', h('div.kap'), h('div.rauten'), h('div.uhr')), h('div.team'));
    g = c.getContext('2d'); g.scale(.5, .5); effekte = (sz.effekte || []).map((e) => ({ e, f: effekt(e) }));
    return el;
  })) raumEl = buehne.firstChild;
  const grund = raumEl.querySelector('.grund'), url = basis + wert(sz.bild, a);
  if (grund.getAttribute('src') !== url) grund.src = url;
  const eb = (sz.ebenen || []).filter((e) => !e.wenn || e.wenn(S.raeume[S.raum].z, a)), ek = JSON.stringify(eb.map((e) => e.bild)), box = raumEl.querySelector('.ebenen');
  if (box.dataset.k !== ek) { box.dataset.k = ek; box.replaceChildren(...eb.map((e) => h('img.ebene', { src: basis + e.bild, style: { left: (e.x || 0) + 'px', top: (e.y || 0) + 'px', width: (e.b || 1920) + 'px', height: (e.h || 1080) + 'px' } }))); }
  const nr = spiel.folge.indexOf(S.raum) + 1;
  raumEl.querySelector('.kap').textContent = (nr ? `${nr}. ` : '') + def.titel;
  const n = def.raetsel.length, weit = spiel.r.geloest.length;
  raumEl.querySelector('.rauten').replaceChildren(...Array.from({ length: n }, (_, i) => h('i' + (i < weit ? '.an' : ''))));
  raumEl.querySelector('.uhr').textContent = uhr(spiel.r.zeit);
  raumEl.querySelector('.team').replaceChildren(...[...spiel.spieler.values()].map((p) => {
    const f = figuren()[p.figur], d = p.nah && def.nahansichten[p.nah];
    return h('div.person' + (p.online ? '' : '.weg'), { style: { '--f': f.farbe } }, h('div', { html: portraet(f.id) }), h('div', h('b', p.name), h('span', !p.online ? 'nicht da' : d ? wert(d.titel, a) : 'sieht sich um')));
  }));
  malenGezeigt(def);
  malenFilm(basis);
  const pa = buehne.querySelector('.pausiert');
  if (S.pause && !pa) buehne.append(h('div.pausiert', 'Pause', h('small', 'Der Stand ist gespeichert.'))); else if (!S.pause) pa?.remove();
}
function malenGezeigt(def) {
  const G = spiel.S.gezeigt, k = G ? G.nah + G.von + JSON.stringify(G.lokal) : '';
  if (k !== gezeigtKey) {
    gezeigtNah?.ende(); gezeigtWeg?.(); gezeigtNah = null; gezeigtWeg = null; raumEl.querySelector('.gezeigt')?.remove(); gezeigtKey = k;
    if (G) {
      const d = def.nahansichten[G.nah], blatt = h('div.nah' + (d.breit ? '.breit' : '')), huelle = h('div.rahmen', blatt);
      raumEl.append(h('div.gezeigt', h('b', `${figurVon(G.von)?.name} zeigt: ${wert(d.titel, tvApi(G.von))}`), huelle));
      gezeigtNah = nahansicht(d, blatt, tvApi(G.von));
      gezeigtWeg = einpassen(huelle, blatt, (b) => Math.min(1640 / b.offsetWidth, 900 / b.offsetHeight, 3));
    }
  } else if (G) gezeigtNah.neu(tvApi(G.von));
}
function malenFilm(basis) {
  const f = spiel.S.film, k = f ? (f.id || 'r') + f.i : '', da = buehne.querySelector('.film');
  if (da?.dataset.k === k || (!da && !f)) return;
  da?.remove();
  if (!f) return;
  const c = spiel.filmKarten()[f.i];
  // eigene Zeichnung: karte.aufbau(el, api) statt oder zusätzlich zu Bild und Text
  const el = h('div.film' + (c.bild || c.aufbau ? '' : '.ohnebild'), { 'data-k': k }, c.bild ? h('div.hintergrund', { style: { backgroundImage: `url(${c.bild.startsWith("/") ? "" : basis}${c.bild})` } }) : null);
  if (c.aufbau) { const e = h('div.bildschirm'); el.append(e); c.aufbau(e, tvApi()); }
  el.append(h('div.karte', c.portraet ? h('div.portraet', { html: portraet(c.portraet) }) : null, c.titel ? h('h2', c.titel) : null, c.text ? text(c.text) : null, h('div.weiter', 'Weiter am Handy')));
  buehne.append(el);
}
function malenAbschluss() {
  const a = spiel.S.abschluss, zeile = (w, n) => h('tr', h('td', n), h('td', uhr(w.zeit)), h('td', w.strafe ? '+ ' + uhr(w.strafe) : ''), h('td', `${w.tipps} Hinweise`), h('td', '★'.repeat(w.sterne)));
  wechsel('abschluss' + a.raum, () => h('div.bildschirm.schluss', h('div.hintergrund', { style: { backgroundImage: `url(${a.bild ? raumBasis(a.raum) + a.bild : lobbyBild()})` } }),
    h('h1', a.titel || 'Kapitel abgeschlossen'), h('div.sterne', '★'.repeat(a.sterne) + '☆'.repeat(5 - a.sterne)), a.text ? text(a.text) : null,
    h('table', (a.gesamt || [{ titel: spiel.raeume[a.raum].titel, ...a }]).map((w) => zeile(w, w.titel))),
    h('div', a.naechster ? `Weiter mit: ${spiel.raeume[a.naechster].titel}` : 'Danke fürs Ermitteln!')));
}

// ---- Bild für Bild (höchstens 30 pro Sekunde, nur im Raum) ------------------------
let alt = 0;
function bild(ms) {
  requestAnimationFrame(bild);
  if (ms - alt < 32) return;
  const dt = Math.min(.1, (ms - alt) / 1000); alt = ms;
  const S = spiel.S;
  if (!raumEl || S.phase !== 'spiel' || S.film || S.pause) return;
  const z = spiel.r.z, sz = spiel.def.szenen[S.tvSzene], a = { z, geloest: spiel.r.geloest, jetzt: Date.now() };
  g.clearRect(0, 0, 1920, 1080);
  for (const { e, f } of effekte) if (!e.wenn || e.wenn(z)) f(g, ms / 1000, dt);
  if (sz.zeichne) { g.save(); sz.zeichne(g, ms / 1000, z, a, dt); g.restore(); }
}

setInterval(() => {
  const vorher = JSON.stringify(spiel.r?.z);
  spiel.takt();
  if (raumEl && spiel.S.phase === 'spiel') raumEl.querySelector('.uhr').textContent = uhr(spiel.r.zeit);
  // Sekundenzähler geht nur alle 15 s an die Handys, Raumänderungen sofort
  if (JSON.stringify(spiel.r?.z) !== vorher || (spiel.S.phase === 'spiel' && !spiel.S.pause && spiel.r.zeit % 15 === 0)) geaendert();
}, 1000);

try {
  const i = await (await fetch('/info')).json();
  const lokal = ['localhost', '127.0.0.1'].includes(location.hostname);
  adresse = (i.publicUrl || (i.httpsPort ? `https://${lokal ? i.lanHost : location.hostname}:${i.httpsPort}` : lokal ? i.lan : location.origin)) + '/play';
} catch { adresse = location.origin + '/play'; }
malen(); connect(); requestAnimationFrame(bild);
