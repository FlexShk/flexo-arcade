// Flexo Inselhüpfer – das Spielbrett: ein Inselring mit Hängebrücke als Abkürzung
import { W, H, palm, emoji, seeded, text } from './gfx.js';

export const TYPES = {
  start:   { color: '#3ccf4e', icon: '🏁', name: 'Start' },
  muschel: { color: '#2e86ff', icon: '🐚', name: 'Muschelfeld' },
  falle:   { color: '#e5484d', icon: '🦀', name: 'Krabbenfalle' },
  glueck:  { color: '#ffb224', icon: '❓', name: 'Glücksfeld' },
  delfin:  { color: '#12b5a5', icon: '🐬', name: 'Delfin' },
  strudel: { color: '#8e4ec6', icon: '🌀', name: 'Strudel' },
};

// Ring: 28 Felder im Uhrzeigersinn, Feld 0 links. Feld 7 (oben) ist die Kreuzung zur Brücke,
// die Brücke (Felder 28–31) führt quer über die Lagune zu Feld 21 (unten).
const RING = 'start muschel muschel glueck falle muschel delfin muschel muschel falle glueck muschel strudel muschel ' +
  'muschel glueck falle muschel delfin muschel falle muschel glueck muschel strudel muschel falle muschel';
const BRIDGE = ['falle', 'glueck', 'falle', 'muschel'];
const PIERS = [5, 11, 18, 25]; // Felder auf Holzstegen zwischen den Inseln
const ISLANDS = [[25, 26, 27, 0, 1, 2, 3, 4, 5], [5, 6, 7, 8, 9, 10, 11], [11, 12, 13, 14, 15, 16, 17, 18], [18, 19, 20, 21, 22, 23, 24, 25]];
export const CENTER = { x: 960, y: 625 };

export function buildBoard() {
  const N = 28, cx = CENTER.x, cy = CENTER.y, rx = 760, ry = 345;
  const types = RING.split(' ');
  const fields = [];
  for (let i = 0; i < N; i++) {
    const t = Math.PI + (Math.PI * 2 * i) / N;
    const wob = 1 + 0.05 * Math.sin(3 * t + 0.6);
    fields.push({ id: i, x: cx + Math.cos(t) * rx * wob, y: cy + Math.sin(t) * ry * wob, type: types[i], next: [(i + 1) % N] });
  }
  const top = fields[7], bot = fields[21];
  BRIDGE.forEach((type, k) => {
    const f = (k + 1) / (BRIDGE.length + 1);
    fields.push({ id: N + k, x: top.x + (bot.x - top.x) * f, y: top.y + (bot.y - top.y) * f, type, next: [k === BRIDGE.length - 1 ? 21 : N + k + 1], bridge: true });
  });
  top.next = [8, N];
  top.choice = [
    { label: 'Außenrum', emoji: '🏝️', desc: 'länger, mehr Muschelfelder' },
    { label: 'Hängebrücke', emoji: '🌉', desc: 'kürzer, aber wackelige Fallen' },
  ];
  return fields;
}

// Statische Ebene (Meer ohne Wellen wird extra gezeichnet): Inseln, Stege, Brücke, Felder
export function renderBoardLayer(fields) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const rand = seeded(42);
  const P = (i) => fields[i];

  // Lagune in der Mitte heller
  g.fillStyle = 'rgba(140,240,255,.35)';
  g.beginPath(); g.ellipse(CENTER.x, CENTER.y, 560, 220, 0, 0, Math.PI * 2); g.fill();

  // Inseln: dicke runde Striche durch die Felder (Sand, dann Wiese)
  const stroke = (pts, w, col) => {
    g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke();
  };
  const isl = ISLANDS.map((ids) => ids.slice(1, -1).map(P));
  for (const pts of isl) stroke(pts, 230, 'rgba(255,255,255,.35)');
  for (const pts of isl) stroke(pts, 200, '#f6dc8c');
  for (const pts of isl) stroke(pts, 128, '#5cc95a');
  for (const pts of isl) stroke(pts, 70, '#f3d483'); // Sandweg
  // Mittelinsel (Schatzinsel)
  g.fillStyle = '#f6dc8c'; g.beginPath(); g.ellipse(CENTER.x, CENTER.y, 150, 95, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#5cc95a'; g.beginPath(); g.ellipse(CENTER.x, CENTER.y - 6, 110, 64, 0, 0, Math.PI * 2); g.fill();

  // Deko-Palmen außen und innen
  for (const ids of ISLANDS) {
    for (const id of ids.slice(1, -1)) {
      if (rand() < 0.45) continue;
      const f = P(id);
      const dx = f.x - CENTER.x, dy = f.y - CENTER.y, d = Math.hypot(dx, dy);
      const side = rand() < 0.6 ? 1 : -1;
      palm(g, f.x + (dx / d) * 78 * side + (rand() - 0.5) * 30, f.y + (dy / d) * 60 * side + 30, 0.55 + rand() * 0.25, rand);
    }
  }
  palm(g, CENTER.x - 70, CENTER.y + 20, 0.8, rand);
  palm(g, CENTER.x + 80, CENTER.y + 10, 0.7, rand);
  emoji(g, '💎', CENTER.x + 10, CENTER.y - 30, 44);

  // Holzstege zwischen den Inseln
  const planks = (a, b, w = 54) => {
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
    g.save(); g.translate(a.x, a.y); g.rotate(Math.atan2(dy, dx));
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, -w / 2 + 8, len, w);
    for (let s = 0; s < len; s += 22) { g.fillStyle = (s / 22) % 2 ? '#b07a45' : '#c48a50'; g.fillRect(s, -w / 2, 18, w); }
    g.strokeStyle = '#6b4423'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(len, -w / 2); g.moveTo(0, w / 2); g.lineTo(len, w / 2); g.stroke();
    g.restore();
  };
  for (const id of PIERS) { planks(P(id - 1), P(id)); planks(P(id), P(id + 1)); }
  // Hängebrücke
  const chain = [7, 28, 29, 30, 31, 21].map(P);
  for (let k = 0; k < chain.length - 1; k++) planks(chain[k], chain[k + 1], 46);
  g.strokeStyle = '#6b4423'; g.lineWidth = 4;
  for (const sx of [-30, 30]) {
    g.beginPath();
    chain.forEach((p, k) => (k ? g.quadraticCurveTo((chain[k - 1].x + p.x) / 2 + sx, (chain[k - 1].y + p.y) / 2, p.x + sx, p.y) : g.moveTo(p.x + sx, p.y)));
    g.stroke();
  }

  // Wegpunkte zwischen den Feldern
  g.fillStyle = 'rgba(255,255,255,.7)';
  for (const f of fields) {
    for (const n of f.next) {
      const t = P(n);
      for (let k = 1; k < 4; k++) {
        const x = f.x + (t.x - f.x) * (k / 4), y = f.y + (t.y - f.y) * (k / 4);
        g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
      }
    }
  }

  // Felder
  for (const f of fields) {
    const T = TYPES[f.type];
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(f.x, f.y + 8, 36, 30, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(f.x, f.y, 36, 0, Math.PI * 2); g.fill();
    g.fillStyle = T.color; g.beginPath(); g.arc(f.x, f.y, 30, 0, Math.PI * 2); g.fill();
    emoji(g, T.icon, f.x, f.y, 32);
  }
  // Wegweiser an der Kreuzung
  const k = P(7);
  text(g, '↓ Brücke', k.x + 60, k.y + 70, 26, '#fff', 'left');
  return c;
}

// Position einer Figur auf einem Feld (mehrere Figuren teilen sich das Feld)
export function slotOffset(index, count) {
  if (count <= 1) return { x: 0, y: 0 };
  const a = -Math.PI / 2 + (index / count) * Math.PI * 2;
  return { x: Math.cos(a) * 26, y: Math.sin(a) * 22 };
}
