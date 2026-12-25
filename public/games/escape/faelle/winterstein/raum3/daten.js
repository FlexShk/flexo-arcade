// SPOILER: Texte und Lösungen von Raum 3. Wird von raum.js (Regeln) und ansichten.js (Darstellung) benutzt.

// ---- Tablett des Schaffners ----
export const GAESTE = { sandor: 'Dr. Sandor', nachtigall: 'Fr. Nachtigall', hadik: 'Oberst Hadik', pereny: 'Baronin Pereny', kolm: 'Ing. Kolm', anselm: 'Pater Anselm' };
export const GETRAENKE = { rotwein: 'Rotwein', cognac: 'Cognac', kaffee: 'Kaffee', wasser: 'Wasser', tee: 'Tee', milch: 'Milch' };
export const PLAN = { n: ['pereny', 'hadik', 'sandor', 'kolm', 'nachtigall', 'anselm'], d: ['rotwein', 'cognac', 'kaffee', 'wasser', 'tee', 'milch'] };
export const ZETTEL = [[
  'Pater Anselm schläft genau zwei Türen weiter hinten als Ingenieur Kolm.',
  'Dr. Sandor nimmt keinen Alkohol und keine Milch.',
  'Zwischen der Baronin und Dr. Sandor liegt genau ein Abteil.',
  'Der Cognac gehört direkt hinter den Rotwein, also eine Nummer höher.',
  'Die Milch gehört genau drei Nummern höher als der Kaffee.',
], [
  'Fr. Nachtigall klagt: Sie hört den Pater durch die Wand schnarchen.',
  'Den Rotwein hat eine Dame bestellt.',
  'Der Oberst schläft in keinem der beiden Endabteile, 1 und 6.',
  'Das Wasser kommt irgendwo zwischen Kaffee und Tee: Kaffee weiter vorne, Tee weiter hinten.',
  'Ingenieur Kolm will nichts Heißes und keine Milch.',
]];

// ---- Sandors Alibi ----
export const ZUEGE = [ // Name, km 75 Gloggnitz ab, km 62,6 Neunkirchen, km 49 Wr. Neustadt an/ab, km 0 Wien an, Fußnote
  ['D 34', '20:21', '|', '20:41', '21:25', 'a'], ['P 1726', '20:32', '20:49', '21:08', '22:20', ''], ['D 38', '20:51', '|', '21:11', '21:55', 'b'],
  ['D 40', '21:04', '|', '21:24', '22:08', 'c'], ['E 132', '21:22', '21:33', '21:44', '22:24', ''], ['P 1730', '21:40', '21:57', '22:16', '23:28', ''],
];
export const FUSSNOTEN = ['a  verkehrt nur an Sonn- und Feiertagen', 'b  verkehrt täglich außer an Sonn- und Feiertagen', 'c  verkehrt täglich außer an Samstagen', '|  Zug fährt ohne Halt durch'];
export const PROTOKOLL = [
  '**Geburtsprotokoll**\nHebamme Rosalia Zöchling\n\nAm Abend des 19. Dezember 1931, Bahnwärterhaus bei Streckenkilometer 55,5, Frau Maria Gruber. Dr. Sandor kam gegen acht. Die Wanduhr im Haus steht seit Allerheiligen, eine andere gibt es nicht.',
  '**Fortsetzung**\n\nIn dem Augenblick, als der Bub zum ersten Mal schrie, fuhr der Schnellzug nach Wien am Haus vorbei, dass die Gläser klirrten. Danach blieb der Doktor noch zwanzig Minuten bei Mutter und Kind, bis der Großvater ihn mit dem Automobil nach Neustadt zum Eilzug brachte.',
];
export const MELDEBUCH = [
  ['18.12.', 'D 38', 'ab mit 11 Min. Verspätung'], ['18.12.', 'P 1730', 'pünktlich'], ['19.12.', 'P 1726', 'ab mit 2 Min. Verspätung'],
  ['19.12.', 'Schnellzug', 'ab mit 6 Min. Verspätung'], ['19.12.', 'E 132', 'pünktlich'],
];
export const ZEIT = '2112';

// ---- Lampensignal (0 weiß, 1 grün, 2 rot) und Koffer ----
export const WORT = 'FALTER';
export const SIGNAL = [...WORT].map((c) => { const n = c.charCodeAt(0) - 65; return [Math.floor(n / 9), Math.floor(n / 3) % 3, n % 3]; });

// ---- Schreibmaschine und Brosche ----
const BAND = 'lieber vater er gehoert wieder uns so geht er auf zuerst smaragd danach rubin dann zweimal opal zuletzt saphir';
export const FARBBAND = (() => { const r = [...BAND.replace(/ /g, '')].reverse().join(''), m = Math.ceil(r.length / 2); return [r.slice(0, m), r.slice(m)]; })();
// Lage der Steine im Bild (Prozent) und Buchstabe in der Zeichnung des Juweliers
export const STEINE = {
  c: { x: 16.3, y: 27.0, name: 'Saphir' }, f: { x: 29.9, y: 39.0, name: 'Granat' }, a: { x: 70.1, y: 39.0, name: 'Smaragd' }, h: { x: 83.7, y: 27.0, name: 'Opal' },
  e: { x: 26.6, y: 70.9, name: 'Rubin' }, b: { x: 73.4, y: 70.9, name: 'Topas' }, g: { x: 50, y: 34.5, name: 'Amethyst' }, d: { x: 50, y: 68, name: 'Aquamarin' },
};
export const FOLGE = ['a', 'e', 'h', 'h', 'c'];

// ---- Verhör: teil bestimmt, welches Handy die Aussage mitschreibt ----
export const AUSSAGEN = [
  { t: 'Um 22:47 Uhr habe ich telefoniert, das Amt hat es notiert. Also kann ich mit seinem Tod nichts zu tun haben.', b: ['todeszeit_2115', 'faden_mechanik'],
    r: 'Ihr Blick geht zur Uhr. „Dann starb er eben früher. Und wo ich um 21:15 Uhr war? Allein, in meinem Zimmer.“' },
  { t: 'Herr Winterstein trank jeden Abend seinen Cognac. Das wusste jeder im Haus.' },
  { t: 'Getippt habe ich immer nur im Büro. Eine eigene Schreibmaschine besitze ich nicht.', b: ['reiseschreibmaschine_hoch_e', 'bestellbrief_hoch_e'],
    r: '„Die Maschine … gut, sie gehört mir. Das ist kein Verbrechen.“ Der Brief an den Uhrmacher liegt daneben. Sie sieht ihn nicht an.' },
  { t: 'Das Fräulein Helene hat an dem Abend gesungen. Fragen Sie ihr Publikum.' },
  { t: 'Die Arzttasche von Dr. Sandor? Der bin ich nie nahe gekommen.', b: ['aussage_sandor'],
    r: '„Eine Viertelstunde, ja. Sie stand im Vorzimmer. Ich habe viel zu tun, ich passe nicht auf fremde Taschen auf.“' },
  { t: 'In der Werkstatt von Herrn Brandauer war ich mein Lebtag nicht.', b: ['foto_kundin_handschuh', 'zugkarte'],
    r: 'Sie zieht die Hand unter den Tisch. Zu spät: Am Handschuh fehlt der mittlere Perlknopf, ein Stern sitzt an seiner Stelle.' },
  { t: 'Er war kein einfacher Mensch. Aber er hat pünktlich gezahlt.' },
  { t: 'Bevor ich seine Sekretärin wurde, hatte Herr Winterstein mit meiner Familie nie zu tun.', b: ['akte_falter_1913', 'brosche_nachtfalter'],
    r: 'Lange sagt sie nichts. „Ich war zwölf“, sagt sie dann. „Haben Sie je gesehen, wie ein Mensch aufhört, an sich selbst zu glauben?“' },
];
export const WIDERSPRUECHE = AUSSAGEN.filter((a) => a.b).length;

// ---- Anklage ----
export const ANKLAGE = [
  { id: 'taeter', frage: 'Wer hat Aurel Winterstein getötet?', kurz: 'Täter', wahl: { helene: 'Helene Winterstein', brandauer: 'Leopold Brandauer', sandor: 'Dr. Viktor Sandor', krahl: 'Ottilie Krahl' },
    richtig: 'krahl', belege: ['reiseschreibmaschine_hoch_e', 'bestellbrief_hoch_e', 'foto_kundin_handschuh', 'aussage_sandor', 'zugkarte'],
    stoss: 'Wer hat das Werk in der Standuhr bestellt und abgeholt? Sucht einen Beleg, der eine Person mit dieser Bestellung verbindet.' },
  { id: 'zeit', frage: 'Wann ist er gestorben?', kurz: 'Todeszeit', wahl: { t2030: '20:30 Uhr', t2115: '21:15 Uhr', t2140: '21:40 Uhr', t2247: '22:47 Uhr', t2251: '22:51 Uhr' },
    richtig: 't2115', belege: ['todeszeit_2115', 'faden_mechanik'], stoss: 'Das Poltern haben alle gehört. Aber hat es wirklich mit dem Tod zu tun?' },
  { id: 'mittel', frage: 'Womit?', kurz: 'Mittel', wahl: { arsen: 'Arsen im Kaffee', digitalis: 'Digitalis im Cognac', morphium: 'Morphium aus der Spritze', schlaf: 'Schlafpulver im Wein' },
    richtig: 'digitalis', belege: ['gift_digitalis', 'aussage_sandor'], stoss: 'Was fehlte aus der Arzttasche, und was trank er jeden Abend?' },
  { id: 'trick', frage: 'Wie kam das falsche Alibi zustande?', kurz: 'Trick', wahl: { fenster: 'Flucht durchs Fenster', schluessel: 'Nachgemachter Schlüssel', werk: 'Uhrwerk mit Faden', komplize: 'Ein Komplize im Haus' },
    richtig: 'werk', belege: ['faden_mechanik', 'bestellbrief_hoch_e'], stoss: 'Um 22:47 Uhr war niemand im Zimmer. Trotzdem fiel der Riegel zu.' },
  { id: 'motiv', frage: 'Warum?', kurz: 'Motiv', wahl: { erbe: 'Das Erbe', liebe: 'Verschmähte Liebe', rache: 'Rache für den Vater', geld: 'Alte Geschäftsschulden' },
    richtig: 'rache', belege: ['akte_falter_1913', 'brosche_nachtfalter'], stoss: 'Fragt nicht, wer an seinem Tod verdient. Fragt, wem er vor vielen Jahren alles genommen hat.' },
  { id: 'helene', frage: 'Was entlastet Helene Winterstein?', kurz: 'Helene entlastet', belege: ['alibi_helene'], stoss: 'Eine der drei Entlastungen passt nicht: Es zählt nur, wo jemand zur wahren Todeszeit war.' },
  { id: 'brandauer', frage: 'Was entlastet Leopold Brandauer?', kurz: 'Brandauer entlastet', belege: ['alibi_brandauer'], stoss: 'Eine der drei Entlastungen passt nicht: Es zählt nur, wo jemand zur wahren Todeszeit war.' },
  { id: 'sandor', frage: 'Was entlastet Dr. Viktor Sandor?', kurz: 'Sandor entlastet', belege: ['alibi_sandor'], stoss: 'Eine der drei Entlastungen passt nicht: Es zählt nur, wo jemand zur wahren Todeszeit war.' },
];
