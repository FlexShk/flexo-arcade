// Feinschliff für die Rebhuhnwegstraße: alles, was über die einfachen Deko-Regeln hinausgeht.
// Wird von der Engine einmal aufgerufen, wenn Fahrbahn, Banden und Deko schon stehen.
// Vorbilder aus öffentlichen Beschreibungen von Linz-Pichling: 30er- und Fahrverbotszone, Bus 11/19/105,
// einseitige Allee zur B1, Beachbar Tortuga und Aquapark am Pichlinger See, Zentrum und Seelsorgezentrum
// der solarCity. Wohnhäuser, übrige Geschäfte und Werbetafeln sind erfunden.
import * as THREE from 'three';
import { propGeometry, propInfo } from '../engine/props.js';
import { VC_MAT, VC_MAT_FLAT } from '../engine/bake.js';
import { canvasTex } from '../engine/track.js';
import '../engine/props-ort.js';

// ---------------------------------------------------------------- Schilder und Bodenbilder
// Alles in EINER Textur und EINEM Netz -> ein Zeichenaufruf für sämtliche Schriften der Strecke.
const text = (g, t, x, y, px, color, max) => { g.fillStyle = color; g.font = `bold ${px}px system-ui, "DejaVu Sans", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y, max); };
const plate = (t, bg, fg, border, px) => (g, w, h) => {
  g.fillStyle = border || fg; g.fillRect(0, 0, w, h); g.fillStyle = bg; g.fillRect(6, 6, w - 12, h - 12);
  const L = t.split('\n'); L.forEach((l, i) => text(g, l, w / 2, h * (i + 0.5) / L.length + (L.length > 1 ? (0.5 - i) * h * 0.06 : 3), px || h * 0.6 / L.length, fg, w - 28));
};
function partridge(g, x, y, s) {        // gemaltes Rebhuhn, Blick nach rechts
  const e = (c, dx, dy, rx, ry, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, r, 0, 7); g.fill(); };
  e('#6b5a48', -44, 0, 24, 12, 0.5); e('#9a8a78', 0, 0, 48, 34); e('#7a4a30', 6, 12, 20, 14); e('#6b5a48', -10, -6, 28, 16, 0.3); e('#a8987f', 40, -34, 20, 19); e('#e8833a', 48, -32, 13, 12); e('#111', 47, -38, 3.5, 3.5);
  g.fillStyle = '#555'; g.beginPath(); g.moveTo(x + 58 * s, y - 37 * s); g.lineTo(x + 73 * s, y - 30 * s); g.lineTo(x + 58 * s, y - 26 * s); g.fill();
  g.strokeStyle = '#c4703a'; g.lineWidth = 5 * s; for (const d of [-8, 12]) { g.beginPath(); g.moveTo(x + d * s, y + 30 * s); g.lineTo(x + d * s, y + 52 * s); g.lineTo(x + (d + 12) * s, y + 52 * s); g.stroke(); }
}
const ad = (l1, l2, c1, c2, fg, art) => (g, w, h) => {
  const q = g.createLinearGradient(0, 0, w, h); q.addColorStop(0, c1); q.addColorStop(1, c2); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  art(g, w - h * 0.52, h * 0.5, h / 256); text(g, l1, (w - h) / 2 + 14, h * 0.38, h * 0.21, fg, w - h * 1.05); text(g, l2, (w - h) / 2 + 14, h * 0.67, h * 0.115, fg, w - h * 1.05);
};
const circ = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const SIGNS = {
  rebhuhnweg: [512, 96, plate('Rebhuhnweg', '#1f4fa8', '#ffffff')],
  drosselweg: [512, 96, plate('Drosselweg', '#1f4fa8', '#ffffff')],
  moewenweg: [512, 96, plate('Möwenweg', '#1f4fa8', '#ffffff')],
  pichlinger: [512, 96, plate('Pichlinger Straße', '#1f4fa8', '#ffffff', '#ffffff', 50)],
  wiener: [512, 96, plate('Wiener Straße', '#1f4fa8', '#ffffff', '#ffffff', 56)],
  mooslander: [512, 96, plate('Mooslanderweg', '#1f4fa8', '#ffffff', '#ffffff', 54)],
  zone30: [192, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 5; g.strokeRect(5, 5, w - 10, h - 10); circ(g, '#e8202a', 96, 102, 76); circ(g, '#fff', 96, 102, 56); text(g, '30', 96, 106, 70, '#111'); text(g, 'ZONE', 96, 218, 46, '#111'); }],
  anrainer: [192, 256, (g, w) => { circ(g, '#e8202a', 96, 90, 88); circ(g, '#fff', 96, 90, 62); g.fillStyle = '#fff'; g.fillRect(0, 184, w, 72); g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(3, 187, w - 6, 66); text(g, 'ausgenommen', w / 2, 205, 21, '#111'); text(g, 'Anrainer u. Radfahrer', w / 2, 233, 21, '#111', w - 14); }],
  bus: [192, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); circ(g, '#2a9a4a', 96, 62, 54); circ(g, '#ffd23f', 96, 62, 44); text(g, 'H', 96, 66, 64, '#2a9a4a'); text(g, 'Pichling', 96, 142, 38, '#111'); text(g, '11 · 19 · 105', 96, 190, 28, '#1f4fa8'); }],
  tram: [512, 128, plate('Linie 2 · solarCity', '#e8202a', '#ffffff', '#ffffff', 52)],
  volkshaus: [512, 96, plate('Volkshaus', '#4a9c58', '#ffffff', '#ffffff', 60)],
  tafel: [512, 192, (g, w, h) => {                       // schwarze Tafelwand mit Kreidezeichnungen
    g.fillStyle = '#25252b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f4f4f0'; g.lineWidth = 4; g.lineCap = 'round';
    const L = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    L(60, 170, 66, 110, 80, 66); for (const [x, y] of [[36, 48], [30, 76], [122, 44], [130, 74], [84, 28]]) { g.beginPath(); g.moveTo(80, 66); g.quadraticCurveTo((80 + x) / 2, Math.min(66, y) - 14, x, y); g.stroke(); }
    L(170, 140, 262, 140, 244, 166, 188, 166, 170, 140); L(214, 140, 214, 44, 256, 128, 214, 128); L(206, 128, 206, 60, 178, 128, 206, 128);
    g.beginPath(); g.arc(340, 100, 46, Math.PI, 0); g.stroke(); L(294, 100, 386, 100); L(340, 54, 340, 168); L(420, 168, 480, 100); L(420, 120, 480, 168);
    g.beginPath(); g.arc(456, 48, 20, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const c = Math.cos(i * 0.785), s = Math.sin(i * 0.785); L(456 + c * 27, 48 + s * 27, 456 + c * 38, 48 + s * 38); }
  }],
  aquapark: [512, 128, plate('AQUAPARK', '#2a7fe0', '#ffffff', '#ffffff', 80)],
  tortuga: [768, 224, (g, w, h) => {
    g.fillStyle = '#5a3418'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a4a22'; for (let i = 0; i < 4; i++) g.fillRect(8, 8 + i * 53, w - 16, 48);
    const x = 112, y = 112, e = (c, a, b, p, q, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + a, y + b, p, q, t, 0, 7); g.fill(); };   // Schildkröte von oben
    for (const [a, b, t] of [[-48, -46, 0.7], [48, -46, -0.7], [-44, 48, -0.7], [44, 48, 0.7]]) e('#7ce08a', a, b, 32, 14, t); e('#7ce08a', 0, -76, 19, 23); e('#2f8f5a', 0, 0, 58, 62); e('#4cc07a', 0, 0, 24, 26); for (let i = 0; i < 6; i++) e('#4cc07a', Math.cos(i * 1.047) * 40, Math.sin(i * 1.047) * 43, 11, 12);
    text(g, 'TORTUGA', 466, 88, 116, '#ffd860', 520); text(g, 'Cocktail- & Beachbar', 466, 172, 46, '#ffffff', 520);
  }],
  ort: [512, 192, plate('Linz-Pichling', '#ffffff', '#111111', '#1f4fa8', 68)],
  bahnhof: [512, 96, plate('Linz Pichling', '#1f4fa8', '#ffffff')],
  wegLinz: [512, 160, plate('↑  Linz', '#1f4fa8', '#ffffff')],
  wegAsten: [512, 160, plate('A1  Asten ↗', '#1f4fa8', '#ffffff')],
  wegSee: [512, 160, plate('↑ Pichlinger See', '#7a4a22', '#ffffff', '#ffffff', 58)],
  tankstelle: [512, 96, plate('TANK & TRATSCH', '#ff7a1a', '#ffffff', '#ffffff', 52)],
  markt: [512, 96, plate('Greißlerei am Eck', '#3a9a46', '#ffffff', '#ffffff', 50)],
  baecker: [512, 96, plate('Bäckerei Kipferl', '#8a4a22', '#ffe8b0', '#ffe8b0', 50)],
  hofladen: [512, 192, plate('Hofladen\nErdäpfel · Eier · Most', '#fff4dc', '#6b3f1a', '#8a5a30', 52)],
  blumen: [512, 192, plate('Blumen zum\nSelberpflücken', '#ffd23f', '#a01850', '#a01850', 60)],
  strand: [512, 128, plate('Strandbad Pichling', '#ffffff', '#1f7fc8', '#1f7fc8', 48)],
  solar: [512, 128, plate('solarCity', '#ffd23f', '#24304a', '#24304a', 80)],
  bravo: [512, 128, plate('HOPP HOPP HOPP!', '#ffffff', '#e8202a', '#2e86ff', 54)],
  gas: [512, 128, plate('GIB GAS!', '#3ccf4e', '#ffffff', '#ffffff', 84)],
  adReifen: [640, 256, ad('Strizzis Reifen', 'Rund muss es sein!', '#ff9a3a', '#e8482a', '#ffffff', (g, x, y, s) => { circ(g, '#222', x, y, 92 * s); circ(g, '#d8dce4', x, y, 50 * s); for (let i = 0; i < 5; i++) circ(g, '#555', x + Math.cos(i * 1.257) * 30 * s, y + Math.sin(i * 1.257) * 30 * s, 9 * s); })],
  adLimo: [640, 256, ad('Quaktus-Limo', 'Grün. Spritzig. Quak!', '#b8f060', '#3aa850', '#0e4a26', (g, x, y, s) => { g.fillStyle = '#e8fff0'; g.fillRect(x - 46 * s, y - 62 * s, 92 * s, 150 * s); g.fillStyle = '#7ce04a'; g.fillRect(x - 38 * s, y - 28 * s, 76 * s, 108 * s); g.fillStyle = '#ff4f8b'; g.fillRect(x + 8 * s, y - 105 * s, 12 * s, 130 * s); circ(g, '#ffd23f', x - 44 * s, y - 60 * s, 28 * s); })],
  adEis: [640, 256, ad('Frack-Franz-Eis', 'Kühl wie ein Pinguin', '#a8e4ff', '#3a8ae0', '#0e2a5a', (g, x, y, s) => { g.fillStyle = '#e0a050'; g.beginPath(); g.moveTo(x - 46 * s, y); g.lineTo(x + 46 * s, y); g.lineTo(x, y + 108 * s); g.fill(); circ(g, '#ff9ec7', x - 24 * s, y - 14 * s, 36 * s); circ(g, '#fff2c0', x + 24 * s, y - 14 * s, 36 * s); circ(g, '#8a5a30', x, y - 56 * s, 36 * s); })],
  adVogel: [640, 256, ad('Achtung, Rebhuhn!', 'Bitte Vorrang geben', '#fff0b0', '#f0b840', '#5a3010', (g, x, y, s) => partridge(g, x, y + 6 * s, 1.45 * s))],
  vogel: [192, 176, (g, w, h) => { const t = (a, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(w / 2, a); g.lineTo(w - a, h - a * 0.6); g.lineTo(a, h - a * 0.6); g.fill(); }; t(2, '#e8202a'); t(24, '#ffffff'); partridge(g, w / 2 - 4, h * 0.68, 0.5); }],
  dreissig: [160, 256, (g, w, h) => { g.save(); g.scale(1, 1.6); circ(g, '#ffffff', w / 2, 80, 78); circ(g, '#5a5f6b', w / 2, 80, 62); text(g, '30', w / 2, 84, 82, '#ffffff'); g.restore(); }],
  zebra: [512, 128, (g, w, h) => { g.fillStyle = '#f4f4f4'; for (let i = 0; i < 10; i++) g.fillRect(i * w / 10 + 8, 0, w / 10 - 20, h); }],
  kanal: [96, 96, (g) => { circ(g, '#3a3e48', 48, 48, 46); circ(g, '#7a808c', 48, 48, 38); g.fillStyle = '#4a4e58'; for (let i = 0; i < 5; i++) g.fillRect(16, 20 + i * 13, 64, 5); }],
  flick: [128, 128, (g) => { g.fillStyle = '#4a4e5a'; g.beginPath(); g.moveTo(6, 14); g.lineTo(118, 4); g.lineTo(124, 110); g.lineTo(60, 124); g.lineTo(10, 112); g.fill(); }],
  tempelhupf: [128, 384, (g) => { g.strokeStyle = '#ffffff'; g.lineWidth = 7; const b = (x, y, n, c) => { g.fillStyle = c; g.fillRect(x, y, 56, 56); g.strokeRect(x, y, 56, 56); text(g, n, x + 28, y + 30, 40, '#fff'); }; b(36, 320, '1', '#ff4f8b'); b(36, 262, '2', '#2e86ff'); b(8, 204, '3', '#3ccf4e'); b(66, 204, '4', '#ff7a1a'); b(36, 146, '5', '#9b59ff'); b(8, 88, '6', '#ff4f8b'); b(66, 88, '7', '#2e86ff'); b(36, 30, '8', '#ff7a1a'); }],
};

class SignSheet {
  constructor(track) {
    this.t = track; this.pos = []; this.nor = []; this.uv = []; this.cell = {};
    const W = 2048, P = 8; let x = 0, y = 0, row = 0;
    for (const [k, [w, h]] of Object.entries(SIGNS).sort((a, b) => b[1][1] - a[1][1])) {
      if (x + w + P > W) { x = 0; y += row + P; row = 0; }
      this.cell[k] = [x, y, w, h]; x += w + P; row = Math.max(row, h);
    }
    this.W = W; this.H = y + row;
  }
  // vier Ecken: unten links, unten rechts, oben links, oben rechts; v0..v1 = Ausschnitt in der Höhe
  quad(key, A, B, C, D, n, v0 = 0, v1 = 1) {
    const [x, y, w, h] = this.cell[key], u0 = x / this.W, u1 = (x + w) / this.W, v = (f) => 1 - (y + h - f * h) / this.H, a = v(v0), b = v(v1);
    this.pos.push(...A, ...B, ...C, ...B, ...D, ...C); this.uv.push(u0, a, u1, a, u0, b, u1, a, u1, b, u0, b);
    for (let i = 0; i < 6; i++) this.nor.push(...n);
  }
  // Schrifttafel, Mitte bei (x, y, z), Vorderseite Richtung ry
  face(key, x, y, z, ry, w, h, off = 0.07) {
    const c = Math.cos(ry), s = Math.sin(ry), p = (a, b) => [x + c * a + s * off, y + b, z - s * a + c * off];
    this.quad(key, p(-w / 2, -h / 2), p(w / 2, -h / 2), p(-w / 2, h / 2), p(w / 2, h / 2), [s, 0, c]);
  }
  // Bild auf der Fahrbahn, folgt Höhe und Kurve; Oberkante zeigt in Fahrtrichtung
  road(key, s, lat, w, len, lift = 0.075) {
    const m = this.t.main, n = Math.max(1, Math.round(len / 1.5)), p = (q, l) => { const v = m.point(s - len / 2 + len * q / n, l); return [v.x, v.y + lift, v.z]; };
    for (let i = 0; i < n; i++) this.quad(key, p(i, lat - w / 2), p(i, lat + w / 2), p(i + 1, lat - w / 2), p(i + 1, lat + w / 2), [0, 1, 0], i / n, (i + 1) / n);
  }
  finish() {
    const tex = canvasTex(this.W, this.H, (g) => { for (const [k, [x, y, w, h]] of Object.entries(this.cell)) { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); SIGNS[k][2](g, w, h); g.restore(); } });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    const mat = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5 });
    const mesh = new THREE.Mesh(geo, mat); mesh.name = 'schilder';
    this.t.root.add(mesh); this.t.own.push(tex, geo, mat);
  }
}

// ---------------------------------------------------------------- Aufbau
export function details(t) {
  const m = t.main, R = t.rand, S = new SignSheet(t);
  const half = (s) => m.W[m.idxAt(s)] / 2;
  const zone = (id) => t.zones.find((z) => z.id === id);
  const face = (i, sg) => Math.atan2(-sg * m.NX[i], -sg * m.NZ[i]);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const PASTEL = ['#ffffff', '#fff6e4', '#ffffff', '#ffeed0', '#f4f0ea', '#fff4b8', '#ffe4d0', '#e8f2ea'];   // überwiegend helle Häuser wie im Luftbild
  const CARS = ['#e8402f', '#2e7be0', '#ffffff', '#ffc832', '#4ab05a', '#8a92a0', '#ff8ab8', '#38c0c0'];
  const NATURE = ['tree', 'tree2', 'treeBloom', 'treeFruit', 'pine', 'poplar', 'bush', 'solarTree', 'corn', 'wheatStack', 'hayBale', 'grove', 'grain', 'sunflower'];

  // Bäume und Kleinzeug entfernen, wo ein großes Bauteil hinkommt
  const clearArea = (x, z, r) => {
    for (const tile of t.tiles.values()) for (const kind of NATURE) {
      const L = tile.inst.get(kind); if (!L) continue;
      for (let o = L.length - 8; o >= 0; o -= 8) if ((L[o] - x) ** 2 + (L[o + 2] - z) ** 2 < r * r) L.splice(o, 8);
      if (!L.length) tile.inst.delete(kind);
    }
  };
  // Bauteil neben der Strecke: off = Meter ab Fahrbahnrand (negativ = links), turn = zusätzliche Drehung
  const put = (kind, s, off, { turn = 0, clear, tint = null, scale = 1, area = 0 } = {}) => {
    const i = m.idxAt(s), sg = Math.sign(off), lat = off + sg * half(s), ry = face(i, sg) + turn, info = propInfo(kind);
    const p = m.point(s, lat), y = t.terrainY(p.x, p.z);
    if (t.clearance(p.x, p.z) < (clear ?? Math.max(3.6, info.r + 1)) || t.waterAt(p.x, p.z) > -Infinity) return null;
    if (area) clearArea(p.x, p.z, area);
    t.place(kind, p.x, y, p.z, ry, scale, scale, scale, tint);
    if (info.base) t.place('plinth', p.x, y, p.z, ry, info.base[0], 1, info.base[1]);
    // Punkt im Bauteil -> Welt
    const local = (lx, lz) => [p.x + Math.cos(ry) * lx + Math.sin(ry) * lz, p.z - Math.sin(ry) * lx + Math.cos(ry) * lz];
    return { x: p.x, y, z: p.z, ry, i, s, local, along: Math.sign(Math.cos(ry) * m.TX[i] - Math.sin(ry) * m.TZ[i]) };
  };
  // Weg oder Platz, der sich auf das Gelände legt (kommt ins Fahrbahn-Netz der Kachel, kostet keinen Zeichenaufruf)
  const drape = (x0, z0, x1, z1, w, color) => {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(len / 2)), k = Math.max(1, Math.ceil(w / 2.5)), dx = (x1 - x0) / len, dz = (z1 - z0) / len, c = new THREE.Color(color);
    const P = (a, b) => { const d = len * a / n, l = w * (b / k - 0.5), x = x0 + dx * d - dz * l, z = z0 + dz * d + dx * l; return [x, t.terrainY(x, z) + 0.13, z]; };
    for (let a = 0; a < n; a++) for (let b = 0; b < k; b++) {
      const A = P(a, b), B = P(a, b + 1), C = P(a + 1, b), D = P(a + 1, b + 1), tile = t.tileAt(A[0], A[2]);
      tile.pos.push(...A, ...B, ...C, ...B, ...D, ...C); for (let q = 0; q < 6; q++) tile.col.push(c.r, c.g, c.b);
    }
  };
  // Ein Stück Bande gegen ein Gartentor tauschen (nur optisch, die Bande bleibt fest)
  const gateAt = (x, z) => {
    let best = null;
    for (const tile of t.tiles.values()) for (const kind of ['hedge', 'picket', 'gardenWall']) {
      const L = tile.inst.get(kind) || [];
      for (let o = 0; o < L.length; o += 8) { const d = (L[o] - x) ** 2 + (L[o + 2] - z) ** 2; if (d < 12 && (!best || d < best.d)) best = { d, tile, kind, L, o }; }
    }
    if (!best) return;
    const v = best.L.splice(best.o, 8); if (!best.L.length) best.tile.inst.delete(best.kind);
    t.place('gate', v[0], v[1], v[2], v[3], v[4], 1, 1);
  };
  // Schild auf Pfosten; dir: 'fahrer' (zum Gegenverkehr der Fahrtrichtung) oder 'strasse'
  const sign = (key, s, off, { w, h, y = 2.4, dir = 'fahrer', both = false } = {}) => {
    const i = m.idxAt(s), sg = Math.sign(off), p = m.point(s, off + sg * half(s)), g = t.terrainY(p.x, p.z);
    const ry = dir === 'fahrer' ? m.heading(i) + Math.PI + sg * 0.12 : face(i, sg);
    const c = Math.cos(ry), sn = Math.sin(ry);
    if (t.clearance(p.x, p.z) < 1.8) return;
    if (key !== 'vogel') t.place('board', p.x, g + y, p.z, ry, w + 0.12, h + 0.12, 1);
    for (const q of w > 1.6 ? [-1, 1] : [0]) t.place('signPost', p.x + c * q * w * 0.38 - sn * 0.08, g, p.z - sn * q * w * 0.38 - c * 0.08, 0, w > 4 ? 2 : 1, y + h * 0.3, w > 4 ? 2 : 1);
    S.face(key, p.x, g + y, p.z, ry, w, h); if (both) S.face(key, p.x, g + y, p.z, ry + Math.PI, w, h);
  };
  // bewegte Bauteile: n Stück, fn(i, time, o) setzt o.position / o.rotation / o.scale
  const moving = (kind, n, fn, tints) => {
    const info = propInfo(kind), mesh = new THREE.InstancedMesh(propGeometry(kind), info.flat ? VC_MAT_FLAT : VC_MAT, n), o = new THREE.Object3D(), c = new THREE.Color();
    o.rotation.order = 'YXZ';
    mesh.name = kind;
    if (tints) for (let i = 0; i < n; i++) mesh.setColorAt(i, c.set(tints[i % tints.length]));
    const run = (time) => { for (let i = 0; i < n; i++) { fn(i, time, o); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); } mesh.instanceMatrix.needsUpdate = true; };
    run(0); mesh.computeBoundingSphere(); mesh.boundingSphere.radius += 60;   // Spielraum für die Bewegung
    t.root.add(mesh); t.dynamic.push(run);
  };
  // Gehsteig zwischen Randstein und Bande
  const pavement = (id, c1, c2) => {
    const zi = zone(id).index;
    for (const sg of [-1, 1]) { const wall = sg > 0 ? m.WALL_R : m.WALL_L; t.ribbon(m, (i) => sg * (m.W[i] / 2 + 1.3), (i) => sg * (m.W[i] / 2 + 2.8), 0.09, (i) => (m.ZONE[i] === zi && wall[i] ? (Math.floor(i / 2) % 2 ? c1 : c2) : null)); }
  };

  // ======== Vogelsiedlung ========
  {
    const z = zone('siedlung'), corners = ['gardenPool', 'gardenVeg', 'gardenPlay', 'gardenTable', 'gardenWash'];
    pavement('siedlung', '#b4b0a8', '#a8a49c');
    let n = 0;
    const houses = [];
    for (const sg of [-1, 1]) for (let s = z.s0 + 62; s < z.s0 + z.len - 14; s += 34) {
      n++;
      const garage = (n % 5) % 2 === 0;
      const h = put(garage ? 'houseGarage' : 'houseBalcony', s, sg * (24 + R() * 3), { clear: 11, tint: pick(PASTEL) });
      if (!h) continue;
      houses.push(h);
      const d = h.along, off = (o) => sg * o;
      // Zufahrt oder Gartenweg vom Haus bis zum Gehsteig, mit Tor
      const lx = garage ? 5.4 : -2.6, [ax, az] = h.local(lx, garage ? 3.6 : 5.6), side = d * lx;
      const e = m.point(s + side, sg * (half(s) + 2.7)), g = m.point(s + side, sg * (half(s) + 3.4));
      drape(ax, az, e.x, e.z, garage ? 3.4 : 1.5, garage ? '#a8a6a0' : '#cdbfa2'); gateAt(g.x, g.z);
      if (garage) put('car', s + side, off(13), { tint: pick(CARS), clear: 6 });
      put('mailbox', s + side + 2.8, off(5), { clear: 4, tint: pick(['#ffd23f', '#2e86ff', '#ff4f8b', '#3ccf4e']) });
      put('gateStuff', s + side - 3.6, off(5.4), { clear: 4 });
      // Garten
      const q = side > 0 ? -1 : 1;
      put(corners[n % 5], s + q * 9.5, off(12.5), { clear: 8, turn: R() * 0.5 });
      put(corners[(n + 2) % 5], s - q * 4, off(39), { clear: 8, turn: R() * 6 });
      put(pick(['treeFruit', 'treeBloom', 'tree2', 'treeFruit']), s + q * 14, off(20 + R() * 4), { clear: 6, turn: R() * 6 });
      put('treeFruit', s - q * 12, off(36), { clear: 6, turn: R() * 6 });
      if (n % 3 === 0) put('dogHouse', s - q * 11, off(10), { clear: 5 });
      if (n % 2) put('gnome', s + side + 1.8, off(8), { clear: 5 });
      for (const f of [6, 8.5, 11, 13.5]) put('flowerBed', s + side + (f % 2 ? 1.7 : -1.7) * (garage ? 1.5 : 1), off(f), { clear: 4.5, turn: R() * 6 });
      // Grundstücksgrenze zum Nachbarn
      const i = m.idxAt(s + 17), ry = Math.atan2(-m.NZ[i], m.NX[i]);
      for (let l = 7; l < 32; l += 4) t.putAt(n % 2 ? 'hedge' : 'picket', s + 17, sg * (half(s) + l), { clear: 5 }, { ry });
    }
    for (const h of houses) clearArea(h.x, h.z, 10);     // in engen Kurven ragen sonst Nachbarbäume ins Haus
    // zweite Häuserreihe dahinter
    for (const sg of [-1, 1]) for (let s = z.s0 + 20; s < z.s0 + z.len; s += 27) put('houseFar', s + R() * 6, sg * (60 + R() * 14), { clear: 32, tint: pick(PASTEL), turn: (R() - 0.5) * 0.4 });
    // Start: Tribünen mit hüpfenden Fans, Wimpelketten, Transparente
    const fans = [];
    for (const sg of [-1, 1]) for (const s of [8, 21, 34]) {
      const st = put('stand', s, sg * 7.6, { clear: 5 }); if (!st) continue;
      for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) if (R() < 0.85) { const [x, zz] = st.local(-4.5 + q * 1.8 + R() * 0.5, 1.1 - r * 1.1); fans.push([x, st.y + 0.96 + r * 0.6, zz, st.ry, R() * 6, 0.8 + R() * 0.3]); }
      const key = s === 21 ? 'gas' : 'bravo', [bx, bz] = st.local(0, 1.75); S.face(key, bx, st.y + 0.95, bz, st.ry, 4.4, 1.1, 0.02);
    }
    moving('fan', fans.length, (i, time, o) => { const f = fans[i]; o.position.set(f[0], f[1] + Math.abs(Math.sin(time * 4 + f[4])) * 0.3, f[2]); o.rotation.set(0, f[3], Math.sin(time * 4 + f[4]) * 0.08); o.scale.setScalar(f[5]); }, ['#ffa8c4', '#a8ccff', '#ffe89a', '#b0f0b8', '#d8b8ff', '#ffc090', '#ffffff']);   // hell, weil auch die Gesichter mitgefärbt werden
    for (const s of [18, 44, z.len * 0.5, z.len * 0.5 + 24]) { const p = m.point(s); t.place('bunting', p.x, p.y, p.z, m.heading(m.idxAt(s))); }
    // Straßennamen, Bodenbilder
    [['pichlinger', 0.075], ['rebhuhnweg', 0.14], ['drosselweg', 0.3], ['rebhuhnweg', 0.44], ['moewenweg', 0.6], ['rebhuhnweg', 0.76]].forEach(([k, f], i) => sign(k, z.s0 + f * z.len, (i % 2 ? -1 : 1) * 4.4, { w: 2.6, h: 0.5, y: 2.9, both: true }));
    sign('zone30', z.s0 + 0.12 * z.len, 4.6, { w: 1.3, h: 1.73, y: 2.9 }); sign('anrainer', z.s0 + 0.12 * z.len, -4.6, { w: 1.3, h: 1.73, y: 2.9 }); sign('zone30', z.s0 + 0.52 * z.len, 4.6, { w: 1.3, h: 1.73, y: 2.9 });
    put('busStop', z.s0 + 47, 6.6, { clear: 4 }); sign('bus', z.s0 + 43, 4.6, { w: 1.1, h: 1.47, y: 2.8 });
    for (const f of [0.1, 0.58]) S.road('dreissig', z.s0 + f * z.len + 6, 3, 2.6, 5.4);
    for (const f of [0.15, 0.66]) S.road('zebra', z.s0 + f * z.len, 0, 13, 3.6);
    S.road('tempelhupf', z.s0 + 0.8 * z.len, -5, 2, 6);
    for (let i = 0; i < 9; i++) S.road(i % 3 ? 'kanal' : 'flick', z.s0 + (i + 0.4) / 9 * z.len, (i % 2 ? -1 : 1) * (2 + R() * 3), i % 3 ? 1.3 : 3, i % 3 ? 1.3 : 3.4);
    for (let i = 0; i < 8; i++) put(i % 2 ? 'people' : 'people2', z.s0 + (i + 0.7) / 8 * z.len, (i % 2 ? -1 : 1) * 5.6, { clear: 4 });
  }

  // ======== Rebhuhn-Felder ========
  {
    const z = zone('felder'), at = (f) => z.s0 + f * z.len;
    for (const [f, off] of [[0.52, 44], [0.52, -44], [0.46, 48], [0.58, -48]]) { const h = put('farm', at(f), off, { clear: 22, area: 26 }); if (h) { for (const [lx, lz] of [[-6, 17], [7, 16]]) { const [x, zz] = h.local(lx, lz); t.place('car', x, t.terrainY(x, zz), zz, h.ry + 1.4, 1, 1, 1, pick(CARS)); } break; } }
    sign('hofladen', at(0.43), 6, { w: 3.6, h: 1.35 }); sign('blumen', at(0.6), -6, { w: 3.6, h: 1.35 });
    sign('vogel', at(0.12), 5, { w: 1.7, h: 1.55, y: 2.5 }); sign('vogel', at(0.67), 5, { w: 1.7, h: 1.55, y: 2.5 });
    sign('adVogel', at(0.04), -9, { w: 8, h: 3.2, y: 4 });
    for (const [f, off] of [[0.12, 26], [0.34, -46], [0.8, 40], [0.88, -14]]) put('scarecrow', at(f), off, { scale: 1.2, area: 2.5 });
    for (const [f, off] of [[0.24, 30], [0.72, -34]]) put('raisedHide', at(f), off, { area: 5 });
    put('marterl', at(0.38), 7, { area: 4 }); put('bench', at(0.38) + 5, 7, { area: 3 });
    // Kuhweide
    for (let i = 0; i < 9; i++) put('cow', at(0.44) + R() * 60, -(12 + R() * 28), { turn: R() * 6, area: 3 });
    // Weizen, Sonnenblumen, Mohn am Wegrand
    const field = (kind, sg, f0, f1, l0, l1, sp) => { for (let s = at(f0); s < at(f1); s += sp) for (let l = l0; l < l1; l += sp) put(kind, s + R() * 0.8, sg * (l + R() * 0.8), { turn: R() * 6, clear: 5 }); };
    field('grain', 1, 0.05, 0.36, 9, 24, 3.4); field('sunflower', -1, 0.64, 0.9, 8, 24, 3.4);
    for (let s = at(0.02); s < at(0.98); s += 7) put('poppies', s + R() * 4, (R() < 0.5 ? -1 : 1) * (4.6 + R() * 2.4), { turn: R() * 6, clear: 4 });
    // einseitige Baumallee, kurz bevor es auf die Wiener Straße geht
    for (let s = at(0.8); s < z.s0 + z.len - 8; s += 13) put('tree', s, -6.8, { clear: 5.5, area: 3, turn: R() * 6 });
    sign('wiener', at(0.975), 4.6, { w: 3, h: 0.56, y: 2.9 });
    // Stromleitung quer durch die Felder
    const masts = [[822, 110], [815, 0], [808, -130], [800, -390], [792, -490], [786, -655]].filter(([x, zz]) => t.clearance(x, zz) > 5).map(([x, zz]) => { clearArea(x, zz, 4); const y = t.terrainY(x, zz); t.place('pylon', x, y, zz, 0); return [x, y, zz]; });
    const w = [];
    for (let i = 0; i + 1 < masts.length; i++) for (const [ox, oy] of [[-5.2, 15.6], [5.2, 15.6], [-3.8, 18.1], [3.8, 18.1]]) {
      const [a, b] = [masts[i], masts[i + 1]], p = (q) => [a[0] + (b[0] - a[0]) * q + ox, a[1] + (b[1] - a[1]) * q + oy - 14 * q * (1 - q), a[2] + (b[2] - a[2]) * q];
      for (let k = 0; k < 8; k++) w.push(...p(k / 8), ...p((k + 1) / 8));
    }
    const wg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(w, 3)), wm = new THREE.LineBasicMaterial({ color: '#5a6270' });
    t.root.add(new THREE.LineSegments(wg, wm)); t.own.push(wg, wm);
    // Windräder
    const mills = [[1075, -120], [1110, -260], [1085, -430], [1010, -590]].map(([x, zz]) => { const y = t.terrainY(x, zz); t.place('windTower', x, y, zz, -1.3); return [x, y, zz]; });
    moving('windRotor', mills.length, (i, time, o) => { const [x, y, zz] = mills[i]; o.position.set(x + Math.sin(-1.3) * 2.6, y + 38.5, zz + Math.cos(-1.3) * 2.6); o.rotation.set(0, -1.3, time * (0.9 + i * 0.12) + i); o.scale.setScalar(1); });
  }

  // ======== Wiener Straße ========
  {
    const z = zone('wiener'), at = (f) => z.s0 + f * z.len;
    const front = (kind, f, off, key, y, zoff, w, tint, lot) => {
      const h = put(kind, at(f), off, { clear: 13, area: 17, tint }); if (!h) return;
      const [x, zz] = h.local(0, zoff); S.face(key, x, h.y + y, zz, h.ry, w, w * 96 / 512, 0.02);
      const [ax, az] = h.local(0, 6), [bx, bz] = h.local(0, Math.abs(off) - 5); drape(ax, az, bx, bz, 19, '#8e929c');
      for (const lx of lot) { const [cx, cz] = h.local(lx, Math.abs(off) - 12); t.place('car', cx, t.terrainY(cx, cz) + 0.12, cz, h.ry + (R() < 0.5 ? 0 : Math.PI), 1, 1, 1, pick(CARS)); }
    };
    front('shop', 0.14, -30, 'markt', 5.2, 3.32, 8, '#fff2d0', [-7, -4, 1, 7]);
    front('fuelStation', 0.33, -28, 'tankstelle', 5.4, 7.06, 9, null, [-5, 5.5]);
    front('shop', 0.56, -30, 'baecker', 5.2, 3.32, 8, '#ffe0d0', [-6, 0, 3.2]);
    for (const f of [0.68, 0.76, 0.84]) put(f === 0.76 ? 'houseGarage' : 'houseBalcony', at(f), -27, { clear: 12, area: 11, tint: pick(PASTEL) });
    for (let s = at(0.5); s < at(0.92); s += 10) put('noiseWall', s, 8, { clear: 4, area: 3 });
    for (let s = at(0.52); s < at(0.92); s += 25) put('houseFar', s, 24 + R() * 6, { clear: 12, area: 9, tint: pick(PASTEL) });
    for (const f of [0.06, 0.24, 0.45, 0.65]) put('van', at(f), -8.5, { turn: Math.PI / 2, tint: pick(CARS), clear: 5 });
    [['adReifen', 0.05, 11], ['adLimo', 0.2, 11], ['adEis', 0.36, 11]].forEach(([k, f, off]) => sign(k, at(f), off, { w: 10, h: 4, y: 5 }));
    for (const [f, keys] of [[0.1, ['wegLinz', 'wegAsten']], [0.74, ['wegSee', 'wegLinz']]]) {
      const s = at(f), i = m.idxAt(s), p = m.point(s), h = m.heading(i); t.place('gantry', p.x, p.y - 0.2, p.z, h);
      keys.forEach((k, q) => { const c = m.point(s, q ? 6 : -6); t.place('board', c.x, p.y + 7.6, c.z, h + Math.PI, 8.2, 2.7, 3); S.face(k, c.x, p.y + 7.6, c.z, h + Math.PI, 8, 2.5, 0.2); });
    }
    sign('mooslander', at(0.03), -5, { w: 3, h: 0.56, y: 2.9 });
    S.road('zebra', at(0.435), 0, 21, 4);
    for (const f of [0.25, 0.5, 0.8]) S.road('flick', at(f), (R() - 0.5) * 14, 3.5, 4);
    put('people', at(0.435) + 3, 5.5); put('people2', at(0.435) + 3, -5.5);
  }

  // ======== Bahnhof ========
  {
    const c = t.crossings.find((q) => !q.bridge && q.line.rail.kind === 'train');
    if (c) {
      const L = c.line, s = c.lineS + 78, i = L.idxAt(s), a = L.point(s, 5.4), b = L.point(s, -5.4), sg = t.clearance(L.point(s, 14).x, L.point(s, 14).z) > t.clearance(L.point(s, -14).x, L.point(s, -14).z) ? 1 : -1, p = sg > 0 ? a : b;
      const ry = Math.atan2(-sg * L.NX[i], -sg * L.NZ[i]), cs = Math.cos(ry), sn = Math.sin(ry);
      clearArea(p.x, p.z, 25); t.place('platform', p.x, p.y, p.z, ry);
      S.face('bahnhof', p.x - cs * 4, p.y + 4.65, p.z + sn * 4, ry, 6, 1.1, 1.3); t.place('board', p.x - cs * 4 + sn * 1.2, p.y + 4.65, p.z + sn * 4 + cs * 1.2, ry, 6.2, 1.25, 1);
      S.face('bahnhof', p.x + cs * 16, p.y + 3.2, p.z - sn * 16, ry, 4, 0.75, -1.3);
    }
    const z = zone('bahn'), at = (f) => z.s0 + f * z.len;
    sign('ort', at(0.62), 6, { w: 3.6, h: 1.35 }); put('marterl', at(0.8), -8, { area: 4 });
    for (let i = 0; i < 26; i++) put(pick(['tree', 'tree2', 'pine', 'bush', 'poplar']), at(R()), (i % 2 ? 1 : -1) * (7 + R() * 28), { clear: 6, turn: R() * 6, tint: '#6cc060' });
    for (let i = 0; i < 22; i++) put('poppies', at(R()), (i % 2 ? 1 : -1) * (4.8 + R() * 3), { clear: 4 });
    for (const [f, o] of [[0.55, 9], [0.6, 11.5], [0.7, -9]]) put('car', at(f), o, { tint: pick(CARS), area: 4 });
  }

  // ======== Pichlinger See ========
  {
    const z = zone('see'), at = (f) => z.s0 + f * z.len, sun = ['#ff8ab0', '#ffe07a', '#8ac0ff', '#8ae0a0'];
    sign('strand', at(0.03), 6, { w: 4.6, h: 1.15, y: 3 });
    put('iceTruck', at(0.26), -8, { area: 7 }); put('cabins', at(0.34), -9, { area: 7 }); put('volleyball', at(0.42), -12, { area: 9 }); put('gardenPlay', at(0.5), -10, { area: 7, scale: 1.2 }); put('iceTruck', at(0.7), -8, { area: 7 });
    // Tortuga Beachbar: Bar auf Holzdeck mit Blick zum Wasser, Palmen, Liegen im Sand
    let bar = null;
    for (const f of [0.6, 0.63, 0.57, 0.66, 0.69, 0.72, 0.54]) { bar = put('beachBar', at(f), 17, { clear: 9, area: 17 }); if (bar) break; }
    if (bar) {
      const KIND = ['umbrella', 'deckchair', 'towel', 'lifeguard'];
      for (const tile of t.tiles.values()) for (const kind of KIND) { const L = tile.inst.get(kind); if (!L) continue; for (let o = L.length - 8; o >= 0; o -= 8) if ((L[o] - bar.x) ** 2 + (L[o + 2] - bar.z) ** 2 < 19 ** 2) L.splice(o, 8); if (!L.length) tile.inst.delete(kind); }
      const [ax, az] = bar.local(-17, 0), [bx, bz] = bar.local(17, 0); drape(ax, az, bx, bz, 21, '#f0d9a0');
      const drop = (kind, lx, lz, turn = 0, scale = 1) => { const [x, zz] = bar.local(lx, lz); if (t.clearance(x, zz) > 4 && t.waterAt(x, zz) === -Infinity) t.place(kind, x, t.terrainY(x, zz) + 0.1, zz, bar.ry + turn, scale); };
      for (const [x, zz] of [[-11.5, 1.5], [11.5, 1.5], [-12, -7], [12, -7], [-16.5, -2], [17, -3]]) drop('chestnut', x, zz, x);
      for (const [x, zz] of [[-9.6, 8.2], [9.6, 8.2]]) drop('potPalm', x, zz, x);
      for (const [x, zz] of [[-14, 4], [-18, 2], [14, 4], [18, 2], [-14.5, -9], [15, -9]]) drop('strawUmbrella', x, zz, x);
      drop('arrowPost', -6, 8.4); drop('tortoise', 5.4, 8.6, 0.7); drop('tortoise', 7.4, 8.3, -0.9, 0.6);
      const [sx, sz] = bar.local(0, 1.2); S.face('tortuga', sx, bar.y + 5.5, sz, bar.ry, 7.4, 2.16, 0.09); t.place('board', sx, bar.y + 5.5, sz, bar.ry, 7.6, 2.3, 1.2);
      for (const q of [-1, 1]) { const [wx, wz] = bar.local(q * 6.05, -5); S.face('tafel', wx, bar.y + 1.7, wz, bar.ry + q * Math.PI / 2, 4.9, 1.84, 0.05); }
      sign('tortuga', bar.s - 62, 7, { w: 6, h: 1.75, y: 3.2 });
    }
    put('minigolf', at(0.18), -12, { area: 7 }); put('tableTennis', at(0.38), -7, { area: 4 });
    for (let i = 0; i < 14; i++) put('beachGroup', at(0.2 + i * 0.042), 6 + R() * 9, { turn: R() * 6, clear: 3.6 });
    for (let i = 0; i < 6; i++) put('people', at(0.3 + i * 0.07), i % 2 ? 5 : -5, {});
    for (let i = 0; i < 34; i++) put(pick(['tree', 'tree2', 'poplar', 'bush', 'tree']), at(R()), -(9 + R() * 34), { clear: 7, turn: R() * 6, tint: '#6cc060' });
    // Campingplatz
    for (let i = 0; i < 6; i++) put(i % 2 ? 'camper' : 'tent', at(0.52 + i * 0.045), -(20 + (i % 3) * 5), { area: 7, tint: i % 2 ? '#ffffff' : sun[i % 4] });
    for (let i = 0; i < 6; i++) put('tent', at(0.54 + i * 0.04), -(38 + R() * 6), { area: 5, tint: sun[i % 4], turn: R() * 2 });
    for (let i = 0; i < 9; i++) put('bench', at(0.05 + i * 0.1), i % 2 ? 5 : -5.5, {});
    // Wasserrettung, Schilfgürtel und Weiden rund um den großen See
    { const h = [0.78, 0.8, 0.76, 0.84, 0.74].reduce((a, f) => a || put('rescueHouse', at(f), 16, { clear: 7, area: 12 }), null); if (h) clearArea(h.x, h.z, 12); }
    for (const [q, L] of t.data.lakes.entries()) for (let a = 0; a < Math.PI * 2; a += q ? 0.16 : 0.045) {
      const e = 1.02 + R() * 0.12, x = L.x + Math.cos(a) * L.rx * e, zz = L.z + Math.sin(a) * L.rz * e, c = t.clearance(x, zz), far = c > 42;
      if (R() < (far ? 0.75 : 0.16) && c > 4 && t.terrainY(x, zz) < L.level + 0.35) t.place('reed', x, Math.max(t.terrainY(x, zz), L.level - 0.4), zz, a, 1.1, 0.8, 1.1);
      const x2 = L.x + Math.cos(a) * L.rx * 1.27, z2 = L.z + Math.sin(a) * L.rz * 1.27;
      if (!q && t.clearance(x2, z2) > 45 && R() < 0.5) t.place(R() < 0.55 ? 'willow' : 'grove', x2, t.terrainY(x2, z2), z2, a * 7, 1 + R() * 0.4);
    }
    // Aquapark auf dem großen See, der Turm ist 6,6 m hoch
    { const K0 = t.data.lakes[0], a = -0.12, x = K0.x + Math.cos(a) * K0.rx * 0.62, zz = K0.z + Math.sin(a) * K0.rz * 0.62; t.place('aquapark', x, K0.level, zz, 0.2); S.face('aquapark', x + 17.5, K0.level + 1.9, zz, Math.PI / 2, 9, 2.25, 0.1); t.place('board', x + 17.5, K0.level + 1.9, zz, Math.PI / 2, 9.2, 2.45, 1); }
    // auf dem Wasser: Segelboote, Schwäne, Badende ziehen langsam ihre Kreise
    const K = t.data.lakes[0], ring = (r, a) => [K.x + Math.cos(a) * K.rx * r, K.z + Math.sin(a) * K.rz * r];
    const float = (kind, n, r0, dr, speed, scale, spread = Math.PI * 2, a0 = 0) => moving(kind, n, (i, time, o) => {
      const r = r0 + (i % 3) * dr, a = a0 + i / n * spread + (spread > 6 ? time * speed : Math.sin(time * speed + i) * 0.03), [x, zz] = ring(r, a), [x2, z2] = ring(r, a + 0.02);
      o.position.set(x, K.level + Math.sin(time * 1.3 + i) * 0.07, zz); o.rotation.set(0, Math.atan2(x2 - x, z2 - zz), Math.sin(time + i * 2) * 0.05); o.scale.setScalar(scale);
    });
    float('sailboat', 6, 0.12, 0.1, 0.02, 1.5); float('swan', 9, 0.8, 0.04, 0.012, 1.2); float('swimmer', 12, 0.84, 0.03, 0.4, 1.1, 1.5, -0.75);
  }

  // ======== solarCity ========
  {
    const z = zone('solar'), at = (f) => z.s0 + f * z.len;
    pavement('solar', '#d8dae2', '#c8cbd4');
    sign('solar', at(0.05), 6, { w: 4.4, h: 1.1, y: 3 });
    // Zentrum mit bunter Glasfassade, Seelsorgezentrum mit Kupferkern (ersetzen die Blöcke dort)
    const big = (kind, fs, off) => { for (const f of fs) { const h = put(kind, at(f), off, { clear: 11, area: 15 }); if (h) return h; } return null; };
    const clearBlocks = (h, r) => { if (h) for (const tile of t.tiles.values()) for (const kind of ['solarBlock', 'solarRow']) { const L = tile.inst.get(kind); if (!L) continue; for (let o = L.length - 8; o >= 0; o -= 8) if ((L[o] - h.x) ** 2 + (L[o + 2] - h.z) ** 2 < r * r) L.splice(o, 8); if (!L.length) tile.inst.delete(kind); } };
    const cen = big('solarCenter', [0.27, 0.24, 0.3, 0.55, 0.6], 22) || big('solarCenter', [0.27, 0.24, 0.3, 0.55, 0.6], -22); clearBlocks(cen, 24);
    if (cen) for (const [q, key] of [[-8.5, 'volkshaus'], [8.5, 'markt']]) { const [x, zz] = cen.local(q, 2.2); S.face(key, x, cen.y + 7.2, zz, cen.ry, 5.4, 1, 0.1); }
    const par = big('parishCentre', [0.75, 0.8, 0.7, 0.66, 0.85], -21) || big('parishCentre', [0.75, 0.8, 0.7, 0.66, 0.85], 21); clearBlocks(par, 22);
    for (const f of [0.18, 0.36, 0.52]) put('pergola', at(f), -8, { area: 4 });
    const tl = t.lines.find((l) => l.rail.kind === 'tram'); if (tl) { const e = tl.N - 1; S.face('tram', tl.X[e] + tl.NX[e] * 4.5, t.terrainY(tl.X[e], tl.Z[e]) + 3.6, tl.Z[e] + tl.NZ[e] * 4.5, tl.heading(e) - Math.PI / 2, 4.6, 1.15, 0.5); }
    for (const [k, f, off] of [['fountain', 0.2, 10], ['cafe', 0.27, -10], ['bikeRack', 0.34, 7], ['marketStall', 0.4, 9], ['marketStall', 0.44, 9], ['marketStall', 0.48, 9], ['cafe', 0.6, 10], ['bikeRack', 0.64, -7], ['gardenPlay', 0.7, -11], ['cafe', 0.8, -10], ['bikeRack', 0.86, 7]]) put(k, at(f), off, { area: 6, tint: k === 'marketStall' ? pick(['#ff9a9a', '#ffe07a', '#8ac8ff']) : null });
    for (let i = 0; i < 20; i++) put('planter', at((i + 0.5) / 20), (i % 2 ? -1 : 1) * 5.2, { area: 2.5 });
    for (let i = 0; i < 12; i++) put(['people', 'people2', 'bench'][i % 3], at((i + 0.3) / 12), (i % 2 ? 1 : -1) * 6, { area: 2.5 });
    for (const i of [0, 1, 2, 3, 4, 5, 7]) put('car', at(0.1 + i * 0.1), (i % 2 ? 1 : -1) * 13, { turn: Math.PI / 2, tint: pick(CARS), area: 3.5, clear: 6 });
    for (const f of [0.3, 0.66]) { const p = m.point(at(f)); t.place('bunting', p.x, p.y, p.z, m.heading(m.idxAt(at(f)))); }
    for (const f of [0.15, 0.5, 0.9]) S.road('zebra', at(f), 0, 12, 3.6);
  }

  // ======== überall: Wäldchen in der Ferne, Ballons, Schwalben, Himmel ========
  for (let s = 0; s < t.LEN; s += 26) for (const sg of [-1, 1]) if (R() < 0.75) put('grove', s, sg * (95 + R() * 90), { clear: 60, turn: R() * 6, scale: 0.9 + R() * 0.7 });
  const bal = [[180, 62, -250], [560, 74, -330], [-90, 66, -260], [900, 80, 40], [-420, 70, 40]];
  moving('balloon', bal.length, (i, time, o) => { const [x, y, zz] = bal[i]; o.position.set(x + Math.sin(time * 0.03 + i) * 40, y + Math.sin(time * 0.3 + i * 2) * 3, zz + Math.cos(time * 0.025 + i) * 30); o.rotation.set(0, i + time * 0.05, 0); o.scale.setScalar(1.3); });
  const flocks = [[330, 24, -60], [860, 26, -300], [-300, 20, -260]];
  moving('bird', 21, (i, time, o) => { const [x, y, zz] = flocks[i % 3], a = time * 0.5 + i * 0.23 + (i % 3), r = 26 + (i % 5) * 3; o.position.set(x + Math.cos(a) * r, y + Math.sin(time * 1.1 + i) * 1.5, zz + Math.sin(a) * r); o.rotation.set(0, -a, 0); o.scale.set(1.1 + Math.sin(time * 9 + i) * 0.3, 1, 1.1); });
  const sky = canvasTex(4, 256, (g) => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#4fa8f0'); q.addColorStop(0.3, '#8fd0ff'); q.addColorStop(0.46, '#d4ecf6'); q.addColorStop(1, '#d4ecf6'); g.fillStyle = q; g.fillRect(0, 0, 4, 256); });
  t.scene.background = sky; t.own.push(sky);
  S.finish();
}
