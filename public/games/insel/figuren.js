// Flexo Inselhüpfer – gezeichnete Tierfiguren für die Minispiele (dieselben Tiere wie im Kart-Spiel).
// Jede Haltung wird einmal in ein eigenes Bild gemalt und danach nur noch kopiert, das schont den NUC.
// Nullpunkt ist die Hüfte: Oberkörper und Kopf liegen darüber (bis etwa −165), die Füße darunter (bis +30).
import { CHARS } from '../kart/chars.js';

const INK = '#35203a';
const SW = 280, SH = 330, OX = 140, OY = 270, RES = 2;
const LOOK = {
  fuchs:   { fur: '#f5802a', hi: '#ffab5c', lo: '#c9550f', belly: '#fff3e2' },
  igel:    { fur: '#f0c896', hi: '#ffe3bd', lo: '#cf9a62', belly: '#fff0d8' },
  pinguin: { fur: '#34466e', hi: '#5871a6', lo: '#202c4c', belly: '#ffffff' },
  frosch:  { fur: '#58c94f', hi: '#94ec7e', lo: '#2f9438', belly: '#eafbbf' },
  hase:    { fur: '#f3e8ee', hi: '#ffffff', lo: '#cbb5c6', belly: '#ffffff' },
  baer:    { fur: '#a56a3c', hi: '#cc935f', lo: '#744322', belly: '#f0cfa2' },
};

function paint(c, animal, color, mood, arms, feet) {
  const L = LOOK[animal] || LOOK.baer;
  c.lineJoin = c.lineCap = 'round';
  const ink = (w = 4) => { c.strokeStyle = INK; c.lineWidth = w; c.stroke(); };
  const shade = (x, y, r, hi = L.hi, mid = L.fur, lo = L.lo) => {
    const gr = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.15);
    gr.addColorStop(0, hi); gr.addColorStop(0.5, mid); gr.addColorStop(1, lo);
    return gr;
  };
  const oval = (x, y, rx, ry, fill, rot = 0, line = 4) => {
    c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fillStyle = fill; c.fill(); if (line) ink(line);
  };
  const shape = (pts, fill, line = 4) => { // [x, y] = Ecke, [cx, cy, x, y] = Kurve
    c.beginPath(); c.moveTo(...pts[0]);
    for (const p of pts.slice(1)) p.length === 2 ? c.lineTo(...p) : c.quadraticCurveTo(...p);
    c.closePath(); c.fillStyle = fill; c.fill(); if (line) ink(line);
  };
  const both = (fn) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); fn(s); c.restore(); } };
  const HY = -108; // Kopfmitte

  // hinter dem Körper
  if (animal === 'fuchs') {
    shape([[20, 8], [96, 16, 92, -46], [92, -80, 66, -86], [70, -40, 20, -22]], shade(66, -30, 50));
    shape([[92, -46], [92, -80, 66, -86], [69, -64, 66, -52], [80, -58, 92, -46]], '#fff3e2', 3);
  }
  if (animal === 'igel') {
    c.beginPath();
    for (let i = 0; i <= 34; i++) {
      const a = Math.PI * 0.86 + (i / 34) * Math.PI * 1.28, r = i % 2 ? 80 : 58;
      c.lineTo(Math.cos(a) * r * 0.98, HY + 14 + Math.sin(a) * r);
    }
    c.lineTo(48, 0); c.lineTo(-48, 0); c.closePath();
    c.fillStyle = shade(0, HY + 10, 80, '#a2704a', '#6f4527', '#45280f'); c.fill(); ink();
  }
  if (animal === 'hase') both(() => {
    shape([[10, HY - 30], [2, HY - 88, 24, HY - 98], [46, HY - 92, 36, HY - 28]], shade(22, HY - 60, 40));
    shape([[17, HY - 36], [14, HY - 76, 24, HY - 84], [34, HY - 76, 29, HY - 34]], '#ff9fc0', 0);
  });
  if (feet) both(() => oval(24, 22, 23, 12, animal === 'pinguin' ? '#ffa630' : shade(24, 20, 22)));

  // Körper, Bauch, Schal in Spielerfarbe
  oval(0, -30, 46, 52, shade(0, -30, 52));
  oval(0, -20, 30, 37, L.belly, 0, 0);
  const arm = () => {
    if (arms === 'up') shape([[30, -60], [92, -84, 70, -170], [60, -188, 46, -174], [62, -112, 22, -40]], shade(60, -110, 60));
    else if (arms === 'ring') shape([[32, -58], [76, -48, 84, -14], [80, 2, 66, -4], [58, -24, 28, -30]], shade(58, -28, 40));
    else shape([[34, -58], [66, -42, 62, -6], [52, 8, 42, -4], [42, -20, 32, -30]], shade(50, -28, 36));
  };
  if (arms !== 'up') both(arm);

  // Ohren
  if (animal === 'fuchs') both(() => {
    shape([[14, HY - 38], [44, HY - 96], [52, HY - 14]], shade(38, HY - 50, 40));
    shape([[34, HY - 77], [44, HY - 96], [47, HY - 66]], '#4a2b2b', 0);
    shape([[24, HY - 42], [39, HY - 68], [44, HY - 30]], '#ffd9bd', 0);
  });
  if (animal === 'baer') both(() => { oval(38, HY - 38, 19, 19, shade(38, HY - 38, 20)); oval(38, HY - 36, 10, 10, '#e7b98a', 0, 0); });
  if (animal === 'igel') both(() => oval(40, HY - 26, 12, 12, shade(40, HY - 26, 12)));
  if (animal === 'frosch') both(() => oval(27, HY - 40, 21, 21, shade(27, HY - 40, 22)));

  // Kopf
  oval(0, HY, 56, 50, shade(0, HY, 56));
  if (animal === 'fuchs') both(() => shape([[0, HY + 48], [50, HY + 40, 54, HY + 2], [26, HY + 2, 0, HY + 20]], '#fff3e2', 0));
  if (animal === 'pinguin') { both(() => oval(20, HY + 2, 25, 31, '#fff', 0, 0)); oval(0, HY + 22, 33, 22, '#fff', 0, 0); }
  if (animal === 'baer') oval(0, HY + 20, 27, 20, '#f0cfa2', 0, 0);
  if (animal === 'hase') both(() => oval(12, HY + 20, 15, 12, '#fff', 0, 0));
  c.beginPath(); c.ellipse(0, HY, 56, 50, 0, 0, Math.PI * 2); ink();
  if (animal === 'igel') shape([[-50, HY - 20], [-36, HY - 34], [-26, HY - 22], [-13, HY - 40], [0, HY - 25], [13, HY - 40], [26, HY - 22], [36, HY - 34], [50, HY - 20], [30, HY - 58, 0, HY - 56], [-30, HY - 58, -50, HY - 20]], '#6f4527', 3);
  // Glanz am Kopf
  c.save(); c.globalAlpha = 0.3; c.fillStyle = '#fff'; c.translate(-22, HY - 28); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, 15, 7, 0, 0, Math.PI * 2); c.fill(); c.restore();
  // Bäckchen
  both(() => { c.globalAlpha = 0.5; oval(37, HY + 16, 10, 7, '#ff7d8e', 0, 0); c.globalAlpha = 1; });
  // Schal
  shape([[-38, -68], [0, -48, 38, -68], [45, -58, 39, -50], [0, -30, -39, -50], [-45, -58, -38, -68]], color);
  shape([[14, -48], [36, -52], [40, -18], [20, -16]], color);
  if (arms === 'up') both(arm);

  const soot = mood === 'russ';
  if (soot) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(38,30,44,.78)'; c.fillRect(-OX, -OY, SW, SH); c.globalCompositeOperation = 'source-over'; }

  // Augen
  const ex = animal === 'frosch' ? 27 : 21, ey = animal === 'frosch' ? HY - 42 : HY - 6;
  both((s) => {
    if (soot) {
      oval(ex, ey, 14, 14, '#fff', 0, 0);
      c.beginPath(); c.moveTo(ex - 6, ey - 6); c.lineTo(ex + 6, ey + 6); c.moveTo(ex + 6, ey - 6); c.lineTo(ex - 6, ey + 6); ink(4);
    } else if (mood === 'jubel') { c.beginPath(); c.arc(ex, ey + 5, 10, Math.PI * 1.1, Math.PI * 1.9); ink(6); }
    else if (mood === 'panik') {
      oval(ex, ey, 15, 17, '#fff', 0, 3); oval(ex, ey, 5, 6, INK, 0, 0);
      c.beginPath(); c.moveTo(ex - 11, ey - 27); c.lineTo(ex + 11, ey - 21); ink(5);
    } else {
      if (animal === 'frosch') oval(ex, ey, 15, 15, '#fff', 0, 0);
      oval(ex, ey, 9, 12, INK, 0, 0); oval(ex - 3 * s, ey - 4, 3.5, 4, '#fff', 0, 0);
    }
  });
  // Nase und Schnabel
  const my = HY + (animal === 'pinguin' ? 30 : 25);
  if (animal === 'pinguin') shape([[-15, HY + 8], [0, HY - 2, 15, HY + 8], [8, HY + 22, 0, HY + 25], [-8, HY + 22, -15, HY + 8]], '#ffa630', 3);
  else if (animal === 'frosch') both(() => oval(6, HY - 2, 2.5, 2.5, '#256e2c', 0, 0));
  else oval(0, HY + 10, animal === 'hase' ? 7 : 10, animal === 'hase' ? 5 : 7, animal === 'hase' ? '#ff7fa8' : INK, 0, 0);
  // Mund
  c.beginPath();
  if (soot) { c.moveTo(-14, my + 5); c.quadraticCurveTo(-7, my - 4, 0, my + 4); c.quadraticCurveTo(7, my + 12, 14, my + 3); c.strokeStyle = '#fff'; c.lineWidth = 4; c.stroke(); }
  else if (mood === 'panik') { if (animal !== 'pinguin') oval(0, my + 6, 9, 11, '#7a1f35', 0, 3); else { c.ellipse(0, my + 4, 7, 6, 0, 0, Math.PI * 2); c.fillStyle = '#7a1f35'; c.fill(); ink(3); } }
  else if (mood === 'jubel') { c.moveTo(-17, my - 3); c.quadraticCurveTo(0, my + 2, 17, my - 3); c.quadraticCurveTo(12, my + 19, 0, my + 19); c.quadraticCurveTo(-12, my + 19, -17, my - 3); c.fillStyle = '#7a1f35'; c.fill(); ink(3); }
  else {
    const w = animal === 'frosch' ? 26 : 13;
    c.moveTo(-w, my - 2); c.quadraticCurveTo(0, my + 13, w, my - 2); ink(4);
    if (animal === 'hase') { c.fillStyle = '#fff'; c.fillRect(-6, my + 5, 12, 9); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(-6, my + 5, 12, 9); }
  }
}

const cache = new Map();
// mood: froh | panik | jubel | russ     arms: ab | up | ring
export function figur(g, p, x, y, s, { mood = 'froh', arms = 'ab', feet = true, rot = 0, sx = 1, sy = 1 } = {}) {
  const animal = CHARS[p.char] ? CHARS[p.char].animal : 'baer';
  const key = [animal, p.color, mood, arms, feet].join();
  let img = cache.get(key);
  if (!img) {
    img = document.createElement('canvas'); img.width = SW * RES; img.height = SH * RES;
    const c = img.getContext('2d'); c.scale(RES, RES); c.translate(OX, OY);
    paint(c, animal, p.color, mood, arms, feet);
    cache.set(key, img);
  }
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s * sx, s * sy);
  g.drawImage(img, -OX, -OY, SW, SH);
  g.restore();
}
