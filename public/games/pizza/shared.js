// Pizza-Chaos – gemeinsame Daten für Fernseher und Handy

export const TOPS = [
  { id: 'kaese', name: 'Käse', emoji: '🧀' },
  { id: 'schinken', name: 'Schinken', emoji: '🥓' },
  { id: 'pilze', name: 'Pilze', emoji: '🍄' },
  { id: 'paprika', name: 'Paprika', emoji: '🫑' },
  { id: 'ananas', name: 'Ananas', emoji: '🍍' },
  { id: 'mais', name: 'Mais', emoji: '🌽' },
];
export const TOP = Object.fromEntries(TOPS.map((t) => [t.id, t]));

export const SAUCES = {
  tomate: { name: 'Tomate', emoji: '🍅', color: '#e2412f' },
  sahne: { name: 'Sahne', emoji: '🥛', color: '#fbf3df' },
};

// Köche (Spielerfiguren)
export const CHEFS = [
  { emoji: '🐻', name: 'Brummi', color: '#ff8c42' },
  { emoji: '🐸', name: 'Quaki', color: '#3ccf4e' },
  { emoji: '🦊', name: 'Flinki', color: '#ff4f8b' },
  { emoji: '🐧', name: 'Pingu', color: '#2e86ff' },
  { emoji: '🐰', name: 'Hoppel', color: '#b56cff' },
  { emoji: '🦔', name: 'Stachel', color: '#ffd23f' },
];

export const STATIONS = {
  teig: { name: 'Teig', emoji: '🫓', help: 'Teig ausrollen und Soße drauf' },
  belag: { name: 'Belag', emoji: '🧀', help: 'Belegen wie bestellt' },
  ofen: { name: 'Ofen', emoji: '🔥', help: 'Backen – rechtzeitig rausholen!' },
  liefer: { name: 'Lieferung', emoji: '🛵', help: 'Zum richtigen Gast bringen' },
};
export const ORDER = ['teig', 'belag', 'ofen', 'liefer'];

// Welche Stationen bekommt welcher Spieler? (je nach Spielerzahl)
const GROUPS = {
  1: [['teig', 'belag', 'ofen', 'liefer']],
  2: [['teig', 'belag'], ['ofen', 'liefer']],
  3: [['teig'], ['belag'], ['ofen', 'liefer']],
  4: [['teig'], ['belag'], ['ofen'], ['liefer']],
};
// Jede Runde wird durchgewechselt, damit jeder mal alles macht.
export function assignStations(n, round) {
  const g = GROUPS[Math.max(1, Math.min(4, n))];
  return Array.from({ length: n }, (_, i) => g[(i + round) % g.length]);
}

// Backstufe: 0..1 roh, 1..1.6 perfekt, darüber verbrannt
export const BAKE_OK = 1, BAKE_BURNT = 1.6;
export function bakeQuality(b) { return b < BAKE_OK ? 'roh' : b <= BAKE_BURNT ? 'perfekt' : 'verbrannt'; }

export const MAX_QUEUE = 3; // so viele Pizzen passen auf eine Theke
