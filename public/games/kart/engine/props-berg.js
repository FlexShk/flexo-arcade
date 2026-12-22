// Bauteile für die Pöstlingberg-Spirale: Linzer Altstadt, Laubwald, Märchengrotte, Gipfel.
// Gleiche Regeln wie props.js (Maße in Metern, Vorderseite nach +Z). Alle Häuser sind erfunden.
import * as THREE from 'three';
import { PROPS } from './props.js';

const def = (name, opts, build) => { PROPS[name] = { name, r: 2, far: 400, tint: false, flat: false, ...opts, build }; };
// Farbe über 1 = leuchtet auch in dunkler Umgebung
export const glow = (mesh, f = 2) => { mesh.material.color.multiplyScalar(f); return mesh; };

// ---- Altstadt und Urfahr ----------------------------------------------------
const windows = (k, w, floors, y0, z, n) => {
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * (w / n), y = y0 + f * 3.2;
    k.box(1.7, 2.1, 0.12, '#fffaf0', x, y, z); k.box(1.2, 1.6, 0.16, '#6fa8d0', x, y, z + 0.02);
  }
};
def('stadthaus', { r: 8, tint: true, far: 460 }, (k) => {        // Barockhaus mit geschwungenem Giebel
  k.box(13, 13, 10, '#ffffff', 0, 6.5, 0); windows(k, 12, 3, 5.4, 5.02, 4);
  k.box(13.4, 0.4, 10.4, '#fffaf0', 0, 3.4, 0); k.box(13.6, 0.6, 10.6, '#fffaf0', 0, 13, 0);
  for (const x of [-4, 0, 4]) { k.box(2.4, 2.6, 0.14, '#4a3a34', x, 1.3, 5.02); k.cyl(1.2, 1.2, 0.14, '#4a3a34', x, 2.5, 5.02, 12, Math.PI / 2); }
  k.box(9, 2.4, 0.8, '#ffffff', 0, 14.4, 4.7); k.cyl(2.6, 2.6, 0.8, '#ffffff', 0, 15.6, 4.7, 16, Math.PI / 2); k.cyl(0.8, 0.8, 0.9, '#6fa8d0', 0, 15.6, 4.75, 12, Math.PI / 2);
  const roof = new THREE.CylinderGeometry(0.1, 9.6, 4.4, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.76); k.add(roof, '#b8543c', 0, 15.4, -0.3);
});
def('stadthaus2', { r: 8, tint: true, far: 460 }, (k) => {       // schmäler, mit Erker und Steildach
  k.box(11, 15, 10, '#ffffff', 0, 7.5, 0); windows(k, 10, 3, 5.6, 5.02, 3);
  k.box(3, 6.6, 1.4, '#fffaf0', 0, 8.4, 5.5); k.box(2, 1.7, 0.12, '#6fa8d0', 0, 7, 6.22); k.box(2, 1.7, 0.12, '#6fa8d0', 0, 10, 6.22); k.cone(2.2, 2.2, '#4f8a78', 0, 12.8, 5.4, 6);
  k.box(8, 2.6, 0.14, '#7a4a2a', 0, 1.5, 5.02); for (let i = 0; i < 5; i++) k.box(1.6, 0.2, 1.5, i % 2 ? '#ffffff' : '#e8503a', -3.2 + i * 1.6, 3.1, 5.7);
  const roof = new THREE.CylinderGeometry(0.1, 8.4, 6, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.9); k.add(roof, '#a04a38', 0, 18, 0);
});
def('villa', { r: 7, tint: true, far: 420 }, (k) => {              // Villa am Berghang
  k.box(9, 6.5, 8, '#ffffff', 0, 3.25, 0); windows(k, 8, 2, 1.9, 4.02, 3);
  const roof = new THREE.CylinderGeometry(0.1, 7, 4, 4, 1); roof.rotateY(Math.PI / 4); k.add(roof, '#8a4a3a', 0, 8.5, 0);
  k.cyl(2, 2, 9, '#ffffff', 4.5, 4.5, 3, 10); k.cone(2.5, 3.6, '#4f8a78', 4.5, 10.8, 3, 10); k.box(1.1, 1.5, 0.2, '#6fa8d0', 4.5, 7, 4.95);
});
def('laterne', { r: 0.6, far: 230 }, (k) => { k.cyl(0.08, 0.14, 4, '#2f4a44', 0, 2, 0, 6); glow(k.cyl(0.36, 0.24, 0.7, '#fff0b8', 0, 4.3, 0, 6), 1.5); k.cone(0.45, 0.4, '#2f4a44', 0, 4.85, 0, 6); k.torus(0.35, 0.06, '#2f4a44', 0, 3.5, 0); });
def('gastgarten', { r: 3, far: 220, tint: true }, (k) => {        // Sonnenschirm mit Tisch und Gästen
  k.cyl(0.06, 0.06, 2.8, '#eeeeee', 0, 1.4, 0, 5); k.cone(2, 0.8, '#ffffff', 0, 3, 0, 8); k.cyl(0.8, 0.8, 0.1, '#fffaf0', 0, 0.9, 0, 10);
  for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5, x = Math.cos(a) * 1.4, z = Math.sin(a) * 1.4; k.cyl(0.26, 0.32, 1, ['#ff8a5a', '#5aa0e0', '#f0d050'][i], x, 0.75, z, 6); k.ball(0.25, '#ffd1b0', x, 1.45, z, 1, 1, 1, 6); }
});

// ---- Wald und Wiese ------------------------------------------------------------
def('buche', { r: 3.5, flat: true, tint: true, far: 380 }, (k) => { k.cyl(0.35, 0.6, 6, '#a08a78', 0, 3, 0, 6); k.ico(3.3, '#6fcf58', 0, 7.6, 0, 1, 1.15, 1); k.ico(2.3, '#86dc66', 1.7, 9.6, 0.6); });
def('ahorn', { r: 3.5, flat: true, tint: true, far: 380 }, (k) => { k.cyl(0.4, 0.6, 4.4, '#7a5a40', 0, 2.2, 0, 6); k.ico(3, '#58bc50', -0.6, 6, 0); k.ico(2.5, '#64c858', 1.3, 7.2, 0.4); k.ico(1.9, '#7ad468', -0.4, 9, -0.2); });
def('farn', { r: 1, flat: true, far: 120 }, (k) => { for (let i = 0; i < 6; i++) { const a = i * 1.05, m = k.cone(0.24, 1.5, i % 2 ? '#4f9e3e' : '#63b44a', Math.cos(a) * 0.5, 0.55, Math.sin(a) * 0.5, 3, Math.sin(a) * 1, -Math.cos(a) * 1); m.scale.z = 0.4; } });
def('holzstoss', { r: 1.6, far: 200 }, (k) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) { const x = (i - (4 - r) / 2) * 0.85, y = 0.42 + r * 0.74; k.cyl(0.42, 0.42, 3, '#8a5a34', x, y, 0, 7, Math.PI / 2); k.cyl(0.32, 0.32, 3.04, '#e8c090', x, y, 0, 7, Math.PI / 2); } });
export function eichhorn(k) {
  k.ball(0.42, '#c8622a', 0, 0.55, 0, 0.8, 1, 1.15, 8); k.ball(0.26, '#ffe4c4', 0, 0.5, 0.26, 0.8, 1.1, 0.8, 7); k.ball(0.3, '#d06a30', 0, 1.1, 0.35, 1, 1, 1, 8);
  k.ball(0.32, '#b04e1e', 0, 0.75, -0.6, 0.8, 1.6, 0.9, 7); k.ball(0.28, '#d87a40', 0, 1.35, -0.72, 0.8, 1, 1.1, 7);
  for (const x of [-0.16, 0.16]) { k.cone(0.09, 0.3, '#b04e1e', x, 1.45, 0.3, 4); k.ball(0.055, '#111111', x, 1.16, 0.6, 1, 1, 1, 5); k.cyl(0.07, 0.09, 0.3, '#b04e1e', x, 0.15, 0.1, 5); }
  k.ball(0.05, '#3a2010', 0, 1.06, 0.64, 1, 1, 1, 5);
}
def('eichhornBaum', { r: 3.5, far: 260 }, (k) => {               // dicker Ast mit Eichhörnchen
  k.cyl(0.6, 0.9, 9, '#8a6a50', 0, 4.5, 0, 8); k.cyl(0.18, 0.3, 4.4, '#8a6a50', 0, 3.6, 2, 6, Math.PI / 2);
  for (const [x, y, z, r] of [[0, 9.5, 0, 3.4], [2, 11, 0, 2.4], [-1.8, 10.6, 0.8, 2.4]]) k.ico(r, '#5cb84c', x, y, z);
  for (const z of [2.2, 3.5]) { k.ball(0.35, '#c8622a', 0, 4.25, z, 0.8, 1.1, 1, 7); k.ball(0.26, '#d06a30', 0.1, 4.75, z + 0.12, 1, 1, 1, 7); k.ball(0.26, '#b04e1e', -0.35, 4.6, z - 0.1, 0.8, 1.9, 0.8, 6); k.ball(0.05, '#111', 0.33, 4.8, z + 0.16, 1, 1, 1, 4); }
});
def('kurvenpfeil', { r: 0.4, far: 260 }, (k) => {              // rot-weiße Pfeiltafel, zeigt nach +X
  for (const x of [-1, 1]) k.cyl(0.07, 0.07, 1.4, '#888888', x, 0.7, 0, 5); k.box(3, 1.3, 0.1, '#e8202a', 0, 1.8, 0);
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const m = k.box(0.62, 0.2, 0.06, '#ffffff', -0.85 + i * 0.85, 1.8 + s * 0.2, 0.06); m.rotation.z = -s * 0.75; }
});

// ---- Grottenbahn -----------------------------------------------------------------
def('leuchtpilz', { r: 0.5, far: 170, tint: true }, (k) => {
  for (const [x, z, h, r] of [[0, 0, 1.5, 0.95], [1, 0.5, 0.9, 0.6], [-0.8, 0.6, 0.7, 0.45]]) {
    k.cyl(r * 0.22, r * 0.32, h, '#fff4e0', x, h / 2, z, 7); const c = new THREE.SphereGeometry(r, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2); glow(k.add(c, '#ffffff', x, h - 0.1, z), 1.8);
    glow(k.cyl(r * 0.96, r * 0.96, 0.06, '#fff8d0', x, h - 0.12, z, 10), 1.4);
  }
});
def('kristall', { r: 0.5, flat: true, far: 170, tint: true }, (k) => { for (const [x, z, h, rx, rz] of [[0, 0, 2.6, 0, 0.1], [0.6, 0.2, 1.7, 0.3, -0.4], [-0.6, 0.1, 1.5, 0.2, 0.5]]) glow(k.cone(0.42, h, '#ffffff', x, h / 2 - 0.1, z, 5, rx, rz), 1.7); });
const zwerg = (jacke, muetze) => (k) => {                       // Märchenzwerg mit Laterne, etwa 2 m
  // Haut und Kleidung leicht aufgehellt, damit sie in der dunklen Grotte gut zu sehen sind
  k.cyl(0.45, 0.65, 1.1, jacke, 0, 0.75, 0, 9); k.box(1.05, 0.16, 0.95, '#5a3a20', 0, 0.75, 0); glow(k.ball(0.42, '#ffd1b0', 0, 1.6, 0, 1, 1, 1, 9), 1.3); k.ball(0.12, '#ff9a80', 0, 1.6, 0.42, 1, 1, 1, 6);
  k.cone(0.4, 0.9, '#fffaf0', 0, 1.2, 0.26, 8, Math.PI); k.cone(0.5, 1.15, muetze, 0, 2.35, 0, 9); for (const x of [-0.15, 0.15]) k.ball(0.05, '#111111', x, 1.72, 0.38, 1, 1, 1, 5);
  for (const x of [-0.25, 0.25]) k.ball(0.22, '#4a3020', x, 0.14, 0.12, 1, 0.8, 1.5, 6);
  k.cyl(0.11, 0.11, 0.9, jacke, 0.7, 1.35, 0.1, 6, 0, -0.7); k.cyl(0.11, 0.11, 0.7, jacke, -0.6, 1, 0.25, 6, 0, 0.7);
  glow(k.ball(0.24, '#ffd860', -0.9, 0.72, 0.3, 1, 1.2, 1, 7), 1.9); glow(k.ball(0.13, '#ffe8a0', 1.02, 1.78, 0.1, 1, 1, 1, 6), 1.1);
};
[['#4a8aff', '#ff5a3a'], ['#ff8a3a', '#4ac0ff'], ['#58c858', '#ffcf2a'], ['#c070ff', '#ff6fa8']].forEach(([a, b], i) => def('zwerg' + i, { r: 0.8, far: 170 }, zwerg(a, b)));
def('zwergenhaus', { r: 2.4, far: 200, tint: true }, (k) => {    // Pilzhaus
  k.cyl(1.4, 1.7, 2.6, '#fff0d8', 0, 1.3, 0, 12); const c = new THREE.SphereGeometry(2.6, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2); k.add(c, '#ffffff', 0, 2.3, 0, 0, 0, 0, 1, 0.9, 1);
  for (let i = 0; i < 7; i++) { const a = i * 0.9, h = 0.35 + (i % 2) * 0.35; k.ball(0.34, '#fffaf0', Math.cos(a) * 2.6 * Math.cos(h), 2.3 + 2.34 * Math.sin(h), Math.sin(a) * 2.6 * Math.cos(h), 1, 1, 1, 6); }
  k.box(0.9, 1.6, 0.2, '#7a4a2a', 0, 0.8, 1.6); for (const x of [-0.85, 0.85]) glow(k.ball(0.28, '#ffd860', x, 1.6, 1.33, 1, 1, 0.5, 7), 1.8);
});
def('tropfstein', { r: 0, flat: true, far: 170, tint: true }, (k) => { k.cone(0.7, 3.4, '#ffffff', 0, -1.4, 0, 6, Math.PI); k.cone(0.4, 2, '#e8e0ff', 0.9, -0.8, 0.3, 5, Math.PI); });
def('sternchen', { r: 0, far: 150, tint: true }, (k) => { for (const [x, y, z] of [[0, 0, 0], [1.6, -0.4, 1.2], [-1.4, -0.2, 2.2]]) glow(k.add(new THREE.OctahedronGeometry(0.17, 0), '#ffffff', x, y, z), 2.2); });

// ---- Gipfel ---------------------------------------------------------------------------
def('fernrohr', { r: 0.8, far: 180 }, (k) => { k.cyl(0.12, 0.2, 1.3, '#4a5a68', 0, 0.65, 0, 7); k.cyl(0.2, 0.28, 1.2, '#d8b040', 0, 1.5, 0, 8, Math.PI / 2 - 0.15); });
def('wolkenkissen', { r: 0, far: 420 }, (k) => { for (const [x, y, z, r] of [[0, 0, 0, 2.6], [2.6, -0.3, 0.5, 2], [-2.6, -0.2, -0.4, 2.1], [0.8, 0.2, 2, 1.9], [-0.9, 0.1, -2, 1.9]]) glow(k.ball(r, '#ffffff', x, y, z, 1, 0.62, 1, 9), 1.45); });
def('gipfelbaum', { r: 2.5, flat: true, far: 320 }, (k) => { k.cyl(0.3, 0.4, 2, '#7a5a40', 0, 1, 0, 6); k.ball(1.9, '#4fae4c', 0, 3.3, 0, 1, 1.05, 1, 8); });
def('rosenbeet', { r: 2, far: 180, tint: true }, (k) => { k.box(4, 0.35, 1.6, '#4a8a3a', 0, 0.17, 0); for (let i = 0; i < 10; i++) k.ball(0.24, '#ffffff', -1.7 + (i % 5) * 0.85, 0.48, i < 5 ? -0.4 : 0.4, 1, 1, 1, 5); });
