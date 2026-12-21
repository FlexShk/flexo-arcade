# Figuren-Modelle (glTF aus Blender)

Hier liegen die Blender-Modelle der Fahrer als `.glb` (und die `.blend`-Quelle).
Das Spiel lädt sie über `engine/models.js`. Solange eine Figur kein Modell hat
(oder das Laden scheitert), baut das Spiel sie wie bisher aus Grundformen.

## Einhängen

In `../chars.js` beim Fahrer ein Feld ergänzen, z. B.

```js
{ name: 'Strizzi Fuchs', short: 'Strizzi', ..., model: 'models/strizzi-fuchs.glb' },
```

## Export-Konventionen

- **Ein Modell = Kart + Fahrer**, als glTF Binary (`.glb`), „+Y up“ (Blender-Standard beim glTF-Export).
- **Maßstab:** 1 Blender-Einheit = 1 m. Kart ca. 2,3 m breit, 4,6 m lang, Fahrer-Kopf ca. 2,8 m über dem Boden
  (so groß wie die heutigen Figuren).
- **Ausrichtung:** Fahrtrichtung = **+Z** im Spiel (in Blender: −Y, der glTF-Exporter dreht automatisch),
  Ursprung in der Mitte zwischen den Rädern **auf dem Boden** (Räder stehen auf y = 0).
- **Räder** als eigene Objekte mit Namen `wheel_fl`, `wheel_fr` (vorne, lenken mit), `wheel_bl`, `wheel_br`.
  Ihr Ursprung liegt in der Radmitte, Drehachse = X, Rotation im Ruhezustand 0. Das Spiel dreht sie selbst.
- **Budget:** 2.000–4.000 Dreiecke pro Figur samt Kart, **eine** gemeinsame Textur (Atlas, max. 1024 px)
  oder nur Vertex-/Materialfarben. Keine Lichter, Kameras oder Animationen im Export nötig.
- Materialien werden im Spiel auf das billige Lambert-Material umgestellt (Farbe und Textur bleiben),
  PBR-Einstellungen aus Blender wirken also nicht.
