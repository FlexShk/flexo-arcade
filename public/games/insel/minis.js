// Flexo Inselhüpfer – die Minispiele. Jedes Minispiel ist ein Objekt mit
// start(), update(dt), draw(g, t), input(p, msg), done und result() → [{ p, value, label }].
import { W, H, clamp, lerp, easeOut, rnd, rndInt, shuffle, seeded, rr, text, emoji, panel, token, sea } from './gfx.js';

const TOP = 120; // Platz für die Kopfzeile (Name + Zeit)

function header(g, title, timeLeft) {
  panel(g, 30, 20, W - 60, 84, 24);
  text(g, title, 70, 62, 44, '#ffd23f', 'left');
  if (timeLeft != null) text(g, `⏱ ${Math.max(0, Math.ceil(timeLeft))}`, W - 70, 62, 44, timeLeft < 4 ? '#ff7a7a' : '#fff', 'right');
}

// ---------------------------------------------------------------- Schüttel-Rakete
function rakete(api) {
  const DUR = 8;
  const st = api.players.map((p) => ({ p, fuel: 0, rate: rnd(8, 13), shake: 0 }));
  let t = 0, phase = 'shake', launchT = 0;
  const m = {
    done: false,
    start() { for (const s of st) api.sendUi(s.p, { mode: 'shake', title: 'Schütteln!', text: 'Schüttel dein Handy so schnell du kannst – oder tippe wie wild auf den Knopf!' }); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (!s || phase !== 'shake') return;
      if (msg.a === 'shake') { const v = clamp(+msg.v || 0, 0, 4); s.fuel += v; s.shake = Math.min(1, s.shake + v / 3); }
    },
    update(dt) {
      t += dt;
      if (phase === 'shake') {
        for (const s of st) {
          if (s.p.cpu) { s.fuel += s.rate * dt * (0.7 + 0.6 * Math.random()); s.shake = 0.7; }
          s.shake = Math.max(0, s.shake - dt * 2);
        }
        if (t >= DUR) {
          phase = 'launch'; launchT = 0;
          for (const s of st) api.sendUi(s.p, { mode: 'msg', emoji: '🚀', title: 'Abflug!', text: 'Schau auf den Fernseher!' });
        }
      } else {
        launchT += dt;
        if (launchT > 4.2) m.done = true;
      }
    },
    draw(g, tt) {
      const sky = g.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#0b1446'); sky.addColorStop(0.55, '#3a6fd8'); sky.addColorStop(1, '#9fe3ff');
      g.fillStyle = sky; g.fillRect(0, 0, W, H);
      const maxFuel = Math.max(60, ...st.map((s) => s.fuel));
      const ground = H - 110, scale = (ground - TOP - 140) / maxFuel;
      // Höhenlinien
      for (let k = 1; k <= 4; k++) {
        const y = ground - (maxFuel * k / 4) * scale;
        g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.setLineDash([12, 14]);
        g.beginPath(); g.moveTo(80, y); g.lineTo(W - 40, y); g.stroke(); g.setLineDash([]);
        text(g, `${Math.round(maxFuel * k / 4 * 10)} m`, 40, y, 24, '#cfe6ff', 'left', false, 700);
      }
      g.fillStyle = '#3cb45a'; g.fillRect(0, ground, W, H - ground);
      g.fillStyle = '#f6dc8c'; g.fillRect(0, ground, W, 16);
      const lane = (W - 200) / st.length;
      st.forEach((s, i) => {
        const x = 200 + lane * (i + 0.5);
        let h = 0;
        if (phase === 'launch') h = s.fuel * scale * easeOut(launchT / 3);
        const y = ground - 70 - h;
        // Rampe
        g.fillStyle = '#6b6b8f'; g.fillRect(x - 60, ground - 14, 120, 14);
        // Flamme
        if (phase === 'launch' ? launchT < 3.2 : s.shake > 0.1) {
          const f = phase === 'launch' ? 1 : s.shake;
          g.fillStyle = '#ffb224';
          g.beginPath(); g.moveTo(x - 22, y + 60); g.lineTo(x, y + 60 + (60 + Math.random() * 40) * f); g.lineTo(x + 22, y + 60); g.fill();
          g.fillStyle = '#fff36b';
          g.beginPath(); g.moveTo(x - 11, y + 60); g.lineTo(x, y + 60 + (30 + Math.random() * 20) * f); g.lineTo(x + 11, y + 60); g.fill();
        }
        const jig = phase === 'shake' ? (Math.random() - 0.5) * 10 * s.shake : 0;
        g.save(); g.translate(x + jig, y);
        g.fillStyle = s.p.color;
        g.beginPath(); g.moveTo(-30, 60); g.lineTo(-30, -20); g.quadraticCurveTo(0, -95, 30, -20); g.lineTo(30, 60); g.closePath(); g.fill();
        g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-30, 30); g.lineTo(-52, 64); g.lineTo(-30, 60); g.fill();
        g.beginPath(); g.moveTo(30, 30); g.lineTo(52, 64); g.lineTo(30, 60); g.fill();
        g.beginPath(); g.arc(0, -8, 22, 0, Math.PI * 2); g.fill();
        g.restore();
        emoji(g, s.p.emoji, x + jig, y - 8, 30);
        // Tankanzeige / Höhe
        if (phase === 'shake') {
          const bh = 200, fill = clamp(s.fuel / maxFuel, 0, 1);
          g.fillStyle = 'rgba(27,27,58,.7)'; rr(g, x + 70, ground - 30 - bh, 26, bh, 10); g.fill();
          g.fillStyle = '#ffd23f'; rr(g, x + 70, ground - 30 - bh * fill, 26, bh * fill, 10); g.fill();
        }
        text(g, s.p.name, x, ground + 50, 32);
        if (phase === 'launch' && launchT > 3) text(g, `${Math.round(s.fuel * 10)} m`, x, y - 120, 44, '#ffd23f');
      });
      header(g, '🚀 Schüttel-Rakete', phase === 'shake' ? DUR - t : null);
    },
    result: () => st.map((s) => ({ p: s.p, value: Math.round(s.fuel * 10), label: `${Math.round(s.fuel * 10)} m` })),
  };
  return m;
}

// ---------------------------------------------------------------- Tipp-Wettlauf
function wettlauf(api) {
  const GOAL = 60, MAXT = 25;
  const st = api.players.map((p) => ({ p, steps: 0, last: null, lastT: 0, fin: null, rate: rnd(4.6, 6.6), acc: 0, bob: 0, oops: 0 }));
  let t = 0, endT = null;
  const m = {
    done: false,
    start() { for (const s of st) api.sendUi(s.p, { mode: 'taplr', title: 'Links – rechts – links …', text: 'Tippe immer abwechselnd!' }); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (!s || s.fin != null || msg.a !== 'tap' || endT != null) return;
      if (t - s.lastT < 0.05) return;
      s.lastT = t;
      if (msg.s === s.last) { s.oops = 0.35; return; }
      s.last = msg.s;
      s.steps++; s.bob = 1;
      if (s.steps >= GOAL) finish(s);
    },
    update(dt) {
      t += dt;
      for (const s of st) {
        s.bob = Math.max(0, s.bob - dt * 5); s.oops = Math.max(0, s.oops - dt);
        if (s.p.cpu && s.fin == null && endT == null) {
          s.acc += s.rate * dt * (0.6 + Math.random() * 0.8);
          while (s.acc >= 1 && s.fin == null) { s.acc--; s.steps++; s.bob = 1; if (s.steps >= GOAL) finish(s); }
        }
      }
      if (endT == null && (t >= MAXT || st.every((s) => s.fin != null))) endT = t;
      if (endT != null && t - endT > 2) m.done = true;
    },
    draw(g, tt) {
      g.fillStyle = '#f3d483'; g.fillRect(0, 0, W, H);
      sea(g, tt);
      g.fillStyle = '#f3d483'; g.fillRect(0, TOP + 40, W, H - TOP - 120);
      const x0 = 220, x1 = W - 160, laneH = (H - TOP - 200) / st.length;
      // Ziellinie
      for (let y = TOP + 60, k = 0; y < H - 100; y += 30, k++) {
        g.fillStyle = k % 2 ? '#1b1b3a' : '#fff'; g.fillRect(x1, y, 24, 30);
        g.fillStyle = k % 2 ? '#fff' : '#1b1b3a'; g.fillRect(x1 + 24, y, 24, 30);
      }
      st.forEach((s, i) => {
        const y = TOP + 80 + laneH * (i + 0.5);
        g.strokeStyle = 'rgba(160,110,50,.35)'; g.lineWidth = 4; g.setLineDash([18, 18]);
        g.beginPath(); g.moveTo(x0 - 40, y + 50); g.lineTo(x1, y + 50); g.stroke(); g.setLineDash([]);
        const x = lerp(x0, x1, clamp(s.steps / GOAL, 0, 1));
        token(g, s.p, x, y - s.bob * 22, 46);
        if (s.oops > 0) text(g, 'Hoppla!', x, y - 80, 30, '#ff7a7a');
        text(g, s.p.name, 40, y, 34, '#fff', 'left');
        if (s.fin != null) text(g, `${s.fin.toFixed(1).replace('.', ',')} s`, x1 - 70, y - 70, 34, '#ffd23f', 'right');
      });
      header(g, '👟 Tipp-Wettlauf', endT == null ? MAXT - t : null);
    },
    result: () => st.map((s) => ({ p: s.p, value: s.fin != null ? 100000 - Math.round(s.fin * 100) : s.steps,
      label: s.fin != null ? `${s.fin.toFixed(1).replace('.', ',')} s` : `${Math.round((s.steps / GOAL) * 100)} %` })),
  };
  function finish(s) { s.fin = t; api.sendUi(s.p, { mode: 'msg', emoji: '🏁', title: 'Im Ziel!', text: 'Super geflitzt!' }); }
  return m;
}

// ---------------------------------------------------------------- Kipp-Murmel
function murmel(api) {
  const COLS = 9, ROWS = 6, MAXT = 45;
  // Labyrinth (für alle gleich), per Tiefensuche
  const rand = seeded(rndInt(1, 1e6));
  const walls = []; // walls[y][x] = { n, e, s, w }
  for (let y = 0; y < ROWS; y++) { walls.push([]); for (let x = 0; x < COLS; x++) walls[y].push({ n: 1, e: 1, s: 1, w: 1 }); }
  const seen = new Set(['0,0']); const stack = [[0, 0]];
  const D = [[0, -1, 'n', 's'], [1, 0, 'e', 'w'], [0, 1, 's', 'n'], [-1, 0, 'w', 'e']];
  while (stack.length) {
    const [cx, cy] = stack[stack.length - 1];
    const opts = D.filter(([dx, dy]) => { const nx = cx + dx, ny = cy + dy; return nx >= 0 && ny >= 0 && nx < COLS && ny < ROWS && !seen.has(nx + ',' + ny); });
    if (!opts.length) { stack.pop(); continue; }
    const [dx, dy, a, b] = opts[Math.floor(rand() * opts.length)];
    walls[cy][cx][a] = 0; walls[cy + dy][cx + dx][b] = 0;
    seen.add(cx + dx + ',' + (cy + dy)); stack.push([cx + dx, cy + dy]);
  }
  // Ein paar Extra-Durchgänge, damit es nicht zu schwer wird
  for (let k = 0; k < 6; k++) {
    const x = Math.floor(rand() * (COLS - 1)), y = Math.floor(rand() * ROWS);
    walls[y][x].e = 0; walls[y][x + 1].w = 0;
  }
  const GOAL = { x: COLS - 1, y: ROWS - 1 };
  // Entfernung jedes Feldes zum Ziel (Breitensuche)
  const dist = [...Array(ROWS)].map(() => Array(COLS).fill(99));
  dist[GOAL.y][GOAL.x] = 0;
  const q = [[GOAL.x, GOAL.y]];
  while (q.length) {
    const [x, y] = q.shift();
    for (const [dx, dy, a] of D) {
      if (walls[y][x][a]) continue;
      const nx = x + dx, ny = y + dy;
      if (dist[ny][nx] > dist[y][x] + 1) { dist[ny][nx] = dist[y][x] + 1; q.push([nx, ny]); }
    }
  }
  const R = 0.26;
  const st = api.players.map((p, i) => ({ p, i, x: 0.5, y: 0.5, vx: 0, vy: 0, tx: 0, ty: 0, fin: null, speed: rnd(1.1, 1.7), pause: 0 }));
  let t = 0, endT = null;

  function physics(s, dt) {
    const steps = Math.ceil(Math.max(Math.abs(s.vx), Math.abs(s.vy)) * dt / 0.15) || 1;
    const h = dt / steps;
    for (let k = 0; k < steps; k++) {
      s.x += s.vx * h; collide(s, 'x');
      s.y += s.vy * h; collide(s, 'y');
    }
  }
  function collide(s, axis) {
    const cx = clamp(Math.floor(s.x), 0, COLS - 1), cy = clamp(Math.floor(s.y), 0, ROWS - 1);
    const w = walls[cy][cx];
    if (axis === 'x') {
      if (w.w && s.x < cx + R) { s.x = cx + R; s.vx = Math.abs(s.vx) * 0.3; }
      if (w.e && s.x > cx + 1 - R) { s.x = cx + 1 - R; s.vx = -Math.abs(s.vx) * 0.3; }
    } else {
      if (w.n && s.y < cy + R) { s.y = cy + R; s.vy = Math.abs(s.vy) * 0.3; }
      if (w.s && s.y > cy + 1 - R) { s.y = cy + 1 - R; s.vy = -Math.abs(s.vy) * 0.3; }
    }
    // Eckpfosten
    for (const [px, py] of [[cx, cy], [cx + 1, cy], [cx, cy + 1], [cx + 1, cy + 1]]) {
      const dx = s.x - px, dy = s.y - py, d = Math.hypot(dx, dy);
      if (d < R && d > 1e-6) { s.x = px + (dx / d) * R; s.y = py + (dy / d) * R; }
    }
  }
  const m = {
    done: false,
    start() { for (const s of st) api.sendUi(s.p, { mode: 'tilt', title: 'Kippen!', text: 'Neige das Handy flach wie ein Tablett – oder zieh den Knopf.' }); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (s && msg.a === 'tilt') { s.tx = clamp(+msg.x || 0, -1, 1); s.ty = clamp(+msg.y || 0, -1, 1); }
    },
    update(dt) {
      t += dt;
      for (const s of st) {
        if (s.fin != null || endT != null) continue;
        if (s.p.cpu) {
          if (s.pause > 0) { s.pause -= dt; continue; }
          if (Math.random() < dt * 0.25) s.pause = rnd(0.3, 1.2);
          const cx = Math.floor(s.x), cy = Math.floor(s.y);
          let best = null;
          for (const [dx, dy, a] of D) if (!walls[cy][cx][a] && dist[cy + dy][cx + dx] < dist[cy][cx]) best = [cx + dx, cy + dy];
          const tx = best ? best[0] + 0.5 : GOAL.x + 0.5, ty = best ? best[1] + 0.5 : GOAL.y + 0.5;
          // erst zur Mitte des eigenen Feldes, dann weiter
          const mx = Math.abs(s.x - (cx + 0.5)) > 0.08 && best && best[0] === cx ? cx + 0.5 : tx;
          const my = Math.abs(s.y - (cy + 0.5)) > 0.08 && best && best[1] === cy ? cy + 0.5 : ty;
          const dx = mx - s.x, dy = my - s.y, d = Math.hypot(dx, dy) || 1;
          const v = Math.min(d, s.speed * dt);
          s.x += (dx / d) * v; s.y += (dy / d) * v;
        } else {
          s.vx += s.tx * 9 * dt; s.vy += s.ty * 9 * dt;
          const f = Math.exp(-1.6 * dt); s.vx *= f; s.vy *= f;
          const sp = Math.hypot(s.vx, s.vy); if (sp > 5) { s.vx *= 5 / sp; s.vy *= 5 / sp; }
          physics(s, dt);
        }
        if (Math.floor(s.x) === GOAL.x && Math.floor(s.y) === GOAL.y) {
          s.fin = t;
          api.sendUi(s.p, { mode: 'msg', emoji: '🎯', title: 'Geschafft!', text: 'Deine Murmel ist im Ziel.' });
        }
      }
      if (endT == null && (t >= MAXT || st.every((s) => s.fin != null))) endT = t;
      if (endT != null && t - endT > 2) m.done = true;
    },
    draw(g, tt) {
      g.fillStyle = '#2a7a4a'; g.fillRect(0, 0, W, H);
      const qw = W / 2, qh = (H - TOP) / 2;
      st.forEach((s, i) => {
        const ox = (i % 2) * qw, oy = TOP + Math.floor(i / 2) * qh;
        const cell = Math.min((qw - 120) / COLS, (qh - 50) / ROWS);
        const bx = ox + (qw - cell * COLS) / 2 + 30, by = oy + (qh - cell * ROWS) / 2;
        g.fillStyle = '#e9c98f'; rr(g, bx - 12, by - 12, cell * COLS + 24, cell * ROWS + 24, 16); g.fill();
        g.fillStyle = '#f7e2b4'; g.fillRect(bx, by, cell * COLS, cell * ROWS);
        emoji(g, '🏆', bx + (GOAL.x + 0.5) * cell, by + (GOAL.y + 0.5) * cell, cell * 0.6);
        g.strokeStyle = '#7a4a1b'; g.lineWidth = 7; g.lineCap = 'round';
        g.beginPath();
        for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
          const w = walls[y][x], X = bx + x * cell, Y = by + y * cell;
          if (w.n) { g.moveTo(X, Y); g.lineTo(X + cell, Y); }
          if (w.w) { g.moveTo(X, Y); g.lineTo(X, Y + cell); }
          if (x === COLS - 1 && w.e) { g.moveTo(X + cell, Y); g.lineTo(X + cell, Y + cell); }
          if (y === ROWS - 1 && w.s) { g.moveTo(X, Y + cell); g.lineTo(X + cell, Y + cell); }
        }
        g.stroke();
        const mx = bx + s.x * cell, my = by + s.y * cell, r = R * cell;
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(mx + 4, my + 5, r, 0, Math.PI * 2); g.fill();
        const gr = g.createRadialGradient(mx - r * 0.4, my - r * 0.4, r * 0.1, mx, my, r);
        gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, s.p.color); gr.addColorStop(1, '#1b1b3a');
        g.fillStyle = gr; g.beginPath(); g.arc(mx, my, r, 0, Math.PI * 2); g.fill();
        // Name senkrecht am Rand
        emoji(g, s.p.emoji, ox + 50, oy + qh / 2 - 30, 52);
        text(g, s.p.name, ox + 50, oy + qh / 2 + 30, 24);
        if (s.fin != null) { g.fillStyle = 'rgba(27,27,58,.55)'; g.fillRect(bx, by, cell * COLS, cell * ROWS); text(g, `Ziel! ${s.fin.toFixed(1).replace('.', ',')} s`, bx + cell * COLS / 2, by + cell * ROWS / 2, 56, '#ffd23f'); }
      });
      header(g, '🔮 Kipp-Murmel', endT == null ? MAXT - t : null);
    },
    result: () => st.map((s) => {
      const d = dist[clamp(Math.floor(s.y), 0, ROWS - 1)][clamp(Math.floor(s.x), 0, COLS - 1)];
      return { p: s.p, value: s.fin != null ? 100000 - Math.round(s.fin * 100) : -d, label: s.fin != null ? `${s.fin.toFixed(1).replace('.', ',')} s` : `noch ${d} Felder` };
    }),
  };
  return m;
}

// ---------------------------------------------------------------- Reaktions-Duell
function reaktion(api) {
  const ROUNDS = 3;
  const st = api.players.map((p) => ({ p, wins: 0, total: 0, early: false, time: null }));
  let round = 0, phase = 'wait', t = 0, goAt = 0, goReal = 0, winner = null;
  function ui(color, label) { for (const s of st) api.sendUi(s.p, { mode: 'button', color, label: s.early && color !== 'gray' ? 'Zu früh! 🙈' : label }); }
  function nextRound() {
    round++; phase = 'wait'; t = 0; goAt = rnd(1.6, 4); winner = null;
    for (const s of st) { s.early = false; s.time = null; s.cpuAt = rnd(0.3, 0.62); }
    ui('red', 'Warte …');
  }
  const m = {
    done: false,
    start() { nextRound(); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (!s || msg.a !== 'hit' || s.early || s.time != null) return;
      if (phase === 'wait') { s.early = true; api.sendUi(s.p, { mode: 'button', color: 'gray', label: 'Zu früh! 🙈' }); return; }
      if (phase === 'go') hit(s, (performance.now() - goReal) / 1000);
    },
    update(dt) {
      t += dt;
      if (phase === 'wait' && t >= goAt) { phase = 'go'; t = 0; goReal = performance.now(); ui('green', 'JETZT!'); }
      else if (phase === 'go') {
        for (const s of st) if (s.p.cpu && s.time == null && t >= s.cpuAt) hit(s, s.cpuAt);
        if (t > 2.5 || st.every((s) => s.time != null || s.early)) { phase = 'show'; t = 0; ui('gray', 'Schau auf den Fernseher'); }
      } else if (phase === 'show' && t > 2.2) {
        if (round >= ROUNDS) m.done = true; else nextRound();
      }
    },
    draw(g, tt) {
      g.fillStyle = '#20204a'; g.fillRect(0, 0, W, H);
      // Ampel
      const ax = W / 2, ay = 400;
      panel(g, ax - 110, ay - 280, 220, 470, 50, '#1b1b3a');
      const lights = [['#ff3b3b', phase === 'wait'], ['#ffd23f', false], ['#33e06b', phase !== 'wait']];
      lights.forEach(([c, on], k) => {
        g.fillStyle = on ? c : 'rgba(255,255,255,.1)';
        if (on) { g.shadowColor = c; g.shadowBlur = 60; }
        g.beginPath(); g.arc(ax, ay - 190 + k * 150, 62, 0, Math.PI * 2); g.fill();
        g.shadowBlur = 0;
      });
      text(g, `Runde ${Math.min(round, ROUNDS)} von ${ROUNDS}`, ax, ay + 235, 36);
      if (phase === 'wait') text(g, 'Warten … noch nicht tippen!', ax, ay + 300, 44, '#ff9a9a');
      if (phase === 'go') text(g, 'JETZT TIPPEN!', ax, ay + 300, 64, '#33e06b');
      if (phase === 'show') text(g, winner ? `${winner.p.name} war am schnellsten!` : 'Niemand war schnell genug', ax, ay + 300, 52, '#ffd23f');
      const lw = W / st.length;
      st.forEach((s, i) => {
        const x = lw * (i + 0.5), y = H - 130;
        token(g, s.p, x, y - 20, 50, winner === s && phase === 'show');
        text(g, s.p.name, x, y + 55, 30);
        text(g, '⭐'.repeat(s.wins) || ' ', x, y - 100, 34, '#fff', 'center', false);
        if (s.early) text(g, 'Zu früh!', x, y - 150, 34, '#ff7a7a');
        else if (s.time != null) text(g, `${Math.round(s.time * 1000)} ms`, x, y - 150, 34, '#33e06b');
      });
      header(g, '🚦 Reaktions-Duell', null);
    },
    result: () => st.map((s) => ({ p: s.p, value: s.wins * 100000 - Math.round(s.total * 1000), label: `${s.wins} ${s.wins === 1 ? 'Sieg' : 'Siege'}` })),
  };
  function hit(s, time) {
    s.time = time; s.total += time;
    if (!winner) { winner = s; s.wins++; }
    api.sendUi(s.p, { mode: 'button', color: 'gray', label: winner === s ? 'Erster! ⭐' : `${Math.round(time * 1000)} ms` });
  }
  return m;
}

// ---------------------------------------------------------------- Schatztaucher
function taucher(api) {
  const ROUNDS = 3, N = 5, PICKT = 10;
  const st = api.players.map((p) => ({ p, pearls: 0, choice: null, gain: 0 }));
  let round = 0, phase = 'pick', t = 0, contents = [], revealed = 0;
  function nextRound() {
    round++; phase = 'pick'; t = 0; revealed = 0;
    contents = shuffle([0, 1, 2, 3, 5]);
    for (const s of st) { s.choice = null; s.gain = 0; s.cpuAt = rnd(1.5, 5); }
    for (const s of st) api.sendUi(s.p, { mode: 'chests', n: N, title: `Tauchgang ${round} von ${ROUNDS}`, text: 'Welche Kiste öffnest du? Eine ist leer!' });
  }
  const m = {
    done: false,
    start() { nextRound(); },
    input(p, msg) {
      const s = st.find((x) => x.p === p);
      if (!s || phase !== 'pick' || msg.a !== 'pick' || s.choice != null) return;
      s.choice = clamp(msg.i | 0, 0, N - 1);
      api.sendUi(s.p, { mode: 'msg', emoji: '🤿', title: `Kiste ${s.choice + 1}`, text: 'Abwarten … schau auf den Fernseher!' });
    },
    update(dt) {
      t += dt;
      if (phase === 'pick') {
        for (const s of st) if (s.p.cpu && s.choice == null && t >= s.cpuAt) s.choice = rndInt(0, N - 1);
        if (t >= PICKT || st.every((s) => s.choice != null)) {
          for (const s of st) if (s.choice == null) { s.choice = rndInt(0, N - 1); api.sendUi(s.p, { mode: 'msg', emoji: '🤿', title: `Kiste ${s.choice + 1}`, text: 'Die Zeit war um – die Strömung hat für dich gewählt.' }); }
          // Wer dieselbe Kiste nimmt, teilt sich die Perlen (aufgerundet)
          for (const s of st) {
            const same = st.filter((o) => o.choice === s.choice).length;
            s.gain = Math.ceil(contents[s.choice] / same);
          }
          phase = 'reveal'; t = 0;
        }
      } else if (phase === 'reveal') {
        revealed = Math.min(N, Math.floor(t / 0.7));
        if (t > N * 0.7 + 0.3 && !m._added) { m._added = true; for (const s of st) s.pearls += s.gain; }
        if (t > N * 0.7 + 2.4) { m._added = false; if (round >= ROUNDS) m.done = true; else nextRound(); }
      }
    },
    draw(g, tt) {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#1aa3d9'); gr.addColorStop(1, '#063a6b');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,.25)';
      for (let k = 0; k < 18; k++) { const x = (k * 137) % W, y = H - ((tt * 60 + k * 97) % H); g.beginPath(); g.arc(x, y, 6 + (k % 3) * 3, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#d9b26a'; g.beginPath(); g.ellipse(W / 2, H + 40, W * 0.7, 230, 0, 0, Math.PI * 2); g.fill();
      const cw = W / (N + 1);
      for (let i = 0; i < N; i++) {
        const x = cw * (i + 1), y = H - 300;
        const open = phase === 'reveal' && i < revealed;
        g.fillStyle = '#8a5a2b'; rr(g, x - 95, y - 40, 190, 120, 18); g.fill();
        g.fillStyle = '#ffd23f'; g.fillRect(x - 95, y + 4, 190, 12);
        if (open) {
          g.fillStyle = '#6b4423'; rr(g, x - 95, y - 100, 190, 50, 14); g.fill();
          const v = contents[i];
          if (v) text(g, `${'⚪'.repeat(Math.min(v, 3))}${v > 3 ? '⚪⚪' : ''}`, x, y - 10, 30, '#fff', 'center', false);
          text(g, v ? `${v} Perle${v > 1 ? 'n' : ''}` : '🐙 leer!', x, y + 120, 36, v ? '#fff' : '#ff9a9a');
        } else {
          g.fillStyle = '#a06a35'; rr(g, x - 95, y - 70, 190, 40, 14); g.fill();
        }
        text(g, String(i + 1), x, y + 50, 42, '#fff');
        if (phase === 'reveal') {
          const here = st.filter((s) => s.choice === i);
          here.forEach((s, k) => token(g, s.p, x - (here.length - 1) * 36 + k * 72, y - 190 + Math.sin(tt * 3 + k) * 8, 34));
        }
      }
      const lw = W / st.length;
      st.forEach((s, i) => {
        const x = lw * (i + 0.5), y = 250;
        token(g, s.p, x - 90, y, 40);
        text(g, s.p.name, x - 30, y - 18, 32, '#fff', 'left');
        text(g, `⚪ ${s.pearls}`, x - 30, y + 24, 32, '#fff', 'left');
        if (phase === 'pick') text(g, s.choice != null ? '✔ gewählt' : '… überlegt', x, y + 80, 28, s.choice != null ? '#7dffa0' : '#cfe6ff');
      });
      header(g, `🤿 Schatztaucher – Tauchgang ${Math.max(1, round)}/${ROUNDS}`, phase === 'pick' ? PICKT - t : null);
    },
    result: () => st.map((s) => ({ p: s.p, value: s.pearls, label: `${s.pearls} Perlen` })),
  };
  return m;
}

export const MINIS = [
  { id: 'rakete', name: 'Schüttel-Rakete', emoji: '🚀', howto: 'Schüttel dein Handy so schnell du kannst! Wer am meisten schüttelt, fliegt am höchsten.', create: rakete },
  { id: 'wettlauf', name: 'Tipp-Wettlauf', emoji: '👟', howto: 'Tippe abwechselnd links und rechts – wer zuerst im Ziel ist, gewinnt.', create: wettlauf },
  { id: 'murmel', name: 'Kipp-Murmel', emoji: '🔮', howto: 'Halte das Handy flach und neige es, um deine Murmel durchs Labyrinth zum Pokal zu rollen.', create: murmel },
  { id: 'reaktion', name: 'Reaktions-Duell', emoji: '🚦', howto: 'Warte, bis die Ampel grün wird – dann blitzschnell tippen! Wer zu früh tippt, ist raus.', create: reaktion },
  { id: 'taucher', name: 'Schatztaucher', emoji: '🤿', howto: 'Wähle eine Schatzkiste. Eine ist leer! Wer dieselbe Kiste nimmt, muss teilen.', create: taucher },
];
