# Strecken als Datendateien

Jede Strecke ist eine eigene Datei in diesem Ordner, die ein Objekt exportiert, und steht in `index.js`.
Gebaut wird sie von `../engine/track.js`. Vorlage: `rebhuhnwegstrasse.js` (alle Möglichkeiten) und
`sonnenwiesen-ring.js` (minimal). Maße in Metern, ein Kart fährt etwa 34 m/s.

## Aufbau

| Feld | Bedeutung |
| --- | --- |
| `id`, `name`, `emoji`, `desc` | Kennung und Anzeige |
| `env` | Himmel/Nebel (`sky`, `fog`, `fogNear`, `fogFar`), Licht (`hemi`, `sun`, `sunPos`), Berge am Horizont (`mountains`), `clouds` |
| `ground` | Grundfarbe, `hills: { amp, scale }` sanfte Hügel abseits der Strecke, `margin` |
| `road` | Standard-Fahrbahn: `width`, `color`/`color2`, `line` (`none`/`dashed`/`solid`), `edge` (Randlinie), `curb` (Randstein-Farben) |
| `ctrl` | Kontrollpunkte `[x, z, Höhe, { w: Breite, bank: Querneigung in Grad }]`, geschlossene Runde |
| `bridges` | Abschnitte `from`/`to`, in denen das Gelände unter der Fahrbahn unten bleibt (die Brücke selbst baut `details`) |
| `ground.peaks` | Berge im Gelände: `x, z, rx, rz`, Höhe `h`, flacher Gipfel bis Anteil `flat` |
| `update` | Funktion `(track, dt, time, karts, fx) => {}` für Bewegtes, das auf Karts wirkt; `karts` ist nur im Rennen gefüllt. Vorlage: `himmelreich-details.js` |
| `zones` | Abschnitte ab Kontrollpunkt `from`: `name` (wird beim Einfahren angezeigt), `barrier`, `surface`, `road`, `ground`, `deco` |
| `bumps`, `ramps` | Bodenwellen und Sprungschanzen im Höhenprofil |
| `surfaces` | Abschnitte mit anderem Belag: `asphalt`, `grass` (langsam), `sand` (rutschig), `wood`, `path` |
| `shortcuts` | Abkürzungen: `from`/`to` auf der Hauptstrecke, `via`-Punkte, `width`, `surface`, `barrier`, `road` (Farben), `gaps` (Lücke = Sprung), `terrain: false` (Steg übers Wasser), `props` |
| `lakes` | Seen (Ellipse `x, z, rx, rz`, Wasserhöhe `level`) |
| `rails` | Bahn (`kind: 'train'`) oder Straßenbahn (`'tram'`) als Linie. Kreuzungen mit der Strecke werden erkannt: auf gleicher Höhe = Übergang mit Schranken/Blinklicht, Schiene ≥ 4 m höher = Brücke |
| `obstacles` | `walkers` (Tiere queren die Straße), `mover` (langsames Fahrzeug, Windschatten gibt Turbo) |
| `trestle` | Fahrbahn auf Stützen (Achterbahn): `from`, `to`, `h: [[Anteil, Höhe], ...]`; das Gelände bleibt unten |
| `attractions` | Jahrmarkt-Attraktionen aus `../engine/markt.js` (Riesenrad, Autoscooter, Fässer, Schilder, Bögen über der Bahn …), Beispiele in `urfix-fiasko.js` |
| `items`, `boosts` | Reihen von Item-Boxen und Turbo-Felder |
| `landmarks` | einzelne Deko-Teile mit Weltkoordinaten |
| `details` | Funktion `(track) => {}` für alles, was die Regeln nicht können (Schilder mit Schrift, Wege, bewegte Deko). Läuft einmal, bevor die Kacheln fertig gebaut werden. Bewegtes als `track.dynamic.push((time) => {})`. Vorlage: `rebhuhnwegstrasse-details.js` |

Eigene Bergform: `ground.height: (x, z) => Meter` ersetzt `hills` (Beispiel: `poestlingberg-spirale.js`).

Positionen längs der Strecke (`at`, `from`, `to`) gehen als Anteil der Runde (`0.25`),
als Zonen-Anteil (`'see:0.5'`) oder relativ zu einem Kontrollpunkt (`'#14+20'` = 20 m nach Punkt 14).

## Deko-Regeln (`zones[].deco`)

- `row`: in festem Abstand (`every`) seitlich (`lat`) der Strecke, zur Straße gedreht.
- `scatter`: zufällig verteilt, `per100` Stück pro 100 m, `lat: [min, max]`.
- `field`: Fläche dicht füllen (z. B. Mais), `spacing`.
- `gardens`: Vorgärten (Haus, Zaun, Briefkasten, Zwerg, Blumen, Bäume, Spielzeug).
- `set`: einzelne Teile an bestimmten Stellen.

`barrier` darf auch eine Liste sein, dann wechselt die Bande alle 34 m.

Bauteile stehen in `../engine/props.js` und `../engine/props-ort.js` (Häuser, Gärten, Autos, Leute, Bauernhof; vor Gebrauch importieren), die vom Jahrmarkt in `../engine/props-markt.js`. Zu nahe an der Fahrbahn wird nichts platziert (`clear`).

## Grafik-Budget (Iris 540)

Die Welt wird in Kacheln von 160 m geteilt; pro Ansicht werden nur Kacheln in Sichtweite gezeichnet,
kleine Deko nur in der Nähe (`far` pro Bauteil). Jedes Bauteil kostet pro Kachel einen Zeichenaufruf,
egal wie oft es vorkommt. Mit dem Messmodus (`?mess` oder Taste M) prüfen:
unter 200 Aufrufe und 300.000 Dreiecke pro Ansicht.
