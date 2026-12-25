// SPOILER. Bewegte Teile am Fernseher. Nur zeichnen, nichts am Zustand ändern. Ohne Weichzeichner, der NUC ist schwach.
import { KANAL, FRAGEN, PERSONEN, ROLLEN, leuchtet } from './daten.js';
import { portraet } from '../portraets.js';
import { h } from '../../../engine/ui.js';

// Eckpunkte der Platten im gerenderten Bild: Reihe 0 vorne, 7 Reihen Linien zu je 8 Punkten (links, rechts, y)
const LINIEN = [[322, 1598, 883], [408, 1512, 805], [473, 1447, 746], [525, 1395, 700], [567, 1353, 662], [601, 1319, 631], [630, 1290, 605]];
function platte(g, x, y, rand = 5) { // y = 0 hinten
  const [vl, vr, vy] = LINIEN[5 - y], [hl, hr, hy] = LINIEN[6 - y], u = (l, r, i) => l + (r - l) * i / 7, k = rand * (vr - vl) / 1276;
  g.beginPath(); g.moveTo(u(vl, vr, x) + k, vy - k * .6); g.lineTo(u(vl, vr, x + 1) - k, vy - k * .6); g.lineTo(u(hl, hr, x + 1) - k, hy + k * .6); g.lineTo(u(hl, hr, x) + k, hy + k * .6); g.closePath();
}
const mitte = (x, y) => { const [vl, vr, vy] = LINIEN[5 - y], [hl, hr, hy] = LINIEN[6 - y]; return [((vl + hl) / 2) + ((vr + hr) / 2 - (vl + hl) / 2) * (x + .5) / 7, (vy + hy) / 2]; };
const LAMPE = { LR: 335, LG: 491, LB: 648, RR: 1272, RG: 1429, RB: 1585 }, FARBE = { R: '255,40,50', G: '40,255,90', B: '60,90,255' };
function kegel(g, lx, zx, f, s) {
  const v = g.createLinearGradient(0, 215, 0, 860); v.addColorStop(0, `rgba(${f},${s})`); v.addColorStop(1, `rgba(${f},${s * .3})`);
  g.fillStyle = v; g.beginPath(); g.moveTo(lx - 14, 215); g.lineTo(lx + 14, 215); g.lineTo(zx + 215, 800); g.lineTo(zx - 215, 800); g.fill();
  g.beginPath(); g.ellipse(zx, 800, 215, 46, 0, 0, 7); g.fillStyle = `rgba(${f},${s * .8})`; g.fill();
}
export function zeichneTanz(g, t, z) {
  const takt = Math.floor(t * 1.4) % 4;
  g.globalCompositeOperation = 'lighter';
  z.pult[takt].forEach((an, k) => { if (an) { const [s, f] = KANAL[k]; kegel(g, LAMPE[s + f], s === 'L' ? 690 : 1230, FARBE[f], .3); } });
  // Kugelpunkte
  g.fillStyle = 'rgba(255,220,250,.35)';
  for (let i = 0; i < 26; i++) { const a = t * .25 + i * 2.4, x = 960 + Math.cos(a) * (260 + (i * 97) % 640), y = 330 + ((i * 61) % 240) + Math.sin(a * .7) * 20; g.fillRect(x, y, 7, 4); }
  if (z.boden) {
    for (let y = 0; y < 6; y++) for (let x = 0; x < 7; x++) if (leuchtet(takt, x, y)) { platte(g, x, y); g.fillStyle = (x + y) % 2 ? 'rgba(255,46,136,.55)' : 'rgba(25,224,208,.5)'; g.fill(); }
  } else if (z.show) {
    const p = z.tanz;
    p.weg.forEach(([x, y], i) => { platte(g, x, y); g.fillStyle = `rgba(25,224,208,${.08 + .3 * (i + 1) / p.weg.length})`; g.fill(); });
    platte(g, p.x, p.y); g.fillStyle = `rgba(255,46,136,${.65 + .2 * Math.sin(t * 6)})`; g.fill();
    platte(g, 3, 0); g.lineWidth = 5; g.strokeStyle = 'rgba(255,177,59,.9)'; g.stroke();
    g.globalCompositeOperation = 'source-over';
    const [mx, my] = mitte(p.x, p.y), s = .6 + p.y * .1; // Figur
    g.save(); g.translate(mx, my + 4); g.scale(s, s); g.fillStyle = '#f4ecff'; g.beginPath(); g.arc(0, -128, 15, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-20, -108); g.lineTo(20, -108); g.lineTo(13, -52); g.lineTo(16, 0); g.lineTo(4, 0); g.lineTo(0, -44); g.lineTo(-4, 0); g.lineTo(-16, 0); g.lineTo(-13, -52); g.fill(); g.restore();
    g.fillStyle = '#07040ecc'; g.fillRect(700, 905, 520, 62); g.fillStyle = '#19e0d0'; g.font = '44px "NH Schirm", monospace'; g.textAlign = 'center'; g.fillText(`Schritt ${p.t} · Lichtbild ${p.t % 4 + 1}`, 960, 950);
  }
  g.globalCompositeOperation = 'source-over';
}
export function zeichneKanzel(g, t, z) {
  g.globalCompositeOperation = 'lighter';
  if (z.kassette) { g.fillStyle = `rgba(255,30,50,${.10 + .05 * Math.sin(t * 3)})`; g.fillRect(780, 200, 360, 90); }
  g.fillStyle = 'rgba(255,46,136,.10)'; for (let i = 0; i < 4; i++) { const x = 560 + ((t * 40 + i * 230) % 780); g.fillRect(x, 420 + (i * 47) % 150, 46, 10); }
  g.globalCompositeOperation = 'source-over';
}
export function zeichneBuero(g, t, z) {
  // Flimmern der beiden Monitore
  for (const [x, b, k] of [[472, 165, 0], [769, 162, 1]]) {
    g.fillStyle = `rgba(20,30,60,${.32 + .1 * Math.sin(t * 9 + k)})`; g.fillRect(x, 529, b, 128);
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 12; i++) g.fillRect(x + ((i * 53 + t * 190) % (b - 30)), 531 + ((i * 29 + t * 60 + k * 40) % 122), 28, 2);
  }
  if (z.tresor) { g.save(); g.fillStyle = '#05030a'; g.fillRect(1432, 392, 172, 164); g.fillStyle = '#19e0d0'; g.globalAlpha = .5; g.fillRect(1432, 548, 172, 4); g.restore(); }
  if (z.spurOk) for (const x of [1790, 1944]) { g.save(); g.translate(x, 615); g.scale(.85, 1); g.rotate(-t * 2.2); g.fillStyle = 'rgba(10,6,16,.75)'; for (let i = 0; i < 3; i++) { g.rotate(2.0944); g.fillRect(-8, 20, 16, 34); } g.restore(); }
}

let koepfe = null;
const ladeKoepfe = () => (koepfe ??= Object.fromEntries([...Object.keys(PERSONEN), 'vicky'].map((id) => {
  let s = portraet(id); if (!s.includes('xmlns=')) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); if (!/<svg[^>]*\swidth=/.test(s)) s = s.replace('<svg', '<svg width="300" height="360"');
  const b = new Image(); b.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); return [id, b];
})));
function zeile(g, s, x, y, max) { let p = 34; do g.font = `600 ${p}px "NH Chakra", sans-serif`; while (g.measureText(s).width > max && --p > 24); g.fillText(s, x, y); }
export function zeichneSendung(g, t, z) {
  const k = ladeKoepfe();
  g.fillStyle = 'rgba(7,4,14,.72)'; g.fillRect(0, 300, 1920, 780);
  g.fillStyle = `rgba(255,30,50,${.16 + .1 * Math.sin(t * 3)})`; g.fillRect(780, 200, 360, 90);
  g.textAlign = 'center';
  Object.entries(PERSONEN).forEach(([id, name], i) => {
    const m = 330 + i * 420, x = m - 113, a = z.anklage[id] || {}, fertig = a.wahl && a.beweis;
    if (k[id].complete && k[id].naturalWidth) g.drawImage(k[id], x, 306, 226, 271); else { g.fillStyle = '#2a1450'; g.fillRect(x, 306, 226, 271); }
    g.lineWidth = 6; g.strokeStyle = fertig ? '#19e0d0' : '#ff2e88'; g.strokeRect(x, 306, 226, 271);
    g.fillStyle = '#fff'; zeile(g, name, m, 618, 400); g.fillStyle = fertig ? '#19e0d0' : '#ff8dbd'; zeile(g, a.wahl ? ROLLEN[a.wahl] : 'Rolle offen', m, 658, 400);
  });
  // Unter y = 760 blendet der Rahmen seine Meldungen ein
  ['vicky', 'band', 'lieder'].forEach((id, i) => {
    const a = z.anklage[id] || {}, x = 60 + i * 610; g.fillStyle = '#170c2bee'; g.fillRect(x, 676, 580, 88); g.strokeStyle = a.wahl && a.beweis ? '#19e0d0' : '#7c2160'; g.lineWidth = 3; g.strokeRect(x, 676, 580, 88);
    g.fillStyle = '#ff8dbd'; zeile(g, FRAGEN[id].frage, x + 290, 712, 560); g.fillStyle = '#f4ecff'; zeile(g, a.wahl ? FRAGEN[id].wahl[a.wahl] : 'noch offen', x + 290, 750, 560);
  });
}
// Schlussbild: Vicky im Scheinwerfer auf der Tanzfläche
export function karteAuftritt(el, api) {
  el.append(h('div', { style: { position: 'absolute', inset: 0, background: `url(${api.basis}tanz.jpg) center/cover`, filter: 'brightness(.55)' } }),
    h('div', { style: { position: 'absolute', inset: 0, background: 'linear-gradient(100deg,transparent 42%,#ffd9ee55 49%,#ffd9ee66 51%,transparent 58%)', mixBlendMode: 'screen' } }),
    h('div', { style: { position: 'absolute', left: '785px', top: '110px', width: '350px', height: '420px', borderRadius: '12px', overflow: 'hidden', border: '5px solid #ff2e88', boxShadow: '0 0 70px #ff2e88' }, html: portraet('vicky') }));
}
