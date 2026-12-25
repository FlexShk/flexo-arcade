# Setzt die gerenderten Szenen mit der Landschaft zusammen und schreibt die Spielbilder
# Aufruf: backen.sh <Render-Ordner> <Raum-Ordner>
set -e; R=$1; Z=$2; T=$(mktemp -d)
cat > $T/l.js <<'J'
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path');
const [,, z, t] = process.argv; const s = http.createServer((q, r) => { r.setHeader('Content-Type', q.url.endsWith('.js') ? 'text/javascript' : 'text/html'); r.end(q.url === '/' ? '<canvas id=c width=1920 height=1080>' : fs.readFileSync(path.join(z, q.url))); }).listen(0, async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://127.0.0.1:' + s.address().port);
  const bild = async (n) => { const u = await p.evaluate(async (n) => {
    const L = await import('/landschaft.js'), g = c.getContext('2d'); g.fillStyle = '#0c1628'; g.fillRect(0, 0, 1920, 1080);
    if (n === 'salon') { L.landschaft(g, 425, 375, 340, 255, 3); L.landschaft(g, 958, 375, 340, 255, 3, 1, 330); L.spiegelbild(g, 1470, 380, 306, 188, 3, 3000, [[null]]); }
    if (n === 'gang') L.landschaft(g, 0, 60, 720, 980, 3, -1);
    if (n === 'abteil') L.landschaft(g, 750, 135, 460, 400, 3, -1, 200);
    if (n === 'tasche' || n === 'bar') L.landschaft(g, 0, -100, 1920, 700, 3);
    return c.toDataURL('image/png'); }, n); fs.writeFileSync(`${t}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); };
  for (const n of ['salon', 'gang', 'abteil', 'tasche', 'bar']) await bild(n);
  await b.close(); s.close();
});
J
NODE_PATH=$(npm root -g) node $T/l.js $Z $T
python3 - $R $Z $T <<'P'
import sys, os
from PIL import Image
R,Z,T=sys.argv[1:]
rects={'salon':[('salon',(420,372,884,262)),('spiegel',(1462,372,322,204))],'gang':[('gang',(0,0,720,1080))],'abteil':[('abteil',(740,130,480,420))]}
for n in ('salon','salon_gast','gang','abteil'):
    b=Image.open(f'{R}/{n}.png').convert('RGBA').resize((1920,1080),Image.LANCZOS); l=Image.open(f'{T}/{n.split("_")[0]}.png').convert('RGBA'); l.alpha_composite(b)
    l.convert('RGB').save(f'{Z}/{n}.jpg',quality=84,progressive=True)
    a=b.getchannel('A')
    for m,(x,y,w,h) in rects.get(n,[]):
        k=a.crop((x,y,x+w,y+h)).point(lambda v:255-v); o=Image.new('RGBA',k.size,(255,255,255,0)); o.putalpha(k); o.save(f'{Z}/maske_{m}.webp',lossless=True)
for n in ('n_maschine','n_koffer','n_handschuh','n_tasche','n_bar','brosche_nacht','brosche_licht','zug'):
    if not os.path.exists(f'{R}/{n}.png'): print('fehlt',n); continue
    b=Image.open(f'{R}/{n}.png').convert('RGBA')
    if n in('n_tasche','n_bar'): l=Image.open(f"{T}/{n[2:]}.png").convert('RGBA').crop((240,0,1680,1080)).resize(b.size); l.alpha_composite(b); b=l
    b.convert('RGB').save(f'{Z}/{n}.jpg',quality=84,progressive=True)
P
rm -rf $T
