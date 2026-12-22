// Urfix-Fiasko – abends über den Jahrmarkt am Donauufer in Urfahr: Budengasse, Festzelt,
// Autodrom, Riesenrad, Donaulände und zum Schluss über die Achterbahn. Mittelschwer.
// Alle Zelte und Buden sind erfunden, keine echten Wirts- oder Firmennamen.
// Fahrtrichtung zuerst nach Osten (+x); die Donau liegt im Süden (+z).
const Z = -265;   // Mittelachse des Festzelts

export default {
  id: 'urfix-fiasko',
  name: 'Urfix-Fiasko',
  short: 'Urfix',
  emoji: '🎡',
  desc: 'Jahrmarkt bei Nacht: Festzelt, Autodrom, Riesenrad, Donaulände und Achterbahn',
  laps: 3,
  env: {
    sky: '#1f1a4a', fog: '#6a4a80', fogNear: 120, fogFar: 430,
    hemi: ['#e2d6ff', '#a07aa8', 2.5], sun: ['#ffb27a', 1.1], sunPos: [-160, 90, 60],   // letztes Abendrot
    mountains: { count: 0 }, clouds: 9, cloudColor: '#6b5596',
  },
  ground: { base: '#4f7f58', verge: '#6a7f6a', hills: { amp: 1.5, scale: 240, base: 1.2 }, margin: 280 },
  road: { width: 16, color: '#5b5672', color2: '#55506b', line: 'none', edge: null, curb: ['#ff4f8b', '#ffffff'] },
  tirePalette: ['#ff4f8b', '#ffd23f', '#35d6ff', '#4be36a'],
  start: { banner: '★ URFIX-FIASKO ★' },

  ctrl: [
    // 0 Markteingang
    [0, 0, 1.5], [110, 0, 1.5], [210, -8, 1.5],
    // 3 Budengasse
    [280, -40, 1.5, { w: 13 }], [330, -100, 1.6, { w: 12 }], [298, -170, 1.8, { w: 12 }], [345, -232, 2, { w: 12 }], [430, -222, 2, { w: 12 }], [470, -160, 1.8, { w: 12 }], [530, -118, 1.6, { w: 12 }], [600, -150, 1.6, { w: 12 }], [622, -222, 1.6, { w: 13 }],
    // 12 Festzelt
    [700, Z, 1.5], [780, Z, 1.5], [860, Z, 1.5], [940, Z, 1.5],
    // 16 Autodrom
    [1030, -250, 1.5, { w: 24 }], [1105, -195, 1.5, { w: 36 }], [1135, -110, 1.5, { w: 38 }], [1135, -40, 1.5, { w: 32 }], [1120, 10, 1.6, { w: 18 }],
    // 21 Riesenrad
    [1095, 55, 2], [1125, 92, 3], [1175, 85, 4.5], [1218, 52, 6], [1275, 42, 7.5, { bank: -2 }], [1335, 75, 8, { bank: -2 }], [1358, 135, 8, { bank: -2 }], [1335, 190, 8, { bank: -2 }], [1280, 215, 7], [1225, 195, 5], [1175, 170, 3.5], [1130, 188, 2.5],
    // 33 Donaulände
    [1085, 228, 1.8, { w: 18 }], [1020, 240, 1.6, { w: 20 }], [860, 234, 1.6, { w: 20 }], [700, 242, 1.6, { w: 20 }], [540, 236, 1.6, { w: 20 }], [400, 242, 1.6, { w: 18 }],
    // 39 Achterbahn
    [300, 225, 1.6, { w: 14 }], [210, 185, 1.6, { w: 12 }], [130, 195, 1.6, { w: 12 }], [60, 235, 1.6, { w: 12 }], [-20, 225, 1.6, { w: 12 }], [-70, 165, 1.6, { w: 12 }], [-140, 150, 1.6, { w: 12 }], [-205, 185, 1.6, { w: 12 }],
    [-270, 150, 1.6, { w: 12 }], [-275, 75, 1.6, { w: 12 }], [-215, 30, 1.6, { w: 12 }], [-222, -40, 1.6, { w: 12 }], [-165, -75, 1.6, { w: 12 }], [-100, -42, 1.6, { w: 14 }], [-52, -8, 1.5],
  ],

  // Achterbahn: Höhe über dem Boden, [Anteil des Abschnitts, Meter]
  trestle: [{ from: '#39+15', to: '#52-5', h: [[0, 0], [0.13, 9], [0.23, 3.5], [0.36, 13], [0.47, 5], [0.57, 10], [0.66, 5], [0.79, 14], [1, 0]] }],

  zones: [
    { from: 0, id: 'tor', name: 'Markteingang', barrier: 'bollard',
      ground: { color: '#5a7f5e', pattern: 'plaza', plaza: '#8a83a0' },
      deco: [
        { rule: 'row', kind: { budeSuess: 2, budeWatte: 1, budeLangos: 1 }, lat: 9, every: 13, side: 'both', from: 0.05, clear: 5 },
        { rule: 'row', kind: 'crowd', lat: 5.2, every: 21, side: 'both', offset: 6, clear: 4 },
        { rule: 'scatter', kind: { rundzelt: 2, lichterbaum: 3 }, per100: 7, lat: [26, 80], clear: 8 },
        { rule: 'set', items: [{ kind: 'schaumrolle', f: 0.42, lat: 32 }, { kind: 'huepfburg', f: 0.7, lat: -32 }] },
      ] },
    { from: 3, id: 'buden', name: 'Budengasse', barrier: 'bollard',
      road: { color: '#6b5f78', color2: '#635870', curb: ['#ffd23f', '#7a3fa8'] },
      ground: { color: '#5a7a60', pattern: 'plaza', plaza: '#837b98' },
      deco: [
        { rule: 'row', kind: { budeLangos: 1, budeWatte: 1, budeSchiess: 1, budeSuess: 1 }, lat: 7.6, every: 10, side: 'both', clear: 5 },
        { rule: 'row', kind: 'crowd', lat: 5, every: 24, side: 'both', offset: 5, clear: 4 },
        { rule: 'scatter', kind: { rundzelt: 2, lichterbaum: 3, almhuette: 1 }, per100: 6, lat: [22, 60], clear: 9 },
      ] },
    { from: 12, id: 'zelt', name: 'Flexo-Festzelt', barrier: 'hayBale',
      road: { color: '#b07d4a', color2: '#a57342', curb: ['#4f95ec', '#ffffff'] },
      ground: { color: '#5a7a60', pattern: 'plaza', plaza: '#a8875e' },
      deco: [
        { rule: 'row', kind: 'bierbank', lat: 7.6, every: 7, side: 'left', from: 0.04, to: 0.74, rot: 0, clear: 5.5 },
        { rule: 'row', kind: 'bierbank', lat: 12.6, every: 7, side: 'left', from: 0.05, to: 0.74, rot: 0, clear: 5.5 },
        { rule: 'row', kind: 'bierbank', lat: 7.6, every: 7, side: 'right', from: 0.04, to: 0.3, rot: 0, clear: 5.5 },
        { rule: 'row', kind: 'bierbank', lat: 12.6, every: 7, side: 'right', from: 0.05, to: 0.3, rot: 0, clear: 5.5 },
        { rule: 'row', kind: 'bierbank', lat: 7.6, every: 7, side: 'right', from: 0.5, to: 0.74, rot: 0, clear: 5.5 },
        { rule: 'row', kind: 'bierbank', lat: 12.6, every: 7, side: 'right', from: 0.51, to: 0.74, rot: 0, clear: 5.5 },
        { rule: 'set', items: [{ kind: 'buehne', f: 0.4, lat: 19, rot: 0 }] },
        { rule: 'scatter', kind: { almhuette: 2, lichterbaum: 3 }, per100: 5, lat: [38, 85], clear: 9 },
        { rule: 'row', kind: 'fass', lat: 5.5, every: 5, side: 'both', from: 0.82, to: 0.98, clear: 4.5 },
      ] },
    { from: 16, id: 'autodrom', name: 'Autodrom', barrier: 'tires',
      road: { color: '#3b4a8c', color2: '#44549a', curb: ['#35d6ff', '#ff4f8b'] },
      ground: { color: '#527a5c', pattern: 'plaza', plaza: '#7d76a0' },
      deco: [
        { rule: 'row', kind: 'lichtmast', lat: 5.5, every: 16, side: 'both', clear: 4.5 },
        { rule: 'row', kind: 'crowd', lat: 6.5, every: 12, side: 'both', offset: 5, clear: 5 },
        { rule: 'row', kind: { budeSchiess: 1, budeLangos: 1, rundzelt: 1 }, lat: 15, every: 18, side: 'both', clear: 9 },
        { rule: 'set', items: [{ kind: 'messehalle', f: 0.45, lat: -58, rot: 0 }, { kind: 'messehalle', f: 0.75, lat: -58, rot: 0, tint: '#ffd9e8' }] },
      ] },
    { from: 21, id: 'riesenrad', name: 'Riesenrad-Kehre', barrier: 'railing',
      road: { curb: ['#ffd23f', '#ff4f8b'] },
      ground: { color: '#558a5e' },
      deco: [
        { rule: 'row', kind: 'lichtmast', lat: 5.5, every: 26, side: 'both', clear: 4.5 },
        { rule: 'scatter', kind: { lichterbaum: 4, rundzelt: 1, budeWatte: 1 }, per100: 8, lat: [12, 60], clear: 8 },
        { rule: 'set', items: [{ kind: 'crowd', f: 0.5, lat: 14 }, { kind: 'crowd', f: 0.54, lat: 14 }, { kind: 'crowd', f: 0.3, lat: -14 }] },
      ] },
    { from: 33, id: 'donau', name: 'Donaulände', barrier: 'railing',
      road: { color: '#575a78', color2: '#525570', line: 'dashed', lineColor: '#fff2b0', edge: '#e8e4ff', curb: null },
      ground: { color: '#4f8a5e' },
      deco: [
        { rule: 'row', kind: 'lichtmast', lat: 5.5, every: 30, side: 'both', clear: 4.5 },
        { rule: 'row', kind: { lichterbaum: 3, budeLangos: 1, budeSuess: 1, almhuette: 1 }, lat: [13, 18], every: 24, side: 'right', clear: 8 },
        { rule: 'scatter', kind: { rundzelt: 2, lichterbaum: 3, huepfburg: 1 }, per100: 4, lat: [30, 90], side: 'right', clear: 9 },
        { rule: 'scatter', kind: { crowd: 1 }, per100: 3, lat: [7, 11], side: 'both', clear: 4.5, face: true },
      ] },
    { from: 39, id: 'achterbahn', name: 'Achterbahn', barrier: 'none',
      road: { color: '#7a4fb8', color2: '#8f5fd0', curb: ['#ffd23f', '#ff4f8b'] },
      ground: { color: '#4f7f58' },
      deco: [
        { rule: 'scatter', kind: { lichterbaum: 4, rundzelt: 2, budeWatte: 1, budeSchiess: 1, almhuette: 1 }, per100: 9, lat: [9, 60], clear: 8 },
        { rule: 'scatter', kind: { crowd: 1 }, per100: 3, lat: [8, 14], clear: 5 },
      ] },
  ],

  ramps: [{ at: 'donau:0.72', h: 1.3, up: 14, down: 3 }],

  shortcuts: [
    // geradeaus durch die Geisterbahn statt um die Buden herum
    { id: 'geister', name: 'Geisterbahn', from: '#4-6', to: '#7+22', width: 8, surface: 'asphalt', barrier: 'none', mouth: 20, gapLen: 34,
      road: { color: '#2d2147', color2: '#362854', curb: ['#b04bff', '#4be36a'] },
      via: [[362, -135, 1.8], [392, -170, 1.9], [418, -200, 2]] },
    // Wiese mit Trampolinen: nur schneller, wenn man sie trifft
    { id: 'trampolin', name: 'Trampolinfeld', from: '#20-4', to: '#24+14', width: 10, surface: 'grass', barrier: 'fence', mouth: 20, gapLen: 34,
      via: [[1140, 28, 2.6], [1170, 40, 4], [1198, 46, 5.2]] },
    // Kinderrutsche vom Riesenrad-Podest zur Lände
    { id: 'rutsche', name: 'Kinderrutsche', from: '#29-5', to: '#34+18', width: 7, surface: 'asphalt', barrier: 'none', mouth: 24, gapLen: 40,
      road: { color: '#ffb52e', color2: '#ffc84a', curb: ['#ff4f6b', '#ffffff'] },
      via: [[1222, 238, 5.6], [1160, 252, 3.6], [1095, 256, 2]] },
  ],

  lakes: [{ x: 640, z: 415, rx: 1250, rz: 112, level: 0, color: '#3f5fc0' }],

  attractions: [
    { type: 'himmel' },
    // Markteingang und Budengasse
    { type: 'ueber', kind: 'lichterbogen', from: 'tor:0.12', to: 'tor:0.92', every: 75, fit: true },
    { type: 'ueber', kind: 'herzGirlande', from: 'tor:0.24', to: 'tor:0.8', every: 75, fit: true },
    { type: 'ueber', kind: 'lichterkette', from: 'buden:0.05', to: 'buden:0.95', every: 36, fit: true },
    { type: 'karussell', at: 'tor:0.55', lat: 42 },
    { type: 'watte', spots: [['buden:0.12', 0.4], ['buden:0.36', -0.4], ['buden:0.42', 0.35], ['buden:0.62', 0], ['buden:0.7', 0.5], ['buden:0.86', -0.45]] },
    { type: 'ueber', path: 'geister', kind: 'geisterTunnel', from: 0.27, to: 0.78, every: 6 },
    { type: 'ueber', path: 'geister', kind: 'geisterFront', from: 0.24, to: 0.24, every: 6, turn: true },
    { type: 'ueber', path: 'geister', kind: 'geisterFront', from: 0.81, to: 0.81, every: 6 },
    { type: 'schild', path: 'geister', f: 0.235, y: 11.6, w: 10, h: 1.8, text: 'GEISTERBAHN', bg: '#3a1f5a' },
    { type: 'geister', path: 'geister', spots: [0.36, 0.48, 0.6, 0.72] },
    // Festzelt
    { type: 'ueber', kind: 'zeltSegment', from: '#12+16', to: '#15-4', every: 8 },
    { type: 'ueber', kind: 'zeltGiebel', from: '#12+11', to: '#15+0', every: 400 },
    { type: 'schild', at: '#12+10.4', y: 8.4, w: 20, h: 2.6, text: 'FLEXO-FESTZELT', bg: '#1f4f9a' },
    { type: 'faesser', at: 'zelt:0.32', gap: 7, count: 3, period: 8 },
    { type: 'faesser', at: 'zelt:0.62', gap: 7, count: 3, period: 8, phase: 4 },
    // Autodrom
    { type: 'schild', at: 'autodrom:0.1', y: 8.6, w: 16, h: 2.4, text: 'AUTODROM', bg: '#1f3f8a' },
    { type: 'ueber', kind: 'lichterbogen', from: 'autodrom:0.105', to: 'autodrom:0.97', every: 400, fit: true },
    { type: 'ueber', kind: 'lichterkette', from: 'autodrom:0.25', to: 'autodrom:0.85', every: 30, fit: true },
    { type: 'scooter', from: 'autodrom:0.24', to: 'autodrom:0.86', count: 9 },
    // Riesenrad, Teppich, Trampoline, Rutsche
    { type: 'riesenrad', at: '#27', lat: 36, r: 32 },
    { type: 'teppich', at: '#30+12', lat: 30 },
    { type: 'trampoline', path: 'trampolin', spots: [[0.24, 0], [0.42, 1.5], [0.6, -1.5], [0.78, 0]] },
    { type: 'ueber', path: 'rutsche', kind: 'rutschenTor', from: 0.17, to: 0.17, every: 9 },
    { type: 'schwung', path: 'rutsche', from: 0.2, to: 0.6 },
    // Donaulände
    { type: 'bruecke', x: 620, z: 240, z0: 130, z1: 560, piers: [193, 300, 372, 444, 516] },
    { type: 'leuchtbau', x: 540, z: 168, w: 40, h: 22, d: 26, hue: [0.5, 0.92], ry: 0.12 },
    { type: 'leuchtbau', x: 430, z: 560, w: 110, h: 15, d: 24, hue: [0.55, 0.9], fog: false },
    { type: 'schiff', x0: 1080, x1: 240, z: 330 },
    { type: 'wellen', spots: ['donau:0.2', 'donau:0.45', 'donau:0.88'] },
    // Finale
    { type: 'achterbahn' },
    { type: 'schild', at: '#39+10', y: 8.8, w: 14, h: 2.2, text: 'ACHTERBAHN', bg: '#8a1f5a' },
    { type: 'ueber', kind: 'lichterbogen', from: '#39+10.5', to: '#52+6', every: 2000, fit: true },
    { type: 'karussell', at: 'achterbahn:0.45', lat: -45 },
    { type: 'feuerwerk' },
  ],

  items: ['tor:0.75', 'buden:0.5', 'zelt:0.15', 'autodrom:0.5', 'riesenrad:0.62', 'donau:0.4', 'achterbahn:0.35'],
  boosts: [['tor:0.35', 0], ['buden:0.93', 0], ['zelt:0.8', 0], ['riesenrad:0.2', 0.3], ['donau:0.12', 0.4], ['donau:0.3', -0.4], ['donau:0.6', 0.3], ['achterbahn:0.03', 0], ['achterbahn:0.29', 0], ['achterbahn:0.7', 0]],
};
