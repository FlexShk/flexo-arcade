// Sonnenwiesen-Ring – die erste, kurze und flache Strecke (rund 860 m).
// Ins neue Datenformat übertragen; sieht aus wie bisher.
export default {
  id: 'sonnenwiesen-ring',
  name: 'Sonnenwiesen-Ring',
  short: 'Sonnenwiese',
  emoji: '🌼',
  desc: 'Kurze, flache Übungsrunde auf der Sommerwiese',
  laps: 3,
  env: { sky: '#87d3ff', fogNear: 150, fogFar: 430, hemi: ['#ffffff', '#5a8f3a', 1.6], sun: ['#fff4d6', 1.8], sunPos: [100, 200, 60],
    mountains: { count: 14, colors: ['#7fb8a4', '#a6c48a', '#7fb8a4'], dist: 230, height: 95 }, clouds: 18 },
  ground: { base: '#6cc24a', verge: '#6cc24a', margin: 320 },
  road: { width: 16, color: '#5b6070', color2: '#565b6a', line: 'dashed', curb: ['#ff3b3b', '#ffffff'] },
  barrier: 'tires',
  start: { banner: '★ FLEXOKART ★' },
  // [x, z, Höhe, { w: Breite, bank: Neigung in Grad }]
  ctrl: [
    [0, 0, 0], [80, 0, 0], [140, -10, 0], [175, -50, 0], [170, -100, 0], [130, -125, 0], [90, -110, 0],
    [70, -80, 0], [40, -75, 0], [10, -100, 0], [-20, -140, 0], [-70, -150, 0], [-120, -120, 0],
    [-140, -70, 0], [-130, -20, 0], [-90, 10, 0], [-40, 10, 0],
  ],
  zones: [
    { from: 0, id: 'wiese', name: 'Sonnenwiese',
      deco: [
        { rule: 'scatter', kind: { tree: 8, tree2: 3, treeBloom: 1 }, per100: 26, lat: [10, 200], clear: 7 },
        { rule: 'scatter', kind: { bush: 3, flowers: 2 }, per100: 10, lat: [8, 60], tint: ['#5fbf5a', '#7ad36a'] },
        { rule: 'set', items: [{ kind: 'crowd', f: 0.02, lat: -15 }, { kind: 'crowd', f: 0.04, lat: 15 }] },
      ] },
  ],
  items: [0.18, 0.5, 0.78],
  boosts: [[0.066, 0], [0.425, -0.37], [0.667, 0.37], [0.9, 0]],
};
