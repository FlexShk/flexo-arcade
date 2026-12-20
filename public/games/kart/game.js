// FlexoKart – das Spiel, läuft im Browser am Fernseher.
// Rechnet das ganze Rennen; die Handys schicken nur ihre Eingaben.
import * as THREE from 'three';
import { CHARS, ITEMS } from './chars.js';

// ---------- Einstellungen ------------------------------------------------
const LAPS = 3;
const TRACK_W = 16;              // Fahrbahnbreite
const BARRIER = TRACK_W / 2 + 3; // Abstand der Reifenstapel von der Mitte
const MAX_KARTS = 6;             // mit Computerfahrern aufgefüllt
const MAX_HUMANS = 4;
const TOP_SPEED = 34;

// Grafik-Einstellungen (Iris 540, NUC wird schnell heiß):
// Standard: volle Auflösung (1080p am Fernseher), 30 fps, keine Kantenglättung
// ?q=eco: intern höchstens 720p (kühler)   ?q=hoch: Kantenglättung + 60 fps   ?fps=60 einzeln
const params = new URLSearchParams(location.search);
const HIGH = params.get('q') === 'hoch';
const ECO = params.get('q') === 'eco';
const FPS = Number(params.get('fps')) || (HIGH ? 60 : 30);
const LOBBY_FPS = 10;

// ---------- Grundgerüst ----------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: HIGH, powerPreference: 'low-power' });
const pixelRatio = () => (ECO ? Math.min(1, 1280 / innerWidth) : 1);
renderer.setPixelRatio(pixelRatio());
renderer.setSize(innerWidth, innerHeight);
renderer.setScissorTest(true);
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#87d3ff');
scene.fog = new THREE.Fog('#87d3ff', 150, 430);
scene.add(new THREE.HemisphereLight('#ffffff', '#5a8f3a', 1.6));
const sun = new THREE.DirectionalLight('#fff4d6', 1.8);
sun.position.set(100, 200, 60);
scene.add(sun);

const $ = (id) => document.getElementById(id);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Strecke: „Sonnenwiesen-Ring“ -----------------------------------
const CTRL = [
  [0, 0], [80, 0], [140, -10], [175, -50], [170, -100], [130, -125], [90, -110],
  [70, -80], [40, -75], [10, -100], [-20, -140], [-70, -150], [-120, -120],
  [-140, -70], [-130, -20], [-90, 10], [-40, 10],
];
const curve = new THREE.CatmullRomCurve3(CTRL.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
const N = 600;
const P = curve.getSpacedPoints(N); P.pop();
const T = [], NRM = [];
for (let i = 0; i < N; i++) {
  const t = P[(i + 1) % N].clone().sub(P[(i - 1 + N) % N]).normalize();
  T.push(t);
  NRM.push(new THREE.Vector3(-t.z, 0, t.x)); // zeigt nach rechts (in Fahrtrichtung)
}
const SEG = curve.getLength() / N;
const LEN = SEG * N;

function trackPoint(s, lateral = 0) {
  s = ((s % LEN) + LEN) % LEN;
  const i = Math.floor(s / SEG), f = s / SEG - i, j = (i + 1) % N;
  const p = P[i].clone().lerp(P[j], f);
  const n = NRM[i].clone().lerp(NRM[j], f).normalize();
  return p.addScaledVector(n, lateral);
}

// Nächsten Streckenpunkt suchen (lokal um den letzten Index)
function locate(obj) {
  let best = obj.idx, bd = Infinity;
  for (let k = -25; k <= 25; k++) {
    const i = (obj.idx + k + N) % N;
    const dx = obj.pos.x - P[i].x, dz = obj.pos.z - P[i].z;
    const d = dx * dx + dz * dz;
    if (d < bd) { bd = d; best = i; }
  }
  obj.idx = best;
  const dx = obj.pos.x - P[best].x, dz = obj.pos.z - P[best].z;
  obj.lat = dx * NRM[best].x + dz * NRM[best].z;
  obj.s = ((best * SEG + dx * T[best].x + dz * T[best].z) + LEN) % LEN;
}
function locateGlobal(obj) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < N; i++) {
    const d = (obj.pos.x - P[i].x) ** 2 + (obj.pos.z - P[i].z) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  obj.idx = best; locate(obj);
}

// ---------- Hilfen für Texturen -------------------------------------------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
// Legt eine flache Fläche quer auf die Strecke (Breite = quer, Höhe = in Fahrtrichtung)
function flatOnTrack(mesh, idx, lat, y) {
  const g = new THREE.Group();
  const p = P[idx].clone().addScaledVector(NRM[idx], lat);
  g.position.set(p.x, y, p.z);
  g.rotation.y = Math.atan2(T[idx].x, T[idx].z);
  mesh.rotation.x = -Math.PI / 2;
  g.add(mesh);
  return g;
}
// Lambert-Material ist deutlich billiger als PBR und reicht für den Comic-Look
const mat = (color, extra = {}) => { delete extra.roughness; return new THREE.MeshLambertMaterial({ color, ...extra }); };

// ---------- Landschaft ----------------------------------------------------
function buildWorld() {
  // Wiese
  const grassTex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#6cc24a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = Math.random() < 0.5 ? '#62b543' : '#79cf55';
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  });
  grassTex.wrapS = grassTex.wrapT = THREE.RepeatWrapping;
  grassTex.repeat.set(60, 60);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat('#ffffff', { map: grassTex }));
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Fahrbahn + Randsteine als Bänder entlang der Strecke
  function ribbon(inner, outer, y, colorAt) {
    const pos = [], col = [];
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N;
      const a = P[i].clone().addScaledVector(NRM[i], inner), b = P[i].clone().addScaledVector(NRM[i], outer);
      const cc = P[j].clone().addScaledVector(NRM[j], inner), d = P[j].clone().addScaledVector(NRM[j], outer);
      for (const v of [a, cc, b, b, cc, d]) pos.push(v.x, y, v.z);
      c.set(colorAt(i));
      for (let k = 0; k < 6; k++) col.push(c.r, c.g, c.b);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    scene.add(m);
  }
  ribbon(-TRACK_W / 2, TRACK_W / 2, 0.03, (i) => (Math.floor(i / 4) % 2 ? '#5b6070' : '#565b6a'));
  ribbon(-0.25, 0.25, 0.05, (i) => (Math.floor(i / 3) % 2 ? '#ffffff' : '#565b6a'));
  ribbon(TRACK_W / 2, TRACK_W / 2 + 1.4, 0.06, (i) => (Math.floor(i / 2) % 2 ? '#ff3b3b' : '#ffffff'));
  ribbon(-TRACK_W / 2 - 1.4, -TRACK_W / 2, 0.06, (i) => (Math.floor(i / 2) % 2 ? '#ff3b3b' : '#ffffff'));

  // Reifenstapel als Bande
  const tireGeo = new THREE.CylinderGeometry(0.8, 0.8, 1.4, 12);
  const count = Math.ceil(N / 2) * 2;
  const tires = new THREE.InstancedMesh(tireGeo, mat('#ffffff'), count);
  const palette = ['#ff4f8b', '#ffd23f', '#2e86ff', '#3ccf4e'];
  const m4 = new THREE.Matrix4(); let n = 0;
  for (let i = 0; i < N; i += 2) {
    for (const side of [-1, 1]) {
      const p = P[i].clone().addScaledVector(NRM[i], side * (BARRIER + 0.6));
      m4.makeTranslation(p.x, 0.7, p.z);
      tires.setMatrixAt(n, m4);
      tires.setColorAt(n, new THREE.Color(palette[(i / 2 + (side > 0 ? 0 : 2)) % 4]));
      n++;
    }
  }
  scene.add(tires);

  // Start/Ziel
  const checker = canvasTex(256, 64, (g, w, h) => {
    for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) {
      g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 16, y * 16, 16, 16);
    }
  });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_W, 3), new THREE.MeshLambertMaterial({ map: checker }));
  scene.add(flatOnTrack(line, 0, 0, 0.08));

  const gate = new THREE.Group();
  for (const side of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 9, 10), mat('#ffd23f'));
    pole.position.set(side * (BARRIER + 1), 4.5, 0);
    gate.add(pole);
  }
  const bannerTex = canvasTex(1024, 128, (g, w, h) => {
    g.fillStyle = '#ff4f8b'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffd23f'; g.font = 'bold 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('★ FLEXOKART ★', w / 2, h / 2 + 4);
  });
  const banner = new THREE.Mesh(new THREE.BoxGeometry(2 * BARRIER + 3, 2.4, 0.4), [mat('#ff4f8b'), mat('#ff4f8b'), mat('#ff4f8b'), mat('#ff4f8b'), mat('#fff', { map: bannerTex }), mat('#fff', { map: bannerTex })]);
  banner.position.y = 8.5;
  gate.add(banner);
  gate.position.copy(P[0]);
  gate.rotation.y = Math.atan2(T[0].x, T[0].z);
  scene.add(gate);

  // Bäume
  const trunkGeo = new THREE.CylinderGeometry(0.5, 0.7, 3, 6);
  const crownGeo = new THREE.IcosahedronGeometry(3, 0);
  const TREES = ECO ? 160 : 260;
  const trunks = new THREE.InstancedMesh(trunkGeo, mat('#8b5a2b'), TREES);
  const crowns = new THREE.InstancedMesh(crownGeo, mat('#ffffff', { flatShading: true }), TREES);
  const crownCols = ['#2f9e44', '#3fb950', '#56c46b', '#ff9ec7', '#ffd23f'];
  let placed = 0, tries = 0;
  const tmp = { pos: new THREE.Vector3(), idx: 0 };
  while (placed < TREES && tries < 6000) {
    tries++;
    tmp.pos.set(rand(-380, 400), 0, rand(-420, 300));
    let minD = Infinity;
    for (let i = 0; i < N; i += 3) minD = Math.min(minD, tmp.pos.distanceToSquared(P[i]));
    if (minD < (BARRIER + 7) ** 2) continue;
    const sc = rand(0.8, 1.6);
    m4.compose(new THREE.Vector3(tmp.pos.x, 1.5 * sc, tmp.pos.z), new THREE.Quaternion(), new THREE.Vector3(sc, sc, sc));
    trunks.setMatrixAt(placed, m4);
    m4.compose(new THREE.Vector3(tmp.pos.x, 4.5 * sc, tmp.pos.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand(0, 3), 0)), new THREE.Vector3(sc, sc * 1.1, sc));
    crowns.setMatrixAt(placed, m4);
    crowns.setColorAt(placed, new THREE.Color(crownCols[Math.random() < 0.8 ? Math.floor(rand(0, 3)) : Math.floor(rand(3, 5))]));
    placed++;
  }
  trunks.count = crowns.count = placed;
  scene.add(trunks, crowns);

  // Berge in der Ferne
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, r = rand(430, 520), h = rand(60, 130);
    const m = new THREE.Mesh(new THREE.ConeGeometry(rand(60, 110), h, 7), mat(i % 3 ? '#7fb8a4' : '#a6c48a', { flatShading: true }));
    m.position.set(Math.cos(a) * r + 15, h / 2 - 2, Math.sin(a) * r - 60);
    scene.add(m);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(m.geometry.parameters.radius * 0.28, h * 0.28, 7), mat('#ffffff', { flatShading: true }));
    cap.position.set(m.position.x, h - h * 0.14 - 2, m.position.z);
    scene.add(cap);
  }

  // Wolken
  const cloudMat = mat('#ffffff', { roughness: 1 });
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(rand(5, 9), 10, 8), cloudMat);
      s.position.set(k * 7 - 10, rand(-1, 2), rand(-3, 3));
      g.add(s);
    }
    g.position.set(rand(-350, 380), rand(55, 90), rand(-400, 260));
    scene.add(g);
  }
}

// ---------- Kart-Modelle ----------------------------------------------------
function animalHead(c) {
  const g = new THREE.Group();
  const eye = (x, y, z, r = 0.09) => { const e = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), mat('#111')); e.position.set(x, y, z); g.add(e); };
  const ball = (r, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m;
  };
  const cone = (r, h, color, x, y, z, rx = 0, rz = 0) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), mat(color)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); g.add(m); return m;
  };
  switch (c.animal) {
    case 'fuchs':
      ball(0.55, '#ff7a1a');
      cone(0.18, 0.45, '#ff7a1a', -0.3, 0.55, 0, 0, 0.3); cone(0.18, 0.45, '#ff7a1a', 0.3, 0.55, 0, 0, -0.3);
      cone(0.2, 0.45, '#ffffff', 0, -0.08, 0.6, Math.PI / 2);
      eye(-0.2, 0.15, 0.48); eye(0.2, 0.15, 0.48); eye(0, -0.08, 0.83, 0.06);
      break;
    case 'igel':
      ball(0.55, '#e8c39e');
      for (let i = 0; i < 18; i++) {
        const a = rand(-2.2, 2.2), b = rand(0.1, 1.4);
        const s = cone(0.1, 0.45, '#5a3a1e', Math.sin(a) * 0.5 * Math.cos(b - 0.7), 0.15 + Math.sin(b) * 0.4, -Math.cos(a) * 0.45, -0.9 - b * 0.3, Math.sin(a) * 0.8);
        s.position.z -= 0.05;
      }
      ball(0.12, '#222', 0, -0.05, 0.58);
      eye(-0.2, 0.15, 0.47); eye(0.2, 0.15, 0.47);
      break;
    case 'pinguin':
      ball(0.55, '#1e2333');
      ball(0.42, '#ffffff', 0, -0.05, 0.2, 1, 0.9, 0.9);
      cone(0.12, 0.35, '#ffa41b', 0, -0.05, 0.68, Math.PI / 2);
      eye(-0.17, 0.12, 0.55); eye(0.17, 0.12, 0.55);
      break;
    case 'frosch':
      ball(0.55, '#3ccf4e', 0, 0, 0, 1.25, 0.8, 1);
      for (const x of [-0.3, 0.3]) { ball(0.2, '#ffffff', x, 0.42, 0.15); eye(x, 0.45, 0.33, 0.08); }
      { const m = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 6, 16, Math.PI), mat('#a8123a')); m.position.set(0, -0.05, 0.47); m.rotation.z = Math.PI; g.add(m); }
      break;
    case 'hase':
      ball(0.55, '#ffffff');
      ball(0.22, '#ffffff', -0.2, 0.85, -0.05, 0.6, 2.0, 0.45); ball(0.22, '#ffffff', 0.2, 0.85, -0.05, 0.6, 2.0, 0.45);
      ball(0.13, '#ffb3d1', -0.2, 0.85, 0.03, 0.4, 1.6, 0.2); ball(0.13, '#ffb3d1', 0.2, 0.85, 0.03, 0.4, 1.6, 0.2);
      ball(0.08, '#ff6fb5', 0, -0.02, 0.55);
      eye(-0.2, 0.15, 0.47); eye(0.2, 0.15, 0.47);
      break;
    case 'baer':
      ball(0.55, '#8b5a2b');
      ball(0.18, '#8b5a2b', -0.38, 0.42, 0); ball(0.18, '#8b5a2b', 0.38, 0.42, 0);
      ball(0.22, '#e8c39e', 0, -0.12, 0.45, 1, 0.8, 0.8);
      ball(0.08, '#222', 0, -0.05, 0.63);
      eye(-0.2, 0.15, 0.47); eye(0.2, 0.15, 0.47);
      break;
  }
  return g;
}

function makeKart(charIdx) {
  const c = CHARS[charIdx];
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const box = (w, h, d, color, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, { roughness: 0.4 })); m.position.set(x, y, z); body.add(m); return m; };
  box(2.0, 0.5, 3.0, c.kart, 0, 0.6, 0);
  box(1.4, 0.45, 1.2, c.kart, 0, 0.6, 1.8);
  box(2.3, 0.25, 0.5, c.accent, 0, 0.5, 2.35);       // Stoßstange vorne
  box(0.9, 0.7, 0.9, '#222', 0, 1.0, -0.6);          // Sitz
  box(2.2, 0.15, 0.6, c.accent, 0, 1.5, -1.5);       // Spoiler
  box(0.15, 0.6, 0.15, '#333', -0.7, 1.15, -1.5); box(0.15, 0.6, 0.15, '#333', 0.7, 1.15, -1.5);
  const steer = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 6, 14), mat('#333')); steer.position.set(0, 1.15, 0.45); steer.rotation.x = -0.6; body.add(steer);
  // Fahrer
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), mat(c.kart)); torso.scale.set(1, 1.1, 0.9); torso.position.set(0, 1.45, -0.4); body.add(torso);
  const head = animalHead(c); head.position.set(0, 2.25, -0.3); body.add(head);
  // Räder
  const wheels = [];
  const wGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.45, 14);
  wGeo.rotateZ(Math.PI / 2);
  for (const [x, z, front] of [[-1.15, 1.25, 1], [1.15, 1.25, 1], [-1.2, -1.1, 0], [1.2, -1.1, 0]]) {
    const holder = new THREE.Group(); holder.position.set(x, 0.5, z);
    const w = new THREE.Mesh(wGeo, mat('#1e1e24'));
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.47, 10).rotateZ(Math.PI / 2), mat(c.accent));
    w.add(hub); holder.add(w); g.add(holder);
    wheels.push({ holder, w, front });
  }
  // Schattenfleck
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.9, 20), new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.1; shadow.scale.set(1, 1.4, 1);
  g.add(shadow);
  // Turbo-Flamme
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 10), new THREE.MeshBasicMaterial({ color: '#ffb020' }));
  flame.rotation.x = -Math.PI / 2; flame.position.set(0, 0.7, -2.2); flame.visible = false;
  g.add(flame);
  // Schutzblase
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(2.4, 20, 14), new THREE.MeshLambertMaterial({ color: '#9be7ff', transparent: true, opacity: 0.3, depthWrite: false }));
  bubble.position.y = 1.2; bubble.visible = false;
  g.add(bubble);
  scene.add(g);
  return { group: g, body, wheels, flame, bubble };
}

// ---------- Gegenstände auf der Strecke ----------------------------------
const boxTex = canvasTex(128, 128, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, w, h);
  grd.addColorStop(0, '#ff4f8b'); grd.addColorStop(0.5, '#ffd23f'); grd.addColorStop(1, '#2e86ff');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#ff4f8b'; g.font = 'bold 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('?', w / 2, h / 2 + 6);
});
const itemBoxes = [];
function buildItemBoxes() {
  const geo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
  const m = new THREE.MeshLambertMaterial({ map: boxTex, transparent: true, opacity: 0.9, emissive: '#ffffff', emissiveIntensity: 0.15 });
  for (const idx of [110, 300, 470]) {
    for (const lat of [-5.4, -1.8, 1.8, 5.4]) {
      const mesh = new THREE.Mesh(geo, m);
      const p = P[idx].clone().addScaledVector(NRM[idx], lat);
      mesh.position.set(p.x, 1.6, p.z);
      scene.add(mesh);
      itemBoxes.push({ mesh, pos: p, cooldown: 0 });
    }
  }
}
// Turbo-Felder
const boostPads = [];
function buildBoostPads() {
  const tex = canvasTex(64, 128, (g, w, h) => {
    g.fillStyle = '#ff9f1a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff3b0';
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(8, 40 + k * 36); g.lineTo(32, 16 + k * 36); g.lineTo(56, 40 + k * 36); g.lineTo(56, 52 + k * 36); g.lineTo(32, 28 + k * 36); g.lineTo(8, 52 + k * 36); g.fill(); }
  });
  for (const [idx, lat] of [[40, 0], [255, -3], [400, 3], [540, 0]]) {
    const pad = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 6), new THREE.MeshBasicMaterial({ map: tex }));
    const p = P[idx].clone().addScaledVector(NRM[idx], lat);
    scene.add(flatOnTrack(pad, idx, lat, 0.09));
    pad.rotation.z = Math.PI; // Pfeile zeigen in Fahrtrichtung
    boostPads.push({ pos: p });
  }
}
const puddles = [];   // Schleimpfützen
const balls = [];     // Kicherkugeln
const slimeGeo = new THREE.CircleGeometry(1.6, 16);
const slimeMat = new THREE.MeshLambertMaterial({ color: '#7cff4f', emissive: '#2a8f10', emissiveIntensity: 0.3 });
const ballGeo = new THREE.SphereGeometry(0.7, 14, 10);
const ballMat = new THREE.MeshLambertMaterial({ color: '#d4ff3a', emissive: '#8fbf00', emissiveIntensity: 0.4 });

buildWorld();
buildItemBoxes();
buildBoostPads();

// ---------- Ton (kleine Pieptöne) -------------------------------------------
let actx = null;
function beep(freq = 440, dur = 0.12, type = 'square', vol = 0.08) {
  try {
    actx = actx || new AudioContext();
    if (actx.state === 'suspended') actx.resume();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch {}
}
addEventListener('pointerdown', () => beep(1, 0.01, 'sine', 0.0001));

// ---------- Spielzustand ----------------------------------------------------
const players = new Map(); // id -> { id, name, char, input }
let karts = [];
let phase = 'lobby';
let phaseTime = 0;
let raceTime = 0;
let firstHumanFinish = null;
let views = [];

// ---------- Netzwerk ----------------------------------------------------
let ws;
function connect() {
  const proto = location.protocol === 'https:' ? 'wss' : 'ws';
  ws = new WebSocket(`${proto}://${location.host}`);
  ws.onopen = () => ws.send(JSON.stringify({ t: 'hello', role: 'display', game: 'kart' }));
  ws.onmessage = (e) => onMsg(JSON.parse(e.data));
  ws.onclose = () => setTimeout(connect, 1000);
}
function toMenu() { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'menu' })); }
function sendTo(to, msg) { if (ws && ws.readyState === 1 && to !== 'kb') ws.send(JSON.stringify({ ...msg, to })); }

function onMsg(m) {
  if (m.t === 'join') {
    const old = players.get(m.id);
    players.set(m.id, { id: m.id, name: m.name, char: clamp(m.char | 0, 0, CHARS.length - 1), input: old ? old.input : { s: 0, g: 0, b: 0 } });
    renderLobby();
    beep(660, 0.1); beep(990, 0.12);
    pushStates(true);
  } else if (m.t === 'leave' || m.t === 'leaveLobby') {
    players.delete(m.id);
    renderLobby();
  } else if (m.t === 'in') {
    const p = players.get(m.id);
    if (p) p.input = { s: clamp(+m.s || 0, -1, 1), g: m.g ? 1 : 0, b: m.b ? 1 : 0 };
  } else if (m.t === 'item') {
    const k = karts.find((k) => k.pid === m.id);
    if (k && phase === 'race') useItem(k);
  } else if (m.t === 'goto') {
    location.href = m.display;
  } else if (m.t === 'start') {
    if (players.has(m.id) && (phase === 'lobby' || phase === 'results')) startRace();
  }
}

// Tastatur zum Testen am Fernseher: K = Tastaturspieler, Pfeile, Leertaste, Enter
const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'KeyK' && !players.has('kb')) {
    players.set('kb', { id: 'kb', name: 'Tastatur', char: players.size % CHARS.length, input: { s: 0, g: 0, b: 0 } });
    renderLobby();
  }
  if (e.code === 'Enter' && players.size && (phase === 'lobby' || phase === 'results')) startRace();
  if (e.code === 'Escape' && phase !== 'race' && phase !== 'countdown') toMenu();
  if (e.code === 'Space') { const k = karts.find((k) => k.pid === 'kb'); if (k && phase === 'race') useItem(k); }
});
addEventListener('keyup', (e) => { keys[e.code] = false; });

// Gamepads (USB/Bluetooth): A = beitreten/Gas, B = Bremse, X/Y/RB = Gegenstand, Start = Rennen starten
const padPrev = {};
function pollGamepads() {
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of pads) {
    if (!gp) continue;
    const id = 'gp' + gp.index;
    const btn = (i) => !!(gp.buttons[i] && gp.buttons[i].pressed);
    const prev = padPrev[id] || {};
    const now = { a: btn(0), item: btn(2) || btn(3) || btn(5), start: btn(9), sel: btn(8) };
    if (now.sel && !prev.sel && phase !== 'race' && phase !== 'countdown') toMenu();
    if (!players.has(id) && now.a && !prev.a && phase !== 'race' && phase !== 'countdown') {
      const used = new Set([...players.values()].map((p) => p.char));
      const ch = CHARS.findIndex((_, i) => !used.has(i));
      players.set(id, { id, name: 'Pad ' + (gp.index + 1), char: ch < 0 ? 0 : ch, input: { s: 0, g: 0, b: 0 } });
      renderLobby(); beep(660, 0.1);
    }
    const p = players.get(id);
    if (p) {
      let s = Math.abs(gp.axes[0] || 0) > 0.2 ? gp.axes[0] : 0;
      if (btn(14)) s = -1; if (btn(15)) s = 1;
      p.input = { s: clamp(s, -1, 1), g: btn(0) || btn(7) ? 1 : 0, b: btn(1) || btn(6) ? 1 : 0 };
      if (now.item && !prev.item) { const k = karts.find((k) => k.pid === id); if (k && phase === 'race') useItem(k); }
      if (now.start && !prev.start && (phase === 'lobby' || phase === 'results')) startRace();
    }
    padPrev[id] = now;
  }
}

// ---------- Lobby --------------------------------------------------------
async function setupQR() {
  let base = location.origin;
  try {
    const info = await (await fetch('/info')).json();
    const local = /^(localhost|127\.|\[::1\])/.test(location.hostname);
    const host = local ? info.lanHost : location.hostname;
    if (info.publicUrl) base = info.publicUrl;
    else if (info.httpsPort) base = `https://${host}:${info.httpsPort}`; // HTTPS: Neigungssensor am Handy
    else if (local) base = info.lan;
  } catch {}
  const url = base.replace(/\/$/, '') + '/play';
  $('qr').src = '/qr.svg?u=' + encodeURIComponent(url);
  $('url').textContent = url.replace(/^http:\/\//, '');
}
function renderLobby() {
  const box = $('players');
  box.innerHTML = '';
  const list = [...players.values()];
  for (let i = 0; i < MAX_HUMANS; i++) {
    const p = list[i];
    const d = document.createElement('div');
    d.className = 'pl' + (p ? '' : ' emptyslot');
    if (p) {
      d.style.borderLeftColor = CHARS[p.char].kart;
      const e = document.createElement('span'); e.className = 'e'; e.textContent = CHARS[p.char].emoji;
      d.append(e, p.name);
    } else {
      d.textContent = `Platz ${i + 1} frei`;
    }
    box.append(d);
  }
  if (list.length > MAX_HUMANS) {
    const d = document.createElement('div'); d.className = 'pl'; d.textContent = `+${list.length - MAX_HUMANS} schauen zu`; box.append(d);
  }
}

// ---------- Rennen -------------------------------------------------------
function clearRace() {
  for (const k of karts) scene.remove(k.model.group);
  for (const p of puddles) scene.remove(p.mesh);
  for (const b of balls) scene.remove(b.mesh);
  karts = []; puddles.length = 0; balls.length = 0;
  for (const b of itemBoxes) { b.cooldown = 0; b.mesh.visible = true; }
}

function startRace() {
  clearRace();
  const humans = [...players.values()].slice(0, MAX_HUMANS);
  const used = new Set(humans.map((h) => h.char));
  const cpuChars = CHARS.map((_, i) => i).filter((i) => !used.has(i));
  const entries = humans.map((h) => ({ human: true, pid: h.id, name: h.name, char: h.char }));
  let c = 0;
  while (entries.length < MAX_KARTS) {
    const ch = cpuChars.length ? cpuChars[c % cpuChars.length] : c % CHARS.length;
    entries.push({ human: false, pid: null, name: CHARS[ch].name, char: ch });
    c++;
  }
  // Menschen starten hinten, damit sie aufholen können
  entries.sort((a, b) => (a.human === b.human ? 0 : a.human ? 1 : -1));
  entries.forEach((e, i) => {
    const row = Math.floor(i / 2), side = i % 2 ? 1 : -1;
    const s = LEN - 8 - row * 6.5;
    const pos = trackPoint(s, side * 3.6);
    const i0 = Math.floor(s / SEG) % N;
    const k = {
      ...e, pos, idx: i0, s, lat: 0, lap: 0, prevS: s,
      h: Math.atan2(T[i0].x, T[i0].z), speed: 0, steer: 0,
      item: null, itemTimer: 0, boost: 0, spin: 0, shield: 0,
      finished: false, finishTime: 0, place: i + 1,
      cpuSkill: rand(0.86, 0.96), cpuLane: rand(-4, 4), cpuLaneT: rand(2, 5),
      wheelRot: 0, camPos: null, camH: 0, model: makeKart(e.char),
    };
    k.camH = k.h;
    locate(k);
    karts.push(k);
  });
  // Rangliste so drehen, dass die Startreihenfolge stimmt
  karts.forEach((k) => { k.prevS = k.s; });
  setupViews();
  setPhase('countdown');
  $('lobby').style.display = 'none';
  $('results').style.display = 'none';
  raceTime = 0; firstHumanFinish = null;
}

function setPhase(p) {
  phase = p; phaseTime = 0;
  if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'phase', phase: p }));
  pushStates(true);
}

function rollItem(k) {
  const n = karts.length, r = n > 1 ? (k.place - 1) / (n - 1) : 0.5;
  const w = { turbo: 1 + 3 * r, ball: 0.5 + 2 * r, slime: 2 - 1.5 * r, bubble: 1.5 - r };
  let total = 0; for (const v of Object.values(w)) total += v;
  let x = Math.random() * total;
  for (const [key, v] of Object.entries(w)) { x -= v; if (x <= 0) return key; }
  return 'turbo';
}

function forward(k) { return new THREE.Vector3(Math.sin(k.h), 0, Math.cos(k.h)); }

function useItem(k) {
  if (!k.item || k.finished) return;
  const it = k.item; k.item = null;
  if (it === 'turbo') { k.boost = 1.6; if (k.human) beep(880, 0.2, 'sawtooth'); }
  else if (it === 'bubble') { k.shield = 8; }
  else if (it === 'slime') {
    const p = k.pos.clone().addScaledVector(forward(k), -3.2);
    const mesh = new THREE.Mesh(slimeGeo, slimeMat); mesh.rotation.x = -Math.PI / 2; mesh.position.set(p.x, 0.1, p.z);
    scene.add(mesh);
    puddles.push({ pos: p, mesh, life: 45, owner: k, safe: 0.6 });
  } else if (it === 'ball') {
    const mesh = new THREE.Mesh(ballGeo, ballMat); scene.add(mesh);
    const b = { s: k.s + 3, lat: k.lat, owner: k, life: 5, safe: 0.4, mesh, pos: new THREE.Vector3(), target: null };
    // Ziel: der nächste Fahrer vor dem Werfer
    let best = null, bd = Infinity;
    for (const o of karts) if (o !== k && !o.finished) {
      const d = progress(o) - progress(k);
      if (d > 0 && d < bd) { bd = d; best = o; }
    }
    b.target = best;
    balls.push(b);
  }
  pushStates();
}

function hit(k) {
  if (k.finished) return;
  if (k.shield > 0) { k.shield = 0; if (k.human) sendTo(k.pid, { t: 'buzz', ms: 60 }); return; }
  k.spin = 1.2; k.speed *= 0.3; k.boost = 0;
  if (k.human) { sendTo(k.pid, { t: 'buzz', ms: 300 }); beep(180, 0.3, 'sawtooth'); }
}

const progress = (k) => (k.finished ? 1e9 - k.finishTime : k.lap * LEN + (k.s > LEN * 0.7 && k.lap === 0 ? k.s - LEN : k.s));

function cpuInput(k, dt) {
  k.cpuLaneT -= dt;
  if (k.cpuLaneT < 0) { k.cpuLaneT = rand(2, 5); k.cpuLane = rand(-4.5, 4.5); }
  const look = trackPoint(k.s + 14 + k.speed * 0.3, k.cpuLane);
  const want = Math.atan2(look.x - k.pos.x, look.z - k.pos.z);
  const d = angDiff(k.h, want);
  // vorausliegende Kurve -> etwas langsamer
  const i2 = (k.idx + 25) % N;
  const bend = Math.abs(angDiff(Math.atan2(T[k.idx].x, T[k.idx].z), Math.atan2(T[i2].x, T[i2].z)));
  // Gummiband: wer weit hinter den Menschen liegt, wird schneller und umgekehrt
  let band = 1;
  const humans = karts.filter((o) => o.human);
  if (humans.length) {
    const best = Math.max(...humans.map(progress));
    band = clamp(1 + (best - progress(k)) / 400, 0.9, 1.12);
  }
  k.cpuMax = k.cpuSkill * band;
  if (k.item) { k.itemTimer -= dt; if (k.itemTimer <= 0) useItem(k); }
  return { s: clamp(-d * 2.2, -1, 1), g: bend > 0.9 && k.speed > TOP_SPEED * 0.7 ? 0 : 1, b: 0 };
}

function humanInput(k) {
  if (k.pid === 'kb') {
    return { s: (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0), g: keys.ArrowUp ? 1 : 0, b: keys.ArrowDown ? 1 : 0 };
  }
  const p = players.get(k.pid);
  return p ? p.input : { s: 0, g: 0, b: 0 };
}

function updateKart(k, dt) {
  let inp = k.human ? humanInput(k) : cpuInput(k, dt);
  if (k.finished) inp = k.human ? { s: cpuInput(k, dt).s, g: 0.6, b: 0 } : inp;
  k.steer = lerp(k.steer, inp.s, 1 - Math.exp(-8 * dt));
  k.boost = Math.max(0, k.boost - dt);
  k.shield = Math.max(0, k.shield - dt);

  if (k.spin > 0) {
    k.spin -= dt;
    k.speed *= Math.pow(0.15, dt);
  } else {
    let max = TOP_SPEED * (k.human ? 1 : k.cpuMax || 0.9);
    const offroad = Math.abs(k.lat) > TRACK_W / 2 + 0.6;
    if (offroad && k.boost <= 0) max *= 0.5;
    if (k.boost > 0) { max *= 1.45; k.speed = Math.max(k.speed, max * 0.95); }
    if (inp.b) k.speed -= (k.speed > 0 ? 45 : 14) * dt;
    else if (inp.g) k.speed += (k.speed < 0 ? 40 : 24 * inp.g) * dt;
    else k.speed -= Math.sign(k.speed) * Math.min(Math.abs(k.speed), 9 * dt);
    if (k.speed > max) k.speed = Math.max(max, k.speed - 35 * dt);
    k.speed = Math.max(k.speed, -10);
    const grip = clamp(k.speed / 8, -1, 1);
    k.h -= k.steer * 2.1 * grip * dt * (1 - 0.3 * clamp(k.speed / TOP_SPEED, 0, 1));
  }
  k.pos.addScaledVector(forward(k), k.speed * dt);
  locate(k);

  // Bande
  const lim = BARRIER - 1.1;
  if (Math.abs(k.lat) > lim) {
    const push = Math.abs(k.lat) - lim;
    k.pos.addScaledVector(NRM[k.idx], -Math.sign(k.lat) * push);
    k.speed *= Math.pow(0.4, dt);
    locate(k);
  }

  // Runden zählen
  if (k.prevS > LEN * 0.75 && k.s < LEN * 0.25) {
    k.lap++;
    if (k.lap > LAPS && !k.finished) {
      k.finished = true; k.finishTime = raceTime;
      if (k.human) { beep(523, 0.15); setTimeout(() => beep(784, 0.3), 150); if (firstHumanFinish === null) firstHumanFinish = raceTime; }
      pushStates();
    } else if (k.human && k.lap === LAPS) beep(1046, 0.25, 'triangle');
  } else if (k.prevS < LEN * 0.25 && k.s > LEN * 0.75) {
    k.lap--;
  }
  k.prevS = k.s;

  // Gegenstände einsammeln
  for (const b of itemBoxes) {
    if (b.cooldown > 0) continue;
    if ((k.pos.x - b.pos.x) ** 2 + (k.pos.z - b.pos.z) ** 2 < 2.6 ** 2) {
      b.cooldown = 3; b.mesh.visible = false;
      if (!k.item) {
        k.item = rollItem(k); k.itemTimer = rand(1, 4);
        if (k.human) { beep(1200, 0.08); sendTo(k.pid, { t: 'buzz', ms: 40 }); }
        pushStates();
      }
    }
  }
  for (const pad of boostPads) {
    if ((k.pos.x - pad.pos.x) ** 2 + (k.pos.z - pad.pos.z) ** 2 < 3 ** 2 && k.boost < 0.7) {
      k.boost = 0.9; if (k.human) beep(700, 0.15, 'sawtooth', 0.05);
    }
  }
  for (let i = puddles.length - 1; i >= 0; i--) {
    const p = puddles[i];
    if (p.owner === k && p.safe > 0) continue;
    if ((k.pos.x - p.pos.x) ** 2 + (k.pos.z - p.pos.z) ** 2 < 2.2 ** 2) {
      hit(k); scene.remove(p.mesh); puddles.splice(i, 1);
    }
  }
}

function updateModel(k, dt) {
  const m = k.model;
  m.group.position.set(k.pos.x, 0, k.pos.z);
  m.group.rotation.y = k.h + (k.spin > 0 ? (1.2 - k.spin) * 12 : 0);
  m.body.rotation.z = -k.steer * 0.08 * clamp(k.speed / TOP_SPEED, 0, 1);
  m.body.position.y = Math.abs(Math.sin(raceTime * 18 + k.char)) * 0.04 * clamp(k.speed / 10, 0, 1);
  k.wheelRot += k.speed * dt / 0.5;
  for (const w of m.wheels) {
    w.w.rotation.x = k.wheelRot;
    if (w.front) w.holder.rotation.y = -k.steer * 0.45;
  }
  m.flame.visible = k.boost > 0;
  if (k.boost > 0) m.flame.scale.set(1, 0.8 + Math.random() * 0.6, 1);
  m.bubble.visible = k.shield > 0 && (k.shield > 1.5 || Math.floor(k.shield * 8) % 2 === 0);
}

function updateWorld(dt) {
  for (const b of itemBoxes) {
    b.mesh.rotation.y += dt * 1.5; b.mesh.rotation.x += dt * 0.7;
    b.mesh.position.y = 1.6 + Math.sin(performance.now() / 400 + b.pos.x) * 0.2;
    if (b.cooldown > 0) { b.cooldown -= dt; if (b.cooldown <= 0) b.mesh.visible = true; }
  }
  for (let i = puddles.length - 1; i >= 0; i--) {
    const p = puddles[i]; p.life -= dt; p.safe -= dt;
    if (p.life <= 0) { scene.remove(p.mesh); puddles.splice(i, 1); }
  }
  for (let i = balls.length - 1; i >= 0; i--) {
    const b = balls[i];
    b.life -= dt; b.safe -= dt;
    b.s += 62 * dt;
    if (b.target) b.lat = lerp(b.lat, clamp(b.target.lat, -BARRIER + 1, BARRIER - 1), 1 - Math.exp(-3 * dt));
    b.pos.copy(trackPoint(b.s, b.lat));
    b.mesh.position.set(b.pos.x, 0.8 + Math.abs(Math.sin(b.life * 10)) * 0.8, b.pos.z);
    let done = b.life <= 0;
    for (const k of karts) {
      if (k === b.owner && b.safe > 0) continue;
      if (k.pos.distanceToSquared(b.pos) < 2.4 ** 2) { hit(k); done = true; break; }
    }
    if (done) { scene.remove(b.mesh); balls.splice(i, 1); }
  }
  // Karts schubsen sich
  for (let i = 0; i < karts.length; i++) for (let j = i + 1; j < karts.length; j++) {
    const a = karts[i], b = karts[j];
    const dx = b.pos.x - a.pos.x, dz = b.pos.z - a.pos.z, d2 = dx * dx + dz * dz;
    if (d2 < 2.4 * 2.4 && d2 > 0.0001) {
      const d = Math.sqrt(d2), push = (2.4 - d) / 2;
      a.pos.x -= dx / d * push; a.pos.z -= dz / d * push;
      b.pos.x += dx / d * push; b.pos.z += dz / d * push;
    }
  }
}

function rankKarts() {
  const sorted = [...karts].sort((a, b) => progress(b) - progress(a));
  sorted.forEach((k, i) => { k.place = i + 1; });
}

// Zustand an die Handys schicken (nur bei Änderungen)
function pushStates(force = false) {
  for (const p of players.values()) {
    const k = karts.find((k) => k.pid === p.id);
    const st = { t: 'state', phase, item: k ? k.item : null, place: k ? k.place : 0, lap: k ? clamp(k.lap, 1, LAPS) : 0, laps: LAPS, finished: k ? k.finished : false };
    if (phase === 'race' || phase === 'countdown') { if (!k) st.phase = 'lobby'; }
    const key = JSON.stringify(st);
    if (force || p.lastState !== key) { p.lastState = key; sendTo(p.id, st); }
  }
}

// ---------- Ansichten (geteilter Bildschirm) --------------------------------
function setupViews() {
  const hud = $('hudLayer'); hud.innerHTML = '';
  views = karts.filter((k) => k.human).map((k) => {
    const cam = new THREE.PerspectiveCamera(70, 1, 0.5, 450);
    const el = document.createElement('div'); el.className = 'vhud shadowtxt';
    el.innerHTML = '<div class="lap"></div><div class="item empty"></div><div class="name"></div><div class="place"></div><div class="big"></div>';
    hud.append(el);
    return { k, cam, el, last: '' };
  });
  layoutViews();
}
function layoutViews() {
  const W = innerWidth, H = innerHeight, n = views.length;
  const hud = $('hudLayer');
  hud.querySelectorAll('.divider').forEach((d) => d.remove());
  const rects = n <= 1 ? [[0, 0, W, H]]
    : n === 2 ? [[0, 0, W / 2, H], [W / 2, 0, W / 2, H]]
    : [[0, 0, W / 2, H / 2], [W / 2, 0, W / 2, H / 2], [0, H / 2, W / 2, H / 2], [W / 2, H / 2, W / 2, H / 2]];
  views.forEach((v, i) => {
    const [x, y, w, h] = rects[i];
    v.rect = { x, y, w, h };
    v.cam.aspect = w / h; v.cam.updateProjectionMatrix();
    Object.assign(v.el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  });
  if (n >= 2) {
    const add = (s) => { const d = document.createElement('div'); d.className = 'divider'; Object.assign(d.style, s); hud.append(d); };
    add({ left: W / 2 - 3 + 'px', top: 0, width: '6px', height: H + 'px' });
    if (n >= 3) add({ left: 0, top: H / 2 - 3 + 'px', width: W + 'px', height: '6px' });
  }
  // Minikarte
  const mm = $('minimap');
  const size = n === 3 ? Math.min(W / 2, H / 2) * 0.9 : Math.min(W, H) * (n === 4 ? 0.22 : 0.26);
  mm.width = mm.height = size * Math.min(devicePixelRatio, 2);
  Object.assign(mm.style, { width: size + 'px', height: size + 'px' });
  if (n === 3) Object.assign(mm.style, { left: W * 0.75 - size / 2 + 'px', top: H * 0.75 - size / 2 + 'px' });
  else if (n === 4) Object.assign(mm.style, { left: W / 2 - size / 2 + 'px', top: H / 2 - size / 2 + 'px' });
  else Object.assign(mm.style, { left: W / 2 - size / 2 + 'px', top: H - size - 10 + 'px' });
  if (n === 2) Object.assign(mm.style, { top: '10px' });
}
addEventListener('resize', () => { renderer.setPixelRatio(pixelRatio()); renderer.setSize(innerWidth, innerHeight); layoutViews(); lobbyCam.aspect = innerWidth / innerHeight; lobbyCam.updateProjectionMatrix(); });

// Minikarte zeichnen
let mmBounds = null;
function drawMinimap() {
  const c = $('minimap'), g = c.getContext('2d');
  if (!mmBounds) {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of P) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
    mmBounds = { x0, x1, z0, z1 };
  }
  const { x0, x1, z0, z1 } = mmBounds, pad = 0.1 * c.width;
  const sc = (c.width - 2 * pad) / Math.max(x1 - x0, z1 - z0);
  const ox = (c.width - (x1 - x0) * sc) / 2, oz = (c.height - (z1 - z0) * sc) / 2;
  const X = (x) => ox + (x - x0) * sc, Z = (z) => oz + (z - z0) * sc;
  g.clearRect(0, 0, c.width, c.height);
  g.lineJoin = 'round';
  g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z)))); g.closePath();
  g.strokeStyle = 'rgba(27,27,58,.75)'; g.lineWidth = c.width * 0.07; g.stroke();
  g.strokeStyle = '#e8e8f0'; g.lineWidth = c.width * 0.035; g.stroke();
  g.fillStyle = '#111'; g.fillRect(X(P[0].x) - 3, Z(P[0].z) - c.width * 0.03, 6, c.width * 0.06);
  for (const k of [...karts].sort((a, b) => a.human - b.human)) {
    g.beginPath(); g.arc(X(k.pos.x), Z(k.pos.z), c.width * (k.human ? 0.04 : 0.028), 0, Math.PI * 2);
    g.fillStyle = CHARS[k.char].kart; g.fill();
    g.lineWidth = c.width * 0.012; g.strokeStyle = k.human ? '#fff' : '#1b1b3a'; g.stroke();
  }
}

// ---------- Hauptschleife -------------------------------------------------
const lobbyCam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 1, 1500);
let lobbyAngle = 0;
let last = performance.now();
let paused = false;

function step(dt) {
  phaseTime += dt;
  const msg = $('msg');
  if (phase === 'countdown') {
    const n = 3 - Math.floor(phaseTime);
    const prev = 3 - Math.floor(phaseTime - dt);
    if (n !== prev || phaseTime === dt) { if (n > 0) beep(440, 0.15); else beep(880, 0.4); }
    msg.textContent = n > 0 ? n : 'LOS!';
    if (phaseTime >= 3) setPhase('race');
  } else if (phase === 'race') {
    raceTime += dt;
    msg.textContent = phaseTime < 1 ? 'LOS!' : '';
    for (const k of karts) updateKart(k, dt);
    updateWorld(dt);
    rankKarts();
    pushStates();
    const humans = karts.filter((k) => k.human);
    const allDone = humans.length && humans.every((k) => k.finished);
    if (allDone && raceTime - firstHumanFinish > 2.5 || (firstHumanFinish !== null && raceTime - firstHumanFinish > 30)) showResults();
  } else if (phase === 'results') {
    if (phaseTime > 25) backToLobby();
  }
  if (phase === 'countdown') for (const k of karts) { locate(k); }
  for (const k of karts) updateModel(k, dt);
}

function showResults() {
  setPhase('results');
  $('msg').textContent = '';
  const rows = $('resultRows'); rows.innerHTML = '';
  [...karts].sort((a, b) => a.place - b.place).forEach((k) => {
    const r = document.createElement('div'); r.className = 'row';
    const p = document.createElement('span'); p.className = 'p'; p.textContent = k.place + '.';
    const e = document.createElement('span'); e.textContent = CHARS[k.char].emoji;
    const n = document.createElement('span'); n.textContent = k.name + (k.human ? '' : ' (CPU)');
    n.style.color = k.human ? '#fff' : '#aab';
    const t = document.createElement('span'); t.className = 't';
    t.textContent = k.finished ? fmtTime(k.finishTime) : '–';
    r.append(p, e, n, t); rows.append(r);
  });
  $('resultHint').textContent = '„Nochmal!“ auf dem Handy oder Enter drücken';
  $('results').style.display = 'flex';
}
function backToLobby() {
  clearRace(); views = []; $('hudLayer').innerHTML = '';
  $('results').style.display = 'none';
  $('lobby').style.display = 'flex';
  setPhase('lobby');
  renderLobby();
}
const fmtTime = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0')}`;

function updateHud() {
  for (const v of views) {
    const k = v.k;
    const big = phase === 'race' && k.finished ? `ZIEL! ${k.place}.` : '';
    const key = `${k.place}|${k.lap}|${k.item}|${big}`;
    if (key === v.last) continue;
    v.last = key;
    v.el.querySelector('.place').textContent = k.place + '.';
    v.el.querySelector('.lap').textContent = `Runde ${clamp(k.lap, 1, LAPS)}/${LAPS}`;
    v.el.querySelector('.name').textContent = `${CHARS[k.char].emoji} ${k.name}`;
    const it = v.el.querySelector('.item');
    it.textContent = k.item ? ITEMS[k.item].emoji : '';
    it.classList.toggle('empty', !k.item);
    v.el.querySelector('.big').textContent = big;
  }
}

function render(dt) {
  const W = innerWidth, H = innerHeight;
  if (phase === 'lobby' || !views.length) {
    lobbyAngle += dt * 0.08;
    lobbyCam.position.set(Math.cos(lobbyAngle) * 260 + 15, 140, Math.sin(lobbyAngle) * 260 - 70);
    lobbyCam.lookAt(15, 0, -70);
    renderer.setViewport(0, 0, W, H); renderer.setScissor(0, 0, W, H);
    renderer.render(scene, lobbyCam);
    $('minimap').style.display = 'none';
    return;
  }
  if (views.length === 3) { renderer.setScissor(W / 2, 0, W / 2, H / 2); renderer.setClearColor('#1b1b3a'); renderer.clear(); }
  for (const v of views) {
    const k = v.k;
    if (k.spin <= 0) v.k.camH += angDiff(k.camH, k.h) * (1 - Math.exp(-6 * dt));
    const f = new THREE.Vector3(Math.sin(k.camH), 0, Math.cos(k.camH));
    const want = k.pos.clone().addScaledVector(f, -7.5 - k.speed * 0.04); want.y = 3.6;
    if (!k.camPos) k.camPos = want.clone();
    k.camPos.lerp(want, 1 - Math.exp(-8 * dt));
    v.cam.position.copy(k.camPos);
    v.cam.fov = 70 + (k.boost > 0 ? 8 : 0);
    v.cam.updateProjectionMatrix();
    v.cam.lookAt(k.pos.x + f.x * 5, 1.5, k.pos.z + f.z * 5);
    const r = v.rect;
    const y = H - r.y - r.h; // WebGL zählt von unten
    renderer.setViewport(r.x, y, r.w, r.h); renderer.setScissor(r.x, y, r.w, r.h);
    renderer.render(scene, v.cam);
  }
  $('minimap').style.display = 'block';
  drawMinimap();
  updateHud();
}

function loop(now) {
  if (!params.has('noloop')) requestAnimationFrame(loop);
  const fps = phase === 'lobby' ? LOBBY_FPS : FPS;
  if (now - last < 1000 / fps - 2) return; // Bilder sparen = weniger Hitze
  const dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (paused) return;
  pollGamepads();
  // Physik in kleinen Schritten, damit 30 fps genauso fahren wie 60
  const n = Math.ceil(dt / (1 / 60));
  for (let i = 0; i < n; i++) step(dt / n);
  render(dt);
}

// Zum Testen von außen
window.fk = { cpuInput, players, get karts() { return karts; }, startRace, step, render, onMsg, setPaused: (p) => (paused = p), get phase() { return phase; } };

renderLobby();
setupQR();
connect();
requestAnimationFrame(loop);
