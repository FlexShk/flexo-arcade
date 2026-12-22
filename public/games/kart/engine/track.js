// Strecken-Engine: baut aus einer Strecken-Datendatei (tracks/*.js) die ganze Welt.
// - Höhenprofil, Breite und Neigung pro Kontrollpunkt
// - Gelände folgt der Strecke, Seen werden ausgehoben
// - Welt in Kacheln (TILE m) geteilt; pro Ansicht werden nur nahe Kacheln gezeichnet
// - Deko per Instancing: ein Zeichenaufruf pro Bauteil und Kachel
// - Abkürzungen als eigene Fahrlinien, Lücken mit Sprung, Bahnübergänge, Hindernisse
import * as THREE from 'three';
import { Path, SURF } from './path.js';
import { propGeometry, propInfo } from './props.js';
import { VC_MAT, VC_MAT_FLAT, bakeGroup, kit } from './bake.js';
import { buildAttractions } from './markt.js';

const TILE = 160;
const G_ROAD = 0.03;       // Fahrbahn liegt knapp über dem Gelände
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  let a = h >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

export class Track {
  constructor(data, { scene, eco = false }) {
    this.data = data; this.scene = scene; this.eco = eco;
    this.root = new THREE.Group(); this.root.name = 'track:' + data.id;
    scene.add(this.root);
    this.rand = rng(data.id);
    this.tiles = new Map();
    this.dynamic = [];          // Funktionen (time) für bewegte Deko, laufen in update() mit
    this.obstacles = [];
    this.crossings = [];
    this.own = [];               // eigene Geometrien/Materialien zum Aufräumen
    const t0 = performance.now();
    this.buildPaths();
    this.buildHash();
    this.buildTerrain();
    this.buildRoads();
    this.buildBarriers();
    this.buildRails();
    this.buildDeco();
    this.buildStart();
    this.buildItems();
    this.buildObstacles();
    this.attractions = buildAttractions(this);
    this.buildEnv();
    if (data.details) data.details(this);   // eigene Extras der Strecke (siehe tracks/README.md)
    this.finishTiles();
    this.buildTime = performance.now() - t0;
  }

  // ---------------------------------------------------------------- Fahrlinien
  buildPaths() {
    const d = this.data;
    const main = new Path(d.ctrl, { closed: true, width: d.road.width });
    main.terrain = true;
    this.main = main; this.LEN = main.LEN;
    this.paths = [main];
    // Zonen
    this.zones = d.zones.map((z, i) => ({ ...z, index: i, s0: main.ctrlIdx[z.from] * main.SEG }));
    this.zones.forEach((z, i) => {
      const nx = this.zones[(i + 1) % this.zones.length];
      z.len = ((nx.s0 - z.s0) + this.LEN) % this.LEN || this.LEN;
      main.mark(main.ZONE, z.s0, z.s0 + z.len, i);
      if (z.surface) main.mark(main.SURF, z.s0, z.s0 + z.len, SURF[z.surface]);
    });
    for (const sf of d.surfaces || []) { const s0 = this.at(sf.from), s1 = this.at(sf.to); main.mark(main.SURF, s0, s1 < s0 ? s1 + this.LEN : s1, SURF[sf.surface]); }
    for (const b of d.bumps || []) main.addBump(this.at(b.at), b.h ?? 0.25, b.len ?? 6);
    for (const b of d.bridges || []) { main.NOTERRAIN ||= new Uint8Array(main.N); main.mark(main.NOTERRAIN, this.at(b.from), this.at(b.to), 1); }   // Brücke: Gelände bleibt unten
    for (const r of d.ramps || []) this.addRamp(main, this.at(r.at), r.h, r.up ?? 14, r.down ?? 3);
    this.trestles = (d.trestle || []).map((tr) => this.addTrestle(main, tr));
    for (const b of d.bridges || []) { main.NOTERRAIN ||= new Uint8Array(main.N); main.mark(main.NOTERRAIN, this.at(b.from), this.at(b.to), 1); }   // Brücke: Gelände bleibt unten
    // Abkürzungen
    this.shortcuts = [];
    for (const sc of d.shortcuts || []) {
      const sFrom = this.at(sc.from), sTo = this.at(sc.to);
      const a = main.point(sFrom), b = main.point(sTo);
      const w = sc.width || 8;
      const ctrl = [[a.x, a.z, a.y, { w }], ...sc.via.map((v) => [v[0], v[1], v[2] ?? 0, { w: (v[3] && v[3].w) || w }]), [b.x, b.z, b.y, { w }]];
      const p = new Path(ctrl, { closed: false, width: w });
      p.sc = { ...sc, sFrom, sTo, span: ((sTo - sFrom) + this.LEN) % this.LEN };
      p.SURF.fill(SURF[sc.surface || 'asphalt']);
      p.terrain = sc.terrain !== false;
      // Lücken: [von, bis] als Anteil der Abkürzung oder { via: [a, b] } zwischen zwei Via-Punkten
      for (const g of sc.gaps || []) {
        if (g.via) p.mark(p.GAP, (p.ctrlIdx[g.via[0] + 1] + 1) * p.SEG, (p.ctrlIdx[g.via[1] + 1] - 1) * p.SEG, 1);
        else p.mark(p.GAP, g[0] * p.LEN, g[1] * p.LEN, 1);
      }
      for (const r of sc.ramps || []) this.addRamp(p, r.at * p.LEN, r.h, r.up ?? 12, r.down ?? 0.5);
      p.mark(p.ZONE, 0, p.LEN, main.ZONE[main.idxAt(sFrom)]);
      // Mündungen offen lassen
      const mouth = sc.mouth || 26;
      p.mark(p.WALL_L, 0, mouth, 0); p.mark(p.WALL_R, 0, mouth, 0);
      p.mark(p.WALL_L, p.LEN - mouth, p.LEN, 0); p.mark(p.WALL_R, p.LEN - mouth, p.LEN, 0);
      // Lücke in der Bande der Hauptstrecke, auf der Seite, wo die Abkürzung abzweigt
      const side = (pt, s) => { const o = { pos: pt, idx: main.idxAt(s) }; main.locate(o, 40); return o.lat > 0 ? main.WALL_R : main.WALL_L; };
      const v0 = new THREE.Vector3(sc.via[0][0], 0, sc.via[0][1]), v1 = new THREE.Vector3(sc.via.at(-1)[0], 0, sc.via.at(-1)[1]);
      main.mark(side(v0, sFrom), sFrom - 4, sFrom + (sc.gapLen || 40), 0);
      main.mark(side(v1, sTo), sTo - (sc.gapLen || 40), sTo + 4, 0);
      p.index = this.paths.length;
      this.paths.push(p); this.shortcuts.push(p);
    }
  }

  // Fahrbahn auf Stützen (Achterbahn): hebt die Strecke, das Gelände bleibt unten
  addTrestle(p, tr) {
    const i0 = Math.round(this.at(tr.from) / p.SEG), i1 = Math.round(this.at(tr.to) / p.SEG);
    for (let i = i0; i <= i1; i++) {
      const f = (i - i0) / (i1 - i0), n = Math.max(1, tr.h.findIndex((q) => q[0] >= f)), a = tr.h[n - 1], b = tr.h[n];
      p.Y[i] += lerp(a[1], b[1], smooth(a[0], b[0], f));
    }
    return { i0, i1 };
  }
  onTrestle(p, i) { return p === this.main && this.trestles.some((t) => i >= t.i0 && i <= t.i1); }

  addRamp(p, s, h, up, down) {
    const i0 = Math.round(p.normS(s - up) / p.SEG), n1 = Math.round(up / p.SEG), n2 = Math.max(1, Math.round(down / p.SEG));
    for (let d = 0; d <= n1 + n2; d++) {
      const v = d <= n1 ? smooth(0, 1, d / n1) * h : h * (1 - (d - n1) / n2);
      p.Y[p.wrap(i0 + d)] += v;
    }
  }

  // Position längs der Strecke: Zahl = Anteil der Runde, "zone:0.5" = Mitte der Zone
  at(v) {
    if (typeof v === 'number') return v * this.LEN;
    if (String(v)[0] === '#') {   // "#14+20" = 20 m nach Kontrollpunkt 14
      const mm = /^#(\d+)([+-]\d+(?:\.\d+)?)?$/.exec(v);
      return ((this.main.ctrlIdx[+mm[1]] * this.main.SEG + (+mm[2] || 0)) + this.LEN) % this.LEN;
    }
    const [id, f] = String(v).split(':');
    const z = this.zones.find((z) => z.id === id);
    if (!z) throw new Error('Unbekannte Zone: ' + id);
    return (z.s0 + (Number(f) || 0) * z.len) % this.LEN;
  }
  zoneAt(s) { return this.zones[this.main.ZONE[this.main.idxAt(s)]]; }
  point(s, lat = 0, out) { return this.main.point(s, lat, out); }

  // Strecke einer Abkürzung -> Fortschritt auf der Hauptstrecke
  mainS(pathIdx, ps) {
    if (!pathIdx) return ps;
    const p = this.paths[pathIdx];
    return (p.sc.sFrom + (ps / p.LEN) * p.sc.span) % this.LEN;
  }

  // ---------------------------------------------------------------- Raster der Fahrbahn-Punkte
  buildHash() {
    this.lines = [];             // Schienen (nicht befahrbar, formen aber das Gelände)
    for (const r of this.data.rails || []) {
      const p = new Path(r.points.map(([x, z, y]) => [x, z, y ?? 0]), { closed: false, width: r.width || 4.5, spacing: 2 });
      p.rail = r; p.terrain = true;
      p.NOTERRAIN = new Uint8Array(p.N);
      this.lines.push(p);
    }
    // Kreuzungen Schiene/Strecke finden und Höhen anpassen
    for (const line of this.lines) this.findCrossings(line);
    const H = new Map();
    const key = (cx, cz) => cx * 73856093 ^ cz * 19349663;
    const all = [...this.paths, ...this.lines];
    all.forEach((p, pi) => {
      for (let i = 0; i < p.N; i++) {
        const k = key(Math.floor(p.X[i] / 24), Math.floor(p.Z[i] / 24));
        let a = H.get(k); if (!a) H.set(k, (a = []));
        a.push(pi, i);
      }
    });
    this.hash = H; this.hashPaths = all; this.hashKey = key;
  }

  findCrossings(line) {
    const m = this.main;
    for (let j = 0; j < line.N - 1; j++) {
      // nur grob suchen, dann verfeinern
      const o = { pos: new THREE.Vector3(line.X[j], 0, line.Z[j]), idx: 0 };
      if (j === 0) m.locateGlobal(o); else { o.idx = line._mi ?? 0; m.locate(o, 60); if (Math.abs(o.lat) > 120) m.locateGlobal(o); }
      line._mi = o.idx;
      if (Math.abs(o.lat) < line.SEG * 0.8) {
        const s = o.ps, my = m.Y[o.idx];
        if (this.crossings.some((c) => c.line === line && Math.abs(c.lineS - j * line.SEG) < 30)) continue;
        const bridge = line.Y[j] - my > 4;
        const c = { line, lineS: j * line.SEG, s, bridge, angle: 0 };
        if (!bridge) {
          // Schiene auf Fahrbahnhöhe bringen
          const r = Math.round(40 / line.SEG);
          for (let d = -r; d <= r; d++) {
            const i = j + d; if (i < 0 || i >= line.N) continue;
            const t = smooth(r, r * 0.25, Math.abs(d));
            line.Y[i] = lerp(line.Y[i], my + 0.05, t);
          }
        } else {
          const r = Math.ceil((m.W[o.idx] / 2 + 9) / line.SEG);
          for (let d = -r; d <= r; d++) if (j + d >= 0 && j + d < line.N) line.NOTERRAIN[j + d] = 1;
        }
        this.crossings.push(c);
      }
    }
  }

  // Nächste Fahrbahn (je Linie der nächste Punkt) im Umkreis R
  nearby(x, z, R, out) {
    out.length = 0;
    const cr = Math.ceil(R / 24), cx = Math.floor(x / 24), cz = Math.floor(z / 24);
    const best = new Map();
    for (let a = -cr; a <= cr; a++) for (let b = -cr; b <= cr; b++) {
      const arr = this.hash.get(this.hashKey(cx + a, cz + b)); if (!arr) continue;
      for (let n = 0; n < arr.length; n += 2) {
        const pi = arr[n], i = arr[n + 1], p = this.hashPaths[pi];
        const d = (x - p.X[i]) ** 2 + (z - p.Z[i]) ** 2;
        const cur = best.get(pi);
        if (!cur || d < cur.d2) best.set(pi, { pi, i, d2: d });
      }
    }
    for (const v of best.values()) if (v.d2 < R * R) out.push(v);
    return out;
  }
  // Abstand zur nächsten Fahrbahnkante (alle Linien), für Deko-Freiraum
  clearance(x, z) {
    const near = this.nearby(x, z, 60, this._tmpNear || (this._tmpNear = []));
    let m = Infinity;
    for (const v of near) { const p = this.hashPaths[v.pi]; m = Math.min(m, Math.sqrt(v.d2) - p.W[v.i] / 2); }
    return m;
  }

  // ---------------------------------------------------------------- Gelände
  baseHeight(x, z) {
    const g = this.data.ground || {}, hl = g.hills || { amp: 0, scale: 300 };
    let h = g.height ? g.height(x, z) : 0;       // eigene Geländeform der Strecke (statt hills)
    if (hl.amp) {
      const s = hl.scale;
      h = hl.amp * (0.6 * Math.sin(x / s * 1.3 + 1.7) * Math.cos(z / s * 0.9 + 0.4) + 0.4 * Math.sin((x + z) / s * 2.1 + 0.3)) + (hl.base || 0);
    }
    for (const P of g.peaks || []) h += P.h * smooth(1, P.flat ?? 0, Math.hypot((x - P.x) / P.rx, (z - P.z) / P.rz));   // Berge
    for (const L of this.data.lakes || []) {
      const r = Math.sqrt(((x - L.x) / L.rx) ** 2 + ((z - L.z) / L.rz) ** 2);
      const w = smooth(1.3, 0.85, r);
      h = lerp(h, L.level - 0.6 - 3 * clamp(1 - r, 0, 1), w);
    }
    return h;
  }
  waterAt(x, z) {
    for (const L of this.data.lakes || []) {
      const r = ((x - L.x) / (L.rx * 1.25)) ** 2 + ((z - L.z) / (L.rz * 1.25)) ** 2;
      if (r < 1 && this.terrainY(x, z) < L.level) return L.level;
    }
    return -Infinity;
  }

  buildTerrain() {
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const p of [...this.paths, ...this.lines]) { x0 = Math.min(x0, p.box.x0); x1 = Math.max(x1, p.box.x1); z0 = Math.min(z0, p.box.z0); z1 = Math.max(z1, p.box.z1); }
    this.bounds = { x0, x1, z0, z1 };
    const M = this.data.ground?.margin ?? 260;
    const C = this.eco ? 10 : 8;
    // an Kachelraster ausrichten
    const gx0 = Math.floor((x0 - M) / TILE) * TILE, gz0 = Math.floor((z0 - M) / TILE) * TILE;
    const gx1 = Math.ceil((x1 + M) / TILE) * TILE, gz1 = Math.ceil((z1 + M) / TILE) * TILE;
    const nx = Math.round((gx1 - gx0) / C), nz = Math.round((gz1 - gz0) / C);
    const Hh = new Float32Array((nx + 1) * (nz + 1));
    const COL = new Float32Array((nx + 1) * (nz + 1) * 3);
    this.grid = { x0: gx0, z0: gz0, C, nx, nz, H: Hh };
    const near = [];
    const base = new THREE.Color(this.data.ground?.base || '#6cc24a');
    const c = new THREE.Color(), c2 = new THREE.Color();
    const zoneCols = this.zones.map((z) => ({ g: z.ground || {}, col: new THREE.Color(z.ground?.color || this.data.ground?.base || '#6cc24a'), pal: (z.ground?.fields || []).map((h) => new THREE.Color(h)) }));
    const sand = new THREE.Color('#ecd59c'), verge = new THREE.Color(this.data.ground?.verge || '#7dbb52');
    for (let iz = 0; iz <= nz; iz++) for (let ix = 0; ix <= nx; ix++) {
      const x = gx0 + ix * C, z = gz0 + iz * C;
      let h = this.baseHeight(x, z);
      this.nearby(x, z, 90, near);
      near.sort((a, b) => b.d2 - a.d2);     // weit -> nah, der nächste gewinnt
      let zoneId = -1, roadD = Infinity;
      for (const v of near) {
        const p = this.hashPaths[v.pi];
        if (!p.terrain || (p.NOTERRAIN && p.NOTERRAIN[v.i]) || p.GAP[v.i]) continue;
        const d = Math.sqrt(v.d2), half = p.W[v.i] / 2;
        const lat = (x - p.X[v.i]) * p.NX[v.i] + (z - p.Z[v.i]) * p.NZ[v.i];
        const yr = p.YT[v.i] + clamp(lat, -half, half) * p.BANK[v.i] - 0.12;
        const t = smooth(half + 4.5, half + 42, d);
        h = lerp(yr, h, t);
        if (p === this.main) { zoneId = this.main.ZONE[v.i]; roadD = d - half; }
      }
      if (zoneId < 0) { this.nearby(x, z, 260, near); const m = near.find((v) => v.pi === 0); if (m) zoneId = this.main.ZONE[m.i]; }
      Hh[iz * (nx + 1) + ix] = h;
      // Farbe
      const zc = zoneId >= 0 ? zoneCols[zoneId] : null;
      c.copy(zc ? zc.col : base);
      const n = Math.sin(x * 0.11 + z * 0.07) * Math.cos(z * 0.13 - x * 0.05);
      if (zc && zc.g.pattern === 'fields' && zc.pal.length && roadD > 9) {
        const ang = zc.g.angle || 0.4, ca = Math.cos(ang), sa = Math.sin(ang);
        const u = Math.floor((x * ca + z * sa) / (zc.g.stripe || 46)), v = Math.floor((-x * sa + z * ca) / 90);
        c.copy(zc.pal[Math.abs((u * 7 + v * 3) % zc.pal.length)]);
      } else if (zc && zc.g.pattern === 'plaza' && roadD < 40) {
        c.set(zc.g.plaza || '#cfd2da');
      }
      c.offsetHSL(0, 0, n * 0.035);
      if (roadD < 7) c.lerp(verge, 0.5);
      for (const L of this.data.lakes || []) {
        const r = Math.sqrt(((x - L.x) / L.rx) ** 2 + ((z - L.z) / L.rz) ** 2);
        if (r < 1.32 && h < L.level + 1.6) c.lerp(sand, smooth(1.32, 1.12, r));
      }
      COL.set([c.r, c.g, c.b], (iz * (nx + 1) + ix) * 3);
    }
    // in Kacheln aufteilen
    const per = TILE / C;
    for (let tz = 0; tz < nz / per; tz++) for (let tx = 0; tx < nx / per; tx++) {
      const pos = [], col = [], idx = [];
      for (let a = 0; a <= per; a++) for (let b = 0; b <= per; b++) {
        const ix = tx * per + b, iz = tz * per + a, gi = iz * (nx + 1) + ix;
        pos.push(gx0 + ix * C, Hh[gi], gz0 + iz * C);
        col.push(COL[gi * 3], COL[gi * 3 + 1], COL[gi * 3 + 2]);
      }
      for (let a = 0; a < per; a++) for (let b = 0; b < per; b++) {
        const i = a * (per + 1) + b;
        idx.push(i, i + per + 1, i + 1, i + 1, i + per + 1, i + per + 2);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setIndex(idx); geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, VC_MAT); mesh.name = 'terrain';
      this.tileAt(gx0 + (tx + 0.5) * TILE, gz0 + (tz + 0.5) * TILE).group.add(mesh);
      this.own.push(geo);
    }
    // Wasser
    for (const L of this.data.lakes || []) {
      const geo = new THREE.CircleGeometry(1, 48); geo.rotateX(-Math.PI / 2); geo.scale(L.rx * 1.3, 1, L.rz * 1.3);
      const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: L.color || '#3fa9f5', emissive: '#0b4f8a', emissiveIntensity: 0.25 }));
      m.position.set(L.x, L.level, L.z);
      this.root.add(m); this.own.push(geo, m.material);
      this.water = m;
    }
  }
  terrainY(x, z) {
    const g = this.grid;
    const fx = (x - g.x0) / g.C, fz = (z - g.z0) / g.C;
    if (fx < 0 || fz < 0 || fx >= g.nx || fz >= g.nz) return this.baseHeight(x, z);
    const ix = Math.floor(fx), iz = Math.floor(fz), u = fx - ix, v = fz - iz, W = g.nx + 1;
    const a = g.H[iz * W + ix], b = g.H[iz * W + ix + 1], c = g.H[(iz + 1) * W + ix], d = g.H[(iz + 1) * W + ix + 1];
    return lerp(lerp(a, b, u), lerp(c, d, u), v);
  }

  // ---------------------------------------------------------------- Kacheln
  tileAt(x, z) {
    const tx = Math.floor(x / TILE), tz = Math.floor(z / TILE), k = tx + ',' + tz;
    let t = this.tiles.get(k);
    if (!t) {
      t = { key: k, group: new THREE.Group(), cx: (tx + 0.5) * TILE, cz: (tz + 0.5) * TILE, cy: 0, pos: [], col: [], inst: new Map(), kinds: [] };
      this.root.add(t.group); this.tiles.set(k, t);
    }
    return t;
  }
  // Ein Deko-Exemplar vormerken
  place(kind, x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, color = null) {
    const t = this.tileAt(x, z);
    let list = t.inst.get(kind); if (!list) t.inst.set(kind, (list = []));
    list.push(x, y, z, ry, sx, sy, sz, color);
  }

  finishTiles() {
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
    this.instanceCount = 0;
    for (const t of this.tiles.values()) {
      if (t.pos.length) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(t.pos, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(t.col, 3));
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, VC_MAT); m.name = 'road';
        t.group.add(m); this.own.push(geo);
      }
      for (const [kind, L] of t.inst) {
        const info = propInfo(kind), n = L.length / 8;
        const mesh = new THREE.InstancedMesh(propGeometry(kind), info.flat ? VC_MAT_FLAT : VC_MAT, n);
        for (let i = 0; i < n; i++) {
          const o = i * 8;
          m4.compose(v.set(L[o], L[o + 1], L[o + 2]), q.setFromEuler(e.set(0, L[o + 3], 0)), s.set(L[o + 4], L[o + 5], L[o + 6]));
          mesh.setMatrixAt(i, m4);
          if (info.tint || L[o + 7]) mesh.setColorAt(i, c.set(L[o + 7] || '#ffffff'));
        }
        mesh.computeBoundingSphere();
        mesh.name = kind;
        t.group.add(mesh);
        t.kinds.push({ mesh, far: info.far });
        this.instanceCount += n;
      }
      t.inst = null; t.pos = null; t.col = null;
      // Mittelpunkt/Radius aus dem Inhalt
      const box = new THREE.Box3().setFromObject(t.group);
      const sph = box.getBoundingSphere(new THREE.Sphere());
      t.cx = sph.center.x; t.cy = sph.center.y; t.cz = sph.center.z; t.r = sph.radius;
    }
  }

  // ---------------------------------------------------------------- Fahrbahn
  ribbon(p, lat0, lat1, yoff, colorAt) {
    const c = new THREE.Color();
    const n = p.closed ? p.N : p.N - 1;
    const L0 = typeof lat0 === 'function' ? lat0 : () => lat0, L1 = typeof lat1 === 'function' ? lat1 : () => lat1;
    for (let i = 0; i < n; i++) {
      const j = p.wrap(i + 1);
      if (p.GAP[i] && p.GAP[j]) continue;
      const col = colorAt(i);
      if (col === null) continue;
      c.set(col);
      const a0 = L0(i), a1 = L1(i), b0 = L0(j), b1 = L1(j);
      const P = (k, lat) => [p.X[k] + p.NX[k] * lat, p.Y[k] + lat * p.BANK[k] + yoff, p.Z[k] + p.NZ[k] * lat];
      const A = P(i, a0), B = P(i, a1), C2 = P(j, b0), D = P(j, b1);
      const t = this.tileAt((A[0] + D[0]) / 2, (A[2] + D[2]) / 2);
      if (a1 >= a0) t.pos.push(...A, ...B, ...C2, ...B, ...D, ...C2);   // Dreiecke zeigen nach oben
      else t.pos.push(...A, ...C2, ...B, ...B, ...C2, ...D);
      for (let k = 0; k < 6; k++) t.col.push(c.r, c.g, c.b);
    }
  }

  buildRoads() {
    const d = this.data, def = d.road;
    for (const p of this.paths) {
      const style = (i) => ({ ...def, ...(this.zones[p.ZONE[i]].road || {}), ...((p.sc && p.sc.road) || {}) });
      const half = (i) => p.W[i] / 2;
      // Fahrbahn
      this.ribbon(p, (i) => -half(i), half, G_ROAD, (i) => {
        const st = style(i), sf = p.SURF[i], alt = Math.floor(i / 4) % 2;
        if (sf === SURF.sand) return alt ? '#ead39c' : '#e2c98e';
        if (sf === SURF.wood) return i % 2 ? '#b07a42' : '#9a6634';
        if (sf === SURF.grass) return alt ? '#b9a062' : '#ad9456';
        if (sf === SURF.path) return (i % 3) ? '#d8d2c4' : '#c9c2b2';
        return alt ? st.color : (st.color2 || st.color);
      });
      // Mittellinie
      this.ribbon(p, -0.2, 0.2, G_ROAD + 0.02, (i) => {
        const st = style(i); if (p.SURF[i] !== SURF.asphalt) return null;
        if (st.line === 'solid') return st.lineColor || '#fff';
        if (st.line === 'dashed') return Math.floor(i / 3) % 2 ? (st.lineColor || '#fff') : null;
        return null;
      });
      // Randlinien
      for (const sg of [-1, 1]) this.ribbon(p, (i) => sg * (half(i) - 0.7), (i) => sg * (half(i) - 0.4), G_ROAD + 0.02, (i) => (style(i).edge && p.SURF[i] === SURF.asphalt ? style(i).edge : null));
      // Randsteine
      for (const sg of [-1, 1]) this.ribbon(p, (i) => sg * half(i), (i) => sg * (half(i) + 1.3), G_ROAD + 0.04, (i) => {
        const st = style(i); if (!st.curb || p.SURF[i] === SURF.wood) return p.SURF[i] === SURF.wood ? '#8a5a2c' : null;
        return Math.floor(i / 2) % 2 ? st.curb[0] : st.curb[1];
      });
      // Seitenwände unter Stegen und Rampen (damit sie nicht in der Luft schweben)
      for (let i = 0; i < p.N; i += p.terrain ? 3 : 4) {
        if (p.GAP[i] || (p.terrain && p.Y[i] - p.YT[i] < 0.5) || this.onTrestle(p, i)) continue;
        for (const sg of [-1, 1]) {
          const x = p.X[i] + p.NX[i] * sg * (half(i) - 0.3), z = p.Z[i] + p.NZ[i] * sg * (half(i) - 0.3);
          const ground = Math.min(this.terrainY(x, z), p.Y[i] - 0.5);
          const h = p.Y[i] - ground;
          if (h > 0.3) this.place('post', x, ground, z, 0, 1, h, 1);
        }
      }
      // Rampen/Schanzen: Seitenwand aus Holz bis zum Boden
      if (p.terrain) {
        for (const sg of [-1, 1]) this.wall(p, sg);
      }
    }
  }

  // Seitenwand unter erhöhten Stellen (Schanze), damit man nicht unter die Fahrbahn sieht
  wall(p, sg) {
    const c = new THREE.Color('#8a5a2c');
    for (let i = 0; i < p.N; i++) {
      const j = p.wrap(i + 1);
      if (p.Y[i] - p.YT[i] < 0.08 && p.Y[j] - p.YT[j] < 0.08 || this.onTrestle(p, i)) continue;
      const P = (k, top) => {
        const lat = sg * p.W[k] / 2;
        return [p.X[k] + p.NX[k] * lat, top ? p.Y[k] + lat * p.BANK[k] + G_ROAD : p.YT[k] + lat * p.BANK[k] - 0.3, p.Z[k] + p.NZ[k] * lat];
      };
      const A = P(i, true), B = P(i, false), C2 = P(j, true), D = P(j, false);
      const t = this.tileAt(A[0], A[2]);
      t.pos.push(...A, ...B, ...C2, ...B, ...D, ...C2, ...A, ...C2, ...B, ...B, ...C2, ...D);
      for (let k = 0; k < 12; k++) t.col.push(c.r, c.g, c.b);
    }
  }

  // ---------------------------------------------------------------- Banden
  buildBarriers() {
    const SEGK = { hedge: 4, fence: 4, guardrail: 4, railing: 4, picket: 4, gardenWall: 4 };
    const PTK = { tires: 2, bollard: 6, hayBale: 4.5 };
    for (const p of this.paths) {
      for (const sg of [-1, 1]) {
        const wall = sg > 0 ? p.WALL_R : p.WALL_L;
        let i = 0, n = p.closed ? p.N : p.N - 1, count = 0;
        while (i < n) {
          const z = this.zones[p.ZONE[i]];
          let kind = (p.sc && p.sc.barrier) || z.barrier || this.data.barrier || 'tires';
          if (Array.isArray(kind)) kind = kind[Math.floor((i * p.SEG) / 34 + (sg > 0 ? 1 : 0)) % kind.length];   // wechselt alle 34 m
          const step = Math.max(1, Math.round((SEGK[kind] || PTK[kind] || 3) / p.SEG));
          if (!wall[i] || p.GAP[i] || kind === 'none') { i += step; continue; }
          const lat = sg * (p.W[i] / 2 + 3.4);
          const x = p.X[i] + p.NX[i] * lat, zz = p.Z[i] + p.NZ[i] * lat;
          const y = p.terrain && !(p.NOTERRAIN && p.NOTERRAIN[i]) ? this.terrainY(x, zz) : p.Y[i] + lat * p.BANK[i];
          if (SEGK[kind]) {
            const j = p.wrap(i + step);
            const xj = p.X[j] + p.NX[j] * lat, zj = p.Z[j] + p.NZ[j] * lat;
            const len = Math.hypot(xj - x, zj - zz);
            this.place(kind, (x + xj) / 2, y, (zz + zj) / 2, Math.atan2(-(zj - zz), xj - x), len / 4, 1, 1);
          } else {
            const palette = this.data.tirePalette || ['#ff4f8b', '#ffd23f', '#2e86ff', '#3ccf4e'];
            this.place(kind, x, y, zz, kind === 'hayBale' ? p.heading(i) + Math.PI / 2 : 0, 1, 1, 1, kind === 'tires' || kind === 'bollard' ? palette[(count + (sg > 0 ? 0 : 2)) % palette.length] : null);
          }
          count++; i += step;
        }
      }
    }
  }

  // ---------------------------------------------------------------- Schienen, Züge, Schranken
  buildRails() {
    for (const line of this.lines) {
      const r = line.rail;
      // Schotterbett und zwei Schienen
      this.ribbon(line, -2.2, 2.2, 0.12, (i) => (i % 2 ? '#9c958a' : '#a69f94'));
      for (const sg of [-1, 1]) this.ribbon(line, sg * 0.75 - 0.08, sg * 0.75 + 0.08, 0.42, () => '#c9ced8');
      for (let i = 0; i < line.N; i++) {
        this.place('sleeper', line.X[i], line.Y[i] + 0.12, line.Z[i], line.heading(i));
        if (i % 30 === 15 && r.kind === 'train') {
          for (const sg of [-1, 1]) this.place('pole', line.X[i] + line.NX[i] * sg * 3.4, this.terrainY(line.X[i], line.Z[i]), line.Z[i] + line.NZ[i] * sg * 3.4, line.heading(i));
        }
      }
      if (r.kind === 'tram' && r.terminus !== false) {
        const e = line.N - 1;
        this.place('tramStop', line.X[e] + line.NX[e] * 4.5, this.terrainY(line.X[e], line.Z[e]), line.Z[e] + line.NZ[e] * 4.5, line.heading(e) - Math.PI / 2);
      }
      // Fahrzeuge
      const cars = [];
      const nCars = r.cars || (r.kind === 'tram' ? 2 : 4);
      for (let t = 0; t < (r.kind === 'tram' ? 1 : 2); t++) {
        const meshes = [];
        for (let k = 0; k < nCars; k++) {
          const geo = this.vehicleGeo(r.kind, k, r.colors);
          const m = new THREE.Mesh(geo, VC_MAT); this.root.add(m); meshes.push(m);
        }
        cars.push({ meshes, dir: t === 0 ? 1 : -1, phase: t * 0.5 });
      }
      line.trains = cars;
      line.carLen = r.kind === 'tram' ? 13 : 15;
      line.speed = r.speed || (r.kind === 'tram' ? 13 : 34);
      line.pause = r.pause ?? 4;
    }
    // Übergänge
    for (const c of this.crossings) {
      const m = this.main, i = m.idxAt(c.s), half = m.W[i] / 2;
      if (c.bridge) {
        // Eisenbahnbrücke über die Strecke
        const L = c.line, j = Math.round(c.lineS / L.SEG);
        const g = new THREE.Group(), k = kit(g);
        const span = (half + 9) * 2, y = L.Y[j];
        k.box(5.5, 1.1, span + 4, '#b8bcc6', 0, -0.4, 0);
        k.box(0.3, 1.2, span + 4, '#8a8f99', -2.7, 0.6, 0); k.box(0.3, 1.2, span + 4, '#8a8f99', 2.7, 0.6, 0);
        for (const sg of [-1, 1]) {
          const ground = this.terrainY(L.X[j] + L.TX[j] * sg * span / 2, L.Z[j] + L.TZ[j] * sg * span / 2);
          const top = y - 0.4, bot = ground - 1;
          k.box(7, top - bot, 3, '#c8b8a0', 0, (top + bot) / 2 - y, sg * (span / 2 + 1));
        }
        const geo = bakeGroup(g);
        const mesh = new THREE.Mesh(geo, VC_MAT);
        mesh.position.set(L.X[j], y, L.Z[j]); mesh.rotation.y = L.heading(j);
        this.root.add(mesh); this.own.push(geo);
        continue;
      }
      // Bahnübergang: Andreaskreuze, Schranken (nur Zug), Blinklichter
      const before = c.s - 8, after = c.s + 8;
      c.sBefore = before; c.sAfter = after;
      c.arms = [];
      for (const [s, sg] of [[before, 1], [before, -1], [after, 1], [after, -1]]) {
        const p = m.point(s, sg * (half + 2.2)), j = m.idxAt(s);
        const h = m.heading(j);
        this.place('crossSign', p.x - m.TX[j] * 1.5, this.terrainY(p.x, p.z), p.z - m.TZ[j] * 1.5, s < c.s ? h + Math.PI : h);
        if (c.line.rail.kind === 'train') {
          const g = new THREE.Group(), k = kit(g);
          const len = half + 1.6;
          for (let n = 0; n < 6; n++) k.box(len / 6, 0.32, 0.18, n % 2 ? '#ffffff' : '#e8202a', -(n + 0.5) * len / 6, 0, 0);
          const geo = bakeGroup(g);
          const arm = new THREE.Mesh(geo, VC_MAT);
          const pivot = new THREE.Group();
          pivot.position.set(p.x, this.terrainY(p.x, p.z) + 1.15, p.z);
          pivot.rotation.y = h + (sg > 0 ? Math.PI : 0);   // Arm reicht über die eigene Fahrbahnhälfte
          pivot.add(arm);
          const post = new THREE.Mesh(propGeometry('bollard'), VC_MAT); post.scale.set(1.2, 1.3, 1.2); post.position.y = -1.15; pivot.add(post);
          this.root.add(pivot); this.own.push(geo);
          c.arms.push(arm);
        }
      }
      // Blinklichter (ein Material für alle -> billig umzuschalten)
      c.lightMat = new THREE.MeshBasicMaterial({ color: '#552222' });
      this.own.push(c.lightMat);
      for (const sg of [-1, 1]) {
        const p = m.point(before - 1.5, sg * (half + 2.2));
        const l = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), c.lightMat);
        l.position.set(p.x, this.terrainY(p.x, p.z) + 2.25, p.z);
        this.root.add(l); this.own.push(l.geometry);
      }
      c.closed = false; c.occupied = false; c.armAngle = 0;
    }
  }

  vehicleGeo(kind, k, colors) {
    const g = new THREE.Group(), b = kit(g);
    if (kind === 'tram') {
      const col = (colors && colors[k % colors.length]) || (k % 2 ? '#ffffff' : '#e8202a');
      b.box(2.6, 3.1, 12.5, col, 0, 1.9, 0); b.box(2.65, 1.1, 12.2, '#9bd4ff', 0, 2.5, 0);
      b.box(2.7, 0.3, 12.6, '#1b1b3a', 0, 0.45, 0); b.box(0.12, 1.4, 0.1, '#333', 0, 4.0, 0); b.box(1.6, 0.1, 0.4, '#333', 0, 4.7, 0);
      if (k === 0) b.box(2.4, 1.1, 0.2, '#ffd23f', 0, 2.6, 6.3);
    } else {
      const pal = colors || ['#e8202a', '#2e86ff', '#ffd23f', '#3ccf4e', '#ff4f8b'];
      if (k === 0) {
        b.box(2.9, 3.4, 14, pal[0], 0, 2.3, 0); b.box(2.95, 1.0, 1.5, '#9bd4ff', 0, 3.0, 6.3);
        b.box(2.6, 0.9, 0.4, '#ffd23f', 0, 1.6, 7.05); b.box(0.15, 1.5, 0.15, '#333', 0, 4.6, 4);
      } else {
        b.box(2.9, 3.4, 14, pal[k % pal.length], 0, 2.3, 0);
        for (let w = 0; w < 5; w++) b.box(2.95, 1, 1.6, '#9bd4ff', 0, 2.8, -5.2 + w * 2.6);
      }
      b.box(2.4, 0.6, 13, '#2c2c3a', 0, 0.55, 0);
    }
    return bakeGroup(g);
  }

  // ---------------------------------------------------------------- Deko
  buildDeco() {
    const R = this.rand;
    const pick = (kinds) => {
      if (typeof kinds === 'string') return kinds;
      if (Array.isArray(kinds)) return kinds[Math.floor(R() * kinds.length)];
      let tot = 0; for (const v of Object.values(kinds)) tot += v;
      let x = R() * tot; for (const [k, v] of Object.entries(kinds)) { x -= v; if (x <= 0) return k; }
      return Object.keys(kinds)[0];
    };
    const val = (v, dflt) => (v === undefined ? dflt : Array.isArray(v) ? v[0] + R() * (v[1] - v[0]) : v);
    const tintOf = (rule) => (rule.tint ? (Array.isArray(rule.tint) ? rule.tint[Math.floor(R() * rule.tint.length)] : rule.tint) : null);
    const m = this.main;
    const putAt = (kind, s, lat, rule, extra = {}) => {
      const pt = m.point(s, lat), i = m.idxAt(s);
      const info = propInfo(kind);
      const clear = this.clearance(pt.x, pt.z);
      if (clear < (rule.clear ?? Math.max(3.6, info.r + 2.4))) return false;
      const ty = this.terrainY(pt.x, pt.z), water = this.waterAt(pt.x, pt.z);
      const inWater = water > -Infinity;
      if (rule.water ? !inWater : inWater) return false;
      const y = (rule.water ? water : ty) + (rule.y || 0);
      let ry;
      const face = Math.atan2(-Math.sign(lat) * m.NX[i], -Math.sign(lat) * m.NZ[i]);
      if (rule.rot === 'random' || rule.rot === undefined && !rule.face) ry = R() * Math.PI * 2;
      else if (rule.rot === 'along') ry = m.heading(i) + Math.PI / 2;
      else if (typeof rule.rot === 'number') ry = face + rule.rot;
      else ry = face + (R() - 0.5) * (rule.wobble ?? 0.15);
      const sc = val(rule.scale, 1);
      const sy = sc * val(rule.stretch, 1);
      this.place(kind, pt.x, y, pt.z, extra.ry ?? ry, sc, sy, sc, extra.tint ?? tintOf(rule));
      return true;
    };
    this.putAt = putAt;

    for (const z of this.zones) {
      for (const rule of z.deco || []) {
        const f0 = rule.from ?? 0, f1 = rule.to ?? 1;
        const s0 = z.s0 + f0 * z.len, s1 = z.s0 + f1 * z.len, span = s1 - s0;
        const sides = rule.side === 'left' ? [-1] : rule.side === 'right' ? [1] : [-1, 1];
        const halfAt = (s) => m.W[m.idxAt(s)] / 2;
        if (rule.rule === 'row') {
          for (const sg of sides) for (let s = s0 + (rule.offset || 0); s < s1; s += rule.every) {
            const ss = s + (R() - 0.5) * (rule.jitter || 0);
            putAt(pick(rule.kind), ss, sg * (halfAt(ss) + val(rule.lat, 20)), { face: true, ...rule });
          }
        } else if (rule.rule === 'scatter') {
          const n = Math.round(((rule.per100 || 5) * span) / 100 * (this.eco ? 0.6 : 1));
          for (let k = 0; k < n; k++) {
            const sg = sides[Math.floor(R() * sides.length)], s = s0 + R() * span;
            putAt(pick(rule.kind), s, sg * (halfAt(s) + val(rule.lat, [12, 90])), rule);
          }
        } else if (rule.rule === 'field') {
          const sp = rule.spacing || 4, [a, b] = rule.lat;
          for (const sg of sides) for (let s = s0; s < s1; s += sp) for (let l = a; l < b; l += sp) {
            if (this.eco && R() < 0.4) continue;
            const ss = s + (R() - 0.5) * sp * 0.5;
            putAt(pick(rule.kind), ss, sg * (halfAt(ss) + l + (R() - 0.5) * sp * 0.5), { rot: 'random', ...rule });
          }
        } else if (rule.rule === 'gardens') {
          this.gardens(z, s0, s1, sides, rule);
        } else if (rule.rule === 'set') {
          for (const it of rule.items) {
            const s = it.at !== undefined ? this.at(it.at) : z.s0 + (it.f ?? 0.5) * z.len;
            putAt(it.kind, s, it.lat, { face: true, clear: 2.5, ...it }, { ry: it.ry, tint: it.tint });
          }
        }
      }
    }
    // frei platzierte Dinge mit Weltkoordinaten
    for (const it of this.data.landmarks || []) {
      const y = it.water ? this.waterAt(it.x, it.z) : this.terrainY(it.x, it.z);
      this.place(it.kind, it.x, (Number.isFinite(y) ? y : 0) + (it.y || 0), it.z, it.ry || 0, it.scale || 1, (it.scale || 1) * (it.stretch || 1), it.scale || 1, it.tint || null);
    }
    // Abkürzungs-Extras (z.B. Gartenlaube in der Mitte)
    for (const p of this.shortcuts) {
      for (const it of p.sc.props || []) {
        const pt = p.point(it.f * p.LEN, it.lat || 0), i = p.idxAt(it.f * p.LEN);
        this.place(it.kind, pt.x, p.terrain ? this.terrainY(pt.x, pt.z) : pt.y, pt.z, p.heading(i) + (it.ry || 0), it.scale || 1);
      }
    }
  }

  // Vorgärten: Haus, Zaun, Briefkasten, Gartenzwerg, Blumen, Bäume, Spielzeug
  gardens(z, s0, s1, sides, rule) {
    const R = this.rand, m = this.main;
    const every = rule.every || 34;
    const tints = rule.tint || ['#fff2d6', '#ffe0e8', '#e0f0ff', '#e8ffe0', '#fff8b8', '#ffe4c4'];
    for (const sg of sides) for (let s = s0 + every / 2; s < s1 - 6; s += every) {
      const i = m.idxAt(s), half = m.W[i] / 2;
      const hs = s + (R() - 0.5) * 6;
      const tint = tints[Math.floor(R() * tints.length)];
      if (!this.putAt(R() < 0.75 ? 'house' : 'houseFlat', hs, sg * (half + 24 + R() * 4), { face: true, clear: 12, wobble: 0.1 }, { tint })) continue;
      // Gartenzaun mit Lücke fürs Gartentor
      const fl = sg * (half + 6.5);
      for (const ds of [-12, -8, 4, 8]) this.putAt('picket', s + ds, fl, { rot: 'along', clear: 4.2 });
      this.putAt('mailbox', s - 2.5, sg * (half + 6), { face: true, clear: 4 }, { tint: ['#ffd23f', '#2e86ff', '#ff4f8b', '#3ccf4e'][Math.floor(R() * 4)] });
      if (R() < 0.55) this.putAt('gnome', s + (R() - 0.5) * 14, sg * (half + 9 + R() * 6), { face: true, clear: 5 });
      this.putAt('flowers', s + (R() - 0.5) * 16, sg * (half + 8 + R() * 4), { clear: 5 });
      this.putAt(['treeFruit', 'treeBloom', 'tree2', 'bush'][Math.floor(R() * 4)], s + (R() < 0.5 ? -1 : 1) * (11 + R() * 4), sg * (half + 15 + R() * 10), { clear: 8 }, { tint: '#62c26a' });
      const extra = R();
      if (extra < 0.18) this.putAt('trampoline', s + 9, sg * (half + 13), { clear: 8 });
      else if (extra < 0.32) this.putAt('sandbox', s + 9, sg * (half + 12), { clear: 7 });
      else if (extra < 0.45) this.putAt('shed', s + 12, sg * (half + 30), { face: true, clear: 10 }, { tint });
      else if (extra < 0.55) this.putAt('grill', s - 9, sg * (half + 14), { clear: 8 });
      if (R() < 0.3) this.putAt('poplar', s + every / 2, sg * (half + 36), { clear: 10 });
    }
  }

  // ---------------------------------------------------------------- Start/Ziel
  buildStart() {
    const m = this.main, d = this.data;
    const half = m.W[0] / 2;
    const checker = canvasTex(256, 64, (g) => { for (let x = 0; x < 16; x++) for (let y = 0; y < 4; y++) { g.fillStyle = (x + y) % 2 ? '#111' : '#fff'; g.fillRect(x * 16, y * 16, 16, 16); } });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(m.W[0], 3), new THREE.MeshLambertMaterial({ map: checker }));
    line.rotation.x = -Math.PI / 2;
    const lg = new THREE.Group(); lg.add(line);
    lg.position.set(m.X[0], m.Y[0] + G_ROAD + 0.05, m.Z[0]); lg.rotation.y = m.heading(0);
    this.root.add(lg); this.own.push(line.geometry, line.material, checker);
    const gate = new THREE.Group(), k = kit(gate);
    const bw = 2 * (half + 4);
    for (const sg of [-1, 1]) k.cyl(0.5, 0.5, 9, '#ffd23f', sg * (half + 4), 4.5, 0, 10);
    k.box(bw, 2.4, 0.4, '#ff4f8b', 0, 8.5, 0);
    const geo = bakeGroup(gate);
    const gm = new THREE.Mesh(geo, VC_MAT);
    const tex = canvasTex(1024, 128, (g, w, h) => {
      g.fillStyle = '#ff4f8b'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffd23f'; g.font = 'bold 84px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(d.start?.banner || '★ FLEXOKART ★', w / 2, h / 2 + 4);
    });
    const bm = new THREE.MeshBasicMaterial({ map: tex });
    const g2 = new THREE.Group(); g2.add(gm);
    for (const sg of [-1, 1]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.4, 2.2), bm); pl.position.set(0, 8.5, sg * 0.21); if (sg < 0) pl.rotation.y = Math.PI; g2.add(pl); this.own.push(pl.geometry); }
    g2.position.set(m.X[0], m.Y[0], m.Z[0]); g2.rotation.y = m.heading(0);
    this.root.add(g2); this.own.push(geo, bm, tex);
  }

  // ---------------------------------------------------------------- Item-Boxen und Turbo-Felder
  buildItems() {
    const m = this.main, d = this.data;
    const boxTex = canvasTex(128, 128, (g, w, h) => {
      const grd = g.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, '#ff4f8b'); grd.addColorStop(0.5, '#ffd23f'); grd.addColorStop(1, '#2e86ff');
      g.fillStyle = grd; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(10, 10, w - 20, h - 20);
      g.fillStyle = '#ff4f8b'; g.font = 'bold 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('?', w / 2, h / 2 + 6);
    });
    this.itemBoxes = [];
    for (const at of d.items || []) {
      const s = this.at(at), i = m.idxAt(s), half = m.W[i] / 2;
      for (const f of [-0.68, -0.23, 0.23, 0.68]) {
        const pos = m.point(s, f * half);
        this.itemBoxes.push({ pos, cooldown: 0, phase: pos.x * 0.37 });
      }
    }
    const geo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
    const mat = new THREE.MeshLambertMaterial({ map: boxTex, transparent: true, opacity: 0.9, emissive: '#ffffff', emissiveIntensity: 0.15 });
    this.boxMesh = new THREE.InstancedMesh(geo, mat, Math.max(1, this.itemBoxes.length));
    this.boxMesh.count = this.itemBoxes.length;
    this.boxMesh.frustumCulled = false;
    this.root.add(this.boxMesh); this.own.push(geo, mat, boxTex);
    this.updateItemBoxes(0);

    const padTex = canvasTex(64, 128, (g, w) => {
      g.fillStyle = '#ff9f1a'; g.fillRect(0, 0, w, 128);
      g.fillStyle = '#fff3b0';
      for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(8, 88 - k * 36); g.lineTo(32, 112 - k * 36); g.lineTo(56, 88 - k * 36); g.lineTo(56, 76 - k * 36); g.lineTo(32, 100 - k * 36); g.lineTo(8, 76 - k * 36); g.fill(); }
    });
    this.boostPads = [];
    const pg = new THREE.PlaneGeometry(3.5, 6); pg.rotateX(-Math.PI / 2); pg.rotateY(Math.PI);
    const pm = new THREE.MeshBasicMaterial({ map: padTex });
    const pads = d.boosts || [];
    const padMesh = new THREE.InstancedMesh(pg, pm, Math.max(1, pads.length));
    pads.forEach(([at, latF = 0], n) => {
      const s = this.at(at), i = m.idxAt(s), half = m.W[i] / 2;
      const pos = m.point(s, latF * half);
      this.boostPads.push({ pos });
      const mm = new THREE.Matrix4().compose(new THREE.Vector3(pos.x, pos.y + G_ROAD + 0.06, pos.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, m.heading(i), 0)), new THREE.Vector3(1, 1, 1));
      padMesh.setMatrixAt(n, mm);
    });
    padMesh.count = pads.length; padMesh.frustumCulled = false;
    this.root.add(padMesh); this.own.push(pg, pm, padTex);
  }
  updateItemBoxes(time) {
    const m4 = this._m4 || (this._m4 = new THREE.Matrix4()), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    this.itemBoxes.forEach((b, i) => {
      const vis = b.cooldown <= 0 ? 1 : 0.0001;
      m4.compose(v.set(b.pos.x, b.pos.y + 1.6 + Math.sin(time * 2.5 + b.phase) * 0.2, b.pos.z), q.setFromEuler(e.set(time * 0.7 + b.phase, time * 1.5, 0)), s.set(vis, vis, vis));
      this.boxMesh.setMatrixAt(i, m4);
    });
    this.boxMesh.instanceMatrix.needsUpdate = true;
  }

  // ---------------------------------------------------------------- Hindernisse
  buildObstacles() {
    const m = this.main;
    for (const o of this.data.obstacles || []) {
      if (o.type === 'walkers') {
        const g = new THREE.Group(), k = kit(g);
        // Rebhuhn: rundlich, braun-grau mit orangem Gesicht
        k.ball(0.55, '#9a8a78', 0, 0.55, 0, 1, 0.85, 1.25, 10); k.ball(0.32, '#a8987f', 0, 1.05, 0.5, 1, 1, 1, 8);
        k.ball(0.2, '#e8833a', 0, 1.05, 0.68, 1.3, 1, 0.6, 8); k.cone(0.07, 0.18, '#555', 0, 1.0, 0.86, 5, Math.PI / 2);
        k.ball(0.05, '#111', -0.16, 1.12, 0.74, 1, 1, 1, 5); k.ball(0.05, '#111', 0.16, 1.12, 0.74, 1, 1, 1, 5);
        for (const x of [-0.18, 0.18]) k.cyl(0.04, 0.04, 0.3, '#c4703a', x, 0.15, 0, 4);
        for (let n = 0; n < 3; n++) k.box(0.9, 0.06, 0.12, '#6b5a48', 0, 0.62 + n * 0.12, -0.2 - n * 0.18);
        const geo = bakeGroup(g);
        const count = o.count || 5;
        const mesh = new THREE.InstancedMesh(geo, VC_MAT, count);
        mesh.frustumCulled = false;
        this.root.add(mesh); this.own.push(geo);
        const s = this.at(o.at);
        this.obstacles.push({ ...o, kind: 'walkers', s, mesh, count, birds: Array.from({ length: count }, () => ({ pos: new THREE.Vector3() })), period: o.period || 13, cross: o.cross || 7 });
      } else if (o.type === 'mover') {
        const g = new THREE.Group(), k = kit(g);
        // Traktor
        k.box(2.2, 1.4, 2.6, '#3ccf4e', 0, 1.5, 0.9); k.box(2, 2.2, 1.9, '#3ccf4e', 0, 2.2, -1.1);
        k.box(1.8, 1.4, 1.7, '#bfe6ff', 0, 2.6, -1.1); k.box(2.2, 0.15, 2.1, '#f0f0f0', 0, 3.4, -1.1);
        k.cyl(0.12, 0.12, 1.2, '#333', 0.6, 2.7, 1.6, 6);
        for (const sg of [-1, 1]) { k.cyl(0.95, 0.95, 0.6, '#222', sg * 1.2, 0.95, -1.2, 14, 0, Math.PI / 2); k.cyl(0.45, 0.45, 0.62, '#ffd23f', sg * 1.2, 0.95, -1.2, 10, 0, Math.PI / 2); k.cyl(0.55, 0.55, 0.45, '#222', sg * 1.1, 0.55, 1.6, 12, 0, Math.PI / 2); }
        // Anhänger mit Heu
        k.box(2.4, 0.5, 4, '#c0392b', 0, 1.1, -5); k.box(2.2, 1.4, 3.6, '#e8c547', 0, 2.05, -5);
        for (const sg of [-1, 1]) k.cyl(0.5, 0.5, 0.4, '#222', sg * 1.2, 0.5, -5, 12, 0, Math.PI / 2);
        const geo = bakeGroup(g);
        const mesh = new THREE.Mesh(geo, VC_MAT);
        this.root.add(mesh); this.own.push(geo);
        const s0 = this.at(o.from); let s1 = this.at(o.to); if (s1 < s0) s1 += this.LEN;
        this.obstacles.push({ ...o, kind: 'mover', mesh, s0, s1, s: s0, lat: (o.lat ?? 0.3) * m.W[m.idxAt(s0)] / 2, speed: o.speed || 12, wait: 0 });
      }
    }
  }

  // ---------------------------------------------------------------- Himmel, Licht, Berge
  buildEnv() {
    const e = this.data.env || {};
    const sc = this.scene;
    this.savedEnv = { bg: sc.background, fog: sc.fog };
    sc.background = new THREE.Color(e.sky || '#87d3ff');
    this.fogColor = new THREE.Color(e.fog || e.sky || '#87d3ff');
    sc.fog = new THREE.Fog(this.fogColor, e.fogNear ?? 150, e.fogFar ?? 430);
    const hemi = new THREE.HemisphereLight(...(e.hemi || ['#ffffff', '#5a8f3a', 1.6]));
    const sun = new THREE.DirectionalLight(...(e.sun || ['#fff4d6', 1.8]));
    sun.position.set(...(e.sunPos || [100, 200, 60]));
    this.root.add(hemi, sun);
    const b = this.bounds, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
    this.center = new THREE.Vector3(cx, 0, cz);
    this.radius = Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2;
    const R = this.rand;
    const mt = e.mountains ?? { count: 16, colors: ['#7fb8a4', '#a6c48a', '#8fb0c8'] };
    if (mt && mt.count) {
      const mesh = new THREE.InstancedMesh(propGeometry('mountain'), VC_MAT_FLAT, mt.count);
      const m4 = new THREE.Matrix4(), col = new THREE.Color();
      for (let i = 0; i < mt.count; i++) {
        const a = (i / mt.count) * Math.PI * 2 + R() * 0.2, r = this.radius + (mt.dist || 280) + R() * 120;
        const h = (mt.height || 90) * (0.7 + R() * 0.8), w = h * (0.9 + R() * 0.6);
        m4.compose(new THREE.Vector3(cx + Math.cos(a) * r, -3, cz + Math.sin(a) * r), new THREE.Quaternion(), new THREE.Vector3(w * 1.3, h, w * 1.3));
        mesh.setMatrixAt(i, m4); mesh.setColorAt(i, col.set(mt.colors[i % mt.colors.length]));
      }
      mesh.computeBoundingSphere();
      this.mountains = mesh;
      this.root.add(mesh);
    }
    const nCl = e.clouds ?? 20;
    if (nCl) {
      const mesh = new THREE.InstancedMesh(propGeometry('cloud'), new THREE.MeshBasicMaterial({ color: e.cloudColor || '#ffffff', fog: false }), nCl);
      const m4 = new THREE.Matrix4();
      for (let i = 0; i < nCl; i++) {
        const s = 1 + R();
        m4.compose(new THREE.Vector3(cx + (R() - 0.5) * this.radius * 2.6, 95 + R() * 55, cz + (R() - 0.5) * this.radius * 2.6), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * 3, 0)), new THREE.Vector3(s, s * 0.8, s));
        mesh.setMatrixAt(i, m4);
      }
      mesh.computeBoundingSphere();
      this.own.push(mesh.material);
      this.root.add(mesh);
    }
  }

  // ================================================================ Laufzeit
  // Kart auf der richtigen Fahrlinie finden (Haupt oder Abkürzung)
  locate(k) {
    const p = this.paths[k.path || 0];
    p.locate(k);
    const half = p.W[k.idx] / 2;
    const nearEnd = k.path && (k.ps < 1 || k.ps > p.LEN - 1);
    if (Math.abs(k.lat) > half + 1 || nearEnd) {
      let best = null;
      for (let q = 0; q < this.paths.length; q++) {
        if (q === (k.path || 0)) continue;
        const pq = this.paths[q], bx = pq.box;
        if (k.pos.x < bx.x0 - 25 || k.pos.x > bx.x1 + 25 || k.pos.z < bx.z0 - 25 || k.pos.z > bx.z1 + 25) continue;
        const tmp = this._tmpLoc || (this._tmpLoc = { pos: null, idx: 0, lat: 0, ps: 0 });
        tmp.pos = k.pos;
        if (q === 0) { tmp.idx = this.main.idxAt(k.s ?? 0); pq.locate(tmp, 60); } else pq.locateGlobal(tmp);
        const hq = pq.W[tmp.idx] / 2, inside = Math.abs(tmp.lat) <= hq + 0.5;
        const okEnds = q === 0 || (tmp.ps > 2 && tmp.ps < pq.LEN - 2);
        if (inside && okEnds) { const mg = Math.abs(tmp.lat) - hq; if (!best || mg < best.mg) best = { q, idx: tmp.idx, lat: tmp.lat, ps: tmp.ps, mg }; }
      }
      if (best) { k.path = best.q; k.idx = best.idx; k.lat = best.lat; k.ps = best.ps; }
    }
    k.s = this.mainS(k.path || 0, k.ps);
  }
  locateGlobal(k) { k.path = 0; this.main.locateGlobal(k); k.s = k.ps; }

  // Boden unter dem Kart: Höhe (null = Lücke/Wasser) und Untergrund
  ground(k) {
    const p = this.paths[k.path || 0], half = p.W[k.idx] / 2, al = Math.abs(k.lat);
    if (al <= half + 2.5) {
      const y = p.heightAt(k);
      if (y === null) return { y: null, surf: SURF.asphalt };
      return { y, surf: al > half + 0.6 ? SURF.grass : p.SURF[k.idx] };
    }
    if (!p.terrain && al < half + 4) return { y: null, surf: SURF.grass };   // neben dem Steg: Wasser
    return { y: this.terrainY(k.pos.x, k.pos.z), surf: SURF.grass };
  }

  // Banden: schiebt das Kart zurück; gibt true zurück, wenn es angestoßen ist
  collide(k) {
    const p = this.paths[k.path || 0], half = p.W[k.idx] / 2, lim = half + 1.9, al = Math.abs(k.lat);
    if (al <= lim) return false;
    const wall = k.lat > 0 ? p.WALL_R : p.WALL_L;
    let to = null;
    if (wall[k.idx] && !p.GAP[k.idx]) to = lim;
    else if (al > half + 30) to = half + 30;
    if (to === null) return false;
    const push = al - to, sg = Math.sign(k.lat);
    k.pos.x -= p.NX[k.idx] * sg * push; k.pos.z -= p.NZ[k.idx] * sg * push;
    p.locate(k); k.s = this.mainS(k.path || 0, k.ps);
    return true;
  }

  respawn(k, back = 6) {
    const s = (k.s - back + this.LEN) % this.LEN;
    k.path = 0;
    const pos = this.main.point(s, 0);
    k.pos.set(pos.x, 0, pos.z); k.y = pos.y; k.vy = 0; k.air = false;
    k.idx = this.main.idxAt(s); this.main.locate(k); k.s = k.ps;
    k.h = this.main.heading(k.idx); k.speed = 0;
  }

  // Bewegte Dinge und ihre Wirkung auf die Karts
  update(dt, time, karts, fx) {
    const m = this.main;
    for (const f of this.attractions) f(dt, time, karts, fx);
    for (const fn of this.dynamic) fn(time);
    // Züge und Straßenbahnen
    for (const line of this.lines) {
      const trainLen = line.carLen * line.trains[0].meshes.length;
      const travel = line.LEN + trainLen;
      const cycle = travel / line.speed + line.pause;
      for (const tr of line.trains) {
        let t = ((time / cycle + tr.phase) % 1) * cycle;
        let head;
        if (line.rail.kind === 'tram') {
          // pendelt zwischen Rand und Endstation
          const one = line.LEN / line.speed;
          const c2 = (time % (2 * (one + line.pause)));
          head = c2 < one ? c2 * line.speed : c2 < one + line.pause ? line.LEN : c2 < 2 * one + line.pause ? line.LEN - (c2 - one - line.pause) * line.speed : 0;
          tr.dir = c2 < one + line.pause ? 1 : -1;
          tr.head = head; tr.back = head - tr.dir * trainLen;
        } else {
          head = t < travel / line.speed ? t * line.speed : -1e6;
          if (tr.dir < 0) head = head < -1e5 ? -1e6 : line.LEN - head;
          tr.head = head; tr.back = head - tr.dir * trainLen;
        }
        tr.meshes.forEach((mesh, n) => {
          const sc = tr.head - tr.dir * (n + 0.5) * line.carLen;
          if (sc < -line.carLen || sc > line.LEN + line.carLen) { mesh.visible = false; return; }
          const ss = clamp(sc, 0, line.LEN - 0.01);
          const pt = line.point(ss), i = line.idxAt(ss);
          mesh.visible = true;
          mesh.position.set(pt.x, pt.y + 0.45, pt.z);
          mesh.rotation.y = line.heading(i) + (tr.dir < 0 ? Math.PI : 0);
        });
      }
    }
    // Übergänge: Schranken zu, wenn ein Zug nahe ist
    for (const c of this.crossings) {
      if (c.bridge) continue;
      const line = c.line;
      let closed = false, occupied = false;
      for (const tr of line.trains) {
        const lo = Math.min(tr.head, tr.back), hi = Math.max(tr.head, tr.back);
        const warn = line.rail.kind === 'tram' ? 45 : 170;
        const ahead = tr.dir > 0 ? c.lineS - tr.head : tr.head - c.lineS;
        if ((ahead > 0 && ahead < warn) || (c.lineS > lo - 6 && c.lineS < hi + 6)) closed = true;
        if (c.lineS > lo - 4 && c.lineS < hi + 4) occupied = true;
      }
      c.closed = closed; c.occupied = occupied;
      const want = closed ? 0 : 1.35;
      c.armAngle += clamp(want - c.armAngle, -dt * 1.2, dt * 1.2);
      for (const a of c.arms || []) a.rotation.z = -c.armAngle;
      c.lightMat.color.set(closed ? (Math.floor(time * 3) % 2 ? '#ff2020' : '#551010') : '#552222');
      // Wirkung auf Karts
      for (const k of karts) {
        if (k.path) continue;
        const ds = ((k.s - c.s + this.LEN * 1.5) % this.LEN) - this.LEN / 2;
        if (line.rail.kind === 'train' && c.armAngle < 0.35 && ds > -9.5 && ds < -7 && k.speed > 0) {
          // an der Schranke abprallen
          const back = m.point(c.s - 9.6, k.lat); k.pos.x = back.x; k.pos.z = back.z; this.locate(k);
          k.speed = -Math.min(6, k.speed * 0.3); fx.bonk(k, 0.4);
        }
        if (occupied && Math.abs(ds) < 4.5 && !k.air) {
          const back = m.point(c.s + (ds < 0 ? -5 : 5), k.lat); k.pos.x = back.x; k.pos.z = back.z; this.locate(k);
          k.speed = -Math.min(6, Math.abs(k.speed) * 0.3); fx.bonk(k, 0.6);
        }
      }
    }
    // Rebhühner und Traktor
    for (const o of this.obstacles) {
      if (o.kind === 'walkers') {
        const t = time % o.period, i = m.idxAt(o.s), half = m.W[i] / 2 + 5;
        const dirN = Math.floor(time / o.period) % 2 ? -1 : 1;
        const u = clamp(t / o.cross, 0, 1);
        const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
        const walkH = m.heading(i) + (dirN > 0 ? Math.PI / 2 : -Math.PI / 2);
        o.birds.forEach((b, n) => {
          const lat = dirN * (-half + u * 2 * half) - dirN * n * 1.7;
          const along = (n % 2 ? 0.6 : -0.6);
          m.point(o.s + along, clamp(lat, -half - 4, half + 4), b.pos);
          const sc = n === 0 ? 1.2 : 0.6;
          const hop = u > 0 && u < 1 ? Math.abs(Math.sin(time * 9 + n)) * 0.15 : 0;
          m4.compose(v.set(b.pos.x, b.pos.y + hop, b.pos.z), q.setFromEuler(e.set(0, walkH, Math.sin(time * 9 + n) * 0.1)), s.set(sc, sc, sc));
          o.mesh.setMatrixAt(n, m4);
          b.r = n === 0 ? 1.6 : 1.1;
        });
        o.mesh.instanceMatrix.needsUpdate = true;
        for (const k of karts) {
          if (k.path || k.air || (k.bonkT || 0) > 0) continue;
          for (const b of o.birds) {
            if ((k.pos.x - b.pos.x) ** 2 + (k.pos.z - b.pos.z) ** 2 < (b.r + 1.2) ** 2) { k.speed *= 0.45; k.vy = 3.5; k.air = true; fx.bonk(k, 1); break; }
          }
        }
      } else if (o.kind === 'mover') {
        const near = (s) => karts.some((k) => k.human && Math.abs(((k.s - s + this.LEN * 1.5) % this.LEN) - this.LEN / 2) < 140);
        if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0 && near(o.s0)) o.wait = 1; if (o.wait <= 0) o.s = o.s0; }
        else { o.s += o.speed * dt; if (o.s > o.s1) { o.wait = 2; o.mesh.visible = false; } }
        if (o.wait > 0) { o.mesh.visible = false; continue; }
        o.mesh.visible = true;
        const pt = m.point(o.s, o.lat), i = m.idxAt(o.s);
        o.mesh.position.copy(pt);
        o.mesh.rotation.y = m.heading(i);
        o.pos = pt; o.ms = o.s % this.LEN;
        for (const k of karts) {
          if (k.path) continue;
          const ds = ((k.s - o.ms + this.LEN * 1.5) % this.LEN) - this.LEN / 2, dl = k.lat - o.lat;
          if (ds > -9 && ds < 3 && Math.abs(dl) < 2.6) {
            const back = m.point(o.ms - 9.2, k.lat); k.pos.x = back.x; k.pos.z = back.z; this.locate(k);
            k.speed = Math.min(k.speed, o.speed * 0.7); fx.bonk(k, 0.3);
          } else if (ds > -24 && ds < -9 && Math.abs(dl) < 2.4 && k.speed > o.speed) {
            k.draft = (k.draft || 0) + dt;
            if (k.draft > 0.8) { k.draft = 0; fx.draft(k); }
          }
        }
      }
    }
    if (this.data.update) this.data.update(this, dt, time, karts, fx);   // Bewegtes und Hindernisse der Strecke
  }

  // Was liegt vor dem Kart? (für die Computerfahrer)
  hazardAhead(k, dist) {
    for (const c of this.crossings) {
      if (c.bridge || !c.closed) continue;
      const ds = ((c.s - k.s + this.LEN) % this.LEN);
      if (ds > 4 && ds < dist) return { type: 'stop', ds };
    }
    for (const o of this.obstacles) {
      if (o.kind !== 'mover' || o.wait > 0) continue;
      const ds = ((o.ms - k.s + this.LEN) % this.LEN);
      if (ds > 0 && ds < dist && Math.abs(k.lat - o.lat) < 4) return { type: 'avoid', lat: o.lat, ds };
    }
    return null;
  }

  // Sichtbarkeit pro Ansicht: nur Kacheln in Reichweite, kleine Deko nur in der Nähe
  cull(cam, far, detail = 1) {
    const cx = cam.position.x, cz = cam.position.z, cy = cam.position.y;
    let vis = 0;
    for (const t of this.tiles.values()) {
      const d = Math.hypot(t.cx - cx, t.cz - cz, (t.cy - cy) * 0.5) - t.r;
      const on = d < far;
      t.group.visible = on;
      if (!on) continue;
      vis++;
      const dc = Math.max(0, Math.hypot(t.cx - cx, t.cz - cz) - t.r * 0.7);
      for (const kd of t.kinds) kd.mesh.visible = dc < kd.far * detail;
    }
    return vis;
  }

  // Linien für die Minikarte
  mapLines() {
    const out = [];
    for (const p of this.paths) {
      const pts = []; for (let i = 0; i < p.N; i += 4) pts.push([p.X[i], p.Z[i]]);
      if (!p.closed) pts.push([p.X[p.N - 1], p.Z[p.N - 1]]);
      out.push({ pts, main: p === this.main, closed: p.closed });
    }
    return out;
  }

  dispose() {
    this.scene.remove(this.root);
    for (const o of this.own) o.dispose && o.dispose();
    this.root.traverse((o) => { if (o.isInstancedMesh) o.dispose(); });
    this.scene.background = this.savedEnv.bg; this.scene.fog = this.savedEnv.fog;
  }
}
