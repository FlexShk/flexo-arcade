"""FlexoKart – alle sechs Fahrer samt eigenem Kart als Low-Poly-Toon-Modelle.

Läuft headless mit Blender 4.x/5.x oder dem pip-Paket bpy:
    python3 tools/blender/build_figures.py              # alle Figuren
    python3 tools/blender/build_figures.py fuchs baer   # nur bestimmte
    blender -b -P tools/blender/build_figures.py -- fuchs

Ergebnis je Figur (<id> = fuchs, igel, pinguin, frosch, hase, baer):
    public/games/kart/models/<id>.glb     – fürs Spiel
    tools/blender/blend/<id>.blend        – Quelle zum Weiterbearbeiten
    public/games/kart/models/palette.png  – gemeinsame Farbpalette aller Figuren

Koordinaten nach dem glTF-Export wie im Spiel: Y oben, Fahrtrichtung +Z,
Kart ca. 2,3 m breit, Räder Radius ~0,5. In Blender: Z oben, vorne = -Y.
Knotennamen und Drehpunkte: siehe tools/blender/README.md.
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
BLEND_DIR = os.path.join(HERE, "blend")

# ---------------------------------------------------------------------------
# Gemeinsame Palette: 8x8 Felder à 32 px. Neue Farben nur hinten anhängen.
# ---------------------------------------------------------------------------
PALETTE = [
    # 0: Neutral
    "#111216", "#2a2c33", "#4a4d57", "#8a8f9c", "#c9ced8", "#ffffff", "#fff4e0", "#f2dcc0",
    # 1: Fell/Haut
    "#ff7a1a", "#e85d12", "#b8430c", "#5a2a10", "#8b5a2b", "#e8c39e", "#ffb3d1", "#3ccf4e",
    # 2: Lack/Akzente
    "#ff4f8b", "#ffd23f", "#2e86ff", "#9b59ff", "#1fc7b6", "#e8401c", "#ffcf70", "#a8123a",
    # 3: Glanz/Spezial
    "#79e1ff", "#3a6dff", "#ffe9a8", "#c0c6cf", "#ff9a3c", "#1a1b22", "#ffa41b", "#6b3c1e",
    # 4: Figuren-Erweiterung
    "#1e2333", "#23963a", "#8be06a", "#ffb020", "#6b4226", "#d94f8a", "#c8f0ff", "#ffe1ee",
    # 5
    "#2f7d4a", "#b07a4a", "#ffd9a0", "#4a2e1a", "#1b5fd1", "#e6f7ff", "#c9302c", "#f7f0d0",
]
while len(PALETTE) < 64:
    PALETTE.append("#ff00ff")
GRID, CELL = 8, 32

C = {
    "ink": 0, "tire": 1, "metal_dk": 2, "metal": 3, "chrome": 4, "white": 5, "cream": 6, "cream_dk": 7,
    "fox": 8, "fox_dk": 9, "fox_deep": 10, "brown_dk": 11, "brown": 12, "beige": 13, "pink_lt": 14, "green": 15,
    "pink": 16, "yellow": 17, "blue": 18, "lilac": 19, "teal": 20, "red": 21, "ochre": 22, "wine": 23,
    "glass": 24, "glass_dk": 25, "pale": 26, "silver": 27, "orange_lt": 28, "seat": 29, "beak": 30, "choc": 31,
    "navy": 32, "green_dk": 33, "leaf": 34, "honey": 35, "leather": 36, "pink_dk": 37, "ice": 38, "pink_pale": 39,
    "moss": 40, "wood": 41, "skin_lt": 42, "bark": 43, "blue_dk": 44, "snow": 45, "red_dk": 46, "linen": 47,
}


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def uv_of(color):
    idx = C[color] if isinstance(color, str) else color
    col, row = idx % GRID, idx // GRID
    return ((col + 0.5) / GRID, 1 - (row + 0.5) / GRID)


def write_palette_png(path):
    """Schreibt die Palette als PNG (ohne Zusatzpakete)."""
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


PAL_PATH = os.path.join(OUT_DIR, "palette.png")

# ---------------------------------------------------------------------------
# Szene + Material (pro Figur neu)
# ---------------------------------------------------------------------------
S = {}


def new_scene(name):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    col = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(col)
    img = bpy.data.images.load(PAL_PATH)
    img.name = "palette"
    img.pack()
    m = bpy.data.materials.new("flexokart_palette")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = "Closest"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.6
    m.use_backface_culling = True  # im glTF: doubleSided = false
    S.update(col=col, mat=m)


# ---------------------------------------------------------------------------
# Bausteine. Jede Fläche bekommt ihre Palettenfarbe über die UV-Koordinate.
# ---------------------------------------------------------------------------
def paint(obj, color, faces=None):
    u, v = uv_of(color)
    me = obj.data
    uv = me.uv_layers.active.data
    for p in me.polygons:
        if faces is not None and not faces(p):
            continue
        for li in p.loop_indices:
            uv[li].uv = (u, v)
    return obj


def _finish(obj, color):
    me = obj.data
    if not me.uv_layers:
        me.uv_layers.new(name="UVMap")
    paint(obj, color)
    if not me.materials:
        me.materials.append(S["mat"])
    for p in me.polygons:
        p.use_smooth = False
    return obj


def _link(obj):
    for c in obj.users_collection:
        c.objects.unlink(obj)
    S["col"].objects.link(obj)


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


def ball(color, loc, r, seg=12, rings=8, name="ball"):
    """Kugel/Ellipsoid; r = Zahl oder (rx, ry, rz)."""
    if not isinstance(r, (tuple, list)):
        r = (r, r, r)
    return prim("uv", color, loc, scale=r, segments=seg, ring_count=rings, name=name)


def cone(color, loc, r, h, rot=(0, 0, 0), verts=8, r2=0.0, name="cone"):
    """Kegel entlang lokaler Z-Achse, Spitze bei +Z (vor der Drehung)."""
    return prim("cone", color, loc, rot, (r, r, h / 2), vertices=verts, radius1=1, radius2=r2, depth=2, name=name)


def cyl(color, loc, r, h, rot=(0, 0, 0), verts=12, name="cyl"):
    if not isinstance(r, (tuple, list)):
        r = (r, r)
    return prim("cyl", color, loc, rot, (r[0], r[1], h / 2), vertices=verts, name=name)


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


def mesh_from_bm(bm, name, color_of_face):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    obj = bpy.data.objects.new(name, me)
    S["col"].objects.link(obj)
    me.uv_layers.new(name="UVMap")
    me.materials.append(S["mat"])
    uv = me.uv_layers.active.data
    for p in me.polygons:
        p.use_smooth = False
        u, v = uv_of(color_of_face(p))
        for li in p.loop_indices:
            uv[li].uv = (u, v)
    return obj


def loft(rings, color_fn, segs=8, name="loft", cap=True):
    """Röhre entlang Punkten. rings = [(center, rx, ry, up)]; color_fn(segment_index)."""
    bm = bmesh.new()
    loops = []
    for i, (c, rx, ry, up) in enumerate(rings):
        nxt = rings[min(i + 1, len(rings) - 1)][0]
        prv = rings[max(i - 1, 0)][0]
        fwd = (nxt - prv).normalized()
        side = fwd.cross(up).normalized()
        up2 = side.cross(fwd).normalized()
        loops.append([bm.verts.new(c + side * (math.cos(2 * math.pi * s / segs) * rx)
                                   + up2 * (math.sin(2 * math.pi * s / segs) * ry)) for s in range(segs)])
    cols = []
    for i in range(len(loops) - 1):
        for s in range(segs):
            bm.faces.new((loops[i][s], loops[i][(s + 1) % segs], loops[i + 1][(s + 1) % segs], loops[i + 1][s]))
            cols.append(color_fn(i))
    if cap:
        bm.faces.new(list(reversed(loops[0])))
        cols.append(color_fn(0))
        bm.faces.new(loops[-1])
        cols.append(color_fn(len(loops) - 2))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_from_bm(bm, name, lambda p: cols[p.index])


def section_body(prof, color, name="tub", top_color=None, bottom_color=None):
    """Karosserie aus Querschnitten: prof = [(y, halbe Breite, z unten, z oben, Einzug oben)]."""
    bm = bmesh.new()
    rings = []
    for y, w, z0, z1, k in prof:
        rings.append([bm.verts.new((-w, y, z0)), bm.verts.new((w, y, z0)),
                      bm.verts.new((w, y, (z0 + z1) / 2 + 0.05)),
                      bm.verts.new((w * k, y, z1)), bm.verts.new((-w * k, y, z1)),
                      bm.verts.new((-w, y, (z0 + z1) / 2 + 0.05))])
    n = 6
    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        for s in range(n):
            bm.faces.new((a[s], a[(s + 1) % n], b[(s + 1) % n], b[s]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)

    def col(p):
        if top_color and p.normal.z > 0.6:
            return top_color
        if bottom_color and p.normal.z < -0.5:
            return bottom_color
        return color
    return mesh_from_bm(bm, name, col)


def join(objs, name, origin=None):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    o.data.name = name
    o.data.transform(o.matrix_basis)
    o.matrix_basis = Matrix.Identity(4)
    if origin is not None:
        org = Vector(origin)
        o.data.transform(Matrix.Translation(-org))
        o.location = org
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


def sym(fn):
    """fn(sx) für beide Seiten (sx = +1 links, -1 rechts aus Fahrersicht)."""
    out = []
    for sx in (1, -1):
        r = fn(sx)
        out += r if isinstance(r, list) else [r]
    return out


# ---------------------------------------------------------------------------
# Gemeinsame Teile
# ---------------------------------------------------------------------------
HC = Vector((0, 0.1, 2.45))  # Kopfmitte Standard
NECK = (0, 0.2, 2.05)


def wheels(rim="yellow", hub="chrome", f=(1.12, -1.25, 0.45, 0.38), r=(1.2, 1.1, 0.52, 0.52), tire="tire"):
    out = []
    for nm, (x, y, rad, w) in (("wheel_FL", f), ("wheel_FR", (-f[0],) + f[1:]),
                               ("wheel_RL", r), ("wheel_RR", (-r[0],) + r[1:])):
        z = 0.5
        parts = [cyl(tire, (x, y, z), rad, w, (0, 90, 0), verts=16, name=nm)]
        sx = math.copysign(1, x)
        parts.append(cyl(rim, (x + sx * (w / 2 + 0.005), y, z), rad * 0.55, 0.04, (0, 90, 0), verts=10))
        parts.append(cyl(hub, (x + sx * (w / 2 + 0.03), y, z), rad * 0.2, 0.05, (0, 90, 0), verts=6))
        out.append(join(parts, nm, origin=(x, y, z)))
    return out


def steering(y=-0.78, z=1.32, ring="ink", bar="yellow"):
    parts = [
        prim("torus", ring, (0, y, z), (55, 0, 0), major_radius=0.26, minor_radius=0.05,
             major_segments=12, minor_segments=4, name="steer_ring"),
        box(bar, (0, y, z), (0.36, 0.05, 0.08), rot=(55, 0, 0)),
        cyl(bar, (0, y, z), 0.07, 0.08, (55, 0, 0), verts=8),
    ]
    return join(parts, "steer", origin=(0, y, z))


def seat_parts(color="seat", y=0.45):
    return [box(color, (0, y, 0.98), (0.95, 0.85, 0.22), bevel=0.05),
            box(color, (0, y + 0.43, 1.45), (0.95, 0.2, 1.0), rot=(-12, 0, 0), bevel=0.05),
            cyl("metal_dk", (0, -0.62, 1.12), 0.06, 0.9, (55, 0, 0), verts=6)]


def axles():
    return [cyl("metal_dk", (0, y, 0.5), 0.05, 2.3, (0, 90, 0), verts=6) for y in (-1.25, 1.1)]


def body_parts(jacket, chest=None, paw="fox", sleeve=None, torso_r=(0.5, 0.42, 0.55), chest_r=(0.3, 0.18, 0.38)):
    """Rumpf + Arme zum Lenkrad. Gibt Teil-Liste zurück."""
    sleeve = sleeve or jacket
    p = [ball(jacket, (0, 0.32, 1.55), torso_r, seg=12, rings=8, name="torso")]
    if chest:
        p.append(ball(chest, (0, 0.32 - torso_r[1] + 0.14, 1.6), chest_r, seg=10, rings=6, name="chest"))
    for sx in (1, -1):
        p.append(loft([
            (Vector((sx * (torso_r[0] - 0.05), 0.3, 1.75)), 0.13, 0.13, Vector((0, 0, 1))),
            (Vector((sx * (torso_r[0] + 0.0), -0.1, 1.48)), 0.12, 0.12, Vector((0, 0, 1))),
            (Vector((sx * 0.3, -0.62, 1.4)), 0.1, 0.1, Vector((0, 0, 1))),
        ], lambda i: sleeve, segs=8, name="arm"))
        p.append(ball(paw, (sx * 0.24, -0.72, 1.38), 0.11, seg=8, rings=6, name="paw"))
    return p


def eyes(hc, x=0.19, dy=-0.4, dz=0.1, r=0.11, look=(0, 0), lid=None, pupil="ink"):
    """Comic-Augen: weißer Augapfel, Pupille, Glanzpunkt. Optional Lid in Fellfarbe (halb geschlossen)."""
    p = []
    for sx in (1, -1):
        c = Vector((sx * x, hc.y + dy, hc.z + dz))
        p.append(ball("white", c, (r, r * 0.6, r * 1.15), seg=10, rings=6))
        pc = c + Vector((look[0] * r * 0.3, -r * 0.5, look[1] * r * 0.3 - r * 0.05))
        p.append(ball(pupil, pc, (r * 0.55, r * 0.25, r * 0.65), seg=8, rings=5))
        p.append(ball("white", pc + Vector((sx * -0.02 + 0.02, -r * 0.2, r * 0.25)), r * 0.16, seg=6, rings=4))
        if lid:
            p.append(ball(lid, c + Vector((0, -0.005, r * 0.45)), (r * 1.08, r * 0.66, r * 0.7), seg=10, rings=6))
    return p


def face_curve(center, radii, pts, r, color, inset=0.015, name="mouth"):
    """Linie (Mund) direkt auf der Vorderseite eines Ellipsoids. pts = [(x/rx-Anteil, dz)]."""
    rings = []
    for fx, dz in pts:
        x = fx * radii[0] * 0.55
        z = dz
        q = 1 - (x / radii[0]) ** 2 - (z / radii[2]) ** 2
        y = -radii[1] * math.sqrt(max(q, 0.02)) + inset
        rings.append((Vector(center) + Vector((x, y, z)), r, r, Vector((0, -1, 0))))
    return loft(rings, lambda i: color, segs=5, name=name)


def finish_figure(fid, name, kart, driver, head, extra_nodes=(), head_children=()):
    root = bpy.data.objects.new(name.replace(" ", "_"), None)
    S["col"].objects.link(root)
    for o in [kart, driver] + list(extra_nodes):
        parent(o, root)
    parent(head, driver)
    for o in head_children:
        parent(o, head)
    root["flexokart_char"] = fid
    root["flexokart_name"] = name
    tris = sum(len(p.vertices) - 2 for o in S["col"].objects if o.type == "MESH" for p in o.data.polygons)
    meshes = sum(1 for o in S["col"].objects if o.type == "MESH")
    os.makedirs(BLEND_DIR, exist_ok=True)
    glb = os.path.join(OUT_DIR, f"{fid}.glb")
    bpy.ops.export_scene.gltf(filepath=glb, export_format="GLB", use_selection=False, export_apply=True,
                              export_yup=True, export_extras=True, export_materials="EXPORT")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(BLEND_DIR, f"{fid}.blend"), compress=True)
    for f in os.listdir(BLEND_DIR):
        if f.endswith(".blend1"):
            os.remove(os.path.join(BLEND_DIR, f))
    print(f"FIGURE {fid:8s} {name:20s} tris={tris} meshes={meshes} glb={os.path.getsize(glb)}")


# ===========================================================================
# 1  Strizzi Fuchs – schnittiger Flitzer, Schwanzfahne, Sonnenbrille
# ===========================================================================
def build_fuchs():
    new_scene("fuchs")
    k = []
    tub = section_body([
        (-2.45, 0.35, 0.42, 0.62, 0.9), (-2.2, 0.5, 0.39, 0.7, 0.9), (-1.9, 0.62, 0.36, 0.78, 0.9),
        (-1.4, 0.72, 0.35, 0.87, 0.9), (-0.9, 0.80, 0.34, 0.95, 0.9), (0.6, 0.92, 0.34, 0.95, 0.9),
        (1.55, 0.88, 0.36, 1.00, 0.9), (1.85, 0.78, 0.40, 0.98, 0.9)], "red", bottom_color="fox_dk")
    k.append(tub)
    k.append(box("white", (0, -1.5, 0.87), (0.36, 1.8, 0.06), rot=(11, 0, 0)))
    k.append(box("fox_dk", (0, -2.5, 0.42), (2.3, 0.45, 0.1), bevel=0.03))
    k += sym(lambda sx: box("white", (sx * 1.13, -2.5, 0.52), (0.08, 0.5, 0.3)))
    k += sym(lambda sx: [box("red", (sx * 0.98, 0.1, 0.62), (0.34, 1.5, 0.42), bevel=0.06),
                         box("white", (sx * 1.15, 0.1, 0.66), (0.02, 1.2, 0.12))])
    k.append(box("ink", (0, -0.35, 1.0), (1.3, 0.12, 0.12)))
    k += seat_parts()
    k.append(box("fox_dk", (0, 1.75, 1.75), (2.2, 0.55, 0.1), rot=(10, 0, 0), bevel=0.03))
    k += sym(lambda sx: [box("white", (sx * 1.1, 1.75, 1.6), (0.08, 0.6, 0.45)),
                         box("metal_dk", (sx * 0.45, 1.7, 1.35), (0.08, 0.12, 0.7))])
    k.append(box("metal_dk", (0, 1.5, 0.95), (0.8, 0.55, 0.45), bevel=0.05))
    k += sym(lambda sx: [cyl("chrome", (sx * 0.28, 2.0, 0.95), 0.11, 0.6, (90, 0, 0), verts=10),
                         cyl("ink", (sx * 0.28, 2.31, 0.95), 0.075, 0.02, (90, 0, 0), verts=10)])
    k += axles()
    k.append(cyl("yellow", (0, -2.2, 0.78), 0.22, 0.06, (75, 0, 0), verts=12))
    k.append(cyl("metal_dk", (0.62, 1.55, 1.3), 0.045, 1.1, verts=6))
    kart = join(k, "kart", origin=(0, 0, 0))
    wh = wheels(rim="yellow")
    steer = steering()

    driver = join(body_parts("teal", "cream", paw="fox") +
                  sym(lambda sx: box("teal", (sx * 0.24, 0.18, 2.02), (0.2, 0.3, 0.22), rot=(0, sx * 25, sx * -15))),
                  "driver", origin=(0, 0.3, 1.2))

    hd = []
    skull = ball("fox", HC, (0.52, 0.48, 0.46), seg=16, rings=10, name="skull")
    paint(skull, "cream", faces=lambda p: p.center.z < HC.z - 0.12 and p.center.y < HC.y + 0.05)
    hd.append(skull)
    hd += sym(lambda sx: cone("cream", (sx * 0.5, HC.y + 0.02, HC.z - 0.12), 0.1, 0.3, rot=(0, sx * 100, 0),
                              verts=5, name="tuft"))
    sn = prim("cone", "fox", (0, HC.y - 0.55, HC.z - 0.1), (98, 0, 0), (0.24, 0.2, 0.36),
              vertices=8, radius1=1, radius2=0.15, depth=1, name="snout")
    paint(sn, "cream", faces=lambda p: p.center.z < HC.z - 0.14)
    hd.append(sn)
    hd.append(ball("ink", (0, HC.y - 0.8, HC.z - 0.08), (0.08, 0.06, 0.06), seg=8, rings=5))
    hd.append(box("ink", (0.07, HC.y - 0.5, HC.z - 0.24), (0.24, 0.04, 0.035), rot=(0, 14, -25)))
    hd += sym(lambda sx: [
        box("seat", (sx * 0.19, HC.y - 0.42, HC.z + 0.08), (0.28, 0.06, 0.16), rot=(0, 0, sx * -6), bevel=0.03),
        box("glass", (sx * 0.15, HC.y - 0.455, HC.z + 0.11), (0.08, 0.01, 0.04), rot=(0, 0, sx * -6)),
        box("ink", (sx * 0.4, HC.y - 0.2, HC.z + 0.1), (0.03, 0.45, 0.04))])
    hd.append(box("ink", (0, HC.y - 0.43, HC.z + 0.12), (0.14, 0.04, 0.03)))
    hd.append(box("fox_deep", (0.2, HC.y - 0.38, HC.z + 0.26), (0.2, 0.04, 0.05), rot=(0, -10, 0)))
    hd.append(box("fox_deep", (-0.2, HC.y - 0.38, HC.z + 0.31), (0.2, 0.04, 0.05), rot=(0, 22, 0)))
    hd.append(cone("fox_dk", (0, HC.y - 0.15, HC.z + 0.47), 0.13, 0.42, rot=(-35, 0, 0), verts=6))
    head = join(hd, "head", origin=NECK)

    ears = []
    for sx, nm in ((1, "ear_L"), (-1, "ear_R")):
        base = Vector((sx * 0.28, HC.y + 0.05, HC.z + 0.33))
        o = prim("cone", "fox", base + Vector((0, 0, 0.22)), (0, sx * 18, 0), (0.17, 0.08, 0.3), vertices=5)
        tip = prim("cone", "brown_dk", base + Vector((sx * 0.1, 0.0, 0.44)), (0, sx * 18, 0), (0.075, 0.045, 0.1),
                   vertices=5)
        inner = prim("cone", "cream", base + Vector((sx * -0.02, -0.06, 0.18)), (0, sx * 18, 0), (0.1, 0.03, 0.22),
                     vertices=4)
        ears.append(join([o, tip, inner], nm, origin=base))

    TB = Vector((0.62, 1.55, 1.82))
    pts = [(0, 0, 0, 0.12), (0.03, 0.08, 0.15, 0.19), (0.05, 0.15, 0.3, 0.25), (0.07, 0.25, 0.48, 0.3),
           (0.08, 0.35, 0.65, 0.32), (0.08, 0.45, 0.85, 0.32), (0.08, 0.5, 1.0, 0.3), (0.06, 0.52, 1.15, 0.26),
           (0.05, 0.52, 1.3, 0.22), (0.02, 0.48, 1.44, 0.16), (0.0, 0.42, 1.55, 0.1), (-0.04, 0.3, 1.65, 0.02)]
    tail = loft([(TB + Vector(p[:3]), p[3], p[3] * 0.85, Vector((1, 0, 0))) for p in pts],
                lambda i: "white" if i >= 8 else ("fox_dk" if i == 0 else "fox"), segs=9, name="tail")
    tail.data.transform(Matrix.Translation(-TB))
    tail.location = TB

    finish_figure("fuchs", "Strizzi Fuchs", kart, driver, head, [tail, steer] + wh, ears)


# ===========================================================================
# 2  Stachel-Schorsch (Igel) – kugeliges Kart, Stacheln als Spoiler
# ===========================================================================
def spikes_on(center, radii, n_u, n_v, color, length, u_range, v_range, tilt=0.0, base_r=0.09, verts=4):
    """Stacheln auf einem Ellipsoid. u = Winkel um Z (0 = hinten +Y), v = Höhe (0 = Äquator)."""
    out = []
    for i in range(n_u):
        for j in range(n_v):
            u = u_range[0] + (u_range[1] - u_range[0]) * (i + 0.5 * (j % 2)) / max(n_u - 1, 1)
            if u > u_range[1] + 1e-6:
                continue
            v = v_range[0] + (v_range[1] - v_range[0]) * j / max(n_v - 1, 1)
            d = Vector((math.sin(u) * math.cos(v), math.cos(u) * math.cos(v), math.sin(v)))
            n = Vector((d.x / radii[0], d.y / radii[1], d.z / radii[2])).normalized()
            pos = Vector(center) + Vector((d.x * radii[0], d.y * radii[1], d.z * radii[2])) * 0.92
            n = (n + Vector((0, tilt, 0))).normalized()
            o = cone(color, pos + n * length / 2, base_r, length, verts=verts)
            # Kegel ausrichten: lokale +Z auf n drehen
            q = Vector((0, 0, 1)).rotation_difference(n)
            o.data.transform(Matrix.Translation(-(pos + n * length / 2)))
            o.data.transform(q.to_matrix().to_4x4())
            o.data.transform(Matrix.Translation(pos + n * length / 2))
            out.append(o)
    return out


def build_igel():
    new_scene("igel")
    k = []
    shell = ball("brown", (0, 0.05, 0.78), (1.0, 1.75, 0.5), seg=16, rings=10, name="shell")
    paint(shell, "choc", faces=lambda p: p.center.z < 0.55)
    k.append(shell)
    k.append(cyl("yellow", (0, 0.05, 0.8), (1.02, 1.77), 0.14, verts=20))  # Gürtel
    k.append(ball("yellow", (0, -1.72, 0.82), (0.32, 0.12, 0.22), seg=10, rings=6))  # Nasen-Puffer
    k.append(ball("ink", (0, -1.8, 0.86), (0.14, 0.06, 0.1), seg=8, rings=5))
    k += sym(lambda sx: ball("pale", (sx * 0.55, -1.5, 0.98), (0.14, 0.06, 0.1), seg=8, rings=5))  # Scheinwerfer
    k += seat_parts("seat", y=0.5)
    # Stachel-Spoiler: Fächer aus Stacheln am Heck
    for i, a in enumerate(range(-60, 61, 20)):
        ar = math.radians(a)
        base = Vector((math.sin(ar) * 0.75, 1.55, 1.05 + math.cos(ar) * 0.15))
        dirv = Vector((math.sin(ar) * 0.6, 0.7, 0.75)).normalized()
        o = cone("brown_dk", base + dirv * 0.45, 0.13, 0.9, verts=6)
        q = Vector((0, 0, 1)).rotation_difference(dirv)
        o.data.transform(Matrix.Translation(-(base + dirv * 0.45)))
        o.data.transform(q.to_matrix().to_4x4())
        o.data.transform(Matrix.Translation(base + dirv * 0.45))
        paint(o, "pale", faces=lambda p, b=base, d=dirv: (p.center - b).dot(d) > 0.55)
        k.append(o)
    k += spikes_on((0, 0.05, 0.78), (1.0, 1.75, 0.5), 7, 2, "brown_dk", 0.32, (math.radians(-120), math.radians(120)),
                   (math.radians(-5), math.radians(-5)), tilt=0.6, base_r=0.08)
    k += axles()
    kart = join(k, "kart", origin=(0, 0, 0))
    wh = wheels(rim="yellow", hub="chrome")
    steer = steering(bar="yellow")

    drv = body_parts("yellow", "beige", paw="beige", sleeve="yellow")
    drv.append(prim("torus", "red", (0, 0.2, 1.98), (0, 0, 0), major_radius=0.3, minor_radius=0.08,
                    major_segments=12, minor_segments=5))  # Halstuch
    drv.append(box("red", (0.2, -0.05, 1.82), (0.12, 0.05, 0.3), rot=(0, 20, 0)))
    driver = join(drv, "driver", origin=(0, 0.3, 1.2))

    hd = []
    face = ball("beige", HC, (0.5, 0.46, 0.45), seg=16, rings=10, name="skull")
    hd.append(face)
    sn = cone("beige", (0, HC.y - 0.55, HC.z - 0.1), 0.2, 0.5, rot=(95, 0, 0), verts=8, r2=0.3)
    hd.append(sn)
    hd.append(ball("ink", (0, HC.y - 0.83, HC.z - 0.08), (0.1, 0.08, 0.08), seg=8, rings=5))
    hd += eyes(HC, x=0.18, dy=-0.37, dz=0.1, r=0.1, look=(0, 0.2))
    hd += sym(lambda sx: box("brown_dk", (sx * 0.19, HC.y - 0.42, HC.z + 0.27), (0.18, 0.04, 0.05),
                             rot=(0, sx * -12, 0)))
    hd.append(box("ink", (0, HC.y - 0.62, HC.z - 0.27), (0.22, 0.04, 0.035), rot=(0, 0, 0)))
    hd += sym(lambda sx: ball("pink_lt", (sx * 0.32, HC.y - 0.32, HC.z - 0.12), (0.08, 0.03, 0.05), seg=8, rings=4))
    # Stachelkleid um den Hinterkopf
    hd += spikes_on(HC, (0.5, 0.46, 0.45), 9, 3, "brown_dk", 0.42, (math.radians(-110), math.radians(110)),
                    (math.radians(-15), math.radians(55)), tilt=0.5, base_r=0.1)
    hd += spikes_on(HC, (0.5, 0.46, 0.45), 4, 1, "choc", 0.36, (math.radians(-40), math.radians(40)),
                    (math.radians(75), math.radians(75)), tilt=-0.3, base_r=0.09)
    head = join(hd, "head", origin=NECK)

    ears = []
    for sx, nm in ((1, "ear_L"), (-1, "ear_R")):
        base = Vector((sx * 0.36, HC.y - 0.1, HC.z + 0.3))
        e = ball("beige", base + Vector((0, 0, 0.06)), (0.11, 0.05, 0.11), seg=8, rings=5)
        i = ball("pink_lt", base + Vector((0, -0.03, 0.06)), (0.06, 0.03, 0.07), seg=6, rings=4)
        ears.append(join([e, i], nm, origin=base))
    finish_figure("igel", "Stachel-Schorsch", kart, driver, head, [steer] + wh, ears)


# ===========================================================================
# 3  Frack-Franz (Pinguin) – Eisschlitten-Kart, Fliege am Frack, Zylinder
# ===========================================================================
def build_pinguin():
    new_scene("pinguin")
    k = []
    k.append(section_body([
        (-2.2, 0.55, 0.55, 0.8, 0.85), (-1.8, 0.78, 0.45, 0.92, 0.85), (-1.0, 0.88, 0.42, 1.0, 0.85),
        (0.6, 0.92, 0.42, 1.0, 0.85), (1.6, 0.88, 0.45, 1.05, 0.85), (1.9, 0.75, 0.5, 1.05, 0.85)],
        "blue", top_color="snow", bottom_color="blue_dk"))
    # Schlittenkufen, vorne hochgebogen
    for sx in (1, -1):
        pts = [(1.8, 0.18), (1.0, 0.12), (-0.5, 0.12), (-1.6, 0.14), (-2.2, 0.3), (-2.5, 0.6), (-2.45, 0.9),
               (-2.25, 1.0)]
        k.append(loft([(Vector((sx * 0.85, y, z)), 0.07, 0.07, Vector((1, 0, 0))) for y, z in pts],
                      lambda i: "silver", segs=6, name="runner"))
        for y in (-1.2, 0.0, 1.2):
            k.append(cyl("silver", (sx * 0.85, y, 0.3), 0.04, 0.35, verts=6))
    k.append(box("ice", (0, -1.4, 0.98), (1.2, 0.9, 0.05), rot=(12, 0, 0)))  # Eisplatte auf der Haube
    k += sym(lambda sx: cone("ice", (sx * 0.5, 1.95, 1.0), 0.12, 0.35, rot=(-90, 0, 0), verts=6))  # Eiszapfen
    k += [cone("ice", (x, 1.9, 0.5), 0.07, 0.3, rot=(180, 0, 0), verts=5) for x in (-0.6, -0.2, 0.2, 0.6)]
    k += seat_parts("navy", y=0.5)
    k.append(box("snow", (0, 1.7, 1.65), (1.9, 0.45, 0.1), rot=(8, 0, 0), bevel=0.03))
    k += sym(lambda sx: box("blue_dk", (sx * 0.95, 1.7, 1.5), (0.08, 0.5, 0.4)))
    k += sym(lambda sx: box("metal_dk", (sx * 0.4, 1.68, 1.3), (0.08, 0.1, 0.6)))
    k.append(cyl("red_dk", (0, -2.12, 0.78), 0.18, 0.06, (65, 0, 0), verts=12))
    k += axles()
    kart = join(k, "kart", origin=(0, 0, 0))
    wh = wheels(rim="snow", hub="blue_dk", f=(1.1, -1.25, 0.42, 0.34), r=(1.15, 1.1, 0.48, 0.46))
    steer = steering(ring="navy", bar="silver")

    drv = body_parts("navy", None, paw="navy", sleeve="navy")
    drv.append(ball("snow", (0, 0.04, 1.55), (0.32, 0.2, 0.42), seg=10, rings=6))  # Hemdbrust
    drv += sym(lambda sx: box("navy", (sx * 0.2, 0.0, 1.75), (0.14, 0.06, 0.45), rot=(10, 0, sx * -20)))  # Revers
    drv += sym(lambda sx: cone("red_dk", (sx * 0.1, -0.15, 1.92), 0.08, 0.2, rot=(0, sx * -90, 0), verts=4))  # Fliege
    drv.append(ball("red_dk", (0, -0.15, 1.92), 0.05, seg=6, rings=4))
    drv += sym(lambda sx: box("navy", (sx * 0.15, 0.85, 1.35), (0.18, 0.06, 0.5), rot=(15, 0, sx * 5)))  # Frackschöße
    driver = join(drv, "driver", origin=(0, 0.3, 1.2))

    hd = []
    sk = ball("navy", HC, (0.48, 0.45, 0.5), seg=16, rings=10, name="skull")
    paint(sk, "snow", faces=lambda p: p.normal.y < -0.35 and p.center.z < HC.z + 0.22)
    hd.append(sk)
    hd += eyes(HC, x=0.16, dy=-0.38, dz=0.08, r=0.1, look=(0, 0))
    hd += sym(lambda sx: box("ink", (sx * 0.17, HC.y - 0.42, HC.z + 0.25), (0.16, 0.04, 0.04), rot=(0, sx * 10, 0)))
    bk = cone("beak", (0, HC.y - 0.62, HC.z - 0.08), 0.13, 0.34, rot=(90, 0, 0), verts=6)
    hd.append(bk)
    hd += sym(lambda sx: ball("pink_lt", (sx * 0.3, HC.y - 0.33, HC.z - 0.08), (0.07, 0.03, 0.04), seg=8, rings=4))
    # Monokel links
    hd.append(prim("torus", "yellow", (0.16, HC.y - 0.5, HC.z + 0.08), (90, 0, 0), major_radius=0.12,
                   minor_radius=0.018, major_segments=12, minor_segments=4))
    # Zylinder
    hd.append(cyl("ink", (0.05, HC.y + 0.02, HC.z + 0.47), 0.42, 0.05, rot=(0, 8, 0), verts=16))
    hd.append(cyl("ink", (0.08, HC.y + 0.02, HC.z + 0.75), 0.27, 0.55, rot=(0, 8, 0), verts=14))
    hd.append(cyl("red_dk", (0.065, HC.y + 0.02, HC.z + 0.56), 0.28, 0.1, rot=(0, 8, 0), verts=14))
    head = join(hd, "head", origin=NECK)
    finish_figure("pinguin", "Frack-Franz", kart, driver, head, [steer] + wh)


# ===========================================================================
# 4  Quaktus Maximus (Frosch) – Seerosenblatt-Kart mit Sprungfedern, Krone
# ===========================================================================
def build_frosch():
    new_scene("frosch")
    k = []
    pad = cyl("leaf", (0, 0, 0.82), (1.35, 2.15), 0.14, verts=28)
    paint(pad, "green_dk", faces=lambda p: abs(p.normal.z) < 0.5)
    # Kerbe des Seerosenblatts hinten: dunkler Keil
    k.append(pad)
    k.append(box("green_dk", (0, 1.65, 0.9), (0.12, 1.0, 0.02)))
    # Seerosenblüte vorne
    fc = Vector((0, -1.75, 0.95))
    for i in range(8):
        a = 2 * math.pi * i / 8
        d = Vector((math.cos(a), math.sin(a), 0))
        p = cone("pink_pale" if i % 2 else "pink", fc + d * 0.15 + Vector((0, 0, 0.1)), 0.1, 0.38, verts=5)
        q = Vector((0, 0, 1)).rotation_difference((d + Vector((0, 0, 1.2))).normalized())
        cen = fc + d * 0.15 + Vector((0, 0, 0.1))
        p.data.transform(Matrix.Translation(-cen))
        p.data.transform(q.to_matrix().to_4x4())
        p.data.transform(Matrix.Translation(cen))
        k.append(p)
    k.append(ball("yellow", fc + Vector((0, 0, 0.12)), 0.1, seg=8, rings=5))
    # Sprungfedern zwischen Blatt und Achsen
    for x, y in ((0.7, -1.25), (-0.7, -1.25), (0.75, 1.1), (-0.75, 1.1)):
        pts = []
        for t in range(13):
            a = t / 12 * 3 * 2 * math.pi
            pts.append((Vector((x + math.cos(a) * 0.12, y + math.sin(a) * 0.12, 0.5 + t / 12 * 0.28)), 0.03, 0.03,
                        Vector((0, 0, 1))))
        k.append(loft(pts, lambda i: "silver", segs=4, name="spring", cap=False))
    k += seat_parts("green_dk", y=0.45)
    k.append(ball("yellow", (0, 1.95, 0.95), (0.25, 0.25, 0.15), seg=8, rings=5))  # Rücklicht-Blüte
    k += axles()
    kart = join(k, "kart", origin=(0, 0, 0))
    wh = wheels(rim="pink", hub="yellow", f=(1.12, -1.25, 0.45, 0.38), r=(1.18, 1.1, 0.5, 0.48))
    steer = steering(ring="green_dk", bar="pink")

    drv = body_parts("green", "pale", paw="green", sleeve="green", torso_r=(0.52, 0.44, 0.52))
    drv += [ball("green_dk", (sx * 0.25, 0.1 + dy, 1.7 + dz), 0.06, seg=6, rings=4)
            for sx, dy, dz in ((1, 0.2, 0.2), (-1, 0.25, -0.05), (1, 0.3, -0.2), (-1, 0.35, 0.25))]
    driver = join(drv, "driver", origin=(0, 0.3, 1.2))

    H = HC + Vector((0, 0, -0.05))
    hd = []
    sk = ball("green", H, (0.62, 0.5, 0.38), seg=16, rings=10, name="skull")
    paint(sk, "pale", faces=lambda p: p.center.z < H.z - 0.15 and p.normal.y < -0.2)
    hd.append(sk)
    # Glupschaugen oben auf dem Kopf
    for sx in (1, -1):
        c = Vector((sx * 0.27, H.y - 0.12, H.z + 0.33))
        hd.append(ball("green", c, (0.2, 0.19, 0.2), seg=10, rings=6))
        hd.append(ball("white", c + Vector((0, -0.08, 0.02)), (0.16, 0.14, 0.16), seg=10, rings=6))
        hd.append(ball("ink", c + Vector((sx * -0.02, -0.2, 0.01)), (0.08, 0.04, 0.1), seg=8, rings=5))
        hd.append(ball("white", c + Vector((0.02, -0.23, 0.05)), 0.025, seg=6, rings=4))
        hd.append(ball("green", c + Vector((0, -0.07, 0.12)), (0.17, 0.15, 0.08), seg=10, rings=5))  # Lid
    # breites Grinsen
    hd.append(face_curve(H, (0.62, 0.5, 0.38), [(t / 6, -0.08 - 0.12 * (1 - (t / 6) ** 2)) for t in range(-6, 7)],
                         0.035, "wine"))
    hd += sym(lambda sx: ball("green_dk", (sx * 0.1, H.y - 0.48, H.z + 0.08), 0.025, seg=6, rings=4))  # Nasenlöcher
    hd += sym(lambda sx: ball("pink_lt", (sx * 0.4, H.y - 0.3, H.z - 0.08), (0.08, 0.03, 0.05), seg=8, rings=4))
    # Krone (Maximus!)
    crown_c = Vector((0, H.y + 0.05, H.z + 0.42))
    hd.append(cyl("yellow", crown_c, 0.22, 0.14, verts=10))
    for i in range(5):
        a = 2 * math.pi * i / 5
        hd.append(cone("yellow", crown_c + Vector((math.cos(a) * 0.18, math.sin(a) * 0.18, 0.15)), 0.06, 0.18,
                       verts=4))
        hd.append(ball("red_dk", crown_c + Vector((math.cos(a) * 0.22, math.sin(a) * 0.22, 0.0)), 0.035,
                       seg=6, rings=4))
    head = join(hd, "head", origin=NECK)
    finish_figure("frosch", "Quaktus Maximus", kart, driver, head, [steer] + wh)


# ===========================================================================
# 5  Hasenfuß Hansi (Hase) – Karotten-Kart, Rennhelm über den Ohren
# ===========================================================================
def build_hase():
    new_scene("hase")
    k = []
    # Karotte: liegender Kegel, Spitze nach vorne, mit Ringen
    rings = []
    for i, (y, r) in enumerate([(-2.55, 0.05), (-2.3, 0.25), (-1.8, 0.48), (-1.1, 0.68), (-0.3, 0.8), (0.6, 0.86),
                                (1.4, 0.84), (1.8, 0.72), (1.95, 0.45)]):
        rings.append((Vector((0, y, 0.82)), r * 1.15, r * 0.62, Vector((0, 0, 1))))
    carrot = loft(rings, lambda i: "orange_lt" if i in (2, 5) else "fox", segs=12, name="carrot")
    k.append(carrot)
    # Kerben der Karotte
    for y, w in ((-1.5, 0.5), (-0.7, 0.75), (0.2, 0.85), (1.0, 0.88)):
        k += sym(lambda sx, y=y, w=w: box("fox_dk", (sx * w * 1.05, y, 0.85), (0.04, 0.25, 0.04), rot=(0, 0, sx * 20)))
    # Blätter als Spoiler
    for a, l in ((-30, 1.1), (0, 1.3), (30, 1.1), (-15, 0.9), (15, 0.9)):
        ar = math.radians(a)
        base = Vector((0, 1.85, 1.0))
        d = Vector((math.sin(ar) * 0.6, 0.55, 0.85)).normalized()
        pts = [(base + d * l * t, 0.04 + 0.16 * math.sin(math.pi * min(t * 1.1, 1)), 0.03, Vector((0, 0, 1)))
               for t in (0, 0.25, 0.5, 0.75, 1.0)]
        k.append(loft(pts, lambda i: "green" if a % 30 == 0 else "green_dk", segs=4, name="leaf"))
    k += seat_parts("pink_dk", y=0.45)
    k.append(cyl("pink", (0, -2.0, 0.98), 0.18, 0.06, (65, 0, 0), verts=12))
    k += axles()
    kart = join(k, "kart", origin=(0, 0, 0))
    wh = wheels(rim="pink", hub="white")
    steer = steering(ring="ink", bar="pink")

    drv = body_parts("pink", "white", paw="white", sleeve="pink")
    drv += sym(lambda sx: box("white", (sx * 0.47, 0.2, 1.65), (0.04, 0.3, 0.35)))  # Rennanzug-Streifen
    drv.append(ball("white", (0, 0.78, 1.25), 0.18, seg=8, rings=6))  # Puschelschwanz
    driver = join(drv, "driver", origin=(0, 0.3, 1.2))

    hd = []
    sk = ball("white", HC, (0.48, 0.45, 0.45), seg=16, rings=10, name="skull")
    hd.append(sk)
    # Helm (oben/hinten), vorne offen
    helm = ball("pink", HC + Vector((0, 0.03, 0.04)), (0.54, 0.51, 0.51), seg=16, rings=10, name="helmet")
    bm = bmesh.new()
    bm.from_mesh(helm.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.calc_center_median().y < HC.y - 0.12
                               and f.calc_center_median().z < HC.z + 0.22], context="FACES")
    bm.to_mesh(helm.data)
    bm.free()
    paint(helm, "white", faces=lambda p: abs(p.center.x) < 0.09)
    hd.append(helm)
    hd.append(box("glass_dk", (0, HC.y - 0.45, HC.z + 0.33), (0.62, 0.1, 0.14), rot=(-25, 0, 0), bevel=0.03))
    hd.append(box("glass", (0.12, HC.y - 0.5, HC.z + 0.35), (0.12, 0.02, 0.04), rot=(-25, 0, 0)))
    hd += eyes(HC, x=0.17, dy=-0.37, dz=0.05, r=0.11, look=(0.6, 0))
    # besorgte Augenbrauen
    hd += sym(lambda sx: box("pink_dk", (sx * 0.17, HC.y - 0.42, HC.z + 0.2), (0.15, 0.03, 0.035),
                             rot=(0, sx * 20, 0)))
    hd.append(ball("pink", (0, HC.y - 0.47, HC.z - 0.08), (0.07, 0.05, 0.05), seg=8, rings=5))
    hd += sym(lambda sx: ball("white", (sx * 0.09, HC.y - 0.43, HC.z - 0.15), (0.1, 0.08, 0.07), seg=8, rings=5))
    hd.append(box("white", (0, HC.y - 0.45, HC.z - 0.24), (0.1, 0.04, 0.1)))  # Hasenzähne
    hd.append(box("ink", (0, HC.y - 0.47, HC.z - 0.24), (0.008, 0.01, 0.1)))
    hd += sym(lambda sx: ball("pink_lt", (sx * 0.3, HC.y - 0.33, HC.z - 0.1), (0.08, 0.03, 0.05), seg=8, rings=4))
    hd.append(ball("ice", (-0.42, HC.y - 0.2, HC.z + 0.15), (0.05, 0.04, 0.08), seg=6, rings=4))  # Angstschweiß
    head = join(hd, "head", origin=NECK)

    ears = []
    for sx, nm in ((1, "ear_L"), (-1, "ear_R")):
        base = Vector((sx * 0.2, HC.y + 0.05, HC.z + 0.42))
        tilt = 12 if sx > 0 else -35  # rechtes Ohr hängt ängstlich
        pts = [(0, 0.11), (0.25, 0.14), (0.5, 0.14), (0.75, 0.11), (0.9, 0.05)]
        rot = Matrix.Rotation(math.radians(tilt), 4, "Y")
        e = loft([(base + (rot @ Vector((0, 0, h))), r, r * 0.45, Vector((0, 1, 0))) for h, r in pts],
                 lambda i: "white", segs=8, name="ear")
        inn = loft([(base + (rot @ Vector((0, -0.04, h))), r * 0.6, r * 0.2, Vector((0, 1, 0)))
                    for h, r in pts[1:4]], lambda i: "pink_lt", segs=6, name="ear_in")
        ears.append(join([e, inn], nm, origin=base))
    finish_figure("hase", "Hasenfuß Hansi", kart, driver, head, [steer] + wh, ears)


# ===========================================================================
# 6  Bierbauch Bertl (Bär) – breites Honigtopf-Kart, Lederhose, Trachtenhut
# ===========================================================================
def build_baer():
    new_scene("baer")
    k = []
    pot = cyl("ochre", (0, 0.1, 0.8), (1.2, 1.9), 0.75, verts=24)
    paint(pot, "honey", faces=lambda p: p.normal.z > 0.5)
    k.append(pot)
    k.append(cyl("wood", (0, 0.1, 1.2), (1.27, 1.97), 0.12, verts=24))  # Rand
    k.append(cyl("wood", (0, 0.1, 0.48), (1.24, 1.94), 0.1, verts=24))
    # Honig-Tropfen über den Rand
    for i in range(12):
        a = 2 * math.pi * (i + 0.3) / 12
        x, y = math.sin(a) * 1.22, math.cos(a) * 1.92 + 0.1
        ln = 0.25 + 0.15 * (i % 3)
        k.append(cone("honey", (x, y, 1.12 - ln / 2), 0.09, ln, rot=(180, 0, 0), verts=4))
    # Honigstab als Kühlerfigur
    k.append(cyl("wood", (0, -1.75, 1.35), 0.04, 0.6, rot=(-30, 0, 0), verts=6))
    for dz in (0, 0.09, 0.18):
        k.append(cyl("wood", (0, -1.9, 1.56 + dz), 0.11 - dz * 0.2, 0.06, rot=(-30, 0, 0), verts=10))
    k += seat_parts("leather", y=0.5)
    # Heck: Brezel-Spoiler
    k.append(prim("torus", "wood", (0, 1.95, 1.65), (80, 0, 0), major_radius=0.45, minor_radius=0.1,
                  major_segments=14, minor_segments=6))
    k += sym(lambda sx: prim("torus", "wood", (sx * 0.38, 1.95, 1.62), (80, 0, 0), major_radius=0.25,
                             minor_radius=0.09, major_segments=10, minor_segments=5))
    k += sym(lambda sx: box("metal_dk", (sx * 0.3, 1.8, 1.32), (0.08, 0.1, 0.5)))
    k += axles()
    kart = join(k, "kart", origin=(0, 0, 0))
    wh = wheels(rim="wood", hub="honey", f=(1.3, -1.35, 0.47, 0.42), r=(1.35, 1.15, 0.55, 0.56))
    steer = steering(ring="leather", bar="wood")

    drv = body_parts("linen", None, paw="brown", sleeve="linen", torso_r=(0.6, 0.5, 0.58))
    belly = ball("linen", (0, 0.05, 1.42), (0.5, 0.4, 0.42), seg=12, rings=8, name="belly")
    drv.append(belly)
    drv.append(ball("leather", (0, 0.3, 1.12), (0.6, 0.48, 0.25), seg=12, rings=6))  # Lederhose
    drv += sym(lambda sx: box("moss", (sx * 0.24, -0.2, 1.72), (0.09, 0.05, 0.7), rot=(-18, 0, 0)))  # Hosenträger
    drv.append(box("moss", (0, -0.27, 1.75), (0.5, 0.05, 0.1), rot=(-18, 0, 0)))
    drv += sym(lambda sx: ball("bark", (sx * 0.24, -0.3, 1.48), 0.03, seg=6, rings=4))
    driver = join(drv, "driver", origin=(0, 0.3, 1.2))

    H = HC + Vector((0, 0, 0.05))
    hd = []
    hd.append(ball("brown", H, (0.55, 0.5, 0.5), seg=16, rings=10, name="skull"))
    hd.append(ball("beige", (0, H.y - 0.42, H.z - 0.12), (0.26, 0.18, 0.18), seg=12, rings=8))
    hd.append(ball("ink", (0, H.y - 0.6, H.z - 0.04), (0.1, 0.06, 0.07), seg=8, rings=5))
    hd.append(box("ink", (0, H.y - 0.59, H.z - 0.17), (0.02, 0.02, 0.08)))
    m = prim("torus", "ink", (0, H.y - 0.56, H.z - 0.17), (90, 0, 0), major_radius=0.1, minor_radius=0.02,
             major_segments=10, minor_segments=4)
    bm = bmesh.new()
    bm.from_mesh(m.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > H.z - 0.19], context="VERTS")
    bm.to_mesh(m.data)
    bm.free()
    hd.append(m)
    hd += eyes(H, x=0.2, dy=-0.4, dz=0.12, r=0.09, look=(0, 0), lid="brown")
    hd += sym(lambda sx: ball("pink_lt", (sx * 0.33, H.y - 0.35, H.z - 0.05), (0.09, 0.03, 0.06), seg=8, rings=4))
    # Trachtenhut mit Feder
    hc = Vector((0, H.y + 0.02, H.z + 0.42))
    hd.append(cyl("moss", hc, (0.5, 0.45), 0.05, rot=(-5, 0, 0), verts=12))
    hd.append(cone("moss", hc + Vector((0, 0, 0.17)), 0.32, 0.36, rot=(-5, 0, 0), verts=12, r2=0.7))
    hd.append(cyl("leather", hc + Vector((0, 0, 0.08)), 0.31, 0.07, rot=(-5, 0, 0), verts=12))
    hd.append(loft([(hc + Vector((0.28, 0.1, 0.05)), 0.03, 0.02, Vector((1, 0, 0))),
                    (hc + Vector((0.33, 0.2, 0.35)), 0.06, 0.02, Vector((1, 0, 0))),
                    (hc + Vector((0.32, 0.35, 0.55)), 0.01, 0.01, Vector((1, 0, 0)))],
                   lambda i: "white" if i else "ink", segs=4, name="feather"))
    head = join(hd, "head", origin=NECK)

    ears = []
    for sx, nm in ((1, "ear_L"), (-1, "ear_R")):
        base = Vector((sx * 0.4, H.y + 0.05, H.z + 0.33))
        e = ball("brown", base + Vector((sx * 0.03, 0, 0.06)), (0.16, 0.08, 0.15), seg=8, rings=5)
        i = ball("beige", base + Vector((sx * 0.03, -0.05, 0.06)), (0.09, 0.04, 0.09), seg=6, rings=4)
        ears.append(join([e, i], nm, origin=base))
    finish_figure("baer", "Bierbauch Bertl", kart, driver, head, [steer] + wh, ears)


BUILDERS = {"fuchs": build_fuchs, "igel": build_igel, "pinguin": build_pinguin,
            "frosch": build_frosch, "hase": build_hase, "baer": build_baer}

if __name__ == "__main__":
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
    which = [a for a in args if a in BUILDERS] or list(BUILDERS)
    write_palette_png(PAL_PATH)
    for w in which:
        BUILDERS[w]()
