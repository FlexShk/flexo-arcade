// ACHTUNG SPOILER: spielt Raum 3 des Falls Nullpunkt einmal komplett durch, ohne Browser.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape', p)).href);
const ORDNER = 'faelle/nullpunkt/raum3/';

async function neuesSpiel(namen) {
  const { Spiel } = await lade('engine/kern.js');
  const raum3 = (await lade(ORDNER + 'raum.js')).default, fall = (await lade('faelle/nullpunkt/fall.js')).default;
  let zeit = 0;
  const post = [];
  const s = new Spiel({ faelle: { nullpunkt: { ...fall, id: 'nullpunkt', module: { raum3 } } }, senden: (id, m) => post.push({ id, ...m }), jetzt: () => zeit });
  return { s, raum3, fall, post, vor: (ms) => { zeit += ms; } };
}
test('Rätseldaten sind eindeutig lösbar', async () => {
  const D = await lade(ORDNER + 'daten.js');
  // Kühlung: genau eine Ventilstellung
  const gut = [];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) if (!D.kuehlFehler([a, b, c]).length) gut.push([a, b, c]);
  assert.deepEqual(gut, [[2, 4, 3]]);
  for (const r of D.REGALE) if (r.bedarf) assert.equal((r.grad - 18) / 3, r.bedarf);
  // Prüfkette: nur eine vollständige Kette aus sechs Gliedern
  const ketten = [];
  (function weiter(p, min, seq) {
    if (seq.length === 6) { ketten.push(seq); return; }
    for (const [n, b] of Object.entries(D.BLOECKE)) {
      if (seq.includes(n)) continue;
      const fest = Number(b.zeit.slice(3));
      for (let m = min; m <= 9; m++) if ((Number.isNaN(fest) || fest === m) && (p + m + b.leser) % 100 === b.pz) weiter(b.pz, m, [...seq, n]);
    }
  })(D.KETTE_START, 0, []);
  assert.deepEqual(ketten, [D.KETTE]);
  // Ladevorgang: Strommenge, Zeitfenster 17:40 bis 21:50 MESZ und WLAN-Nähe treffen nur auf einen zu
  const min = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3)) + 120, zahl = (t) => Number(t.replace(',', '.'));
  const passt = D.LADUNGEN.flatMap((l, i) => (Math.abs(zahl(l[4]) - zahl(l[3]) - 24) < .01 && min(l[1]) >= 17 * 60 + 40 && min(l[2]) <= 21 * 60 + 50 && l[0] === 'Seeleiten Süd' ? [i] : []));
  assert.deepEqual(passt, [D.LADUNG_RICHTIG]);
  // Marken: gerade = eigenes Personal, höchstens acht Stunden, Uhr geht zwölf Minuten vor
  const std = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const ein = D.SCHICHTBUCH.map(([t]) => std(t)), eigen = [1, 3], loesungen = [];
  (function setze(i, rest, seq) {
    if (i === 5) { loesungen.push(seq); return; }
    for (const [m, t] of rest) { const d = std(t) - 12 - ein[i]; if ((m % 2 === 0) === eigen.includes(i) && d > 0 && d <= 480) setze(i + 1, rest.filter((x) => x[0] !== m), [...seq, m]); }
  })(0, D.STEMPEL, []);
  assert.ok(loesungen.length && loesungen.every((l) => l[3] === '14'));
});

for (const namen of [['Anna'], ['Anna', 'Bert'], ['Anna', 'Bert', 'Cleo', 'Dora']]) {
  test(`Raum 3 von Anfang bis Ende, ${namen.length} Handys`, async () => {
    const { s, raum3 } = await neuesSpiel(namen);
    namen.forEach((n, i) => s.beitreten(i + 1, n));
    s.nachricht(1, { a: 'fall', fall: 'nullpunkt' });
    assert.ok(s.nachricht(1, { a: 'start', raum: 'raum3' }));
    let n = 1;
    const film = () => { while (s.S.film) s.nachricht(1, { a: 'film', i: s.S.film.i }); };
    const tu = (name, daten = {}, wer = 1) => s.nachricht(wer, { a: 'tu', name, daten, n: n++ });
    const z = () => s.r.z, letzter = namen.length;
    film();
    assert.ok(raum3.szenen.halle.offen(z()) === false);
    tu('torschloss', { code: '111111' }); assert.ok(!z().tor);
    tu('torschloss', { code: '142212' }); film(); assert.equal(s.S.tvSzene, 'halle');
    tu('ventil', { i: 0, v: 1 }); assert.equal(z().ventile[0], 0, 'ohne Schlüssel dreht sich nichts');
    tu('lade'); tu('lade', {}, letzter); assert.deepEqual(s.r.inventar, ['vierkant']);
    tu('sole'); assert.ok(z().heiss.length);
    [2, 4, 3].forEach((v, i) => tu('ventil', { i, v }, i % letzter + 1)); tu('sole'); assert.ok(z().kuehl);
    for (const b of 'MWRBAK') tu('block', { n: b }); tu('kettePruefen'); assert.ok(!z().kette);
    tu('blockWeg', { i: 1 }); tu('block', { n: 'G' }); tu('kettePruefen'); assert.ok(z().kette);
    tu('gegenbeleg', { beweis: 'loeschgas' }); assert.ok(!z().gegen); tu('gegenbeleg', { beweis: 'stollenbuch' }); assert.ok(z().gegen);
    tu('ladung', { i: 5 }); tu('ladungSichern'); assert.ok(!z().laden); tu('ladung', { i: 3 }); tu('ladungSichern'); assert.ok(z().laden);
    tu('himmel', { zeit: '1904', grad: 21 }); assert.ok(!z().zeit); tu('himmel', { zeit: '2004', grad: 10 }); assert.ok(z().zeit);
    tu('widerspruch', { ort: 'lampe' }); assert.ok(!z().fenster); tu('widerspruch', { ort: 'fenster' }, letzter);
    film(); assert.equal(s.S.tvSzene, 'see');
    const wider = (beweis) => { tu('vorlegen', { beweis, nr: z().gesicht }); if (z().vorschlag) { tu('zustimmen', { beweis }, 1); assert.ok(z().vorschlag, 'nicht den eigenen Vorschlag bestätigen'); tu('zustimmen', { beweis }, 2); } };
    wider('alibi_voss'); assert.equal(z().gesicht, 0);
    ['alibi_mira', 'elif_zugang_missbraucht', 'alibi_voss', 'fenster_lissabon'].forEach((b, i) => { wider(b); assert.equal(z().gesicht, i + 1); });
    film(); assert.ok(z().gestoppt);
    const klage = { taeter: ['samuel', 'fenster_lissabon'], mittel: ['gas', 'loeschgas'], quelle: ['video', 'fenster_lissabon'], motiv: ['daten', 'patientendaten'] };
    for (const [k, [wahl, beleg]] of Object.entries(klage)) { tu('anklagen', { k, wahl }); tu('anklagen', { k, beleg }, letzter); }
    const alle = () => namen.forEach((_, i) => tu('unterschreiben', {}, i + 1));
    alle(); assert.match(z().urteil, /^3 von 4/); assert.ok(!z().fertig);
    tu('anklagen', { k: 'taeter', beleg: 'ladebeleg_mietwagen' }); alle(); assert.ok(z().fertig);
    film(); assert.equal(s.S.phase, 'abschluss');
    assert.equal(s.r.geloest.length, raum3.raetsel.length);
  });
}
