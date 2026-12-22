// Alles Eigene der Himmelreichstraßengasse: Orgel-Start, Kremsbrücke, Wolkenreich, rollende
// Heuballen, Autobahndamm mit Lkw, Möbelhalle mit Förderband und Kartontürmen, Schilder.
// details() läuft einmal beim Aufbau, update() in jedem Schritt (karts nur im Rennen gefüllt).
import * as THREE from 'three';
import { VC_MAT, bakeGroup, kit } from '../engine/bake.js';
import { canvasTex } from '../engine/track.js';
import { propGeometry } from '../engine/props.js';
import { hell } from '../engine/props-himmel.js';

export const HALLE = { x0: -326, x1: -244, z0: -264, z1: -76, h: 14, band: -262 };
const BAHN = { x: -110, breit: 26, top: 9.6, z0: -940, z1: 640 };   // Autobahn läuft von Norden nach Süden
const WAND_TEMPO = 16;       // mehr schafft an der Wand niemand ohne Turbo

const PI = Math.PI;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3();
const compose = (x, y, z, rx, ry, rz, sx = 1, sy = sx, sz = sx) => m4.compose(v.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), s3.set(sx, sy, sz));
const bake = (fn) => { const g = new THREE.Group(); fn(kit(g)); return bakeGroup(g); };
const mesh = (t, geo, mat = VC_MAT) => { const m = new THREE.Mesh(geo, mat); t.root.add(m); t.own.push(geo); if (mat !== VC_MAT) t.own.push(mat); return m; };
function many(t, geo, n, mat = VC_MAT) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; t.root.add(m); if (mat !== VC_MAT) t.own.push(mat); return m; }
const pathOf = (t, id) => t.shortcuts.find((p) => p.sc.id === id);
const hop = (k, fx, f, stark) => { k.speed *= f; k.vy = 3.5; k.air = true; fx.bonk(k, stark); };

// Schild mit Text; h = Blickrichtung (die Schrift schaut nach -h, also dem Fahrer entgegen)
function schild(t, x, y, z, h, w, hh, text, bg, fg = '#ffffff') {
  const tex = canvasTex(1024, Math.round((1024 * hh) / w), (g, W, H) => {
    g.fillStyle = fg; g.fillRect(0, 0, W, H); g.fillStyle = bg; const b = H * 0.06; g.fillRect(b, b, W - 2 * b, H - 2 * b);
    let f = H * 0.6; do g.font = `bold ${f}px system-ui, sans-serif`; while (g.measureText(text).width > W * 0.88 && (f *= 0.94));
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, W / 2, H * 0.53);
  });
  const m = mesh(t, new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: tex })); t.own.push(tex);
  m.position.set(x, y, z); m.rotation.y = h + PI;
}
// Schild am Straßenrand samt Pfosten
function wegweiser(t, at, lat, w, hh, text, bg, fg) {
  const s = t.at(at), p = t.point(s, lat), i = t.main.idxAt(s), h = t.main.heading(i), y = t.terrainY(p.x, p.z);
  schild(t, p.x, y + 2.6 + hh / 2, p.z, h, w, hh, text, bg, fg);
  for (const o of [-w * 0.35, w * 0.35]) t.place('post', p.x + Math.cos(h) * o + Math.sin(h) * 0.25, y - 0.3, p.z - Math.sin(h) * o + Math.cos(h) * 0.25, 0, 0.6, 3 + hh * 0.8, 0.6);
}

// ---------------------------------------------------------------- Himmel
// Kuppel um die Kamera. Unten Sommermorgen, mit der Höhe wird es golden; der Nebel geht mit.
// Das passiert pro Ansicht, jeder Spieler hat also seinen eigenen Himmel.
function himmel(t) {
  const tag = t.fogColor.clone(), gold = new THREE.Color('#ffe9c4');
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthTest: false, depthWrite: false, fog: false,
    uniforms: { k: { value: 0 }, nebel: { value: t.scene.fog.color }, oben: { value: new THREE.Color('#5fb4f5') }, obenGold: { value: new THREE.Color('#8fb8ff') }, rosa: { value: new THREE.Color('#ffc9d8') }, sonne: { value: new THREE.Vector3(...t.data.env.sunPos).normalize() } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; uniform float k; uniform vec3 nebel, oben, obenGold, rosa, sonne;
      void main(){ vec3 n = normalize(d); float h = clamp(n.y, 0.0, 1.0);
        vec3 c = mix(nebel, mix(oben, obenGold, k), smoothstep(0.03, 0.6, h));
        c = mix(c, rosa, k * 0.75 * smoothstep(0.02, 0.16, h) * (1.0 - smoothstep(0.16, 0.5, h)));
        float s = max(dot(n, sonne), 0.0); c += vec3(1.0, 0.85, 0.55) * (pow(s, 6.0) * 0.18 + pow(s, 180.0) * 0.9) * (0.6 + k);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = mesh(t, new THREE.SphereGeometry(200, 24, 16), mat);
  m.frustumCulled = false; m.renderOrder = -10;
  m.onBeforeRender = (r, sc, cam) => {
    const y = cam.position.y, k = y > 120 ? 0 : smooth(28, 66, y);     // über 120 m schwebt nur die Lobby-Kamera
    mat.uniforms.k.value = k; if (sc.fog) sc.fog.color.copy(tag).lerp(gold, k);
    m.position.copy(cam.position); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld);
  };
}

// ---------------------------------------------------------------- Dorf und Au
function dorf(t, ex) {
  const s = 26, p = t.point(s), h = t.main.heading(t.main.idxAt(s));
  t.place('hrOrgel', p.x, p.y - 0.4, p.z, h, 1.3);
  wegweiser(t, 'dorf:0.38', 14, 9, 1.5, 'Himmelreichstraßengasse', '#1f4fa8');
  wegweiser(t, '#12-14', -15, 6, 2, '⚠ 33 % steil', '#ffd23f', '#1b1b3a');
  wegweiser(t, '#12+6', 16, 7, 1.7, 'Feldweg  ↗', '#7a4a22');
  wegweiser(t, '#27+48', -13, 7, 1.7, '↖  Heustadl', '#7a4a22');
  wegweiser(t, '#36+20', -13, 9, 2.2, 'A 1  Westautobahn', '#1f6fd0');
  // Konfetti: beim Start blasen die Pfeifen los
  const N = t.eco ? 70 : 130, R = t.rand, conf = many(t, new THREE.BoxGeometry(0.42, 0.06, 0.28), N, new THREE.MeshBasicMaterial());
  const c = new THREE.Color(), bits = Array.from({ length: N }, (_, i) => { conf.setColorAt(i, c.set(['#ff4f8b', '#ffd23f', '#2e86ff', '#3ccf4e', '#ffffff', '#ff8a2a'][i % 6])); const sg = i % 2 ? 1 : -1; return { x: sg * (17 + R() * 9), y: 13 + R() * 7, vx: -sg * (2 + R() * 7), vy: 8 + R() * 9, vz: (R() - 0.6) * 9, w: 2 + R() * 6 }; });
  conf.visible = false; let start = -1, lief = false;
  ex.push((dt, time, karts) => {
    if (karts.length && !lief) start = time;
    lief = karts.length > 0;
    const u = time - start; conf.visible = start >= 0 && u < 7; if (!conf.visible) return;
    bits.forEach((b, i) => {
      const brems = (1 - Math.exp(-u * 1.1)) / 1.1, x = b.x + b.vx * brems, z = b.vz * brems, y = Math.max(0.1, b.y + (b.vy + 3) * brems - 3 * u);
      conf.setMatrixAt(i, compose(p.x + x * Math.cos(h) + z * Math.sin(h), p.y + y, p.z - x * Math.sin(h) + z * Math.cos(h), u * b.w, i, u * b.w * 0.7));
    });
    conf.instanceMatrix.needsUpdate = true;
  });
}

function au(t, ex) {
  const m = t.main, R = t.rand;
  // Kremsbrücke: Träger, Pfeiler und Geländer unter und neben der Fahrbahn
  const c = m.ctrlIdx[7];
  for (let d = -40; d < 40; d += 4) for (const sg of [-1, 1]) {
    const i = m.wrap(c + d + 2), lat = sg * (m.W[i] / 2 + 1.1), x = m.X[i] + m.NX[i] * lat, z = m.Z[i] + m.NZ[i] * lat, h = m.heading(i) + PI / 2;
    if (m.Y[i] - t.terrainY(x, z) < 0.6) continue;
    t.place('hrTraeger', x, m.Y[i], z, h, 1.03, 1, 1);
    if (d % 12 === -4 || d % 12 === 8) t.place('post', x, m.Y[i] - 6, z, 0, 2.2, 5.6, 2.2);
  }
  // Biberdamm als Engstelle, zwei Biber bauen daran
  const s = t.at('#9+0');
  for (const sg of [-1, 1]) for (const o of [-5, 2]) { const p = m.point(s + o, sg * 8.6), i = m.idxAt(s + o); t.place('hrDamm', p.x, t.terrainY(p.x, p.z), p.z, m.heading(i), 1.2, 1.3, 1.2); }
  for (const [o, lat, r] of [[-3, 11.5, -1.2], [5, -11.5, 1.4]]) { const p = m.point(s + o, lat), i = m.idxAt(s + o); t.place('hrBiber', p.x, t.terrainY(p.x, p.z) + 0.2, p.z, m.heading(i) + r + PI / 2 * 0, 1.15); }
  // Pfützen: bremsen ganz leicht und spritzen
  const pf = [['au:0.12', -2.5], ['au:0.24', 2.5], ['au:0.44', 0], ['au:0.68', -2], ['au:0.8', 3]].map(([a, l]) => { const ss = t.at(a), pt = m.point(ss, l); return { x: pt.x, y: pt.y, z: pt.z, h: m.heading(m.idxAt(ss)) }; });
  const g = new THREE.CircleGeometry(1, 14); g.rotateX(-PI / 2);
  const pm = many(t, g, pf.length, new THREE.MeshBasicMaterial({ color: '#7cc3e6', transparent: true, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); t.own.push(g);
  pf.forEach((p, i) => pm.setMatrixAt(i, compose(p.x, p.y + 0.09, p.z, 0, p.h, 0, 2.6, 1, 3.6)));
  const N = 48, dg = new THREE.OctahedronGeometry(0.2, 0), tr = many(t, dg, N, new THREE.MeshBasicMaterial({ color: '#c8ecff' })); t.own.push(dg);
  const drops = Array.from({ length: N }, () => ({ l: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 })); let n = 0, aktiv = true;
  ex.push((dt, time, karts) => {
    for (const k of karts) if (!k.air && Math.abs(k.speed) > 6) for (const p of pf) if ((k.pos.x - p.x) ** 2 + (k.pos.z - p.z) ** 2 < 9) {
      if (!(k.boost > 0)) k.speed *= Math.exp(-0.9 * dt);
      for (let i = 0; i < 2; i++) { const d = drops[n++ % N], a = R() * 6.3; Object.assign(d, { l: 0.7, x: k.pos.x, y: k.y + 0.3, z: k.pos.z, vx: Math.cos(a) * 5, vz: Math.sin(a) * 5, vy: 5 + R() * 4 }); }
      aktiv = true;
    }
    if (!aktiv) return; aktiv = false;
    drops.forEach((d, i) => { if (d.l > 0) { aktiv = true; d.l -= dt; d.vy -= 20 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; } tr.setMatrixAt(i, compose(d.x, d.y, d.z, 0, 0, 0, d.l > 0 ? 1 : 0.0001)); });
    tr.instanceMatrix.needsUpdate = true;
  });
}

// ---------------------------------------------------------------- Wand und Wolkenreich
function wolkenreich(t, ex) {
  const m = t.main, R = t.rand;
  const wolke = (s, lat, dy, sc) => {
    const p = m.point(s, lat); if (t.clearance(p.x, p.z) < sc * 7.5 + 1.5) return;
    t.place('hrWolke', p.x, Math.max(m.Y[m.idxAt(s)] + dy, t.terrainY(p.x, p.z) + sc), p.z, R() * 6, sc, sc * (0.8 + R() * 0.3), sc);
  };
  // je höher, desto mehr Wolken
  const a = t.at('#14+0'), b = t.at('#18+0'), g1 = t.at('#25+40');
  for (let s = a; s < b; s += 5) { const u = (s - a) / (b - a); if (R() < 0.25 + u) for (const sg of [-1, 1]) wolke(s, sg * (18 + R() * (34 - 10 * u)), -5 + R() * 3, 0.6 + u * 0.9 * R() + u * 0.3); }
  for (let s = b; s < g1; s += 7) for (const sg of [-1, 1]) { if (sg > 0 || s > t.at('#24+0')) wolke(s, sg * (19 + R() * 8), -6 + R() * 3, 0.9 + R() * 0.7); if (sg > 0) wolke(s, 36 + R() * 24, -10 + R() * 4, 1.6 + R() * 1.2); }
  // Goldenes Tor
  const s0 = t.at('#17-12'), p = m.point(s0), h = m.heading(m.idxAt(s0));
  t.place('hrTor', p.x, p.y - 1, p.z, h);
  schild(t, p.x - Math.sin(h) * 1.6, p.y + 13.4, p.z - Math.cos(h) * 1.6, h, 17, 2.8, '☁  HIMMELREICH  ☁', '#fffaf0', '#c98a12');
  // Lichtstrahlen
  const tex = canvasTex(64, 128, (g, w, hh) => { const l = g.createLinearGradient(0, 0, 0, hh); l.addColorStop(0, '#000000'); l.addColorStop(0.35, '#ffffff'); l.addColorStop(1, '#000000'); g.fillStyle = l; g.fillRect(0, 0, w, hh); const q2 = g.createLinearGradient(0, 0, w, 0); q2.addColorStop(0, '#000'); q2.addColorStop(0.5, 'rgba(0,0,0,0)'); q2.addColorStop(1, '#000'); g.fillStyle = q2; g.fillRect(0, 0, w, hh); });
  const lm = new THREE.MeshBasicMaterial({ map: tex, color: '#ffdf9a', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const lg = new THREE.PlaneGeometry(1, 1); lg.translate(0, -0.5, 0); t.own.push(lg, tex);
  const strahl = new THREE.InstancedMesh(lg, lm, 11); t.own.push(lm); t.root.add(strahl);
  for (let i = 0; i < 11; i++) { const l = (i - 5) * 7.5, z = 14 + (i % 3) * 9; strahl.setMatrixAt(i, compose(p.x + Math.cos(h) * l + Math.sin(h) * z, p.y + 46, p.z - Math.sin(h) * l + Math.cos(h) * z, 0, h, (i - 5) * 0.045, 5 + (i % 4) * 2, 50, 1)); }
  strahl.computeBoundingSphere();
  // Glitzer um Tor und Gipfelrunde
  const N = t.eco ? 60 : 110, gg = new THREE.OctahedronGeometry(0.22, 0), gl = new THREE.InstancedMesh(gg, new THREE.MeshBasicMaterial({ color: '#fff3b8', fog: false }), N); t.own.push(gg, gl.material); t.root.add(gl);
  const pts = Array.from({ length: N }, () => { const ss = s0 - 30 + R() * (t.at('#24+0') - s0 + 30), i = m.idxAt(ss), pt = m.point(ss, (R() - 0.5) * (m.W[i] + 26)); return [pt.x, m.Y[i] + 1.5 + R() * 9, pt.z, R() * 6]; });
  pts.forEach((x, i) => gl.setMatrixAt(i, compose(x[0], x[1], x[2], 0, 0, 0))); gl.computeBoundingSphere(); gl.boundingSphere.radius += 3;
  ex.push((dt, time) => { pts.forEach(([x, y, z, f], i) => gl.setMatrixAt(i, compose(x, y + Math.sin(time * 0.7 + f) * 0.8, z, 0, time + f, 0, 0.15 + Math.max(0, Math.sin(time * 2.2 + f * 3)) * 1.3))); gl.instanceMatrix.needsUpdate = true; });
  // Funkturm in der Mitte der Gipfelrunde
  const tx = 787, tz = -432, ty = t.terrainY(tx, tz);
  t.place('hrSender', tx, ty - 0.5, tz, 0.4);
  for (let i = 0; i < 6; i++) { const w = i * 1.05 + 0.5, x = tx + Math.cos(w) * 27, z = tz + Math.sin(w) * 27; if (t.clearance(x, z) > 5) t.place(i % 3 ? 'hrKuh' : 'crowd', x, t.terrainY(x, z), z, w * 3); }
}

// Heuballen rollen in Wellen die Wand herunter; mindestens drei von fünf Spuren bleiben frei
function heuballen(t, ex) {
  const m = t.main, oben = t.at('#17-20'), unten = t.at('#12+34'), weg = oben - unten;
  const TEMPO = 15, PERIODE = 11, SPUR = [-7.4, -3.7, 0, 3.7, 7.4], MUSTER = [[0, 3], [1, 4], [2, 4], [0, 2], [1, 3]], WELLEN = Math.ceil(weg / TEMPO / PERIODE);
  const geo = bake((k) => { k.cyl(1.55, 1.55, 2.3, '#edc94c', 0, 0, 0, 14, 0, PI / 2); for (const x of [-0.7, 0.7]) k.cyl(1.59, 1.59, 0.14, '#b98a2c', x, 0, 0, 14, 0, PI / 2); for (const x of [-1.16, 1.16]) k.cyl(0.9, 0.9, 0.03, '#c9a43a', x, 0, 0, 10, 0, PI / 2); k.box(2.1, 0.12, 0.7, '#d2ab38', 0, 1.55, 0); k.box(2.1, 0.12, 0.7, '#d2ab38', 0, -1.55, 0); });
  const im = many(t, geo, WELLEN * 2); t.own.push(geo);
  const b = Array.from({ length: WELLEN * 2 }, () => ({ pos: new THREE.Vector3(), an: false }));
  ex.push((dt, time, karts, fx) => {
    const nr = Math.floor(time / PERIODE), t0 = time - nr * PERIODE;
    for (let w = 0; w < WELLEN; w++) for (let j = 0; j < 2; j++) {
      const i = w * 2 + j, u = (t0 + w * PERIODE) * TEMPO - j * 7, lat = SPUR[MUSTER[(nr - w + 500) % 5][j]], o = b[i];
      o.an = u > 0 && u < weg && nr - w >= 0;
      if (!o.an) { im.setMatrixAt(i, compose(0, -50, 0, 0, 0, 0, 0.001)); continue; }
      const s = oben - u, gr = Math.min(1, u / 5, (weg - u) / 5 + 0.05);
      m.point(s, lat, o.pos); const huepf = Math.abs(Math.sin(u * 0.16)) * 0.7;
      im.setMatrixAt(i, compose(o.pos.x, o.pos.y + 1.5 * gr + huepf, o.pos.z, -u / 1.55, m.heading(m.idxAt(s)), 0, gr));
    }
    im.instanceMatrix.needsUpdate = true;
    for (const k of karts) {
      if (k.path || k.air || (k.bonkT || 0) > 0) continue;
      for (const o of b) if (o.an && (k.pos.x - o.pos.x) ** 2 + (k.pos.z - o.pos.z) ** 2 < 6.2 && Math.abs(k.y - o.pos.y) < 3) { hop(k, fx, 0.4, 1); break; }
    }
    // steil: ohne Turbo geht es nur langsam hinauf
    for (const k of karts) if (!k.path && !k.air && !(k.boost > 0) && k.s > steil0 && k.s < steil1 && k.speed > WAND_TEMPO) k.speed = Math.max(WAND_TEMPO, k.speed - 62 * dt);
  });
  const steil0 = t.at('#13+0'), steil1 = t.at('#17+10');
}

// Kühe spazieren gemächlich über den Feldweg
function kuehe(t, ex) {
  const p = pathOf(t, 'feldweg'), geo = propGeometry('hrKuh'), K = [[0.34, 0], [0.55, 2.1], [0.75, 4]].map(([f, ph]) => ({ s: f * p.LEN, ph, pos: new THREE.Vector3() }));
  const im = many(t, geo, K.length);
  ex.push((dt, time, karts, fx) => {
    K.forEach((c, i) => {
      const w = time * 0.45 + c.ph, lat = Math.sin(w) * 4.6, r = Math.cos(w) > 0 ? 1 : -1;
      p.point(c.s, lat, c.pos); im.setMatrixAt(i, compose(c.pos.x, c.pos.y + Math.abs(Math.sin(time * 4 + i)) * 0.08, c.pos.z, 0, p.heading(p.idxAt(c.s)) - r * PI / 2, 0));
    });
    im.instanceMatrix.needsUpdate = true;
    for (const k of karts) if (k.path === p.index && !k.air && !((k.bonkT || 0) > 0)) for (const c of K) if ((k.pos.x - c.pos.x) ** 2 + (k.pos.z - c.pos.z) ** 2 < 5) { hop(k, fx, 0.35, 0.8); break; }
  });
}

function stadl(t) {
  const p = pathOf(t, 'stadl'), i = p.idxAt(p.LEN * 0.45);
  t.place('hrStadl', p.X[i], p.Y[i] - 0.8, p.Z[i], p.heading(i));
}

// ---------------------------------------------------------------- Autobahn
function autobahn(t, ex) {
  const { x, breit, top, z0, z1 } = BAHN, half = breit / 2, fuss = half + 15, m = t.main;
  // Wo kreuzt die Strecke?
  const kreuz = []; for (let i = 0; i < m.N; i++) { const j = m.wrap(i + 1); if ((m.X[i] - x) * (m.X[j] - x) <= 0 && m.X[i] !== x) kreuz.push(i); }
  kreuz.sort((a, b) => m.Z[a] - m.Z[b]);
  const LW = 11.5;                                         // halbe lichte Breite der Unterführung
  const pos = [], col = [], c = new THREE.Color();
  const quad = (a, b, d, f, color) => { c.set(color); pos.push(...a, ...b, ...d, ...b, ...f, ...d); for (let n = 0; n < 6; n++) col.push(c.r, c.g, c.b); };
  let von = z0;
  for (const bis of [...kreuz.map((i) => m.Z[i]), z1]) {    // Dammstücke zwischen den Unterführungen
    const a = von === z0 ? z0 : von + LW, b = bis === z1 ? z1 : bis - LW, n = Math.max(1, Math.round((b - a) / 40));
    for (let k = 0; k < n; k++) for (const sg of [-1, 1]) {
      const za = a + (b - a) * k / n, zb = a + (b - a) * (k + 1) / n, A = [x + sg * half, top, za], B = [x + sg * half, top, zb], C = [x + sg * fuss, -4, za], D = [x + sg * fuss, -4, zb];
      if (sg > 0) quad(A, B, C, D, k % 2 ? '#79bb52' : '#73b44d'); else quad(B, A, D, C, k % 2 ? '#79bb52' : '#73b44d');
    }
    von = bis;
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); dg.computeVertexNormals(); mesh(t, dg);
  // Fahrbahn oben mit Mittelstreifen und Leitplanken
  const L = z1 - z0, zm = (z0 + z1) / 2;
  mesh(t, bake((k) => {
    k.box(breit + 1, 1, L, '#585c68', x, top, zm); for (const o of [-half, -0.4, 0.4, half]) k.box(0.2, 0.5, L, '#dfe3ea', x + o, top + 1.3, zm);
    for (const o of [-half + 1, half - 1, -1.6, 1.6]) k.box(0.3, 0.06, L, '#ffffff', x + o, top + 0.52, zm);
    for (let z = z0; z < z1; z += 14) for (const o of [-6.4, 6.4]) k.box(0.3, 0.06, 6, '#ffffff', x + o, top + 0.52, z);
  }));
  // Unterführungen: Betonwände, Portale und Lichter
  for (const [n, i] of kreuz.entries()) {
    const z = m.Z[i], y = m.Y[i], h = top - 0.5 - y;
    mesh(t, bake((k) => {
      for (const sg of [-1, 1]) {
        k.box(fuss * 2 - 6, h + 3, 1.4, '#d3d0c8', x, y + h / 2 - 1.5, z + sg * (LW + 0.2)); k.box(fuss * 2 - 6, 0.7, 0.1, n ? '#ff8a2a' : '#2e86ff', x, y + 2.2, z + sg * (LW - 0.55));
        k.box(1, 2.6, LW * 2 + 5, '#c2beb4', x + sg * (half + 3.5), top - 0.6, z);
        for (let o = -half; o <= half; o += 5.2) hell(k.box(2.6, 0.25, 0.5, '#ffe9a8', x + o, y + h - 0.5, z + sg * (LW - 1.6)), 2);
      }
      k.box(half * 2 + 7, 0.6, LW * 2, '#b7b3a9', x, y + h, z);
    }));
    const sg = m.TX[i] < 0 ? 1 : -1;                        // Seite, von der die Karts kommen
    schild(t, x + sg * (half + 4.1), top - 0.5, z, m.TX[i] < 0 ? -PI / 2 : PI / 2, 12, 1.9, n ? 'DORFPLATZ  ↑' : 'MÖBELHAUS  ↑', '#1f6fd0');
  }
  // bunte Lkw, nur Kulisse
  const N = 14, im = many(t, propGeometry('hrLkw'), N), f = new THREE.Color();
  for (let i = 0; i < N; i++) im.setColorAt(i, f.set(['#ff6b6b', '#ffd23f', '#5ab8ff', '#8fe07a', '#ff8ab8', '#ffffff', '#ffa14a'][i % 7]));
  ex.push((dt, time) => {
    for (let i = 0; i < N; i++) { const r = i % 2 ? 1 : -1, d = (time * (25 + (i % 3)) + i * L / N * 1.03) % L; im.setMatrixAt(i, compose(x - r * (4 + (i % 4 > 1 ? 5 : 0)), top + 0.5, r > 0 ? z0 + d : z1 - d, 0, r > 0 ? 0 : PI, 0)); }
    im.instanceMatrix.needsUpdate = true;
  });
}

// ---------------------------------------------------------------- Möbelhaus
function halle(t, ex) {
  const H = HALLE, m = t.main, w = H.x1 - H.x0, l = H.z1 - H.z0, cx = (H.x0 + H.x1) / 2, cz = (H.z0 + H.z1) / 2, y0 = 1.6;
  const i0 = m.ctrlIdx[43], i1 = m.ctrlIdx[48]; let ein = i0, aus = i1;
  for (let i = i0; i < i1; i++) { if (m.Z[i] < H.z0) ein = i; if (m.Z[i] < H.z1) aus = i; }
  const tor = 12, th = 8.5;                                 // halbe Torbreite, Torhöhe
  mesh(t, bake((k) => {
    for (const [z, i, sg] of [[H.z0, ein, -1], [H.z1, aus, 1]]) {
      const d = m.X[i], a = d - tor - H.x0, b = H.x1 - d - tor;
      if (a > 0) k.box(a, H.h, 0.8, '#3a7bd5', H.x0 + a / 2, y0 + H.h / 2, z); if (b > 0) k.box(b, H.h, 0.8, '#3a7bd5', H.x1 - b / 2, y0 + H.h / 2, z);
      k.box(tor * 2, H.h - th, 0.8, '#3a7bd5', d, y0 + (H.h + th) / 2, z); for (const s of [-1, 1]) k.box(0.9, th, 1.4, '#ffd23f', d + s * tor, y0 + th / 2, z); k.box(tor * 2 + 0.9, 0.9, 1.4, '#ffd23f', d, y0 + th, z);
      k.box(w, 1, 1.2, '#ffffff', cx, y0 + H.h, z + sg * 0.2);
    }
    for (const x of [H.x0, H.x1]) { k.box(0.8, H.h, l, '#3a7bd5', x, y0 + H.h / 2, cz); k.box(1.1, 1.2, l, '#ffffff', x, y0 + 3, cz); hell(k.box(1.2, 1.6, l - 8, '#cfeaff', x, y0 + 10.5, cz), 1.25); }
    k.box(w + 1, 0.5, l + 1, '#e8ecf2', cx, y0 + H.h + 0.3, cz);
    for (let z = H.z0 + 10; z < H.z1; z += 21) { k.box(w, 0.7, 0.5, '#ff8a2a', cx, y0 + H.h - 1.2, z); for (const x of [H.x0 + 1, -281.5, H.x1 - 1]) if (t.clearance(x, z) > 2.5) k.box(0.7, H.h, 0.7, '#ff8a2a', x, y0 + H.h / 2, z); }
  }));
  // Decke von innen: eigenes Material, sonst färbt das Bodenlicht sie grün
  mesh(t, new THREE.BoxGeometry(w - 1, 0.1, l - 1), new THREE.MeshBasicMaterial({ color: '#c3cad4' })).position.set(cx, y0 + H.h - 0.1, cz);
  schild(t, m.X[ein], y0 + 11.3, H.z0 - 0.6, 0, 26, 3.8, 'MÖBELHAUS WOLKENBETT', '#ffd23f', '#1f4fa8');
  schild(t, m.X[aus], y0 + 11.3, H.z1 - 0.8, 0, 20, 3, 'AUF WIEDERSCHLAFEN!', '#ffd23f', '#1f4fa8');
  // Einrichtung: Regalreihen, dazwischen Schauräume; nichts näher als nötig an der Fahrbahn
  const R = t.rand, frei = (x, z, r) => t.clearance(x, z) > r, bunt = ['#ff8a8a', '#8ac8ff', '#ffe07a', '#b8f0a8', '#e0b8ff', '#ffb870'];
  for (let z = H.z0 + 7; z < H.z1 - 5; z += 9) {
    for (const x of [H.x0 + 2.4, H.x1 - 2.4]) if (frei(x, z, 4.2)) t.place('hrRegal', x, y0, z, PI / 2);
    for (const x of [-281.5, -274.5, -316, -309]) if (frei(x, z, 5.4)) t.place(['hrSofa', 'hrBett', 'hrRegal'][Math.floor(R() * 3)], x, y0, z, R() < 0.5 ? PI / 2 : -PI / 2, 1, 1, 1, bunt[Math.floor(R() * 6)]);
    for (const x of [-278, -312.5]) if (frei(x, z + 4.5, 3.6)) t.place('hrLampe', x, y0, z + 4.5);
  }
  for (let i = ein + 12; i < aus - 6; i += 16) t.place('hrHaengelampe', m.X[i], y0 + 9.6, m.Z[i]);
  for (const [x, z, r] of [[-316, -240, 0.6], [-250, -98, 2.4]]) if (frei(x, z, 4)) t.place('hrStapler', x, y0, z, r);
  for (const [z, dz] of [[H.z0, -1], [H.z1, 1]]) for (const x of [H.x0 + 8, H.x0 + 14, H.x1 - 3]) if (frei(x, z + dz * 6, 4)) t.place('hrStapler', x, t.terrainY(x, z + dz * 6), z + dz * 6, x);

  // Förderband: linke Hälfte läuft mit, rechte Hälfte entgegen
  const p = pathOf(t, 'band'), a = 34, b = p.LEN - 34, bl = b - a, mitte = p.point((a + b) / 2), hb = p.heading(p.idxAt((a + b) / 2));
  const baender = [[-1, '#2fbf5a', '#d8ffe0'], [1, '#d8433a', '#ffe0dc']].map(([sg, bg, fg]) => {
    const tex = canvasTex(64, 64, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 64, 64); g.fillStyle = fg; g.beginPath(); g.moveTo(32, 10); g.lineTo(56, 36); g.lineTo(56, 50); g.lineTo(32, 26); g.lineTo(8, 50); g.lineTo(8, 36); g.fill(); });
    tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, bl / 4.6);
    // u quer, v längs: +v zeigt in Fahrtrichtung, beim Gegenband umgedreht
    const g = new THREE.PlaneGeometry(4.6, bl); g.rotateX(-PI / 2); g.rotateY(sg < 0 ? PI : 0); t.own.push(tex);
    const o = mesh(t, g, new THREE.MeshLambertMaterial({ map: tex })); const pt = p.point((a + b) / 2, sg * 2.5);
    o.position.set(pt.x, pt.y + 0.1, pt.z); o.rotation.y = hb; return tex;
  });
  const gel = bake((k) => { for (const s of [-1, 1]) { k.box(0.4, 0.7, bl, '#ffd23f', s * 5.3, 0.35, 0); } k.box(0.2, 0.25, bl, '#ffd23f', 0, 0.12, 0); });
  const go = mesh(t, gel); go.position.copy(mitte); go.rotation.y = hb;
  schild(t, p.point(a - 4).x, y0 + 6.6, p.point(a - 4).z, hb, 9, 1.6, '↑ FÖRDERBAND ↓', '#1b1b3a', '#ffd23f');
  ex.push((dt, time, karts) => {
    for (const x of baender) x.offset.y = -(time * 2.2) % 1;
    for (const k of karts) if (k.path === p.index && !k.air && k.ps > a && k.ps < b) { const i = k.idx, d = (k.lat < 0 ? 13 : -9) * dt; k.pos.x += p.TX[i] * d; k.pos.z += p.TZ[i] * d; }
  });

  // Kartontürme: wackeln (Warnung), fallen auf die halbe Fahrbahn, stehen wieder auf
  const HOCH = 7.2, geo = bake((k) => { for (let i = 0; i < 4; i++) { const g = 2.3 - i * 0.12; k.box(g, 1.75, g, ['#c99a62', '#d8ac74', '#b98850', '#c99a62'][i], (i % 2) * 0.15, 0.9 + i * 1.8, 0); k.box(0.35, 1.78, g + 0.04, '#f0dcae', (i % 2) * 0.15, 0.9 + i * 1.8, 0); } hell(k.box(1.2, 0.5, 0.06, '#e8322e', 0, 4.6, -1.13), 1.2); });
  const T = [['#45-14', -1, 0], ['#45+26', 1, 3.2], ['#46+22', -1, 6]].map(([at, sg, ph]) => { const s = t.at(at), i = m.idxAt(s), lat = sg * (m.W[i] / 2 + 1.6); return { s, i, sg, ph, lat, p: m.point(s, lat), h: m.heading(i), liegt: 0 }; });
  const im = many(t, geo, T.length); t.own.push(geo);
  const lampe = many(t, bake((k) => { k.ball(0.45, '#ffffff', 0, 0, 0, 1, 1, 1, 8); }), T.length, new THREE.MeshBasicMaterial()); t.own.push(lampe.geometry);
  const rot = new THREE.Color('#ff2a2a'), dunkel = new THREE.Color('#5a2020');
  T.forEach((o, i) => { const pt = m.point(o.s - 2.5, o.lat + o.sg * 0.4); lampe.setMatrixAt(i, compose(pt.x, pt.y + 2.4, pt.z, 0, 0, 0)); t.place('post', pt.x, pt.y, pt.z, 0, 0.5, 2.2, 0.5); lampe.setColorAt(i, dunkel); });
  ex.push((dt, time, karts, fx) => {
    T.forEach((o, i) => {
      const u = (time + o.ph) % 10, wackel = u > 4.6 && u < 6.4;
      const kipp = u < 4.6 ? 0 : u < 6.4 ? Math.sin(u * 16) * 0.05 * (u - 4.6) : u < 6.9 ? ((u - 6.4) / 0.5) ** 2 : u < 9 ? 1 : 1 - smooth(9, 10, u);
      o.liegt = u >= 6.65 && u < 9.3 ? 1 : 0;
      // um die Längsachse der Straße zur Mitte hin kippen
      im.setMatrixAt(i, compose(o.p.x, o.p.y, o.p.z, 0, o.h, -o.sg * kipp * PI / 2 * 0.97)); lampe.setColorAt(i, wackel && Math.floor(time * 6) % 2 ? rot : dunkel);
    });
    im.instanceMatrix.needsUpdate = true; lampe.instanceColor.needsUpdate = true;
    for (const k of karts) if (!k.path && !k.air && !((k.bonkT || 0) > 0)) for (const o of T) if (o.liegt && Math.abs(k.s - o.s) < 2.2 && (o.lat - k.lat) * o.sg > 0 && (o.lat - k.lat) * o.sg < HOCH + 0.6) { hop(k, fx, 0.45, 0.8); break; }
  });
}

function zeltkirche(t) {
  const x = -196, z = -8;
  t.place('hrZeltkirche', x, t.terrainY(x, z) - 0.4, z, -PI / 2 + 0.25);
  for (const [dx, dz] of [[-30, 14], [-33, -8], [-10, 26]]) if (t.clearance(x + dx, z + dz) > 6) t.place('treeBloom', x + dx, t.terrainY(x + dx, z + dz), z + dz, dx);
}

export function details(t) {
  const ex = t.himmelreich = [];
  himmel(t); dorf(t, ex); au(t, ex); wolkenreich(t, ex); heuballen(t, ex); kuehe(t, ex); stadl(t); autobahn(t, ex); halle(t, ex); zeltkirche(t);
}
export function update(t, dt, time, karts, fx) { for (const f of t.himmelreich) f(dt, time, karts, fx); }
