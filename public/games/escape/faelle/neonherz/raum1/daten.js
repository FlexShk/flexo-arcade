// SPOILER: Rätseldaten von Raum 1, getrennt von der Anzeige. test/ rechnet die Eindeutigkeit nach.

// --- Steckfeld ---
export const FARBEN = { rot: '#ff3b4e', gelb: '#ffc531', blau: '#4a8dff', gruen: '#3cdf82' };
export const FARBNAME = { rot: 'Rot', gelb: 'Gelb', blau: 'Blau', gruen: 'Grün', weiss: 'Weiß' };
export const QUELLEN = ['Kassette', 'Bandmaschine', 'Pult Ausgang', 'Hallgerät'];
export const ZIELE = ['Kanal 1', 'Kanal 2', 'Verstärker', 'Oszillograf'];
export const STECK = { rot: [0, 0], gelb: [1, 3], blau: [3, 1], gruen: [2, 2] };
export const STECKZETTEL = [
  ['Was aus dem Pult kommt, darf nie zurück ins Pult. Sonst pfeift es euch die Ohren weg.', 'Blau endet im Pult, kommt aber nicht von der Kassette.', 'Gelb steckt nicht im Pult-Ausgang.'],
  ['Die Bandmaschine hängt zur Kontrolle immer direkt am Oszillografen.', 'In der unteren Reihe steckt Rot weiter links als Blau.', 'Vier Kabel, acht Buchsen. Keine bleibt leer.'],
];

// --- Schnitte: Zählwerk 0 bis 300, Netzbrummen mit Sprüngen ---
export const LAENGE = 300;
export const SCHNITTE = [41, 88, 139, 187, 246];
export const SPURFEHLER = [[22, 63, 112, 164, 221, 270], [31, 73, 124, 172, 207, 262]];
const SPRUNG = [2.7, 3.5, 3.1, 2.9, 3.4, 2.8, 3.3, 3.0, 3.6, 2.75, 3.2];
export function brummen(spur) {
  const orte = [...SCHNITTE, ...SPURFEHLER[spur]].sort((a, b) => a - b), phasen = [];
  let p = .9 + spur * .3;
  orte.forEach((o, i) => {
    let d = SPRUNG[(i * 3 + spur * 4) % SPRUNG.length];
    // Sprung immer deutlich sichtbar: Phase so wählen, dass die Welle hörbar versetzt weiterläuft
    while (Math.abs(Math.sin(Math.PI * o + p + d) - Math.sin(Math.PI * o + p)) < 1.05) d += .15;
    p += d; phasen.push([o, p]);
  });
  const start = .9 + spur * .3;
  return (t) => { let q = start; for (const [o, f] of phasen) { if (t >= o) q = f; else break; } return Math.sin(Math.PI * t + q); };
}
// Stimme überlagert das Brummen, aber nie nahe an einem Sprung
export function stimme(spur) {
  const orte = [...SCHNITTE, ...SPURFEHLER[0], ...SPURFEHLER[1]];
  const frei = (t) => Math.min(1, Math.max(0, (Math.min(...orte.map((o) => Math.abs(o - t))) - 3) / 2));
  return (t) => frei(t) * (.55 + .45 * Math.sin(t * .37 + spur)) * (Math.sin(t * 9.1 + spur) * .5 + Math.sin(t * 14.3) * .35 + Math.sin(t * 23.7 + 2) * .3);
}

// --- Herkunft der sechs Stücke ---
export const GERAEUSCHE = {
  Regen: [1, 2, 3, 5, 7, 8, 8, 7], Publikum: [3, 6, 8, 8, 6, 4, 2, 1], Straßenbahn: [8, 7, 4, 1, 1, 7, 2, 1],
  Kaffeehaus: [1, 3, 5, 3, 1, 5, 8, 6], 'Leeres Studio': [1, 0, 1, 0, 0, 0, 1, 0], Bahnhofshalle: [5, 7, 2, 6, 2, 6, 2, 1],
};
export const STUECKE = [
  { text: 'Hört mir gut zu.', klang: [3, 6, 7, 8, 6, 3, 2, 1] },
  { text: 'Ich bin in seiner Gewalt.', klang: [1, 1, 3, 5, 7, 7, 8, 7] },
  { text: 'Zwei Millionen', klang: [8, 7, 3, 1, 2, 7, 2, 0] },
  { text: 'bis Samstag um Mitternacht.', klang: [1, 1, 0, 0, 1, 0, 1, 1] },
  { text: 'Keine Polizei.', klang: [1, 3, 5, 2, 1, 6, 8, 6] },
  { text: 'Sonst komme ich nie mehr zurück.', klang: [5, 7, 3, 6, 1, 6, 2, 1] },
];
export const INTERVIEWS = [
  { nr: 1, titel: 'Wiener Melange', ort: 'Kaffeehaus', kopf: 'Café Zirkus, Nachmittag. Am Nebentisch wird abserviert.', text: 'Mein erster Auftritt? In einem Keller in Ottakring. Um zwei in der Früh haben wir noch gespielt, und wissen Sie, was kam? Keine Polizei. Der Nachbar kam, im Pyjama, und wollte eine Zugabe. Seitdem glaube ich an Wien.' },
  { nr: 2, titel: 'Über den Dächern', ort: 'Regen', kopf: 'Dachterrasse in Mariahilf. Der Reporter hält den Schirm, aber nicht über das Mikrofon.', text: 'Manche Lieder schreibt man nicht, die nehmen einen. Dieses eine Lied, das hat mich. Ich bin in seiner Gewalt. Wenn ich einmal aufhöre zu singen, dann richtig. Sonst komme ich nie mehr zurück, hab ich als Kind zur Mama gesagt, als ich ans Meer wollte.' },
  { nr: 3, titel: 'Frühstück mit Vicky', ort: 'Kaffeehaus', kopf: 'Hotel Bristolia, Frühstückssaal, Hochbetrieb am Buffet.', text: 'Eier im Glas, Semmel, schwarzer Kaffee. Und jetzt hört mir gut zu, liebe Kinder da draußen: Übt eure Tonleitern! Ich hab es nie getan und muss jetzt jeden Tag doppelt so lang arbeiten.' },
  { nr: 4, titel: 'Abfahrt', ort: 'Bahnhofshalle', kopf: 'Westbahnhof, große Halle, zehn Minuten vor dem Nachtzug.', text: 'Ich fahre immer mit leichtem Gepäck. Und ich drehe mich beim Einsteigen nicht um. Sonst komme ich nie mehr zurück, sagt meine Oma, das bringt Unglück. Die Platte? Die ist bis Samstag um Mitternacht fertig, versprochen.' },
  { nr: 5, titel: 'Linie 5', ort: 'Straßenbahn', kopf: 'Gespräch auf der hinteren Plattform, eine Runde durch die Stadt.', text: 'Früher bin ich hier schwarzgefahren. Heute kleben sie mein Gesicht auf den Wagen. Zwei Millionen Fahrgäste, hat der Schaffner gesagt, sehen das jeden Monat. Und keiner erkennt mich, wenn ich eine Haube aufhabe.' },
  { nr: 6, titel: 'Goldene Note', ort: 'Publikum', kopf: 'Preisverleihung, ausverkaufter Saal.', text: 'Danke, danke! Zwei Millionen verkaufte Singles, das kann ich mir gar nicht vorstellen. Harry sagt, das sind drei Lastwagen voll. Diesen Preis widme ich jemandem, der heute nicht hier sein kann.' },
  { nr: 7, titel: 'Donauinsel live', ort: 'Publikum', kopf: 'Zwischen zwei Liedern, Bühnenmikrofon, letzter Abend der Tournee.', text: 'Wien, hört mir gut zu! Das nächste Lied singt ihr. Keine Angst, es gibt keine Noten und keine Polizei. Tom, mach mich leiser und die Leute lauter. Noch lauter!' },
  { nr: 8, titel: 'Nachtwelle, Folge 41', ort: 'Leeres Studio', kopf: 'Moni Keller im Radiostudio, nach Mitternacht, nur zwei Mikrofone.', text: 'Du fragst, warum ich das Lied jeden Abend singe, Moni? Ich bin in seiner Gewalt, seit ich es zum ersten Mal gehört habe. Nein, nicht im Studio. In einer Küche, auf einer Gitarre mit fünf Saiten.' },
  { nr: 9, titel: 'Eine Stunde Vicky', ort: 'Leeres Studio', kopf: 'Aufzeichnung im Funkhaus, schalldichter Raum.', text: 'Mein Tag? Aufstehen gegen Mittag. Singen bis zum Abend. Und am Wochenende gehöre ich mir, da bin ich bis Samstag um Mitternacht für niemanden zu sprechen. Danach ein bisserl schon.' },
];
export const HERKUNFT = [7, 2, 5, 9, 1, 4]; // Bandnummern in der Reihenfolge der Stücke
export const ARCHIVCODE = HERKUNFT.join('');

// --- Mischung ---
export const KANAELE = ['Schlagzeug', 'Bass', 'Synthesizer', 'Gitarre', 'Chor', 'Stimme'];
export const MIX = [8, 6, 4, 5, 3, 10];
export const SUMME = 36;
export const MIXZETTEL = [
  ['Die Stimme steht ganz vorn. Nichts ist lauter.', 'Der Bass sitzt genau in der Mitte zwischen Schlagzeug und Synthesizer.', 'Keine zwei Regler stehen gleich hoch.'],
  ['Die Gitarre: genau halb so weit offen wie die Stimme.', 'Der Chor zwei Striche unter der Gitarre.', 'Das Schlagzeug liegt über dem Synthesizer. Und die Summe muss genau auf 0 stehen, nicht darunter, nicht darüber.'],
];

// --- Schritte: Grundriss 8×6 Felder ---
export const MIKROS = [[1, 1], [6, 1], [3, 3], [1, 5], [6, 5]];
export const PUNKTE = {
  gesang: ['Gesangsmikro', 0, 1], garderobe: ['Garderobe', 5, 0], telefon: ['Telefon', 2, 3], verstaerker: ['Gitarrenverstärker', 4, 3], pult: ['Mischpult', 5, 4], hintertuer: ['Hintertür', 7, 4],
  archiv: ['Archivtür', 0, 4], klavier: ['Klavier', 3, 4], schlagzeug: ['Schlagzeug', 5, 2], sofa: ['Sofa', 1, 2], kuehlschrank: ['Kühlschrank', 4, 1], synth: ['Synthesizer', 3, 2],
};
export const ZEITEN = ['1:52', '2:01', '2:06', '2:08', '2:13', '2:14'];
export const WEG = ['gesang', 'garderobe', 'telefon', 'verstaerker', 'pult', 'hintertuer'];
export const pegel = (punkt, mikro) => Math.max(0, 6 - Math.abs(PUNKTE[punkt][1] - MIKROS[mikro][0]) - Math.abs(PUNKTE[punkt][2] - MIKROS[mikro][1]));

// --- Studiobuch 7. bis 11. März 1983 ---
export const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag'];
export const KUNDEN = ['Jonas Falk', 'Kinderchor', 'Blaskapelle', 'Werbespot', 'Hörspiel'];
export const ETIKETTEN = { rot: '#c0343c', blau: '#3a6fd0', gruen: '#2f9a5e', gelb: '#e0b52e', weiss: '#f1ede2' };
export const NUMMERN = ['8301', '8302', '8303', '8304', '8305'];
export const BUCHNOTIZEN = [
  ['Nachtrag vom Samstag: Jonas Falk war gestern Abend unser letzter Kunde. Seine Sitzung lief noch, als es zu brennen begann.', 'Der Kinderchor war da. Am Tag darauf kam die Blaskapelle, da roch es noch nach Kakao.', 'Das rote Etikett klebt auf der höchsten Bandnummer der Woche.', 'Das Hörspiel bekam die niedrigste Nummer.', 'Falks Bandnummer ist genau um eins höher als die der Blaskapelle.'],
  ['Einen Tag das blaue Etikett, gleich am nächsten Tag das grüne.', 'Am Montag war das gelbe Etikett dran.', 'Mittwoch: Werbespot für Limonade. Achtzehn Versuche.', 'Das Band vom Dienstag hat eine kleinere Nummer als das vom Montag.'],
];
export const KARTON = ['8303', 'gruen'];
export const MASTER = [
  { k: 'A', titel: 'Stadt aus Glas', charge: '4417' }, { k: 'B', titel: 'Neonherz', charge: '4471', leer: true },
  { k: 'C', titel: 'Letzte Tram', charge: '4741' }, { k: 'D', titel: 'Regen auf Magenta', charge: '4477' },
];
