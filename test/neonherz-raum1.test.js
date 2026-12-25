// Neonherz, Raum 1: Jedes Rätsel hat genau eine Lösung, und kein Handy kann es bei zwei Spielern allein lösen.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape', p)).href);
const daten = () => lade('faelle/neonherz/raum1/daten.js');
const perm = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perm([...a.slice(0, i), ...a.slice(i + 1)]).map((r) => [x, ...r])));
const P4 = perm([0, 1, 2, 3]), P5 = perm([0, 1, 2, 3, 4]);

test('Steckfeld', async () => {
  const D = await daten();
  const regeln = [[(s) => ![0, 1].includes(s.find((x) => x[0] === 2)[1]), (s) => s[2][1] < 2 && s[2][0] !== 0, (s) => s[1][0] !== 2], [(s) => s.find((x) => x[0] === 1)[1] === 3, (s) => s[0][1] < s[2][1]]];
  const loes = (r) => P4.flatMap((q) => P4.map((z) => q.map((x, i) => [x, z[i]]))).filter((s) => r.every((f) => f(s)));
  assert.deepEqual(loes(regeln.flat()), [['rot', 'gelb', 'blau', 'gruen'].map((f) => D.STECK[f])]);
  for (const r of regeln) assert.ok(loes(r).length > 5);
});
test('Schnitte: sichtbar, und nur gemeinsame Sprünge sind echt', async () => {
  const D = await daten();
  for (const s of [0, 1]) {
    const b = D.brummen(s);
    for (const o of [...D.SCHNITTE, ...D.SPURFEHLER[s]]) assert.ok(Math.abs(b(o) - b(o - 1e-6)) > 1, `Sprung ${o} zu klein`);
    for (const o of D.SPURFEHLER[1 - s]) assert.ok(Math.abs(b(o) - b(o - 1e-6)) < .01);
  }
  const alle = [...D.SCHNITTE, ...D.SPURFEHLER.flat()].sort((a, b) => a - b);
  alle.forEach((o, i) => i && assert.ok(o - alle[i - 1] >= 5, `${o} zu nah am Nachbarn`));
});
test('Herkunft: Wortlaut allein reicht nicht, mit Hintergrund ist sie eindeutig', async () => {
  const D = await daten(), ab = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - b[i]), 0);
  D.STUECKE.forEach((st, i) => {
    const wort = D.INTERVIEWS.filter((v) => v.text.toLowerCase().includes(st.text.replace(/\.$/, '').toLowerCase()));
    assert.ok(wort.length >= 2, st.text);
    const orte = Object.entries(D.GERAEUSCHE).map(([n, k]) => [ab(k, st.klang), n]).sort((a, b) => a[0] - b[0]);
    assert.ok(orte[0][0] <= 5 && orte[1][0] >= orte[0][0] + 7, 'Klangbild unklar: ' + st.text + JSON.stringify(orte));
    assert.deepEqual(wort.filter((v) => v.ort === orte[0][1]).map((v) => v.nr), [D.HERKUNFT[i]]);
  });
});
test('Mischung', async () => {
  const D = await daten(), l = [];
  for (let v = 0; v <= 10; v += 2) for (let d = 0; d <= 10; d++) for (let s = 0; s < d; s++) {
    const g = v / 2, c = g - 2, b = (d + s) / 2, m = [d, b, s, g, c, v];
    if (c >= 0 && Number.isInteger(b) && new Set(m).size === 6 && Math.max(...m) === v && m.reduce((a, x) => a + x) === D.SUMME) l.push(m);
  }
  assert.deepEqual(l, [D.MIX]);
});
test('Schritte', async () => {
  const D = await daten(), namen = Object.keys(D.PUNKTE);
  const passt = (ziel, mikros) => namen.filter((n) => mikros.every((m) => D.pegel(n, m) === D.pegel(ziel, m)));
  for (const w of D.WEG) assert.deepEqual(passt(w, [0, 1, 2, 3, 4]), [w]);
  for (const t of [[0, 2, 4], [1, 3]]) assert.ok(D.WEG.some((w) => passt(w, t).length > 1));
});
test('Studiobuch', async () => {
  const D = await daten(); // Kunden: 0 Falk 1 Chor 2 Blas 3 Werbung 4 Hörspiel; Farben: 0 rot 1 blau 2 grün 3 gelb 4 weiß
  const A = [(d) => d[0] === 4, (d) => d[2] === d[1] + 1, (d, n, f) => n[f[0]] === 4, (d, n) => n[4] === 0, (d, n) => n[0] === n[2] + 1];
  const B = [(d, n, f) => d[f[2]] === d[f[1]] + 1, (d, n, f) => d[f[3]] === 0, (d) => d[3] === 2, (d, n) => n[d.indexOf(1)] < n[d.indexOf(0)]];
  const loes = (r) => { const l = []; for (const d of P5) for (const n of P5) for (const f of P5) if (r.every((x) => x(d, n, f))) l.push([D.NUMMERN[n[0]], Object.keys(D.ETIKETTEN)[f.indexOf(0)]]); return l; };
  assert.deepEqual(loes([...A, ...B]), [D.KARTON]);
  for (const h of [A, B]) assert.ok(new Set(loes(h).map(String)).size > 5);
});
