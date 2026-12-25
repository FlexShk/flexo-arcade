// Raum 2 der Escape-Room-Reihe: Jedes Rätsel hat genau eine Lösung, und das Kapitel ist bis zum Ende spielbar.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape/faelle/winterstein/raum2', p)).href);

test('Räderwerk: genau eine Bestückung passt zu Abständen und Laufzeit', async () => {
  const d = await lade('daten.js'), n = Object.keys(d.RAEDER), l = [];
  for (const a of n) for (const b of n) for (const c of n) for (const e of n) {
    if (new Set([a, b, c, e]).size < 4) continue;
    const z = [a, b, c, e].map((x) => d.RAEDER[x]);
    if (z[0] + z[1] === d.SUMME1 && z[2] + z[3] === d.SUMME2 && Math.abs(d.laufzeit(z) - d.LAUFZEIT) < 1e-9) l.push(z);
  }
  assert.equal(l.length, 1);
});

test('Kundenbuch: Punzen lassen zwei Einträge, das Gewicht genau einen, und kein Merkmal ist überflüssig', async () => {
  const { KUNDENBUCH, PLATINE, GEWICHTE } = await lade('daten.js');
  const regeln = [(r) => / Nov/.test(r[1]), (r) => r[4] === 'Messing', (r) => r[5] === 'Meister', (r) => ['bar', 'Rechn.'].includes(r[6])];
  const punzen = KUNDENBUCH.filter((r) => regeln.every((f) => f(r)));
  assert.equal(punzen.length, 2);
  assert.equal(punzen.filter((r) => r[7] === PLATINE).length, 1);
  regeln.forEach((_, i) => assert.ok(KUNDENBUCH.filter((r) => r[7] === PLATINE && regeln.every((f, k) => k === i || f(r))).length > 1, 'Merkmal ' + i));
  const summen = new Set([0]); for (const g of GEWICHTE) for (const s of [...summen]) summen.add(s + g);
  for (const r of KUNDENBUCH) if (r[7] <= 405) assert.ok(summen.has(r[7]), 'wägbar: ' + r[7]);
});

test('Ladenuhren: nur eine Uhrzeit passt zum Zettel', async () => {
  const { LADENUHREN, MEISTER } = await lade('daten.js'), t = LADENUHREN.map(([h, m]) => h * 60 + m), l = new Set();
  const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
  for (const p of perm([0, 40, -35, null])) { const s = new Set(p.flatMap((o, i) => (o === null ? [] : [(t[i] - o + 720) % 720]))); if (s.size === 1) l.add([...s][0]); }
  assert.deepEqual([...l], [MEISTER.min]);
});

test('Kapitel ist von Anfang bis Ende spielbar, auch wenn das Meisterstück zuerst aufgeht', async () => {
  const raum = (await lade('raum.js')).default, d = await lade('daten.js');
  for (const umgekehrt of [false, true]) {
    const z = raum.start(), inv = new Set(), bew = new Set(), gel = new Set(); let zeit = 0, filme = [], ende = null, strafe = 0;
    const ctx = {
      z, jetzt: () => zeit, hat: (g) => inv.has(g), nimm: (g) => { assert.ok(raum.gegenstaende[g], g); inv.add(g); }, verbrauche: (g) => inv.delete(g),
      beweis: (b) => { assert.ok(raum.beweise[b], b); bew.add(b); }, hatBeweis: (b) => bew.has(b),
      geloest: (r) => { assert.ok(raum.raetsel.some((x) => x.id === r), r); gel.add(r); }, istGeloest: (r) => gel.has(r),
      sage() {}, melde() {}, szene: (s) => assert.ok(raum.szenen[s]), oeffne: (n) => assert.ok(raum.nahansichten[n], n), schliesse() {},
      film: (f, dann) => { assert.ok(raum.filme[f], f); filme.push(f); if (dann?.aktion) raum.aktionen[dann.aktion](ctx, {}); }, strafe: (s) => { strafe += s; }, abschluss: (i) => { ende = i; },
    };
    const tu = (n, x = {}) => raum.aktionen[n](ctx, x);
    tu('tuer'); assert.equal(z.tuer, false);
    tu('rad', { p: 0, r: 'A' }); assert.equal(z.rad[0], null, 'ohne Räderkasten keine Räder');
    assert.equal(tu('nummer', { code: '374' }).ok, false); assert.equal(strafe, 30);
    const [z0] = d.KUNDENBUCH.filter((r) => / Nov/.test(r[1]) && r[4] === 'Messing' && r[5] === 'Meister' && r[6] === 'bar' && r[7] === d.PLATINE);
    tu('nummer', { code: String(z0[0]) }); tu('nummer', { code: String(z0[0]) });
    if (!umgekehrt) tu('schrift', { c: 'e' });
    const wahl = {}; for (const [k, v] of Object.entries(d.RAEDER)) wahl[v] = k;
    [30, 46, 12, 48].forEach((n, p) => tu('rad', { p, r: wahl[n] })); tu('lauf'); assert.equal(z.lauf.art, 'klemmt');
    zeit += 6000; raum.takt(ctx); assert.ok(!gel.has('werk'));
    tu('rad', { p: 0, r: wahl[16] }); tu('lauf'); zeit += 6000; raum.takt(ctx); raum.takt(ctx); assert.ok(gel.has('werk'));
    tu('tuer'); assert.ok(z.tuer);
    d.BAEDER.forEach((f, s) => tu('schale', { s, f })); tu('probe'); assert.ok(!z.probe.ok);
    while (z.dauer < d.ENTWICKELN) tu('dauer', { d: 30 });
    tu('probe'); assert.ok(z.probe.ok); for (let i = 0; i < 30; i++) tu('wiegen');
    assert.ok(inv.has('fotoBahnhof') && inv.has('fotoLaden'));
    const m = () => tu('meister', { ...d.MEISTER }), a = () => tu('alibi', d.FOTO), k = () => tu('tippfoto', { x: .689, y: .784 });
    for (const f of umgekehrt ? [m, a, k] : [a, k, m]) { assert.equal(ende, null); f(); }
    if (umgekehrt) { assert.equal(ende, null); tu('schrift', { c: 'e' }); }
    assert.ok(ende); assert.equal(gel.size, raum.raetsel.length); assert.equal(filme.filter((f) => f === 'ende').length, 1);
  }
});
