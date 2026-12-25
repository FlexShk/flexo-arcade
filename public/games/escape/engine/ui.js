// Bausteine für Nahansichten, auf Handy und Fernseher gleich.

// h('div.karte', { onclick, style: {…}, html: '…' }, kind, 'Text', [kinder])
export function h(sel, attrs, ...kinder) {
  const [tag, ...klassen] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (klassen.length) el.className = klassen.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kinder.unshift(attrs); attrs = null; }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') { for (const [a, b] of Object.entries(v)) a.startsWith('--') ? el.style.setProperty(a, b) : (el.style[a] = b); }
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el[k] = v;
    else if (k in el && k !== 'list') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kinder.flat(3).filter((x) => x != null && x !== false));
  return el;
}

// Position eines Zeigers in Entwurfs-Pixeln des Elements (rechnet die Vergrößerung heraus)
export function punkt(ev, el) {
  const b = el.getBoundingClientRect();
  return { x: (ev.clientX - b.left) * (el.offsetWidth || b.width) / b.width, y: (ev.clientY - b.top) * (el.offsetHeight || b.height) / b.height };
}

// Ziehen mit dem Finger. fn({art:'start'|'zug'|'ende', x, y, dx, dy, ev}), Koordinaten relativ zu bezug
export function ziehbar(el, bezug, fn) {
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', (ev) => {
    ev.preventDefault(); el.setPointerCapture(ev.pointerId);
    const s = punkt(ev, bezug);
    fn({ art: 'start', ...s, dx: 0, dy: 0, ev });
    const zug = (e) => { const q = punkt(e, bezug); fn({ art: 'zug', ...q, dx: q.x - s.x, dy: q.y - s.y, ev: e }); };
    const ende = (e) => {
      el.removeEventListener('pointermove', zug); el.removeEventListener('pointerup', ende); el.removeEventListener('pointercancel', ende);
      const q = punkt(e, bezug); fn({ art: 'ende', ...q, dx: q.x - s.x, dy: q.y - s.y, ev: e });
    };
    el.addEventListener('pointermove', zug); el.addEventListener('pointerup', ende); el.addEventListener('pointercancel', ende);
  });
}

// Walzenschloss. zeichen: '0123456789' oder je Walze ein eigener String; wert: Startwerte (Indizes)
// Rückgabe: Element mit .wert (String) und .wackeln()
export function walzen({ stellen = 4, zeichen = '0123456789', start = [], beiAenderung }) {
  const satz = (i) => (Array.isArray(zeichen) ? zeichen[i] : zeichen);
  const idx = Array.from({ length: stellen }, (_, i) => start[i] || 0);
  const el = h('div.walzen');
  const neu = () => { el.wert = idx.map((n, i) => satz(i)[n]).join(''); el.indizes = [...idx]; };
  for (let i = 0; i < stellen; i++) {
    const z = h('div.walze-zahl');
    const setze = (d) => {
      const n = satz(i).length;
      idx[i] = (idx[i] + d + n) % n;
      z.replaceChildren(h('i', satz(i)[(idx[i] + n - 1) % n]), h('b', satz(i)[idx[i]]), h('i', satz(i)[(idx[i] + 1) % n]));
      neu(); if (d && beiAenderung) beiAenderung(el.wert, el.indizes);
    };
    el.append(h('div.walze', h('button.walze-knopf', { onclick: () => setze(-1), ariaLabel: 'hinauf' }, '▲'), z, h('button.walze-knopf', { onclick: () => setze(1), ariaLabel: 'hinunter' }, '▼')));
    setze(0);
  }
  el.wackeln = () => wackeln(el);
  return el;
}
export function wackeln(el) { el.classList.remove('wackeln'); void el.offsetWidth; el.classList.add('wackeln'); }

// Formatierter Fließtext: Absätze durch Leerzeile, *kursiv*, **fett**
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
export function text(s, klasse = '') {
  const el = h('div.fliess' + (klasse ? '.' + klasse : ''));
  el.innerHTML = String(s).trim().split(/\n\s*\n/).map((a) => `<p>${esc(a.trim()).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/\n/g, '<br>')}</p>`).join('');
  return el;
}

// Karteireiter: tabs({Titel: element | () => element})
export function tabs(seiten, start = 0, beiWechsel) {
  const namen = Object.keys(seiten), kopf = h('div.reiter'), leib = h('div.reiter-leib');
  const zeige = (i) => {
    [...kopf.children].forEach((b, j) => b.classList.toggle('an', i === j));
    const s = seiten[namen[i]]; leib.replaceChildren(typeof s === 'function' ? s() : s);
    if (beiWechsel) beiWechsel(i);
  };
  namen.forEach((n, i) => kopf.append(h('button', { onclick: () => zeige(i) }, n)));
  zeige(Math.min(start, namen.length - 1));
  return h('div', kopf, leib);
}

// Vollbild-Lupe zum Schieben und Zoomen (Finger, Mausrad)
export function lupe(url, titel = '') {
  const bild = h('img', { src: url, draggable: false });
  const el = h('div.lupe', bild, h('div.lupe-titel', titel), h('button.lupe-zu', { onclick: () => el.remove() }, '✕'));
  let s = 1, x = 0, y = 0, min = 1; const finger = new Map();
  const setze = () => {
    const W = el.clientWidth, H = el.clientHeight, w = bild.naturalWidth * s, hh = bild.naturalHeight * s;
    x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x)); y = hh <= H ? (H - hh) / 2 : Math.min(0, Math.max(H - hh, y));
    bild.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  };
  const zoom = (f, cx, cy) => { const n = Math.min(min * 8, Math.max(min, s * f)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; setze(); };
  bild.onload = () => { min = Math.min(el.clientWidth / bild.naturalWidth, el.clientHeight / bild.naturalHeight); s = min * 1.6; x = (el.clientWidth - bild.naturalWidth * s) / 2; y = (el.clientHeight - bild.naturalHeight * s) / 2; setze(); };
  el.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; el.setPointerCapture(e.pointerId); finger.set(e.pointerId, [e.clientX, e.clientY]); });
  el.addEventListener('pointermove', (e) => {
    const alt = finger.get(e.pointerId); if (!alt) return;
    const andere = [...finger.entries()].find(([k]) => k !== e.pointerId)?.[1];
    if (andere) zoom(Math.hypot(e.clientX - andere[0], e.clientY - andere[1]) / Math.max(1, Math.hypot(alt[0] - andere[0], alt[1] - andere[1])), andere[0], andere[1]);
    else { x += e.clientX - alt[0]; y += e.clientY - alt[1]; setze(); }
    finger.set(e.pointerId, [e.clientX, e.clientY]);
  });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, (e) => finger.delete(e.pointerId));
  el.addEventListener('wheel', (e) => zoom(e.deltaY < 0 ? 1.15 : 0.87, e.clientX, e.clientY), { passive: true });
  document.body.append(el);
  return el;
}

export const uhr = (sek) => `${Math.floor(sek / 60)}:${String(Math.floor(sek % 60)).padStart(2, '0')}`;

// Zeichnet eine Nahansicht in ein Element und hält sie aktuell. Handy und TV benutzen dieselbe Funktion.
// Rückgabe: { neu(api), ende() }
export function nahansicht(def, el, api) {
  let regler = null, schluessel = '';
  const key = (a) => JSON.stringify([a.z, a.hand, a.inventar, a.nummer, a.anzahl]);
  const bauen = (a) => {
    el.replaceChildren(); schluessel = key(a);
    if (def.aufbau) regler = def.aufbau(el, a) || null;
    else {
      if (def.bild) { const u = a.basis + wert(def.bild, a); el.append(h('img.nahbild', { src: u, onclick: () => a.lupe(u, def.titel) })); }
      if (def.text) el.append(text(wert(def.text, a)));
    }
    const b = def.blick && wert(def.blick, a);
    const satz = b && b[a.figurId];
    if (satz && !a.tv) el.append(h('div.blick', h('b', a.figurName + ':'), ' ', satz));
  };
  bauen(api);
  return {
    neu(a) { if (regler?.neu) regler.neu(a); else if (key(a) !== schluessel) { regler?.ende?.(); bauen(a); } },
    ende() { regler?.ende?.(); el.replaceChildren(); },
  };
}
export const wert = (v, a) => (typeof v === 'function' ? v(a.z, a) : v);

// Passt ein Element mit fester Entwurfsbreite in eine Hülle ein
export function einpassen(huelle, blatt, faktor) {
  const f = () => { const k = faktor(blatt); blatt.style.transform = `scale(${k})`; huelle.style.width = blatt.offsetWidth * k + 'px'; huelle.style.height = blatt.offsetHeight * k + 'px'; };
  const o = new ResizeObserver(f); o.observe(blatt); f();
  addEventListener('resize', f);
  return () => { o.disconnect(); removeEventListener('resize', f); };
}
