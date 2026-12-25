# Kulissen des Nachtzugs (Escape-Krimi, Fall Winterstein, Raum 3)

Braucht `pip install bpy`, Pillow, Playwright und `fonts/Limelight-Regular.ttf` (google/fonts, OFL) neben den Skripten.
Erste Zahl = Güte (1 = Endfassung, .4 = schnelle Vorschau), Ausgabe nach `$AUS` (sonst `/tmp/nachtzug/`).

    python3 salon.py 1 salon; python3 salon.py 1 salon_gast; python3 gang.py 1; python3 abteil.py 1; python3 zug.py 1
    python3 brosche.py 1 nacht; python3 brosche.py 1 licht
    for x in maschine koffer handschuh tasche bar; do python3 nah.py 1 $x; done
    bash backen.sh /tmp/nachtzug ../../../public/games/escape/faelle/winterstein/raum3

`backen.sh` setzt die Landschaft in die Fenster ein und schreibt die Fenstermasken (`maske_*.webp`),
damit im Spiel Schnee und Wald nur hinter dem Glas vorbeiziehen.
