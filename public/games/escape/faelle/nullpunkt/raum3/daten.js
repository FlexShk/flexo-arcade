// ACHTUNG SPOILER: Daten, Texte und Lösungen für Raum 3 und das Finale.

// ---- 1 Tor ------------------------------------------------------------------
export const TOR_CODE = '142212';
export const SCHICHTBUCH = [['06:10', 'Steiger, Kontrollgang'], ['13:45', 'Kältetechnik, Wartung'], ['17:20', 'Geologin, Messung'], ['19:38', 'Sicherheitsprüfung, E. Demir'], ['20:15', 'Elektriker, Notstrom']];
export const STEMPEL = [['31', '14:17'], ['22', '19:58'], ['27', '21:26'], ['14', '22:24'], ['09', '23:14']];

// ---- 2 Kühlung ----------------------------------------------------------------
export const STELLUNGEN = [[1, 3], [1, 2], [1, 1], [2, 1], [3, 1]];
export const REGALE = [
  { id: 'archiv', name: 'Archiv', grad: 42, bedarf: 8 },
  { id: 'bild', name: 'Bildspeicher', grad: 39, bedarf: 7 },
  { id: 'strom', name: 'Notstrom', grad: 30, bedarf: 4 },
  { id: 'loesch', name: 'Löschrechner', grad: 48, hoechstens: 3 },
];
export function durchfluss([a, b, c]) {
  const teil = (menge, i) => { const [l, r] = STELLUNGEN[i]; return [menge * l / (l + r), menge * r / (l + r)]; };
  const [west, ost] = teil(24, a), [archiv, loesch] = teil(west, b), [bild, strom] = teil(ost, c);
  return { archiv, loesch, bild, strom };
}
export function kuehlFehler(ventile) {
  const d = durchfluss(ventile), e = 1e-6;
  return REGALE.filter((r) => (r.bedarf ? d[r.id] < r.bedarf - e : d[r.id] > r.hoechstens + e)).map((r) => r.id);
}

// ---- 3 Prüfkette ----------------------------------------------------------------
export const KETTE_START = 37;
// Reihenfolge ist die Anzeige am Handy, nicht die Lösung
export const BLOECKE = {
  K: { zeit: '19:05', was: 'Tür entriegelt', wer: 'DEMIR-2', leser: 23, pz: 79 },
  T: { zeit: '19:01', was: 'Tür geöffnet', wer: 'NORDIN-M', leser: 23, pz: 60 },
  B: { zeit: '19:0▒', was: 'Notöffner innen gesperrt', wer: 'DEMIR-2', leser: 41, pz: 30 },
  R: { zeit: '19:02', was: 'Tür verriegelt', wer: 'DEMIR-2, Gerät LX-07', leser: 23, pz: 86 },
  W: { zeit: '19:03', was: 'Wartung begonnen', wer: 'VOSS-1', leser: 41, pz: 5 },
  G: { zeit: '19:0▒', was: 'Einträge gelöscht', wer: 'DEMIR-2', leser: 90, pz: 74 },
  A: { zeit: '19:04', was: 'Löschgas von Hand ausgelöst', wer: 'DEMIR-2', leser: 17, pz: 51 },
  M: { zeit: '19:01', was: 'Tür geöffnet', wer: 'DEMIR-2, Gerät LX-07', leser: 23, pz: 61 },
};
export const KETTE = ['M', 'R', 'B', 'A', 'K', 'G'];
export const zwei = (n) => String(n).padStart(2, '0');

// ---- 4 Ladevorgänge ---------------------------------------------------------------
export const LADUNGEN = [
  ['Seeleiten Süd', '15:02', '15:41', '8112,4', '8136,4', '2093'],
  ['Seeleiten Süd', '17:05', '17:58', '8136,4', '8167,4', '7750'],
  ['Kirchenplatz', '18:31', '19:20', '2904,7', '2922,9', '6641'],
  ['Seeleiten Süd', '18:38', '19:14', '8167,4', '8191,4', '4417'],
  ['Steg Ost', '18:50', '19:25', '5520,1', '5544,1', '3108'],
  ['Seeleiten Süd', '20:40', '21:16', '8191,4', '8215,4', '5182'],
];
export const LADUNG_RICHTIG = 3;

// ---- 5 Standbild --------------------------------------------------------------------
export const ORTSZEIT = '20:04';
export const SONNE = [8, 11]; // Grad, richtig ist etwa 10

// ---- 6 Vier Gesichter ------------------------------------------------------------------
export const GESICHTER = [
  { id: 'mira', name: 'Mira Nordin', rolle: 'Ehefrau, Anwältin', sagt: 'Ich war es. Ich war an diesem Abend am Haus. Wir standen vor der Trennung, und jetzt erbe ich alles.', belege: ['alibi_mira'], nach: 'Zu weit weg. Auch für jedes WLAN.' },
  { id: 'elif', name: 'Elif Demir', rolle: 'Sicherheitschefin', sagt: 'Ich war es. Mein Schlüssel hat die Tür geöffnet, mein Konto hat das Protokoll gelöscht. Was braucht ihr noch?', belege: ['elif_zugang_missbraucht', 'stollenbuch'], nach: 'Ein Schlüssel ist keine Hand. Sie war hier im Berg.' },
  { id: 'voss', name: 'Konstantin Voss', rolle: 'Investor', sagt: 'Ich war es. Als Einziger habe ich mich für den Call entschuldigt. Der Verkauf drohte zu platzen, und niemand hat gefragt, wo ich war.', belege: ['alibi_voss'], nach: 'Zwei Menschen haben gefragt. Und Papier lässt sich nicht nachrechnen.' },
  { id: 'samuel', name: 'Samuel Achter', rolle: 'Mitgründer, Technikchef', sagt: 'Ich kann es nicht gewesen sein. Um 21:04 Uhr war ich in Lissabon. Zwei Vorstände haben mich gesehen, live und in Farbe.', belege: ['fenster_lissabon'], nach: 'Gesehen haben sie ein Bild. Nur die Sonne war nicht eingeweiht.' },
];

// ---- 7 Anklage --------------------------------------------------------------------------
export const ANKLAGE = {
  taeter: { frage: 'Wer hat Jakob Nordin getötet?', beleg: 'Was führt zu dieser Person?', wahl: { mira: 'Mira Nordin', voss: 'Konstantin Voss', elif: 'Elif Demir', samuel: 'Samuel Achter' } },
  mittel: { frage: 'Womit?', beleg: 'Was belegt das?', wahl: { gas: 'Löschgas im verriegelten Raum', strom: 'Stromschlag am Server', kaelte: 'Ausfall der Klimaanlage', gift: 'Gift im Glas' } },
  quelle: { frage: 'Welche Quelle hat das Alibi vorgetäuscht?', beleg: 'Was entlarvt sie?', wahl: { buch: 'Schichtbuch im Berg', video: 'Videobild im Vorstandscall', sportuhr: 'Sportuhr und Seekamera', scan: 'Körperscan im Studio' } },
  motiv: { frage: 'Warum?', beleg: 'Was belegt das Motiv?', wahl: { erbe: 'Das Erbe', verkauf: 'Der geplatzte Verkauf', daten: 'Gestohlene Patientendaten', rache: 'Eine Kündigung' } },
};
const RECHT = {
  taeter: ['samuel', ['ladebeleg_mietwagen', 'original_protokoll']], mittel: ['gas', ['loeschgas', 'original_protokoll']],
  quelle: ['video', ['fenster_lissabon']], motiv: ['daten', ['patientendaten']],
};
const DENKANSTOSS = {
  taeter: { fenster_lissabon: 'Das bricht ein Alibi. Es beweist noch nicht, dass jemand am See war.', sonst: 'Wer war nahe genug am Haus? Die Person braucht einen Beleg, der sie an den Ort bindet.' },
  mittel: { tatzeit_2104: 'Das belegt, wann es geschah, nicht wie.', sonst: 'Beim Mittel zählt, woran Jakob Nordin gestorben ist.' },
  quelle: { avatar_technik: 'Das zeigt nur, dass eine Fälschung möglich ist, nicht dass es eine gab.', aufzeichnung_call: 'Das ist die Quelle selbst. Was daran kann nicht stimmen?', sonst: 'Eine Quelle zeigt etwas, das physikalisch nicht sein kann. Zeigt den Widerspruch.' },
  motiv: { einladung_vorstandscall: 'Er wollte etwas öffentlich machen. Aber was?', sonst: 'Was hätte Jakob Nordin am nächsten Tag öffentlich gemacht?' },
};
// Liefert { richtig: Anzahl, tipp: Satz zum ersten Fehler }
export function pruefeAnklage(a) {
  let richtig = 0, tipp = '';
  for (const [k, [wahl, belege]] of Object.entries(RECHT)) {
    const f = a[k] || {};
    if (f.wahl === wahl && belege.includes(f.beleg)) richtig++;
    else tipp ||= (f.wahl === wahl && DENKANSTOSS[k][f.beleg]) || DENKANSTOSS[k].sonst;
  }
  return { richtig, tipp };
}
