// SPOILER. Kapitel 2: Die Uhrmacherwerkstatt mit Dunkelkammer.
import { nahansichten } from './ansichten.js';
import { RAEDER, SUMME1, SUMME2, LAUFZEIT, laufzeit, BAEDER, ENTWICKELN, FLASCHEN, FOTO, MEISTER, GEWICHTE } from './daten.js';

const NUMMER = '382';
const fotos = {};
const bild = (n) => { if (!fotos[n]) { fotos[n] = new Image(); fotos[n].src = new URL(n, import.meta.url).href; } return fotos[n]; };
// Mittelpunkt und Radius der Uhren an der Wand im Hintergrundbild
const UHREN = [[1106, 333, 38], [1197, 307, 29], [1265, 373, 35], [1170, 414, 26], [1101, 459, 24], [1238, 463, 29], [1337, 290, 27]];

const BEWEISE = ['bestellbrief_hoch_e', 'alibi_brandauer', 'foto_kundin_handschuh', 'zugkarte'];
function pruefeEnde(ctx) {
  if (BEWEISE.every((b) => ctx.hatBeweis(b))) { if (!ctx.z.ende) { ctx.z.ende = true; ctx.film('ende', { aktion: 'fertig' }); } return true; }
  if (ctx.istGeloest('meister')) {
    const n = [['bestellbrief_hoch_e', 'das Schriftbild im Bestellbrief'], ['alibi_brandauer', 'Brandauers Alibi'], ['foto_kundin_handschuh', 'das Foto der Kundin']].filter(([b]) => !ctx.hatBeweis(b)).map(([, t]) => t);
    ctx.melde('Bevor ihr zum Zug lauft, prüft noch: ' + n.join(', ') + '.', 'Noch offen');
  }
  return false;
}

export default {
  titel: 'Die Uhrmacherwerkstatt',
  dauer: 25,
  rueckblick: [
    { titel: 'Was bisher geschah', text: 'Der Auktionator Aurel Winterstein liegt tot in seinem verriegelten Arbeitszimmer. Alle glauben, es sei um 22:47 Uhr geschehen. In Wahrheit starb er schon um 21:15 Uhr an Digitalis im Cognac.' },
    { text: 'Ein kleines Zusatzwerk in der Standuhr hat später am Faden den Riegel vorgezogen und die Uhr angehalten. So etwas baut in Wien nur einer: der Uhrmacher Leopold Brandauer, Wintersteins früherer Partner.', portraet: 'brandauer' },
  ],
  filme: {
    intro: [
      { titel: 'Die Uhrmacherwerkstatt', text: 'Kurz vor Mitternacht. Der Schnee schluckt jeden Schritt.' },
      { portraet: 'brandauer', titel: 'Leopold Brandauer', text: 'Der Uhrmacher sitzt schon auf dem Kommissariat und schweigt gekränkt. Er sagt nur: „Schaut in meine Bücher. Dort steht alles, wenn man lesen kann.“' },
      { text: 'Wer hat das Zusatzwerk bestellt? Und wo war Brandauer um 21:15 Uhr?' },
    ],
    fach: [{ text: 'Mit einem leisen Surren springt eine der Laden auf. Darin liegen ein getippter Brief, eine Werkzeichnung und ein Kasten mit Zahnrädern.' }],
    schluessel: [{ titel: 'Zweiundneunzig Minuten', text: 'Der Faden strafft sich und zieht einen kleinen Schlüssel aus dem Glaskästchen. Aufgezogen um 21:15 Uhr, ausgelöst um 22:47 Uhr: Das Werk hat dem Mörder den Abend gestohlen, den er brauchte.' }],
    fotos: [
      { bild: 'foto_bahnhof.jpg', text: 'Platte 2, Nr. 387.' },
      { bild: 'foto_laden.jpg', text: 'Platte 1, Nr. 382. Beide Fotos sind jetzt in eurer Tasche.' },
    ],
    ende: [
      { titel: 'Der Nachtzug', text: 'Brandauer ist frei. Er hat nur gebaut, was ein höflicher Brief verlangte.' },
      { text: 'Wer das Werk bestellt hat, wollte heute Nacht verschwinden. Der D 47 nach Triest fährt um 1:20 Uhr vom Südbahnhof. Es ist gleich eins.' },
    ],
  },
  start: () => ({ fach: false, waage: [], rad: [null, null, null, null], lauf: null, tuer: false, schalen: [null, null, null, null], dauer: 240, probe: null, bild: 0, meister: { min: 470, tag: 0, mond: 4 }, ende: false }),

  startszene: 'werkstatt',
  szenen: {
    werkstatt: {
      name: 'Werkstatt', bild: 'werkstatt.jpg', licht: { rgb: [255, 150, 70], hell: 80 },
      effekte: [
        { art: 'schein', x: 1354, y: 545, r: 300, staerke: .16, flackern: .06 }, { art: 'schein', x: 260, y: 578, r: 240, staerke: .24, flackern: .35 },
        { art: 'schein', x: 1520, y: 277, r: 200, farbe: '255,50,25', staerke: .2, flackern: .1 }, { art: 'staub', x: 900, y: 420, b: 700, h: 360, menge: 36 },
        { art: 'schnee', poly: [[0, 170], [176, 262], [176, 610], [0, 670]], menge: 40, b: 180, y: 170, h: 500 },
      ],
      stellen: [
        { id: 'fenster', name: 'Fenster', x: 0, y: 205, b: 183, h: 360, text: 'Draußen fällt dichter Schnee. Eure Spuren vor der Tür sind schon halb zu.' },
        { id: 'schrank', name: 'Auftragsschrank', x: 255, y: 309, b: 359, h: 270, nah: 'schrank' },
        { id: 'buch', name: 'Kundenbuch', x: 229, y: 592, b: 250, h: 125, nah: 'buch' },
        { id: 'punzen', name: 'Punzentafel', x: 675, y: 355, b: 125, h: 165, nah: 'punzen' },
        { id: 'meister', name: 'Meisterstück', x: 836, y: 189, b: 220, h: 655, nah: 'meister' },
        { id: 'uhren', name: 'Uhrenwand', x: 1062, y: 262, b: 238, h: 236, nah: 'uhrenwand' },
        { id: 'kalender', name: 'Kalender', x: 1302, y: 400, b: 72, h: 112, nah: 'kalender' },
        { id: 'tuer', name: 'Dunkelkammer', x: 1425, y: 232, b: 200, h: 290, tu: 'tuer' },
        { id: 'waage', name: 'Balkenwaage', x: 1070, y: 570, b: 160, h: 140, nah: 'waage' },
        { id: 'werk', name: 'Zusatzwerk', x: 1245, y: 690, b: 185, h: 80, nah: 'werk' },
        { id: 'pruef', name: 'Prüfstand', x: 1488, y: 541, b: 212, h: 190, nah: 'pruef' },
        { id: 'lade', name: 'Lade der Werkbank', x: 1603, y: 803, b: 290, h: 200, nah: 'lade' },
      ],
      zeichne(g, t) { // Sekundenzeiger, jede Uhr tickt für sich
        g.strokeStyle = '#7a1c1c'; g.lineWidth = 2; g.beginPath();
        UHREN.forEach(([x, y, r], i) => { const w = (Math.floor(t + i * .37) + i * 11) * Math.PI / 30; g.moveTo(x, y); g.lineTo(x + r * .8 * Math.sin(w), y - r * .8 * Math.cos(w)); });
        g.stroke();
      },
    },
    dunkelkammer: {
      name: 'Dunkelkammer', bild: 'dunkel.jpg', licht: { rgb: [255, 20, 5], hell: 60 }, offen: (z) => z.tuer,
      effekte: [{ art: 'schein', x: 960, y: 150, r: 520, farbe: '255,45,20', staerke: .16, flackern: .08 }],
      stellen: [
        { id: 'regal', name: 'Chemikalien', x: 457, y: 205, b: 850, h: 215, nah: 'regal' },
        { id: 'thermo', name: 'Thermometer', x: 1382, y: 151, b: 90, h: 282, nah: 'thermo' },
        { id: 'karte', name: 'Rezeptkarte', x: 1520, y: 140, b: 180, h: 215, nah: 'karte' },
        { id: 'schalen', name: 'Schalen', x: 304, y: 740, b: 1078, h: 120, nah: (z) => (z.probe?.ok && z.bild < 100 ? 'wiegen' : 'schalen') },
        { id: 'kassetten', name: 'Plattenkassetten', x: 1410, y: 780, b: 215, h: 90, nah: 'kassetten' },
        { id: 'vergr', name: 'Vergrößerer', x: 1625, y: 423, b: 220, h: 350, text: 'Der Vergrößerer ist kalt. Heute Abend hat hier noch niemand gearbeitet.' },
      ],
      zeichne(g, t, z) {
        if (!z.probe?.ok || z.bild >= 100) return;
        const k = z.bild / 100;
        ['foto_laden.jpg', 'foto_bahnhof.jpg'].forEach((n, i) => {
          const im = bild(n), b = 780, x = 150 + i * 840, y = 300 + Math.sin(t * 1.6 + i) * 5, a = Math.max(0, Math.min(1, k * 1.5 - i * .5));
          g.fillStyle = '#5a1a10'; g.fillRect(x - 22, y - 22, b + 44, b * .75 + 44); g.fillStyle = '#e9a78f'; g.fillRect(x, y, b, b * .75);
          if (im.complete && im.naturalWidth) { g.globalAlpha = a; g.drawImage(im, x, y, b, b * .75); g.globalAlpha = 1; }
          g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff6a48'; g.fillRect(x, y, b, b * .75); g.globalCompositeOperation = 'source-over';
        });
      },
    },
  },
  nahansichten,

  gegenstaende: {
    brief: { name: 'Bestellbrief', text: 'Getippt, aus der Lade.', nah: 'brief' },
    zeichnung: { name: 'Werkzeichnung', text: 'Brandauers Plan für das Laufwerk.', nah: 'zeichnung' },
    schluessel: { name: 'Kleiner Schlüssel', text: 'Hing im Prüfstand am Faden.' },
    fotoBahnhof: { name: 'Foto Südbahnhof', text: 'Platte 2, Nr. 387.', bild: 'foto_bahnhof.jpg', nah: 'fotoBahnhof' },
    fotoLaden: { name: 'Foto der Kundin', text: 'Platte 1, Nr. 382.', bild: 'foto_laden.jpg', nah: 'fotoLaden' },
    zugkarte: { name: 'Fahrkarte', text: 'Aus dem Kuvert im Meisterstück.', nah: 'zugkarte' },
  },
  beweise: {
    bestellbrief_hoch_e: { titel: 'Brief mit hohem „e“', text: 'Das Zusatzwerk wurde brieflich bestellt, unterschrieben „A. Nachtigall“. Es sollte genau 92 Minuten warten und dann einen Faden einholen. Auf dieser Schreibmaschine sitzt jedes kleine „e“ zu hoch.' },
    alibi_brandauer: { titel: 'Brandauer am Südbahnhof', text: 'Ein Foto zeigt Leopold Brandauer am 19. Dezember um 21:15 Uhr unter der Uhr am Südbahnhof. Die Uhr im Bild zeigt 21:22, sie ging sieben Minuten vor.', bild: 'foto_bahnhof.jpg' },
    foto_kundin_handschuh: { titel: 'Die Kundin mit dem Handschuh', text: 'Das Werk wurde am 9. Dezember von einer Frau abgeholt. Ihr Gesicht ist nicht zu erkennen. An ihrem linken Handschuh ist der mittlere von drei Knöpfen durch einen sternförmigen ersetzt.', bild: 'foto_laden.jpg' },
    zugkarte: { titel: 'Karte für den Nachtzug', text: 'D 47 Wien Südbahnhof–Triest, Abfahrt 1:20 Uhr in der Nacht auf Sonntag, 20. Dezember, Schlafwagen 3, auf den Namen „A. Nachtigall“. Die Abteilnummer ist abgerissen. Die Kundin hat die Karte bei Brandauer verloren.' },
  },

  raetsel: [
    { id: 'nummer', name: 'Der Auftrag', hinweise: [
      'Die Punzen auf dem Zusatzwerk beschreiben einen Eintrag im Kundenbuch. Die Tafel an der Wand erklärt, wie man sie liest.',
      'Beginnt bei der Kerbe und geht im Uhrzeigersinn. Achtung beim Monat: Es zählt das Zeichen am Monatsersten. Von der verkratzten Punze ist nur eine Spitze übrig, zwei Einträge bleiben. Die Waage entscheidet.',
      'November, Messing, Meister, bar oder Rechnung. Die Platine wiegt 265 Gramm, also Auftrag 382.'] },
    { id: 'schrift', name: 'Das Schriftbild', offen: (z) => z.fach, hinweise: [
      'Schaut den Bestellbrief genau an, nicht nur den Inhalt.', 'Ein bestimmter Buchstabe sitzt nie auf der Zeile.', 'Tippt auf ein kleines „e“.'] },
    { id: 'werk', name: 'Der Prüfstand', offen: (z) => z.fach, hinweise: [
      'Die Räder müssen zum Achsabstand passen, und das Werk muss so lange laufen, wie der Brief verlangt.',
      'Achse 1 und II unten haben zusammen 62 Zähne, Achse 2 oben und Achse 3 zusammen 60. Die Laufzeit ist 8 Minuten mal beide Übersetzungen. 92 ist durch 23 teilbar, das muss auch ein Rad sein.',
      'Achse 1: Rad G (16). Achse 2 unten: Rad B (46). Achse 2 oben: Rad E (12). Achse 3: Rad H (48).'] },
    { id: 'entwickeln', name: 'Die Dunkelkammer', offen: (z) => z.tuer, hinweise: [
      'Vier Schalen und eine Zeit. Das Rezept hängt an der Wand, die Etiketten stehen im Regal.',
      'Lackmus wird in Lauge blau, in Säure rot. Für die Zeit braucht ihr das Thermometer, die Verdünnung und die Striche auf dem Etikett.',
      'Schalen: B, E, D, C. 17 Grad bei 1 + 15 sind 6:30, dazu vier halbe Minuten: 8:30.'] },
    { id: 'alibi', name: 'Brandauers Alibi', offen: (z) => z.bild >= 100, hinweise: [
      'Auf dem Bahnhofsfoto stehen Tag und Uhrzeit, wenn man nahe genug hingeht. Aber stimmt die Uhr?',
      'Der Reparaturzettel liegt in der Lade der Werkbank. Die Zeitung verrät den Tag, die Dunkelheit die Tageshälfte.',
      'Die Uhr zeigt 21:22 und geht 7 Minuten vor: 19. Dezember, 21:15 Uhr.'] },
    { id: 'handschuh', name: 'Die Kundin', offen: (z) => z.bild >= 100, hinweise: [
      'Das Gesicht der Kundin bleibt verborgen, ihre Hände nicht.', 'Vergleicht die Knöpfe an beiden Handschuhen.', 'Tippt im Foto auf den sternförmigen Knopf am Handschuh rechts im Bild.'] },
    { id: 'meister', name: 'Das Meisterstück', offen: (z) => z.bild >= 100, hinweise: [
      'Verloren wurde das Kuvert, als die Kundin ihr Werk abholte. Das Foto der Kundin zeigt genau diesen Moment.',
      'Uhrzeit: Vier Uhren im Foto, der Zettel an der Uhrenwand sagt, wie sie gehen. Tag: Das Kundenbuch nennt den Wochentag. Woche und Mond: Zählt die brennenden Kerzen und schaut in den Kalender.',
      'Nur 4:10 Uhr passt zu allen Uhren. Zwei Kerzen und Mittwoch ergeben den 9. Dezember, das ist Neumond.'] },
  ],

  takt(ctx) {
    const L = ctx.z.lauf;
    if (L && !L.fertig && ctx.jetzt() > L.t0 + 5600) {
      L.fertig = true;
      if (L.art === 'ok' && L.min === LAUFZEIT && !ctx.istGeloest('werk')) { ctx.geloest('werk'); ctx.nimm('schluessel'); ctx.film('schluessel'); }
      else if (L.art === 'ok') ctx.melde(`Der Faden zieht nach ${String(Math.round(L.min * 10) / 10).replace('.', ',')} Minuten. Das ist nicht, was bestellt war.`, 'Prüfstand');
    }
  },
  aktionen: {
    gewicht(ctx, { i }) { if (!(i in GEWICHTE)) return; const w = ctx.z.waage, k = w.indexOf(i); if (k < 0) w.push(i); else w.splice(k, 1); },
    nummer(ctx, { code }) {
      if (ctx.istGeloest('nummer')) return { ok: true };
      if (code !== NUMMER) { ctx.strafe(30); ctx.sage(+code >= 374 && +code <= 387 ? 'Eine Lade springt auf. Darin liegt etwas ganz anderes.' : 'Zu dieser Nummer gibt es keine Lade.'); return { ok: false }; }
      ctx.z.fach = true; ctx.geloest('nummer'); ctx.nimm('brief'); ctx.nimm('zeichnung'); ctx.film('fach'); return { ok: true };
    },
    schrift(ctx, { c }) {
      if (ctx.istGeloest('schrift') || !ctx.hat('brief')) return;
      if (c !== 'e') { ctx.sage(`Das „${String(c).slice(0, 1)}“ steht brav in der Reihe.`); return; }
      ctx.geloest('schrift'); ctx.beweis('bestellbrief_hoch_e'); pruefeEnde(ctx);
    },
    rad(ctx, { p, r }) {
      const z = ctx.z; if (!ctx.istGeloest('nummer') || ctx.istGeloest('werk') || !(p in z.rad) || !RAEDER[r] || (z.lauf && !z.lauf.fertig)) return;
      const k = z.rad.indexOf(r); if (k >= 0) z.rad[k] = null; if (k !== p) z.rad[p] = r; z.lauf = null;
    },
    lauf(ctx) {
      const z = ctx.z; if (!ctx.istGeloest('nummer') || ctx.istGeloest('werk') || (z.lauf && !z.lauf.fertig)) return;
      const n = z.rad.map((r) => RAEDER[r]), d = [n[0] + n[1] - SUMME1, n[2] + n[3] - SUMME2];
      const L = z.lauf = { t0: ctx.jetzt(), art: 'ok', fertig: false };
      if (n.some((x) => !x)) { L.art = 'fehlt'; ctx.sage('Es fehlt noch mindestens ein Rad.'); }
      else if (d.some((x) => x > 0)) { L.art = 'klemmt'; ctx.sage(`Die Räder klemmen ${d[0] > 0 ? 'zwischen Achse 1 und 2' : 'zwischen Achse 2 und 3'}. Zusammen sind sie zu groß.`); }
      else if (d.some((x) => x < 0)) { L.art = 'leer'; ctx.sage(`Die Räder greifen nicht ineinander ${d[0] < 0 ? '(Achse 1 und 2)' : '(Achse 2 und 3)'}. Zusammen sind sie zu klein.`); }
      else L.min = laufzeit(n);
    },
    tuer(ctx) {
      if (ctx.z.tuer) { ctx.szene('dunkelkammer', false); return; }
      if (!ctx.hat('schluessel')) { ctx.sage('Abgesperrt. Ein kleines Schloss, der Schlüssel kann nicht weit sein.'); return; }
      ctx.z.tuer = true; ctx.verbrauche('schluessel'); ctx.szene('dunkelkammer'); ctx.melde('Rotes Licht, der Geruch von Essig. Auf dem Tisch liegen zwei belichtete Platten.', 'Dunkelkammer');
    },
    schale(ctx, { s, f }) { const z = ctx.z; if (z.probe?.ok || !(s in z.schalen) || !FLASCHEN[f]) return; z.schalen[s] = f; z.probe = null; },
    dauer(ctx, { d }) { const z = ctx.z; if (z.probe?.ok || Math.abs(d) !== 30) return; z.dauer = Math.max(30, Math.min(900, z.dauer + d)); z.probe = null; },
    probe(ctx) {
      const z = ctx.z, s = z.schalen; if (z.probe?.ok || !z.tuer) return;
      if (s.some((x) => !x)) { ctx.sage('Noch sind nicht alle Schalen gefüllt.'); return; }
      const nein = (grau, text) => { z.probe = { ok: false, grau, text }; ctx.strafe(20); };
      if (s[0] !== BAEDER[0]) return nein('#f0b9a2', 'Der Streifen bleibt leer. In der ersten Schale erwacht nichts.');
      if (s[1] !== BAEDER[1]) return nein('#1a0403', 'Das Bild erscheint, aber niemand bremst es. Alles läuft schwarz zu.');
      if (s[2] !== BAEDER[2]) return nein('#7a3222', 'Das Bild war da. Nach kurzer Zeit verschwindet es wieder, nichts hat es festgehalten.');
      if (s[3] !== BAEDER[3]) return nein('#b0604a', 'Beinahe. Der Streifen ist fleckig, er wurde nicht sauber gespült.');
      if (z.dauer < ENTWICKELN) return nein('#dd9a82', 'Die Bäder stimmen. Aber das Bild ist zu blass, es lag zu kurz in der ersten Schale.');
      if (z.dauer > ENTWICKELN) return nein('#4a140c', 'Die Bäder stimmen. Aber das Bild ist zu dunkel, es lag zu lang in der ersten Schale.');
      z.probe = { ok: true, grau: 'gut', text: 'Gestochen scharf, vom hellsten Weiß bis ins tiefste Schwarz.' };
      ctx.oeffne('wiegen'); ctx.szene('dunkelkammer');
      ctx.melde('Der Probestreifen ist gelungen. Jetzt die echten Platten: Wiegt die Schale!', 'Dunkelkammer');
    },
    wiegen(ctx) {
      const z = ctx.z; if (!z.probe?.ok || z.bild >= 100) return;
      z.bild = Math.min(100, z.bild + 4);
      if (z.bild >= 100) { ctx.geloest('entwickeln'); ctx.nimm('fotoBahnhof'); ctx.nimm('fotoLaden'); ctx.schliesse(true); ctx.film('fotos'); }
    },
    alibi(ctx, { tag, zeit }) {
      if (ctx.istGeloest('alibi')) return { ok: true };
      if (tag === FOTO.tag && zeit === FOTO.zeit) { ctx.geloest('alibi'); ctx.beweis('alibi_brandauer'); if (!pruefeEnde(ctx)) ctx.melde('Als Winterstein starb, stand Brandauer am anderen Ende der Stadt im Schnee.', 'Alibi bestätigt'); return { ok: true }; }
      ctx.strafe(30);
      ctx.sage(tag !== FOTO.tag ? 'Der Tag lässt sich nicht belegen. Was hält Brandauer da in der Hand?' : zeit === '2122' ? 'So zeigt es die Bahnhofsuhr. Aber geht sie auch richtig?' : +zeit < 1700 ? 'Um diese Zeit wäre es nicht so finster.' : 'Das passt nicht zu dem, was man auf dem Bild sieht.');
      return { ok: false };
    },
    tippfoto(ctx, { x, y }) {
      const in_ = ([a, b, c, d]) => x >= a && y >= b && x <= c && y <= d, F = STELLEN;
      if (in_(F.stern)) { if (ctx.istGeloest('handschuh')) { ctx.sage('Der Sternknopf am linken Handschuh.'); return; } ctx.geloest('handschuh'); ctx.beweis('foto_kundin_handschuh'); ctx.sage('Drei Knöpfe, der mittlere ist ein Stern. Der wurde ersetzt!'); pruefeEnde(ctx); return; }
      ctx.sage(in_(F.knoepfe) ? 'Drei gleiche, runde Knöpfe am rechten Handschuh.' : in_(F.kranz) ? 'Ein Adventkranz. Manche Kerzen brennen, manche noch nicht.' : F.uhren.some(in_) ? 'Eine der vier Uhren im Laden. Sie sind sich nicht einig.' : in_(F.kopf) ? 'Der Hut sitzt tief, davor ein dichter Schleier. Das Gesicht ist nicht zu erkennen.' : in_(F.werk) ? 'Das Zusatzwerk, frisch geputzt und noch ganz.' : 'Hier ist nichts Besonderes.');
    },
    stellen(ctx, { min, tag, mond }) { if (!ctx.istGeloest('meister')) ctx.z.meister = { min: +min || 0, tag: +tag || 0, mond: +mond || 0 }; },
    meister(ctx, { min, tag, mond }) {
      if (ctx.istGeloest('meister')) return { ok: true };
      ctx.z.meister = { min, tag, mond };
      if (min !== MEISTER.min || tag !== MEISTER.tag || mond !== MEISTER.mond) { ctx.strafe(30); ctx.sage('Das Werk schlägt einmal und schweigt. Die Lade bleibt zu.'); return { ok: false }; }
      ctx.geloest('meister'); ctx.nimm('zugkarte'); ctx.beweis('zugkarte');
      if (!pruefeEnde(ctx)) { ctx.oeffne('zugkarte'); }
      return { ok: true };
    },
    fertig(ctx) { ctx.abschluss({ titel: 'Auf zum Südbahnhof', text: 'Der Uhrmacher ist entlastet. Die Spur führt in den Schlafwagen.' }); },
  },
};
// Bereiche im Foto der Kundin, Bruchteile von Breite und Höhe: [links, oben, rechts, unten]
const STELLEN = { stern: [.66, .75, .72, .82], knoepfe: [.44, .75, .49, .82], kranz: [.08, .66, .33, .96], uhren: [[.14, .1, .27, .28], [.28, .08, .39, .25], [.59, .08, .71, .25], [.72, .12, .85, .3]], kopf: [.46, .18, .63, .47], werk: [.5, .83, .68, .98] };
