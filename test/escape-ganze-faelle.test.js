// ACHTUNG SPOILER: spielt jeden Fall vom ersten bis zum letzten Raum in einem Stück durch, ohne Browser.
// Geprüft wird vor allem der Übergang: Jeder Raum muss seine Beweise selbst liefern, nichts darf erst beim Raumwechsel ergänzt werden.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape', p)).href);

async function spiele(id, wege, handys) {
  const { Spiel } = await lade('engine/kern.js'), { ladeFall } = await lade('engine/kapitel.js');
  const basis = `faelle/${id}/`, fall = (await lade(basis + 'fall.js')).default, module = {};
  assert.ok(ladeFall);
  for (const r of fall.raeume) module[r] = (await lade(`${basis}${r}/raum.js`)).default;
  let zeit = 0;
  const s = new Spiel({ faelle: { [id]: { ...fall, id, module } }, jetzt: () => zeit });
  for (let i = 1; i <= handys; i++) s.beitreten(i, 'Handy ' + i);
  s.waehleFall(id); assert.ok(s.starten(fall.raeume[0]));
  for (const r of fall.raeume) {
    assert.equal(s.S.raum, r); assert.equal(s.S.phase, 'spiel');
    const film = () => { for (let k = 0; s.S.film && k < 60; k++) s.nachricht(1, { a: 'film', i: s.S.film.i }); assert.ok(!s.S.film, 'Film endet nicht'); };
    let n = 0;
    const tu = (name, daten = {}, wer = n % handys + 1) => { assert.ok(module[r].aktionen[name], `${r}: Aktion ${name} fehlt`); s.nachricht(wer, { a: 'tu', name, daten, n: ++n }); film(); };
    film();
    await wege[r]({ s, tu, film, z: () => s.r.z, D: () => lade(`${basis}${r}/daten.js`), warte: (ms) => { zeit += ms; s.takt(); film(); } });
    film();
    assert.equal(s.S.phase, 'abschluss', `${id}/${r} endet nicht`);
    assert.deepEqual([...s.r.geloest].sort(), module[r].raetsel.map((x) => x.id).sort(), `${id}/${r}: offene Rätsel`);
    for (const b of fall.uebergabe?.[r] || []) assert.ok(s.S.beweise.includes(b), `${id}/${r} liefert ${b} nicht`);
    s.nachricht(1, { a: 'weiter' });
  }
  return s;
}

const WEGE = {
  winterstein: {
    async raum1({ s, tu, z, D }) {
      const d = await D();
      // Alibi zuerst: Das Kapitel darf nicht enden, solange Gift und Uhrwerk offen sind
      tu('waehlen', { nummer: d.AMT }); tu('waehlen', { nummer: d.HAUS });
      for (let i = 0; i < 8; i++) tu('schnipsel', { i, x: true });
      tu('todeszeit', { a: d.LEBTE, qa: 'protokoll', b: d.STUMM, qb: 'resi' });
      tu('alibi', { wer: 'helene', von: d.AUFTRITT[0], bis: d.AUFTRITT[1] });
      assert.equal(s.S.phase, 'spiel');
      for (let r = 0; r < 4; r++) for (const filter of [false, true]) tu('tropfen', { probe: 'glas', filter, r });
      tu('giftname', { name: d.GIFT }); tu('flaeschchen'); assert.equal(s.S.phase, 'spiel');
      tu('bild'); tu('tresor', { wort: d.TRESOR }); tu('uhrauf');
      for (const punkt of ['R', '6', '1', '5', 'S']) tu('faden', { punkt });
      tu('spannen'); assert.ok(z().fadenOk);
    },
    async raum2({ tu, z, D, warte }) {
      const d = await D(), wahl = Object.fromEntries(Object.entries(d.RAEDER).map(([k, v]) => [v, k]));
      const e = d.KUNDENBUCH.find((r) => / Nov/.test(r[1]) && r[4] === 'Messing' && r[5] === 'Meister' && r[6] === 'bar' && r[7] === d.PLATINE);
      tu('nummer', { code: String(e[0]) }); tu('schrift', { c: 'e' });
      [16, 46, 12, 48].forEach((n, p) => tu('rad', { p, r: wahl[n] })); tu('lauf'); warte(6000); warte(1000);
      tu('tuer'); assert.ok(z().tuer);
      d.BAEDER.forEach((f, i) => tu('schale', { s: i, f })); while (z().dauer < d.ENTWICKELN) tu('dauer', { d: 30 });
      tu('probe'); for (let i = 0; i < 30; i++) tu('wiegen');
      tu('alibi', d.FOTO); tu('tippfoto', { x: .689, y: .784 }); tu('meister', { ...d.MEISTER });
    },
    async raum3({ tu, z, D }) {
      const d = await D();
      for (const a of ['n', 'd']) d.PLAN[a].forEach((w, i) => tu('plan', { a, i, w }));
      tu('servieren'); assert.ok(z().tablett);
      tu('geburt', { zeit: d.ZEIT }); tu('koffer', { wort: d.WORT });
      tu('tippe', { c: 'e' }); tu('vergleich', { b: 'bestellbrief_hoch_e' }); tu('brosche', { folge: d.FOLGE }); assert.ok(z().gast);
      d.AUSSAGEN.forEach((a, i) => { if (a.b) tu('einwand', { i, b: a.b[0] }); });
      for (const f of d.ANKLAGE) tu('klage', { id: f.id, w: f.richtig, b: f.belege[0] });
      tu('anklagen');
    },
  },
  neonherz: {
    async raum1({ tu, D }) {
      const d = await D();
      for (const [farbe, [q, k]] of Object.entries(d.STECK)) { tu('stecken', { farbe, reihe: 'q', i: q }); tu('stecken', { farbe, reihe: 'z', i: k }); }
      tu('einschalten'); d.SCHNITTE.forEach((t) => tu('marke', { t })); tu('zerlegen');
      d.HERKUNFT.forEach((nr, i) => tu('herkunft', { i, nr })); tu('vergleichen');
      d.MIX.forEach((v, i) => tu('regler', { i, v })); tu('mischen');
      d.WEG.forEach((id, i) => tu('weg', { i, id })); tu('wegPruefen'); tu('verstaerker');
      tu('tuer', { code: d.ARCHIVCODE }); tu('ziehen', { n: d.KARTON[0], f: d.KARTON[1] });
      tu('charge', { k: d.MASTER.find((m) => m.charge === '4471').k });
    },
    async raum2({ s, tu, z, D }) {
      const d = await D(), { druckbild, BRIEFBILD, gleich } = await lade('faelle/neonherz/raum2/drucker.js'), DS = await lade('faelle/neonherz/raum2/doppelstern.js');
      let strom = 0; // Belegungen durchprobieren, bis der Kasten hält
      for (let i = 0; i < 3 ** d.KREISE.length && !strom; i++) { const l = Object.fromEntries(d.KREISE.map((k, j) => [k.id, Math.floor(i / 3 ** j) % 3])); if (!d.stromTest(l)) strom = l; }
      for (const k of d.KREISE) for (let i = 0; i <= strom[k.id]; i++) tu('leitung', { id: k.id });
      tu('haupt'); assert.ok(z().strom);
      tu('fach', { nr: 15, code: d.FAECHER[15].code }); tu('tuer', { code: d.TUERCODE }); tu('codewort', { wort: d.CODEWORT });
      const lang = z().dip.length, start = [...z().dip];
      for (let i = 0; i < 128; i++) { const dip = start.map((v, j) => (j < 7 ? (i >> j) & 1 : v)); if (gleich(druckbild(dip), BRIEFBILD)) { dip.forEach((v, j) => { if (j < 7 && z().dip[j] !== v) tu('dip', { i: j }); }); break; } }
      assert.ok(lang >= 7); tu('druck'); tu('vergleich'); assert.ok(z().kranz);
      tu('einwerfen');
      for (let level = 0; level < DS.LEVEL.length; level++) { // kürzesten Weg suchen
        const schlange = [[DS.neuesSpiel(level), '']], da = new Set(); let weg = null;
        while (schlange.length && weg === null) { const [g, w] = schlange.shift(); for (const r of 'hrou') { const n = structuredClone(g), e = DS.zug(n, r); if (e === 'level' || e === 'sieg') { weg = w + r; break; } const k = String([n.a, n.b]); if (!e && !da.has(k)) { da.add(k); schlange.push([n, w + r]); } } }
        assert.ok(weg, 'Welt ' + (level + 1) + ' unlösbar'); for (const r of weg) tu('zug', { r }); tu('weiter');
      }
      assert.ok(z().gewonnen); tu('name', { wert: 'JON' }); d.ARCHIV_LOESUNG.forEach((i) => tu('markiere', { i })); tu('festhalten');
      assert.ok(s.S.phase);
    },
    async raum3({ tu, D }) {
      const d = await D();
      d.pultSoll.forEach((x, t) => x.forEach((an, k) => tu('pultTaste', { t, k, an }))); tu('pultStart');
      d.tanzWeg().forEach((r, t) => tu('schritt', { r, t }));
      tu('kassette', { id: d.KASSETTE_RICHTIG }); tu('teller'); tu('tresor', { zahlen: d.TRESOR_SOLL }); tu('abspielen', d.MASCHINE_SOLL);
      d.STREIFEN.forEach((_, i) => tu('streifen', { i })); tu('video', { zeiten: d.VIDEO_SOLL });
      for (const [id, f] of Object.entries(d.FRAGEN)) { tu('anklageWahl', { id, wahl: f.soll }); tu('anklageBeweis', { id, beweis: f.belege[0] }); }
      tu('anklagen');
    },
  },
  nullpunkt: {
    async raum1({ tu, z, D }) {
      const d = await D();
      tu('szeneBestaetigen'); assert.ok(!z().p1);
      tu('licht', { id: 'steh', stufe: 1 }); tu('licht', { id: 'kamin', stufe: 1 }); tu('licht', { id: 'pendel', stufe: 2 }); tu('szeneBestaetigen');
      for (const r of d.RAEUME) tu('sensor', { raum: r, nr: d.PLAN.nummern[r] }); tu('sensorenPruefen'); assert.ok(z().p2);
      tu('lueften', { wert: '30' }); assert.ok(!z().luft); tu('lueften', { wert: '48' });
      // Lücke zuletzt: Das Kapitel darf ohne sie nicht enden
      tu('pin', { wert: '2158' }); tu('tatzeit', { wert: '2104' }); tu('feld', { feld: 'E6' }); tu('seePruefen'); assert.ok(z().see && !z().ende);
      tu('luecke', { wert: '21014' });
    },
    async raum2({ tu, z }) {
      tu('pin', { pin: '69205' }); [2, 5, 6].forEach((i) => tu('gruppe', { i })); tu('karte'); assert.ok(z().studio);
      [1, 0, 1, 0, 0, 0].forEach((w, i) => tu('urteil', { i, w: !!w })); tu('pruefen'); tu('lade');
      tu('lauf', { projekt: 0, lauf: 2 }); for (let p = 0; p < 6 && !z().archiv; p++) { tu('lauf', { projekt: p, lauf: 2 }); tu('archiv'); }
      tu('akte', { c: 'RG-32-15-N' }); tu('berg', { name: 'Hallgrub' });
    },
    async raum3({ s, tu, z, D }) {
      const d = await D();
      tu('torschloss', { code: '142212' }); tu('lade'); [2, 4, 3].forEach((v, i) => tu('ventil', { i, v })); tu('sole');
      d.KETTE.forEach((n) => tu('block', { n })); tu('kettePruefen'); assert.ok(z().kette);
      tu('gegenbeleg', { beweis: 'stollenbuch' }); tu('ladung', { i: d.LADUNG_RICHTIG }); tu('ladungSichern');
      tu('himmel', { zeit: '2004', grad: 10 }); tu('widerspruch', { ort: 'fenster' });
      ['alibi_mira', 'elif_zugang_missbraucht', 'alibi_voss', 'fenster_lissabon'].forEach((beweis, i) => { tu('vorlegen', { beweis, nr: z().gesicht }, 1); tu('zustimmen', { beweis }, 2); assert.equal(z().gesicht, i + 1); });
      for (const [k, wahl, beleg] of [['taeter', 'samuel', 'ladebeleg_mietwagen'], ['mittel', 'gas', 'loeschgas'], ['quelle', 'video', 'fenster_lissabon'], ['motiv', 'daten', 'patientendaten']]) { tu('anklagen', { k, wahl }); tu('anklagen', { k, beleg }); }
      for (const p of s.spieler.keys()) tu('unterschreiben', {}, p);
    },
  },
};

for (const id of Object.keys(WEGE)) {
  test(`Fall ${id} vom ersten bis zum letzten Raum`, async () => {
    const s = await spiele(id, WEGE[id], 2);
    assert.equal(s.S.phase, 'lobby');
  });
}
