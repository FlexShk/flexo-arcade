"""Blick in den Kasten der Standuhr mit dem nachgerüsteten Zusatzwerk.  python winterstein_uhrwerk.py <texturen> <ziel.jpg> [klein]"""
import math
import random
import sys
import bpy
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from noir import *  # noqa: F403
random.seed(5); neu()
maha = holz('maha', '#200a06', '#5c2413', rau=.3, lack=.4); messing = mat('messing', '#b8883c', .22, 1); neu_m = mat('neu', '#e0b85c', .12, 1); alt = mat('alt', '#7d5a2e', .45, 1); stahl = mat('stahl', '#8d9296', .25, 1); faden = mat('faden', '#050506', .7)
quader((0, .3, 0), (1.2, .04, 1.4), maha, 0)
for s in (-1, 1): quader((s * .56, 0, 0), (.08, .7, 1.4), maha, .01)
quader((0, 0, -.56), (1.2, .7, .05), maha, .01); quader((0, .1, .5), (1.1, .3, .04), maha, .01)
quader((0, .16, .16), (.72, .02, .52), alt, .01)   # Platine
def zahnrad(x, y, z, r, zn, m, d=.018, speichen=5, dreh=0):
    v = []
    for i in range(zn):
        a = 2 * math.pi * i / zn + dreh; w = 2 * math.pi / zn
        for k, rr in ((0, r * .91), (.18, r * .91), (.32, r), (.62, r), (.76, r * .91)): v.append((rr * math.cos(a + k * w), rr * math.sin(a + k * w)))
    k = len(v); ri = r * .74
    innen = [(ri * math.cos(math.atan2(b, a)), ri * math.sin(math.atan2(b, a))) for a, b in v]
    vv = [(a, b, h) for h in (-d / 2, d / 2) for a, b in v] + [(a, b, h) for h in (-d / 2, d / 2) for a, b in innen]; f = []
    for i in range(k):
        j = (i + 1) % k; f += [(i, j, j + k, i + k), (k + i, k + j, 3 * k + j, 3 * k + i), (i, 2 * k + i, 2 * k + j, j), (2 * k + i, 3 * k + i, 3 * k + j, 2 * k + j)]
    me = bpy.data.meshes.new('rad'); me.from_pydata(vv, [], f); me.validate(); me.update(); o = bpy.data.objects.new('rad', me); bpy.context.collection.objects.link(o); o.data.materials.append(m)
    o.location = (x, y, z); o.rotation_euler = (math.radians(90), 0, 0)
    for i in range(speichen): a = math.pi * 2 * i / speichen + dreh; quader((ri / 2 * math.cos(a), ri / 2 * math.sin(a), 0), (ri, r * .1, d * .8), m, .002, (0, 0, math.degrees(a)), eltern=o)
    zylinder((0, 0, 0), r * .2, d * 1.6, m, eltern=o, fase=.003); zylinder((0, 0, 0), r * .07, d * 5, stahl, eltern=o)
zahnrad(-.16, .11, .24, .15, 48, messing); zahnrad(.065, .09, .32, .095, 30, messing, dreh=.1); zahnrad(-.02, .06, .13, .06, 18, alt, speichen=0); zahnrad(.2, .11, .2, .1, 32, messing, dreh=.05); zahnrad(-.25, .07, .06, .07, 22, alt)
for x, z in ((-.33, .38), (.33, .38), (-.33, -.06), (.33, -.06)): zylinder((x, .1, z), .016, .14, stahl, (90, 0, 0), fase=.004)
# Zusatzwerk: neu, blank, sitzt darunter
quader((.06, .1, -.24), (.56, .03, .24), neu_m, .008)
zahnrad(-.1, .05, -.2, .085, 28, neu_m); zahnrad(.02, .05, -.26, .05, 16, neu_m, speichen=0)
zylinder((.2, .0, -.24), .07, .17, neu_m, (0, 90, 0))
for x in (-.085, .085): zylinder((.2 + x, .0, -.24), .095, .01, neu_m, (0, 90, 0), fase=.003)
for i in range(20): drehkoerper([(.0715, -.003), (.0745, 0), (.0715, .003)], (.2 - .07 + i * .0075, 0, -.24), faden, (0, 90, 0), 32) if i < 13 else None
rohr([(.225, -.073, -.24), (.225, -.06, -.36), (.2, -.06, -.5), (.1, -.1, -.525), (-.06, -.16, -.525), (-.22, -.12, -.52), (-.3, -.2, -.52)], .0028, faden)
drehkoerper([(0, 0), (.06, 0), (.06, .008), (0, .008)], (-.2, .0, -.36), neu_m, (90, 0, 0)); quader((-.2, -.0, -.31), (.012, .012, .06), stahl, .002)
for x, z in ((-.19, -.14), (.31, -.14), (-.19, -.34), (.31, -.34)): kugel((x, .08, z), .012, stahl)
rohr([(-.38, .02, .5), (-.38, .02, -.5)], .008, messing, None, False); zylinder((-.38, .02, -.3), .05, .3, messing, fase=.01)
licht((.5, -1.0, .6), 26, '#ffc27a', .1, ziel=(0, 0, 0)); licht((-.8, -1.2, .1), 14, '#9fb8ff', .5, 'AREA', (0, 0, 0)); licht((.1, -1.1, -.4), 5, '#ffb566', .2)
w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = rgb('#403020'); w.node_tree.nodes['Background'].inputs[1].default_value = .5
k = 'klein' in sys.argv; rendern(kamera((.1, -1.5, .1), (0, 0, -.03), 46, 8), sys.argv[2], *((400, 300, 10) if k else (1000, 750, 96)), .3)
