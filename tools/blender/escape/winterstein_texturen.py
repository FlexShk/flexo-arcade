"""Gemalte Texturen fürs Arbeitszimmer (Pillow): Tapete, Teppich, Gemälde, Zifferblatt, Papiere."""
import math
import random
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

ziel = Path(sys.argv[1]); schriften = Path(sys.argv[2])  # Schriften als TTF
ziel.mkdir(exist_ok=True, parents=True)
random.seed(7)
F = lambda n, g: ImageFont.truetype(str(schriften / f'{n}.ttf'), g)


def rauschen(b, h, staerke, weich=0):
    im = Image.effect_noise((b, h), staerke)
    return im.filter(ImageFilter.GaussianBlur(weich)) if weich else im


def altern(im, st=18):
    r = rauschen(im.width // 6, im.height // 6, 90, 2).resize(im.size)
    r = Image.merge('RGB', [r] * 3).point(lambda v: 255 - st + int((v - 128) * st / 90) if v < 255 else 255)
    return ImageChops.multiply(im, r)


# Tapete: Art-déco-Fächer, gedämpftes Grün mit Messing
def tapete():
    s = 512; im = Image.new('RGB', (s, s), '#1f2e2a'); d = ImageDraw.Draw(im)
    def faecher(cx, cy, r):
        d.pieslice((cx - r, cy - r, cx + r, cy + r), 180, 360, fill='#1b2925', outline='#7a6a3c', width=4)
        for k in (0.78, 0.56, 0.34):
            q = r * k; d.arc((cx - q, cy - q, cx + q, cy + q), 180, 360, fill='#5d5534', width=3)
        for i in range(1, 8):
            a = math.pi + math.pi * i / 8
            d.line((cx + r * .34 * math.cos(a), cy + r * .34 * math.sin(a), cx + r * .97 * math.cos(a), cy + r * .97 * math.sin(a)), fill='#5d5534', width=2)
    r = 128
    for zeile in range(0, 10):
        y = zeile * 128
        for sp in range(-1, 4):
            faecher(sp * 256 + (128 if zeile % 2 else 0), y, r)
    altern(im, 30).save(ziel / 'tapete.png')


def teppich():
    b, h = 1400, 900; im = Image.new('RGB', (b, h), '#4a141c'); d = ImageDraw.Draw(im)
    for i, (c, w) in enumerate([('#b08a4a', 8), ('#1a1f30', 46), ('#b08a4a', 5), ('#6b1d28', 30), ('#b08a4a', 3)]):
        o = 20 + sum([8, 46, 5, 30, 3][:i]); d.rectangle((o, o, b - o, h - o), outline=c, width=w)
    for y in range(190, h - 150, 74):
        for x in range(190, b - 150, 74):
            v = (x // 74 + y // 74) % 2
            d.polygon([(x, y - 30), (x + 30, y), (x, y + 30), (x - 30, y)], outline='#9a7640' if v else '#28304a', width=4)
            d.ellipse((x - 7, y - 7, x + 7, y + 7), fill='#b08a4a' if v else '#7d2a35')
    n = rauschen(b, h, 40); n = Image.merge('RGB', [n] * 3)
    Image.blend(im, ImageChops.overlay(im, n), .7).save(ziel / 'teppich.png')


def gemaelde():
    """Winterliche Donau mit Mond"""
    b, h = 900, 680; im = Image.new('RGB', (b, h)); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h; c = [int(a + (e - a) * t) for a, e in zip((22, 34, 62), (150, 140, 130))]; d.line((0, y, b, y), fill=tuple(c))
    d.ellipse((610, 90, 690, 170), fill=(246, 232, 190))
    for k in range(5):
        y0 = 330 + k * 26; p = [(0, h)]
        for x in range(0, b + 40, 40): p.append((x, y0 + random.randint(-26, 26) - (60 if k == 0 else 0) * math.sin(x / 190)))
        d.polygon(p + [(b, h)], fill=tuple(int(v) for v in (52 - k * 6, 62 - k * 7, 84 - k * 9)))
    d.polygon([(0, 520), (b, 470), (b, h), (0, h)], fill=(96, 110, 128))
    for _ in range(260):
        x, y = random.randint(0, b), random.randint(480, h); d.line((x, y, x + random.randint(20, 90), y + random.randint(-3, 3)), fill=random.choice([(180, 180, 178), (60, 74, 98), (212, 202, 170)]), width=random.randint(2, 5))
    for x in (120, 160, 230, 780, 830):
        hh = random.randint(200, 320); d.line((x, 560, x + random.randint(-14, 14), 560 - hh), fill=(18, 18, 22), width=9)
        for _ in range(16):
            y = 560 - random.randint(60, hh); s = random.choice([-1, 1]); d.line((x, y, x + s * random.randint(20, 70), y - random.randint(20, 60)), fill=(22, 22, 28), width=3)
    im = im.filter(ImageFilter.ModeFilter(7)); altern(im, 40).save(ziel / 'gemaelde.png')


def zifferblatt(datei, std, mi):
    s = 900; im = Image.new('RGB', (s, s), '#e8dcbc'); d = ImageDraw.Draw(im); c = s / 2
    d.ellipse((8, 8, s - 8, s - 8), outline='#5a4320', width=10); d.ellipse((70, 70, s - 70, s - 70), outline='#5a4320', width=4)
    d.ellipse((230, 230, s - 230, s - 230), outline='#8a6a34', width=3)
    for i in range(60):
        a = math.radians(i * 6); r2 = c - 30 if i % 5 == 0 else c - 48
        d.line((c + (c - 72) * math.sin(a), c - (c - 72) * math.cos(a), c + r2 * math.sin(a), c - r2 * math.cos(a)), fill='#2a1d10', width=9 if i % 5 == 0 else 3)
    f = F('limelight', 84)
    for i, z in enumerate(['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']):
        t = Image.new('L', (220, 130)); ImageDraw.Draw(t).text((110, 65), z, font=f, fill=255, anchor='mm')
        t = t.rotate(-i * 30, expand=True, resample=Image.BICUBIC); a = math.radians(i * 30)
        im.paste('#241910', (int(c + 312 * math.sin(a) - t.width / 2), int(c - 312 * math.cos(a) - t.height / 2)), t)
    d.text((c, 580), 'WINTERSTEIN', font=F('limelight', 26), fill='#6a4c22', anchor='mm')
    for w, l, br in (((std % 12 + mi / 60) * 30, 215, 17), (mi * 6, 330, 11)):
        a = math.radians(w); x, y = math.sin(a), -math.cos(a)
        d.polygon([(c - x * 50 + y * br, c - y * 50 - x * br), (c + x * l * .8 + y * br * .8, c + y * l * .8 - x * br * .8), (c + x * l, c + y * l), (c + x * l * .8 - y * br * .8, c + y * l * .8 + x * br * .8), (c - x * 50 - y * br, c - y * 50 + x * br)], fill='#15100b')
    d.ellipse((c - 24, c - 24, c + 24, c + 24), fill='#15100b')
    altern(im, 22).save(ziel / datei)


def papier(datei, zeilen, schrift, gr, b=600, h=800, farbe='#e6d8b4', tinte='#26304c', kopf=None):
    im = Image.new('RGB', (b, h), farbe); d = ImageDraw.Draw(im); y = 60
    if kopf: d.text((b / 2, y), kopf, font=F('limelight', int(gr * 1.5)), fill='#2a1d10', anchor='mm'); y += gr * 2
    f = F(schrift, gr)
    for z in zeilen: d.text((46, y), z, font=f, fill=tinte); y += int(gr * 1.4)
    altern(im, 24).save(ziel / datei)


def nachthimmel():
    b, h = 700, 1000; im = Image.new('RGB', (b, h)); d = ImageDraw.Draw(im)
    for y in range(h):
        t = y / h; d.line((0, y, b, y), fill=(int(20 + 40 * t), int(32 + 50 * t), int(62 + 62 * t)))
    for i in range(9):
        x = i * 84 - 20; hh = random.randint(220, 420); d.rectangle((x, h - hh, x + 80, h), fill=(16, 20, 32)); d.polygon([(x - 6, h - hh), (x + 40, h - hh - 60), (x + 86, h - hh)], fill=(178, 192, 214))
        for _ in range(4):
            if random.random() < .6: wx, wy = x + random.choice([14, 46]), h - random.randint(40, hh - 30); d.rectangle((wx, wy, wx + 16, wy + 24), fill=(232, 176, 88))
    im.filter(ImageFilter.GaussianBlur(3)).save(ziel / 'draussen.png')


tapete(); teppich(); gemaelde(); nachthimmel(); zifferblatt('uhr_2247.png', 22, 47)
lorem = ['Auf Ihr Schreiben vom', 'zehnten d. M. teile ich', 'höflich mit, dass der', 'Nachlass Hofrat Lenz', 'im Jänner aufgerufen', 'wird. Der Katalog geht', 'Ihnen zu.', '', 'A. Winterstein']
papier('brief1.png', lorem, 'hand', 44)
papier('mappe.png', ['Aussagen, aufgenommen', '19. Dezember 1931,', 'ab 23 Uhr 10', '', 'Haus Winterstein'], 'maschine', 38, kopf='PROTOKOLL', farbe='#d9c79a', tinte='#201812')
papier('zeitung.png', ['Samstag, 19. Dezember', ''] + ['Aus dem Konzerthaus, Übertragung', 'der Symphonie in vier Sätzen.', 'Abendnachrichten, Wetterbericht,', 'Schneefall bis Mitternacht.'] * 4, 'garamond', 34, kopf='RADIO', farbe='#cfc6ae', tinte='#1c1a18')
papier('bogen.png', ['Sehr geehrter Herr Doktor,', '', 'anbei die Liste der Lose', 'für den Frühjahrskatalog.'], 'maschine', 34, farbe='#eee4c8', tinte='#1a1512')
