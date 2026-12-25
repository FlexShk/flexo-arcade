// SPOILER. Raum 2 „Die Spielhalle Galaxy“ im Fall Neonherz.
import { h, text, walzen, wackeln } from '../../../engine/ui.js';
import { LEITUNGEN, KREISE, stromTest, TAFEL, FAECHER, HEFT, RASTER, BLINKER, TUERCODE, LISTING, CODEWORT, ARCHIV, ARCHIV_LOESUNG, PLATTE } from './daten.js';
import { druckbild, BRIEFBILD, gleich, BRIEF, PROBE, seite, ZEICHENTABELLE } from './drucker.js';
import { neuesSpiel, zug, zeichneSpiel } from './doppelstern.js';

const mono = { fontFamily: 'var(--schirm)' }, abstand = { marginBottom: '12px' };
const papier = (art, s) => h('div.papier' + art, { style: abstand }, text(s));
const leise = (s) => { const el = text(s, 'leise'); el.style.margin = '10px 0'; return el; };
const andere = (api, s) => (api.anzahl > 1 ? leise(`*${s}*`) : null);
const dazu = (el, ...teile) => el.append(...teile.flat().filter(Boolean)); // lässt leere Teile weg
const lesbar = (c, api, titel) => { c.onclick = () => api.lupe(c.toDataURL(), titel); return c; };
const DUNKEL = 'Stockdunkel. Ohne Strom ist hier nichts zu erkennen.';
const imLicht = (nah) => ({ nah: (z) => (z.strom ? nah : null), text: DUNKEL });

// Bildschirm des Doppelstern in der Automaten-Szene
const S = { x: 506, y: 262, b: 908, h: 652 };

export default {
  titel: 'Die Spielhalle Galaxy',
  dauer: 24,
  rueckblick: [
    { titel: 'Was bisher geschah', text: 'Popstar Vicky Neon ist verschwunden, mit ihr das Masterband von „Neonherz“. Eine Kassette fordert zwei Millionen Schilling bis Mitternacht. Im Tonstudio stellt sich heraus: Die Stimme darauf ist aus alten Interviews zusammengeschnitten.' },
    { text: 'Im leeren Bandkarton lag ein Streichholzbrief der Spielhalle Galaxy. Innen, in Vickys Schrift: „Er war hier immer der Erste. Schau auf die Liste.“' },
  ],
  filme: {
    intro: [
      { titel: 'Noch ein Brief', text: 'Samstag, 15. November 1986, kurz vor zehn. Jemand schiebt ein Blatt Endlospapier unter der Studiotür durch. Noch eine Forderung, und diesmal klingt sie ganz anders.' },
      { bild: 'halle_aus.jpg', titel: 'Spielhalle Galaxy', text: 'Viertel nach zehn, Dauerregen. Besitzer Dieter Kranz hat heute früh geschlossen, aber die Hintertür ist offen. Drinnen: kein Licht, kein Ton.' },
      { bild: 'halle_aus.jpg', text: 'Eure Taschenlampe streift Schließfächer, tote Bildschirme und einen offenen Sicherungskasten.' },
    ],
    strom: [{ bild: 'halle.jpg', text: 'Ein Brummen, ein Knistern, dann erwacht die Galaxy. Fünf Automaten melden sich zurück. Der sechste, in der Mitte, bleibt schwarz.' }],
    kranz: [
      { portraet: 'dieter', titel: 'Dieter Kranz', text: '„Was machen Sie an meinem Drucker?“ Kranz steht in der Tür, nass vom Regen. Dann sieht er die beiden Blätter nebeneinander liegen und setzt sich.' },
      { portraet: 'dieter', text: '„Ich hab die Vicky nicht! Ich hab nur im Radio gehört, dass sie nicht aufgetreten ist. Und die Bank … Ich dachte, wenn eh schon jemand zahlt.“' },
      { portraet: 'dieter', text: '„Der Automat in der Mitte? Den hab ich 1983 gesperrt, ich wollte keinen Ärger. Vorgestern war sie selbst da und wollte an die Geldlade. Ich dreh ihn euch auf. Aber den Jeton dafür hat jemand anderer.“' },
    ],
    archiv: [{ bild: 'automat.jpg', text: 'Der Bildschirm flackert, zählt Jahre zurück und bleibt bei 1983 stehen. Diese Liste hat seit dreieinhalb Jahren niemand mehr gesehen.' }],
    lade: [
      { bild: 'automat.jpg', titel: 'Die Geldlade', text: 'Im Bauch des Automaten klackt ein Riegel. Zwischen alten Jetons liegt ein Schlüssel, dabei ein Zettel in Vickys Schrift.' },
      { text: '„Ihr wisst jetzt, wer er war. Das Band lag im Metropol in einem Koffer. Jemand hat es genommen und will es löschen. Hintereingang. Beeilt euch. V.“' },
    ],
  },

  start: () => ({
    leitung: {}, strom: false, raster: {}, faecher: [], tuer: false, rechner: false, dip: [1, 0, 1, 0, 1, 0, 0, 1], druck: null, kranz: false,
    jeton: false, spiel: null, gewonnen: false, archiv: false, markiert: [], fertig: false,
  }),
  // Die zweite Forderung haben die Ermittler von Anfang an dabei
  takt(ctx) { if (!ctx.z.brief) { ctx.z.brief = true; ctx.nimm('brief'); } },

  startszene: 'halle',
  szenen: {
    halle: {
      name: 'Spielsaal', bild: (z) => (z.strom ? 'halle.jpg' : 'halle_aus.jpg'), licht: { rgb: [255, 40, 140], hell: 110 },
      ebenen: [
        { bild: 'fach_offen.webp', x: 200, y: 460, b: 200, h: 500, wenn: (z) => z.strom && z.faecher.includes(15) },
        { bild: 'tuer_offen.webp', x: 1470, y: 440, b: 250, h: 640, wenn: (z) => z.strom && z.tuer },
        { bild: 'doppelstern_an.webp', x: 820, y: 470, b: 280, h: 610, wenn: (z) => z.strom && z.kranz },
      ],
      stellen: [
        { id: 'kasten', name: 'Sicherungskasten', x: 172, y: 340, b: 120, h: 130, nah: 'kasten' },
        { id: 'faecher', name: 'Schließfächer', x: 78, y: 500, b: 250, h: 310, ...imLicht('faecher') },
        { id: 'stern', name: 'Sternenfall', x: 385, y: 505, b: 125, h: 305, text: (z) => (z.strom ? 'Sternenfall. Außerirdische in Reih und Glied. Im Leerlauf blinkt der Leuchtkopf vor sich hin.' : DUNKEL) },
        { id: 'grotte', name: 'Grottenkönig', x: 532, y: 505, b: 125, h: 305, text: (z) => (z.strom ? 'Grottenkönig. Graben, bis die Decke kommt. Im Leerlauf blinkt der Leuchtkopf.' : DUNKEL) },
        { id: 'turbo', name: 'Turbo Pilot', x: 679, y: 505, b: 125, h: 305, text: (z) => (z.strom ? 'Turbo Pilot. Das Lenkrad fehlt, der Hebel klebt. Im Leerlauf blinkt der Leuchtkopf.' : DUNKEL) },
        { id: 'doppel', name: 'Doppelstern', x: 868, y: 505, b: 186, h: 330, ...imLicht('doppel') },
        { id: 'block', name: 'Blockade', x: 1118, y: 505, b: 125, h: 305, text: (z) => (z.strom ? 'Blockade. Steine stapeln bis zum Umfallen. Der Leuchtkopf blinkt etwas unruhig.' : DUNKEL) },
        { id: 'mond', name: 'Mondfalle', x: 1265, y: 505, b: 125, h: 305, text: (z) => (z.strom ? 'Mondfalle. Sanft landen oder gar nicht. Im Leerlauf blinkt der Leuchtkopf.' : DUNKEL) },
        { id: 'tafel', name: 'Bestenliste', x: 765, y: 385, b: 390, h: 118, ...imLicht('tafel') },
        { id: 'wechsler', name: 'Jetonwechsler', x: 1405, y: 505, b: 110, h: 305, ...imLicht('wechsler') },
        { id: 'tuer', name: 'Tür „Privat“', x: 1520, y: 490, b: 190, h: 320, wenn: (z) => !z.tuer, ...imLicht('tuer') },
        { id: 'durchgang', name: 'Hinterzimmer', x: 1520, y: 490, b: 190, h: 320, wenn: (z) => z.tuer, tu: 'hinein' },
        { id: 'juke', name: 'Musikbox', x: 1750, y: 540, b: 155, h: 265, ...imLicht('juke') },
        { id: 'plakat', name: 'Plakat', x: 1705, y: 310, b: 115, h: 170, text: (z) => (z.strom ? 'Vicky Neon, die Tournee 86. Jemand hat mit Lippenstift ein Herz auf das Glas gemalt.' : DUNKEL) },
      ],
      zeichne(g, t, z) {
        if (!z.strom) return;
        for (const b of BLINKER) {
          const takt = .9, runde = b.n * takt + 2.8, p = t % runde, an = p < b.n * takt && p % takt < .42;
          if (an) {
            g.globalCompositeOperation = 'lighter';
            const v = g.createRadialGradient(b.x, 538, 10, b.x, 538, 130); v.addColorStop(0, `rgba(${b.farbe},.75)`); v.addColorStop(1, `rgba(${b.farbe},0)`);
            g.fillStyle = v; g.fillRect(b.x - 130, 408, 260, 260); g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(b.x - 56, 521, 112, 35);
            g.globalCompositeOperation = 'source-over';
          } else { g.fillStyle = 'rgba(8,4,16,.66)'; g.fillRect(b.x - 57, 520, 114, 37); }
        }
      },
    },

    hinter: {
      name: 'Hinterzimmer', bild: 'hinter.jpg', offen: (z) => z.tuer, licht: { rgb: [25, 200, 200], hell: 80 },
      effekte: [{ art: 'staub', x: 330, y: 520, b: 420, h: 330, menge: 26 }],
      stellen: [
        { id: 'rechner', name: 'Heimcomputer', x: 750, y: 585, b: 262, h: 300, nah: 'rechner' },
        { id: 'listing', name: 'Programmausdruck', x: 525, y: 250, b: 235, h: 250, nah: 'listing' },
        { id: 'zeitung', name: 'Zeitungsausschnitt', x: 795, y: 255, b: 180, h: 205, nah: 'zeitung' },
        { id: 'mahnung', name: 'Mahnung', x: 985, y: 285, b: 155, h: 200, nah: 'mahnung' },
        { id: 'drucker', name: 'Nadeldrucker', x: 1135, y: 540, b: 285, h: 320, nah: 'drucker' },
        { id: 'handbuch', name: 'BASIC-Handbuch', x: 1530, y: 795, b: 150, h: 85, nah: 'handbuch' },
        { id: 'druckerbuch', name: 'Druckerheft', x: 1420, y: 800, b: 105, h: 90, nah: 'druckerbuch' },
        { id: 'fenster', name: 'Fenster', x: 95, y: 195, b: 325, h: 380, text: 'Regen, Neonlicht, eine leere Gasse. Im Wagen gegenüber sitzt niemand.' },
        { id: 'regal', name: 'Regal', x: 1330, y: 380, b: 410, h: 145, text: 'Ordner für das Finanzamt, alle leer. Sehr ordentlich leer.' },
        { id: 'lade', name: 'Schreibtischlade', x: 270, y: 890, b: 230, h: 180, text: 'Büroklammern, Farbbänder, zwei Dutzend Mahnungen. Alles ungeöffnet.' },
      ],
      zeichne(g, t) {
        // Regen am Fenster, blinkender Cursor
        g.strokeStyle = 'rgba(190,200,255,.35)'; g.lineWidth = 2; g.beginPath();
        for (let i = 0; i < 26; i++) { const x = 122 + (i * 97) % 285, y = 205 + (t * (260 + i * 13) + i * 71) % 330; if (Math.abs(x - 262) > 14) { g.moveTo(x, y); g.lineTo(x - 2, y + 22); } }
        g.stroke();
      },
    },

    automat: {
      name: 'Doppelstern', bild: 'automat.jpg', offen: (z) => z.jeton, licht: { rgb: [255, 40, 140], hell: 130 },
      stellen: [{ id: 'schirm', name: 'Bildschirm', x: 440, y: 230, b: 1040, h: 830, nah: 'steuerung' }],
      zeichne(g, t, z) {
        g.save(); g.beginPath(); g.rect(S.x, S.y, S.b, S.h); g.clip();
        if (z.archiv) malArchiv(g, z);
        else if (z.gewonnen) {
          g.textAlign = 'center'; g.fillStyle = '#ffb13b'; g.font = '92px "NH Schirm", monospace'; g.fillText('DER EWIGE ERSTE', 960, 400);
          g.fillStyle = '#f4ecff'; g.font = '50px "NH Schirm", monospace'; g.fillText('DAS ARCHIV ÖFFNET NUR SEIN KÜRZEL', 960, 500); g.fillText('VORNAME, DREI BUCHSTABEN', 960, 560);
          g.fillStyle = '#19e0d0'; g.font = '150px "NH Schirm", monospace'; g.fillText(Math.sin(t * 5) > 0 ? '_ _ _' : '     ', 960, 750);
        } else if (z.spiel) zeichneSpiel(g, S.x + 6, S.y + 6, S.b - 12, S.h - 12, z.spiel, t);
        g.restore();
      },
    },
  },

  nahansichten: {
    brief: {
      titel: 'Die zweite Forderung',
      aufbau(el, api) { dazu(el, lesbar(seite(BRIEF, BRIEFBILD, 170), api, 'Zweite Forderung'), leise('*Endlospapier, Nadeldrucker, ein paar Zeichen sind verrutscht. Keine Kassette, kein Wort vom Masterband. Antippen zum Vergrößern.*')); el.firstChild.style.marginBottom = '12px'; },
      blick: { haas: 'Der Drucker war falsch eingestellt. Und eine Nadel ist hin, seht euch die helle Linie an.', bellini: 'Die einen wollen zwei Millionen bis Mitternacht, die anderen eine halbe am Sonntag. Das passt nicht zusammen.' },
    },

    kasten: {
      titel: 'Sicherungskasten',
      aufbau(el, api) {
        if (api.z.strom) { dazu(el, text('Alle drei Leitungen sind ausgelastet, aber sie halten.')); return; }
        const teil = api.teile(2), zeilen = h('div');
        const malen = (a) => zeilen.replaceChildren(...KREISE.map((k, i) => {
          const l = a.z.leitung[k.id], [n, f] = l == null ? ['aus', '#6b6286'] : LEITUNGEN[l];
          return h('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', padding: '2px 0', borderBottom: '1px solid #ffffff14' } },
            h('span', { style: { flex: 1 } }, k.name), h('span', { style: { ...mono, fontSize: '24px', width: '52px', color: 'var(--bernstein)' } }, teil.includes(i < 4 ? 0 : 1) ? k.a + ' A' : '? A'),
            h('button.klein', { style: { width: '78px', color: f, borderColor: f }, onclick: () => api.tu('leitung', { id: k.id }) }, n));
        }));
        malen(api);
        dazu(el, text('Drei Leitungen, jede hält genau **10 Ampere**. Alle sieben Stromkreise müssen laufen.'), h('div', { style: { height: '8px' } }), zeilen,
          h('div.reihe', { style: { margin: '12px 0' } }, h('button.knopf', { onclick: async (e) => { const b = e.currentTarget, r = await api.tu('haupt'); if (r && !r.ok) wackeln(b); } }, 'Hauptschalter umlegen')),
          teil.includes(0) ? papier('.hand', 'Rote Leitung ist alt. Da dürfen keine Automaten dran! Und das Hinterzimmer nie auf Blau.') : null,
          teil.includes(1) ? papier('.hand', 'Lüftung und Leuchtschrift vertragen sich nicht auf derselben Leitung.') : null,
          andere(api, 'Einen Teil der Schilder seht ihr nur auf dem anderen Handy.'));
        return { neu: (a) => { if (a.z.strom) { el.replaceChildren(text('Die Leitungen halten. Es wird Licht.')); } else malen(a); } };
      },
      blick: { haas: 'Zusammen sind das 30 Ampere. Jede Leitung muss also ganz voll sein.' },
    },

    tafel: {
      titel: 'Bestenliste 1986',
      aufbau(el) {
        dazu(el, ...TAFEL.map(([n, f, l]) => h('div', { style: { border: `1px solid ${f}`, borderRadius: '6px', padding: '6px 10px', marginBottom: '8px' } }, h('b', { style: { color: f } }, n),
          h('div', { style: { ...mono, fontSize: '21px', lineHeight: 1.1, display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '22px' } }, l.map(([k, p], i) => h('span', { style: { display: 'flex', justifyContent: 'space-between' } }, h('span', `${i + 1} ${k}`), h('span', p)))))));
      },
      blick: { lang: 'Die Tafel zeigt nur heuer. Wer früher der Erste war, steht hier nicht.' },
    },

    faecher: {
      titel: 'Schließfächer',
      aufbau(el, api) {
        const L = api.lokal; L.nr ??= 0;
        const nrn = Object.keys(FAECHER).map(Number), reihe = h('div.reihe', { style: { gap: '6px', flexWrap: 'nowrap', marginBottom: '12px' } }), unten = h('div');
        const wahl = () => {
          const offen = api.z.faecher;
          reihe.replaceChildren(...nrn.map((n) => h('button.klein', { style: { flex: 1, height: '76px', fontSize: '20px', background: n === L.nr ? 'var(--akzent)' : '', color: n === L.nr ? '#fff' : '', opacity: offen.includes(n) ? .6 : 1 }, onclick: () => { L.nr = n; wahl(); } }, offen.includes(n) ? `${n} ✓` : n)));
          if (!L.nr) unten.replaceChildren(text('Fünf Fächer, fünf Stammkunden. Tippt ein Fach an.'));
          else if (offen.includes(L.nr)) unten.replaceChildren(L.nr === 15 ? h('button.knopf', { onclick: () => api.oeffne('fach15') }, 'Inhalt ansehen') : text(FAECHER[L.nr].text));
          else {
            const w = walzen({ stellen: 4, start: L.w, beiAenderung: (_, i) => { L.w = i; } });
            unten.replaceChildren(w, h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf', { onclick: async () => { const r = await api.tu('fach', { nr: L.nr, code: w.wert }); if (r && !r.ok) w.wackeln(); } }, `Fach ${L.nr} öffnen`)));
          }
        };
        wahl();
        dazu(el, reihe, unten, h('div', { style: { height: '14px' } }), h('div.papier', h('h4', 'Fächer nur für Stammkunden!'), text('Euer Code sind die **letzten vier Ziffern** eurer Bestmarke 1986 auf eurem **Stammautomaten**. Merkt’s euch, ich sag’s nicht noch einmal. *D. Kranz*')),
          h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf.dunkel', { onclick: () => api.oeffne('heft') }, 'Stammkundenheft')));
        let alt = JSON.stringify(api.z.faecher);
        return { neu(a) { api = a; const n = JSON.stringify(a.z.faecher); if (n !== alt) { alt = n; wahl(); } } };
      },
    },
    heft: {
      titel: 'Stammkundenheft',
      aufbau(el, api) {
        const gitter = h('div', { style: { display: 'grid', gridTemplateColumns: '34px repeat(3, 1fr)', gap: '4px', alignItems: 'center' } });
        const malen = (a) => gitter.replaceChildren(...['Fach', 'Kürzel', 'Beruf', 'Automat'].map((x) => h('small', x)), ...Object.keys(FAECHER).flatMap((n) => [h('b', n), ...Object.entries(RASTER).map(([k, l]) =>
          h('button.klein', { style: { fontSize: '13px', padding: '9px 1px 8px', width: '100%' }, onclick: () => api.tu('raster', { id: n + k }) }, l[a.z.raster[n + k] || 0]))]));
        malen(api);
        dazu(el, ...api.teile(2).map((i) => h('div.papier.karteikarte', { style: abstand }, h('b', i ? 'Rechte Seite' : 'Linke Seite'), HEFT[i].map((s) => text('• ' + s)))),
          andere(api, 'Die andere Seite des Hefts liegt beim anderen Handy.'),
          h('h3', 'Eure Notizen'), leise('Gemeinsame Tabelle, antippen zum Ändern.'), gitter,
          h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf.dunkel', { onclick: () => api.oeffne('faecher') }, 'Zu den Fächern')));
        return { neu: malen };
      },
      blick: { bellini: 'Fünf Stammkunden, und nur einer verdient sein Geld mit Ton. Den will ich sehen.', novak: 'Kranz notiert keine Namen. Die Berufe reichen aber.' },
    },
    fach15: {
      titel: 'Fach 15',
      aufbau(el) {
        dazu(el, h('div.papier.maschine', { style: abstand }, h('b', 'SCHNITTLISTE  T. Reiter'), h('div', { html: ['Stück 1 &nbsp;Interview 84, Band 3', 'Stück 2 &nbsp;Interview 85, Band 1', 'Stück 3 &nbsp;Interview 84, Band 7', 'Stück 4 &nbsp;Radio 85, Band 2', 'Stück 5 &nbsp;Interview 86, Band 4', 'Stück 6 &nbsp;Radio 86, Band 9'].join('<br>') }), h('div', { style: { marginTop: '8px' } }, 'Auf Kassette überspielt, Do 13.11.')),
          papier('.hand', 'Tom, du schneidest nur, mehr nicht. Keinem ein Wort, und keine Kopie geht aus dem Haus. Den Rest mache ich. V.'),
          text('Dazu eine Rasierklinge, Klebeband, sechs Bandreste und ein schwerer Jeton mit zwei Sternen.'));
      },
      blick: { lang: 'Das V. ist Vickys Unterschrift. Die habe ich auf drei Autogrammkarten.' },
    },

    wechsler: {
      titel: 'Jetonwechsler',
      aufbau(el) {
        const f = [['türkis', '#19e0d0'], ['gelb', '#ffc21f'], ['magenta', '#ff2e88'], ['grün', '#4de04a']];
        dazu(el, h('div', { style: { width: '150px', margin: '0 auto 12px', padding: '14px', background: '#07040e', border: '3px solid #a8641c', borderRadius: '10px' } },
          f.flatMap(([n, c]) => [0, 1, 2].map((i) => h('div', { style: { height: '20px', marginBottom: '2px', borderRadius: '5px', background: `linear-gradient(90deg, #0005, ${c} 30%, ${c} 70%, #0005)`, color: '#14091f', font: '600 13px/20px var(--ui)', textAlign: 'center' } }, i === 1 ? n : '')))),
        text('Hinter dem Glas steht eine einzige Säule Jetons, immer drei von einer Farbe. Der unterste fällt zuerst.'));
      },
    },
    tuer: {
      titel: 'Tür „Privat“',
      aufbau(el, api) {
        const w = walzen({ stellen: 4, start: api.lokal.w, beiAenderung: (_, i) => { api.lokal.w = i; } });
        dazu(el, w, h('div.reihe', { style: { margin: '12px 0' } }, h('button.knopf', { onclick: async () => { const r = await api.tu('tuer', { code: w.wert }); if (r && !r.ok) w.wackeln(); } }, 'Code eingeben')),
          ...api.teile(2).map((i) => papier('.hand', ['Neuer Türcode, damit ich ihn nicht wieder vergesse: Zähl, wie oft jeder Automat im Leerlauf blinkt. Reihenfolge wie die Jetons im Wechsler, von unten.', 'Blockade spinnt seit Montag und blinkt immer einmal zu oft. Beim Code nicht mitzählen! Lila hat keinen Jeton, also egal.'][i])),
          andere(api, 'Am Türstock klebt noch ein Zettel, den liest das andere Handy.'), leise('Die Automaten seht ihr am Fernseher.'));
        return { neu() {} };
      },
    },
    juke: {
      titel: 'Musikbox',
      aufbau(el) {
        dazu(el, h('div.papier', h('h4', 'Vicky Neon: „Neonherz“'), h('div', { style: { fontSize: '15px' } }, 'Langspielplatte, Frühjahr 1986'), h('ol', { style: { margin: '10px 0', paddingLeft: '24px' } }, PLATTE.map((x) => h('li', x))),
          h('b', 'Musik und Text: H. Brunner')), leise('*Die Hülle klemmt hinter dem Glas. Acht Lieder, ein Name.*'));
      },
      blick: { lang: 'Von Brunner kam vorher nur Kaugummipop. Und dann auf einmal solche Texte?' },
    },
    doppel: {
      titel: 'Doppelstern',
      aufbau(el, api) {
        if (!api.z.kranz) { dazu(el, papier('.hand', 'AUSSER BETRIEB seit März 83. Finger weg! D. K.'), text('Der größte Automat der Halle, für zwei Spieler. Das Kabel steckt, aber Kranz hat ihn gesperrt. Neben dem Münzschlitz ist ein Doppelstern eingeprägt.')); return; }
        dazu(el, text('Die Bildröhre glüht. Im Münzschlitz passt nur ein Jeton mit zwei Sternen.'), h('div.reihe', { style: { marginTop: '14px' } },
          api.z.jeton ? h('button.knopf', { onclick: () => api.tu('spielen') }, 'An die Hebel') : api.hat('jeton') ? h('button.knopf', { onclick: () => api.tu('einwerfen') }, 'Jeton einwerfen') : text('*So einen Jeton habt ihr noch nicht. Kranz sagt, den hat jemand anderer.*')));
      },
    },

    // ---- Hinterzimmer ----
    rechner: {
      titel: 'Videon 64',
      aufbau(el, api) {
        if (api.z.rechner) {
          dazu(el, h('div.schirm.tuerkis', { style: { fontSize: '19px' } }, h('div', { style: { whiteSpace: 'pre-wrap' } }, 'KASSABUCH 86\n\nBANK, FÄLLIG 30.11.   480.000 S\nMIETE, OFFEN           38.000 S\nKASSA                   1.140 S\n\nDRUCKPROTOKOLL\nSA 15.11. 19:52  BRIEF   1 SEITE\nSA 15.11. 19:58  BRIEF   GELÖSCHT\n\nSPERREN\nAUTOMAT 6 DOPPELSTERN\nSEIT 12.03.83, NUR DURCH D.K.')),
            text('Um 19:52 wurde ein Brief gedruckt und gleich danach gelöscht. Die Einstellungen am Drucker sind seither verstellt.'));
          return;
        }
        const L = api.lokal; L.w ??= '';
        const anz = h('div.schirm.tuerkis', { style: { fontSize: '22px', marginBottom: '12px', whiteSpace: 'pre-wrap' } });
        const malen = () => { anz.textContent = `**** VIDEON 64 BASIC ****\n\nLADE "KASSABUCH 86" ... OK\nSTARTE\n\nCODEWORT? ${L.w}█${L.f ? '\n\nFALSCH' : ''}`; };
        const taste = (c) => { L.f = false; if (c === '⌫') L.w = L.w.slice(0, -1); else if (L.w.length < 10) L.w += c; malen(); };
        malen();
        dazu(el, anz, ...['QWERTZUIOP', 'ASDFGHJKL', 'YXCVBNM⌫'].map((r) => h('div', { style: { display: 'flex', gap: '3px', justifyContent: 'center', marginBottom: '5px' } }, [...r].map((c) => h('button', { style: { flex: '0 1 31px', height: '44px', padding: 0, border: '1px solid #6b5f50', borderBottomWidth: '4px', borderRadius: '5px', background: '#4a4038', color: '#fff', font: '600 17px var(--ui)' }, onclick: () => taste(c) }, c)))),
          h('div.reihe', { style: { marginTop: '8px' } }, h('button.knopf', { onclick: async () => { const r = await api.tu('codewort', { wort: L.w }); if (r && !r.ok) { L.f = true; L.w = ''; malen(); wackeln(anz); } } }, 'RETURN')));
        return { neu(a) { if (a.z.rechner) { el.replaceChildren(); api.schliesse(); } } };
      },
      blick: { haas: 'Der prüft das Wort Buchstabe für Buchstabe. Wer das Programm lesen kann, braucht das Wort nicht zu kennen.' },
    },
    listing: {
      titel: 'Programmausdruck',
      aufbau(el, api) {
        const teil = api.teile(2);
        dazu(el, h('div.papier.endlos', { style: { ...abstand, fontSize: '19px', lineHeight: '22px', padding: '11px 28px', whiteSpace: 'pre' } }, LISTING.map((z, i) => h('div', { style: { height: '22px' } }, teil.includes(i % 2) ? z : z.split(' ')[0] + ' ▒▒▒▒▒▒▒▒▒▒'))),
          andere(api, 'Das Farbband war fast leer, jede zweite Zeile ist auf diesem Handy unlesbar. Lest euch die Zeilen der Reihe nach vor.'), leise('Oben steht mit Kugelschreiber: „Codewort nur Großbuchstaben“.'));
      },
    },
    handbuch: {
      titel: 'BASIC für Einsteiger',
      aufbau(el) {
        dazu(el, h('div.papier', { style: { fontSize: '15.5px' } }, text(`Ein Programm läuft Zeile für Zeile, von der kleinsten Nummer zur größten.
**A=A+1** nimmt den alten Wert, zählt 1 dazu und merkt sich das Ergebnis.

**FOR I=1 TO 4 … NEXT I** wiederholt alles dazwischen, erst mit I=1, dann mit I=2 und so weiter.

**DATA 5,8,2** ist ein Vorrat an Zahlen. Jedes **READ D** holt die nächste davon.

**LEN(C$)** ist die Länge eines Wortes.
**MID$(C$,I,1)** ist sein I-ter Buchstabe.
**ASC("A")** ist 65, ASC("B") ist 66, ASC("Z") ist 90.

**IF … THEN 200** springt nur dann zu Zeile 200, wenn die Bedingung stimmt. Das Zeichen **<>** heißt „ist ungleich“.`)),
        h('div', { style: { ...mono, fontSize: '20px', lineHeight: 1.15, display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginTop: '12px', color: 'var(--tuerkis)' } }, Array.from({ length: 26 }, (_, i) => h('span', String.fromCharCode(65 + i) + ' ' + (i + 1)))),
        leise('Hinten eingeklebt: das Alphabet mit Nummern.'));
      },
    },
    zeitung: {
      titel: 'Zeitungsausschnitt',
      aufbau(el) {
        dazu(el, h('div.papier.zeitung', h('h4', 'Brand im Studio Nord'), text('Wien, 13. März 1983. In der Nacht auf Samstag brach gegen halb zwei Uhr früh im Tonstudio Studio Nord ein Feuer aus. Der Songschreiber Jonas Falk (27) kam ums Leben. Die Behörden gehen von einem defekten Heizstrahler aus.')),
          papier('.hand', 'Am Abend war er noch bei mir am Doppelstern! Ich sag nichts. Automat gesperrt, basta.'));
      },
      blick: { novak: 'Kranz hat etwas gewusst und dreieinhalb Jahre lang den Mund gehalten.' },
    },
    mahnung: { titel: 'Letzte Mahnung', text: 'Bankhaus Wieden, 3. November 1986.\n\nSehr geehrter Herr Kranz, Ihr Kredit über **480.000 Schilling** ist am 30. November zur Gänze fällig. Weitere Stundungen sind ausgeschlossen.' },
    druckerbuch: {
      titel: 'Druckerheft ND-80',
      aufbau(el, api) {
        const teil = api.teile(2);
        if (teil.includes(0)) {
          dazu(el, h('div.papier', { style: { ...abstand, fontSize: '15.5px' } }, text(`**Seite 3: Zeichensatz (S1, S2)**
beide AUS: USA
nur S1 EIN: Deutschland
nur S2 EIN: Frankreich
beide EIN: England

Derselbe Text sieht je nach Land anders aus:`),
          h('table', { style: { ...mono, fontSize: '19px', marginTop: '6px' } }, ZEICHENTABELLE.map((z) => h('tr', z.map((c) => h('td', { style: { padding: '2px 3px' } }, c))))), h('div', { style: { height: '8px' } }), text('**S3**: EIN druckt die Null mit Schrägstrich.')));
        }
        if (teil.includes(1)) {
          dazu(el, h('div.papier', { style: { ...abstand, fontSize: '15.5px' } }, text(`**Seite 4: Schriftbreite (S4, S5)**
beide AUS: Pica, 10 Zeichen je Zoll
nur S4 EIN: Elite, 12 Zeichen
nur S5 EIN: Schmal, 17 Zeichen
beide EIN: Breit, 5 Zeichen

**S6**: EIN druckt fett.
**S7**: EIN druckt 8 Zeilen je Zoll, AUS 6 Zeilen.
Von Loch zu Loch am Papierrand ist es ein halber Zoll.

**S8**: Steht er auf EIN, arbeiten S3, S6 und S7 *verkehrt herum*.`)));
        }
        const a = andere(api, 'Die andere Seite des Hefts hat das andere Handy.'); if (a) dazu(el, a);
      },
    },
    drucker: {
      titel: 'Nadeldrucker ND-80',
      aufbau(el, api) {
        const L = api.lokal, schalter = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: '4px', background: '#a3122f', padding: '10px 8px 6px', borderRadius: '6px', marginBottom: '10px' } }), blatt = h('div'), knoepfe = h('div.reihe', { style: { margin: '10px 0' } });
        const malen = () => {
          const z = api.z;
          schalter.replaceChildren(...z.dip.map((v, i) => h('button', { style: { height: '66px', padding: 0, border: 0, borderRadius: '3px', background: '#2a0610', position: 'relative' }, ariaLabel: `S${i + 1} ${v ? 'ein' : 'aus'}`, onclick: () => (i === 7 ? api.sage('S8 ist mit Klebstoff auf EIN fixiert.') : api.tu('dip', { i })) },
            h('i', { style: { position: 'absolute', left: '4px', right: '4px', height: '28px', top: v ? '4px' : '34px', background: i === 7 ? '#9a8f86' : '#fff', borderRadius: '2px' } }))), ...z.dip.map((v, i) => h('div', { style: { textAlign: 'center', font: '600 12px/1.2 var(--ui)', color: '#fff' } }, `S${i + 1}`, h('br'), v ? 'EIN' : 'AUS')));
          blatt.replaceChildren(z.druck ? lesbar(seite(PROBE, druckbild(z.druck), 82), api, 'Probedruck') : leise('*Noch kein Probedruck.*'), L.brief ? h('div', { style: { marginTop: '10px' } }, lesbar(seite(BRIEF, BRIEFBILD, 170), api, 'Zweite Forderung')) : '');
          knoepfe.replaceChildren(h('button.knopf.dunkel', { onclick: () => api.tu('druck') }, 'Probedruck'), h('button.knopf.dunkel', { onclick: () => { L.brief = !L.brief; malen(); } }, L.brief ? 'Brief weglegen' : 'Brief danebenlegen'),
            z.druck && !z.kranz ? h('button.knopf', { onclick: async () => { const r = await api.tu('vergleich'); if (r && !r.ok) wackeln(blatt); } }, 'Das Druckbild ist gleich') : '');
        };
        dazu(el, leise('Acht kleine Schalter an der Rückseite. Jemand hat sie hastig verstellt.'), schalter, blatt, knoepfe); malen();
        let alt = JSON.stringify([api.z.dip, api.z.druck, api.z.kranz]);
        return { neu(a) { api = a; const n = JSON.stringify([a.z.dip, a.z.druck, a.z.kranz]); if (n !== alt) { alt = n; malen(); } } };
      },
      blick: { haas: 'Eine Nadel im Druckkopf ist tot. Das ist wie ein Fingerabdruck.' },
    },

    // ---- Automat ----
    steuerung: {
      titel: 'Doppelstern',
      aufbau(el, api) {
        let art = '';
        const g = h('canvas', { width: 996, height: 612, style: { width: '332px', height: '204px', display: 'block', background: '#050811', borderRadius: '10px', marginBottom: '12px' } }), unten = h('div');
        const bild = (z) => { const c = g.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 996, 612); if (z.spiel) zeichneSpiel(c, 6, 6, 984, 600, z.spiel, api.jetzt() / 1000 % 1000); };
        const hebel = (r, zeichen) => h('button.knopf' + (r === 'h' || r === 'r' ? '' : '.dunkel'), { style: { width: '104px', height: '74px', fontSize: '30px', touchAction: 'manipulation' }, ariaLabel: r, onclick: () => api.tu('zug', { r }) }, zeichen);
        const malen = (a) => {
          const z = a.z, neu = z.archiv ? 'archiv' : z.gewonnen ? 'name' : 'spiel' + a.teile(2) + (z.spiel?.ende || '');
          if (neu.startsWith('spiel')) bild(z);
          if (neu === art) { if (art === 'archiv') archivListe(unten, a); return; }
          art = neu;
          if (art === 'archiv') { g.remove(); archivListe(unten, a); return; }
          if (art === 'name') {
            g.remove();
            const w = walzen({ stellen: 3, zeichen: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', start: a.lokal.n, beiAenderung: (_, i) => { a.lokal.n = i; } });
            unten.replaceChildren(h('div.schirm.bernstein', { style: { ...abstand, textAlign: 'center', fontSize: '22px' } }, 'DER EWIGE ERSTE', h('br'), 'KÜRZEL: VORNAME, DREI BUCHSTABEN'), w, h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf', { onclick: async () => { const r = await a.tu('name', { wert: w.wert }); if (r && !r.ok) w.wackeln(); } }, 'Eintragen')));
            return;
          }
          const e = z.spiel?.ende, t = a.teile(2);
          unten.replaceChildren(e ? h('div.reihe', h('button.knopf', { onclick: () => a.tu('weiter') }, e === 'level' ? 'Nächste Welt' : 'Noch einmal')) : h('div', { style: { display: 'grid', gap: '10px', justifyItems: 'center' } },
            t.includes(1) ? hebel('o', '▲') : null, t.includes(0) ? h('div.reihe', { style: { gap: t.includes(1) ? '30px' : '20px' } }, hebel('h', '◀'), hebel('r', '▶')) : null, t.includes(1) ? hebel('u', '▼') : null),
            leise(`Beide Schiffe müssen **gleichzeitig** auf ihrem gelben Feld stehen. Jeder Zug bewegt beide, das türkise fliegt waagrecht verkehrt. ${a.anzahl > 1 ? 'Einer von euch steuert waagrecht, einer senkrecht.' : ''}`),
            !e ? h('div.reihe', h('button.klein', { onclick: () => a.tu('neustart') }, 'Welt neu starten')) : '');
        };
        dazu(el, g, unten); malen(api);
        const uhr = setInterval(() => { if (art.startsWith('spiel')) bild(api.z); }, 120);
        return { neu(a) { api = a; malen(a); }, ende() { clearInterval(uhr); } };
      },
      blick: { haas: 'Eine Wand auf einer Seite hält dort das Schiff fest, das andere fliegt weiter. Nur so bringt ihr sie zueinander.' },
    },
  },

  gegenstaende: {
    brief: { name: 'Zweite Forderung', text: 'Endlospapier, 500.000 Schilling', nah: 'brief' },
    jeton: { name: 'Jeton mit zwei Sternen', text: 'Schwerer als die anderen. Passt sicher nicht in jeden Automaten.' },
  },
  beweise: {
    tom_helfer: { titel: 'Schnittliste im Schließfach', text: 'Tom Reiters Schließfach: Schnittliste für sechs Interviewstücke, Rasierklinge, Bandreste. Dazu ein Zettel von Vicky: Er soll nur schneiden, niemandem etwas sagen und keine Kopie aus dem Haus geben.' },
    zweite_forderung_dieter: { titel: 'Die zweite Forderung', text: 'Der Brief über 500.000 Schilling kommt aus Dieter Kranz’ Drucker: gleiches Druckbild, gleiche tote Nadel. Er schuldet der Bank 480.000 Schilling. Von Vickys Verschwinden weiß er nur aus dem Radio, wo sie ist, weiß er nicht.' },
    bestenliste_jon: { titel: 'Archiv des Doppelstern, 1982/83', text: 'JON trug als Sprüche ein: „Stadt aus Glas“, „Letzte Tram“, „Regen auf Magenta“ und zuletzt, am 11.3.1983 um 23:48 im Team mit HAR, „Neonherz“. Alle vier stehen auf Vickys Platte von 1986, dort heißt es: Musik und Text H. Brunner.' },
    schluessel_metropol: { titel: 'Schlüssel zum Metropol', text: 'Hintereingang der Diskothek. Vickys Zettel: Das Masterband lag dort in einem Koffer, jemand hat es genommen und will es löschen.' },
  },

  raetsel: [
    { id: 'strom', name: 'Der Sicherungskasten', hinweise: [
      'Zählt alle Ampere zusammen. Es sind genau so viele, wie die drei Leitungen gemeinsam halten. Keine darf also Luft haben.',
      'Die beiden Automatenreihen müssen auf Grün und Blau. Fragt euch, was jeweils genau auf 10 Ampere ergänzt.',
      'Rot: Leuchtschrift, Wechsler, Schließfächer. Grün: Automaten links, Hinterzimmer. Blau: Automaten rechts, Lüftung.'] },
    { id: 'fach', name: 'Das Schließfach des Technikers', offen: (z) => z.strom, hinweise: [
      'Sucht im Stammkundenheft den Tontechniker. Beide Seiten zusammen reichen, die Tabelle darunter hilft beim Ausschließen.',
      'Fach 18 ist die Mondfalle, Fach 3 gehört BIT. Grottenkönig liegt gleich rechts vom Turbo Pilot, dafür bleiben nur wenige Plätze.',
      'Der Tontechniker ist REX, Stammautomat Grottenkönig, Fach 15. Seine Bestmarke dort ist 187460, der Code also 7460.'] },
    { id: 'tuer', name: 'Der Türcode', offen: (z) => z.strom, hinweise: [
      'Schaut am Fernseher auf die Leuchtköpfe der Automaten im Spielsaal. Zwischen zwei Runden ist eine längere Pause.',
      'Der Wechsler gibt die Reihenfolge vor, von unten: Grün, Magenta, Gelb, Türkis. Bei Blockade zieht ihr eins ab.',
      'Der Code ist 5372.'] },
    { id: 'codewort', name: 'Das Kassabuch', offen: (z) => z.tuer, hinweise: [
      'Lest den Ausdruck Zeile für Zeile. Ein Handy hat die ungeraden, eines die geraden Zeilen. Das Handbuch erklärt jeden Befehl.',
      'Zu jedem Buchstaben (A=1, B=2 …) wird K addiert, das Ergebnis muss der DATA-Zahl entsprechen. K startet bei 3 und läuft 3, 5, 7, 9, 4, 6, 8.',
      'Zieht K von den DATA-Zahlen ab: 13, 9, 12, 12, 9, 15, 14. Das Codewort ist MILLION.'] },
    { id: 'drucker', name: 'Der Drucker', offen: (z) => z.tuer, hinweise: [
      'Stellt die Schalter so, dass der Probedruck genauso aussieht wie der Brief in eurer Tasche. Legt den Brief daneben.',
      'Vergleicht die Umlaute mit der Ländertabelle, dann die Null, die Zeichenbreite, die Stärke und den Zeilenabstand. S8 dreht drei Schalter um.',
      'EIN gehören nur S2, S4 und S7 (S8 klebt ohnehin). Alle anderen AUS, dann Probedruck und vergleichen.'] },
    { id: 'spiel', name: 'Doppelstern spielen', offen: (z) => z.jeton, hinweise: [
      'Plant gemeinsam. Mit einer Wand oder dem Rand könnt ihr ein Schiff festhalten, während das andere weiterfliegt.',
      'Welt 1 beginnt mit drei Zügen nach links und einem hinauf, Welt 2 mit drei Zügen nach rechts, Welt 3 mit einem hinauf und drei nach links.',
      'Welt 1: ◀◀◀▲◀▼▶▼◀▼\nWelt 2: ▶▶▶▲▲▲▲▶▼◀▶▼▼▼◀\nWelt 3: ▲◀◀◀▲▶▶▲▶▼▼▼▼▶▶▼▼▶▲▶◀'] },
    { id: 'archiv', name: 'Das Archiv', offen: (z) => z.gewonnen, hinweise: [
      'Denkt an den Streichholzbrief: „Er war hier immer der Erste.“ Wen meint Vicky?',
      'Das Kürzel ist JON, für Jonas. Vergleicht dann die Sprüche im Archiv mit den Liedern auf der Platte in der Musikbox.',
      'Haltet vier Einträge von JON fest: Stadt aus Glas, Letzte Tram, Regen auf Magenta und den Team-Eintrag Neonherz. Die Sprüche von HAR und „Wieder Erster“ gehören nicht dazu.'] },
  ],

  aktionen: {
    leitung(ctx, { id }) {
      const l = ctx.z.leitung; if (ctx.z.strom || !KREISE.some((k) => k.id === id)) return;
      if (l[id] == null) l[id] = 0; else if (l[id] === 2) delete l[id]; else l[id]++;
    },
    haupt(ctx) {
      if (ctx.z.strom) return { ok: true };
      const f = stromTest(ctx.z.leitung);
      if (f) { ctx.sage(f); ctx.vibriere(200); return { ok: false }; }
      ctx.z.strom = true; ctx.geloest('strom'); ctx.schliesse(true); ctx.film('strom');
      return { ok: true };
    },
    raster(ctx, { id }) { const nr = parseInt(id, 10), art = String(id).replace(/^\d+/, ''); if (FAECHER[nr] && RASTER[art]) ctx.z.raster[id] = ((ctx.z.raster[id] || 0) + 1) % RASTER[art].length; },
    fach(ctx, { nr, code }) {
      const z = ctx.z, f = FAECHER[nr]; if (!f || !z.strom) return { ok: false };
      if (z.faecher.includes(nr)) return { ok: true };
      if (code !== f.code) { ctx.sage('Das Schloss rührt sich nicht.'); return { ok: false }; }
      z.faecher.push(nr);
      if (nr === 15) { ctx.geloest('fach'); ctx.nimm('jeton'); ctx.beweis('tom_helfer'); ctx.oeffne('fach15'); } else ctx.sage(f.text);
      return { ok: true };
    },
    tuer(ctx, { code }) {
      if (ctx.z.tuer) return { ok: true };
      if (!ctx.z.strom || code !== TUERCODE) { ctx.sage('Ein tiefer Summton. Falscher Code.'); return { ok: false }; }
      ctx.z.tuer = true; ctx.geloest('tuer'); ctx.schliesse(); ctx.szene('hinter', false);
      ctx.melde('Die Tür zum Hinterzimmer ist offen.');
      return { ok: true };
    },
    hinein(ctx) { if (ctx.z.tuer) ctx.szene('hinter', false); },
    codewort(ctx, { wort }) {
      if (ctx.z.rechner) return { ok: true };
      if (!ctx.z.tuer || wort !== CODEWORT) return { ok: false };
      ctx.z.rechner = true; ctx.geloest('codewort'); ctx.melde('Das Kassabuch liegt offen. Seht euch den Bildschirm an.');
      kranzKommt(ctx);
      return { ok: true };
    },
    dip(ctx, { i }) { if (!ctx.z.kranz && i >= 0 && i < 7) ctx.z.dip[i] ^= 1; },
    druck(ctx) { if (ctx.z.tuer) { ctx.z.druck = [...ctx.z.dip]; ctx.vibriere(90); } },
    vergleich(ctx) {
      const z = ctx.z; if (z.kranz || ctx.istGeloest('drucker')) return { ok: true };
      if (!z.druck || !gleich(druckbild(z.druck), BRIEFBILD)) { ctx.sage('Nein. Probedruck und Brief unterscheiden sich noch.'); return { ok: false }; }
      ctx.geloest('drucker');
      if (!z.rechner) ctx.melde('Es war dieser Drucker. Aber warum? Vielleicht verrät es der Heimcomputer.');
      kranzKommt(ctx);
      return { ok: true };
    },
    freigabe(ctx) { ctx.z.kranz = true; ctx.beweis('zweite_forderung_dieter'); ctx.szene('halle'); ctx.melde('Der Doppelstern läuft wieder.'); },
    einwerfen(ctx) {
      const z = ctx.z; if (!z.kranz || z.jeton || !ctx.hat('jeton')) return;
      ctx.verbrauche('jeton'); z.jeton = true; z.spiel = neuesSpiel(); ctx.schliesse(true); ctx.szene('automat');
      ctx.melde('Tippt auf den Bildschirm und übernehmt die Hebel.', 'Bereit, Pilot 1 und Pilot 2?');
    },
    spielen(ctx) { if (ctx.z.jeton) { ctx.schliesse(); ctx.szene('automat', false); } },
    zug(ctx, { r }) {
      const s = ctx.z.spiel; if (!s || s.ende || ctx.z.gewonnen || !['h', 'r', 'o', 'u'].includes(r)) return;
      const e = zug(s, r); if (e) ctx.vibriere(e === 'loch' ? 300 : 120, true);
      if (e === 'sieg') { ctx.z.gewonnen = true; ctx.geloest('spiel'); ctx.melde('Neuer Rekord! Der Automat will ein Kürzel.'); }
    },
    weiter(ctx) { const s = ctx.z.spiel; if (s?.ende && !ctx.z.gewonnen) ctx.z.spiel = neuesSpiel(s.ende === 'level' ? s.level + 1 : s.level); },
    neustart(ctx) { const s = ctx.z.spiel; if (s && !ctx.z.gewonnen && !s.ende) ctx.z.spiel = neuesSpiel(s.level); },
    name(ctx, { wert }) {
      if (ctx.z.archiv) return { ok: true };
      if (!ctx.z.gewonnen) return { ok: false };
      if (wert !== 'JON') { ctx.sage(`${wert} war hier nie der Erste. Archiv bleibt zu.`); return { ok: false }; }
      ctx.z.archiv = true; ctx.film('archiv'); return { ok: true };
    },
    markiere(ctx, { i }) {
      const m = ctx.z.markiert; if (!ctx.z.archiv || ctx.z.fertig || !ARCHIV[i]) return;
      ctx.z.markiert = m.includes(i) ? m.filter((x) => x !== i) : [...m, i];
    },
    festhalten(ctx) {
      const z = ctx.z; if (!z.archiv || z.fertig) return { ok: z.fertig };
      if (z.markiert.length !== ARCHIV_LOESUNG.length || !ARCHIV_LOESUNG.every((i) => z.markiert.includes(i))) {
        ctx.sage('Das beweist es noch nicht. Es fehlt etwas oder ein Eintrag gehört nicht dazu.'); return { ok: false };
      }
      z.fertig = true; ctx.geloest('archiv'); ctx.beweis('bestenliste_jon'); ctx.beweis('schluessel_metropol');
      ctx.schliesse(true); ctx.film('lade', { aktion: 'fertig' });
      return { ok: true };
    },
    fertig(ctx) { ctx.abschluss({ titel: 'Auf ins Metropol', text: 'Viertel nach elf. Draußen glänzt die Straße vom Regen, und irgendwo läuft ein Bandgerät warm.', bild: 'halle.jpg' }); },
  },
};

// Kranz taucht auf, sobald Druckbild und Kassabuch beide vorliegen
function kranzKommt(ctx) {
  if (ctx.istGeloest('drucker') && ctx.z.rechner && !ctx.z.kranz) { ctx.schliesse(true); ctx.film('kranz', { aktion: 'freigabe' }); }
}

function archivListe(el, api) {
  const m = api.z.markiert;
  el.replaceChildren(h('div.schirm.tuerkis', { style: { ...abstand, padding: '10px' } }, h('div', { style: { textAlign: 'center' } }, 'ARCHIV 1982/83'),
    ARCHIV.map(([d, k, s], i) => h('button', { style: { display: 'block', width: '100%', textAlign: 'left', padding: '6px', margin: '3px 0', border: '1px solid ' + (m.includes(i) ? 'var(--akzent)' : '#19e0d033'), background: m.includes(i) ? '#ff2e8855' : 'transparent', borderRadius: '5px', color: m.includes(i) ? '#fff' : 'inherit', font: '400 19px/1.05 var(--schirm)' }, onclick: () => api.tu('markiere', { i }) }, `${d}  ${k}`, h('br'), `„${s}“`))),
  text('Welche Einträge beweisen, dass Lieder auf Vickys Platte **nicht** von dem Mann stammen, der auf der Hülle steht? Markiert alle.'),
  h('div.reihe', { style: { marginTop: '10px' } }, h('button.knopf', { onclick: async (e) => { const b = e.currentTarget, r = await api.tu('festhalten'); if (r && !r.ok) wackeln(b); } }, 'Als Beweis festhalten')));
}
function malArchiv(g, z) {
  g.textAlign = 'left'; g.fillStyle = '#ffb13b'; g.font = '56px "NH Schirm", monospace'; g.fillText('ARCHIV 1982/83', S.x + 30, S.y + 62);
  g.font = '40px "NH Schirm", monospace';
  ARCHIV.forEach(([d, k, s], i) => {
    const y = S.y + 124 + i * 55, an = z.markiert.includes(i);
    if (an) { g.fillStyle = 'rgba(255,46,136,.4)'; g.fillRect(S.x + 16, y - 38, S.b - 32, 50); }
    g.fillStyle = an ? '#fff' : '#6ff5ea'; g.fillText(d, S.x + 30, y); g.fillText(k, S.x + 290, y); g.fillText(s, S.x + 450, y);
  });
}
