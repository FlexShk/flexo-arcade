# Bilder für Escape-Room, Raum 2 (SPOILER)

Die Szenen, Fotos und Nahaufnahmen entstehen mit Blender Cycles auf der CPU (`pip install bpy`, Blender 5.3, Python 3.13).

1. Schriften aus github.com/google/fonts nach `fonts/` legen (Namen siehe `tex.py`), Ordner `tex/` und `out/` anlegen.
2. `python3 tex.py` erzeugt Zifferblätter, Schilder und Papier.
3. `python3 werkstatt.py`, `dunkel.py`, `foto.py laden`, `foto.py bahnhof`, `nah.py raeder pruef werk meister flaschen` rendern nach `out/` (mit `t` als letztem Wort nur ein kleines Testbild, bei den ersten vier).
4. `python3 export.py <Raumordner>` verkleinert alles in den Raumordner.

`werkstatt.py` und `dunkel.py` geben die Pixelkoordinaten der Klickstellen aus.
