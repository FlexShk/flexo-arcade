// Leichte Bildeffekte über der Szene (Canvas 960×540, auf 1080p hochgezogen, höchstens 30 Bilder/s).
// Koordinaten wie überall in Szenen: 1920×1080.
// {art:'schnee', x,y,b,h, menge, wind}  fallender Schnee in einem Fensterausschnitt (oder poly:[[x,y],…])
// {art:'staub', x,y,b,h, menge}         schwebender Staub im Lichtkegel
// {art:'schein', x,y,r, farbe:'255,170,80', staerke, flackern}  Lichtschein von Lampe, Kerze, Kamin
const zuf = (a, b) => a + Math.random() * (b - a);

export function effekt(def) {
  const { x = 0, y = 0, b = 1920, h = 1080 } = def;
  const teile = [];
  const n = def.menge ?? (def.art === 'schnee' ? 60 : 40);
  if (def.art !== 'schein') for (let i = 0; i < n; i++) teile.push({ x: zuf(0, b), y: zuf(0, h), g: zuf(.4, 1), p: zuf(0, 6.28) });
  let glut = 1, ziel = 1;
  return (g, t, dt) => {
    if (def.art === 'schnee') {
      g.save(); g.beginPath();
      if (def.poly) def.poly.forEach(([a, c], i) => (i ? g.lineTo(a, c) : g.moveTo(a, c))); else g.rect(x, y, b, h);
      g.clip(); g.fillStyle = def.farbe || 'rgba(225,235,255,.8)';
      for (const f of teile) {
        f.y += dt * (45 + 75 * f.g); f.x += dt * ((def.wind ?? 12) + Math.sin(t + f.p) * 14);
        if (f.y > h) { f.y = -4; f.x = zuf(0, b); } if (f.x > b) f.x -= b; if (f.x < 0) f.x += b;
        const r = 1.4 + 2.2 * f.g; g.globalAlpha = .35 + .6 * f.g; g.fillRect(x + f.x, y + f.y, r, r);
      }
      g.restore();
    } else if (def.art === 'staub') {
      g.save(); g.fillStyle = 'rgba(255,225,170,1)';
      for (const f of teile) {
        f.x += dt * Math.sin(t * .3 + f.p) * 9; f.y += dt * (Math.cos(t * .23 + f.p) * 7 - 2);
        if (f.y < 0) f.y = h; if (f.y > h) f.y = 0;
        g.globalAlpha = Math.max(0, .10 + .28 * f.g * Math.sin(t * .7 + f.p * 3)); g.fillRect(x + f.x, y + f.y, 2.4, 2.4);
      }
      g.restore();
    } else if (def.art === 'schein') {
      if (Math.random() < dt * 6) ziel = 1 - Math.random() * (def.flackern ?? .15);
      glut += (ziel - glut) * Math.min(1, dt * 9);
      const v = g.createRadialGradient(x, y, 0, x, y, def.r), f = def.farbe || '255,180,95', s = (def.staerke ?? .25) * glut;
      v.addColorStop(0, `rgba(${f},${s})`); v.addColorStop(.4, `rgba(${f},${s * .35})`); v.addColorStop(1, `rgba(${f},0)`);
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = v; g.fillRect(x - def.r, y - def.r, def.r * 2, def.r * 2); g.restore();
    }
  };
}
