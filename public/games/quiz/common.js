// Flexo Quiz – gemeinsame Daten für Fernseher und Handy

// Spielfiguren (eigene Avatare, bis zu 8 Spieler)
export const AVATARS = [
  { name: 'Funki',   emoji: '🦊', color: '#ff7a1a' },
  { name: 'Frosti',  emoji: '🐧', color: '#2e86ff' },
  { name: 'Hopsi',   emoji: '🐸', color: '#3ccf4e' },
  { name: 'Flausch', emoji: '🐰', color: '#ff6fb5' },
  { name: 'Brummi',  emoji: '🐻', color: '#9b59ff' },
  { name: 'Schuhu',  emoji: '🦉', color: '#c98a3c' },
  { name: 'Krake',   emoji: '🐙', color: '#e8455a' },
  { name: 'Glitzer', emoji: '🦄', color: '#20c9c9' },
];

// Die Flexo-Leiter: 12 Stufen, zwei davon sind Sicherheitsstufen
export const LADDER = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 50000, 100000];
export const SAFE = [5, 10]; // Stufe 5 und 10 (1-basiert) sind sicher

// Antwortfarben A–D
export const LETTERS = ['A', 'B', 'C', 'D'];
export const COLORS = ['#ff4f8b', '#2e86ff', '#22b85a', '#ff9a1f'];

export const MODES = {
  kinder:     { name: 'Kinder',     emoji: '🧸', time: 30 },
  familie:    { name: 'Familie',    emoji: '🏡', time: 30 },
  erwachsene: { name: 'Erwachsene', emoji: '🎓', time: 25 },
};

export const JOKERS = {
  fifty:  { name: '50:50',      emoji: '✂️', desc: 'Zwei falsche Antworten verschwinden' },
  crowd:  { name: 'Publikum',   emoji: '📊', desc: 'Das Studiopublikum stimmt ab' },
  chute:  { name: 'Fallschirm', emoji: '🪂', desc: 'Bei falscher Antwort fällst du nicht' },
};

export const fmt = (n) => n.toLocaleString('de-DE');
export const value = (step) => (step > 0 ? LADDER[step - 1] : 0);
export function safeStep(step) {
  let s = 0;
  for (const x of SAFE) if (step >= x) s = x;
  return s;
}
