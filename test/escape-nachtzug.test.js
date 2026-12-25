// SPOILER. Escape-Krimi Winterstein, Raum 3: Rätsel sind eindeutig, der Lösungsweg führt bis zum Ende.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape', p)).href);

function* reihen(l) { if (l.length < 2) { yield l; return; } for (let i = 0; i < l.length; i++) for (const r of reihen([...l.slice(0, i), ...l.slice(i + 1)])) yield [l[i], ...r]; }

test('Tablett: genau eine Lösung, und nur mit beiden Zettelhälften', async () => {
  const D = await lade('faelle/winterstein/raum3/daten.js');
  const A = [(n) => n.anselm === n.kolm + 2, (n, d) => ![d.rotwein, d.cognac, d.milch].includes(n.sandor), (n) => Math.abs(n.pereny - n.sandor) === 2, (n, d) => d.cognac === d.rotwein + 1, (n, d) => d.milch === d.kaffee + 3];
  const B = [(n) => Math.abs(n.nachtigall - n.anselm) === 1, (n, d) => [n.pereny, n.nachtigall].includes(d.rotwein), (n) => n.hadik > 1 && n.hadik < 6, (n, d) => d.kaffee < d.wasser && d.wasser < d.tee, (n, d) => ![d.kaffee, d.tee, d.milch].includes(n.kolm)];
  const nr = (ids) => Object.fromEntries(ids.map((x, i) => [x, i + 1]));
  const namen = [...reihen(Object.keys(D.GAESTE))].map(nr), drinks = [...reihen(Object.keys(D.GETRAENKE))].map(nr);
  const loesungen = (regeln) => { const l = []; for (const n of namen) for (const d of drinks) if (regeln.every((r) => r(n, d))) l.push([n, d]); return l; };
  assert.deepEqual(loesungen([...A, ...B]), [[nr(D.PLAN.n), nr(D.PLAN.d)]]);
  assert.ok(loesungen(A).length > 20); assert.ok(loesungen(B).length > 20);
});

test('Uhrzeit folgt aus Fahrplan, Verspätung und Kilometer', async () => {
  const D = await lade('faelle/winterstein/raum3/daten.js');
  const min = (s) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3)), z = D.ZUEGE.find((q) => q[0] === 'D 38');
  const t = min(z[1]) + 6 + (75 - 55.5) / (75 - 49) * (min(z[3]) - min(z[1]));
  assert.equal(`${Math.floor(t / 60)}${t % 60}`, D.ZEIT);
});

test('Lösungsweg bis zum Abschluss', async () => {
  const { Spiel } = await lade('engine/kern.js'), D = await lade('faelle/winterstein/raum3/daten.js');
  const fall = (await lade('faelle/winterstein/fall.js')).default, raum = (await lade('faelle/winterstein/raum3/raum.js')).default;
  const post = [], s = new Spiel({ faelle: { w: { ...fall, id: 'w', module: { raum3: raum } } }, senden: (id, m) => post.push(m) });
  s.beitreten(1, 'A'); s.beitreten(2, 'B'); s.waehleFall('w'); assert.ok(s.starten('raum3'));
  const film = () => { for (let n = 0; s.S.film && n < 40; n++) s.nachricht(1, { a: 'film', i: s.S.film.i }); };
  const tu = (name, daten) => { s.nachricht(1, { a: 'tu', name, daten, n: 1 }); return post.filter((m) => m.t === 'antwort').at(-1).erg?.ok; };
  film();
  assert.equal(tu('koffer', { wort: D.WORT }), false, 'ohne Abteil kein Koffer');
  for (const a of ['n', 'd']) D.PLAN[a].forEach((w, i) => tu('plan', { a, i, w }));
  assert.ok(tu('servieren')); film();
  assert.ok(tu('geburt', { zeit: D.ZEIT })); assert.ok(tu('koffer', { wort: D.WORT })); film();
  tu('tippe', { c: 'e' }); assert.ok(tu('vergleich', { b: 'bestellbrief_hoch_e' }));
  assert.ok(tu('brosche', { folge: D.FOLGE })); film();
  assert.equal(tu('anklagen'), false, 'erst nach dem Verhör');
  D.AUSSAGEN.forEach((a, i) => { if (a.b) assert.ok(tu('einwand', { i, b: a.b[0] })); });
  for (const f of D.ANKLAGE) tu('klage', { id: f.id, w: f.richtig, b: 'zugkarte' });
  assert.equal(tu('anklagen'), false); assert.equal(s.r.strafe, 120);
  for (const f of D.ANKLAGE) tu('klage', { id: f.id, b: f.belege[0] });
  assert.ok(tu('anklagen')); film();
  assert.equal(s.S.phase, 'abschluss');
  for (const id of fall.uebergabe.raum3) assert.ok(s.S.beweise.includes(id), id);
});
