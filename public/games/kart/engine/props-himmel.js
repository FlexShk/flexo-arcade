// Deko-Baukasten für die Himmelreichstraßengasse. Gleiche Regeln wie props.js (Meter,
// Vorderseite nach +Z). Alle Namen beginnen mit "hr", damit sie sich mit nichts überschneiden.
import * as THREE from 'three';
import { PROPS } from './props.js';

const def = (name, opts, build) => { PROPS[name] = { name, r: 2, far: 400, tint: false, flat: false, ...opts, build }; };
const PI = Math.PI;
// Farbe heller als 1 = wirkt leuchtend
export const hell = (m, f = 1.6) => { m.material.color.multiplyScalar(f); return m; };

// Satteldach: First läuft entlang X; w = Länge, d = Tiefe, h = Höhe
export function dach(w, d, h) {
  const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(PI / 2);
  return g;
}

// ---- Dorf ----------------------------------------------------------------
def('hrHaus', { r: 7, tint: true, far: 420 }, (k) => {      // Bauernhaus mit Holzgiebel und Blumenbalkon
  k.box(9, 5.4, 9, '#ffffff', 0, 2.7, 0);
  k.add(dach(10.6, 11, 4), '#a8503c', 0, 5.3, 0, 0, PI / 2); k.add(dach(9, 9, 3.3), '#b98552', 0, 5.4, 0.12, 0, PI / 2);
  k.box(1.5, 2.3, 0.2, '#6b4526', 0, 1.15, 4.55);
  for (const x of [-2.9, 2.9]) for (const y of [1.7, 4.2]) { k.box(1.3, 1.2, 0.15, '#8fcbf2', x, y, 4.55); for (const s of [-1, 1]) k.box(0.4, 1.3, 0.12, '#3f8f52', x + s * 0.9, y, 4.6); }
  k.box(8.6, 0.2, 1.3, '#8a5a30', 0, 3.05, 5.1); k.box(8.6, 0.7, 0.12, '#9c6a3c', 0, 3.5, 5.7);
  for (let i = 0; i < 9; i++) k.ico(0.34, i % 2 ? '#ff4f6b' : '#ff8ab8', -4 + i, 3.95, 5.75);
  k.box(0.9, 1.6, 0.9, '#c9beb0', 2.4, 8, -2);
});
def('hrKirche', { r: 12, far: 600 }, (k) => {               // Dorfkirche mit Zwiebelturm
  k.box(11, 9, 20, '#fff6e2', 0, 4.5, -6); k.add(dach(20.6, 12.6, 6), '#a8503c', 0, 9, -6, 0, PI / 2);
  k.box(7, 20, 7, '#fff6e2', 0, 10, 7); k.box(7.6, 0.6, 7.6, '#e8b95a', 0, 20, 7);
  k.ball(3.6, '#3f9a86', 0, 22, 7, 1, 0.95, 1, 12); k.cyl(1.1, 1.5, 2, '#3f9a86', 0, 25.7, 7, 10); k.ball(1.4, '#3f9a86', 0, 27, 7, 1, 1, 1, 10);
  k.cyl(0.12, 0.12, 3, '#ffd23f', 0, 29.4, 7, 5); k.box(1.3, 0.2, 0.2, '#ffd23f', 0, 30, 7);
  k.cyl(1.7, 1.7, 0.2, '#ffffff', 0, 16.4, 10.55, 20, PI / 2); k.box(0.2, 1.3, 0.1, '#222222', 0, 16.9, 10.72); k.box(1, 0.2, 0.1, '#222222', 0.4, 16.4, 10.72);
  k.box(2.4, 3.8, 0.3, '#7a4a26', 0, 1.9, 10.5); k.box(1.4, 3, 0.2, '#6a88b8', 0, 9.5, 10.5);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.box(0.2, 3.6, 1.4, '#8fb4e8', s * 5.52, 5, -13 + i * 4.4);
});
def('hrMaibaum', { r: 2, far: 420 }, (k) => {
  for (let i = 0; i < 10; i++) k.cyl(0.26, 0.28, 2, i % 2 ? '#ffffff' : '#e8322e', 0, 1 + i * 2, 0, 8);
  for (const [y, r] of [[13, 2.2], [16, 1.5]]) { k.torus(r, 0.22, '#2f9e44', 0, y, 0, PI / 2); for (let i = 0; i < 6; i++) k.box(0.16, 1.4, 0.05, i % 2 ? '#ffd23f' : '#ff4f8b', Math.cos(i * 1.047) * r, y - 0.8, Math.sin(i * 1.047) * r); }
  k.cone(1.3, 3.4, '#2c8a4a', 0, 21.4, 0, 7);
});
def('hrBrunnen', { r: 4, far: 320 }, (k) => {
  k.cyl(3.2, 3.4, 0.9, '#cfc6b8', 0, 0.45, 0, 12); hell(k.cyl(2.8, 2.8, 0.1, '#5ab8f0', 0, 0.9, 0, 12), 1.3); k.cyl(0.35, 0.5, 2.6, '#cfc6b8', 0, 1.6, 0, 8); k.cyl(1.3, 0.5, 0.5, '#cfc6b8', 0, 2.9, 0, 10);
  hell(k.cone(0.8, 1.6, '#bfe8ff', 0, 3.7, 0, 7), 1.4);
});
def('hrOrgel', { r: 0, far: 600 }, (k) => {                 // Orgel als Startportal: Pfeifen links und rechts, x = quer
  const c = ['#ffcf4a', '#ff7fb0', '#6fc4ff', '#8fe07a', '#ffa14a'];
  for (const s of [-1, 1]) {
    k.box(8.4, 2.6, 3.4, '#8a5230', s * 16.4, 1.3, 0); k.box(8.8, 0.4, 3.8, '#ffd98a', s * 16.4, 2.7, 0);
    for (let i = 0; i < 6; i++) { const h = 7 + i * 1.5, x = s * (19.8 - i * 1.36); k.cyl(0.6, 0.6, h, c[i % 5], x, 2.8 + h / 2, 0, 10); k.cone(0.6, 1, c[i % 5], x, 3, 0.05, 10, PI); k.box(0.6, 0.45, 0.14, '#3a2a20', x, 4.6, -0.58); k.cyl(0.5, 0.5, 0.06, '#3a2a20', x, 2.84 + h, 0, 10); }
  }
  k.box(26.4, 1.1, 2.4, '#8a5230', 0, 11.7, 0); k.box(26.8, 0.3, 2.8, '#ffd98a', 0, 12.4, 0);
  for (let i = 0; i < 17; i++) { const h = 2 + 3.4 * Math.sin((i + 0.5) / 17 * PI), x = -10.4 + i * 1.3; k.cyl(0.42, 0.42, h, c[i % 5], x, 12.5 + h / 2, 0, 9); k.box(0.4, 0.3, 0.1, '#3a2a20', x, 13.3, -0.42); }
});

// ---- Krems-Au ----------------------------------------------------------------
def('hrWeide', { r: 4, flat: true, far: 380 }, (k) => {     // Trauerweide
  k.cyl(0.5, 0.8, 3.6, '#7d6040', 0, 1.8, 0, 6); k.ico(3.2, '#8cc65a', 0, 5.4, 0, 1.1, 0.75, 1.1);
  for (let i = 0; i < 9; i++) { const a = i * 0.7; k.cone(0.75, 4, i % 2 ? '#7ab84c' : '#9ad066', Math.cos(a) * 2.9, 3.6, Math.sin(a) * 2.9, 5, PI); }
});
def('hrStamm', { r: 2, far: 200 }, (k) => { k.cyl(0.5, 0.55, 4, '#7d5a38', 0, 0.45, 0, 8, 0, PI / 2); for (const s of [-1, 1]) k.cyl(0.42, 0.42, 0.1, '#e0bd86', s * 2.02, 0.45, 0, 8, 0, PI / 2); k.ico(0.4, '#ff5a4a', 0.8, 1.1, 0, 1, 0.5, 1); k.cyl(0.12, 0.12, 0.4, '#fff4e0', 0.8, 0.9, 0, 5); });
def('hrDamm', { r: 0, far: 300 }, (k) => {                  // Biberdamm: Haufen aus Ästen, 7 m lang (Z)
  for (let i = 0; i < 22; i++) { const a = i * 2.399, y = 0.3 + (i % 5) * 0.42; const m = k.cyl(0.16, 0.2, 3.4 + (i % 3), i % 2 ? '#8a6238' : '#a87c4a', Math.cos(a) * (1.5 - y * 0.4), y, -3.2 + i * 0.3, 5, PI / 2, 0); m.rotation.set(PI / 2 + (i % 4 - 1.5) * 0.18, a * 0.3, (i % 5 - 2) * 0.5); }
});
def('hrBiber', { r: 1, far: 200 }, (k) => {
  k.ball(0.8, '#7a4c2a', 0, 0.9, 0, 0.9, 1.1, 0.9, 9); k.ball(0.55, '#8a5a34', 0, 2, 0.2, 1, 0.9, 1, 9); k.ball(0.22, '#2a1a12', 0, 2, 0.75, 1, 0.8, 0.6, 7); k.box(0.26, 0.3, 0.08, '#ffffff', 0, 1.66, 0.7);
  for (const s of [-1, 1]) { k.ball(0.09, '#111111', s * 0.24, 2.2, 0.66, 1, 1, 1, 6); k.ball(0.16, '#7a4c2a', s * 0.42, 2.45, 0, 1, 1, 1, 6); k.ball(0.22, '#7a4c2a', s * 0.6, 1.1, 0.5, 1, 1, 1.4, 6); }
  k.box(0.9, 0.16, 1.6, '#4a3020', 0, 0.2, -1.3); k.cyl(0.9, 0.9, 0.05, '#ffd23f', 0, 2.52, 0.1, 10); k.cyl(0.5, 0.55, 0.4, '#ffd23f', 0, 2.7, 0.05, 10);   // Bauhelm
});

// ---- Wand und Gipfel -----------------------------------------------------------
def('hrPfosten', { r: 0.4, far: 260 }, (k) => { k.cyl(0.17, 0.2, 1.2, '#ffffff', 0, 0.6, 0, 6); hell(k.ball(0.3, '#ffd23f', 0, 1.35, 0, 1, 1, 1, 6), 1.2); });
def('hrPfeil', { r: 0.6, far: 260 }, (k) => {                // Schild "hinauf"
  k.cyl(0.08, 0.08, 1.6, '#8a5a30', 0, 0.8, 0, 5); k.box(1.9, 1.9, 0.12, '#2e86ff', 0, 2.5, 0);
  for (const y of [2.1, 2.65]) for (const s of [-1, 1]) k.box(0.85, 0.22, 0.06, '#ffffff', s * 0.28, y, 0.08).rotation.z = -s * 0.75;
});
def('hrWolke', { r: 6, far: 520 }, (k) => {                  // Bauschwolke, 14 m breit
  for (const [x, y, z, r, c] of [[0, 0.6, 0, 3.6, '#ffffff'], [3.6, 0, 0.8, 2.7, '#fff6ec'], [-3.7, 0, -0.5, 2.9, '#f6f8ff'], [1.4, 1.9, -1, 2.6, '#ffffff'], [-1.7, 1.7, 1, 2.4, '#fffaf0'], [5.8, -0.5, 0, 1.7, '#f6f8ff'], [-6, -0.6, 0.3, 1.8, '#fff6ec']]) hell(k.ball(r, c, x, y, z, 1, 0.75, 1, 9), 1.6);
});
def('hrTor', { r: 0, far: 600 }, (k) => {                    // goldenes Himmelstor, 26 m breit
  for (const s of [-1, 1]) {
    for (const x of [11, 14]) { hell(k.cyl(0.8, 0.95, 12, '#fff2cc', s * x, 6, 0, 12), 1.25); hell(k.box(2.2, 0.7, 2.2, '#ffcf4a', s * x, 12.2, 0), 1.25); k.box(2.3, 1, 2.3, '#e8c060', s * x, 0.3, 0); }
    hell(k.box(5.6, 0.8, 2.6, '#ffcf4a', s * 12.5, 12.9, 0), 1.25); hell(k.ball(1.2, '#ffe48a', s * 12.5, 14.4, 0, 1, 1, 1, 10), 1.3);
    // geöffnete Torflügel
    for (let i = 0; i < 6; i++) hell(k.box(0.18, 7 + i * 0.45, 0.18, '#ffcf4a', s * 10.2, 3.6 + i * 0.22, 0.6 + i * 0.95), 1.3);
    for (const y of [1.2, 6.6]) hell(k.box(0.22, 0.25, 5.6, '#ffcf4a', s * 10.2, y, 3), 1.3);
  }
  const b = hell(k.add(new THREE.TorusGeometry(11, 0.7, 7, 30, PI), '#ffcf4a', 0, 12.6, 0, 0, 0, 0, 1, 0.55), 1.3); void b;
  for (let i = 0; i < 9; i++) { const a = PI * (i + 1) / 10; hell(k.box(0.35, 2.4, 0.3, '#ffe48a', Math.cos(a) * 12.4, 12.6 + Math.sin(a) * 7.4, 0), 1.5).rotation.z = a - PI / 2; }
});
def('hrSender', { r: 8, far: 900 }, (k) => {                 // rot-weißer Funkturm, 62 m
  for (let i = 0; i < 10; i++) { const r0 = 2.6 - i * 0.2; k.cyl(r0 - 0.2, r0, 5, i % 2 ? '#ffffff' : '#e8322e', 0, 2.5 + i * 5, 0, 12); }
  k.cyl(5, 3.6, 2.2, '#e4e8f0', 0, 31, 0, 16); hell(k.cyl(5.05, 5.05, 0.9, '#7cc8ff', 0, 31.5, 0, 16), 1.3); k.cyl(4.2, 5, 0.7, '#e4e8f0', 0, 32.4, 0, 16);
  for (let i = 0; i < 6; i++) k.cyl(1.2, 1.2, 0.4, '#ffffff', Math.cos(i * 1.047) * 2.6, 39 + (i % 2) * 4, Math.sin(i * 1.047) * 2.6, 12, PI / 2);
  k.cyl(0.25, 0.4, 12, '#e8322e', 0, 56, 0, 7); hell(k.ball(0.7, '#ff4040', 0, 62, 0, 1, 1, 1, 8), 2);
  k.box(9, 3.4, 6, '#f2ead8', 0, 1.7, 5); k.box(9.6, 0.4, 6.6, '#a8503c', 0, 3.6, 5);
});
def('hrBank', { r: 1.6, far: 200 }, (k) => { k.box(2.4, 0.12, 0.6, '#a0703a', 0, 0.55, 0); k.box(2.4, 0.5, 0.1, '#a0703a', 0, 1, 0.3); for (const x of [-0.9, 0.9]) k.box(0.12, 0.55, 0.5, '#555c68', x, 0.27, 0); k.cyl(0.1, 0.14, 1.3, '#555c68', 2.1, 0.65, 0, 6); k.box(0.35, 0.35, 0.9, '#2e86ff', 2.1, 1.45, 0); });
def('hrKuh', { r: 2, far: 260 }, (k) => {
  k.box(1.3, 1.2, 2.4, '#ffffff', 0, 1.5, 0); k.box(1.33, 0.7, 0.8, '#5a3a2a', 0, 1.75, -0.4); k.box(1.34, 0.6, 0.5, '#5a3a2a', 0, 1.4, 0.8);
  k.box(0.8, 0.8, 0.9, '#ffffff', 0, 2.2, 1.6); k.box(0.7, 0.4, 0.25, '#ffb0b8', 0, 2, 2.1); for (const s of [-1, 1]) { k.box(0.45, 0.2, 0.15, '#5a3a2a', s * 0.6, 2.45, 1.4); k.cone(0.08, 0.35, '#f0e0b0', s * 0.28, 2.75, 1.4, 5); k.ball(0.08, '#111111', s * 0.25, 2.35, 2.06, 1, 1, 1, 5); }
  for (const x of [-0.45, 0.45]) for (const z of [-0.85, 0.85]) k.box(0.3, 1, 0.3, '#f0e8e0', x, 0.5, z);
  k.ball(0.35, '#ffb0b8', 0, 0.95, -0.5, 1, 0.7, 1, 7); hell(k.cyl(0.14, 0.22, 0.3, '#ffcf4a', 0, 1.65, 1.6, 7), 1.2);
});
def('hrStadl', { r: 0, far: 460 }, (k) => {                  // Heustadl zum Durchfahren, Durchfahrt entlang Z
  for (const s of [-1, 1]) {
    k.box(0.5, 6, 22, '#9c6a3c', s * 7, 3, 0); for (let i = 0; i < 6; i++) k.box(0.6, 6, 0.4, '#7a4e28', s * 7.05, 3, -10.8 + i * 4.32);
    for (const z of [-11, 11]) { k.box(2.4, 6, 0.5, '#9c6a3c', s * 5.8, 3, z); k.box(3.6, 5.6, 0.2, '#b5824c', s * 8.4, 2.9, z + Math.sign(z) * 0.4); }
    for (let i = 0; i < 4; i++) { k.box(1.4, 1.2, 3, '#e8c547', s * 6, 0.6, -7.5 + i * 5); if (i % 2) k.box(1.2, 1.1, 2.6, '#dcb83c', s * 6, 1.75, -7.5 + i * 5); }
  }
  for (const z of [-11, 11]) { k.box(14.2, 1, 0.5, '#9c6a3c', 0, 6.3, z); k.add(dach(0.5, 14, 4.6), '#b5824c', 0, 6.6, z, 0, PI / 2); hell(k.box(2, 2, 0.1, '#e8322e', 0, 8.4, z + Math.sign(z) * 0.36), 1.1); }
  for (const s of [-1, 1]) { const m = k.box(9.6, 0.35, 25, '#a8503c', s * 3.9, 9.15, 0); m.rotation.z = -s * 0.583; }
});

// ---- Autobahn ----------------------------------------------------------------
def('hrLkw', { r: 0, far: 520, tint: true }, (k) => {         // Front +Z, nur der Aufbau wird eingefärbt
  k.box(2.7, 3.3, 10, '#ffffff', 0, 2.6, -2); k.box(2.6, 2.7, 2.4, '#f0f0f0', 0, 2, 4.8); k.box(2.4, 1, 0.1, '#30506e', 0, 2.7, 6.02);
  k.box(2.2, 0.5, 13, '#2b2e38', 0, 0.75, -0.6); for (const z of [-5.5, -4, 0, 4.6]) k.cyl(0.55, 0.55, 2.7, '#20222a', 0, 0.55, z, 9, 0, PI / 2);
});

// ---- Möbelhaus -----------------------------------------------------------------
def('hrKarton', { r: 1, far: 220 }, (k) => { k.box(1.7, 1.3, 1.7, '#c99a62', 0, 0.65, 0); k.box(0.3, 1.33, 1.73, '#e8d2a0', 0, 0.66, 0); });
def('hrRegal', { r: 3, far: 300 }, (k) => {                   // Hochregal, 8 m lang (X), 9 m hoch
  for (const x of [-4, 0, 4]) for (const z of [-1.2, 1.2]) k.box(0.2, 9, 0.2, '#2e6fd0', x, 4.5, z);
  const c = ['#c99a62', '#b98850', '#d8ac74', '#5ab8ff', '#ff8ab8', '#ffd23f'];
  for (let y = 0; y < 3; y++) { k.box(8.2, 0.2, 2.6, '#ff8a2a', 0, 0.5 + y * 3, 0); for (let i = 0; i < 4; i++) { const h = 1.3 + ((i * 7 + y * 3) % 4) * 0.32; k.box(1.7, h, 2, c[(i * 5 + y * 2) % ((i + y) % 3 ? 3 : 6)], -3 + i * 2, 0.6 + y * 3 + h / 2, 0); } }
});
def('hrSofa', { r: 3, far: 220, tint: true }, (k) => { k.box(4.4, 0.8, 1.9, '#ffffff', 0, 0.75, 0); k.box(4.4, 1.3, 0.6, '#f0f0f0', 0, 1.5, -0.8); for (const s of [-1, 1]) { k.box(0.6, 1.2, 1.9, '#e6e6e6', s * 2.2, 1, 0); k.box(1, 0.7, 0.3, '#fff0a0', s * 1.2, 1.5, -0.35); } k.box(4, 0.3, 1.5, '#6b4a2b', 0, 0.2, 0); });
def('hrBett', { r: 3, far: 220, tint: true }, (k) => { k.box(3.6, 0.6, 4.6, '#8a5a30', 0, 0.5, 0); k.box(3.4, 0.5, 4.4, '#ffffff', 0, 1, 0); k.box(3.5, 0.3, 3, '#e0e0e0', 0, 1.25, 0.7); k.box(3.6, 2, 0.3, '#8a5a30', 0, 1.4, -2.3); for (const s of [-1, 1]) k.box(1.3, 0.35, 0.8, '#ffffff', s * 0.8, 1.4, -1.7); });
def('hrLampe', { r: 1.5, far: 260 }, (k) => { k.cyl(0.7, 0.8, 0.15, '#30343e', 0, 0.08, 0, 10); k.cyl(0.08, 0.08, 4, '#30343e', 0, 2, 0, 5); hell(k.cyl(0.6, 1.2, 1.3, '#ffe08a', 0, 4.3, 0, 12), 1.6); });
def('hrHaengelampe', { r: 0, far: 260 }, (k) => { k.cyl(0.05, 0.05, 3, '#30343e', 0, 1.7, 0, 4); hell(k.cyl(0.5, 1.5, 0.9, '#ffd98a', 0, 0, 0, 12), 1.7); hell(k.ball(0.5, '#ffffff', 0, -0.4, 0, 1, 0.8, 1, 8), 2); });
def('hrStapler', { r: 2, far: 220 }, (k) => { k.box(1.8, 1.2, 2.8, '#ff9f1a', 0, 1, 0); k.box(1.7, 0.12, 1.8, '#30343e', 0, 3, -0.2); for (const x of [-0.8, 0.8]) { k.box(0.1, 1.6, 0.1, '#30343e', x, 2.2, 0.6); k.box(0.14, 4, 0.14, '#555c68', x * 0.7, 2, 1.6); k.box(0.2, 0.1, 1.8, '#555c68', x * 0.7, 0.5, 2.5); for (const z of [-0.9, 0.9]) k.cyl(0.5, 0.5, 0.4, '#20222a', x * 1.1, 0.5, z, 10, 0, PI / 2); } k.box(1.6, 1.4, 1.5, '#c99a62', 0, 1.3, 2.5); k.ball(0.35, '#ffd1b0', 0, 2.4, -0.2, 1, 1, 1, 7); k.box(0.7, 0.8, 0.5, '#2e86ff', 0, 1.7, -0.2); });

// ---- Zeltkirche ----------------------------------------------------------------
def('hrZeltkirche', { r: 18, far: 620 }, (k) => {             // spitzes Zeltdach bis zum Boden, daneben ein schlanker Turm
  const g = new THREE.ConeGeometry(17, 21, 4); g.rotateY(PI / 4); k.add(g, '#5c7286', 0, 10.5, 0);
  const f = new THREE.ConeGeometry(17, 21, 4); f.rotateY(PI / 4); k.add(f, '#6d8599', 0, 10.5, 0, 0, PI / 4, 0, 0.72, 0.86, 0.72);
  // Glasgiebel mit bunten Scheiben nach vorne
  k.add(dach(1, 13, 12), '#f6f1e6', 0, 0, 11.3, 0, PI / 2); const c = ['#ff6b6b', '#ffd23f', '#5ab8ff', '#8fe07a', '#c78aff'];
  for (let y = 0; y < 5; y++) for (let i = 0; i < 5 - y; i++) hell(k.box(1.7, 1.7, 0.2, c[(i * 2 + y) % 5], (i - (4 - y) / 2) * 2, 1.3 + y * 2, 11.95), 1.25);
  hell(k.box(0.3, 5, 0.3, '#ffcf4a', 0, 23, 0), 1.2); hell(k.box(2.4, 0.3, 0.3, '#ffcf4a', 0, 23.8, 0), 1.2);
  k.box(2.6, 26, 2.6, '#f2ede2', 19, 13, 2); k.box(2.8, 3, 2.8, '#5c7286', 19, 22.5, 2); k.cone(2.2, 4, '#5c7286', 19, 28, 2, 4);
});
def('hrTraeger', { r: 0, far: 300 }, (k) => {                // Brückenrand, 4 m (X): Holzträger und Geländer
  k.box(4.05, 0.8, 0.5, '#7a5230', 0, -0.4, 0); k.box(0.22, 1.3, 0.22, '#8a5e36', -2, 0.6, 0); k.box(4.05, 0.16, 0.2, '#b5824c', 0, 1.2, 0); k.box(4.05, 0.12, 0.12, '#b5824c', 0, 0.65, 0);
});
