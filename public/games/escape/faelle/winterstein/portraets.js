// Gezeichnete Porträts im Plakatstil der Dreißiger: wenige Farbflächen, hartes Seitenlicht.
// portraet(id) → SVG-Text, 300×360. Licht kommt von links, die rechte Gesichtshälfte liegt im Schatten.
const HAUT = { hell: ['#e9c3a0', '#b07a5c', '#f6dcc0'], fahl: ['#dcc0a6', '#94725f', '#f0dcc6'], warm: ['#d9a67c', '#935f42', '#eec39c'] };

// Bausteine: Gesicht mittig bei (150, 160), Kinn bei etwa y = 236
const GESICHT = {
  oval: 'M98 146C96 96 118 76 150 76s54 20 52 70c-1 38-14 62-30 80-9 10-35 10-44 0-16-18-29-42-30-80z',
  kantig: 'M97 142C95 94 116 74 150 74s55 20 53 68c0 34-6 54-14 72-8 16-26 26-39 26s-31-10-39-26c-8-18-14-38-14-72z',
  schmal: 'M102 146C100 96 120 74 150 74s50 22 48 72c-1 40-12 68-27 88-9 12-33 12-42 0-15-20-26-48-27-88z',
  rund: 'M93 148C91 98 114 76 150 76s59 22 57 72c-1 36-14 60-30 76-12 12-42 12-54 0-16-16-29-40-30-76z',
};
const SCHATTEN = 'M156 60C160 96 158 118 164 132c4 9 11 14 10 22-1 6-8 7-12 9-4 8 2 12-1 18-2 6-6 8-7 14 0 9 6 18 2 46h80V60z';

function auge(x, dreh, f, weib) {
  const s = dreh ? -1 : 1;
  return `<g transform="translate(${x} 146) scale(${s} 1)"><path d="M-15 2C-9-7 6-8 14 1 7 7-8 8-15 2z" fill="#f3e9da"/><circle cx="1" cy="0" r="5.6" fill="${f}"/><circle cx="1" cy="0" r="2.6" fill="#0a0a0c"/><circle cx="-1" cy="-2" r="1.3" fill="#fff"/>
  <path d="M-17 3C-10-9 7-10 16 1" fill="none" stroke="#1a1010" stroke-width="${weib ? 3.6 : 2.6}" stroke-linecap="round"/>${weib ? '<path d="M-15 1l-7-5" stroke="#1a1010" stroke-width="2.6" stroke-linecap="round"/>' : ''}<path d="M-12 8C-5 11 5 11 11 7" fill="none" stroke="#0003" stroke-width="2"/></g>`;
}
function person(o) {
  const [hell, dunkel, glanz] = HAUT[o.haut || 'hell'], g = GESICHT[o.form || 'oval'], u = o.id;
  const braue = o.braue || 'M112 129q14-10 28-3', bd = o.brauenDicke || 4;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice"><defs><clipPath id="g-${u}"><path d="${g}"/></clipPath><linearGradient id="h-${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.grund[0]}"/><stop offset="1" stop-color="${o.grund[1]}"/></linearGradient></defs>
  <rect width="300" height="360" fill="url(#h-${u})"/><g fill="${o.strahl}" opacity=".16">${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (i * 2 + .5) / 18 + Math.PI, b = a + .17, r = 420; return `<path d="M150 210L${(150 + r * Math.cos(a)).toFixed()} ${(210 + r * Math.sin(a)).toFixed()}L${(150 + r * Math.cos(b)).toFixed()} ${(210 + r * Math.sin(b)).toFixed()}z"/>`; }).join('')}</g>
  ${o.hinten || ''}
  <path d="M122 205h56v48q0 22 34 32l-20 40h-84l-20-40q34-10 34-32z" fill="${hell}"/><path d="M152 205h26v48q0 22 34 32h-66z" fill="${dunkel}"/><path d="M122 224q26 24 56-2v20q-30 18-56-4z" fill="${dunkel}"/>
  ${o.kleid}
  ${o.ohren === false ? '' : `<path d="M99 138c-12-6-14 10-10 22 3 9 9 12 13 9z" fill="${hell}"/><path d="M201 138c12-6 14 10 10 22-3 9-9 12-13 9z" fill="${dunkel}"/>`}
  <path d="${g}" fill="${hell}"/><g clip-path="url(#g-${u})"><path d="${SCHATTEN}" fill="${dunkel}"/><path d="M96 168q14 20 26 22-6 22 4 40-30-20-30-62z" fill="${dunkel}" opacity=".28"/><path d="M112 102q18-14 34-10-12 6-14 22-14-6-20-12z" fill="${glanz}" opacity=".6"/>${o.bart || ''}</g>
  ${auge(126, 0, o.auge || '#4b3a22', o.weib)}${auge(174, 1, o.auge || '#4b3a22', o.weib)}
  <path d="${braue}" fill="none" stroke="${o.brauenfarbe || o.haar}" stroke-width="${bd}" stroke-linecap="round"/><path d="${braue}" transform="matrix(-1 0 0 1 300 0)" fill="none" stroke="${o.brauenfarbe || o.haar}" stroke-width="${bd}" stroke-linecap="round"/>
  <path d="M146 140c0 16-7 26-10 34 2 7 9 7 14 8" fill="none" stroke="${dunkel}" stroke-width="2.6" stroke-linecap="round"/><path d="M150 182q9 0 13-7" fill="none" stroke="#0006" stroke-width="2.4" stroke-linecap="round"/><path d="M141 142q-3 16-8 28" stroke="${glanz}" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
  ${o.weib ? `<path d="M130 204q10-8 15-7 5 3 10 0 7 0 16 7-10 13-21 13t-20-13z" fill="${o.lippen || '#9c2430'}"/><path d="M130 204q20 4 41 0" stroke="#4a0d14" stroke-width="2" fill="none"/><path d="M140 210q8 3 14 1" stroke="#fff8" stroke-width="2" fill="none" stroke-linecap="round"/>` : `<path d="${o.mund || 'M130 206q20 5 40-1'}" stroke="#5c2a22" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M139 216q10 4 21 0" stroke="${dunkel}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}
  ${o.vorn || ''}<rect x="5" y="5" width="290" height="350" fill="none" stroke="#c8a15a" stroke-width="2" opacity=".55"/></svg>`;
}
const anzug = (f, f2, hemd = '#e8e0cf', krawatte = '#6e1f2c', plus = '') => `<path d="M18 360q4-62 70-84l34-16 28 40 28-40 34 16q66 22 70 84z" fill="${f}"/><path d="M178 260l34 16q66 22 70 84H152z" fill="${f2}"/><path d="M116 262l34 44 34-44 8 14-28 84h-28l-28-84z" fill="${hemd}"/><path d="M150 306l34-44 8 14-28 84h-14z" fill="#0003"/><path d="M141 296l9 10 9-10 5 14-9 8 8 42h-26l8-42-9-8z" fill="${krawatte}"/><path d="M112 260l-18 30 22 14-6 14 34 42h-30L78 290z" fill="${f2}"/><path d="M188 260l18 30-22 14 6 14-34 42h30l36-70z" fill="${f}" stroke="#0004"/>${plus}`;
const hut = (f, band, f2) => `<path d="M60 112c30-14 150-14 180 0 12 6 4 16-14 13-46-8-106-8-152 0-18 3-26-7-14-13z" fill="${f}"/><path d="M94 104c-2-44 8-72 30-74 10-1 14 7 26 7s16-8 26-7c22 2 32 30 30 74-34-7-78-7-112 0z" fill="${f}"/><path d="M150 37c12 0 16-8 26-7 22 2 32 30 30 74 26 3 46 10 34 18-20-6-44-10-74-11z" fill="${f2}"/><path d="M94 104c-1-8 0-14 0-20 36-7 76-7 112 0 0 6 1 12 0 20-34-7-78-7-112 0z" fill="${band}"/>`;

const L = {
  kommissarin: { weib: 1, form: 'oval', haar: '#5a2413', auge: '#39513c', grund: ['#4a1a20', '#170b12'], strahl: '#e88', ohren: false, braue: 'M110 128q15-11 31-3',
    hinten: '<path d="M88 110C78 160 78 200 96 214h108c18-14 18-54 8-104z" fill="#3c160b"/>',
    kleid: '<path d="M14 360q6-66 74-86l34-14 28 34 28-34 34 14q68 20 74 86z" fill="#3a3f4c"/><path d="M178 260l34 14q68 20 74 86H150v-66z" fill="#22252f"/><path d="M118 262l32 40 32-40-6 40-26 26-26-26z" fill="#efe6d2"/><path d="M150 302l32-40-6 40-26 26z" fill="#b8ab92"/><path d="M116 258l-32 26 26 20-10 10 46 46h-30L66 284z" fill="#4a5060"/><path d="M184 258l32 26-26 20 10 10-46 46h30l50-76z" fill="#2b2f3a"/>',
    vorn: '<path d="M97 150c-8-30-2-52 14-58 26 12 64 14 88 4 10 8 12 30 4 54 10-6 14-60-4-76H102c-18 18-16 70-5 76z" fill="#5a2413"/><path d="M97 148c-14 18-14 50 2 62-2-20 6-40 4-60zM203 148c14 18 14 50-2 62 2-20-6-40-4-60z" fill="#4a1c0e"/>' + hut('#525a6b', '#20242e', '#343a47') },
  detektiv: { form: 'kantig', haut: 'warm', haar: '#2a1d15', auge: '#54687c', grund: ['#1f3550', '#0a111c'], strahl: '#8cc4ff', brauenDicke: 6, braue: 'M110 131q16-9 31 0', mund: 'M132 207q18 0 36-5',
    kleid: anzug('#7a6547', '#4c3e2b', '#ddd4c0', '#2b3a4e', '<path d="M112 258l-46 14 20 44 30-18z" fill="#8d7654"/><path d="M188 258l46 14-20 44-30-18z" fill="#5a4a34"/>'),
    bart: '<path d="M98 180q8 34 28 48h48q20-14 28-48-10 16-28 16-12-5-24-5t-24 5q-18 0-28-16z" fill="#2a1d15" opacity=".28"/>',
    vorn: '<path d="M96 146c-4-20-2-34 4-44l8 6c-6 12-6 26-8 40zM204 146c4-20 2-34-4-44l-8 6c6 12 6 26 8 40z" fill="#2a1d15"/>' + hut('#6a5840', '#2c2118', '#43382a') },
  medizinerin: { weib: 1, form: 'schmal', haut: 'fahl', haar: '#15171c', auge: '#3a5b66', lippen: '#8a2f3a', grund: ['#1d4a42', '#081714'], strahl: '#9fe8cd', ohren: false, braue: 'M111 129q15-7 30-1',
    hinten: '<path d="M90 100c-14 40-14 80-2 96h124c12-16 12-56-2-96z" fill="#0d0f13"/>',
    kleid: '<path d="M16 360q6-64 72-84l34-14 28 30 28-30 34 14q66 20 72 84z" fill="#eeebe2"/><path d="M178 262l34 14q66 20 72 84H150v-68z" fill="#b2b4b1"/><path d="M120 262l30 36 30-36-8 50-22 16-22-16z" fill="#26343a"/><path d="M118 260l-28 26 26 24 34 50h-24L74 288z" fill="#fffdf6"/><path d="M182 260l28 26-26 24-34 50h24l52-72z" fill="#cdcfca"/>',
    vorn: '<path d="M96 176c-14-50-10-112 54-114s68 64 54 114c-2-30-8-50-14-62-20 2-60 0-80-6-6 14-12 38-14 68z" fill="#15171c"/><path d="M110 108c20 6 60 8 80 6l-2-10c-26 2-54-2-74-8z" fill="#2b3038"/><path d="M118 74q24-12 50-4" stroke="#4d5866" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><g fill="none" stroke="#c8a15a" stroke-width="3"><circle cx="126" cy="147" r="20"/><circle cx="174" cy="147" r="20"/><path d="M146 145q4-4 8 0M106 145l-8-3M194 145l8-3"/></g><path d="M114 138l8-6" stroke="#fff9" stroke-width="3" stroke-linecap="round"/>' },
  reporter: { form: 'oval', haut: 'hell', haar: '#7a4a1e', auge: '#54613a', grund: ['#5a3f14', '#1a1207'], strahl: '#ffd98a', brauenDicke: 5, braue: 'M110 127q16-10 30-1', mund: 'M130 204q20 11 42-4',
    kleid: anzug('#4b5a48', '#2f3a2e', '#ece4d2', '#b3702a', '<path d="M88 276l14 84M206 276l-10 84" stroke="#b3702a" stroke-width="5" opacity=".55"/>'),
    vorn: '<path d="M97 150c-4-18-4-30 0-42h106c4 12 4 24 0 42-4-14-6-22-10-28H107c-4 6-6 14-10 28z" fill="#7a4a1e"/><path d="M84 106c-6-40 24-66 66-66s76 22 68 64c-8 8-20 6-34 4-34-4-66-4-100-2z" fill="#6b6248"/><path d="M150 40c42 0 76 22 68 64-8 8-20 6-34 4-8-30-18-56-34-68z" fill="#453f2e"/><path d="M80 108c30-14 96-16 136-2 10 6 4 14-10 12-40-8-78-8-116 0-14 2-18-6-10-10z" fill="#38331f"/><circle cx="150" cy="40" r="5" fill="#38331f"/><path d="M188 60l34 6-6 34-20-4z" fill="#ece4d2"/><path d="M198 74l14 3M196 82l14 3" stroke="#2a1d15" stroke-width="2.5"/>' },
  winterstein: { form: 'rund', haut: 'fahl', haar: '#b9b2a6', auge: '#5a6470', grund: ['#3b3428', '#120f0b'], strahl: '#e8d49a', brauenDicke: 7, braue: 'M108 130q16-10 32 0', mund: 'M134 210q16-3 32 0',
    kleid: anzug('#1c1c22', '#101014', '#f2ede0', '#101014', '<path d="M128 292l22 10 22-10v22l-22-9-22 9z" fill="#101014"/><path d="M214 300l16 5-3 14-15-5z" fill="#6e1f2c"/>'),
    bart: '',
    vorn: '<path d="M94 152c-10-34-2-62 18-72-4 16-6 34-6 48zM206 152c10-34 2-62-18-72 4 16 6 34 6 48z" fill="#b9b2a6"/><path d="M200 152c10-34 8-58-12-72 4 16 6 34 6 48z" fill="#8a8378"/><path d="M150 188c-14-6-34 0-44 16 18 4 34 2 44-6 10 8 26 10 44 6-10-16-30-22-44-16z" fill="#c9c2b4"/><path d="M150 188c14-6 34 0 44 16-18 4-34 2-44-6z" fill="#8a8378"/><circle cx="174" cy="147" r="19" fill="#fff1" stroke="#c8a15a" stroke-width="3"/><path d="M190 158q14 60 2 120" stroke="#c8a15a" stroke-width="1.6" fill="none"/>' },
  helene: { weib: 1, form: 'oval', haar: '#d8b25e', brauenfarbe: '#6b4a22', auge: '#3f6b8a', lippen: '#b01f33', grund: ['#4b1f4a', '#140a18'], strahl: '#f3b4ea', ohren: false, braue: 'M109 126q17-12 33-1', brauenDicke: 3,
    hinten: '<path d="M84 110c-10 40-6 84 10 92h112c16-8 20-52 10-92z" fill="#a27c34"/>',
    kleid: '<path d="M88 276l34-16h56l34 16q30 9 48 30-20 54-110 54T40 306q18-21 48-30z" fill="#e9c3a0"/><path d="M178 260l34 16q30 9 48 30-20 54-110 54V262z" fill="#b07a5c"/><path d="M24 360q8-40 52-52 34 22 74 22t74-22q44 12 52 52z" fill="#5b1230"/><path d="M150 330q40 0 74-22 44 12 52 52H150z" fill="#340a1c"/><g fill="#f4ead2">' + Array.from({ length: 13 }, (_, i) => `<circle cx="${100 + i * 8.3}" cy="${(270 + 26 * Math.sin(Math.PI * i / 12)).toFixed(1)}" r="4.6"/>`).join('') + '</g>',
    vorn: '<path d="M94 166c-14-46-8-100 56-102s72 54 56 102c-2-18-8-30-14-38-6 8-16 6-20-4-8 12-20 10-24-2-8 12-20 12-26 0-4 10-12 12-16 4-6 10-10 22-12 40z" fill="#d8b25e"/><path d="M170 66c36 8 48 54 36 100-2-18-8-30-14-38-4-24-10-46-22-62z" fill="#a27c34"/><path d="M106 100q14-22 40-24M104 120q12-16 26-22" stroke="#f3dc9c" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M96 98c30-16 78-18 108-2l1 11c-34-13-76-12-110 2z" fill="#1c1420"/><path d="M196 100c-6-30 10-52 26-58-2 20-6 40-20 60z" fill="#efe6d2"/><circle cx="198" cy="104" r="7" fill="#c8a15a"/><path d="M99 172l0 14M201 172l0 14" stroke="#c8a15a" stroke-width="2.5"/><path d="M99 184l5 9-5 9-5-9zM201 184l5 9-5 9-5-9z" fill="#ecd092"/>' },
  brandauer: { form: 'kantig', haut: 'warm', haar: '#6b625a', auge: '#4b3a22', grund: ['#3f3a1d', '#13110a'], strahl: '#e6d680', brauenDicke: 8, braue: 'M107 131q17-8 34 2', mund: 'M134 212q16 2 32 0',
    kleid: anzug('#4a3b2c', '#30261c', '#d8ccb2', '#3a4a3a', '<path d="M96 272h16l10 88H92zM188 272h16l4 88h-30z" fill="#6b4a26"/>'),
    bart: '<path d="M96 160c0 50 20 86 54 86s54-36 54-86c-8 22-16 30-28 32-10-6-42-6-52 0-12-2-20-10-28-32z" fill="#7d746a"/><path d="M152 188c10 0 18 1 24 4 12-2 20-10 28-32 0 50-20 86-54 86z" fill="#4d463f"/><path d="M130 204q20 8 40 0-8 12-20 12t-20-12z" fill="#5c2a22"/>',
    vorn: '<path d="M96 150c-8-40 6-82 54-82s62 42 54 82c-2-20-8-34-16-42-22-12-54-12-76 0-8 8-14 22-16 42z" fill="#7d746a"/><path d="M150 68c48 0 62 42 54 82-2-20-8-34-16-42-10-20-24-34-38-40z" fill="#4d463f"/><g transform="translate(174 118)"><rect x="-13" y="-16" width="26" height="22" rx="4" fill="#1a1712"/><rect x="-10" y="-22" width="20" height="8" rx="3" fill="#c8a15a"/><path d="M-13-6C-50-16-70-8-76 2M13-6q12 2 16 12" stroke="#1a1712" stroke-width="4" fill="none"/></g>' },
  sandor: { form: 'schmal', haut: 'fahl', haar: '#1a1a1e', auge: '#33403a', grund: ['#1f3a44', '#0a1216'], strahl: '#a6dcec', brauenDicke: 5, braue: 'M111 130q15-10 30-1',
    kleid: anzug('#2b303c', '#1a1d26', '#f0ebdd', '#37506a', '<path d="M206 292l20 8-2 10-20-8z" fill="#f0ebdd"/>'),
    bart: '<path d="M134 226q16-6 32 0-2 22-16 24-14-2-16-24z" fill="#1a1a1e"/>',
    vorn: '<path d="M99 150c-8-40 2-84 51-84s59 44 51 84c-2-18-6-30-10-38-30-2-54-10-66-22-10 8-22 34-26 60z" fill="#1a1a1e"/><path d="M118 80q20-10 46-4" stroke="#5a6170" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M150 190c-10-5-22-2-30 8 12 3 22 2 30-3 8 5 18 6 30 3-8-10-20-13-30-8z" fill="#1a1a1e"/><path d="M99 128l4 0 0 22-4 0zM197 128l4 0 0 22-4 0z" fill="#8f8b86"/>' },
  krahl: { weib: 1, form: 'schmal', haut: 'fahl', haar: '#4a4038', auge: '#4c4a3a', lippen: '#8f4a48', grund: ['#33383f', '#0e1013'], strahl: '#cfd8e2', ohren: false, braue: 'M112 130q14-6 29 0',
    hinten: '<ellipse cx="150" cy="82" rx="34" ry="30" fill="#3a322c"/>',
    kleid: '<path d="M20 360q6-62 70-82l32-14 28 14 28-14 32 14q64 20 70 82z" fill="#4c5560"/><path d="M178 264l32 14q64 20 70 82H150v-82z" fill="#2e343c"/><path d="M122 240h56l10 26-38 20-38-20z" fill="#efe8d8"/><path d="M150 240h28l10 26-38 20z" fill="#bcb29e"/><ellipse cx="150" cy="280" rx="10" ry="8" fill="#8a6a3a" stroke="#c8a15a" stroke-width="2"/>',
    vorn: '<path d="M99 160c-10-48 4-92 51-92s61 44 51 92c-2-22-8-38-18-48-14-6-24-14-33-22-9 8-19 16-33 22-10 10-16 26-18 48z" fill="#4a4038"/><path d="M150 68c47 0 61 44 51 92-2-22-8-38-18-48-14-6-24-14-33-22z" fill="#2c2621"/><path d="M116 92q12-12 28-14" stroke="#7b6d5f" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="none" stroke="#2a2a2e" stroke-width="2.6"><ellipse cx="126" cy="148" rx="18" ry="14"/><ellipse cx="174" cy="148" rx="18" ry="14"/><path d="M144 146q6-4 12 0M108 146l-8-3M192 146l8-3"/></g>' },
};
export const portraet = (id) => (L[id] ? person({ id, ...L[id] }) : '');
