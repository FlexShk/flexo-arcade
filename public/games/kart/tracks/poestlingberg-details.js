// Extras der Pöstlingberg-Spirale: gemalter Himmel mit Stadtblick, Brücken, Bergbahn, Grotte,
// Drachenzug, Basilika, Wolkenkissen. `details` läuft einmal beim Bauen, `update` in jedem Schritt.
import * as THREE from 'three';
import { VC_MAT, VC_MAT_FLAT, bakeGroup, kit } from '../engine/bake.js';
import { canvasTex } from '../engine/track.js';
import { eichhorn, glow } from '../engine/props-berg.js';

const TAU = Math.PI * 2;
const BERG = { x: 60, z: -900 };
const PILZ = ['#ff5a8a', '#4fd8ff', '#ffc23a', '#8cff7a', '#c88aff'];
const bake = (fn) => { const g = new THREE.Group(); fn(kit(g), g); return bakeGroup(g); };
function mesh(t, geo, x = 0, y = 0, z = 0, ry = 0, mat = VC_MAT) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.order = 'YXZ'; m.rotation.y = ry;
  t.root.add(m); t.own.push(geo); return m;
}
// Fahrzeug der Engine gegen ein eigenes Modell tauschen
function swap(t, m, geo) { m.geometry.dispose(); m.geometry = geo; m.rotation.order = 'YXZ'; t.own.push(geo); }
function quad(t, A, B, C, D, c) {      // zwei Dreiecke in die passende Kachel
  const tile = t.tileAt((A[0] + D[0]) / 2, (A[2] + D[2]) / 2);
  tile.pos.push(...A, ...B, ...C, ...B, ...D, ...C); for (let k = 0; k < 6; k++) tile.col.push(c.r, c.g, c.b);
}
// Ruhezustand pro Strecke (Strecke kann mehrmals gebaut werden)
const state = new WeakMap();

// ---------------------------------------------------------------- Himmel und Stadtblick
// Kugel um die Kamera, nur unten offen. Süden: Linz mit Donau und Alpen, Norden: Mühlviertel.
function sky(t) {
  const W = 4096, H = 1024, px = H / 60, hor = H - 14 * px, R = t.rand, e = t.data.env;   // -14 bis 46 Grad
  const tex = canvasTex(W, H, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, hor);
    gr.addColorStop(0, '#3f9be6'); gr.addColorStop(0.6, e.sky); gr.addColorStop(0.92, '#c4e6f6'); gr.addColorStop(1, e.fog);
    g.fillStyle = gr; g.fillRect(0, 0, W, hor + 1); g.fillStyle = e.fog; g.fillRect(0, hor, W, H - hor);
    // Linkes und rechtes Bildende treffen sich im Westen/Osten: Kurven darum mit ganzen Perioden
    const ridge = (base, parts, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) { const u = (x / W) * TAU; let y = base; for (const [n, a, p] of parts) y += a * Math.sin(u * n + p); g.lineTo(x, hor - y * px); } g.lineTo(W, H); g.fill(); };
    const S = W * 0.25;                                                                   // Süden
    for (let i = 0; i < 34; i++) {                                                      // Alpenkette im Süden
      const u = (i - 17) / 17, x = S + u * W * 0.22, h = px * (4.6 - 2.6 * u * u) * (0.65 + R() * 0.5), w = 60 + R() * 50;
      g.fillStyle = i % 2 ? '#a3bfd8' : '#94b3d0'; g.beginPath(); g.moveTo(x - w, hor); g.lineTo(x, hor - h); g.lineTo(x + w, hor); g.fill();
      g.fillStyle = '#f4faff'; g.beginPath(); g.moveTo(x - w * 0.32, hor - h * 0.68); g.lineTo(x, hor - h); g.lineTo(x + w * 0.32, hor - h * 0.68); g.lineTo(x + w * 0.1, hor - h * 0.76); g.lineTo(x - w * 0.1, hor - h * 0.64); g.fill();
    }
    ridge(1.1, [[3, 0.5, 1], [7, 0.25, 2], [2, 0.5, 4.6]], '#a9cbb8'); ridge(0.4, [[5, 0.3, 0], [11, 0.12, 1]], '#a4cf9c');
    const land = g.createLinearGradient(0, hor, 0, H); land.addColorStop(0, '#a4cf9c'); land.addColorStop(0.5, '#a9d49a'); land.addColorStop(1, e.fog); g.fillStyle = land; g.fillRect(0, hor - 1, W, H - hor + 1);
    // Stadt unten im Tal (sieht man nur vom Berg)
    for (let i = 0; i < 900; i++) {
      const u = (R() + R() + R()) / 1.5 - 1, d = R(), x = S + u * W * 0.17, y = hor + (0.4 + d * 7) * px, w = 7 + d * 16, h = 6 + d * 12 + (R() < 0.06 ? 16 : 0);
      g.fillStyle = ['#f4e6cc', '#f0cdb4', '#ffffff', '#dfe6ee', '#ecd9a8'][i % 5]; g.fillRect(x, y - h, w, h); g.fillStyle = i % 3 ? '#c4664c' : '#8a8f9c'; g.fillRect(x - 1, y - h - 3 - d * 3, w + 2, 3 + d * 3);
    }
    g.strokeStyle = '#6db4d8'; g.lineCap = 'round';                                     // Donau als Band
    g.lineWidth = px * 0.9; g.beginPath(); g.moveTo(S - W * 0.24, hor + px * 1.2); g.bezierCurveTo(S - W * 0.12, hor + px * 2, S - W * 0.08, hor + px * 6, S, hor + px * 5.4); g.bezierCurveTo(S + W * 0.08, hor + px * 4.6, S + W * 0.12, hor + px * 1.6, S + W * 0.24, hor + px * 1.4); g.stroke();
    const dx = S + W * 0.03, dy = hor + px * 2.6; g.fillStyle = '#d8c8a8'; g.fillRect(dx - 26, dy - 16, 52, 16); g.fillRect(dx - 9, dy - 58, 16, 58); g.fillStyle = '#7a9a8c'; g.beginPath(); g.moveTo(dx - 11, dy - 57); g.lineTo(dx - 1, dy - 112); g.lineTo(dx + 9, dy - 57); g.fill();   // Domturm
    for (let i = 0; i < 26; i++) {                                                      // Wolken
      const x = 160 + R() * (W - 320), y = H * (0.05 + R() * 0.5), s = 0.6 + R() * 0.9;
      for (const [c, o] of [['#dcecf6', 9], ['#ffffff', 0]]) { g.fillStyle = c; g.beginPath(); for (const [a, b, r] of [[-62, 8, 26], [-26, -8, 36], [18, -14, 42], [60, 6, 28]]) { g.moveTo(x + (a + r) * s, y + (b + o) * s); g.arc(x + a * s, y + (b + o) * s, r * s, 0, TAU); } g.fill(); }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  const geo = new THREE.SphereGeometry(300, 48, 14, 0, TAU, (44 * Math.PI) / 180, (60 * Math.PI) / 180);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthTest: false, depthWrite: false });
  const m = mesh(t, geo, 0, 0, 0, 0, mat); t.own.push(mat, tex);
  m.frustumCulled = false; m.renderOrder = -10;
  m.onBeforeRender = (r, sc, cam) => { m.matrixWorld.makeTranslation(cam.position.x, cam.position.y, cam.position.z); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
}

// ---------------------------------------------------------------- Schilder mit Schrift
function sign(t, text, x, y, z, ry, w, h, bg = '#2f6a50', fg = '#fff4d0') {
  const tex = canvasTex(1024, Math.round((1024 * h) / w), (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = fg; g.lineWidth = H * 0.06; g.strokeRect(H * 0.06, H * 0.06, W - H * 0.12, H * 0.88);
    let f = H * 0.62; do g.font = `bold ${f}px system-ui, "DejaVu Sans", sans-serif`; while (g.measureText(text).width > W * 0.88 && (f *= 0.94));
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.54);
  });
  const mat = new THREE.MeshBasicMaterial({ map: tex }); t.own.push(mat, tex);
  return mesh(t, new THREE.PlaneGeometry(w, h), x, y, z, ry, mat);
}

// ---------------------------------------------------------------- Donaubrücken
function bridge(t, from, to, arch) {
  const m = t.main, i0 = m.idxAt(t.at(from)), i1 = m.idxAt(t.at(to)), c = (h) => new THREE.Color(h);
  const deck = c(arch ? '#e4e8ec' : '#c9c4b8'), dark = c(arch ? '#b8c0c8' : '#a8a294'), rail = c(arch ? '#ffffff' : '#4f8a78');
  const P = (i, lat, y) => [m.X[i] + m.NX[i] * lat, m.Y[i] + y, m.Z[i] + m.NZ[i] * lat];
  for (let i = i0; i < i1; i += 2) {
    const j = Math.min(i1, i + 2), a = m.W[i] / 2, b = m.W[j] / 2;
    for (const s of [-1, 1]) {
      const q = (A, B, C, D, col) => (s > 0 ? quad(t, A, B, C, D, col) : quad(t, B, A, D, C, col));
      q(P(i, s * a, 0.03), P(i, s * (a + 3), 0.25), P(j, s * b, 0.03), P(j, s * (b + 3), 0.25), deck);               // Gehsteig
      q(P(i, s * (a + 3), 0.25), P(i, s * (a + 3), -1.8), P(j, s * (b + 3), 0.25), P(j, s * (b + 3), -1.8), dark);     // Seitenträger
      for (const [y0, y1] of [[1.35, 1.1], [0.8, 0.65]]) { const A = P(i, s * (a + 2.6), y0), B = P(i, s * (a + 2.6), y1), C = P(j, s * (b + 2.6), y0), D = P(j, s * (b + 2.6), y1); quad(t, A, B, C, D, rail); quad(t, B, A, D, C, rail); }
    }
    quad(t, P(i, a + 3, -1.8), P(i, -a - 3, -1.8), P(j, b + 3, -1.8), P(j, -b - 3, -1.8), dark);
    if ((i - i0) % 4 === 0) for (const s of [-1, 1]) { const p = P(i, s * (a + 2.6), 0.2); t.place('bollard', p[0], p[1], p[2], 0, 0.6, 1.1, 0.6, arch ? '#ffffff' : '#7ac0a8'); }
    if (!arch && (i - i0) % 24 === 12) for (const s of [-1, 1]) { const p = P(i, s * (a + 2.2), 0.2); t.place('laterne', p[0], p[1], p[2]); }
  }
  const half = m.W[i0] / 2, n = 3, L = (i1 - i0) * m.SEG;
  for (let k = 1; k < n; k++) {                                                              // Pfeiler im Fluss
    const i = Math.round(i0 + ((i1 - i0) * k) / n), h = m.Y[i] + 3;
    mesh(t, bake((b) => { b.box(half * 2 + 4, h, 3.4, '#cfc8b8', 0, h / 2 - 5, 0); b.cyl(1.7, 1.7, h, '#cfc8b8', half + 2, h / 2 - 5, 0, 10); b.cyl(1.7, 1.7, h, '#cfc8b8', -half - 2, h / 2 - 5, 0, 10); }), m.X[i], 0, m.Z[i], m.heading(i));
  }
  if (arch) for (let k = 0; k < n; k++) {                                                    // weiße Stahlbögen
    const i = Math.round(i0 + ((i1 - i0) * (k + 0.5)) / n), len = L / n - 2, up = 11;
    mesh(t, bake((b) => {
      for (const s of [-1, 1]) for (let q = 0; q < 12; q++) {
        const u0 = q / 6 - 1, u1 = (q + 1) / 6 - 1, z0 = (u0 * len) / 2, z1 = (u1 * len) / 2, y0 = up * (1 - u0 * u0), y1 = up * (1 - u1 * u1), x = s * (half + 3.2);
        const r = b.box(0.8, 0.9, Math.hypot(z1 - z0, y1 - y0) + 0.3, '#f4f7fa', x, (y0 + y1) / 2, (z0 + z1) / 2); r.rotation.x = -Math.atan2(y1 - y0, z1 - z0);
        if (q) b.box(0.22, y0 + 0.4, 0.22, '#dfe6ec', x, y0 / 2 - 0.2, z0);
      }
      for (const u of [-0.35, 0, 0.35]) b.box(half * 2 + 6.4, 0.5, 0.6, '#f4f7fa', 0, up * (1 - u * u), (u * len) / 2);
    }), m.X[i], m.Y[i], m.Z[i], m.heading(i));
  }
}

// ---------------------------------------------------------------- Tunnel (Grotte, Geheimgang, Drachenhöhlen)
// Bogen über einer Fahrlinie, innen bunt, außen Fels. Wo sich Röhren treffen, bleibt die Wand offen.
function tunnels(t, list) {
  const R = t.rand, K = 16;
  const inside = (o, x, y, z, slack) => {
    const q = { pos: { x, z }, idx: 0 }; o.p.locateGlobal(q);
    if (q.idx < o.i0 - 2 || q.idx > o.i1 + 2) return false;
    const a = Math.abs(q.lat) / (o.r + slack), b = (y - o.p.Y[q.idx]) / (o.h + slack); return b < 1 && a * a + Math.max(0, b) ** 2 < 1;
  };
  for (const o of list) {
    const ring = (i, grow) => Array.from({ length: K + 1 }, (_, k) => {
      const a = (k / K) * Math.PI, j = 1 + 0.06 * Math.sin(i * 0.8 + k * 1.9), lat = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * (o.r + grow) * j, y = Math.sin(a) ** 0.8 * (o.h + grow) * j - (k % K ? 0 : 1.5 + grow);
      return [o.p.X[i] + o.p.NX[i] * lat, o.p.Y[i] + y, o.p.Z[i] + o.p.NZ[i] * lat];
    });
    const step = 2, others = list.filter((x) => x !== o), inC = o.inner.map((c) => new THREE.Color(c)), outC = ['#7d9a62', '#8aa56c', '#93917f'].map((c) => new THREE.Color(c));
    let A = ring(o.i0, 0), OA = ring(o.i0, 1.6);
    for (let i = o.i0; i < o.i1; i += step) {
      const j = Math.min(o.i1, i + step), B = ring(j, 0), OB = ring(j, 1.6);
      for (let k = 0; k < K; k++) {
        const hidden = (P, Q, slack) => { const c = [0, 1, 2].map((n) => (P[k][n] + P[k + 1][n] + Q[k][n] + Q[k + 1][n]) / 4); return others.some((x) => inside(x, ...c, slack)); };
        if (!hidden(A, B, 0.1)) quad(t, A[k], A[k + 1], B[k], B[k + 1], inC[Math.floor(R() * inC.length)]);
        if (!hidden(OA, OB, 1.4)) quad(t, OA[k + 1], OA[k], OB[k + 1], OB[k], outC[Math.floor(R() * outC.length)]);
      }
      A = B; OA = OB;
    }
    for (const i of [o.i0, o.i1]) {                                                          // Stirnseiten
      const a = ring(i, 0), b = ring(i, 1.6), mid = a[K / 2];
      if (others.some((x) => inside(x, mid[0], mid[1] - 3, mid[2], 0))) continue;
      for (let k = 0; k < K; k++) { quad(t, a[k], b[k], a[k + 1], b[k + 1], outC[2]); quad(t, b[k], a[k], b[k + 1], a[k + 1], outC[2]); }
    }
  }
}

function grotto(t) {
  const m = t.main, sc = t.shortcuts.find((p) => p.sc.id === 'geheimgang'), rail = t.lines[0], cross = t.crossings[0];
  const i0 = m.idxAt(t.at('grotte:0.03')), i1 = m.idxAt(t.at('grotte:0.93')), rc = Math.round(cross.lineS / rail.SEG), rs = Math.round(46 / rail.SEG);
  const main = { p: m, i0, i1, r: 11.6, h: 11, inner: ['#5b4a9c', '#6552ac', '#7059b4', '#4f4390'] };
  tunnels(t, [main,
    { p: sc, i0: 3, i1: sc.N - 4, r: 7.6, h: 8, inner: ['#2f7f96', '#38909f', '#2a6f8c'] },
    { p: rail, i0: 0, i1: Math.max(4, rc - rs), r: 5, h: 7.4, inner: ['#4a3a6a'] }, { p: rail, i0: Math.min(rail.N - 5, rc + rs), i1: rail.N - 1, r: 5, h: 7.4, inner: ['#4a3a6a'] },
    { p: rail, i0: rc - Math.round(17 / rail.SEG), i1: rc + Math.round(17 / rail.SEG), r: 4.6, h: 7, inner: ['#5b4a9c'] }]);

  // Grottenboden statt Wiese
  for (const s of [-1, 1]) t.ribbon(m, (i) => s * (m.W[i] / 2 + 1.2), (i) => s * (m.W[i] / 2 + 4.4), 0.02, (i) => (i >= i0 && i < i1 ? (Math.floor(i / 3) % 2 ? '#54458e' : '#5e4f9a') : null));
  for (const s of [-1, 1]) t.ribbon(sc, (i) => s * (sc.W[i] / 2 + 1.2), (i) => s * (sc.W[i] / 2 + 3.4), 0.015, (i) => (i > 10 && i < sc.N - 10 ? '#3a7a8c' : null));

  // Leben in der Grotte: nur dort, wo wirklich Wand ist (nicht vor Geheimgang und Drachengleis)
  const R = t.rand, free = (x, z, r, own) => t.hashPaths.every((p) => { if (p === own) return true; const q = { pos: { x, z }, idx: 0 }; p.locateGlobal(q); return Math.abs(q.lat) > p.W[q.idx] / 2 + r || q.idx < 2 || q.idx > p.N - 3; });
  const line = (p, a, b, every, lat, fn) => { for (let i = a; i < b; i += every) for (const s of [-1, 1]) { const l = s * (lat + R() * 0.8), x = p.X[i] + p.NX[i] * l, z = p.Z[i] + p.NZ[i] * l; if (free(x, z, 2.5, p)) fn(x, p.Y[i], z, Math.atan2(-s * p.NX[i], -s * p.NZ[i]), i, s); } };
  const pick = (a) => a[Math.floor(R() * a.length)];
  line(m, i0 + 4, i1 - 4, 7, 9.3, (x, y, z, ry, i) => {
    const w = R(); if (w < 0.42) t.place('leuchtpilz', x, y - 0.1, z, R() * 6, 0.9 + R() * 0.6, undefined, undefined, pick(PILZ));
    else if (w < 0.66) t.place('kristall', x, y - 0.1, z, R() * 6, 0.8 + R() * 0.6, undefined, undefined, pick(PILZ));
    else t.place('zwerg' + Math.floor(R() * 4), x, y, z, ry, 0.95);
  });
  line(m, i0 + 20, i1 - 20, 46, 9.2, (x, y, z, ry) => t.place('zwergenhaus', x, y - 0.1, z, ry, 0.85, 0.85, 0.85, pick(['#ff5a4a', '#ff8ac0', '#ffb03a'])));
  for (let i = i0 + 6; i < i1 - 4; i += 9) { const l = (R() - 0.5) * 9; t.place('tropfstein', m.X[i] + m.NX[i] * l, m.Y[i] + 11.2 - Math.abs(l) * 0.12, m.Z[i] + m.NZ[i] * l, R() * 6, 0.7 + R() * 0.4, undefined, undefined, pick(['#a898e8', '#c8b0ff', '#88c8f0'])); t.place('sternchen', m.X[i] - m.NX[i] * l, m.Y[i] + 8.6, m.Z[i] - m.NZ[i] * l, R() * 6, 1, 1, 1, pick(PILZ)); }
  line(sc, 24, sc.N - 24, 8, 5.4, (x, y, z) => t.place('kristall', x, y - 0.1, z, R() * 6, 0.8, 0.8, 0.8, pick(['#4fd8ff', '#8cffe0', '#a0b0ff'])));

  // Wasserfall vor dem Geheimgang: halb durchsichtig, man fährt hindurch
  const wi = 25, tex = canvasTex(128, 256, (g, w, h) => { g.fillStyle = '#8fdcff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,255,255,${0.25 + R() * 0.6})`; const y = R() * h, l = 30 + R() * 90, x = R() * w; g.fillRect(x, y, 2 + R() * 5, l); g.fillRect(x, y - h, 2 + R() * 4, l); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(2, 1);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false }); t.own.push(mat, tex);
  mesh(t, new THREE.PlaneGeometry(13.6, 8), sc.X[wi], sc.Y[wi] + 3.8, sc.Z[wi], sc.heading(wi), mat);

  // Eingang: alter Befestigungsturm mit Zinnen; Ausgang etwas kleiner
  const portal = (w, towers) => bake((k) => {
    const sh = new THREE.Shape(); sh.moveTo(-w, -2); sh.lineTo(w, -2); sh.lineTo(w, 15.5); sh.lineTo(-w, 15.5);
    const ho = new THREE.Path(); for (let n = 0; n <= 14; n++) { const a = (n / 14) * Math.PI; ho[n ? 'lineTo' : 'moveTo'](Math.cos(a) * 10.6, Math.max(-1.99, Math.sin(a) * 10.2 - (n % 14 ? 0 : 1.9))); } sh.holes.push(ho);
    k.add(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }), '#c9b795', 0, 0, -1.5);
    for (let n = -5; n <= 5; n++) k.box(1.4, 1.5, 3, '#d8c8a8', (n * w) / 5.6, 16.2, 0);
    if (towers) for (const s of [-1, 1]) {
      k.cyl(5, 5.6, 23, '#bfae8c', s * (w + 2.5), 9.5, 0, 16); k.cyl(5.6, 5.6, 1, '#d8c8a8', s * (w + 2.5), 20.6, 0, 16);
      for (let n = 0; n < 9; n++) { const a = (n / 9) * TAU; k.box(1.5, 1.6, 1.2, '#d8c8a8', s * (w + 2.5) + Math.sin(a) * 4.9, 21.8, Math.cos(a) * 4.9, a); }
      for (const y of [6, 12]) k.box(0.9, 2.2, 0.4, '#3a3040', s * (w + 2.5), y, -5.25); k.cyl(0.1, 0.1, 6, '#eeeeee', s * (w + 2.5), 24, 0, 5); k.box(3, 1.6, 0.1, s > 0 ? '#e8503a' : '#ffd23f', s * (w + 2.5) + 1.5, 26, 0);
    }
  });
  const a = i0 - 1, b = i1 + 1;
  mesh(t, portal(15, true), m.X[a], m.Y[a], m.Z[a], m.heading(a)); mesh(t, portal(14, false), m.X[b], m.Y[b], m.Z[b], m.heading(b));
  sign(t, 'GROTTENBAHN', m.X[a] - m.TX[a] * 1.75, m.Y[a] + 13, m.Z[a] - m.TZ[a] * 1.75, m.heading(a) + Math.PI, 19, 3, '#5a3a9a', '#ffe07a');

  // Drachenzug: Kopf und zwei Wagen mit Kindern
  const wagon = (n) => bake((k) => {
    const c = n % 2 ? '#48b85a' : '#58cc68';
    k.box(3, 1.5, 11.6, c, 0, 1.5, 0); k.box(3.1, 0.35, 11.8, '#ffd23f', 0, 2.3, 0); for (const s of [-1, 1]) for (const z of [-3.6, 3.6]) k.cyl(0.6, 0.6, 0.3, '#5a3a2a', s * 1.5, 0.6, z, 10, 0, Math.PI / 2);
    for (let i = 0; i < (n ? 4 : 2); i++) for (const s of [-0.7, 0.7]) { const z = (n ? -4.2 : -4.6) + i * 2.7; k.cyl(0.36, 0.42, 1, PILZ[(i * 2 + (s > 0) + n) % 5], s, 2.7, z, 7); k.ball(0.36, '#ffd1b0', s, 3.5, z, 1, 1, 1, 7); }
    for (let i = 0; i < (n ? 5 : 2); i++) k.cone(0.4, 1.1, '#ff7a3a', 0, 2.9, (n ? -5 : -5.4) + i * 2.6, 5);
    if (n === 0) {
      k.cyl(1, 1.4, 3.6, '#58cc68', 0, 3.4, 3.2, 10, 0.5); k.ball(1.7, '#62d672', 0, 5.2, 4.6, 1, 0.9, 1.15, 12); k.ball(1.1, '#7ae488', 0, 4.8, 6.3, 1.05, 0.65, 1.1, 10);
      for (const s of [-1, 1]) { glow(k.ball(0.52, '#fff8d0', s * 0.75, 6.2, 5.4, 1, 1, 1, 9), 1.4); k.ball(0.24, '#1a1a1a', s * 0.8, 6.25, 5.85, 1, 1, 1, 7); k.ball(0.16, '#2a7a3a', s * 0.4, 5.25, 7.3, 1, 1, 1, 6); k.cone(0.32, 1.5, '#ffd23f', s * 0.9, 7.1, 4, 6, -0.4); const w = k.box(3.4, 0.16, 2.6, '#ff9a4a', s * 2.6, 4, 1); w.rotation.z = s * 0.6; }
      for (let i = 0; i < 5; i++) k.cone(0.13, 0.36, '#ffffff', -0.64 + i * 0.32, 4.35, 7.05, 4, Math.PI);
    }
  });
  rail.trains[0].meshes.forEach((o, n) => swap(t, o, wagon(n)));
}

// ---------------------------------------------------------------- Basilika (vereinfacht, Türme nach Süden)
function basilica(t) {
  const y = t.terrainY(BERG.x, BERG.z - 8);
  const b = mesh(t, bake((k) => {
    const G = '#f6dfa0', W = '#fffaf0', D = '#5a9a88';
    k.box(46, 5, 54, '#cfc3a4', 0, -2, -6); for (let i = 0; i < 5; i++) k.box(18 - i * 0.6, 0.5, 6 - i, '#e4dcc8', 0, 0.2 + i * 0.45, 22.5 - i * 0.5);
    k.box(18, 15, 30, G, 0, 8, -8); k.box(26, 11, 12, G, 0, 6, -10); k.box(18.6, 0.8, 30.6, W, 0, 15.6, -8); k.box(26.6, 0.7, 12.6, W, 0, 11.6, -10);
    const r = new THREE.CylinderGeometry(0.1, 13.2, 5.5, 4, 1); r.rotateY(Math.PI / 4); r.scale(1, 1, 1.6); k.add(r, '#a8503c', 0, 18.6, -8);
    k.cyl(5.4, 5.4, 4, W, 0, 20, -10, 16); k.ball(5.6, D, 0, 22, -10, 1, 0.95, 1, 16); k.cyl(1, 1.2, 2.4, W, 0, 28, -10, 8); k.ball(0.6, '#ffd23f', 0, 29.6, -10);
    k.box(11, 17, 2.4, G, 0, 9, 8); k.box(11.6, 0.8, 3, W, 0, 13, 8.2); k.cone(6.4, 3.8, W, 0, 19.4, 8, 3).rotation.y = Math.PI; k.box(3.4, 5.4, 0.3, '#6a4028', 0, 4.4, 9.3); k.cyl(1.7, 1.7, 0.3, '#6a4028', 0, 7.1, 9.3, 14, Math.PI / 2); k.cyl(1.5, 1.5, 0.3, '#5a86b8', 0, 10.6, 9.3, 16, Math.PI / 2);
    for (const s of [-1, 1]) {                                                     // zwei Türme mit Zwiebelhauben
      const x = s * 9; k.box(7, 25, 7, G, x, 13, 7); for (const h of [9.5, 17, 25.4]) k.box(7.7, 0.8, 7.7, W, x, h, 7); for (const [a, b] of [[-3.3, -3.3], [3.3, -3.3], [-3.3, 3.3], [3.3, 3.3]]) k.box(0.9, 25, 0.9, W, x + a, 13, 7 + b);
      for (const h of [6, 13.4]) k.box(1.6, 3.2, 0.3, '#5a86b8', x, h, 10.6); k.box(2.2, 4, 0.3, '#4a4038', x, 21, 10.6); k.box(0.3, 4, 2.2, '#4a4038', x + s * 3.6, 21, 7); k.cyl(1.3, 1.3, 0.3, '#fffaf0', x, 16.9, 10.95, 16, Math.PI / 2); k.box(0.16, 1, 0.1, '#222', x, 17.2, 11.15);
      k.cyl(2.6, 3.6, 2, D, x, 26.8, 7, 8); k.ball(3.3, D, x, 29.6, 7, 1, 0.95, 1, 12); k.cyl(1.1, 1.5, 2.6, W, x, 33.4, 7, 8); k.ball(1.5, D, x, 35.2, 7, 1, 1.1, 1, 10); k.cone(0.4, 3.4, D, x, 38, 7, 6); k.ball(0.45, '#ffd23f', x, 39.8, 7); k.box(0.2, 1.9, 0.2, '#ffd23f', x, 41, 7); k.box(1.1, 0.2, 0.2, '#ffd23f', x, 41.3, 7);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -19 + i * 6.4; k.box(0.3, 4.6, 2, '#5a86b8', s * (i === 1 || i === 2 ? 13.05 : 9.05), 6.6, z); }
  }), BERG.x, y + 1, BERG.z - 8, 0.2);
  b.scale.setScalar(1.2);
}

// Am steilen Hang ragt das grobe Geländeraster (8 m) stellenweise über die Fahrbahn: dort absenken
function trimTerrain(t) {
  const g = t.grid, W = g.nx + 1, low = new Set(), v = new THREE.Vector3();
  for (let pass = 0; pass < 4; pass++) for (const p of t.paths) for (let i = 0; i < p.N; i += 2) for (let f = -1.1; f <= 1.11; f += 0.275) {
    p.point(i * p.SEG, (f * p.W[i]) / 2, v);
    const over = t.terrainY(v.x, v.z) - v.y + 0.06; if (over <= 0) continue;
    const ix = Math.floor((v.x - g.x0) / g.C), iz = Math.floor((v.z - g.z0) / g.C);
    for (const n of [iz * W + ix, iz * W + ix + 1, (iz + 1) * W + ix, (iz + 1) * W + ix + 1]) { g.H[n] -= over; low.add(n); }
  }
  if (low.size) t.root.traverse((o) => {
    if (o.name !== 'terrain') return;
    const q = o.geometry.attributes.position; let hit = false;
    for (let i = 0; i < q.count; i++) { const n = Math.round((q.getZ(i) - g.z0) / g.C) * W + Math.round((q.getX(i) - g.x0) / g.C); if (low.has(n)) { q.setY(i, g.H[n]); hit = true; } }
    if (hit) o.geometry.computeVertexNormals();
  });
}

// ---------------------------------------------------------------- alles zusammen
export function details(t) {
  const m = t.main, st = { cloudT: new WeakMap(), pushT: new WeakMap() }; state.set(t, st);
  const at = (a, lat = 0) => { const s = t.at(a), p = m.point(s, lat), i = m.idxAt(s); return { x: p.x, y: p.y, z: p.z, g: t.terrainY(p.x, p.z), h: m.heading(i), i, s }; };
  trimTerrain(t); sky(t);
  bridge(t, '#2+4', '#6-4', false); bridge(t, '#60-6', '#64', true);

  // Hauptplatz: Säule in der Platzmitte neben der Fahrbahn (Wolkensäule mit Goldkugel und Stern)
  let p = at('platz:0.42', -19);
  mesh(t, bake((k) => {
    for (let i = 0; i < 3; i++) k.cyl(4.4 - i * 0.8, 4.6 - i * 0.8, 0.5, '#e4dcd0', 0, 0.25 + i * 0.5, 0, 8); k.box(3, 3, 3, '#f8f2e8', 0, 3, 0); k.cyl(0.9, 1.2, 11, '#f8f2e8', 0, 10, 0, 10);
    for (let i = 0; i < 12; i++) { const a = i * 1.9; k.ball(0.85 - i * 0.02, '#ffffff', Math.cos(a) * 1, 5.4 + i * 0.85, Math.sin(a) * 1, 1, 0.75, 1, 7); }
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.8, x = Math.cos(a) * 2.7, z = Math.sin(a) * 2.7; k.cone(0.45, 1.6, '#ffffff', x, 2.4, z, 7); k.ball(0.32, '#ffffff', x, 3.4, z, 1, 1, 1, 7); }
    k.ball(1, '#ffd23f', 0, 16.3, 0, 1, 1, 1, 10); for (let i = 0; i < 8; i++) { const b = k.box(0.14, 3.2, 0.14, '#ffd23f', 0, 16.3, 0); b.rotation.z = (i * Math.PI) / 8; }
  }), p.x, p.g, p.z, p.h);

  // Stiege: Steinstufen
  const st1 = t.shortcuts.find((q) => q.sc.id === 'stiege');
  t.ribbon(st1, -3.4, 3.4, 0.05, (i) => (i < 12 || i > st1.N - 12 ? null : i % 3 ? '#d6cfc0' : '#8f887a'));

  // Bergbahn: Schienen in der Fahrbahn, Stationen, gelber Wagen statt Traktor
  const mv = t.obstacles.find((o) => o.model === 'bergbahn'), r0 = m.idxAt(mv.s0), r1 = m.idxAt(mv.s1), on = (i) => i >= r0 && i <= r1;
  for (const s of [-1, 1]) t.ribbon(m, (i) => mv.lat + s * 0.72 - 0.1, (i) => mv.lat + s * 0.72 + 0.1, 0.09, (i) => (on(i) ? '#e6ebf2' : null));
  t.ribbon(m, () => mv.lat - 1.25, () => mv.lat + 1.25, 0.06, (i) => (on(i) ? (Math.floor(i / 2) % 2 ? '#7e7a78' : '#8a8682') : null));
  swap(t, mv.mesh, bake((k) => {
    const Y = '#ffcf2a', C = '#fff4d8';
    k.box(2.7, 1.5, 11, Y, 0, 1.35, -3); k.box(2.6, 1.3, 10.8, '#a8dcf4', 0, 2.7, -3); k.box(2.8, 0.5, 11.4, C, 0, 3.6, -3); k.box(2.2, 0.3, 9, '#c8c0a8', 0, 3.95, -3); k.box(2.8, 0.18, 11.1, '#c23a2a', 0, 1.9, -3); k.box(2.3, 0.6, 9, '#3a3a44', 0, 0.45, -3);
    for (let i = 0; i < 6; i++) for (const s of [-1, 1]) k.box(0.1, 1.35, 0.35, C, s * 1.33, 2.7, -8.2 + i * 2.08);
    for (const z of [-7, 1]) for (const s of [-1, 1]) k.cyl(0.42, 0.42, 0.2, '#55555f', s * 0.8, 0.42, z, 10, 0, Math.PI / 2);
    k.box(0.1, 1.5, 0.1, '#444', 0, 4.6, -3, 0).rotation.x = 0.4; k.box(1.8, 0.1, 0.3, '#444', 0, 5.2, -2.6); for (const z of [2.55, -8.55]) for (const s of [-0.8, 0.8]) glow(k.ball(0.2, z > 0 ? '#fff4c0' : '#ff5040', s, 1.3, z, 1, 1, 0.5, 6), 1.5);
    for (let i = 0; i < 5; i++) for (const s of [-0.65, 0.65]) k.ball(0.28, '#ffd1b0', s, 2.75, -7 + i * 1.9, 1, 1, 1, 6);
  }));
  for (const [a, name] of [['#7+16', 'Bergbahn Talstation'], ['#16+8', 'Bergstation']]) {
    p = at(a, m.W[m.idxAt(t.at(a))] / 2 + 13);
    mesh(t, bake((k) => { k.box(6, 6, 16, '#fff0c8', 1, 2, 0); k.box(6.8, 0.6, 17, '#2f6a50', 1, 5.2, 0); for (const z of [-6, -2, 2, 6]) { k.box(0.4, 4.6, 0.4, '#2f6a50', -6, 2.3, z); k.box(0.2, 2.4, 1.8, '#6fa8d0', -2.05, 1.8, z); } k.box(5, 0.4, 17, '#3f8a68', -4.2, 4.8, 0); k.box(5, 2, 16, '#c8c0b0', -4.2, -0.75, 0); k.box(1.4, 1.4, 1.4, '#fff0c8', 1, 6.3, 0); k.cone(1.3, 1.6, '#2f6a50', 1, 7.7, 0, 4); }), p.x, p.g, p.z, p.h + Math.PI);
    const q = at(a, m.W[p.i] / 2 + 6.2); sign(t, name, q.x, p.g + 5.9, q.z, p.h - Math.PI / 2 + Math.PI, 11, 1.4);
  }

  grotto(t); basilica(t);

  // Wegweiser über der Straße
  for (const [a, text] of [['trasse:0.42', 'Pöstlingberg 539 m'], ['wald:0.03', 'Achtung, Eichhörnchen!']]) {
    p = at(a); const w = m.W[p.i] + 9;
    mesh(t, bake((k) => { for (const s of [-1, 1]) k.cyl(0.25, 0.35, 9, '#7a5434', (s * w) / 2, 4, 0, 7); k.box(w, 0.5, 0.5, '#7a5434', 0, 8.3, 0); }), p.x, p.y, p.z, p.h);
    sign(t, text, p.x - Math.sin(p.h) * 0.3, p.y + 7, p.z - Math.cos(p.h) * 0.3, p.h + Math.PI, 13, 2);
  }

  // Aussichtskante: Wolkenkissen links und rechts der Landung und als Polster auf der Fahrbahn
  const s0 = t.at('#36+22');
  for (let i = 0; i < 16; i++) { const s = s0 + 6 + i * 5, k = m.idxAt(s), l = m.W[k] / 2 + 2.6, q = i % 2 ? 1 : -1; for (const sg of [-1, 1]) { const c = m.point(s, sg * (l + (i % 3))); t.place('wolkenkissen', c.x, Math.max(t.terrainY(c.x, c.z), c.y - 1) + 0.6, c.z, i, 0.9 + ((i + (sg > 0)) % 3) * 0.2); } if (q > 0 && i > 3 && i < 12) { for (const f of [-0.55, 0, 0.55]) { const c = m.point(s, (f * m.W[k]) / 2); t.place('wolkenkissen', c.x, c.y - 0.35, c.z, i + f, 0.62, 0.42, 0.62); } } }
  st.c0 = s0 + 14; st.c1 = s0 + 68;

  // Pfeiltafeln außen in den Haarnadelkurven, abwechselnd rechts und links
  [40, 43, 46, 49, 52, 55].forEach((c, n) => {
    const a = t.at('#' + c), b = t.at('#' + (c + 2)), out = n % 2 ? 1 : -1;      // erste Kehre biegt nach rechts, außen ist links
    for (let f = 0.1; f < 0.95; f += 0.16) { const s = a + (b - a) * f, i = m.idxAt(s), q = m.point(s, out * (m.W[i] / 2 + 4.6)); t.place('kurvenpfeil', q.x, t.terrainY(q.x, q.z), q.z, Math.atan2(-out * m.NX[i], -out * m.NZ[i]) + (out > 0 ? 0 : 0), out > 0 ? -1 : 1, 1, 1); }
  });

  // Ufer: Riesenrad als Gruß vom Urfahraner Markt, Ausflugsschiff auf der Donau
  const rx = -120, rz = -372, ry = t.terrainY(rx, rz);
  mesh(t, bake((k) => { for (const z of [-2.4, 2.4]) for (const s of [-1, 1]) k.cyl(0.35, 0.55, 27, '#ffffff', s * 5, 12.6, z, 6).rotation.z = s * 0.38; k.cyl(0.8, 0.8, 6, '#ffd23f', 0, 25, 0, 10, Math.PI / 2); }), rx, ry, rz, 0.3);
  const wheel = mesh(t, bake((k) => {
    for (const z of [-1.4, 1.4]) { k.add(new THREE.TorusGeometry(20, 0.3, 5, 36), '#ff5fa8', 0, 0, z); for (let i = 0; i < 6; i++) k.box(40, 0.24, 0.24, '#f0f0ff', 0, 0, z).rotation.z = (i * Math.PI) / 6; }
    for (let i = 0; i < 12; i++) k.ball(1.7, PILZ[i % 5], Math.cos((i * TAU) / 12) * 20, Math.sin((i * TAU) / 12) * 20, 0, 1, 1, 1, 8);
  }), rx, ry + 25, rz, 0.3);
  const ship = mesh(t, bake((k) => { k.box(8, 2.4, 34, '#ffffff', 0, 1, 0); k.cone(4.1, 7, '#ffffff', 0, 1, 20, 4, Math.PI / 2).rotation.y = 0; k.box(8.2, 0.5, 34.2, '#2e6ab0', 0, 1.6, 0); k.box(6.6, 2.4, 24, '#a8dcf4', 0, 3.4, -2); k.box(7.2, 0.4, 26, '#ffffff', 0, 4.8, -2); k.box(4, 2, 5, '#ffffff', 0, 5.8, 6); k.box(4.1, 0.8, 5.1, '#6fa8d0', 0, 6.1, 6); for (let i = 0; i < 6; i++) k.cone(1.4, 0.6, i % 2 ? '#ffd23f' : '#e8503a', (i % 2) * 3 - 1.5, 7, -12 + i * 2.6, 7); }), 0, 0, -218);

  // Ballone über dem Tal
  const balloon = (c1, c2) => bake((k) => { for (let i = 0; i < 8; i++) k.add(new THREE.SphereGeometry(7, 3, 9, (i / 8) * TAU, TAU / 8), i % 2 ? c1 : c2, 0, 9, 0, 0, 0, 0, 1, 1.15, 1); k.box(2.2, 1.7, 2.2, '#8a5a34', 0, -1.6, 0); for (const a of [-0.9, 0.9]) for (const b of [-0.9, 0.9]) k.cyl(0.05, 0.05, 4, '#555', a, 0.8, b, 4); });
  const bal = [[300, 105, -800, '#e8503a', '#ffd23f'], [-20, 62, -560, '#4f95ec', '#ffffff'], [420, 60, -470, '#3cb86a', '#fff0a0']].map(([x, y, z, a, b]) => ({ x, y, z, m: mesh(t, balloon(a, b), x, y, z) }));

  // Eichhörnchen statt Rebhühner
  const eh = bake((k) => eichhorn(k)); t.own.push(eh);
  for (const o of t.obstacles) if (o.model === 'eichhorn') o.mesh.geometry = eh;

  Object.assign(st, { mv, wheel, ship, bal, fall: t.root.children.find((o) => o.material?.transparent && o.material.opacity === 0.72)?.material.map });
}

export function update(t, dt, time, karts, fx) {
  const st = state.get(t), m = t.main; if (!st) return;
  st.wheel.rotation.z = time * 0.15;
  const L = 1500, u = (time * 7) % (2 * L), back = u > L; st.ship.position.x = 180 + (back ? 1.5 * L - u : u - L / 2); st.ship.position.z = back ? -242 : -214; st.ship.rotation.y = back ? -Math.PI / 2 : Math.PI / 2;
  st.bal.forEach((b, i) => { b.m.position.y = b.y + Math.sin(time * 0.4 + i * 2) * 3; b.m.rotation.y = time * 0.05; });
  if (st.fall) st.fall.offset.y = (time * 0.9) % 1;

  // Bergbahn: neigt sich mit der Steigung und schiebt Karts an, die knapp vor ihr fahren
  const o = st.mv;
  if (o.mesh.visible && o.pos) {
    const a = m.wrap(m.idxAt(o.ms) - 6), b = m.wrap(a + 9); o.mesh.rotation.x = -Math.atan((m.Y[b] - m.Y[a]) / (9 * m.SEG));
  }
  for (const k of karts) {
    if (k.path) continue;
    if (o.mesh.visible && o.pos) {
      const ds = ((k.s - o.ms + t.LEN * 1.5) % t.LEN) - t.LEN / 2;
      if (ds >= 3 && ds < 7 && Math.abs(k.lat - o.lat) < 2.6 && k.speed > 0 && k.spin <= 0 && !(st.pushT.get(k) > time)) { st.pushT.set(k, time + 4); fx.draft(k); }
    }
    // Wolkenkissen: einmal weich hüpfen
    if (!k.air && k.s > st.c0 && k.s < st.c1 && k.speed > 12 && !(st.cloudT.get(k) > time)) { st.cloudT.set(k, time + 8); k.vy = 8; k.air = true; }
  }
}
