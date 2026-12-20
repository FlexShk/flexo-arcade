# Flexo Arcade

Eigene Partyspiele für den NUC am Fernseher. Die Handys im WLAN sind die Controller
(QR-Code scannen, kein App-Download). Erstes Spiel: **FlexoKart**, ein Fun-Kart-Rennen
mit eigenen Figuren (Funki, Pieks, Frosti, Hopsi, Flausch, Brummi).

## Aufbau

- `server.js` – Node-Server: liefert die Seiten aus, vermittelt per WebSocket zwischen
  Fernseher („display“) und Handys („controller“), schaltet die VM im Leerlauf ab.
  HTTP auf 8080, HTTPS auf 8443 (selbst signiert, nötig für den Neigungssensor am Handy).
- `public/index.html` / `public/play.html` – Startmenü am Fernseher / am Handy.
- `public/games/games.json` – Liste der Spiele. Neues Spiel = neuer Ordner unter
  `public/games/<id>/` mit `index.html` (Fernseher) und `controller.html` (Handy) + Eintrag hier.
- `public/games/kart/` – FlexoKart (Three.js, Split-Screen bis 4 Spieler, CPU-Fahrer).
- `public/games/quiz/` – Flexo Quiz, Quizshow mit Gewinnleiter für 1–8 Spieler. Fragen stehen in
  `fragen.json` (erste Antwort = richtig, `stufe` 1–3, optional `bild` als Emoji oder Bildpfad und `info`).
- `deploy/setup-vm.sh` – Ersteinrichtung der Kiosk-VM (Debian 13, cage + Chromium).
- `deploy/update.sh` – neue Version in der VM einspielen.

## Lokal starten

```bash
npm install
node server.js        # Fernseher: http://localhost:8080  Handy: http://<IP>:8080/play
```

Tastatur am Fernseher: K = Tastaturspieler, Pfeile, Leertaste = Gegenstand, Enter = Start, Esc = Menü.
Grafik: `?q=eco` (720p), `?q=hoch` (Kantenglättung + 60 fps).

## Betrieb

Läuft in Proxmox-VM 108 (192.168.0.108) mit durchgereichter Intel-iGPU auf HDMI.
