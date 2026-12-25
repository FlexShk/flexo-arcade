// SPOILER: Fall Neonherz, Raum 1 „Das Tonstudio“. Rätseldaten in daten.js, Ansichten in ansichten.js.
import { h } from '../../../engine/ui.js';
import * as D from './daten.js';
import * as A from './ansichten.js';

const gleich = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const TITEL = '/games/escape/faelle/neonherz/titel.jpg';

// Bewegte Welle für die Zwischenszene mit der Kassette
function welle(el) {
  const c = h('canvas', { width: 960, height: 540, style: { position: 'absolute', inset: 0, width: '1920px', height: '1080px' } }); el.append(c);
  const g = c.getContext('2d'), w = D.stimme(0); let t = 40, n = 0;
  const uhr = setInterval(() => {
    if (!c.isConnected) { if (++n > 20) clearInterval(uhr); return; }
    t += .12; g.fillStyle = 'rgba(7,4,14,.4)'; g.fillRect(0, 0, 960, 540); g.lineWidth = 3;
    [['#19e0d0', 0], ['#ff2e88', 7]].forEach(([f, v]) => { g.strokeStyle = f; g.beginPath(); for (let x = 0; x <= 960; x += 4) { const y = 190 + v + (w(t + x / 60) * 120 + Math.sin(x / 26 + t * 3 + v) * 9) * Math.sin(x / 960 * Math.PI); if (x) g.lineTo(x, y); else g.moveTo(x, y); } g.stroke(); });
  }, 50);
}

export default {
  titel: 'Das Tonstudio',
  dauer: 25,
  filme: {
    intro: [
      { bild: TITEL, titel: 'Der Fall Neonherz', text: 'Wien, Samstag, 15. November 1986, 21 Uhr. Seit zwei Tagen regnet es, und seit zwei Tagen fehlt von Vicky Neon jede Spur.' },
      { portraet: 'vicky', titel: 'Vicky Neon', text: 'Popstar, 27 Jahre alt. In der Nacht auf Freitag nahm sie hier im Studio Violett allein auf. Am Morgen war sie weg. Mit ihr das Masterband von „Neonherz“, ihrem größten Hit.' },
      { portraet: 'harry', titel: 'Harry Brunner, Manager', text: '„Heute kam eine Kassette mit der Post. Zwei Millionen Schilling, bis Mitternacht. Keine Uniformen, verstanden? Ich will nur das Band zurück.“\n\nNach kurzer Pause: „Und Vicky natürlich.“' },
      { bild: 'regie.jpg', titel: 'Das Tonstudio', text: 'Drei Stunden bis Mitternacht. Harry fährt das Geld holen. Das Studio gehört euch.\n\nJedes Handy sieht andere Hinweise. Lest einander vor!' },
    ],
    kassette: [
      { aufbau: welle, titel: 'Vickys Stimme', text: '„Hört mir gut zu. Ich bin in seiner Gewalt. Zwei Millionen, bis Samstag um Mitternacht. Keine Polizei. Sonst komme ich nie mehr zurück.“' },
      { aufbau: welle, text: 'Irgendetwas stimmt nicht. Die Stimme springt, und hinter jedem Satz klingt es anders. Seht euch das Band am Kassettendeck genau an.' },
    ],
    geschnitten: [{ bild: 'regie.jpg', titel: 'Geschnitten', text: 'Sechs Sätze aus sechs Gesprächen, sauber aneinandergeklebt. Vicky hat diese Forderung nie gesprochen.\n\nAber wer baut so etwas? Und wusste Vicky davon?' }],
    speicher: [{ bild: 'regie.jpg', titel: 'Die Mischung sitzt', text: 'Die Zeiger pendeln sich auf null ein. Da leuchtet ein Speicherplatz, den niemand gelöscht hat: „14. November, 1:50 Uhr. Raummikrofone 1 bis 5.“\n\nDie Bandmaschine beginnt, Papierstreifen auszuspucken.' }],
    allein: [
      { bild: 'aufnahme.jpg', titel: 'Die Nacht auf Freitag', text: '1:52 Uhr. Der letzte Ton. Dann holt sie ihren Mantel, telefoniert kurz, macht am Pult das Licht aus und sperrt die Hintertür von außen zu. Mit ihrem eigenen Schlüssel.' },
      { portraet: 'vicky', text: 'Nur eine Person war hier. Niemand hat Vicky gezwungen.\n\nBleibt eine Frage: Vier Minuten lang stand sie an einem Ort, an dem es nichts zu tun gab.' },
    ],
    foto: [{ aufbau: (el) => { const p = A.polaroid(560); p.style.margin = '70px auto 0'; el.append(p); }, text: 'Hinter der Rückwand des Verstärkers klebt ein altes Foto. Und daran ein Schlüssel.' }],
    archiv: [{ bild: 'archiv.jpg', titel: 'Das Bandarchiv', text: 'Es riecht nach altem Papier und kaltem Rauch. Eine Regalwand trägt das Schild „Studio Nord“. Das Studio ist im März 1983 abgebrannt. In dieser Nacht starb Jonas Falk.' }],
    karton: [{ aufbau: (el) => { const s = A.streichholz(); Object.assign(s.style, { transform: 'scale(2.7) rotate(1.5deg)', transformOrigin: '50% 0', margin: '120px auto 0' }); el.append(s); }, text: 'Der Karton ist leer. Nur eine Einlagekarte liegt darin, und ein Streichholzbrief. Vickys Handschrift.' }],
    schluss: [
      { bild: 'archiv.jpg', titel: 'Ein Band, zwei Leben', text: 'Der Master von „Neonherz“ liegt auf Jonas Falks letztem Band. Was auch immer 1983 in jener Nacht aufgenommen wurde: Es könnte noch darunter sein.' },
      { portraet: 'vicky', text: 'Vicky ist nicht entführt worden. Sie hat euch eine Spur gelegt. Und die führt in die Spielhalle Galaxy.' },
    ],
  },
  start: () => ({ strom: false, steck: { rot: [null, null], gelb: [null, null], blau: [null, null], gruen: [null, null] }, schnitte: [], zerlegt: false, herkunft: [null, null, null, null, null, null], mix: [5, 5, 5, 5, 5, 5], gemischt: false,
    weg: [null, null, null, null, null, null], gegangen: false, foto: false, archiv: false, tafel: Array.from({ length: 5 }, () => ({ k: null, n: null, f: null })), karton: false, ende: false }),

  startszene: 'regie',
  szenen: {
    regie: {
      name: 'Regieraum', bild: 'regie.jpg', licht: { rgb: [255, 46, 136], hell: 110 },
      effekte: [{ art: 'schein', x: 90, y: 170, r: 330, farbe: '255,46,136', staerke: .16, flackern: .5 }, { art: 'schein', x: 1850, y: 170, r: 330, farbe: '25,224,208', staerke: .12, flackern: .2 }, { art: 'schein', x: 960, y: 530, r: 520, farbe: '255,196,107', staerke: .12, flackern: .35, wenn: (z) => z.strom }],
      stellen: [
        { id: 'pult', name: 'Mischpult', x: 430, y: 490, b: 1060, h: 215, nah: 'pult' },
        { id: 'band', name: 'Bandmaschine', x: 245, y: 360, b: 190, h: 260, nah: (z) => (z.gemischt ? 'schritte' : null), tu: 'bandmaschine' },
        { id: 'steck', name: 'Steckfeld', x: 1500, y: 445, b: 250, h: 170, nah: 'steckfeld' },
        { id: 'oszi', name: 'Oszillograf', x: 1510, y: 315, b: 250, h: 125, text: 'Ein Oszillograf. Er macht Töne sichtbar.' },
        { id: 'deck', name: 'Kassettendeck', x: 1530, y: 640, b: 285, h: 115, nah: 'deck' },
        { id: 'kuvert', name: 'Kuvert', x: 1545, y: 752, b: 175, h: 60, nah: 'kuvert' },
        { id: 'regal', name: 'Interviewbänder', x: 10, y: 730, b: 480, h: 300, nah: 'interviews' },
        { id: 'master', name: 'Masterkartons', x: 90, y: 625, b: 175, h: 110, nah: 'master' },
        { id: 'fenster', name: 'Studiofenster', x: 670, y: 255, b: 570, h: 210, text: 'Dahinter liegt der Aufnahmeraum. Das Mikrofon steht noch, wie Vicky es verlassen hat.' },
        { id: 'uhr', name: 'Uhr', x: 430, y: 170, b: 85, h: 85, text: 'Neun Uhr. Noch drei Stunden bis Mitternacht.' },
        { id: 'sessel', name: 'Sessel', x: 990, y: 700, b: 260, h: 340, text: 'Toms Platz. Der Tontechniker ist seit gestern nicht zu erreichen.' },
      ],
      zeichne(g, t, z) {
        // Oszillograf
        g.save(); g.beginPath(); g.moveTo(1546, 351); g.lineTo(1645, 349); g.lineTo(1645, 413); g.lineTo(1546, 416); g.closePath(); g.fillStyle = '#04180f'; g.fill(); g.clip();
        g.strokeStyle = '#5dff9c'; g.lineWidth = 3; g.beginPath();
        for (let x = 1546; x <= 1645; x += 3) { const y = 382 + (z.strom ? Math.sin(x * .12 + t * 5) * 17 + Math.sin(x * .31 - t * 9) * 7 : 0); if (x === 1546) g.moveTo(x, y); else g.lineTo(x, y); }
        g.stroke(); g.restore();
        if (z.strom) for (let i = 0; i < 24; i++) { const an = Math.sin(t * 4 + i * 1.7) * .5 + Math.sin(t * 7.3 + i) * .3; if (an > .1) { g.fillStyle = `rgba(60,255,143,${an})`; g.fillRect(478 + i * 42, 640 + (i % 2) * 6, 8, 5); } }
      },
    },
    aufnahme: {
      name: 'Aufnahmeraum', bild: 'aufnahme.jpg', licht: { rgb: [150, 40, 220], hell: 100 },
      effekte: [{ art: 'schein', x: 500, y: 290, r: 420, farbe: '255,70,150', staerke: .2, flackern: .6 }, { art: 'staub', x: 950, y: 200, b: 600, h: 500, menge: 26 }],
      stellen: [
        { id: 'mikro', name: 'Gesangsmikrofon', x: 200, y: 385, b: 220, h: 200, text: 'Lippenstift am Ploppschutz. Hier hat Vicky zuletzt gesungen.' },
        { id: 'noten', name: 'Notenblätter', x: 515, y: 560, b: 180, h: 100, nah: 'notenblatt' },
        { id: 'synth', name: 'Synthesizer', x: 410, y: 662, b: 370, h: 70, text: 'Ein paar Tasten sind abgegriffen: genau die Töne aus dem Refrain von „Neonherz“.' },
        { id: 'schlagzeug', name: 'Schlagzeug', x: 770, y: 540, b: 270, h: 220, text: 'Die Felle sind verstaubt. Hier hat schon länger niemand gespielt.' },
        { id: 'verstaerker', name: 'Gitarrenverstärker', x: 1090, y: 620, b: 175, h: 190, tu: 'verstaerker' },
        { id: 'gitarre', name: 'Gitarre', x: 1268, y: 510, b: 70, h: 260, text: 'Eine Gitarre mit fünf Saiten. Die sechste fehlt, und das schon lange.' },
        { id: 'tafel', name: 'Geräuschtafel', x: 1160, y: 285, b: 110, h: 135, nah: 'tafel' },
        { id: 'plan', name: 'Fluchtplan', x: 1290, y: 300, b: 160, h: 120, text: 'Der Grundriss des Studios, eingeteilt in acht mal sechs Felder. Fünf rote Punkte: die Raummikrofone.' },
        { id: 'klavier', name: 'Klavier', x: 1345, y: 505, b: 120, h: 110, text: 'Das Klavier ist abgesperrt. Obenauf liegt fingerdick Staub.' },
        { id: 'garderobe', name: 'Garderobe', x: 1468, y: 395, b: 62, h: 250, text: 'Ein Bügel ist leer. Der Schal hängt noch da.' },
        { id: 'telefon', name: 'Telefon', x: 1532, y: 380, b: 66, h: 170, text: 'Der Hörer ist sauber aufgelegt. Eine Wahlwiederholung hat das Ding nicht.' },
        { id: 'tuer', name: 'Archivtür', x: 1665, y: 410, b: 170, h: 270, nah: (z) => (z.archiv ? null : 'tuer'), tu: 'insArchiv' },
        { id: 'sofa', name: 'Sofa', x: 1430, y: 700, b: 480, h: 270, text: 'Zwischen den Polstern: zwei Plektren, ein Kaugummi und 4 Schilling 50.' },
      ],
    },
    archiv: {
      name: 'Bandarchiv', bild: 'archiv.jpg', offen: (z) => z.archiv, licht: { rgb: [25, 200, 190], hell: 80 },
      effekte: [{ art: 'schein', x: 960, y: 60, r: 460, farbe: '25,224,208', staerke: .14, flackern: .7 }, { art: 'schein', x: 765, y: 540, r: 260, farbe: '255,184,112', staerke: .16, flackern: .1 }, { art: 'staub', x: 600, y: 250, b: 700, h: 420, menge: 34 }],
      stellen: [
        { id: 'buch', name: 'Studiobuch', x: 780, y: 630, b: 240, h: 80, nah: 'buch' },
        { id: 'nord', name: 'Regal Studio Nord', x: 580, y: 180, b: 370, h: 320, nah: 'regalNord' },
        { id: 'violett', name: 'Regal Violett', x: 970, y: 180, b: 220, h: 380, text: 'Aufnahmen von 1984 bis 1986. Ordentlich, vollständig, uninteressant.' },
        { id: 'karton', name: 'Karton 8303', x: 1105, y: 565, b: 115, h: 120, wenn: (z) => z.karton, nah: 'karton' },
        { id: 'kasten', name: 'Karteikasten', x: 1105, y: 565, b: 115, h: 120, wenn: (z) => !z.karton, text: 'Leihkarten. Unter „Falk“ steckt nur ein Trennblatt.' },
        { id: 'links', name: 'Linke Regale', x: 0, y: 200, b: 540, h: 760, text: 'Hunderte Bänder. Blaskapellen, Werbung, Hörspiele.' },
        { id: 'rechts', name: 'Rechte Regale', x: 1380, y: 200, b: 540, h: 760, text: 'Kisten voller Zweitkopien. Hier würde man Wochen suchen.' },
        { id: 'schachteln', name: 'Schachteln', x: 580, y: 585, b: 130, h: 180, text: 'Leere Spulen und ein Karton Ersatzsicherungen.' },
      ],
    },
  },

  nahansichten: { steckfeld: A.steckfeld, deck: A.deck, kuvert: A.kuvert, interviews: A.interviews, tafel: A.tafel, notenblatt: A.notenblatt, pult: A.pult, schritte: A.schritte, foto: A.foto, tuer: A.tuer, buch: A.buch, regalNord: A.regalNord, karton: A.karton, master: A.master },

  gegenstaende: {
    foto: { name: 'Altes Foto', text: 'Klebte hinter dem Verstärker.', nah: 'foto' },
    schluessel: { name: 'Flacher Schlüssel', text: 'Anhänger: „Bandarchiv“.' },
  },
  beweise: {
    kassette_geschnitten: { titel: 'Die Kassette ist geschnitten', text: 'Die Forderung besteht aus sechs Stücken alter Interviews. Vicky hat diese Sätze nie am Stück gesprochen.' },
    vicky_freiwillig: { titel: 'Vicky ging allein', text: 'Die Raummikrofone hörten in der Nacht auf Freitag nur eine Person. Vicky holte ihren Mantel, telefonierte um 2:06 Uhr und sperrte um 2:14 Uhr mit eigenem Schlüssel ab. Kein Zwang.' },
    foto_jonas: { titel: 'Foto: Vicky und Jonas, 1982', text: 'Auf der Rückseite: „Für V. Unser Lied. J.“ Dazu in frischer Tinte ein Hinweis von Vicky.' },
    studiobuch_1983: { titel: 'Studiobuch von Studio Nord, 1983', text: 'J.F. (Text und Musik): „Stadt aus Glas“, „Letzte Tram“, „Regen auf Magenta“, „Neonherz“. H.B.: „Kaugummiliebe“, „Sonne aus der Dose“. Jonas Falks letztes Band vom 11. März 1983 (19 cm/s, Charge 4471) kam nie zurück. Der Master von 1986 (38 cm/s) liegt auf genau diesem Band.' },
    streichholzbrief_galaxy: { titel: 'Streichholzbrief der Spielhalle Galaxy', text: 'Innen, in Vickys Schrift: „Er war hier immer der Erste. Schau auf die Liste.“' },
  },

  raetsel: [
    { id: 'steckfeld', name: 'Das Steckfeld', hinweise: ['Jeder von euch hat einen halben Merkzettel. Legt zuerst fest, wohin die Bandmaschine führt.', 'Die Bandmaschine geht an den Oszillografen, das Pult an den Verstärker. Bleiben Kassette und Hallgerät für die beiden Kanäle. Rot steckt links von Blau.', 'Rot: Kassette zu Kanal 1. Blau: Hallgerät zu Kanal 2. Grün: Pult-Ausgang zum Verstärker. Gelb: Bandmaschine zum Oszillografen.'] },
    { id: 'schnitte', name: 'Die Schnitte', offen: (z) => z.strom, hinweise: ['Eine sieht die linke, der andere die rechte Spur. Lest euch die Zählerstände der Sprünge vor.', 'Jede Spur hat elf Sprünge, aber nur fünf stehen auf beiden Spuren an derselben Stelle. Der erste liegt zwischen 35 und 50.', 'Marken bei 041, 088, 139, 187 und 246.'] },
    { id: 'herkunft', name: 'Sechs Stücke', offen: (z) => z.zerlegt, hinweise: ['Jeder Satz kommt in mindestens zwei Interviews vor. Das Geräusch im Hintergrund entscheidet.', 'Im Aufnahmeraum hängt eine Tafel mit Klangbildern. Bestimmt für jedes Stück den Ort und sucht das Interview, das dort geführt wurde.', 'Donauinsel live, Über den Dächern, Linie 5, Eine Stunde Vicky, Wiener Melange, Abfahrt.'] },
    { id: 'mischung', name: 'Die Mischung', offen: (z) => z.strom, hinweise: ['Im Aufnahmeraum liegen zwei Seiten Notizen am Synthesizer. Jeder von euch sieht eine.', 'Beginnt mit der Stimme: Sie ist eine gerade Zahl, und Gitarre und Chor hängen direkt an ihr. Alle sechs Regler zusammen ergeben 36.', 'Schlagzeug 8, Bass 6, Synthesizer 4, Gitarre 5, Chor 3, Stimme 10.'] },
    { id: 'schritte', name: 'Die Nacht auf Freitag', offen: (z) => z.gemischt, hinweise: ['Die Bandmaschine hat Pegelstreifen ausgedruckt. Lest euch zu jeder Uhrzeit alle fünf Werte vor.', 'Ein Wert von 5 heißt: genau ein Feld neben diesem Mikrofon. Beginnt immer mit dem höchsten Wert und prüft dann die anderen.', 'Gesangsmikro, Garderobe, Telefon, Gitarrenverstärker, Mischpult, Hintertür.'] },
    { id: 'versteck', name: 'Vier Minuten', offen: (z) => z.gegangen, hinweise: ['An einer Station blieb Vicky auffallend lang.', 'Von 2:08 bis 2:12 Uhr stand sie an der vierten Station. Seht dort im Aufnahmeraum nach.', 'Untersucht den Gitarrenverstärker.'] },
    { id: 'archivtuer', name: 'Die Archivtür', offen: (z) => z.foto, hinweise: ['Lest die Rückseite des Fotos in der Tasche. Welche Bänder habt ihr gehört?', 'Die Kassette besteht aus Stücken von sechs nummerierten Interviewbändern.', 'Der Code ist 725914, die Bandnummern in der Reihenfolge der Sätze.'] },
    { id: 'sitzung', name: 'Jonas’ letztes Band', offen: (z) => z.archiv, hinweise: ['Die Randnotizen im Studiobuch ergeben zusammen einen vollständigen Wochenplan. Tragt ein, was sicher ist.', 'Jonas war am Freitag da, der Chor am Montag, die Blaskapelle am Dienstag. Rot trägt 8305, das Hörspiel 8301.', 'Karton 8303 mit grünem Etikett.'] },
    { id: 'charge', name: 'Dasselbe Band', offen: (z) => z.karton, hinweise: ['Auf der Einlagekarte steht eine Chargennummer.', 'Die Masterkartons stehen in der Regie, links auf dem Schrank. Jeder sieht nur einen Teil davon.', 'Master B, „Neonherz“, Charge 4471.'] },
  ],

  aktionen: {
    stecken(ctx, { farbe, reihe, i }) {
      const s = ctx.z.steck, k = reihe === 'q' ? 0 : 1;
      if (ctx.z.strom || !s[farbe] || !(i >= 0 && i < 4)) return;
      if (s[farbe][k] === i) { s[farbe][k] = null; return; }
      for (const f of Object.keys(s)) if (s[f][k] === i) s[f][k] = null;
      s[farbe][k] = i;
    },
    einschalten(ctx) {
      const z = ctx.z; if (z.strom) return { ok: true };
      const alle = Object.values(z.steck).flat();
      if (alle.includes(null)) { ctx.sage('Es bleiben Buchsen leer.'); return { ok: false }; }
      if (!Object.entries(D.STECK).every(([f, p]) => gleich(p, z.steck[f]))) { ctx.sage('Es pfeift und kracht. Schnell wieder aus!'); ctx.strafe(20); return { ok: false }; }
      z.strom = true; ctx.geloest('steckfeld'); ctx.schliesse(true); ctx.film('kassette'); return { ok: true };
    },
    marke(ctx, { t }) {
      const z = ctx.z; if (!z.strom || z.zerlegt || !(t > 0 && t < D.LAENGE)) return;
      const i = z.schnitte.indexOf(t);
      if (i >= 0) z.schnitte.splice(i, 1); else if (z.schnitte.length >= 8) ctx.sage('Mehr als acht Marken fasst das Zählwerk nicht.'); else z.schnitte = [...z.schnitte, t].sort((a, b) => a - b);
    },
    zerlegen(ctx) {
      const z = ctx.z; if (z.zerlegt) return { ok: true }; if (!z.strom) return { ok: false };
      const richtig = D.SCHNITTE.filter((s) => z.schnitte.some((m) => Math.abs(m - s) <= 1)).length;
      if (richtig < D.SCHNITTE.length || z.schnitte.length !== D.SCHNITTE.length) { ctx.sage(z.schnitte.length > D.SCHNITTE.length ? 'Zu viele Marken. Mindestens eine trifft keinen Schnitt.' : 'Die Stücke passen nicht. Ein Schnitt fehlt oder sitzt falsch.'); ctx.strafe(20); return { ok: false }; }
      z.zerlegt = true; ctx.geloest('schnitte'); ctx.melde('Das Band zerfällt in sechs Stücke. Hinter jedem klingt ein anderer Ort.'); return { ok: true };
    },
    herkunft(ctx, { i, nr }) { if (ctx.z.zerlegt && !ctx.istGeloest('herkunft') && i >= 0 && i < 6 && D.INTERVIEWS.some((v) => v.nr === nr)) ctx.z.herkunft[i] = nr; },
    vergleichen(ctx) {
      const z = ctx.z; if (ctx.istGeloest('herkunft')) return { ok: true };
      if (z.herkunft.includes(null)) { ctx.sage('Zu manchen Stücken fehlt noch ein Interview.'); return { ok: false }; }
      if (!gleich(z.herkunft, D.HERKUNFT)) { ctx.sage('Mindestens ein Stück passt nicht, im Wortlaut oder im Klang.'); ctx.strafe(30); return { ok: false }; }
      ctx.geloest('herkunft'); ctx.beweis('kassette_geschnitten'); ctx.film('geschnitten'); return { ok: true };
    },
    regler(ctx, { i, v }) { if (ctx.z.strom && !ctx.z.gemischt && i >= 0 && i < 6 && Number.isInteger(v) && v >= 0 && v <= 10) ctx.z.mix[i] = v; },
    mischen(ctx) {
      const z = ctx.z; if (z.gemischt) return { ok: true };
      const s = z.mix.reduce((a, b) => a + b, 0);
      if (!gleich(z.mix, D.MIX)) { ctx.sage(s > D.SUMME ? 'Alles verzerrt, die Summe ist zu laut.' : s < D.SUMME ? 'Zu dünn, die Summe liegt unter null.' : 'Die Lautstärke stimmt, das Verhältnis noch nicht.'); return { ok: false }; }
      z.gemischt = true; ctx.geloest('mischung'); ctx.film('speicher'); return { ok: true };
    },
    bandmaschine(ctx) { if (ctx.z.gemischt) ctx.oeffne('schritte'); else ctx.sage('Eine große Bandmaschine. Der Papierschacht für die Pegelstreifen ist leer.'); },
    weg(ctx, { i, id }) { if (ctx.z.gemischt && !ctx.z.gegangen && i >= 0 && i < 6 && D.PUNKTE[id]) ctx.z.weg[i] = id; },
    wegPruefen(ctx) {
      const z = ctx.z; if (z.gegangen) return { ok: true };
      if (z.weg.includes(null)) { ctx.sage('Es fehlen noch Stationen.'); return { ok: false }; }
      if (!gleich(z.weg, D.WEG)) { ctx.sage('Der Weg passt nicht zu allen fünf Streifen.'); ctx.strafe(30); return { ok: false }; }
      z.gegangen = true; ctx.geloest('schritte'); ctx.beweis('vicky_freiwillig'); ctx.film('allein'); return { ok: true };
    },
    verstaerker(ctx) {
      const z = ctx.z;
      if (z.foto) { ctx.sage('Die Rückwand ist offen. Mehr ist da nicht.'); return; }
      if (!z.gegangen) { ctx.sage('Ein alter Gitarrenverstärker. Er brummt leise vor sich hin.'); return; }
      z.foto = true; ctx.geloest('versteck'); ctx.nimm('foto'); ctx.nimm('schluessel'); ctx.beweis('foto_jonas'); ctx.film('foto');
    },
    tuer(ctx, { code }) {
      const z = ctx.z; if (z.archiv) return { ok: true };
      if (!ctx.hat('schluessel')) { ctx.sage('Ohne Schlüssel bewegt sich hier gar nichts.'); return { ok: false }; }
      if (code !== D.ARCHIVCODE) { ctx.sage('Der Schlüssel passt, aber die Walzen sperren.'); return { ok: false }; }
      z.archiv = true; ctx.geloest('archivtuer'); ctx.verbrauche('schluessel'); ctx.szene('archiv'); ctx.schliesse(true); ctx.film('archiv'); return { ok: true };
    },
    insArchiv(ctx) { if (ctx.z.archiv) ctx.szene('archiv', false); },
    tafel(ctx, { d, feld, v }) { const z = ctx.z; if (z.archiv && !z.karton && z.tafel[d] && ['k', 'n', 'f'].includes(feld) && (v === null || (v >= 0 && v < 5))) z.tafel[d][feld] = v; },
    ziehen(ctx, { n, f }) {
      const z = ctx.z; if (z.karton) return { ok: true }; if (!z.archiv) return { ok: false };
      if (n !== D.KARTON[0] || f !== D.KARTON[1]) { ctx.sage('Darin liegt eine fremde Aufnahme. Das ist nicht Jonas’ Karton.'); ctx.strafe(30); return { ok: false }; }
      z.karton = true; ctx.geloest('sitzung'); ctx.beweis('streichholzbrief_galaxy'); ctx.schliesse(); ctx.film('karton'); return { ok: true };
    },
    charge(ctx, { k }) {
      const z = ctx.z; if (z.ende) return { ok: true }; if (!z.karton) return { ok: false };
      if (D.MASTER.find((m) => m.k === k)?.charge !== '4471') { ctx.sage('Andere Charge, anderes Band.'); ctx.strafe(30); return { ok: false }; }
      z.ende = true; ctx.geloest('charge'); ctx.beweis('studiobuch_1983'); ctx.film('schluss', { aktion: 'fertig' }); return { ok: true };
    },
    fertig(ctx) {
      // Beide Stränge laufen vor der Archivtür zusammen, der erste kann aber noch offen sein
      if (!ctx.hatBeweis('kassette_geschnitten')) ctx.beweis('kassette_geschnitten');
      ctx.abschluss({ titel: 'Das Tonstudio', text: 'Die Kassette ist gefälscht, Vicky ging freiwillig, und in der Spielhalle Galaxy wartet die nächste Spur.', bild: 'regie.jpg' });
    },
  },
};
