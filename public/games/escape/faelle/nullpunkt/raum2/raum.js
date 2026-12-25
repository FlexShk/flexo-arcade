// Fall Nullpunkt, Raum 2 „Das Labor“: Büro und Avatar-Studio in Linz. Enthält Lösungen.
import { h, text, tabs, wackeln } from '../../../engine/ui.js';
import { CLIPS, DAUER, clipBild, lidZu, augeBild, lidStreifen, pulsStreifen, zeigerX } from './clips.js';

// ---- Rätseldaten -------------------------------------------------------------------
const PIN = '69205';
const VORNE = ['af', 'ab', 'ag', 'ade', 'fc'];          // Striche je Ziffer (Siebensegment) auf der Vorderseite
const HINTEN = ['cdeg', 'cdfg', 'bde', 'bcf', 'adg'];
const STRICH = { a: [0, 0, 1, 0], b: [1, 0, 1, 1], c: [1, 1, 1, 2], d: [0, 2, 1, 2], e: [0, 1, 0, 2], f: [0, 0, 0, 1], g: [0, 1, 1, 1] };

const GRUPPEN = ['Gast', 'Vertrieb', 'Forschung', 'Technik', 'Nachtdienst', 'Vorstand', 'Sicherheit'];
const KARTE_RICHTIG = '0010011';

const GITTER = 'POAAAKNTTUIIENLENINLNITDGEMERTECNIRH';
const LOECHER = [0, 4, 8, 11, 15, 18, 22, 25, 32];
const drehe = (i, k) => { let r = Math.floor(i / 6), c = i % 6; for (; k > 0; k--) [r, c] = [c, 5 - r]; return r * 6 + c; };

const PROJEKTE = ['AURA', 'ECHO', 'IRIS', 'LYRA', 'NOVA', 'VEGA'];
const AKTEN = ['AG-32-15-N', 'RG-23-15-N', 'RG-32-51-N', 'NP-19-06-N', 'RG-32-15-K', 'GR-32-15-N', 'RG-14-15-N', 'RG-32-15-N', 'TI-35-93-K', 'RG-32-19-N', 'GA-32-51-N', 'RB-15-84-K'];
const AKTE_RICHTIG = 'RG-32-15-N';

// Karte: Kilometer, Ursprung links oben, 240 × 180
const ORTE = [{ name: 'Linz', x: 111, y: 33, ping: '1,12', farbe: '#4fe3ee' }, { name: 'Salzburg', x: 18, y: 89, ping: '0,85', farbe: '#ffc98a' }, { name: 'Graz', x: 197, y: 170, ping: '1,72', farbe: '#5fe0a6' }];
const STOLLEN = [['Rabenschacht', 85, 142], ['Erzwiese', 29, 36], ['Hallgrub', 71, 105], ['Kaltenstoll', 34, 118], ['Sulzeck', 120, 92], ['Tiefenlehen', 87, 40], ['Steinkar', 142, 128], ['Moosgang', 58, 66]];
const BERG = 'Hallgrub';

// ---- Hilfen ------------------------------------------------------------------------
const pfade = (striche, spiegeln) => [...striche].map((s) => {
  let [x1, y1, x2, y2] = STRICH[s]; if (spiegeln) { x1 = 1 - x1; x2 = 1 - x2; }
  return `<path d="M${14 + x1 * 30} ${14 + y1 * 32}L${14 + x2 * 30} ${14 + y2 * 32}"/>`;
}).join('');
function glas(seite) {
  const felder = seite ? HINTEN.map((s) => pfade(s, true)).reverse() : VORNE.map((s) => pfade(s, false));
  return `<svg viewBox="0 0 332 98" width="100%"><rect width="332" height="98" rx="4" fill="#0b2530"/><path d="M0 98L70 0H120L50 98Z" fill="#fff" opacity=".04"/><g fill="none" stroke="${seite ? '#ffb3a6' : '#8ff3fa'}" stroke-width="5.5" stroke-linecap="round">${felder.map((f, i) => `<g transform="translate(${8 + i * 64.5} 2)"><rect width="58" height="92" rx="5" stroke-width="1.2" opacity=".5"/>${f}</g>`).join('')}</g></svg>`;
}
const mono = (...k) => h('div.anzeige.mono', ...k);
const zeile = (s) => h('p', { style: { margin: '0 0 9px' } }, s);
const nurAnteil = (api, was) => (api.anzahl > 1 ? text(`*${was}*`, 'leise') : null);
const KREIS = 332 / 240;

export default {
  titel: 'Das Labor',
  dauer: 25,
  rueckblick: [
    { titel: 'Was bisher geschah', text: 'Jakob Nordin, Gründer von Lumen, ist im Serverraum seiner Villa am Attersee erstickt. Um 21:04 Uhr löste jemand die Löschanlage aus, obwohl nichts brannte.' },
    { text: 'Im Hausprotokoll fehlen genau diese Minuten. Seine Frau war auf dem See. Drei Namen bleiben, und jeder hat eine Erklärung.' },
  ],
  filme: {
    intro: [
      { bild: 'buero.jpg', titel: 'Linz, 23:40 Uhr', text: 'Das Büro von Lumen an der Donau. Niemand hat das Licht ausgemacht. Hier entsteht Echo, das bekannteste Produkt der Firma.' },
      { bild: 'buero.jpg', text: 'Auf der Glaswand steht Jakobs Schrift: *Freitag, 10 Uhr, alles auf den Tisch.* Freitag ist in zwanzig Minuten.' },
    ],
    studio: [{ bild: 'studio.jpg', titel: 'Das Avatar-Studio', text: 'Vierzig Kameras rund um einen leeren Sessel. Hier wird aus einem Menschen eine Datei.' }],
    avatar: [
      { bild: 'studio.jpg', portraet: 'jakob', titel: '„Ich trete zurück.“', text: 'Der letzte Clip trägt den Zeitstempel 22:55. Da war Jakob Nordin seit fast zwei Stunden tot.' },
      { bild: 'studio.jpg', text: 'Echo braucht keinen Menschen mehr vor der Kamera. Gesicht, Stimme, Gesten, alles live. Fertige Modelle liegen von der ganzen Führung bereit. *Ab jetzt ist kein Video mehr ein Beweis.*\n\nAm Prüfpult klickt eine Lade auf.' },
    ],
    patienten: [
      { bild: 'studio.jpg', titel: 'Georg Aigner', text: 'Gestorben 2023. Seine Stimme lebt in Echo weiter. Er ist einer von 41.000 Menschen, deren Aufnahmen aus der Klinik Traunblick stammen. Niemand hat sie gefragt.' },
      { bild: 'buero.jpg', text: 'Das wollte Jakob am Freitag öffentlich machen. Die Originale sind ausgelagert, der Standort ist geschwärzt. Aber eine Leitung hat eine Länge, und *Physik lügt nicht.* Im Büro erwacht die Wandkarte.' },
    ],
    schluss: [
      { bild: 'buero.jpg', titel: 'Hallgrub', text: 'Ein stillgelegter Salzstollen im Ausseerland. Lumen hat ihn vor drei Jahren gekauft und mit Servern gefüllt. Dort liegt auch die Aufzeichnung des Vorstandscalls, im Original.' },
      { titel: 'Löschauftrag aktiv', text: 'Auf der Wandkarte erscheint eine Zeile, die vorher nicht da war:\n\n**Hallgrub: Sicherung wird gelöscht. 3 %.**\n\nJemand räumt auf. Jetzt.', knopf: 'Zum Auto' },
    ],
  },

  start: () => ({ rechner: false, gruppen: '0000000', studio: false, urteil: [null, null, null, null, null, null], video: false, lade: false, projekt: 0, lauf: 0, archiv: false, akte: false, radien: [30, 30, 30], berg: false }),

  startszene: 'buero',
  szenen: {
    buero: {
      name: 'Büro', bild: 'buero.jpg', licht: { rgb: [70, 190, 220], hell: 90 },
      stellen: [
        { id: 'wand', name: 'Glaswand', x: 165, y: 255, b: 710, h: 475, nah: 'wand' },
        { id: 'rechner', name: 'Jakobs Rechner', x: 1335, y: 535, b: 355, h: 125, nah: 'rechner' },
        { id: 'buch', name: 'Notizbuch', x: 1715, y: 670, b: 190, h: 70, nah: 'buch' },
        { id: 'akten', name: 'Aktenbox', x: 20, y: 640, b: 370, h: 160, nah: 'akten' },
        { id: 'karte', name: 'Wandkarte', x: 1440, y: 310, b: 315, h: 180, nah: 'karte' },
        { id: 'tuer0', name: 'Studiotür', x: 1155, y: 345, b: 180, h: 370, wenn: (z) => !z.studio, text: 'Der Leser blinkt rot. Ohne passende Karte bleibt das Studio zu.' },
        { id: 'tuer1', name: 'Studiotür', x: 1155, y: 345, b: 180, h: 370, wenn: (z) => z.studio, tu: 'insStudio' },
        { id: 'tisch', name: 'Besprechungstisch', x: 880, y: 560, b: 240, h: 170, text: 'Fünf Sessel, fünf Wassergläser. Die Vorstände tagen hier nur noch per Video.' },
      ],
      zeichne(g, t, z) {
        // Leser an der Tür
        g.fillStyle = z.studio ? '#5fe0a6' : (t % 1.6 < 1 ? '#ff6b57' : '#5a2a26'); g.fillRect(1300, 556, 18, 7);
        if (z.rechner) {
          g.fillStyle = '#0a1922'; g.fillRect(1341, 499, 344, 146);
          g.fillStyle = '#17303d'; for (let i = 0; i < 5; i++) g.fillRect(1356, 520 + i * 22, 90, 13);
          g.fillStyle = '#4fe3ee'; g.fillRect(1356, 520, 60, 13);
          g.fillStyle = '#8aa4b0'; for (let i = 0; i < 6; i++) g.fillRect(1470, 522 + i * 18, 190 - (i * 37) % 80, 6);
        }
        if (z.akte) {
          g.save(); g.beginPath(); g.rect(1447, 316, 300, 178); g.clip(); g.lineWidth = 2.5;
          ORTE.forEach((o, i) => { g.strokeStyle = o.farbe; g.beginPath(); g.arc(1446 + o.x * 1.253, 315 + o.y * 1.184, z.radien[i] * 1.22, 0, 7); g.stroke(); });
          if (z.berg) { g.fillStyle = `rgba(255,107,87,${.6 + .4 * Math.sin(t * 4)})`; g.beginPath(); g.arc(1446 + 71 * 1.253, 315 + 105 * 1.184, 8, 0, 7); g.fill(); }
          g.restore();
        }
      },
    },
    studio: {
      name: 'Avatar-Studio', bild: 'studio.jpg', licht: { rgb: [110, 210, 235], hell: 110 }, offen: (z) => z.studio,
      stellen: [
        { id: 'monitore', name: 'Monitorwand', x: 300, y: 300, b: 640, h: 270, nah: 'clips' },
        { id: 'pruefblatt', name: 'Prüfblatt', x: 10, y: 735, b: 205, h: 75, nah: 'pruefblatt' },
        { id: 'plan', name: 'Lampenplan', x: 1640, y: 385, b: 115, h: 145, nah: 'lampen' },
        { id: 'stuhl', name: 'Scanner', x: 1290, y: 470, b: 200, h: 310, text: 'An der Armlehne klemmt ein Fingersensor. Wer hier gescannt wird, muss wirklich hier sitzen.' },
        { id: 'server', name: 'Trainingsarchiv', x: 1745, y: 340, b: 165, h: 520, nah: 'archiv' },
        { id: 'lade0', name: 'Lade', x: 855, y: 825, b: 210, h: 85, wenn: (z) => !z.video, text: 'Rotes Lämpchen. Auf der Lade steht: „Öffnet nach vollständiger Clip-Prüfung.“' },
        { id: 'lade1', name: 'Lade', x: 855, y: 825, b: 210, h: 85, wenn: (z) => z.video, tu: 'lade' },
        { id: 'zurueck', name: 'Zum Büro', x: 1060, y: 940, b: 420, h: 130, tu: 'insBuero' },
      ],
      zeichne: maleStudio,
    },
  },

  nahansichten: {
    wand: {
      titel: 'Glaswand',
      aufbau(el, api) {
        el.append(text('„Rechner J. N.“ steht über fünf Feldern. *Andere Hälfte: hinten!* Die Wand lässt sich nur von einer Seite auf einmal lesen.'));
        for (const s of api.teile(2)) {
          el.append(h('div.anzeige', { style: { marginTop: '12px', padding: '10px' } }, h('h4', s ? 'Ihr steht hinter dem Glas' : 'Ihr steht vor dem Glas'), h('div', { html: glas(s) }),
            h('div', { style: { display: 'flex', justifyContent: 'space-between', color: 'var(--grau)', fontSize: '14px', marginTop: '4px' } }, h('span', s ? '← Schreibtisch' : '← Fensterfront'), h('span', s ? 'Fensterfront →' : 'Schreibtisch →'))));
        }
        const n = nurAnteil(api, 'Auf der anderen Seite des Glases steht jemand aus eurem Team.'); if (n) el.append(n);
      },
      blick: { kovac: 'Jakob war Linkshänder. Die Tinte ist auf beiden Seiten nach rechts verwischt.', marlin: '„Alles auf den Tisch“, zweimal unterstrichen. So schreibt jemand, der sich entschieden hat.' },
    },

    rechner: {
      titel: 'Jakobs Rechner',
      aufbau(el, api) {
        if (!api.z.rechner) {
          let w = api.lokal.w || '';
          const feld = h('div.mono', { style: { fontSize: '34px', letterSpacing: '14px', textAlign: 'center', padding: '10px 0 10px 14px' } });
          const setze = (n) => { w = n; api.lokal.w = w; feld.textContent = w.padEnd(5, '·'); }; setze(w);
          const taste = (t, f) => h('button.knopf.dunkel', { onclick: f, style: { fontSize: '22px', padding: '14px 0' } }, t);
          el.append(h('div.anzeige', h('h4', { style: { textAlign: 'center' } }, 'Jakob Nordin, PIN mit fünf Ziffern'), feld),
            h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' } }, ...'123456789'.split('').map((t) => taste(t, () => w.length < 5 && setze(w + t))),
              taste('⌫', () => setze(w.slice(0, -1))), taste('0', () => w.length < 5 && setze(w + '0')),
              h('button.knopf', { style: { padding: '14px 0' }, onclick: async () => { if (w.length < 5) { wackeln(feld); return; } const e = await api.tu('pin', { pin: w }); if (e && !e.ok) { wackeln(feld); setze(''); } } }, 'OK')));
          return { neu: (a) => { if (a.z.rechner) { el.replaceChildren(); return desktop(el, a); } } };
        }
        return desktop(el, api);
      },
    },

    buch: {
      titel: 'Jakobs Notizbuch',
      aufbau(el, api) {
        const teile = api.teile(2), karte = api.hand === 'lochkarte', k = api.lokal.k || 0;
        const offen = karte ? new Set(LOECHER.map((i) => drehe(i, k))) : null;
        const lesbar = (i) => teile.includes((Math.floor(i / 6) + i) % 2);
        const feld = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '0', position: 'relative', width: '288px', margin: '0 auto' } },
          ...[...GITTER].map((b, i) => h('div', { style: { height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', font: '400 31px/1 var(--hand)', color: 'var(--blautinte)', border: '1px solid #1e4a6322',
            background: offen && !offen.has(i) ? '#17303d' : 'transparent', borderRadius: offen && offen.has(i) ? '6px' : 0 } },
          offen && !offen.has(i) ? '' : lesbar(i) ? b : h('span', { style: { width: '30px', height: '24px', borderRadius: '50%', background: '#6b4a2c55', filter: 'blur(2px)' } }))),
          offen ? h('div', { style: { position: 'absolute', width: '14px', height: '14px', background: 'var(--akzent)', borderRadius: '50%', ...[{ left: '3px', top: '3px' }, { right: '3px', top: '3px' }, { right: '3px', bottom: '3px' }, { left: '3px', bottom: '3px' }][k], pointerEvents: 'none' } }) : null);
        el.append(h('div.papier.hand', { style: { padding: '14px 8px 16px' } }, h('div', { style: { margin: '0 10px 8px' } }, 'Falls mir etwas passiert:'), feld));
        if (karte) {
          el.append(h('div.reihe', { style: { marginTop: '14px' } }, h('button.knopf', { onclick: () => { api.lokal.k = (k + 1) % 4; el.replaceChildren(); this.aufbau(el, api); } }, 'Karte ¼ nach rechts drehen')));
          el.append(text('*Die Lochkarte deckt den Rest der Seite ab. Der blaue Punkt markiert ihre Kerbe.*', 'leise'));
        } else el.append(text(api.hat('lochkarte') ? '*Vielleicht hilft etwas aus eurer Tasche. Nehmt es in die Hand und schlagt das Buch noch einmal auf.*' : '*Sechsunddreißig Buchstaben, sauber in Kästchen. Kein Wort ergibt Sinn.*', 'leise'));
        if (api.anzahl > 1) el.append(text('*Über die Seite ist Kaffee gelaufen. Ihr könnt nur jeden zweiten Buchstaben sicher lesen.*', 'leise'));
      },
      blick: { haddad: 'Der Chef einer KI-Firma verschlüsselt auf Papier. Er wusste, dass jemand mitliest.' },
    },

    akten: {
      titel: 'Aktenbox',
      aufbau(el, api) {
        const probe = (n, g, s, c) => h('tr', h('td', n, h('br'), 'geb. ' + g, h('br'), s), h('td.mono', { style: { whiteSpace: 'nowrap', verticalAlign: 'middle' } }, c));
        const blatt = [
          () => h('div.papier', h('h4', 'Klinik Traunblick, Stichprobe'), h('p', 'So werden Namen bei der Übergabe verschlüsselt:'), h('table', probe('Berta Lohmeyer', '04.11.1948', 'Kardiologie', 'RB-15-84-K'), probe('Paul Kubin', '17.02.1960', 'Neurologie', 'NP-19-06-N')), h('p', { style: { marginBottom: 0 } }, 'Weitere Beispiele auf der Rückseite des Beschwerdebriefs.')),
          () => h('div.papier', h('h4', 'Beschwerde, 2. Juni 2026'), h('p', 'Sehr geehrter Herr Nordin, in der Werbung Ihrer Firma spricht mein Mann. Seine Stimme, sein Räuspern. Georg ist seit drei Jahren tot.'), h('p', 'Er lag vor seinem Tod auf der Neurologie der Klinik Traunblick. Georg Aigner, geboren am 23. September 1951. Wie kommt er zu Ihnen?'), h('p', { style: { font: '400 24px var(--hand)' } }, 'Helene Aigner'),
            h('h4', { style: { borderTop: '1px solid #14212a40', paddingTop: '10px' } }, 'Rückseite, Jakobs Schrift'), h('table', probe('Ida Hofstätt', '28.07.1939', 'Kardiologie', 'TI-35-93-K'))),
        ];
        for (const i of api.teile(2)) el.append(h('div', { style: { marginBottom: '14px' } }, blatt[i]()));
        const n = nurAnteil(api, 'Das zweite Blatt hält jemand anderer aus dem Team in der Hand.'); if (n) el.append(n);
      },
      blick: { marlin: 'Die Beschwerde wurde nie beantwortet. Aber Jakob hat sie aufgehoben.', kovac: 'Kliniken nehmen Stimme und Gesicht auf, um Krankheiten früh zu erkennen. Dafür allein ist das erlaubt.' },
    },

    karte: {
      titel: 'Wandkarte: Leitungsnetz',
      aufbau(el, api) {
        if (!api.z.akte) { el.append(h('div', { html: landkarte([0, 0, 0], null, false) }), text('Drei Messstationen, eine Donau und viel Gebirge. Darunter steht: *Keine Anfrage aktiv.*')); return; }
        if (api.z.berg) { el.append(h('div', { html: landkarte(api.z.radien, BERG, true) }), text('**Rechenzentrum Hallgrub gefunden.**')); return; }
        const bild = h('div'), teile = api.teile(2); let a = api, zieht = -1; const werte = [...api.z.radien];
        const male = () => { bild.innerHTML = landkarte(werte, a.lokal.wahl, true); bild.querySelectorAll('[data-s]').forEach((e) => { e.onclick = () => { a.lokal.wahl = e.dataset.s; male(); }; }); knopf.disabled = !a.lokal.wahl; knopf.textContent = a.lokal.wahl ? `${a.lokal.wahl} anfragen` : 'Stollen antippen'; };
        const knopf = h('button.knopf', { onclick: () => a.tu('berg', { name: a.lokal.wahl }) });
        const regler = ORTE.map((o, i) => {
          const wert = h('span.mono', { style: { width: '62px', textAlign: 'right' } }), r = h('input', { type: 'range', min: 10, max: 200, step: 1, value: werte[i], style: { flex: 1, accentColor: o.farbe, minWidth: 0 } });
          const stelle = (n, melden) => { werte[i] = Math.max(10, Math.min(200, n)); r.value = werte[i]; wert.textContent = werte[i] + ' km'; male(); if (melden) a.tu('radius', { i, v: werte[i] }); };
          r.oninput = () => { zieht = i; stelle(+r.value); }; r.onchange = () => { stelle(+r.value, true); zieht = -1; };
          const fein = (d) => h('button.klein', { style: { padding: '9px 12px' }, onclick: () => stelle(werte[i] + d, true) }, d < 0 ? '−' : '+');
          return { zeig: () => { r.value = werte[i]; wert.textContent = werte[i] + ' km'; }, el: h('div', { style: { margin: '8px 0' } }, h('div', { style: { display: 'flex', justifyContent: 'space-between', color: o.farbe, fontFamily: 'var(--ui)' } }, h('span', 'Kreis um ' + o.name), wert), h('div', { style: { display: 'flex', gap: '8px', alignItems: 'center' } }, fein(-1), r, fein(1))) };
        });
        el.append(bild, ...regler.map((r) => r.el), h('div.reihe', { style: { margin: '12px 0' } }, knopf));
        if (teile.includes(0)) el.append(mono(h('h4', 'Antwortzeit des Archivservers'), h('table', ...ORTE.map((o) => h('tr', h('td', 'ab ' + o.name), h('td', { style: { textAlign: 'right' } }, o.ping + ' ms'))))));
        if (teile.includes(1)) el.append(h('div.papier', h('h4', 'Merkblatt Richtfaser'), h('p', 'Alle Leitungen laufen schnurgerade. In der Faser schafft Licht 200 Kilometer pro Millisekunde.'), h('p', { style: { marginBottom: 0 } }, 'Die Antwortzeit misst Hin- und Rückweg. Das Messgerät selbst braucht davon immer 0,30 ms.')));
        const n = nurAnteil(api, 'Eine zweite Unterlage liegt auf einem anderen Handy.'); if (n) el.append(n);
        regler.forEach((r) => r.zeig()); male();
        let fertig = false;
        return { neu(b) { a = b; if (b.z.berg && !fertig) { fertig = true; el.replaceChildren(h('div', { html: landkarte(b.z.radien, BERG, true) }), text('**Rechenzentrum Hallgrub gefunden.**')); return; } if (fertig) return; b.z.radien.forEach((v, i) => { if (i !== zieht) werte[i] = v; }); regler.forEach((r, i) => i !== zieht && r.zeig()); male(); } };
      },
      blick: { haddad: 'Eine Adresse kann man fälschen. Schneller als Licht antworten kann niemand.' },
    },

    clips: {
      titel: 'Monitorwand: Clip-Prüfung',
      aufbau(el, api) {
        let a = api, i = api.lokal.i || 0, uhrwerk; const teile = api.teile(2);
        const wahl = h('div.reiter'), leib = h('div'), unten = h('div');
        const urteil = () => {
          [...wahl.children].forEach((b, j) => { b.classList.toggle('an', j === i); const u = a.z.urteil[j]; b.textContent = (j + 1) + (u === null ? '' : u ? ' E' : ' K'); });
          const u = a.z.urteil[i], alle = a.z.urteil.every((x) => x !== null);
          const setzen = (w) => a.tu('urteil', { i, w });
          unten.replaceChildren(...(a.z.video ? [text('**Prüfung abgeschlossen.** Zwei Aufnahmen zeigen Menschen, vier zeigen Echo.')] : [
            h('div.reihe', { style: { marginTop: '4px' } }, h('button.knopf' + (u === true ? '' : '.dunkel'), { onclick: () => setzen(true) }, 'Mensch'), h('button.knopf' + (u === false ? '' : '.dunkel'), { onclick: () => setzen(false) }, 'Künstlich')),
            h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf', { disabled: !alle, onclick: async () => { const e = await a.tu('pruefen'); if (e && !e.ok) wackeln(unten); } }, 'Alle sechs prüfen')),
            alle ? null : text('*Erst wenn alle sechs Clips beurteilt sind, startet die Prüfung.*', 'leise')].filter(Boolean)));
        };
        const zeige = () => {
          a.lokal.i = i; const c = CLIPS[i];
          leib.replaceChildren(...[h('div', { style: { position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--akzent-dunkel)' } }, h('div.clipbild', { html: clipBild(c.person).replace('width="800" height="500"', 'width="100%" style="display:block"') }), h('div', { style: { position: 'absolute', right: 0, bottom: 0, width: '108px', borderTop: '2px solid var(--akzent)', borderLeft: '2px solid var(--akzent)', lineHeight: 0 }, html: augeBild(c) })),
            h('div', { style: { display: 'flex', justifyContent: 'space-between', margin: '7px 0 9px' } }, h('b', c.name), h('span.mono', c.zeit.replace('.2026', '.'))),
            teile.includes(0) ? h('div.anzeige', { style: { padding: '8px 10px' } }, h('h4', 'Lidschlag (Sekunden)'), h('div', { html: lidStreifen(c) })) : null,
            teile.includes(1) ? h('div.anzeige', { style: { padding: '8px 10px' } }, h('h4', 'Puls in der Haut: ', h('span', { style: { color: '#4fe3ee' } }, 'Stirn'), ' und ', h('span', { style: { color: '#ffc98a' } }, 'Wange')), h('div', { html: pulsStreifen(c) })) : null].filter(Boolean));
          urteil();
        };
        CLIPS.forEach((_, j) => wahl.append(h('button', { onclick: () => { i = j; zeige(); }, style: { padding: '11px 0 10px' } })));
        el.append(wahl, leib, unten); zeige();
        const n = nurAnteil(api, 'Ein zweites Messgerät zeigt seine Werte auf einem anderen Handy.'); if (n) el.append(n);
        uhrwerk = setInterval(() => {
          const t = (a.jetzt() / 1000) % DAUER;
          leib.querySelector('.lid')?.setAttribute('visibility', lidZu(CLIPS[i], t) ? 'visible' : 'hidden');
          leib.querySelectorAll('.zeiger').forEach((e) => e.setAttribute('transform', `translate(${zeigerX(t)} 0)`));
        }, 60);
        return { neu(b) { a = b; urteil(); }, ende() { clearInterval(uhrwerk); } };
      },
      blick: { kovac: 'Mit jedem Herzschlag wird Haut eine Spur röter. Das Auge sieht das nicht, eine Kamera schon.' },
    },

    pruefblatt: {
      titel: 'Prüfblatt Echo',
      aufbau(el, api) {
        const teile = api.teile(2), p = [];
        if (teile.includes(0)) p.push(h('p', h('b', 'Lidschlag. '), 'Menschen blinzeln unregelmäßig. Echo blinzelt im festen Takt, die Abstände sind immer gleich lang. Der Takt selbst ist von Clip zu Clip verschieden.'), h('p', h('b', 'Augen. '), 'In jedem echten Auge spiegeln sich genau die Lampen, die am Aufnahmetag im Studio standen. Siehe Lampenplan.'));
        if (teile.includes(1)) p.push(h('p', h('b', 'Puls. '), 'Beim Menschen schlägt der Puls an Stirn und Wange gleichzeitig. Bei Echo laufen beide Kurven manchmal langsam auseinander.'), h('p', h('b', 'Urteil. '), 'Echo macht pro Clip meist nur einen Fehler. Einer genügt.'));
        el.append(h('div.papier', h('h4', 'Woran man Echo erkennt'), ...p, h('p', { style: { marginBottom: 0, font: '400 23px/1.2 var(--hand)' } }, 'Nur intern! Kunden bitte nie zeigen.')));
        const n = nurAnteil(api, 'Die andere Hälfte des Blatts hat jemand aus dem Team.'); if (n) el.append(n);
      },
    },

    lampen: {
      titel: 'Lampenplan',
      aufbau(el) {
        const plan = (ring, r) => `<svg viewBox="0 0 280 118" width="100%"><g fill="none" stroke="#14212a" stroke-width="2.5"><circle cx="140" cy="62" r="17"/><path d="M128 100q12-14 24 0" />${ring ? '<circle cx="140" cy="22" r="13" stroke-width="5"/>' : ''}<rect x="42" y="34" width="28" height="28" transform="rotate(-14 56 48)" fill="#14212a22"/>${r ? '<rect x="210" y="34" width="28" height="28" transform="rotate(14 224 48)" fill="#14212a22"/>' : ''}</g><g font-size="12" fill="#14212a" text-anchor="middle"><text x="56" y="84">Softbox</text>${r ? '<text x="224" y="84">Softbox</text>' : ''}${ring ? '<text x="186" y="26">Ringlicht</text>' : ''}<text x="140" y="114">Gesicht</text></g></svg>`;
        el.append(h('div.papier', h('h4', 'Bis 31. Mai 2026'), h('div', { html: plan(false, true) }), h('h4', { style: { borderTop: '1px solid #14212a30', paddingTop: '12px' } }, 'Ab 1. Juni 2026'), h('div', { html: plan(true, false) }), h('p', { style: { marginBottom: 0 } }, 'Alle Angaben so, wie man es im fertigen Bild sieht.')));
      },
    },

    protokoll: {
      titel: 'Scanprotokoll K. Voss',
      aufbau(el) {
        el.append(h('div.papier', h('h4', 'Körperscan, Donnerstag, 18. Juni 2026'), h('table', h('tr', h('td', 'Person'), h('td', 'Konstantin Voss, persönlich anwesend')), h('tr', h('td', 'Beginn'), h('td', '20:25 Uhr')), h('tr', h('td', 'Ende'), h('td', '21:35 Uhr')), h('tr', h('td', 'Fingersensor'), h('td', 'durchgehend, keine Unterbrechung')), h('tr', h('td', 'Anwesend'), h('td', 'Ada Winkler, Jonas Reiter (Aufnahme)'))),
          h('p', { style: { font: '400 26px/1.1 var(--hand)', color: 'var(--blautinte)', margin: '16px 0 0' } }, 'A. Winkler   J. Reiter   K. Voss')), text('*Drei Unterschriften mit Kugelschreiber auf Papier. Linz liegt gut eine Autostunde vom Attersee entfernt.*', 'leise'));
      },
      blick: { brandt: 'Zwei Zeugen, unabhängig voneinander, und ein Sensor am Finger. Damit kann ich arbeiten.' },
    },

    archiv: {
      titel: (z) => (z.archiv ? 'Trainingslauf ECHO-03' : 'Trainingsarchiv'),
      aufbau(el, api) {
        const z = api.z;
        if (!z.archiv) {
          const reihe = (n, akt, f, sp) => h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${sp},1fr)`, gap: '6px', margin: '6px 0 14px' } }, ...n.map((t, i) => h('button.knopf' + (i === akt ? '' : '.dunkel'), { onclick: () => f(i), style: { padding: '12px 0 11px', fontFamily: 'var(--maschine)' } }, t)));
          el.append(text('Zugriff erlaubt. 72 Trainingsläufe sind gespeichert. Welcher soll geöffnet werden?'), h('h3', 'Projekt'), reihe(PROJEKTE, z.projekt, (i) => api.tu('lauf', { projekt: i }), 3),
            h('h3', 'Lauf'), reihe(Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')), z.lauf, (i) => api.tu('lauf', { lauf: i }), 6),
            h('div.reihe', h('button.knopf', { onclick: () => api.tu('archiv') }, `${PROJEKTE[z.projekt]}-${String(z.lauf + 1).padStart(2, '0')} öffnen`)));
          return;
        }
        el.append(mono(h('h4', 'Freigabe'), h('table', h('tr', h('td', 'Quelle'), h('td', 'Klinik Traunblick')), h('tr', h('td', 'Einwilligung'), h('td', { style: { color: 'var(--rot)' } }, 'keine')), h('tr', h('td', 'Freigegeben'), h('td', 'TL-1, Technikleitung')), h('tr', h('td', 'Import über'), h('td', 'Admin-Konto e.demir')))));
        if (z.akte) { el.append(text(`**${AKTE_RICHTIG}** ist Georg Aigner. 214 Sprachproben, 38 Minuten Video, aufgenommen im Krankenbett.`)); return; }
        el.append(text('Die Namen sind verschlüsselt. Wenn ihr *eine* Person sicher wiederfindet, ist die Herkunft bewiesen.'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px', marginTop: '10px' } }, ...AKTEN.map((c) => h('button.knopf.dunkel', { style: { fontFamily: 'var(--maschine)', fontSize: '16px', padding: '13px 0 12px' }, onclick: () => api.tu('akte', { c }) }, c))));
      },
      blick: { haddad: 'Ein Konto sagt nur, wessen Schlüssel benutzt wurde. Nicht, wer ihn in der Hand hatte.' },
    },
  },

  gegenstaende: { lochkarte: { name: 'Lochkarte', text: 'Eine dicke Plastikkarte, sechs mal sechs Felder groß, neun davon ausgestanzt. Eine Ecke ist gekerbt. Auf dem Rand steht: „Kerbe links oben anfangen, dann immer weiter nach rechts drehen.“' } },
  beweise: {
    avatar_technik: { titel: 'Echo, der Avatar', text: 'Echo stellt jeden Menschen samt Stimme live und täuschend echt nach. Von der ganzen Führung liegen fertige Modelle bereit. Ein Video allein beweist nichts mehr.' },
    alibi_voss: { titel: 'Konstantin Voss im Studio', text: 'Er saß am 18. Juni von 20:25 bis 21:35 Uhr leibhaftig im Scanner in Linz. Fingersensor, zwei Zeugen und ein unterschriebenes Protokoll belegen es.' },
    patientendaten: { titel: 'Gestohlene Patientendaten', text: 'Echo wurde ohne Einwilligung mit 41.000 Aufnahmen der Klinik Traunblick trainiert. Freigabe: TL-1, Technikleitung. Import über das Admin-Konto von Elif Demir. Jakob wollte es am 19. Juni öffentlich machen.' },
    aufzeichnung_call: { titel: 'Aufzeichnung des Vorstandscalls', text: 'Der Call vom 18. Juni, 20:45 bis 21:30 Uhr, wurde aufgezeichnet. In Linz steht nur der Dateiname. Das Original liegt im Rechenzentrum.' },
    zugang_rechenzentrum: { titel: 'Rechenzentrum Hallgrub', text: 'Lumens Rechenzentrum liegt in einem alten Salzstollen. Dort lagern die letzte Sicherung und alle Originale. Die Löschung läuft bereits.' },
  },

  raetsel: [
    { id: 'pin', name: 'Die Glaswand', hinweise: ['Jede Seite zeigt nur einen Teil der Striche. Erst zusammen ergeben sie Ziffern, wie auf einem Wecker.', 'Wer hinter dem Glas steht, sieht alles gespiegelt: Das erste Feld ist dort das letzte, und links ist rechts. Zeichnet beide Hälften am besten auf Papier übereinander.', 'Die PIN lautet 69205.'] },
    { id: 'rechte', name: 'Die Zutrittskarte', offen: (z) => z.rechner, hinweise: ['Lest euch alle Regeln vor. Die Kästchen stehen auf jedem Handy an derselben Stelle, einmal mit Nummer und einmal mit Namen.', 'Es ist nach 22 Uhr, damit bleibt nur eine Stammgruppe übrig, die das Studio öffnen kann. Von dort folgt jede weitere Gruppe aus einem Verbot.', 'Auf die Karte gehören Forschung, Vorstand und Sicherheit.'] },
    { id: 'clips', name: 'Mensch oder Echo', offen: (z) => z.studio, hinweise: ['Prüfblatt und Lampenplan sagen, worauf es ankommt. Prüft jeden Clip auf alle drei Merkmale.', 'Achtet auf das Datum: Im Mai standen andere Lampen im Studio. Und messt die Abstände zwischen den Lidschlägen nach.', 'Clip 1 und Clip 3 zeigen Menschen. Alle anderen sind künstlich.'] },
    { id: 'gitter', name: 'Das Notizbuch', offen: (z) => z.lade, hinweise: ['Die Lochkarte ist genauso groß wie das Buchstabenfeld. Nehmt sie in der Tasche in die Hand und öffnet dann das Notizbuch.', 'Beginnt mit der Kerbe links oben, lest zeilenweise die neun sichtbaren Buchstaben, dreht die Karte und lest weiter. Am Ende steht ein Satz.', 'Der Satz lautet: Patientenakten im Training Echo null drei. Öffnet im Trainingsarchiv den Lauf ECHO-03.'] },
    { id: 'akte', name: 'Der verschlüsselte Patient', offen: (z) => z.archiv, hinweise: ['In der Aktenbox im Büro stehen drei Beispiele und ein Brief. Sucht die Regel hinter den Codes.', 'Die Buchstaben am Anfang kommen aus Nachname und Vorname, die erste Zahl entsteht durch Rechnen, die zweite durch Umdrehen.', 'Letzter Buchstabe des Nachnamens, erster des Vornamens, Tag plus Monat, Jahreszahl rückwärts, Station. Für Georg Aigner: RG-32-15-N.'] },
    { id: 'berg', name: 'Der Weg des Lichts', offen: (z) => z.akte, hinweise: ['Aus jeder Antwortzeit lässt sich eine Entfernung berechnen. Drei Entfernungen ergeben drei Kreise.', 'Zieht zuerst 0,30 ms ab. Der Rest ist Hin- und Rückweg, also nur die Hälfte rechnen: 0,1 ms entsprechen dann 10 Kilometern.', 'Linz 82 km, Salzburg 55 km, Graz 142 km. Alle drei Kreise treffen sich bei Hallgrub.'] },
  ],

  // Laufen nur am Fernseher
  aktionen: {
    pin(ctx, { pin }) {
      if (ctx.z.rechner) return { ok: true };
      if (pin !== PIN) { ctx.sage('PIN falsch. Der Rechner sperrt kurz.'); ctx.strafe(20); return { ok: false }; }
      ctx.z.rechner = true; ctx.geloest('pin');
      ctx.melde('Jakobs Rechner ist offen. Er enthält eine leere Zutrittskarte und die Regeln des Hauses.', 'Angemeldet');
      return { ok: true };
    },
    gruppe(ctx, { i }) {
      if (ctx.z.studio || !(i >= 0 && i < 7)) return;
      const g = [...ctx.z.gruppen]; g[i] = g[i] === '1' ? '0' : '1'; ctx.z.gruppen = g.join('');
    },
    karte(ctx) {
      if (ctx.z.studio) return { ok: true };
      if (!ctx.z.rechner) return { ok: false };
      if (ctx.z.gruppen !== KARTE_RICHTIG) { ctx.sage('Der Leser bleibt rot. Mindestens eine Regel ist verletzt.'); ctx.strafe(30); return { ok: false }; }
      ctx.z.studio = true; ctx.geloest('rechte'); ctx.licht({ rgb: [95, 224, 166], hell: 140 });
      ctx.schliesse(true); ctx.film('studio', { aktion: 'insStudio' });
      return { ok: true };
    },
    insStudio(ctx) { if (ctx.z.studio) ctx.szene('studio', false); },
    insBuero(ctx) { ctx.szene('buero', false); },
    urteil(ctx, { i, w }) { if (!ctx.z.video && i >= 0 && i < 6) ctx.z.urteil[i] = !!w; },
    pruefen(ctx) {
      const z = ctx.z;
      if (z.video) return { ok: true };
      if (!CLIPS.every((c, i) => z.urteil[i] === c.echt)) { ctx.sage('Die Prüfung schlägt fehl. Mindestens ein Urteil stimmt nicht.'); ctx.strafe(30); return { ok: false }; }
      z.video = true; ctx.geloest('clips'); ctx.beweis('avatar_technik');
      ctx.schliesse(true); ctx.film('avatar');
      return { ok: true };
    },
    lade(ctx) {
      if (!ctx.z.video) return;
      if (!ctx.z.lade) { ctx.z.lade = true; ctx.nimm('lochkarte'); ctx.beweis('alibi_voss'); ctx.melde('In der Lade liegen ein Scanprotokoll und eine gelochte Karte.', 'Prüfpult'); }
      ctx.oeffne('protokoll');
    },
    lauf(ctx, { projekt, lauf }) {
      if (ctx.z.archiv) return;
      if (projekt >= 0 && projekt < 6) ctx.z.projekt = projekt;
      if (lauf >= 0 && lauf < 12) ctx.z.lauf = lauf;
    },
    archiv(ctx) {
      const z = ctx.z;
      if (z.archiv) return { ok: true };
      if (PROJEKTE[z.projekt] !== 'ECHO' || z.lauf !== 2) { ctx.sage('Der Lauf enthält nur harmlose Testdaten.'); ctx.strafe(20); return { ok: false }; }
      if (!z.lade) { ctx.sage('Der Lauf ist gesperrt, solange die Clip-Prüfung am Pult nicht abgeschlossen und abgeholt ist.'); return { ok: false }; }
      z.archiv = true; ctx.geloest('gitter'); ctx.verbrauche('lochkarte');
      ctx.melde('ECHO-03 öffnet sich. Zwölf Akten, zwölf verschlüsselte Namen.', 'Trainingsarchiv');
      return { ok: true };
    },
    akte(ctx, { c }) {
      const z = ctx.z;
      if (z.akte || !z.archiv) return { ok: z.akte };
      if (c !== AKTE_RICHTIG) { ctx.sage('Diese Akte gehört jemand anderem. Stimme und Alter passen nicht zum Brief.'); ctx.strafe(30); return { ok: false }; }
      z.akte = true; ctx.geloest('akte'); ctx.beweis('patientendaten');
      ctx.schliesse(true); ctx.film('patienten', { aktion: 'zurKarte' });
      return { ok: true };
    },
    zurKarte(ctx) { ctx.szene('buero'); },
    radius(ctx, { i, v }) { if (ctx.z.akte && !ctx.z.berg && i >= 0 && i < 3 && v >= 10 && v <= 200) ctx.z.radien[i] = Math.round(v); },
    berg(ctx, { name }) {
      const z = ctx.z;
      if (z.berg || !z.akte) return { ok: z.berg };
      if (name !== BERG) { ctx.sage('Keine Antwort. Dort steht kein Server.'); ctx.strafe(30); return { ok: false }; }
      z.berg = true; z.radien = [82, 55, 142]; ctx.geloest('berg'); ctx.beweis('aufzeichnung_call'); ctx.beweis('zugang_rechenzentrum'); ctx.blitz([255, 107, 87]);
      ctx.schliesse(true); ctx.film('schluss', { aktion: 'fertig' });
      return { ok: true };
    },
    fertig(ctx) { ctx.abschluss({ titel: 'Das Labor ist durchsucht', text: 'Echo kann jeden Menschen spielen. Einer der drei Namen ist gestrichen, und die Spur führt unter den Berg.', bild: 'studio.jpg' }); },
  },
};

// ---- Jakobs Rechner nach der Anmeldung ----------------------------------------------
function desktop(el, api) {
  let a = api; const teile = api.teile(2);
  const post = h('div.anzeige', h('h4', 'Entwurf, 18. Juni, 19:52, nicht gesendet'), text('Morgen um zehn lege ich offen, womit Echo gelernt hat. Die Investoren werden toben, der Verkauf ist dann wohl vom Tisch.\n\nWer das Training freigegeben hat, weiß seit heute Mittag, dass ich es weiß. Den Beweis habe ich nicht am Rechner notiert, sondern dort, wo ihn kein Programm liest.'));
  const kacheln = h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px', margin: '10px 0' } });
  const knopf = h('button.knopf', { onclick: async () => { const e = await a.tu('karte'); if (e && !e.ok) wackeln(kacheln); } }, 'Karte beschreiben und testen');
  const beide = teile.length > 1;
  const kachel = () => { kacheln.replaceChildren(...GRUPPEN.map((n, i) => h('button.knopf' + (a.z.gruppen[i] === '1' ? '' : '.dunkel'), { onclick: () => a.tu('gruppe', { i }), style: { padding: '13px 4px 12px' } }, beide ? `${i + 1} ${n}` : teile[0] ? n : `Gruppe ${i + 1}`))); knopf.disabled = a.z.studio; if (a.z.studio) knopf.textContent = 'Karte ist gültig'; };
  const regeln = [['Das Studio steht nur den Gruppen 2 und 3 offen.', 'Das Trainingsarchiv verlangt Gruppe 4 oder Gruppe 6.', 'Gruppe 2 verliert um 22 Uhr alle Rechte, ohne Ausnahme.', 'Auf eine Karte passen höchstens drei Gruppen.'],
    ['Nach 22 Uhr öffnet jede Tür nur, wenn auch Nachtdienst oder Sicherheit auf der Karte steht.', 'Forschung und Technik dürfen nie auf derselben Karte stehen.', 'Nachtdienst und Vorstand schließen einander aus.', 'Jede Karte braucht genau eine Stammgruppe: Gast, Vertrieb oder Forschung.']];
  const karte = h('div', text('Stellt eine Karte aus, die **jetzt, kurz vor Mitternacht,** das Studio *und* das Trainingsarchiv öffnet.'), kacheln, h('div.reihe', { style: { marginBottom: '14px' } }, knopf),
    h('div.anzeige', h('h4', 'Zutrittsregeln'), ...teile.flatMap((t) => regeln[t]).map(zeile)), nurAnteil(api, 'Weitere Regeln stehen auf einem anderen Handy.') || '');
  kachel();
  el.append(tabs({ Zutrittskarte: karte, Entwürfe: post }, api.lokal.tab || 0, (i) => { api.lokal.tab = i; }));
  return { neu(b) { a = b; kachel(); } };
}

function landkarte(radien, wahl, aktiv) {
  const s = KREIS;
  return `<svg viewBox="0 0 332 249" width="100%" style="border:1px solid var(--akzent-dunkel);border-radius:6px;background:#07131c;font-family:var(--ui)"><defs><clipPath id="kartenrand"><rect width="332" height="249"/></clipPath></defs><g clip-path="url(#kartenrand)"><g stroke="#23404e" opacity=".5">${[1, 2, 3, 4, 5].map((i) => `<path d="M${i * 40 * s} 0V249"/>`).join('')}${[1, 2, 3, 4].map((i) => `<path d="M0 ${i * 40 * s}H332"/>`).join('')}</g>
<path d="M0 17C55 6 91 44 154 46S249 64 332 42" fill="none" stroke="#2f8fa0" stroke-width="3"/><path d="M25 123C39 91 17 55 50 25M273 235C260 177 310 155 293 105" fill="none" stroke="#2f8fa0" stroke-width="1.6"/><text x="282" y="42" font-size="11" fill="#2f8fa0">Donau</text>
${aktiv ? ORTE.map((o, i) => `<circle cx="${o.x * s}" cy="${o.y * s}" r="${radien[i] * s}" fill="${o.farbe}" fill-opacity=".05" stroke="${o.farbe}" stroke-width="1.8"/>`).join('') : ''}
${STOLLEN.map(([n, x, y]) => `<g data-s="${n}" style="cursor:pointer"><circle cx="${x * s}" cy="${y * s}" r="16" fill="transparent"/><path d="M${x * s} ${y * s - 6}l6 11h-12z" fill="${n === wahl ? '#ff6b57' : '#eaf6f9'}"/><text x="${x * s}" y="${y * s + 16}" text-anchor="middle" font-size="10.5" fill="${n === wahl ? '#ff6b57' : '#8aa4b0'}">${n}</text></g>`).join('')}
${ORTE.map((o) => `<circle cx="${o.x * s}" cy="${o.y * s}" r="5" fill="${o.farbe}"/><text x="${o.x * s}" y="${o.y * s - 9}" text-anchor="middle" font-size="13" font-weight="600" fill="${o.farbe}">${o.name}</text>`).join('')}
<path d="M12 238h${40 * s}" stroke="#eaf6f9" stroke-width="2"/><text x="${12 + 20 * s}" y="233" text-anchor="middle" font-size="11" fill="#eaf6f9">40 km</text></g></svg>`;
}

// ---- Monitorwand am Fernseher ---------------------------------------------------------
const SCHIRM = [[325, 308], [527, 308], [731, 308], [329, 439], [530, 439], [732, 439]], SB = 194, SH = 121;
let kacheln = null;
function ladeKacheln() {
  kacheln = CLIPS.map((c) => [false, true].map((zu) => { const b = new Image(); b.src = 'data:image/svg+xml,' + encodeURIComponent(clipBild(c.person, zu)); const k = document.createElement('canvas'); k.width = SB; k.height = SH; b.onload = () => k.getContext('2d').drawImage(b, 0, 0, SB, SH); return k; }));
}
function maleStudio(g, t, z, info) {
  if (!kacheln) ladeKacheln();
  const s = (info.jetzt / 1000) % DAUER;
  g.textBaseline = 'middle';
  CLIPS.forEach((c, i) => {
    const [x, y] = SCHIRM[i];
    g.globalAlpha = .92; g.drawImage(kacheln[i][lidZu(c, s) ? 1 : 0], x, y); g.globalAlpha = 1;
    g.fillStyle = 'rgba(4,10,16,.78)'; g.fillRect(x, y, 34, 34);
    g.fillStyle = '#eaf6f9'; g.font = '700 26px Grotesk, sans-serif'; g.textAlign = 'center'; g.fillText(i + 1, x + 17, y + 19);
    const u = z.urteil[i];
    if (u !== null) { g.fillStyle = u ? '#5fe0a6' : '#ff6b57'; g.fillRect(x, y + SH - 6, SB, 6); }
  });
  // Leuchten am Serverschrank und Lämpchen an der Lade
  for (let i = 0; i < 14; i++) if (Math.sin(t * (2 + i % 5) + i * 1.7) > .35) { g.fillStyle = i % 4 ? 'rgba(120,240,250,.8)' : 'rgba(255,190,120,.8)'; g.fillRect(1815 + (i * 37) % 60, 400 + i * 29, 7, 4); }
  g.fillStyle = z.video ? '#5fe0a6' : '#ff6b57'; g.fillRect(1026, 855, 12, 7);
}
