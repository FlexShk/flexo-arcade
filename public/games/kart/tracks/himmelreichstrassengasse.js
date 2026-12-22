// Himmelreichstraßengasse – vom Dorfplatz durch die Krems-Au, über die steile Himmelreich-Wand
// in die Wolken zum Sender-Gipfel, in Serpentinen hinunter, unter der Autobahn durch, mitten durch
// ein Möbelhaus und an der Zeltkirche vorbei zurück. Mittelschwer.
// Vorbild ist die Gegend um Audorf/Ansfelden. Häuser, Möbelhaus und Schilder sind erfunden.
// Fahrtrichtung zuerst nach Osten (+x), der Berg liegt im Norden (-z).
import { details, update, HALLE } from './himmelreich-details.js';

export default {
  id: 'himmelreichstrassengasse',
  name: 'Himmelreichstraßengasse',
  short: 'Himmelreich',
  emoji: '☁️',
  desc: 'Steil hinauf in die Wolken, wild hinunter, unter der Autobahn und durchs Möbelhaus',
  laps: 3,
  env: {
    sky: '#86cdfb', fog: '#d6ecf4', fogNear: 150, fogFar: 430,
    hemi: ['#fff8ea', '#77a552', 1.65], sun: ['#ffe9bf', 1.8], sunPos: [140, 170, 110],   // Sommermorgen
    mountains: { count: 0 }, clouds: 14,
  },
  ground: {
    base: '#7cc653', verge: '#8ccb5e', margin: 280, hills: { amp: 2.2, scale: 210, base: 1.2 },
    peaks: [{ x: 800, z: -410, rx: 330, rz: 360, h: 46, flat: 0.15 }, { x: 560, z: -400, rx: 480, rz: 360, h: 40 }],
  },
  road: { width: 14, color: '#666b76', color2: '#616671', line: 'none', edge: null, curb: ['#c9ccd4', '#e2e4ea'] },
  tirePalette: ['#ffd23f', '#ffffff', '#5ab8ff', '#ff8ab8'],
  start: { banner: '★ INS HIMMELREICH ★' },

  ctrl: [
    // 0 Dorfplatz
    [0, 0, 2, { w: 16 }], [110, 0, 2, { w: 16 }], [200, -10, 2],
    // 3 Krems-Au
    [280, 30, 1.7], [350, 95, 1.5], [440, 110, 1.5], [500, 45, 2], [570, -10, 2.8, { w: 12 }], [650, 20, 2], [720, 90, 1.6, { w: 10 }], [810, 95, 1.6], [870, 30, 2],
    // 12 Himmelreich-Wand
    [880, -50, 2.5, { w: 20 }], [880, -100, 7, { w: 20 }], [884, -150, 21, { w: 20 }], [884, -200, 38, { w: 20 }], [882, -250, 54, { w: 20 }], [878, -300, 64, { w: 20 }], [872, -345, 67, { w: 18 }],
    // 19 Sender-Gipfel
    [862, -400, 68.5, { bank: -3 }], [850, -460, 70, { bank: -4 }], [800, -500, 71, { bank: -4 }], [740, -485, 71, { bank: -4 }], [715, -430, 70], [690, -380, 68],
    // 25 Wilde Abfahrt
    [620, -345, 62], [540, -330, 55], [480, -370, 48, { bank: 4 }], [490, -440, 42, { bank: -4 }], [430, -490, 37, { bank: -5 }], [350, -470, 32, { bank: -5 }], [330, -400, 27], [380, -340, 22], [360, -275, 17.5, { bank: 5 }], [290, -250, 13, { bank: 4 }], [210, -280, 9], [150, -340, 5], [80, -370, 2.5],
    // 38 Autobahn
    [0, -372, 1.6], [-70, -368, 1], [-110, -366, 1], [-170, -362, 1.2], [-235, -335, 1.6],
    // 43 Möbelhaus
    [-262, -285, 1.8, { w: 13 }], [-268, -240, 1.8, { w: 13 }], [-300, -190, 1.8, { w: 13 }], [-300, -150, 1.8, { w: 13 }], [-268, -100, 1.8, { w: 13 }],
    // 48 Zeltkirche
    [-262, -50, 1.8], [-255, 20, 1.8], [-215, 55, 1.6], [-160, 50, 1.4], [-110, 30, 1.4], [-50, 6, 1.8, { w: 16 }],
  ],

  zones: [
    { from: 0, id: 'dorf', name: 'Dorfplatz', barrier: 'bollard',
      road: { color: '#8b8488', color2: '#837c80', curb: ['#d8d2c8', '#eee8de'] },
      ground: { color: '#84cc5a', pattern: 'plaza', plaza: '#cbbfae' },
      deco: [
        { rule: 'row', kind: { hrHaus: 3, house: 2 }, lat: 21, every: 21, side: 'both', from: 0.2, to: 0.98, clear: 13, tint: ['#fff2d6', '#ffe0e8', '#e0f0ff', '#e8ffe0', '#fff8b8', '#ffe4c4'] },
        { rule: 'row', kind: 'lamp', lat: 5, every: 34, side: 'both', clear: 3.6, rot: Math.PI },
        { rule: 'row', kind: { flowers: 3, crowd: 1 }, lat: 7.5, every: 13, side: 'both', offset: 5, clear: 4.5 },
        { rule: 'row', kind: { treeFruit: 1, treeBloom: 1, tree2: 1 }, lat: [36, 58], every: 14, side: 'both', clear: 9 },
        { rule: 'set', items: [{ kind: 'hrKirche', f: 0.27, lat: -46 }, { kind: 'hrMaibaum', f: 0.14, lat: 17 }, { kind: 'hrBrunnen', f: 0.13, lat: -17 }] },
      ] },
    { from: 3, id: 'au', name: 'Krems-Au', barrier: 'railing',
      road: { color: '#75705f', color2: '#6f6a5a', curb: ['#a98f66', '#c0a67c'] },
      ground: { color: '#62ad4b' },
      deco: [
        { rule: 'scatter', kind: { hrWeide: 3, tree2: 3, poplar: 2, tree: 2 }, per100: 20, lat: [14, 75], clear: 7 },
        { rule: 'scatter', kind: { hrWeide: 3, tree2: 2, tree: 2, poplar: 1 }, per100: 15, lat: [5.5, 16], clear: 6.4 },
        { rule: 'scatter', kind: { bush: 3, reed: 4, flowers: 2, hrStamm: 1 }, per100: 18, lat: [5, 24], clear: 4.6, tint: ['#5cb04c', '#78c258'] },
        { rule: 'scatter', kind: { reed: 1 }, per100: 6, lat: [8, 60], water: true },
      ] },
    { from: 12, id: 'wand', name: 'Himmelreich-Wand', barrier: 'hrPfosten',
      road: { color: '#71747f', color2: '#696c77', curb: ['#ffd23f', '#ffffff'], line: 'none' },
      ground: { color: '#86cf57' },
      deco: [
        { rule: 'scatter', kind: { hayBale: 2, wheatStack: 1, treeFruit: 2, flowers: 2 }, per100: 16, lat: [8, 60], to: 0.5, clear: 6 },
        { rule: 'scatter', kind: { crowd: 1 }, per100: 6, lat: [6, 10], to: 0.6, clear: 4.6, face: true },
        { rule: 'row', kind: 'hrPfeil', lat: 5, every: 30, side: 'both', from: 0.1, to: 0.8, clear: 4 },
      ] },
    { from: 18, id: 'gipfel', name: 'Sender-Gipfel', barrier: 'hrPfosten',
      road: { color: '#a79f94', color2: '#9f978c', curb: ['#ffffff', '#ffd98a'] },
      ground: { color: '#9adf72' },
      deco: [
        { rule: 'scatter', kind: { flowers: 5, bush: 1, rock: 1 }, per100: 16, lat: [6, 30], clear: 4.6, tint: ['#ffd6ea', '#fff0b8', '#dff5ff'] },
        { rule: 'row', kind: { crowd: 1, hrBank: 2 }, lat: 7.5, every: 24, side: 'right', clear: 4.6 },
      ] },
    { from: 24, id: 'abfahrt', name: 'Wilde Abfahrt', barrier: 'guardrail',
      road: { color: '#5d626d', color2: '#585d68', line: 'dashed', edge: '#f2f2f2', curb: null },
      ground: { color: '#74c050' },
      deco: [
        { rule: 'scatter', kind: { pine: 5, tree: 2, tree2: 2 }, per100: 17, lat: [16, 75], clear: 7 },
        { rule: 'scatter', kind: { pine: 4, tree2: 2, bush: 2 }, per100: 13, lat: [6, 18], clear: 6, tint: '#6cc060' },
        { rule: 'scatter', kind: { hrKuh: 2, hayBale: 2, rock: 1, bush: 1 }, per100: 6, lat: [8, 34], clear: 6, tint: '#ffffff' },
      ] },
    { from: 38, id: 'autobahn', name: 'Unter der Autobahn', barrier: 'guardrail',
      road: { color: '#555a66', color2: '#525762', line: 'solid', lineColor: '#ffd23f', edge: '#f2f2f2', curb: null },
      ground: { color: '#7ac052' },
      deco: [
        { rule: 'scatter', kind: { bush: 3, tree: 1, poplar: 1 }, per100: 12, lat: [9, 40], to: 0.28, clear: 6, tint: '#6cc060' },
        { rule: 'row', kind: 'lamp', lat: 4.8, every: 30, side: 'both', from: 0.62, clear: 3.6, rot: Math.PI },
        { rule: 'scatter', kind: { bush: 2, tree2: 1 }, per100: 10, lat: [9, 34], from: 0.66, side: 'right', clear: 6, tint: '#6cc060' },
      ] },
    { from: 43, id: 'halle', name: 'Möbelhaus Wolkenbett', barrier: 'hrKarton',
      road: { color: '#c9c3ba', color2: '#bfb9b0', line: 'none', curb: ['#3a7bd5', '#ffffff'] },
      ground: { color: '#9aa0a8', pattern: 'plaza', plaza: '#a9adb5' }, deco: [] },
    { from: 48, id: 'kirche', name: 'Zeltkirche', barrier: 'hedge',
      road: { line: 'dashed', lineColor: '#ffffff' },
      ground: { color: '#84cc5a' },
      deco: [
        { rule: 'scatter', kind: { tree: 2, treeBloom: 2, bush: 2, flowers: 2 }, per100: 13, lat: [8, 45], side: 'right', clear: 6, tint: ['#6cc060', '#ffc8dc'] },
        { rule: 'row', kind: 'hrHaus', lat: 24, every: 27, side: 'right', from: 0.1, to: 0.52, clear: 13, tint: ['#fff2d6', '#ffe0e8', '#e0f0ff', '#e8ffe0'] },
        { rule: 'row', kind: 'flowers', lat: 6, every: 9, side: 'left', from: 0.05, to: 0.5, clear: 4.5 },
      ] },
  ],

  surfaces: [{ from: '#7-26', to: '#7+26', surface: 'wood' }],
  bridges: [{ from: '#7-40', to: '#7+40' }],
  bumps: [{ at: 'dorf:0.7' }, { at: 'au:0.3' }, { at: 'kirche:0.35' }],
  ramps: [{ at: '#24+18', h: 1.5, up: 16, down: 4 }],   // Sprungkuppe in die Abfahrt

  shortcuts: [
    // flacher und länger als die Wand: lohnt sich nur, wenn man keinen Turbo hat
    { id: 'feldweg', name: 'Feldweg', from: '#12+16', to: '#18+4', width: 10, surface: 'path', barrier: 'fence', mouth: 26, gapLen: 42,
      via: [[912, -98, 5], [942, -142, 13.5], [956, -200, 27], [950, -262, 43], [928, -318, 58]] },
    // durch den Heustadl auf halber Höhe: Wiese bremst, mit Turbo ein Gewinn
    { id: 'stadl', name: 'Heustadl', from: '#28-6', to: '#32', width: 8, surface: 'grass', barrier: 'hayBale', mouth: 24, gapLen: 40,
      via: [[458, -446, 38.5], [420, -432, 33.5], [392, -394, 27]] },
    // Förderband mitten durch die Halle
    { id: 'band', name: 'Förderband', from: '#44-10', to: '#47+12', width: 10, surface: 'asphalt', barrier: 'none', mouth: 20, gapLen: 30,
      road: { color: '#3d4250', color2: '#3d4250', curb: null }, via: [[HALLE.band, -218, 1.8], [HALLE.band, -170, 1.8], [HALLE.band, -122, 1.8]] },
  ],

  lakes: [
    { x: 570, z: 130, rx: 24, rz: 260, level: -0.8, color: '#4fa9c8' },   // Krems
    { x: 755, z: 160, rx: 50, rz: 34, level: 0.2, color: '#4fa9c8' },     // Biberteich
  ],

  items: ['dorf:0.6', 'au:0.55', 'au:0.93', 'gipfel:0.5', 'abfahrt:0.5', '#41+20', 'kirche:0.45'],
  boosts: [['dorf:0.3', 0], ['au:0.36', 0.4], ['#13+0', 0.72], ['#13+0', -0.72], ['#14+22', 0.72], ['#14+22', -0.72], ['#24+2', 0], ['abfahrt:0.62', 0.4], ['#39+0', 0], ['kirche:0.2', -0.4]],

  details, update,
};
