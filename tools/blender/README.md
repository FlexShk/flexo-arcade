# Blender-Modelle für FlexoKart

Die Figuren entstehen per Python-Skript, damit jede Figur reproduzierbar und im gleichen Stil bleibt.
Vorgaben: Abschnitt „Figuren“ der Streckenspezifikation (Low-Poly-Toon, 2.000–4.000 Dreiecke samt Kart,
eine gemeinsame Textur, glTF).

Alle Figuren baut `build_figures.py` (eine Funktion pro Figur, gemeinsame Bausteine oben in der Datei).

| Figur | Tier-ID | Kart | Hauptfarbe | Dreiecke |
| --- | --- | --- | --- | --- |
| Strizzi Fuchs | `fuchs` | Flitzer mit Schwanzfahne, Sonnenbrille | Rot-Orange | 2.742 |
| Stachel-Schorsch | `igel` | kugeliges Kart, Stachel-Spoiler | Braun/Gelb | 3.492 |
| Frack-Franz | `pinguin` | Eisschlitten mit Kufen, Frack, Fliege, Zylinder | Blau/Weiß | 3.010 |
| Quaktus Maximus | `frosch` | Seerosenblatt mit Sprungfedern, Krone | Grün/Rosa | 3.692 |
| Hasenfuß Hansi | `hase` | Karotten-Kart, Rennhelm über den Ohren | Orange/Pink | 3.464 |
| Bierbauch Bertl | `baer` | Honigtopf-Kart, Lederhose, Trachtenhut | Ocker/Braun | 4.032 |

Ergebnis: `public/games/kart/models/<id>.glb`, Quelle: `tools/blender/blend/<id>.blend`.

## Bauen und Vorschau

```sh
pip install bpy            # oder Blender 4.x/5.x: blender -b -P <skript>
python3 tools/blender/build_figures.py            # alle, oder z. B. ... build_figures.py igel hase
python3 tools/blender/render_preview.py tools/blender/blend/igel.blend /tmp/igel
```

Die `.blend`-Datei liegt daneben und lässt sich in Blender öffnen und von Hand weiterbearbeiten.
Wer von Hand ändert, exportiert danach wieder als `.glb` (Y oben, „Apply Modifiers“, Extras an).

## Konventionen für alle Figuren

- **Eine Textur für alle:** `public/games/kart/models/palette.png` (8×8 Farbfelder). Jede Fläche zeigt per UV
  auf die Mitte eines Feldes. Neue Farben nur hinten anhängen, nie umsortieren. Filter im Spiel: `NearestFilter`.
- **Maße wie die bisherigen Karts:** Y oben, Fahrtrichtung +Z, ca. 2,3 m breit, Räder Radius ~0,5, Kopf auf ~2,4 m.
- **Knoten** (Namen gleich bei allen Figuren, damit das Spiel sie animieren kann):
  `kart`, `driver` → `head` → `ear_L`/`ear_R`, `tail` (nur Fuchs); Ohren-Knoten haben Fuchs, Igel, Hase und Bär, `steer`, `wheel_FL/FR/RL/RR`.
  Jeder Knoten hat seinen Drehpunkt dort, wo er sich bewegt (Radachse, Hals, Ohrwurzel, Schwanzansatz).
- **Toon-Look im Spiel:** `MeshToonMaterial` mit der Palette als `map`, schwarzer Umriss per umgedrehter Hülle
  (siehe `previews/alle_im_spiel.png`, gerendert mit three.js 0.180).
