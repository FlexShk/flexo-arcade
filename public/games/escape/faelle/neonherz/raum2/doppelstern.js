// SPOILER. „Doppelstern“: Ein Zug bewegt beide Schiffe, das rechte waagrecht gespiegelt. Reine Logik plus Zeichnung.
// # Wand, o Schwarzes Loch, z Ziel
export const LEVEL = [
  { a: ['...#.', '.....', '.....', '.....', 'z....'], b: ['.....', '.###.', 'z#...', '.....', '#....'], start: [[2, 4], [1, 0]], sprit: 16 },
  { a: ['...##.', '....#.', '.##...', '.#....', '......', '...z..'], b: ['..#..z', 'o.#.#.', '..o...', '......', '....#.', '...#..'], start: [[1, 0], [4, 5]], sprit: 21 },
  { a: ['..oz...', '.#..##.', '.o.#o..', '.......', '....#..', '.#o..#.', '..#.o##'], b: ['.......', '.#....o', '....#..', 'o##....', '.......', '#....o.', '.z....o'], start: [[4, 5], [1, 5]], sprit: 28 },
];
export const RICHTUNG = { h: [0, -1], r: [0, 1], o: [-1, 0], u: [1, 0] };
const feld = (F, p) => F[p[0]][p[1]];
function geh(F, p, dy, dx) {
  const y = p[0] + dy, x = p[1] + dx, n = F.length;
  return y < 0 || x < 0 || y >= n || x >= n || F[y][x] === '#' ? p : [y, x];
}
export const neuesSpiel = (level = 0) => ({ level, a: LEVEL[level].start[0], b: LEVEL[level].start[1], sprit: LEVEL[level].sprit, ende: '' });
// Verändert s. Rückgabe: '' | 'loch' | 'leer' | 'level' | 'sieg'
export function zug(s, r) {
  if (s.ende) return s.ende;
  const L = LEVEL[s.level], [dy, dx] = RICHTUNG[r];
  s.a = geh(L.a, s.a, dy, dx); s.b = geh(L.b, s.b, dy, -dx); s.sprit--;
  if (feld(L.a, s.a) === 'o' || feld(L.b, s.b) === 'o') s.ende = 'loch';
  else if (feld(L.a, s.a) === 'z' && feld(L.b, s.b) === 'z') s.ende = s.level === LEVEL.length - 1 ? 'sieg' : 'level';
  else if (s.sprit <= 0) s.ende = 'leer';
  return s.ende;
}

const MAG = '#ff2e88', TUR = '#19e0d0';
// Zeichnet das Spielfeld in ein Rechteck (Fernseher groß, Handy klein)
export function zeichneSpiel(g, x, y, b, h, s, t) {
  const L = LEVEL[s.level], n = L.a.length, kopf = h * .13, seite = Math.min((b - b * .1) / 2, h - kopf - h * .03), f = seite / n;
  const rand = (h - kopf - seite) / 2.2; y += rand; h -= rand; // mittig
  g.save(); g.textBaseline = 'middle';
  g.font = `${Math.round(kopf * .62)}px "NH Schirm", monospace`; g.textAlign = 'left'; g.fillStyle = '#f4ecff'; g.fillText(`WELT ${s.level + 1}/3`, x + b * .03, y + kopf / 2);
  g.textAlign = 'right'; g.fillStyle = s.sprit < 6 && Math.sin(t * 9) > 0 ? '#ff3b4e' : '#ffb13b'; g.fillText(`SPRIT ${s.sprit}`, x + b * .97, y + kopf / 2);
  for (const [F, p, farbe, ox] of [[L.a, s.a, MAG, x + b * .25 - seite / 2 + b * .008], [L.b, s.b, TUR, x + b * .75 - seite / 2 - b * .008]]) {
    const oy = y + kopf;
    g.strokeStyle = farbe; g.lineWidth = Math.max(1, f * .05); g.strokeRect(ox, oy, seite, seite);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const X = ox + i * f, Y = oy + j * f, c = F[j][i], mx = X + f / 2, my = Y + f / 2;
      if (c === '#') { g.fillStyle = farbe; g.globalAlpha = .32; g.fillRect(X + f * .05, Y + f * .05, f * .9, f * .9); g.globalAlpha = 1; g.strokeRect(X + f * .1, Y + f * .1, f * .8, f * .8); continue; }
      g.fillStyle = '#ffffff30'; g.fillRect(mx - f * .03, my - f * .03, f * .06, f * .06);
      if (c === 'o') { g.strokeStyle = '#9a5bff'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(mx, my, f * (.12 + .11 * k), t * (3 - k) + k, t * (3 - k) + k + 4.4); g.stroke(); } g.strokeStyle = farbe; }
      if (c === 'z') { const q = f * (.3 + .05 * Math.sin(t * 5)); g.strokeStyle = '#ffb13b'; g.lineWidth = f * .08; g.strokeRect(mx - q, my - q, q * 2, q * 2); g.lineWidth = Math.max(1, f * .05); g.strokeStyle = farbe; }
    }
    const mx = ox + (p[1] + .5) * f, my = oy + (p[0] + .5) * f, r = f * .34;
    g.fillStyle = farbe; g.beginPath(); for (let k = 0; k < 8; k++) { const w = k * Math.PI / 4 + t * .8, q = k % 2 ? r * .45 : r; g.lineTo(mx + Math.cos(w) * q, my + Math.sin(w) * q); } g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(mx, my, r * .28, 0, 7); g.fill();
  }
  if (s.ende) {
    const txt = { loch: 'INS SCHWARZE LOCH GESTÜRZT', leer: 'SPRIT LEER', level: 'WELT GESCHAFFT', sieg: 'BEIDE ZU HAUSE' }[s.ende];
    g.fillStyle = '#07040ee6'; g.fillRect(x, y + h * .4, b, h * .22); g.textAlign = 'center'; g.fillStyle = s.ende === 'loch' || s.ende === 'leer' ? '#ff3b4e' : '#fff';
    g.font = `${Math.round(b * .066)}px "NH Schirm", monospace`; g.fillText(txt, x + b / 2, y + h * .515);
  }
  g.restore();
}
