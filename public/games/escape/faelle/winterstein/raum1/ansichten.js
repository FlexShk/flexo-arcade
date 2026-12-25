// SPOILER. Die Rätselansichten des Arbeitszimmers (laufen auf Handy und Fernseher).
import * as D from './daten.js';
import { h, text, tabs, walzen, wackeln, ziehbar, punkt } from '../../../engine/ui.js';
import { portraet } from '../portraets.js';

const bild = (api, datei, titel) => h('img.nahbild', { src: api.basis + datei, onclick: () => api.lupe(api.basis + datei, titel) });
const partner = (api, satz) => (api.anzahl > 1 ? text(`*${satz}*`, 'leise') : null);
const abstand = { style: { marginTop: '12px' } };

// ---- Telefon mit Wählscheibe ---------------------------------------------------
const LOCH = [['1', 'I'], ['2', 'F'], ['3', 'A'], ['4', 'B'], ['5', 'U'], ['6', 'L'], ['7', 'M'], ['8', 'R'], ['9', 'Y'], ['0', 'Z']];
export const telefon = {
  titel: 'Telefon',
  blick: { kommissarin: 'Das Fernamt führt über jedes Gespräch Buch, auf die Minute.' },
  aufbau(el, api) {
    const t = api.teile(2);
    if (api.z.protokoll) {
      el.append(h('h3', 'Protokoll des Fernamts'), h('div.papier.maschine', h('b', 'Anschluss U 19-3-08, Winterstein'), h('table', { style: { marginTop: '8px', fontSize: '13.5px' } }, D.PROTOKOLL.map((z) => h('tr', h('td', { style: { whiteSpace: 'nowrap' } }, z[0]), h('td', `${z[1]} → ${z[2]}`, h('br'), h('i', z[3]))))), h('p', { style: { margin: '10px 0 0' } }, 'Samstag, 19. 12. 1931. Zeiten nach Amtsuhr.')));
      return { neu() {} };
    }
    let wahl = '', stimme = h('div.papier', { style: { padding: '10px 14px', minHeight: '50px', fontStyle: 'italic' } }, api.lokal.stimme || 'Es tutet.');
    const sagt = (s) => { api.lokal.stimme = s; stimme.textContent = s; };
    const anzeige = h('div', { style: { font: '400 30px var(--maschine)', textAlign: 'center', color: 'var(--akzent-hell)', height: '40px' } }, ' ');
    const scheibe = h('div', { style: { position: 'relative', width: '270px', height: '270px', margin: '6px auto 10px', borderRadius: '50%', background: 'radial-gradient(circle, #1a1a1c 0 30%, #d9cfb4 30.5% 97%, #7d5f2c 98%)', touchAction: 'none' } });
    const dreh = h('div', { style: { position: 'absolute', inset: '0', borderRadius: '50%' } });
    const winkel = (i) => -62 + i * -28; // Loch i, gegen den Uhrzeigersinn ab rechts oben
    LOCH.forEach(([z, b], i) => {
      const a = winkel(i) * Math.PI / 180, x = 135 + 102 * Math.cos(a), y = 135 + 102 * Math.sin(a);
      scheibe.append(h('div', { style: { position: 'absolute', left: x - 21 + 'px', top: y - 21 + 'px', width: '42px', height: '42px', textAlign: 'center', font: '600 19px/1.05 var(--ui)', color: '#1b130a', paddingTop: '6px' } }, z, h('div', { style: { fontSize: '13px', color: '#8a1f2c' } }, b)));
      dreh.append(h('div', { style: { position: 'absolute', left: x - 23 + 'px', top: y - 23 + 'px', width: '46px', height: '46px', borderRadius: '50%', border: '4px solid #1a1a1c' } }));
    });
    scheibe.append(h('div', { style: { position: 'absolute', right: '4px', bottom: '58px', width: '44px', height: '9px', background: 'linear-gradient(#ecd092,#7d5f2c)', transform: 'rotate(28deg)', borderRadius: '4px' } }), dreh);
    let laeuft = false;
    const waehle = async (i) => {
      if (laeuft || wahl.length >= 6) return;
      laeuft = true;
      const weg = (i + 2) * 28, ms = 180 + weg * 1.6;
      dreh.style.transition = `transform ${ms}ms ease-in`; dreh.style.transform = `rotate(${weg}deg)`;
      setTimeout(() => { dreh.style.transition = `transform ${ms * 1.2}ms linear`; dreh.style.transform = 'rotate(0)'; }, ms);
      setTimeout(async () => {
        laeuft = false; wahl += wahl.length ? LOCH[i][0] : LOCH[i][1]; anzeige.textContent = D.nr(wahl);
        if (wahl.length === 6) { const n = wahl; const r = await api.tu('waehlen', { nummer: n }); wahl = ''; anzeige.textContent = ' '; if (r) sagt(r.stimme); }
      }, ms * 2.2);
    };
    scheibe.onclick = (e) => {
      const p = punkt(e, scheibe), i = LOCH.findIndex((_, k) => { const a = winkel(k) * Math.PI / 180; return Math.hypot(p.x - 135 - 102 * Math.cos(a), p.y - 135 - 102 * Math.sin(a)) < 25; });
      if (i >= 0) waehle(i);
    };
    el.append(stimme, anzeige, scheibe, h('div.reihe', h('button.knopf.dunkel', { onclick: () => { wahl = ''; anzeige.textContent = ' '; } }, 'Auflegen')));
    if (t.includes(0)) el.append(h('div.papier', { style: { marginTop: '12px', textAlign: 'center', fontSize: '17px' } }, 'Schild am Apparat: ', h('b', 'U 19-3-08'), h('br'), 'Der erste Buchstabe wird mitgewählt.'));
    if (t.includes(1)) el.append(h('div.papier', { style: { marginTop: '12px' } }, h('h4', 'Fernsprechbuch, Seite F'), h('table', { style: { fontSize: '15px' } }, D.VERZEICHNIS.map((v) => h('tr', h('td', v[0]), h('td', { style: { whiteSpace: 'nowrap' } }, v[1]))))));
    else el.append(partner(api, 'Das Fernsprechbuch hat sich schon jemand anderer genommen.') || '');
    return { neu(a) { if (a.z.protokoll) { el.replaceChildren(); telefon.aufbau(el, a); } } };
  },
};

// ---- Labor: Reagenzien ------------------------------------------------------------
const FARBE = { blaugrün: '#2f9c93', gelb: '#e0c23c', violett: '#7b3fa0', orange: '#e2791f', braun: '#6b3a16', schwarz: '#15100e', farblos: '#e9e6dc55', klar: '#e9e6dc55', flockt: 'repeating-radial-gradient(circle at 40% 40%, #fff 0 2px, #cfcabc88 3px 7px)' };
const ROEM = ['I', 'II', 'III', 'IV'];
export const labor = {
  titel: 'Cognac',
  blick: { medizinerin: 'Bittermandel riecht man, das hier nicht. Und Cognac ist Eichenholz: voller Gerbstoffe.', reporter: 'Ein Glas, eine Karaffe. Er hat allein getrunken.' },
  aufbau(el, api) {
    const z = api.z, L = api.lokal, t = api.teile(2); L.probe ??= 'glas'; L.filter ??= false;
    const taste = (an, txt, fn) => h('button.knopf' + (an ? '' : '.dunkel'), { style: { padding: '11px 12px 8px', fontSize: '15px' }, onclick: fn }, txt);
    const neu = () => { el.replaceChildren(); labor.aufbau(el, api); };
    const k = (p, f, r) => z.proben[`${p}${f ? '_f' : ''}_${r}`];
    el.append(bild(api, 'nah_glas.jpg', 'Glas und Karaffe'), text('Der Probenkoffer der Gerichtsmedizin: vier Reagenzien, Kohlefilter, Röhrchen.'),
      h('div.reihe', { style: { margin: '10px 0' } }, taste(L.probe === 'glas', 'Aus dem Glas', () => { L.probe = 'glas'; neu(); }), taste(L.probe === 'karaffe', 'Aus der Karaffe', () => { L.probe = 'karaffe'; neu(); })),
      h('div.reihe', taste(!L.filter, 'Ungefiltert', () => { L.filter = false; neu(); }), taste(L.filter, 'Über Kohle gefiltert', () => { L.filter = true; neu(); })),
      h('div.reihe', { style: { margin: '14px 0', gap: '14px', alignItems: 'flex-end' } }, ROEM.map((n, r) => {
        const e = k(L.probe, L.filter, r);
        return h('button', { style: { width: '66px', border: '0', background: 'none', padding: '0', color: 'inherit' }, onclick: () => api.tu('tropfen', { probe: L.probe, filter: L.filter, r }) },
          h('b', { style: { font: '400 20px var(--titel)', color: 'var(--akzent-hell)' } }, n),
          h('div', { style: { height: '92px', width: '34px', margin: '4px auto', border: '2px solid #cfd8dd99', borderTop: '0', borderRadius: '0 0 17px 17px', position: 'relative', overflow: 'hidden' } }, h('div', { style: { position: 'absolute', left: '0', right: '0', bottom: '0', height: '62%', background: e ? FARBE[e] : '#b8703055' } })),
          h('div', { style: { fontSize: '16px', height: '22px' } }, e || 'tropfen'));
      })));
    // Alle bisherigen Proben, für jeden sichtbar
    const reihen = [['glas', false, 'Glas'], ['glas', true, 'Glas, gefiltert'], ['karaffe', false, 'Karaffe'], ['karaffe', true, 'Karaffe, gefiltert']].filter(([p, f]) => ROEM.some((_, r) => k(p, f, r)));
    if (reihen.length) el.append(h('div.papier.karteikarte', { style: { padding: '12px', marginBottom: '12px' } }, h('b', 'Befunde'), h('table', { style: { fontSize: '14px', lineHeight: '19px' } }, h('tr', h('th'), ROEM.map((n) => h('th', n))), reihen.map(([p, f, n]) => h('tr', h('td', n), ROEM.map((_, r) => h('td', k(p, f, r) || '–')))))));
    const sp = [0, 1].filter((i) => t.includes(i)).flatMap((i) => [i * 2, i * 2 + 1]);
    el.append(h('div.papier', { style: { padding: '14px' } }, h('h4', sp.length === 4 ? 'Gifttafel' : `Gifttafel, ${sp[0] ? 'rechte' : 'linke'} Hälfte`), h('table', h('tr', h('th'), sp.map((i) => h('th', ROEM[i]))), Object.entries(D.GIFTE).map(([n, r]) => h('tr', h('td', { style: { fontWeight: 600 } }, n), sp.map((i) => h('td', r[i]))))),
      t.includes(1) ? h('div', { style: { fontSize: '15px', marginTop: '8px', fontStyle: 'italic' } }, 'IV spricht auch auf Gerbstoffe an. Gegenprobe!') : null), partner(api, 'Die Tafel ist in der Mitte durchgerissen. Die andere Hälfte hat jemand anderer.') || '');
    if (api.istGeloest('gift')) el.append(h('h3', { style: { marginTop: '14px' } }, 'Befund: ' + D.GIFT), text(api.hat('flaeschchen') ? 'Das Fläschchen aus dem Kamin passt dazu.' : 'Das Gefäß dazu fehlt noch.'));
    else {
      const wahl = h('div.reihe', { style: { gap: '7px' } }, Object.keys(D.GIFTE).map((n) => taste(L.name === n, n, () => { L.name = n; neu(); })));
      el.append(h('h3', { style: { marginTop: '16px' } }, 'Was war es?'), wahl, h('div.reihe', abstand, h('button.knopf', { disabled: !L.name, onclick: async () => { const r = await api.tu('giftname', { name: L.name }); if (r?.text) { api.sage(r.text); wackeln(wahl); } } }, 'Befund unterschreiben')));
    }
  },
};

// ---- Kamin: Asche wegwischen --------------------------------------------------------
export const asche = {
  titel: 'Kamin',
  blick: { medizinerin: 'Braunglas. So füllt man ab, was kein Licht verträgt.', detektiv: 'Wer etwas verbrennen will, sollte wissen, dass Glas nicht brennt.' },
  aufbau(el, api) {
    el.append(bild(api, 'nah_kamin.jpg', 'Kamin'));
    if (api.hat('flaeschchen')) { el.append(text('Glut und kalte Asche. Das *Fläschchen* habt ihr geborgen: „Dr. V. Sandor, Praxis Josefstadt. Nur für ärztlichen Gebrauch.“ Der Name des Mittels ist verbrannt.')); return { neu() {} }; }
    el.append(text('Am Rand der Glut liegt die Asche auffällig hoch. Wischt sie mit dem Finger weg.'));
    const feld = h('div', { style: { position: 'relative', width: '332px', height: '220px', marginTop: '10px', background: 'radial-gradient(#3a2a20,#120c09)', borderRadius: '4px', overflow: 'hidden' } });
    feld.innerHTML = `<svg viewBox="0 0 332 220" style="position:absolute;inset:0"><g transform="translate(200 128) rotate(-24)"><rect x="-62" y="-24" width="96" height="48" rx="9" fill="#5b3212"/><rect x="34" y="-12" width="22" height="24" fill="#4a280e"/><rect x="54" y="-15" width="13" height="30" rx="3" fill="#2b1a10"/><path d="M-56-18h84" stroke="#b8783a" stroke-width="4" opacity=".6"/><rect x="-50" y="-17" width="72" height="34" fill="#d8c49a"/><path d="M22-17v34H-8c6-6-2-12 5-18s-3-10 4-16z" fill="#2a1a10"/><text x="-46" y="-4" font-size="9" font-family="serif" fill="#231a12">Dr. V. Sandor</text><text x="-46" y="7" font-size="7" font-family="serif" fill="#231a12">Josefstadt</text></g><path d="M60 60l40 14 30-10 22 20-60 22z" fill="#1a1310"/></svg>`;
    const c = h('canvas', { width: 332, height: 220, style: { position: 'absolute', inset: '0', touchAction: 'none' } }), g = c.getContext('2d');
    let saat = 7; const zf = () => ((saat = (saat * 16807) % 2147483647) / 2147483647);
    g.fillStyle = '#6a645c'; g.fillRect(0, 0, 332, 220);
    for (let i = 0; i < 2600; i++) { const v = 60 + zf() * 80; g.fillStyle = `rgba(${v},${v - 5},${v - 12},.5)`; g.beginPath(); g.arc(zf() * 332, zf() * 220, 1 + (i % 5) * .8, 0, 7); g.fill(); }
    feld.append(c); el.append(feld);
    let fertig = false; const frei = new Set();
    ziehbar(c, c, ({ x, y }) => {
      g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, 23, 0, 7); g.fill();
      for (let a = 0; a < 8; a++) for (let b = 0; b < 5; b++) if (Math.hypot(140 + a * 16 - x, 95 + b * 16 - y) < 23) frei.add(a * 9 + b);
      if (!fertig && frei.size > 27) { fertig = true; navigator.vibrate?.(60); setTimeout(() => api.tu('flaeschchen'), 700); }
    });
    return { neu(a) { if (a.hat('flaeschchen')) { el.replaceChildren(); asche.aufbau(el, a); } } };
  },
};

// ---- Kataloge ------------------------------------------------------------------------
export const kataloge = {
  titel: 'Auktionskataloge',
  blick: { reporter: 'Ein Band fehlt, und der Staub auf dem Brett ist dort frisch verwischt.', kommissarin: '„A. W.“ hat im eigenen Haus mitgeboten. Sauber ist das nicht.' },
  aufbau(el, api) {
    const t = api.teile(2), L = api.lokal;
    const seite = (j) => () => {
      const k = D.KATALOGE[j];
      return h('div', t.includes(0) ? h('div.papier', { style: { padding: '14px', marginBottom: '12px' } }, h('h4', `Katalog ${j}`), h('table', h('tr', h('th', 'Los'), h('th', 'Gegenstand'), h('th', 'Schätzpreis')), k.lose.map((l) => h('tr', h('td', l[0]), h('td', l[1]), h('td', l[2]))))) : null,
        t.includes(1) ? h('div.papier.maschine', { style: { padding: '14px', fontSize: '15px' } }, h('b', `Hammerliste ${j}, in ${k.waehrung}`), h('table', { style: { fontSize: '14px', marginTop: '6px' } }, h('tr', h('th', 'Los'), h('th', 'Zuschlag'), h('th', 'Käufer')), k.lose.map((l) => h('tr', h('td', l[0]), h('td', l[3]), h('td', l[4]))))) : null);
    };
    el.append(bild(api, 'nah_regal.jpg', 'Kataloge'), text(t.length > 1 ? 'Fünf Bände des Auktionshauses Winterstein, dazu die Hammerlisten. Zwischen 1912 und 1922 klafft eine Lücke, einen Band breit.' : t[0] === 0 ? 'Fünf Kataloge des Auktionshauses Winterstein. Zwischen 1912 und 1922 klafft eine Lücke, einen Band breit.' : 'Hinter den Katalogen stecken die Hammerlisten: was am Ende gezahlt wurde und von wem.'),
      h('div', abstand, tabs(Object.fromEntries(Object.keys(D.KATALOGE).map((j) => [j, seite(j)])), L.tab || 0, (i) => { L.tab = i; })), partner(api, t[0] === 0 ? 'Zuschläge stehen hier keine. Die Hammerlisten hat jemand anderer.' : 'Nur Losnummern, keine Namen. Die Kataloge hat jemand anderer.') || '');
    let teil = JSON.stringify(t);
    return { neu(a) { if (JSON.stringify(a.teile(2)) !== teil) { el.replaceChildren(); kataloge.aufbau(el, a); teil = JSON.stringify(a.teile(2)); } } };
  },
};

// ---- Gemälde und Tresor ------------------------------------------------------------------
export function tresor(el, api) {
  const z = api.z, L = api.lokal, stand = () => `${api.z.bildOffen}${api.z.tresorOffen}`; let war = stand();
  if (!z.bildOffen) el.append(bild(api, 'nah_gemaelde.jpg', 'Winter an der Donau'), text('„Winter an der Donau“, unsigniert. Für einen Auktionator ein erstaunlich mittelmäßiges Bild.\n\nDer Rahmen sitzt links an einem *Scharnier*.'), h('div.reihe', abstand, h('button.knopf', { onclick: () => api.tu('bild') }, 'Zur Seite klappen')));
  else if (!z.tresorOffen) {
    const w = walzen({ stellen: 5, zeichen: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', start: L.w, beiAenderung: (_, i) => { L.w = i; } });
    el.append(bild(api, 'nah_tresor.jpg', 'Wandtresor'), text('Ein Wertheim-Tresor. Fünf Drehknöpfe, jeder mit dem ganzen Alphabet.'), h('div', abstand, w), h('div.reihe', abstand, h('button.knopf', { onclick: async () => { const r = await api.tu('tresor', { wort: w.wert }); if (!r?.ok) w.wackeln(); } }, 'Griff drehen')));
  } else el.append(bild(api, 'nah_tresor.jpg', 'Wandtresor'), text('Der Tresor ist offen. Darin lagen ein *Testament* und ein *Uhrschlüssel*, beides steckt jetzt in der Tasche.\n\nSonst nur Schmuckschachteln, allesamt leer.'));
  return { neu(a) { api = a; if (stand() !== war) { war = stand(); el.replaceChildren(); tresor(el, a); } } };
}

// ---- Standuhr und Fadenplan -------------------------------------------------------------------
export const uhrkasten = {
  titel: 'Standuhr',
  blick: { detektiv: 'Altes Werk, neues Werk. Die Schrauben unten haben noch keinen Staub gesehen.' },
  aufbau(el, api) {
    if (!api.z.uhrOffen) {
      el.append(bild(api, 'nah_uhr.jpg', 'Standuhr'), text('Stehen geblieben um *22:47 Uhr*, genau als das Poltern zu hören war. Ein merkwürdiger Zufall.\n\nDer Kasten ist versperrt. Unten aus der Türritze schaut ein Stück *schwarzer Seidenfaden*.'));
      if (api.hat('uhrschluessel')) el.append(h('div.reihe', abstand, h('button.knopf', { onclick: () => api.tu('uhrauf') }, 'Mit dem Uhrschlüssel öffnen')));
      return;
    }
    const fertig = api.z.fadenOk, t = api.teile(2);
    const werk = () => h('div', bild(api, 'nah_uhrwerk.jpg', 'Im Uhrkasten'), text('Oben das alte Gangwerk. Darunter ein **blankes Zusatzwerk** mit einer Seiltrommel, das nicht zur Uhr gehört.\n\nDie Trommel misst **20 cm im Umfang**. **37 Rillen** tragen frische Fadenspuren, der Faden wurde ganz eingezogen.'));
    const plan = () => {
      const w = api.z.faden, wrap = h('div'), ns = (p) => D.PUNKTE[p];
      const linie = (a, b, stil) => `<line x1="${ns(a)[0]}" y1="${ns(a)[1]}" x2="${ns(b)[0]}" y2="${ns(b)[1]}" ${stil}/>`;
      const lang = D.STRECKEN.map((s, i) => [s, i]).filter(([, i]) => t.includes(i % 2));
      const schild = ([[a, b, l]]) => { const x = (ns(a)[0] + ns(b)[0]) / 2, y = (ns(a)[1] + ns(b)[1]) / 2 + (l < 125 && (a === 'R' || b === 'R') ? 24 : 0); return `<g transform="translate(${x} ${y})"><rect x="-17" y="-10" width="34" height="20" rx="3" fill="#0c121d" stroke="#7d5f2c"/><text y="6" text-anchor="middle" font-size="16" fill="#efe3c8">${l}</text></g>`; };
      wrap.innerHTML = `<svg viewBox="-14 -14 388 444" style="width:100%;display:block;background:#1a1410;border:1px solid var(--akzent-dunkel);font-family:var(--ui);touch-action:manipulation">
        <g fill="#2c2018" stroke="#4a3626"><rect x="70" y="-12" width="96" height="12"/><rect x="172" y="-8" width="52" height="24"/><rect x="250" y="-10" width="110" height="26"/><rect x="-10" y="130" width="42" height="96"/><circle cx="196" cy="212" r="30"/><rect x="290" y="290" width="80" height="120"/></g>
        ${D.STRECKEN.map(([a, b]) => linie(a, b, 'stroke="#7d5f2c" stroke-width="2" stroke-dasharray="4 5"')).join('')}
        ${w.slice(1).map((p, i) => linie(w[i], p, 'stroke="#ecd092" stroke-width="5" stroke-linecap="round"')).join('')}
        ${lang.map(schild).join('')}
        ${Object.entries(D.PUNKTE).map(([p, [x, y, n]]) => `<g data-p="${p}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/>${n ? `<rect x="${x - 27}" y="${y - 13}" width="54" height="26" rx="4" fill="${w.includes(p) ? '#ecd092' : '#6e1f2c'}" stroke="#ecd092"/><text x="${x}" y="${y + 6}" font-size="16" font-weight="600" text-anchor="middle" fill="${w.includes(p) ? '#1b130a' : '#efe3c8'}">${n}</text>` : `<circle cx="${x}" cy="${y}" r="14" fill="${w.includes(p) ? '#ecd092' : '#24324a'}" stroke="#ecd092" stroke-width="2"/><text x="${x}" y="${y + 6}" font-size="17" font-weight="600" text-anchor="middle" fill="${w.includes(p) ? '#1b130a' : '#efe3c8'}">${p}</text>`}</g>`).join('')}</svg>`;
      if (!fertig) wrap.firstChild.onclick = async (e) => { const p = e.target.closest('[data-p]')?.dataset.p; if (!p) return; const r = await api.tu('faden', { punkt: p }); if (r?.text) api.sage(r.text); };
      const knopf = h('button.knopf', { onclick: async () => { const r = await api.tu('spannen'); if (r?.text) { api.sage(r.text); wackeln(wrap); } } }, 'Faden spannen');
      return h('div', text(fertig ? 'So lief der Faden.' : 'Messingösen im ganzen Zimmer, Maße in Zentimetern. Tippt den Weg des Fadens Öse für Öse an: von der **Uhr** über den **Riegel** bis zur Schlinge am **Stuhl**. Nochmal tippen nimmt die letzte zurück.'), h('div', abstand, wrap),
        fertig ? null : h('div.reihe', abstand, knopf, h('button.knopf.dunkel', { onclick: () => api.tu('faden', { punkt: 'neu' }) }, 'Von vorn')), !fertig && t.length < 2 ? partner(api, 'Ihr habt euch die Messungen geteilt. Die fehlenden Maße hat jemand anderer.') : null);
    };
    el.append(tabs({ Uhrwerk: werk, Grundriss: plan }, api.lokal.tab || 0, (i) => { api.lokal.tab = i; }));
  },
};

// ---- Papierkorb: acht Schnipsel ---------------------------------------------------------------------
const ZB = 270, ZH = 372, RAND = 8, OBEN = 8, FELDB = 415, FELDH = 590, MASS = .8;
const SCHNITT = [ // Polygone in Zettelkoordinaten, lückenlos
  [[0, 0], [128, 0], [142, 52], [120, 98], [0, 86]], [[128, 0], [270, 0], [270, 104], [196, 90], [120, 98], [142, 52]],
  [[0, 86], [120, 98], [106, 150], [128, 192], [0, 178]], [[120, 98], [196, 90], [270, 104], [270, 196], [190, 182], [128, 192], [106, 150]],
  [[0, 178], [128, 192], [140, 240], [112, 284], [0, 270]], [[128, 192], [190, 182], [270, 196], [270, 288], [186, 276], [112, 284], [140, 240]],
  [[0, 270], [112, 284], [130, 330], [118, 372], [0, 372]], [[112, 284], [186, 276], [270, 288], [270, 372], [118, 372], [130, 330]]];
const START = [[345, 425], [70, 435], [330, 60], [205, 440], [75, 535], [345, 175], [215, 535], [345, 290]]; // Mitte der losen Stücke
function theaterzettel() {
  return h('div', { style: { width: ZB + 'px', height: ZH + 'px', background: 'radial-gradient(#f0e2bd, #dcc692)', color: '#231a12', padding: '14px 16px', textAlign: 'center', font: '400 14px/1.3 var(--text)', boxShadow: 'inset 0 0 0 5px #e9dbb9, inset 0 0 0 7px #6e1f2c' } },
    h('div', { style: { font: '400 25px/1 var(--titel)', color: '#6e1f2c', marginTop: '6px' } }, 'Apollino'), h('div', 'Varieté in der Josefstadt'), h('div', { style: { margin: '7px 0', fontWeight: 600 } }, 'Beginn 20 Uhr'),
    h('table', { style: { width: '100%', textAlign: 'left', fontSize: '13.5px', borderSpacing: '0 5px' } }, D.NUMMERN.map(([n, m], i) => h('tr', h('td', `${i + 1}. ${n}`), h('td', { style: { whiteSpace: 'nowrap', textAlign: 'right', verticalAlign: 'top' } }, `${m} Min.`)))),
    h('div', { style: { marginTop: '9px', fontStyle: 'italic' } }, 'Ein Gruß an den Onkel, Loge 3 ist frei! H.'), h('div', { style: { marginTop: '6px' } }, 'Samstag, 19. Dezember 1931'));
}
export const papierkorb = {
  titel: 'Papierkorb',
  blick: { kommissarin: 'Er hat die Einladung seiner Nichte zerrissen. Familie.', reporter: 'Das Apollino ist jeden Samstag ausverkauft. Vierhundert Plätze.' },
  aufbau(el, api) {
    api.tu('merken', { was: 'korb' });
    if (api.z.zettelOk) { el.append(text('Zusammengesetzt: ein Theaterzettel von heute Abend.'), h('div', { style: { margin: '14px auto', width: ZB + 'px' } }, theaterzettel())); return { neu() {} }; }
    el.append(text('Acht Schnipsel gehören zusammen. Schiebt sie in den Rahmen.'));
    const feld = h('div', { style: { position: 'relative', width: FELDB + 'px', height: FELDH + 'px', transform: `scale(${MASS})`, transformOrigin: '0 0', touchAction: 'none' } }, h('div', { style: { position: 'absolute', left: RAND + 'px', top: OBEN + 'px', width: ZB + 'px', height: ZH + 'px', border: '2px dashed var(--akzent-dunkel)', background: '#0006' } }));
    let oben = 1;
    const teile = SCHNITT.map((poly, i) => {
      const s = h('div', { style: { position: 'absolute', left: '0', top: '0', width: ZB + 'px', height: ZH + 'px', clipPath: `polygon(${poly.map(([x, y]) => `${x}px ${y}px`).join(',')})` } }, theaterzettel());
      const st = { i, x: 0, y: 0, fest: false, zieht: false, el: s }; feld.append(s);
      let ax, ay;
      ziehbar(s, feld, ({ art, dx, dy }) => {
        if (st.fest) return;
        if (art === 'start') { ax = st.x; ay = st.y; st.zieht = true; s.style.zIndex = ++oben; }
        const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
        st.x = Math.max(-Math.min(...xs) - 10, Math.min(FELDB - Math.max(...xs) + 10, ax + dx)); st.y = Math.max(-Math.min(...ys), Math.min(FELDH - Math.max(...ys), ay + dy));
        if (art === 'ende') { st.zieht = false; if (Math.hypot(st.x - RAND, st.y - OBEN) < 24) { st.fest = true; st.x = RAND; st.y = OBEN; navigator.vibrate?.(30); api.tu('schnipsel', { i, x: true }); } else api.tu('schnipsel', { i, x: st.x, y: st.y }); }
        setze(st);
      });
      return st;
    });
    const setze = (st) => { st.el.style.transform = `translate(${st.x}px,${st.y}px)`; st.el.style.filter = st.fest ? '' : 'drop-shadow(0 3px 4px #000)'; if (st.fest) { st.el.style.pointerEvents = 'none'; st.el.style.zIndex = 0; } };
    const lese = (z) => teile.forEach((st) => { if (st.zieht) return; const v = z.zettel[st.i]; st.fest = v === true; [st.x, st.y] = v === true ? [RAND, OBEN] : v || lose(st.i); setze(st); });
    const lose = (i) => {
      const xs = SCHNITT[i].map((p) => p[0]), ys = SCHNITT[i].map((p) => p[1]), [a, b, c, d] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
      return [Math.max(2 - a, Math.min(FELDB - 2 - b, START[i][0] - (a + b) / 2)), Math.max(2 - c, Math.min(FELDH - 2 - d, START[i][1] - (c + d) / 2))];
    };
    lese(api.z); el.append(h('div', { style: { width: FELDB * MASS + 'px', height: FELDH * MASS + 'px', marginTop: '8px' } }, feld));
    return { neu(a) { if (a.z.zettelOk) { el.replaceChildren(); papierkorb.aufbau(el, a); } else lese(a.z); } };
  },
};

// ---- Radio: Programm und Notizen ---------------------------------------------------------------------------
export const radio = {
  titel: 'Radio',
  blick: { kommissarin: 'Er hat zu jedem Stück gleich am Anfang gelästert. Bis er damit aufhörte.' },
  aufbau(el, api) {
    const t = api.teile(2);
    el.append(bild(api, 'nah_radio.jpg', 'Radio'));
    if (t.includes(0)) el.append(h('div.papier.zeitung', { style: { marginBottom: '12px' } }, h('h4', 'Radio Wien, Samstag'), h('div', { style: { textAlign: 'left' } }, '20:20 Übertragung aus dem Konzerthaus, Symphonie in vier Sätzen.', h('br'), '1. Satz (17 Min.), 2. Satz (21 Min.), Vortrag des Dirigenten (8 Min.), 3. Satz (14 Min.), 4. Satz (19 Min.). Anschließend Nachrichten.')));
    if (t.includes(1)) el.append(h('div.papier.hand', '1. Satz: brav.', h('br'), '2. Satz: verschleppt. Der Tropf am Pult!', h('br'), 'Vortrag: Geschwätz.', h('br'), '3. Satz: na endlich, Feuer', h('br'), h('span', { style: { opacity: .45 } }, '(der Rest des Blattes ist leer)')));
    el.append(partner(api, t[0] === 0 ? 'Daneben lag ein Notizblatt, das hat jemand anderer.' : 'Dazu gehört eine Programmseite, die hat jemand anderer.') || '');
  },
};

// ---- Schreibmaschine ------------------------------------------------------------------------------------------
export const schreibmaschine = {
  titel: 'Schreibmaschine',
  blick: { reporter: 'Jede Maschine hat ihre Handschrift. Diese hier ist frisch gewartet, alles auf Linie.' },
  aufbau(el, api) {
    const blatt = h('div.papier.maschine', { style: { minHeight: '96px', fontSize: '19px', margin: '0 0 12px' } }, api.lokal.t || 'Sehr geehrter Herr Doktor,');
    const feld = h('input', { value: api.lokal.t || '', maxLength: 60, placeholder: 'Etwas tippen …', autocomplete: 'off', style: { width: '100%', padding: '12px', background: 'var(--tief)', border: '1px solid var(--akzent)', color: 'inherit', fontSize: '18px' }, oninput: (e) => { api.lokal.t = e.target.value; blatt.textContent = e.target.value || ' '; } });
    el.append(bild(api, 'nah_maschine.jpg', 'Schreibmaschine'), blatt, text('Die Büromaschine des Hauses. Für die Akten lohnt sich eine Schriftprobe.'), h('div', abstand, feld), h('div.reihe', abstand, h('button.knopf', { onclick: () => api.tu('schriftprobe') }, api.hatBeweis('typo_probe_buero') ? 'Probe liegt im Notizbuch' : 'Schriftprobe zu den Akten')));
    return { neu() {} };
  },
};

// ---- Protokollmappe: Aussagen, Todeszeit, Alibi -------------------------------------------------------------------
const zeitWalzen = (start, fn) => walzen({ stellen: 4, zeichen: ['012', '0123456789', '012345', '0123456789'], start, beiAenderung: (w, i) => fn(w, i) });
export const mappe = {
  titel: 'Protokollmappe',
  blick: { kommissarin: 'Alle reden über 22:47 Uhr. Niemand erwähnt, dass er den Abend davor nicht belegen kann.' },
  aufbau(el, api) {
    const L = api.lokal, z = api.z;
    const aussagen = () => h('div', api.teile(2).flatMap((i) => D.AUSSAGEN[i]).map((a) => h('div.papier', { style: { padding: '14px', marginBottom: '12px', minHeight: '110px' } }, a.bild ? h('div', { html: portraet(a.bild), style: { float: 'left', width: '72px', margin: '0 12px 4px 0' } }) : null, h('b', a.name), h('div', a.text))),
      h('div.papier.maschine', { style: { fontSize: '15px' } }, h('b', 'Befund des Polizeiarztes'), h('br'), '23:20 Uhr. Körpertemperatur 34,9 Grad. In einem kühlen Zimmer verliert ein Toter etwa ein Grad in der Stunde. Bestenfalls auf eine halbe Stunde genau.'), partner(api, 'Drei Aussagen hat jemand anderer in der Hand.'));
    const zeit = () => {
      if (z.zeitOk) return text('**Todeszeit 21:15 Uhr**, eine Minute auf oder ab.\n\nUm 21:13 Uhr legte er den Hörer auf, um 21:17 Uhr blieb Resis Klopfen ohne Antwort.');
      if (!z.fadenOk) return text('Der Wachtmeister hat „22:47 Uhr“ eingetragen und zweimal unterstrichen. *Solange ihr das Poltern und die stehende Uhr nicht erklären könnt, nimmt euch niemand eine andere Zeit ab.*');
      L.a ??= [2, 0, 0, 0]; L.b ??= [2, 0, 0, 0];
      const wa = zeitWalzen(L.a, (_, i) => { L.a = i; }), wb = zeitWalzen(L.b, (_, i) => { L.b = i; });
      const quelle = (k) => h('select', { onchange: (e) => { L[k] = e.target.value; }, style: { width: '100%', font: '400 17px var(--ui)', padding: '11px 8px 8px', margin: '10px 0 16px', background: 'var(--tief)', color: 'var(--elfenbein)', border: '1px solid var(--akzent)' } }, h('option', { value: '' }, 'belegt durch …'), Object.entries(D.QUELLEN).map(([q, n]) => h('option', { value: q, selected: L[k] === q }, n)));
      return h('div', text('22:47 Uhr war Theater. Grenzt die wahre Todeszeit so eng ein, wie es geht.'), h('h3', { style: { marginTop: '12px' } }, 'Zuletzt sicher am Leben um'), wa, quelle('qa'), h('h3', 'Zum ersten Mal keine Antwort um'), wb, quelle('qb'),
        h('div.reihe', h('button.knopf', { onclick: async () => { const r = await api.tu('todeszeit', { a: wa.wert, b: wb.wert, qa: L.qa, qb: L.qb }); if (r?.text) api.sage(r.text); } }, 'Eintragen')), text('*Ein falscher Eintrag kostet eine halbe Minute.*', 'leise'));
    };
    const alibi = () => {
      if (!z.zeitOk) return text('Hier trägt man ein, wer für die Tatzeit ausscheidet. Dafür muss die Tatzeit erst stimmen.');
      L.von ??= [2, 0, 0, 0]; L.bis ??= [2, 0, 0, 0];
      const wv = zeitWalzen(L.von, (_, i) => { L.von = i; }), wb = zeitWalzen(L.bis, (_, i) => { L.bis = i; });
      const riege = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '7px', margin: '10px 0 14px' } }, [['helene', 'Helene'], ['brandauer', 'Brandauer'], ['sandor', 'Sandor'], ['krahl', 'Krahl']].map(([id, n]) => h('button', { onclick: (e) => { L.wer = id; [...riege.children].forEach((b) => { b.style.outline = ''; }); e.currentTarget.style.outline = '3px solid var(--akzent-hell)'; }, style: { padding: '0 0 4px', border: '0', background: 'var(--flaeche)', color: 'inherit', font: '600 14px var(--ui)', outline: L.wer === id ? '3px solid var(--akzent-hell)' : '' } }, h('div', { html: portraet(id) }), n)));
      return h('div', text('Wer kann um 21:15 Uhr nicht hier gewesen sein, und wo war diese Person zu der Zeit für alle sichtbar?'), riege, h('h3', 'von'), wv, h('h3', 'bis'), wb,
        h('div.reihe', abstand, h('button.knopf', { onclick: async () => { const r = await api.tu('alibi', { wer: L.wer, von: wv.wert, bis: wb.wert }); if (r?.text) api.sage(r.text); } }, 'Alibi bestätigen')));
    };
    el.append(tabs({ Aussagen: aussagen, Todeszeit: zeit, Alibi: alibi }, L.tab || 0, (i) => { L.tab = i; }));
    const st = (a) => JSON.stringify([a.z.fadenOk, a.z.zeitOk, a.teile(2)]); let war = st(api);
    return { neu(a) { if (st(a) !== war) { war = st(a); el.replaceChildren(); mappe.aufbau(el, a); } } };
  },
};
