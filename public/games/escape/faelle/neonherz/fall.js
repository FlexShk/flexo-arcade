// SPOILER bei den Beweisen. Falldaten „Der Fall Neonherz“.
import { portraet } from './portraets.js';

export default {
  titel: 'Der Fall Neonherz',
  zeile: 'WIEN · 15. NOVEMBER 1986',
  text: 'Popstar Vicky Neon ist verschwunden, mit ihr das Masterband ihres größten Hits. Bis Mitternacht soll bezahlt werden.',
  bild: 'titel.jpg',
  dauer: '60 bis 75 Minuten',
  stil: 'stil.css',
  raeume: ['raum1', 'raum2', 'raum3'],
  figuren: [
    { id: 'novak', name: 'Gerda Novak', beruf: 'Inspektorin', farbe: '#ff9a3c', blick: 'erkennt, was Leute verschweigen' },
    { id: 'bellini', name: 'Rocky Bellini', beruf: 'Privatdetektiv', farbe: '#19e0d0', blick: 'kennt die halbe Unterwelt' },
    { id: 'lang', name: 'Trixi Lang', beruf: 'Musikjournalistin', farbe: '#ff2e88', blick: 'weiß alles über die Szene' },
    { id: 'haas', name: 'Norbert „Bit“ Haas', beruf: 'Computerbastler', farbe: '#3cff8f', blick: 'versteht jede Schaltung' },
  ],
  // Personen: vicky, jonas, harry, tom, moni, dieter
  portraet,
  uebergabe: {
    raum1: ['kassette_geschnitten', 'vicky_freiwillig', 'foto_jonas', 'studiobuch_1983', 'streichholzbrief_galaxy'],
    raum2: ['zweite_forderung_dieter', 'tom_helfer', 'bestenliste_jon', 'schluessel_metropol'],
    raum3: ['moni_bandkopie', 'brandbericht_1983', 'harry_falsche_aussage', 'masterband_rueckwaerts'],
  },
  // Kurzfassungen, falls ein Raum fehlt. Sonst gilt raum.beweise.
  beweise: {
    kassette_geschnitten: { titel: 'Die Kassette ist geschnitten', text: 'Die Forderung besteht aus sechs Stücken alter Interviews. Vicky hat diese Sätze nie am Stück gesprochen.' },
    vicky_freiwillig: { titel: 'Vicky ging allein', text: 'Die Raummikrofone hörten nur eine Person. Vicky holte ihren Mantel, telefonierte und schloss mit eigenem Schlüssel ab.' },
    foto_jonas: { titel: 'Foto: Vicky und Jonas, 1982', text: 'Auf der Rückseite: „Für V. Unser Lied. J.“' },
    studiobuch_1983: { titel: 'Studiobuch von Studio Nord, 1983', text: 'J.F. (Text und Musik): „Stadt aus Glas“, „Letzte Tram“, „Regen auf Magenta“, „Neonherz“. H.B.: „Kaugummiliebe“, „Sonne aus der Dose“. Jonas Falks letzte Sitzung am 11. März 1983, 19 cm/s, kam nie ins Archiv zurück.' },
    streichholzbrief_galaxy: { titel: 'Streichholzbrief der Spielhalle Galaxy', text: 'Innen, in Vickys Schrift: „Er war hier immer der Erste. Schau auf die Liste.“' },
    zweite_forderung_dieter: { titel: 'Die zweite Forderung', text: 'Der Brief über 500.000 Schilling stammt aus dem Drucker von Dieter Kranz.' },
    tom_helfer: { titel: 'Toms Schnittliste', text: 'Tom Reiter hat die Interviews geschnitten.' },
    bestenliste_jon: { titel: 'Bestenliste mit JON', text: 'JON führte 1982 und 1983 die Bestenlisten an, mit Liedtiteln als Sprüchen.' },
    schluessel_metropol: { titel: 'Schlüssel zum Metropol', text: 'Ein Schlüssel mit dem Anhänger der Diskothek Metropol.' },
    moni_bandkopie: { titel: 'Monis Bandkopie', text: 'Moni Keller hat eine Kopie des Bandes und will sie senden.' },
    brandbericht_1983: { titel: 'Brandbericht 1983', text: 'Der Bericht über den Brand im Studio Nord.' },
    harry_falsche_aussage: { titel: 'Harrys Aussage', text: 'Harry Brunners Angaben zur Brandnacht stimmen nicht.' },
    masterband_rueckwaerts: { titel: 'Das Masterband, rückwärts', text: 'Unter dem Lied liegt eine ältere Aufnahme.' },
  },
};
