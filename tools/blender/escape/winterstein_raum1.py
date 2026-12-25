"""Arbeitszimmer Winterstein.  python winterstein_raum1.py <texturordner> <zielordner> [probe|szene|nah|<name>…]"""
import math
import random
import sys
import bpy
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from noir import *  # noqa: F403

TEX, ZIEL, WAS = sys.argv[1], sys.argv[2], sys.argv[3:] or ['probe']
t = lambda n: f'{TEX}/{n}.png'
random.seed(3)
neu()

nuss = holz('nuss', '#160a05', '#43220f')
nussx = holz('nussx', '#160a05', '#4a2712', laengs='X')
maha = holz('maha', '#200a06', '#5c2413', rau=.22, lack=.6)
mahax = holz('mahax', '#200a06', '#5c2413', rau=.22, lack=.6, laengs='X')
messing = mat('messing', '#b8883c', .25, 1)
altmessing = mat('altmessing', '#8a6330', .42, 1)
eisen = mat('eisen', '#1a1a1c', .5, 1, bump=.2)
stahl = mat('stahl', '#23292a', .38, .9, bump=.05, bump_groesse=300)
schwarz = mat('schwarz', '#0b0b0c', .22, lack=.8)
leder = mat('leder', '#3a1210', .42, bump=.35, bump_groesse=140, lack=.15)
ledergruen = mat('ledergruen', '#12281f', .5, bump=.2, bump_groesse=160)
marmor = mat('marmor', '#3b3a3d', .2, bump=0, lack=.3)
gips = mat('gips', '#8b7c62', .8)
glas = mat('glas', '#ffffff', .02, glas=1)
papierm = mat('papierm', '#d9cba6', .8)
wolle = mat('wolle', '#1b2438', .95, stoff=.6)

# ---- Raumhülle ---------------------------------------------------------
W, H = 7.4, 3.25
flaeche((0, 0, H / 2 + .5), W, H - 1, mat('tapete', rau=.75, bild=t('tapete'), wiederholung=(9, 2.75)))
for s in (-1, 1):
    flaeche((s * W / 2, -3, H / 2 + .5), 6, H - 1, mat('tapete'), dreh=(90, 0, -s * 90))
dielen = holz('dielen', '#120905', '#3a200f', laengs='Y', rau=.35)
for i in range(38):
    quader((-W / 2 + .1 + i * .2, -3, -.02), (.194, 6.2, .04), dielen, .003)
flaeche((0, -3, H), W, 6.4, gips, dreh=(180, 0, 0))
def wandtafel(x0, x1, y, dreh=0):
    b = x1 - x0; e = leer('tafel', ((x0 + x1) / 2, y, 0) if not dreh else (y, (x0 + x1) / 2, 0), (0, 0, dreh))
    quader((0, -.012 if x0 != 2.2 else -.002, .5 if x0 != 2.2 else .4), (b, .024 if x0 != 2.2 else .01, 1.0 if x0 != 2.2 else .8), nuss, .002, eltern=e)
    quader((0, -.035, 1.02 if x0 != 2.2 else .8), (b, .07, .05), nussx, .012, eltern=e); quader((0, -.03, .08), (b, .06, .16), nussx, .01, eltern=e)
    if x0 == 2.2: return
    n = max(1, round(b / .55))
    for i in range(n):
        x = -b / 2 + (i + .5) * b / n; w = b / n - .13
        for dx, dz, g in ((0, .3, (w, .02, .03)), (0, -.3, (w, .02, .03)), (w / 2, 0, (.03, .02, .63)), (-w / 2, 0, (.03, .02, .63))):
            quader((x + dx, -.032, .56 + dz), g, nussx, .006, eltern=e)
wandtafel(-W / 2, -3.33, 0); wandtafel(-2.17, -1.15, 0); wandtafel(.55, 2.2, 0); wandtafel(3.35, W / 2, 0)
wandtafel(2.2, 3.35, 0)
wandtafel(-6, 0, -W / 2, 90); wandtafel(-6, 0, W / 2, -90)
for y in (0,):
    drehkoerper([(0, 0)], (0, 0, 0), gips)
quader((0, -.06, H - .06), (W, .12, .12), gips, .03); quader((0, -.03, H - .2), (W, .05, .04), gips, .01)
for s in (-1, 1): quader((s * (W / 2 - .06), -3, H - .06), (.12, 6, .12), gips, .03)

# ---- Tür mit Riegel ------------------------------------------------------
tx = -2.75
quader((tx, .0, 1.08), (.94, .06, 2.12), maha, .004)
for z, hh in ((.5, .62), (1.5, 1.0)):
    for dx in (-.22, .22):
        quader((tx + dx, -.04, z), (.34, .03, hh), maha, .012); quader((tx + dx, -.052, z), (.26, .03, hh - .09), maha, .012)
for dx in (-.53, .53): quader((tx + dx, -.03, 1.1), (.12, .12, 2.24), nuss, .02)
quader((tx, -.03, 2.25), (1.2, .13, .14), nussx, .02); quader((tx, -.04, 2.34), (1.3, .16, .05), nussx, .015)
quader((tx + .39, -.045, 1.05), (.05, .012, .22), messing, .004)
rohr([(tx + .39, -.06, 1.09), (tx + .39, -.105, 1.09), (tx + .33, -.11, 1.09), (tx + .27, -.105, 1.085)], .01, messing)
kugel((tx + .39, -.055, 1.0), .008, schwarz)
# Riegel: vorgeschoben
rz = 1.42
quader((tx + .33, -.045, rz), (.22, .012, .075), altmessing, .003); quader((tx + .52, -.1, rz), (.07, .012, .075), altmessing, .003)
quader((tx + .40, -.065, rz), (.3, .022, .024), messing, .004)
for dx in (.25, .33, .41): quader((tx + dx, -.066, rz), (.018, .04, .045), altmessing, .004)
quader((tx + .52, -.108, rz), (.05, .02, .045), altmessing, .004)
zylinder((tx + .30, -.09, rz), .009, .04, messing, (90, 0, 0)); kugel((tx + .30, -.115, rz), .016, messing)

# ---- Standuhr ---------------------------------------------------------------
ux, uy = -1.72, -.24
def standuhr():
    e = leer('uhr', (ux, uy, 0))
    quader((0, 0, .22), (.56, .36, .44), maha, .015, eltern=e); quader((0, 0, .47), (.5, .33, .06), mahax, .02, eltern=e)
    for dx in (-.205, .205): quader((dx, 0, 1.0), (.05, .28, 1.02), maha, .008, eltern=e)
    quader((0, .12, 1.0), (.4, .02, 1.02), nuss, 0, eltern=e)
    quader((0, 0, 1.53), (.52, .34, .07), mahax, .02, eltern=e)
    quader((0, .02, 1.83), (.5, .28, .55), maha, .012, eltern=e)
    quader((0, 0, 2.13), (.6, .37, .06), mahax, .02, eltern=e)
    for i in range(6): quader((0, 0, 2.18 + i * .03), (.5 - i * .08, .3, .03), maha, .006, eltern=e)
    kugel((0, -.02, 2.41), .045, messing, eltern=e)
    scheibe((0, -.14, 1.83), .178, mat('zifferblatt', rau=.4, bild=t('uhr_2247')), eltern=e)
    drehkoerper([(.172, 0), (.172, .02), (.19, .034), (.212, .02), (.215, 0)], (0, -.13, 1.83), messing, (90, 0, 0), 64, eltern=e)
    # Tür mit Glas, Pendel, Gewichte
    for dx in (-.155, .155): quader((dx, -.145, 1.0), (.05, .025, 1.0), maha, .008, eltern=e)
    for z_, hh in ((1.475, .05), (.525, .05)): quader((0, -.145, z_), (.36, .025, hh), mahax, .008, eltern=e)
    quader((0, -.148, 1.0), (.27, .004, .92), glas, 0, eltern=e)
    quader((.158, -.162, 1.02), (.018, .006, .06), messing, .002, eltern=e); kugel((.158, -.166, 1.01), .005, schwarz, eltern=e)
    rohr([(0, -.02, 1.5), (0, -.02, .8)], .005, messing, e, False)
    zylinder((0, -.03, .76), .085, .018, messing, (90, 0, 0), eltern=e, fase=.006)
    for dx, zz in ((-.09, .98), (.09, 1.16)):
        rohr([(dx, .03, 1.5), (dx, .03, zz)], .003, messing, e, False); zylinder((dx, .03, zz - .1), .032, .2, messing, eltern=e, fase=.006)
    return e
standuhr()
licht((ux, uy - .1, 1.45), 2.5, '#ffb066', .03)

# ---- Kamin -------------------------------------------------------------------
kx = -.3
for dx in (-.62, .62):
    quader((kx + dx, -.17, .52), (.24, .34, 1.04), marmor, .01); quader((kx + dx, -.35, .55), (.13, .03, .8), marmor, .01)
quader((kx, -.17, .94), (1.4, .34, .2), marmor, .01); quader((kx, -.2, 1.07), (1.64, .46, .07), marmor, .02)
for i, k in enumerate((.3, .24, .18)): quader((kx, -.345 - i * .008, .94), (k * 2, .02, .12 - i * .02), altmessing if i == 2 else marmor, .004)
quader((kx, -.02, .42), (1.0, .02, .86), mat('russ', '#0a0807', .95), 0)
for dx in (-.49, .49): quader((kx + dx, -.16, .42), (.03, .3, .86), mat('russ'), 0)
quader((kx, -.35, .015), (1.7, .7, .05), marmor, .01)
for i in range(4): zylinder((kx - .2 + i * .13, -.2 - (i % 2) * .06, .16 + (i // 2) * .07), .045, .52, mat('kohle', '#120a06', .9, bump=.8, bump_groesse=30), (90 + random.uniform(-8, 8), 0, 78 + random.uniform(-22, 22)))
glut = mat('glut', '#ff5a10', .8, leucht='#ff4a08', staerke=9)
for i in range(46): kugel((kx + random.uniform(-.3, .3), -.2 + random.uniform(-.09, .09), .09 + random.uniform(0, .05)), random.uniform(.012, .03), glut if random.random() < .55 else mat('kohle'), seg=8)
for i in range(60): kugel((kx + random.uniform(-.42, .42), -.27 + random.uniform(-.14, .1), .055), random.uniform(.015, .05), mat('asche', '#55504a', 1), skal=(1, 1, .3), seg=10)
for x in (-.3, 0, .3): rohr([(kx + x, -.4, .05), (kx + x, -.4, .26), (kx + x, -.12, .13)], .012, eisen)
rohr([(kx - .42, -.4, .22), (kx + .42, -.4, .22)], .012, eisen, None, False)
licht((kx, -.28, .32), 75, '#ff6a20', .12); licht((kx + .15, -.42, .2), 22, '#ff8a3a', .08)
# Kaminbesteck
e = leer('besteck', (kx + .98, -.24, 0)); zylinder((0, 0, .02), .1, .03, altmessing, eltern=e); rohr([(0, 0, .03), (0, 0, .72)], .009, altmessing, e, False); kugel((0, 0, .74), .02, messing, eltern=e)
for dx in (-.055, .055): rohr([(dx, -.02, .66), (dx, -.02, .1)], .006, eisen, e, False); kugel((dx, -.02, .68), .013, messing, eltern=e)
# Kaminsims: Leuchter, Tischuhrlose Vase, Einladungen
def leuchter(x):
    drehkoerper([(0, 0), (.055, 0), (.055, .012), (.018, .03), (.014, .1), (.026, .12), (.012, .15), (.012, .2), (.032, .21), (.032, .225), (0, .225)], (x, -.2, 1.105), messing)
    zylinder((x, -.2, 1.105 + .29), .013, .13, mat('wachs', '#e8dcc0', .4))
leuchter(kx - .68); leuchter(kx + .68)
drehkoerper([(0, 0), (.05, 0), (.085, .09), (.075, .18), (.04, .24), (.055, .27)], (kx + .4, -.2, 1.105), mat('vase', '#16303a', .12, lack=1))
# ---- Tresor hinter dem Gemälde -------------------------------------------------
gz = 1.86
quader((kx, .03, gz), (.56, .1, .46), stahl, .004)
for dx, dz, g in ((0, .235, (.62, .05, .05)), (0, -.235, (.62, .05, .05)), (.29, 0, (.05, .05, .5)), (-.29, 0, (.05, .05, .5))): quader((kx + dx, -.02, gz + dz), g, eisen, .006)
quader((kx, -.025, gz), (.5, .02, .4), stahl, .008)
for i in range(5):
    x = kx - .16 + i * .068
    zylinder((x, -.045, gz + .02), .027, .03, messing, (90, 0, 0), fase=.004); zylinder((x, -.062, gz + .02), .012, .012, altmessing, (90, 0, 0))
    quader((x, -.04, gz + .06), (.004, .012, .014), messing, 0)
rohr([(kx + .19, -.03, gz - .06), (kx + .19, -.075, gz - .06), (kx + .19, -.075, gz + .02)], .01, messing)
quader((kx - .02, -.037, gz - .11), (.2, .004, .05), messing, .002)
bild_e = leer('gemaelde', (kx - .5, -.095, 1.86))  # Angel links
def gemaelde(e):
    b, h = .92, .68; x = .5
    flaeche((x, -.02, 0), b, h, mat('gemaelde', rau=.35, bild=t('gemaelde'), lack=.5), eltern=e)
    quader((x, .002, 0), (b, .02, h), nuss, 0, eltern=e)
    for i, (w, tt, m) in enumerate(((.075, .05, altmessing), (.03, .065, messing))):
        for dz in (-1, 1): quader((x, -.02, dz * (h / 2 + .02 - i * .03)), (b + .11 - i * .1, tt, w), m, .012, eltern=e)
        for dx in (-1, 1): quader((x + dx * (b / 2 + .02 - i * .03), -.02, 0), (w, tt, h + .11 - i * .1), m, .012, eltern=e)
gemaelde(bild_e)
rohr([(kx - .12, -.03, 2.36), (kx - .12, -.17, 2.42), (kx - .12, -.2, 2.36)], .007, messing); rohr([(kx + .12, -.03, 2.36), (kx + .12, -.17, 2.42), (kx + .12, -.2, 2.36)], .007, messing)
zylinder((kx, -.2, 2.35), .02, .5, messing, (0, 90, 0)); licht((kx, -.24, 2.33), 16, '#ffc27a', .3, 'AREA', (kx, 0, 1.7), breite=.04)

# ---- Bücherwand --------------------------------------------------------------
bx, bb = 1.38, 1.5
for dx in (-bb / 2, 0, bb / 2): quader((bx + dx, -.17, 1.3), (.045, .34, 2.6), nuss, .006)
quader((bx, -.17, 2.62), (bb + .12, .4, .08), nussx, .02); quader((bx, -.17, .06), (bb + .1, .38, .12), nussx, .015); quader((bx, -.015, 1.3), (bb, .02, 2.6), nuss, 0)
buchfarben = ['#3b1414', '#1c2a22', '#1b2236', '#4a3116', '#2a1a12', '#51361d', '#33202a', '#17171a']
bmats = [mat(f'buch{i}', c, .55, bump=.1, bump_groesse=200) for i, c in enumerate(buchfarben)]
def buecher(x0, x1, z, hoch, reihe=None):
    x = x0
    while x < x1 - .025:
        d = random.uniform(.022, .05); hh = random.uniform(.72, .96) * hoch
        if random.random() < .06: x += random.uniform(.03, .08); continue
        q = quader((x + d / 2, -.19 + random.uniform(-.012, .012), z + hh / 2), (d - .002, .2, hh), random.choice(bmats), .006)
        for k in (.18, .82): quader((x + d / 2, -.293, z + hh * k), (d - .001, .006, .005), messing, 0)
        x += d
for i in range(7):
    z = .14 + i * .355
    quader((bx, -.17, z - .012), (bb, .32, .026), nussx, .004)
    for hz in (0, 1):
        x0 = bx - bb / 2 + .03 + hz * bb / 2; x1 = x0 + bb / 2 - .06
        if i == 3 and hz == 0:   # Auktionskataloge, mit Lücke
            for k in range(6):
                if k == 3: continue
                xx = x0 + .06 + k * .088
                quader((xx, -.2, z + .145), (.072, .21, .29), mat('katalog', '#6e1f2c', .5, bump=.12, bump_groesse=200), .008)
                quader((xx, -.306, z + .2), (.056, .004, .06), mat('schild', '#e6d6ac', .7), .001); quader((xx, -.306, z + .05), (.066, .004, .008), messing, 0)
        elif i == 6 and hz == 1:
            kugel((x0 + .2, -.19, z + .14), .12, mat('globus', '#5a5030', .4, bump=.2)); buecher(x0 + .42, x1, z, .27)
        else: buecher(x0, x1, z, .3)

# ---- Fenster --------------------------------------------------------------------
fx, fz = 2.78, 1.72
flaeche((fx, -.008, fz), 1.1, 1.72, mat('draussen', rau=1, bild=t('draussen'), leucht='bild', staerke=1.1))
for dx in (-.53, .53): quader((fx + dx, -.05, fz), (.08, .14, 1.72), nuss, .012)
for dz in (-.85, .85): quader((fx, -.05, fz + dz), (1.14, .14, .08), nussx, .012)
quader((fx, -.03, fz), (.05, .05, 1.62), nuss, .01); quader((fx, -.03, fz + .3), (1.0, .06, .045), nussx, .01)
quader((fx, -.1, fz - .91), (1.3, .3, .05), marmor, .012)
schnee = mat('schnee', '#dfe8f5', .8, stoff=.3)
quader((fx, -.05, fz - .775), (1.0, .07, .07), schnee, .03); quader((fx, -.035, fz + .345), (1.0, .03, .03), schnee, .012)
def vorhang(x, b, s):
    v, f = [], []; n = 60
    for i in range(n + 1):
        u = i / n
        for k in range(12):
            w = k / 11; eng = 1 - .55 * math.sin(math.pi * min(1, w * 1.35)) ** 2 * .8
            v.append((x + s * (u * b * eng), -.16 + .035 * math.sin(u * 34) * (.6 + .4 * w), .06 + w * 2.72))
    for i in range(n):
        for k in range(11): a = i * 12 + k; f.append((a, a + 12, a + 13, a + 1))
    me = bpy.data.meshes.new('vorhang'); me.from_pydata(v, [], f)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('vorhang', me); bpy.context.collection.objects.link(o); o.data.materials.append(mat('samt', '#4a0f1a', .85, stoff=.8))
vorhang(fx - .82, .42, 1); vorhang(fx + .82, .42, -1)
zylinder((fx, -.16, 2.82), .022, 1.75, messing, (0, 90, 0))
licht((fx, -.14, fz), 45, '#7fa8ff', .9, 'AREA', (fx - 1.0, -3, 0), breite=1.5)

# ---- Teppich, Ohrensessel ------------------------------------------------------------
quader((-.1, -2.35, .008), (4.3, 2.7, .012), mat('teppichrand', '#2a0c12', 1), .004)
flaeche((-.1, -2.35, .016), 4.25, 2.65, mat('teppich', rau=.98, bild=t('teppich'), stoff=.3), dreh=(0, 0, 0))
def sessel(ort, dreh):
    e = leer('sessel', ort, (0, 0, dreh))
    quader((0, 0, .3), (.72, .7, .2), leder, .06, eltern=e); quader((0, -.05, .44), (.52, .6, .14), leder, .06, eltern=e)
    quader((0, .3, .78), (.66, .16, .82), leder, .07, (-9, 0, 0), eltern=e); quader((0, .21, .78), (.5, .1, .62), leder, .05, (-9, 0, 0), eltern=e)
    for s in (-1, 1):
        quader((s * .34, -.04, .5), (.13, .62, .26), leder, .06, eltern=e); zylinder((s * .34, -.06, .63), .075, .64, leder, (90, 0, 0), eltern=e, fase=.02)
        quader((s * .33, .2, .9), (.09, .24, .5), leder, .045, (-9, 0, 0), eltern=e)
        for y in (-.28, .28): zylinder((s * .28, y, .1), .025, .2, nuss, eltern=e, r2=.035)
    for z in (.62, .8, .98):
        for x in (-.14, 0, .14): kugel((x, .155 + (z - .62) * .16, z), .011, altmessing, eltern=e, seg=12)
    return e
sessel((-1.5, -1.75, 0), -38)
# Rauchtischchen mit Cognac
rx, ry = -.78, -2.0
drehkoerper([(0, 0), (.17, 0), (.17, .02), (.04, .05), (.025, .3), (.03, .52), (.25, .555), (.26, .57), (.26, .585), (0, .585)], (rx, ry, 0), maha)
def schwenker(x, y, z, s=1.0, voll=.3):
    drehkoerper([(0, 0), (.032, 0), (.03, .003), (.004, .008), (.004, .04), (.022, .052), (.041, .08), (.038, .105), (.028, .125), (.0265, .125), (.036, .104), (.039, .08), (.02, .055), (0, .05)], (x, y, z), glas, skal=s)
    drehkoerper([(0, .0515), (.0198, .0562), (.0345, .072), (0, .072)], (x, y, z), mat('cognac', '#b8560c', .05, glas=.85), skal=s)
def karaffe(x, y, z, s=1.0):
    drehkoerper([(0, 0), (.055, 0), (.062, .01), (.066, .06), (.05, .11), (.016, .15), (.015, .19), (.026, .2), (.022, .2), (.011, .19), (.012, .152), (.046, .108), (.061, .06), (.057, .014), (0, .01)], (x, y, z), glas, skal=s)
    drehkoerper([(0, .012), (.0555, .016), (.0595, .06), (.055, .08), (0, .08)], (x, y, z), mat('cognac'), skal=s)
    drehkoerper([(0, .19), (.01, .19), (.012, .205), (.022, .225), (.012, .25), (0, .255)], (x, y, z), glas, skal=s, seg=8, glatt=False)
schwenker(rx - .08, ry - .08, .586, 1.25); karaffe(rx + .08, ry + .06, .586, 1.15)
drehkoerper([(0, 0), (.06, 0), (.07, .02), (.062, .02), (.055, .006), (0, .006)], (rx + .1, ry - .14, .586), messing)
rohr([(rx + .06, ry - .14, .612), (rx + .15, ry - .13, .612)], .008, mat('zigarre', '#3a2010', .9), None, False); kugel((rx + .06, ry - .14, .612), .0085, mat('asche'), seg=10)

# ---- Radio links ------------------------------------------------------------------------
wx, wy = -3.1, -1.4
quader((wx, wy, .68), (.62, .95, .04), mahax, .012); quader((wx, wy, .3), (.55, .88, .03), mahax, .01)
for dx in (-.26, .26):
    for dy in (-.42, .42): quader((wx + dx, wy + dy, .34), (.045, .045, .68), maha, .008)
e = leer('radio', (wx - .02, wy + .1, .7), (0, 0, 62))
v, n = [(-.24, 0), (.24, 0), (.24, .3)], 14
for i in range(n + 1): a = math.pi * i / n; v.append((.24 * math.cos(a), .3 + .22 * math.sin(a)))
def gehaeuse(pkt, tiefe, m, eltern, y0=0):
    k = len(pkt); vv = [(x, y0 - tiefe / 2, z) for x, z in pkt] + [(x, y0 + tiefe / 2, z) for x, z in pkt]
    ff = [tuple(range(k)), tuple(reversed(range(k, 2 * k)))] + [(i, i + k, (i + 1) % k + k, (i + 1) % k) for i in range(k)]
    me = bpy.data.meshes.new('geh'); me.from_pydata(vv, [], ff); me.validate(); o = bpy.data.objects.new('geh', me); bpy.context.collection.objects.link(o); o.data.materials.append(m); o.parent = eltern
    md = o.modifiers.new('f', 'BEVEL'); md.width = .01; md.segments = 2; md.limit_method = 'ANGLE'; md.angle_limit = math.radians(40)
gehaeuse([(-.24, 0), (.24, 0), (.24, .3)] + [(.24 * math.cos(math.pi * i / n), .3 + .22 * math.sin(math.pi * i / n)) for i in range(1, n)] + [(-.24, .3)], .24, maha, e)
stoffm = mat('stoffm', '#6d5a35', .95, bump=.5, bump_groesse=400)
gehaeuse([(.17 * math.cos(math.pi * i / n), .3 + .16 * math.sin(math.pi * i / n)) for i in range(n + 1)] + [(-.17, .2), (.17, .2)], .01, stoffm, e, -.122)
for i in range(-2, 3): quader((i * .06, -.13, .31 + .05 * (1 - abs(i) / 3)), (.012, .014, .24 + .1 * (1 - abs(i) / 3)), maha, .003, eltern=e)
quader((0, -.123, .12), (.16, .01, .07), mat('skala', '#ffcf80', .4, leucht='#ffb040', staerke=2.4), .003, eltern=e)
for dx in (-.15, 0, .15): zylinder((dx, -.135, .045), .02, .03, schwarz, (90, 0, 0), eltern=e, fase=.004)
flaeche((wx + .08, wy - .3, .704), .26, .35, mat('zeitung', rau=.9, bild=t('zeitung')), (0, 0, 70)); flaeche((wx + .12, wy + -.02 - .02, .7055), .15, .2, mat('brief1', rau=.9, bild=t('brief1')), (0, 0, 98))
rohr([(wx + .19, wy - .1, .709), (wx + .2, wy + .05, .709)], .0045, mat('bleistift', '#b8872c', .5), None, False)

# ---- Schreibtisch vorn ----------------------------------------------------------------------
dx0, dy0, dz0 = 1.25, -2.75, .79
quader((dx0, dy0, dz0 - .025), (2.1, 1.02, .05), mahax, .014); quader((dx0, dy0, dz0 - .06), (2.0, .94, .04), mahax, .01)
for s in (-1, 1):
    quader((dx0 + s * .72, dy0, .37), (.54, .9, .7), maha, .01)
    for k in range(3): quader((dx0 + s * .72, dy0 - .455, .16 + k * .22), (.46, .02, .19), maha, .01); drehkoerper([(0, 0), (.02, 0), (.012, .012), (.018, .025), (0, .03)], (dx0 + s * .72, dy0 - .465, .16 + k * .22), messing, (90, 0, 0))
quader((dx0 - .05, dy0 - .12, dz0 + .004), (.78, .54, .008), ledergruen, .003)
# Bankerlampe
def lampe(x, y, z):
    zylinder((x, y, z + .012), .09, .024, messing, fase=.008); rohr([(x, y, z + .02), (x, y, z + .3), (x, y - .05, z + .37)], .009, messing)
    v, f = [], []; n = 16; L = .17
    for i in range(n + 1):
        a = math.radians(-8 + 196 * i / n)
        for s in (-L, L): v.append((s * (1 - .1 * abs(math.sin(a))), .075 * math.cos(a), .07 * math.sin(a)))
    for i in range(n): f.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
    me = bpy.data.meshes.new('schirm'); me.from_pydata(v, [], f)
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('schirm', me); bpy.context.collection.objects.link(o); o.location = (x, y - .06, z + .33); o.rotation_euler = (math.radians(-14), 0, math.radians(8))
    m = o.modifiers.new('d', 'SOLIDIFY'); m.thickness = .005
    o.data.materials.append(mat('gruenglas', '#0b5a32', .1, leucht='#0a7a3c', staerke=.55, lack=1))
    kugel((x, y - .06, z + .345), .02, mat('birne', '#fff0c8', .5, leucht='#ffc070', staerke=60))
    licht((x, y - .06, z + .315), 38, '#ffb566', .04)
lampe(dx0 - .1, dy0 + .3, dz0)
# Schreibmaschine rechts
def schreibmaschine(x, y, z, dreh):
    e = leer('sm', (x, y, z), (0, 0, dreh))
    quader((0, .03, .05), (.34, .3, .08), schwarz, .02, eltern=e); quader((0, .1, .12), (.31, .15, .1), schwarz, .03, eltern=e)
    for r in range(4):
        for c in range(10): xx = -.135 + c * .029 + r * .006; zylinder((xx, -.155 + r * .032, .062 + r * .017), .0112, .006, mat('taste', '#d9cfb4', .4), eltern=e, seg=16); drehkoerper([(.0112, -.004), (.013, -.004), (.013, .004), (.0112, .004)], (xx, -.155 + r * .032, .062 + r * .017), messing, eltern=e, seg=16)
    zylinder((0, .14, .2), .022, .4, mat('walze', '#141414', .6), (0, 90, 0), eltern=e)
    for s in (-1, 1): zylinder((s * .215, .14, .2), .026, .025, schwarz, (0, 90, 0), eltern=e, fase=.004)
    quader((0, .175, .195), (.36, .02, .04), schwarz, .006, eltern=e); rohr([(-.2, .13, .215), (-.24, .07, .235)], .004, messing, e, False)
    flaeche((0, .152, .3), .21, .2, mat('bogen', rau=.85, bild=t('bogen')), (78, 0, 0), eltern=e)
    for s in (-1, 1): zylinder((s * .1, .09, .175), .035, .012, schwarz, eltern=e)
schreibmaschine(dx0 + .66, dy0 - .02, dz0, -16)
# Telefon links
def telefon(x, y, z, dreh):
    e = leer('tel', (x, y, z), (0, 0, dreh))
    quader((0, 0, .015), (.21, .2, .03), schwarz, .012, eltern=e)
    drehkoerper([(.1, .02), (.088, .05), (.06, .1), (.045, .12), (0, .125)], (0, .01, 0), schwarz, eltern=e)
    zylinder((0, -.062, .072), .055, .012, mat('ws', '#d8ceb2', .4), (52, 0, 0), eltern=e); zylinder((0, -.068, .077), .054, .006, messing, (52, 0, 0), eltern=e)
    for i in range(10):
        a = math.radians(-50 + i * 28); px, pq = .038 * math.cos(a), .038 * math.sin(a); c, s = math.cos(math.radians(52)), math.sin(math.radians(52))
        zylinder((px, -.071 + pq * c - .0, .08 + pq * s), .0085, .006, schwarz, (52, 0, 0), eltern=e, seg=14)
    for s in (-1, 1): rohr([(s * .03, .01, .11), (s * .05, .01, .15), (s * .055, .035, .165)], .007, messing, e)
    rohr([(-.11, .01, .15), (-.07, .01, .178), (.07, .01, .178), (.11, .01, .15)], .013, schwarz, e)
    for s in (-1, 1): drehkoerper([(0, 0), (.03, 0), (.028, .02), (.012, .035), (0, .035)], (s * .115, .01, .125), schwarz, eltern=e)
telefon(dx0 - .8, dy0 + .12, dz0, 14)
flaeche((dx0 - .06, dy0 - .16, dz0 + .009), .21, .29, mat('brief1'), (0, 0, 7))
flaeche((dx0 - .28, dy0 - .06, dz0 + .0095), .2, .28, mat('bogen'), (0, 0, 24))
# Bieterkarte: rundes Auktionstäfelchen mit Stiel
drehkoerper([(0, 0), (.07, 0), (.07, .006), (0, .006)], (dx0 + .2, dy0 - .14, dz0 + .011), mat('taefel', '#e6d8b0', .6)); quader((dx0 + .265, dy0 - .235, dz0 + .012), (.022, .13, .008), nuss, .003, (0, 0, 34))
drehkoerper([(0, 0), (.03, 0), (.035, .035), (.012, .04), (.012, .03), (0, .03)], (dx0 + .22, dy0 + .2, dz0), glas); rohr([(dx0 + .22, dy0 + .2, dz0 + .02), (dx0 + .3, dy0 + .25, dz0 + .2)], .004, schwarz)
for i in range(3): quader((dx0 - .5, dy0 + .3, dz0 + .02 + i * .035), (.2, .27, .033), bmats[i + 2], .005, (0, 0, 8 - i * 9))
# Protokollmappe vorn links auf dem Tisch
e = leer('mappe', (dx0 - .72, dy0 - .27, dz0 + .004), (0, 0, 12)); quader((0, 0, 0), (.3, .38, .008), mat('mappenleder', '#5b3a1c', .5, bump=.2, bump_groesse=150), .003, eltern=e); flaeche((0, 0, .006), .25, .335, mat('mappe', rau=.85, bild=t('mappe')), (0, 0, 0), eltern=e)
# ---- Papierkorb, umgestürzter Stuhl, Koffer der Spurensicherung ------------------------------
px, py = -.12, -2.95
for i in range(26):
    a = 2 * math.pi * i / 26; rohr([(px + .125 * math.cos(a), py + .125 * math.sin(a), .01), (px + .17 * math.cos(a), py + .17 * math.sin(a), .36)], .005, altmessing, None, False)
for z, r in ((.01, .125), (.18, .147), (.36, .17)): drehkoerper([(r - .006, z), (r, z - .006), (r + .006, z), (r, z + .006), (r - .006, z)], (px, py, 0), altmessing)
for i in range(16):
    k = kugel((px + random.uniform(-.09, .09), py + random.uniform(-.09, .09), .08 + i * .018), random.uniform(.035, .055), papierm, skal=(1, random.uniform(.6, 1), random.uniform(.6, 1)), seg=7); [setattr(p, 'use_smooth', False) for p in k.data.polygons]
def stuhl(ort, dreh):
    e = leer('stuhl', ort, dreh)
    quader((0, 0, .45), (.42, .42, .05), maha, .02, eltern=e); quader((0, 0, .48), (.38, .38, .04), leder, .018, eltern=e)
    for sx in (-1, 1):
        quader((sx * .18, -.18, .22), (.035, .035, .44), maha, .006, eltern=e); quader((sx * .18, .19, .5), (.035, .035, 1.0), maha, .006, eltern=e)
    for z in (.94, .72): quader((0, .19, z), (.36, .025, .07), mahax, .008, eltern=e)
    for x in (-.08, 0, .08): quader((x, .19, .72), (.02, .014, .42), maha, .003, eltern=e)
stuhl((-2.05, -3.05, .2), (-90, 8, 52))
# ---- Grundlicht -----------------------------------------------------------------------------
licht((0, -3.6, 3.1), 105, '#ffcf9a', 3.2, 'AREA', (0, -2, 0), breite=2)
licht((-2.2, -4.6, 2.4), 80, '#9fb8e8', 1.5, 'AREA', (-2, 0, .8))
for sx in (-9, -1.21):   # Wandleuchten
    quader((max(sx, -3.48), -.05, 1.95), (.05, .05, .16), messing, .01)
    X = max(sx, -3.48)
    drehkoerper([(.02, 0), (.055, .09), (.065, .15)], (X, -.11, 1.95), mat('schale', '#ffe2b0', .5, leucht='#ffb868', staerke=5)); licht((X, -.14, 2.13), 24, '#ffb566', .05)

w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = rgb('#1a2236'); w.node_tree.nodes['Background'].inputs[1].default_value = .3

KAM = kamera((0, -6.35, 1.95), (.0, -1.2, 1.2), 24)
ORTE = {'tuer': (tx, 0, 1.1), 'riegel': (tx + .4, -.06, rz), 'uhr': (ux, uy, 1.2), 'uhr_oben': (ux, uy, 2.4), 'uhr_unten': (ux, uy, 0), 'kamin': (kx, -.3, .4), 'gem_lo': (kx - .5, 0, 2.25), 'gem_ru': (kx + .5, 0, 1.47),
        'kat_lo': (bx - .72, -.3, 1.5), 'kat_ru': (bx - .1, -.3, 1.18), 'regal_lo': (bx - .78, -.3, 2.62), 'regal_ru': (bx + .78, -.3, 0), 'fen_lo': (fx - .57, 0, 2.6), 'fen_ru': (fx + .57, 0, .85), 'radio': (wx, wy, .95), 'zeitung': (wx + .1, wy - .3, .7),
        'sessel': (-1.5, -1.75, .6), 'glas': (rx, ry, .7), 'mappe': (dx0 - .72, dy0 - .27, dz0), 'telefon': (dx0 - .8, dy0 + .12, dz0 + .1), 'taefel': (dx0 + .2, dy0 - .14, dz0), 'maschine': (dx0 + .66, dy0, dz0 + .12), 'korb': (px, py, .2), 'stuhl': (-2.2, -2.95, .2), 'lampe': (dx0 - .1, dy0 + .25, dz0 + .34), 'glut': (kx, -.2, .1)}
if 'probe' in WAS or 'orte' in WAS:
    for n, p in ORTE.items(): print('ORT', n, bildort(KAM, p))
    if 'probe' in WAS: rendern(KAM, f'{ZIEL}/probe.jpg', 960, 540, 32, .7)
NAHB = (1000, 750, 64)
NAH = {  # name: Kamera, Ziel, Brennweite, Blende
    'nah_tuer': ((tx + .75, -.85, 1.5), (tx + .38, 0, 1.38), 42, 5.6, 1.9), 'nah_uhr': ((ux + .28, -1.75, 1.78), (ux, uy - .1, 1.66), 58, 8),
    'nah_kamin': ((kx + .1, -1.5, .75), (kx, -.2, .25), 42, 5.6), 'nah_gemaelde': ((kx + .2, -1.9, 1.75), (kx, 0, 1.84), 52, 8),
    'nah_glas': ((rx - .3, ry - .62, .92), (rx, ry - .02, .66), 45, 4), 'nah_telefon': ((dx0 - .95, dy0 - .42, dz0 + .42), (dx0 - .8, dy0 + .1, dz0 + .08), 45, 5.6),
    'nah_maschine': ((dx0 + .5, dy0 - .62, dz0 + .45), (dx0 + .65, dy0 + .04, dz0 + .14), 42, 5.6), 'nah_radio': ((wx + 1.0, wy - .75, 1.2), (wx, wy - .02, .84), 42, 5.6),
    'nah_stuhl': ((-1.5, -4.5, 1.15), (-2.2, -2.95, .22), 40, 8, 2.0), 'nah_fenster': ((fx - .35, -1.5, 1.6), (fx, .1, 1.5), 32, 8), 'nah_regal': ((bx - .38, -1.25, 1.42), (bx - .4, -.2, 1.36), 45, 8, 1.7), 'nah_korb': ((px - .35, py - .75, .95), (px, py, .25), 42, 5.6)}
if 'szene' in WAS: rendern(KAM, f'{ZIEL}/szene.jpg', proben=160, belichtung=.7)
for n, (o, z, l, bl, *hell) in NAH.items():
    if n in WAS or 'nah' in WAS: rendern(kamera(o, z, l, bl), f'{ZIEL}/{n}.jpg', *(NAHB if 'klein' not in WAS else (320, 240, 6)), hell[0] if hell else 1.0)
if 'tresor' in WAS or 'nah' in WAS:
    bild_e.rotation_euler[2] = math.radians(-112)
    print('TRESOR', bildort(KAM, (kx - .75, -.95, 2.4)), bildort(KAM, (kx + .6, 0, 1.35)))
    x0, y0 = 610, 180
    rendern(KAM, f'{ZIEL}/ebene_tresor.jpg', proben=160 if 'klein' not in WAS else 8, belichtung=.7, ausschnitt=(x0, y0, 420, 330)); rendern(kamera((kx + .12, -1.15, 1.9), (kx, 0, 1.86), 48, 8), f'{ZIEL}/nah_tresor.jpg', *(NAHB if 'klein' not in WAS else (320, 240, 6)), 1.2)
