// Zeichnungen für Raum 3: Rohrplan, Standbild, Schirme am Fernseher.
import { portraet } from '../portraets.js';

export const rohrplan = `<svg viewBox="0 0 330 290" width="100%" font-family="Grotesk, sans-serif" font-size="14" fill="#14212a">
<g fill="none" stroke="#b06a3c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M165 34V74M165 74H85V142M165 74H245V142M85 142H45V214M85 142H125V214M245 142H205V214M245 142H285V214"/></g>
${[[165, 74, 'I'], [85, 142, 'II'], [245, 142, 'III']].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="17" fill="#e8eef0" stroke="#b8402f" stroke-width="5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-weight="700">${n}</text>`).join('')}
<text x="165" y="22" text-anchor="middle" font-weight="700">Kalte Sole, 24 Liter je Sekunde</text>
<g text-anchor="middle" font-size="13"><text x="104" y="64">West</text><text x="226" y="64">Ost</text></g>
<g text-anchor="middle" font-weight="700">${[[45, 'Barbara'], [125, 'Leopold'], [205, 'Kaiserin'], [285, 'Rudolf']].map(([x, n]) => `<path d="M${x - 8} 214h16l-8 13z" fill="#b06a3c"/><text x="${x}" y="246">${n}</text>`).join('')}</g>
<text x="165" y="276" text-anchor="middle" font-size="13">1 : 3 heißt: links ein Teil, rechts drei Teile</text></svg>`;

// Standbild aus dem Call. Flächen mit data-ort lassen sich antippen.
let still = '';
export function standbild() {
  if (still) return still;
  let r = 7; const z = () => (r = (r * 16807) % 2147483647) / 2147483647;
  let haus = '', licht = '';
  for (let x = 236, i = 0; x < 384; i++) {
    const b = 9 + z() * 13, h = 14 + z() * 34 + (x > 300 ? 16 : 0);
    haus += `<rect x="${x.toFixed(1)}" y="${(196 - h).toFixed(1)}" width="${b.toFixed(1)}" height="${h.toFixed(1)}" fill="${i % 2 ? '#0c1626' : '#111d30'}"/>`;
    for (let q = 0; q < 5; q++) licht += `<rect x="${(x + 1 + z() * (b - 4)).toFixed(1)}" y="${(198 - z() * h).toFixed(1)}" width="2" height="2.4" fill="${z() < .7 ? '#ffcf87' : '#cfe8ff'}" opacity="${(.5 + z() * .5).toFixed(2)}"/>`;
    x += b;
  }
  let sterne = ''; for (let i = 0; i < 26; i++) sterne += `<circle cx="${(238 + z() * 144).toFixed(1)}" cy="${(30 + z() * 95).toFixed(1)}" r="${(.4 + z() * .7).toFixed(2)}" fill="#dfeaff" opacity="${(.4 + z() * .6).toFixed(2)}"/>`;
  const kopf = portraet('samuel', { grund: false }).replace(/<svg([^>]*)>/, (_, a) => `<svg x="62" y="38" width="190" height="238" viewBox="${(a.match(/viewBox="([^"]+)"/) || [0, '0 0 400 500'])[1]}">`);
  still = `<svg viewBox="0 0 400 250" width="100%" style="display:block;border-radius:6px" font-family="PlexMono, monospace">
<defs><linearGradient id="n3w" x1="0" x2="1"><stop offset="0" stop-color="#4b4037"/><stop offset="1" stop-color="#6d5b4b"/></linearGradient><linearGradient id="n3h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#050a18"/><stop offset="1" stop-color="#16243f"/></linearGradient><clipPath id="n3c"><rect x="236" y="24" width="148" height="172"/></clipPath><radialGradient id="n3l"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient></defs>
<rect width="400" height="250" fill="url(#n3w)"/>
<g data-ort="fenster"><rect x="228" y="16" width="164" height="188" fill="#d8d2c8"/><g clip-path="url(#n3c)"><rect x="236" y="24" width="148" height="172" fill="url(#n3h)"/>${sterne}${haus}${licht}</g><path d="M310 24V196M236 104H384" stroke="#d8d2c8" stroke-width="5"/></g>
<g data-ort="bild"><rect x="20" y="24" width="62" height="46" fill="#23190f"/><rect x="25" y="29" width="52" height="36" fill="#a9b9b4"/><path d="M25 65l16-20 12 12 9-8 15 16z" fill="#56737a"/></g>
<g data-ort="lampe"><circle cx="34" cy="122" r="52" fill="url(#n3l)"/><path d="M20 128h28l-7-24H27z" fill="#f1d9ae"/><path d="M34 128v58" stroke="#2a211a" stroke-width="4"/></g>
<rect y="186" width="70" height="64" fill="#34291f" data-ort="kommode"/>
<g data-ort="person">${kopf}</g>
<g data-ort="stempel"><rect x="8" y="222" width="212" height="21" rx="3" fill="#000a"/><text x="14" y="237" font-size="12" fill="#eaf6f9">18.06.2026 19:04:10 UTC</text></g>
<rect x="296" y="222" width="96" height="21" rx="3" fill="#000a"/><text x="302" y="237" font-size="12" fill="#eaf6f9">Lissabon</text></svg>`;
  return still;
}

// ---- Fernseher -------------------------------------------------------------------
const koepfe = {};
function kopf(id) {
  if (!koepfe[id]) {
    const i = new Image(); let s = portraet(id);
    if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    if (!/<svg[^>]* width=/.test(s)) s = s.replace('<svg', '<svg width="400" height="500"');
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); koepfe[id] = i;
  }
  const i = koepfe[id];
  if (i.getContext) return i;
  if (!i.complete || !i.naturalWidth) return null;
  // einmal in ein Canvas malen, sonst rechnet der NUC das SVG bei jedem Bild neu
  const c = document.createElement('canvas'); c.width = 400; c.height = 500; c.getContext('2d').drawImage(i, 0, 0, 400, 500);
  return (koepfe[id] = c);
}
const schrift = (g, px, fett) => { g.font = `${fett ? 700 : 500} ${px}px Grotesk, sans-serif`; };

export function loeschschirm(g, t, z) {
  const x = 748, y = 316, b = 424, aus = z.gestoppt;
  g.fillStyle = '#06131b'; g.fillRect(x + 4, y + 4, b - 8, 219);
  g.textAlign = 'center'; g.fillStyle = aus ? '#5fe0a6' : '#ff6b57';
  schrift(g, 34, true); g.fillText(aus ? 'LÖSCHUNG GESTOPPT' : z.kuehl ? 'LÖSCHUNG GEBREMST' : 'LÖSCHUNG LÄUFT', x + b / 2, y + 62);
  g.fillStyle = '#eaf6f9'; schrift(g, 74, true); g.fillText(z.loesch + ' %', x + b / 2, y + 142);
  g.strokeStyle = '#4fe3ee'; g.lineWidth = 2; g.strokeRect(x + 36, y + 168, b - 72, 26);
  g.fillStyle = aus ? '#5fe0a6' : '#ff6b57'; g.fillRect(x + 40, y + 172, (b - 80) * z.loesch / 100, 18);
  if (!aus) { g.fillStyle = `rgba(255,255,255,${.25 + .25 * Math.sin(t * 5)})`; g.fillRect(x + 36 + (b - 80) * z.loesch / 100, y + 172, 4, 18); }
}
export function monitor(g, t, x, y, an, titel, fertig) {
  g.textAlign = 'center'; schrift(g, 28, true);
  g.fillStyle = fertig ? '#5fe0a6' : an ? '#b8f4f8' : `rgba(255,107,87,${.55 + .35 * Math.sin(t * 3)})`;
  g.fillText(titel, x, y - 18); schrift(g, 26); g.fillText(fertig ? 'gesichert' : an ? 'lesbar' : 'überhitzt', x, y + 22);
}
export function blinken(g, t) {
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, k = (i * 37 % 100) / 100, a = Math.sin(t * (1.5 + i % 5) + i * 2.1);
    if (a < .2) continue;
    g.fillStyle = i % 9 ? '#7ff0f8' : '#ff8a70'; const w = 5 - 3 * k;
    g.fillRect(s > 0 ? 1560 - 210 * k : 420 + 210 * k, 420 + (i * 53 % 330) * (1 - .45 * k) + 60 * k, w, w);
  }
}
// Was das Gesicht behauptet, groß neben der Bildwand
export function sprechtext(g, name, satz) {
  g.textAlign = 'left'; g.font = '500 34px Plex, sans-serif';
  const zeilen = []; let z = '';
  for (const w of satz.split(' ')) { if (g.measureText(z + ' ' + w).width > 560) { zeilen.push(z); z = w; } else z = z ? z + ' ' + w : w; }
  zeilen.push(z);
  const h = zeilen.length * 46 + 96;
  g.fillStyle = 'rgba(4,10,16,.82)'; g.fillRect(1210, 230, 630, h); g.fillStyle = '#4fe3ee'; g.fillRect(1210, 230, 4, h);
  g.font = '700 30px Grotesk, sans-serif'; g.fillText(name, 1244, 278);
  g.fillStyle = '#eaf6f9'; g.font = '500 34px Plex, sans-serif'; zeilen.forEach((t, i) => g.fillText(t, 1244, 330 + i * 46));
}
// Das wechselnde Gesicht auf der Bildwand über dem See
export function gesicht(g, t, id, ruhig) {
  const X = 779, Y = 182, B = 364, H = 476, bild = id && kopf(id);
  g.save(); g.beginPath(); g.rect(X, Y, B, H); g.clip();
  g.fillStyle = '#06161e'; g.fillRect(X, Y, B, H);
  if (bild) {
    const stoer = !ruhig && Math.sin(t * .9) > .82, n = stoer ? 17 : 1, q = bild.height / n;
    for (let i = 0; i < n; i++) {
      const v = stoer ? Math.sin(i * 7.3 + Math.floor(t * 14) * 2.7) * 26 : 0;
      g.drawImage(bild, 0, i * q, bild.width, q, X + v, Y + i * H / n, B, H / n + 1);
    }
    g.fillStyle = 'rgba(20,170,190,.16)'; g.fillRect(X, Y, B, H);
  } else {
    g.strokeStyle = '#4fe3ee'; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= B; x += 8) { const y = Y + H / 2 + Math.sin(x * .05 + t * 3) * 34 * Math.sin(x / B * Math.PI); x ? g.lineTo(X + x, y) : g.moveTo(X, y); }
    g.stroke();
  }
  g.fillStyle = 'rgba(0,8,14,.22)'; for (let y = Y; y < Y + H; y += 8) g.fillRect(X, y, B, 3);
  g.fillStyle = 'rgba(120,240,250,.10)'; g.fillRect(X, Y + (t * 90) % H, B, 26);
  g.restore();
}
