// Deko-Baukasten: jedes Teil wird einmal gebaut, gebacken und dann per Instancing
// beliebig oft gezeichnet. Maße in Metern, Vorderseite zeigt nach +Z (zur Straße hin).
// r = Freiraum zur Fahrbahn, far = ab dieser Entfernung zur Kamera ausgeblendet,
// tint = Farbe pro Exemplar (wird mit den Teilfarben multipliziert, daher Pastelltöne nehmen).
// Später können einzelne Teile durch Blender-Modelle ersetzt werden (gleicher Name).
import * as THREE from 'three';
import { bakeGroup, kit } from './bake.js';

const P = {};
const def = (name, opts, build) => { P[name] = { name, r: 2, far: 400, tint: false, flat: false, ...opts, build }; };

// ---- Natur ------------------------------------------------------------
def('tree', { r: 3.5, flat: true }, (k) => { k.cyl(0.5, 0.7, 3, '#8b5a2b', 0, 1.5, 0, 6); k.ico(3, '#3fb950', 0, 4.6, 0, 1, 1.1, 1); });
def('tree2', { r: 3.5, flat: true }, (k) => { k.cyl(0.5, 0.7, 3, '#7a4a22', 0, 1.5, 0, 6); k.ico(2.6, '#2f9e44', 0, 4.2, 0); k.ico(2, '#38a84c', 0.8, 6, 0.3); });
def('treeBloom', { r: 3.5, flat: true }, (k) => { k.cyl(0.5, 0.7, 3, '#8b5a2b', 0, 1.5, 0, 6); k.ico(3, '#ff9ec7', 0, 4.6, 0, 1, 1.05, 1); });
def('treeFruit', { r: 3.5, flat: true }, (k) => {
  k.cyl(0.45, 0.6, 2.6, '#8b5a2b', 0, 1.3, 0, 6); k.ico(2.8, '#4cbf55', 0, 4.2, 0);
  for (const [x, y, z] of [[1.8, 4.6, 1.6], [-1.6, 3.9, 1.9], [0.4, 5.9, 2.1], [2.2, 3.6, -0.8], [-2, 5, -1]]) k.ball(0.32, '#ff3b3b', x, y, z, 1, 1, 1, 6);
});
def('pine', { r: 3, flat: true }, (k) => { k.cyl(0.4, 0.5, 2, '#7a4a22', 0, 1, 0, 6); k.cone(2.6, 4, '#2c8a4a', 0, 3.6, 0, 7); k.cone(2, 3.4, '#33a058', 0, 5.6, 0, 7); });
def('poplar', { r: 2.5, flat: true }, (k) => { k.cyl(0.35, 0.45, 2, '#7a4a22', 0, 1, 0, 6); k.ico(1.6, '#4caf50', 0, 6, 0, 1, 3, 1); });
def('bush', { r: 2, flat: true, far: 260, tint: true }, (k) => { k.ico(1.3, '#ffffff', 0, 0.9, 0); k.ico(1, '#ffffff', 1, 0.7, 0.4); k.ico(0.9, '#ffffff', -0.9, 0.6, -0.2); });
def('flowers', { r: 1.5, far: 160 }, (k) => {
  const cols = ['#ff4f8b', '#ffd23f', '#ffffff', '#9b59ff', '#ff7a1a'];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.3 + (i % 3) * 0.35; k.cyl(0.03, 0.03, 0.5, '#3a8a2a', Math.cos(a) * r, 0.25, Math.sin(a) * r, 4); k.ball(0.17, cols[i % 5], Math.cos(a) * r, 0.55, Math.sin(a) * r, 1, 1, 1, 6); }
});
def('corn', { r: 1, far: 200 }, (k) => {          // Maisstauden (sparsam: wird tausendfach gezeichnet)
  for (const [x, z, h] of [[0, 0, 2.6], [0.7, 0.4, 2.3], [-0.5, 0.6, 2.4]]) {
    k.cyl(0.08, 0.1, h, '#6fae3a', x, h / 2, z, 4);
    k.cone(0.4, 1.3, '#86c447', x, h * 0.6, z, 4, 0.5, 0.3);
    k.cone(0.35, 1.1, '#7fbd40', x, h * 0.8, z, 4, -0.5, -0.4);
    k.cone(0.12, 0.5, '#e8c547', x, h + 0.2, z, 3);
  }
});
def('wheatStack', { r: 1.5, far: 260 }, (k) => { k.cone(1.1, 2.2, '#e8c547', 0, 1.1, 0, 7); k.cyl(0.6, 0.9, 0.4, '#d6b23a', 0, 1.3, 0, 7); });
def('hayBale', { r: 2, far: 320 }, (k) => { const m = k.cyl(1, 1, 1.6, '#e8c547', 0, 1, 0, 12, 0, Math.PI / 2); k.cyl(1.02, 1.02, 0.12, '#c9a43a', 0, 1, 0, 12, 0, Math.PI / 2); return m; });
def('rock', { r: 2, flat: true, far: 300, tint: true }, (k) => { k.ico(1.2, '#d8d8e0', 0, 0.5, 0, 1.3, 0.7, 1); });
def('reed', { r: 1, far: 160 }, (k) => { for (let i = 0; i < 6; i++) { const a = i * 1.1; k.cyl(0.04, 0.05, 2, '#6b8f3a', Math.cos(a) * 0.4, 1, Math.sin(a) * 0.4, 4); k.cyl(0.09, 0.09, 0.45, '#7a4a22', Math.cos(a) * 0.4, 1.9, Math.sin(a) * 0.4, 5); } });

// ---- Siedlung -------------------------------------------------------------
def('house', { r: 7, tint: true, far: 420 }, (k) => {
  k.box(9, 5, 7.5, '#ffffff', 0, 2.5, 0);
  const roof = new THREE.CylinderGeometry(0.1, 6.6, 3.4, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(1.05, 1, 0.82);
  k.add(roof, '#d9534f', 0, 6.7, 0);
  k.box(1.6, 2.4, 0.2, '#8b5a2b', 0, 1.2, 3.8);                       // Tür
  for (const x of [-2.9, 2.9]) { k.box(1.6, 1.3, 0.2, '#9bd4ff', x, 2.8, 3.8); k.box(1.8, 0.15, 0.3, '#ffffff', x, 2.05, 3.85); }
  k.box(1.3, 1.1, 0.2, '#9bd4ff', 0, 6.2, 3.1);                        // Dachfenster
  k.box(0.9, 1.8, 0.9, '#b04a3a', 2.6, 7.6, -1);                       // Kamin
});
def('houseFlat', { r: 7, tint: true, far: 420 }, (k) => {
  k.box(10, 6, 8, '#ffffff', 0, 3, 0); k.box(10.6, 0.5, 8.6, '#666a77', 0, 6.25, 0);
  k.box(1.6, 2.4, 0.2, '#2e86ff', -3, 1.2, 4.05);
  for (const x of [-0.5, 3]) { k.box(2.2, 1.4, 0.2, '#9bd4ff', x, 2, 4.05); k.box(2.2, 1.4, 0.2, '#9bd4ff', x, 4.4, 4.05); }
  k.box(2.2, 1.4, 0.2, '#9bd4ff', -3, 4.4, 4.05);
});
def('shed', { r: 3, tint: true, far: 300 }, (k) => {
  k.box(3, 2.4, 3, '#ffffff', 0, 1.2, 0);
  const roof = new THREE.CylinderGeometry(0.1, 2.5, 1.4, 4); roof.rotateY(Math.PI / 4); k.add(roof, '#6b4a2b', 0, 3.1, 0);
  k.box(1.1, 1.8, 0.1, '#8b5a2b', 0, 0.9, 1.55);
});
def('picket', { r: 0.4, far: 220 }, (k) => {   // 4 m Gartenzaun
  for (let i = 0; i < 9; i++) { k.box(0.16, 1.1, 0.08, '#ffffff', -2 + i * 0.5, 0.55, 0); k.cone(0.12, 0.2, '#ffffff', -2 + i * 0.5, 1.2, 0, 4); }
  k.box(4.1, 0.1, 0.05, '#f0f0f0', 0, 0.35, 0.06); k.box(4.1, 0.1, 0.05, '#f0f0f0', 0, 0.85, 0.06);
});
def('gnome', { r: 0.8, far: 140, tint: false }, (k) => {
  k.cyl(0.25, 0.35, 0.6, '#2e86ff', 0, 0.3, 0, 8); k.ball(0.22, '#ffd1b0', 0, 0.78, 0, 1, 1, 1, 8);
  k.cone(0.27, 0.55, '#ff3b3b', 0, 1.15, 0, 8); k.cone(0.2, 0.35, '#ffffff', 0, 0.62, 0.12, 8, 0.4);
});
def('mailbox', { r: 0.8, far: 160, tint: true }, (k) => { k.cyl(0.06, 0.06, 1.1, '#555', 0, 0.55, 0, 5); k.box(0.55, 0.45, 0.4, '#ffffff', 0, 1.25, 0); k.box(0.35, 0.05, 0.02, '#1b1b3a', 0, 1.33, 0.21); });
def('trampoline', { r: 2.5, far: 200 }, (k) => { k.cyl(1.8, 1.8, 0.12, '#2c2c5a', 0, 0.8, 0, 16); k.torus(1.85, 0.08, '#3ccf4e', 0, 0.85, 0, Math.PI / 2); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; k.cyl(0.05, 0.05, 0.8, '#888', Math.cos(a) * 1.7, 0.4, Math.sin(a) * 1.7, 4); } });
def('sandbox', { r: 2, far: 160 }, (k) => { k.box(2.4, 0.3, 2.4, '#c97a3a', 0, 0.15, 0); k.box(2.1, 0.32, 2.1, '#f2d59b', 0, 0.17, 0); k.cone(0.4, 0.5, '#ff4f8b', 0.5, 0.5, 0.3, 6); });
def('grill', { r: 1, far: 140 }, (k) => { k.ball(0.45, '#1b1b1b', 0, 1, 0, 1, 0.6, 1, 10); for (let i = 0; i < 3; i++) { const a = i * 2.1; k.cyl(0.03, 0.03, 0.9, '#333', Math.cos(a) * 0.3, 0.45, Math.sin(a) * 0.3, 4); } });
def('lamp', { r: 0.8, far: 260 }, (k) => { k.cyl(0.12, 0.16, 6, '#3d4250', 0, 3, 0, 6); k.box(0.3, 0.2, 1.6, '#3d4250', 0, 6, 0.7); k.box(0.5, 0.15, 0.7, '#fff6c2', 0, 5.85, 1.3); });
def('sign30', { r: 0.8, far: 200 }, (k) => {          // Tempo-30-Schild (Zahlen aus Kästchen)
  k.cyl(0.06, 0.06, 2.4, '#888', 0, 1.2, 0, 5);
  k.cyl(0.55, 0.55, 0.06, '#e8202a', 0, 2.6, 0.04, 16, Math.PI / 2); k.cyl(0.43, 0.43, 0.08, '#ffffff', 0, 2.6, 0.05, 16, Math.PI / 2);
  const seg = (x, y, w, h) => k.box(w, h, 0.02, '#111', x, 2.6 + y, 0.1);
  seg(-0.13, 0.17, 0.18, 0.05); seg(-0.13, 0, 0.18, 0.05); seg(-0.13, -0.17, 0.18, 0.05); seg(-0.04, 0.085, 0.05, 0.18); seg(-0.04, -0.085, 0.05, 0.18);
  seg(0.14, 0.17, 0.18, 0.05); seg(0.14, -0.17, 0.18, 0.05); seg(0.05, 0, 0.05, 0.36); seg(0.23, 0, 0.05, 0.36);
});
def('arbor', { r: 3, far: 300 }, (k) => {             // Gartenlaube, man fährt mittendurch
  for (const x of [-3.2, 3.2]) for (const z of [-3, 3]) k.box(0.3, 3.4, 0.3, '#8b5a2b', x, 1.7, z);
  for (const x of [-3.2, 3.2]) k.box(0.25, 2.6, 6, '#a0703a', x, 1.8, 0);
  const roof = new THREE.CylinderGeometry(0.1, 5.4, 1.8, 4); roof.rotateY(Math.PI / 4); roof.scale(1, 1, 0.95); k.add(roof, '#6aa84f', 0, 4.3, 0);
  k.box(1.6, 2.2, 0.1, '#ffffff', -2.2, 1.3, 3.4, -1.1); k.box(1.6, 2.2, 0.1, '#ffffff', 2.2, 1.3, 3.4, 1.1);   // offene Türen
  for (let i = 0; i < 6; i++) k.ball(0.25, i % 2 ? '#ff4f8b' : '#ffd23f', -3.2 + (i % 2) * 6.4, 2.4 + (i % 3) * 0.5, -2 + i * 0.8, 1, 1, 1, 6);
});

// ---- Banden ------------------------------------------------------------
def('tires', { r: 0.9, far: 300, tint: true }, (k) => { k.cyl(0.8, 0.8, 1.4, '#ffffff', 0, 0.7, 0, 12); k.cyl(0.42, 0.42, 1.42, '#222', 0, 0.7, 0, 10); });
def('hedge', { r: 0.9, far: 320, flat: true }, (k) => { k.box(4.2, 1.5, 1.2, '#3a9a46', 0, 0.75, 0); k.box(4.0, 0.3, 1.0, '#4cb85a', 0, 1.6, 0); });
def('fence', { r: 0.4, far: 260 }, (k) => { k.box(0.15, 1.2, 0.15, '#8b5a2b', -2, 0.6, 0); k.box(4.1, 0.15, 0.08, '#a0703a', 0, 0.9, 0); k.box(4.1, 0.15, 0.08, '#a0703a', 0, 0.45, 0); });
def('guardrail', { r: 0.4, far: 300 }, (k) => { k.box(0.15, 0.9, 0.15, '#9aa0aa', -2, 0.45, 0); k.box(4.1, 0.35, 0.1, '#d7dbe3', 0, 0.75, 0); k.box(4.1, 0.08, 0.12, '#e84a4a', 0, 0.75, 0.02); });
def('railing', { r: 0.4, far: 260 }, (k) => { k.box(0.2, 1.1, 0.2, '#7a4a22', -2, 0.55, 0); k.box(4.1, 0.14, 0.14, '#a0703a', 0, 1.05, 0); k.box(4.1, 0.1, 0.1, '#a0703a', 0, 0.55, 0); });
def('bollard', { r: 0.4, far: 220, tint: true }, (k) => { k.cyl(0.25, 0.3, 1, '#ffffff', 0, 0.5, 0, 8); k.cyl(0.26, 0.26, 0.15, '#ff3b3b', 0, 0.85, 0, 8); });

// ---- Straße / Verkehr ------------------------------------------------------
def('trafficLight', { r: 1, far: 300 }, (k) => {
  k.cyl(0.14, 0.16, 5.5, '#3d4250', 0, 2.75, 0, 6); k.box(0.8, 2.1, 0.6, '#1b1b3a', 0, 5.2, 0.2);
  k.ball(0.26, '#ff4a4a', 0, 5.85, 0.52, 1, 1, 0.5); k.ball(0.26, '#ffd23f', 0, 5.2, 0.52, 1, 1, 0.5); k.ball(0.26, '#3ccf4e', 0, 4.55, 0.52, 1, 1, 0.5);
});
def('busStop', { r: 3, far: 300 }, (k) => {
  k.box(4, 0.15, 1.8, '#3d4250', 0, 2.6, 0); k.box(0.12, 2.6, 0.12, '#3d4250', -1.9, 1.3, -0.8); k.box(0.12, 2.6, 0.12, '#3d4250', 1.9, 1.3, -0.8);
  k.box(4, 2.2, 0.08, '#bfe6ff', 0, 1.4, -0.85); k.box(3, 0.12, 0.5, '#8b5a2b', 0, 0.6, -0.5);
  k.cyl(0.05, 0.05, 2.8, '#888', 2.6, 1.4, 0.6, 5); k.cyl(0.35, 0.35, 0.06, '#3ccf4e', 2.6, 2.9, 0.6, 12, Math.PI / 2); k.box(0.2, 0.3, 0.02, '#ffd23f', 2.6, 2.9, 0.64);
});
def('pole', { r: 0.5, far: 260 }, (k) => { k.cyl(0.12, 0.14, 8, '#6b5a4a', 0, 4, 0, 5); k.box(1.6, 0.1, 0.1, '#6b5a4a', 0, 7.5, 0); });
def('crossSign', { r: 0.8, far: 260 }, (k) => {      // Andreaskreuz am Bahnübergang
  k.cyl(0.08, 0.08, 3, '#ffffff', 0, 1.5, 0, 5);
  const a = k.box(1.6, 0.25, 0.05, '#ffffff', 0, 2.9, 0.08); a.rotation.z = 0.6; const b = k.box(1.6, 0.25, 0.05, '#ffffff', 0, 2.9, 0.08); b.rotation.z = -0.6;
  const c = k.box(1.2, 0.08, 0.06, '#e8202a', 0, 2.9, 0.1); c.rotation.z = 0.6; const d = k.box(1.2, 0.08, 0.06, '#e8202a', 0, 2.9, 0.1); d.rotation.z = -0.6;
  k.box(0.7, 0.35, 0.3, '#1b1b3a', 0, 2.2, 0.1);
});
def('post', { r: 0, far: 240 }, (k) => { k.cyl(0.22, 0.25, 1, '#6b4a2b', 0, 0.5, 0, 6); });   // Steg-Pfahl, Höhe per Skalierung
def('sleeper',{ r: 0, far: 220 }, (k) => { k.box(2.8, 0.2, 0.5, '#7a5a3a', 0, 0.1, 0); });

// ---- See ----------------------------------------------------------------
def('umbrella', { r: 1.5, far: 220, tint: true }, (k) => { k.cyl(0.05, 0.05, 2.4, '#ffffff', 0, 1.2, 0, 5); k.cone(1.5, 0.6, '#ffffff', 0, 2.5, 0, 8); k.ball(0.1, '#ffffff', 0, 2.85, 0, 1, 1, 1, 6); });
def('deckchair', { r: 1, far: 160, tint: true }, (k) => { const s = k.box(0.7, 0.06, 1.6, '#ffffff', 0, 0.45, 0); s.rotation.x = 0.35; k.box(0.75, 0.05, 0.05, '#8b5a2b', 0, 0.2, 0.7); k.box(0.75, 0.05, 0.05, '#8b5a2b', 0, 0.2, -0.6); });
def('towel', { r: 1, far: 140, tint: true }, (k) => { k.box(0.9, 0.03, 1.8, '#ffffff', 0, 0.03, 0); k.box(0.9, 0.035, 0.2, '#ffffff', 0, 0.035, 0.5); });
def('pedalo', { r: 2, far: 260, tint: true }, (k) => {   // Tretboot (Schwan-Form)
  k.box(1.8, 0.5, 2.8, '#ffffff', 0, 0.25, 0); k.box(1.4, 0.4, 1, '#2c2c5a', 0, 0.6, -0.3);
  k.cyl(0.18, 0.22, 1.4, '#ffffff', 0, 1.1, 1.1, 8, -0.3); k.ball(0.32, '#ffffff', 0, 1.8, 1.4, 1, 1, 1, 8); k.cone(0.12, 0.35, '#ffa41b', 0, 1.75, 1.8, 6, Math.PI / 2);
});
def('buoy', { r: 1, far: 200 }, (k) => { k.ball(0.5, '#ff7a1a', 0, 0.2, 0, 1, 0.8, 1, 8); k.cyl(0.08, 0.08, 0.6, '#ffffff', 0, 0.7, 0, 5); });
def('kiosk', { r: 4, far: 360 }, (k) => {           // Strandbuffet (erfunden)
  k.box(6, 3, 4, '#ffffff', 0, 1.5, 0); k.box(6.6, 0.3, 5.2, '#2e86ff', 0, 3.3, 0.4);
  for (let i = 0; i < 6; i++) k.box(1.1, 0.25, 0.9, i % 2 ? '#ffffff' : '#ff4f8b', -2.75 + i * 1.1, 3.1, 2.6);
  k.box(4.5, 1.2, 0.2, '#8b5a2b', 0, 1.2, 2.05); k.box(4.3, 0.9, 0.1, '#1b1b3a', 0, 2.3, 2.02);
  k.cone(0.4, 1.2, '#ffd23f', -2, 4.2, 0, 8, Math.PI); k.ball(0.38, '#ff9ec7', -2, 4.9, 0, 1, 1, 1, 8);   // Eistüte
});
def('lifeguard', { r: 2, far: 320 }, (k) => {
  for (const x of [-0.9, 0.9]) for (const z of [-0.9, 0.9]) k.cyl(0.1, 0.1, 3, '#ffffff', x, 1.5, z, 5);
  k.box(2.2, 1.2, 2.2, '#ff3b3b', 0, 3.6, 0); k.box(2.6, 0.2, 2.6, '#ffffff', 0, 4.3, 0); k.box(0.6, 0.6, 0.1, '#ffffff', 0, 3.6, 1.12);
});

// ---- solarCity ------------------------------------------------------------
def('solarBlock', { r: 11, tint: true, far: 520 }, (k) => {
  k.box(16, 13, 11, '#ffffff', 0, 6.5, 0);
  for (let f = 0; f < 4; f++) for (let i = 0; i < 5; i++) k.box(1.8, 1.4, 0.15, '#7fc8ff', -6 + i * 3, 2.2 + f * 3, 5.55);
  for (let f = 0; f < 3; f++) k.box(15, 0.2, 1.4, '#ffffff', 0, 3.7 + f * 3, 6.2);   // Balkone
  for (let i = 0; i < 4; i++) { const p = k.box(3.4, 0.15, 9, '#1d3f8f', -5.4 + i * 3.6, 13.9, 0); p.rotation.z = 0.32; k.box(3.3, 0.04, 8.8, '#5a8fff', -5.4 + i * 3.6, 14.0, 0).rotation.z = 0.32; }
});
def('solarRow', { r: 6, tint: true, far: 460 }, (k) => {   // Reihenhaus mit Solarpultdach
  k.box(12, 7, 7, '#ffffff', 0, 3.5, 0);
  for (let i = 0; i < 3; i++) { k.box(1.3, 2.2, 0.15, '#6b4a2b', -4 + i * 4, 1.1, 3.55); k.box(2, 1.3, 0.15, '#7fc8ff', -4 + i * 4, 4.8, 3.55); }
  const r = k.box(12.4, 0.2, 7.6, '#1d3f8f', 0, 7.8, 0); r.rotation.x = -0.25;
  const r2 = k.box(12, 0.05, 7.2, '#5a8fff', 0, 7.92, 0); r2.rotation.x = -0.25;
});
def('tramStop', { r: 3, far: 300 }, (k) => { k.box(6, 0.4, 2.5, '#c8cbd4', 0, 0.2, 0); k.box(5, 0.12, 1.6, '#3d4250', 0, 3, -0.4); k.box(0.12, 2.8, 0.12, '#3d4250', -2.3, 1.6, -1); k.box(0.12, 2.8, 0.12, '#3d4250', 2.3, 1.6, -1); k.box(4.6, 2, 0.06, '#bfe6ff', 0, 1.6, -1.15); });
def('solarTree', { r: 3, far: 300 }, (k) => { k.cyl(0.18, 0.22, 4.5, '#9aa0aa', 0, 2.25, 0, 6); const p = k.box(3.4, 0.15, 2.4, '#1d3f8f', 0, 4.7, 0); p.rotation.x = 0.3; k.box(3.2, 0.04, 2.2, '#5a8fff', 0, 4.8, 0.02).rotation.x = 0.3; });

// ---- Kulisse / Start -----------------------------------------------------
def('mountain', { r: 0, flat: true, far: 5000, tint: true }, (k) => { k.cone(1, 1, '#ffffff', 0, 0.5, 0, 7); k.cone(0.28, 0.28, '#ffffff', 0, 0.86, 0, 7); });
def('cloud', { r: 0, far: 5000 }, (k) => { for (let i = 0; i < 4; i++) k.ball(6 + (i % 2) * 2.5, '#ffffff', i * 7 - 10, (i % 3) * 1.2, (i % 2) * 2 - 1, 1, 0.8, 1, 8); });
def('crowd', { r: 2, far: 260, tint: true }, (k) => {   // Zuschauer-Grüppchen
  const cols = ['#ff4f8b', '#2e86ff', '#ffd23f', '#3ccf4e', '#9b59ff'];
  for (let i = 0; i < 5; i++) { const x = -2 + i; k.cyl(0.28, 0.32, 1.1, cols[i], x, 0.55 + (i % 2) * 0.1, (i % 2) * 0.5, 6); k.ball(0.25, '#ffd1b0', x, 1.35 + (i % 2) * 0.1, (i % 2) * 0.5, 1, 1, 1, 6); }
});

const cache = new Map();
// Gebackene Geometrie eines Bauteils holen (wird beim ersten Mal gebaut)
export function propGeometry(name) {
  if (cache.has(name)) return cache.get(name);
  const p = P[name];
  if (!p) throw new Error('Unbekanntes Deko-Teil: ' + name);
  const g = new THREE.Group();
  p.build(kit(g));
  const geo = bakeGroup(g);
  if (p.flat) { const ni = geo.index ? geo.toNonIndexed() : geo; ni.computeVertexNormals(); cache.set(name, ni); return ni; }
  cache.set(name, geo);
  return geo;
}
export const propInfo = (name) => P[name];
export const PROPS = P;
