// Spielkern des Escape-Rooms: Ablauf, geteiltes Wissen, Speichern. Ohne Browser.
const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { pathToFileURL } = require('url');
const fs = require('fs');
// Die Dateien sind Browser-Module (.js ohne "type"), Node erkennt die import-Zeilen selbst
const lade = (p) => import(pathToFileURL(path.join(__dirname, '../public/games/escape', p)).href);

async function beispielfall() {
  return { beispiel: { ...(await lade('faelle/beispiel/fall.js')).default, id: 'beispiel', module: { kammer: (await lade('faelle/beispiel/kammer/raum.js')).default } } };
}

test('Beispielraum: beitreten, falscher und richtiger Code, Hinweis, Speichern, Abschluss', async () => {
  const { Spiel } = await lade('engine/kern.js');
  const faelle = await beispielfall();
  const post = [];
  const neu = () => new Spiel({ faelle, senden: (id, m) => post.push({ id, ...m }) });
  const s = neu();
  s.beitreten(1, 'Anna'); s.beitreten(2, 'Bert');
  s.nachricht(1, { a: 'fall', fall: 'beispiel' });
  assert.ok(s.nachricht(1, { a: 'figur', figur: 2 })); assert.ok(!s.nachricht(2, { a: 'figur', figur: 2 }));
  assert.ok(s.nachricht(1, { a: 'start', raum: 'kammer' }));
  assert.notEqual(s.spieler.get(1).figur, s.spieler.get(2).figur, 'jede Figur nur einmal');
  assert.equal(s.sicht(1).film.karten.length, 1);
  s.nachricht(1, { a: 'film', i: 0 }); s.nachricht(2, { a: 'film', i: 0 });
  assert.equal(s.S.film, null);
  s.takt();
  s.nachricht(2, { a: 'tu', name: 'truhe', daten: { code: '11' }, n: 5 });
  assert.deepEqual(post.at(-1), { id: 2, t: 'antwort', n: 5, erg: { ok: false } });
  s.nachricht(1, { a: 'hinweis', raetsel: 'truhe', stufe: 1 }); s.nachricht(2, { a: 'hinweis', raetsel: 'truhe', stufe: 1 });
  assert.equal(s.r.strafe, 60, 'gleichzeitig angeforderter Hinweis zählt einmal');

  const t = neu(); t.staende.beispiel = s.sichern(); t.beitreten(9, 'Anna'); t.waehleFall('beispiel');
  assert.ok(t.nachricht(9, { a: 'fortsetzen' }));
  assert.equal(t.r.zeit, 1); assert.equal(t.r.z.versuche, 1);
  t.nachricht(9, { a: 'tu', name: 'truhe', daten: { code: '67' }, n: 1 });
  assert.deepEqual(t.S.beweise, ['bsp_quittung']);
  t.nachricht(9, { a: 'film', i: 0 });
  assert.equal(t.S.phase, 'abschluss');
});

test('Getrenntes Handy behält kurz seinen Wissensanteil, danach rückt das andere nach', async () => {
  const { Spiel } = await lade('engine/kern.js');
  const faelle = await beispielfall();
  let zeit = 0;
  const s = new Spiel({ faelle, jetzt: () => zeit });
  s.beitreten(1, 'Anna'); s.beitreten(2, 'Bert'); s.waehleFall('beispiel'); s.starten('kammer');
  s.verlassen(1);
  assert.equal(s.sicht(2).anzahl, 2);
  zeit = 20000;
  assert.equal(s.sicht(2).anzahl, 1);
  s.beitreten(3, 'Anna');
  assert.equal(s.sicht(3).nummer, 0, 'neuer Tab mit gleichem Namen übernimmt den Platz');
});

// Prüft jeden vorhandenen Raum auf fehlende Bilder, Ansichten und Hinweise
const FAELLE = path.join(__dirname, '../public/games/escape/faelle');
const ordnerIn = (p) => fs.readdirSync(p, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name);
for (const id of ordnerIn(FAELLE).flatMap((f) => ordnerIn(path.join(FAELLE, f)).filter((r) => fs.existsSync(path.join(FAELLE, f, r, 'raum.js'))).map((r) => `${f}/${r}`))) {
  test(`Raum ${id} ist vollständig`, async () => {
    const ordner = path.join(FAELLE, id);
    const def = (await lade(`faelle/${id}/raum.js`)).default, z = def.start();
    assert.deepEqual(JSON.parse(JSON.stringify(z)), z, 'Zustand muss JSON-tauglich sein');
    const bild = (b) => { if (typeof b === 'string' && !/^(\/|\.\.|data:)/.test(b)) assert.ok(fs.existsSync(path.join(ordner, b)), 'Bild fehlt: ' + b); };
    for (const s of Object.values(def.szenen)) {
      bild(typeof s.bild === 'function' ? s.bild(z) : s.bild);
      for (const e of s.ebenen || []) bild(e.bild);
      for (const st of s.stellen) {
        assert.ok(st.nah || st.tu || st.text, 'Stelle ohne Wirkung: ' + st.id);
        if (typeof st.nah === 'string') assert.ok(def.nahansichten[st.nah], 'Nahansicht fehlt: ' + st.nah);
        if (st.tu) assert.ok(def.aktionen[st.tu], 'Aktion fehlt: ' + st.tu);
        assert.ok(st.x >= 0 && st.y >= 0 && st.x + st.b <= 1920 && st.y + st.h <= 1080, 'Stelle außerhalb: ' + st.id);
      }
    }
    for (const x of [...Object.values(def.gegenstaende || {}), ...Object.values(def.beweise || {}), ...Object.values(def.filme || {}).flat(), ...(def.rueckblick || [])]) bild(x.bild);
    for (const r of def.raetsel) assert.equal(r.hinweise.length, 3, 'drei Hinweise: ' + r.id);
  });
}

for (const id of ordnerIn(FAELLE).filter((f) => fs.existsSync(path.join(FAELLE, f, 'fall.js')))) {
  test(`Fall ${id} ist vollständig`, async () => {
    const f = (await lade(`faelle/${id}/fall.js`)).default;
    assert.equal(f.figuren.length, 4);
    for (const x of f.figuren) assert.match(f.portraet(x.id), /^<(svg|img)/);
    for (const d of [f.bild, f.stil].filter(Boolean)) assert.ok(fs.existsSync(path.join(FAELLE, id, d)), 'fehlt: ' + d);
    assert.ok(f.titel && f.zeile && f.text && f.dauer && f.raeume.length);
  });
}
