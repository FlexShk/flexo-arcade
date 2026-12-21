// Backen: viele kleine Einzelteile (Kugeln, Kisten, Kegel) werden zu EINER Geometrie
// mit Farben in den Ecken (Vertex-Farben) zusammengefügt. Das spart Zeichenaufrufe:
// ein Haus aus 12 Teilen kostet danach nur noch einen Aufruf – und mit Instancing
// kosten auch 300 Häuser zusammen nur einen.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Ein gemeinsames Material für alles Gebackene (Lambert = billig, reicht für den Comic-Look)
export const VC_MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const VC_MAT_FLAT = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });

const _c = new THREE.Color();

// Eine Geometrie einfärben und auf Position/Normal/Farbe reduzieren
export function colorize(geo, color, matrix) {
  let g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
  if (!g.attributes.normal) g.computeVertexNormals();
  if (matrix) g.applyMatrix4(matrix);
  _c.set(color);
  const n = g.attributes.position.count, col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { col[i * 3] = _c.r; col[i * 3 + 1] = _c.g; col[i * 3 + 2] = _c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}

// Alle Meshes einer Gruppe (mit ihren Materialfarben) zu einer Geometrie backen.
// Meshes mit userData.keep bleiben draußen (z.B. Räder, die sich drehen sollen).
export function bakeGroup(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const parts = [];
  group.traverse((o) => {
    if (!o.isMesh || o.userData.keep) return;
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    const color = o.material && o.material.color ? o.material.color : _c.set('#fff');
    parts.push(colorize(o.geometry, color, m));
  });
  const geo = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  geo.computeBoundingSphere();
  return geo;
}

// Kleine Bau-Helfer: legen farbige Grundformen in eine Gruppe
export function kit(g) {
  const add = (geo, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
    g.add(m); return m;
  };
  return {
    box: (w, h, d, color, x, y, z, ry = 0) => add(new THREE.BoxGeometry(w, h, d), color, x, y, z, 0, ry),
    cyl: (r1, r2, h, color, x, y, z, seg = 8, rx = 0, rz = 0) => add(new THREE.CylinderGeometry(r1, r2, h, seg), color, x, y, z, rx, 0, rz),
    cone: (r, h, color, x, y, z, seg = 8, rx = 0, rz = 0) => add(new THREE.ConeGeometry(r, h, seg), color, x, y, z, rx, 0, rz),
    ball: (r, color, x, y, z, sx = 1, sy = 1, sz = 1, seg = 10) => add(new THREE.SphereGeometry(r, seg, Math.max(6, seg - 2)), color, x, y, z, 0, 0, 0, sx, sy, sz),
    ico: (r, color, x, y, z, sx = 1, sy = 1, sz = 1) => add(new THREE.IcosahedronGeometry(r, 0), color, x, y, z, 0, 0, 0, sx, sy, sz),
    torus: (r, t, color, x, y, z, rx = 0, arc = Math.PI * 2) => add(new THREE.TorusGeometry(r, t, 6, 14, arc), color, x, y, z, rx),
    plane: (w, h, color, x, y, z, rx = -Math.PI / 2, ry = 0) => add(new THREE.PlaneGeometry(w, h), color, x, y, z, rx, ry),
    add,
  };
}
