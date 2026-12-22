// Wetter und Tageszeit zur Auswahl vor dem Rennen (Fernseher und Handy lesen diese Liste).
// haft = wie schnell das Kart seiner Lenkrichtung folgt (kleiner = rutscht mehr; Infinity = klebt wie auf trockener Straße)
// gas, bremse = Anteil vom Trockenen
export const WETTER = [
  { id: 'sonne', name: 'Sonne', emoji: '☀️', haft: Infinity, gas: 1, bremse: 1 },
  { id: 'regen', name: 'Regen', emoji: '🌧️', info: 'rutschig', haft: 4.5, gas: 0.85, bremse: 0.6 },
  { id: 'schnee', name: 'Schnee', emoji: '❄️', info: 'sehr rutschig', haft: 3, gas: 0.7, bremse: 0.45 },
];
export const wetterVon = (id) => WETTER.find((w) => w.id === id) || WETTER[0];
export const zeitText = (nacht) => (nacht ? '🌙 Nacht' : '🌞 Tag');
