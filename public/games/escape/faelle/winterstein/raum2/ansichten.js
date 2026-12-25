// SPOILER. Nahansichten der Uhrmacherwerkstatt. Laufen auf dem Handy und bei „Allen zeigen“ am Fernseher.
import { h, text, walzen, ziehbar, wackeln } from '../../../engine/ui.js';
import { GLYPHEN, TIERKREIS, KUNDENBUCH, GEWICHTE, PLATINE, RAEDER, FLASCHEN, ZEITTAFEL, GRAD } from './daten.js';

const svg = (vb, inhalt, stil = {}) => h('div', { style: { lineHeight: 0, ...stil }, html: `<svg viewBox="${vb}" width="100%">${inhalt}</svg>` });
const glyphe = (id, farbe = 'currentColor') => `<path d="${GLYPHEN[id]}" fill="${farbe}"/>`;
const zeichen = (inhalt, gr = 26) => h('span', { style: { display: 'inline-block', width: gr + 'px', height: gr + 'px', verticalAlign: 'middle' }, html: `<svg viewBox="0 0 24 24" width="${gr}" height="${gr}">${inhalt}</svg>` });
const punkte = (n) => [[], [[12, 12]], [[7, 12], [17, 12]], [[12, 6], [6, 17], [18, 17]]][n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="currentColor"/>`).join('');
const form = (d) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>`;
const FORMEN = { dreieck: 'M12 2.5 L20 21 L4 21 Z', raute: 'M12 2 L17.5 12 L12 22 L6.5 12 Z', quadrat: 'M4 4 H20 V20 H4 Z', kreis: 'M12 3 A9 9 0 1 1 11.9 3 Z' };
export const uhrzeit = (min) => `${Math.floor(min / 60) || 12}:${String(min % 60).padStart(2, '0')}`;
export const PHASEN = ['Neumond', 'zunehmende Sichel', 'erstes Viertel', 'zunehmender Mond', 'Vollmond', 'abnehmender Mond', 'letztes Viertel', 'abnehmende Sichel'];
export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const fehlt = (s) => text('*' + s + '*', 'leise');

// Foto zum Zoomen und Schieben. beiTipp(x, y) in Bruchteilen des Bildes
function foto(api, datei, beiTipp) {
  const B = 332, H = 249, l = api.lokal, m = (l.foto ||= { s: 1, x: 0, y: 0 });
  const bild = h('img', { src: api.basis + datei, draggable: false, style: { position: 'absolute', left: 0, top: 0, width: B + 'px', height: H + 'px', transformOrigin: '0 0' } });
  const rahmen = h('div', { style: { position: 'relative', width: B + 'px', height: H + 'px', overflow: 'hidden', borderRadius: '2px', boxShadow: '0 0 0 6px #e8dcc0, 0 8px 20px #000a', margin: '6px 0 14px' } }, bild);
  const setze = () => { m.x = Math.min(0, Math.max(B - B * m.s, m.x)); m.y = Math.min(0, Math.max(H - H * m.s, m.y)); bild.style.transform = `translate(${m.x}px,${m.y}px) scale(${m.s})`; };
  const zoom = (f, cx = B / 2, cy = H / 2) => { const n = Math.min(7, Math.max(1, m.s * f)); m.x = cx - (cx - m.x) * n / m.s; m.y = cy - (cy - m.y) * n / m.s; m.s = n; setze(); };
  let alt = null;
  ziehbar(rahmen, rahmen, (e) => {
    if (e.art === 'start') alt = { x: m.x, y: m.y };
    m.x = alt.x + e.dx; m.y = alt.y + e.dy; setze();
    if (e.art === 'ende' && Math.hypot(e.dx, e.dy) < 6) { m.x = alt.x; m.y = alt.y; setze(); beiTipp?.((e.x - m.x) / m.s / B, (e.y - m.y) / m.s / H); }
  });
  setze();
  return h('div', rahmen, h('div.reihe', h('button.knopf.dunkel', { onclick: () => zoom(1 / 1.7) }, '− Lupe'), h('button.knopf.dunkel', { onclick: () => zoom(1.7) }, '+ Lupe')));
}

// ---------- Werkstatt ----------
const werk = {
  titel: 'Das Zusatzwerk',
  aufbau(el, api) {
    const stempel = [glyphe('skorpion'), glyphe('venus'), punkte(1), form('M8.4 10.5 L12 2.5 L15.6 10.5') + '<path d="M6 13 L18 11 M7 17 L17 14.5 M6.5 20.5 L16 18.5" stroke="currentColor" stroke-width="1.6" opacity=".55"/>'];
    const s = stempel.map((g, i) => {
      const w = 45 + i * 90, a = w * Math.PI / 180, x = 166 + 86 * Math.sin(a), y = 166 - 86 * Math.cos(a);
      const p = `translate(${x} ${y}) rotate(${w}) scale(1.45) translate(-12 -12)`;
      return `<g transform="${p}"><g style="color:#ffe3a0" opacity=".6" transform="translate(.7 .7)">${g}</g><g style="color:#2a1705">${g}</g></g>`;
    }).join('');
    el.append(h('div', { style: { position: 'relative', width: '332px', height: '332px', borderRadius: '4px', overflow: 'hidden', background: 'radial-gradient(#0d2a1e, #04120c)' } },
      h('div', { style: { position: 'absolute', inset: 0, transform: 'rotate(205deg)' } },
        h('img', { src: api.basis + 'werk.jpg', style: { width: '100%', display: 'block', clipPath: 'circle(47%)' } }),
        h('div', { style: { position: 'absolute', inset: 0 }, html: `<svg viewBox="0 0 332 332" width="332" height="332">${s}</svg>` }))),
    text('Der kleine Apparat aus Wintersteins Standuhr. Beim Auslösen sind seine Räder herausgesprungen. In die Platine sind vier Punzen geschlagen, die letzte ist verkratzt.\n\nAm Rand sitzt eine Kerbe.'));
    el.lastChild.style.marginTop = '10px';
  },
  blick: { kommissarin: 'Wer so sauber punziert, führt auch Buch.', detektiv: 'Kein Pfusch. Das hat ein Meister gebaut, kein Bastler.', reporter: 'Vier Zeichen, ein Handwerker mit Ordnungsliebe. Es muss ein Verzeichnis geben.', medizinerin: 'Der Kratzer ist frisch. Der Faden hat ihn beim Zurückschnellen gerissen.' },
};
const punzen = {
  titel: 'Punzentafel',
  aufbau(el, api) {
    const teile = api.teile(2);
    if (!teile.includes(0)) { el.append(h('img.nahbild', { src: api.basis + 'tafel.jpg' }), fehlt('Das Glas spiegelt, von hier aus ist nichts zu lesen. Jemand anderer steht besser.')); return; }
    const z = (inh, t) => h('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', padding: '3px 0' } }, zeichen(inh), t);
    el.append(h('div.papier', { style: { fontSize: '16px' } },
      h('h4', 'Unsere Punzen'),
      text('Gelesen wird von der **Kerbe** weg im Uhrzeigersinn: Monat, Metall, Hand, Zahlung.'),
      h('h4', { style: { marginTop: '12px' } }, 'Monat der Annahme'),
      text('Es gilt das Tierkreiszeichen, das am **Ersten** des Monats herrscht.'),
      h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 6px', fontSize: '15px' } }, TIERKREIS.map(([id, d]) => z(glyphe(id), d))),
      h('h4', { style: { marginTop: '12px' } }, 'Metall'),
      h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr' } }, z(glyphe('venus'), 'Messing'), z(glyphe('mars'), 'Stahl'), z(glyphe('mond'), 'Silber'), z(glyphe('jupiter'), 'Kupfer')),
      h('h4', { style: { marginTop: '12px' } }, 'Hand'),
      h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr' } }, z(punkte(1), 'Meister'), z(punkte(2), 'Pepi'), z(punkte(3), 'Franzl')),
      h('h4', { style: { marginTop: '12px' } }, 'Zahlung'),
      h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr' } }, z(form(FORMEN.dreieck), 'bar'), z(form(FORMEN.quadrat), 'Anzahlung'), z(form(FORMEN.raute), 'Rechnung'), z(form(FORMEN.kreis), 'Tausch'))));
  },
};
const buch = {
  titel: 'Das Kundenbuch',
  aufbau(el, api) {
    const t = api.teile(2), seite = (kopf, sp, hinweis) => h('div.papier', { style: { padding: '14px 8px 16px', fontSize: '14px' } },
      h('table', { style: { fontSize: '14px', lineHeight: 1.18 } }, h('tr', kopf.map((k) => h('th', k))), KUNDENBUCH.map((r) => h('tr', sp.map((i, k) => h('td', { style: { padding: '5px 3px', fontWeight: k ? 400 : 700 } }, String(r[i])))))), hinweis && text(hinweis, 'leise'));
    const links = () => seite(['Nr.', 'Angen.', 'Kunde', 'Gegenstand'], [0, 1, 2, 3]);
    const rechts = () => seite(['Nr.', 'Metall', 'Hand', 'Zahlg.', 'g', 'geholt'], [0, 4, 5, 6, 7, 8], '„g“ ist das Gewicht der nackten Platine in Gramm.');
    if (t.length > 1) { let i = api.lokal.s || 0; const w = h('div'), z = () => w.replaceChildren(i ? rechts() : links(), h('button.knopf.dunkel', { style: { marginTop: '10px', width: '100%' }, onclick: () => { i = api.lokal.s = 1 - i; z(); } }, i ? '← linke Seite' : 'rechte Seite →')); z(); el.append(w); return; }
    el.append(t[0] ? rechts() : links(), fehlt(t[0] ? 'Du siehst die rechte Seite. Die linke liegt vor jemand anderem.' : 'Du siehst die linke Seite. Die rechte liegt vor jemand anderem.'));
  },
};
const waage = {
  titel: 'Die Balkenwaage',
  aufbau(el, api) {
    const balken = h('div'), reihe = h('div.reihe', { style: { gap: '7px' } }), satz = h('div', { style: { textAlign: 'center', margin: '6px 0 12px', minHeight: '25px' } });
    const knoepfe = GEWICHTE.map((g, i) => h('button.knopf.dunkel', { style: { padding: '12px 10px 9px', minWidth: '62px' }, onclick: () => api.tu('gewicht', { i }) }, g + ' g'));
    reihe.append(...knoepfe);
    const neu = (a) => {
      const g = a.z.waage.reduce((s, i) => s + GEWICHTE[i], 0), d = Math.max(-14, Math.min(14, (g - PLATINE) / 6)) || 0, w = d === 0 ? 0 : d > 0 ? Math.max(3, d) : Math.min(-3, d);
      const y = (s) => 62 + s * 112 * Math.sin(w * Math.PI / 180), x = (s) => 166 + s * 112 * Math.cos(w * Math.PI / 180);
      const schale = (s, inh) => `<path d="M${x(s)} ${y(s)} l-34 88 M${x(s)} ${y(s)} l34 88" stroke="#a9813f" stroke-width="1.5"/><g transform="translate(${x(s)} ${y(s) + 88})">${inh}<path d="M-42 0 Q0 26 42 0 Z" fill="url(#ms)" stroke="#5c4016"/></g>`;
      let px = -30; const gew = a.z.waage.map((i) => { const q = 7 + Math.sqrt(GEWICHTE[i]) * .95, t = `<rect x="${px}" y="${-q * 1.5}" width="${q}" height="${q * 1.5}" rx="2" fill="url(#ms)" stroke="#4b3310"/>`; px += q + 1; return t; }).join('');
      balken.innerHTML = `<svg viewBox="0 0 332 215" width="332"><defs><linearGradient id="ms" x2="1"><stop stop-color="#7d5a22"/><stop offset=".4" stop-color="#f0d08a"/><stop offset="1" stop-color="#81591f"/></linearGradient></defs>
        <path d="M161 56 h10 l5 138 h-20 Z" fill="url(#ms)"/><rect x="112" y="192" width="108" height="14" rx="4" fill="#4a2414"/><rect x="50" y="58" width="232" height="8" rx="4" fill="url(#ms)" transform="rotate(${w} 166 62)"/><circle cx="166" cy="62" r="9" fill="url(#ms)" stroke="#5c4016"/>
        <path d="M166 66 L${166 - Math.sin(w * Math.PI / 180) * 60} ${66 + 60 * Math.cos(w * Math.PI / 180)}" stroke="#2a1705" stroke-width="2.5"/>${schale(-1, '<ellipse cx="0" cy="-3" rx="30" ry="6" fill="url(#ms)" stroke="#5c4016"/><circle cx="0" cy="-4" r="3" fill="#2a1705"/>')}${schale(1, gew)}</svg>`;
      satz.textContent = !a.z.waage.length ? 'Links liegt die nackte Platine.' : g === PLATINE ? 'Die Waage steht genau in der Mitte.' : g < PLATINE ? 'Die Platine ist schwerer.' : 'Die Gewichte sind schwerer.';
      knoepfe.forEach((k, i) => k.className = 'knopf' + (a.z.waage.includes(i) ? '' : ' dunkel'));
    };
    neu(api); el.append(balken, satz, reihe);
    return { neu };
  },
};
const schrank = {
  titel: 'Der Auftragsschrank',
  aufbau(el, api) {
    if (api.istGeloest('nummer')) { el.append(text('Die Lade steht offen. Der Brief und die Zeichnung sind jetzt in eurer Tasche, der Räderkasten steht beim Prüfstand.')); return; }
    const w = walzen({ stellen: 3, start: api.lokal.w || [3, 0, 0], beiAenderung: (_, i) => { api.lokal.w = i; } });
    el.append(text('Vierundfünfzig Laden, ein Schloss. Auf dem Messingschild steht:'), h('div.papier.karteikarte', { style: { margin: '10px 0', textAlign: 'center' } }, 'Auftragsnummer einstellen, dann öffnet sich die Lade dazu.'), w,
      h('div.reihe', { style: { marginTop: '14px' } }, h('button.knopf', { onclick: async () => { if ((await api.tu('nummer', { code: w.wert }))?.ok === false) w.wackeln(); } }, 'Öffnen')));
    return { neu: (a) => { if (a.istGeloest('nummer')) { el.replaceChildren(text('Die Lade steht offen.')); } } };
  },
};
const BRIEF = ['Wien, am 21. November 1931', 'Sehr geehrter Herr Brandauer!', 'Ich benötige ein kleines Laufwerk als Zusatz für eine Standuhr. Nach dem Aufziehen soll es genau 92 Minuten schweigen. Dann soll es einen dünnen Faden einholen, etwa eine Elle weit, und das Gehwerk der Uhr anhalten.', 'Es ist eine Überraschung für ein Fest. Fragen Sie bitte nicht weiter. Ich zahle bar und hole das Werk selbst ab.', 'A. Nachtigall'];
const brief = {
  titel: 'Der Bestellbrief',
  aufbau(el, api) {
    const blatt = h('div.papier.maschine', { style: { fontSize: '16.5px', lineHeight: 1.62 } }), gel = api.istGeloest('schrift');
    for (const a of BRIEF) blatt.append(h('p', { style: { margin: '0 0 .8em' } }, a.split(' ').flatMap((w, i) => [i ? ' ' : null, h('span', { style: { whiteSpace: 'nowrap' } }, [...w].map((c) => h('span', { style: c === 'e' ? { position: 'relative', top: '-3px', ...(gel ? { color: '#8c1f2b' } : {}) } : {}, onclick: () => { if (/[a-zäöüß]/i.test(c)) api.tu('schrift', { c }); } }, c)))])));
    el.append(blatt, gel ? text('Jedes kleine „e“ sitzt zu hoch. Diese Schreibmaschine würdet ihr wiedererkennen.') : text('Mit der Maschine geschrieben, auch die Unterschrift. *Stimmt etwas am Schriftbild nicht? Dann tippt auf einen Buchstaben, der aus der Reihe tanzt.*'));
    el.lastChild.style.marginTop = '12px';
  },
};
const zeichnung = {
  titel: 'Werkzeichnung',
  aufbau(el, api) {
    if (!api.teile(2).includes(0)) { el.append(fehlt('Brandauers Zeichnung ist winzig beschriftet. Jemand anderer von euch hat sie gerade unter der Lupe.')); return; }
    const k = (x, y, r, d = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#22304f" stroke-width="1.6" ${d}/>`;
    const t = (x, y, s, g = 17, a = 'middle') => `<text x="${x}" y="${y}" font-family="Hand" font-size="${g}" fill="#22304f" text-anchor="${a}">${s}</text>`;
    el.append(h('div.papier', { style: { padding: '12px' } }, svg('0 -12 306 262',
      k(70, 80, 26, 'stroke-dasharray="4 3"') + k(182, 80, 82, 'stroke-dasharray="4 3"') + k(182, 80, 22) + k(182, 186, 56) +
      [[70, 80], [182, 80], [182, 186]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#22304f"/>`).join('') +
      '<path d="M70 80 H182 V186" fill="none" stroke="#8c1f2b" stroke-width="1.6"/>' + t(130, 73, '15,5 mm', 20) + t(188, 138, '15 mm', 20, 'start') + t(52, 126, 'Achse 1', 18) + t(222, 66, 'Achse 2', 18) + t(182, 212, 'Achse 3', 18)),
    h('div', { style: { font: '400 20px/1.25 var(--hand)', color: 'var(--blautinte)', marginTop: '6px' } },
      text('Achse 1 hängt an der Feder: eine Umdrehung in 8 Minuten.\n\nAuf Achse 2 sitzen zwei Räder fest übereinander. Das untere greift in Achse 1, das obere in Achse 3.\n\nDreht sich Achse 3 **einmal** ganz herum, zieht der Faden.\n\nMerke: Achsabstand in mm mal 4 = Zähne beider Räder zusammen.'))));
  },
};
// Lage der Achsen auf pruef.jpg (360×420 Entwurfs-px), Modul 4,2 px
const ACHSEN = [[75, 115], [205.2, 115], [205.2, 115], [205.2, 241]], MODUL = 4.2;
const PLATZ = ['Achse 1', 'Achse 2 unten', 'Achse 2 oben', 'Achse 3'];
const pruef = {
  titel: 'Der Prüfstand',
  aufbau(el, api) {
    let a = api, tot = false, wahl = api.lokal.p || 0;
    const auf = h('div', { style: { position: 'relative', width: '360px', height: '420px', background: `url(${api.basis}pruef.jpg) 0 0/360px 420px`, overflow: 'hidden', transform: 'scale(.74)', transformOrigin: '0 0' } });
    const buehne = h('div', { style: { width: '266px', height: '311px', margin: '0 auto 8px' } }, auf);
    const anzeige = h('div', { style: { position: 'absolute', left: '18px', bottom: '22px', width: '116px', padding: '9px 6px 6px', textAlign: 'center', background: '#120c07', border: '2px solid var(--messing-dunkel)', borderRadius: '4px', font: '400 22px/1.1 var(--titel)', color: 'var(--messing-hell)' } });
    const raeder = ACHSEN.map(() => h('img', { draggable: false, style: { position: 'absolute', display: 'none', filter: 'drop-shadow(0 0 5px #000c)' } }));
    auf.append(...raeder, anzeige);
    const plaetze = PLATZ.map((n, i) => h('button.knopf.dunkel', { style: { flex: '1 1 45%', padding: '9px 4px 7px', fontSize: '15px' }, onclick: () => { wahl = api.lokal.p = i; neu(a); } }));
    const kasten = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '4px', margin: '8px 0' } });
    const los = h('button.knopf', { style: { width: '100%' }, onclick: () => { buehne.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); a.tu('lauf'); } }, 'Aufziehen und laufen lassen');
    el.append(buehne, h('div.reihe', { style: { gap: '6px' } }, plaetze), kasten, los);
    let kkey = '';
    function neu(b) {
      a = b; const z = a.z, frei = a.istGeloest('nummer'), sieht = a.teile(2).includes(1);
      z.rad.forEach((r, i) => {
        plaetze[i].textContent = PLATZ[i] + ': ' + (r ? r : 'leer'); plaetze[i].className = 'knopf' + (i === wahl ? '' : ' dunkel');
        const im = raeder[i]; if (!r) { im.style.display = 'none'; return; }
        const n = RAEDER[r], g = (n + 4) * MODUL, src = a.basis + `rad_${n}.png`; if (!im.src.endsWith(`/rad_${n}.png`)) im.src = src;
        Object.assign(im.style, { display: 'block', width: g + 'px', left: ACHSEN[i][0] - g / 2 + 'px', top: ACHSEN[i][1] - g / 2 + 'px' });
      });
      const k = JSON.stringify([z.rad, frei, sieht, wahl]);
      if (k !== kkey) {
        kkey = k;
        kasten.replaceChildren(...(!frei ? [] : Object.entries(RAEDER).map(([r, n]) => {
          const drin = z.rad.includes(r);
          return h('button', { style: { border: '1px solid var(--messing-dunkel)', borderRadius: '4px', background: '#0f1724', color: 'var(--elfenbein)', padding: '5px 2px', opacity: drin ? .3 : 1, font: '600 15px/1.1 var(--ui)' }, onclick: () => a.tu('rad', { p: wahl, r }) },
            h('div', { style: { height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' } }, h('img', { src: a.basis + `rad_${n}.png`, style: { width: 12 + n * .5 + 'px' } })), r, sieht && h('div', { style: { color: 'var(--messing-hell)', fontWeight: 400, marginTop: '2px' } }, n + ' Z.'));
        })));
        if (!frei) kasten.append(h('div', { style: { gridColumn: '1/7' } }, fehlt('Vier leere Plätze für Zahnräder. Der Räderkasten zu diesem Werk fehlt noch.')));
        else if (!sieht) kasten.append(h('div', { style: { gridColumn: '1/7' } }, fehlt('Die Zähnezahlen sind winzig eingeschlagen. Jemand anderer kann sie lesen.')));
      }
      los.disabled = !frei || a.istGeloest('werk');
    }
    const bild = () => {
      if (tot) return;
      const z = a.z, L = z.lauf, n = z.rad.map((r) => r && RAEDER[r]); let t = 0;
      if (L) { const f = Math.max(0, Math.min(1, (a.jetzt() - L.t0) / 5000)); t = L.art === 'ok' ? f * f * (3 - 2 * f) : f < 1 ? Math.sin(f * 40) * .006 * (1 - f) : 0;
        anzeige.textContent = L.art === 'ok' ? Math.round(L.min * t * 10) / 10 + ' min' : { klemmt: 'klemmt', leer: 'greift nicht', fehlt: 'unvollständig' }[L.art]; } else anzeige.textContent = '– min';
      anzeige.style.fontSize = L && L.art !== 'ok' ? '17px' : '22px';
      const w3 = t * 360, w2 = n[2] && n[3] ? -w3 * n[3] / n[2] : 0, w1 = n[0] && n[1] ? -w2 * n[1] / n[0] : 0;
      // Phase so, dass Zahn in Lücke greift
      const ph2 = n[0] && n[1] ? 180 + 180 / n[1] : 0, ph3 = n[2] && n[3] ? 90 + 180 + 180 / n[3] - ((ph2 - 90) * n[2] / n[3]) * 1 : 0;
      const w = [w1, w2 + ph2, w2 + ph2, w3 + ph3];
      raeder.forEach((im, i) => { im.style.transform = `rotate(${w[i]}deg)`; });
      requestAnimationFrame(bild);
    };
    neu(api); bild();
    return { neu, ende: () => { tot = true; } };
  },
  blick: { detektiv: 'Ein Kästchen aus Glas am Rand, darin hängt ein Schlüssel an einem Faden.' },
};
const lade = {
  titel: 'Lade der Werkbank',
  aufbau(el, api) {
    const t = api.teile(2);
    if (t.includes(0)) el.append(h('div.papier.karteikarte', { style: { marginBottom: '12px' } }, h('h4', 'Reparaturzettel 387'), 'Südbahnhof, Vorplatzuhr.', h('br'), 'Geht genau 7 Minuten vor.', h('br'), 'Samstag, 19. Dezember, richten. Wegen des Betriebs erst ab 22 Uhr anrühren.', h('br'), 'Vorher und nachher ein Foto fürs Buch.'));
    if (t.includes(1)) el.append(h('div.papier.hand', 'Fundstücke', h('br'), 'Schirm (Hofrat Pokorny), abgeholt.', h('br'), 'Kuvert, lag unter dem Ladentisch, nachdem die Kundin von Nr. 382 ihr Werk geholt hatte. Liegt im Meisterstück, bis sie wiederkommt.'));
    if (t.length < 2) el.append(fehlt('Darunter liegt noch ein zweiter Zettel, den hat jemand anderer genommen.'));
  },
};
const uhrenwand = {
  titel: 'Die Uhrenwand',
  aufbau(el, api) {
    el.append(h('img.nahbild', { src: api.basis + 'uhrenwand.jpg' }));
    if (api.teile(2).includes(0)) el.append(h('div.papier.hand', 'Franzl! Zum letzten Mal: Die vier Uhren vorn **im Laden** bleiben so, die Leute sollen raten.'.replace(/\*\*/g, ''), h('br'), 'Eine geht auf die Minute.', h('br'), 'Eine geht 40 Minuten vor.', h('br'), 'Eine geht 35 Minuten nach.', h('br'), 'Eine steht seit Leopoldi.', h('br'), 'L. B.'));
    else el.append(fehlt('Zwischen den Uhren steckt ein Zettel. Den liest gerade jemand anderer.'));
  },
};
const kalender = {
  titel: 'Dezember 1931',
  aufbau(el) {
    const mond = { 2: ['letztes Viertel', 6], 9: ['Neumond', 0], 16: ['erstes Viertel', 2], 24: ['Vollmond', 4] }, adv = { 6: 2, 13: 3, 20: 4 };
    const m = (p) => zeichen(`<circle cx="12" cy="12" r="9" fill="${p === 4 ? '#f3e4b4' : '#1b2338'}" stroke="#4a3a22" stroke-width="1.5"/>` + (p === 2 ? '<path d="M12 3 A9 9 0 0 1 12 21 Z" fill="#f3e4b4"/>' : p === 6 ? '<path d="M12 3 A9 9 0 0 0 12 21 Z" fill="#f3e4b4"/>' : ''), 20);
    const g = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', textAlign: 'center', fontSize: '17px' } }, ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((t) => h('b', t)), h('span', ''));
    for (let d = 1; d <= 31; d++) g.append(h('div', { style: { height: '50px', borderTop: '1px solid #7a5a3355', paddingTop: '3px', color: (d + 1) % 7 === 0 || d === 8 || d === 25 || d === 26 ? '#8c1f2b' : '' } }, String(d), h('div', { style: { fontSize: '11px', lineHeight: 1 } }, mond[d] ? m(mond[d][1]) : adv[d] ? adv[d] + '. Advent' : '')));
    el.append(h('div.papier', { style: { padding: '12px 8px' } }, h('h4', { style: { textAlign: 'center' } }, 'Dezember 1931'), g, h('div', { style: { fontSize: '14px', marginTop: '6px' } }, 'Der 1. Advent war am 29. November.')));
  },
};
const meister = {
  titel: 'Das Meisterstück',
  aufbau(el, api) {
    let a = api; const st = { min: api.z.meister.min, tag: api.z.meister.tag, mond: api.z.meister.mond };
    const auf = h('div', { style: { position: 'relative', width: '360px', height: '470px', background: `url(${api.basis}meister.jpg) 0 0/360px 470px`, transform: 'scale(.78)', transformOrigin: '0 0' } });
    const buehne = h('div', { style: { width: '281px', height: '367px', margin: '0 auto 8px' } }, auf);
    const z = h('div', { style: { position: 'absolute', inset: 0, pointerEvents: 'none' } }); auf.append(z);
    const zeig = (x, y, l, b, w) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M${-b} ${l * .16} L0 ${-l} L${b} ${l * .16} Z" fill="#14100c" stroke="#000" stroke-width=".6"/></g>`;
    const anz = h('div', { style: { textAlign: 'center', color: 'var(--messing-hell)', font: '600 17px/1.3 var(--ui)', marginBottom: '10px' } });
    const male = () => {
      z.innerHTML = `<svg viewBox="0 0 360 470" width="360" height="470">${zeig(180, 139, 62, 5, st.min / 2)}${zeig(180, 139, 98, 3.5, st.min % 60 * 6)}<circle cx="180" cy="139" r="6" fill="#c8a15a"/>${zeig(92, 323, 56, 3, st.tag * 360 / 7)}<circle cx="92" cy="323" r="5" fill="#c8a15a"/>${zeig(268, 323, 30, 3, st.mond * 45).replaceAll('#14100c', '#e2bf73')}<circle cx="268" cy="323" r="5" fill="#c8a15a"/></svg>`;
      anz.textContent = `${uhrzeit(st.min)} Uhr · ${TAGE[st.tag]} · ${PHASEN[st.mond]}`;
    };
    const drehen = (x, y, r, fn, schluss) => {
      const f = h('div', { style: { position: 'absolute', left: x - r + 'px', top: y - r + 'px', width: 2 * r + 'px', height: 2 * r + 'px', borderRadius: '50%' } }); auf.append(f);
      ziehbar(f, auf, (e) => { if (a.istGeloest('meister')) return; fn((Math.atan2(e.x - x, y - e.y) * 180 / Math.PI + 360) % 360, e.art); male(); if (e.art === 'ende') a.tu('stellen', { ...st }); });
    };
    let alt = 0;
    drehen(180, 139, 118, (w, art) => { const m = Math.round(w / 30) * 5 % 60; if (art === 'start') alt = st.min % 60; let d = m - alt; if (d > 30) d -= 60; if (d < -30) d += 60; if (art === 'start' ) d = m - st.min % 60; st.min = (st.min + d + 720) % 720; alt = m; });
    drehen(92, 323, 68, (w) => { st.tag = Math.round(w / 360 * 7) % 7; });
    drehen(268, 323, 68, (w) => { st.mond = Math.round(w / 45) % 8; });
    const std = (d) => h('button.knopf.dunkel', { onclick: () => { if (a.istGeloest('meister')) return; st.min = (st.min + d + 720) % 720; male(); a.tu('stellen', { ...st }); } }, d > 0 ? 'Stunde +' : 'Stunde −');
    const auf_ = h('button.knopf', { onclick: async () => { if ((await a.tu('meister', { ...st }))?.ok === false) wackeln(buehne); } }, 'Lade öffnen');
    el.append(h('div.papier', { style: { marginBottom: '10px', fontSize: '17px', textAlign: 'center', fontStyle: 'italic' } }, 'Was hier verloren ging, geb ich zurück, wenn ihr mir sagt, wann es verloren ging: Stunde, Tag und Mond.'),
      buehne, anz, h('div.reihe', std(-60), std(60), auf_), text('*Mit dem Finger an den Zeigern drehen.*', 'leise'));
    male();
    return { neu(b) { const v = JSON.stringify(a.z.meister); a = b; if (JSON.stringify(b.z.meister) !== v) { Object.assign(st, b.z.meister); male(); } auf_.disabled = b.istGeloest('meister'); } };
  },
};

// ---------- Dunkelkammer ----------
const regal = {
  titel: 'Regal mit Chemikalien',
  aufbau(el, api) {
    const sieht = api.teile(2).includes(1);
    el.append(h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px 6px', background: '#1a0503', padding: '10px 6px', borderRadius: '4px' } }, Object.entries(FLASCHEN).map(([f, [n, t]], i) => h('div', { style: { textAlign: 'center' } },
      h('div', { style: { position: 'relative' } }, h('img', { src: api.basis + `flasche_${i}.png`, style: { height: '120px' } }), h('b', { style: { position: 'absolute', left: 0, right: 0, top: '71px', color: '#2a0f08', font: '400 24px/1 var(--titel)' } }, f)),
      sieht && h('div', { style: { fontSize: '14.5px', lineHeight: 1.15 } }, h('b', { style: { color: '#ffb59c' } }, n), h('br'), t)))));
    if (!sieht) el.append(fehlt('Bei Rotlicht kannst du nur die Buchstaben erkennen. Jemand anderer hat die Etiketten vor sich.'));
  },
  blick: { medizinerin: 'Bitte nichts davon kosten. Außer vielleicht eines.' },
};
const karte = {
  titel: 'Brandauers Rezept',
  aufbau(el, api) {
    if (!api.teile(2).includes(0)) { el.append(fehlt('Die Karte hängt auf der anderen Seite des Vergrößerers. Jemand anderer kann sie lesen.')); return; }
    const sp = Object.keys(ZEITTAFEL).slice(1);
    el.append(h('div.papier', h('div', { style: { font: '400 21px/1.25 var(--hand)', color: 'var(--blautinte)' } }, text('Vier Schalen, von links nach rechts:\n\nErst weckt die Lauge das Bild.\nDann fällt ihr die Säure ins Wort.\nDann macht ein Salz fest, was bleiben soll.\nZuletzt nimm, was auch ich trinken würde.\n\nWas brennt oder frisst, bleibt im Regal.')),
      h('h4', { style: { marginTop: '10px' } }, 'Minuten in der ersten Schale'),
      h('table', h('tr', h('th', 'Raum'), sp.map((s) => h('th', s))), ZEITTAFEL.temp.map((t, i) => h('tr', h('td', t + ' °C'), sp.map((s) => h('td', ZEITTAFEL[s][i] + ' min'))))),
      h('div', { style: { fontSize: '15px', marginTop: '6px' } }, 'Liegt die Temperatur dazwischen, gilt die Mitte.')));
  },
};
const thermo = {
  titel: 'Thermometer',
  aufbau(el) {
    let s = ''; const y = (t) => 250 - (t - 8) * 15;
    for (let t = 8; t <= 22; t++) s += `<path d="M${t % 2 ? 78 : 70} ${y(t)} H92" stroke="#2a1a10" stroke-width="${t % 2 ? 1.4 : 2.2}"/>` + (t % 4 ? '' : `<text x="60" y="${y(t) + 6}" font-family="Limelight" font-size="19" text-anchor="end" fill="#2a1a10">${t}</text>`);
    el.append(svg('0 0 200 300', `<rect x="20" y="8" width="150" height="284" rx="8" fill="#d98a6c"/><text x="140" y="36" font-size="17" font-family="Limelight" text-anchor="middle" fill="#2a1a10">°C</text>${s}<rect x="98" y="24" width="12" height="240" rx="6" fill="#f4c4ae"/><rect x="100.5" y="${y(GRAD)}" width="7" height="${268 - y(GRAD)}" fill="#8b0d0d"/><circle cx="104" cy="268" r="13" fill="#8b0d0d"/>`, { width: '230px', margin: '0 auto' }));
  },
};
const kassetten = {
  titel: 'Belichtete Platten',
  aufbau(el, api) {
    el.append(text('Zwei Plattenkassetten, beide noch nicht entwickelt.'));
    if (api.teile(2).includes(1)) el.append(h('div.papier.karteikarte', { style: { margin: '10px 0' } }, h('h4', 'An mich selbst'), 'Entwickler ist 1 + 15 angesetzt.', h('br'), 'Er wird müde: für jeden Strich am Etikett eine halbe Minute länger.'));
    else el.append(fehlt('Auf der Rückseite klebt eine Notiz. Jemand anderer hat sie in der Hand.'));
    el.append(h('div.papier.hand', { style: { marginTop: '10px' } }, 'Platte 1: Nr. 382, Abholung, im Laden', h('br'), 'Platte 2: Nr. 387, Südbahnhof, vorher'));
  },
};
const schalen = {
  titel: 'Die vier Schalen',
  aufbau(el, api) {
    let a = api; const l = api.lokal; l.s ??= 0;
    const reihe = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px' } }), fl = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '4px', margin: '12px 0' } });
    const zeit = h('b', { style: { font: '400 30px/1 var(--titel)', color: '#ffb59c', minWidth: '96px', textAlign: 'center' } }), erg = h('div', { style: { marginTop: '12px' } });
    const uz = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    fl.append(...Object.keys(FLASCHEN).map((f, i) => h('button', { style: { border: '1px solid #7a2a1c', background: '#1a0503', borderRadius: '4px', color: '#ffb59c', font: '400 19px/1.2 var(--titel)', padding: '4px 0' }, onclick: () => { const s = l.s; l.s = (l.s + 1) % 4; a.tu('schale', { s, f }); } }, h('img', { src: a.basis + `flasche_${i}.png`, style: { height: '56px' } }), h('br'), f)));
    const knopf = h('button.knopf.rot', { style: { width: '100%', marginTop: '12px' }, onclick: () => a.tu('probe') }, 'Probestreifen durchziehen');
    el.append(text('Schale antippen, dann eine Flasche. Zum Üben liegt genug Fotopapier da, die Platten kommen erst dran, wenn ein Probestreifen gelingt.'), h('div', { style: { height: '10px' } }), reihe, fl, h('div.reihe', h('button.knopf.dunkel', { onclick: () => a.tu('dauer', { d: -30 }) }, '−'), zeit, h('button.knopf.dunkel', { onclick: () => a.tu('dauer', { d: 30 }) }, '+')), h('div.leise', { style: { textAlign: 'center' } }, 'Minuten in der ersten Schale'), knopf, erg);
    const neu = (b) => {
      a = b; const z = a.z;
      reihe.replaceChildren(...z.schalen.map((f, i) => h('button', { style: { height: '74px', borderRadius: '5px', border: (i === l.s ? '3px solid #ff8a66' : '2px solid #7a2a1c'), background: 'linear-gradient(#5b1a10,#2a0906)', color: '#ffd9c8', font: '400 28px/1 var(--titel)' }, onclick: () => { l.s = i; neu(a); } }, h('div', { style: { font: '600 12px/1 var(--ui)', opacity: .8, marginBottom: '6px' } }, i + 1 + '. Schale'), f || '–')));
      zeit.textContent = uz(z.dauer); knopf.disabled = z.probe?.ok;
      erg.replaceChildren(); if (z.probe) { const g = z.probe.grau; erg.append(h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center' } }, h('div', { style: { flex: '0 0 64px', height: '84px', border: '4px solid #e8c0ae', background: g === 'gut' ? 'linear-gradient(135deg,#f0b9a2 20%,#a04a34 50%,#2a0805 85%)' : g } }), text(z.probe.text))); if (z.probe.ok) erg.append(h('button.knopf', { style: { width: '100%', marginTop: '10px' }, onclick: () => a.oeffne('wiegen') }, 'Weiter zu den echten Platten')); }
    };
    neu(api); return { neu };
  },
};
const wiegen = {
  titel: 'Platten entwickeln',
  aufbau(el, api) {
    let a = api, letzte = -1;
    const bal = h('div', { style: { height: '14px', border: '1px solid #ff8a66', borderRadius: '7px', overflow: 'hidden', margin: '12px 0' } }, h('div', { style: { height: '100%', background: '#ff8a66', transition: 'width .3s' } }));
    const schale = h('div', { style: { height: '130px', margin: '6px 24px', border: '6px solid #c98a76', borderRadius: '8px', background: 'linear-gradient(#5b1a10,#2a0906)', transition: 'transform .25s' } });
    const kipp = (i) => h('button.knopf.rot', { style: { flex: 1, padding: '24px 0' }, onclick: () => { if (letzte === i) return; letzte = i; schale.style.transform = `rotate(${i ? 5 : -5}deg)`; a.tu('wiegen'); } }, i ? 'rechts' : 'links');
    el.append(text('Die Platten liegen im Entwickler. Wiegt die Schale: abwechselnd **links** und **rechts**. Schaut dabei auf den Fernseher.'), schale, bal, h('div.reihe', kipp(0), kipp(1)));
    const neu = (b) => { a = b; bal.firstChild.style.width = b.z.bild + '%'; }; neu(api); return { neu };
  },
};
const fotoBahnhof = {
  titel: 'Foto vom Südbahnhof',
  aufbau(el, api) {
    el.append(foto(api, 'foto_bahnhof.jpg'), text('Auf der Rückseite: „Nr. 387, vorher.“ Brandauer sagt, er sei an diesem Abend am Bahnhof gewesen. *Wann genau ist das Bild entstanden?*'));
    el.lastChild.style.margin = '10px 0';
    if (api.istGeloest('alibi')) { el.append(h('div.papier', 'Aufgenommen am 19. Dezember um 21:15 Uhr. Brandauer war es nicht.')); return { neu() {} }; }
    const l = api.lokal, tag = walzen({ stellen: 2, start: l.t || [0, 1], beiAenderung: (_, i) => { l.t = i; } }), zeit = walzen({ stellen: 4, start: l.u || [0, 0, 0, 0], beiAenderung: (_, i) => { l.u = i; } });
    for (const w of [tag, zeit]) { w.style.gap = '3px'; for (const k of w.children) k.style.width = '46px'; }
    el.append(h('div.reihe', { style: { gap: '18px', alignItems: 'flex-end', flexWrap: 'nowrap' } }, h('div', h('div', { style: { textAlign: 'center' } }, 'Dezember'), tag), h('div', h('div', { style: { textAlign: 'center' } }, 'Uhrzeit (0–24)'), zeit)),
      h('div.reihe', { style: { marginTop: '10px' } }, h('button.knopf', { onclick: async () => { if ((await api.tu('alibi', { tag: tag.wert, zeit: zeit.wert }))?.ok === false) zeit.wackeln(); } }, 'Zu Protokoll geben')));
    return { neu(a) { if (a.istGeloest('alibi')) { el.replaceChildren(foto(a, 'foto_bahnhof.jpg'), h('div.papier', 'Aufgenommen am 19. Dezember um 21:15 Uhr. Brandauer war es nicht.')); } } };
  },
};
const fotoLaden = {
  titel: 'Foto der Kundin',
  aufbau(el, api) {
    el.append(foto(api, 'foto_laden.jpg', (x, y) => api.tu('tippfoto', { x, y })), text('Auf der Rückseite: „Nr. 382, Abholung.“ Brandauer hat die Kundin fotografiert, die das Werk geholt hat. *Fällt euch etwas auf, das sie verraten könnte? Vergrößern und antippen.*'));
    el.lastChild.style.marginTop = '10px';
    return { neu() {} };
  },
};
const zugkarte = {
  titel: 'Fahrkarte aus dem Kuvert',
  aufbau(el) {
    el.append(h('div.papier.gerissen', { style: { background: '#d8c08a', textAlign: 'center', padding: '20px 16px 44px' } }, h('div', { style: { font: '600 13px var(--ui)', letterSpacing: '.12em' } }, 'ÖSTERREICHISCHE BUNDESBAHNEN'), h('h4', { style: { fontSize: '27px', margin: '10px 0 4px' } }, 'Nachtzug D 47'), h('div', { style: { fontSize: '21px' } }, 'Wien Südbahnhof – Triest'), h('hr'), h('div', { style: { font: '400 17px/1.7 var(--maschine)' } }, 'Nacht auf Sonntag, 20. Dezember 1931', h('br'), 'Abfahrt 1.20 Uhr', h('br'), 'Schlafwagen 3', h('br'), 'Name: A. Nachtigall', h('br'), 'Abteil')), text('Darunter ist die Karte abgerissen.'));
    el.lastChild.style.marginTop = '10px';
  },
};
export const nahansichten = { werk, punzen, buch, waage, schrank, brief, zeichnung, pruef, lade, uhrenwand, kalender, meister, regal, karte, thermo, kassetten, schalen, wiegen, fotoBahnhof, fotoLaden, zugkarte };
