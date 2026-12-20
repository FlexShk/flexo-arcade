"""FlexoKart – Strizzi Fuchs samt Kart, als Low-Poly-Toon-Modell.

Läuft headless mit Blender 4.x/5.x:
    blender -b -P tools/blender/build_strizzi.py
oder mit dem pip-Paket bpy:
    python3 tools/blender/build_strizzi.py

Ergebnis (im Repo):
    public/games/kart/models/strizzi.glb        – fürs Spiel
    public/games/kart/models/palette.png        – gemeinsame Farbpalette aller Figuren
    tools/blender/strizzi.blend                 – Quelle zum Weiterbearbeiten

Koordinaten wie im Spiel nach dem glTF-Export: Y oben, Fahrtrichtung +Z,
Kart ca. 2,2 m breit, Räder Radius 0,5. In Blender heißt das: Z oben, vorne = -Y.

Knoten im glTF (für Animationen im Spiel):
    Strizzi            Wurzel am Boden, Mitte des Karts
      kart             Karosserie, Sitz, Spoiler, Auspuff (statisch)
      driver           Körper, Arme
        head           Kopf, Drehpunkt im Hals (umdrehen beim Überholen)
          ear_L/ear_R  Ohren (wackeln)
      tail             Schwanzfahne, Drehpunkt an der Halterung (wedeln)
      steer            Lenkrad, Drehpunkt in der Lenksäule
      wheel_FL/FR/RL/RR Räder, Drehpunkt in der Achse (Rollen um X, vorne Lenken um Y)
"""
import math
import os
import sys

import bpy  # muss vor bmesh/mathutils kommen (pip-bpy)
import bmesh
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
OUT_DIR = os.path.join(REPO, "public", "games", "kart", "models")

# ---------------------------------------------------------------------------
# Gemeinsame Palette: 8x8 Felder à 32 px = 256x256 PNG. Alle Figuren teilen sie,
# dadurch reicht im Spiel EIN Material (ein Textur-Wechsel) für alle Karts.
# Feld-Index = Reihe * 8 + Spalte. Neue Farben hinten anhängen, nie umsortieren.
# ---------------------------------------------------------------------------
PALETTE = [
    # Reihe 0: Neutral
    "#111216", "#2a2c33", "#4a4d57", "#8a8f9c", "#c9ced8", "#ffffff", "#fff4e0", "#f2dcc0",
    # Reihe 1: Fell/Haut
    "#ff7a1a", "#e85d12", "#b8430c", "#5a2a10", "#8b5a2b", "#e8c39e", "#ffb3d1", "#3ccf4e",
    # Reihe 2: Lack/Akzente
    "#ff4f8b", "#ffd23f", "#2e86ff", "#9b59ff", "#1fc7b6", "#e8401c", "#ffcf70", "#a8123a",
    # Reihe 3: Glanz/Spezial
    "#79e1ff", "#3a6dff", "#ffe9a8", "#c0c6cf", "#ff9a3c", "#1a1b22", "#ffa41b", "#6b3c1e",
]
while len(PALETTE) < 64:
    PALETTE.append("#ff00ff")
GRID = 8
CELL = 32

C = {
    "ink": 0, "tire": 1, "metal_dk": 2, "metal": 3, "chrome": 4, "white": 5, "cream": 6, "cream_dk": 7,
    "fox": 8, "fox_dk": 9, "fox_deep": 10, "brown_dk": 11,
    "kart": 21, "kart_dk": 9, "stripe": 5, "gold": 17, "teal": 20,
    "glass": 24, "glass_dk": 25, "seat": 29, "flame": 30,
}


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def uv_of(idx):
    col, row = idx % GRID, idx // GRID
    # Bildzeile 0 ist in Blender unten; Reihe 0 der Palette soll oben liegen.
    return ((col + 0.5) / GRID, 1 - (row + 0.5) / GRID)


# ---------------------------------------------------------------------------
# Szene leeren
# ---------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col_main = bpy.data.collections.new("Strizzi")
scene.collection.children.link(col_main)


def write_palette_png(path):
    """Schreibt die Palette als PNG (ohne Zusatzpakete) und lädt sie in Blender."""
    import struct
    import zlib
    size = GRID * CELL
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            r, g, b = hex_rgb(PALETTE[(y // CELL) * GRID + x // CELL])
            row += bytes((round(r * 255), round(g * 255), round(b * 255)))
        rows.append(bytes(row))

    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)

    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
    png += chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b"")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(png)
    img = bpy.data.images.load(path)
    img.name = "palette"
    img.pack()
    return img


PAL_IMG = write_palette_png(os.path.join(OUT_DIR, "palette.png"))


def make_material():
    m = bpy.data.materials.new("flexokart_palette")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = PAL_IMG
    tex.interpolation = "Closest"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.6
    m.use_backface_culling = True  # im glTF: doubleSided = false
    return m


MAT = make_material()


# ---------------------------------------------------------------------------
# Bausteine. Jede Fläche bekommt ihre Palettenfarbe über die UV-Koordinate.
# ---------------------------------------------------------------------------
def _finish(obj, color):
    me = obj.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    paint(obj, color)
    if not me.materials:
        me.materials.append(MAT)
    for p in me.polygons:
        p.use_smooth = False
    return obj


def paint(obj, color, faces=None):
    """Setzt die Farbe (Paletten-Index oder Name) für alle oder ausgewählte Flächen."""
    idx = C[color] if isinstance(color, str) else color
    u, v = uv_of(idx)
    me = obj.data
    uv = me.uv_layers.active.data
    for p in me.polygons:
        if faces is not None and not faces(p):
            continue
        for li in p.loop_indices:
            uv[li].uv = (u, v)


def _link(obj):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    col_main.objects.link(obj)


def prim(kind, color, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), name="part", **kw):
    ops = {
        "cube": bpy.ops.mesh.primitive_cube_add,
        "cyl": bpy.ops.mesh.primitive_cylinder_add,
        "cone": bpy.ops.mesh.primitive_cone_add,
        "uv": bpy.ops.mesh.primitive_uv_sphere_add,
        "ico": bpy.ops.mesh.primitive_ico_sphere_add,
        "torus": bpy.ops.mesh.primitive_torus_add,
    }
    ops[kind](location=loc, rotation=[math.radians(a) for a in rot], **kw)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    _link(obj)
    return _finish(obj, color)


def box(color, loc, size, rot=(0, 0, 0), bevel=0.0, name="box"):
    o = prim("cube", color, loc, rot, (size[0] / 2, size[1] / 2, size[2] / 2), name=name)
    if bevel:
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.bevel(bm, geom=list(bm.edges), offset=bevel, segments=1, affect="EDGES")
        bm.to_mesh(o.data)
        bm.free()
        _finish(o, color)
    return o


def loft(rings, color_fn, segs=6, name="loft", cap=True):
    """Röhre entlang Punkten. rings = [(center Vector, radius_x, radius_y, up Vector)].
    color_fn(ring_index) -> Farbe für das Segment ab diesem Ring."""
    bm = bmesh.new()
    loops = []
    for i, (c, rx, ry, up) in enumerate(rings):
        nxt = rings[min(i + 1, len(rings) - 1)][0]
        prv = rings[max(i - 1, 0)][0]
        fwd = (nxt - prv).normalized()
        side = fwd.cross(up).normalized()
        up2 = side.cross(fwd).normalized()
        vs = []
        for s in range(segs):
            a = 2 * math.pi * s / segs
            p = c + side * (math.cos(a) * rx) + up2 * (math.sin(a) * ry)
            vs.append(bm.verts.new(p))
        loops.append(vs)
    face_col = []
    for i in range(len(loops) - 1):
        for s in range(segs):
            a, b = loops[i][s], loops[i][(s + 1) % segs]
            c2, d = loops[i + 1][(s + 1) % segs], loops[i + 1][s]
            bm.faces.new((a, b, c2, d))
            face_col.append(color_fn(i))
    if cap:
        bm.faces.new(list(reversed(loops[0])))
        face_col.append(color_fn(0))
        bm.faces.new(loops[-1])
        face_col.append(color_fn(len(loops) - 2))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    col_main.objects.link(obj)
    me.uv_layers.new(name="UVMap")
    me.materials.append(MAT)
    for p in me.polygons:
        p.use_smooth = False
    cols = face_col
    uv = me.uv_layers.active.data
    for p in me.polygons:
        u, v = uv_of(C[cols[p.index]] if isinstance(cols[p.index], str) else cols[p.index])
        for li in p.loop_indices:
            uv[li].uv = (u, v)
    return obj


def mirror_x(obj, name=None):
    o = obj.copy()
    o.data = obj.data.copy()
    col_main.objects.link(o)
    o.name = name or obj.name + "_R"
    o.data.transform(Matrix.Scale(-1, 4, (1, 0, 0)))
    o.data.flip_normals()
    return o


def join(objs, name, origin=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    o.data.name = name
    # Lage in die Punkte übernehmen, damit die Daten in Weltkoordinaten liegen
    o.data.transform(o.matrix_basis)
    o.matrix_basis = Matrix.Identity(4)
    if origin is not None:
        org = Vector(origin)
        o.data.transform(Matrix.Translation(-org))
        o.location = org
    # doppelte Punkte weg, damit nichts flackert
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005)
    bm.to_mesh(o.data)
    bm.free()
    return o


def parent(child, par):
    bpy.context.view_layer.update()
    mw = child.matrix_world.copy()
    child.parent = par
    child.matrix_world = mw


# ===========================================================================
# KART  (vorne = -Y)
# ===========================================================================
kart_parts = []

# Wannen-Boden: flacher Keil, vorne spitz
bm = bmesh.new()
prof = [  # (y, halbe Breite, z unten, z oben)
    (-2.45, 0.35, 0.42, 0.62),
    (-1.9, 0.62, 0.36, 0.78),
    (-0.9, 0.80, 0.34, 0.95),
    (0.6, 0.92, 0.34, 0.95),
    (1.55, 0.88, 0.36, 1.00),
    (1.85, 0.78, 0.40, 0.98),
]
rings = []
for y, w, z0, z1 in prof:
    r = [bm.verts.new((-w, y, z0)), bm.verts.new((w, y, z0)),
         bm.verts.new((w * 0.92, y, z1)), bm.verts.new((-w * 0.92, y, z1))]
    rings.append(r)
for i in range(len(rings) - 1):
    a, b = rings[i], rings[i + 1]
    for s in range(4):
        bm.faces.new((a[s], a[(s + 1) % 4], b[(s + 1) % 4], b[s]))
bm.faces.new(list(reversed(rings[0])))
bm.faces.new(rings[-1])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("tub")
bm.to_mesh(me)
bm.free()
tub = bpy.data.objects.new("tub", me)
col_main.objects.link(tub)
me.uv_layers.new(name="UVMap")
_finish(tub, "kart")
# Oberseite der Nase weiß gestreift: Flächen mit Normalen nach oben im vorderen Teil
paint(tub, "kart_dk", faces=lambda p: p.normal.z < -0.5)
kart_parts.append(tub)

# Rennstreifen über die Nase (leicht erhaben)
kart_parts.append(box("stripe", (0, -1.5, 0.86), (0.36, 1.8, 0.06), rot=(11, 0, 0), name="stripe"))
# Frontflügel
kart_parts.append(box("kart_dk", (0, -2.5, 0.42), (2.3, 0.45, 0.1), bevel=0.03, name="frontwing"))
for sx in (-1, 1):
    kart_parts.append(box("stripe", (sx * 1.13, -2.5, 0.52), (0.08, 0.5, 0.3), name="wingplate"))
# Seitenkästen
for sx in (-1, 1):
    kart_parts.append(box("kart", (sx * 0.98, 0.1, 0.62), (0.34, 1.5, 0.42), bevel=0.06, name="sidepod"))
    kart_parts.append(box("stripe", (sx * 1.15, 0.1, 0.66), (0.02, 1.2, 0.12), name="podstripe"))
# Cockpitrand
kart_parts.append(box("ink", (0, -0.35, 1.0), (1.3, 0.12, 0.12), name="cockpit_rim"))
# Sitz mit hoher Lehne
kart_parts.append(box("seat", (0, 0.45, 0.98), (0.95, 0.85, 0.22), bevel=0.05, name="seat"))
kart_parts.append(box("seat", (0, 0.88, 1.45), (0.95, 0.2, 1.0), rot=(-12, 0, 0), bevel=0.05, name="backrest"))
# Lenksäule
kart_parts.append(prim("cyl", "metal_dk", (0, -0.62, 1.12), (55, 0, 0), (0.06, 0.06, 0.45), vertices=6, name="column"))
# Heckspoiler mit Stützen
kart_parts.append(box("kart_dk", (0, 1.75, 1.75), (2.2, 0.55, 0.1), rot=(10, 0, 0), bevel=0.03, name="spoiler"))
for sx in (-1, 1):
    kart_parts.append(box("stripe", (sx * 1.1, 1.75, 1.6), (0.08, 0.6, 0.45), name="spoilerplate"))
    kart_parts.append(box("metal_dk", (sx * 0.45, 1.7, 1.35), (0.08, 0.12, 0.7), name="strut"))
# Motorblock + Auspuff (zwei Chromrohre)
kart_parts.append(box("metal_dk", (0, 1.5, 0.95), (0.8, 0.55, 0.45), bevel=0.05, name="engine"))
for sx in (-1, 1):
    kart_parts.append(prim("cyl", "chrome", (sx * 0.28, 2.0, 0.95), (90, 0, 0), (0.11, 0.11, 0.3), vertices=8, name="pipe"))
    kart_parts.append(prim("cyl", "ink", (sx * 0.28, 2.16, 0.95), (90, 0, 0), (0.075, 0.075, 0.02), vertices=8, name="pipehole"))
# Achsen
for y in (-1.25, 1.1):
    kart_parts.append(prim("cyl", "metal_dk", (0, y, 0.5), (0, 90, 0), (0.05, 0.05, 1.15), vertices=6, name="axle"))
# Startnummer-Schild vorne: gelbes Rund mit Strizzi-Akzent
kart_parts.append(prim("cyl", "gold", (0, -2.2, 0.78), (75, 0, 0), (0.22, 0.22, 0.03), vertices=10, name="numberplate"))
# Halterung der Schwanzfahne
kart_parts.append(prim("cyl", "metal_dk", (0.62, 1.55, 1.3), (0, 0, 0), (0.045, 0.045, 0.55), vertices=6, name="flagpole"))

kart = join(kart_parts, "kart", origin=(0, 0, 0))

# ===========================================================================
# Räder (breit hinten, schmaler vorne)
# ===========================================================================
wheels = []


def wheel(name, x, y, r, w):
    t = prim("cyl", "tire", (x, y, 0.5), (0, 90, 0), (r, r, w / 2), vertices=12, name=name)
    # Profil: Seitenflächen dunkler lassen, Lauffläche bleibt Reifen
    rim = prim("cyl", "gold", (x + math.copysign(w / 2 + 0.005, x), y, 0.5), (0, 90, 0), (r * 0.52, r * 0.52, 0.02), vertices=8, name=name + "_rim")
    hub = prim("cyl", "chrome", (x + math.copysign(w / 2 + 0.03, x), y, 0.5), (0, 90, 0), (r * 0.18, r * 0.18, 0.03), vertices=6, name=name + "_hub")
    return join([t, rim, hub], name, origin=(x, y, 0.5))


wheels.append(wheel("wheel_FL", 1.12, -1.25, 0.45, 0.38))
wheels.append(wheel("wheel_FR", -1.12, -1.25, 0.45, 0.38))
wheels.append(wheel("wheel_RL", 1.2, 1.1, 0.52, 0.52))
wheels.append(wheel("wheel_RR", -1.2, 1.1, 0.52, 0.52))
# Blender +X wird im Spiel +X (links in Fahrtrichtung); Namen L/R aus Fahrersicht
for w in wheels:
    pass

# Lenkrad
steer_parts = [
    prim("torus", "ink", (0, -0.78, 1.32), (55, 0, 0), major_radius=0.26, minor_radius=0.05,
         major_segments=10, minor_segments=4, name="steer_ring"),
    box("gold", (0, -0.78, 1.32), (0.36, 0.05, 0.08), rot=(55, 0, 0), name="steer_bar"),
]
steer = join(steer_parts, "steer", origin=(0, -0.78, 1.32))

# ===========================================================================
# FAHRER: Strizzi Fuchs
# ===========================================================================
drv = []
# Rumpf: Lederjacke in Petrol mit cremefarbener Brust
drv.append(prim("uv", "teal", (0, 0.32, 1.55), scale=(0.5, 0.42, 0.55), segments=8, ring_count=6, name="torso"))
drv.append(prim("uv", "cream", (0, 0.04, 1.6), scale=(0.3, 0.18, 0.38), segments=8, ring_count=5, name="chest"))
# Kragen hochgestellt (Strizzi!)
for sx in (-1, 1):
    drv.append(box("teal", (sx * 0.24, 0.18, 2.02), (0.2, 0.3, 0.22), rot=(0, sx * 25, sx * -15), name="collar"))
# Arme zum Lenkrad
for sx in (-1, 1):
    up = loft([
        (Vector((sx * 0.45, 0.3, 1.75)), 0.13, 0.13, Vector((0, 0, 1))),
        (Vector((sx * 0.5, -0.1, 1.48)), 0.12, 0.12, Vector((0, 0, 1))),
        (Vector((sx * 0.3, -0.62, 1.4)), 0.1, 0.1, Vector((0, 0, 1))),
    ], lambda i: "teal", segs=6, name="arm")
    drv.append(up)
    drv.append(prim("uv", "fox", (sx * 0.24, -0.72, 1.38), scale=(0.11, 0.11, 0.11), segments=6, ring_count=4, name="paw"))
driver = join(drv, "driver", origin=(0, 0.3, 1.2))

# ---------------- Kopf ----------------
HC = Vector((0, 0.1, 2.45))  # Kopfmitte
hd = []
skull = prim("uv", "fox", HC, scale=(0.52, 0.48, 0.46), segments=10, ring_count=7, name="skull")
# untere Kopfhälfte vorne cremefarben (Wangen)
paint(skull, "cream", faces=lambda p: p.center.z < HC.z - 0.12 and p.center.y < HC.y + 0.05)
hd.append(skull)
# Wangen-Büschel seitlich
for sx in (-1, 1):
    hd.append(prim("cone", "cream", (sx * 0.5, HC.y + 0.02, HC.z - 0.12), (0, sx * -100, sx * 10),
                   (0.1, 0.08, 0.15), vertices=4, name="tuft"))
# Schnauze: spitzer Kegel nach vorne
snout = prim("cone", "fox", (0, HC.y - 0.55, HC.z - 0.1), (98, 0, 0), (0.24, 0.2, 0.5),
             vertices=6, radius1=1, radius2=0.15, depth=1, name="snout")
paint(snout, "cream", faces=lambda p: p.center.z < HC.z - 0.14)
hd.append(snout)
hd.append(prim("uv", "ink", (0, HC.y - 0.8, HC.z - 0.08), scale=(0.08, 0.06, 0.06), segments=6, ring_count=4, name="nose"))
# Grinsen: schiefer Mund (Strizzi-Lächeln)
hd.append(box("ink", (0.07, HC.y - 0.5, HC.z - 0.24), (0.24, 0.04, 0.035), rot=(0, 14, -25), name="smirk"))
# Sonnenbrille: zwei Gläser + Steg + Bügel
for sx in (-1, 1):
    hd.append(box("seat", (sx * 0.19, HC.y - 0.42, HC.z + 0.08), (0.28, 0.06, 0.16), rot=(0, 0, sx * -6), bevel=0.03, name="lens"))
    hd.append(box("glass", (sx * 0.15, HC.y - 0.455, HC.z + 0.11), (0.08, 0.01, 0.04), rot=(0, 0, sx * -6), name="glint"))
    hd.append(box("ink", (sx * 0.4, HC.y - 0.2, HC.z + 0.1), (0.03, 0.45, 0.04), name="temple"))
hd.append(box("ink", (0, HC.y - 0.43, HC.z + 0.12), (0.14, 0.04, 0.03), name="bridge"))
# Augenbrauen über der Brille, eine frech hochgezogen
hd.append(box("fox_deep", (-0.2, HC.y - 0.38, HC.z + 0.26), (0.2, 0.04, 0.05), rot=(0, 10, 0), name="brow_L"))
hd.append(box("fox_deep", (0.2, HC.y - 0.38, HC.z + 0.31), (0.2, 0.04, 0.05), rot=(0, -22, 0), name="brow_R"))
# Haartolle (kleine Stirnlocke)
hd.append(prim("cone", "fox_dk", (0, HC.y - 0.15, HC.z + 0.47), (-35, 0, 0), (0.14, 0.1, 0.22), vertices=5, name="quiff"))
head = join(hd, "head", origin=(0, 0.2, 2.05))

# Ohren als eigene Knoten (wackeln)
ears = []
for sx, nm in ((1, "ear_L"), (-1, "ear_R")):
    base = Vector((sx * 0.28, HC.y + 0.05, HC.z + 0.33))
    outer = prim("cone", "fox", base + Vector((0, 0, 0.22)), (0, sx * 18, 0), (0.17, 0.08, 0.3),
                 vertices=4, name=nm + "_o")
    paint(outer, "brown_dk", faces=lambda p: p.center.z > base.z + 0.36)
    inner = prim("cone", "cream", base + Vector((sx * -0.02, -0.06, 0.18)), (0, sx * 18, 0), (0.1, 0.03, 0.22),
                 vertices=4, name=nm + "_i")
    ears.append(join([outer, inner], nm, origin=base))

# ---------------- Schwanzfahne ----------------
TB = Vector((0.62, 1.55, 1.82))  # Spitze der Fahnenstange
pts = [
    (TB + Vector((0, 0.0, 0.0)), 0.12),
    (TB + Vector((0.05, 0.15, 0.3)), 0.24),
    (TB + Vector((0.08, 0.35, 0.65)), 0.32),
    (TB + Vector((0.08, 0.5, 1.0)), 0.30),
    (TB + Vector((0.05, 0.52, 1.3)), 0.22),
    (TB + Vector((0.0, 0.42, 1.55)), 0.1),
    (TB + Vector((-0.04, 0.3, 1.65)), 0.02),
]
tail = loft([(p, r, r * 0.85, Vector((1, 0, 0))) for p, r in pts],
            lambda i: "white" if i >= 5 else ("fox_dk" if i == 0 else "fox"), segs=7, name="tail")
tail.data.transform(Matrix.Translation(-TB))
tail.location = TB

# ===========================================================================
# Hierarchie + Wurzel
# ===========================================================================
root = bpy.data.objects.new("Strizzi", None)
col_main.objects.link(root)
for o in [kart, driver, tail, steer] + wheels:
    parent(o, root)
parent(head, driver)
for e in ears:
    parent(e, head)

# Kennzeichnung für den Lader im Spiel
root["flexokart_char"] = "fuchs"
root["flexokart_name"] = "Strizzi Fuchs"


def tri_count(objs):
    n = 0
    for o in objs:
        if o.type == "MESH":
            for p in o.data.polygons:
                n += len(p.vertices) - 2
    return n


ALL = [o for o in col_main.objects if o.type == "MESH"]
print("TRIANGLES", tri_count(ALL), "MESHES", len(ALL))

# ===========================================================================
# Speichern + Export
# ===========================================================================
os.makedirs(OUT_DIR, exist_ok=True)

bpy.ops.object.select_all(action="DESELECT")
glb = os.path.join(OUT_DIR, "strizzi.glb")
bpy.ops.export_scene.gltf(
    filepath=glb,
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_yup=True,
    export_extras=True,
    export_materials="EXPORT",
    export_image_format="AUTO",
)
print("GLB", glb, os.path.getsize(glb))

blend = os.path.join(HERE, "strizzi.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend, compress=True)
print("BLEND", blend)
