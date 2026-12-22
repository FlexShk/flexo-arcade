// Pöstlingberg-Spirale – vom Linzer Hauptplatz über die Donau, neben der Bergbahn und durch den
// Wald den Berg hinauf, durch die Grottenbahn zum Gipfel mit der Basilika und über sechs
// Haarnadelkurven wieder hinunter. Einzige Strecke mit richtig vielen Höhenmetern (rund 85 m).
// Norden ist -z. Alle Häuser sind erfunden, keine echten Adressen oder Personen.
// Koordinaten in Metern: [x, z, Höhe, { w: Fahrbahnbreite, bank: Neigung in Grad }]
import { details, update } from './poestlingberg-details.js';

export const BERG = { x: 60, z: -900, h: 90 };
// Punkt auf der Spirale: Winkel ab Süden im Uhrzeigersinn, Abstand zum Gipfel
const S = (deg, r, y, o) => { const a = (deg * Math.PI) / 180; return [Math.round(BERG.x - r * Math.sin(a)), Math.round(BERG.z + r * Math.cos(a)), y, o]; };
const G = (dx, dz, y, o) => [BERG.x + dx, BERG.z + dz, y, o];      // relativ zur Basilika
const H = { w: 15 };                                              // Kehren etwas breiter

const ctrl = [
  // 0 Hauptplatz
  [0, 10, 3, { w: 18 }], [0, -60, 3, { w: 18 }],
  // 2 Donaubrücke
  [0, -122, 4.5, { w: 16 }], [0, -180, 8], [0, -230, 9.2], [0, -280, 8], [0, -338, 4.5],
  // 7 Bergbahn-Trasse
  [-10, -400, 4.5, { w: 17 }], [-45, -475, 6.5, { w: 17 }], [-88, -555, 12, { w: 17 }], [-130, -600, 16, { w: 16 }], [-190, -590, 21, { w: 16 }], [-246, -556, 26, { w: 16 }],
  [-304, -578, 30, { w: 16 }], [-314, -642, 34.5, { w: 16 }], [-268, -694, 38, { w: 16 }], [-240, -745, 41, { w: 16 }],
  // 17 Waldkurven
  S(82, 318, 46), S(97, 288, 50), S(111, 318, 54), S(125, 262, 58), S(140, 306, 62), S(154, 250, 65), S(168, 274, 68),
  // 24 Grottenbahn
  S(181, 240, 70.5), S(198, 228, 72.5), S(214, 214, 75), S(230, 197, 77), S(246, 172, 80), S(262, 142, 83),
  // 30 Basilika-Gipfel
  G(112, -4, 86, { w: 16 }), G(80, 38, 88, { w: 18 }), G(20, 55, 89, { w: 20 }), G(-48, 60, 89, { w: 18 }), G(-80, 90, 89, { w: 16 }), G(-58, 124, 89, { w: 16 }), G(-8, 131, 89, { w: 18 }),
  // 37 Aussichtskante: Sprung auf die Wolkenkissen
  G(48, 136, 76, { w: 20 }), G(90, 141, 73.5, { w: 18 }),
  // 39 Serpentinen
  [190, -758, 71], [232, -757, 69, H], [262, -727, 66, H], [230, -696, 63, H],
  [140, -696, 57, H], [109, -665, 54, H], [140, -634, 51, H],
  [250, -634, 45, H], [281, -603, 42, H], [250, -572, 39, H],
  [145, -572, 33, H], [114, -541, 30, H], [145, -510, 27, H],
  [265, -510, 21, H], [296, -479, 18.5, H], [265, -448, 16, H],
  [160, -448, 11.5, H], [129, -417, 9.5, H], [160, -386, 7.5, H], [260, -388, 5, H],
  // 59 Eisenbahnbrücke
  [334, -374, 4.5], [372, -326, 5], [374, -270, 8], [374, -220, 9], [374, -165, 7], [368, -112, 4.5],
  // 65 Altstadt
  [330, -62, 3.2], [270, -48, 3], [214, -72, 3], [160, -52, 3], [126, 0, 3], [104, 62, 3], [66, 106, 3], [22, 112, 3], [0, 78, 3, { w: 16 }], [0, 44, 3, { w: 18 }],
];

// Bergform: aus den Höhen der Fahrbahn gemittelt, damit überall ein runder Berg ohne Klippen entsteht
const stuetzen = ctrl.filter((c, i) => !(i >= 3 && i <= 5) && !(i >= 61 && i <= 63)).map((c) => [c[0], c[1], c[2]]);
for (const [dx, dz, y] of [[0, 0, 89.5], [-30, 20, 89.5], [30, 10, 89], [0, -50, 88], [-70, -20, 87], [-120, -60, 76], [40, -110, 82], [-60, -130, 80], [-130, 60, 78], [-120, 140, 72], [-60, 230, 48], [-40, 330, 24]]) stuetzen.push([BERG.x + dx, BERG.z + dz, y]);
for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; stuetzen.push([BERG.x + Math.cos(a) * 560, BERG.z + Math.sin(a) * 560, 5]); }
function height(x, z) {
  let sum = 0, w = 0;
  for (const [a, b, y] of stuetzen) { const d = (x - a) ** 2 + (z - b) ** 2 + 500, q = 1 / (d * d); sum += y * q; w += q; }
  const r = Math.hypot(x - BERG.x, z - BERG.z), f = Math.max(0, Math.min(1, (660 - r) / 120));
  return 3 + (sum / w - 3) * f + (r > 480 ? 2.4 * Math.sin(x / 70 + 1) * Math.cos(z / 85) : 0);
}

const BUNT = ['#ffe2a8', '#ffc8a8', '#cfe8c0', '#f8d0d8', '#c8dcf0', '#fff0d0', '#e8d0f0'];
const LAUB = ['#ffffff', '#e8ffd8', '#fff0b8', '#d8f0c8'];

export default {
  id: 'poestlingberg-spirale',
  name: 'Pöstlingberg-Spirale',
  short: 'Pöstlingberg',
  emoji: '⛰️',
  desc: 'Hauptplatz, Donaubrücke, Bergbahn, Grottenbahn, Basilika und sechs Haarnadelkurven',
  laps: 3,
  env: {
    sky: '#79c4f2', fog: '#cfe6ee', fogNear: 170, fogFar: 480,
    hemi: ['#fff8ea', '#7f9a6a', 1.6], sun: ['#fff0cc', 1.9], sunPos: [130, 170, 110],
    mountains: { count: 0 }, clouds: 0,                               // Himmel, Alpen und Stadtblick sind gemalt (details)
  },
  ground: { base: '#74bd55', verge: '#8cc963', hills: { amp: 0, scale: 300 }, height, margin: 260 },
  road: { width: 14, color: '#626672', color2: '#5d616d', line: 'none', edge: null, curb: ['#e8503a', '#ffffff'] },
  tirePalette: ['#e8503a', '#ffffff', '#ffd23f', '#ffffff'],
  start: { banner: '★ PÖSTLINGBERG ★' },
  details, update,
  ctrl,

  bridges: [{ from: '#2+14', to: '#6-14' }, { from: '#60+4', to: '#64-10' }],

  zones: [
    { from: 0, id: 'platz', name: 'Linzer Hauptplatz', barrier: 'bollard',
      road: { color: '#8d8a90', color2: '#86838a', curb: ['#d8d2c6', '#f0ebe0'] },
      ground: { color: '#a9bf8a', pattern: 'plaza', plaza: '#d6cdbd' },
      deco: [
        { rule: 'row', kind: { stadthaus: 3, stadthaus2: 2 }, lat: 34, every: 13.4, side: 'both', to: 0.86, tint: BUNT, clear: 14 },
        { rule: 'row', kind: 'laterne', lat: 5, every: 22, side: 'both', offset: 8, clear: 4 },
        { rule: 'scatter', kind: 'gastgarten', per100: 12, lat: [11, 22], to: 0.8, tint: ['#e8503a', '#ffffff', '#ffd23f', '#5aa0e0'], clear: 8 },
        { rule: 'row', kind: 'crowd', lat: 6, every: 17, side: 'both', to: 0.8, clear: 4.6 },
      ] },
    { from: 2, id: 'bruecke', name: 'Donaubrücke', barrier: 'none', road: { line: 'dashed', edge: '#f0f0f0', curb: null }, ground: { color: '#7fc45c' }, deco: [] },
    { from: 6, id: 'trasse', name: 'Bergbahn-Trasse', barrier: 'fence',
      road: { color: '#686b74', color2: '#63666f', curb: ['#ffd23f', '#ffffff'] },
      ground: { color: '#7cc558' },
      deco: [
        { rule: 'row', kind: { villa: 3, stadthaus2: 1 }, lat: [24, 28], every: 27, side: 'both', from: 0.02, to: 0.36, tint: BUNT, clear: 13, jitter: 5 },
        { rule: 'row', kind: 'villa', lat: [22, 30], every: 44, side: 'left', from: 0.45, to: 0.95, tint: BUNT, clear: 13, jitter: 8 },
        { rule: 'row', kind: 'laterne', lat: 5, every: 34, side: 'left', clear: 4 },
        { rule: 'scatter', kind: { treeFruit: 2, ahorn: 3, bush: 2, treeBloom: 1 }, per100: 13, lat: [10, 75], tint: '#8ad070', clear: 7 },
      ] },
    { from: 17, id: 'wald', name: 'Waldkurven', barrier: 'hedge',
      road: { color: '#64645f', color2: '#5e5f5a', curb: ['#8a6a48', '#d8c8a8'] },
      ground: { color: '#5a9e44' },
      deco: [
        { rule: 'row', kind: { buche: 3, ahorn: 2, tree2: 1 }, lat: [7.5, 11], every: 9, side: 'both', tint: LAUB, clear: 6 },
        { rule: 'scatter', kind: { buche: 4, ahorn: 3, pine: 2 }, per100: 34, lat: [13, 80], tint: LAUB, clear: 9 },
        { rule: 'scatter', kind: { farn: 5, rock: 1, holzstoss: 1 }, per100: 16, lat: [6, 18], tint: '#d8d8c8', clear: 5 },
        { rule: 'row', kind: 'eichhornBaum', lat: 7, every: 95, side: 'both', offset: 30, clear: 6 },
      ] },
    { from: 24, id: 'grotte', name: 'Grottenbahn', barrier: 'none',
      road: { color: '#6a58a8', color2: '#6250a0', curb: ['#ffd23f', '#ff6fb0'] },
      ground: { color: '#5fa548' },
      deco: [{ rule: 'scatter', kind: { buche: 3, pine: 2, ahorn: 2 }, per100: 26, lat: [24, 85], tint: LAUB, clear: 17 }] },
    { from: 30, id: 'gipfel', name: 'Basilika-Gipfel', barrier: 'railing',
      road: { color: '#b0a894', color2: '#a8a08c', curb: ['#fff8e4', '#e0b850'] },
      ground: { color: '#84cc5c', pattern: 'plaza', plaza: '#dcd2b8' },
      deco: [
        { rule: 'row', kind: 'gipfelbaum', lat: 7, every: 15, side: 'left', from: 0.1, to: 0.85, clear: 5 },
        { rule: 'row', kind: 'rosenbeet', lat: 6, every: 18, side: 'right', from: 0.12, to: 0.55, rot: 'along', scale: 0.7, tint: ['#ff5a7a', '#ffd23f', '#ff9ac0'], clear: 4.4 },
        { rule: 'row', kind: 'crowd', lat: 9, every: 20, side: 'both', from: 0.3, to: 0.9, clear: 5 },
        { rule: 'row', kind: 'fernrohr', lat: 5.4, every: 12, side: 'left', from: 0.55, to: 0.86, clear: 4 },
      ] },
    { from: 37, id: 'serpentinen', name: 'Serpentinen', barrier: 'guardrail',
      road: { line: 'dashed', lineColor: '#fff2b0', edge: '#f2f2f2', curb: ['#e8503a', '#ffffff'] },
      ground: { color: '#7fc956' },
      deco: [
        { rule: 'scatter', kind: { pine: 2, ahorn: 3, bush: 3, rock: 2, treeBloom: 1 }, per100: 22, lat: [10, 70], from: 0.06, tint: '#b8d8a0', clear: 7 },
        { rule: 'scatter', kind: 'flowers', per100: 9, lat: [6, 14], clear: 4.4 },
        { rule: 'row', kind: 'villa', lat: 24, every: 60, side: 'left', from: 0.72, tint: BUNT, clear: 13 },
      ] },
    { from: 59, id: 'bruecke2', name: 'Eisenbahnbrücke', barrier: 'none', road: { line: 'solid', edge: '#f0f0f0', curb: null }, ground: { color: '#7fc45c' }, deco: [] },
    { from: 65, id: 'altstadt', name: 'Altstadt', barrier: 'bollard',
      road: { color: '#94897e', color2: '#8c8177', curb: ['#d8d2c6', '#b8503c'] },
      ground: { color: '#a9bf8a', pattern: 'plaza', plaza: '#cfc4b2' },
      deco: [
        { rule: 'row', kind: { stadthaus: 1, stadthaus2: 1 }, lat: 15, every: 13.4, side: 'both', from: 0.05, to: 0.9, tint: BUNT, clear: 11 },
        { rule: 'row', kind: 'laterne', lat: 5, every: 26, side: 'both', clear: 4 },
        { rule: 'scatter', kind: { gastgarten: 2, crowd: 1 }, per100: 7, lat: [6, 8], tint: ['#e8503a', '#ffffff', '#ffd23f', '#5aa0e0'], clear: 5 },
      ] },
  ],

  bumps: [{ at: 'platz:0.8' }, { at: 'altstadt:0.4' }, { at: 'wald:0.47', h: 0.35, len: 8 }],
  ramps: [{ at: '#36+16', h: 1.7, up: 16, down: 1 }],

  shortcuts: [
    // steile Stiege quer durch die Schleife der Bergbahn: bremst, lohnt sich nur mit Turbo
    { id: 'stiege', name: 'Bergbahn-Stiege', from: '#10-6', to: '#15+22', width: 7, surface: 'grass', barrier: 'picket', mouth: 20, gapLen: 34,
      via: [[-166, -636, 18.8], [-204, -668, 27], [-238, -697, 35.5]] },
    // Geheimgang hinter dem Wasserfall
    { id: 'geheimgang', name: 'Geheimgang', from: '#24+22', to: '#27+14', width: 8, surface: 'sand', barrier: 'none', mouth: 24, gapLen: 44,
      via: [S(196, 203, 72.6), S(208, 186, 74.2), S(220, 178, 75.8)] },
    // Waldweg zwischen zwei Serpentinen
    { id: 'waldweg', name: 'Waldweg', from: '#46-46', to: '#48+40', width: 7, surface: 'grass', barrier: 'fence', mouth: 16, gapLen: 30,
      via: [[226, -618, 44.6], [230, -603, 42], [226, -588, 39.5]] },
  ],

  lakes: [{ x: 180, z: -230, rx: 1400, rz: 68, level: 0, color: '#4f9fc8' }],

  // Drachenzug: quert in der Grotte die Fahrbahn (Fahrzeug wird in details zum Drachen)
  rails: [{ id: 'drache', kind: 'tram', terminus: false, cars: 3, speed: 17, pause: 8, points: [S(238, 272, 72), S(238, 187, 78), S(238, 100, 82)].map((p) => p.slice(0, 3)) }],

  obstacles: [
    { type: 'mover', model: 'bergbahn', from: '#7+10', to: '#16+20', lat: 0.5, speed: 18 },
    { type: 'walkers', model: 'eichhorn', at: 'wald:0.3', count: 4, period: 12, cross: 6 },
    { type: 'walkers', model: 'eichhorn', at: 'wald:0.78', count: 3, period: 10, cross: 5 },
  ],

  items: ['platz:0.7', 'trasse:0.25', 'trasse:0.8', 'wald:0.55', 'grotte:0.5', 'gipfel:0.45', 'serpentinen:0.3', 'serpentinen:0.68', 'altstadt:0.35'],
  boosts: [['bruecke:0.3', 0], ['#10-22', 0.3], ['trasse:0.55', -0.4], ['wald:0.12', 0], ['grotte:0.12', -0.3], ['#36+2', 0],
    ['#42+14', 0.3], ['#45+14', -0.3], ['#48+44', 0.3], ['#51+14', -0.3], ['#54+14', 0.3], ['#57+14', -0.3], ['bruecke2:0.5', 0]],
};
