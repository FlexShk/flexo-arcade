// Flexo Inselhüpfer – Zeichenhilfen (2D-Canvas, logisch immer 1920×1080)
export const W = 1920, H = 1080;
export const FONT = 'system-ui, "Segoe UI", Roboto, "Noto Color Emoji", sans-serif';

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOut = (t) => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const rnd = (a, b) => a + Math.random() * (b - a);
export const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Kleiner reproduzierbarer Zufall (für Deko und Labyrinthe)
export function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// Text mit dunkler Kontur (gut lesbar am Fernseher)
export function text(g, s, x, y, size, color = '#fff', align = 'center', outline = true, weight = 900, maxW = undefined) {
  g.font = `${weight} ${size}px ${FONT}`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  if (outline) {
    g.lineJoin = 'round';
    g.lineWidth = Math.max(3, size * 0.16);
    g.strokeStyle = '#1b1b3a';
    g.strokeText(s, x, y, maxW);
  }
  g.fillStyle = color;
  g.fillText(s, x, y, maxW);
}

export function emoji(g, e, x, y, size) {
  g.font = `${size}px ${FONT}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = '#fff';
  g.fillText(e, x, y + size * 0.06);
}

export function panel(g, x, y, w, h, r = 28, fill = 'rgba(27,27,58,.88)') {
  g.fillStyle = 'rgba(0,0,0,.25)';
  rr(g, x, y + 8, w, h, r); g.fill();
  g.fillStyle = fill;
  rr(g, x, y, w, h, r); g.fill();
}

// Spielfigur als runder Stein mit Emoji und Farbrand
export function token(g, p, x, y, r = 30, glow = false) {
  g.save();
  if (glow) {
    g.fillStyle = 'rgba(255,210,63,.45)';
    g.beginPath(); g.arc(x, y, r * 1.55, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(0,0,0,.3)';
  g.beginPath(); g.ellipse(x, y + r * 0.85, r * 0.9, r * 0.35, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = p.color;
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(x, y, r * 0.78, 0, Math.PI * 2); g.fill();
  emoji(g, p.emoji, x, y, r * 1.15);
  g.restore();
}

// Würfel mit Augen
const PIPS = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
export function die(g, n, x, y, s, rot = 0) {
  g.save();
  g.translate(x, y); g.rotate(rot);
  g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, -s / 2 + 6, -s / 2 + 10, s, s, s * 0.2); g.fill();
  g.fillStyle = '#fff'; rr(g, -s / 2, -s / 2, s, s, s * 0.2); g.fill();
  g.strokeStyle = '#1b1b3a'; g.lineWidth = s * 0.05; g.stroke();
  g.fillStyle = '#1b1b3a';
  for (const [px, py] of PIPS[n] || []) { g.beginPath(); g.arc(px * s * 0.27, py * s * 0.27, s * 0.09, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

// Meer im Hintergrund (Verlauf gecacht, Wellen bewegt)
let seaCache = null;
export function sea(g, t, top = '#38c8f0', bottom = '#1677c9') {
  if (!seaCache || seaCache.key !== top + bottom) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const cg = c.getContext('2d');
    const gr = cg.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, top); gr.addColorStop(1, bottom);
    cg.fillStyle = gr; cg.fillRect(0, 0, W, H);
    seaCache = { c, key: top + bottom };
  }
  g.drawImage(seaCache.c, 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = 4;
  g.lineCap = 'round';
  for (let row = 0; row < 12; row++) {
    const y = 60 + row * 90;
    const off = ((t * 30 + row * 140) % 320);
    for (let x = -320 + off + (row % 2) * 160; x < W; x += 320) {
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 25, y - 12 + Math.sin(t * 2 + row) * 4, x + 50, y);
      g.quadraticCurveTo(x + 75, y + 12, x + 100, y);
      g.stroke();
    }
  }
}

export function palm(g, x, y, s = 1, rand = Math.random) {
  g.save();
  g.translate(x, y); g.scale(s, s);
  const lean = (rand() - 0.5) * 0.5;
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 14; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(lean * 60, -40, lean * 80, -90); g.stroke();
  g.translate(lean * 80, -90);
  g.fillStyle = '#2fa84f';
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i - 2.5) * 0.62;
    g.save(); g.rotate(a);
    g.beginPath(); g.ellipse(32, 0, 36, 11, 0.25, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  g.fillStyle = '#7a4a1b';
  g.beginPath(); g.arc(-6, 6, 7, 0, Math.PI * 2); g.arc(7, 7, 7, 0, Math.PI * 2); g.fill();
  g.restore();
}

// Platzierungen mit Gleichstand: values höher = besser
export function placesFrom(list, val) {
  const sorted = list.slice().sort((a, b) => val(b) - val(a));
  let place = 0, prev = null;
  return sorted.map((x, i) => { const v = val(x); if (v !== prev) { place = i + 1; prev = v; } return { x, place }; });
}

// Kopfzeile der Minispiele: Name links, Restzeit rechts
export function header(g, title, timeLeft) {
  panel(g, 30, 20, W - 60, 84, 24);
  text(g, title, 70, 62, 44, '#ffd23f', 'left');
  if (timeLeft != null) text(g, `⏱ ${Math.max(0, Math.ceil(timeLeft))}`, W - 70, 62, 44, timeLeft < 4 ? '#ff7a7a' : '#fff', 'right');
}
