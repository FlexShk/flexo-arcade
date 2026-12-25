"""Baukasten für die Escape-Krimi-Räume: Materialien, Grundformen, Render-Einstellungen (Blender/bpy, Cycles auf CPU)."""
import math
import bpy
from mathutils import Vector


def neu():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def rgb(h, a=1.0):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (a,)


_mats = {}


def mat(name, farbe='#888888', rau=0.5, metall=0.0, glas=0.0, leucht=None, staerke=0.0, bild=None, koord='UV', bump=0.0, bump_groesse=60.0, lack=0.0, stoff=0.0, wiederholung=None):
    if name in _mats:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb(farbe)
    b.inputs['Roughness'].default_value = rau
    b.inputs['Metallic'].default_value = metall
    b.inputs['Transmission Weight'].default_value = glas
    b.inputs['Coat Weight'].default_value = lack
    b.inputs['Coat Roughness'].default_value = 0.12
    b.inputs['Sheen Weight'].default_value = stoff
    if leucht:
        b.inputs['Emission Color'].default_value = rgb('#ffffff' if leucht == 'bild' else leucht)
        b.inputs['Emission Strength'].default_value = staerke
    if bild:
        t = nt.nodes.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(bild)
        tc = nt.nodes.new('ShaderNodeTexCoord')
        mp = nt.nodes.new('ShaderNodeMapping')
        if wiederholung:
            mp.inputs['Scale'].default_value = (*wiederholung, 1)
        nt.links.new(tc.outputs[koord], mp.inputs[0])
        nt.links.new(mp.outputs[0], t.inputs[0])
        nt.links.new(t.outputs[0], b.inputs['Base Color'])
        if leucht == 'bild':
            nt.links.new(t.outputs[0], b.inputs['Emission Color'])
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = bump_groesse
        n.inputs['Detail'].default_value = 4
        tc = nt.nodes.new('ShaderNodeTexCoord')
        nt.links.new(tc.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump')
        bp.inputs['Strength'].default_value = bump
        bp.inputs['Distance'].default_value = 0.01
        nt.links.new(n.outputs[0], bp.inputs['Height'])
        nt.links.new(bp.outputs[0], b.inputs['Normal'])
    _mats[name] = m
    return m


def holz(name, dunkel='#1d0f08', hell='#4a2814', rau=0.32, laengs='Z', lack=0.35, groesse=1.0):
    """Gemasertes Holz, Maserung entlang der lokalen Achse."""
    if name in _mats:
        return _mats[name]
    m = mat(name, hell, rau, lack=lack)
    nt = m.node_tree
    b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    s = {'X': (0.9, 14, 14), 'Y': (14, 0.9, 14), 'Z': (14, 14, 0.9)}[laengs]
    mp.inputs['Scale'].default_value = [v * groesse for v in s]
    n = nt.nodes.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value = 2.2
    n.inputs['Detail'].default_value = 9
    n.inputs['Roughness'].default_value = 0.62
    n.inputs['Distortion'].default_value = 1.1
    r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.32
    r.color_ramp.elements[1].position = 0.72
    r.color_ramp.elements[0].color = rgb(dunkel)
    r.color_ramp.elements[1].color = rgb(hell)
    nt.links.new(tc.outputs['Object'], mp.inputs[0])
    nt.links.new(mp.outputs[0], n.inputs['Vector'])
    nt.links.new(n.outputs[0], r.inputs[0])
    nt.links.new(r.outputs[0], b.inputs['Base Color'])
    return m


def _fertig(o, m, eltern=None):
    if m:
        o.data.materials.append(m)
    if eltern:
        o.parent = eltern
    return o


def leer(name, ort=(0, 0, 0), dreh=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = [math.radians(a) for a in dreh]
    return o


def quader(ort, gr, m, fase=0.006, dreh=(0, 0, 0), eltern=None, name='quader'):
    """ort = Mitte, gr = Maße"""
    x, y, z = [g / 2 for g in gr]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = [math.radians(a) for a in dreh]
    if fase:
        b = o.modifiers.new('fase', 'BEVEL')
        b.width = min(fase, min(gr) * 0.45)
        b.segments = 2
        b.limit_method = 'ANGLE'
    return _fertig(o, m, eltern)


def drehkoerper(profil, ort, m, dreh=(0, 0, 0), seg=40, eltern=None, glatt=True, skal=1.0, name='dreh'):
    """profil: [(radius, z), …] um die z-Achse"""
    v, f = [], []
    n = len(profil)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        for r, z in profil:
            v.append((r * math.cos(a) * skal, r * math.sin(a) * skal, z * skal))
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            f.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    me = bpy.data.meshes.new(name)
    me.from_pydata(v, [], f)
    me.validate()
    if glatt:
        for p in me.polygons:
            p.use_smooth = True
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = [math.radians(a) for a in dreh]
    if glatt:
        e = o.modifiers.new('kante', 'EDGE_SPLIT')
        e.split_angle = math.radians(38)
    return _fertig(o, m, eltern)


def zylinder(ort, r, h, m, dreh=(0, 0, 0), seg=40, eltern=None, fase=0.0, r2=None):
    r2 = r if r2 is None else r2
    f = min(fase, h * .4, r * .4)
    p = [(0, -h / 2), (r - f, -h / 2), (r, -h / 2 + f), (r2, h / 2 - f), (r2 - f, h / 2), (0, h / 2)] if f else [(0, -h / 2), (r, -h / 2), (r2, h / 2), (0, h / 2)]
    return drehkoerper(p, ort, m, dreh, seg, eltern)


def kugel(ort, r, m, eltern=None, skal=(1, 1, 1), seg=32):
    p = [(r * math.sin(math.pi * i / 16), -r * math.cos(math.pi * i / 16)) for i in range(17)]
    o = drehkoerper(p, ort, m, seg=seg, eltern=eltern)
    o.scale = skal
    return o


def rohr(punkte, r, m, eltern=None, glatt=True):
    c = bpy.data.curves.new('rohr', 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = 4
    c.use_fill_caps = True
    s = c.splines.new('BEZIER' if glatt else 'POLY')
    if glatt:
        s.bezier_points.add(len(punkte) - 1)
        for b, p in zip(s.bezier_points, punkte):
            b.co = p
            b.handle_left_type = b.handle_right_type = 'AUTO'
    else:
        s.points.add(len(punkte) - 1)
        for b, p in zip(s.points, punkte):
            b.co = (*p, 1)
    o = bpy.data.objects.new('rohr', c)
    bpy.context.collection.objects.link(o)
    return _fertig(o, m, eltern)


def flaeche(ort, b, h, m, dreh=(90, 0, 0), eltern=None, name='flaeche'):
    """Rechteck mit UV; dreh=(90,0,0) steht senkrecht und schaut nach -y (zur Kamera)."""
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-b / 2, -h / 2, 0), (b / 2, -h / 2, 0), (b / 2, h / 2, 0), (-b / 2, h / 2, 0)], [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new()
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = c
    o = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = [math.radians(a) for a in dreh]
    return _fertig(o, m, eltern)


def scheibe(ort, r, m, dreh=(90, 0, 0), eltern=None, seg=72):
    """Runde Scheibe mit UV (für Zifferblätter)"""
    me = bpy.data.meshes.new('scheibe')
    w = [2 * math.pi * i / seg for i in range(seg)]
    me.from_pydata([(r * math.cos(a), r * math.sin(a), 0) for a in w], [], [tuple(range(seg))])
    uv = me.uv_layers.new()
    for i, a in enumerate(w):
        uv.data[i].uv = (.5 + .5 * math.cos(a), .5 + .5 * math.sin(a))
    o = bpy.data.objects.new('scheibe', me)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = [math.radians(a) for a in dreh]
    return _fertig(o, m, eltern)


def licht(ort, staerke, farbe='#ffb066', groesse=0.05, art='POINT', ziel=None, kegel=60, breite=None):
    d = bpy.data.lights.new('licht', art)
    d.energy = staerke
    d.color = rgb(farbe)[:3]
    if art == 'AREA':
        d.size = groesse
        if breite:
            d.shape = 'RECTANGLE'
            d.size_y = breite
    else:
        d.shadow_soft_size = groesse
    if art == 'SPOT':
        d.spot_size = math.radians(kegel)
        d.spot_blend = 0.6
    o = bpy.data.objects.new('licht', d)
    bpy.context.collection.objects.link(o)
    o.location = ort
    if ziel:
        o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    return o


def kamera(ort, ziel, brennweite=24, blende=None, fokus=None):
    d = bpy.data.cameras.new('kam')
    d.lens = brennweite
    d.clip_start = 0.02
    o = bpy.data.objects.new('kam', d)
    bpy.context.collection.objects.link(o)
    o.location = ort
    o.rotation_euler = (Vector(ziel) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler()
    if blende:
        d.dof.use_dof = True
        d.dof.aperture_fstop = blende
        d.dof.focus_distance = fokus or (Vector(ziel) - Vector(ort)).length
    return o


def rendern(kam, datei, b=1920, h=1080, proben=128, belichtung=0.0, ausschnitt=None, qualitaet=88, look='AgX - Medium High Contrast'):
    """ausschnitt = (x, y, breite, hoehe) in Bildpunkten von links oben: rendert nur diesen Teil (für Ebenen)."""
    s = bpy.context.scene
    s.camera = kam
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = proben
    s.cycles.use_denoising = True
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.02
    s.cycles.max_bounces = 8
    s.cycles.sample_clamp_indirect = 4
    s.cycles.caustics_reflective = s.cycles.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y = b, h
    s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = look
    s.view_settings.exposure = belichtung
    s.render.use_border = bool(ausschnitt)
    s.render.use_crop_to_border = bool(ausschnitt)
    if ausschnitt:
        x, y, w, hh = ausschnitt
        s.render.border_min_x, s.render.border_max_x = x / b, (x + w) / b
        s.render.border_min_y, s.render.border_max_y = 1 - (y + hh) / h, 1 - y / h
    s.render.image_settings.file_format = 'JPEG'
    s.render.image_settings.quality = qualitaet
    s.render.filepath = datei
    bpy.ops.render.render(write_still=True)


def bildort(kam, p, b=1920, h=1080):
    """Bildpunkt (links oben = 0,0) eines Raumpunkts, zum Ablesen der Stellen."""
    from bpy_extras.object_utils import world_to_camera_view
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = b, h
    bpy.context.view_layer.update()
    v = world_to_camera_view(s, kam, Vector(p))
    return round(v.x * b), round((1 - v.y) * h)
