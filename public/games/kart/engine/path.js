// Eine Fahrlinie (Hauptstrecke oder Abkürzung): aus Kontrollpunkten mit Höhe, Breite
// und Neigung wird eine glatte Kurve, die alle ~1 m abgetastet wird.
import * as THREE from 'three';

export const SURF = { asphalt: 0, grass: 1, sand: 2, wood: 3, path: 4 };

export class Path {
  // ctrl: [[x, z, y, { w, bank }], ...]   bank in Grad (positiv = rechter Rand höher)
  constructor(ctrl, { closed = true, width = 16, spacing = 1 } = {}) {
    this.closed = closed;
    const pts = ctrl.map(([x, z, y = 0]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal');
    const len = curve.getLength();
    const N = Math.max(8, Math.round(len / spacing));
    const sp = curve.getSpacedPoints(N);
    if (closed) sp.pop();
    const n = sp.length;
    this.N = n; this.LEN = len; this.SEG = closed ? len / n : len / (n - 1);
    this.X = new Float32Array(n); this.Y = new Float32Array(n); this.Z = new Float32Array(n);
    this.TX = new Float32Array(n); this.TZ = new Float32Array(n);
    this.NX = new Float32Array(n); this.NZ = new Float32Array(n);
    this.W = new Float32Array(n).fill(width);      // volle Fahrbahnbreite
    this.BANK = new Float32Array(n);                 // tan(Neigung)
    this.SURF = new Uint8Array(n);
    this.GAP = new Uint8Array(n);                     // 1 = kein Boden (Sprung übers Wasser)
    this.WALL_L = new Uint8Array(n).fill(1); this.WALL_R = new Uint8Array(n).fill(1);
    this.ZONE = new Uint8Array(n);
    for (let i = 0; i < n; i++) { this.X[i] = sp[i].x; this.Y[i] = sp[i].y; this.Z[i] = sp[i].z; }
    for (let i = 0; i < n; i++) {
      const a = this.wrap(i - 1), b = this.wrap(i + 1);
      let tx = this.X[b] - this.X[a], tz = this.Z[b] - this.Z[a];
      const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      this.TX[i] = tx; this.TZ[i] = tz; this.NX[i] = -tz; this.NZ[i] = tx;   // Normale zeigt nach rechts
    }
    this.YT = Float32Array.from(this.Y);             // Höhe ohne Schwellen/Rampen (für das Gelände)
    // Wo liegen die Kontrollpunkte auf der Abtastung?
    this.ctrlIdx = [];
    let from = 0;
    ctrl.forEach(([x, z], k) => {
      let best = from, bd = Infinity;
      const span = k === 0 ? n : Math.min(n, Math.ceil(n / ctrl.length) * 4);
      for (let d = 0; d < span; d++) {
        const i = this.wrap(from + d);
        const dd = (this.X[i] - x) ** 2 + (this.Z[i] - z) ** 2;
        if (dd < bd) { bd = dd; best = i; }
      }
      this.ctrlIdx.push(best); from = best;
    });
    // Breite und Neigung zwischen den Kontrollpunkten weich überblenden
    const K = ctrl.length;
    const wAt = (k) => (ctrl[k][3] && ctrl[k][3].w) || width;
    const bAt = (k) => Math.tan((((ctrl[k][3] && ctrl[k][3].bank) || 0) * Math.PI) / 180);
    for (let k = 0; k < (closed ? K : K - 1); k++) {
      const k2 = (k + 1) % K, i0 = this.ctrlIdx[k];
      let span = this.ctrlIdx[k2] - i0; if (span <= 0) span += n;
      for (let d = 0; d <= span; d++) {
        const t = d / span, e = t * t * (3 - 2 * t), i = this.wrap(i0 + d);
        this.W[i] = wAt(k) + (wAt(k2) - wAt(k)) * e;
        this.BANK[i] = bAt(k) + (bAt(k2) - bAt(k)) * e;
      }
    }
    // Minimum/Maximum für schnelle Abfragen
    this.box = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity };
    for (let i = 0; i < n; i++) {
      this.box.x0 = Math.min(this.box.x0, this.X[i]); this.box.x1 = Math.max(this.box.x1, this.X[i]);
      this.box.z0 = Math.min(this.box.z0, this.Z[i]); this.box.z1 = Math.max(this.box.z1, this.Z[i]);
    }
  }

  wrap(i) { return this.closed ? ((i % this.N) + this.N) % this.N : Math.max(0, Math.min(this.N - 1, i)); }
  idxAt(s) { return this.wrap(Math.floor(this.normS(s) / this.SEG)); }
  normS(s) { return this.closed ? ((s % this.LEN) + this.LEN) % this.LEN : Math.max(0, Math.min(this.LEN - 1e-3, s)); }

  // Kleine Bodenwellen ins Höhenprofil (s in Metern)
  addBump(s, h = 0.25, len = 6) {
    const c = Math.round(this.normS(s) / this.SEG), r = Math.ceil(len / 2 / this.SEG);
    for (let d = -r; d <= r; d++) { const x = (d * this.SEG) / (len / 2); if (Math.abs(x) <= 1) this.Y[this.wrap(c + d)] += h * 0.5 * (1 + Math.cos(Math.PI * x)); }
  }
  // Eigenschaft für einen Abschnitt setzen (s0..s1 in Metern)
  mark(arr, s0, s1, v) {
    const i0 = Math.round(this.normS(s0) / this.SEG);
    let span = Math.round((s1 - s0) / this.SEG);
    for (let d = 0; d <= span; d++) arr[this.wrap(i0 + d)] = v;
  }

  // Punkt auf der Strecke (s längs, lat quer, rechts positiv) inkl. Höhe
  point(s, lat = 0, out = new THREE.Vector3()) {
    s = this.normS(s);
    const i = Math.floor(s / this.SEG), f = s / this.SEG - i, j = this.wrap(i + 1), a = this.wrap(i);
    let nx = this.NX[a] + (this.NX[j] - this.NX[a]) * f, nz = this.NZ[a] + (this.NZ[j] - this.NZ[a]) * f;
    const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l;
    const bank = this.BANK[a] + (this.BANK[j] - this.BANK[a]) * f;
    out.set(
      this.X[a] + (this.X[j] - this.X[a]) * f + nx * lat,
      this.Y[a] + (this.Y[j] - this.Y[a]) * f + lat * bank,
      this.Z[a] + (this.Z[j] - this.Z[a]) * f + nz * lat,
    );
    return out;
  }
  heading(i) { return Math.atan2(this.TX[i], this.TZ[i]); }

  // Nächsten Abtastpunkt suchen (lokal um obj.idx); setzt obj.idx, obj.lat, obj.ps
  locate(obj, win = 25) {
    let best = obj.idx, bd = Infinity;
    for (let k = -win; k <= win; k++) {
      const i = this.wrap(obj.idx + k);
      const dx = obj.pos.x - this.X[i], dz = obj.pos.z - this.Z[i], d = dx * dx + dz * dz;
      if (d < bd) { bd = d; best = i; }
    }
    obj.idx = best;
    const dx = obj.pos.x - this.X[best], dz = obj.pos.z - this.Z[best];
    obj.lat = dx * this.NX[best] + dz * this.NZ[best];
    const along = dx * this.TX[best] + dz * this.TZ[best];
    obj.ps = this.closed ? (((best * this.SEG + along) % this.LEN) + this.LEN) % this.LEN : Math.max(0, Math.min(this.LEN, best * this.SEG + along));
    return bd;
  }
  locateGlobal(obj) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < this.N; i += 2) {
      const d = (obj.pos.x - this.X[i]) ** 2 + (obj.pos.z - this.Z[i]) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    obj.idx = best;
    return this.locate(obj, 4);
  }
  // Höhe der Fahrbahn bei (idx, lat) – mit Neigung; null über einer Lücke
  heightAt(obj) {
    const s = obj.ps / this.SEG, i = Math.floor(s), f = s - i;
    const a = this.wrap(i), b = this.wrap(i + 1);
    if (this.GAP[a] || this.GAP[b]) return null;
    return this.Y[a] + (this.Y[b] - this.Y[a]) * f + obj.lat * this.BANK[obj.idx];
  }
}
