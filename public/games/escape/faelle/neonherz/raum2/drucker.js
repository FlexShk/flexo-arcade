// SPOILER. Nadeldrucker: DIP-Schalter, Druckbild und die Seiten, die er druckt.
import { PUNKTE } from './schrift.js';

const ORIGINAL = 'ÄÖÜäöüß#';
const SAETZE = { USA: '[\\]{|}~#', DEU: 'ÄÖÜäöüß#', FRA: '°ç§éùè¨£', ENG: '[\\]{|}~£' };
export const ZEICHENTABELLE = [['', ...ORIGINAL], ...Object.entries(SAETZE).map(([k, v]) => [k, ...v])];

// dip: acht Werte 0/1. S8 kehrt S3, S6 und S7 um.
export function druckbild(dip) {
  const [s1, s2, s3, s4, s5, s6, s7, s8] = dip;
  return {
    satz: ['USA', 'DEU', 'FRA', 'ENG'][s1 + 2 * s2], cpi: [10, 12, 17, 5][s4 + 2 * s5],
    strich: !!(s3 ^ s8), fett: !!(s6 ^ s8), lpi: s7 ^ s8 ? 8 : 6,
  };
}
export const BRIEFBILD = { satz: 'FRA', cpi: 12, strich: true, fett: true, lpi: 6 };
export const gleich = (a, b) => Object.keys(BRIEFBILD).every((k) => a[k] === b[k]);

export const BRIEF = ['Herrn H. Brunner', '', 'Wir haben Vicky Neon. Für 500.000', 'Schilling kommt sie zurück. Übergabe', 'Sonntag, 20 Uhr, Stadtpark, Bank 10.',
  'Die Tasche hängt ihr an den Ast.', 'Keine Polizei. Sonst hört ihr sie nie', 'wieder süß singen.'];
export const PROBE = ['ÄÖÜ äöüß # 0', '0123456789', 'Probedruck'];

const ZOLL = 82, FEHLENDE_NADEL = 10; // Entwurfs-Pixel je Zoll; diese Punktreihe druckt nie
// Zeichnet eine Seite Endlospapier. Rückgabe: canvas
export function seite(zeilen, bild, hoehe) {
  const B = 332, k = 3, c = document.createElement('canvas');
  c.width = B * k; c.height = hoehe * k; c.style.cssText = `width:${B}px;height:${hoehe}px;display:block`;
  const g = c.getContext('2d'); g.scale(k, k);
  g.fillStyle = '#f3f1e8'; g.fillRect(0, 0, B, hoehe);
  g.fillStyle = '#dcebdd'; for (let y = ZOLL / 2; y < hoehe; y += ZOLL) g.fillRect(0, y, B, ZOLL / 2);
  g.fillStyle = '#0b0714';
  for (let y = ZOLL / 4; y < hoehe; y += ZOLL / 2) for (const x of [9, B - 9]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  g.strokeStyle = '#0002'; g.setLineDash([2, 3]); g.beginPath(); g.moveTo(18, 0); g.lineTo(18, hoehe); g.moveTo(B - 18, 0); g.lineTo(B - 18, hoehe); g.stroke();
  const zb = ZOLL / bild.cpi, zh = ZOLL / bild.lpi, px = zb / 8, py = 11.6 / 18, r = Math.min(px, py) * .62;
  g.fillStyle = bild.fett ? '#1b1436' : '#4a4468';
  zeilen.forEach((z, j) => [...z].forEach((ch, i) => {
    const n = ORIGINAL.indexOf(ch), q = n < 0 ? ch : [...SAETZE[bild.satz]][n], raster = PUNKTE[q];
    if (!raster) return;
    for (let y = 0; y < 18; y++) {
      if (y === FEHLENDE_NADEL) continue;
      let bits = parseInt(raster.substr(y * 2, 2), 16);
      if (ch === '0' && bild.strich && y > 4 && y < 14) bits |= 1 << Math.round(6 - (y - 5) * 5 / 8);
      for (let x = 0; x < 8; x++) if (bits >> x & 1) {
        const X = 24 + (i + .5) * zb - zb / 2 + x * px, Y = 16 + j * zh + y * py;
        const w = Math.max(px * .8, r * 1.5);
        g.globalAlpha = bild.fett ? 1 : .78; g.fillRect(X, Y, bild.fett ? w * 1.45 : w, py * .86);
      }
    }
  }));
  return c;
}
