// Zeichnungen und Messdaten für Raum 1. Achtung, enthält Lösungen.
export const RAEUME = ['Flur', 'Wohnen', 'Küche', 'Büro', 'Schlafen', 'Bad', 'Technikgang', 'Serverraum'];
export const PLAN = {
  nummern: { Flur: 4, Wohnen: 7, Küche: 2, Büro: 8, Schlafen: 5, Bad: 1, Technikgang: 6, Serverraum: 3 },
  weg: [['18:52', 4], ['18:53', 8], ['19:20', 4], ['19:21', 2], ['19:38', 7], ['19:55', 2], ['20:06', 4], ['20:07', 5], ['20:09', 1], ['20:16', 5], ['20:24', 4], ['20:25', 8], ['20:49', 4], ['20:50', 7], ['20:58', 6], ['20:59', 3]],
};
const S = (b, h, i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b} ${h}" style="width:100%;display:block">${i}</svg>`;
const T = (x, y, t, o = '') => `<text x="${x}" y="${y}" ${/font-size/.test(o) ? '' : 'font-size="12"'} font-family="Grotesk" font-weight="500" ${/fill=/.test(o) ? '' : 'fill="#eaf6f9"'} ${/anchor/.test(o) ? '' : 'text-anchor="middle"'} ${o}>${t}</text>`;

export function planSvg() {
  const r = { Bad: [2, 2, 78, 88], Schlafen: [80, 2, 90, 88], Küche: [170, 2, 60, 88], Wohnen: [230, 2, 98, 148], Büro: [2, 90, 78, 110], Flur: [80, 90, 150, 60], Technikgang: [230, 150, 98, 50], Serverraum: [140, 150, 90, 80] };
  const tuer = [[80, 36, 0, 22], [112, 90, 24, 0], [190, 90, 22, 0], [230, 34, 0, 24], [230, 108, 0, 24], [80, 108, 0, 24], [268, 150, 24, 0], [230, 165, 0, 22]];
  return S(330, 234, Object.entries(r).map(([n, [x, y, b, h]]) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="#0e1c26" stroke="#8aa4b0" stroke-width="2"/>${T(x + b / 2, y + h / 2 + 4, n)}`).join('')
    + tuer.map(([x, y, b, h]) => `<rect x="${x - (b ? 0 : 3)}" y="${y - (h ? 0 : 3)}" width="${b || 6}" height="${h || 6}" fill="#4fe3ee"/>`).join(''));
}

export function flaschenSvg() {
  return S(330, 122, [['A', 5], ['B', 12], ['C', 148], ['D', 8]].map(([n, p], i) => {
    const x = 42 + i * 82, w = (-225 + 270 * p / 200) * Math.PI / 180, s = [];
    for (let k = 0; k <= 10; k++) { const a = (-225 + 27 * k) * Math.PI / 180, l = k % 5 ? 5 : 9; s.push(`<path d="M${x + 34 * Math.cos(a)} ${46 + 34 * Math.sin(a)}L${x + (34 - l) * Math.cos(a)} ${46 + (34 - l) * Math.sin(a)}" stroke="#14212a" stroke-width="1.6"/>`); }
    const g = (v) => { const a = (-225 + 270 * v / 200) * Math.PI / 180; return `${x + 30 * Math.cos(a)} ${46 + 30 * Math.sin(a)}`; };
    return `<circle cx="${x}" cy="46" r="38" fill="#e8eef0" stroke="#8aa4b0" stroke-width="3"/><path d="M${g(0)}A30 30 0 0 1 ${g(20)}" stroke="#ff6b57" stroke-width="5" fill="none"/>${s.join('')}<path d="M${x} 46L${x + 27 * Math.cos(w)} ${46 + 27 * Math.sin(w)}" stroke="#b8402f" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="46" r="4" fill="#14212a"/>${T(x, 72, p, 'fill="#14212a" font-size="13"')}${T(x, 108, 'Flasche ' + n, 'font-size="14"')}`;
  }).join(''));
}

const min = (s) => { const [a, b] = s.split(':').map(Number); return a * 60 + b; };
// Registrierpapier: Zacken an den Zeiten marken, danach das Ereignis
function streifen({ von, bis, marken, ereignis, papier, linie, raster, schrift, form }) {
  const X = (s) => 8 + (min(s) - min(von)) / (min(bis) - min(von)) * 314, y0 = form === 'fall' ? 62 : 112;
  let g = '';
  for (let m = min(von); m <= min(bis); m += 10) { const x = 8 + (m - min(von)) / (min(bis) - min(von)) * 314; g += `<path d="M${x} 26V150" stroke="${raster}" stroke-width="${m % 60 ? .8 : 1.8}"/>`; if (m % 30 === 0 && m < min(bis)) g += T(x, 166, `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`, `fill="${schrift}" font-size="11"`); }
  for (let y = 30; y <= 150; y += 20) g += `<path d="M8 ${y}H322" stroke="${raster}" stroke-width=".8"/>`;
  let p = `M8 ${y0}`;
  for (const m of marken) { const x = X(m); p += form === 'fall' ? `L${x - 2} ${y0}L${x} ${y0 + 26}L${x + 2} ${y0}` : `L${x} ${y0}`; }
  const xe = X(ereignis);
  p += form === 'fall' ? `L${xe} ${y0}L${xe + 5} 138L322 141` : `L${xe - 1} ${y0}L${xe} 44L${xe + 3} ${y0}L322 ${y0}`;
  // Beschriftungen abwechselnd auf zwei Höhen, damit nahe Marken lesbar bleiben
  const namen = marken.map((m, i) => { const x = X(m), y = form === 'fall' ? (i % 2 ? 122 : 106) : (i % 2 ? 78 : 92); return (form === 'fall' ? '' : `<path d="M${x} ${y0 - 2}l-5-10h10z" fill="${linie}"/>`) + `<rect x="${x - 16}" y="${y - 11}" width="32" height="14" fill="${papier}"/>` + T(x, y, m, `fill="${schrift}" font-size="11.5" font-family="PlexMono"`); }).join('');
  return S(330, 172, `<rect width="330" height="172" rx="4" fill="${papier}"/>${g}<path d="${p}" fill="none" stroke="${linie}" stroke-width="2" stroke-linejoin="round"/>${namen}<rect x="${xe - 19}" y="${form === 'fall' ? 36 : 26}" width="38" height="16" rx="3" fill="${linie}"/>${T(xe, form === 'fall' ? 48 : 38, ereignis, `fill="${papier}" font-size="12"`)}${T(12, 18, form === 'fall' ? 'Flaschendruck' : 'Last im Hausnetz', `fill="${schrift}" text-anchor="start" font-size="12"`)}`);
}
export const schreiberSvg = () => streifen({ von: '18:20', bis: '20:30', marken: ['18:34', '18:59', '19:26', '19:38', '19:54'], ereignis: '20:11', papier: '#e6eadf', linie: '#b8302a', raster: '#9dbfae', schrift: '#14212a', form: 'fall' });
export const wechselrichterSvg = () => streifen({ von: '17:10', bis: '19:20', marken: ['17:20', '17:50', '18:05', '18:29', '18:52'], ereignis: '19:02', papier: '#06131b', linie: '#5fe0a6', raster: '#1c3a47', schrift: '#b8f4f8', form: 'spitze' });

export function protokoll() {
  const z = [];
  for (let m = 19 * 60 + 44; m <= 21 * 60 + 18; m++) if (m < 21 * 60 + 1 || m > 21 * 60 + 4) z.push([m * 60 + 40, 'Lebenszeichen']);
  const e = (s, t) => { const [a, b, c] = s.split(':').map(Number); z.push([a * 3600 + b * 60 + c, t]); };
  e('19:52:07', 'Netzstörung, unter 1 s'); e('20:19:15', 'Netzstörung, unter 1 s'); e('20:31:22', 'Netzstörung, unter 1 s');
  e('19:57:12', 'Kühlschrank geöffnet'); e('20:10:31', 'Dusche: Warmwasser an'); e('20:36:05', 'Garten: Bewässerung an'); e('20:46:02', 'Garten: Bewässerung aus'); e('20:51:14', 'Lichtszene „J. Abend“');
  e('20:43:50', 'Serverraum meldet 31 °C'); e('20:58:09', 'Serverraum meldet 41 °C'); e('20:59:03', 'Bewegung im Serverraum'); e('21:07:48', 'Alle Lichter aus'); e('21:13:26', 'Serverraum meldet 22 °C');
  const p = (n) => String(n).padStart(2, '0');
  return z.sort((a, b) => a[0] - b[0]).map(([s, t]) => [`${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`, t]);
}

// Seekarte: Kilometer, 6 × 7 Felder zu 500 m
const B = { S: [.45, .65], 4: [1.86, 3.02], 6: [1.1, 1.42], 1: [2.09, 1.54], 3: [1.57, 2.31], 5: [1.66, .65], 2: [2.66, 2.53], 7: [.9, 3.07] };
const L = [['S', 6, 1000], [4, 3, 750], [4, 2, 950], [4, 7, 950], [6, 1, 1000], [6, 3, 1000], [6, 5, 950], [1, 3, 950], [1, 5, 1000], [1, 2, 1150], [3, 2, 1100], [3, 7, 1000]];
export function seekarteSvg(feld) {
  const X = (k) => 20 + k * 102, Y = (k) => 20 + k * 102;
  let g = `<rect width="332" height="382" rx="6" fill="#0a2230"/><path d="M20 20H46C34 60 60 90 44 130C30 180 64 210 48 260C36 310 58 340 50 377H20Z" fill="#1b2f2b"/><path d="M326 20H318C322 90 306 130 316 190C322 250 306 300 318 377H326Z" fill="#1b2f2b"/>`;
  for (let i = 0; i < 6; i++) g += T(X(i * .5 + .25), 14, 'ABCDEF'[i], 'fill="#8aa4b0" font-size="13"');
  for (let j = 0; j < 7; j++) g += T(10, Y(j * .5 + .25) + 4, j + 1, 'fill="#8aa4b0" font-size="13"');
  for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const n = 'ABCDEF'[i] + (j + 1), an = n === feld; g += `<rect data-feld="${n}" x="${X(i * .5)}" y="${Y(j * .5)}" width="51" height="51" fill="${an ? '#4fe3ee' : '#ffffff'}" fill-opacity="${an ? .38 : .001}" stroke="#4fe3ee" stroke-opacity=".28" stroke-width=".8" style="cursor:pointer"/>`; }
  const z = [];
  for (const [a, b, m] of L) { const [x1, y1] = B[a], [x2, y2] = B[b]; g += `<path d="M${X(x1)} ${Y(y1)}L${X(x2)} ${Y(y2)}" stroke="#b8f4f8" stroke-width="1.4" stroke-dasharray="4 4" opacity=".75"/>`; const x = X((x1 + x2) / 2), y = Y((y1 + y2) / 2); z.push(`<rect x="${x - 15}" y="${y - 7.5}" width="30" height="14" rx="3" fill="#0a2230"/>${T(x, y + 4, m, 'font-size="11.5" fill="#b8f4f8"')}`); }
  g += z.join('');
  for (const [n, [x, y]] of Object.entries(B)) g += n === 'S' ? `<rect x="${X(x) - 9}" y="${Y(y) - 4}" width="18" height="8" fill="#ffc98a"/>${T(X(x) + 13, Y(y) - 6, 'Steg', 'fill="#ffc98a" text-anchor="start"')}` : `<circle cx="${X(x)}" cy="${Y(y)}" r="10" fill="#071018" stroke="#ff6b57" stroke-width="2.4"/>${T(X(x), Y(y) + 4.5, n, 'font-size="13"')}`;
  g += `<circle cx="${X(.25)}" cy="${Y(.6)}" r="15.3" fill="#4fe3ee" fill-opacity=".18" stroke="#4fe3ee"/><rect x="${X(.25) - 5}" y="${Y(.6) - 4}" width="10" height="8" fill="#eaf6f9"/>${T(X(.25) + 2, Y(.6) + 28, 'Villa, WLAN', 'font-size="11"')}`;
  return S(332, 382, `<g pointer-events="none">${g.replace(/<rect data-feld/g, '<rect pointer-events="all" data-feld')}</g>`);
}

export function kameraSvg() {
  const bild = (y, zeit, boje, boot) => `<g transform="translate(0 ${y})"><rect width="330" height="92" rx="4" fill="#0d2736"/><path d="M0 38Q60 14 120 30T240 22T330 34V44H0Z" fill="#081922"/><rect y="42" width="330" height="50" fill="#0a1d29"/><path d="M20 58h50M90 70h70M200 56h60M250 78h60M30 84h40" stroke="#2c5468" stroke-width="1.4"/>
<path d="M150 62l5-18h8l5 18z" fill="#c4503f"/><circle cx="159" cy="41" r="4" fill="#ffd9a8"/><circle cx="159" cy="41" r="11" fill="#ffc98a" opacity=".25"/><rect x="148" y="62" width="22" height="16" rx="3" fill="#eaf6f9"/>${T(159, 75, boje, 'fill="#14212a" font-size="14"')}
${boot ? '<path d="M182 62q32 9 66 0l-8 9h-50z" fill="#d6dde0"/><path d="M209 62l3-15q4-5 8 0l3 15z" fill="#14212a"/><circle cx="216" cy="41" r="5" fill="#c99a7c"/><path d="M212 54l-34 16M221 54l36 16" stroke="#c9b48a" stroke-width="2"/>' : ''}${T(324, 16, zeit + ' UTC', 'text-anchor="end" font-family="PlexMono" font-size="13" fill="#b8f4f8"')}</g>`;
  return S(330, 288, bild(0, '18:36', 5, false) + bild(98, '18:44', 3, true) + bild(196, '19:04', 1, false));
}
