// Kritzel-Raten – Begriffslisten
//
// Neue Kategorie: einfach einen weiteren Block in KATEGORIEN anhängen.
// Neue Begriffe: in die passende Liste schreiben (ein Begriff pro Eintrag).
//
// Schreibweise eines Eintrags:
//   'Giraffe'                               – einfacher Begriff
//   'Kater nach der Party|Kater|Hangover'   – der erste Teil wird angezeigt,
//                                             die weiteren Teile gelten beim Raten auch als richtig
// Groß-/Kleinschreibung, Umlaute (ae/ä), Bindestriche, Leerzeichen und Artikel
// (der/die/das/ein/eine) sind beim Raten egal, kleine Tippfehler werden verziehen.
//
// mix: Kategorie besteht aus den Begriffen anderer Kategorien (nach id).

export const KATEGORIEN = [
  {
    id: 'kinder', name: 'Kinder', emoji: '🧸', info: 'Einfache Dinge und Tiere',
    words: [
      'Hund', 'Katze', 'Maus', 'Elefant', 'Giraffe', 'Löwe', 'Fisch', 'Vogel', 'Schnecke', 'Schmetterling',
      'Biene', 'Spinne', 'Schlange', 'Frosch', 'Schildkröte', 'Pferd', 'Kuh', 'Schwein', 'Huhn', 'Ente',
      'Hase', 'Igel', 'Eule', 'Pinguin', 'Krokodil', 'Affe', 'Bär', 'Fuchs', 'Wal', 'Hai',
      'Krake|Oktopus|Tintenfisch', 'Marienkäfer', 'Dinosaurier|Dino', 'Drache', 'Einhorn', 'Apfel', 'Banane', 'Erdbeere', 'Kirsche', 'Birne',
      'Karotte|Möhre|Rübe', 'Pizza', 'Eis|Eiscreme|Eistüte', 'Kuchen', 'Brezel|Breze', 'Wurst|Würstchen', 'Pommes', 'Ei', 'Käse', 'Lolli|Lutscher',
      'Haus', 'Baum', 'Blume', 'Sonne', 'Mond', 'Stern', 'Wolke', 'Regenbogen', 'Regen', 'Schneemann',
      'Berg', 'Insel', 'Vulkan', 'Auto', 'Bus', 'Zug|Eisenbahn', 'Flugzeug', 'Schiff', 'Fahrrad|Rad', 'Rakete',
      'Traktor|Trecker', 'Feuerwehrauto', 'Hubschrauber|Helikopter', 'Ball', 'Puppe', 'Teddy|Teddybär', 'Schaukel', 'Rutsche', 'Krone', 'Schatzkiste|Schatz',
      'Pirat', 'Ritter', 'Burg|Schloss', 'Prinzessin', 'Zauberer', 'Hexe', 'Gespenst|Geist', 'Roboter', 'Monster', 'Brille',
      'Hut', 'Schuh', 'Socke', 'Regenschirm|Schirm', 'Schlüssel', 'Uhr', 'Lampe', 'Bett', 'Stuhl', 'Tisch',
      'Buch', 'Stift|Bleistift', 'Schere', 'Zahnbürste', 'Handy|Smartphone', 'Fernseher', 'Gitarre', 'Trommel', 'Geschenk', 'Kerze',
      'Luftballon|Ballon', 'Weihnachtsbaum|Tannenbaum|Christbaum', 'Osterei', 'Schneeflocke', 'Herz', 'Zelt', 'Lagerfeuer', 'Leiter', 'Hammer', 'Bagger',
      'Brücke', 'Leuchtturm', 'Ampel', 'Pilz', 'Kaktus', 'Blatt', 'Schwert', 'Kürbis', 'Fußball', 'Torte',
      'Spinnennetz', 'Nest', 'Kamel', 'Zebra', 'Flamingo', 'Seepferdchen', 'Wurm|Regenwurm', 'Tasse', 'Teller', 'Gabel',
    ],
  },
  {
    id: 'klassiker', name: 'Klassiker', emoji: '🎨', info: 'Gemischte Begriffe, mittel',
    words: [
      'Achterbahn', 'Riesenrad', 'Zirkus', 'Zahnarzt', 'Feuerwerk', 'Taucher', 'Astronaut', 'Mumie', 'Vampir', 'Werwolf',
      'Meerjungfrau', 'Wüste', 'Oase', 'Iglu', 'Pyramide', 'Eiffelturm', 'Freiheitsstatue', 'Windmühle', 'Staubsauger', 'Waschmaschine',
      'Kühlschrank', 'Toaster', 'Mikrowelle', 'Bügeleisen', 'Föhn|Haartrockner', 'Laptop', 'Kopfhörer', 'Fernbedienung', 'Glühbirne', 'Steckdose',
      'Batterie', 'Magnet', 'Kompass', 'Fernglas', 'Teleskop|Fernrohr', 'Mikroskop', 'Lupe', 'Sanduhr', 'Wecker', 'Thermometer',
      'Waage', 'Briefkasten', 'Briefmarke', 'Zeitung', 'Spiegel', 'Badewanne', 'Dusche', 'Toilette|Klo', 'Kamin', 'Treppe',
      'Aufzug|Fahrstuhl|Lift', 'Rolltreppe', 'Tankstelle', 'Bahnhof', 'Flughafen', 'Krankenhaus', 'Kirche', 'Supermarkt', 'Friseur', 'Polizist|Polizei',
      'Koch', 'Arzt|Ärztin', 'Gärtner', 'Maler', 'Bauarbeiter', 'Feuerwehrmann|Feuerwehr', 'Clown', 'Fallschirm', 'Heißluftballon', 'U-Boot',
      'Segelboot', 'Kanu|Paddelboot', 'Surfbrett|Surfen', 'Skateboard', 'Ski|Skifahren', 'Schlitten', 'Trampolin', 'Hängematte', 'Liegestuhl', 'Sonnenbrille',
      'Sandburg', 'Muschel', 'Seestern', 'Qualle', 'Gewitter', 'Blitz', 'Tornado|Wirbelsturm', 'Wasserfall', 'Höhle', 'Dschungel|Urwald',
      'Vogelscheuche', 'Mähdrescher', 'Gießkanne', 'Schubkarre', 'Rasenmäher', 'Gartenzwerg', 'Grill|Grillen', 'Picknick', 'Popcorn', 'Spaghetti|Nudeln',
      'Burger|Hamburger', 'Hotdog', 'Sushi', 'Döner', 'Croissant|Hörnchen', 'Waffel', 'Pfannkuchen|Pancake|Eierkuchen', 'Kaffee', 'Teekanne', 'Flaschenpost',
      'Schatzkarte', 'Anker', 'Kanone', 'Bumerang', 'Jo-Jo', 'Zauberwürfel', 'Schach', 'Würfel', 'Puzzle', 'Dartscheibe|Darts',
      'Bowling|Kegeln', 'Tennis', 'Basketball', 'Golf', 'Boxen', 'Angeln', 'Tanzen', 'Schwimmen', 'Klettern', 'Zähneputzen',
      'Selfie', 'Geburtstag', 'Hochzeit', 'Halloween', 'Weihnachtsmann|Nikolaus', 'Osterhase', 'Superheld', 'Ninja', 'Cowboy', 'Detektiv',
      'Alien|Außerirdischer', 'Ufo', 'Satellit', 'Planet', 'Sternschnuppe', 'Mondlandung', 'Känguru', 'Nilpferd', 'Faultier', 'Stinktier',
    ],
  },
  {
    id: 'erwachsene', name: 'Erwachsene', emoji: '🍷', info: 'Alltag, Arbeit, Beziehung – nichts für Kinder',
    words: [
      'Steuererklärung', 'Homeoffice', 'Videokonferenz|Videocall', 'Elternabend', 'Schwiegermutter', 'Midlife-Crisis', 'Burnout', 'Kater nach der Party|Kater|Hangover', 'Junggesellenabschied|JGA', 'Polterabend',
      'Weinprobe', 'Speeddating', 'Online-Dating|Tinder', 'Blind Date', 'Liebeskummer', 'Heiratsantrag', 'Scheidung', 'Ehekrach|Streit', 'Flitterwochen', 'Babyphone',
      'Windeln wechseln|Windel', 'Schlafmangel|müde', 'Rückenschmerzen|Hexenschuss', 'Fitnessstudio|Gym', 'Neujahrsvorsatz|Vorsatz', 'Diät', 'Sauna', 'Massage', 'Bausparvertrag', 'Rente|Rentner',
      'Kredit', 'Inflation', 'Börsencrash', 'Aktie|Aktien', 'Bitcoin', 'Gehaltserhöhung', 'Kündigung', 'Vorstellungsgespräch', 'Chef|Boss', 'Überstunden',
      'Montagmorgen|Montag', 'Feierabendbier', 'Kaffeepause', 'Großraumbüro', 'Papierstau', 'Passwort vergessen|Passwort', 'Autokorrektur', 'Funkloch', 'Akku leer|Akku', 'Software-Update|Update',
      'Influencer', 'Podcast', 'Binge-Watching|Serienmarathon', 'Spoiler', 'Fake News', 'Shitstorm', 'Datenschutz', 'Bürokratie', 'Finanzamt', 'Strafzettel|Knöllchen',
      'Blitzer|Radarfalle', 'Stau', 'Baustelle', 'Umleitung', 'Parkplatzsuche|Parkplatz', 'Navi|Navigationsgerät', 'Zugverspätung|Verspätung', 'Schienenersatzverkehr', 'Flugangst', 'Handgepäck',
      'Jetlag', 'All-inclusive', 'Kreuzfahrt', 'Wohnmobil', 'Marathon', 'Umzug', 'Möbel aufbauen|Ikea', 'Nachbarschaftsstreit', 'Hausmeister', 'Mieterhöhung',
      'Nebenkostenabrechnung', 'Handwerker', 'Bügelwäsche|Bügeln', 'Abwasch|Spülen', 'Mülltrennung', 'Pfandflasche|Pfand', 'Flohmarkt', 'Black Friday', 'Selbstbedienungskasse', 'Lieferdienst',
      'Paketbote|Paket', 'Stammtisch', 'Karaoke', 'Kneipe|Bar', 'Cocktail', 'Bierbauch', 'Korkenzieher', 'Schnapsidee', 'Casino', 'Lotto',
      'Pokerface|Poker', 'Jackpot', 'Tanzkurs', 'Oktoberfest|Wiesn', 'Après-Ski', 'Karneval|Fasching', 'Weihnachtsfeier', 'Wichteln', 'Tattoo', 'Glatze',
      'Graue Haare', 'Lesebrille', 'Schnarchen', 'Hochzeitstorte', 'Brautstrauß', 'Trauzeuge', 'Patchworkfamilie', 'Pubertät', 'Taschengeld', 'Führerschein',
      'Einparken', 'Anwalt', 'Gerichtsverhandlung|Gericht', 'Wahlkampf', 'Wahlurne|Wahl', 'Demonstration|Demo', 'Klimawandel', 'Solaranlage|Solar', 'Wärmepumpe', 'Elektroauto|E-Auto',
      'Lastenrad', 'Veganer|vegan', 'Smoothie', 'Avocado', 'Latte Macchiato', 'Espresso', 'Kaffeevollautomat', 'Heißluftfritteuse|Airfryer', 'Saugroboter', 'Smart Home',
      'Sprachassistent|Alexa', 'Künstliche Intelligenz|KI', 'Horoskop', 'Déjà-vu', 'Lampenfieber', 'Prokrastination|Aufschieben', 'Multitasking', 'Work-Life-Balance', 'Zeitumstellung', 'Mittagsschlaf|Powernap',
      'Schlafwandler', 'Albtraum', 'Heimweh', 'Fernweh', 'Eifersucht', 'Schadenfreude', 'Gänsehaut', 'Wutbürger', 'Besserwisser', 'Spießer',
      'Kontrollfreak', 'Frühjahrsputz', 'Sperrmüll', 'Grillabend', 'Weinkeller', 'Zigarre', 'Hausparty', 'Absacker', 'Kater-Frühstück', 'Taxi',
    ],
  },
  {
    id: 'redewendungen', name: 'Redewendungen', emoji: '💬', info: 'Sprichwörter zum Malen – schwer!',
    words: [
      'Tomaten auf den Augen|Tomaten auf den Augen haben', 'Den Nagel auf den Kopf treffen|Nagel auf den Kopf', 'Schmetterlinge im Bauch', 'Ins Fettnäpfchen treten|Fettnäpfchen', 'Die Katze im Sack kaufen|Katze im Sack',
      'Mit dem falschen Fuß aufstehen|falschen Fuß', 'Einen Vogel haben|Vogel haben', 'Zwei Fliegen mit einer Klappe|zwei Fliegen', 'Das Eis brechen|Eis brechen', 'Den Kopf in den Sand stecken|Kopf in den Sand',
      'Die Nadel im Heuhaufen|Nadel im Heuhaufen', 'Ein Brett vor dem Kopf|Brett vor dem Kopf', 'Auf Wolke sieben|Wolke sieben', 'Die Kuh vom Eis holen|Kuh vom Eis', 'Einen Bären aufbinden|Bären aufbinden',
      'Krokodilstränen', 'Eselsbrücke', 'Ohrwurm', 'Stubenhocker', 'Angsthase',
      'Pechvogel', 'Glückspilz', 'Naschkatze', 'Bücherwurm|Leseratte', 'Innerer Schweinehund|Schweinehund',
      'Luftschlösser bauen|Luftschloss', 'Hals über Kopf', 'Öl ins Feuer gießen|Öl ins Feuer', 'Den Faden verlieren|Faden verlieren', 'Alles in Butter',
      'Da steppt der Bär|steppt der Bär', 'Die Hosen anhaben|Hosen anhaben', 'Den Löffel abgeben|Löffel abgeben', 'Ins Gras beißen', 'Die Daumen drücken|Daumen drücken',
      'Die kalte Schulter zeigen|kalte Schulter', 'Grünes Licht geben|grünes Licht', 'Unter einer Decke stecken|unter einer Decke', 'Auf großem Fuß leben|großem Fuß', 'Mit Kanonen auf Spatzen schießen|Kanonen auf Spatzen',
      'Perlen vor die Säue|Perlen vor die Säue werfen', 'Elefant im Porzellanladen', 'Die Haare stehen zu Berge|Haare zu Berge', 'Schwein haben', 'Blaues Blut',
      'Ein Herz und eine Seele', 'Die Kirche im Dorf lassen|Kirche im Dorf', 'Durch die Blume sagen|durch die Blume', 'Lügen haben kurze Beine|kurze Beine', 'Morgenstund hat Gold im Mund|Gold im Mund',
      'Der Apfel fällt nicht weit vom Stamm|Apfel fällt nicht weit vom Stamm', 'Viele Köche verderben den Brei|viele Köche', 'Wer im Glashaus sitzt|Glashaus', 'Eulen nach Athen tragen|Eulen nach Athen', 'Ins kalte Wasser springen|kalte Wasser',
      'Auf dem Schlauch stehen|Schlauch stehen', 'Einen Frosch im Hals haben|Frosch im Hals', 'Den Teufel an die Wand malen|Teufel an die Wand', 'Aus einer Mücke einen Elefanten machen|Mücke Elefant', 'Das fünfte Rad am Wagen|fünfte Rad',
      'Tote Hose', 'Kohldampf', 'Schnee von gestern', 'Die Radieschen von unten ansehen|Radieschen von unten', 'Auf den Arm nehmen',
      'Das Handtuch werfen|Handtuch werfen', 'Am Hungertuch nagen|Hungertuch', 'Zwischen den Stühlen sitzen|zwischen den Stühlen', 'Wolf im Schafspelz', 'Hahn im Korb',
      'Haare auf den Zähnen|Haare auf den Zähnen haben', 'Die Beine in die Hand nehmen|Beine in die Hand', 'Jemandem auf der Nase herumtanzen|auf der Nase herumtanzen', 'Sich einen Ast lachen|Ast lachen', 'Ein Auge zudrücken|Auge zudrücken',
      'Mit links machen|mit links', 'Die Rechnung ohne den Wirt machen|ohne den Wirt', 'Den Wald vor lauter Bäumen nicht sehen|Wald vor lauter Bäumen', 'Kalte Füße bekommen|kalte Füße', 'Jemandem reinen Wein einschenken|reinen Wein',
    ],
  },
  {
    id: 'mix', name: 'Erwachsenen-Mix', emoji: '🎲', info: 'Klassiker + Erwachsene + Redewendungen',
    mix: ['klassiker', 'erwachsene', 'redewendungen'],
  },
];

// Liefert die Begriffe einer Kategorie (Mix-Kategorien werden zusammengesetzt)
export function wordsOf(id) {
  const k = KATEGORIEN.find((c) => c.id === id) || KATEGORIEN[0];
  if (k.mix) return k.mix.flatMap((m) => wordsOf(m));
  return k.words;
}
