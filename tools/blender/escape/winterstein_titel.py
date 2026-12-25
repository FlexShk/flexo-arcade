"""Titelbild Winterstein: verschneite Gasse bei Nacht.  python winterstein_titel.py <zieldatei> [probe]"""
import math
import random
import sys
import bpy
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from noir import *  # noqa: F403

ZIEL, PROBE = sys.argv[1], 'probe' in sys.argv
random.seed(11)
neu()
putz = mat('putz', '#4b4a50', .9, bump=.35, bump_groesse=25)
stein = mat('stein', '#5b5852', .85, bump=.4, bump_groesse=18)
schnee = mat('schnee', '#dfe6f2', .75, bump=.35, bump_groesse=7)
tritt = mat('tritt', '#59647c', .9)
eisen = mat('eisen', '#0c0d10', .4, .9)
tor = holz('tor', '#0f0705', '#2c160c', rau=.35)
stoff = mat('stoff', '#08090c', .9, stoff=.3)
dunkel = mat('dunkel', '#0b1220', .08, lack=1)
warm = mat('warm', leucht='#ffab4a', staerke=5.5)
gas = mat('gas', leucht='#ffd08a', staerke=60)
flocke = mat('flocke', '#ffffff', .8, leucht='#cfdcff', staerke=.35)
messing = mat('messing', '#b8883c', .25, 1)


def fenster(x, z, hell, b=1.0, h=1.75):
    flaeche((x, -.0, z), b, h, warm if hell else dunkel)
    for s in (-1, 1):
        quader((x + s * (b / 2 + .09), -.08, z), (.18, .2, h + .3), stein, .02)
    quader((x, -.12, z + h / 2 + .13), (b + .62, .32, .18), stein, .02)
    quader((x, -.14, z + h / 2 + .25), (b + .6, .34, .07), schnee, .03)
    quader((x, -.14, z - h / 2 - .1), (b + .5, .36, .14), stein, .02)
    quader((x, -.15, z - h / 2 + .0), (b + .44, .32, .08), schnee, .035)
    quader((x, -.05, z), (.06, .06, h), tor, .01)
    quader((x, -.05, z + h * .18), (b, .06, .06), tor, .01)
    if hell:
        for s in (-1, 1):  # Vorhänge
            quader((x + s * b * .4, -.03, z), (b * .2, .03, h), mat('vorhang', '#5a1712', .9), .01)


# Fassade mit Quadersockel
quader((0, .3, 4.5), (22, .5, 9), putz, 0)
for r in range(5):
    for i in range(-10, 11):
        quader((i * 1.05 + (r % 2) * .52, -.0, .24 + r * .5), (1.01, .24, .46), stein, .03)
quader((0, -.1, 2.72), (22, .34, .2), stein, .03)
quader((0, -.12, 2.85), (22, .36, .07), schnee, .03)
for i, x in enumerate((-6.4, -4.1, -1.8, 1.8, 4.1, 6.4)):
    fenster(x, 4.3, x == 1.8)
    fenster(x, 7.2, False)
for x in (-6.4, -4.1, 4.1, 6.4):
    quader((x, -.13, 1.3), (1.3, .1, 1.7), stein, .02)
    flaeche((x, -.19, 1.3), .95, 1.35, dunkel)
    for k in range(5):
        zylinder((x - .4 + k * .2, -.25, 1.3), .014, 1.4, eisen, seg=10)

# Tor in der Mitte
quader((0, -.16, 1.45), (2.5, .2, 2.9), stein, .04)
quader((0, -.24, 1.25), (1.8, .1, 2.5), tor, .02)
for s in (-1, 1):
    for z, h in ((.65, .9), (1.75, 1.0)):
        quader((s * .44, -.3, z), (.62, .05, h), tor, .03)
    kugel((s * .1, -.36, 1.15), .045, messing)
quader((0, -.32, 2.95), (2.9, .55, .16), stein, .03)
quader((0, -.33, 3.07), (2.86, .55, .1), schnee, .045)
for k in range(2):
    quader((0, -.55 - .35 * (1 - k), .08 + .15 * k), (2.6 - .2 * k, .7, .16), stein, .02)
    quader((0, -.6 - .35 * (1 - k), .17 + .15 * k), (2.5 - .2 * k, .55, .03), schnee, .014)

# Boden mit Spuren
quader((0, -7, -.1), (30, 14, .2), schnee, 0)
quader((0, -1.0, .03), (22, 1.9, .1), schnee, .04)
for i in range(13):
    y = -9.4 + i * .62
    x = -.55 + .5 * math.sin((y + 9) * .3) + (.13 if i % 2 else -.13)
    if y > -4.1:
        break
    o = kugel((x, y, .002), .1, tritt, skal=(.55, 1.35, .06), seg=20)
for i in range(60):
    kugel((random.uniform(-9, 9), random.uniform(-8, -1.9), -.03), random.uniform(.08, .3), schnee, skal=(1.6, 1, .3), seg=20)


def laterne(x, y, an=True):
    drehkoerper([(0, 0), (.2, 0), (.2, .1), (.12, .18), (.1, .6), (.055, .72), (.045, 2.9), (.09, 2.95), (.05, 3.02), (.16, 3.12), (0, 3.12)], (x, y, 0), eisen)
    rohr([(x - .32, y, 2.75), (x + .32, y, 2.75)], .02, eisen)
    kugel((x, y, 3.33), .085, gas, skal=(.8, .8, 1.35)).visible_shadow = False
    for w in range(4):
        a = math.pi / 4 + w * math.pi / 2
        c, s = math.cos(a), math.sin(a)
        rohr([(x + .13 * c, y + .13 * s, 3.1), (x + .24 * c, y + .24 * s, 3.62)], .012, eisen)
    drehkoerper([(.29, 3.62), (.3, 3.65), (.12, 3.85), (.07, 3.93), (0, 4.0)], (x, y, 0), eisen, seg=4, glatt=False)
    drehkoerper([(.27, 3.68), (.12, 3.88), (0, 3.9)], (x, y, .01), schnee, seg=20)
    licht((x, y - .0, 3.33), 700, '#ffb762', .1)


laterne(-1.75, -3.0)

# Gestalt mit Hut, von hinten
gx, gy = .15, -4.0
for s in (-1, 1):
    zylinder((gx + s * .105, gy, .3), .075, .62, stoff, r2=.09)
    kugel((gx + s * .11, gy + .05, .05), .1, stoff, skal=(.7, 1.5, .6))
drehkoerper([(0, .42), (.31, .42), (.29, .7), (.225, 1.05), (.235, 1.25), (.245, 1.4), (.2, 1.52), (.1, 1.6), (.075, 1.66), (0, 1.66)], (gx, gy, 0), stoff, skal=1).scale = (1, .72, 1)
for s in (-1, 1):
    rohr([(gx + s * .12, gy, 1.52), (gx + s * .22, gy, 1.42), (gx + s * .27, gy + .02, 1.18), (gx + s * .25, gy + .1, .92)], .068, stoff)
drehkoerper([(.13, 1.5), (.125, 1.62), (.1, 1.66)], (gx, gy, 0), stoff)
kugel((gx, gy, 1.74), .11, stoff, skal=(.88, 1, 1.15))
drehkoerper([(0, 1.80), (.215, 1.785), (.225, 1.80), (.14, 1.815), (.128, 1.93), (.1, 1.965), (.05, 1.95), (0, 1.945)], (gx, gy, 0), stoff).scale = (1, 1.12, 1)

# Schneefall
for i in range(420):
    y = random.uniform(-8.2, -.6)
    kugel((random.uniform(-6, 6), y, random.uniform(.1, 7)), random.uniform(.008, .02), flocke, seg=8)

licht((5, -9, 9), 900, '#5f82d6', 4, 'AREA', (0, 0, 2))
licht((-8, -5, 7), 260, '#5a78c8', 3, 'AREA', (-2, 0, 3))
licht((1.8, -.7, 4.2), 60, '#ff9d3c', .4)
s = bpy.context.scene
s.world = bpy.data.worlds.new('nacht') if not s.world else s.world
s.world.use_nodes = True
s.world.node_tree.nodes['Background'].inputs[0].default_value = rgb('#0a1430')
s.world.node_tree.nodes['Background'].inputs[1].default_value = .5
kam = kamera((.0, -11.2, 1.35), (0, 0, 2.55), 28)
rendern(kam, ZIEL, *((640, 360, 24) if PROBE else (1920, 1080, 110)), .6)
