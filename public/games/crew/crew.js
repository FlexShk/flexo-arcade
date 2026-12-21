// Raumschiff-Crew – gemeinsame Daten für Fernseher und Handy
export const AVATARS = [
  { e: '🐙', n: 'Okto', c: '#ff4f8b' },
  { e: '👽', n: 'Zorp', c: '#3ccf4e' },
  { e: '🤖', n: 'Robo', c: '#2e86ff' },
  { e: '🐱', n: 'Mieze', c: '#ffd23f' },
  { e: '🐸', n: 'Quaki', c: '#8f5bff' },
  { e: '🦊', n: 'Flinki', c: '#ff8a3d' },
];

// Tempo = wie viel Zeit eine Anweisung hat (Sekunden im ersten Sektor)
export const TEMPI = {
  gemuetlich: { name: 'Gemütlich', emoji: '🐢', base: 24 },
  normal: { name: 'Normal', emoji: '🚀', base: 16 },
  turbo: { name: 'Turbo', emoji: '⚡', base: 11 },
};

// Begriffe: Technik-Sprache für Erwachsene oder Quatsch-Namen für Kinder
export const WORDSETS = { erw: 'Erwachsene', kids: 'Kinder' };
