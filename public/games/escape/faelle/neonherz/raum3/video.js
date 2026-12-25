// Zeichnet die Bilder der Überwachungsbänder (256×192, danach grob vergrößert wie auf VHS).
import { szeneBei, uhr, BAENDER } from './daten.js';

const r = (g, f, x, y, b, h) => { g.fillStyle = f; g.fillRect(x, y, b, h); };
const oval = (g, f, x, y, a, b) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
const linie = (g, f, w, p) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); };

// Mensch, Füße bei x,y, Höhe 100 Einheiten
function mensch(g, x, y, s, o) {
  g.save(); g.translate(x, y); g.scale(s, s);
  const haut = '#d9a98c', j = o.jacke || '#444';
  if (o.beine !== false) { r(g, o.hose || '#1c1a28', -10, -44, 9, 42); r(g, o.hose || '#1c1a28', 1, -44, 9, 42); r(g, '#0a0810', -12, -4, 11, 5); r(g, '#0a0810', 1, -4, 11, 5); }
  g.fillStyle = j; g.beginPath(); g.moveTo(-17, -78); g.quadraticCurveTo(0, -86, 17, -78); g.lineTo(o.rock ? 21 : 15, o.rock ? -22 : -40); g.lineTo(o.rock ? -21 : -15, o.rock ? -22 : -40); g.fill();
  linie(g, j, 7, [[-16, -74], [-21, -57], [-18, -42]]);
  linie(g, j, 7, [[16, -74], [21, -57], [18, -42]]);
  if (o.russ) { linie(g, '#15110f', 8, [[19, -66], [21, -57], [18, -42]]); oval(g, '#2a211c', 12, -48, 6, 8); oval(g, '#3a302a', 8, -58, 3, 4); }
  oval(g, haut, -18, -39, 3, 3.5); oval(g, haut, 18, -39, 3, 3.5);
  r(g, haut, -3, -86, 6, 7); oval(g, o.hinten ? o.haar : haut, 0, -93, 8, 10);
  if (!o.hinten) {
    g.fillStyle = o.haar; g.beginPath(); g.ellipse(0, -97, 9, 7, 0, Math.PI, 0); g.fill();
    if (o.lang) { r(g, o.haar, -10, -97, 4, 17); r(g, o.haar, 6, -97, 4, 17); }
    r(g, '#1a1218', -4, -94, 2, 2); r(g, '#1a1218', 2, -94, 2, 2);
    g.fillStyle = o.hemd || '#2b2b3a'; g.beginPath(); g.moveTo(-5, -80); g.lineTo(5, -80); g.lineTo(0, -58); g.fill();
    if (o.schnauzer) r(g, '#55504e', -5, -89, 10, 2.6);
    if (o.kette) linie(g, '#ffd04a', 1.6, [[-5, -80], [0, -70], [5, -80]]);
  } else {
    if (o.lang) oval(g, o.haar, 0, -86, 9, 12);
    if (o.flamingo) { // steht auf einem Bein, S-Hals
      linie(g, '#ff3f92', 1.6, [[1, -56], [1, -44]]); oval(g, '#ff3f92', 1, -60, 7, 4.5);
      linie(g, '#ff3f92', 2.4, [[-4, -62], [-7, -67], [-3, -71], [-6, -75]]); oval(g, '#ff3f92', -6, -75, 2.4, 2); r(g, '#1a1218', -10, -75, 3, 1.6);
    }
    if (o.palme) { linie(g, '#2f9e63', 2, [[0, -45], [1, -66]]); for (const [a, b] of [[-8, -64], [-6, -73], [6, -74], [9, -65]]) linie(g, '#2f9e63', 2, [[1, -67], [a, b]]); }
  }
  g.restore();
}
const HARRY = { jacke: '#ece8f4', haar: '#8d8a92', schnauzer: true, kette: true, flamingo: true, hemd: '#3b2050' };
const WEISS = { jacke: '#ece8f4', haar: '#17121c', palme: true, hemd: '#1c6a70' };
const ROT = { jacke: '#c22a3c', haar: '#5b2b18', lang: true, rock: true, hose: '#3a2a35' };
const SIE = { jacke: '#8a3bd0', haar: '#e0c070', lang: true, rock: true }, ER = { jacke: '#2d5f8c', haar: '#2a1a14' };

function konfetti(g, n, x, y, b, h) { const f = ['#ff2e88', '#19e0d0', '#ffd04a', '#fff', '#8a5bff']; for (let i = 0; i < n; i++) r(g, f[i % 5], x + ((i * 73.7) % b), y + ((i * 41.3 + i * i * 3.1) % h), 3, 2.5); }

function bar(g, art) {
  r(g, '#160d26', 0, 0, 256, 192);
  for (let k = 0; k < 3; k++) { r(g, '#3a2a58', 14, 26 + k * 24, 228, 2); for (let i = 0; i < 22; i++) r(g, ['#39b8ae', '#c24a80', '#b8892c', '#7c5bd0', '#a9b8cc'][(i * 3 + k * 2) % 5], 18 + i * 10, 11 + k * 24 + (i % 3) * 2, 5, 15 - (i % 3) * 2); }
  r(g, '#19e0d0', 14, 80, 228, 1.5);
  const steh = (x, o, s = 1.05) => mensch(g, x, 178, s, { ...o, beine: false });
  if (art === 'harry') steh(150, HARRY); if (art === 'paar') { steh(70, SIE, .98); steh(108, ER); } if (art === 'rot') steh(196, ROT, 1);
  if (art === 'weiss') steh(92, WEISS); if (art === 'konfetti') { steh(44, SIE, .95); steh(104, ER, .98); steh(206, ROT, .95); }
  r(g, '#4a1638', 0, 132, 256, 60); r(g, '#6d2553', 0, 128, 256, 7); r(g, '#ff2e88', 0, 137, 256, 1.5);
  if (art === 'harry') { r(g, '#e6b860', 172, 116, 9, 12); r(g, '#fff', 172, 114, 9, 3); }
  for (const x of [30, 122, 226]) { r(g, '#8f86a8', x, 119, 7, 9); }
  if (art === 'konfetti') konfetti(g, 190, 0, 0, 256, 140);
}
function tuer(g, art) {
  r(g, '#0e0a1a', 0, 0, 256, 192); r(g, '#241a38', 0, 0, 256, 138);
  for (let y = 0; y < 138; y += 11) for (let x = (y / 11) % 2 ? -12 : 0; x < 256; x += 24) r(g, '#1c1430', x, y, 22, 9);
  r(g, '#151020', 0, 138, 256, 54); r(g, '#2a2044', 0, 137, 256, 2);
  r(g, '#050308', 84, 34, 88, 106); r(g, '#33204e', 90, 40, 76, 100); g.fillStyle = '#ff2e8833'; g.fillRect(96, 46, 64, 94);
  linie(g, '#ff2e88', 2, [[82, 140], [82, 32], [174, 32], [174, 140]]);
  g.font = 'bold 17px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff8dbd'; g.fillText('METROPOL', 128, 23);
  g.fillStyle = '#ff2e8826'; g.beginPath(); g.moveTo(90, 140); g.lineTo(166, 140); g.lineTo(206, 192); g.lineTo(50, 192); g.fill();
  r(g, '#3d3458', 206, 118, 26, 22); r(g, '#19e0d0', 24, 70, 34, 44); r(g, '#0e0a1a', 27, 73, 28, 38);
  const p = (o, hinten, x = 128, s = 1.1) => mensch(g, x, 170, s, { ...o, hinten });
  if (art === 'paarrein') { p(SIE, true, 108, 1.02); p(ER, true, 150); } if (art === 'paarraus') { p(SIE, false, 108, 1.02); p(ER, false, 150); }
  if (art === 'rotraus') p(ROT, false); if (art === 'weissraus') p(WEISS, false); if (art === 'weissrein') p(WEISS, true);
  if (art === 'harryrein') p(HARRY, true); if (art === 'harryraus') p(HARRY, false); if (art === 'harryzurueck') p({ ...HARRY, russ: true }, true);
  if (art === 'konfetti') { mensch(g, 112, 146, .8, SIE); mensch(g, 144, 146, .84, ER); konfetti(g, 130, 60, 44, 140, 140); }
}
export function videobild(c, band, m, t = 0) {
  const g = c.getContext('2d'); g.setTransform(c.width / 256, 0, 0, c.height / 192, 0, 0);
  (band === 'bar' ? bar : tuer)(g, szeneBei(band, m));
  // Band: Zeilen, Rauschstreifen, Farbsaum
  g.fillStyle = 'rgba(0,0,0,.2)'; for (let y = 0; y < 192; y += 3) g.fillRect(0, y, 256, 1);
  const ry = (t * 31) % 210 - 10; for (let i = 0; i < 46; i++) r(g, `rgba(255,255,255,${.08 + (i % 5) * .05})`, (i * 57 + t * 40) % 256, ry + (i % 7), 9 + (i % 4) * 5, 1);
  r(g, '#000a', 4, 172, 118, 16); g.fillStyle = '#fff'; g.font = '14px "NH Schirm", monospace'; g.textAlign = 'left';
  g.fillText(`${m < 0 ? '11.03.83' : '12.03.83'}  ${uhr(m)}`, 8, 185);
}
// Suchlauf: nächste Minute, in der sich das Bild ändert
export function suchlauf(band, m, d) {
  const b = BAENDER[band], alt = szeneBei(band, m); let n = m;
  while (n + d >= b.von && n + d <= b.bis) { n += d; if (szeneBei(band, n) !== alt) return n; }
  return n;
}
