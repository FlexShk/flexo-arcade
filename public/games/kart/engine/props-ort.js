// Zweiter Deko-Baukasten: Ort, Land, Strand und Leute. Gleiche Regeln wie props.js
// (Meter, Vorderseite nach +Z). Zusammengehörige Kleinteile sind absichtlich zu EINEM Bauteil
// zusammengefasst (z. B. eine ganze Gartenecke), denn jedes Bauteil kostet pro Kachel einen Zeichenaufruf.
import * as THREE from 'three';
import { PROPS } from './props.js';

const def = (name, opts, build) => { PROPS[name] = { name, r: 2, far: 400, tint: false, flat: false, ...opts, build }; };
const PI = Math.PI;

// ---- Helfer ------------------------------------------------------------
// Satteldach: First läuft entlang X, w = Länge, d = Tiefe, h = Höhe
function gable(w, h, d) {
  const x = w / 2, z = d / 2;
  const A = [-x, 0, z], B = [x, 0, z], C = [x, 0, -z], D = [-x, 0, -z], E = [-x, h, 0], F = [x, h, 0];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([A, B, F, A, F, E, C, D, E, C, E, F, B, C, F, D, A, E, A, D, C, A, C, B].flat(), 3));
  g.computeVertexNormals();
  return g;
}
const SKIN = ['#ffd1b0', '#e8b08a', '#b87a52', '#ffdcc0'];
function person(k, x, z, shirt, { h = 1, y = 0, skin = 0, hair = '#5a3a22', wave = false, sit = false, pants = '#34507a' } = {}) {
  const b = y + (sit ? 0.45 : 0.75) * h;
  if (sit) k.box(0.4 * h, 0.2 * h, 0.6 * h, pants, x, b, z + 0.25 * h); else k.box(0.36 * h, 0.8 * h, 0.24 * h, pants, x, y + 0.4 * h, z);
  k.cyl(0.2 * h, 0.27 * h, 0.65 * h, shirt, x, b + 0.35 * h, z, 6);
  k.ball(0.2 * h, SKIN[skin % 4], x, b + 0.88 * h, z, 1, 1.1, 1, 6);
  k.ball(0.21 * h, hair, x, b + 0.96 * h, z - 0.05 * h, 1, 0.85, 1, 6);
  for (const sg of [-1, 1]) {
    const up = wave && sg > 0;
    k.box(0.11 * h, 0.55 * h, 0.11 * h, up ? SKIN[skin % 4] : shirt, x + sg * 0.32 * h, b + (up ? 0.85 : 0.35) * h, z).rotation.z = up ? -0.35 : sg * 0.2;
  }
}
const wheels = (k, xs, zs, r = 0.36, c = '#1e2026') => { for (const x of xs) for (const z of zs) { k.cyl(r, r, 0.26, c, x, r, z, 9, 0, PI / 2); k.cyl(r * 0.5, r * 0.5, 0.28, '#c9ced8', x, r, z, 6, 0, PI / 2); } };
const flowerBox = (k, w, x, y, z) => {
  k.box(w, 0.28, 0.3, '#8a5a30', x, y, z);
  const n = Math.round(w / 0.4); for (let i = 0; i < n; i++) k.ico(0.2, i % 3 ? '#ff3d6a' : '#ff9ec7', x - w / 2 + (i + 0.5) * w / n, y + 0.24, z + 0.05);
};
// Fenster mit Rahmen, Sprosse und Läden
function win(k, x, y, z, w = 1.3, h = 1.3, shutter = null) {
  k.box(w + 0.24, h + 0.24, 0.12, '#ffffff', x, y, z); k.box(w, h, 0.16, '#6fb7e8', x, y, z + 0.02); k.box(0.08, h, 0.2, '#ffffff', x, y, z + 0.02);
  if (shutter) for (const sg of [-1, 1]) k.box(0.5, h + 0.2, 0.14, shutter, x + sg * (w / 2 + 0.38), y, z + 0.02);
}

// ---- Häuser ------------------------------------------------------------
// Einfamilienhaus, Giebel zur Straße, Holzbalkon mit Blumen
def('houseBalcony', { r: 7, tint: true, far: 430 }, (k) => {
  k.box(9, 5.4, 9, '#ffffff', 0, 2.7, 0); k.box(9.1, 0.7, 9.1, '#b9b2a6', 0, 0.35, 0);
  k.add(gable(10.6, 3.6, 10.6), '#b5533c', 0, 5.3, 0, 0, PI / 2);
  k.add(gable(9, 3.2, 8.8), '#d8b48a', 0, 5.45, 0.55, 0, PI / 2);           // Holzgiebel
  k.box(8.6, 0.2, 1.5, '#8a5a30', 0, 3.1, 5.1); k.box(8.6, 0.12, 0.12, '#8a5a30', 0, 4.1, 5.8);
  for (let i = 0; i < 13; i++) k.box(0.22, 0.9, 0.07, '#a0703a', -4.2 + i * 0.7, 3.65, 5.8);
  flowerBox(k, 7.6, 0, 4.15, 5.95);
  k.box(1.3, 2.3, 0.2, '#6b3f22', -2.6, 1.2, 4.55); k.box(1.9, 0.25, 1.2, '#cfc8ba', -2.6, 0.12, 5.1);
  win(k, 1.4, 1.7, 4.55, 2.2, 1.3, '#4c8a5a');
  win(k, -2, 4.3, 4.55, 1.3, 1.5); win(k, 2, 4.3, 4.55, 1.3, 1.5); win(k, 0, 6.9, 4.98, 1, 1);
  for (const sg of [-1, 1]) for (const z of [-2.4, 1.8]) k.box(0.15, 1.3, 1.4, '#6fb7e8', sg * 4.5, 1.8, z);
  k.box(0.8, 2.2, 0.8, '#a8503e', 2.4, 8.4, -2.4); k.box(1, 0.18, 1, '#5a5a62', 2.4, 9.5, -2.4);
});
// Haus mit Walmdach-Optik quer, Garage, Photovoltaik und Satellitenschüssel
def('houseGarage', { r: 7, tint: true, far: 430 }, (k) => {
  k.box(9.4, 5, 7.6, '#ffffff', -1.4, 2.5, 0); k.box(9.5, 0.6, 7.7, '#9a948a', -1.4, 0.3, 0);
  k.add(gable(10.4, 3.4, 9), '#5d6270', -1.4, 4.9, 0);
  for (let i = 0; i < 4; i++) { const p = k.box(1.5, 0.1, 2.9, '#1d3f8f', -4.2 + i * 1.7, 6.75, 2.35); p.rotation.x = 0.647; }
  k.box(4.2, 3, 6, '#e8e4dc', 5.4, 1.5, 0.4); k.box(4.6, 0.3, 6.5, '#5d6270', 5.4, 3.1, 0.4);
  k.box(3, 2.3, 0.15, '#f8f8f8', 5.4, 1.2, 3.45); for (let i = 0; i < 4; i++) k.box(3, 0.05, 0.18, '#b8bcc6', 5.4, 0.5 + i * 0.5, 3.46);
  k.box(1.3, 2.3, 0.2, '#2f6f8a', -0.4, 1.2, 3.85); k.box(2.2, 0.15, 1.4, '#5d6270', -0.4, 2.7, 4.3);
  win(k, -3.9, 1.8, 3.8, 2, 1.3); win(k, -4, 4, 3.8, 1.4, 1.1, '#c0563e'); win(k, 1.2, 4, 3.8, 1.4, 1.1, '#c0563e'); win(k, -1.4, 4, 3.8, 1.2, 1.1);
  flowerBox(k, 2.2, -3.9, 1, 4.05);
  k.box(0.8, 1.8, 0.8, '#a8503e', -4.4, 8, -1); k.ball(0.4, '#e8eaf0', 2.6, 6.2, 3.2, 1, 1, 0.4, 7);
});
// Reihenhaus der zweiten Reihe (weit weg, daher einfach)
def('houseFar', { r: 6, tint: true, far: 460 }, (k) => {
  k.box(9, 5, 8, '#ffffff', 0, 2.5, 0); k.add(gable(10, 3.6, 9.4), '#b0573f', 0, 4.9, 0);
  for (const x of [-2.6, 0, 2.6]) for (const y of [1.6, 3.8]) k.box(1.1, 1.1, 0.1, '#6fb7e8', x, y, 4.03);
  k.box(0.8, 1.6, 0.8, '#8c4a3a', 2, 8, -1);
});

// ---- Gartenecken (je ein Bauteil) ----------------------------------------
def('gardenPool', { r: 3, far: 210 }, (k) => {
  k.cyl(2.3, 2.3, 1, '#4aa8e8', 0, 0.5, 0, 14); k.cyl(2.12, 2.12, 0.04, '#8fe0ff', 0, 1.02, 0, 14); k.torus(2.25, 0.1, '#ffffff', 0, 1.02, 0, PI / 2);
  person(k, 0.7, 0.3, '#ff7a1a', { y: 0.35, h: 0.8, wave: true }); k.torus(0.45, 0.16, '#ff4f8b', -0.9, 1.08, -0.5, PI / 2); k.ball(0.3, '#ffd23f', -0.4, 1.3, 0.9, 1, 1, 1, 7);
  for (const x of [-0.25, 0.25]) k.cyl(0.04, 0.04, 1.6, '#c9ced8', 2.4, 0.8, x, 4); for (let i = 0; i < 3; i++) k.box(0.06, 0.05, 0.5, '#c9ced8', 2.4, 0.4 + i * 0.4, 0);
});
def('gardenTable', { r: 3, far: 210 }, (k) => {       // Grillfest
  k.box(2.4, 0.1, 1.1, '#a0703a', 0, 0.85, 0); for (const x of [-1, 1]) k.box(0.1, 0.85, 0.9, '#8a5a30', x, 0.42, 0);
  for (const z of [-1, 1]) k.box(2.4, 0.08, 0.35, '#a0703a', 0, 0.5, z);
  k.cyl(0.05, 0.05, 2.8, '#eeeeee', 0, 1.4, 0, 5); for (let i = 0; i < 2; i++) k.cone(1.9 - i * 0.7, 0.45, i ? '#ffffff' : '#ff7a4a', 0, 2.7 + i * 0.22, 0, 8);
  person(k, -0.6, -1, '#2e86ff', { sit: true, y: 0.1 }); person(k, 0.6, -1, '#ffd23f', { sit: true, y: 0.1, skin: 1, hair: '#e0b050' });
  k.ball(0.45, '#26262c', 2.7, 1, 0.3, 1, 0.7, 1, 8); for (let i = 0; i < 3; i++) k.cyl(0.03, 0.03, 0.9, '#444', 2.7 + Math.cos(i * 2.1) * 0.3, 0.45, 0.3 + Math.sin(i * 2.1) * 0.3, 4);
  person(k, 2.7, -0.7, '#ffffff', { skin: 0, hair: '#999' });
  for (const [x, c] of [[-0.7, '#ff4f4f'], [0.1, '#7ccf4e'], [0.7, '#ffd23f']]) k.cyl(0.16, 0.12, 0.2, c, x, 1, 0.1, 6);
});
def('gardenWash', { r: 2.5, far: 200 }, (k) => {      // Wäscheleine
  for (const x of [-2.3, 2.3]) { k.cyl(0.06, 0.06, 2.2, '#9aa0aa', x, 1.1, 0, 5); k.box(0.06, 0.06, 1, '#9aa0aa', x, 2.15, 0); }
  for (const z of [-0.4, 0.4]) k.box(4.6, 0.03, 0.03, '#ffffff', 0, 2.15, z);
  const c = ['#ff4f8b', '#ffffff', '#2e86ff', '#ffd23f', '#9b59ff', '#ffffff'];
  for (let i = 0; i < 6; i++) k.box(0.55, i % 2 ? 1.1 : 0.7, 0.04, c[i], -1.8 + i * 0.72, 2.12 - (i % 2 ? 0.55 : 0.35), i % 2 ? 0.4 : -0.4);
  k.cyl(0.4, 0.3, 0.4, '#e8c98a', 1.2, 0.2, 1, 7);
});
def('gardenVeg', { r: 3, far: 200 }, (k) => {         // Gemüsebeete mit Glashaus und Vogelscheuche-Stangen
  for (let b = 0; b < 3; b++) {
    k.box(3.6, 0.35, 0.95, '#8a5a30', -0.6, 0.17, -1.5 + b * 1.5); k.box(3.4, 0.37, 0.75, '#5a3a22', -0.6, 0.18, -1.5 + b * 1.5);
    for (let i = 0; i < 6; i++) b === 1 ? (k.cyl(0.04, 0.04, 1.2, '#b08a5a', -2 + i * 0.56, 0.8, 0, 4), k.ico(0.24, '#4aa84a', -2 + i * 0.56, 0.9, 0), k.ico(0.12, '#ff3b2f', -1.85 + i * 0.56, 0.75, 0.2)) : k.ico(0.24, b ? '#8fd45a' : '#b05ad0', -2 + i * 0.56, 0.45, -1.5 + b * 1.5);
  }
  k.box(2, 1.7, 3, '#c8ecf4', 2.9, 0.85, 0); k.add(gable(3.1, 0.8, 2.2), '#dff6fb', 2.9, 1.7, 0, 0, PI / 2);
  for (const z of [-1.5, 0, 1.5]) for (const x of [1.9, 3.9]) k.box(0.08, 1.75, 0.08, '#ffffff', x, 0.87, z);
});
def('gardenPlay', { r: 3.5, far: 230 }, (k) => {      // Schaukel, Rutsche, spielende Kinder
  for (const x of [-3, 0]) for (const z of [-1, 1]) k.cyl(0.08, 0.08, 2.9, '#c97a3a', x, 1.3, z * 0.55, 5, -z * 0.4);
  k.box(3.3, 0.14, 0.14, '#c97a3a', -1.5, 2.6, 0);
  for (const [x, a] of [[-2.2, 0.4], [-0.9, -0.3]]) { for (const s of [-0.22, 0.22]) k.box(0.03, 1.9, 0.03, '#eeeeee', x + s, 1.7, Math.sin(a) * 0.9).rotation.x = -a; k.box(0.55, 0.06, 0.3, '#ff4f4f', x, 0.8, Math.sin(a) * 1.8); }
  person(k, -2.2, 0.7, '#3ccf4e', { h: 0.65, sit: true, y: 0.55, hair: '#e0b050' });
  k.box(1.1, 0.12, 1.1, '#2e86ff', 1.6, 1.7, -1); for (const x of [1.1, 2.1]) for (const z of [-1.5, -0.5]) k.box(0.1, 2.6, 0.1, '#ffd23f', x, 1.3, z);
  k.add(gable(1.4, 0.7, 1.4), '#ff4f4f', 1.6, 2.6, -1); k.box(0.7, 0.08, 2.7, '#ffd23f', 1.6, 0.9, 0.7).rotation.x = 0.68;
  person(k, 3.1, 1.2, '#ff4f8b', { h: 0.7, wave: true, skin: 2, hair: '#222' }); k.ball(0.3, '#ffffff', 2.6, 0.3, 2, 1, 1, 1, 7);
});
def('dogHouse', { r: 1.5, far: 160 }, (k) => {        // Hundehütte mit Hund
  k.box(1.3, 1, 1.4, '#c97a3a', 0, 0.5, 0); k.add(gable(1.7, 0.6, 1.6), '#8a3a2c', 0, 1, 0, 0, PI / 2); k.box(0.6, 0.7, 0.05, '#2a1a10', 0, 0.4, 0.71);
  k.box(0.4, 0.4, 0.9, '#c89a5a', 1.3, 0.55, 0.7); k.box(0.38, 0.38, 0.4, '#c89a5a', 1.3, 0.95, 1.2); k.box(0.2, 0.16, 0.2, '#ffffff', 1.3, 0.88, 1.48); k.ball(0.06, '#111', 1.3, 0.94, 1.6, 1, 1, 1, 5);
  for (const s of [-1, 1]) { k.box(0.1, 0.3, 0.14, '#7a4a22', 1.3 + s * 0.22, 0.95, 1.15); for (const z of [0.4, 1]) k.box(0.1, 0.4, 0.1, '#c89a5a', 1.3 + s * 0.13, 0.2, z); }
  k.box(0.08, 0.4, 0.08, '#c89a5a', 1.3, 0.9, 0.25).rotation.x = -0.5;
});
def('gateStuff', { r: 1.2, far: 170 }, (k) => {       // Mülltonnen, Fahrrad, Blumentöpfe am Gartentor
  [['#d8322e', 0], ['#f0c020', 0.75], ['#4a4e58', 1.5]].forEach(([c, x]) => { k.box(0.6, 1, 0.65, '#4a4e58', x, 0.55, 0); k.box(0.66, 0.12, 0.72, c, x, 1.1, 0); });
  for (const z of [0, 1.15]) k.torus(0.36, 0.05, '#26262c', -1.2, 0.38, z - 0.5, 0).rotation.y = PI / 2;
  k.box(0.06, 0.06, 1.05, '#e8322e', -1.2, 0.72, 0.05); k.box(0.06, 0.6, 0.06, '#e8322e', -1.2, 0.6, 0.45); k.box(0.5, 0.06, 0.06, '#26262c', -1.2, 1.05, 0.55); k.box(0.16, 0.08, 0.3, '#26262c', -1.2, 0.9, -0.3);
});
def('gardenWall', { r: 0.4, far: 300 }, (k) => {      // Gartenmauer mit Blumen, 4 m
  k.box(4.1, 0.9, 0.4, '#d8cdb8', 0, 0.45, 0); k.box(4.15, 0.12, 0.55, '#a89c88', 0, 0.95, 0); k.box(0.5, 1.25, 0.55, '#c4b8a2', -2, 0.62, 0);
  const c = ['#ff4f8b', '#ffffff', '#ffd23f', '#b05ad0'];
  for (let i = 0; i < 5; i++) { k.ico(0.34, '#4aa84a', -1.4 + i * 0.75, 1.15, 0); k.ico(0.17, c[i % 4], -1.3 + i * 0.75, 1.42, 0.12); }
});

// ---- Fahrzeuge (Länge entlang Z, Front +Z) ----------------------------------
def('car', { r: 2.4, far: 300, tint: true }, (k) => {
  k.box(1.8, 0.6, 4.1, '#ffffff', 0, 0.72, 0); k.box(1.72, 0.2, 3.7, '#ffffff', 0, 1.08, 0); k.box(1.55, 0.6, 2, '#20303f', 0, 1.42, -0.3); k.box(1.45, 0.1, 1.7, '#ffffff', 0, 1.76, -0.3);
  for (const s of [-1, 1]) { k.box(0.4, 0.2, 0.06, '#fff6c2', s * 0.62, 0.85, 2.06); k.box(0.4, 0.2, 0.06, '#c01818', s * 0.62, 0.85, -2.06); }
  k.box(1.85, 0.16, 4.2, '#30343e', 0, 0.45, 0); wheels(k, [-0.82, 0.82], [-1.25, 1.3]);
});
def('van', { r: 3, far: 320, tint: true }, (k) => {
  k.box(2.1, 2.1, 5.2, '#ffffff', 0, 1.6, -0.2); k.box(2, 1.1, 0.7, '#ffffff', 0, 1.1, 2.6); k.box(1.9, 0.8, 0.1, '#20303f', 0, 2.05, 2.42); k.box(2.14, 0.7, 1, '#20303f', 0, 2, 1.7);
  k.box(2.14, 0.3, 5, '#555b68', 0, 0.6, 0); wheels(k, [-0.95, 0.95], [-1.7, 1.8], 0.42);
  for (const s of [-1, 1]) k.box(0.35, 0.25, 0.06, '#fff6c2', s * 0.7, 1.05, 2.97);
});
def('camper', { r: 4, far: 300, tint: true }, (k) => { // Wohnwagen mit Vorzelt und Campingstühlen
  k.box(5.2, 2.3, 2.2, '#ffffff', 0, 1.65, 0); k.box(5.24, 0.4, 2.24, '#4aa8a0', 0, 1.3, 0); k.box(1.4, 0.8, 0.1, '#6fb7e8', -1.4, 2.1, 1.12); k.box(0.8, 1.9, 0.1, '#d8dce4', 0.6, 1.5, 1.12);
  k.cyl(0.4, 0.4, 2.3, '#222', 0, 0.4, 0, 9, PI / 2); k.box(1.2, 0.1, 0.1, '#666', 3.1, 0.6, 0);
  for (let i = 0; i < 6; i++) k.box(0.8, 0.06, 2.4, i % 2 ? '#ffffff' : '#ff7a4a', -2 + i * 0.8, 2.75, 2.2).rotation.x = 0.14;
  for (const x of [-2.3, 2.3]) k.cyl(0.04, 0.04, 2.5, '#eee', x, 1.25, 3.3, 4);
  k.box(1, 0.06, 0.8, '#ffffff', -1, 0.75, 2.4); k.cyl(0.04, 0.04, 0.75, '#888', -1, 0.37, 2.4, 4); person(k, 0.4, 2.5, '#9b59ff', { sit: true });
});
def('tent', { r: 2.5, far: 240, tint: true }, (k) => { k.add(gable(4, 2.1, 3), '#ffffff', 0, 0, 0, 0, PI / 2); k.add(gable(0.1, 1.5, 1.3), '#30303a', 0, 0, 2, 0, PI / 2); });

// ---- Straßenmöbel ----------------------------------------------------------
def('board', { r: 0.6, far: 300 }, (k) => { k.box(1, 1, 0.1, '#c8ccd4', 0, 0, 0); });               // Rückwand für Schilder, wird skaliert
def('signPost', { r: 0.4, far: 260 }, (k) => { k.cyl(0.07, 0.07, 1, '#8a909c', 0, 0.5, 0, 6); });     // Höhe per Skalierung
def('bunting', { r: 0, far: 300 }, (k) => {          // Wimpelkette quer über die Straße (20,6 m)
  for (const s of [-1, 1]) { k.cyl(0.12, 0.15, 7.6, '#f4f4f4', s * 10.2, 3.8, 0, 6); k.ball(0.25, '#ffd23f', s * 10.2, 7.7, 0, 1, 1, 1, 6); }
  const c = ['#ff4f8b', '#ffd23f', '#2e86ff', '#3ccf4e', '#ff7a1a', '#ffffff'], n = 26;
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * 2 - 1, y = 6 + 1.4 * t * t; k.box(0.82, 0.05, 0.05, '#ffffff', t * 10.2, y, 0).rotation.z = Math.atan(0.27 * t); k.cone(0.34, 0.8, c[i % 6], t * 10.2, y - 0.42, 0, 4, PI); }
});
def('gantry', { r: 0, far: 420 }, (k) => {           // Schilderbrücke über die breite Straße
  for (const s of [-1, 1]) k.box(0.5, 8.6, 0.5, '#9aa0aa', s * 14, 4.3, 0);
  for (const y of [7.2, 8.4]) k.box(28, 0.2, 0.3, '#9aa0aa', 0, y, 0); for (let i = 0; i < 14; i++) k.box(0.12, 1.4, 0.12, '#9aa0aa', -13 + i * 2, 7.8, 0).rotation.z = i % 2 ? 0.7 : -0.7;
});
def('bench', { r: 1.5, far: 180 }, (k) => { k.box(2, 0.1, 0.5, '#a0703a', 0, 0.5, 0); k.box(2, 0.4, 0.08, '#a0703a', 0, 0.95, -0.25); for (const x of [-0.8, 0.8]) k.box(0.1, 0.5, 0.45, '#3d4250', x, 0.25, 0); k.cyl(0.28, 0.24, 0.8, '#3c9a5a', 1.6, 0.4, 0, 7); person(k, -0.4, -0.05, '#4ab0a8', { sit: true, y: 0.05, hair: '#dddddd' }); });
def('people', { r: 1.6, far: 220 }, (k) => {          // winkende Familie
  person(k, -1, 0, '#2e86ff', { wave: true }); person(k, 0, 0.2, '#ff4f8b', { skin: 1, hair: '#e0b050', wave: true, pants: '#6a4a8a' }); person(k, 0.8, 0.5, '#ffd23f', { h: 0.62, wave: true, skin: 3 }); person(k, 1.5, 0.1, '#3ccf4e', { h: 0.7, skin: 2, hair: '#222' });
  k.ball(0.3, '#ff4a4a', 1.75, 2.4, 0.1, 1, 1.2, 1, 7); k.box(0.02, 1.2, 0.02, '#ffffff', 1.75, 1.6, 0.1);
});
def('people2', { r: 1.6, far: 220 }, (k) => {         // Radfahrer-Paar mit Fahne
  person(k, -0.9, 0, '#ff7a1a', { skin: 2, hair: '#222', wave: true }); person(k, 0.3, 0, '#9b59ff', { hair: '#8a3a1a' }); person(k, 1.3, 0.3, '#4ad0c8', { h: 0.75, wave: true });
  k.cyl(0.03, 0.03, 2.4, '#eee', 0.7, 1.6, 0.15, 4); k.box(1, 0.22, 0.03, '#e8202a', 1.2, 2.7, 0.15); k.box(1, 0.22, 0.03, '#ffffff', 1.2, 2.48, 0.15); k.box(1, 0.22, 0.03, '#e8202a', 1.2, 2.26, 0.15);
});

// ---- Land ----------------------------------------------------------------
def('farm', { r: 17, far: 520 }, (k) => {            // Vierkanthof, wie sie in Oberösterreich stehen
  const w = 26, d = 24, t = 7;
  for (const [x, z, a, b] of [[0, d / 2 - t / 2, w, 0], [0, -d / 2 + t / 2, w, 0], [-w / 2 + t / 2, 0, d, 1], [w / 2 - t / 2, 0, d, 1]]) {
    k.box(b ? t : a, 6, b ? a : t, '#fff4dc', x, 3, z); k.add(gable(a + 1.2, 3.6, t + 1.4), b ? '#a04a36' : '#ab5039', x, 5.9, z, 0, b ? PI / 2 : 0);
  }
  const z = d / 2;
  k.cyl(2, 2, 0.2, '#6b4a2b', 0, 3.2, z + 0.05, 14, PI / 2); k.box(4, 3.2, 0.25, '#6b4a2b', 0, 1.6, z + 0.05); k.box(0.1, 4.6, 0.3, '#4a3018', 0, 2.4, z + 0.08);
  for (const x of [-10.5, -7.5, -4.5, 4.5, 7.5, 10.5]) { win(k, x, 4.3, z, 1.2, 1.2, '#4c8a5a'); flowerBox(k, 1.6, x, 3.5, z + 0.2); win(k, x, 1.7, z, 1.2, 1.2); }
  for (const s of [-1, 1]) for (const zz of [-8, -4, 0, 4, 8]) { k.box(0.15, 1.2, 1.2, '#6fb7e8', s * w / 2, 4.2, zz); k.box(0.15, 1.2, 1.2, '#6fb7e8', s * w / 2, 1.7, zz); }
  k.cyl(2, 2, 11, '#c8ced8', 17, 5.5, -7, 12); k.ball(2, '#a8b0bc', 17, 11, -7, 1, 0.6, 1, 10);       // Silo
  k.cyl(1.4, 1.9, 1.3, '#6b4a2b', -16, 0.6, 8, 8);                                                      // Misthaufen mit Hahn
  k.ball(0.35, '#ffffff', -16, 1.6, 8, 1, 1, 1.3, 7); k.ball(0.2, '#ffffff', -16, 2.1, 8.4, 1, 1, 1, 6); k.box(0.06, 0.22, 0.25, '#e8202a', -16, 2.35, 8.4); k.cone(0.07, 0.2, '#ffa41b', -16, 2.1, 8.65, 5, PI / 2); k.cone(0.25, 0.7, '#2c5a4a', -16, 1.95, 7.5, 5, -0.6);
});
def('cow', { r: 1.8, far: 230 }, (k) => {
  k.box(0.9, 0.9, 1.9, '#ffffff', 0, 1.1, 0); k.box(0.93, 0.5, 0.6, '#4a3226', 0, 1.3, -0.4); k.box(0.93, 0.4, 0.4, '#4a3226', 0, 1.1, 0.6); k.box(0.5, 0.55, 0.6, '#4a3226', 0, 1.55, 1.2); k.box(0.44, 0.3, 0.25, '#ffb8b0', 0, 1.42, 1.55);
  for (const s of [-1, 1]) { for (const z of [-0.7, 0.7]) k.box(0.2, 0.7, 0.2, '#ffffff', s * 0.3, 0.35, z); k.cone(0.06, 0.25, '#e8dcc0', s * 0.2, 1.95, 1.15, 4); k.box(0.3, 0.12, 0.08, '#4a3226', s * 0.38, 1.7, 1.05); }
  k.box(0.35, 0.2, 0.35, '#ffb8b0', 0, 0.6, -0.45); k.box(0.06, 0.8, 0.06, '#4a3226', 0, 1.1, -1);
});
def('sunflower', { r: 1, far: 170 }, (k) => {          // sparsam: wird hundertfach gezeichnet
  for (const [x, z, h] of [[0, 0, 2.2], [1.1, 0.6, 1.9], [-0.8, 1, 2]]) { k.cyl(0.05, 0.07, h, '#5a9a3a', x, h / 2, z, 3); k.cone(0.46, 0.12, '#ffc81f', x, h, z + 0.04, 8, 1.3); k.cone(0.2, 0.1, '#5a3418', x, h + 0.02, z + 0.12, 5, 1.3); k.cone(0.34, 0.6, '#6cb040', x, h * 0.5, z, 3, 0.4); }
});
def('flowerBed', { r: 1.2, far: 160, flat: true }, (k) => { const c = ['#ff4f8b', '#ffd23f', '#ffffff', '#9b59ff', '#ff7a1a']; k.cone(0.95, 0.35, '#5a9a3a', 0, 0.17, 0, 7); for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.25 + (i % 3) * 0.3; k.ico(0.2, c[i % 5], Math.cos(a) * r, 0.5 - r * 0.2, Math.sin(a) * r); } });
def('poppies', { r: 0.8, far: 130 }, (k) => { for (let i = 0; i < 8; i++) { const a = i * 2.4, r = 0.3 + (i % 4) * 0.35; k.cone(0.07, 0.6, '#5a9a3a', Math.cos(a) * r, 0.3, Math.sin(a) * r, 3); k.ico(0.15, i % 3 ? '#ff3b2f' : '#4a7aff', Math.cos(a) * r, 0.65, Math.sin(a) * r); } });
def('grain', { r: 1, far: 150 }, (k) => { for (let i = 0; i < 9; i++) k.cone(0.34, 1.1 + (i % 3) * 0.15, i % 2 ? '#f0cf5a' : '#e0b840', (i % 3 - 1) * 1.05 + (i % 2) * 0.2, 0.55, (Math.floor(i / 3) - 1) * 1.05, 3); });
def('scarecrow', { r: 1, far: 240 }, (k) => { k.box(0.12, 2.8, 0.12, '#8a5a30', 0, 1.4, 0); k.box(2.4, 0.12, 0.12, '#8a5a30', 0, 2, 0); k.box(0.9, 1.1, 0.4, '#3f6fb0', 0, 1.7, 0); for (const s of [-1, 1]) { k.box(0.7, 0.35, 0.35, '#c0453a', s * 0.75, 2, 0); k.cone(0.2, 0.4, '#e8c547', s * 1.25, 2, 0, 5, 0, s * PI / 2); } k.ball(0.34, '#e8c98a', 0, 2.65, 0, 1, 1, 1, 7); k.cyl(0.65, 0.65, 0.06, '#7a4a22', 0, 2.9, 0, 9); k.cone(0.4, 0.6, '#7a4a22', 0, 3.2, 0, 7); });
def('raisedHide', { r: 2, far: 340 }, (k) => { for (const x of [-0.8, 0.8]) for (const z of [-0.8, 0.8]) k.box(0.16, 4, 0.16, '#6b4a2b', x, 2, z); k.box(2, 1.2, 2, '#8a5a30', 0, 4.5, 0); k.box(1.6, 0.4, 2.04, '#22180e', 0, 4.7, 0); k.add(gable(2.5, 0.8, 2.5), '#4a6a3a', 0, 5.1, 0); for (let i = 0; i < 7; i++) k.box(0.7, 0.07, 0.07, '#a0703a', 0, 0.5 + i * 0.5, 1.7 - i * 0.12); for (const x of [-0.35, 0.35]) k.box(0.08, 4, 0.08, '#a0703a', x, 2, 1.3).rotation.x = -0.23; });
def('marterl', { r: 1.2, far: 240 }, (k) => { k.box(1.1, 0.4, 1.1, '#b8b0a2', 0, 0.2, 0); k.box(0.7, 1.7, 0.7, '#fff8ea', 0, 1.2, 0); k.box(1, 1, 0.9, '#fff8ea', 0, 2.5, 0); k.box(0.65, 0.7, 0.1, '#7ab0e0', 0, 2.5, 0.42); k.add(gable(1.3, 0.6, 1.3), '#a04a36', 0, 3, 0, 0, PI / 2); k.box(0.06, 0.5, 0.06, '#d8a830', 0, 3.8, 0); k.box(0.3, 0.06, 0.06, '#d8a830', 0, 3.85, 0); for (const x of [-0.4, 0, 0.4]) k.ico(0.2, x ? '#ff4f8b' : '#ffd23f', x, 0.55, 0.65); });
def('pylon', { r: 3, far: 500 }, (k) => {             // Strommast
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const b = k.box(0.22, 20.2, 0.22, '#8f98a6', x * 0.95, 10, z * 0.95); b.rotation.set(-z * 0.055, 0, x * 0.055); }
  for (let i = 0; i < 6; i++) { const w = 3.4 - i * 0.42; k.box(w, 0.12, w, '#8f98a6', 0, 2 + i * 3, 0); }
  k.box(11, 0.3, 0.4, '#8f98a6', 0, 16.5, 0); k.box(8, 0.3, 0.4, '#8f98a6', 0, 19, 0);
  for (const x of [-5.2, 5.2]) k.cyl(0.12, 0.12, 0.9, '#7a3a2a', x, 16, 0, 5); for (const x of [-3.8, 3.8]) k.cyl(0.12, 0.12, 0.9, '#7a3a2a', x, 18.5, 0, 5);
});
def('grove', { r: 9, flat: true, far: 460 }, (k) => { // Waldstück für die Ferne
  const g = ['#2f8a42', '#3a9a4a', '#2a7a3c', '#4aa850'];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1 + i * 0.85, h = 6 + (i * 37 % 5); if (i % 3 === 0) k.cone(2.4, h + 4, g[2], Math.cos(a) * r, (h + 4) / 2 + 0.6, Math.sin(a) * r, 6); else k.ico(2.9, g[i % 4], Math.cos(a) * r, h * 0.6, Math.sin(a) * r, 1, h / 5, 1); }
});
def('windTower', { r: 3, far: 900 }, (k) => { k.cyl(0.55, 1.1, 38, '#f4f6fa', 0, 19, 0, 9); k.box(1.6, 1.6, 4, '#f4f6fa', 0, 38.5, 0); });
def('windRotor', { r: 0, far: 900 }, (k) => { k.ball(1, '#e0e4ec', 0, 0, 0, 1, 1, 1, 7); for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; k.box(1.1, 15, 0.25, '#ffffff', -Math.sin(a) * 8, Math.cos(a) * 8, 0).rotation.z = a; k.box(1.12, 2, 0.27, '#e8202a', -Math.sin(a) * 13.5, Math.cos(a) * 13.5, 0).rotation.z = a; } });

// ---- Wiener Straße / Bahn -----------------------------------------------------
def('fuelStation', { r: 11, far: 420 }, (k) => {      // Tankstelle (erfunden)
  k.box(20, 0.12, 15, '#a4a8b2', 0, 0.02, 1); k.box(15, 0.9, 8, '#ff7a1a', 0, 5.4, 3); k.box(15.1, 0.3, 8.1, '#ffffff', 0, 5.4, 3);
  for (const x of [-5, 5]) { k.box(0.5, 5, 0.5, '#e8eaf0', x, 2.5, 3); k.box(1.6, 0.25, 3, '#d0d4dc', x, 0.15, 3); for (const z of [2, 4]) { k.box(0.9, 1.8, 0.6, '#ffffff', x, 1.1, z); k.box(0.7, 0.4, 0.64, '#20303f', x, 1.6, z); } }
  k.box(12, 3.6, 5, '#ffffff', 0, 1.8, -4.5); k.box(12.4, 0.6, 5.4, '#ff7a1a', 0, 3.8, -4.5); k.box(9, 2, 0.1, '#6fb7e8', -1, 1.5, -1.96); k.box(1.4, 2.4, 0.12, '#20303f', 4.6, 1.2, -1.95);
});
def('shop', { r: 11, far: 420, tint: true }, (k) => { // Geschäft mit Markise und Parkplatz
  k.box(18, 5, 10, '#ffffff', 0, 2.5, -2); k.box(18.6, 0.7, 10.6, '#5d6270', 0, 5.2, -2); k.box(14, 2.6, 0.15, '#6fb7e8', 0, 1.6, 3.05); for (let i = 0; i < 6; i++) k.box(0.15, 2.7, 0.2, '#ffffff', -7 + i * 2.8, 1.6, 3.06);
  for (let i = 0; i < 12; i++) k.box(1.25, 0.1, 1.7, i % 2 ? '#ffffff' : '#ff5a5a', -6.9 + i * 1.25, 3.2, 3.8).rotation.x = 0.3;
  for (const x of [-7, -5.6]) { k.box(1.1, 0.7, 0.9, '#a0703a', x, 0.5, 4.6); for (let i = 0; i < 4; i++) k.ico(0.24, x < -6 ? '#ff4a3a' : '#7ccf4e', x - 0.3 + (i % 2) * 0.6, 0.95, 4.4 + (i > 1) * 0.4); }
});
def('noiseWall', { r: 1, far: 320 }, (k) => { for (let i = 0; i < 2; i++) k.box(4.9, 3, 0.2, i ? '#7fb8a8' : '#94c8b4', -2.5 + i * 5, 1.5, 0); k.box(0.3, 3.3, 0.35, '#7a808c', -5, 1.65, 0); k.ico(0.9, '#4aa84a', -3, 0.5, 0.6); k.ico(0.7, '#5ab85a', 1.8, 0.4, 0.6); });
def('platform', { r: 4, far: 420 }, (k) => {          // Bahnsteig, Gleis liegt vor +Z
  k.box(44, 1, 4.4, '#b8bcc4', 0, 0.35, 0); k.box(44, 0.04, 0.3, '#ffffff', 0, 0.87, 1.7);
  k.box(14, 0.2, 3.6, '#5d6270', -4, 4, -0.4); for (const x of [-10, -4, 2]) k.box(0.2, 3.2, 0.2, '#5d6270', x, 2.4, -1.4); k.box(13, 2, 0.1, '#bfe6ff', -4, 2.2, -1.7); k.box(4, 0.12, 0.6, '#a0703a', -6, 1.35, -1.2);
  person(k, -6.5, -1.1, '#ff7a1a', { sit: true, y: 0.9 }); person(k, -1, 0, '#2e86ff', { y: 0.85, wave: true }); person(k, 0.2, 0.2, '#ff4f8b', { y: 0.85, h: 0.65, wave: true, skin: 1 }); person(k, 7, -0.4, '#3ccf4e', { y: 0.85, skin: 2, hair: '#222' }); k.box(0.5, 0.7, 0.3, '#c0392b', 7.6, 1.2, -0.4);
  for (const x of [-18, 13, 19]) { k.cyl(0.08, 0.1, 5, '#5d6270', x, 3, -1.5, 6); k.box(0.9, 0.14, 0.4, '#fff6c2', x, 5.5, -1.2); } k.cyl(0.5, 0.5, 0.05, '#ffffff', 10, 4, -1.2, 14, PI / 2); k.box(0.05, 0.36, 0.08, '#111', 10, 4.15, -1.2); k.box(0.28, 0.05, 0.08, '#111', 10.1, 4, -1.2); k.cyl(0.07, 0.07, 3.4, '#5d6270', 10, 2.3, -1.3, 5);
});

// ---- See ------------------------------------------------------------------
def('beachGroup', { r: 2.2, far: 210 }, (k) => {      // Badegäste mit Sandburg
  k.box(2, 0.04, 1.8, '#2e86ff', -1.4, 0.04, 0); k.box(2, 0.05, 0.3, '#ffffff', -1.4, 0.045, 0.3); person(k, -1.8, -0.2, '#ff4f8b', { sit: true, y: -0.35 }); person(k, -0.9, -0.2, '#ffd23f', { sit: true, y: -0.35, skin: 2, hair: '#222' });
  k.box(1.1, 0.4, 1.1, '#e8c98a', 1.4, 0.2, 0.3); for (const x of [0.95, 1.85]) for (const z of [-0.15, 0.75]) { k.cyl(0.18, 0.22, 0.7, '#e8c98a', x, 0.35, z, 6); k.cone(0.22, 0.25, '#dcb870', x, 0.8, z, 6); } k.box(0.3, 0.18, 0.02, '#ff3b3b', 1.55, 1, 0.3); k.cyl(0.02, 0.02, 0.8, '#fff', 1.4, 0.75, 0.3, 4);
  person(k, 2.5, 0.6, '#3ccf4e', { h: 0.62, wave: true, pants: SKIN[0] }); k.cyl(0.17, 0.13, 0.28, '#ff4a4a', 2.2, 0.14, 1.2, 7);
});
def('volleyball', { r: 5, far: 260 }, (k) => {
  k.box(11, 0.06, 6.5, '#f0dca4', 0, 0.05, 0); for (const z of [-3.2, 3.2]) k.cyl(0.08, 0.08, 2.6, '#2e86ff', 0, 1.3, z, 6); k.box(0.04, 0.08, 6.4, '#ffffff', 0, 2.45, 0); k.box(0.04, 0.08, 6.4, '#ffffff', 0, 1.6, 0); for (let i = 0; i < 12; i++) k.box(0.03, 0.85, 0.03, '#ffffff', 0, 2.02, -3 + i * 0.55); k.box(0.03, 0.03, 6.4, '#ffffff', 0, 2.02, 0);
  person(k, -2.2, 0.8, '#ff7a1a', { wave: true, pants: SKIN[1], skin: 1 }); person(k, -4, -1.5, '#ff7a1a', { pants: SKIN[0] }); person(k, 2, -0.6, '#4ad0c8', { wave: true, pants: SKIN[2], skin: 2, hair: '#222' }); person(k, 3.8, 1.6, '#4ad0c8', { pants: SKIN[0], hair: '#e0b050' }); k.ball(0.24, '#ffd23f', -0.7, 3.3, 0.4, 1, 1, 1, 8);
});
def('iceTruck', { r: 3, far: 300 }, (k) => {          // Eiswagen mit Schlange
  k.box(5, 2.2, 2.2, '#ffd8e8', 0, 1.6, 0); k.box(5.04, 0.5, 2.24, '#7ae0d0', 0, 0.85, 0); k.box(1, 1.3, 2.1, '#ffd8e8', 2.9, 1.1, 0); k.box(0.1, 0.8, 1.8, '#20303f', 2.52, 2.1, 0); k.box(2.8, 1.1, 0.1, '#6a3a4a', -0.6, 2, 1.12); k.box(3, 0.1, 0.5, '#ffffff', -0.6, 1.42, 1.35);
  for (let i = 0; i < 6; i++) k.box(0.52, 0.06, 1.1, i % 2 ? '#ffffff' : '#ff4f8b', -1.9 + i * 0.52, 2.85, 1.6).rotation.x = 0.3; k.cone(0.45, 1.4, '#e0a850', -0.8, 3.5, 0, 8, PI); k.ball(0.5, '#ff9ec7', -0.8, 4.3, 0, 1, 1, 1, 8); k.ball(0.42, '#fff2c0', -0.6, 4.85, 0.1, 1, 1, 1, 8); k.ball(0.14, '#e8202a', -0.6, 5.3, 0.1, 1, 1, 1, 6);
  for (const z of [-0.95, 0.95]) for (const x of [-1.6, 2.2]) k.cyl(0.42, 0.42, 0.26, '#222', x, 0.42, z, 9, PI / 2);
  person(k, -0.6, 0.75, '#ffffff', { y: 0.7 }); person(k, -1, 2.6, '#2e86ff', { h: 0.65 }); person(k, -2, 2.8, '#ff7a1a', { skin: 2, hair: '#222' }); person(k, -3, 2.7, '#9b59ff', { h: 0.72, hair: '#e0b050' });
});
def('swimmer', { r: 1, far: 230 }, (k) => { k.ball(0.24, SKIN[0], 0, 0.3, 0, 1, 1, 1, 7); k.ball(0.25, '#5a3a22', 0, 0.38, -0.05, 1, 0.8, 1, 6); k.torus(0.55, 0.18, '#ffd23f', 0, 0.08, 0, PI / 2); k.ball(0.22, SKIN[1], 1.9, 0.25, 0.8, 1, 1, 1, 7); k.torus(0.5, 0.17, '#ff4f8b', 1.9, 0.08, 0.8, PI / 2); });
def('swan', { r: 1, far: 230 }, (k) => { k.ball(0.55, '#ffffff', 0, 0.25, 0, 0.8, 0.7, 1.35, 8); k.cyl(0.09, 0.13, 0.9, '#ffffff', 0, 0.8, 0.65, 6); k.ball(0.17, '#ffffff', 0, 1.27, 0.72, 1, 1, 1.2, 6); k.cone(0.07, 0.25, '#ff8a1a', 0, 1.23, 1, 5, PI / 2); k.cone(0.3, 0.5, '#f0f0f4', 0, 0.45, -0.75, 5, -1.1); });
def('sailboat', { r: 3, far: 420 }, (k) => { k.box(1.5, 0.6, 3.6, '#ffffff', 0, 0.25, 0); k.cone(0.85, 1.5, '#ffffff', 0, 0.25, 2.3, 4, PI / 2); k.box(1.52, 0.18, 3.6, '#2e86ff', 0, 0.42, 0); k.cyl(0.06, 0.06, 5.4, '#c8a060', 0, 3, 0.4, 5); const s = k.add(gable(0.06, 4.4, 4.2), '#ffffff', 0, 0.95, -0.4); s.scale.z = 0.62; k.box(0.08, 0.7, 1.6, '#ff4f4f', 0, 2, -0.4); person(k, 0, -1, '#ff7a1a', { sit: true, y: 0.2 }); });
def('cabins', { r: 4, far: 260 }, (k) => { ['#ff8a8a', '#ffffff', '#8ac8ff', '#ffffff', '#ffe07a'].forEach((c, i) => { const x = -3.6 + i * 1.8; k.box(1.7, 2.4, 1.7, c, x, 1.2, 0); k.add(gable(1.9, 0.7, 1.9), '#5d6270', x, 2.4, 0, 0, PI / 2); k.box(0.8, 1.8, 0.06, i % 2 ? '#2e86ff' : '#ffffff', x, 0.95, 0.87); k.ball(0.07, '#ffd23f', x + 0.25, 0.95, 0.92, 1, 1, 1, 5); }); });

// ---- solarCity -----------------------------------------------------------------
def('cafe', { r: 5, far: 280 }, (k) => {
  for (const [x, z, c] of [[-2.8, 0, '#ff5a5a'], [2.8, 0.4, '#4ab0a8'], [0, -2.4, '#ffb020']]) { k.cyl(0.6, 0.6, 0.06, '#ffffff', x, 0.8, z, 9); k.cyl(0.05, 0.05, 2.7, '#dddddd', x, 1.35, z, 5); k.cone(1.7, 0.6, c, x, 2.75, z, 8); for (const s of [-1, 1]) { k.box(0.5, 0.08, 0.5, '#3d4250', x + s * 1.05, 0.48, z); k.box(0.08, 0.6, 0.5, '#3d4250', x + s * 1.3, 0.75, z); k.box(0.08, 0.48, 0.4, '#3d4250', x + s * 1.05, 0.24, z); } }
  person(k, -1.75, -0.1, '#9b59ff', { sit: true, y: 0.05 }); person(k, 1.75, 0.3, '#ffd23f', { sit: true, y: 0.05, skin: 2, hair: '#222' }); person(k, 0.4, 0.6, '#ffffff', { pants: '#222222' }); k.box(0.5, 0.05, 0.35, '#8a5a30', 0.75, 1.4, 0.75);
});
def('fountain', { r: 4, far: 300 }, (k) => { k.cyl(3.2, 3.4, 0.7, '#d0d4dc', 0, 0.35, 0, 14); k.cyl(2.9, 2.9, 0.06, '#5ac0ff', 0, 0.7, 0, 14); k.cyl(0.4, 0.6, 1.6, '#d0d4dc', 0, 1.1, 0, 8); k.cyl(1.3, 0.5, 0.35, '#d0d4dc', 0, 2, 0, 10); k.cone(0.35, 1.8, '#d8f4ff', 0, 3, 0, 6); for (let i = 0; i < 6; i++) { const a = i * PI / 3; k.ball(0.18, '#d8f4ff', Math.cos(a) * 1.5, 1.6, Math.sin(a) * 1.5, 0.7, 2.4, 0.7, 6); } });
def('planter', { r: 1.4, far: 200 }, (k) => { k.box(2.4, 0.8, 1.1, '#8f98a6', 0, 0.4, 0); k.box(2.2, 0.1, 0.9, '#4a3222', 0, 0.8, 0); const c = ['#ff4f8b', '#ffd23f', '#b05ad0', '#ffffff', '#ff7a1a']; for (let i = 0; i < 5; i++) { k.ico(0.36, '#4aa84a', -0.9 + i * 0.45, 0.98, 0); k.ico(0.2, c[i], -0.9 + i * 0.45, 1.3, 0.1); } });
def('bikeRack', { r: 2, far: 200 }, (k) => { ['#e8322e', '#2e86ff', '#ffb020', '#3ccf4e'].forEach((c, i) => { const x = -1.5 + i; for (const z of [-0.55, 0.55]) k.torus(0.36, 0.05, '#26262c', x, 0.38, z).rotation.y = PI / 2; k.box(0.06, 0.06, 1.05, c, x, 0.72, 0); k.box(0.06, 0.55, 0.06, c, x, 0.65, 0.4); k.box(0.5, 0.06, 0.06, '#26262c', x, 1, 0.45); }); k.box(4.4, 0.08, 0.08, '#9aa0aa', 0, 0.5, -0.9); });
def('marketStall', { r: 3, far: 260, tint: true }, (k) => { k.box(3.6, 0.9, 1.4, '#a0703a', 0, 0.45, 0); for (const x of [-1.8, 1.8]) for (const z of [-0.8, 0.8]) k.box(0.1, 2.6, 0.1, '#eeeeee', x, 1.3, z); k.add(gable(4.2, 0.9, 2.4), '#ffffff', 0, 2.6, 0); const c = ['#ff4a3a', '#ffb020', '#7ccf4e', '#b05ad0', '#ffd23f']; for (let i = 0; i < 15; i++) k.ico(0.2, c[i % 5], -1.5 + (i % 5) * 0.75, 1.02, -0.4 + Math.floor(i / 5) * 0.4); person(k, 0.6, -1.1, '#3f8a5a', {}); person(k, -1, 1.5, '#ff4f8b', { hair: '#dddddd' }); });

// ---- bewegte Deko --------------------------------------------------------------
def('balloon', { r: 0, far: 2000 }, (k) => { const c = ['#ff4f4f', '#ffd23f', '#2e86ff', '#ffffff']; for (let i = 0; i < 8; i++) k.add(new THREE.SphereGeometry(6, 2, 9, i * PI / 4, PI / 4), c[i % 4], 0, 14, 0, 0, 0, 0, 1, 1.12, 1); k.cyl(2.6, 1.2, 2.6, '#ff7a1a', 0, 7.6, 0, 8); k.box(2, 1.5, 2, '#8a5a30', 0, 2.6, 0); for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) k.box(0.06, 3.4, 0.06, '#eeeeee', x, 5, z); });
def('bird', { r: 0, far: 600 }, (k) => { k.box(0.25, 0.2, 0.9, '#30343e', 0, 0, 0); for (const s of [-1, 1]) k.box(1, 0.06, 0.4, '#30343e', s * 0.55, 0.12, 0).rotation.z = s * 0.35; });
def('fan', { r: 0, far: 260, tint: true }, (k) => { k.box(0.36, 0.7, 0.24, '#5a6a8a', 0, 0.35, 0); k.cyl(0.22, 0.28, 0.65, '#ffffff', 0, 1.05, 0, 6); k.ball(0.21, SKIN[0], 0, 1.62, 0, 1, 1.1, 1, 6); k.ball(0.22, '#5a3a22', 0, 1.7, -0.05, 1, 0.85, 1, 6); for (const s of [-1, 1]) k.box(0.11, 0.65, 0.11, SKIN[0], s * 0.36, 1.6, 0).rotation.z = -s * 0.35; });
def('gate', { r: 0.4, far: 260 }, (k) => {             // zweiflügeliges Gartentor, 4 m (ersetzt ein Stück Bande)
  for (const x of [-2, 2]) { k.box(0.35, 1.5, 0.35, '#d8cdb8', x, 0.75, 0); k.box(0.45, 0.12, 0.45, '#a89c88', x, 1.55, 0); }
  for (const y of [0.35, 1.05]) k.box(3.7, 0.08, 0.06, '#f4f6fa', 0, y, 0); for (let i = 0; i < 12; i++) k.box(0.06, 0.95, 0.05, '#f4f6fa', -1.7 + i * 0.31, 0.7, 0);
});
def('stand', { r: 3, far: 320 }, (k) => {              // Zuschauertribüne, 11 m, Fans kommen extra dazu
  for (let i = 0; i < 3; i++) { k.box(11, 0.9 + i * 0.6, 1.1, i % 2 ? '#ffd23f' : '#ff4f8b', 0, (0.9 + i * 0.6) / 2, 1.1 - i * 1.1); k.box(11, 0.06, 1.1, '#e8eaf0', 0, 0.93 + i * 0.6, 1.1 - i * 1.1); }
  for (const x of [-5.4, 5.4]) k.box(0.15, 5, 0.15, '#9aa0aa', x, 2.5, -1.6); k.box(11.4, 0.15, 4, '#2e86ff', 0, 4.9, -0.2).rotation.x = -0.12;
});
def('plinth', { r: 0, far: 430 }, (k) => { k.box(1, 3, 1, '#b4ab9c', 0, -1.46, 0); });                 // Sockel unter großen Gebäuden am Hang
PROPS.houseBalcony.base = [10.4, 11.5]; PROPS.houseGarage.base = [14, 9]; PROPS.farm.base = [27, 25]; PROPS.fuelStation.base = [20, 15]; PROPS.shop.base = [18.6, 14];

// ---- Pichling: Beachbar, Aquapark, solarCity-Zentrum ----------------------------------
const deckchair = (k, x, z, c, ry = 0, who = null) => {      // Holz-Liegestuhl mit Stoffbahn, Blick nach +Z
  const g = Math.cos(ry), q = Math.sin(ry), at = (a, b) => [x + g * a + q * b, z - q * a + g * b];
  const bar = (a, y, b, w, h, d, col, rx) => { const [px, pz] = at(a, b); k.box(w, h, d, col, px, y, pz).rotation.set(rx, ry, 0, 'YXZ'); };
  for (const s of [-0.38, 0.38]) { bar(s, 0.55, -0.1, 0.07, 0.07, 1.7, '#c89a60', 0.75); bar(s, 0.35, 0.1, 0.07, 0.07, 1.1, '#c89a60', -0.55); }
  bar(0, 0.62, -0.18, 0.68, 0.05, 1.35, c, 0.7);
  if (who) { const [px, pz] = at(0, 0); person(k, px, pz, who, { sit: true, y: 0.12, h: 0.9, skin: x > 0 ? 1 : 0, hair: x > 3 ? '#e0b050' : '#4a2f1c' }); }
};
// Tortuga: niedriges Haus mit rotbraunem Ziegeldach und Holzgiebel, breites dunkles Vordach auf Holzpfosten,
// Sandterrasse hinter weißer Mauer, bunte Liegestühle, Lichterkette
def('beachBar', { r: 9, far: 480 }, (k) => {
  k.box(12, 3, 5, '#6b4a30', 0, 1.6, -5); k.add(gable(12.8, 2.3, 6.6), '#8a4636', 0, 4.1, -5); k.add(gable(5, 1.7, 5.2), '#a8703e', 6.35, 4.15, -5); k.add(gable(5, 1.7, 5.2), '#a8703e', -6.35, 4.15, -5);
  for (let i = 0; i < 4; i++) k.box(12.9, 0.06, 0.1, '#6e3528', 0, 4.65 + i * 0.5, -5 + 2.5 - i * 0.72);
  k.box(19, 0.18, 9.4, '#4a4440', 0, 3.35, -3.6); k.box(19.1, 0.3, 0.2, '#b07a44', 0, 3.3, 1.12);                      // Vordach
  for (const x of [-9, -5.4, -1.8, 1.8, 5.4, 9]) { k.box(0.24, 3.3, 0.24, '#a8703e', x, 1.65, 0.95); k.box(0.9, 0.14, 0.14, '#a8703e', x + 0.35, 2.9, 0.95).rotation.z = 0.75; }
  k.box(8, 1.2, 0.9, '#3a2c24', 0, 0.7, -1.6); k.box(8.3, 0.1, 1.1, '#c89a60', 0, 1.35, -1.6); k.box(7.6, 1.5, 0.1, '#201814', 0, 2.2, -2.46);
  const b = ['#ff4f6a', '#ffd23f', '#5ad06a', '#4aa8ff', '#ff9a3a']; for (let i = 0; i < 11; i++) k.cyl(0.09, 0.11, 0.42, b[i % 5], -3.3 + i * 0.66, 2, -2.35, 5);
  person(k, -1.2, -2.05, '#222222', { h: 1.05 }); person(k, 2, -2.05, '#222222', { h: 1.05, skin: 1 }); person(k, -2.6, -0.6, '#4a7aff', {}); person(k, 0.4, -0.6, '#ff7a4a', { skin: 2, hair: '#222' }); person(k, 1.2, -0.5, '#ffffff', { hair: '#e0b050' });
  k.box(21, 0.6, 0.35, '#f2f0ea', 0, 0.2, 7); for (const s of [-1, 1]) k.box(0.35, 0.6, 7, '#f2f0ea', s * 10.4, 0.2, 3.6); k.box(2.6, 0.05, 8, '#c08a50', 0, 0.2, 5);                        // Mauer und Holzsteg
  const C = ['#20a8a0', '#ff7a2a', '#f4f0e4', '#26262c', '#20a8a0', '#ffc02a'];
  [[-8.4, 5, 0.3], [-6.4, 4.4, -0.3], [-4.2, 5.2, 0.2], [-2.6, 3.2, 0.5], [2.8, 4.8, -0.2], [4.8, 4.2, 0.4], [6.8, 5.2, -0.3], [8.7, 4.4, -0.5]].forEach(([x, z, a], i) => deckchair(k, x, z, C[i % 6], a, i % 3 === 1 ? null : ['#ff4f8b', '#2e86ff', '#ffd23f', '#9b59ff'][i % 4]));
  for (const [x, z] of [[-7.4, 3], [-3.4, 2.6], [3.8, 2.8], [7.8, 2.8]]) { k.cyl(0.42, 0.42, 0.85, '#26262c', x, 0.55, z, 9); k.cyl(0.62, 0.62, 0.07, '#e8dcc4', x, 1, z, 10); k.cone(0.09, 0.24, '#ff9a3a', x + 0.2, 1.17, z, 5, PI); k.cone(0.09, 0.24, '#7ce06a', x - 0.2, 1.17, z, 5, PI); }
  for (let i = 0; i < 20; i++) k.ball(0.14, i % 5 === 2 ? '#ff6a5a' : i % 5 === 4 ? '#6ab0ff' : '#ffe890', -9.5 + i, 3.4 + 0.9 * ((i % 10 - 4.5) / 4.5) ** 2, 5.6, 1, 1, 1, 5);
  for (const x of [-9.9, 0.05, 9.9]) k.cyl(0.08, 0.1, 4.4, '#8a5a30', x, 2.2, 5.6, 5);
});
def('chestnut', { r: 3, flat: true, far: 420 }, (k) => { k.cyl(0.45, 0.65, 4.4, '#6b5440', 0, 2.2, 0, 7); for (const [x, y, z, r, c] of [[0, 7, 0, 3.6, '#3a8a3a'], [2.4, 6, 0.8, 2.6, '#45983f'], [-2.3, 6.2, -0.6, 2.7, '#358038'], [0.3, 5.8, 2.3, 2.4, '#4aa045'], [-0.4, 6, -2.4, 2.4, '#3a8a3a'], [0.4, 9.2, 0, 2.4, '#4aa045']]) k.ico(r, c, x, y, z); });
def('potPalm', { r: 1.2, far: 300 }, (k) => {          // Hanfpalme im großen dunklen Topf
  k.cyl(0.85, 0.6, 1.3, '#3a3c44', 0, 0.65, 0, 10); k.cyl(0.2, 0.26, 2.4, '#8a6a48', 0, 2.3, 0, 7);
  for (let i = 0; i < 11; i++) { const a = i * 2.4, t = i < 6 ? -0.35 : 0.35; k.box(1.9, 0.05, 0.7, i % 2 ? '#5aa84a' : '#478f3e', Math.cos(a) * 0.95, 3.6 + t * 0.9, -Math.sin(a) * 0.95).rotation.set(0, a, t, 'YXZ'); }
});
def('strawUmbrella', { r: 1.6, far: 260 }, (k) => {    // Strohschirm im schwarzen Fass
  k.cyl(0.5, 0.5, 1, '#24262c', 0, 0.5, 0, 10); k.cyl(0.8, 0.8, 0.07, '#d8c8a8', 0, 1.05, 0, 10); k.cyl(0.07, 0.07, 3, '#a07a4a', 0, 2, 0, 5);
  k.cone(2.3, 1.1, '#c9a868', 0, 3.3, 0, 11); k.cone(1.2, 1, '#b8955a', 0, 3.8, 0, 9); for (let i = 0; i < 11; i++) { const a = i * PI * 2 / 11; k.box(0.4, 0.5, 0.05, i % 2 ? '#b8955a' : '#d4b478', Math.sin(a) * 2.15, 2.65, Math.cos(a) * 2.15, a); }
});
def('arrowPost', { r: 1, far: 220 }, (k) => { k.box(0.2, 4, 0.2, '#b08850', 0, 2, 0); [[3.7, 0.12], [3.15, -0.1], [2.6, 0.16], [2.05, -0.14], [1.5, 0.05]].forEach(([y, a], i) => { const s = i % 2 ? -1 : 1; k.box(1.8, 0.4, 0.09, i % 2 ? '#d8b078' : '#c89a5c', s * 0.35, y, 0.14).rotation.z = a; k.box(0.29, 0.29, 0.09, i % 2 ? '#d8b078' : '#c89a5c', s * 1.25, y + s * 0.9 * a, 0.14).rotation.z = PI / 4 + a; for (let n = 0; n < 5; n++) k.box(0.16, 0.05, 0.02, '#4a3018', s * 0.35 - 0.5 + n * 0.25, y + (n - 2) * 0.25 * a, 0.2); }); });
def('tortoise', { r: 1, far: 220 }, (k) => {           // Schildkrötenfigur vor der Bar
  k.ball(0.8, '#a8783a', 0, 0.55, 0, 1, 0.75, 1.25, 9); for (const [x, z] of [[0, 0], [0.42, 0.35], [-0.42, 0.35], [0.42, -0.4], [-0.42, -0.4]]) k.ball(0.3, '#5a3a1c', x, x ? 0.88 : 1.02, z, 1, 0.45, 1, 6);
  k.cyl(0.16, 0.2, 0.6, '#c8a868', 0, 0.75, 1.05, 6, 0.7); k.ball(0.26, '#c8a868', 0, 1.02, 1.32, 1, 0.9, 1.2, 7); for (const s of [-1, 1]) { k.ball(0.05, '#111', s * 0.2, 1.1, 1.48, 1, 1, 1, 5); for (const z of [-0.6, 0.65]) k.cyl(0.17, 0.2, 0.45, '#c8a868', s * 0.6, 0.22, z, 6); }
});
def('rescueHouse', { r: 7, far: 420 }, (k) => {        // Wasserrettung: flacher Holzbau am Hang über dem Ufer
  k.box(15, 2.8, 6, '#7a5236', 0, 1.4, 0); for (let i = 0; i < 15; i++) k.box(0.08, 2.8, 0.06, '#5e3c26', -7 + i, 1.4, 3.02); k.box(14, 2.6, 5, '#8a6040', 0.5, 4.2, -0.4); k.box(10, 1.6, 0.1, '#7ab8d8', -0.5, 4.3, 2.13); k.box(17, 0.3, 7.6, '#5a5e68', 0, 5.7, 0); k.box(15.4, 0.12, 1.6, '#c8a070', 0, 2.95, 3.6);
  for (let i = 0; i < 9; i++) k.box(0.06, 0.9, 0.06, '#e8eaf0', -7 + i * 1.75, 3.5, 4.3); k.box(14.4, 0.07, 0.07, '#e8eaf0', 0, 3.95, 4.3); k.box(1.6, 1.1, 0.1, '#ffffff', 5.8, 1.6, 3.08); k.box(0.28, 0.8, 0.12, '#e8202a', 5.8, 1.6, 3.12); k.box(0.8, 0.28, 0.12, '#e8202a', 5.8, 1.6, 3.12); person(k, -4, 3.7, '#e8202a', { y: 3, wave: true });
});
def('willow', { r: 3, flat: true, far: 380 }, (k) => { k.cyl(0.35, 0.55, 3, '#6b5a40', 0, 1.5, 0, 6); k.ico(2.7, '#8ab858', 0, 5, 0, 1, 1.25, 1); k.ico(2.1, '#9cc868', 1.7, 3.7, 0.4, 0.9, 1.3, 0.9); k.ico(2, '#7aa84c', -1.6, 3.8, -0.5, 0.9, 1.3, 0.9); });
def('aquapark', { r: 0, far: 460 }, (k) => {           // schwimmender Rundkurs: Seiten blau, Laufflächen weiß, 35 x 50 m
  const B = '#1f6fd8', H = '#ffffff';
  const run = (w, d, x, z) => { k.box(w, 0.75, d, B, x, 0.2, z); k.box(w - 0.5, 0.1, d - 0.5, H, x, 0.6, z); };
  run(33, 2.4, 0, -22); run(33, 2.4, 0, 22); run(2.4, 42, -15.5, 0); run(2.4, 42, 15.5, 0); run(29, 2.2, 0, 2); run(2.2, 20, 1, 12);
  for (let i = 0; i < 6; i++) { k.box(6, 1.05, 1.3, B, 15, 0.9 + i, 20 - i * 1.3 - 1); k.box(5.6, 0.12, 1.3, H, 15, 1.45 + i, 19 - i * 1.3); k.box(6, i + 0.6, 1.3, B, 15, i / 2 + 0.3, 19 - i * 1.3); }                    // Stufenturm, 6,6 m
  { const r = k.box(5, 0.5, 11, H, 15, 3.2, 7.2); r.rotation.x = -0.62; for (const s of [-1, 1]) { const q = k.box(0.5, 0.9, 11, B, 15 + s * 2.6, 3.4, 7.2); q.rotation.x = -0.62; } }                                         // Rutsche
  for (const [x, z, r] of [[-3, -11, 5], [8, -11, 3.2]]) { k.cyl(r, r, 0.8, B, x, 0.3, z, 16); k.cyl(r * 0.9, r * 0.9, 0.1, H, x, 0.74, z, 16); k.cyl(r * 0.62, r * 0.62, 0.12, '#24304a', x, 0.76, z, 14); }                 // Trampoline
  run(3, 6, -3, -18.5); run(3, 5, -3, -3); run(3, 7, 8, -17.5); for (const z of [-20, -16]) for (const x of [-15.5]) { k.torus(1.7, 0.45, H, x, 1, z, 0); k.torus(1.75, 0.3, B, x, 1, z + 0.4, 0); }
  for (const [x, z] of [[-9, 2], [-6, 2], [6, 2], [9, 2]]) k.ball(1, x % 2 ? H : B, x, 1.3, z, 1, 0.9, 1, 7); k.add(gable(3, 2.8, 4), H, -8, 0.6, 22, 0, PI / 2); k.add(gable(3.1, 2.2, 3), B, 4, 0.6, -22);
  person(k, 15, 12.6, '#ff7a1a', { y: 6.6, wave: true, h: 1.1 }); person(k, -3, -11, '#ffd23f', { y: 1.8, wave: true, h: 1.1 }); person(k, 8, -11, '#9b59ff', { y: 1.2, h: 1 }); person(k, -15.5, 6, '#ff4f8b', { y: 0.6, h: 1.1 }); person(k, 0, 22, '#3ccf4e', { y: 0.6, h: 1.1, wave: true, skin: 2, hair: '#222' });
});
def('minigolf', { r: 5, far: 200 }, (k) => {
  for (const [x, z, c] of [[-3, 0, '#d84a3a'], [0, 0.6, '#3a9a5a'], [3, 0, '#d84a3a']]) { k.box(1.7, 0.2, 6, '#e8e4dc', x, 0.1, z); k.box(1.4, 0.22, 5.7, c, x, 0.12, z); k.cyl(0.03, 0.03, 1.2, '#fff', x, 0.7, z - 2.3, 4); k.box(0.4, 0.25, 0.03, '#ffd23f', x + 0.2, 1.2, z - 2.3); }
  k.box(1.2, 1.4, 0.8, '#ffffff', -3, 0.8, 0); k.add(gable(1.4, 0.6, 1.1), '#a04a36', -3, 1.5, 0); k.torus(0.6, 0.12, '#ffd23f', 3, 0.3, 0.3, 0); person(k, 0.9, 1.8, '#2e86ff', {}); k.box(0.05, 1, 0.05, '#777', 0.5, 0.6, 1.9).rotation.z = 0.4;
});
def('tableTennis', { r: 2.5, far: 190 }, (k) => { k.box(1.6, 0.1, 2.9, '#2f7a5a', 0, 0.8, 0); k.box(1.7, 0.2, 0.05, '#e8e8e8', 0, 0.94, 0); for (const z of [-0.9, 0.9]) k.box(1.1, 0.8, 0.3, '#b0b4bc', 0, 0.4, z); person(k, 0.2, 2.1, '#ff4f4f', { wave: true }); person(k, -0.2, -2.1, '#4aa8ff', { wave: true, skin: 1 }); k.ball(0.07, '#fff', 0.2, 1.35, 0.4, 1, 1, 1, 5); });
def('solarCenter', { r: 12, far: 480 }, (k) => {       // Zentrum der solarCity: zwei Bauten, bunte Glasfassade, Stahldach mit Solarfeldern
  const G = ['#b8d8b0', '#8cc878', '#d8e8b8', '#5cb060', '#a8d0c0', '#e8e8a0', '#78c098', '#c8e0d0', '#4a9c58', '#f0d880'];
  for (const s of [-1, 1]) {
    k.box(9, 7, 9, '#c89a68', s * 8.5, 3.5, -2.5);                                                                             // Lärchenholz
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) k.box(1.4, 2.7, 0.16, G[(i * 3 + j * 4 + (s > 0 ? 5 : 0)) % 10], s * 8.5 - 3.75 + i * 1.5, 1.8 + j * 3.2, 2.06);
    k.box(9.2, 0.25, 0.3, '#8a909c', s * 8.5, 3.5, 2.08);
  }
  k.box(28, 0.35, 13, '#aab0bc', 0, 8, -0.5); for (let i = 0; i < 7; i++) { k.box(3.4, 0.1, 11.6, i % 3 === 1 ? '#a8e0d8' : '#1d3f8f', -11.7 + i * 3.9, 8.22, -0.5); }
  for (const x of [-13.4, -4.4, 4.4, 13.4]) k.cyl(0.18, 0.18, 8, '#aab0bc', x, 4, 5.4, 6);
  person(k, -1.4, 0, '#ff7a1a', { wave: true }); person(k, 1, -2, '#9b59ff', { skin: 2, hair: '#222' }); person(k, 1.9, -1.8, '#ffd23f', { h: 0.65 });
});
def('parishCentre', { r: 11, far: 460 }, (k) => {       // Seelsorgezentrum: ruhige Putzmauern, Kupferkern, Glasportal
  k.box(20, 4, 13, '#f4efe4', 0, 2, -1); k.box(20.2, 0.25, 13.2, '#d8d2c6', 0, 4.1, -1);
  k.box(8, 7.4, 7, '#a8583a', 1, 3.7, -1.5); for (let i = 0; i < 7; i++) k.box(0.08, 7.3, 0.1, '#c8785a', -2 + i, 3.7, 2.05); for (let j = 0; j < 3; j++) k.box(8.05, 0.08, 7.1, '#8c442c', 1, 2 + j * 2, -1.5);
  k.box(4.6, 4.8, 1.6, '#c8ecf4', -6, 2.4, 5.8); for (let i = 0; i < 4; i++) k.box(0.1, 4.9, 1.7, '#8a909c', -8.2 + i * 1.5, 2.45, 5.8); k.box(4.6, 0.9, 0.1, '#1d3f8f', -6, 4.2, 6.65);
  k.box(0.3, 3, 0.3, '#8a909c', 1, 8.9, -1.5); k.box(1.5, 0.3, 0.3, '#8a909c', 1, 9.3, -1.5);
});
def('pergola', { r: 2, far: 260 }, (k) => { for (const x of [-3, 0, 3]) for (const z of [-0.9, 0.9]) k.box(0.16, 4, 0.16, '#8a909c', x, 2, z); for (let i = 0; i < 9; i++) k.box(0.1, 0.1, 2.4, '#8a909c', -3.2 + i * 0.8, 4, 0); for (let i = 0; i < 10; i++) k.ico(0.62, i % 3 ? '#4aa84a' : '#6cc060', -3 + (i % 5) * 1.5, i < 5 ? 4.1 : 2.4 - (i % 2), i < 5 ? 0.2 : (i % 2 ? 0.9 : -0.9), 1, i < 5 ? 0.5 : 1.3, 0.8); });
PROPS.solarCenter.base = [27, 12]; PROPS.rescueHouse.base = [15.4, 7]; PROPS.parishCentre.base = [20.4, 15];
