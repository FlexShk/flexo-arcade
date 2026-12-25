// Porträts für den Fall Nullpunkt: portraet(id) liefert SVG-Text (400 x 500, Kopf von vorne).
// Augen liegen in eigenen Gruppen class="auge-l" / "auge-r" (links/rechts im Bild), Mund in class="mund".
export const PERSONEN = {
  mira:   { haut: '#d9ab8c', haar: '#3a2320', auge: '#5d7a6a', mantel: '#1d2f3a', innen: '#dfe6e6', b: 70, kinn: 24, frau: 1, frisur: 'dutt', lippe: '#a4564f', braue: 5, ohrring: '#4fe3ee', alter: 1 },
  voss:   { haut: '#d3a389', haar: '#b9bcc0', auge: '#5c7488', mantel: '#20242c', innen: '#c9d3da', b: 77, kinn: 38, frisur: 'seite', lippe: '#9b5f52', braue: 9, krawatte: '#7d3a3a', alter: 3, brauenfarbe: '#8f9297' },
  elif:   { haut: '#c48f6c', haar: '#15151a', auge: '#4a3222', mantel: '#14191f', innen: '#2b3a44', b: 69, kinn: 25, frau: 1, frisur: 'bob', lippe: '#95483f', braue: 7, kragen: 'rolli', headset: 1, alter: 1 },
  samuel: { haut: '#dcb397', haar: '#6b4429', auge: '#4b6f86', mantel: '#33424c', innen: '#0f161b', b: 72, kinn: 30, frisur: 'wellen', lippe: '#a2685a', braue: 7, bart: .38, brille: 'rund', kragen: 'rundhals', alter: 1 },
  jakob:  { haut: '#d0a184', haar: '#4a4440', auge: '#6a7a52', mantel: '#23333c', innen: '#e4e9ea', b: 74, kinn: 32, frisur: 'kurz', lippe: '#9a5e50', braue: 9, bart: .8, alter: 2, schlaefe: '#94979a' },
  brandt: { haut: '#dcb096', haar: '#a5622f', auge: '#46708a', mantel: '#27313c', innen: '#0f1a22', b: 70, kinn: 26, frau: 1, frisur: 'zopf', lippe: '#a65b52', braue: 6, kragen: 'rolli', alter: 1 },
  haddad: { haut: '#b57f5b', haar: '#14110f', auge: '#38261a', mantel: '#1c3a42', innen: '#0e1419', b: 72, kinn: 31, frisur: 'locken', lippe: '#8a4e41', braue: 9, bart: .55, brille: 'eckig', kragen: 'kapuze', alter: 0 },
  kovac:  { haut: '#e2bda6', haar: '#d4d2cc', auge: '#5f7f88', mantel: '#e3eaec', innen: '#2f6b74', b: 69, kinn: 26, frau: 1, frisur: 'kurzfrau', lippe: '#a3625b', braue: 5, brille: 'halb', alter: 3, brauenfarbe: '#96928b' },
  marlin: { haut: '#8d5b3f', haar: '#0f0d0d', auge: '#2d1b12', mantel: '#5b4630', innen: '#d8dcd6', b: 75, kinn: 34, frisur: 'kurzglatt', lippe: '#744037', braue: 9, bart: .3, alter: 1 },
};
let nr = 0;
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

const FRISUR = {
  // [hinter dem Kopf, vor dem Kopf]
  dutt: (h) => [`<ellipse cx="200" cy="72" rx="38" ry="32"/><path d="M118 215C108 110 150 78 200 78s92 32 82 137l-10 40H128z"/>`,
    `<path d="M127 212c-6-84 26-120 76-120 48 0 78 36 70 120-6-42-20-66-46-82-10 20-60 34-82 44-10 10-15 22-18 38z"/>`],
  bob: (h) => [`<path d="M108 330C92 180 112 80 200 78s108 102 92 252c-20 14-44 10-52-6H160c-10 16-34 20-52 6z"/>`,
    `<path d="M126 262c-14-100 10-168 76-170 64 0 88 68 72 170-10-40-14-74-22-104-36-6-70-12-86-26-4 40-30 80-40 130z"/>`],
  zopf: (h) => [`<path d="M118 220C108 108 148 76 200 76s94 34 82 144l-8 30H126z"/><path d="M262 250c34 40 30 110 4 176-10 14-24 10-24-4 8-60 6-120-6-160z"/>`,
    `<path d="M127 218c-8-90 26-128 72-128 52 0 82 40 74 128-6-34-14-62-32-82-34 2-76 4-96 30-8 14-14 32-18 52z"/>`],
  kurzfrau: (h) => [`<path d="M116 250C98 110 144 72 202 72s102 40 82 178l-14 14H128z"/>`,
    `<path d="M125 236c-14-90 16-150 82-150 58 0 84 50 68 150-6-30-10-52-20-68-30 0-60-14-72-34-6 30-40 40-46 60-6 12-9 26-12 42z"/>`],
  seite: (h) => ['', `<path d="M122 212c-10-70 6-132 84-134 60 0 82 50 72 134l-8-6c0-36-6-56-18-70-34 6-76 0-96-16-14 18-24 40-26 86z"/>`],
  wellen: (h) => [`<path d="M116 226C104 120 140 66 206 66s96 60 78 160l-14 10H130z"/>`,
    `<path d="M124 214c-14-60-2-142 70-146 14-12 78 0 84 58 10 26 6 56-2 88-4-30-8-46-18-60-16 6-26-4-34-14-10 16-34 18-46 8-14 6-34 10-40 22-8 12-12 24-14 44z"/>`],
  kurz: (h) => ['', `<path d="M123 212c-10-76 12-130 78-130 64 0 86 54 76 130l-7-4c0-30-4-50-14-66-30-10-78-12-108-2-12 18-16 38-18 68z"/>`],
  locken: (h) => [`<path d="M112 200c-10-20-2-40 4-50-4-30 18-50 34-54 12-22 40-28 56-22 24-10 52 6 60 24 20 8 28 34 22 52 8 16 6 34-2 50z"/>`,
    `<path d="M124 206c-10-22-8-44 4-56-2-26 18-42 36-40 14-20 40-22 52-12 24-6 44 10 46 28 18 12 20 40 14 80-6-20-10-34-18-44-12 6-24 0-30-8-12 10-28 8-36-2-12 10-28 8-36 2-14 6-26 22-32 52z"/>`],
  kurzglatt: (h) => ['', `<path d="M122 204c-6-74 18-118 79-118s84 44 77 118l-7-2c-2-28-6-44-16-56-34-12-74-12-108 0-10 14-16 30-18 58z"/>`],
};

export function portraet(id, { grund = true } = {}) {
  const p = PERSONEN[id] || PERSONEN.brandt, k = 'np' + (++nr), b = p.b, c = p.kinn;
  const L = 200 - b, R = 200 + b;
  // Kopf symmetrisch als Pfad
  const halb = (s) => { const x = (d) => 200 + s * d; return [x(b), x(b - 1), x(b - 12), x(c + 22), x(c), x(0)]; };
  const r = halb(1), l = halb(-1);
  const K = `M200 90C${200 + b * .62} 90 ${r[0]} 124 ${r[0]} 186C${r[0]} 232 ${r[1]} 252 ${r[2]} 280C${r[2] - 8} 304 ${r[3]} 322 ${r[4]} 340Q${200 + c * .5} 350 200 350Q${200 - c * .5} 350 ${l[4]} 340C${l[3]} 322 ${l[2] + 8} 304 ${l[2]} 280C${l[1]} 252 ${l[0]} 232 ${l[0]} 186C${l[0]} 124 ${200 - b * .62} 90 200 90Z`;
  const dunkel = mix(p.haut, '#0b1a2a', .5), schatten = mix(p.haut, '#10202e', .3), licht = mix(p.haut, '#fff4e6', .35);
  const hd = mix(p.haar, '#05080c', .45), hl = mix(p.haar, '#cfeef5', .28), bf = p.brauenfarbe || mix(p.haar, '#120c0a', .35);
  const [hinten, vorne] = FRISUR[p.frisur](p.haar);
  const auge = (s) => {
    const x = 200 + s * 33, y = 218, w = p.frau ? 17 : 16, h = p.frau ? 8.5 : 7;
    return `<g class="auge-${s < 0 ? 'l' : 'r'}"><path d="M${x - w} ${y + 1}Q${x} ${y - h * 1.7} ${x + w} ${y}Q${x} ${y + h * 1.25} ${x - w} ${y + 1}Z" fill="#e6e9e6"/>
<clipPath id="${k}a${s}"><path d="M${x - w} ${y + 1}Q${x} ${y - h * 1.7} ${x + w} ${y}Q${x} ${y + h * 1.25} ${x - w} ${y + 1}Z"/></clipPath>
<g clip-path="url(#${k}a${s})"><circle cx="${x}" cy="${y - .5}" r="7.6" fill="${p.auge}"/><circle cx="${x}" cy="${y - .5}" r="7.6" fill="none" stroke="#0d1216" stroke-opacity=".6" stroke-width="1.6"/><circle cx="${x}" cy="${y - .5}" r="3.4" fill="#07090c"/><circle cx="${x - 2.6}" cy="${y - 3.4}" r="1.9" fill="#fff"/><path d="M${x - w} ${y - 9}h${2 * w}v5q-${w}-4-${2 * w} 0z" fill="#0b1118" opacity=".45"/></g>
<path d="M${x - w - 1} ${y + 1.5}Q${x} ${y - h * 1.8} ${x + w + 1} ${y}" fill="none" stroke="#17100e" stroke-width="${p.frau ? 3 : 2.1}" stroke-linecap="round"/>
<path d="M${x - w + 1} ${y - 8}Q${x} ${y - h * 1.7 - 7} ${x + w} ${y - 8}" fill="none" stroke="${dunkel}" stroke-width="1.6" opacity=".7"/>
<path d="M${x - w + 4} ${y + 8}Q${x} ${y + 13} ${x + w - 3} ${y + 8}" fill="none" stroke="${dunkel}" stroke-width="1.4" opacity="${.25 + p.alter * .15}"/></g>
<path d="M${x - s * 18} ${y - 21}Q${x + s * 4} ${y - 31 - (p.frau ? 3 : 0)} ${x + s * 21} ${y - 19}Q${x + s * 4} ${y - 31 + p.braue} ${x - s * 18} ${y - 21 + p.braue * .8}Z" fill="${bf}"/>`;
  };
  const bart = p.bart ? `<g clip-path="url(#${k}k)"><path d="M${L} 236C${L + 10} 268 158 268 172 264Q200 252 228 264C242 268 ${R - 10} 268 ${R} 236V360H${L}Z" fill="${mix(p.haar, '#0c0a0a', .25)}" opacity="${p.bart}" filter="url(#${k}w)"/><path d="M176 283Q200 277 224 283Q218 300 200 300Q182 300 176 283Z" fill="${p.haut}" opacity=".75"/></g>` : '';
  const falten = p.alter > 1 ? `<g fill="none" stroke="${dunkel}" stroke-width="1.6" stroke-linecap="round" opacity="${.18 * p.alter}"><path d="M172 252Q162 264 163 278M228 252Q238 264 237 278M168 146Q200 140 232 146M172 160Q200 155 228 160M148 222l-9-4M147 227l-9 3M252 222l9-4M253 227l9 3"/></g>` : '';
  const brille = p.brille ? `<g fill="#bfeaf0" fill-opacity=".07" stroke="${p.brille === 'halb' ? '#7d8d93' : '#11171c'}" stroke-width="${p.brille === 'eckig' ? 4.5 : 3}">${p.brille === 'rund' ? '<circle cx="166" cy="219" r="25"/><circle cx="234" cy="219" r="25"/>' : p.brille === 'eckig' ? '<rect x="140" y="199" width="51" height="38" rx="9"/><rect x="209" y="199" width="51" height="38" rx="9"/>' : '<path d="M142 218h48q0 24-24 24t-24-24zM210 218h48q0 24-24 24t-24-24z"/>'}<path d="M191 215q9-6 18 0M${L + 1} 210l12 3M${R - 1} 210l-12 3" fill="none"/></g><path d="M150 207l14-4-16 24z" fill="#fff" opacity=".18"/>` : '';
  const kragen = {
    rolli: `<path d="M158 352Q200 372 242 352L250 412Q200 436 150 412Z" fill="${p.innen}"/><path d="M158 362Q200 384 242 362M154 382Q200 404 246 382" stroke="#fff" stroke-opacity=".07" stroke-width="3" fill="none"/>`,
    rundhals: `<path d="M136 402Q200 452 264 402L286 520H114Z" fill="${p.innen}"/>`,
    kapuze: `<path d="M136 396Q200 456 264 396L286 520H114Z" fill="${p.innen}"/><path d="M128 388Q104 420 128 470Q170 452 200 520Q230 452 272 470Q296 420 272 388Q250 440 200 446Q150 440 128 388Z" fill="${mix(p.mantel, '#ffffff', .1)}"/>`,
  }[p.kragen] || `<path d="M148 392L200 446L252 392L282 520H118Z" fill="${p.innen}"/><path d="M148 386L200 446L170 468L134 402ZM252 386L200 446L230 468L266 402Z" fill="${mix(p.innen, '#ffffff', .25)}"/>${p.krawatte ? `<path d="M190 446h20l6 20-8 54h-16l-8-54z" fill="${p.krawatte}"/>` : ''}`;
  const revers = p.kragen === 'kapuze' ? '' : `<path d="M142 396L108 440L146 456L134 472L184 520H198Q160 460 150 396ZM258 396L292 440L254 456L266 472L216 520H202Q240 460 250 396Z" fill="${mix(p.mantel, '#ffffff', .08)}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 20 400 480" class="portraet portraet-${id}"><defs>
<clipPath id="${k}k"><path d="${K}"/></clipPath><clipPath id="${k}r"><rect width="400" height="500"/></clipPath>
<filter id="${k}w" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter><filter id="${k}v" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>
<linearGradient id="${k}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a3440"/><stop offset=".55" stop-color="#0c1a23"/><stop offset="1" stop-color="#071018"/></linearGradient>
<linearGradient id="${k}h" x1="0" x2="1"><stop offset="0" stop-color="${licht}"/><stop offset=".42" stop-color="${p.haut}"/><stop offset="1" stop-color="${schatten}"/></linearGradient>
<linearGradient id="${k}f" x1="0" x2="1" y2=".4"><stop offset="0" stop-color="${hl}"/><stop offset=".3" stop-color="${p.haar}"/><stop offset="1" stop-color="${hd}"/></linearGradient>
<linearGradient id="${k}m" x1="0" x2="1"><stop offset="0" stop-color="${mix(p.mantel, '#ffffff', .12)}"/><stop offset="1" stop-color="${mix(p.mantel, '#04080c', .5)}"/></linearGradient></defs>
<g clip-path="url(#${k}r)">${grund ? `<rect width="400" height="500" fill="url(#${k}g)"/><path d="M286 0h2v500h-2zM60 0h1v500h-1z" fill="#4fe3ee" opacity=".16"/>` : ''}
<g fill="${hd}">${hinten}</g>
<path d="M30 520Q34 440 96 420Q150 404 160 372L240 372Q250 404 304 420Q366 440 370 520Z" fill="url(#${k}m)"/>
<path d="M162 300V384Q200 440 238 384V300Z" fill="${schatten}"/><path d="M162 330Q200 390 238 326V352Q204 402 162 356Z" fill="${dunkel}" opacity=".75" filter="url(#${k}w)"/>
${kragen}${revers}
<path d="M${L + 3} 204q-13-8-13 12t16 36zM${R - 3} 204q13-8 13 12t-16 36z" fill="${schatten}"/>
<path d="${K}" fill="url(#${k}h)"/>
<g clip-path="url(#${k}k)"><path d="M204 80Q214 180 208 240Q222 262 212 274Q206 300 214 360H300V80Z" fill="#0b2233" opacity=".3" filter="url(#${k}w)"/>
<ellipse cx="166" cy="212" rx="27" ry="17" fill="${dunkel}" opacity=".33" filter="url(#${k}w)"/><ellipse cx="234" cy="212" rx="27" ry="17" fill="${dunkel}" opacity=".4" filter="url(#${k}w)"/>
<ellipse cx="152" cy="256" rx="20" ry="12" fill="${p.lippe}" opacity="${p.frau ? .3 : .16}" filter="url(#${k}w)"/><path d="M140 80Q200 130 262 80V150Q200 138 138 150Z" fill="${dunkel}" opacity=".45" filter="url(#${k}w)"/>
<path d="M${L + 2} 260Q152 300 176 346L${L} 350Z" fill="${dunkel}" opacity=".35" filter="url(#${k}w)"/></g>${falten}
<path d="M203 200Q206 236 214 252Q216 262 204 263Q196 264 190 261Q206 258 203 200Z" fill="${dunkel}" opacity=".55"/><path d="M196 206Q195 236 192 250" stroke="${licht}" stroke-width="4" stroke-linecap="round" opacity=".5" fill="none"/><path d="M185 258q4 5 9 4M206 262q6 1 10-5" stroke="${mix(dunkel, '#000000', .35)}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
${bart}<g class="mund"><path d="M175 289Q190 ${p.frau ? 279 : 283} 200 285Q210 ${p.frau ? 279 : 283} 225 289Q200 294 175 289Z" fill="${mix(p.lippe, '#1a0a0a', .22)}"/><path d="M178 290Q200 293 222 290Q212 ${p.frau ? 305 : 301} 200 ${p.frau ? 305 : 301}Q188 ${p.frau ? 305 : 301} 178 290Z" fill="${p.lippe}"/><path d="M173 289Q200 295 227 288" stroke="#2a1010" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M190 297q9 3 16 0" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/></g>
<path d="M186 310Q200 316 214 310" stroke="${dunkel}" stroke-width="3" opacity=".35" fill="none" stroke-linecap="round"/>
${auge(-1)}${auge(1)}
<g clip-path="url(#${k}k)"><path d="${K}" fill="none" stroke="#6fe9f2" stroke-width="7" opacity=".5" stroke-dasharray="330 900" filter="url(#${k}w)"/></g>
<g fill="url(#${k}f)" stroke="url(#${k}f)" stroke-width="${hinten ? 9 : 2}" stroke-linejoin="round">${vorne}</g>${p.schlaefe ? `<path d="M126 206q-3-34 8-58l8 8q-8 22-9 50zM274 206q3-34-8-58l-8 8q8 22 9 50z" fill="${p.schlaefe}" opacity=".6"/>` : ''}
${p.ohrring ? `<circle cx="${L - 1}" cy="256" r="3.6" fill="${p.ohrring}"/><circle cx="${R + 1}" cy="256" r="3.6" fill="${p.ohrring}"/>` : ''}
${p.headset ? `<path d="M${R + 4} 226q6 60-52 76" fill="none" stroke="#c8d4d8" stroke-width="3"/><circle cx="246" cy="303" r="5" fill="#4fe3ee"/><rect x="${R - 2}" y="206" width="13" height="32" rx="6" fill="#c8d4d8"/>` : ''}
${brille}<path d="M304 420Q366 440 370 520" fill="none" stroke="#6fe9f2" stroke-width="3" opacity=".5"/></g></svg>`;
}
