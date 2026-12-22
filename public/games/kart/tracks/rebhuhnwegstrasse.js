// Rebhuhnwegstraße – Einstiegsstrecke durch die Vogelsiedlung im Linzer Süden (Pichling),
// hinaus zu den Feldern, über die Wiener Straße und den Bahnübergang, am Pichlinger See
// entlang und durch die solarCity zurück. Leicht, breit, viele sanfte Kurven.
// Alle Häuser sind erfunden, keine echten Adressen oder Personen.
// Koordinaten in Metern: [x, z, Höhe, { w: Fahrbahnbreite, bank: Neigung in Grad }]
import { details } from './rebhuhnwegstrasse-details.js';

const W = 22; // Wiener Straße ist breit

export default {
  id: 'rebhuhnwegstrasse',
  name: 'Rebhuhnwegstraße',
  short: 'Rebhuhnweg',
  emoji: '🐦',
  desc: 'Siedlung, Felder, Bahnübergang, Pichlinger See und solarCity',
  laps: 3,
  env: {
    sky: '#8fd0ff', fog: '#cfe8f5', fogNear: 140, fogFar: 430,
    hemi: ['#fff6e0', '#6a9a45', 1.55], sun: ['#ffe2b0', 1.9], sunPos: [-120, 160, 90],   // warmer Sommernachmittag
    mountains: { count: 18, colors: ['#8fb7c9', '#a4c3a0', '#9ab0c8'], dist: 300, height: 110 },   // Alpenvorland in der Ferne
    clouds: 16,
  },
  ground: { base: '#74c450', verge: '#86c95a', hills: { amp: 5, scale: 260 }, margin: 280 },
  road: { width: 14, color: '#5f6472', color2: '#5a5f6d', line: 'none', edge: null, curb: ['#c9ccd4', '#e2e4ea'] },
  tirePalette: ['#ff4f8b', '#ffd23f', '#2e86ff', '#3ccf4e'],
  start: { banner: '★ REBHUHNWEGSTRASSE ★' },
  details,   // Häuser mit Gärten, Schilder, Bauernhof, Bahnhof, Strandleben, bewegte Deko

  ctrl: [
    // 0 Vogelsiedlung
    [0, 0, 1.5], [110, 0, 1.5], [180, -20, 2], [220, -78, 2.5], [290, -104, 3], [362, -84, 3], [402, -32, 3.5], [470, 0, 4], [545, 10, 4.5],
    // 9 Rebhuhn-Felder
    [625, -5, 6], [690, -50, 8, { bank: 4 }], [715, -130, 11], [700, -210, 12], [745, -275, 10, { bank: -3 }], [830, -290, 8], [905, -255, 9],
    [965, -300, 10, { bank: 4 }], [960, -400, 11], [900, -470, 9, { w: 16 }], [800, -540, 7, { w: 18 }],
    // 20 Wiener Straße
    [700, -585, 6, { w: W }], [560, -608, 5.5, { w: W }], [420, -615, 5.5, { w: W }], [280, -612, 5.5, { w: W }], [170, -606, 5.6, { w: 19 }],
    // 25 Bahnübergang Westbahn
    [90, -600, 6, { w: 16 }], [20, -592, 6], [-60, -570, 5.5],
    // 28 Pichlinger See
    [-130, -530, 4], [-195, -470, 3], [-238, -400, 2.2], [-186, -322, 2], [-236, -232, 2], [-262, -150, 2.2], [-300, -90, 2.4], [-332, -22, 1.5],
    // 35a Unterführung unter der Westbahn
    [-322, 22, -3.2],
    // 37 solarCity-Schleife
    [-300, 62, 1.5, { w: 13 }], [-245, 105, 3.5, { w: 13 }], [-185, 70, 4, { w: 13 }], [-125, 118, 3.5, { w: 13 }], [-68, 92, 3, { w: 13 }], [-52, 42, 2.5], [-32, 8, 2],
  ],

  zones: [
    { from: 0, id: 'siedlung', name: 'Vogelsiedlung', barrier: ['hedge', 'picket', 'hedge', 'gardenWall'],
      road: { line: 'none', curb: ['#c9ccd4', '#e2e4ea'] },
      ground: { color: '#7fcf58' },
      deco: [
        { rule: 'row', kind: 'lamp', lat: 4.6, every: 46, side: 'right', clear: 3.6, rot: Math.PI },
        { rule: 'set', items: [
          { kind: 'sign30', f: 0.03, lat: 5, rot: 0 }, { kind: 'sign30', f: 0.55, lat: -5, rot: 0 },
        ] },
      ] },
    { from: 9, id: 'felder', name: 'Rebhuhn-Felder', barrier: 'fence',
      road: { color: '#62676f', color2: '#5d626b', curb: null, edge: '#e8e8e8' },
      ground: { color: '#8acb55', pattern: 'fields', fields: ['#e8c547', '#d9b23a', '#9bd15a', '#78b844', '#c8a24a', '#f0d465'], stripe: 42, angle: 0.5 },
      deco: [
        { rule: 'field', kind: 'corn', side: 'left', lat: [8, 40], spacing: 4.2, from: 0.05, to: 0.42 },
        { rule: 'field', kind: 'corn', side: 'right', lat: [10, 34], spacing: 4.2, from: 0.62, to: 0.95 },
        { rule: 'scatter', kind: { wheatStack: 4, hayBale: 3 }, per100: 9, lat: [12, 110] },
        { rule: 'scatter', kind: { tree: 1, poplar: 2 }, per100: 3, lat: [30, 160] },
        { rule: 'row', kind: 'poplar', lat: 7, every: 22, side: 'right', from: 0.42, to: 0.6, clear: 3.5 },
        { rule: 'set', items: [{ kind: 'shed', f: 0.3, lat: 40, tint: '#ffe0c0', scale: 2.2 }, { kind: 'shed', f: 0.32, lat: 52, tint: '#ffe0c0', scale: 1.6 }] },
      ] },
    { from: 20, id: 'wiener', name: 'Wiener Straße', barrier: 'guardrail',
      road: { color: '#555a66', color2: '#525762', line: 'dashed', edge: '#f2f2f2', curb: null },
      ground: { color: '#80c255', pattern: 'plaza', plaza: '#b9bcc4' },
      deco: [
        { rule: 'row', kind: 'lamp', lat: 4.6, every: 40, side: 'both', clear: 3.6, rot: Math.PI },
        { rule: 'row', kind: { houseFlat: 3, solarRow: 1 }, lat: 62, every: 38, side: 'left', tint: ['#ffffff', '#f4ead8', '#e8eef8'], clear: 12 },
        { rule: 'scatter', kind: { tree2: 2, tree: 1, poplar: 1, bush: 2 }, per100: 13, lat: [9, 60], side: 'right', tint: '#6cc060' },
        { rule: 'set', items: [
          { kind: 'trafficLight', f: 0.42, lat: 12.5, rot: 0 }, { kind: 'trafficLight', f: 0.45, lat: -12.5, rot: 0 },
          { kind: 'busStop', f: 0.7, lat: 14, rot: 0 },
        ] },
      ] },
    { from: 25, id: 'bahn', name: 'Bahnübergang', barrier: 'guardrail',
      road: { color: '#5a5f6b', line: 'solid', lineColor: '#ffd23f', edge: '#f2f2f2', curb: null },
      ground: { color: '#86c457' },
      deco: [
        { rule: 'scatter', kind: { tree: 3, pine: 2, bush: 2 }, per100: 10, lat: [12, 80], tint: '#6cc060' },
      ] },
    { from: 28, id: 'see', name: 'Pichlinger See', barrier: 'railing',
      road: { color: '#6a6e78', curb: ['#e9d9b0', '#f4ead0'] },
      ground: { color: '#7fcf5a' },
      deco: [
        { rule: 'scatter', kind: { umbrella: 3, deckchair: 3, towel: 3 }, per100: 14, lat: [7, 26], side: 'right', from: 0.2, to: 0.75, tint: ['#ff4f8b', '#ffd23f', '#2e86ff', '#3ccf4e', '#ff7a1a', '#ffffff'], clear: 3.5 },
        { rule: 'scatter', kind: { pedalo: 1, buoy: 1 }, per100: 4, lat: [30, 110], side: 'right', water: true, tint: ['#ffffff', '#ffd23f', '#ff9ec7'] },
        { rule: 'scatter', kind: { tree2: 2, poplar: 2, reed: 1 }, per100: 8, lat: [10, 70], side: 'left', tint: '#6cc060' },
        { rule: 'set', items: [
          { kind: 'kiosk', f: 0.18, lat: 16 }, { kind: 'lifeguard', f: 0.5, lat: 18 }, { kind: 'kiosk', f: 0.82, lat: -16, tint: '#ffe0e0' },
        ] },
      ] },
    { from: 37, id: 'solar', name: 'solarCity', barrier: 'bollard',
      road: { color: '#5c6170', line: 'dashed', lineColor: '#ffffff', curb: ['#ffd23f', '#3d4250'] },
      ground: { color: '#7ccc5c', pattern: 'plaza', plaza: '#cfd2da' },
      deco: [
        { rule: 'row', kind: { solarBlock: 2, solarRow: 1 }, lat: 22, every: 30, side: 'both', tint: ['#ffffff', '#f4f6fa', '#ffffff', '#ffe9b0', '#dcecf8', '#e2f2d8', '#ffd8c0'], clear: 14, jitter: 6 },
        { rule: 'scatter', kind: { solarTree: 1, bush: 2, tree: 1 }, per100: 6, lat: [8, 18], tint: '#6cc060' },
      ] },
  ],

  // kleine Bodenschwellen in der Siedlung (Hüpfer) und die Sprungschanze am Holzsteg
  bumps: [{ at: 'siedlung:0.2' }, { at: 'siedlung:0.36' }, { at: 'siedlung:0.7' }, { at: 'solar:0.55' }],
  ramps: [{ at: 'see:0.12', h: 1.3, up: 14, down: 3 }],
  surfaces: [
    { from: 'see:0.04', to: 'see:0.15', surface: 'wood' },    // Holzsteg ins Seebad
    { from: 'see:0.3', to: 'see:0.66', surface: 'sand' },     // Fahrt am Strand (etwas rutschig)
  ],

  shortcuts: [
    { id: 'laube', name: 'Gartenlaube', from: '#2+12', to: '#5+30', width: 6.5, surface: 'path', barrier: 'hedge', mouth: 22,
      via: [[232, -38, 2.4], [290, -46, 2.8], [345, -50, 3]],
      props: [{ kind: 'arbor', f: 0.5 }, { kind: 'gnome', f: 0.3, lat: 4.5 }, { kind: 'flowers', f: 0.62, lat: -4.5 }] },
    { id: 'stoppelfeld', name: 'Stoppelfeld', from: '#13+35', to: '#17+40', width: 14, surface: 'grass', barrier: 'hayBale', mouth: 24,
      via: [[835, -332, 8.5], [900, -385, 9.5]] },
    { id: 'steg', name: 'Steg-Sprung', from: '#30-8', to: '#32+12', width: 8, surface: 'wood', barrier: 'railing', terrain: false, mouth: 18,
      via: [[-250, -382, 1.7], [-254, -350, 1.7], [-255, -336, 1.9], [-255, -322, 4.2], [-254, -288, 1.5], [-250, -262, 1.6]],
      gaps: [{ via: [3, 4] }] },
  ],

  lakes: [
    { x: -430, z: -300, rx: 150, rz: 175, level: 0, color: '#3a9fb0' },
    { x: -265, z: -312, rx: 46, rz: 78, level: 0, color: '#3a9fb0' },
  ],

  rails: [
    { id: 'westbahn', kind: 'train', speed: 36, pause: 2,
      points: [[420, -1250, 5], [40, -592, 6], [-110, -332, 4.5], [-260, -72, 3.5], [-345, 75, 3.5], [-520, 378, 3]] },
    { id: 'tram', kind: 'tram', speed: 12, pause: 5, colors: ['#e8202a', '#ffffff'],
      points: [[-150, 420, 3], [-150, 200, 3.5], [-150, 60, 3.6], [-150, -10, 3]] },
  ],

  obstacles: [
    { type: 'walkers', model: 'rebhuhn', at: 'felder:0.18', count: 5, period: 13, cross: 7 },
    { type: 'walkers', model: 'rebhuhn', at: 'felder:0.72', count: 4, period: 11, cross: 6 },
    { type: 'mover', model: 'traktor', from: 'wiener:0.02', to: 'wiener:0.98', lat: 0.45, speed: 13 },
  ],

  items: ['siedlung:0.45', 'felder:0.3', 'felder:0.92', 'wiener:0.55', 'see:0.42', 'solar:0.3'],
  boosts: [['siedlung:0.12', 0], ['felder:0.48', 0.4], ['wiener:0.2', -0.4], ['see:0.08', 0], ['see:0.22', 0.5], ['solar:0.75', 0]],
};
