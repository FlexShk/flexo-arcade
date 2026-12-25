# Rahmen für die Escape-Krimis

Ohne Lösungen, für alle, die einen Raum bauen. Lauffähiges Muster: `faelle/beispiel/` (Falldaten und ein Raum).
Drei Fälle zu je drei Räumen: `winterstein` (1931), `neonherz` (1986), `nullpunkt` (heute).

## So hängt alles zusammen

- Der **Fernseher** (`index.html`, `engine/tv.js`) hält den Spielstand (`engine/kern.js`), speichert ihn laufend
  in localStorage und führt die Aktionen der Räume aus. Der Server bleibt unverändert.
- Die **Handys** (`controller.html`, `engine/handy.js`) zeigen den Stand und schicken Tipper zurück.
- Ein **Fall** ist ein Ordner `faelle/<fall>/` mit `fall.js` (Falldaten), `titel.jpg` und nach Wunsch `stil.css` und Porträts.
  Die drei Fälle sind im Rahmen schon angemeldet. Fehlt ein Fall noch, wird er nicht angeboten.
- Ein **Raum** ist ein Modul `faelle/<fall>/<raum>/raum.js` mit einem Objekt als Default-Export. Dieselbe Datei wird auf
  TV und Handy geladen. Alle Bilder liegen im Raumordner, Pfade sind relativ dazu.
- Räume heißen `raum1`, `raum2`, `raum3`. Fehlt ein Raum oder ist er kaputt, ist das Kapitel ausgegraut.
- Ablauf: Name eingeben, Fall wählen, Ermittler wählen, ganzen Fall oder ein Kapitel starten. Gespeichert wird je Fall.

## Wer ändert was

- Jeder Raum-Thread bleibt in seinem Ordner `faelle/<fall>/<raum>/`.
- Alles, was der Fall gemeinsam hat (`fall.js`, `stil.css`, `titel.jpg`, Porträts), macht der Thread von **Raum 1** dieses Falls, möglichst früh.
  Raum 2 und 3 melden Beweis-IDs und Wünsche dorthin.
- `engine/`, `games.json`, `RAHMEN.md` und `test/escape.test.js` gehören dem Rahmen-Thread. Fehlt etwas, dort melden statt selbst ändern.
- Lösungen, Täter und Codes nie in Commit-Texte, PRs, Vorschaubilder oder Nachrichten an Felix.

## Falldaten (`fall.js`)

Default-Export mit `titel`, `zeile` (Ort und Zeit), `text` (ein, zwei Sätze ohne Spoiler), `bild` (1920×1080, Lobby und Plakat), `dauer` (Text), `stil?`,
`raeume` (Reihenfolge), `figuren` (genau vier Ermittler: `id, name, beruf, farbe, blick`), `portraet(id)` (SVG-Text oder `<img>`, 300×360, auch für Verdächtige),
`uebergabe: { raum1: [Beweis-IDs], … }` (liegt im Notizbuch, wenn ein späteres Kapitel einzeln startet) und
`beweise: { id: { titel, text } }` (Kurzfassungen, falls ein Raum fehlt; sonst gilt `raum.beweise`).

`stil.css` überschreibt die Variablen aus `engine/stil.css`: `--akzent`, `--akzent-hell`, `--akzent-dunkel`, `--akzent-tief`, `--auf-akzent` (Schrift auf Akzent),
`--nacht`, `--nacht2`, `--nacht3`, `--flaeche`, `--tief` (Hintergründe von hell nach dunkel), `--elfenbein` (Schrift auf Dunkel), `--papier`, `--tinte`, `--rot`, `--gruen`
und die Schriften `--titel`, `--ui`, `--text`, `--hand`, `--maschine` (eigene Schriften per `@font-face` aus dem Fallordner, z. B. aus npm `@fontsource/…`).
Auch Klassen wie `.knopf`, `.papier`, `.walze-zahl`, `.erzaehler`, `.leiste` darf ein Fall umgestalten.

## Das Finale

Der Rahmen gibt kein Schema vor. Der letzte Raum baut seine Anklage selbst als Nahansicht plus Aktion (Täter benennen, Rollen zuordnen, Quelle entlarven …):
Auswahl am Handy sammeln, Belege mit `api.waehleBeweis(frage)` wählen lassen, mit `api.tu` prüfen lassen, bei Fehlern `ctx.strafe(sekunden)` und ein Denkanstoß,
am Ende `ctx.film('schluss', { aktion: 'fertig' })` und dort `ctx.abschluss({ titel, text })`. Karten mit `aufbau(el, api)` zeichnen eigene Schlussszenen. `ctx.wertung()` liefert Zeit, Hinweise und Fehler für gestufte Enden.

## Aufbau eines Raums

| Feld | Inhalt |
|---|---|
| `titel`, `dauer` | Name; geplante Minuten (Grundlage der Sterne) |
| `start()` | liefert den Anfangszustand `z`, nur JSON-taugliche Werte |
| `szenen`, `startszene` | siehe unten |
| `nahansichten` | `{ id: { titel, … } }`, siehe unten |
| `gegenstaende` | `{ id: { name, text, bild?, nah? } }`, Tasche des Teams; `nah` öffnet eine Nahansicht |
| `beweise` | `{ id: { titel, text, bild? } }`, Notizbuch, gilt in allen späteren Räumen |
| `raetsel` | Liste `{ id, name, offen?: (z) => bool, hinweise: [Anstoß, Richtung, Lösung] }` |
| `aktionen` | `{ name(ctx, daten) { … return ergebnis } }`, laufen nur am TV |
| `filme` | `{ intro: [Karte…], … }`, `intro` läuft von selbst beim Betreten |
| `rueckblick` | Karten vor `intro`, nur wenn das Kapitel einzeln gestartet wird |
| `takt(ctx)` | optional, jede Sekunde am TV (nicht in Pause und Film) |

**Karte:** `{ titel?, text?, bild?, portraet?: 'id', knopf?, aufbau?(el, api) }` (`portraet` geht an `fall.portraet`). `aufbau` zeichnet am TV selbst (Bühne 1920×1080).

**Szene:** `{ name, bild, licht?: {rgb, hell}, offen?: (z) => bool, ebenen?, effekte?, stellen, zeichne? }`.
Alle Koordinaten sind 1920×1080, `x, y` links oben, `b` Breite, `h` Höhe.
- `bild` kann auch eine Funktion `(z) => 'datei.jpg'` sein. `ebenen: [{ bild, x, y, b, h, wenn: (z) => bool }]` liegen darüber.
- `stellen: [{ id, name, x, y, b, h, wenn?, nah | tu | text }]`: `nah` öffnet eine Nahansicht (auch als Funktion von z),
  `tu` ruft eine Aktion mit `{stelle}`, `text` zeigt eine kurze Notiz am Handy. Stellen mindestens 60×60.
- `effekte`: `schnee`, `staub`, `schein`, Beschreibung in `engine/effekte.js`, jeweils auch mit `wenn`.
- `zeichne(g, t, z, info, dt)`: Canvas über dem Bild, 30-mal pro Sekunde, nur am TV. Nichts an `z` ändern. NUC ist schwach: kein Blur, kein shadowBlur.
- Mehrere Szenen: Jedes Handy wechselt frei zwischen allen Szenen, deren `offen(z)` wahr ist (oder ohne `offen`). Der TV folgt dem letzten Tipper.

**Nahansicht:** `{ titel, text?, bild?, aufbau?(el, api), blick?, privat?, breit? }`. `titel`, `text`, `bild`, `blick` auch als Funktion `(z, api)`.
- Entwurfsbreite 360 px (`breit: true`: 640), Höhe frei, am besten bis etwa 560. Titel, Knöpfe und „Zurück“ kommen vom Rahmen. Der Rahmen vergrößert passend.
- `aufbau` läuft auf dem Handy und bei „Allen zeigen“ auch am TV (`api.tv === true`, Bedienung dort wirkungslos).
- Gibt `aufbau` `{ neu(api), ende() }` zurück, bleibt die Ansicht bei Änderungen stehen und `neu` wird gerufen. Sonst wird sie neu aufgebaut.
  Bei Zieh-Rätseln und Eingabefeldern also `neu` liefern.
- `blick: { <figur-id>: 'Satz' }`: Zusatzsatz nur für diese Figur. Würze, nie nötig.
- `privat: true` verbietet „Allen zeigen“.

## api (Handy, Nahansichten)

`z`, `ich`, `hand` (Gegenstand in der Hand oder null), `inventar`, `beweise`, `anzahl`, `nummer`, `figurId`, `tv`, `basis` (Raumordner als URL),
`lokal` (bleibt je Nahansicht auf diesem Handy erhalten und geht beim „Allen zeigen“ mit an den TV, also JSON-tauglich: offener Reiter, Auswahl usw.), `hat(id)`, `hatBeweis(id)`, `istGeloest(id)`, `beweisInfo(id)`,
`jetzt()` (mit dem TV abgeglichene Uhrzeit in ms, für Lichtsignale u. Ä.),
`teile(n)` (welche von n Hinweisteilen dieses Handy sieht: bei 1 Spieler alle, sonst verteilt, immer mindestens einer, stellt sich bei Ausfall um),
`tu(name, daten)` (Promise mit dem Rückgabewert der Aktion, null bei Zeitüberschreitung), `sage(text)`, `lupe(url, titel)`,
`oeffne(nahId)`, `schliesse()`, `waehleBeweis(frage)` (Promise mit Beweis-ID oder null).

## ctx (TV, Aktionen und takt)

`z` (direkt ändern, wird gespeichert und verteilt), `spieler` (`id, name, figur, hand`; in `takt` null), `anzahl`, `alle`, `jetzt()`,
`hat/nimm/verbrauche(gegenstand)`, `beweis(id)`, `hatBeweis(id)`, `beweise()`, `geloest(raetsel)`, `istGeloest(raetsel)`,
`sage(text)` (nur dieses Handy), `melde(text, kopf?)` (Erzählzeile am TV; `kopf` = kleine Überschrift), `vibriere(ms, alle?)`,
`szene(id, alle = true)`, `oeffne(nahId)`, `schliesse(alle?)`, `film(id, { aktion?, daten?, film? })` (danach ausführen),
`strafe(sekunden)` (Fehlgriff), `licht({rgb, hell, effekt?})`, `blitz(rgb)` (Ambilight, sparsam),
`wertung()` (je Raum Zeit, Strafe, Hinweise, Sterne, Fehler), `abschluss({ titel, text, bild? })` (Kapitel fertig).

Aktionen müssen doppelte Aufrufe vertragen: Zwei Leute tippen gleichzeitig.

## Bausteine (`engine/ui.js`)

`h('div.klasse', {onclick, style}, kinder…)`, `text('Absatz mit *kursiv* und **fett**')`, `walzen({stellen, zeichen, start, beiAenderung})`,
`tabs({Titel: element})`, `ziehbar(el, bezug, fn)`, `punkt(ev, el)` (Zeigerposition in Entwurfs-Pixeln, immer statt clientX benutzen), `wackeln(el)`, `lupe(url)`.
Einbinden aus einem Raum: `import { h } from '../../../engine/ui.js'`.
Beim Ziehen das Element nicht im DOM umhängen (`append`), sonst reißt der Finger ab; `zIndex` benutzen.
Porträts in Winterstein: `portraet(id)` aus `../portraets.js`. IDs: `kommissarin, detektiv, medizinerin, reporter, winterstein, helene, brandauer, sandor, krahl`.

## Grundstil (`engine/stil.css`, Werte von Winterstein)

Farben nur über die Variablen (`--nacht`, `--akzent`, `--elfenbein`, `--papier`, `--tinte`, `--bordeaux` …).
Schriften: `--titel` Limelight, `--ui` Josefin, `--text` Garamond, `--hand` Handschrift, `--maschine` Schreibmaschine.
Knöpfe: `.knopf`, `.knopf.dunkel`, `.knopf.rot`. Papier: `.papier` plus `hand`, `maschine`, `telegramm`, `zeitung`, `karteikarte`; `.gerissen` für Rissränder.
Bilder: Szenen 1920×1080 JPG (Qualität etwa 82, unter 500 KB), Nahaufnahmen 1080 px breit. Kein Blut, kein Ton.
Text am TV mindestens 26 px. Anrede der Spieler: ihr. Österreichisches Deutsch darf durchschimmern.

Oben 90 px sind von Titel, Team und Uhr belegt, unten in der Mitte erscheinen kurze Meldungen. Nichts Wichtiges ganz oben platzieren.

## Ausprobieren

`node server.js` (mit `LICHT_URL=http://127.0.0.1:9/`, sonst schaltet es das echte Licht), TV: `/games/escape/?fall=beispiel&film=0`, Handy: `/games/escape/controller.html` in weiteren Tabs.
`?fall=neonherz&raum=raum2` startet diesen Raum direkt, sobald jemand beitritt, und speichert nichts. Am TV liegt der Kern unter `window.spiel`
(z. B. `spiel.r.z`). Ohne Browser testbar: `new Spiel({ faelle })`, siehe `test/escape.test.js`.
