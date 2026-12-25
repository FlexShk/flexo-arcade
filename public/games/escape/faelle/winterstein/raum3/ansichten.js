// Nahansichten von Raum 3. Alles, was die Spieler anfassen; die Regeln stehen in raum.js.
import { h, text, tabs, walzen, wackeln } from '../../../engine/ui.js';
import { portraet } from '../portraets.js';
import { stil } from './stil.js';
import { spiegelbild } from './landschaft.js';
import * as D from './daten.js';

const dazu = (el, ...k) => el.append(...k.flat().filter((x) => x != null && x !== false));
const mit = (fn) => (el, api) => { stil(); return fn(el, api); };
const papier = (klasse, inhalt) => h('div.papier' + klasse, { style: { marginBottom: '12px' } }, inhalt);
const leise = (s) => text(`*${s}*`, 'leise');
const kopf = (id, inhalt) => h('div.nz-kopf', h('div.p', { html: portraet(id) }), h('div', inhalt));
const reiter = (api, seiten) => tabs(seiten, api.lokal.reiter || 0, (i) => { api.lokal.reiter = i; });
// Buchstaben der Reiseschreibmaschine: jedes kleine e sitzt zu hoch
export const getippt = (s) => [...s].map((c) => (c === 'e' ? h('span.nz-e', 'e') : c));

// ---- Schaffner ---------------------------------------------------------------
const tablett = mit((el, api) => {
  if (api.z.tablett) {
    el.append(text('Das Tablett ist verteilt. Der Schaffner hat euch **Abteil 5** aufgesperrt. Die Dame, die es unter dem Namen Nachtigall gebucht hat, ist nicht da.'));
    return null;
  }
  let feld = null, z = api.z;
  const raster = h('div.nz-plan'), wahl = h('div.nz-wahl'), listen = { n: D.GAESTE, d: D.GETRAENKE };
  const malen = () => {
    raster.replaceChildren(h('b', ''), h('div.leise', 'Fahrgast'), h('div.leise', 'Getränk'), ...[0, 1, 2, 3, 4, 5].flatMap((i) => [h('b', String(i + 1)), ...['n', 'd'].map((a) => {
      const w = z.plan[a][i], sel = feld && feld.a === a && feld.i === i;
      return h('button.nz-feld' + (w ? '' : '.leer') + (sel ? '.sel' : ''), { onclick: () => { feld = sel ? null : { a, i }; malen(); } }, w ? listen[a][w] : 'offen');
    })]));
    wahl.replaceChildren(...(feld ? [...Object.entries(listen[feld.a]), ['', 'leeren']].map(([id, name]) => h('button.nz-feld' + (id && z.plan[feld.a].includes(id) ? '.weg' : ''), {
      onclick: () => { api.tu('plan', { ...feld, w: id || null }); feld = null; malen(); },
    }, name)) : [h('div.leise', { style: { gridColumn: '1 / 4' } }, 'Tippt auf ein Feld und wählt aus. Alle Handys füllen dasselbe Tablett.')]));
  };
  malen();
  const seite = h('div', raster, wahl, h('div.reihe', h('button.knopf', { onclick: async () => { const r = await api.tu('servieren'); if (r && !r.ok) wackeln(raster); } }, 'Servieren')));
  const zettel = h('div'); let gezeigt = '';
  const zettelMalen = (a) => {
    const t = a.teile(2); if (gezeigt === t.join()) return; gezeigt = t.join();
    zettel.replaceChildren(text('„Mir ist der Bestellzettel nass geworden“, klagt der Schaffner. „Sechs Gäste, sechs Getränke, jeder ein anderes. Helft mir servieren, dann sperre ich euch das Abteil dieser Frau Nachtigall auf.“'), h('br'),
      ...t.map((i) => papier('.hand', D.ZETTEL[i].map((s) => h('p', { style: { margin: '0 0 9px', fontSize: '21px', lineHeight: 1.15 } }, '– ' + s)))),
      t.length < 2 ? leise('Die andere Hälfte des Zettels hat jemand anderer in der Hand.') : '', leise('Abteil 1 liegt gleich beim Salonwagen, Abteil 6 ganz hinten.'));
  };
  zettelMalen(api);
  el.append(reiter(api, { Zettel: zettel, Tablett: seite }));
  return { neu(a) { if (a.z.tablett) { el.replaceChildren(); tablett(el, a); return; } z = a.z; malen(); zettelMalen(a); }, ende() {} };
});

// ---- Dr. Sandor -----------------------------------------------------------------
const sandor = mit((el, api) => {
  const fertig = api.z.alibi;
  const gespraech = () => h('div', kopf('sandor', [h('h3', 'Dr. Viktor Sandor'), h('div.leise', 'Hausarzt der Wintersteins')]), text(fertig
    ? '„Einundzwanzig Uhr zwölf. So genau habe ich es selbst nicht gewusst.“ Er atmet auf.\n\n„Dann sage ich es Ihnen: Das Digitalis stammt aus **meiner** Tasche. Am Donnerstag war ich wegen Wintersteins Herz bei ihm im Haus. Die Tasche stand eine Viertelstunde im Vorzimmer, bei Fräulein Krahl. Niemand sonst war dort. Am Abend fehlte das Fläschchen.“'
    : '„Ja, das Gift ist aus meiner Tasche. Deshalb sitze ich hier und zittere. Von der Schweigepflicht hat mich die Familie jetzt entbunden: Ich war am Samstagabend bei einer Geburt, draußen an der Südbahn. Eine Uhr gab es in dem Haus nicht. Die Hebamme hat alles aufgeschrieben, sehen Sie selbst.“\n\nKönnt ihr beweisen, **wann genau** das Kind zur Welt kam?'));
  const protokoll = () => h('div', api.teile(2).map((i) => papier('.karteikarte', text(D.PROTOKOLL[i]))), api.teile(2).length < 2 ? leise('Das Protokoll hat zwei Blätter. Das andere hält jemand anderer.') : null);
  const w = walzen({ stellen: 4, zeichen: ['012', '0123456789', '012345', '0123456789'], start: api.lokal.w || [2, 0, 0, 0], beiAenderung: (_, i) => { api.lokal.w = i; } });
  const zeit = () => h('div', text('Geburt des Kindes, Uhrzeit auf die Minute:'), h('br'), w, h('div.reihe', { style: { marginTop: '14px' } }, h('button.knopf', {
    onclick: async () => { const r = await api.tu('geburt', { zeit: w.wert }); if (r && !r.ok) w.wackeln(); },
  }, 'So war es')));
  el.append(reiter(api, fertig ? { Gespräch: gespraech, Protokoll: protokoll } : { Gespräch: gespraech, Protokoll: protokoll, Uhrzeit: zeit }));
  const stand = api.teile(2).join();
  return { neu(a) { if (a.z.alibi !== fertig || a.teile(2).join() !== stand) { el.replaceChildren(); sandor(el, a); } }, ende() {} };
});

const fahrplan = mit((el) => {
  el.append(papier('.nz-tafel', [h('h4', 'Südbahn, Richtung Wien'), h('table',
    h('tr', ['', 'Gloggnitz', 'Neunk.', 'Neustadt', 'Wien'].map((s) => h('th', s))), h('tr', ['km', '75,0', '62,6', '49,0', '0'].map((s) => h('td', s))),
    D.ZUEGE.map((z) => h('tr', h('td', { style: { textAlign: 'left', whiteSpace: 'nowrap' } }, h('b', z[0]), z[5] ? h('sup', ' ' + z[5]) : ''), z.slice(1, 5).map((s) => h('td', s))))),
  h('div', { style: { marginTop: '10px', whiteSpace: 'pre-wrap' } }, D.FUSSNOTEN.join('\n')),
  h('p', 'D = Schnellzug, E = Eilzug, P = Personenzug. Schnellzüge fahren zwischen Gloggnitz und Neustadt mit gleichbleibender Geschwindigkeit.')]));
});
const buch = mit((el, api) => {
  const signalbuch = () => {
    const l = (f) => h('span.nz-lampe.f' + f), t = api.teile(2);
    return h('div', papier('', [h('h4', 'Lampensignale der Südbahn'), text('Je Zeichen drei Laternen **nebeneinander**. Man liest sie, wie man sie **vom Wagen aus** sieht, von links nach rechts. Blinken alle drei weiß, beginnt die Meldung von vorne.')]),
      t.includes(0) ? papier('', [h('h4', 'Erste Laterne'), h('table', [['A bis I'], ['J bis R'], ['S bis Z']].map((s, i) => h('tr', h('td', l(i)), h('td', ['weiß', 'grün', 'rot'][i]), h('td', s[0]))))]) : null,
      t.includes(1) ? papier('', [h('h4', 'Zweite und dritte Laterne'), text('Jede Gruppe hat neun Plätze.'), h('table', h('tr', h('th', ''), [0, 1, 2].map((i) => h('th', '3. ', l(i)))), [0, 1, 2].map((a) => h('tr', h('th', '2. ', l(a)), [1, 2, 3].map((n) => h('td', `${a * 3 + n}. Platz`)))))]) : null,
      t.length < 2 ? leise('Die Gegenseite des Buchs liest jemand anderer.') : null);
  };
  const meldung = () => h('div', papier('.karteikarte', [h('h4', 'Zugmeldebuch, Bahnhof Gloggnitz'), h('table.nz-buch', D.MELDEBUCH.map((z) => h('tr', z.map((s) => h('td', s)))))]), leise('Nur Züge Richtung Wien. Verspätungen wurden unterwegs nicht aufgeholt.'));
  el.append(reiter(api, { Lampensignale: signalbuch, Zugmeldungen: meldung }));
});

// ---- Spiegel und Koffer -------------------------------------------------------------
const spiegel = mit((el, api) => {
  const c = h('canvas', { width: 660, height: 440, style: { position: 'static', width: '100%', height: 'auto', display: 'block', border: '4px solid var(--akzent-dunkel)', borderRadius: '3px' } }), g = c.getContext('2d');
  let laeuft = true;
  const bild = () => { if (!laeuft) return; spiegelbild(g, 0, 0, 660, 440, performance.now() / 1000, api.jetzt(), D.SIGNAL); setTimeout(() => requestAnimationFrame(bild), 45); };
  bild();
  el.append(c, h('div', { style: { marginTop: '10px' } }, text('Der Spiegel über der Bar zeigt das Fenster in eurem Rücken. Am Nachbargleis brennen Laternen.')));
  return { neu() {}, ende() { laeuft = false; } };
});
const koffer = mit((el, api) => {
  if (api.z.koffer) { el.append(h('img.nahbild', { src: api.basis + 'n_koffer.jpg' }), text('Der Koffer ist offen. Unter den Kleidern lag ein Gerichtsakt, die Papiere habt ihr eingesteckt.')); return; }
  api.lokal.w ??= '';
  const s = h('div.nz-schloss'), malen = () => s.replaceChildren(...[0, 1, 2, 3, 4, 5].map((i) => h('span', api.lokal.w[i] || '·')));
  const taste = (c) => { if (c === '←') api.lokal.w = api.lokal.w.slice(0, -1); else if (api.lokal.w.length < 6) api.lokal.w += c; malen(); };
  malen();
  el.append(h('img.nahbild', { src: api.basis + 'n_koffer.jpg' }), text('Sechs Buchstabenwalzen. Ins Leder ist geprägt: *„Für meine Tochter. Unser Name sperrt ihn auf.“*'), s,
    h('div.nz-tasten', [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((c) => h('button', { onclick: () => taste(c) }, c)), h('button.breit', { onclick: () => taste('←') }, 'zurück')),
    h('div.reihe', { style: { marginTop: '14px' } }, h('button.knopf', { onclick: async () => { const r = await api.tu('koffer', { wort: api.lokal.w }); if (r && !r.ok) wackeln(s); } }, 'Aufsperren')));
  return { neu(a) { if (a.z.koffer) { el.replaceChildren(); koffer(el, a); } }, ende() {} };
});

// ---- Akte und Brosche -------------------------------------------------------------
function zeichnung(mitBuchstaben) {
  const f = '<path d="M193 104C215 78 252 50 293 41 322 38 344 38 350 45 354 60 352 74 346 87 332 112 314 126 293 133 274 142 262 146 246 148 226 148 208 146 197 142Z"/><path d="M197 148C226 152 262 146 290 150 306 158 312 172 310 188 306 212 296 232 280 242 270 246 262 246 254 242 238 228 228 212 218 202 206 188 198 176 195 164Z"/>';
  const st = Object.entries(D.STEINE).map(([b, s]) => `<circle cx="${s.x * 3.6}" cy="${s.y * 2.7}" r="13" fill="#efe2c0"/><text x="${s.x * 3.6}" y="${s.y * 2.7 + 6}" text-anchor="middle" stroke="none" fill="#22304f" font-family="Hand" font-size="21">${mitBuchstaben ? b : ''}</text>`).join('');
  return `<svg viewBox="0 0 360 270" fill="none" stroke="#22304f" stroke-width="1.7">${f}<g transform="translate(360 0) scale(-1 1)">${f}</g><path d="M180 80c-18 16-15 78 0 126 15-48 18-110 0-126ZM174 84C166 66 156 44 117 27M186 84C194 66 204 44 243 27"/>${st}</svg>`;
}
const akte = mit((el, api) => {
  const t = api.teile(2);
  const seiten = {
    Gericht: () => h('div', papier('.maschine', [h('h4', 'Landesgericht Wien, 1913'), text('In der Strafsache gegen **Josef Falter**, Juwelier.\n\nGutachten vom 3. März 1913: Die Brosche „Nachtfalter“ trägt keine Edelsteine, sondern geschliffenes Glas. Der Beschuldigte hat den Käufer betrogen.\n\ngez. Aurel Winterstein, Sachverständiger')]),
      papier('.zeitung', [h('h4', 'Juwelier Falter tot'), text('Der verurteilte Juwelier Josef Falter ist im Februar 1914 in der Haft verstorben. Bis zuletzt beteuerte er seine Unschuld.')])),
    Familie: () => h('div', papier('.maschine', text('**Vormundschaftsgericht Josefstadt, 1914**\n\nDie minderjährige Tochter **Ottilie**, geboren 1901, wird von ihrer Tante Rosa **Krahl** an Kindes statt angenommen und führt künftig deren Namen.')),
      papier('.hand', 'Verkaufsbuch Winterstein, 1919: „Nachtfalter“, Juwelierarbeit, alle Steine echt. 90 000 Kronen.')),
    Entwurf: () => h('div', t.includes(0) ? papier('', [h('div', { html: zeichnung(true) }), h('div', { style: { font: '400 19px/1.2 var(--hand)' } }, 'Der Nachtfalter, von vorne. Die Steine sind Knöpfe: In der rechten Folge gedrückt, springt er auf.')]) : null,
      t.includes(1) ? papier('.hand', [h('b', 'Steine'), ...Object.entries(D.STEINE).sort().map(([b, s]) => h('div', `${b}  –  ${s.name}`))]) : null,
      t.length < 2 ? leise(t[0] ? 'Zu dieser Liste gehört eine Zeichnung. Die hat jemand anderer.' : 'Zu dieser Zeichnung gehört eine Liste der Steine. Die hat jemand anderer.') : null),
  };
  el.append(reiter(api, seiten));
});
const brosche = mit((el, api) => {
  if (api.z.brosche) {
    el.append(h('img.nahbild', { src: api.basis + 'brosche_licht.jpg' }), text('Unter dem Leib des Falters sitzt eine zweite Platte, winzig graviert: *„Echt. J. Falter, Wien 1912. Für Otti.“*\n\nIm Lampenlicht leuchten die Steine. Das ist kein Glas.'));
    return;
  }
  let folge = [], sperre = false;
  const punkte = h('div.nz-punkte'), malen = () => punkte.replaceChildren(...D.FOLGE.map((_, i) => h('i' + (i < folge.length ? '.an' : ''))));
  const druecken = async (b, k) => {
    if (sperre) return;
    k.classList.add('an'); setTimeout(() => k.classList.remove('an'), 260);
    folge.push(b); malen();
    if (folge.length < D.FOLGE.length) return;
    sperre = true; const r = await api.tu('brosche', { folge }); sperre = false; folge = [];
    if (!r?.ok) { wackeln(punkte); malen(); }
  };
  malen();
  el.append(h('div.nz-brosche', h('img', { src: api.basis + 'brosche_nacht.jpg' }), Object.entries(D.STEINE).map(([b, s]) => h('button', { style: { left: s.x + '%', top: s.y + '%' }, onclick: (e) => druecken(b, e.currentTarget) }))),
    punkte, text('Eine Brosche in Form eines Nachtfalters. Jeder Stein lässt sich ein wenig eindrücken. Im blauen Nachtlicht sehen alle acht gleich aus.'));
  return { neu(a) { if (a.z.brosche) { el.replaceChildren(); brosche(el, a); } }, ende() {} };
});

// ---- Schreibmaschine ------------------------------------------------------------------
const maschine = mit((el, api) => {
  let z = api.z;
  const blatt = h('div.papier.nz-blatt'), malen = () => blatt.replaceChildren(...(z.getippt ? getippt(z.getippt) : [h('span', { style: { opacity: .45 } }, 'Das Blatt ist leer.')]));
  malen();
  const unten = h('div.reihe', { style: { marginTop: '14px' } });
  const knopf = () => unten.replaceChildren(z.maschine ? leise('Verglichen: Auf dieser Maschine wurde der Bestellbrief geschrieben.') : h('button.knopf', {
    onclick: async () => { const b = await api.waehleBeweis('Womit vergleicht ihr das Schriftbild?'); if (b) api.tu('vergleich', { b }); },
  }, 'Schrift vergleichen'));
  knopf();
  const taste = (c) => api.tu('tippe', { c });
  const tippen = h('div', h('img.nahbild', { src: api.basis + 'n_maschine.jpg' }), blatt, h('div.nz-tasten', { style: { marginTop: '12px' } }, [...'qwertzuiopasdfghjklyxcvbnm'].map((c) => h('button', { onclick: () => taste(c) }, c)),
    h('button.breit', { onclick: () => taste(' ') }, 'leer'), h('button.breit', { onclick: () => taste('') }, 'neues Blatt')), unten);
  const band = () => {
    const t = api.teile(2);
    return h('div', text('Ein ganz neues Farbband, erst einmal durchgelaufen. Jeder Anschlag hat sich eingeprägt, die Leertaste nicht. Zum Lesen spult ihr es **zurück**.'), t.map((i) => h('div', h('div.leise', { style: { marginTop: '10px' } }, i ? 'Danach auf der Spule' : 'Zuerst auf der Spule'), h('div.nz-band', getippt(D.FARBBAND[i])))),
      t.length < 2 ? leise('Die andere Hälfte des Bandes hält jemand anderer gegen das Licht.') : null);
  };
  el.append(reiter(api, { Tippen: tippen, Farbband: band }));
  return { neu(a) { z = a.z; malen(); knopf(); }, ende() {} };
});

// ---- Verhör -------------------------------------------------------------------------------
const verhoer = mit((el, api) => {
  const z = api.z, n = z.widerlegt.length, meine = api.teile(2);
  const saetze = D.AUSSAGEN.map((a, i) => ({ ...a, i })).filter((a) => meine.includes(a.i % 2) || z.widerlegt.includes(a.i));
  dazu(el, kopf('krahl', [h('h3', 'Ottilie Krahl'), text(n >= D.WIDERSPRUECHE ? 'Sie schweigt und sieht in den Schnee hinaus.' : 'Reist als „A. Nachtigall“. Sie hat Tee bestellt und keinen Schluck getrunken.'), h('div.leise', `${n} von ${D.WIDERSPRUECHE} Lügen aufgedeckt`)]),
    n < D.WIDERSPRUECHE ? text('Tippt auf eine Aussage, die nicht stimmt, und haltet ihr den Beweis entgegen. Nicht alles ist gelogen.') : null, h('br'),
    saetze.map((a) => { const weg = z.widerlegt.includes(a.i); return h('button.nz-satz' + (weg ? '.weg' : ''), {
      onclick: async () => { if (weg) return; const b = await api.waehleBeweis('Welcher Beweis widerlegt diese Aussage?'); if (b) api.tu('einwand', { i: a.i, b }); },
    }, h('q', a.t), weg ? h('i', a.r) : null); }),
    meine.length < 2 && n < D.WIDERSPRUECHE ? leise('Die übrigen Aussagen schreibt jemand anderer mit. Lest sie euch vor.') : null,
    z.widerlegt.length >= D.WIDERSPRUECHE ? h('div.reihe', h('button.knopf.rot', { onclick: () => api.oeffne('anklage') }, 'Zur Anklage')) : null);
});

// ---- Anklage ---------------------------------------------------------------------------------
const anklage = mit((el, api) => {
  let offen = null, z = api.z, beweise = api.beweisInfo;
  const liste = h('div');
  const malen = () => liste.replaceChildren(...D.ANKLAGE.map((f) => {
    const k = z.klage[f.id] || {}, beleg = h('button.nz-feld' + (k.b ? '' : '.leer') + (f.wahl ? '' : '.ganz'), {
      onclick: async () => { const b = await api.waehleBeweis(f.wahl ? 'Welcher Beweis belegt das?' : f.frage); if (b) api.tu('klage', { id: f.id, b }); },
    }, k.b ? beweise(k.b).titel : 'Beweis wählen');
    return h('div.nz-klage', h('small', f.frage), f.wahl ? h('button.nz-feld' + (k.w ? '' : '.leer') + (offen === f.id ? '.sel' : ''), { onclick: () => { offen = offen === f.id ? null : f.id; malen(); } }, k.w ? f.wahl[k.w] : 'Antwort wählen') : null, beleg,
      offen === f.id ? h('div.nz-wahl.zwei.ganz', { style: { minHeight: 0, margin: '3px 0' } }, Object.entries(f.wahl).map(([w, s]) => h('button.nz-feld', { onclick: () => { api.tu('klage', { id: f.id, w }); offen = null; malen(); } }, s))) : null);
  }));
  malen();
  el.append(text('Bringt alles zusammen. Jede Antwort braucht einen Beweis aus dem Notizbuch. Eine falsche Anklage kostet Zeit.'), h('br'), liste,
    h('div.reihe', h('button.knopf.rot', { onclick: async () => { const r = await api.tu('anklagen'); if (r && !r.ok) wackeln(liste); } }, 'Anklage erheben')));
  return { neu(a) { z = a.z; malen(); }, ende() {} };
});

export const nahansichten = {
  tablett: { titel: 'Das Tablett des Schaffners', aufbau: tablett, blick: { kommissarin: 'Der Mann hat mehr Angst vor der Baronin als vor uns.' } },
  sandor: { titel: 'Der Arzt im Salonwagen', aufbau: sandor, blick: { medizinerin: 'Der Kollege hat Seife unter den Nägeln. Er hat sich gründlich gewaschen.' } },
  fahrplan: { titel: 'Fahrplan', aufbau: fahrplan },
  buch: { titel: 'Dienstbücher der Bahn', aufbau: buch },
  telegramm: {
    titel: 'Telegramm', aufbau: mit((el) => { el.append(papier('.telegramm', text('Kriminalamt Wien an D 47\n\nPostfach A. Nachtigall läuft auf anderen Namen, sechs Buchstaben. Leitung im Schnee gerissen. Name kommt als Lampensignal vom Nachbargleis. Zeichen im Dienstbuch.')), leise('Vor euren Fenstern ist nur Wald. Das Nachbargleis liegt auf der anderen Seite.')); }),
  },
  spiegel: { titel: 'Spiegel über der Bar', aufbau: spiegel, blick: { detektiv: 'Ein Spiegel sagt die Wahrheit. Nur nicht in der richtigen Reihenfolge.' } },
  maschine: { titel: 'Schreibmaschine', aufbau: maschine, blick: { reporter: 'Eine Erika, Baujahr 1928. Tippen, dann hinschauen: Jede Maschine hat ihre Macke.' } },
  handschuhe: { titel: 'Handschuhe', bild: 'n_handschuh.jpg', text: 'Dunkles Leder, je drei helle Knöpfe. Am linken Handschuh sitzt in der Mitte ein Stern statt einer Perle.\n\nDie Kundin vom Foto fährt also wirklich in diesem Abteil.' },
  koffer: { titel: 'Koffer', aufbau: koffer, blick: { detektiv: 'Gutes Schloss. Mit Gewalt reißt nur das Leder.' } },
  akte: { titel: 'Akte Falter', aufbau: akte },
  schatulle: { titel: 'Schatulle', aufbau: brosche, blick: { medizinerin: 'Bei Kerzenlicht könnte man die Steine unterscheiden. Hier hilft nur das Köpfchen.' } },
  verhoer: { titel: 'Verhör', aufbau: verhoer, blick: { kommissarin: 'Sie sagt nie zu viel. Aber bei jeder Lüge fasst sie an ihren Handschuh.' } },
  anklage: { titel: 'Die Anklage', aufbau: anklage },
};
