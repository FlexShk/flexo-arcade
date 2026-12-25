// SPOILER: alle Lösungen von Raum 3. Reine Daten und Prüfungen, ohne DOM.
export const min = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
export const uhr = (m) => { const t = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; };

// ---- 1. Lichtpult: Kanal → [Seite, Farbe], nach dem Umstecken --------------------------
export const KANAL = [['L', 'R'], ['R', 'B'], ['R', 'R'], ['L', 'B'], ['R', 'G'], ['L', 'G']];
export const POLAROIDS = { A: ['RB', 'GB'], B: ['RB', 'RGB'], C: ['B', 'GB'], D: ['RG', 'G'] }; // [links, rechts]
export const ABLAUF = ['C', 'A', 'B', 'D'];
export const pultSoll = ABLAUF.map((p) => KANAL.map(([seite, f]) => (POLAROIDS[p][seite === 'L' ? 0 : 1].includes(f) ? 1 : 0)));
export const pultStimmt = (m) => JSON.stringify(m) === JSON.stringify(pultSoll);
export const mische = (f) => `rgb(${['R', 'G', 'B'].map((c) => (f.includes(c) ? (c === 'G' ? 225 : 255) : 34)).join(',')})`;

// ---- 2. Tanzfläche: vier Lichtbilder, Reihe 0 liegt hinten bei der Kanzel ---------------
export const BILDER = [
  ['..##...', '..#...#', '#.#..##', '#.##.#.', '..#..#.', '#..###.'],
  ['.#####.', '.##.##.', '.###.#.', '..#.###', '##.###.', '##.#..#'],
  ['#.###..', '##...#.', '#...###', '#..#...', '#.#.#.#', '##...#.'],
  ['##.####', '##..###', '.#..#..', '##..###', '....###', '###.##.'],
];
export const START = { x: 3, y: 5 }, ZIEL = { x: 3, y: 0 };
export const RICHTUNG = { hoch: [0, -1], runter: [0, 1], links: [-1, 0], rechts: [1, 0] };
export const leuchtet = (bild, x, y) => BILDER[bild]?.[y]?.[x] === '#';
export function tanzWeg() { // kürzester Weg, für Test und Hinweis
  const q = [[START.x, START.y, 0, []]], da = new Set();
  while (q.length) {
    const [x, y, t, w] = q.shift();
    if (x === ZIEL.x && y === ZIEL.y) return w;
    for (const [r, [dx, dy]] of Object.entries(RICHTUNG)) {
      const n = (t + 1) % 4, k = [x + dx, y + dy, n].join();
      if (leuchtet(n, x + dx, y + dy) && !da.has(k)) { da.add(k); q.push([x + dx, y + dy, n, [...w, r]]); }
    }
  }
  return null;
}

// ---- 3. Sendeplan und Kassetten -----------------------------------------------------------
export const SENDEPLAN = [
  ['0:00:00', 'Nachrichten', '3:30'], ['', 'Begrüßung', '1:45'], ['', 'Lied: Sonne aus der Dose', '3:52'],
  ['', 'Hörertelefon', '7:20'], ['', 'Lied: Kaugummiliebe', '4:05'], ['', '???  (sag ich euch live. M.)', '– – –'], ['0:24:20', 'Verkehrsfunk (fix!)', '2:00'],
];
export const ZAEHLER = [['050', '1:24'], ['100', '2:52'], ['150', '4:24'], ['200', '6:00'], ['250', '7:40'], ['300', '9:24'], ['350', '11:12'], ['400', '13:04']];
export const KASSETTEN = [
  { id: 'weiss', farbe: '#e8dcc4', name: 'Weiß', text: 'Nur Rauschen', von: '050', bis: '200', probe: 'Es rauscht. Dann rauscht es weiter. Die Beschriftung ist ehrlich.' },
  { id: 'tuerkis', farbe: '#19e0d0', name: 'Türkis', text: 'Jingles, alt', von: '100', bis: '250' },
  { id: 'gelb', farbe: '#ffb13b', name: 'Gelb', text: 'Mitschnitt Mai', von: '150', bis: '300', probe: 'Moni im Gespräch mit einem Briefmarkensammler. Es geht um Zähnung.' },
  { id: 'rosa', farbe: '#ff6fae', name: 'Rosa', text: 'Omas Achtziger', von: '200', bis: '350', probe: 'Ein Akkordeon, viele Gläser, sehr viel „Hoch soll sie leben“.' },
];
export const KASSETTE_RICHTIG = 'tuerkis';

// ---- 4. Videobänder. Alle Zeiten sind die Anzeige im Bild ---------------------------------
export const BAENDER = {
  bar: { name: 'Band 1: Bar', von: min('00:40'), bis: min('02:40'), fehler: 60, szenen: [
    ['00:47', '00:52', 'paar'], ['01:00', '01:02', 'konfetti'], ['01:11', '01:15', 'rot'], ['01:24', '01:48', 'harry'], ['01:59', '02:08', 'paar'], ['02:20', '02:27', 'weiss']] },
  tuer: { name: 'Band 2: Eingang', von: min('23:40') - 1440, bis: min('02:10'), fehler: -9, szenen: [
    ['23:43', '23:43', 'paarrein'], ['23:51', '23:52', 'konfetti'], ['00:12', '00:12', 'harryrein'], ['00:27', '00:27', 'rotraus'], ['00:33', '00:33', 'weissraus'],
    ['00:41', '00:41', 'harryraus'], ['01:20', '01:20', 'weissrein'], ['01:38', '01:38', 'paarraus'], ['01:53', '01:53', 'harryzurueck']] },
};
const tag = (b, s) => { const m = min(s); return m > b.bis ? m - 1440 : m; };
for (const b of Object.values(BAENDER)) b.szenen = b.szenen.map(([a, c, art]) => ({ von: tag(b, a), bis: tag(b, c), art }));
export const szeneBei = (band, m) => BAENDER[band].szenen.find((s) => m >= s.von && m <= s.bis)?.art || 'leer';
export const VIDEO_SOLL = ['00:32', '00:50', '02:02'];

// ---- 5. Goldene Platten und Tresor -----------------------------------------------------------
export const PLATTEN = [ // von links nach rechts an der Wand
  { titel: 'Kaugummiliebe', nr: 55, datum: 'Mai 1984' }, { titel: 'Regen auf Magenta', nr: 68, datum: 'August 1986' }, { titel: 'Stadt aus Glas', nr: 41, datum: 'Jänner 1986' },
  { titel: 'Sonne aus der Dose', nr: 29, datum: 'Juli 1985' }, { titel: 'Neonherz', nr: 17, datum: 'April 1986' },
];
export const TRESOR_SOLL = [41, 17, 68];

// ---- 6. Masterband -----------------------------------------------------------------------------
export const SPUREN = ['Schlagzeug', 'Bass', 'Synthesizer', 'frei', 'Gitarre', 'Chor', 'frei', 'Vicky, Gesang'];
export const PEGEL = [.8, .7, .75, 0, .6, .5, .42, .85];
export const MASCHINE_SOLL = { spur: 7, rueckwaerts: true, tempo: 19 };
// In Sprechreihenfolge. Der Zähler läuft beim Lied vorwärts, das Gespräch liegt also umgekehrt.
export const STREIFEN = [
  ['sperr die tür wieder auf harry', 412], ['zuerst unterschreibst du mir die lieder', 398], ['nie im leben die sind von mir', 377], ['dann singt sie eben keiner mehr', 351],
  ['was willst du mit dem feuerzeug', 336], ['harry da steht überall lösungsmittel', 309], ['das band läuft noch alles ist drauf', 287], ['bänder brennen jonas', 264],
].map(([t, z]) => ({ text: t, zaehler: z }));
export const STREIFEN_MISCHUNG = [5, 0, 3, 6, 1, 7, 4, 2]; // Anzeige, abwechselnd auf zwei Handys verteilt
export const rueckwaerts = (t) => [...t].reverse().join('').toUpperCase();

// ---- Finale --------------------------------------------------------------------------------------
export const ROLLEN = { moerder: 'Mörder von 1983', helfer: 'Helfer der Kassette', informant: 'Eingeweiht, will senden', trittbrett: 'Trittbrettfahrer' };
export const FRAGEN = {
  harry: { soll: 'moerder', belege: ['harry_falsche_aussage', 'masterband_rueckwaerts'] },
  tom: { soll: 'helfer', belege: ['tom_helfer'] },
  moni: { soll: 'informant', belege: ['moni_bandkopie'] },
  dieter: { soll: 'trittbrett', belege: ['zweite_forderung_dieter'] },
  vicky: { frage: 'Was ist mit Vicky geschehen?', soll: 'selbst', belege: ['vicky_freiwillig', 'kassette_geschnitten', 'tom_helfer', 'moni_bandkopie'], wahl: {
    entfuehrt: 'Sie wurde für Lösegeld entführt.', werbung: 'Ihr Manager versteckt sie als Werbegag.', selbst: 'Sie hat ihr Verschwinden selbst inszeniert.', flucht: 'Sie ist mit dem Lösegeld ins Ausland geflohen.' } },
  band: { frage: 'Was liegt unter dem Lied?', soll: 'streit', belege: ['masterband_rueckwaerts'], wahl: {
    fassung: 'Eine frühere Fassung von „Neonherz“.', gestaendnis: 'Ein Geständnis von Vicky.', streit: 'Jonas Falks letzter Streit, mit seinem Mörder.', probe: 'Toms Schnittproben für die Kassette.' } },
  lieder: { frage: 'Von wem stammen Vickys Hits?', soll: 'jonas', belege: ['studiobuch_1983', 'bestenliste_jon'], wahl: {
    harry: 'Von Harry Brunner.', vicky: 'Von Vicky selbst.', jonas: 'Von Jonas Falk.', tom: 'Von Tom Reiter.' } },
};
export const PERSONEN = { harry: 'Harry Brunner', tom: 'Tom Reiter', moni: 'Moni Keller', dieter: 'Dieter Kranz' };
export function pruefeAnklage(a) {
  const falsch = [], beleg = [];
  for (const [id, f] of Object.entries(FRAGEN)) {
    if (a[id]?.wahl !== f.soll) falsch.push(id); else if (!f.belege.includes(a[id]?.beweis)) beleg.push(id);
  }
  return { falsch, beleg, gut: Object.keys(FRAGEN).length - falsch.length - beleg.length };
}
