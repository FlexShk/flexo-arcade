# Flexo Arcade

Eigene Partyspiele für den NUC am Fernseher. Die Handys im WLAN sind die Controller
(QR-Code scannen, kein App-Download). Erstes Spiel: **FlexoKart**, ein Fun-Kart-Rennen
mit eigenen Figuren (Strizzi Fuchs, Stachel-Schorsch, Frack-Franz, Quaktus Maximus,
Hasenfuß Hansi, Bierbauch Bertl).

## Aufbau

- `server.js` – Node-Server: liefert die Seiten aus, vermittelt per WebSocket zwischen
  Fernseher („display“) und Handys („controller“), schaltet die VM im Leerlauf ab.
  HTTP auf 8080, HTTPS auf 8443 (selbst signiert, nötig für den Neigungssensor am Handy).
- `public/index.html` / `public/play.html` – Startmenü am Fernseher / am Handy.
- `public/games/games.json` – Liste der Spiele. Neues Spiel = neuer Ordner unter
  `public/games/<id>/` mit `index.html` (Fernseher) und `controller.html` (Handy) + Eintrag hier.
  Kachelbild: `public/games/<id>/cover.jpg` (16:10, z. B. 800×500) wird automatisch genommen;
  anderer Pfad über `"cover"` in games.json. Ohne Bild zeigt das Menü Farbe + Emoji.
  Das Startmenü zeigt 4×2 Kacheln und blättert bei mehr Spielen weiter.
- `public/games/kart/` – FlexoKart (Three.js, Split-Screen bis 4 Spieler, CPU-Fahrer).
  - `game.js` Spiellogik, `chars.js` Figuren, `controller.html` Handy.
  - `engine/` Strecken-Engine: `track.js` baut eine Strecke aus einer Datendatei
    (Höhenprofil, Gelände, Abkürzungen, Bahnübergänge, Hindernisse), `path.js` Fahrlinien,
    `props.js` Deko-Baukasten, `bake.js` Zusammenbacken für wenige Zeichenaufrufe,
    `perf.js` Messmodus und automatische Auflösung, `models.js` glTF-Lader für Blender-Figuren.
  - `engine/wetter.js` Wetter und Nacht, legt sich über jede Strecke; wie rutschig es ist, steht in `wetterliste.js`.
    Sonne + Tag lässt die Strecke genau so, wie sie sich selbst vorgibt (auch einen eigenen Abendhimmel).
  - `tracks/` Strecken als Datendateien, Liste in `tracks/index.js` (siehe `tracks/README.md`).
  - `models/` Blender-Modelle der Figuren (siehe `models/README.md`).
- `public/games/insel/` – Flexo Inselhüpfer (2D-Canvas): Würfel-Brettspiel auf einer Inselkarte plus
  7 Minispiele (Schüttel-Rakete, Tipp-Wettlauf, Kipp-Murmel, Reaktions-Duell, Schatztaucher, Heiße Bombe,
  Sumo-Schwimmreifen), auch einzeln. Die letzten beiden stehen in `minis-duell.js`, gezeichnete Figuren in `figuren.js`.
  Tastatur am TV zum Testen: K = Tastaturspieler, Enter = Inselspiel, 1–7 = Minispiel, Leertaste = Aktion.
- `public/games/kritzel/` – Kritzel-Raten (3–8 Spieler, einer malt am Handy, die anderen raten).
  Begriffe in `words.js`, neue Kategorien dort einfach anhängen.
- `public/games/crew/` – Raumschiff-Crew (Canvas 2D, 2–6 Spieler): jedes Handy hat eigene Schalter,
  die Anweisungen betreffen meist die Schalter der anderen – zurufen! Tempo Gemütlich/Normal/Turbo,
  Begriffe Erwachsene (Technik-Sprache, Standard) oder Kinder (Quatsch-Namen).
- `public/games/escape/` – Escape-Krimi (1–4 Ermittler, für Erwachsene): drei Kriminalfälle mit je drei Räumen.
  Aufbau und Schnittstelle für weitere Räume stehen in `RAHMEN.md` dort. Achtung, der Code verrät die Lösungen.
- `public/games/pizza/` – Pizza-Chaos (2D-Canvas, kooperativ: Teig, Belag, Ofen, Lieferung, 1–4 Köche).
- `public/games/quiz/` – Flexo Quiz, Quizshow mit Gewinnleiter für 1–8 Spieler. Fragen stehen in
  `fragen.json` (erste Antwort = richtig, `stufe` 1–3, optional `bild` als Emoji oder Bildpfad und `info`).
- `deploy/setup-vm.sh` – Ersteinrichtung der Kiosk-VM (Debian 13, cage + Chromium).
- `deploy/update.sh` – neue Version in der VM einspielen.

## Lokal starten

```bash
npm install
node server.js        # Fernseher: http://localhost:8080  Handy: http://<IP>:8080/play
```

Tastatur am Fernseher: K = Tastaturspieler, Pfeile, Umschalt = Drift, Leertaste = Gegenstand, Enter = Start, Esc = Menü,
T = Strecke wechseln, + / − = Runden (1–5), M = Messmodus.
Drift: in der Kurve halten (Handy: DRIFT-Knopf, gibt selbst Gas; Gamepad: LB), Funken laden sich in drei Stufen
auf (grün, gelb, pink), Loslassen gibt Turbo. Bremsen bricht ab. Werte: `DRIFT_STAGES` in `kart/game.js`.
Strecke und Runden wählt sonst das Handy des ersten Spielers (oder Gamepad: Steuerkreuz in der Lobby).
Grafik: `?q=eco` (720p), `?q=hoch` (Kantenglättung + 60 fps), `?mess` (Messmodus an),
`?autores=0` (keine automatische Auflösung), `?strecke=<id>` (Strecke direkt wählen),
`?wetter=regen|schnee|sonne`, `?nacht=1`.

Wetter und Tageszeit wählt ebenfalls das Handy des ersten Spielers, am Fernseher W (Sonne, Regen, Schnee) und
N (Tag/Nacht), am Gamepad in der Lobby X und Y.

## Testen

```bash
npm test              # Server: Verbinden, Wiederkommen, Auto-Aus, kaputte Anfragen
```

## Betrieb

Läuft in Proxmox-VM 108 (192.168.0.108) mit durchgereichter Intel-iGPU auf HDMI.
