// Lädt Fälle und Räume. Fehlt etwas noch oder ist es kaputt, ist es in der Auswahl ausgegraut.
// Ein weiterer Fall braucht nur einen Ordner unter faelle/ und seinen Namen in dieser Liste.
export const FAELLE = ['winterstein', 'neonherz', 'nullpunkt'];

export const fallBasis = (fall) => `/games/escape/faelle/${fall}/`;
export const raumBasis = (fall, raum) => `${fallBasis(fall)}${raum}/`;
const hole = async (url) => { try { return (await import(url)).default; } catch (e) { console.warn('Nicht geladen:', url, e.message); return null; } };

export async function ladeFall(id, raeume = true) {
  const def = await hole(fallBasis(id) + 'fall.js');
  if (!def) return null;
  const module = {};
  if (raeume) await Promise.all(def.raeume.map(async (r) => { const m = await hole(raumBasis(id, r) + 'raum.js'); if (m) module[r] = m; }));
  return { ...def, id, module };
}
export async function ladeFaelle(ids) {
  const alle = await Promise.all(ids.map((id) => ladeFall(id)));
  return Object.fromEntries(alle.filter(Boolean).map((f) => [f.id, f]));
}
// Farben und Schriften des Falls einschalten (null = Grundstil)
export function stilSetzen(fall) {
  const soll = fall?.stil ? fallBasis(fall.id) + fall.stil : '';
  document.documentElement.dataset.fall = fall?.id || '';
  const da = document.getElementById('fallstil');
  if ((da?.getAttribute('href') || '') === soll) return;
  da?.remove();
  if (soll) document.head.append(Object.assign(document.createElement('link'), { id: 'fallstil', rel: 'stylesheet', href: soll }));
}
