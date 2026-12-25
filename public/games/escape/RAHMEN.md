# Rahmen „Der Fall Winterstein“

Ohne Lösungen, für alle, die einen Raum bauen. Ein lauffähiges Muster steht in `raeume/beispiel/raum.js`.

## So hängt alles zusammen

- Der **Fernseher** (`index.html`, `engine/tv.js`) hält den Spielstand (`engine/kern.js`), speichert ihn laufend
  in localStorage und führt die Aktionen der Räume aus. Der Server bleibt unverändert.
- Die **Handys** (`controller.html`, `engine/handy.js`) zeigen den Stand und schicken Tipper zurück.
- Ein **Raum** ist ein Modul `raeume/<id>/raum.js` mit einem Objekt als Default-Export. Dieselbe Datei wird auf
  TV und Handy geladen. Alle Bilder liegen im Raumordner, Pfade sind relativ dazu.
- IDs: `raum1`, `raum2`, `raum3`. Fehlt ein Raum oder ist er kaputt, ist das Kapitel ausgegraut.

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

**Karte:** `{ titel?, text?, bild?, portraet?: 'helene', knopf?, aufbau?(el, api) }`. `aufbau` zeichnet am TV selbst (Bühne 1920×1080).

**Szene:** `{ name, bild, licht?: {rgb, hell}, offen?: (z) => bool, ebenen?, effekte?, stellen, zeichne? }`.
Alle Koordinaten sind 1920×1080, `x, y` links oben, `b` Breite, `h` Höhe.
- `bild` kann auch eine Funktion `(z) => 'datei.jpg'` sein. `ebenen: [{ bild, x, y, b, h, wenn: (z) => bool }]` liegen darüber.
- `stellen: [{ id, name, x, y, b, h, wenn?, nah | tu | text }]`: `nah` öffnet eine Nahansicht (auch als Funktion von z),
  `tu` ruft eine Aktion mit `{stelle}`, `text` zeigt eine kurze Notiz am Handy. Stellen mindestens 60×60.
- `effekte`: `schnee`, `staub`, `schein`, Beschreibung in `engine/effekte.js`, jeweils auch mit `wenn`.
- `zeichne(g, t, z, info, dt)`: Canvas über dem Bild, 30-mal pro Sekunde, nur am TV. Nichts an `z` ändern. NUC ist schwach: kein Blur, kein shadowBlur.
- Mehrere Szenen: Jedes Handy wechselt frei zwischen allen Szenen, deren `offen(z)` wahr ist (oder ohne `offen`). Der TV folgt dem letzten Tipper.

**Nahansicht:** `{ titel, text?, bild?, aufbau?(el, api), blick?, privat?, breit? }`. `titel`, `text`, `bild`, `blick` auch als Funktion `(z, api)`.
- Entwurfsbreite 360 px (`breit: true`: 640), Höhe frei, am besten bis etwa 560. Der Rahmen vergrößert passend.
- `aufbau` läuft auf dem Handy und bei „Allen zeigen“ auch am TV (`api.tv === true`, Bedienung dort wirkungslos).
- Gibt `aufbau` `{ neu(api), ende() }` zurück, bleibt die Ansicht bei Änderungen stehen und `neu` wird gerufen. Sonst wird sie neu aufgebaut.
  Bei Zieh-Rätseln und Eingabefeldern also `neu` liefern.
- `blick: { kommissarin, detektiv, medizinerin, reporter }`: Zusatzsatz nur für diese Figur. Würze, nie nötig.
- `privat: true` verbietet „Allen zeigen“.

## api (Handy, Nahansichten)

`z`, `ich`, `hand` (Gegenstand in der Hand oder null), `inventar`, `beweise`, `anzahl`, `nummer`, `figurId`, `tv`, `basis` (Raumordner als URL),
`lokal` (bleibt je Nahansicht auf diesem Handy erhalten), `hat(id)`, `hatBeweis(id)`, `istGeloest(id)`, `beweisInfo(id)`,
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
Porträts: `portraet(id)` aus `engine/portraets.js` liefert SVG-Text. IDs: `kommissarin, detektiv, medizinerin, reporter, winterstein, helene, brandauer, sandor, krahl`.

## Stil (`engine/stil.css`)

Farben nur über die Variablen (`--nacht`, `--messing`, `--elfenbein`, `--papier`, `--tinte`, `--bordeaux` …).
Schriften: `--titel` Limelight, `--ui` Josefin, `--text` Garamond, `--hand` Handschrift, `--maschine` Schreibmaschine.
Knöpfe: `.knopf`, `.knopf.dunkel`, `.knopf.rot`. Papier: `.papier` plus `hand`, `maschine`, `telegramm`, `zeitung`, `karteikarte`; `.gerissen` für Rissränder.
Bilder: Szenen 1920×1080 JPG (Qualität etwa 82, unter 500 KB), Nahaufnahmen 1080 px breit. Kein Blut, kein Ton.
Text am TV mindestens 26 px. Anrede der Spieler: ihr. Österreichisches Deutsch darf durchschimmern.

## Ausprobieren

`node server.js` (mit `LICHT_URL=http://127.0.0.1:9/`, sonst schaltet es das echte Licht), TV: `/games/escape/?raum=beispiel&film=0`, Handy: `/games/escape/controller.html` in weiteren Tabs.
`?raum=raum2` oder `?raum=raum3` startet diesen Raum direkt, sobald jemand beitritt, und speichert nichts. Am TV liegt der Kern unter `window.spiel`
(z. B. `spiel.r.z`). Ohne Browser testbar: `new Spiel({ raeume: { raum2 }, folge: ['raum2'] })`, siehe `test/escape.test.js`.
