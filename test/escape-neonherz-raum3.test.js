// Neonherz, Raum 3: einmal komplett durchspielen, ohne Browser. Lösungen kommen aus daten.js.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape', p)).href);

test('Neonherz Raum 3 ist mit den Beweisen aller Räume lösbar', async () => {
  const { Spiel } = await lade('engine/kern.js'), D = await lade('faelle/neonherz/raum3/daten.js');
  const raum3 = (await lade('faelle/neonherz/raum3/raum.js')).default, fall = (await lade('faelle/neonherz/fall.js')).default;
  const s = new Spiel({ faelle: { neonherz: { ...fall, id: 'neonherz', module: { raum3 } } } });
  s.beitreten(1, 'Anna'); s.waehleFall('neonherz'); s.starten('raum3');
  const film = () => { while (s.S.film) s.nachricht(1, { a: 'film', i: s.S.film.i }); };
  const tu = (name, daten) => { s.nachricht(1, { a: 'tu', name, daten, n: 1 }); film(); };
  film();
  tu('pultStart'); assert.ok(!s.r.z.show);
  D.pultSoll.forEach((z, t) => z.forEach((an, k) => tu('pultTaste', { t, k, an }))); tu('pultStart'); assert.ok(s.r.z.show);
  D.tanzWeg().forEach((r, t) => { tu('schritt', { r, t }); tu('schritt', { r, t }); }); // Doppeltipp zählt einmal
  assert.ok(s.r.z.boden);
  tu('teller'); assert.ok(!s.r.z.buero);
  tu('kassette', { id: D.KASSETTE_RICHTIG }); tu('teller'); assert.ok(s.r.z.buero);
  tu('tresor', { zahlen: D.TRESOR_SOLL }); tu('abspielen', D.MASCHINE_SOLL);
  D.STREIFEN.forEach((_, i) => tu('streifen', { i: 7 - i })); assert.ok(!s.r.z.band);
  D.STREIFEN.forEach((_, i) => tu('streifen', { i })); assert.ok(s.r.z.band && !s.r.z.finale);
  tu('video', { zeiten: D.VIDEO_SOLL }); assert.ok(s.r.z.finale);
  for (const [id, f] of Object.entries(D.FRAGEN)) {
    assert.ok(f.belege.every((b) => Object.values(fall.uebergabe).flat().includes(b)), 'Beleg unbekannt: ' + id);
    tu('anklageWahl', { id, wahl: f.soll }); tu('anklageBeweis', { id, beweis: 'schluessel_metropol' });
  }
  tu('anklagen'); assert.equal(s.r.strafe, 120); assert.equal(s.S.phase, 'spiel');
  for (const [id, f] of Object.entries(D.FRAGEN)) tu('anklageBeweis', { id, beweis: f.belege[0] });
  tu('anklagen'); assert.equal(s.S.phase, 'abschluss');
  assert.deepEqual(raum3.raetsel.map((r) => r.id).sort(), [...s.r.geloest].sort());
});

test('Neonherz Raum 3: Kassetten und Uhren sind eindeutig', async () => {
  const D = await lade('faelle/neonherz/raum3/daten.js');
  const sek = (t) => t.split(':').reduce((a, b) => a * 60 + Number(b), 0), z = Object.fromEntries(D.ZAEHLER);
  const bekannt = D.SENDEPLAN.slice(0, 5).reduce((a, x) => a + sek(x[2]), 0) - 60, luecke = sek(D.SENDEPLAN[6][0]) - bekannt;
  assert.deepEqual(D.KASSETTEN.filter((k) => sek(z[k.bis]) - sek(z[k.von]) === luecke).map((k) => k.id), [D.KASSETTE_RICHTIG]);
  for (const b of Object.values(D.BAENDER)) assert.equal(b.szenen.find((x) => x.art === 'konfetti').von - b.fehler, 0);
  const tuer = D.BAENDER.tuer, bei = (art) => D.uhr(tuer.szenen.find((x) => x.art === art).von - tuer.fehler);
  assert.deepEqual([D.uhr(D.min('01:32') - D.BAENDER.bar.fehler), bei('harryraus'), bei('harryzurueck')], D.VIDEO_SOLL);
});
