// Mini-Beispielraum: zeigt alle Bausteine des Rahmens. Aufruf am TV: /games/escape/?raum=beispiel
import { h, text, walzen } from '../../engine/ui.js';

export default {
  titel: 'Beispielkammer',
  dauer: 2, // geplante Minuten, Grundlage der Sterne
  rueckblick: [{ titel: 'Was bisher geschah', text: 'Nur zu sehen, wenn das Kapitel einzeln gestartet wird.' }],
  filme: {
    intro: [{ titel: 'Beispielkammer', text: 'Eine Truhe, zwei Zettel. Jedes Handy sieht nur einen Teil.' }],
    offen: [{ text: 'Der Deckel springt auf.' }],
  },
  start: () => ({ offen: false, versuche: 0 }),

  startszene: 'kammer',
  szenen: {
    kammer: {
      name: 'Kammer', bild: 'kammer.jpg', licht: { rgb: [255, 150, 60], hell: 90 },
      effekte: [{ art: 'schein', x: 400, y: 300, r: 420, flackern: .3 }, { art: 'staub', x: 200, y: 200, b: 700, h: 600 }],
      stellen: [
        { id: 'truhe', name: 'Truhe', x: 1100, y: 600, b: 500, h: 330, nah: 'truhe' },
        { id: 'tisch', name: 'Tisch', x: 200, y: 560, b: 560, h: 200, nah: 'zettel' },
        { id: 'fenster', name: 'Fenster', x: 850, y: 150, b: 220, h: 300, text: 'Draußen schneit es.' },
      ],
      // Bewegte Teile, Koordinaten 1920×1080. Nur zeichnen, nichts am Zustand ändern.
      zeichne(g, t, z) {
        if (z.offen) { g.fillStyle = `rgba(236,208,146,${.25 + .1 * Math.sin(t * 3)})`; g.fillRect(1120, 560, 460, 60); }
      },
    },
  },

  nahansichten: {
    // Geteiltes Wissen: zwei Teile, api.teile(2) verteilt sie auf die Handys
    zettel: {
      titel: 'Zwei Zettel',
      aufbau(el, api) {
        const zettel = ['Die erste Ziffer ist die Zahl der Monate mit 28 Tagen, geteilt durch zwei.', 'Die zweite Ziffer ist um eins größer als die erste.'];
        for (const i of api.teile(2)) el.append(h('div.papier.hand', { style: { marginBottom: '12px' } }, zettel[i]));
        el.append(text('*Der andere Zettel ist kaum zu lesen. Vielleicht hat jemand bessere Augen.*', 'leise'));
      },
      blick: { reporter: 'Beide Zettel stammen von derselben Hand.' },
    },
    truhe: {
      titel: 'Truhe',
      // Gibt aufbau ein {neu(api)} zurück, bleibt die Ansicht stehen und wird nur aktualisiert.
      // Ohne Rückgabe baut der Rahmen sie bei jeder Zustandsänderung neu auf.
      aufbau(el, api) {
        if (api.z.offen) { el.append(text('Die Truhe ist offen und leer.')); return; }
        const w = walzen({ stellen: 2, start: api.lokal.w, beiAenderung: (_, i) => { api.lokal.w = i; } });
        el.append(text('Ein Schloss mit zwei Walzen.'), w, h('div.reihe', { style: { marginTop: '14px' } }, h('button.knopf', {
          onclick: async () => { if (!(await api.tu('truhe', { code: w.wert }))?.ok) w.wackeln(); },
        }, 'Öffnen')));
      },
    },
  },

  gegenstaende: { muenze: { name: 'Alte Münze', text: 'Zwei Kronen, abgegriffen.' } },
  beweise: { bsp_quittung: { titel: 'Quittung', text: 'Beweist, dass der Rahmen funktioniert.' } },

  raetsel: [
    { id: 'truhe', name: 'Die Truhe', offen: (z) => true, hinweise: ['Lest euch die Zettel gegenseitig vor.', 'Auch der Jänner hat 28 Tage.', 'Der Code ist 67.'] },
  ],

  // Läuft nur am Fernseher. Rückgabe landet beim Handy, das api.tu(...) gerufen hat.
  aktionen: {
    truhe(ctx, { code }) {
      if (ctx.z.offen) return { ok: true };
      if (code !== '67') { ctx.z.versuche++; ctx.sage('Es klickt, aber nichts bewegt sich.'); return { ok: false }; }
      ctx.z.offen = true;
      ctx.geloest('truhe'); ctx.nimm('muenze'); ctx.beweis('bsp_quittung');
      ctx.film('offen', { aktion: 'fertig' });
      return { ok: true };
    },
    fertig(ctx) { ctx.abschluss({ titel: 'Beispiel geschafft', text: 'So endet ein Kapitel.' }); },
  },
};
