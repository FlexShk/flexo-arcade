// Testet den Server mit echten Verbindungen, ohne Browser. Start: npm test
const { test } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('child_process');
const fs = require('fs');
const net = require('net');
const path = require('path');
const WebSocket = require('ws');

const ROOT = path.join(__dirname, '..');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(cond, ms = 5000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(20)) { const v = cond(); if (v) return v; }
  return cond();
}
const freePort = () => new Promise((r) => { const s = net.createServer().listen(0, () => { const { port } = s.address(); s.close(() => r(port)); }); });

async function startServer(t, env = {}) {
  const port = await freePort();
  // LICHT_URL zeigt ins Leere, damit der Test nie die echte LED-Leiste schaltet
  const p = spawn(process.execPath, ['server.js'], { cwd: ROOT, env: { ...process.env, IDLE_CMD: '', HTTPS_PORT: '', ...env, PORT: port, LICHT_URL: 'http://127.0.0.1:9/' } });
  const srv = { port, out: '', alive: () => p.exitCode === null };
  for (const s of [p.stdout, p.stderr]) s.on('data', (d) => { srv.out += d; });
  t.after(() => p.kill());
  assert.ok(await until(() => srv.out.includes('Handys:')), 'Server startet nicht: ' + srv.out);
  srv.connect = async (hello) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}`);
    ws.log = [];
    ws.on('message', (m) => ws.log.push(JSON.parse(m)));
    ws.on('error', () => {});
    ws.say = (m) => ws.send(JSON.stringify(m));
    ws.got = (type, ms) => until(() => ws.log.find((m) => m.t === type), ms);
    t.after(() => ws.terminate());
    await new Promise((r) => ws.on('open', r));
    if (hello) ws.say({ t: 'hello', ...hello });
    return ws;
  };
  srv.tv = async (game) => { const ws = await srv.connect({ role: 'display', game }); await ws.got('count'); return ws; };
  srv.phone = async (resumeId) => { const ws = await srv.connect({ role: 'controller', resumeId }); ws.id = (await ws.got('welcome')).id; return ws; };
  return srv;
}

for (const g of JSON.parse(fs.readFileSync(path.join(ROOT, 'public/games/games.json'), 'utf8')).filter((x) => !x.soon)) {
  test(`${g.name}: vom Handy starten, Seiten vorhanden, beitreten`, async (t) => {
    const srv = await startServer(t);
    const menu = await srv.tv(null), phone = await srv.phone();
    phone.say({ t: 'launch', game: g.id });
    for (const [ws, page] of [[menu, 'display'], [phone, 'controller']]) {
      const url = (await ws.got('goto'))[page];
      assert.equal((await fetch(`http://127.0.0.1:${srv.port}${url}`)).status, 200, url);
    }
    const tv = await srv.tv(g.id);
    phone.say({ t: 'join', name: 'Anna', char: 1 });
    assert.equal((await tv.got('join')).id, phone.id);
  });
}

test('Handy mit toter Verbindung bekommt seinen Spieler zurück', async (t) => {
  const srv = await startServer(t);
  const tv = await srv.tv('kart'), old = await srv.phone();
  old.say({ t: 'join', name: 'Anna' });
  await tv.got('join');
  old._socket.pause(); // wie ein gesperrtes Handy: offen, antwortet aber nicht
  const back = await srv.phone(old.id);
  assert.equal(back.id, old.id);
  back.say({ t: 'join', name: 'Anna' });
  await wait(3300);
  assert.equal(tv.log.filter((m) => m.t === 'join').length, 2);
  assert.ok(!tv.log.some((m) => m.t === 'leave'), 'Spieler darf zwischendurch nicht rausfliegen');
});

test('Handy übernimmt und tritt nicht bei: alter Spieler verschwindet', async (t) => {
  const srv = await startServer(t);
  const tv = await srv.tv('kart'), old = await srv.phone();
  old.say({ t: 'join', name: 'Anna' });
  await tv.got('join');
  old._socket.pause();
  await srv.phone(old.id);
  assert.equal((await tv.got('leave')).id, old.id);
});

test('Zweiter Tab mit gleicher Nummer verdrängt ein aktives Handy nicht', async (t) => {
  const srv = await startServer(t);
  const a = await srv.phone(), b = await srv.phone(a.id);
  assert.notEqual(b.id, a.id);
  assert.equal(a.readyState, WebSocket.OPEN);
});

test('Auto-Aus: im Rennen nie, nach Abbruch ins Menü schon', async (t) => {
  const srv = await startServer(t, { IDLE_MINUTES: '0.01', IDLE_CMD: 'echo' });
  const kart = await srv.tv('kart');
  kart.say({ t: 'phase', phase: 'race' });
  srv.out = '';
  await wait(1800);
  assert.ok(!srv.out.includes('schalte ab'), 'darf im Rennen nicht abschalten');
  kart.say({ t: 'menu' });
  await kart.got('goto');
  await srv.tv(null);
  assert.ok(await until(() => srv.out.includes('schalte ab')), 'muss im Menü abschalten');
});

test('Kaputte Anfragen und Nachrichten bringen den Server nicht um', async (t) => {
  const srv = await startServer(t);
  const s = net.connect(srv.port, '127.0.0.1'); s.on('error', () => {});
  s.write('GET // HTTP/1.1\r\nHost: x\r\n\r\n');
  const ws = await srv.phone();
  for (const m of ['null', '5', 'kein json', '{"t":"join","name":{"toString":1}}', '{"t":"hello","role":"controller","resumeId":"x"}']) ws.send(m);
  (await srv.connect())._socket.write(Buffer.from([0xff, 0xff, 0, 0, 0, 0, 0]));
  await wait(400);
  s.destroy();
  assert.ok(srv.alive(), srv.out);
  assert.equal((await fetch(`http://127.0.0.1:${srv.port}/info`)).status, 200);
});

test('setup-vm.sh und update.sh kopieren alle Dateien, die der Server lädt', () => {
  const needed = [...fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8').matchAll(/require\('\.\/(\w+)'\)/g)].map((m) => m[1] + '.js');
  for (const script of ['setup-vm.sh', 'update.sh']) {
    const text = fs.readFileSync(path.join(ROOT, 'deploy', script), 'utf8');
    for (const f of needed) assert.ok(text.includes(`"$SRC/${f}"`), `${f} fehlt in ${script}`);
  }
});
