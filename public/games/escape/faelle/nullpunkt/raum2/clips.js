// Die sechs Prüfclips im Avatar-Studio: Messwerte und Bilder. Alle Kurven sind fest, 12 Sekunden in Schleife.
import { portraet, PERSONEN } from '../portraets.js';

PERSONEN.testperson = { haut: '#c99a78', haar: '#2b1d17', auge: '#5b4632', mantel: '#3c4a3f', innen: '#cfd6cf', b: 73, kinn: 30, frisur: 'locken', lippe: '#94584a', braue: 8, kragen: 'rundhals', alter: 0 };

export const DAUER = 12;
const schlag = [.4, 1.25, 2.05, 2.95, 3.8, 4.6, 5.5, 6.4, 7.2, 8.05, 8.95, 9.75, 10.6, 11.5];
const nachlauf = (k) => schlag.map((t, i) => t + k(i)).filter((t) => t < DAUER);

// blinzeln: Zeitpunkte des Lidschlags; stirn/wange: Pulsspitzen; licht: Spiegelung im Auge (vom Betrachter aus)
export const CLIPS = [
  { person: 'testperson', name: 'Testperson 14', zeit: '12.05.2026 · 14:20', echt: true, blinzeln: [.9, 3.4, 4.6, 9.3], stirn: schlag, wange: schlag, licht: { links: true, rechts: true } },
  { person: 'mira', name: 'Mira Nordin', zeit: '16.06.2026 · 11:05', echt: false, blinzeln: [1.2, 4.2, 7.2, 10.2], stirn: schlag, wange: schlag, licht: { ring: true, links: true } },
  { person: 'voss', name: 'Konstantin Voss', zeit: '18.06.2026 · 20:58', echt: true, blinzeln: [2.1, 3.1, 8.7], stirn: schlag, wange: schlag, licht: { ring: true, links: true } },
  { person: 'elif', name: 'Elif Demir', zeit: '17.06.2026 · 16:40', echt: false, blinzeln: [.7, 2.9, 7.6, 8.8, 11.1], stirn: schlag, wange: schlag, licht: { ring: true, rechts: true } },
  { person: 'samuel', name: 'Samuel Achter', zeit: '15.06.2026 · 09:30', echt: false, blinzeln: [1.6, 5.9, 7, 10.7], stirn: schlag, wange: nachlauf((i) => i * .045), licht: { ring: true, links: true } },
  { person: 'jakob', name: 'Jakob Nordin', zeit: '18.06.2026 · 22:55', echt: false, blinzeln: [.5, 2.9, 5.3, 7.7, 10.1], stirn: schlag, wange: schlag, licht: { ring: true, links: true } },
];

const lid = (haut) => [167, 233].map((x) => `<ellipse cx="${x}" cy="217" rx="19" ry="12" fill="${haut}"/><path d="M${x - 17} 221Q${x} 228 ${x + 17} 220" fill="none" stroke="#17100e" stroke-width="2.6" stroke-linecap="round"/>`).join('');
// Porträt im Breitformat; zu: Augen geschlossen, sonst liegen die Lider unsichtbar bereit (class="lid")
export function clipBild(id, zu = false) {
  return portraet(id)
    .replace(/viewBox="[^"]*"/, 'viewBox="0 70 400 250" width="800" height="500"')
    .replace(/(<g class="auge-r">)/, `$1`)
    .replace(/(<g class="auge-r">[\s\S]*?<\/g>[\s\S]*?<\/g>)/, `$1<g class="lid"${zu ? '' : ' visibility="hidden"'}>${lid(PERSONEN[id].haut)}</g>`);
}
export const lidZu = (clip, t) => clip.blinzeln.some((b) => t >= b && t < b + .2);

// Stark vergrößertes Auge mit der Spiegelung der Lampen
export function augeBild(clip) {
  const p = PERSONEN[clip.person], l = clip.licht;
  return `<svg viewBox="0 0 150 110" width="100%"><rect width="150" height="110" fill="${p.haut}"/><path d="M4 58Q75-22 146 56Q75 118 4 58Z" fill="#e3e8e8"/><clipPath id="ab-${clip.person}"><path d="M4 58Q75-22 146 56Q75 118 4 58Z"/></clipPath>
<g clip-path="url(#ab-${clip.person})"><circle cx="75" cy="54" r="38" fill="${p.auge}"/><g stroke="#0b1116" stroke-opacity=".35">${Array.from({ length: 28 }, (_, i) => { const a = i * Math.PI / 14; return `<path d="M${75 + 19 * Math.cos(a)} ${54 + 19 * Math.sin(a)}L${75 + 36 * Math.cos(a)} ${54 + 36 * Math.sin(a)}"/>`; }).join('')}</g><circle cx="75" cy="54" r="38" fill="none" stroke="#0b1116" stroke-width="4" opacity=".6"/><circle cx="75" cy="54" r="17" fill="#05080b"/>
<path d="M0 0H150V26Q75 2 0 40Z" fill="#0b1118" opacity=".35"/>${l.ring ? '<circle cx="75" cy="33" r="7.5" fill="none" stroke="#fff" stroke-width="3.4"/>' : ''}${l.links ? '<path d="M45 41l13-3 1 14-13 2z" fill="#fff"/>' : ''}${l.rechts ? '<path d="M105 41l-13-3-1 14 13 2z" fill="#fff"/>' : ''}</g>
<path d="M4 58Q75-22 146 56" fill="none" stroke="#17100e" stroke-width="5" stroke-linecap="round"/></svg>`;
}

const X = (t) => 8 + t * 26;
const raster = (h) => Array.from({ length: 13 }, (_, i) => `<path d="M${X(i)} 0V${h}" stroke="#23404e" stroke-width="1"/><text x="${X(i)}" y="${h + 13}" text-anchor="middle" font-size="10" fill="#8aa4b0">${i}</text>`).join('');
export function lidStreifen(clip) {
  return `<svg viewBox="0 0 330 62" width="100%" style="font-family:var(--maschine)">${raster(46)}<path d="M8 36H320" stroke="#4fe3ee" stroke-width="1.5"/>${clip.blinzeln.map((t) => `<path d="M${X(t)} 36V12" stroke="#4fe3ee" stroke-width="4"/><text x="${X(t)}" y="9" text-anchor="middle" font-size="10.5" fill="#eaf6f9">${t.toFixed(1).replace('.', ',')}</text>`).join('')}<path class="zeiger" d="M8 0V46" stroke="#ff6b57" stroke-width="1.5"/></svg>`;
}
const welle = (spitzen, y) => 'M8 ' + y + spitzen.map((t) => `L${X(t) - 5} ${y}L${X(t)} ${y - 24}L${X(t) + 4} ${y + 8}L${X(t) + 8} ${y}`).join('') + `L320 ${y}`;
export function pulsStreifen(clip) {
  return `<svg viewBox="0 0 330 114" width="100%" style="font-family:var(--maschine)">${raster(98)}<path d="${welle(clip.stirn, 38)}" fill="none" stroke="#4fe3ee" stroke-width="2"/><path d="${welle(clip.wange, 84)}" fill="none" stroke="#ffc98a" stroke-width="2"/><path class="zeiger" d="M8 0V98" stroke="#ff6b57" stroke-width="1.5"/></svg>`;
}
export const zeigerX = (t) => t * 26;
