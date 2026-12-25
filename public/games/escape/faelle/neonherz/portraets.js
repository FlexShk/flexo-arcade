// Porträts im Stil flächiger Achtziger-Plakatgrafik, 300×360. portraet(id) liefert SVG-Text.
const MAG = '#ff2e88', TUR = '#19e0d0', NACHT = '#0b0714';

// Hintergründe: einfache Neonformen
const HG = {
  sonne: (a, b) => `<circle cx="150" cy="150" r="118" fill="url(#G)"/>${[158, 178, 200, 224, 250].map((y, i) => `<rect x="20" y="${y}" width="260" height="${4 + i * 2.4}" fill="${NACHT}"/>`).join('')}`,
  dreieck: () => `<path d="M150 18 288 262H12Z" fill="none" stroke="url(#G)" stroke-width="9" stroke-linejoin="round"/><path d="M150 58 252 240H48Z" fill="none" stroke="url(#G)" stroke-width="2" opacity=".6"/>`,
  balken: () => [0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${-40 + i * 62} 360 ${70 + i * 62} 0" stroke="url(#G)" stroke-width="${3 + i * 3}" opacity="${.35 + i * .09}"/>`).join(''),
  raster: () => `<g stroke="url(#G)" stroke-width="1.6" opacity=".75">${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 30} 0V360"/>`).join('')}${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${i * 30}H300"/>`).join('')}</g>`,
  jalousie: () => Array.from({ length: 13 }, (_, i) => `<rect x="0" y="${i * 28 + 6}" width="300" height="15" fill="url(#G)" opacity="${.65 - i * .035}"/>`).join(''),
  ring: () => `<circle cx="150" cy="148" r="122" fill="none" stroke="url(#G)" stroke-width="10"/><circle cx="150" cy="148" r="104" fill="none" stroke="url(#G)" stroke-width="2" opacity=".7"/>`,
};

// Silhouette mit Neonkante: links Magenta, rechts Türkis
const rumpf = (d, fuell, a = MAG, b = TUR) => `<g clip-path="url(#nhaussen)"><path d="${d}" fill="${a}" transform="translate(-4 -1)"/><path d="${d}" fill="${b}" transform="translate(4 -1)"/></g><path d="${d}" fill="${fuell}"/>`;
const kante = (d, fuell, a = MAG, b = TUR, w = 4) => `<path d="${d}" fill="${a}" transform="translate(${-w} -1)"/><path d="${d}" fill="${b}" transform="translate(${w} -1)"/><path d="${d}" fill="${fuell}"/>`;

const KOPF = {
  frau: 'M150 84C188 84 207 112 207 150C207 184 196 208 178 226C168 236 160 241 150 241C140 241 132 236 122 226C104 208 93 184 93 150C93 112 112 84 150 84Z',
  mann: 'M150 80C190 80 210 108 210 148C210 176 206 200 196 218C184 236 168 248 150 248C132 248 116 236 104 218C94 200 90 176 90 148C90 108 110 80 150 80Z',
  schmal: 'M150 82C185 82 203 110 202 148C201 182 192 208 176 226C167 236 160 242 150 242C140 242 133 236 124 226C108 208 99 182 98 148C97 110 115 82 150 82Z',
};
// Schatten der rechten Gesichtshälfte entlang Stirn, Nase, Kinn
const SCHATTEN = 'M168 60C176 100 160 120 160 138C158 156 170 176 168 184C166 190 156 190 156 194C156 204 168 206 166 214C164 224 152 230 152 262H240V60Z';

function auge(x, { iris = '#2b8c9c', lid, wimpern = 0, offen = 1, s = 1 } = {}) {
  const y = 158, o = 7.5 * offen; // s: +1 rechtes, -1 linkes Auge (Außenseite)
  const p = (dx, dy) => `${x + dx * s} ${y + dy}`;
  return `${lid ? `<path d="M${p(-17, 2)}C${p(-10, -15)} ${p(10, -20)} ${p(26, -14)}C${p(20, -4)} ${p(18, 0)} ${p(17, 0)}Z" fill="${lid}"/>` : ''}
  <path d="M${p(-16, 3)}C${p(-9, -o)} ${p(7, -o - 2)} ${p(17, -1)}C${p(8, 6)} ${p(-6, 8)} ${p(-16, 3)}Z" fill="#f6efff"/>
  <circle cx="${x}" cy="${y - 1}" r="6.4" fill="${iris}"/><circle cx="${x}" cy="${y - 1}" r="3" fill="#0b0714"/><circle cx="${x - 2}" cy="${y - 3.5}" r="1.7" fill="#fff"/>
  <path d="M${p(-17, 4)}C${p(-9, -o - 1)} ${p(7, -o - 3)} ${p(18, -1)}${wimpern ? `L${p(25, -7)}L${p(16, -5)}` : ''}C${p(7, -o)} ${p(-8, -o + 2)} ${p(-17, 4)}Z" fill="#140a1e" stroke="#140a1e" stroke-width="1.6" stroke-linejoin="round"/>`;
}
const augen = (o) => auge(124, { ...o, s: -1 }) + auge(176, { ...o, s: 1 });
const braue = (d, farbe, w) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" transform="matrix(-1 0 0 1 300 0)"/>`;
const NASE = '<path d="M154 160C156 174 163 183 160 189C156 193 149 192 146 190" fill="none" stroke="#5b2a55" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>';
const mundF = (f, d = 0) => `<path d="M130 208C138 202 145 200 150 203C155 200 162 202 170 208C161 ${220 + d} 139 ${220 + d} 130 208Z" fill="${f}"/><path d="M130 208C141 ${209 + d} 159 ${209 + d} 170 208" stroke="#3a0d2c" stroke-width="1.8" fill="none"/><path d="M143 214C148 216 153 216 157 214" stroke="#fff" stroke-width="1.8" opacity=".55" fill="none" stroke-linecap="round"/>`;
const mundM = (d = 0) => `<path d="M130 212C142 ${212 + d} 158 ${212 + d} 171 ${210 - d / 2}" stroke="#4a1f3d" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M141 221C147 223 154 223 160 221" stroke="#4a1f3d" stroke-width="2" opacity=".5" fill="none" stroke-linecap="round"/>`;

const P = {
  // --- Ermittler ---
  novak: { hg: 'jalousie', a: '#ff9a3c', b: MAG, haut: '#f3cdb6', kopf: 'frau',
    hinten: kante('M150 58C206 54 232 96 226 150C224 184 214 200 206 204H94C86 200 76 184 74 150C68 96 94 54 150 58Z', '#1a1026'),
    koerper: rumpf('M2 360C6 296 34 272 92 262L150 292 208 262C266 272 294 296 298 360Z', '#2f3d6e') + '<path d="M112 256 150 318 188 256 196 262 168 360H132L104 262Z" fill="#f4ecff"/><path d="M104 260 88 278 116 330 132 360 150 318ZM196 260 212 278 184 330 168 360 150 318Z" fill="#24305a"/><rect x="206" y="306" width="30" height="38" rx="3" fill="#ffb13b"/><path d="M221 312l4 8 9 1-6 6 1 9-8-4-8 4 1-9-6-6 9-1Z" fill="#2f3d6e"/>',
    gesicht: augen({ iris: '#5b7f46', lid: '#6f7fd8', wimpern: 1, offen: .85 }) + braue('M100 142C110 132 124 131 138 137', '#1a1026', 5) + mundF('#b83256', -2),
    vorne: '<path d="M88 160C82 112 100 70 152 68C204 68 220 112 212 160C206 138 200 122 186 112C160 122 120 118 104 108C96 122 92 140 88 160Z" fill="#1a1026"/><path d="M104 100C122 80 150 74 176 80C150 82 128 90 112 108Z" fill="#4c3a78"/><circle cx="90" cy="196" r="9" fill="#ffb13b"/><circle cx="210" cy="196" r="9" fill="#ffb13b"/>' },
  bellini: { hg: 'dreieck', a: TUR, b: '#6b5cff', haut: '#e2ab86', kopf: 'mann',
    hinten: kante('M150 56C208 52 226 92 220 146L216 196H84L80 146C74 92 92 52 150 56Z', '#20131a'),
    koerper: rumpf('M0 360C4 300 30 280 96 262L150 300 204 262C270 280 296 300 300 360Z', '#43210f') + '<path d="M106 252 150 330 194 252 206 262 176 360H124L94 262Z" fill="#19a79b"/><path d="M118 280l12 8-10 6ZM172 300l12-6 2 12ZM140 322l10 8-12 4Z" fill="#ff7ab0"/><path d="M96 258 74 276 110 326 128 360 150 330ZM204 258 226 276 190 326 172 360 150 330Z" fill="#5c3018"/><path d="M122 268C134 296 166 296 178 268" stroke="#ffd36b" stroke-width="3" fill="none"/>',
    gesicht: braue('M98 138C110 128 126 129 140 135', '#20131a', 8) + mundM(3) +
      '<path d="M116 206C124 194 140 193 150 199C160 193 176 194 184 206C172 210 160 208 150 206C140 208 128 210 116 206Z" fill="#20131a"/>' +
      '<path d="M92 146H208L204 168C200 184 170 186 162 168L156 156H144L138 168C130 186 100 184 96 168Z" fill="#120a1c"/><path d="M100 152H134L112 174C104 172 100 164 100 152ZM166 152H186L168 170C165 166 165 158 166 152Z" fill="#ff2e88" opacity=".75"/><path d="M92 146H208" stroke="#ffd36b" stroke-width="3"/>',
    vorne: '<path d="M86 158C80 106 98 64 156 62C206 62 222 104 214 158C210 134 204 122 196 112C176 92 148 96 126 90C108 100 94 126 86 158Z" fill="#20131a"/><path d="M118 82C146 66 184 72 200 98C176 82 146 84 118 90Z" fill="#6a4256"/>' },
  lang: { hg: 'sonne', a: '#ffb13b', b: MAG, haut: '#f7d3c2', kopf: 'frau',
    hinten: kante('M150 30C176 22 190 40 206 40C222 44 226 64 242 76C254 92 244 108 254 126C258 146 244 158 250 178C248 200 230 206 224 222C210 232 200 226 190 232H110C98 226 88 232 76 222C70 206 52 200 50 178C56 158 42 146 46 126C56 108 46 92 58 76C74 64 78 44 94 40C110 40 124 22 150 30Z', '#c2571d'),
    koerper: rumpf('M10 360C14 304 42 284 100 264L150 280 200 264C258 284 286 304 290 360Z', '#f4ecff') + '<path d="M58 292 98 266 112 360H50ZM242 292 202 266 188 360H250Z" fill="#ff2e88"/><path d="M112 360 98 266 150 292 202 266 188 360Z" fill="#141022"/><path d="M130 322l20-16 20 16-8 22h-24Z" fill="#19e0d0"/>',
    gesicht: augen({ iris: '#2f9c8a', lid: '#19c0c8', wimpern: 1 }) + braue('M100 140C110 130 124 130 138 136', '#7a3110', 4) + mundF('#ff4f93', 4) + '<g fill="#c9775a" opacity=".6"><circle cx="112" cy="184" r="1.6"/><circle cx="119" cy="188" r="1.6"/><circle cx="106" cy="189" r="1.6"/><circle cx="184" cy="186" r="1.6"/><circle cx="191" cy="183" r="1.6"/></g>',
    vorne: '<path d="M86 164C74 108 98 62 150 60C202 62 226 108 214 164C212 140 206 126 194 116C182 124 176 108 164 118C152 106 142 120 130 110C120 122 110 112 104 122C94 134 90 146 86 164Z" fill="#c2571d"/><path d="M92 122C116 100 184 100 208 122L210 106C184 84 116 84 90 106Z" fill="#19e0d0"/><path d="M84 76C98 56 120 46 142 46C122 56 106 68 98 84ZM166 48C188 50 206 62 214 80C200 68 184 60 166 58Z" fill="#ffa24a"/><path d="M84 170C76 120 90 50 150 48C210 50 224 120 216 170" fill="none" stroke="#141022" stroke-width="7"/><rect x="72" y="150" width="20" height="44" rx="8" fill="#ff8a1f"/><rect x="208" y="150" width="20" height="44" rx="8" fill="#ff8a1f"/>' },
  haas: { hg: 'raster', a: TUR, b: '#3cff8f', haut: '#eec3a6', kopf: 'schmal',
    hinten: kante('M150 54C202 50 224 84 220 132C222 158 214 180 208 188H92C86 180 78 158 80 132C76 84 98 50 150 54Z', '#5a3a22'),
    koerper: rumpf('M14 360C18 306 46 284 104 268H196C254 284 282 306 286 360Z', '#b8362f') + '<path d="M112 236H188L194 276C170 292 130 292 106 276Z" fill="#d9574a"/><path d="M106 276C130 292 170 292 194 276" stroke="#7e1f22" stroke-width="3" fill="none"/><path d="M14 330H286" stroke="#ffb13b" stroke-width="12"/><path d="M12 346H288" stroke="#f4ecff" stroke-width="7"/>',
    gesicht: augen({ iris: '#6a4a2a', offen: 1.1 }) + braue('M100 134C110 128 126 128 138 132', '#5a3a22', 5) + mundM(8) +
      '<g fill="none" stroke="#140a1e" stroke-width="5.5"><rect x="96" y="138" width="48" height="42" rx="12"/><rect x="156" y="138" width="48" height="42" rx="12"/><path d="M144 152C147 148 153 148 156 152"/></g><path d="M102 146H124L106 172C101 168 101 156 102 146ZM162 146H176L164 166C161 160 161 152 162 146Z" fill="#8dfff0" opacity=".38"/>',
    vorne: '<path d="M88 152C78 96 104 58 154 58C206 60 222 100 212 152C210 134 206 124 200 116C190 122 184 108 172 118C160 104 150 122 136 110C124 122 112 108 102 120C94 128 90 140 88 152Z" fill="#5a3a22"/><path d="M106 88C124 68 160 62 186 78C160 76 134 82 116 98Z" fill="#a06f42"/>' },

  // --- Personen des Falls ---
  vicky: { hg: 'ring', a: MAG, b: TUR, haut: '#fbe0d6', kopf: 'frau',
    hinten: kante('M150 20C184 10 206 30 224 46C246 62 244 92 256 116C268 148 254 172 262 200C264 230 244 246 236 268C218 280 206 262 196 254H104C94 262 82 280 64 268C56 246 36 230 38 200C46 172 32 148 44 116C56 92 54 62 76 46C94 30 116 10 150 20Z', '#ead9a4'),
    koerper: rumpf('M4 360C8 300 36 282 98 262L150 306 202 262C264 282 292 300 296 360Z', '#15101f') + '<path d="M108 256 150 344 192 256 200 262 176 360H124L100 262Z" fill="#fbe0d6"/><path d="M118 316H182L176 360H124Z" fill="#ff2e88"/><path d="M98 258 66 286 104 318 122 360 146 336ZM202 258 234 286 196 318 178 360 154 336Z" fill="#2c2340"/><path d="M70 288 104 318 122 360M230 288 196 318 178 360" stroke="#c9c2dc" stroke-width="2" fill="none"/><path d="M126 268l10 16M174 268l-10 16" stroke="#e2bfb4" stroke-width="2"/>',
    gesicht: augen({ iris: '#2aa0c8', lid: '#ff2e88', wimpern: 1 }) + braue('M98 138C108 126 124 126 139 134', '#8d6b3a', 4.5) + mundF('#e0115f', 1) + '<circle cx="131" cy="222" r="1.8" fill="#4a1f3d"/>',
    vorne: '<path d="M84 180C66 118 88 52 156 50C216 52 236 118 214 180C214 148 208 128 190 112C172 120 164 96 146 104C124 104 116 124 104 126C92 140 88 160 84 180Z" fill="#f3e6b8"/><path d="M92 96C108 66 140 54 170 62C142 66 120 82 108 108ZM196 78C214 94 222 124 216 150C212 124 204 104 190 92Z" fill="#fffbe6"/><path d="M60 120C54 156 62 196 72 226C60 206 46 170 52 134ZM240 120C246 156 238 196 228 226C240 206 254 170 248 134Z" fill="#fffbe6"/><path d="M86 192l8 26-8 8-8-8ZM214 192l8 26-8 8-8-8Z" fill="#19e0d0"/>' },
  jonas: { hg: 'balken', a: '#7a6cff', b: '#4a7fb0', haut: '#ecc7ae', kopf: 'schmal',
    hinten: kante('M150 44C172 34 190 48 202 58C222 64 224 84 230 98C238 116 226 128 230 144C230 164 216 172 208 182H92C84 172 70 164 70 144C74 128 62 116 70 98C76 84 78 64 98 58C110 48 128 34 150 44Z', '#2a1a1e', '#8d80ff', '#8fc4e8'),
    koerper: rumpf('M20 360C24 312 52 292 106 274H194C248 292 276 312 280 360Z', '#d8d0c2', '#8d80ff', '#8fc4e8') + '<path d="M110 234H190L198 280C172 298 128 298 102 280Z" fill="#ece5d8"/><path d="M118 242V286M134 244V292M150 246V294M166 244V292M182 242V286" stroke="#b9ae9c" stroke-width="2"/><path d="M102 280C128 298 172 298 198 280" stroke="#a89c88" stroke-width="3" fill="none"/>',
    gesicht: augen({ iris: '#4a3322', offen: .9 }) + braue('M100 141C110 135 124 134 138 141', '#2a1a1e', 5.5) + mundM(7),
    vorne: '<path d="M88 152C76 98 104 56 152 56C204 58 222 100 212 152C210 136 204 130 200 122C190 132 180 118 172 126C162 134 152 116 142 126C132 134 122 118 114 128C104 124 96 136 88 152Z" fill="#2a1a1e"/><g fill="none" stroke="#6a4a50" stroke-width="4" stroke-linecap="round"><path d="M104 92C108 78 124 74 128 86"/><path d="M136 78C144 64 160 68 160 80"/><path d="M172 84C182 74 194 82 192 94"/><path d="M116 110C122 98 134 102 134 110"/><path d="M156 106C164 96 176 100 176 110"/></g>' },
  harry: { hg: 'balken', a: '#ffb13b', b: MAG, haut: '#dba283', kopf: 'mann',
    hinten: kante('M150 58C204 56 218 92 214 140L208 190H92L86 140C82 92 96 56 150 58Z', '#8b8a98'),
    koerper: rumpf('M-4 360C0 296 28 276 94 260L150 304 206 260C272 276 300 296 304 360Z', '#f6f1ea') + '<path d="M104 252 150 340 196 252 206 262 178 360H122L94 262Z" fill="#3a1448"/><path d="M124 262 150 330 176 262Z" fill="#dba283"/><path d="M128 270C136 304 164 304 172 270" stroke="#ffd36b" stroke-width="4" fill="none"/><path d="M94 258 62 284 104 312 118 360 148 338ZM206 258 238 284 196 312 182 360 152 338Z" fill="#fffdf8"/><path d="M62 284 104 312 118 360M238 284 196 312 182 360" stroke="#c9bfb4" stroke-width="2.4" fill="none"/>',
    gesicht: augen({ iris: '#54708c', offen: .7 }) + braue('M98 141C110 132 126 134 140 142', '#6b6a78', 7) + '<path d="M112 176C116 180 126 181 132 178M168 178C174 181 184 180 188 176" stroke="#8a5140" stroke-width="2" fill="none" opacity=".7"/>' + mundM(2) +
      '<path d="M112 208C120 192 140 191 150 198C160 191 180 192 188 208C174 210 160 206 150 205C140 206 126 210 112 208Z" fill="#8b8a98"/><path d="M106 190C104 200 106 212 112 220M194 190C196 200 194 212 188 220" stroke="#8a5140" stroke-width="2" fill="none" opacity=".6"/>',
    vorne: '<path d="M86 156C80 106 96 62 150 60C204 62 220 106 214 156C212 134 206 116 192 100C168 88 132 88 108 100C94 116 88 134 86 156Z" fill="#9a99a8"/><g fill="none" stroke="#d5d4e0" stroke-width="3" stroke-linecap="round"><path d="M112 98C118 82 130 72 142 68"/><path d="M130 92C134 80 144 72 156 68"/><path d="M150 90C154 80 164 74 174 74"/><path d="M172 92C176 86 184 84 192 88"/></g>' },
  tom: { hg: 'raster', a: '#6b5cff', b: MAG, haut: '#e9b996', kopf: 'mann',
    hinten: kante('M150 52C208 48 226 86 220 140C222 176 232 206 238 240C240 262 222 270 206 264H94C78 270 60 262 62 240C68 206 78 176 80 140C74 86 92 48 150 52Z', '#6b4526'),
    koerper: rumpf('M4 360C8 304 36 284 98 264L150 292 202 264C264 284 292 304 296 360Z', '#4f7fae') + '<path d="M112 256 150 316 188 256 198 264 172 360H128L102 264Z" fill="#f4ecff"/><path d="M102 258 82 280 118 322 130 360 150 316ZM198 258 218 280 182 322 170 360 150 316Z" fill="#6d9cc8"/><path d="M84 254C76 300 224 300 216 254" fill="none" stroke="#141022" stroke-width="9"/><rect x="66" y="246" width="34" height="52" rx="13" fill="#231a36"/><rect x="200" y="246" width="34" height="52" rx="13" fill="#231a36"/><rect x="74" y="256" width="9" height="32" rx="4" fill="#ff2e88"/><rect x="217" y="256" width="9" height="32" rx="4" fill="#19e0d0"/>',
    gesicht: '<path d="M96 184C104 236 126 248 150 248C174 248 196 236 204 184C196 200 182 194 170 198C160 200 140 200 130 198C118 194 104 200 96 184Z" fill="#6b4526" opacity=".32"/>' + augen({ iris: '#3f7a5a', offen: .9 }) + braue('M99 139C110 132 124 133 139 138', '#5a3a1e', 6) + mundM(5),
    vorne: '<path d="M86 154C76 100 100 56 152 56C206 56 224 100 214 154C212 132 206 122 198 112L190 126 180 106 168 122 156 104 142 122 130 106 118 124 108 108C96 120 90 136 86 154Z" fill="#6b4526"/><path d="M104 94C122 70 156 64 186 78C158 78 132 86 116 104Z" fill="#b07d48"/>' },
  moni: { hg: 'sonne', a: TUR, b: '#6b5cff', haut: '#fbd8c8', kopf: 'frau',
    hinten: kante('M150 34C166 20 186 28 194 40C212 36 228 50 228 66C246 74 252 94 244 108C260 122 260 144 248 156C258 174 250 194 234 200C234 218 216 228 202 222H98C84 228 66 218 66 200C50 194 42 174 52 156C40 144 40 122 56 108C48 94 54 74 72 66C72 50 88 36 106 40C114 28 134 20 150 34Z', '#a3211f'),
    koerper: rumpf('M0 360C4 294 32 272 98 262L150 300 202 262C268 272 296 294 300 360Z', '#12a89f') + '<path d="M108 256 150 330 192 256 202 264 174 360H126L98 264Z" fill="#1c1230"/><path d="M98 258 74 280 112 322 126 360 150 330ZM202 258 226 280 188 322 174 360 150 330Z" fill="#19d3c5"/><g fill="#fff"><circle cx="122" cy="282" r="5"/><circle cx="133" cy="294" r="5"/><circle cx="145" cy="301" r="5"/><circle cx="157" cy="301" r="5"/><circle cx="168" cy="294" r="5"/><circle cx="178" cy="282" r="5"/></g>',
    gesicht: augen({ iris: '#3f8f4a', lid: '#8a5cff', wimpern: 1 }) + braue('M100 138C110 128 124 128 138 135', '#7a1a18', 4.5) + mundF('#d21f3c', 6),
    vorne: '<path d="M88 168C74 112 96 68 150 66C204 68 226 112 212 168C214 148 206 142 204 132C194 138 188 122 178 128C168 116 158 128 148 118C138 128 128 116 120 128C110 122 104 136 96 134C92 144 88 152 88 168Z" fill="#a3211f"/><g fill="none" stroke="#e2574a" stroke-width="5" stroke-linecap="round"><path d="M76 96C80 80 98 78 102 92"/><path d="M108 74C114 58 134 58 136 74"/><path d="M152 66C160 52 180 56 180 72"/><path d="M190 88C200 74 220 82 218 98"/><path d="M62 142C66 128 80 130 82 142"/><path d="M220 140C224 126 240 130 238 144"/><path d="M68 184C72 172 86 174 86 186"/><path d="M216 182C222 172 234 176 232 188"/></g><g fill="none" stroke="#ffd36b" stroke-width="5"><circle cx="86" cy="214" r="14"/><circle cx="214" cy="214" r="14"/></g>' },
  dieter: { hg: 'jalousie', a: '#8a5cff', b: TUR, haut: '#dfa88c', kopf: 'mann',
    hinten: kante('M150 72C192 70 216 100 218 140C226 160 222 188 212 198H88C78 188 74 160 82 140C84 100 108 70 150 72Z', '#4a3a3a'),
    koerper: rumpf('M-6 360C-2 290 30 272 92 260L150 292 208 260C270 272 302 290 306 360Z', '#7a3fb8') + '<path d="M114 256 150 312 186 256Z" fill="#dfa88c"/><path d="M104 252 82 278 122 316 150 312ZM196 252 218 278 178 316 150 312Z" fill="#9a5cd8"/><path d="M150 312V360" stroke="#54247f" stroke-width="3"/><g fill="#ffb13b" opacity=".8"><path d="M46 310l10 10-10 10-10-10ZM90 332l10 10-10 10-10-10ZM250 310l10 10-10 10-10-10ZM210 332l10 10-10 10-10-10Z"/></g>',
    gesicht: braue('M98 138C110 131 126 133 140 139', '#4a3a3a', 6.5) + '<path d="M96 146H144V160C144 180 100 184 96 160ZM156 146H204V160C200 184 156 180 156 160Z" fill="#c9742a" opacity=".82" stroke="#ffd36b" stroke-width="3.4"/><path d="M144 150H156" stroke="#ffd36b" stroke-width="3.4"/><path d="M102 150H122L106 170ZM162 150H178L164 168Z" fill="#ffe3b0" opacity=".6"/>' + augen({ iris: '#3a2a20', offen: .45 }).replace(/#f6efff/g, '#e8c08a') + mundM(4) +
      '<path d="M168 211 208 222 206 229 166 217Z" fill="#6b3d1e"/><path d="M203 220.500 210 222.500 208 230 201 228Z" fill="#ff7a2e"/><path d="M212 220C224 206 208 196 222 180C232 168 222 156 230 142" stroke="#cfc6e6" stroke-width="3" fill="none" opacity=".5" stroke-linecap="round"/><path d="M118 232C134 246 166 246 182 232" stroke="#8a4a38" stroke-width="2.5" fill="none" opacity=".6"/>',
    vorne: '<path d="M88 172C78 150 82 122 98 112C92 130 94 150 92 172ZM212 172C222 150 218 122 202 112C208 130 206 150 208 172Z" fill="#4a3a3a"/><path d="M106 108C124 100 140 98 152 104M112 100C130 92 150 90 172 96" stroke="#4a3a3a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M124 92C140 84 158 84 172 90C158 90 140 92 128 98Z" fill="#fff" opacity=".45"/>' },
};
const cache = {};
export function portraet(id) {
  if (cache[id]) return cache[id];
  const p = P[id]; if (!p) return '<svg viewBox="0 0 300 360"><rect width="300" height="360" fill="#0b0714"/></svg>';
  const n = 'nh' + id, k = KOPF[p.kopf];
  const hals = `<path d="M118 206H182V262L150 300 118 262Z" fill="${p.haut}"/><path d="M118 216C130 246 170 246 182 216V262L150 300 118 262Z" fill="#4b1a55" opacity=".5"/>`;
  return (cache[id] = `<svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="nhaussen"><path d="M-20 200H96V380H-20ZM204 200H320V380H204Z"/></clipPath><linearGradient id="${n}g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient><linearGradient id="${n}h" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#241043"/><stop offset="1" stop-color="${NACHT}"/></linearGradient><clipPath id="${n}k"><path d="${k}"/></clipPath></defs>
<rect width="300" height="360" fill="url(#${n}h)"/>${HG[p.hg]().replace(/url\(#G\)/g, `url(#${n}g)`)}
${p.hinten}${hals}${p.koerper}<path d="${k}" fill="${p.haut}"/><g clip-path="url(#${n}k)"><path d="${SCHATTEN}" fill="#7a2a78" opacity=".34"/><path d="${k}" fill="none" stroke="${TUR}" stroke-width="7" opacity=".55" transform="translate(-4 0)" clip-path="inset(0 0 0 50%)"/></g>${NASE}${p.gesicht}${p.vorne}</svg>`);
}
