// Lädt die Raum-Module. Ein Raum, den es noch nicht gibt oder der kaputt ist, fehlt einfach in der Auswahl.
// ?raum=beispiel lädt zusätzlich den Beispielraum (nur zum Entwickeln).
import { RAUM_FOLGE } from './kern.js';

export const raumBasis = (id) => `/games/escape/raeume/${id}/`;

export async function ladeRaeume(ids = RAUM_FOLGE) {
  const raeume = {};
  await Promise.all(ids.map(async (id) => {
    try { raeume[id] = (await import(`${raumBasis(id)}raum.js`)).default; } catch (e) { console.warn(`Raum ${id} nicht geladen:`, e.message); }
  }));
  return raeume;
}
