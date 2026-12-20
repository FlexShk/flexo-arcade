// Die FlexoKart-Fahrer (eigene Figuren, Namen „Variante A“ von Felix).
// name = voller Name (Auswahl, Ergebnisliste), short = kurz (Standard-Spielername, max. 12 Zeichen).
// model = optional ein Blender-Modell (glTF/.glb) unter models/, sonst Figur aus Grundformen.
export const CHARS = [
  { name: 'Strizzi Fuchs',    short: 'Strizzi',  animal: 'fuchs',   emoji: '🦊', kart: '#ff7a1a', accent: '#ffffff' },
  { name: 'Stachel-Schorsch', short: 'Schorsch', animal: 'igel',    emoji: '🦔', kart: '#8b5a2b', accent: '#ffd23f' },
  { name: 'Frack-Franz',      short: 'Franz',    animal: 'pinguin', emoji: '🐧', kart: '#2e86ff', accent: '#ffffff' },
  { name: 'Quaktus Maximus',  short: 'Quaktus',  animal: 'frosch',  emoji: '🐸', kart: '#3ccf4e', accent: '#ffe14d' },
  { name: 'Hasenfuß Hansi',   short: 'Hansi',    animal: 'hase',    emoji: '🐰', kart: '#ff6fb5', accent: '#ffffff' },
  { name: 'Bierbauch Bertl',  short: 'Bertl',    animal: 'baer',    emoji: '🐻', kart: '#9b59ff', accent: '#ffcf70' },
];

export const ITEMS = {
  turbo:  { emoji: '🥕', name: 'Turbo-Karotte' },
  slime:  { emoji: '🟢', name: 'Schleimpatzer' },
  bubble: { emoji: '🫧', name: 'Schutzblase' },
  ball:   { emoji: '🎾', name: 'Kicherkugel' },
};
