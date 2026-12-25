// Nahansichten von Raum 1. SPOILER über daten.js. Läuft auf Handy und Fernseher.
import { h, text, walzen, tabs, ziehbar, punkt, wackeln } from '../../../engine/ui.js';
import { portraet } from '../portraets.js';
import * as D from './daten.js';

const zettel = (titel, zeilen, dreh = -.6) => h('div.papier.hand', { style: { transform: `rotate(${dreh}deg)`, margin: '8px 2px 14px' } }, titel ? h('b', titel) : null, h('ul', { style: { margin: '4px 0 0', paddingLeft: '20px' } }, zeilen.map((z) => h('li', { style: { marginBottom: '7px' } }, z))));
const nurHalb = (api) => (api.anzahl > 1 ? text('*Der andere Teil liegt auf einem anderen Handy.*', 'leise') : null);
const punktFarbe = (f, g = 14) => h('span', { style: { display: 'inline-block', width: g + 'px', height: g + 'px', borderRadius: '3px', background: f, verticalAlign: '-2px', boxShadow: '0 0 0 1px #0006' } });
const balken = (k, farbe = 'var(--tuerkis)', b = 9, hoch = 34) => h('div', { style: { display: 'flex', alignItems: 'flex-end', gap: '2px', height: hoch + 'px' } }, k.map((v) => h('i', { style: { width: b + 'px', height: 2 + v / 8 * (hoch - 2) + 'px', background: farbe, borderRadius: '1px' } })));
const pruefen = (api, name, daten, el) => async () => { const e = await api.tu(name, daten?.()); if (e && !e.ok) wackeln(el); };

// ---- Steckfeld ----
export const steckfeld = {
  titel: 'Steckfeld',
  aufbau(el, api) {
    const X = [46, 126, 206, 286], YO = 62, YU = 208;
    const feld = h('div', { style: { position: 'relative', width: '332px', height: '270px', borderRadius: '8px', border: '2px solid #3a3350', background: 'linear-gradient(#2a2838,#191722)', margin: '0 auto 10px' } });
    const wahl = h('div.reihe', { style: { marginBottom: '10px', gap: '7px' } }), unten = h('div');
    el.append(feld, wahl, unten);
    for (const i of api.teile(2)) el.append(zettel(i ? 'Toms Merkzettel, untere Hälfte' : 'Toms Merkzettel, obere Hälfte', D.STECKZETTEL[i], i ? .7 : -.7));
    if (api.anzahl > 1) el.append(nurHalb(api));
    let a = api;
    const zeichne = () => {
      const s = a.z.steck; let bahn = '';
      for (const [f, [q, z]] of Object.entries(s)) {
        const p = q != null && [X[q], YO], r = z != null && [X[z], YU], c = D.FARBEN[f];
        if (p && r) bahn += `<path d="M${p} C${p[0]} ${YO + 95} ${r[0]} ${YU - 60} ${r}" stroke="#000" stroke-width="10" opacity=".4" fill="none"/><path d="M${p} C${p[0]} ${YO + 95} ${r[0]} ${YU - 60} ${r}" stroke="${c}" stroke-width="6.500" fill="none" stroke-linecap="round"/>`;
        else if (p) bahn += `<path d="M${p}q6 40-8 62" stroke="${c}" stroke-width="6.500" fill="none" stroke-linecap="round"/>`;
        else if (r) bahn += `<path d="M${r}q-6-34 8-56" stroke="${c}" stroke-width="6.500" fill="none" stroke-linecap="round"/>`;
        for (const o of [p, r]) if (o) bahn += `<circle cx="${o[0]}" cy="${o[1]}" r="11" fill="${c}" stroke="#0008" stroke-width="2"/>`;
      }
      const buchse = (x, y) => `<circle cx="${x}" cy="${y}" r="16" fill="#8f8c9e"/><circle cx="${x}" cy="${y}" r="9" fill="#07040e"/>`;
      const wort = (t, x, y) => { const w = t.split(' '); return w.map((v, k) => `<text x="${x}" y="${y + k * 14 - (w.length - 1) * 7}" text-anchor="middle" font-size="12.500" font-weight="600" fill="#f4ecff">${v}</text>`).join(''); };
      feld.innerHTML = `<svg viewBox="0 0 332 270" width="328" height="266" font-family="NH Chakra">${X.map((x, i) => buchse(x, YO) + buchse(x, YU) + wort(D.QUELLEN[i], x, 28) + wort(D.ZIELE[i], x, 246)).join('')}${bahn}</svg>`;
      if (!a.istGeloest('steckfeld')) X.forEach((x, i) => [[YO, 'q'], [YU, 'z']].forEach(([y, reihe]) => feld.append(h('button', { ariaLabel: (reihe === 'q' ? D.QUELLEN : D.ZIELE)[i], style: { position: 'absolute', left: x - 34 + 'px', top: y - 34 + 'px', width: '68px', height: '68px', background: 'none', border: 0 }, onclick: () => { if (a.lokal.farbe) a.tu('stecken', { farbe: a.lokal.farbe, reihe, i }); else a.sage('Zuerst ein Kabel wählen.'); } }))));
      const fertig = a.istGeloest('steckfeld');
      wahl.replaceChildren(...(fertig ? [] : Object.entries(D.FARBEN).map(([f, c]) => h('button', { onclick: () => { a.lokal.farbe = f; zeichne(); }, style: { border: a.lokal.farbe === f ? '3px solid #fff' : '3px solid transparent', borderRadius: '8px', background: c, color: '#0b0714', font: '600 16px var(--ui)', padding: '9px 12px', width: '76px' } }, D.FARBNAME[f]))));
      unten.replaceChildren(fertig ? text('Alle Lämpchen leuchten grün. Das Studio läuft wieder.') : h('div', text('Farbe wählen, dann eine Buchse antippen.', 'leise'), h('div.reihe', { style: { margin: '10px 0' } }, h('button.knopf', { onclick: pruefen(a, 'einschalten', null, feld) }, 'Einschalten'))));
    };
    zeichne();
    return { neu(n) { a = n; a.lokal.farbe ??= api.lokal.farbe; zeichne(); } };
  },
  blick: { haas: 'Reihenfolge der unteren Reihe von links: Kanal 1, Kanal 2, Verstärker, Oszillograf. Sagt mir, wenn ich zu schnell rede.', bellini: 'Wer zieht vor dem Heimgehen vier Kabel heraus? Jemand, der nicht gleich gehört werden wollte.' },
};

// ---- Kassettendeck: Schnitte suchen, danach Herkunft ----
const HOCH = 128, PX = 15;
function bandAnsicht(el, api) {
  let a = api, pos = api.lokal.pos ?? 5, rest = pos;
  const spuren = api.teile(2), marken = () => a.z.schnitte;
  const zahl = h('div.schirm.bernstein', { style: { padding: '2px 14px', fontSize: '30px', borderWidth: '4px', borderRadius: '8px' } });
  const flaechen = spuren.map((s) => ({ c: h('canvas', { width: 664, height: HOCH * 2, style: { width: '332px', height: HOCH + 'px', display: 'block', borderRadius: '6px', touchAction: 'none' } }), w: D.brummen(s), v: D.stimme(s) }));
  const knopf = h('button.knopf', { onclick: () => a.tu('marke', { t: Math.round(pos) }) }), liste = h('div.reihe', { style: { gap: '6px', minHeight: '40px', margin: '8px 0' } });
  const zerlegen = h('button.knopf.dunkel', { onclick: pruefen(api, 'zerlegen', null, liste) }, 'Band an den Marken trennen');
  const ganz = h('canvas', { width: 664, height: 36, style: { width: '332px', height: '18px', display: 'block', marginTop: '6px', borderRadius: '4px' } });
  const male = () => {
    api.lokal.pos = pos;
    for (const { c, w, v } of flaechen) {
      const g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#04140e'; g.fillRect(0, 0, 332, HOCH);
      g.strokeStyle = '#3cff8f22'; g.lineWidth = 1; g.beginPath();
      for (let t = Math.ceil((pos - 12) / 5) * 5; t < pos + 12; t += 5) { const x = 166 + (t - pos) * PX; g.moveTo(x, 0); g.lineTo(x, HOCH); if (t >= 0 && t <= D.LAENGE) { g.fillStyle = '#3cff8f99'; g.font = '15px "NH Schirm"'; g.fillText(String(t).padStart(3, '0'), x + 3, HOCH - 4); } }
      g.moveTo(0, HOCH / 2); g.lineTo(332, HOCH / 2); g.stroke();
      for (const m of marken()) { const x = 166 + (m - pos) * PX; if (x > -4 && x < 336) { g.fillStyle = '#ffb13b'; g.fillRect(x - 1, 0, 2, HOCH); } }
      g.strokeStyle = '#6dffa8'; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath(); let an = false;
      for (let x = 0; x <= 332; x += .5) { const t = pos + (x - 166) / PX; if (t < 0 || t > D.LAENGE) { an = false; continue; } const y = HOCH / 2 - 5 - (w(t) * 32 + v(t) * 26); if (an) g.lineTo(x, y); else g.moveTo(x, y); an = true; }
      g.stroke(); g.fillStyle = '#ff2e88'; g.fillRect(165.5, 0, 1.5, HOCH);
    }
    const g = ganz.getContext('2d'); g.fillStyle = '#170c2b'; g.fillRect(0, 0, 664, 36); g.fillStyle = '#ffb13b'; for (const m of marken()) g.fillRect(m / D.LAENGE * 664 - 1, 0, 4, 36); g.fillStyle = '#ff2e88'; g.fillRect(pos / D.LAENGE * 664 - 1, 0, 3, 36);
    const n = Math.round(pos), da = marken().includes(n);
    zahl.textContent = String(n).padStart(3, '0'); knopf.textContent = da ? 'Marke entfernen' : 'Marke setzen';
  };
  const gehe = (p) => { pos = rest = Math.max(0, Math.min(D.LAENGE, p)); male(); };
  let start = 0;
  for (const { c } of flaechen) ziehbar(c, c, (e) => { if (e.art === 'start') start = pos; pos = Math.max(0, Math.min(D.LAENGE, start - e.dx / PX)); if (e.art === 'ende') pos = Math.round(pos); male(); });
  ganz.style.touchAction = 'none'; ganz.addEventListener('pointerdown', (e) => gehe(Math.round(punkt(e, ganz).x / 332 * D.LAENGE)));
  const pf = (t, d) => h('button.knopf.dunkel', { style: { padding: '10px 11px' }, onclick: () => gehe(Math.round(pos) + d) }, t);
  const listeNeu = () => { liste.replaceChildren(...marken().map((m) => h('button.klein', { onclick: () => gehe(m) }, String(m).padStart(3, '0'))), marken().length ? '' : h('span.leise', 'Noch keine Marken.')); zerlegen.disabled = !marken().length; };
  el.append(...flaechen.map((f, i) => h('div', { style: { marginBottom: '6px' } }, h('b', { style: { fontSize: '14px', color: 'var(--tuerkis)' } }, spuren[i] ? 'Rechte Spur' : 'Linke Spur'), f.c)), ganz,
    h('div.reihe', { style: { margin: '10px 0', gap: '7px', flexWrap: 'nowrap' } }, pf('−10', -10), pf('−1', -1), zahl, pf('+1', 1), pf('+10', 10)), h('div.reihe', knopf), liste, h('div.reihe', zerlegen),
    zettel('Technikhandbuch, Seite 12', ['Jede Aufnahme trägt leise das Brummen aus der Steckdose: eine gleichmäßige Welle.', 'Wird Band geschnitten, macht die Welle an dieser Stelle einen Sprung.', 'Ein Schnitt geht durch das ganze Band, also durch beide Spuren an derselben Stelle.', 'Springt nur eine Spur, war bloß der Tonkopf schmutzig.'], .4), nurHalb(api) || '');
  male(); listeNeu(); document.fonts?.ready.then(male);
  return { neu(n) { a = n; male(); listeNeu(); } };
}
function herkunftAnsicht(el, api) {
  let a = api;
  const box = h('div'), fertig = api.istGeloest('herkunft');
  const zeichne = () => {
    const z = a.z.herkunft;
    box.replaceChildren(...D.STUECKE.map((s, i) => {
      const v = D.INTERVIEWS.find((x) => x.nr === z[i]), auf = api.lokal.auf === i;
      return h('div', { style: { border: '1px solid ' + (auf ? 'var(--akzent-hell)' : 'var(--akzent-dunkel)'), borderRadius: '6px', background: 'var(--flaeche)', padding: '9px 10px', marginBottom: '8px' } },
        h('div', { onclick: () => { if (fertig) return; api.lokal.auf = auf ? null : i; zeichne(); }, style: { display: 'flex', gap: '10px', alignItems: 'center' } }, h('div', { style: { flex: 1 } }, h('b', { style: { fontSize: '18px' } }, `${i + 1}. „${s.text}“`), h('div', { style: { color: v ? 'var(--bernstein)' : 'var(--tuerkis)', fontSize: '16px' } }, v ? `aus: ${v.titel}` : 'Herkunft wählen')), balken(s.klang)),
        auf ? h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '9px' } }, D.INTERVIEWS.map((x) => h('button.klein', { style: { borderRadius: '6px', textAlign: 'left', color: x.nr === z[i] ? 'var(--bernstein)' : '' }, onclick: () => { api.lokal.auf = null; a.tu('herkunft', { i, nr: x.nr }); zeichne(); } }, x.titel))) : null);
    }));
  };
  el.append(text(fertig ? 'Sechs Sätze aus sechs Gesprächen. Vicky hat diese Forderung nie gesprochen.' : 'Sechs Stücke. Aus welchen Interviews stammen sie? Die Balken zeigen das **Hintergrundgeräusch**.'), h('div', { style: { height: '8px' } }), box);
  if (!fertig) el.append(h('div.reihe', { style: { margin: '10px 0' } }, h('button.knopf', { onclick: pruefen(api, 'vergleichen', null, box) }, 'Vergleichen')));
  zeichne();
  return { neu(n) { a = n; zeichne(); } };
}
export const deck = {
  titel: 'Kassettendeck',
  aufbau(el, api) {
    const art = (a) => (!a.z.strom ? 0 : !a.z.zerlegt ? 1 : a.istGeloest('herkunft') ? 3 : 2);
    let stand = art(api), r;
    const bau = (a) => {
      el.replaceChildren();
      if (stand === 0) { el.append(brief(), text('Das Deck bleibt stumm. Am Steckfeld im Geräteschrank hat jemand alle Kabel gezogen.')); r = null; }
      else r = stand === 1 ? bandAnsicht(el, a) : herkunftAnsicht(el, a);
    };
    bau(api);
    return { neu(a) { if (art(a) !== stand) { stand = art(a); bau(a); } else r?.neu(a); } };
  },
};
const brief = () => h('div.papier', { style: { marginBottom: '14px' } }, h('div', { style: { display: 'flex', justifyContent: 'space-between', font: '400 14px var(--maschine)' } }, h('span', 'Hr. Harry Brunner', h('br'), 'Studio Violett', h('br'), 'Wien'), h('span', { style: { border: '2px solid #6b1244', color: '#6b1244', padding: '4px 7px', transform: 'rotate(5deg)' } }, '1010 WIEN 14.11.86')), h('div', { style: { margin: '14px 0 0', font: '400 28px/1.1 var(--hand)' } }, 'Abspielen. Allein.'));
export const kuvert = {
  titel: 'Kuvert', aufbau(el) { el.append(brief(), text('Kein Absender. Drinnen lag nur die Kassette. Sie steckt schon im Deck.')); },
  blick: { novak: 'Aufgegeben am Tag nach dem Verschwinden, im ersten Bezirk. Da hat es jemand nicht eilig gehabt.', bellini: 'Erpresser schreiben sonst mehr. Vor allem, was sie alles tun werden.' },
};

// ---- Interviews ----
export const interviews = {
  titel: 'Interviewbänder',
  aufbau(el, api) {
    const da = api.teile(D.INTERVIEWS.length).map((i) => D.INTERVIEWS[i]), i = Math.min(api.lokal.i || 0, da.length - 1);
    const blatt = h('div'), kopf = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '6px', marginBottom: '12px' } });
    const zeige = (k) => {
      api.lokal.i = k; const v = da[k];
      [...kopf.children].forEach((b, j) => { b.style.background = j === k ? 'var(--akzent)' : ''; b.style.color = j === k ? '#fff' : ''; });
      blatt.replaceChildren(h('div.papier.maschine', h('div', { style: { display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #6b1244', paddingBottom: '5px', marginBottom: '9px' } }, h('b', v.titel), h('b', `Band ${v.nr}`)), h('i', v.kopf), h('p', { style: { marginBottom: 0 } }, `„${v.text}“`)));
    };
    da.forEach((v, k) => kopf.append(h('button.klein', { style: { borderRadius: '6px', padding: '9px 4px', fontSize: '13px', lineHeight: 1.1 }, onclick: () => zeige(k) }, v.titel)));
    el.append(kopf, blatt, text(api.anzahl > 1 ? '*Abschriften alter Gespräche. Die übrigen Bänder hat ein anderes Handy.*' : '*Abschriften alter Gespräche mit Vicky.*', 'leise'));
    zeige(i);
    return { neu() {} };
  },
  blick: { lang: 'Beim Radio sagt man: Den Raum hört man immer mit.' },
};
export const tafel = {
  titel: 'Geräuschtafel',
  aufbau(el) {
    el.append(h('div.papier', h('h4', 'So klingt ein Ort'), h('div', { style: { fontSize: '14px', marginBottom: '8px' } }, 'links tiefe, rechts hohe Töne'), Object.entries(D.GERAEUSCHE).map(([n, k]) => h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', padding: '7px 0', borderBottom: '1px solid #5b3f7a33' } }, h('b', n), balken(k, '#6b2fd6', 15, 44)))));
  },
};

// ---- Mischpult ----
export const notenblatt = {
  titel: 'Notenblatt', aufbau(el, api) {
    for (const i of api.teile(2)) el.append(zettel(i ? '„Neonherz“, Mischung, Seite 2' : '„Neonherz“, Mischung, Seite 1', D.MIXZETTEL[i], i ? .6 : -.6));
    el.append(text('Eine schmale, schräge Handschrift. Nicht die von Vicky.', 'leise')); if (api.anzahl > 1) el.append(nurHalb(api));
  },
  blick: { lang: 'Seltsam. Auf der Platte steht nur Harry Brunner als Autor, und der schreibt in Blockbuchstaben.' },
};
export const pult = {
  titel: 'Mischpult',
  aufbau(el, api) {
    if (!api.z.strom) { el.append(text('Zweiunddreißig Kanäle, alle tot. Zuerst braucht das Studio wieder Signal.')); return; }
    let a = api, zieht = null; const wert = [...api.z.mix], fertig = api.z.gemischt;
    const vu = h('div'), reihe = h('div', { style: { display: 'flex', gap: '4px', marginTop: '12px' } });
    const zeiger = () => {
      const s = wert.reduce((x, y) => x + y, 0), w = Math.max(-52, Math.min(40, (s - D.SUMME) * 2.6 + 14)), r = w * Math.PI / 180, genau = s === D.SUMME;
      const strich = (i) => { const q = ((i - D.SUMME) * 2.6 + 14) * Math.PI / 180; return `<path d="M${166 + Math.sin(q) * 108} ${140 - Math.cos(q) * 108}L${166 + Math.sin(q) * (i === D.SUMME ? 122 : 114)} ${140 - Math.cos(q) * (i === D.SUMME ? 122 : 114)}" stroke="${i > D.SUMME ? '#c0182c' : '#2a1a10'}" stroke-width="${i === D.SUMME ? 3.5 : 1.5}"/>`; };
      vu.innerHTML = `<svg viewBox="0 0 332 134" width="332"><rect width="332" height="134" rx="9" fill="#ffd38a"/><rect y="0" width="332" height="134" rx="9" fill="none" stroke="#14101c" stroke-width="8"/>${Array.from({ length: 34 }, (_, i) => strich(i + 11)).join('')}<text x="${166 + Math.sin(.244) * 131}" y="${140 - Math.cos(.244) * 127 + 6}" font-size="17" font-weight="700" text-anchor="middle" fill="#2a1a10" font-family="NH Chakra">0</text><text x="60" y="44" font-size="13" fill="#2a1a10" font-family="NH Chakra">leise</text><text x="262" y="44" font-size="13" fill="#c0182c" font-family="NH Chakra">zu laut</text><path d="M166 146L${166 + Math.sin(r) * 112} ${140 - Math.cos(r) * 112}" stroke="#14101c" stroke-width="2.500"/><text x="22" y="116" font-size="14" font-weight="600" fill="#2a1a10" font-family="NH Chakra">SUMME</text><circle cx="306" cy="110" r="8" fill="${genau ? '#1fae5c' : s > D.SUMME ? '#e0182c' : '#7a5a30'}"/></svg>`;
    };
    const regler = D.KANAELE.map((n, i) => {
      const H = 210, bahn = h('div', { style: { position: 'relative', height: H + 'px', width: '100%', borderRadius: '6px', background: 'linear-gradient(90deg,#1d1a2a 46%,#05030a 46% 54%,#1d1a2a 54%)', border: '1px solid #3a3350' } });
      for (let k = 0; k <= 10; k++) bahn.append(h('span', { style: { position: 'absolute', left: '2px', top: 14 + (10 - k) * 18.2 - 7 + 'px', font: '400 13px/14px var(--schirm)', color: '#a99cc6' } }, k));
      const griff = h('div', { style: { position: 'absolute', left: '26%', right: '4%', height: '26px', borderRadius: '4px', background: 'linear-gradient(#f4ecff,#a79dbd 45%,#ff2e88 46% 54%,#a79dbd 55%,#d9cfe8)', boxShadow: '0 3px 6px #000a', pointerEvents: 'none' } });
      const zahl = h('div.schirm.bernstein', { style: { padding: '0', textAlign: 'center', fontSize: '24px', borderWidth: '3px', borderRadius: '6px', marginTop: '5px' } });
      const setze = () => { griff.style.top = 14 + (10 - wert[i]) * 18.2 - 13 + 'px'; zahl.textContent = wert[i]; };
      bahn.append(griff); setze();
      if (!fertig) ziehbar(bahn, bahn, (e) => { zieht = i; const v = Math.max(0, Math.min(10, Math.round(10 - (e.y - 14) / 18.2))); if (v !== wert[i]) { wert[i] = v; setze(); zeiger(); } if (e.art === 'ende') { zieht = null; a.tu('regler', { i, v: wert[i] }); } });
      reihe.append(h('div', { style: { flex: '1 1 0', minWidth: 0 } }, bahn, zahl, h('div', { style: { font: '600 10.500px/1.15 var(--ui)', textAlign: 'center', marginTop: '4px', hyphens: 'manual' } }, n.replace('zeug', '\u00adzeug').replace('sizer', '\u00adsizer'))));
      return setze;
    });
    zeiger();
    el.append(vu, reihe, fertig ? text('Die Mischung sitzt. Im Speicher des Pults lag noch die Nacht auf Freitag, die Bandmaschine hat sie ausgedruckt.', 'leise') : h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf', { onclick: pruefen(api, 'mischen', null, vu) }, 'Mischung abspielen')));
    return { neu(n) { if (n.z.gemischt !== api.z.gemischt) { api = n; el.replaceChildren(); pult.aufbau(el, n); a = n; return; } a = n; n.z.mix.forEach((v, i) => { if (i !== zieht && v !== wert[i]) { wert[i] = v; regler[i](); } }); zeiger(); } };
  },
  blick: { haas: 'Der Zeiger springt mit jedem Strich genau einen Teilstrich weiter. Praktisch.' },
};

// ---- Pegelstreifen und Grundriss ----
const SCHILD = { gesang: 'Gesang|(Mikro)', garderobe: 'Garde-|robe', verstaerker: 'Gitarren-|verstär-|ker', pult: 'Misch-|pult', hintertuer: 'Hinter-|tür', archiv: 'Archiv-|tür', schlagzeug: 'Schlag-|zeug', kuehlschrank: 'Kühl-|schrank', synth: 'Synthe-|sizer' };
export const schritte = {
  titel: 'Nacht auf Freitag',
  aufbau(el, api) {
    let a = api; const fertig = () => a.istGeloest('schritte');
    const G = 40, plan = h('div'), chips = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '6px', margin: '10px 0' } }), knopf = h('div.reihe');
    const zeichne = () => {
      const w = a.z.weg, jetzt = api.lokal.zeit ?? 0;
      const ort = (id) => D.PUNKTE[id];
      let s = `<rect width="332" height="256" rx="6" fill="#efeae0"/>`;
      for (let x = 0; x <= 8; x++) s += `<path d="M${6 + x * G} 8V248" stroke="#b9b0c8"/>`; for (let y = 0; y <= 6; y++) s += `<path d="M6 ${8 + y * G}H326" stroke="#b9b0c8"/>`;
      s += '<rect x="6" y="8" width="320" height="240" fill="none" stroke="#241a33" stroke-width="4"/>';
      D.MIKROS.forEach(([x, y], i) => { s += `<circle cx="${26 + x * G}" cy="${28 + y * G}" r="14" fill="#c0143c"/><text x="${26 + x * G}" y="${34 + y * G}" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">${i + 1}</text>`; });
      for (const [id, [n, x, y]] of Object.entries(D.PUNKTE)) {
        const nr = w.map((q, i) => (q === id ? i + 1 : 0)).filter(Boolean), z = (SCHILD[id] || n).split('|');
        s += `<rect x="${7.5 + x * G}" y="${9.5 + y * G}" width="37" height="37" rx="4" fill="${nr.length ? '#ffb13b' : '#d8cdf0'}" stroke="#6b2fd6" stroke-width="${w[jetzt] === id ? 3 : 1}"/>` + z.map((t, k) => `<text x="${26 + x * G}" y="${31 + y * G + (k - (z.length - 1) / 2) * 10}" text-anchor="middle" font-size="${Math.min(9.5, 62 / Math.max(...z.map((q) => q.length)))}" font-weight="600" fill="#241a33">${t}</text>`).join('') + (nr.length ? `<circle cx="${42 + x * G}" cy="${12 + y * G}" r="8" fill="#0b0714"/><text x="${42 + x * G}" y="${16 + y * G}" text-anchor="middle" font-size="11" font-weight="700" fill="#ffb13b">${nr.join('')}</text>` : '');
      }
      plan.innerHTML = `<svg viewBox="0 0 332 256" width="332" font-family="NH Chakra" style="display:block">${s}</svg>`;
      chips.replaceChildren(...D.ZEITEN.map((t, i) => h('button.klein', { style: { borderRadius: '6px', padding: '7px 4px', lineHeight: 1.15, background: i === jetzt && !fertig() ? 'var(--akzent)' : '', color: i === jetzt && !fertig() ? '#fff' : '' }, onclick: () => { api.lokal.zeit = i; zeichne(); } }, h('b', `${i + 1}. um ${t}`), h('br'), w[i] ? D.PUNKTE[w[i]][0] : '?')));
      knopf.replaceChildren(...(fertig() ? [text('Eine Person. Sechs Stationen. Kein Stolpern, keine Eile.')] : [h('button.knopf', { onclick: pruefen(a, 'wegPruefen', null, plan) }, 'Weg prüfen')]));
    };
    plan.addEventListener('click', (e) => {
      if (fertig() || a.tv) return; const p = punkt(e, plan), x = Math.floor((p.x - 6) / G), y = Math.floor((p.y - 8) / G);
      const id = Object.keys(D.PUNKTE).find((k) => D.PUNKTE[k][1] === x && D.PUNKTE[k][2] === y); if (!id) return;
      const i = api.lokal.zeit ?? 0; a.tu('weg', { i, id }); if (i < 5) api.lokal.zeit = i + 1;
    });
    const streifen = () => h('div', api.teile(5).map((m) => h('div.papier', { style: { padding: '8px 10px', marginBottom: '7px' } }, h('div', { style: { display: 'flex', gap: '8px', alignItems: 'flex-end' } }, h('b', { style: { width: '30px', height: '30px', borderRadius: '50%', background: '#c0143c', color: '#fff', textAlign: 'center', lineHeight: '31px', flex: 'none', alignSelf: 'center' } }, m + 1),
      D.WEG.map((w, i) => h('div', { style: { flex: i === 3 ? 2.1 : 1, textAlign: 'center', font: '400 15px/1 var(--schirm)' } }, h('div', { style: { height: '62px', borderBottom: '2px solid #241a33', background: `repeating-linear-gradient(transparent 0 9.300px,#241a3322 9.300px 10.300px)`, display: 'flex', alignItems: 'flex-end' } }, h('i', { style: { width: '100%', margin: '0 2px', height: D.pegel(w, m) * 10.3 + 'px', background: 'repeating-linear-gradient(90deg,#6b2fd6 0 2px,#8f5cf0 2px 4px)' } })), h('b', { style: { fontSize: '19px' } }, D.pegel(w, m)), h('div', D.ZEITEN[i])))))),
      text(api.anzahl > 1 ? '*Fünf Mikrofone, fünf Streifen. Die übrigen hat ein anderes Handy.*' : '*Fünf Mikrofone, fünf Streifen.*', 'leise'));
    const regel = zettel('Raummikrofone', ['Direkt am Mikrofon zeigt der Pegel 6 Striche.', 'Jedes Feld Abstand kostet einen Strich. Gezählt wird waagrecht und senkrecht, nie schräg.', 'Schritte einer zweiten Person würden einen zweiten Ausschlag daneben zeichnen.'], .4);
    zeichne();
    el.append(tabs({ Streifen: () => h('div', streifen(), regel), Grundriss: () => h('div', text('Zeit wählen, dann den Ort antippen.', 'leise'), h('div', { style: { height: '6px' } }), plan, chips, knopf) }, api.lokal.tab || 0, (i) => { api.lokal.tab = i; }));
    return { neu(n) { a = n; zeichne(); } };
  },
  blick: { novak: 'Bei einer Entführung sind immer mindestens zwei im Raum.' },
};

// ---- Foto, Tür ----
const bildchen = (id) => portraet(id).replace('<svg', '<svg style="width:100%;height:100%;display:block;filter:saturate(.75) sepia(.25)"');
export const polaroid = (b = 250) => h('div', { style: { width: b + 'px', background: '#f2ede2', padding: b * .05 + 'px', paddingBottom: b * .2 + 'px', margin: '6px auto 16px', transform: 'rotate(-2.500deg)', boxShadow: '0 10px 26px #000c', position: 'relative' } }, h('div', { style: { display: 'flex', height: b * .68 + 'px', overflow: 'hidden', background: '#1a0f30' } }, h('div', { style: { flex: 1, overflow: 'hidden' }, html: bildchen('vicky') }), h('div', { style: { flex: 1, overflow: 'hidden' }, html: bildchen('jonas') })), h('div', { style: { position: 'absolute', left: 0, right: 0, bottom: b * .045 + 'px', textAlign: 'center', color: '#2a2f7a', font: `400 ${b * .11}px/1 var(--hand)` } }, 'Vicky & Jonas, 1982'));
export const foto = {
  titel: 'Foto aus dem Verstärker',
  aufbau(el) { el.append(polaroid(), zettel('', [], 0), text('Mit Klebeband darauf befestigt: ein flacher Schlüssel.', 'leise')); el.children[1].replaceChildren(h('div', { style: { fontSize: '30px' } }, '„Für V. Unser Lied. J.“'), h('div', { style: { marginTop: '14px', color: '#b0125a' } }, 'Darunter, in frischer Tinte: „Wer mir genau zugehört hat, kennt die Bänder und ihre Reihenfolge. V.“')); },
  blick: { lang: 'Jonas Falk! Songschreiber, starb 1983 bei einem Studiobrand. Von ihm hat Vicky nie öffentlich gesprochen.', bellini: 'Alte Tinte und neue Tinte. Jemand wollte, dass wir das heute finden.' },
};
export const tuer = {
  titel: 'Archivtür',
  aufbau(el, api) {
    if (api.z.archiv) { el.append(text('Die Tür steht offen.')); return; }
    const w = walzen({ stellen: 6, start: api.lokal.w, beiAenderung: (_, i) => { api.lokal.w = i; } });
    w.style.gap = '3px'; for (const c of w.children) c.style.width = '52px';
    let a = api;
    el.append(text('Eine Stahltür mit Schlüsselloch und einem Zahlenschloss aus sechs Walzen. Auf dem Schild: „Bandarchiv. Zutritt nur für Personal.“'), h('div', { style: { height: '10px' } }), w, h('div.reihe', { style: { marginTop: '14px' } }, h('button.knopf', { onclick: async () => { if (!(await a.tu('tuer', { code: w.wert }))?.ok) w.wackeln(); } }, 'Aufsperren')));
    return { neu(n) { a = n; if (n.z.archiv) { el.replaceChildren(text('Die Tür steht offen.')); } } };
  },
};

// ---- Bandarchiv ----
export const buch = {
  titel: 'Studiobuch, Studio Nord',
  aufbau(el, api) {
    let a = api; const woche = h('div');
    const wechsel = (d, feld, werte) => () => { if (a.z.karton) return; const alt = a.z.tafel[d][feld]; const n = alt == null ? 0 : alt + 1 >= werte.length ? null : alt + 1; a.tu('tafel', { d, feld, v: n }); };
    const zeichne = () => woche.replaceChildren(h('div.papier', { style: { padding: '12px 8px' } }, h('h4', '7. bis 11. März 1983'), h('table', { style: { fontSize: '15px' } }, h('tr', ['Tag', 'Kunde', 'Band', 'Etikett'].map((t) => h('th', t))), D.TAGE.map((t, d) => {
      const z = a.z.tafel[d], zelle = (feld, werte, inhalt) => h('td', { onclick: wechsel(d, feld, werte), style: { background: '#fff8', border: '1px solid #7a5a3355', padding: '10px 5px', cursor: 'pointer', color: inhalt ? '#2a2f7a' : '#7a6a5a' } }, inhalt || '?');
      return h('tr', h('td', { style: { padding: '10px 4px' } }, t.slice(0, 2) + '.'), zelle('k', D.KUNDEN, D.KUNDEN[z.k]), zelle('n', D.NUMMERN, D.NUMMERN[z.n]), zelle('f', Object.keys(D.ETIKETTEN), z.f != null ? h('span', punktFarbe(Object.values(D.ETIKETTEN)[z.f]), ' ', D.FARBNAME[Object.keys(D.ETIKETTEN)[z.f]]) : null));
    }))), text('Die Zeilen sind verkohlt. Tippt auf ein Feld, um eure Vermutung einzutragen. Alle sehen dieselbe Tabelle.', 'leise'));
    zeichne();
    el.append(tabs({
      Woche: woche,
      Randnotizen: () => h('div', h('div.papier', { style: { marginBottom: '10px', fontSize: '16px' } }, 'Fünf Tage, fünf Kunden. Jeder Kunde bekam ein eigenes Band, jedes Band ein anderes Etikett. Nummern: 8301 bis 8305.'), api.teile(2).map((i) => zettel(i ? 'Rechte Seiten' : 'Linke Seiten', D.BUCHNOTIZEN[i], i ? .4 : -.4)), nurHalb(api)),
      Lieder: () => h('div.papier.maschine', h('b', 'Angemeldete Titel, Jänner bis März 1983'), h('table', { style: { marginTop: '8px' } }, [['Stadt aus Glas', 'J.F.'], ['Kaugummiliebe', 'H.B.'], ['Letzte Tram', 'J.F.'], ['Regen auf Magenta', 'J.F.'], ['Sonne aus der Dose', 'H.B.'], ['Neonherz', 'J.F.']].map(([t, k]) => h('tr', h('td', `„${t}“`), h('td', h('b', k))))), h('p', { style: { marginBottom: 0 } }, 'Kürzel = Text und Musik')),
    }, api.lokal.tab || 0, (i) => { api.lokal.tab = i; }));
    return { neu(n) { a = n; zeichne(); } };
  },
  blick: { lang: 'Seht euch die Liederliste an. Und dann die Rückseite von Vickys Platte. Da steht überall derselbe Name.', novak: 'Löschwasser, Ruß, Hitze. Dieses Buch hat den Brand mitgemacht.' },
};
export const regalNord = {
  titel: 'Regal Studio Nord',
  aufbau(el, api) {
    if (api.z.karton) { el.append(text('In der Reihe klafft eine Lücke. Der Karton steht auf dem Tisch.')); return; }
    const L = api.lokal; let a = api; const box = h('div');
    const zeichne = () => box.replaceChildren(h('div.reihe', { style: { marginBottom: '10px', gap: '6px' } }, D.NUMMERN.map((n) => h('button.klein', { style: { borderRadius: '6px', background: L.n === n ? 'var(--akzent)' : '', color: L.n === n ? '#fff' : '' }, onclick: () => { L.n = n; zeichne(); } }, n))),
      h('div', { style: { display: 'flex', gap: '8px', justifyContent: 'center', marginBottom: '12px' } }, Object.entries(D.ETIKETTEN).map(([f, c]) => h('button', { ariaLabel: D.FARBNAME[f], onclick: () => { L.f = f; zeichne(); }, style: { width: '56px', height: '120px', borderRadius: '4px', border: L.f === f ? '3px solid #fff' : '3px solid #0006', background: 'linear-gradient(90deg,#241d2c,#4a4052 40%,#241d2c)', padding: '10px 6px' } }, h('span', { style: { display: 'block', height: '26px', background: c, color: f === 'weiss' || f === 'gelb' ? '#241a33' : '#fff', font: '600 13px/26px var(--ui)' } }, D.FARBNAME[f]), h('span', { style: { display: 'block', marginTop: '8px', background: '#ece4d4', color: '#241a33', font: '400 17px/24px var(--schirm)' } }, L.n || '····')))),
      h('div.reihe', h('button.knopf', { disabled: !L.n || !L.f, onclick: async () => { if ((await a.tu('ziehen', { n: L.n, f: L.f }))?.ok === false) wackeln(box); } }, 'Karton herausziehen')));
    zeichne();
    el.append(text('Das gerettete Archiv. Jede Nummer steht hier fünfmal, einmal je Etikettenfarbe. Gesucht ist der Karton von **Jonas Falks letzter Sitzung**.'), h('div', { style: { height: '12px' } }), box);
    return { neu(n) { a = n; if (n.z.karton) el.replaceChildren(text('Der Karton steht auf dem Tisch.')); } };
  },
};
export const karton = {
  titel: 'Karton 8303',
  aufbau(el, api) {
    el.append(h('div.papier.karteikarte', { style: { marginBottom: '14px' } }, h('b', 'Band 8303 · Etikett Grün'), h('br'), 'Kunde: J. Falk, Fr. 11.3.1983', h('br'), 'Geschwindigkeit: 19 cm/s', h('br'), 'Bandmaterial: ', h('b', 'Charge 4471'), h('br'), 'Ins Archiv zurück: ', h('i', 'nie')), streichholz());
    if (api.istGeloest('charge')) return;
    const L = api.lokal, wahl = h('div.reihe', { style: { marginTop: '10px' } }, D.MASTER.map((m) => h('button.knopf.dunkel', { onclick: async (e) => { const k = e.currentTarget; if ((await api.tu('charge', { k: m.k }))?.ok === false) wackeln(k); } }, 'Master ' + m.k)));
    el.append(text('Der Karton ist leer, das Band wurde später weiterverwendet. In der Regie stehen vier **Masterkartons** von 1986. Welcher Master hat dasselbe Bandmaterial?'), wahl);
  },
  blick: { haas: 'Eine Charge ist ein einziger Guss. Zwei Bänder mit derselben Nummer, drei Jahre auseinander? Das ist ein und dasselbe Band.' },
};
export const streichholz = () => h('div', { style: { display: 'flex', width: '320px', height: '150px', margin: '0 auto 16px', transform: 'rotate(1.500deg)', boxShadow: '0 8px 22px #000b' } },
  h('div', { style: { flex: 1, background: 'radial-gradient(circle at 50% 40%,#6b2fd6,#12081f 75%)', display: 'grid', placeContent: 'center', textAlign: 'center', borderBottom: '14px solid #3a2a22' } }, h('div', { style: { font: '400 44px/1 var(--schrift-neon)', color: '#19e0d0' } }, 'Galaxy'), h('div', { style: { fontSize: '13px', letterSpacing: '.12em', color: '#ff8dbd', marginTop: '6px' } }, 'SPIELHALLE')),
  h('div', { style: { flex: 1.05, background: '#ece4d4', color: '#b0125a', padding: '14px 12px', font: '400 25px/1.05 var(--hand)' } }, 'Er war hier immer der Erste. Schau auf die Liste.'));
export const master = {
  titel: 'Masterkartons 1986',
  aufbau(el, api) {
    el.append(text('Vier Mastertapes der Platte „Neonherz“, alle 38 cm/s.'), h('div', { style: { height: '8px' } }), ...api.teile(4).map((i) => { const m = D.MASTER[i]; return h('div.papier.karteikarte', { style: { marginBottom: '10px' } }, h('b', `Master ${m.k}`), h('br'), `„${m.titel}“`, h('br'), `Musik und Text: H. Brunner`, h('br'), 'Bandmaterial: ', h('b', `Charge ${m.charge}`), m.leer ? h('div', { style: { color: '#b0125a', fontWeight: 600 } }, 'Karton leer. Das Band fehlt.') : null); }));
    if (api.anzahl > 1) el.append(text('*Die übrigen Kartons sieht ein anderes Handy.*', 'leise'));
  },
};
