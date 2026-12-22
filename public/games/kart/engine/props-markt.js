// Deko-Baukasten für den Jahrmarkt (Urfix-Fiasko). Gleiche Regeln wie in props.js.
// Lämpchen leuchten ohne eigenes Licht: ihre Farbe wird über 1 hinaus verstärkt (lit),
// dadurch strahlen sie auch im Abendlicht und kosten keinen zusätzlichen Zeichenaufruf.
import * as THREE from 'three';
import { PROPS as P } from './props.js';

const def = (name, opts, build) => { P[name] = { name, r: 2, far: 400, tint: false, flat: false, ...opts, build }; };
export const lit = (m, f = 3) => { m.material.color.multiplyScalar(f); return m; };
export const BUNT = ['#ff3b6b', '#ffd23f', '#35d6ff', '#4be36a', '#c56bff', '#ff8a2a'];
const bulb = (k, i, x, y, z, r = 0.16) => { lit(k.add(new THREE.OctahedronGeometry(r, 0), BUNT[((i % 6) + 6) % 6], x, y, z), 3); };
const tent = (k, r, h, y, seg = 8) => {                // gestreiftes Zeltdach
  for (let i = 0; i < seg; i++) k.add(new THREE.ConeGeometry(r, h, 1, 1, false, (i / seg) * Math.PI * 2, (Math.PI * 2) / seg), i % 2 ? '#ffffff' : '#ff4f6b', 0, y + h / 2, 0);
};
const person = (k, x, y, z, shirt) => { k.cyl(0.24, 0.3, 0.9, shirt, x, y + 0.45, z, 6); k.ball(0.23, '#ffd1b0', x, y + 1.12, z, 1, 1, 1, 6); };

// ---- Buden (6 m breit) ------------------------------------------------------
function bude(k, wand, a, b) {
  k.box(6, 3, 3.6, wand, 0, 1.5, -0.4);
  lit(k.box(5, 1.3, 0.1, '#ffe2a0', 0, 2.05, 1.42), 2.2);               // warm erleuchtetes Fenster
  k.box(5.4, 0.2, 0.9, '#8b5a2b', 0, 1.25, 1.7);
  for (let i = 0; i < 6; i++) { const m = k.box(1.05, 0.12, 1.9, i % 2 ? a : b, -2.62 + i * 1.05, 3.15, 2.1); m.rotation.x = 0.3; }
  k.box(6.4, 0.25, 4, a, 0, 3.4, -0.4);
  person(k, -1.2, 0.9, 1.0, '#ffffff');
  for (let i = 0; i < 9; i++) bulb(k, i, -3 + i * 0.75, 3.05, 3.02);
}
def('budeLangos', { r: 4, far: 340 }, (k) => {
  bude(k, '#b5703a', '#ff8a2a', '#fff2d6');
  k.cyl(1.25, 1.25, 0.3, '#e0a040', 0, 4.9, 0.6, 14, Math.PI / 2); k.cyl(1, 1, 0.34, '#fff0c0', 0, 4.9, 0.6, 12, Math.PI / 2);
  for (const [x, y] of [[0.4, 0.3], [-0.4, 0.1], [0.1, -0.5]]) k.ball(0.17, '#4caf50', x, 4.9 + y, 0.8, 1, 1, 0.5, 6);
});
def('budeWatte', { r: 4, far: 340 }, (k) => {
  bude(k, '#ff9ecf', '#ff5fa8', '#ffffff');
  k.cone(0.35, 1.6, '#fff2d6', 0, 4.2, 0.4, 7, Math.PI);
  for (const [x, y, r] of [[0, 5.6, 1], [0.7, 5.2, 0.7], [-0.7, 5.25, 0.7], [0.1, 6.3, 0.7]]) lit(k.ball(r, '#ff9ed2', x, y, 0.4, 1, 1, 1, 8), 1.5);
});
def('budeSchiess', { r: 4, far: 340 }, (k) => {
  bude(k, '#3f63c9', '#35a0ff', '#ffd23f');
  [[1.3, '#ffffff'], [1, '#ff3b3b'], [0.65, '#ffffff'], [0.3, '#ff3b3b']].forEach(([r, c], i) => lit(k.cyl(r, r, 0.2 + i * 0.06, c, 0, 4.95, 0.5, 16, Math.PI / 2), 1.6));
  for (let i = 0; i < 4; i++) k.ball(0.28, ['#c98a4a', '#ff9ec7', '#8fd35a', '#c98a4a'][i], -0.1 + i * 0.65, 1.75, 1.6, 1, 1.15, 1, 7);   // Plüschtiere
});
def('budeSuess', { r: 4, far: 340 }, (k) => {
  bude(k, '#8a3f9b', '#c56bff', '#ffe9ff');
  herz(k, 0, 5, 0.5, 1.5);
  for (const x of [-2.6, 2.6]) { k.cyl(0.13, 0.13, 2, '#ffffff', x, 4.4, 1, 6); for (let i = 0; i < 4; i++) k.cyl(0.15, 0.15, 0.22, '#ff3b3b', x, 3.7 + i * 0.5, 1, 6); }
});
function herz(k, x, y, z, s = 1, col = '#8a4b22') {      // Lebkuchenherz
  k.ball(0.45 * s, col, x - 0.3 * s, y + 0.2 * s, z, 1, 1, 0.35, 8); k.ball(0.45 * s, col, x + 0.3 * s, y + 0.2 * s, z, 1, 1, 0.35, 8);
  k.cone(0.68 * s, 0.95 * s, col, x, y - 0.42 * s, z, 8, Math.PI).scale.z = 0.3;
  lit(k.box(0.7 * s, 0.12 * s, 0.1, '#ffffff', x, y + 0.12 * s, z + 0.17 * s), 1.6); lit(k.ball(0.12 * s, '#ff3b6b', x, y - 0.2 * s, z + 0.17 * s, 1, 1, 1, 6), 2);
}

// ---- quer über die Fahrbahn (Breite 24 m, passend skalieren) ----------------------
const bogenY = (x, h, sag) => h - sag * (1 - (x / 12) ** 2);
def('herzGirlande', { r: 0, far: 300 }, (k) => {
  for (const x of [-12, 12]) { k.cyl(0.16, 0.2, 8.4, '#5a3f7a', x, 4.2, 0, 6); lit(k.ball(0.42, '#ffd23f', x, 8.6, 0, 1, 1, 1, 8)); }
  for (let i = -11; i <= 11; i++) bulb(k, i + 20, i * 1.05, bogenY(i * 1.05, 8.2, 1.5) + 0.12, 0);
  for (let i = -3; i <= 3; i++) { const x = i * 3; k.cyl(0.02, 0.02, 0.8, '#fff', x, bogenY(x, 8.2, 1.5) - 0.4, 0, 3); herz(k, x, bogenY(x, 8.2, 1.5) - 1.1, 0, 0.8, i % 2 ? '#8a4b22' : '#a35a2a'); }
});
def('lichterbogen', { r: 0, far: 400 }, (k) => {
  for (let i = 0; i <= 26; i++) {
    const a = Math.PI * i / 26, x = Math.cos(a) * 12, y = Math.sin(a) * 9;
    bulb(k, i, x, y + 0.3, 0.3, 0.3); bulb(k, i, x, y + 0.3, -0.3, 0.3);
    if (i < 26) { const b = Math.PI * (i + 0.5) / 26, m = k.box(1.4, 0.3, 0.3, '#43307a', Math.cos(b) * 12, Math.sin(b) * 9 + 0.3, 0); m.rotation.z = b + Math.PI / 2; }
  }
});
def('lichterkette', { r: 0, far: 280 }, (k) => {
  for (const x of [-12, 12]) k.cyl(0.12, 0.16, 7.6, '#43307a', x, 3.8, 0, 5);
  for (let i = -12; i <= 12; i++) bulb(k, i + 24, i * 0.97, bogenY(i * 0.97, 7.5, 1.8), 0, 0.2);
});

// ---- Festzelt (Segment, 8 m lang in Fahrtrichtung) ---------------------------------
def('zeltSegment', { r: 0, far: 420 }, (k) => {
  for (const sg of [-1, 1]) {
    k.box(0.3, 6, 8.05, '#fff6e2', sg * 25, 3, 0); lit(k.box(0.36, 0.9, 8.05, '#2f7be0', sg * 24.95, 5.4, 0), 1.2);
    for (let i = 0; i < 2; i++) {                                         // Dachbahnen innen und außen gestreift
      const m = k.box(26.2, 0.22, 4.03, i ? '#ffffff' : '#4f95ec', sg * 12.6, 8.9, -2 + i * 4); lit(m, 1.5); m.rotation.z = -sg * 0.235;
    }
    k.box(0.45, 6.2, 0.45, '#a0703a', sg * 24.6, 3.1, -4);
    k.box(0.4, 0.4, 26, '#a0703a', sg * 12.4, 8.65, -4, Math.PI / 2).rotation.set(0, Math.PI / 2, -sg * 0.235, 'ZYX');
    k.torus(0.9, 0.26, '#3f9a46', sg * 9, 8.3, 0, Math.PI / 2);          // Hopfenkranz mit Lichtern
    for (let i = 0; i < 6; i++) lit(k.ball(0.17, '#ffe08a', sg * 9 + Math.cos(i * 1.047) * 0.9, 8.05, Math.sin(i * 1.047) * 0.9, 1, 1, 1, 5));
  }
  for (let i = -11; i <= 11; i++) bulb(k, i + 24, i * 2.1, bogenY(i * 1.05, 7.9, 1.4), 0.2, 0.2);
});
def('zeltGiebel', { r: 0, far: 440 }, (k) => {      // Ein-/Ausfahrt
  const s = new THREE.Shape(); s.moveTo(-25.4, 6); s.lineTo(0, 12.4); s.lineTo(25.4, 6); s.closePath();
  k.add(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false }), '#4f95ec', 0, 0, -0.2);
  for (const sg of [-1, 1]) { k.box(11, 6.1, 0.4, '#fff6e2', sg * 19.8, 3, 0); k.box(0.8, 6.4, 0.8, '#a0703a', sg * 14, 3.2, 0); }
  for (let i = -12; i <= 12; i++) for (const z of [-0.35, 0.35]) { bulb(k, i + 24, i * 2.08, 12.5 - Math.abs(i) * 0.525, z, 0.28); if (Math.abs(i) < 7) bulb(k, i + 25, i * 2.08, 6.1, z, 0.22); }
});
def('bierbank', { r: 2.2, far: 90 }, (k) => {        // Tisch mit Bänken, Gästen, Krügen und Brezen
  k.box(5, 0.12, 1, '#d99a4e', 0, 1, 0); for (const z of [-1, 1]) k.box(5, 0.1, 0.4, '#c98a42', 0, 0.55, z);
  for (const x of [-2, 2]) { k.box(0.1, 1, 0.8, '#5a4a3a', x, 0.5, 0); for (const z of [-1, 1]) k.box(0.1, 0.55, 0.3, '#5a4a3a', x, 0.27, z); }
  const c = ['#e84a5f', '#2e86ff', '#ffffff', '#3ccf4e', '#ffd23f'];
  for (let i = 0; i < 5; i++) person(k, -1.9 + i * 0.95, 0.55, i % 2 ? -1 : 1, c[i]);
  for (let i = 0; i < 3; i++) { k.cyl(0.14, 0.14, 0.32, '#ffb52e', -1.5 + i * 1.5, 1.22, 0.2, 7); k.cyl(0.15, 0.15, 0.1, '#ffffff', -1.5 + i * 1.5, 1.42, 0.2, 7); }
  for (const x of [-0.8, 0.8]) k.torus(0.2, 0.06, '#8a4b22', x, 1.12, -0.15, Math.PI / 2);
});
def('fass', { r: 1.2, far: 240 }, (k) => { k.cyl(0.8, 0.8, 0.9, '#b5733a', 0, 0.95, 0.4, 12, Math.PI / 2); k.cyl(0.95, 0.8, 0.5, '#b5733a', 0, 0.95, -0.2, 12, Math.PI / 2); k.cyl(0.88, 0.88, 0.12, '#555', 0, 0.95, 0.4, 12, Math.PI / 2); k.cyl(0.66, 0.66, 0.04, '#e0a860', 0, 0.95, 0.87, 12, Math.PI / 2); });
def('buehne', { r: 6, far: 260 }, (k) => {           // Blasmusik
  k.box(15, 1.2, 6, '#8b5a2b', 0, 0.6, 0); k.box(15, 5.5, 0.3, '#7a1f3a', 0, 3.6, -2.9); k.box(15.6, 0.5, 6.4, '#ffd23f', 0, 6.4, 0);
  for (let i = 0; i < 15; i++) { bulb(k, i, -7 + i, 6.1, 3.25, 0.25); bulb(k, i + 3, -7 + i, 1.1, 3.05, 0.16); }
  for (let i = 0; i < 6; i++) {
    const x = -5.5 + i * 2.2, z = i % 2 ? 0.4 : -0.8;
    k.cyl(0.4, 0.5, 1.5, '#3a7d44', x, 1.95, z, 8); k.ball(0.36, '#ffd1b0', x, 3.0, z, 1, 1, 1, 8); k.cyl(0.24, 0.45, 0.4, '#2f5d36', x, 3.4, z, 8);
    if (i % 3 === 1) { k.cyl(0.8, 0.8, 0.6, '#e84a5f', x, 2.1, z + 0.8, 14, Math.PI / 2); k.cyl(0.7, 0.7, 0.64, '#ffffff', x, 2.1, z + 0.8, 14, Math.PI / 2); }
    else lit(k.cone(0.45, 1.2, '#ffc52e', x, 2.4, z + 0.8, 10, -Math.PI / 2 + 0.25), 1.5);
  }
});

// ---- Fahrgeschäfte und Drumherum ---------------------------------------------------
def('rundzelt', { r: 5, far: 380 }, (k) => { k.cyl(4, 4.2, 3, '#fff2d6', 0, 1.5, 0, 12); tent(k, 5, 3.4, 3); lit(k.ball(0.4, '#ffd23f', 0, 6.6, 0, 1, 1, 1, 8)); for (let i = 0; i < 12; i++) bulb(k, i, Math.cos(i * 0.5236) * 4.8, 3.05, Math.sin(i * 0.5236) * 4.8, 0.2); });
def('huepfburg', { r: 6, far: 340 }, (k) => {
  k.box(9, 1.2, 8, '#35a0ff', 0, 0.6, 0); k.box(9, 2.6, 1, '#ff5fa8', 0, 2, -3.5); for (const x of [-4, 4]) k.box(1, 2, 8, '#ffd23f', x, 2, 0);
  for (const x of [-4, 4]) for (const z of [-3.5, 3.5]) { k.cyl(0.9, 0.9, 5, '#ff4f6b', x, 2.5, z, 9); lit(k.cone(1.2, 1.8, '#ffd23f', x, 5.9, z, 9), 1.4); }
  for (let i = 0; i < 3; i++) person(k, -2 + i * 2, 1.4 + (i % 2) * 1.1, 0, BUNT[i]);
});
def('lichtmast', { r: 0.8, far: 260 }, (k) => {      // Laterne mit Wimpeln
  k.cyl(0.13, 0.18, 6, '#43307a', 0, 3, 0, 6); lit(k.ball(0.5, '#fff0b8', 0, 6.3, 0, 1, 1, 1, 8), 2.6);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; lit(k.ball(0.24, BUNT[i], Math.cos(a) * 0.9, 5.6, Math.sin(a) * 0.9, 1, 1, 1, 6)); k.box(0.9, 0.06, 0.06, '#43307a', Math.cos(a) * 0.45, 5.6, Math.sin(a) * 0.45, -a); }
});
def('lichterbaum', { r: 3.2, far: 360 }, (k) => {
  k.cyl(0.4, 0.6, 3, '#6b4524', 0, 1.5, 0, 6); k.ico(2.9, '#2f8f5a', 0, 4.8, 0, 1, 1.15, 1);
  for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -0.8 + i * 0.11; const r = 2.85 * Math.sqrt(Math.max(0.1, 1 - y * y * 0.8)); bulb(k, i, Math.cos(a) * r, 4.8 + y * 2.9, Math.sin(a) * r, 0.2); }
});
def('almhuette', { r: 7, far: 380 }, (k) => {
  k.box(10, 3.6, 7, '#9a6231', 0, 1.8, 0); for (let i = 0; i < 4; i++) k.box(10.1, 0.12, 7.1, '#7a4a22', 0, 0.7 + i * 0.85, 0);
  for (const sg of [-1, 1]) { const m = k.box(11.6, 0.35, 5.2, '#6b3f22', 0, 5, sg * 2.2); m.rotation.x = sg * 0.6; }
  for (const x of [-3, 3]) { lit(k.box(1.7, 1.3, 0.1, '#ffd98a', x, 2.1, 3.56), 2.4); k.box(2, 0.4, 0.4, '#ff4f6b', x, 1.25, 3.75); }
  k.box(1.5, 2.4, 0.1, '#5a3418', 0, 1.2, 3.56); for (let i = 0; i < 12; i++) bulb(k, i, -5.5 + i, 3.45, 4.4, 0.18);
});
def('messehalle', { r: 15, far: 480, tint: true }, (k) => {
  k.box(34, 10, 18, '#c8cbe0', 0, 5, 0); k.box(35, 0.8, 19, '#5a5f86', 0, 10.4, 0);
  for (let i = 0; i < 9; i++) lit(k.box(2.6, 5, 0.2, '#ffe6b0', -13.6 + i * 3.4, 4.5, 9.05), 1.7);
});
def('schaumrolle', { r: 6, far: 420 }, (k) => {       // die Riesenschaumrolle, 12 m lang
  for (let i = 0; i < 9; i++) k.cyl(1.7, 1.95, 1.3, i % 2 ? '#e0a850' : '#c98a35', -4.8 + i * 1.2, 3.2, 0, 14, 0, Math.PI / 2);
  for (const sg of [-1, 1]) { lit(k.ball(1.6, '#ffffff', sg * 5.6, 3.2, 0, 0.7, 1, 1, 10), 1.4); k.box(1, 1.6, 3, '#43307a', sg * 3.5, 0.8, 0); }
});
def('coasterStuetze', { r: 0, far: 340, tint: true }, (k) => { k.cyl(0.28, 0.34, 1, '#ffffff', 0, 0.5, 0, 6); });   // Höhe per Skalierung
def('coasterQuer', { r: 0, far: 300 }, (k) => { k.box(17, 0.4, 0.5, '#ffd23f', 0, -0.5, 0); });
def('geisterTunnel', { r: 0, far: 320 }, (k) => {      // Segment, 6 m lang, innen dunkel
  for (const sg of [-1, 1]) k.box(0.6, 5.4, 6.1, '#33244f', sg * 6, 2.7, 0);
  k.box(12.6, 0.6, 6.1, '#2a1d44', 0, 5.6, 0);
  for (const sg of [-1, 1]) { lit(k.ball(0.22, '#6bff8a', sg * 5.6, 3.3, 1, 1, 1, 1, 6)); lit(k.ball(0.22, '#6bff8a', sg * 5.6, 3.3, 1.7, 1, 1, 1, 6)); k.ball(0.09, '#101010', sg * 5.42, 3.3, 1, 1, 1, 1, 5); k.ball(0.09, '#101010', sg * 5.42, 3.3, 1.7, 1, 1, 1, 5); }
  lit(k.box(0.1, 0.25, 6.1, '#b04bff', -5.65, 0.7, 0)); lit(k.box(0.1, 0.25, 6.1, '#b04bff', 5.65, 0.7, 0));
});
def('geisterFront', { r: 0, far: 380 }, (k) => {      // Fassade mit großem Gespenstermaul
  for (const sg of [-1, 1]) { k.box(4, 9, 1, '#4b3573', sg * 7.5, 4.5, 0); k.cone(2.6, 4, '#7a3fa8', sg * 7.5, 11, 0, 7); lit(k.ball(1.1, '#fff27a', sg * 3.2, 8.4, 0.5, 1, 1.2, 0.4, 10), 2); k.ball(0.45, '#160d26', sg * 3.0, 8.2, 1, 1, 1, 0.4, 8); }
  k.box(11.2, 5, 1, '#4b3573', 0, 8.4, 0);
  for (let i = 0; i < 7; i++) lit(k.cone(0.65, 1.3, '#ffffff', -4.5 + i * 1.5, 5.4, 0.5, 4, Math.PI), 1.3);
});
def('rutschenTor', { r: 0, far: 300 }, (k) => { for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) k.cyl(0.4, 0.4, 1, i % 2 ? '#ffffff' : '#ff4f6b', sg * 6, 0.5 + i, 0, 9); for (let i = 0; i < 9; i++) lit(k.ball(0.45, BUNT[i % 6], -6 + i * 1.5, 6.4 + Math.sin(i / 8 * Math.PI) * 1.6, 0, 1, 1, 1, 8), 2); });
