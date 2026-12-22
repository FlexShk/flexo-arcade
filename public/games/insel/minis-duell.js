// Flexo Inselhüpfer – zwei Minispiele, in denen alle direkt gegeneinander spielen:
// Heiße Bombe (weiterwerfen, bevor sie platzt) und Sumo-Schwimmreifen (von der Insel schubsen).
// Die Kulissen werden einmal gemalt und danach nur kopiert, bewegt wird nur, was sich wirklich bewegt.
import { W, H, clamp, lerp, easeOut, rnd, pick, shuffle, seeded, text, emoji, panel, token, palm, header } from './gfx.js';
import { figur } from './figuren.js';

const TAU = Math.PI * 2;
function layer(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  fn(c.getContext('2d')); return c;
}
function disc(g, x, y, rx, ry, fill) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); }
function glow(rgb) { // weicher Lichtfleck, klein gemalt und groß kopiert
  return layer(128, 128, (c) => {
    const gr = c.createRadialGradient(64, 64, 2, 64, 64, 64);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.4, `rgba(${rgb},.42)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = gr; c.fillRect(0, 0, 128, 128);
  });
}
function shine(g, img, x, y, r, a = 1) {
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = clamp(a, 0, 1);
  g.drawImage(img, x - r, y - r, r * 2, r * 2);
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function nameTag(g, p, x, y) {
  g.font = '900 30px system-ui, "Segoe UI", Roboto, sans-serif';
  const w = Math.min(230, g.measureText(p.name).width) + 44;
  panel(g, x - w / 2, y - 24, w, 46, 23, 'rgba(27,27,58,.85)');
  g.strokeStyle = p.color; g.lineWidth = 4; g.stroke();
  text(g, p.name, x, y, 30, '#fff', 'center', false, 900, 230);
}

// Kleine Teilchen: Funken, Rauch, Wassertropfen
function particles() {
  let list = [];
  return {
    add(o) { if (list.length < 260) list.push({ vx: 0, vy: 0, grav: 0, grow: 0, age: 0, ...o }); },
    update(dt) {
      for (const p of list) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.r = Math.max(0.1, p.r + p.grow * dt); }
      list = list.filter((p) => p.age < p.life);
    },
    draw(g) {
      for (const p of list) { g.globalAlpha = (1 - p.age / p.life) * (p.a ?? 1); disc(g, p.x, p.y, p.r, p.r, p.color); }
      g.globalAlpha = 1;
    },
  };
}

// ---------------------------------------------------------------- Heiße Bombe
const SEATS = [[330, 830, 1.75], [720, 640, 1.5], [1200, 640, 1.5], [1590, 830, 1.75]];
const FIRE = { x: 960, y: 890 };
let beachImg = null, warm = null, red = null, bulbs = [];

// Große Palme im Vordergrund: geringelter Stamm, gefiederte Blätter
function bigPalm(c, x, y, dir) {
  c.save(); c.translate(x, y); c.scale(dir, 1); c.lineCap = 'round';
  disc(c, 0, 6, 90, 20, 'rgba(50,20,45,.4)');
  for (let i = 0; i <= 26; i++) { const k = i / 26; disc(c, -40 * Math.sin(k * 2.6) + k * 30, -k * 420, 30 - k * 11, 13, i % 2 ? '#7a4634' : '#9c6040'); }
  c.translate(9, -425);
  for (const [a, l, dark] of [[-2.7, 230, 1], [-0.45, 250, 1], [-1.9, 190, 1], [-1.2, 210, 1], [2.75, 220, 0], [0.3, 240, 0], [-2.3, 225, 0], [-0.85, 235, 0], [-1.55, 170, 0]]) {
    const ex = Math.cos(a) * l, ey = Math.sin(a) * l * 0.75 + 70, mx = Math.cos(a) * l * 0.55, my = Math.sin(a) * l * 0.75 - 45;
    const at = (k) => [2 * (1 - k) * k * mx + k * k * ex, 2 * (1 - k) * k * my + k * k * ey];
    c.strokeStyle = dark ? '#1f6b52' : '#2f9a5c'; c.lineWidth = 11;
    for (let k = 0.08; k < 1; k += 0.055) { const [px, py] = at(k), f = 56 * Math.sin(Math.PI * Math.min(1, k * 0.8 + 0.2)) + 12, s = Math.sign(ex) || 1; c.beginPath(); c.moveTo(px, py); c.lineTo(px + s * f * 0.45, py + f); c.moveTo(px, py); c.lineTo(px + s * f * 0.8, py - f * 0.3); c.stroke(); }
    c.strokeStyle = dark ? '#2c8a63' : '#74d07a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
  }
  for (const [dx, dy] of [[-20, 12], [18, 14], [0, 26]]) { disc(c, dx, dy, 19, 19, '#5e3327'); disc(c, dx - 5, dy - 6, 6, 5, '#96604a'); }
  c.restore();
}

function beach() {
  const r = seeded(77);
  return layer(W, H, (c) => {
    let gr = c.createLinearGradient(0, 0, 0, 520);
    gr.addColorStop(0, '#1a1650'); gr.addColorStop(0.45, '#573089'); gr.addColorStop(0.78, '#d9568a'); gr.addColorStop(1, '#ffb066');
    c.fillStyle = gr; c.fillRect(0, 0, W, 520);
    for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + r() * 0.7; disc(c, r() * W, 105 + r() * 200, 1 + r() * 2, 1 + r() * 2, '#fff'); }
    c.globalAlpha = 1;
    // untergehende Sonne mit Schein
    gr = c.createRadialGradient(960, 440, 40, 960, 440, 420);
    gr.addColorStop(0, 'rgba(255,236,160,.95)'); gr.addColorStop(0.22, 'rgba(255,190,110,.55)'); gr.addColorStop(1, 'rgba(255,150,110,0)');
    c.fillStyle = gr; c.fillRect(400, 0, 1120, 520);
    disc(c, 960, 432, 82, 82, '#fff0b0');
    // Wolkenbänder
    for (const [x, y, s] of [[330, 300, 1.2], [1530, 250, 1.4], [1220, 350, 0.8], [640, 215, 0.8]]) {
      c.globalAlpha = 0.5;
      for (const [dx, dy, rx, ry] of [[0, 0, 130, 17], [-50, -15, 60, 20], [35, -20, 72, 25], [110, 6, 75, 12]]) disc(c, x + dx * s, y + dy * s, rx * s, ry * s, '#ff93a6');
      c.globalAlpha = 1;
    }
    // ferne Inseln
    c.fillStyle = '#6b3a86';
    c.beginPath(); c.moveTo(80, 470); c.quadraticCurveTo(210, 350, 330, 420); c.quadraticCurveTo(410, 380, 540, 470); c.fill();
    c.beginPath(); c.moveTo(1380, 470); c.quadraticCurveTo(1510, 390, 1600, 425); c.quadraticCurveTo(1730, 330, 1880, 470); c.fill();
    // Meer
    gr = c.createLinearGradient(0, 465, 0, 640);
    gr.addColorStop(0, '#f08a86'); gr.addColorStop(0.35, '#8a4f9e'); gr.addColorStop(1, '#35509f');
    c.fillStyle = gr; c.fillRect(0, 465, W, 200);
    // Strand
    const shore = (o) => { c.beginPath(); c.moveTo(0, 610 + o); c.bezierCurveTo(400, 540 + o, 700, 590 + o, 960, 575 + o); c.bezierCurveTo(1300, 555 + o, 1600, 600 + o, W, 560 + o); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); };
    shore(-14); c.fillStyle = 'rgba(255,235,225,.75)'; c.fill();
    shore(-4); c.fillStyle = '#a56b62'; c.fill();
    shore(22);
    gr = c.createLinearGradient(0, 580, 0, H); gr.addColorStop(0, '#cf9468'); gr.addColorStop(1, '#8a5560');
    c.fillStyle = gr; c.fill();
    c.save(); c.clip();
    for (let i = 0; i < 900; i++) { c.globalAlpha = 0.12 + r() * 0.2; disc(c, r() * W, 590 + r() * 490, 1 + r() * 2.6, 1 + r() * 1.4, r() > 0.5 ? '#ffe0b0' : '#5b3348'); }
    c.globalAlpha = 1;
    // Feuerschein im Sand
    c.translate(FIRE.x, FIRE.y); c.scale(1, 0.42);
    gr = c.createRadialGradient(0, 0, 20, 0, 0, 820);
    gr.addColorStop(0, 'rgba(255,214,120,.95)'); gr.addColorStop(0.35, 'rgba(255,170,80,.45)'); gr.addColorStop(1, 'rgba(255,140,60,0)');
    c.fillStyle = gr; c.fillRect(-960, -900, 1920, 1800);
    c.restore();
    // Muscheln und Seesterne
    for (const [e, x, y, s] of [['🐚', 140, 1010, 40], ['⭐', 560, 1030, 34], ['🐚', 1400, 1035, 36], ['🦀', 1800, 1000, 46]]) emoji(c, e, x, y, s);
    // Palmen am Rand mit Lichterkette
    bigPalm(c, 120, 760, 1); bigPalm(c, 1800, 760, -1);
    const A = [150, 330], M = [960, 50], Z = [1770, 330];
    c.strokeStyle = '#35203a'; c.lineWidth = 5; bulbs = [];
    for (const [a, b] of [[A, M], [M, Z]]) {
      const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2 + 95;
      c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(cx, cy, ...b); c.stroke();
      for (let k = 1; k < 9; k++) {
        const q = k / 9, u = 1 - q;
        const x = u * u * a[0] + 2 * u * q * cx + q * q * b[0], y = u * u * a[1] + 2 * u * q * cy + q * q * b[1];
        const col = ['#ff6f91', '#ffd23f', '#5fe3c0', '#7db4ff'][k % 4];
        disc(c, x, y + 20, 14, 17, col); disc(c, x - 4, y + 14, 4, 5, 'rgba(255,255,255,.8)');
        c.fillStyle = '#35203a'; c.fillRect(x - 6, y - 2, 12, 9);
        bulbs.push([x, y + 20]);
      }
    }
  });
}

function campfire(g, t) {
  shine(g, warm, FIRE.x, FIRE.y - 50, 300 + Math.sin(t * 9) * 14 + Math.sin(t * 23) * 8, 0.55);
  disc(g, FIRE.x, FIRE.y + 14, 116, 34, 'rgba(60,25,40,.45)');
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; disc(g, FIRE.x + Math.cos(a) * 98, FIRE.y + 12 + Math.sin(a) * 28, 21, 15, i % 2 ? '#7d6f86' : '#978aa0'); }
  g.lineCap = 'round';
  for (const [a, b, c, d] of [[-66, 14, 58, -16], [66, 14, -58, -16], [-8, 22, 6, -30]]) {
    g.strokeStyle = '#4b2a22'; g.lineWidth = 25; g.beginPath(); g.moveTo(FIRE.x + a, FIRE.y + b); g.lineTo(FIRE.x + c, FIRE.y + d); g.stroke();
    g.strokeStyle = '#8f5534'; g.lineWidth = 15; g.stroke();
  }
  for (const [col, w, h, sp] of [['#ff5a2a', 62, 176, 7], ['#ff9a2e', 45, 134, 9], ['#ffd84a', 29, 92, 11], ['#fff7c8', 14, 50, 13]]) {
    const sway = Math.sin(t * sp) * w * 0.3, hh = h * (1 + Math.sin(t * sp * 1.7) * 0.1), y = FIRE.y + 2;
    g.fillStyle = col; g.beginPath(); g.moveTo(FIRE.x - w, y - 14);
    g.bezierCurveTo(FIRE.x - w * 1.15, y - hh * 0.5, FIRE.x - w * 0.1 + sway * 0.4, y - hh * 0.55, FIRE.x + sway, y - hh);
    g.bezierCurveTo(FIRE.x + w * 0.3 + sway * 0.4, y - hh * 0.6, FIRE.x + w * 1.2, y - hh * 0.5, FIRE.x + w, y - 14);
    g.quadraticCurveTo(FIRE.x, y + 20, FIRE.x - w, y - 14); g.fill();
  }
}

function drawBomb(g, x, y, r, rot, t, heat) {
  shine(g, red, x, y, r * (2.1 + heat * 0.9), 0.35 + heat * 0.6);
  g.save(); g.translate(x, y); g.rotate(rot);
  const gr = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.08, 0, 0, r * 1.05);
  gr.addColorStop(0, '#8f8fc0'); gr.addColorStop(0.35, '#3d3d63'); gr.addColorStop(1, '#17172e');
  g.fillStyle = '#3d3d63'; g.fillRect(-r * 0.3, -r * 1.2, r * 0.6, r * 0.4);
  disc(g, 0, 0, r, r, gr);
  g.globalAlpha = heat * 0.6; disc(g, 0, 0, r, r, '#ff2e2e'); g.globalAlpha = 1;
  g.strokeStyle = '#0e0e20'; g.lineWidth = r * 0.08; g.stroke();
  disc(g, -r * 0.42, -r * 0.48, r * 0.2, r * 0.13, 'rgba(255,255,255,.75)');
  // freches Gesicht
  for (const s of [-1, 1]) {
    disc(g, s * r * 0.34, -r * 0.02, r * 0.2, r * 0.24, '#fff'); disc(g, s * r * 0.3, r * 0.04, r * 0.09, r * 0.12, '#17172e');
    g.strokeStyle = '#ffb020'; g.lineCap = 'round'; g.lineWidth = r * 0.1;
    g.beginPath(); g.moveTo(s * r * 0.58, -r * 0.42); g.lineTo(s * r * 0.16, -r * 0.24); g.stroke();
  }
  g.strokeStyle = '#fff'; g.lineWidth = r * 0.09; g.beginPath(); g.arc(0, r * 0.26, r * 0.32, 0.25, Math.PI - 0.25); g.stroke();
  // Lunte mit Funkenstern
  g.strokeStyle = '#d9b98a'; g.lineWidth = r * 0.13;
  g.beginPath(); g.moveTo(0, -r * 1.2); g.quadraticCurveTo(r * 0.05, -r * 1.65, r * 0.5, -r * 1.6); g.stroke();
  star(g, r * 0.55, -r * 1.6, r * (0.5 + Math.random() * 0.15), r * 0.18, 8, t * 9, '#ffb224');
  star(g, r * 0.55, -r * 1.6, r * 0.28, r * 0.12, 8, -t * 7, '#fffbe0');
  g.restore();
}
function star(g, x, y, r1, r2, n, rot, fill) {
  g.fillStyle = fill; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i / (n * 2)) * TAU, r = i % 2 ? r2 : r1; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath(); g.fill();
}

function bombe(api) {
  const FLY = 0.5, SAFE = 0.8; // nach dem Fangen hat jeder kurz Zeit; ist die Lunte abgelaufen, schrumpft sie auf null
  const st = api.players.map((p, i) => ({ p, i, x: SEATS[i][0], y: SEATS[i][1], s: SEATS[i][2], out: 0, outT: 0, hold: 0, wait: 1, catchT: 9 }));
  const fx = particles();
  let phase = 'start', t = 0, holder = null, from = null, fuse = 0, burnt = 0, fly = 0, outs = 0, boom = null, total = 0;
  const alive = () => st.filter((s) => !s.out);
  const hands = (s) => ({ x: s.x, y: s.y - 206 * s.s });
  function ui() {
    const list = alive();
    for (const s of list) {
      const hot = phase === 'play' && holder === s && !fly;
      api.sendUi(s.p, { mode: 'bomb', hot, targets: list.filter((o) => o !== s).map((o) => ({ i: o.i, name: o.p.name, emoji: o.p.emoji, color: o.p.color })) });
    }
  }
  function nextBomb() { phase = 'play'; t = 0; burnt = 0; fuse = rnd(7, 15); holder = pick(alive()); from = null; fly = 0; take(holder); }
  function take(s) { s.hold = 0; s.catchT = 0; s.wait = rnd(0.55, 1.5); if (s.p.cpu && Math.random() < 0.12) s.wait += 1; ui(); if (api.buzz) api.buzz(s.p, 180); }
  function toss(s, to) {
    if (phase !== 'play' || holder !== s || fly || !to || to === s || to.out) return;
    from = s; holder = to; fly = 1e-6; ui();
  }
  function explode() {
    const s = holder, h = hands(s);
    s.out = ++outs; s.outT = 0; phase = 'boom'; t = 0; boom = { ...h, s };
    for (let i = 0; i < 46; i++) { const a = rnd(0, TAU), v = rnd(200, 950); fx.add({ x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, grav: 900, r: rnd(5, 14), grow: -8, life: rnd(0.5, 1.2), color: pick(['#ffd23f', '#ff7a2a', '#fff3b0', '#ff4f8b']) }); }
    for (let i = 0; i < 26; i++) { const a = rnd(0, TAU), v = rnd(40, 260); fx.add({ x: h.x, y: h.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 70, r: rnd(26, 58), grow: 32, life: rnd(0.9, 2), a: 0.55, color: pick(['#5b4d66', '#7d6f86', '#3d3348']) }); }
    if (api.buzz) api.buzz(s.p, 700);
    if (api.blitz) api.blitz([255, 110, 0]);
    api.sendUi(s.p, { mode: 'msg', emoji: '💥', title: 'BUMM!', text: 'Dich hat es erwischt. Schau, wer übrig bleibt!' });
    ui();
  }
  const m = {
    done: false,
    start() { nextBomb(); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (s && msg.a === 'throw') toss(s, st[msg.i | 0]);
    },
    update(dt) {
      t += dt; total += dt; fx.update(dt);
      for (const s of st) { s.catchT += dt; if (s.out) s.outT += dt; }
      if (Math.random() < dt * 9) fx.add({ x: FIRE.x + rnd(-40, 40), y: FIRE.y - 90, vx: rnd(-25, 25), vy: rnd(-190, -90), r: rnd(2, 5), life: rnd(1, 2.2), color: '#ffc85a' });
      if (phase === 'play') {
        burnt += dt;
        const b = bombPos(total);
        fx.add({ x: b.x + 24, y: b.y - 72, vx: rnd(-130, 130), vy: rnd(-210, 20), grav: 520, r: rnd(2, 5), life: rnd(0.2, 0.5), color: pick(['#fff3b0', '#ffb224']) });
        if (fly) { fly += dt / FLY; if (fly >= 1) { fly = 0; take(holder); } return; }
        holder.hold += dt;
        if (holder.p.cpu && holder.hold >= holder.wait) { const o = alive().filter((x) => x !== holder); toss(holder, o.length > 1 && Math.random() < 0.5 ? pick(o.filter((x) => x !== from)) : pick(o)); return; }
        if (burnt >= fuse && holder.hold >= SAFE - (burnt - fuse) * 0.2) explode();
      } else if (phase === 'boom') {
        if (alive().length === 1 && t > 1.4) {
          phase = 'end'; t = 0;
          api.sendUi(alive()[0].p, { mode: 'msg', emoji: '😎', title: 'Überlebt!', text: 'Du bist als Letzter übrig!' });
        } else if (alive().length > 1 && t > 2.4) nextBomb();
      } else if (phase === 'end') {
        const s = alive()[0];
        if (Math.random() < dt * 26) fx.add({ x: s.x + rnd(-170, 170), y: s.y - 400, vx: rnd(-40, 40), vy: rnd(40, 120), grav: 160, r: rnd(5, 10), life: 1.8, color: pick(['#ffd23f', '#ff4f8b', '#5fe3c0', '#7db4ff']) });
        if (t > 2.4) m.done = true;
      }
    },
    draw(g, tt) {
      if (!beachImg) { warm = glow('255,170,80'); red = glow('255,60,40'); beachImg = beach(); }
      g.save();
      if (phase === 'boom' && t < 0.5) { // Wackeln, leicht vergrößert, damit kein Rand sichtbar wird
        const k = (0.5 - t) * 44;
        g.translate(W / 2 + rnd(-k, k), H / 2 + rnd(-k, k)); g.scale(1.045, 1.045); g.translate(-W / 2, -H / 2);
      }
      g.drawImage(beachImg, 0, 0);
      // Sonnenglitzern und Lichterkette
      g.lineCap = 'round'; g.lineWidth = 5; g.strokeStyle = 'rgba(255,240,180,.75)';
      g.beginPath();
      for (let i = 0; i < 9; i++) { const w = (22 + i * 9) * (0.65 + 0.35 * Math.sin(tt * 2.2 + i * 1.9)), x = 960 + Math.sin(tt * 1.1 + i * 2.3) * 20, y = 476 + i * 9.5; g.moveTo(x - w, y); g.lineTo(x + w, y); }
      g.stroke();
      bulbs.forEach(([x, y], i) => shine(g, warm, x, y, 46, 0.4 + 0.3 * Math.sin(tt * 2 + i * 1.7)));
      const playing = phase === 'play';
      let fire = false; // das Feuer steht zwischen hinterer und vorderer Reihe
      for (const s of st.slice().sort((a, b) => a.y - b.y)) {
        if (s.y > 700 && !fire) { campfire(g, tt); fire = true; }
        const has = playing && holder === s && !fly, soon = playing && holder === s && fly;
        const winner = phase === 'end' && !s.out;
        if (has) shine(g, red, s.x, s.y + 10, 210, 0.5 + 0.3 * Math.sin(tt * 12));
        disc(g, s.x, s.y + 26 * s.s, 66 * s.s, 17 * s.s, 'rgba(50,20,45,.4)');
        let y = s.y, rot = Math.sin(tt * 2.2 + s.i * 1.7) * 0.03, sy = 1 + Math.sin(tt * 3.1 + s.i) * 0.012;
        if (has) { rot = Math.sin(tt * 34) * 0.035; sy = 1 - 0.09 * Math.max(0, 1 - s.catchT * 5); }
        if (winner) y -= Math.abs(Math.sin(tt * 6)) * 46;
        if (s.out) { const k = clamp(s.outT / 0.7, 0, 1); y -= Math.sin(k * Math.PI) * 150; rot = k < 1 ? k * TAU : Math.sin(tt * 2.6) * 0.06; }
        figur(g, s.p, s.x, y, s.s, { rot, sy, sx: 2 - sy,
          mood: s.out ? 'russ' : winner ? 'jubel' : has || soon ? 'panik' : phase === 'boom' ? 'jubel' : 'froh',
          arms: has || soon || winner || (playing && from === s && fly && fly < 0.4) ? 'up' : 'ab' });
        if (s.out && s.outT > 0.8) for (let k = 0; k < 3; k++) { // Sternchen kreisen über dem Kopf
          const a = tt * 3 + (k / 3) * TAU; star(g, s.x + Math.cos(a) * 62 * s.s, s.y - 178 * s.s + Math.sin(a) * 14 * s.s, 15, 7, 5, a, '#ffd23f');
        }
        nameTag(g, s.p, s.x, s.y + 62 * s.s);
      }
      if (playing) {
        const b = bombPos(tt), pulse = 0.5 + 0.5 * Math.sin(tt * 11);
        drawBomb(g, b.x, b.y, 54 + pulse * 4, b.rot, tt, pulse * 0.8);
      }
      fx.draw(g);
      if (phase === 'boom' && t < 1.3) {
        const k = easeOut(t / 0.28), fade = clamp((1.3 - t) / 0.35, 0, 1), R = 270 * k;
        g.globalAlpha = fade;
        const x = clamp(boom.x, 300, W - 300), y = Math.max(boom.y, 340);
        star(g, x, y, R * 1.12, R * 0.72, 13, 0.2, '#e8322e'); star(g, x, y, R * 0.94, R * 0.6, 13, 0.3, '#ff9a2e'); star(g, x, y, R * 0.76, R * 0.48, 13, 0.1, '#ffe76a');
        g.save(); g.translate(x, y); g.rotate(-0.1); g.scale(k, k); text(g, 'BUMM!', 0, 0, 118, '#fff'); g.restore();
        g.globalAlpha = 1;
      }
      if (phase === 'boom' && t < 0.16) { g.fillStyle = `rgba(255,250,220,${0.85 * (1 - t / 0.16)})`; g.fillRect(-60, -60, W + 120, H + 120); }
      g.restore();
      header(g, '💣 Heiße Bombe', null);
      const left = alive().length;
      text(g, phase === 'end' ? `${alive()[0].p.name} bleibt übrig!` : playing && !fly ? `${holder.p.name}, schnell weg damit!` : `Noch ${left} dabei`, W - 70, 62, 40, '#fff', 'right', true, 900, 900);
    },
    result: () => st.map((s) => ({ p: s.p, value: s.out || 99, label: s.out ? `als ${s.out}. geplatzt` : 'heil geblieben' })),
  };
  function bombPos(tt) {
    const h = hands(holder);
    if (!fly) return { x: h.x + Math.sin(tt * 37) * 4, y: h.y - 24 + Math.sin(tt * 29) * 3, rot: Math.sin(tt * 21) * 0.1 };
    const a = hands(from), k = clamp(fly, 0, 1), dir = h.x > a.x ? 1 : -1;
    return { x: lerp(a.x, h.x, k), y: Math.max(200, lerp(a.y, h.y, k) - 24 - Math.sin(k * Math.PI) * 190), rot: dir * k * TAU };
  }
  return m;
}

// ---------------------------------------------------------------- Sumo-Schwimmreifen
// Gerechnet wird auf einer runden Insel mit Radius 1, gezeichnet schräg von oben.
const SX = 640, SY = 330, CX = 960, CY = 630, PR = 0.145;
let lagoonImg = null, sandImg = null;

function lagoon() {
  const r = seeded(5);
  return layer(W, H, (c) => {
    let gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#1fa9dc'); gr.addColorStop(1, '#0b74b8'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.save(); c.translate(CX, CY); c.scale(1, SY / SX);
    gr = c.createRadialGradient(0, 0, 420, 0, 0, 1080);
    gr.addColorStop(0, '#8df5df'); gr.addColorStop(0.35, 'rgba(70,221,220,.85)'); gr.addColorStop(1, 'rgba(40,180,225,0)');
    c.fillStyle = gr; c.fillRect(-1100, -1500, 2200, 3000); c.restore();
    // Korallen und Steine unter Wasser
    for (let i = 0; i < 46; i++) {
      const a = r() * TAU, d = 1.2 + r() * 0.5, x = CX + Math.cos(a) * d * SX, y = CY + Math.sin(a) * d * SY;
      c.globalAlpha = 0.2; disc(c, x, y, 18 + r() * 34, 9 + r() * 16, ['#0d6f9e', '#ff7fa0', '#0f8f8a', '#ffb45a'][Math.floor(r() * 4)]);
    }
    c.globalAlpha = 1;
    // Lichtnetz auf dem Wasser
    c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 4;
    for (let i = 0; i < 150; i++) { const x = r() * W, y = 100 + r() * 980, s = 18 + r() * 34; c.beginPath(); c.moveTo(x - s, y); c.quadraticCurveTo(x, y - s * 0.5, x + s, y); c.quadraticCurveTo(x + s * 1.3, y + s * 0.4, x + s * 2, y + 3); c.stroke(); }
    // kleine Nachbarinseln mit Palmen
    for (const [x, y, s, l] of [[150, 300, 1.25, 0.9], [1780, 290, 1.3, 0.1], [1800, 985, 1.1, 0.2], [115, 985, 1.1, 0.8]]) {
      disc(c, x, y + 8, 150 * s, 50 * s, 'rgba(255,255,255,.5)'); disc(c, x, y + 4, 138 * s, 43 * s, '#d9a75c'); disc(c, x, y - 3, 132 * s, 38 * s, '#ffe3a0');
      disc(c, x, y - 7, 78 * s, 20 * s, '#7ccf5a'); disc(c, x - 12, y - 10, 58 * s, 13 * s, '#98e070');
      palm(c, x, y - 6, 1.35 * s, () => l); palm(c, x + (l > 0.5 ? -42 : 42) * s, y, 0.95 * s, () => 1 - l);
    }
  });
}
function sand() { // Oberfläche der Insel, wird beim Schrumpfen nur beschnitten
  const r = seeded(9);
  return layer(SX * 2, SY * 2, (c) => {
    c.translate(SX, SY); c.scale(1, SY / SX);
    const gr = c.createRadialGradient(-150, -230, 40, 0, 0, SX);
    gr.addColorStop(0, '#fff2c4'); gr.addColorStop(0.6, '#ffe09a'); gr.addColorStop(1, '#f2c26c');
    c.fillStyle = gr; c.fillRect(-SX, -SX, SX * 2, SX * 2);
    for (let i = 0; i < 700; i++) { c.globalAlpha = 0.18 + r() * 0.25; disc(c, (r() - 0.5) * SX * 2, (r() - 0.5) * SX * 2, 1.5 + r() * 3, 1.5 + r() * 3, r() > 0.5 ? '#c98f45' : '#fffbe6'); }
    // Sumo-Ring aus geharktem Sand
    c.globalAlpha = 0.5; c.strokeStyle = '#dba850'; c.lineWidth = 7;
    for (const q of [130, 150, 170]) { c.beginPath(); c.arc(0, 0, q, 0, TAU); c.stroke(); }
    c.globalAlpha = 1;
    star(c, 0, 0, 78, 36, 5, -Math.PI / 2, '#ff8a5c'); star(c, 0, 0, 56, 26, 5, -Math.PI / 2, '#ffb07e');
    c.scale(1, SX / SY);
    for (const [e, x, y, s] of [['🐚', -300, 90, 36], ['🐚', 310, -80, 32], ['🌿', -370, -120, 40], ['🐚', 130, 215, 30], ['🌺', 400, 110, 36], ['🌺', -150, -235, 34]]) emoji(c, e, x, y, s);
  });
}

// Schwimmreifen: hintere Hälfte, Figur, vordere Hälfte
function ringHalf(g, r, spin, color, front) {
  const ry = r * 0.52, ir = r * 0.52, iy = ry * 0.46, iyo = -r * 0.09, a0 = front ? 0 : Math.PI, a1 = a0 + Math.PI;
  const half = () => { g.beginPath(); g.ellipse(0, 0, r, ry, 0, a0, a1); g.ellipse(0, iyo, ir, iy, 0, a1, a0, true); g.closePath(); };
  half(); g.fillStyle = '#fff'; g.fill();
  g.fillStyle = color; // Streifen drehen sich mit
  const N = 5, w = TAU / N / 2;
  for (let k = 0; k < N; k++) {
    let b = (((spin + (k * TAU) / N) % TAU) + TAU) % TAU;
    for (const base of [b, b - TAU]) {
      const s = Math.max(a0, base), e = Math.min(a1, base + w);
      if (e <= s) continue;
      g.beginPath(); g.ellipse(0, 0, r, ry, 0, s, e); g.ellipse(0, iyo, ir, iy, 0, e, s, true); g.closePath(); g.fill();
    }
  }
  g.lineCap = 'round';
  if (front) { // Schatten unten, Glanz oben: wirkt rund
    g.strokeStyle = 'rgba(40,20,70,.2)'; g.lineWidth = r * 0.15; g.beginPath(); g.ellipse(0, -r * 0.05, r * 0.93, ry * 0.93, 0, 0.15, Math.PI - 0.15); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * 0.07; g.beginPath(); g.ellipse(0, -r * 0.09, r * 0.74, ry * 0.7, 0, Math.PI * 0.62, Math.PI * 0.86); g.stroke();
  }
  half(); g.strokeStyle = '#35203a'; g.lineWidth = 4; g.stroke();
}

function sumo(api) {
  const ROUNDS = 3, START = Math.PI / 4;
  const st = api.players.map((p, i) => ({ p, i, pts: 0, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, spin: rnd(0, 6), out: false, outT: 0, cool: 0, dash: 0, squash: 0, by: null, byT: 9, skill: rnd(0.75, 1), think: 0, wob: rnd(0, 6) }));
  const fx = particles();
  let round = 0, phase = 'ready', t = 0, rad = 1, news = null, hits = [];
  const px = (x) => CX + x * SX, py = (y) => CY + y * SY;
  const alive = () => st.filter((s) => !s.out);
  function place() {
    const spots = shuffle([0, 1, 2, 3]);
    st.forEach((s, i) => { const a = START + (spots[i] * TAU) / 4; Object.assign(s, { x: Math.cos(a) * 0.62, y: Math.sin(a) * 0.62, vx: 0, vy: 0, out: false, outT: 0, cool: 0, dash: 0, by: null, byT: 9 }); });
  }
  function nextRound() {
    round++; phase = 'ready'; t = 0; rad = 1; news = null; place();
    for (const s of st) api.sendUi(s.p, { mode: 'tilt', title: `Runde ${round} von ${ROUNDS}`, hint: 'Kippen oder gelben Knopf ziehen: so rutschst du.', boost: 'RUMMS!' });
  }
  function boost(s) {
    if (phase !== 'fight' || s.out || s.cool > 0) return;
    let dx = s.tx, dy = s.ty, d = Math.hypot(dx, dy);
    if (d < 0.15) { dx = s.vx; dy = s.vy; d = Math.hypot(dx, dy); }
    if (d < 0.05) { dx = -s.x; dy = -s.y; d = Math.hypot(dx, dy) || 1; } // ohne Richtung: zur Mitte
    s.vx += (dx / d) * 1.35; s.vy += (dy / d) * 1.35; s.cool = 1.8; s.dash = 0.4;
    for (let k = 0; k < 9; k++) fx.add({ x: px(s.x) + rnd(-50, 50), y: py(s.y) + rnd(10, 45), vx: -dx / d * rnd(60, 260), vy: -dy / d * rnd(30, 130) - 30, r: rnd(8, 17), grow: 20, life: 0.55, a: 0.65, color: '#f0cd86' });
  }
  function splash(x, y, n = 30) {
    for (let k = 0; k < n; k++) { const a = rnd(0, TAU), v = rnd(60, 330); fx.add({ x: x + Math.cos(a) * 30, y: y + Math.sin(a) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.4 - rnd(180, 560), grav: 1100, r: rnd(5, 13), life: rnd(0.5, 1), color: pick(['#fff', '#d8fbff', '#8fe9ff']) }); }
  }
  function fall(s, before) {
    s.out = true; s.outT = 0; s.pts += before;
    const d = Math.hypot(s.x, s.y) || 1; s.ang = Math.atan2(s.y, s.x); s.ox = s.x / d; s.oy = s.y / d;
    s.fx = s.x; s.fy = s.y; s.goal = Math.min(rad + 0.27, 1.27);
    const by = s.byT < 2.5 && s.by ? s.by : null;
    news = { txt: by ? `${by.p.name} schubst ${s.p.name} ins Wasser!` : `${s.p.name} plumpst ins Wasser!`, t: 0 };
    if (api.buzz) api.buzz(s.p, 450);
    if (api.blitz) api.blitz([0, 170, 255]);
    api.sendUi(s.p, { mode: 'msg', emoji: '💦', title: 'Platsch!', text: round < ROUNDS ? 'Nächste Runde bist du wieder dabei.' : 'Schau, wer oben bleibt!' });
  }
  // Wer im Wasser ist, paddelt aus dem oberen Bildrand heraus und hält Abstand zu den anderen
  function swim(s, dt) {
    let v = 0;
    if (Math.sin(s.ang) < -0.45) v = Math.cos(s.ang) >= 0 ? 1 : -1;
    for (const o of st) if (o !== s && o.out) { const d = Math.atan2(Math.sin(s.ang - o.ang), Math.cos(s.ang - o.ang)); if (Math.abs(d) < 0.42) v += d > 0 || (d === 0 && s.i > o.i) ? 0.6 : -0.6; }
    s.ang += v * 0.8 * dt; s.ox = Math.cos(s.ang); s.oy = Math.sin(s.ang);
  }
  function cpu(s, dt) {
    s.think -= dt;
    if (s.think > 0) return;
    s.think = rnd(0.08, 0.22);
    const d = Math.hypot(s.x, s.y), foes = alive().filter((o) => o !== s);
    if (!foes.length) { s.tx = s.ty = 0; return; }
    const near = foes.reduce((a, b) => (Math.hypot(a.x - s.x, a.y - s.y) < Math.hypot(b.x - s.x, b.y - s.y) ? a : b));
    // Bremsweg mitdenken: wo stehe ich gleich?
    const fd = Math.hypot(s.x + s.vx * 0.45, s.y + s.vy * 0.45);
    let dx, dy;
    if (fd > rad * (0.62 + 0.2 * s.skill)) { dx = -s.x - s.vx * 0.4; dy = -s.y - s.vy * 0.4; }
    else { // von innen nach außen drücken
      const nd = Math.hypot(near.x, near.y) || 1, inX = near.x - (near.x / nd) * PR * 1.4, inY = near.y - (near.y / nd) * PR * 1.4;
      dx = inX - s.x; dy = inY - s.y;
      const dist = Math.hypot(near.x - s.x, near.y - s.y);
      if (d < nd && dist < 0.55 && s.cool <= 0 && Math.random() < 0.3 * s.skill) { s.tx = (near.x - s.x) / dist; s.ty = (near.y - s.y) / dist; boost(s); return; }
    }
    const l = Math.hypot(dx, dy) || 1, n = 0.35 * (1.3 - s.skill), power = 0.7 + 0.3 * s.skill;
    s.tx = clamp((dx / l) * power + rnd(-n, n), -1, 1); s.ty = clamp((dy / l) * power + rnd(-n, n), -1, 1);
  }
  function step(dt) {
    const list = alive();
    for (const s of list) {
      const l = Math.max(1, Math.hypot(s.tx, s.ty));
      s.vx += (s.tx / l) * 2.1 * dt; s.vy += (s.ty / l) * 2.1 * dt;
      const f = Math.exp(-1.7 * dt); s.vx *= f; s.vy *= f;
      s.x += s.vx * dt; s.y += s.vy * dt; s.spin += (s.vx * 1.5 + 0.12) * dt;
    }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j];
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d >= PR * 2) continue;
      if (d < 1e-4) { dx = 1; dy = 0; d = 1; }
      const nx = dx / d, ny = dy / d, over = PR * 2 - d;
      a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel <= 0) continue;
      const imp = rel * 0.98 + 0.22; // Gummi federt: etwas mehr als ein normaler Stoß
      const ka = imp + (b.dash > 0 ? 0.55 : 0), kb = imp + (a.dash > 0 ? 0.55 : 0);
      a.vx -= nx * ka; a.vy -= ny * ka; b.vx += nx * kb; b.vy += ny * kb;
      a.squash = b.squash = clamp(0.35 + rel * 0.4, 0, 1); a.by = b; b.by = a; a.byT = b.byT = 0;
      hits.push({ x: px((a.x + b.x) / 2), y: py((a.y + b.y) / 2) - 20, t: 0, s: clamp(0.5 + rel * 0.4, 0.5, 1.3) });
      if (api.buzz && rel > 0.5) { api.buzz(a.p, 60); api.buzz(b.p, 60); }
    }
    const before = st.length - list.length;
    for (const s of list) if (Math.hypot(s.x, s.y) > rad + 0.02) fall(s, before);
  }
  place();
  const m = {
    done: false,
    start() { nextRound(); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (!s) return;
      if (msg.a === 'tilt') { s.tx = clamp(+msg.x || 0, -1, 1); s.ty = clamp(+msg.y || 0, -1, 1); }
      else if (msg.a === 'boost') boost(s);
    },
    update(dt) {
      t += dt; fx.update(dt);
      if (news) news.t += dt;
      for (const h of hits) h.t += dt;
      hits = hits.filter((h) => h.t < 0.3);
      for (const s of st) {
        s.cool = Math.max(0, s.cool - dt); s.dash = Math.max(0, s.dash - dt); s.squash = Math.max(0, s.squash - dt * 3); s.byT += dt;
        if (s.out) { const o = s.outT; s.outT += dt; if (o < 0.45 && s.outT >= 0.45) splash(px(s.ox * s.goal), py(s.oy * s.goal)); if (s.outT > 0.7) swim(s, dt); }
      }
      if (phase === 'ready') { if (t > 1.1) { phase = 'fight'; t = 0; } }
      else if (phase === 'fight') {
        // Flut: nach 6 s schrumpft die Insel, bis sicher jemand gewonnen hat
        rad = t < 6 ? 1 : Math.max(0, 1 - (t - 6) * 0.031);
        for (const s of alive()) if (s.p.cpu) cpu(s, dt);
        const n = Math.ceil(dt / 0.017);
        for (let k = 0; k < n && alive().length > 1; k++) step(dt / n);
        if (alive().length <= 1) {
          phase = 'show'; t = 0;
          const w = alive()[0];
          if (w) { w.pts += st.length - 1; w.vx = w.vy = 0; api.sendUi(w.p, { mode: 'msg', emoji: '💪', title: 'Runde gewonnen!', text: 'Keiner schubst besser!' }); }
        }
      } else if (phase === 'show' && t > 2.8) { if (round >= ROUNDS) m.done = true; else nextRound(); }
    },
    draw(g, tt) {
      if (!lagoonImg) { lagoonImg = lagoon(); sandImg = sand(); }
      g.drawImage(lagoonImg, 0, 0);
      // Wellenglitzern
      g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath();
      for (let i = 0; i < 26; i++) { const x = (i * 397) % W, y = 130 + ((i * 211) % 930), w = 16 * Math.max(0, Math.sin(tt * 1.6 + i * 2.1)); if (w > 1) { g.moveTo(x - w, y); g.lineTo(x + w, y); } }
      g.stroke();
      // Insel: Brandung, nasser Sand, Kante, Oberfläche
      const R = Math.max(0.02, rad), wave = Math.sin(tt * 1.8) * 0.014;
      const blob = (k, dy, fill, seed) => {
        g.beginPath();
        for (let i = 0; i <= 60; i++) { const a = (i / 60) * TAU, q = k * (1 + Math.sin(a * 7 + seed + tt * 0.9) * 0.008 + Math.sin(a * 4 - tt * 0.6) * 0.008); g.lineTo(CX + Math.cos(a) * q * SX, CY + dy + Math.sin(a) * q * SY); }
        g.closePath(); g.fillStyle = fill; g.fill();
      };
      blob(R + 0.15 + wave, 20, 'rgba(190,255,240,.35)', 0); blob(R + 0.09 - wave, 20, 'rgba(255,255,255,.85)', 2); blob(R + 0.062 - wave, 20, '#8fe6d8', 4);
      disc(g, CX, CY + 22, (R + 0.03) * SX, (R + 0.03) * SY, '#b97f3f'); disc(g, CX, CY + 10, (R + 0.02) * SX, (R + 0.02) * SY, '#dba656');
      g.save(); g.beginPath(); g.ellipse(CX, CY, R * SX, R * SY, 0, 0, TAU); g.clip(); g.drawImage(sandImg, CX - SX, CY - SY); g.restore();
      g.strokeStyle = phase === 'fight' && t > 6 && Math.sin(tt * 8) > 0 ? '#ff6b5e' : '#fff6d6'; g.lineWidth = 7;
      g.beginPath(); g.ellipse(CX, CY, R * SX, R * SY, 0, 0, TAU); g.stroke();

      const winner = phase === 'show' ? alive()[0] : null;
      for (const s of st.slice().sort((a, b) => (a.out ? a.oy * a.goal : a.y) - (b.out ? b.oy * b.goal : b.y))) drawSumo(g, s, tt, winner === s);
      for (const h of hits) { const k = h.t / 0.3; g.globalAlpha = 1 - k; star(g, h.x, h.y, 74 * h.s * (0.6 + k), 32 * h.s * (0.6 + k), 9, k, '#fff'); star(g, h.x, h.y, 50 * h.s * (0.6 + k), 22 * h.s * (0.6 + k), 9, k, '#ffd23f'); g.globalAlpha = 1; }
      fx.draw(g);

      header(g, '🛟 Sumo-Schwimmreifen', null);
      st.forEach((s, i) => { const x = 990 + i * 150; g.globalAlpha = s.out ? 0.5 : 1; token(g, s.p, x, 60, 28); g.globalAlpha = 1; text(g, String(s.pts), x + 58, 62, 40, '#ffd23f'); });
      text(g, `Runde ${Math.max(1, round)}/${ROUNDS}`, W - 70, 62, 38, '#fff', 'right');
      if (phase === 'fight' && t > 5.4 && t < 8) banner(g, '🌊 Die Flut kommt, die Insel schrumpft!');
      else if (winner && t > 0.6) banner(g, `${winner.p.name} gewinnt Runde ${round}!`, '#ffd23f');
      else if (news && news.t < 2.2) banner(g, news.txt);
    },
    result: () => st.map((s) => ({ p: s.p, value: s.pts, label: `${s.pts} ${s.pts === 1 ? 'Punkt' : 'Punkte'}` })),
  };
  function banner(g, txt, col = '#fff') { panel(g, W / 2 - 520, 122, 1040, 74, 30, 'rgba(27,27,58,.82)'); text(g, txt, W / 2, 160, 40, col, 'center', true, 900, 990); }
  function drawSumo(g, s, tt, won) {
    const r = PR * SX * 1.02;
    let x = px(s.x), y = py(s.y), lift = 0, rot = clamp(s.vx * 0.16, -0.25, 0.25), wet = false;
    if (s.out) {
      const k = clamp(s.outT / 0.45, 0, 1);
      x = px(lerp(s.fx, s.ox * s.goal, k)); y = py(lerp(s.fy, s.oy * s.goal, k)); lift = Math.sin(k * Math.PI) * 90; rot = s.ox * Math.sin(k * Math.PI) * 0.9;
      if (k >= 1) { wet = true; rot = Math.sin(tt * 2.2 + s.wob) * 0.1; lift = -16 + Math.sin(tt * 3 + s.wob) * 5; }
    } else {
      if (phase === 'ready') lift = Math.max(0, 1 - t / 0.5) * 240;
      if (won) lift = Math.abs(Math.sin(tt * 7)) * 50;
      disc(g, x + 6, y + 22, r * 1.02, r * 0.54, 'rgba(110,60,20,.3)');
    }
    if (wet) { g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; for (const q of [0, 0.5]) { const k = (tt * 0.6 + q + s.wob) % 1; g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(x, y + 22, r * (1 + k * 0.45), r * 0.55 * (1 + k * 0.45), 0, 0, TAU); g.stroke(); } g.globalAlpha = 1; }
    if (s.dash > 0) { g.globalAlpha = s.dash * 2; disc(g, x, y, r * 1.22, r * 0.68, '#fff36b'); g.globalAlpha = 1; }
    g.save(); g.translate(x, y - lift); g.rotate(rot); g.scale(1 + s.squash * 0.13, 1 - s.squash * 0.13);
    ringHalf(g, r, s.spin, s.p.color, false);
    figur(g, s.p, 0, 2, 0.92, { arms: won ? 'up' : 'ring', feet: false, rot: Math.sin(tt * 4 + s.wob) * 0.03,
      mood: won ? 'jubel' : s.out || Math.hypot(s.x, s.y) > rad - PR * 0.6 ? 'panik' : 'froh' });
    ringHalf(g, r, s.spin, s.p.color, true);
    g.restore();
    if (!s.out && phase === 'fight') { // Kraftbalken: voll = RUMMS bereit
      const w = 88, k = 1 - s.cool / 1.8, bx = x - w / 2, by = y + 58;
      g.fillStyle = 'rgba(27,27,58,.75)'; g.fillRect(bx - 3, by - 3, w + 6, 15); g.fillStyle = k >= 1 ? '#7dffa0' : '#ffb224'; g.fillRect(bx, by, w * k, 9);
    }
    if (phase === 'ready') nameTag(g, s.p, x, y + 84);
  }
  return m;
}

export const DUELL_MINIS = [
  { id: 'bombe', name: 'Heiße Bombe', emoji: '💣', howto: 'Hast du die Bombe, tippe schnell auf einen anderen und wirf sie weiter! Wann sie platzt, weiß keiner.', create: bombe },
  { id: 'sumo', name: 'Sumo-Schwimmreifen', emoji: '🛟', howto: 'Kippe das Handy und schubse die anderen von der Insel! Mit RUMMS! nimmst du kräftig Schwung.', create: sumo },
];
