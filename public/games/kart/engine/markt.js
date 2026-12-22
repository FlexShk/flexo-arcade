// Attraktionen des Jahrmarkts: alles Bewegte und Einmalige (Riesenrad, Autoscooter, Fässer,
// Feuerwerk ...). Eine Strecke zählt sie unter `attractions: [{ type, ... }]` auf.
// Jeder Typ baut seine Teile und gibt (falls bewegt) eine Funktion (dt, time, karts, fx) zurück.
// Gebaut wird vor finishTiles(), darum darf hier auch place() und tile.pos benutzt werden.
import * as THREE from 'three';
import { VC_MAT, bakeGroup, kit } from './bake.js';
import { lit, BUNT } from './props-markt.js';

const TAU = Math.PI * 2;
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
const compose = (x, y, z, rx, ry, rz, s = 1) => m4.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s3.set(s, s, s));
const bake = (fn) => { const g = new THREE.Group(); fn(kit(g), g); return bakeGroup(g); };
const near = (k, p, r, dy = 2.2) => (k.pos.x - p.x) ** 2 + (k.pos.z - p.z) ** 2 < r * r && Math.abs(k.y - p.y) < dy;

function mesh(t, geo, mat = VC_MAT) { const m = new THREE.Mesh(geo, mat); t.root.add(m); t.own.push(geo); return m; }
function many(t, geo, n, center, r, mat = VC_MAT) {      // bewegte Instanzen mit fester Hüllkugel
  const m = new THREE.InstancedMesh(geo, mat, n); m.boundingSphere = new THREE.Sphere(center.clone(), r);
  t.root.add(m); t.own.push(geo); return m;
}
// Weltposition neben der Hauptstrecke: at + lat (von der Mitte), auf dem Gelände
function spot(t, a) {
  const s = t.at(a.at), i = t.main.idxAt(s), p = t.main.point(s, a.lat || 0);
  p.y = t.terrainY(p.x, p.z);
  return { p, h: t.main.heading(i), s, i };
}
function canvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }

// Rohr entlang einer Fahrlinie (Geländer, Achterbahn-Schienen)
function tube(t, p, i0, i1, latF, dy, r, color, step = 2) {
  const c = new THREE.Color(color).multiplyScalar(1.7);
  const ring = (i) => {
    const k = p.wrap(i), lat = latF(k), x = p.X[k] + p.NX[k] * lat, y = p.Y[k] + dy, z = p.Z[k] + p.NZ[k] * lat;
    return [[r, 0], [0, r], [-r, 0], [0, -r]].map(([a, b]) => [x + p.NX[k] * a, y + b, z + p.NZ[k] * a]);
  };
  let A = ring(i0);
  for (let i = i0; i < i1; i += step) {
    const B = ring(Math.min(i1, i + step)), tile = t.tileAt(A[0][0], A[0][2]);
    for (let a = 0; a < 4; a++) { const b = (a + 1) % 4; tile.pos.push(...A[a], ...B[a], ...A[b], ...A[b], ...B[a], ...B[b]); for (let n = 0; n < 6; n++) tile.col.push(c.r, c.g, c.b); }
    A = B;
  }
}

const TYPES = {
  // Abendhimmel mit Sternen, Mond und der Linzer Silhouette; folgt der Kamera
  himmel(t) {
    const W = 4096, H = 1024, px = H / 60, hor = H - 6 * px, R = t.rand;    // Bild reicht von -6 bis 54 Grad
    const tex = canvas(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, hor);
      gr.addColorStop(0, t.data.env.sky); gr.addColorStop(0.55, '#4a3a86'); gr.addColorStop(0.82, '#a0528e'); gr.addColorStop(0.94, '#e0806a'); gr.addColorStop(1, t.data.env.fog);
      g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = t.data.env.fog; g.fillRect(0, hor, W, H);
      for (let i = 0; i < 700; i++) { const y = R() ** 1.4 * hor * 0.75; g.fillStyle = `rgba(255,255,240,${(0.9 - y / hor) * (0.4 + R() * 0.6)})`; const r = 1 + R() * 2; g.fillRect(R() * W, y, r, r); }
      g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(W * 0.43, hor - 26 * px, 26, 0, TAU); g.fill();
      g.fillStyle = '#4a3a86'; g.beginPath(); g.arc(W * 0.43 + 13, hor - 26 * px - 8, 23, 0, TAU); g.fill();
      // Hügel im Norden, ganz links/rechts im Bild; der Pöstlingberg am höchsten
      const hill = (x) => { const u = x / W; return px * (1.6 + 5.2 * Math.exp(-(((u - 0.86) / 0.05) ** 2)) + 2 * Math.exp(-(((u - 0.72) / 0.07) ** 2)) + 1.6 * Math.exp(-(((u - 0.97) / 0.05) ** 2)) + 0.5 * Math.sin(u * TAU * 7)); };
      g.fillStyle = '#4b3a72'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, hor - hill(x % W)); g.lineTo(W, H); g.fill();
      for (let i = 0; i < 260; i++) { const x = R() * W; g.fillStyle = R() < 0.5 ? '#ffd98a' : '#ffb45e'; g.fillRect(x, hor - R() * hill(x) * 0.9, 3, 3); }
      const bx = W * 0.86, by = hor - hill(bx) + 4;             // Basilika mit zwei Türmen, angestrahlt
      g.fillStyle = '#ffe9bd'; g.fillRect(bx - 24, by - 26, 48, 26); for (const s of [-1, 1]) { g.fillRect(bx + s * 22 - 6, by - 50, 12, 50); g.beginPath(); g.moveTo(bx + s * 22 - 8, by - 49); g.lineTo(bx + s * 22, by - 72); g.lineTo(bx + s * 22 + 8, by - 49); g.fill(); }
      // Stadt am anderen Ufer (Süden)
      for (let x = W * 0.08; x < W * 0.44; x += 18 + R() * 26) { const h = px * (1.2 + R() * 1.8), w = 22 + R() * 26; g.fillStyle = '#3d2f63'; g.fillRect(x, hor - h, w, h + 9); g.fillStyle = '#ffd98a'; for (let n = 0; n < 7; n++) if (R() < 0.7) g.fillRect(x + 3 + R() * (w - 7), hor - R() * (h - 5) - 3, 3, 4); }
      const dx = W * 0.27; g.fillStyle = '#54427f'; g.fillRect(dx - 9, hor - px * 5, 18, px * 5); g.beginPath(); g.moveTo(dx - 10, hor - px * 5); g.lineTo(dx, hor - px * 8.4); g.lineTo(dx + 10, hor - px * 5); g.fill();
    });
    tex.wrapS = THREE.RepeatWrapping;
    const geo = new THREE.SphereGeometry(380, 48, 12, 0, TAU, (36 * Math.PI) / 180, (60 * Math.PI) / 180);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthTest: false, depthWrite: false });
    const m = mesh(t, geo, mat); t.own.push(mat, tex);
    m.frustumCulled = false; m.renderOrder = -10;
    m.onBeforeRender = (r, sc, cam) => m.matrixWorld.makeTranslation(cam.position.x, cam.position.y, cam.position.z);
  },

  // Leuchtschild mit Text
  schild(t, a) {
    let p, h;
    if (a.path) { const pp = t.paths.find((x) => x.sc?.id === a.path); p = pp.point(a.f * pp.LEN, a.lat || 0); h = pp.heading(pp.idxAt(a.f * pp.LEN)); } else ({ p, h } = spot(t, a));
    const w = a.w || 12, hh = a.h || 2.2;
    const tex = canvas(1024, Math.round((1024 * hh) / w), (g, W, H) => {
      g.fillStyle = a.bg || '#7a1f6a'; g.fillRect(0, 0, W, H); g.strokeStyle = '#ffd23f'; g.lineWidth = H * 0.1; g.strokeRect(0, 0, W, H);
      let f = H * 0.62; do g.font = `bold ${f}px system-ui, sans-serif`; while (g.measureText(a.text).width > W * 0.88 && (f *= 0.94));
      g.fillStyle = '#fff4c4'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff9f1a'; g.shadowBlur = H * 0.12; g.fillText(a.text, W / 2, H * 0.53);
    });
    const mat = new THREE.MeshBasicMaterial({ map: tex });
    const m = mesh(t, new THREE.PlaneGeometry(w, hh), mat); t.own.push(mat, tex);
    m.position.set(p.x, p.y + (a.y || 6), p.z); m.rotation.y = h + Math.PI + (a.ry || 0);
  },

  // Bauteile quer über der Fahrbahn: Bögen, Girlanden, Zeltsegmente (Maß 24 m breit)
  ueber(t, a) {
    const p = a.path ? t.paths.find((x) => x.sc?.id === a.path) : t.main;
    const s0 = a.path ? a.from * p.LEN : t.at(a.from), s1 = a.path ? a.to * p.LEN : t.at(a.to), n = Math.max(1, Math.round((s1 - s0) / a.every));
    for (let k = 0; k <= n; k++) {
      const s = s0 + ((s1 - s0) * k) / n, i = p.idxAt(s), c = p.point(s);
      const f = a.fit ? (p.W[i] + 9) / 24 : 1;
      t.place(a.kind, c.x, c.y - (a.fit ? 0.2 : 0), c.z, p.heading(i) + (a.turn ? Math.PI : 0), f, a.fit ? Math.max(1, f * 0.9) : 1, 1);
    }
  },

  riesenrad(t, a) {
    const { p, h } = spot(t, a), R = a.r || 32, hub = R + 8, N = 14, ry = h + (a.ry || 0);
    mesh(t, bake((k) => {
      for (const z of [-3.4, 3.4]) for (const sg of [-1, 1]) { const m = k.cyl(0.5, 0.8, hub * 1.07, '#e8e4ff', sg * hub * 0.19, hub / 2, z, 7); m.rotation.z = sg * 0.36; }
      k.cyl(1.2, 1.2, 8, '#ffd23f', 0, hub, 0, 12, Math.PI / 2); k.box(20, 1, 12, '#5a3f9a', 0, 0.3, 0);
      for (let i = 0; i < 20; i++) lit(k.ball(0.25, BUNT[i % 6], -9.5 + i, 1.1, 6, 1, 1, 1, 5));
    })).position.copy(p);
    t.root.children.at(-1).rotation.y = ry;
    const rad = mesh(t, bake((k, g) => {
      for (const z of [-2, 2]) {
        lit(k.torus(R, 0.28, '#ff5fa8', 0, 0, z), 1.7); g.children.at(-1).geometry = new THREE.TorusGeometry(R, 0.28, 5, 56);
        lit(k.add(new THREE.TorusGeometry(R * 0.62, 0.2, 5, 40), '#35d6ff', 0, 0, z), 1.7);
        for (let i = 0; i < N; i++) {
          const b = (i / N) * TAU, m = k.box(R, 0.26, 0.26, '#d8d0ff', (Math.cos(b) * R) / 2, (Math.sin(b) * R) / 2, z); m.rotation.z = b;
          for (let n = 2; n < 9; n++) lit(k.add(new THREE.OctahedronGeometry(0.36, 0), BUNT[(i + n) % 6], (Math.cos(b) * R * n) / 8, (Math.sin(b) * R * n) / 8, z * 1.15), 3);
        }
      }
    }));
    rad.position.set(p.x, p.y + hub, p.z); rad.rotation.order = 'YXZ'; rad.rotation.y = ry;
    const gondel = many(t, bake((k) => {
      k.cyl(1.5, 1.2, 1.3, '#ffffff', 0, -2.5, 0, 9); k.cone(1.9, 1.1, '#ffffff', 0, -0.2, 0, 9); k.cyl(0.08, 0.08, 1.7, '#dddddd', 0, -1.2, 0, 4);
      lit(k.cyl(1.55, 1.55, 0.2, '#fff0b0', 0, -1.85, 0, 9), 2.5); for (const x of [-0.6, 0.6]) k.ball(0.35, '#ffd1b0', x, -1.4, 0, 1, 1, 1, 6);
    }), N, rad.position, R + 5);
    const c = new THREE.Color(); for (let i = 0; i < N; i++) gondel.setColorAt(i, c.set(BUNT[i % 6]).lerp(new THREE.Color('#fff'), 0.25));
    return (dt, time) => {
      const w = time * 0.14; rad.rotation.z = w;
      for (let i = 0; i < N; i++) { const b = (i / N) * TAU + w, x = Math.cos(b) * R; gondel.setMatrixAt(i, compose(p.x + x * Math.cos(ry), p.y + hub + Math.sin(b) * R, p.z - x * Math.sin(ry), 0, ry, Math.sin(time + i) * 0.06)); }
      gondel.instanceMatrix.needsUpdate = true;
    };
  },

  // Fliegender Teppich: schwingt auf und ab, der Teppich bleibt waagrecht
  teppich(t, a) {
    const { p, h } = spot(t, a), ry = h + (a.ry ?? Math.PI / 2), L = 11;
    const st = mesh(t, bake((k) => { for (const x of [-5, 5]) { k.box(1.6, 15, 1.6, '#7a3fd0', x, 7.5, -2.5); lit(k.ball(1, '#ffd23f', x, 15.6, -2.5, 1, 1.2, 1, 9), 1.8); for (let i = 0; i < 8; i++) lit(k.ball(0.28, BUNT[i % 6], x, 1.5 + i * 1.7, -1.6, 1, 1, 1, 5)); } k.box(16, 0.8, 8, '#43307a', 0, 0.3, 0); }));
    st.position.copy(p); st.rotation.y = ry;
    const arm = mesh(t, bake((k) => { for (const x of [-5, 5]) k.box(0.7, L, 0.7, '#ffd23f', x, L / 2, -1.2); }));
    const tep = mesh(t, bake((k) => {
      k.box(13, 0.4, 5, '#d02f5a', 0, 0, 0); lit(k.box(13.4, 0.2, 0.4, '#ffd23f', 0, 0.2, 2.5), 1.8); lit(k.box(13.4, 0.2, 0.4, '#ffd23f', 0, 0.2, -2.5), 1.8);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { k.cyl(0.35, 0.4, 1, BUNT[(i + r) % 6], -5.4 + i * 1.8, 0.7, -1 + r * 2, 6); k.ball(0.33, '#ffd1b0', -5.4 + i * 1.8, 1.5, -1 + r * 2, 1, 1, 1, 6); }
    }));
    arm.rotation.order = 'YXZ'; arm.rotation.y = tep.rotation.y = ry;
    return (dt, time) => {
      const b = Math.PI + Math.sin(time * 0.9) * 2.3;               // unten = PI
      arm.position.set(p.x, p.y + 14, p.z); arm.rotation.z = b;
      const x = -Math.sin(b) * L, y = Math.cos(b) * L;
      tep.position.set(p.x + x * Math.cos(ry) + Math.sin(ry) * 1.8, p.y + 14 + y, p.z - x * Math.sin(ry) + Math.cos(ry) * 1.8);
    };
  },

  karussell(t, a) {
    const { p } = spot(t, a);
    mesh(t, bake((k) => { k.cyl(7, 7.3, 0.8, '#ff5fa8', 0, 0.4, 0, 20); k.cyl(1.2, 1.2, 6, '#ffd23f', 0, 3.4, 0, 10); })).position.copy(p);
    const dreh = mesh(t, bake((k) => {
      for (let i = 0; i < 12; i++) { k.add(new THREE.ConeGeometry(7.6, 3, 1, 1, false, (i / 12) * TAU, TAU / 12), i % 2 ? '#ffffff' : '#35a0ff', 0, 7.6, 0); const b = (i / 12) * TAU; lit(k.ball(0.28, BUNT[i % 6], Math.cos(b) * 7.4, 6, Math.sin(b) * 7.4, 1, 1, 1, 6)); }
      for (let i = 0; i < 8; i++) {                                 // Pferdchen
        const b = (i / 8) * TAU, x = Math.cos(b) * 5.2, z = Math.sin(b) * 5.2, y = 2 + (i % 2) * 0.7, c = ['#ffffff', '#ffd9a0', '#c9a0ff', '#a0e0ff'][i % 4];
        k.cyl(0.06, 0.06, 5.4, '#ffd23f', x, 3.4, z, 5); k.box(0.6, 0.8, 1.7, c, x, y, z, -b); k.box(0.4, 1, 0.5, c, x + Math.sin(b) * -0.9, y + 0.7, z + Math.cos(b) * 0.9, -b); k.cyl(0.25, 0.3, 0.9, BUNT[i % 6], x, y + 0.8, z, 6); k.ball(0.25, '#ffd1b0', x, y + 1.45, z, 1, 1, 1, 6);
      }
    }));
    dreh.position.copy(p);
    return (dt, time) => { dreh.rotation.y = -time * 0.5; };
  },

  // Zuckerwatte auf der Fahrbahn: bremst und klebt kurz, ist dann 4 s aufgegessen
  watte(t, a) {
    const L = a.spots.map(([at, f]) => { const s = t.at(at); return { p: t.main.point(s, (f * t.main.W[t.main.idxAt(s)]) / 2), off: 0 }; });
    const c = L[0].p.clone(); const m = many(t, bake((k) => { for (const [x, y, z, r] of [[0, 0.8, 0, 1], [0.9, 0.6, 0.2, 0.7], [-0.9, 0.6, -0.1, 0.75], [0.1, 0.6, 0.9, 0.7], [0, 0.6, -0.9, 0.7], [0.2, 1.5, 0, 0.6]]) lit(k.ball(r, '#ff9ed2', x, y, z, 1, 1, 1, 8), 1.6); }), L.length, c, 400);
    return (dt, time, karts, fx) => {
      L.forEach((w, i) => {
        w.off = Math.max(0, w.off - dt);
        if (!w.off) for (const k of karts) if (!k.path && !k.air && near(k, w.p, 2.3)) { w.off = 4; k.klebt = 0.7; fx.bonk(k, 0.1); break; }
        m.setMatrixAt(i, compose(w.p.x, w.p.y, w.p.z, 0, i, 0, w.off ? Math.max(0.001, 1 - w.off / 0.4) : 1 + Math.sin(time * 2 + i) * 0.05));
      });
      m.instanceMatrix.needsUpdate = true;
      for (const k of karts) if (k.klebt > 0) { k.klebt -= dt; if (k.speed > 17) k.speed -= 55 * dt; }
    };
  },

  // Holzfässer rollen in Wellen quer über die Bahn; Lampen blinken vorher rot
  faesser(t, a) {
    const s0 = t.at(a.at), m = t.main, n = a.count || 3, per = a.period || 8, half = m.W[m.idxAt(s0)] / 2 + 3, roll = 3.2, warn = 1.6;
    const P = Array.from({ length: n }, () => new THREE.Vector3());
    const im = many(t, bake((k) => { k.cyl(0.8, 1, 0.8, '#b5733a', 0, 0, 0.4, 12, Math.PI / 2); k.cyl(1, 0.8, 0.8, '#b5733a', 0, 0, -0.4, 12, Math.PI / 2); for (const z of [-0.55, 0.55]) k.cyl(0.97, 0.97, 0.13, '#4a4a55', 0, 0, z, 12, Math.PI / 2); k.box(1.2, 0.3, 1.64, '#e0a860', 0, 0, 0); }), n, m.point(s0), half + 20);
    const mat = new THREE.MeshBasicMaterial({ color: '#552222' }); t.own.push(mat);
    for (let i = 0; i < n; i++) { const pt = m.point(s0 + i * a.gap, -half); const l = mesh(t, new THREE.SphereGeometry(0.45, 8, 6), mat); l.position.set(pt.x, pt.y + 2.4, pt.z); }
    return (dt, time, karts, fx) => {
      const u = (time + (a.phase || 0)) % per;
      mat.color.set(u < warn + roll ? (Math.floor(time * 5) % 2 ? '#ff2a2a' : '#7a1515') : '#552222');
      for (let i = 0; i < n; i++) {
        const w = (u - warn - i * 0.35) / (roll - n * 0.35), on = w > 0 && w < 1, lat = -half + Math.min(1, Math.max(0, w)) * 2 * half;
        m.point(s0 + i * a.gap, lat, P[i]); P[i].y += 1;
        im.setMatrixAt(i, compose(P[i].x, P[i].y, P[i].z, 0, m.heading(m.idxAt(s0)), lat, w < 1 ? 1 : 0.001));
        if (on) for (const k of karts) if (!k.path && !k.air && !(k.bonkT > 0) && near(k, P[i], 2.1)) { k.speed *= 0.45; k.vy = 3.5; k.air = true; fx.bonk(k, 1); }
      }
      im.instanceMatrix.needsUpdate = true;
    };
  },

  // Autoscooter kreisen auf festen Bahnen in der Arena und schubsen sanft
  scooter(t, a) {
    const m = t.main, s0 = t.at(a.from), len = t.at(a.to) - s0, n = a.count || 9, mid = m.point(s0 + len / 2);
    const P = Array.from({ length: n }, () => new THREE.Vector3()), alt = P.map(() => null);
    const im = many(t, bake((k) => {
      k.cyl(1.5, 1.6, 0.5, '#2a2440', 0, 0.35, 0, 12).scale.z = 1.25; k.box(2, 0.8, 2.8, '#ffffff', 0, 0.8, 0); k.box(1.7, 0.7, 0.5, '#d8d8e8', 0, 1.3, -1.1);
      lit(k.ball(0.25, '#fff6c2', -0.6, 0.9, 1.45, 1, 1, 1, 6)); lit(k.ball(0.25, '#fff6c2', 0.6, 0.9, 1.45, 1, 1, 1, 6));
      k.cyl(0.05, 0.05, 3, '#aaaaaa', 0, 2.4, -1.2, 4); lit(k.ball(0.2, '#8ae8ff', 0, 3.9, -1.2, 1, 1, 1, 6)); k.cyl(0.35, 0.4, 0.8, '#555577', 0, 1.4, -0.2, 6); k.ball(0.34, '#ffd1b0', 0, 2.05, -0.2, 1, 1, 1, 7);
    }), n, mid, len / 2 + 25);
    const c = new THREE.Color(); for (let i = 0; i < n; i++) im.setColorAt(i, c.set(BUNT[i % 6]));
    return (dt, time, karts, fx) => {
      for (let i = 0; i < n; i++) {
        const w = (0.42 + (i % 3) * 0.09) * (i % 2 ? 1 : -1), ph = i * 2.1;
        const s = s0 + len * ((i + 0.5) / n) + Math.sin(time * w + ph) * 13, half = m.W[m.idxAt(s)] / 2 - 2;
        m.point(s, Math.cos(time * w * 0.8 + ph) * half, P[i]);
        const o = alt[i] || (alt[i] = { x: P[i].x, z: P[i].z - 0.01, h: 0 });
        const dx = P[i].x - o.x, dz = P[i].z - o.z; if (dx * dx + dz * dz > 1e-5) o.h = Math.atan2(dx, dz); o.x = P[i].x; o.z = P[i].z;
        im.setMatrixAt(i, compose(P[i].x, P[i].y + 0.05, P[i].z, 0, o.h, 0));
        for (const k of karts) if (!k.path && !k.air && near(k, P[i], 2.9)) {
          const ax = k.pos.x - P[i].x, az = k.pos.z - P[i].z, d = Math.hypot(ax, az) || 1;
          k.pos.x += (ax / d) * (2.9 - d); k.pos.z += (az / d) * (2.9 - d); t.locate(k);
          if (!(k.bonkT > 0)) k.speed *= 0.75; fx.bonk(k, 0.3);
        }
      }
      im.instanceMatrix.needsUpdate = true;
    };
  },

  // Kicher-Gespenster in der Geisterbahn: tauchen abwechselnd links und rechts auf
  geister(t, a) {
    const p = t.paths.find((x) => x.sc?.id === a.path);
    const L = a.spots.map((f, i) => ({ p: p.point(f * p.LEN, (i % 2 ? 1 : -1) * p.W[0] * 0.24), h: p.heading(p.idxAt(f * p.LEN)) + Math.PI, ph: i * 1.3 }));
    const im = many(t, bake((k) => {
      lit(k.ball(1.1, '#f4f0ff', 0, 2.2, 0, 1, 1, 1, 12), 1.7); lit(k.cyl(1.1, 1.35, 1.8, '#f4f0ff', 0, 1.3, 0, 12), 1.7);
      for (const x of [-0.4, 0.4]) k.ball(0.22, '#1a1030', x, 2.4, 0.95, 1, 1.4, 0.6, 8); k.ball(0.3, '#ff5fa8', 0, 1.8, 1.05, 1.2, 0.7, 0.5, 8);
      for (const x of [-1.2, 1.2]) lit(k.ball(0.35, '#f4f0ff', x, 1.9, 0.4, 1, 1, 1, 7), 1.7);
    }), L.length, p.point(p.LEN / 2), p.LEN / 2 + 5);
    return (dt, time, karts, fx) => {
      L.forEach((g, i) => {
        const up = Math.min(1, Math.max(0, Math.sin(time * 1.6 + g.ph) * 2.2 + 0.3));
        im.setMatrixAt(i, compose(g.p.x, g.p.y - 3.6 * (1 - up), g.p.z, 0, g.h, Math.sin(time * 6 + i) * 0.12));
        if (up > 0.5) for (const k of karts) if (k.path === p.index && !(k.bonkT > 0) && near(k, g.p, 2.1)) { k.speed *= 0.5; fx.bonk(k, 0.8); }
      });
      im.instanceMatrix.needsUpdate = true;
    };
  },

  // Trampoline auf einer Abkürzung: jeder Treffer ein Hüpfer, drei in Folge geben Turbo
  trampoline(t, a) {
    const p = t.paths.find((x) => x.sc?.id === a.path);
    const L = a.spots.map(([f, lat]) => p.point(f * p.LEN, lat));
    const im = many(t, bake((k) => { k.cyl(2.4, 2.4, 0.12, '#1f2a5a', 0, 0.3, 0, 18); lit(k.torus(2.45, 0.22, '#4be36a', 0, 0.32, 0, Math.PI / 2), 2.2); lit(k.cyl(0.8, 0.8, 0.14, '#ffd23f', 0, 0.32, 0, 12), 1.8); }), L.length, p.point(p.LEN / 2), p.LEN / 2 + 5);
    const druck = L.map(() => 0);
    return (dt, time, karts, fx) => {
      L.forEach((c, i) => {
        druck[i] = Math.max(0, druck[i] - dt * 3);
        for (const k of karts) if (k.path === p.index && !k.air && near(k, c, 2.8)) {
          k.vy = 6.5; k.air = true; druck[i] = 1;
          k.huepf = time - (k.huepfT ?? -9) < 3 ? (k.huepf || 0) + 1 : 1; k.huepfT = time;
          if (k.huepf >= 3) { k.huepf = 0; fx.draft(k); k.boost = Math.max(k.boost, 1.3); }
        }
        im.setMatrixAt(i, compose(c.x, c.y - druck[i] * 0.2, c.z, 0, 0, 0, 1 + druck[i] * 0.12));
      });
      im.instanceMatrix.needsUpdate = true;
    };
  },

  // Schwung auf einer Abkürzung (Kinderrutsche): wer hineinfährt, bekommt Turbo
  schwung(t, a) {
    const p = t.paths.find((x) => x.sc?.id === a.path);
    return (dt, time, karts) => { for (const k of karts) if (k.path === p.index && k.boost < 0.3 && k.ps > a.from * p.LEN && k.ps < a.to * p.LEN) k.boost = 0.6; };
  },

  // Achterbahn: Strecke auf Stützen; das Höhenprofil steht in data.trestle
  achterbahn(t) {
    const p = t.main;
    for (const tr of t.trestles) {
      const half = (i) => p.W[i] / 2, { i0, i1 } = tr;
      for (const sg of [-1, 1]) {
        tube(t, p, i0, i1, (i) => sg * (half(i) + 2.3), 1.15, 0.2, sg > 0 ? '#ff4f8b' : '#35d6ff');
        tube(t, p, i0, i1, (i) => sg * (half(i) + 2.3), 0.5, 0.12, '#ffd23f');
        tube(t, p, i0, i1, (i) => sg * (half(i) + 0.9), -0.45, 0.4, '#ff4f8b');
      }
      for (let i = i0, n = 0; i < i1; i += 6, n++) {
        const k = p.wrap(i), y = p.Y[k], lift = y - p.YT[k];
        for (const sg of [-1, 1]) {
          const lat = sg * (half(k) + 2.3), x = p.X[k] + p.NX[k] * lat, z = p.Z[k] + p.NZ[k] * lat;
          t.place('coasterStuetze', x, y - 0.5, z, 0, 0.45, 1.7, 0.45, '#ffffff');
          if (n % 2 === 0 && lift > 0.6) { const g = t.terrainY(x, z) - 0.3; t.place('coasterStuetze', x, g, z, 0, 1.2, y - 0.3 - g, 1.2, BUNT[(n / 2) % 6]); }
        }
        if (n % 2 === 0 && lift > 0.6) t.place('coasterQuer', p.X[k], y - 0.1, p.Z[k], p.heading(k), (p.W[k] + 4.6) / 17, 1, 1);
      }
    }
  },

  // Nibelungenbrücke über Fahrbahn und Donau
  bruecke(t, a) {
    const m = mesh(t, bake((k) => {
      const L = a.z1 - a.z0, mid = (a.z0 + a.z1) / 2 - a.z;
      k.box(17, 1.6, L, '#8f86b8', 0, 13, mid); lit(k.box(17.3, 0.35, L, '#35a0ff', 0, 12.2, mid), 1.8);
      for (const x of [-8.3, 8.3]) { k.box(0.3, 1.2, L, '#b8b0d8', x, 14.4, mid); for (let z = a.z0 + 6; z < a.z1; z += 18) { k.cyl(0.12, 0.15, 5, '#5a5280', x, 16.4, z - a.z, 5); lit(k.ball(0.5, '#ffe6a0', x, 19.1, z - a.z, 1, 1, 1, 7)); } }
      for (const z of a.piers) { k.box(15, 15, 5, '#7a72a0', 0, 5.5, z - a.z); lit(k.box(15.2, 0.4, 5.2, '#35d6ff', 0, 3.2, z - a.z), 1.6); }
    }));
    m.position.set(a.x, 0, a.z);
  },

  // Gebäude mit leuchtender Glasfassade, die langsam die Farbe wechselt
  leuchtbau(t, a) {
    const R = t.rand, c = new THREE.Color(), W = a.w, H = a.h, D = a.d;
    const kern = mesh(t, bake((k) => { k.box(W - 0.6, H, D - 0.6, '#2d2650', 0, H / 2, 0); k.box(W + 1.5, 0.5, D + 1.5, '#57508a', 0, H + 0.2, 0); k.box(W + 8, 0.6, D + 8, '#57508a', 0, 0.1, 0); }));
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: a.fog !== false }); t.own.push(mat);
    const glas = mesh(t, bake((k) => {
      const nx = Math.round(W / 3.2), nz = Math.round(D / 3.2), ny = Math.round(H / 2.6), sy = H / ny;
      const col = () => c.setHSL(a.hue[0] + R() * (a.hue[1] - a.hue[0]), 0.9, 0.5 + R() * 0.22).getStyle();
      for (let y = 0; y < ny; y++) {
        for (let i = 0; i < nx; i++) for (const s of [-1, 1]) k.box(W / nx - 0.35, sy - 0.35, 0.15, col(), -W / 2 + ((i + 0.5) * W) / nx, (y + 0.5) * sy, s * (D / 2));
        for (let i = 0; i < nz; i++) for (const s of [-1, 1]) k.box(0.15, sy - 0.35, D / nz - 0.35, col(), s * (W / 2), (y + 0.5) * sy, -D / 2 + ((i + 0.5) * D) / nz);
      }
    }), mat);
    const y = Math.max(t.terrainY(a.x, a.z), 0.3);
    for (const m of [kern, glas]) { m.position.set(a.x, y, a.z); m.rotation.y = a.ry || 0; }
    return (dt, time) => { mat.color.setHSL((time * 0.03) % 1, 0.75, 0.72).multiplyScalar(1.35); };
  },

  // Ausflugsschiff fährt auf der Donau neben der Lände her
  schiff(t, a) {
    const m = mesh(t, bake((k) => {
      k.box(7, 2.2, 30, '#ffffff', 0, 1, 0); const b = k.cone(3.6, 7, '#ffffff', 0, 1, 18, 4, Math.PI / 2); b.scale.set(1, 1, 0.45); k.box(7.1, 0.5, 30, '#d02f5a', 0, 0.5, 0);
      k.box(5.6, 2.4, 22, '#efeaff', 0, 3.2, -1); k.box(4.6, 2, 9, '#efeaff', 0, 5.3, 3); k.box(6.2, 0.3, 23, '#5a3f9a', 0, 4.5, -1);
      for (let i = 0; i < 9; i++) for (const x of [-2.85, 2.85]) lit(k.box(0.1, 1.2, 1.6, '#ffe08a', x, 3.3, -10.5 + i * 2.4), 2.4);
      for (let i = 0; i < 16; i++) { const z = -14 + i * 2; lit(k.ball(0.28, BUNT[i % 6], 0, 7.4 - ((z / 14) ** 2) * 3, z, 1, 1, 1, 5)); }
      k.cyl(0.8, 0.9, 2.4, '#d02f5a', 0, 6.4, -4, 9);
    }));
    return (dt, time) => {
      const span = a.x0 - a.x1, u = (time * 26) % (2 * span), hin = u < span;
      m.position.set(hin ? a.x0 - u : a.x1 + (u - span), 0.1 + Math.sin(time * 1.3) * 0.15, a.z + (hin ? 0 : 26)); m.rotation.set(0, hin ? -Math.PI / 2 : Math.PI / 2, Math.sin(time) * 0.02);
    };
  },

  // Wellen schwappen auf die Uferstraße: drücken das Kart sanft vom Ufer weg
  wellen(t, a) {
    const p = t.main, N = 14, geo = new THREE.OctahedronGeometry(0.5, 0), mat = new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: 0.8 });
    t.own.push(mat);
    const nassMat = new THREE.MeshBasicMaterial({ color: '#5fa8e8', transparent: true, opacity: 0.32, depthWrite: false }); t.own.push(nassMat);
    const L = a.spots.map((at, n) => {
      const s = t.at(at), i = p.idxAt(s), half = p.W[i] / 2, c = p.point(s, -half * 0.55);
      const nass = mesh(t, new THREE.CircleGeometry(1, 20), nassMat); nass.rotation.set(-Math.PI / 2, 0, 0); nass.position.set(c.x, c.y + 0.1, c.z); nass.scale.set(9, half * 0.55, 1);
      return { s, i, half, c, ph: n * 2.3, im: many(t, geo.clone(), N, c, 18, mat) };
    });
    geo.dispose();
    return (dt, time, karts, fx) => {
      for (const w of L) {
        const u = ((time + w.ph) % 6) / 1.4, on = u < 1; w.im.visible = on; if (!on) continue;
        for (let i = 0; i < N; i++) {
          const z = (i / (N - 1) - 0.5) * 15, r = 0.6 + ((i * 7) % 5) / 6;
          p.point(w.s + z, -w.half - 5 + u * (w.half + 3) * r, v); const x = v.x, y = v.y, zz = v.z;
          w.im.setMatrixAt(i, compose(x, y + Math.sin(u * Math.PI) * 3.4 * r, zz, u * 5, i, 0, 1.5 * r));
        }
        w.im.instanceMatrix.needsUpdate = true;
        for (const k of karts) if (!k.path && !k.air && k.lat < 0 && Math.abs(((k.s - w.s + t.LEN * 1.5) % t.LEN) - t.LEN / 2) < 8) { k.pos.x += p.NX[k.idx] * 9 * dt; k.pos.z += p.NZ[k.idx] * 9 * dt; k.speed *= Math.pow(0.75, dt); fx.bonk(k, 0.1); }
      }
    };
  },

  // Feuerwerk ab der letzten Runde, vor einem der Fahrer am Himmel
  feuerwerk(t) {
    const B = 5, K = 70, n = B * K, pos = new Float32Array(n * 3).fill(-999), col = new Float32Array(n * 3), dir = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 2.4, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.visible = false; t.root.add(pts); t.own.push(geo, mat);
    const R = Array.from({ length: B }, (_, i) => ({ t: -i * 0.55, c: new THREE.Vector3(0, -999, 0), color: new THREE.Color() }));
    for (let i = 0; i < n; i++) { const y = 1 - (2 * ((i % K) + 0.5)) / K, a = (i % K) * 2.4, r = Math.sqrt(1 - y * y); dir.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); }
    return (dt, time, karts, fx) => {
      const H = karts.filter((k) => k.human), on = H.some((k) => k.finished || k.lap >= (fx.laps || 3));
      pts.visible = on; if (!on) return;
      R.forEach((b, j) => {
        b.t += dt;
        if (b.t > 2.4 || b.c.y < -900 && b.t > 0) {
          const k = H[Math.floor(Math.random() * H.length)], w = k.h + (Math.random() - 0.5) * 1.1, d = 150 + Math.random() * 90;
          b.t = 0; b.c.set(k.pos.x + Math.sin(w) * d, k.y + 45 + Math.random() * 40, k.pos.z + Math.cos(w) * d); b.color.set(BUNT[Math.floor(Math.random() * 6)]);
        }
        const u = Math.max(0, b.t), r = 30 * (1 - Math.exp(-2.6 * u)), f = Math.max(0, 1 - u / 2.2);
        for (let i = j * K; i < (j + 1) * K; i++) {
          pos[i * 3] = b.c.x + dir[i * 3] * r; pos[i * 3 + 1] = b.c.y + dir[i * 3 + 1] * r - 3.5 * u * u; pos[i * 3 + 2] = b.c.z + dir[i * 3 + 2] * r;
          const g = f * (i % 5 ? 1 : 1.6); col[i * 3] = b.color.r * g; col[i * 3 + 1] = b.color.g * g; col[i * 3 + 2] = b.color.b * g;
        }
      });
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    };
  },
};

export function buildAttractions(track) {
  const out = [];
  for (const a of track.data.attractions || []) {
    if (!TYPES[a.type]) throw new Error('Unbekannte Attraktion: ' + a.type);
    const f = TYPES[a.type](track, a);
    if (f) out.push(f);
  }
  return out;
}
