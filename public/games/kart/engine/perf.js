// Messmodus und automatische Auflösung.
// Messmodus: ?mess in der Adresse oder Taste M. Zeigt Bildrate, Bildzeit,
// Zeichenaufrufe und Dreiecke (gesamt und pro Ansicht) sowie die Render-Auflösung.
export class Perf {
  constructor(renderer, { show = false, auto = true } = {}) {
    this.r = renderer;
    renderer.info.autoReset = false;
    this.show = show;
    this.auto = auto;
    this.scale = 1;                 // Anteil der vollen Auflösung
    this.frames = []; this.cpu = []; this.lastT = 0;
    this.views = [];
    this.el = document.createElement('div');
    Object.assign(this.el.style, { position: 'fixed', left: '8px', top: '8px', zIndex: 50, background: 'rgba(0,0,0,.72)', color: '#9f9', font: '600 15px/1.35 ui-monospace, Menlo, Consolas, monospace', padding: '8px 10px', borderRadius: '8px', whiteSpace: 'pre', pointerEvents: 'none', display: show ? 'block' : 'none' });
    document.body.append(this.el);
    this.slowFor = 0; this.fastFor = 0; this.text = '';
    this.extra = {};
  }
  toggle() { this.show = !this.show; this.el.style.display = this.show ? 'block' : 'none'; }
  begin(now) {
    if (this.lastT) this.frames.push(now - this.lastT);
    this.lastT = now;
    if (this.frames.length > 60) this.frames.shift();
    this.r.info.reset();
    this.views.length = 0;
    this.t0 = performance.now();
  }
  view() {   // nach jeder Ansicht aufrufen
    const i = this.r.info.render, prev = this.views.reduce((a, v) => [a[0] + v[0], a[1] + v[1]], [0, 0]);
    this.views.push([i.calls - prev[0], i.triangles - prev[1]]);
  }
  // Rückgabe: neuer Auflösungsfaktor oder null
  end(targetMs) {
    this.cpu.push(performance.now() - this.t0);
    if (this.cpu.length > 60) this.cpu.shift();
    const n = this.frames.length;
    let changed = null;
    if (this.auto && n >= 30) {
      const avg = this.frames.reduce((a, b) => a + b, 0) / n;
      // dauerhaft langsamer als Ziel -> etwas kleiner rendern; deutlich Luft -> wieder größer
      if (avg > targetMs * 1.12) { this.slowFor++; this.fastFor = 0; } else if (avg < targetMs * 1.03) { this.fastFor++; this.slowFor = 0; } else { this.slowFor = 0; this.fastFor = 0; }
      if (this.slowFor > 45 && this.scale > 0.6) { this.scale = Math.max(0.6, +(this.scale - 0.1).toFixed(2)); this.slowFor = 0; this.frames.length = 0; changed = this.scale; }
      else if (this.fastFor > 240 && this.scale < 1) { this.scale = Math.min(1, +(this.scale + 0.1).toFixed(2)); this.fastFor = 0; this.frames.length = 0; changed = this.scale; }
    }
    if (this.show && (this.tick = (this.tick || 0) + 1) % 10 === 0) {
      const f = this.frames, avg = f.length ? f.reduce((a, b) => a + b, 0) / f.length : 0, max = f.length ? Math.max(...f) : 0;
      const cpu = this.cpu.reduce((a, b) => a + b, 0) / Math.max(1, this.cpu.length);
      const info = this.r.info;
      const c = this.r.domElement, size = { x: c.width, y: c.height };
      let t = `FPS ${avg ? (1000 / avg).toFixed(1) : '–'}   Bildzeit ${avg.toFixed(1)} ms (max ${max.toFixed(0)})\n`;
      t += `JS pro Bild ${cpu.toFixed(1)} ms\n`;
      t += `Aufrufe ${info.render.calls}   Dreiecke ${(info.render.triangles / 1000).toFixed(0)}k\n`;
      this.views.forEach((v, i) => { t += `  Ansicht ${i + 1}: ${v[0]} Aufrufe, ${(v[1] / 1000).toFixed(0)}k Dreiecke\n`; });
      t += `Auflösung ${size.x}×${size.y} (${Math.round(this.scale * 100)} %)  Geometrien ${info.memory.geometries}\n`;
      for (const [k, v] of Object.entries(this.extra)) t += `${k}: ${v}\n`;
      if (t !== this.text) { this.el.textContent = t; this.text = t; }
    }
    return changed;
  }
}
