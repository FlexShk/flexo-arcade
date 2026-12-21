"""Vorschaubilder einer FlexoKart-Figur (Cycles, CPU, ohne GPU lauffähig).

    python3 tools/blender/render_preview.py tools/blender/blend/fuchs.blend out_prefix [klein]
    (Umgebungsvariable VIEWS=vorne,seite wählt Ansichten)

Rendert drei Ansichten (vorne schräg, hinten schräg, Seite) mit Toon-artiger
Beleuchtung und schwarzer Umrisslinie (umgedrehte Hülle, wie im Spiel geplant).
"""
import math
import sys

import bpy
from mathutils import Vector

blend, prefix = sys.argv[-2], sys.argv[-1]
small = False
if sys.argv[-1] == "klein":
    blend, prefix, small = sys.argv[-3], sys.argv[-2], True

bpy.ops.wm.open_mainfile(filepath=blend)
scene = bpy.context.scene

# --- Umrisslinie: Solidify mit umgedrehten Normalen, Material nur auf Rückseiten sichtbar
ol = bpy.data.materials.new("outline")
ol.use_nodes = True
nt = ol.node_tree
nt.nodes.clear()
out = nt.nodes.new("ShaderNodeOutputMaterial")
geo = nt.nodes.new("ShaderNodeNewGeometry")
mix = nt.nodes.new("ShaderNodeMixShader")
tr = nt.nodes.new("ShaderNodeBsdfTransparent")
em = nt.nodes.new("ShaderNodeEmission")
em.inputs["Color"].default_value = (0.02, 0.02, 0.03, 1)
lp = nt.nodes.new("ShaderNodeLightPath")
inv = nt.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
nt.links.new(lp.outputs["Is Camera Ray"], inv.inputs[1])
mx = nt.nodes.new("ShaderNodeMath"); mx.operation = "MAXIMUM"
nt.links.new(geo.outputs["Backfacing"], mx.inputs[0])
nt.links.new(inv.outputs[0], mx.inputs[1])
# nur für Kamerastrahlen sichtbar, sonst blockiert die Hülle Licht und Schatten
nt.links.new(mx.outputs[0], mix.inputs[0])
nt.links.new(em.outputs[0], mix.inputs[1])
nt.links.new(tr.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], out.inputs["Surface"])

import os
for o in scene.objects:
    if o.type != "MESH" or os.environ.get("NO_OUTLINE"):
        continue
    o.data.materials.append(ol)
    m = o.modifiers.new("outline", "SOLIDIFY")
    m.thickness = 0.03
    m.offset = 1.0
    m.use_flip_normals = True
    m.material_offset = len(o.data.materials) - 1
    m.use_rim = False

# --- Material etwas „toonig“: kein Glanz
pal = bpy.data.materials["flexokart_palette"]
b = pal.node_tree.nodes["Principled BSDF"]
b.inputs["Roughness"].default_value = 0.9
for name in ("Specular IOR Level", "Specular"):
    if name in b.inputs:
        b.inputs[name].default_value = 0.15

# --- Boden + Himmel
bpy.ops.mesh.primitive_circle_add(vertices=48, radius=6, fill_type="NGON", location=(0, 0, 0))
ground = bpy.context.active_object
gm = bpy.data.materials.new("ground")
gm.use_nodes = True
gm.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.32, 0.62, 0.22, 1)
gm.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 1
ground.data.materials.append(gm)

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.45, 0.75, 1.0, 1)
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 1.6

sun_d = bpy.data.lights.new("sun", "SUN")
sun_d.energy = 4.5
sun_d.angle = math.radians(8)
sun = bpy.data.objects.new("sun", sun_d)
scene.collection.objects.link(sun)
sun.rotation_euler = (math.radians(50), math.radians(10), math.radians(-35))

cam_d = bpy.data.cameras.new("cam")
cam_d.lens = 60
cam = bpy.data.objects.new("cam", cam_d)
scene.collection.objects.link(cam)
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 24 if small else 64
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 3
scene.render.resolution_x = 520 if small else 1200
scene.render.resolution_y = 420 if small else 960
scene.render.film_transparent = False
scene.view_settings.view_transform = "Standard"
scene.render.image_settings.file_format = "PNG"

target = Vector((0, 0.1, 1.15))
views = {
    "vorne": (-32, 20, 10.5),    # Winkel um Z (0 = genau von vorne), Höhe in Grad, Abstand
    "hinten": (215, 18, 10.5),
    "seite": (90, 6, 10),
}
only = os.environ.get("VIEWS")
for name, (az, el, dist) in views.items():
    if only and name not in only.split(","):
        continue
    a, e = math.radians(az), math.radians(el)
    # vorne = -Y
    d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    cam.location = target + d * dist
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = f"{prefix}_{name}.png"
    bpy.ops.render.render(write_still=True)
    print("RENDERED", scene.render.filepath)
