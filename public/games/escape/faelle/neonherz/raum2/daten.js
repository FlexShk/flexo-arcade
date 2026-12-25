// SPOILER. Texte, Tabellen und Lösungen der Spielhalle.

// --- Sicherungskasten: drei Leitungen zu je 10 Ampere ---
export const LEITUNGEN = [['Rot', '#ff3b4e'], ['Grün', '#3cff8f'], ['Blau', '#5aa0ff']];
export const KREISE = [
  { id: 'schrift', name: 'Leuchtschrift', a: 5 }, { id: 'links', name: 'Automaten links', a: 6 }, { id: 'rechts', name: 'Automaten rechts', a: 7 }, { id: 'hinter', name: 'Hinterzimmer', a: 4 },
  { id: 'wechsler', name: 'Jetonwechsler', a: 2 }, { id: 'faecher', name: 'Schließfächer', a: 3 }, { id: 'luft', name: 'Lüftung', a: 3 },
];
// Rückgabe: '' wenn alles hält, sonst was passiert
export function stromTest(l) {
  if (KREISE.some((k) => l[k.id] == null)) return 'Es klackt, aber die Halle bleibt dunkel. Es hängt noch nicht jeder Stromkreis an einer Leitung.';
  for (let i = 0; i < 3; i++) if (KREISE.reduce((s, k) => s + (l[k.id] === i ? k.a : 0), 0) > 10) return `Funken! Die Sicherung ${LEITUNGEN[i][0]} fliegt, dort hängt zu viel dran.`;
  if (l.schrift === l.luft) return 'Kurz wird es hell, dann bringt die Lüftung die Leuchtschrift zum Flackern. Der Hauptschalter fällt.';
  if (l.links === 0 || l.rechts === 0) return 'Die alte rote Leitung riecht verschmort. Der Hauptschalter fällt.';
  if (l.hinter === 2) return 'Im Hinterzimmer knallt es. Der Hauptschalter fällt.';
  return '';
}

// --- Bestenliste und Schließfächer ---
export const TAFEL = [
  ['Sternenfall', '#ff2e88', [['BIT', 241580], ['REX', 198310], ['MIA', 176940], ['ZAP', 120050], ['ACE', 98720]]],
  ['Grottenkönig', '#ffc21f', [['ZAP', 203140], ['REX', 187460], ['BIT', 154900], ['ACE', 133270], ['MIA', 101630]]],
  ['Turbo Pilot', '#19e0d0', [['ACE', 318250], ['MIA', 264170], ['BIT', 251090], ['REX', 207730], ['ZAP', 188400]]],
  ['Blockade', '#4de04a', [['MIA', 95260], ['ZAP', 88130], ['ACE', 71940], ['REX', 66580], ['BIT', 40310]]],
  ['Mondfalle', '#b58aff', [['REX', 143820], ['BIT', 139050], ['MIA', 127690], ['ZAP', 90440], ['ACE', 82160]]],
];
export const FAECHER = {
  3: { code: '1580', text: 'Drei Skripten über Volkswirtschaft und eine angebissene Wurstsemmel. Für den Fall nicht wichtig.' },
  7: { code: '8130', text: 'Eine mehlige Schürze und ein Wecker, gestellt auf halb drei. Für den Fall nicht wichtig.' },
  12: { code: '8250', text: 'Ein Stadtplan, ein Taschenrechner und ein Säckchen Zehner. Für den Fall nicht wichtig.' },
  15: { code: '7460' },
  18: { code: '7690', text: 'Weiße Schuhe und ein Glas voller Trinkgeld. Für den Fall nicht wichtig.' },
};
export const HEFT = [
  ['Der Bäcker kommt vor der Frühschicht. Sein Fach hat eine Nummer mit nur einer Ziffer. ACE ist er nicht.',
    'Wer am liebsten Grottenkönig spielt, hat das Fach gleich rechts neben dem Turbo-Pilot-Spieler.',
    'ZAP fährt kein Taxi und trägt keine Teller.', 'BIT hat Fach 3. Blockade ist nicht sein Stammautomat.', 'Die Kellnerin schreibt sich weder REX noch ACE.'],
  ['Fach 18 gehört dem, der bei der Mondfalle zu Hause ist.', 'Wer Taxi fährt, hat den Turbo Pilot als Stammautomaten.',
    'Von links nach rechts kommt zuerst das Fach von ACE, irgendwann danach REX, irgendwann danach MIA.', 'Der Student hat Sternenfall als Stammautomaten.',
    'Der Tontechniker hat mit Blockade nichts am Hut. *War gestern Nacht noch da, ganz blass, und hat etwas eingesperrt.*'],
];
export const RASTER = { kuerzel: ['?', 'ACE', 'BIT', 'MIA', 'REX', 'ZAP'], beruf: ['?', 'Bäcker', 'Kellnerin', 'Student', 'Taxi', 'Technik'], automat: ['?', 'Blockade', 'Grotte', 'Mondfalle', 'Sternenf.', 'Turbo P.'] };

// --- Leerlauf-Blinken der Automaten (nur am Fernseher zu sehen) ---
export const BLINKER = [
  { x: 446, farbe: '255,46,136', n: 3 }, { x: 593, farbe: '255,194,31', n: 7 }, { x: 740, farbe: '25,224,208', n: 2 }, { x: 1180, farbe: '77,224,74', n: 6 }, { x: 1327, farbe: '154,91,255', n: 4 },
];
export const TUERCODE = '5372';

// --- Heimcomputer ---
export const LISTING = [
  '10 REM KASSABUCH 86, D. KRANZ', '20 DATA 16,14,19,21,13,21,22', '30 INPUT "CODEWORT";C$', '40 IF LEN(C$)<>7 THEN 140', '50 K=3', '60 FOR I=1 TO 7', '70 READ D',
  '80 X=ASC(MID$(C$,I,1))-64', '90 IF X+K<>D THEN 140', '100 K=K+2', '110 IF K>9 THEN K=K-7', '120 NEXT I', '130 PRINT "KASSABUCH OFFEN":END', '140 PRINT "FALSCH":NEW',
];
export const CODEWORT = 'MILLION';

// --- Archiv des Doppelstern ---
export const ARCHIV = [
  ['14.06.82', 'HAR', 'SONNE AUS DER DOSE'], ['02.10.82', 'JON', 'STADT AUS GLAS'], ['05.11.82', 'DIK', 'KASSA STIMMT NIE'], ['18.12.82', 'JON', 'LETZTE TRAM'], ['08.01.83', 'HAR', 'KAUGUMMILIEBE'],
  ['29.01.83', 'JON', 'REGEN AUF MAGENTA'], ['12.02.83', 'VIC', 'NOCH EIN SPIEL'], ['04.03.83', 'JON', 'WIEDER ERSTER'], ['11.03.83 23:48', 'JON+HAR', 'NEONHERZ'], ['12.03.83', '---', 'SPERRE DURCH D.K.'],
];
export const ARCHIV_LOESUNG = [1, 3, 5, 8];
export const PLATTE = ['Neonherz', 'Kaugummiliebe', 'Letzte Tram', 'Nur geliehen', 'Stadt aus Glas', 'Sonne aus der Dose', 'Regen auf Magenta', 'Mitternachtstaxi'];
