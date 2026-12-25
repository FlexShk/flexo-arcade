// SPOILER. Inhalte und Lösungen des Arbeitszimmers.

// --- Telefon ---
export const AMT = 'B27461', HAUS = 'U19308';
export const nr = (s) => (s.slice(0, 1) + ' ' + s.slice(1, 3) + '-' + s.slice(3, 4) + '-' + s.slice(4)).replace(/[ -]+$/, '');
export const VERZEICHNIS = [
  ['Fernamt, Anmeldungen', 'B 27-0-61'], ['Fernamt, Auskunft', 'B 27-4-10'], ['Fernamt, Protokollstelle (nur Behörden)', 'B 27-4-61'], ['Fernamt, Störungen', 'B 27-4-16'],
  ['Friedländer & Co., Pelze', 'R 23-1-77'], ['Friseur Fröschl', 'A 41-8-02'], ['Fröhlich, Dr. Oskar, Notar', 'U 21-6-19'],
];
export const PROTOKOLL = [
  ['20:32 – 20:36', 'Auktionshaus, Nachtportier', 'Arbeitszimmer', 'Herr Winterstein'],
  ['21:11 – 21:13', 'Hotel Imperial, Portier', 'Arbeitszimmer', 'Herr Winterstein persönlich, laut und ungehalten'],
  ['22:44 – 22:51', 'Vorzimmer', 'Graz 14-22', 'Frl. Krahl, Ferngespräch'],
  ['22:58 – 22:59', 'Vorzimmer', 'Polizeinotruf', 'Frl. Krahl'],
];

// --- Gift ---
export const GIFTE = {
  Aconitin:  ['blaugrün', 'flockt', 'orange', 'braun'],
  Arsenik:   ['gelb', 'flockt', 'farblos', 'schwarz'],
  Atropin:   ['gelb', 'klar', 'farblos', 'braun'],
  Digitalis: ['blaugrün', 'flockt', 'orange', 'farblos'],
  Morphin:   ['violett', 'klar', 'orange', 'braun'],
  Strychnin: ['violett', 'flockt', 'orange', 'farblos'],
  Zyankali:  ['blaugrün', 'flockt', 'farblos', 'schwarz'],
};
export const GIFT = 'Digitalis';
export function reaktion(probe, filter, r) {
  const g = probe === 'glas' ? GIFTE[GIFT][r] : r === 1 ? 'klar' : 'farblos';
  return r === 3 && !filter ? 'braun' : g; // Gerbstoffe im Cognac färben Reagenz IV
}

// --- Auktionskataloge: [Los, Gegenstand, Schätzpreis, Zuschlag, Käufer] ---
export const KATALOGE = {
  1908: { waehrung: 'Kronen', lose: [
    [3, 'Wandspiegel, Empire, Mahagoni', '1.000', '1.300', 'A. W.'], [7, 'Geige, Mittenwald, mit Kasten', '700', '900', 'Rothberg'], [12, 'Tabatière, Silber', '200', '260', 'A. W.'],
    [18, 'Taschenuhr, Genf, emailliert', '800', '750', 'Stadler'], [26, 'Fächer, Elfenbein, bemalt', '500', '600', 'Gfn. Thurn']] },
  1911: { waehrung: 'Kronen', lose: [
    [2, 'Schiffschronometer, London', '1.200', '1.500', 'A. W.'], [9, 'Fächer, Pariser Seide, signiert', '900', '2.000', 'A. W.'], [14, 'Spiegel, Murano', '1.500', '1.700', 'Rothberg'],
    [17, 'Bratsche, Prag', '1.100', '1.200', 'A. W.'], [23, 'Schachtisch, Nuss', '900', '1.100', 'HR Lenz']] },
  1912: { waehrung: 'Kronen', lose: [
    [5, 'Geige, Cremoneser Schule', '1.800', '2.000', 'A. W.'], [11, 'Schachspiel, Buchs und Eben', '400', '500', 'A. W.'], [16, 'Schachspiel, Elfenbein', '1.600', '1.900', 'HR Lenz'],
    [20, 'Chronometer, Genf', '700', '800', 'Stadler'], [24, 'Handspiegel, Silber', '300', '400', 'Gfn. Thurn']] },
  1922: { waehrung: 'Papierkronen', lose: [
    [4, 'Spiegel, Barock, vergoldet', '2.500.000', '3.900.000', 'A. W.'], [8, 'Standuhr, Wien, nussfurniert', '3.000.000', '4.100.000', 'A. W.'], [13, 'Geige, Wien', '5.000.000', '5.200.000', 'Dir. Nagl'], [21, 'Fächer, Spitze', '900.000', '700.000', 'Rothberg']] },
  1927: { waehrung: 'Schilling', lose: [
    [6, 'Fächer, Straußenfedern', '600', '900', 'A. W.'], [15, 'Schachspiel, Zinnfiguren', '350', '300', 'A. W.'], [19, 'Chronometer, Glashütte', '1.000', '1.100', 'Dir. Nagl'], [22, 'Geige, Tirol', '700', '800', 'Stadler']] },
};
export const TRESOR = 'MOTTE';
export const MERKVERS = 'Fünfmal fiel der Hammer für mich selbst:\nSpiegel, Chronometer, Geige, Fächer, Schachspiel.\nHundert Kronen sind mir ein A, zweihundert ein B.\nNur gute alte Kronen, versteht sich.';

// --- Faden: Punkte im Grundriss (Zentimeter), Strecken mit gemessener Länge ---
export const PUNKTE = { U: [198, 24, 'Uhr'], R: [125, 12, 'Riegel'], S: [150, 295, 'Stuhl'], 1: [12, 110], 2: [48, 12], 3: [285, 34], 4: [232, 172], 5: [60, 205], 6: [160, 120], 7: [330, 250], 8: [100, 400] };
export const STRECKEN = [['U', '3', 110], ['U', '6', 145], ['U', 'R', 75], ['3', '4', 225], ['6', '4', 130], ['6', 'R', 180], ['6', '1', 195], ['R', '2', 120], ['2', '1', 155], ['1', '5', 125], ['5', 'S', 165], ['4', 'S', 175], ['4', '7', 195], ['7', 'S', 250], ['5', '8', 285], ['8', 'S', 160], ['6', '5', 205], ['3', '7', 260]];
export const FADEN = 740;
export const strecke = (a, b) => STRECKEN.find((s) => (s[0] === a && s[1] === b) || (s[0] === b && s[1] === a));
export function fadenlaenge(weg) { let l = 0; for (let i = 1; i < weg.length; i++) { const s = strecke(weg[i - 1], weg[i]); if (!s) return -1; l += s[2]; } return l; }

// --- Aussagen, Befund ---
export const AUSSAGEN = [
  [ // Anteil 0
    { id: 'resi', name: 'Resi Moser, Stubenmädchen', text: '„Jeden Abend bring ich dem gnädigen Herrn seinen Punsch. Ich schau immer auf die Küchenuhr, bevor ich hinaufgeh, eine andere hab ich nicht: Es war 21 Uhr 29. Ich bin gleich hinauf und hab geklopft, dreimal. Kein Ton. Dabei lässt er den Punsch sonst nie stehen. Ich hab gedacht, er ist eingeschlafen.“' },
    { id: 'helene', bild: 'helene', name: 'Helene Winterstein, Nichte', text: '„Ich singe im Varieté Apollino, jeden Abend die letzte Nummer. Heute ging der Vorhang wegen des Schnees zehn Minuten zu spät auf. Danach bin ich zu Fuß heimgegangen, allein, nein, das kann niemand bestätigen. Um elf stand die Polizei vor der Tür.“' },
    { id: 'sandor', bild: 'sandor', name: 'Dr. Viktor Sandor, Hausarzt', text: '„Um dreiviertel elf saß ich im Café Rathaus, fragen Sie den Ober. Davor hatte ich einen Hausbesuch, mehr sage ich nicht, ärztliche Schweigepflicht. Winterstein hatte ein schwaches Herz, ja. Und viele Feinde.“' },
  ],
  [ // Anteil 1
    { id: 'koechin', name: 'Anna Hawlicek, Köchin', text: '„Ich hab in der Küche den Teig für morgen gemacht. Auf einmal ein Rumpler von oben, dass die Häferln gescheppert haben. Ich schau auf meine Küchenuhr: genau 22 Uhr 59. Wir sind alle hinauf, die Tür war zu, und drinnen war es still. Der Wachtmeister hat sie aufdrücken müssen.“' },
    { id: 'krahl', bild: 'krahl', name: 'Ottilie Krahl, Sekretärin', text: '„Ich war im Vorzimmer am Apparat, ein Ferngespräch nach Graz. Mitten im Gespräch polterte es nebenan. Die Leitung können Sie prüfen. Am frühen Abend? Da habe ich auf meinem Zimmer Briefe sortiert. Gesehen hat mich dabei wohl niemand.“' },
    { id: 'brandauer', bild: 'brandauer', name: 'Leopold Brandauer, Uhrmacher', text: '„Ja, wir waren Kompagnons. Ja, er hat mich hinausgedrängt. Die Standuhr hab ich früher gewartet, vor Jahren. Heute Abend? Unterwegs. Allein. Schreiben Sie, was Sie wollen.“' },
  ],
];
export const QUELLEN = { protokoll: 'Protokoll des Fernamts', radio: 'Notizen zum Konzert', resi: 'Aussage Resi Moser', koechin: 'Aussage Anna Hawlicek', krahl: 'Aussage Ottilie Krahl', arzt: 'Befund des Polizeiarztes', standuhr: 'Stand der Standuhr' };
export const LEBTE = '2113', STUMM = '2117';

// --- Theaterzettel ---
export const NUMMERN = [['Ouvertüre, das Hausorchester', 12], ['Die Fünf Zerbinis, Jonglage', 9], ['Professor Mirakel, Illusionen', 16], ['Tänze aus aller Welt', 8], ['Pause', 15], ['HELENE WINTERSTEIN, Chansons', 30]];
export const AUFTRITT = ['2110', '2140'];
export const uhrzeit = (s) => s.slice(0, 2) + ':' + s.slice(2);
