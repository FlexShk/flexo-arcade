// Liste aller Strecken (Reihenfolge = Reihenfolge in der Auswahl).
// Neue Strecke: Datei in diesem Ordner anlegen und hier eintragen.
export const TRACKS = [
  { id: 'poestlingberg-spirale', name: 'Pöstlingberg-Spirale', emoji: '⛰️', km: 4.7, level: 'mittel bis schwer', file: './poestlingberg-spirale.js' },
  { id: 'rebhuhnwegstrasse', name: 'Rebhuhnwegstraße', emoji: '🐦', km: 3.7, level: 'leicht', file: './rebhuhnwegstrasse.js' },
  { id: 'urfix-fiasko', name: 'Urfix-Fiasko', emoji: '🎡', km: 4.3, level: 'mittel', file: './urfix-fiasko.js' },
  { id: 'sonnenwiesen-ring', name: 'Sonnenwiesen-Ring', emoji: '🌼', km: 0.9, level: 'zum Eingrooven', file: './sonnenwiesen-ring.js' },
  { id: 'himmelreichstrassengasse', name: 'Himmelreichstraßengasse', emoji: '☁️', km: 3.8, level: 'mittel', file: './himmelreichstrassengasse.js' },
];
export const DEFAULT_TRACK = 'rebhuhnwegstrasse';
export const LAPS_MIN = 1, LAPS_MAX = 5, LAPS_DEFAULT = 3;
export async function loadTrackData(id) {
  const t = TRACKS.find((x) => x.id === id) || TRACKS[0];
  return (await import(t.file)).default;
}
