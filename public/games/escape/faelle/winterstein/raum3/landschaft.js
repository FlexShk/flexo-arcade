// Vorbeiziehende Winternacht vor den Zugfenstern und die Laternen am Nachbargleis. Nur Canvas, sparsam gezeichnet.
let streifen = null;
const zufall = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const leinwand = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; return c; };

function bauen() {
  const B = 1600, H = 300, w = Math.PI * 2 / B;
  const himmel = leinwand(8, H), g0 = himmel.getContext('2d'), v = g0.createLinearGradient(0, 0, 0, H);
  v.addColorStop(0, '#0b1730'); v.addColorStop(.55, '#1f3860'); v.addColorStop(.8, '#3a5681'); v.addColorStop(1, '#26395a');
  g0.fillStyle = v; g0.fillRect(0, 0, 8, H);
  // Ferne Berge, dann verschneiter Hang mit Tannen; alle Streifen sind nahtlos wiederholbar
  const huegel = (farbe, grund, hoehe, saat, tannen) => {
    const c = leinwand(B, H), g = c.getContext('2d'), z = zufall(saat), ph = [z() * 6, z() * 6, z() * 6];
    const y = (x) => grund - hoehe * (.5 * Math.sin(x * w * 2 + ph[0]) + .3 * Math.sin(x * w * 5 + ph[1]) + .2 * Math.sin(x * w * 11 + ph[2]));
    const v = g.createLinearGradient(0, grund - hoehe, 0, H); v.addColorStop(0, farbe[0]); v.addColorStop(1, farbe[1]); g.fillStyle = v; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= B; x += 8) g.lineTo(x, y(x)); g.lineTo(B, H); g.fill();
    for (let i = 0; i < tannen; i++) {
      const x = z() * B, h = 34 + z() * 74, u = y(x) + 6 + z() * 22;
      for (const vx of [x - B, x, x + B]) {
        if (vx < -80 || vx > B + 80) continue;
        g.fillStyle = z() < .5 ? '#0a1422' : '#101e33';
        for (let k = 0; k < 4; k++) { const o = u - h * (.2 + k * .2), r = h * (.25 - k * .05); g.beginPath(); g.moveTo(vx - r, o + h * .2); g.lineTo(vx, o - h * .2); g.lineTo(vx + r, o + h * .2); g.fill(); }
        g.strokeStyle = 'rgba(190,212,240,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(vx, u - h); g.lineTo(vx - h * .1, u - h * .78); g.moveTo(vx - 1, u - h * .74); g.lineTo(vx - h * .16, u - h * .52); g.stroke();
      }
    }
    return c;
  };
  streifen = { himmel, berge: huegel(['#30496f', '#1b2c49'], 170, 58, 11, 0), hang: huegel(['#6d86ad', '#33496c'], 232, 26, 5, 34), nah: huegel(['#8ea5c6', '#4b6388'], 286, 12, 29, 9) };
}

const flocken = Array.from({ length: 70 }, (_, i) => { const z = zufall(i * 977 + 13); z(); return [z(), z(), .4 + z() * .6]; });

// Zeichnet die Landschaft in das Rechteck x, y, b, h. richtung 1: Fahrt nach rechts, -1: im Spiegel
export function landschaft(g, x, y, b, h, t, richtung = 1, versatz = 0) {
  if (!streifen) bauen();
  const k = h / 300;
  g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
  g.drawImage(streifen.himmel, x, y, b, h);
  g.fillStyle = '#e8eefb'; g.globalAlpha = .9; g.beginPath(); g.arc(x + b * .76, y + h * .2, h * .045, 0, 7); g.fill(); g.globalAlpha = 1;
  for (const [s, v] of [['berge', 9], ['hang', 90], ['nah', 420]]) {
    const w = 1600 * k; let o = (-(t * v * richtung) * k - versatz * k) % w; if (o > 0) o -= w;
    for (; o < b; o += w) g.drawImage(streifen[s], x + o, y, w, h);
  }
  g.strokeStyle = 'rgba(232,240,255,.75)'; g.lineWidth = 2.4; g.beginPath();
  for (const [a, c, d] of flocken) {
    const fx = (((a * 1.3 - t * d * .9 * richtung) % 1) + 1) % 1, fy = (c + t * d * .22) % 1, l = 12 * d * richtung;
    g.moveTo(x + fx * b, y + fy * h); g.lineTo(x + fx * b + l, y + fy * h - 3 * d);
  }
  g.stroke(); g.restore();
}

// ---- Lampensignal: drei Laternen je Zeichen, 0 weiß, 1 grün, 2 rot -------------------------
const AN = 2300, AUS = 700, PAUSE = 4200;
export function laternen(folge, ms) {
  const ganz = PAUSE + folge.length * (AN + AUS), t = ((ms % ganz) + ganz) % ganz;
  if (t < PAUSE) return { anfang: t < 1900 && Math.floor(t / 320) % 2 === 0, zeichen: null, nr: -1 };
  const q = t - PAUSE, nr = Math.floor(q / (AN + AUS));
  return { anfang: false, zeichen: q % (AN + AUS) < AN ? folge[nr] : null, nr };
}
const FARBE = ['#fff6dc', '#4cf08c', '#ff4b3e'], GLUT = ['255,240,200', '60,240,130', '255,60,45'];
function laterne(g, x, y, r, f) {
  if (f != null) {
    const v = g.createRadialGradient(x, y, r * .4, x, y, r * 3); v.addColorStop(0, `rgba(${GLUT[f]},.6)`); v.addColorStop(1, `rgba(${GLUT[f]},0)`);
    g.fillStyle = v; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  }
  g.fillStyle = f == null ? '#141b26' : FARBE[f]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.strokeStyle = '#05070b'; g.lineWidth = r * .22; g.stroke();
  // Blenden, damit die Farben auch ohne Farbsehen zu unterscheiden sind
  g.lineWidth = r * .26; g.beginPath();
  if (f === 1) { g.moveTo(x - r, y); g.lineTo(x + r, y); }
  if (f === 2) { g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); }
  g.stroke();
}
// Spiegel über der Bar: zeigt das Fenster hinter den Betrachtern, also alles seitenverkehrt
export function spiegelbild(g, x, y, b, h, t, ms, folge) {
  g.save(); g.beginPath(); g.rect(x, y, b, h); g.clip();
  g.fillStyle = '#140d0a'; g.fillRect(x, y, b, h);
  g.translate(x + b, y); g.scale(-1, 1); // ab hier wie im echten Raum gezeichnet
  const fx = b * .1, fy = h * .1, fb = b * .8, fh = h * .8;
  landschaft(g, fx, fy, fb, fh, t, 1, 700);
  g.fillStyle = 'rgba(6,10,18,.45)'; g.fillRect(fx, fy, fb, fh);
  const s = laternen(folge, ms), r = h * .1;
  g.fillStyle = '#05070b'; g.fillRect(b * .5 - h * .045, h * .5, h * .09, h * .4); g.fillRect(b * .5 - h * .6, h * .5 - r * 1.35, h * 1.2, r * 2.7);
  for (let i = 0; i < 3; i++) laterne(g, b * .5 + (i - 1) * h * .4, h * .5, r, s.zeichen ? s.zeichen[i] : s.anfang ? 0 : null);
  g.fillStyle = 'rgba(224,196,138,.8)'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${h * .1}px Limelight, serif`;
  g.fillText('SALONWAGEN', b * .5, h * .21);
  g.strokeStyle = '#a07a3c'; g.lineWidth = h * .025; g.strokeRect(fx, fy, fb, fh);
  g.restore();
  g.save(); g.globalAlpha = .1; g.fillStyle = '#cfe0ff'; g.beginPath(); g.moveTo(x + b * .06, y); g.lineTo(x + b * .3, y); g.lineTo(x + b * .1, y + h); g.lineTo(x - b * .14, y + h); g.fill(); g.restore();
}

// Fensterausschnitt: Bewegtes auf eine eigene Leinwand, dann mit der Maske auf das sichtbare Glas beschränken
export function fenster(maske, x, y, b, h) {
  let bild = null, c = null;
  return (g, malen) => {
    if (!c) { c = leinwand(b / 2, h / 2); bild = new Image(); bild.src = new URL(maske, import.meta.url).href; }
    if (!bild.complete || !bild.naturalWidth) return;
    const k = c.getContext('2d');
    k.setTransform(.5, 0, 0, .5, -x / 2, -y / 2); k.globalCompositeOperation = 'source-over'; malen(k);
    k.globalCompositeOperation = 'destination-in'; k.drawImage(bild, x, y, b, h);
    g.drawImage(c, x, y, b, h);
  };
}
