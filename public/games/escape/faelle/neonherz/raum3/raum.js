// SPOILER. Fall Neonherz, Raum 3: Diskothek Metropol und Finale. Lösungen in daten.js, Fernseher-Zeichnungen in buehne.js.
import { h, text, tabs, ziehbar, wackeln } from '../../../engine/ui.js';
import * as D from './daten.js';
import { videobild, suchlauf } from './video.js';
import { zeichneTanz, zeichneKanzel, zeichneBuero, zeichneSendung, karteAuftritt } from './buehne.js';
import { portraet } from '../portraets.js';

const leer = () => Array.from({ length: 4 }, () => [0, 0, 0, 0, 0, 0]);
const TAKT = ['Takt 1', 'Takt 2', 'Takt 3', 'Takt 4'];
const nurAnderer = 'Den Rest sieht ein anderes Handy. Lest euch vor, was ihr habt.';
const rest = (el, api) => { if (api.anzahl > 1) el.append(text(`*${nurAnderer}*`, 'leise')); };
const abstand = { marginTop: '12px' };

// Vier Ziffern, jede zum Weitertippen
function zeitfeld(wert, fn) {
  const max = [2, 9, 5, 9], z = [...wert.replace(':', '')].map(Number), box = h('div', { style: { display: 'flex', gap: '4px', alignItems: 'center' } });
  const malen = () => box.replaceChildren(...z.flatMap((n, i) => [i === 2 ? h('b', ':') : null, h('button', { ariaLabel: 'Ziffer ' + (i + 1), style: { width: '40px', height: '50px', font: '400 34px/1 var(--schirm)', color: 'var(--tuerkis)', background: '#07040e', border: '1px solid #4b3a78', borderRadius: '6px' }, onclick: () => { z[i] = (z[i] + 1) % (max[i] + 1); malen(); fn(`${z[0]}${z[1]}:${z[2]}${z[3]}`); } }, String(n))]).filter(Boolean));
  malen(); return box;
}
const polaroid = (k) => {
  const [l, r] = D.POLAROIDS[k].map(D.mische);
  return h('div', { style: { background: '#f3eee2', padding: '7px 7px 4px', color: 'var(--tinte)', textAlign: 'center', transform: `rotate(${{ A: -2, B: 1.5, C: 2, D: -1 }[k]}deg)`, boxShadow: '0 5px 14px #000a' } },
    h('div', { html: `<svg viewBox="0 0 140 110" style="display:block;width:100%"><rect width="140" height="110" fill="#0b0714"/><path d="M34 0 4 110H66Z" fill="${l}" opacity=".85"/><path d="M106 0 74 110H136Z" fill="${r}" opacity=".85"/><ellipse cx="35" cy="100" rx="31" ry="9" fill="${l}"/><ellipse cx="105" cy="100" rx="31" ry="9" fill="${r}"/><g fill="#0b0714"><circle cx="30" cy="74" r="6"/><path d="M22 106l4-26h9l5 26z"/><circle cx="109" cy="71" r="6"/><path d="M100 106l5-29h9l4 29z"/></g></svg>` }),
    h('div', { style: { font: '400 24px/1.1 var(--hand)' } }, `Bild ${k}: ${farbname(D.POLAROIDS[k][0])} / ${farbname(D.POLAROIDS[k][1])}`));
};
const farbname = (f) => ({ RB: 'magenta', GB: 'türkis', RGB: 'weiß', B: 'blau', RG: 'gelb', G: 'grün' }[f]);

function miniBoden(bild, pos) {
  return h('div', { style: { flex: '1' } }, h('div', { style: { font: '600 15px var(--ui)', marginBottom: '4px', color: 'var(--akzent-hell)' } }, `Lichtbild ${bild + 1}`),
    h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px', background: '#050309', padding: '4px', borderRadius: '4px' } },
      D.BILDER[bild].flatMap((z, y) => [...z].map((c, x) => h('div', { style: { aspectRatio: '1', borderRadius: '2px', background: c === '#' ? (x + y) % 2 ? 'var(--akzent)' : 'var(--tuerkis)' : '#1d1433', outline: pos && pos.x === x && pos.y === y ? '3px solid #fff' : 'none', zIndex: pos && pos.x === x && pos.y === y ? 1 : 0 } })))));
}

// ---- Nahansichten -------------------------------------------------------------------------
const nahansichten = {
  poster: { titel: 'Plakat', text: '**METROPOL**\n\nJeden Freitag Konfettiregen, *Punkt Mitternacht*, auf die Sekunde nach dem Zeitsignal im Radio.\n\nSeit 1981. Kein einziges Mal zu spät.', blick: { lang: 'Das stimmt wirklich. Nach dem Konfetti konnte man in der ganzen Stadt die Uhr stellen.' } },
  bar: { titel: 'Bar', text: 'Auf einem Schild: *„Heute geschlossen, technisches Gebrechen.“* Darunter, kleiner: *„Die Nachtwelle sendet trotzdem live, ab 0 Uhr.“*\n\nDie Aschenbecher sind leer, die Gläser poliert. Nur ein Glas steht noch da, mit einem Rest Pfirsichlikör.', blick: { bellini: 'Pfirsichlikör trinkt in Wien genau ein erwachsener Mann. Und der trägt Weiß.' } },
  pult: {
    titel: 'Lichtpult',
    aufbau(el, api) {
      const pult = h('div'), papiere = h('div');
      const malen = (a) => {
        if (a.z.show) { pult.replaceChildren(text('Die Eröffnung läuft. Die vier Lichtbilder am Boden wechseln jetzt im Takt.')); return; }
        pult.replaceChildren(text('Sechs Kanäle, vier Takte. Eine leuchtende Taste heißt: Lampe an.'),
          h('div', { style: { display: 'grid', gridTemplateColumns: '58px repeat(6,1fr)', gap: '5px', alignItems: 'center' } },
            h('span'), [1, 2, 3, 4, 5, 6].map((k) => h('b', { style: { textAlign: 'center', font: '400 24px var(--schirm)' } }, 'K' + k)),
            a.z.pult.flatMap((zeile, t) => [h('span', { style: { font: '600 14px var(--ui)' } }, TAKT[t]), ...zeile.map((an, k) => h('button', { ariaLabel: `${TAKT[t]} Kanal ${k + 1}`, onclick: () => api.tu('pultTaste', { t, k, an: an ? 0 : 1 }), style: { height: '44px', borderRadius: '6px', border: '1px solid #6b4aa0', background: an ? 'var(--bernstein)' : '#160d28', boxShadow: an ? '0 0 14px #ffb13b99' : 'none' } }))])),
          h('div.reihe', { style: abstand }, h('button.knopf', { onclick: async () => { if ((await api.tu('pultStart'))?.ok === false) wackeln(pult); } }, 'Show starten'), h('button.knopf.dunkel', { onclick: () => api.tu('pultLeeren') }, 'Alles aus')));
      };
      const teil = api.teile(2);
      if (teil.includes(0)) papiere.append(h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' } }, ['A', 'B', 'C', 'D'].map(polaroid)), text('Vier Polaroids der Eröffnungsnummer, durcheinander. *Links / rechts, vom Pult aus gesehen.*'));
      if (teil.includes(1)) papiere.append(h('div.papier.maschine', { style: { marginBottom: '12px' } }, h('b', 'STECKPLAN'), h('br'), 'K1 links Rot', h('br'), 'K2 links Grün', h('br'), 'K3 links Blau', h('br'), 'K4 rechts Rot', h('br'), 'K5 rechts Grün', h('br'), 'K6 rechts Blau'),
        h('div.papier.hand', 'Achtung! Kabel 2 und 6 vertauscht, 3 und 4 auch. Bleibt so.', h('br'), h('br'), 'Eröffnung „Neonherz“, 4 Takte:', h('br'), '– Nur Takt 1 kommt ganz ohne Rot aus.', h('br'), '– Von 2 auf 3 ändert sich links nichts.', h('br'), '– Direkt vor dem letzten Takt ist es rechts weiß.', h('br'), h('br'), 'Wir haben nur rote, grüne und blaue Lampen. Alles andere mischt die Luft. Ferdl'));
      rest(papiere, api);
      malen(api);
      el.append(tabs({ Pult: pult, Unterlagen: papiere }, api.lokal.tab || 0, (i) => { api.lokal.tab = i; }));
      const teile = String(teil);
      return { neu(a) { malen(a); if (String(a.teile(2)) !== teile) { el.replaceChildren(); return nahansichten.pult.aufbau(el, a); } } };
    },
    blick: { haas: 'Licht mischt anders als Farbe im Malkasten. Rot und Grün zusammen ergeben Gelb.' },
  },
  boden: {
    titel: 'Tanzfläche',
    aufbau(el, api) {
      const { tanz } = api.z;
      if (!api.z.show) { el.append(text('Der Boden ist dunkel. Ein Schild am Rand: *„Nachts Alarmanlage. Betreten nur auf leuchtenden Platten.“*\n\nOhne Licht kommt hier niemand zur Kanzel.')); return; }
      if (api.z.boden) { el.append(text('Der Alarm ist aus. Der Weg zur Kanzel ist frei.')); return; }
      const weiter = (tanz.t + 1) % 4, geh = (r) => () => api.tu('schritt', { r, t: tanz.t });
      el.append(text(`Jeder Schritt ist ein Takt. Nach jedem Schritt wechselt das Lichtbild: 1, 2, 3, 4 und wieder 1. Die Platte, auf die ihr tretet, muss **im neuen Bild** leuchten. Stehen bleiben geht nicht.`),
        h('div.schirm.tuerkis', { style: { textAlign: 'center', margin: '10px 0' } }, `Reihe ${6 - tanz.y}, Platte ${tanz.x + 1} · nächstes Bild: ${weiter + 1}`),
        h('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } }, (api.anzahl === 1 ? [[0, 1], [2, 3]] : [api.teile(4)]).map((r) => h('div', { style: { display: 'flex', gap: '10px', width: '100%' } }, r.map((b) => miniBoden(b, tanz))))),
        text('*Oben ist die Kanzel. Das Ziel ist die mittlere Platte der letzten Reihe.*', 'leise'),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(3,74px)', gap: '6px', justifyContent: 'center', marginTop: '10px' } },
          h('span'), h('button.knopf', { onclick: geh('hoch'), ariaLabel: 'vor' }, '▲'), h('span'), h('button.knopf', { onclick: geh('links'), ariaLabel: 'links' }, '◀'), h('button.knopf', { onclick: geh('runter'), ariaLabel: 'zurück' }, '▼'), h('button.knopf', { onclick: geh('rechts'), ariaLabel: 'rechts' }, '▶')));
      rest(el, api);
    },
  },
  brett: {
    titel: 'Pinnwand der Nachtwelle',
    aufbau(el, api) {
      const t = api.teile(2);
      if (t.includes(0)) el.append(h('div.papier.maschine', { style: { marginBottom: '12px', padding: '16px 12px' } }, h('b', 'SENDEPLAN NACHTWELLE'), h('br'), 'So 16.11.1986, live aus dem Metropol', h('table', { style: { width: '100%', marginTop: '8px', borderSpacing: '0 5px', fontSize: '14px' } }, h('tr', ['Beginn', 'Beitrag', 'Länge'].map((x) => h('th', { style: { textAlign: 'left' } }, x))), D.SENDEPLAN.map((z) => h('tr', z.map((x) => h('td', { style: { verticalAlign: 'top' } }, x)))))));
      if (t.includes(1)) el.append(h('div.papier.hand', { style: { marginBottom: '12px' } }, 'Liebe Moni! Das Hörertelefon bitte um genau eine Minute kürzen, sonst geht sich dein Geheimnis vor dem Verkehrsfunk nicht aus.', h('br'), 'Auf die Sekunde, gell? Kein Loch, keine Musik drüber.', h('br'), 'Die Redaktion'),
        h('div.papier.karteikarte', 'Länge = Zähler am Ende minus Zähler am Anfang? *Eben nicht!* Die Spule wird immer dicker. Immer die Tabelle am Deck nehmen. M.'.replaceAll('*', '')));
      rest(el, api);
    },
    blick: { novak: 'Drei Fragezeichen in einem Sendeplan. Moni Keller weiß etwas und will es nicht vorher sagen.' },
  },
  deck: {
    titel: 'Kassettendeck',
    aufbau(el, api) {
      if (api.z.kassette) { el.append(text(KASSETTENTEXT)); return; }
      const t = api.teile(2);
      if (t.includes(0)) el.append(h('div.schirm.bernstein', { style: { marginBottom: '12px' } }, 'ZÄHLER → SPIELZEIT', h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: '26px' } }, D.ZAEHLER.map(([a, b]) => h('div', { style: { display: 'flex', justifyContent: 'space-between' } }, h('span', a), h('span', b))))));
      if (t.includes(1)) el.append(...D.KASSETTEN.map((k) => h('div', { style: { background: k.farbe, color: '#1a1024', borderRadius: '5px', padding: '8px 12px', marginBottom: '7px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' } }, h('span', { style: { font: '400 25px/1 var(--hand)' } }, k.text), h('span', { style: { font: '400 21px var(--schirm)' } }, `${k.von} bis ${k.bis}`))));
      el.append(text('Eine der vier Kassetten aus dem Koffer gehört zu den drei Fragezeichen im Sendeplan. Welche legt ihr ein?'),
        h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '8px' } }, D.KASSETTEN.map((k) => h('button.knopf.dunkel', { style: { borderLeft: `14px solid ${k.farbe}` }, onclick: () => api.tu('kassette', { id: k.id }) }, k.name))));
      rest(el, api);
    },
  },
  mikro: { titel: 'Sendepult', text: 'Das Pult ist vorgewärmt. In die Rückseite des Mikrofons ist *M. Keller* geritzt.\n\nNeben dem Telefon ein Block, oberstes Blatt, dick unterstrichen: **„Do auf Fr, 2:06 Uhr. V. Sie meint es ernst.“**', blick: { lang: 'V. wie Vicky. Um diese Zeit rief sie also hier an.' } },

  akte: {
    titel: 'Mappe „1983“',
    aufbau(el, api) {
      if (!api.tv && !api.hatBeweis('brandbericht_1983')) api.tu('akteGelesen');
      const t = api.teile(2);
      if (t.includes(0)) el.append(h('div.papier.maschine', { style: { marginBottom: '12px' } }, h('b', 'BRANDBERICHT, Abschrift'), h('br'), 'Studio Nord, Nacht auf Samstag, 12. März 1983', h('br'), h('br'), 'Ausbruch 1:30 Uhr. Ein Toter: Jonas Falk, 27.', h('br'), 'Ursache laut Akt: Heizstrahler.', h('br'), h('br'), 'Anmerkung des Brandmeisters: Heizstrahler war nicht angesteckt. Boden im Regieraum mit Lösungsmittel getränkt. Tür von außen versperrt. Schlüssel hatten nur Falk und sein Produzent. Fahrzeit vom Stadtzentrum etwa 20 Minuten.', h('br'), h('br'), 'Vermerk: Produzent hat Alibi. Akt geschlossen.'));
      if (t.includes(1)) el.append(h('div.papier.maschine', { style: { marginBottom: '12px' } }, h('b', 'NIEDERSCHRIFT, 14. März 1983'), h('br'), 'Harry Brunner, Produzent, gibt an:', h('br'), h('br'), '„Ich war am Freitag von 22:30 Uhr bis drei Uhr früh durchgehend im Metropol. Ich habe das Lokal keine Minute verlassen.', h('br'), h('br'), 'Das können Sie sehen. Auf dem Band der Barkamera sitze ich um 1:32 Uhr an der Theke, in meinem weißen Sakko mit dem Flamingo am Rücken. Das hat in Wien nur einer.“', h('br'), h('br'), 'Band 1 (Bar) gesichtet, Angabe bestätigt. Band 2 (Eingang) nicht gesichtet, Uhr der Kamera „geht nach dem Mond“.'));
      rest(el, api);
    },
    blick: { novak: 'Ein Band hat man angesehen, das andere nicht. So schreibt man einen Akt, den man loswerden will.' },
  },
  video: {
    titel: 'Videorekorder',
    aufbau(el, api) {
      const baender = api.teile(2).map((i) => ['bar', 'tuer'][i]), l = api.lokal; l.m ??= { bar: D.BAENDER.bar.von, tuer: D.BAENDER.tuer.von }; l.zeit ??= ['00:00', '00:00', '00:00'];
      const alle = [];
      for (const b of baender) {
        const B = D.BAENDER[b], c = h('canvas', { width: 512, height: 384, style: { width: '100%', display: 'block' } });
        const regler = h('input', { type: 'range', min: B.von, max: B.bis, value: l.m[b], disabled: api.tv, style: { width: '100%', height: '34px', accentColor: '#ff2e88' }, oninput: () => { l.m[b] = Number(regler.value); } });
        const geh = (n) => { l.m[b] = Math.max(B.von, Math.min(B.bis, n)); regler.value = l.m[b]; };
        alle.push([c, b]);
        el.append(h('b', B.name), h('div.schirm', { style: { padding: 0, margin: '4px 0' } }, c), regler,
          h('div.reihe', { style: { marginBottom: '14px' } }, h('button.knopf.dunkel', { onclick: () => geh(suchlauf(b, l.m[b], -1)), ariaLabel: 'Suchlauf zurück' }, '⏮'), h('button.knopf.dunkel', { onclick: () => geh(l.m[b] - 1) }, '−1'), h('button.knopf.dunkel', { onclick: () => geh(l.m[b] + 1) }, '+1'), h('button.knopf.dunkel', { onclick: () => geh(suchlauf(b, l.m[b], 1)), ariaLabel: 'Suchlauf vor' }, '⏭')));
      }
      el.append(text('*⏮ und ⏭ springen dorthin, wo sich das Bild ändert.*', 'leise'));
      if (api.anzahl > 1) el.append(text('*Das andere Band läuft auf einem anderen Handy.*', 'leise'));
      const frage = h('div'); el.append(frage);
      const fragen = (a) => {
        if (a.z.video) { frage.replaceChildren(text('**Harry Brunner war von 0:50 bis 2:02 Uhr nicht im Metropol.** Der Brand brach um 1:30 Uhr aus.')); return; }
        if (frage.firstChild) return;
        frage.append(h('h3', { style: abstand }, 'In echter Uhrzeit'), ...['Das Barbild „1:32“ entstand um', 'Harry ging vor dem Brand um', 'Harry kam wieder um'].map((x, i) => h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '8px' } }, h('span', { style: { fontSize: '16px' } }, x), zeitfeld(l.zeit[i], (w) => { l.zeit[i] = w; }))),
          h('div.reihe', h('button.knopf', { onclick: async () => { if ((await api.tu('video', { zeiten: l.zeit }))?.ok === false) wackeln(frage); } }, 'Aussage widerlegen')));
      };
      fragen(api);
      const malen = () => { for (const [c, b] of alle) videobild(c, b, l.m[b], performance.now() / 1000); };
      malen(); const uhr = setInterval(malen, 160), teile = String(api.teile(2));
      return { neu(a) { fragen(a); if (String(a.teile(2)) !== teile && !this.alt) { this.alt = true; clearInterval(uhr); el.replaceChildren(); Object.assign(this, nahansichten.video.aufbau(el, a)); } }, ende() { clearInterval(uhr); } };
    },
    blick: { haas: 'Zwei Kameras, zwei Uhren, keine Funkuhr. Man braucht einen Moment, der auf beiden Bändern derselbe ist.' },
  },
  platten: {
    titel: 'Goldene Platten',
    aufbau(el, api) {
      const t = api.teile(2);
      el.append(text('Fünf goldene Singles, von links nach rechts. Auf jeder steht „Musik und Text: H. Brunner“.'));
      el.append(...D.PLATTEN.map((p, i) => h('div', { style: { display: 'flex', gap: '12px', alignItems: 'center', background: '#2a0f22', border: '1px solid #7c2160', borderRadius: '5px', padding: '8px 12px', marginBottom: '7px' } },
        h('div', { style: { width: '46px', height: '46px', flex: 'none', borderRadius: '50%', background: 'radial-gradient(circle,#0b0714 0 7%,#c2185b 8% 30%,#a86f14 31%,#f4cf68 45%,#b57b18 60%,#f7dc8a 75%,#a86f14)' } }),
        h('div', h('small', `${i + 1}. von links`), t.includes(0) ? h('div', h('b', `„${p.titel}“`), `, Platte Nr. ${p.nr}`) : null, t.includes(1) ? h('div', `Urkunde: erschienen im ${p.datum}`) : null))));
      rest(el, api);
    },
    blick: { lang: '„Kaugummiliebe“ und „Sonne aus der Dose“ haben sich verkauft. Gut waren sie nie. Das sind zwei verschiedene Handschriften.' },
  },
  tresor: {
    titel: 'Tresor',
    aufbau(el, api) {
      if (api.z.tresor) { el.append(text('Leer. Das Masterband liegt jetzt neben der Bandmaschine.')); return { neu() {} }; }
      const l = api.lokal; l.zahlen ??= []; l.winkel ??= 0;
      const striche = Array.from({ length: 100 }, (_, i) => `<path d="M0-${i % 10 ? i % 5 ? 118 : 114 : 108}V-124" transform="rotate(${i * 3.6})" stroke="#ddd3ea" stroke-width="${i % 10 ? 1 : 2.4}"/>${i % 10 ? '' : `<text transform="rotate(${i * 3.6}) translate(0 -91)" text-anchor="middle" fill="#fff" font-size="17" font-family="NH Chakra">${i}</text>`}`).join('');
      const rad = h('div', { style: { width: '290px', height: '290px', margin: '6px auto', touchAction: 'none' }, html: `<svg viewBox="-140 -146 280 286" style="width:100%;height:100%"><circle r="134" fill="#3b4250"/><g class="dreh"><circle r="126" fill="#12101c"/>${striche}<circle r="62" fill="#8a93a5"/><circle r="50" fill="#b9c1cf"/><path d="M0-46V46M-46 0H46" stroke="#747d8f" stroke-width="8"/></g><path d="M-9-146H9L0-126Z" fill="#ff2e88"/></svg>` });
      const g = rad.querySelector('.dreh'), anzeige = h('div.schirm.tuerkis', { style: { textAlign: 'center', fontSize: '28px' } });
      const zahl = () => ((Math.round(-l.winkel / 3.6) % 100) + 100) % 100;
      const malen = () => { g.setAttribute('transform', `rotate(${l.winkel})`); anzeige.textContent = [0, 1, 2].map((i) => (i < l.zahlen.length ? String(l.zahlen[i]).padStart(2, '0') : i === l.zahlen.length ? `[${String(zahl()).padStart(2, '0')}]` : '--')).join('  '); };
      let vor = 0; const w = (e) => Math.atan2(e.y - 145, e.x - 145) * 180 / Math.PI;
      if (!api.tv) ziehbar(rad, rad, (e) => { if (e.art === 'start') { vor = w(e); return; } let d = w(e) - vor; if (d > 180) d -= 360; if (d < -180) d += 360; l.winkel += d; vor = w(e); if (e.art === 'ende') l.winkel = Math.round(l.winkel / 3.6) * 3.6; malen(); });
      const knopf = h('button.knopf', { onclick: async () => { if (l.zahlen.length < 3) l.zahlen.push(zahl()); malen(); if (l.zahlen.length === 3) { const e = await api.tu('tresor', { zahlen: l.zahlen }); l.zahlen = []; if (e?.ok === false) { wackeln(rad); malen(); } } } }, 'Zahl einrasten');
      const fein = (d) => () => { l.winkel -= d * 3.6; malen(); };
      el.append(text('Drei Zahlen, nacheinander. Am Rad drehen oder mit den Pfeilen fein einstellen.'), rad, anzeige, h('div.reihe', { style: abstand }, h('button.knopf.dunkel', { onclick: fein(-1) }, '−1'), knopf, h('button.knopf.dunkel', { onclick: fein(1) }, '+1')), h('div.reihe', { style: { marginTop: '8px' } }, h('button.klein', { onclick: () => { l.zahlen = []; malen(); } }, 'Von vorne')));
      malen();
      return { neu(a) { if (a.z.tresor) { el.replaceChildren(text('Der Riegel fährt zurück. Im Fach liegt nur eine Spule: *Neonherz, Master.*')); } } };
    },
  },
  maschine: {
    titel: 'Bandmaschine',
    aufbau(el, api) {
      const z = api.z, l = api.lokal;
      if (!z.tresor) { el.append(text('Eine schöne Achtspurmaschine, bereit für ein großes Band. Daneben liegt eine Löschspule, schon angesteckt.\n\n*Das Band selbst fehlt.*')); return; }
      if (z.band) { el.append(...D.STREIFEN.map((s, i) => h('p', { style: { margin: '0 0 8px', color: [0, 2, 4, 5, 6].includes(i) ? 'var(--tuerkis)' : 'var(--akzent-hell)' } }, `${[0, 2, 4, 5, 6].includes(i) ? 'Jonas' : 'Harry'}: „${s.text}“`))); return; }
      const t = api.teile(2);
      if (!z.spurOk) {
        l.m ??= { spur: 1, rueckwaerts: false, tempo: 38 };
        if (t.includes(0)) el.append(h('div.papier.karteikarte', { style: { marginBottom: '12px' } }, h('b', 'Spurenplan „Neonherz“, Master 1986'), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr' } }, D.SPUREN.map((s, i) => h('div', `${i + 1}: ${s}`)))));
        if (t.includes(1)) el.append(h('div.schirm.bernstein', { style: { marginBottom: '12px' } }, 'PEGEL, letzte Minute des Bandes', h('div', { style: { display: 'flex', gap: '8px', height: '92px', alignItems: 'flex-end', marginTop: '6px' } }, D.PEGEL.map((p, i) => h('div', { style: { flex: 1, textAlign: 'center' } }, h('div', { style: { height: p * 62 + 2 + 'px', background: p ? '#ffb13b' : '#5a3a10' } }), String(i + 1))))),
          h('div.papier.hand', { style: { marginBottom: '12px' } }, 'Auf der Schachtel, alte Schrift: „J. F., letzte Sitzung im Studio Nord. Nicht überspielen!“', h('br'), 'Darunter, neu: „Umgedreht aufgelegt, damit ihn keiner findet. V.“'));
        const box = h('div'); el.append(box);
        const wahl = (name, werte, feld) => h('div', { style: { marginBottom: '8px' } }, h('small', name), h('div', { style: { display: 'flex', gap: '4px' } }, werte.map(([w, s]) => h('button', { onclick: () => { l.m[feld] = w; malen(); }, style: { flex: 1, padding: '11px 0', borderRadius: '5px', border: '1px solid #6b4aa0', background: l.m[feld] === w ? 'var(--akzent)' : '#160d28', fontWeight: 600 } }, s))));
        const malen = () => box.replaceChildren(wahl('Nur diese Spur hören', D.SPUREN.map((_, i) => [i + 1, String(i + 1)]), 'spur'), wahl('Laufrichtung', [[false, 'vorwärts'], [true, 'rückwärts']], 'rueckwaerts'), wahl('Geschwindigkeit in cm/s', [[9, '9,5'], [19, '19'], [38, '38']], 'tempo'), h('div.reihe', { style: abstand }, h('button.knopf', { onclick: () => api.tu('abspielen', l.m) }, 'Abspielen')));
        malen(); rest(el, api); return;
      }
      const mein = t.flatMap((i) => D.STREIFEN_MISCHUNG.filter((_, k) => k % 2 === i));
      el.append(text('Der Pegelschreiber hat das Gehörte Laut für Laut aufgezeichnet, in acht Streifen. Tippt sie **in der Reihenfolge an, in der gesprochen wurde**.'),
        h('div.schirm.tuerkis', { style: { margin: '10px 0', textAlign: 'center' } }, `${z.reihe.length} von 8 Streifen gelegt`),
        ...mein.map((i) => { const n = z.reihe.indexOf(i); return h('button.papier.endlos', { onclick: () => api.tu('streifen', { i }), style: { display: 'block', width: '100%', border: 0, textAlign: 'left', marginBottom: '8px', paddingTop: '9px', paddingBottom: '9px', opacity: n < 0 ? 1 : .55, fontSize: '20px' } }, h('small', `Zähler ${D.STREIFEN[i].zaehler}${n < 0 ? '' : ` · gelegt als Nr. ${n + 1}`}`), h('div', { style: { wordBreak: 'break-word' } }, D.rueckwaerts(D.STREIFEN[i].text))); }),
        h('div.reihe', h('button.klein', { onclick: () => api.tu('streifenLeer') }, 'Von vorne legen')));
      rest(el, api);
    },
  },

  anklage: {
    titel: 'Auf Sendung',
    aufbau(el, api) {
      const a = api.z.anklage, F = D.FRAGEN;
      el.append(text('Wien hört zu. Gebt jeder Person ihre Rolle, beantwortet die drei Fragen und legt zu jeder Behauptung **den einen Beweis** vor, der sie trägt.'));
      const karte = (id, kopf, wahl) => {
        const w = a[id] || {}, auf = api.lokal.auf === id;
        const setzen = (v) => { api.lokal.auf = null; api.tu('anklageWahl', { id, wahl: v }); };
        return h('div', { style: { border: `1px solid ${w.wahl && w.beweis ? '#19e0d0' : '#7c2160'}`, borderRadius: '8px', background: '#170c2b', padding: '10px', margin: '10px 0' } }, kopf,
          h('button.knopf.dunkel', { style: { width: '100%', textAlign: 'left', marginTop: '6px' }, onclick: () => { api.lokal.auf = auf ? null : id; el.replaceChildren(); nahansichten.anklage.aufbau(el, api); } }, (w.wahl ? wahl[w.wahl] : id in D.PERSONEN ? 'Rolle wählen' : 'Antwort wählen') + (auf ? ' ▴' : ' ▾')),
          auf ? Object.entries(wahl).map(([v, s]) => h('button', { onclick: () => setzen(v), style: { display: 'block', width: '100%', textAlign: 'left', padding: '11px 12px', marginTop: '4px', borderRadius: '5px', border: '1px solid #4b3a78', background: w.wahl === v ? 'var(--akzent)' : '#22143d' } }, s)) : null,
          h('button.knopf.dunkel', { style: { width: '100%', textAlign: 'left', marginTop: '6px' }, onclick: async () => { const b = await api.waehleBeweis('Welcher Beweis trägt das?'); if (b) api.tu('anklageBeweis', { id, beweis: b }); } }, w.beweis ? 'Beweis: ' + api.beweisInfo(w.beweis).titel : 'Beweis vorlegen'));
      };
      for (const id of Object.keys(D.PERSONEN)) el.append(karte(id, h('div', { style: { display: 'flex', gap: '10px', alignItems: 'center' } }, h('div', { style: { width: '54px', height: '64px', overflow: 'hidden', borderRadius: '5px', flex: 'none' }, html: portraet(id) }), h('b', { style: { fontSize: '20px' } }, D.PERSONEN[id])), D.ROLLEN));
      for (const id of ['vicky', 'band', 'lieder']) el.append(karte(id, h('b', F[id].frage), F[id].wahl));
      const voll = Object.keys(F).every((id) => a[id]?.wahl && a[id]?.beweis);
      el.append(h('div.reihe', h('button.knopf', { disabled: !voll, onclick: () => api.tu('anklagen') }, voll ? 'Mikrofon auf' : 'Noch nicht vollständig')));
    },
  },
};

const KASSETTE_1 = 'Vickys Stimme, ohne Musik:\n\n*„Moni, das ist deine Kopie. Du hast um sechs nach zwei gesagt, du traust dich. Dann spiel sie, Sonntag früh in der Nachtwelle. Von wo ich zuhöre, sag ich dir nicht, dann musst du niemanden anlügen.“*';
const KASSETTE_2 = '*„Auf der Kopie hört man nur das Lied. Was darunter liegt, hört man nur am Original. Wenn es nicht mehr im Koffer ist, dann liegt es oben im Tresor. Er nimmt immer dieselben drei Zahlen: die goldenen Platten, die nicht von ihm sind, in der Reihenfolge, in der sie erschienen sind.*\n\n*Sein Büroschlüssel klebt unter deinem Plattenteller. V.“*';
const KASSETTENTEXT = `${KASSETTE_1}\n\n${KASSETTE_2}`;

// ---- Aktionen (nur am Fernseher) --------------------------------------------------------------
const zumFinale = (ctx) => { if (ctx.z.band && ctx.z.video && !ctx.z.finale) ctx.film('aufSendung', { aktion: 'finaleOeffnen' }); };
const aktionen = {
  pultTaste(ctx, { t, k, an }) { if (!ctx.z.show && ctx.z.pult[t]?.[k] != null) ctx.z.pult[t][k] = an ? 1 : 0; },
  pultLeeren(ctx) { if (!ctx.z.show) ctx.z.pult = leer(); },
  pultStart(ctx) {
    if (ctx.z.show) return { ok: true };
    if (!D.pultStimmt(ctx.z.pult)) { ctx.sage('Das Pult spielt eure vier Takte ab. Das ist nicht die Eröffnung von den Polaroids.'); return { ok: false }; }
    ctx.z.show = true; ctx.geloest('pult'); ctx.melde('Die Lichtshow läuft. Unter der Tanzfläche springen die Platten an, in vier wechselnden Bildern.'); ctx.schliesse(true);
    return { ok: true };
  },
  schritt(ctx, { r, t }) {
    const z = ctx.z, d = D.RICHTUNG[r], p = z.tanz;
    if (!z.show || z.boden || !d || t !== p.t) return { ok: false };
    const x = p.x + d[0], y = p.y + d[1], n = p.t + 1;
    if (x < 0 || x > 6 || y < 0 || y > 5) { ctx.sage('Dort ist die Tanzfläche zu Ende.'); return { ok: false }; }
    if (!D.leuchtet(n % 4, x, y)) {
      z.tanz = { ...D.START, t: 0, weg: [], sturz: [x, y, (p.sturz?.[2] || 0) + 1] }; ctx.vibriere(300, true);
      ctx.sage(`Die Platte war im Lichtbild ${n % 4 + 1} dunkel. Der Alarm piepst, zurück an den Rand.`); return { ok: false };
    }
    z.tanz = { x, y, t: n, weg: [...p.weg, [p.x, p.y]].slice(-14), sturz: p.sturz };
    if (x === D.ZIEL.x && y === D.ZIEL.y) { z.boden = true; ctx.geloest('boden'); ctx.melde('Der Alarm schaltet ab. Hinter der Kanzel liegt das Studio der „Nachtwelle“.'); ctx.schliesse(true); ctx.szene('kanzel'); }
    return { ok: true };
  },
  kassette(ctx, { id }) {
    const k = D.KASSETTEN.find((q) => q.id === id); if (!k || ctx.z.kassette) return { ok: true };
    if (id !== D.KASSETTE_RICHTIG) { ctx.sage(k.probe); return { ok: false }; }
    ctx.z.kassette = true; ctx.geloest('kassette'); ctx.beweis('moni_bandkopie'); ctx.film('kassette');
    return { ok: true };
  },
  teller(ctx) {
    if (!ctx.z.kassette) { ctx.sage('Eine Single ohne Aufschrift dreht sich im Leerlauf.'); return; }
    if (ctx.z.buero) { ctx.sage('Unter dem Teller klebt nur noch ein Streifen Klebeband.'); return; }
    ctx.z.buero = true; ctx.geloest('schluessel'); ctx.nimm('bueroschluessel'); ctx.melde('Unter dem Plattenteller klebt ein Schlüssel. Die Tür mit der Aufschrift „Privat“ ist offen.');
  },
  tuer(ctx) { if (ctx.z.buero) ctx.szene('buero', false); else ctx.sage('„Privat“. Versperrt, und das Schloss ist besser als die Tür.'); },
  akteGelesen(ctx) { ctx.beweis('brandbericht_1983'); },
  video(ctx, { zeiten }) {
    if (ctx.z.video) return { ok: true };
    if (D.VIDEO_SOLL.some((s, i) => zeiten?.[i] !== s)) {
      const anzeige = ['01:32', '00:41', '01:53'], richtig = D.VIDEO_SOLL.filter((s, i) => zeiten?.[i] === s).length;
      ctx.sage(anzeige.some((s, i) => zeiten?.[i] === s) ? 'So steht es im Bild. Aber gehen die Uhren der Kameras richtig?' : richtig ? 'Ein Teil davon stimmt. Aber eine Uhrzeit passt noch nicht.' : 'So geht es sich nicht aus. Seht euch noch einmal an, was wann im Bild ist.');
      return { ok: false };
    }
    ctx.z.video = true; ctx.geloest('video'); ctx.beweis('brandbericht_1983'); ctx.beweis('harry_falsche_aussage'); ctx.film('video', { aktion: 'pruefeFinale' });
    return { ok: true };
  },
  tresor(ctx, { zahlen }) {
    if (ctx.z.tresor) return { ok: true };
    if (JSON.stringify(zahlen) !== JSON.stringify(D.TRESOR_SOLL)) { ctx.sage('Der Griff bewegt sich nicht.'); return { ok: false }; }
    ctx.z.tresor = true; ctx.geloest('tresor'); ctx.nimm('masterband'); ctx.melde('Im Tresor liegt eine einzige Spule: das Masterband.');
    return { ok: true };
  },
  abspielen(ctx, { spur, rueckwaerts, tempo }) {
    if (!ctx.z.tresor || ctx.z.spurOk) return;
    const s = D.MASCHINE_SOLL;
    if (spur !== s.spur) ctx.sage(D.PEGEL[spur - 1] ? `${D.SPUREN[spur - 1]}. Sauber gespielt, sonst nichts.` : 'Stille. Diese Spur ist wirklich leer.');
    else if (tempo > s.tempo) ctx.sage(rueckwaerts ? 'Stimmen! Aber so schnell und hoch wie Zeichentrickmäuse.' : 'Stimmen? Viel zu schnell, und die Laute laufen verkehrt.');
    else if (tempo < s.tempo) ctx.sage('Ein tiefes, zähes Brummen. Viel zu langsam.');
    else if (!rueckwaerts) ctx.sage('Zwei Männerstimmen, das Tempo passt. Aber jedes Wort läuft verkehrt herum.');
    else { ctx.z.spurOk = true; ctx.geloest('spur'); ctx.verbrauche('masterband'); ctx.melde('Zwei Stimmen, drei Jahre alt. Der Pegelschreiber zeichnet mit.'); }
  },
  streifen(ctx, { i }) {
    const z = ctx.z; if (!z.spurOk || z.band || !D.STREIFEN[i] || z.reihe.includes(i)) return;
    z.reihe.push(i); if (z.reihe.length < 8) return;
    if (z.reihe.some((n, k) => n !== k)) { ctx.sage(z.reihe.every((n, k) => n === 7 - k) ? 'Der Reihe nach, aber genau verkehrt: Das Gespräch endet, bevor es anfängt.' : 'So ergibt das Gespräch keinen Sinn. Die Streifen liegen wieder durcheinander.'); z.reihe = []; return; }
    z.band = true; ctx.geloest('band'); ctx.beweis('masterband_rueckwaerts'); ctx.film('band', { aktion: 'pruefeFinale' });
  },
  streifenLeer(ctx) { if (!ctx.z.band) ctx.z.reihe = []; },
  pruefeFinale: zumFinale,
  finaleOeffnen(ctx) { ctx.z.finale = true; ctx.schliesse(true); ctx.szene('sendung'); ctx.melde('Euer Auftritt. Tippt am Handy auf das Sendepult.', 'Ihr seid auf Sendung'); },
  anklageWahl(ctx, { id, wahl }) {
    const a = ctx.z.anklage; if (!D.FRAGEN[id]) return;
    if (D.PERSONEN[id]) for (const p of Object.keys(D.PERSONEN)) if (p !== id && a[p]?.wahl === wahl) delete a[p].wahl; // jede Rolle nur einmal
    a[id] = { ...a[id], wahl };
  },
  anklageBeweis(ctx, { id, beweis }) { if (D.FRAGEN[id] && ctx.hatBeweis(beweis)) ctx.z.anklage[id] = { ...ctx.z.anklage[id], beweis }; },
  anklagen(ctx) {
    const z = ctx.z; if (!z.finale || z.fertig || Object.keys(D.FRAGEN).some((id) => !z.anklage[id]?.wahl || !z.anklage[id]?.beweis)) return;
    const e = D.pruefeAnklage(z.anklage);
    if (e.gut === 7) { z.fertig = true; ctx.geloest('anklage'); ctx.schliesse(true); ctx.film('schluss', { aktion: 'fertig' }); return; }
    ctx.strafe(120);
    const personen = e.falsch.filter((id) => D.PERSONEN[id]).length;
    ctx.melde(personen ? 'Einspruch! Mindestens zwei Rollen passen nicht zu den Beweisen im Notizbuch.' : e.falsch.length ? 'Die vier Rollen stimmen. Aber eine der drei Antworten hält nicht.' : 'Jede Behauptung stimmt. Doch nicht jeder Beweis belegt genau das, wozu ihr ihn vorlegt.', `${e.gut} von 7 Punkten halten stand`);
  },
  fertig(ctx) {
    const w = ctx.wertung(), tipps = w.reduce((n, r) => n + r.tipps, 0), falsch = ctx.z.fertig ? w.reduce((n, r) => n + (r.falsch || 0), 0) : 0;
    ctx.abschluss({ titel: 'Neonherz', bild: 'tanz.jpg', text: tipps + falsch === 0 ? 'Kein Hinweis, kein Fehlgriff. Vicky widmet euch die B-Seite.' : tipps + falsch < 5 ? 'Die Nachtwelle wiederholt die Sendung am Montag. Halb Wien will wissen, wer ihr seid.' : 'Es war eine lange Nacht. Aber am Ende hat Wien die Wahrheit gehört.' });
  },
};

export default {
  titel: 'Die Diskothek Metropol',
  dauer: 28,
  start: () => ({ pult: leer(), show: false, tanz: { ...D.START, t: 0, weg: [], sturz: null }, boden: false, kassette: false, buero: false, video: false, tresor: false, spurOk: false, reihe: [], band: false, finale: false, anklage: {}, fertig: false }),
  rueckblick: [
    { titel: 'Was bisher geschah', text: 'Popstar Vicky Neon ist verschwunden, das Masterband ihres Hits auch. Die Kassette mit der Forderung ist aus alten Interviews geschnitten, und Vicky verließ das Studio allein.' },
    { text: 'In der Spielhalle Galaxy kam eine zweite, plumpere Forderung ans Licht, dazu alte Bestenlisten mit dem Kürzel JON. Und ein Schlüssel zum Metropol. **Alle Beweise liegen in eurem Notizbuch, lest sie durch.**' },
  ],
  filme: {
    intro: [
      { bild: 'tanz.jpg', titel: 'Metropol', text: 'Samstag, 15. November 1986, 23:15 Uhr. Der Hintereingang ist offen, die Diskothek ist leer. In 45 Minuten geht hier die „Nachtwelle“ live auf Sendung.' },
      { bild: 'tanz.jpg', text: 'Jemand hat das Masterband in diesem Haus gefunden und will es löschen. Zwischen euch und der Kanzel liegt eine Tanzfläche, die nachts zur Alarmanlage wird.' },
    ],
    kassette: [{ bild: 'kanzel.jpg', portraet: 'vicky', text: KASSETTE_1 }, { bild: 'kanzel.jpg', portraet: 'vicky', text: KASSETTE_2 }],
    video: [{ bild: 'buero.jpg', portraet: 'harry', text: 'Die Barkamera lief noch auf Sommerzeit, seit Herbst hatte sie niemand umgestellt. „1:32“ war in Wahrheit 0:32 Uhr. Achtzehn Minuten später ging Harry Brunner aus dem Haus. Als er um 2:02 Uhr zurückkam, war sein Ärmel schwarz.' }],
    band: [0, 4].map((n) => ({ bild: 'buero.jpg', portraet: 'jonas', text: D.STREIFEN.slice(n, n + 4).map((s) => `*„${s.text}“*`).join('\n') + (n ? '\n\nDanach nur noch Rauschen.' : '') })),
    aufSendung: [
      { bild: 'kanzel.jpg', titel: 'Mitternacht', text: 'Unten geht eine Tür. „Das ist mein Büro“, sagt Harry Brunner, „und mein Band.“ Hinter ihm kommen Moni Keller, Tom Reiter und Dieter Kranz die Stufen herauf.' },
      { bild: 'kanzel.jpg', portraet: 'moni', text: '„Zu spät, Harry“, sagt Moni und zeigt auf das rote Licht. „Wir sind auf Sendung.“ Sie schiebt euch das Mikrofon hin. „Ganz Wien hört zu. Also: Wer hat hier was getan?“' },
    ],
    schluss: [
      { bild: 'kanzel.jpg', portraet: 'dieter', text: 'Dieter Kranz wird als Erster leise. „Ich hab es im Radio gehört und mir gedacht, eine halbe Million fällt da nicht auf.“' },
      { bild: 'kanzel.jpg', portraet: 'tom', text: 'Tom Reiter nickt nur. „Sie hat mich gebeten, sechs Sätze zu schneiden. Ich hab nicht gefragt, wofür. Aber ich hab es gewusst.“' },
      { bild: 'kanzel.jpg', portraet: 'harry', text: 'Dann läuft das Band, rückwärts, und Wien hört eine Stimme aus dem März 1983. Harry Brunner greift nach dem Stecker. Es ist Moni, die seine Hand festhält. „Bänder brennen, Harry. Radiowellen nicht.“' },
      { aufbau: karteAuftritt, text: 'Unten auf der Tanzfläche geht ein einzelner Scheinwerfer an. *„Danke“*, sagt Vicky Neon. *„Seit dem Frühjahr singe ich sein Lied, und lange hab ich nicht gewusst, was darunter liegt. Anders hätte mir keiner geglaubt.“*' },
      { bild: 'tanz.jpg', portraet: 'jonas', titel: 'Musik und Text: Jonas Falk', text: 'So steht es seit der zweiten Auflage auf der Platte. Um 0:24 Uhr und 20 Sekunden folgt, pünktlich, der Verkehrsfunk.' },
    ],
  },

  startszene: 'tanz',
  szenen: {
    tanz: {
      name: 'Tanzfläche', bild: 'tanz.jpg', licht: { rgb: [255, 46, 136], hell: 110 }, zeichne: zeichneTanz,
      stellen: [
        { id: 'pult', name: 'Lichtpult', x: 60, y: 530, b: 370, h: 255, nah: 'pult' },
        { id: 'poster', name: 'Plakat', x: 120, y: 270, b: 160, h: 215, nah: 'poster' },
        { id: 'boden', name: 'Tanzfläche', x: 450, y: 625, b: 1020, h: 260, nah: 'boden' },
        { id: 'kanzel', name: 'DJ-Kanzel', x: 740, y: 400, b: 450, h: 195, text: (z) => (z.boden ? 'Dahinter liegt das Studio der „Nachtwelle“. Wechselt unten die Szene.' : 'Die Kanzel. Davor liegt nur die Tanzfläche, und die ist als Alarmanlage geschaltet.') },
        { id: 'tuer', name: 'Tür „Privat“', x: 1300, y: 340, b: 140, h: 228, tu: 'tuer' },
        { id: 'bar', name: 'Bar', x: 1560, y: 300, b: 360, h: 590, nah: 'bar' },
      ],
    },
    kanzel: {
      name: 'Studio Nachtwelle', bild: 'kanzel.jpg', offen: (z) => z.boden, licht: { rgb: [25, 224, 208], hell: 90 }, zeichne: zeichneKanzel,
      stellen: [
        { id: 'brett', name: 'Pinnwand', x: 1470, y: 320, b: 340, h: 300, nah: 'brett' },
        { id: 'deck', name: 'Kassettendeck', x: 1310, y: 650, b: 390, h: 150, nah: 'deck' },
        { id: 'koffer', name: 'Kassettenkoffer', x: 1720, y: 635, b: 200, h: 205, nah: 'deck' },
        { id: 'mikro', name: 'Sendepult', x: 640, y: 660, b: 640, h: 180, nah: 'mikro' },
        { id: 'platte', name: 'Plattenspieler', x: 60, y: 725, b: 400, h: 125, tu: 'teller' },
        { id: 'fenster', name: 'Fenster', x: 520, y: 330, b: 860, h: 310, text: 'Unten liegt die Tanzfläche. Von hier sieht man jeden, der kommt.' },
      ],
    },
    buero: {
      name: 'Büro', bild: 'buero.jpg', offen: (z) => z.buero, licht: { rgb: [255, 150, 90], hell: 80 }, zeichne: zeichneBuero,
      stellen: [
        { id: 'platten', name: 'Goldene Platten', x: 575, y: 275, b: 770, h: 195, nah: 'platten' },
        { id: 'tresor', name: 'Tresor', x: 1405, y: 360, b: 215, h: 220, nah: 'tresor' },
        { id: 'schrank', name: 'Aktenschrank', x: 150, y: 490, b: 190, h: 325, text: 'Verträge, Verträge, Mahnungen. Eine Lade ist leer, die Mappe daraus liegt auf dem Schreibtisch.' },
        { id: 'akte', name: 'Mappe auf dem Schreibtisch', x: 270, y: 715, b: 230, h: 80, nah: 'akte' },
        { id: 'video', name: 'Videorekorder', x: 440, y: 500, b: 520, h: 210, nah: 'video' },
        { id: 'kassetten', name: 'Bänder', x: 980, y: 660, b: 190, h: 100, nah: 'video' },
        { id: 'maschine', name: 'Bandmaschine', x: 1670, y: 500, b: 250, h: 320, nah: 'maschine' },
      ],
    },
    sendung: {
      name: 'Auf Sendung', bild: 'kanzel.jpg', offen: (z) => z.finale, licht: { rgb: [255, 40, 60], hell: 120 }, zeichne: zeichneSendung,
      stellen: [{ id: 'mikro2', name: 'Mikrofon', x: 60, y: 200, b: 1800, h: 800, nah: 'anklage' }],
    },
  },
  nahansichten, aktionen,
  gegenstaende: {
    bueroschluessel: { name: 'Büroschlüssel', text: 'Klebte unter dem Plattenteller. Öffnet die Tür „Privat“.' },
    masterband: { name: 'Masterband „Neonherz“', text: 'Schwer, kühl, Charge 4471. Gehört auf eine große Bandmaschine.' },
  },
  beweise: {
    moni_bandkopie: { titel: 'Kassette für Moni Keller', text: 'Vicky rief Moni in der Nacht auf Freitag um 2:06 Uhr an und gab ihr eine Bandkopie zum Senden. Moni hat 4:48 Minuten dafür freigehalten. Wo Vicky steckt, weiß sie nicht.' },
    brandbericht_1983: { titel: 'Brandbericht Studio Nord', text: 'Ausbruch am 12. März 1983 um 1:30 Uhr. Lösungsmittel am Boden, Tür von außen versperrt. Es war kein Unfall. Schlüssel hatten nur Jonas Falk und sein Produzent.' },
    harry_falsche_aussage: { titel: 'Harry Brunners falsches Alibi', text: 'Er schwor, das Metropol in der Brandnacht nicht verlassen zu haben. Tatsächlich war er von 0:50 bis 2:02 Uhr fort und kam mit Ruß am Ärmel zurück.' },
    masterband_rueckwaerts: { titel: 'Spur 7, rückwärts', text: 'Unter dem Lied liegt eine Aufnahme aus der Brandnacht: Jonas Falk und „Harry“ streiten um die Lieder, bis zum Feuerzeug.' },
  },
  raetsel: [
    { id: 'pult', name: 'Das Lichtpult', offen: (z) => !z.show, hinweise: ['Unter „Unterlagen“ hat jedes Handy etwas anderes: Fotos oder Steckplan. Klärt zuerst die Reihenfolge der Fotos, dann die Lampen.', 'Reihenfolge der Fotos: C, A, B, D. Magenta ist Rot und Blau, Türkis ist Grün und Blau, Gelb ist Rot und Grün. Nach dem Umstecken gilt: K2 rechts Blau, K6 links Grün, K3 rechts Rot, K4 links Blau.', D.pultSoll.map((z, t) => `Takt ${t + 1}: ${z.map((an, k) => (an ? 'K' + (k + 1) : '')).filter(Boolean).join(', ')}`).join('. ') + '.'] },
    { id: 'boden', name: 'Die Tanzfläche', offen: (z) => z.show && !z.boden, hinweise: ['Ihr seht verschiedene Lichtbilder. Sagt euch vor jedem Schritt an, welche Nachbarplatten im nächsten Bild leuchten.', 'Der gerade Weg geht nicht. Sucht vom Ziel aus rückwärts, manchmal muss man zur Seite oder zurück.', 'Vom Start aus: ' + (D.tanzWeg() || []).map((r) => ({ hoch: 'vor', runter: 'zurück', links: 'links', rechts: 'rechts' }[r])).join(', ') + '.'] },
    { id: 'kassette', name: 'Die drei Fragezeichen', offen: (z) => z.boden && !z.kassette, hinweise: ['Wie lange ist die Lücke im Sendeplan? Rechnet alle Längen zusammen, bis zum Verkehrsfunk.', 'Das Hörertelefon ist eine Minute kürzer als im Plan. Die Lücke dauert 4:48 Minuten. Die Länge jeder Kassette folgt aus der Zählertabelle.', 'Die türkise Kassette läuft von 100 bis 250, also von 2:52 bis 7:40. Das sind 4:48 Minuten.'] },
    { id: 'schluessel', name: 'Der Weg ins Büro', offen: (z) => z.kassette && !z.buero, hinweise: ['Vicky hat auf der Kassette gesagt, wo der Schlüssel ist.', 'Seht euch den Plattenspieler im Studio an.', 'Tippt in der Kanzel links auf den Plattenspieler.'] },
    { id: 'video', name: 'Harrys Alibi', offen: (z) => z.buero && !z.video, hinweise: ['Beide Kamera-Uhren gehen falsch. Sucht einen Moment, dessen echte Uhrzeit ihr kennt. Das Plakat an der Tanzfläche hilft.', 'Das Konfetti fällt genau um Mitternacht. Die Bar zeigt da 01:00, der Eingang 23:51. Harry erkennt ihr am Flamingo, am Schnauzer und an der Goldkette. Ein anderer Gast trägt auch Weiß.', 'Barbild 00:32. Harry ging um 00:50 (Anzeige 00:41) und kam um 02:02 (Anzeige 01:53) zurück.'] },
    { id: 'tresor', name: 'Der Tresor', offen: (z) => z.buero && !z.tresor, hinweise: ['Vicky nennt die Regel auf der Kassette. Ihr könnt sie am Kassettendeck nachlesen.', 'Welche Lieder von Jonas Falk stammen, steht im Studiobuch in eurem Notizbuch. Ordnet diese drei Platten nach dem Erscheinen.', 'Stadt aus Glas, Neonherz, Regen auf Magenta: 41, 17, 68.'] },
    { id: 'spur', name: 'Unter dem Lied', offen: (z) => z.tresor && !z.spurOk, hinweise: ['Eine Spur steht im Plan als frei, hat aber Pegel.', 'Spur 7. Die alte Aufnahme liegt umgedreht auf dem Band. Mit welcher Geschwindigkeit 1983 aufgenommen wurde, steht im Studiobuch.', 'Spur 7, rückwärts, 19 cm/s.'] },
    { id: 'band', name: 'Acht Streifen', offen: (z) => z.spurOk && !z.band, hinweise: ['Lest die Streifen von rechts nach links.', 'Das Gespräch liegt umgekehrt auf dem Band. Der höchste Zählerstand wurde zuerst gesprochen.', 'Reihenfolge nach Zähler: ' + D.STREIFEN.map((s) => s.zaehler).join(', ') + '.'] },
    { id: 'anklage', name: 'Auf Sendung', offen: (z) => z.finale && !z.fertig, hinweise: ['Jeder der vier hat genau eine Rolle. Lest im Notizbuch nach, wer geschnitten, wer kopiert, wer kassiert und wer gelogen hat.', 'Die zweite Forderung kam von jemandem, der mit Vicky nichts zu tun hatte. Die Kassette zum Senden ging an jemand anderen als die Schnittliste.', 'Harry: Mörder (falsches Alibi). Tom: Helfer (Schnittliste). Moni: eingeweiht (Kassette). Dieter: Trittbrettfahrer (zweite Forderung). Vicky inszenierte alles selbst (sie ging allein). Unter dem Lied: Jonas’ letzter Streit (Spur 7). Die Hits: Jonas Falk (Studiobuch).'] },
  ],
};
