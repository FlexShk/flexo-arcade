// ACHTUNG SPOILER: Fall Nullpunkt, Raum 3 „Der Berg“ und Finale. Lösungen in daten.js.
import { h, text, tabs, wackeln, walzen } from '../../../engine/ui.js';
import { portraet } from '../portraets.js';
import * as D from './daten.js';
import { rohrplan, standbild, loeschschirm, monitor, blinken, gesicht, sprechtext } from './bilder.js';

const FARBEN = { gut: '#5fe0a6', leise: 'var(--grau)' };
const svg = (s, attrs = {}) => h('div', { ...attrs, html: s });
const knopfreihe = (...k) => h('div.reihe', { style: { marginTop: '14px' } }, ...k);
const an = (t) => h('div.anzeige', { style: { color: FARBEN.gut } }, t);
// Unterlagen, die nur ein Teil des Teams lesen kann
const teil = (api, i, n, fn, grund = 'Auf deinem Handy bleibt diese Seite verschlüsselt. Jemand aus dem Team hat sie.') =>
  () => (api.teile(n).includes(i) ? fn() : h('div.anzeige', { style: { color: FARBEN.leise, padding: '34px 18px', textAlign: 'center' } }, grund));
const merktab = (api, seiten) => tabs(seiten, api.lokal.tab || 0, (i) => { api.lokal.tab = i; });
const tabelle = (kopf, zeilen) => h('table', kopf ? h('tr', kopf.map((k) => h('th', k))) : null, zeilen.map((z) => h('tr', z.map((c) => h('td', c)))));
const online = (api) => api.spieler.filter((p) => p.online);

let sekunden = 0; // nur am TV: Takt des Löschbalkens
const geschafft = (ctx) => { ctx.z.loesch = Math.max(5, ctx.z.loesch - 8); weiterZumSee(ctx); };
const hatAlles = (z) => z.kette && z.gegen && z.laden && z.fenster;
function weiterZumSee(ctx) {
  if (!hatAlles(ctx.z) || ctx.z.see) return;
  ctx.z.see = true; ctx.film('see', { aktion: 'zumSee', daten: { alle: true } });
}
const beimFinale = (z) => z.gesicht >= D.GESICHTER.length;

// Zeitleiste der Auflösung am Fernseher
function zeitleiste(el) {
  const punkte = [['18:20', 'Ein Mietwagen aus München erreicht den See. In Lissabon hat ihn nie jemand gesehen.'], ['20:38', 'Der Wagen steht am Ladepunkt Seeleiten Süd, 120 Meter vom Serverraum. Im WLAN des Hauses.'], ['20:45', 'Der Vorstandscall beginnt. Für Samuel Achter spricht Echo.'],
    ['21:01', 'DEMIR-2 öffnet die Tür, damit Jakob Nordin hineingeht. Eine Minute später ist sie zu.'], ['21:04', 'Löschgas. Im Call lächelt das Bild in die Kamera, hinter ihm die falsche Nacht.'], ['21:14', 'Der Wagen fährt ab. Das Protokoll ist um vier Minuten kürzer.']];
  el.append(h('div', { style: { position: 'absolute', inset: 0, background: 'linear-gradient(#071018,#040a10)' } }),
    h('div', { style: { position: 'absolute', left: '150px', right: '150px', top: '70px' } }, h('div', { style: { font: '700 54px var(--titel)', color: 'var(--akzent-hell)', marginBottom: '26px' } }, 'Donnerstag, 18. Juni 2026'),
      punkte.map(([u, t]) => h('div', { style: { display: 'flex', gap: '40px', padding: '24px 0', borderTop: '1px solid var(--akzent-dunkel)', font: '400 36px/1.35 var(--text)' } }, h('b', { style: { width: '150px', flex: 'none', color: u === '21:04' ? 'var(--rot)' : 'var(--akzent)', fontFamily: 'var(--maschine)' } }, u), h('span', t)))));
}

function fensterAnsicht(el, api) {
  const z = api.z;
  if (!z.kuehl) { el.append(text('Der Bildspeicher ist zu heiß. Keine Aufzeichnung lesbar.')); return; }
  const bild = svg(standbild(), { onclick: (e) => { const ort = e.target.closest?.('[data-ort]')?.dataset.ort; if (z.zeit && !z.fenster) api.tu('widerspruch', { ort: ort || 'wand' }); } });
  if (z.fenster) { el.append(bild, h('div', { style: { height: '10px' } }), an('Gesichert: Das Videobild ist nicht echt.')); return; }
  if (z.zeit) { el.append(text('In Lissabon ist es **20:04 Uhr**, die Sonne steht rund **10 Grad** über dem Horizont. Tippt im Bild auf das, was nicht stimmen kann.'), h('div', { style: { height: '10px' } }), bild); return; }
  const l = api.lokal; l.w ??= [0, 0, 0, 0]; l.grad ??= 0;
  const w = walzen({ stellen: 4, zeichen: ['012', '0123456789', '012345', '0123456789'], start: l.w, beiAenderung: (_, i) => { l.w = i; } });
  const grad = h('b.mono', { style: { fontSize: '20px' } }, l.grad + '°');
  const leiste = tabs({
    Standbild: teil(api, 0, 2, () => h('div', bild, text('Samuel Achter, zugeschaltet aus seiner Wohnung in Lissabon.', 'leise'))),
    Himmel: teil(api, 1, 2, () => h('div', h('div.anzeige', h('h4', 'Zeitzonen'), tabelle(['Ort', 'Normalzeit', 'Sommerzeit'], [['Lissabon', 'UTC', 'UTC + 1'], ['Attersee', 'UTC + 1', 'UTC + 2']]), text('Sommerzeit: 29. März bis 25. Oktober 2026', 'leise')),
      h('div.anzeige', h('h4', 'Sonnenhöhe Lissabon, 18. Juni, Ortszeit'), tabelle(null, [['18:00', '33°'], ['19:00', '21°'], ['20:00', '10°'], ['21:00', '0°'], ['22:00', '−10°'], ['23:00', '−18°']])))),
    Abgleich: () => h('div', text('Wie spät war es in Lissabon, als dieses Bild entstand?', 'leise'), w, h('div', { style: { margin: '12px 0 4px' } }, 'Sonnenhöhe: ', grad), h('input', { type: 'range', min: -30, max: 70, step: 1, value: l.grad, style: { width: '100%', height: '36px', accentColor: 'var(--akzent)' }, oninput: (e) => { l.grad = Number(e.target.value); grad.textContent = l.grad + '°'; } }),
      knopfreihe(h('button.knopf', { onclick: async () => { const e = await api.tu('himmel', { zeit: w.wert, grad: l.grad }); if (!e?.ok) w.wackeln(); } }, 'Himmel berechnen'))),
  }, l.tab || 0, (i) => { l.tab = i; });
  el.append(leiste);
}

export default {
  titel: 'Der Berg',
  dauer: 25,
  rueckblick: [
    { titel: 'Was bisher geschah', text: 'Jakob Nordin starb um 21:04 Uhr im Serverraum seiner Villa. Das Löschgas wurde ausgelöst, die Tür war verriegelt. Im Protokoll des Hauses fehlen vier Minuten.' },
    { titel: 'Das Labor', text: 'Sein Unternehmen baut Echo, einen Avatar, der jeden Menschen live nachstellen kann. Trainiert wurde er mit gestohlenen Patientenakten. Jakob wollte es am nächsten Tag öffentlich machen.\n\nAlle gesicherten Beweise stehen in eurem Notizbuch.' },
    { titel: 'Vier Verdächtige', text: '**Mira Nordin**, Ehefrau und Anwältin, lebte in Trennung.\n**Konstantin Voss**, Investor, sein Verkauf drohte zu platzen.\n**Elif Demir**, Sicherheitschefin, einzige mit Admin-Zugang.\n**Samuel Achter**, Mitgründer und Technikchef.' },
  ],
  filme: {
    intro: [
      { bild: 'tor.jpg', titel: 'Hallgrub, 01:40 Uhr', text: 'Ein alter Salzstollen, gut vierzig Kilometer vom See entfernt. Hier liegt die letzte Sicherung von allem, was das Haus je aufgezeichnet hat.' },
      { bild: 'tor.jpg', text: 'Jemand lässt sie gerade löschen. Der Auftrag kam aus der Ferne, er läuft von selbst, und das Tor zur Serverhalle ist zu.\n\n*Spielt ihr zu mehreren, sieht jedes Handy andere Unterlagen. Lest einander vor.*', knopf: 'In den Berg' },
    ],
    halle: [{ bild: 'halle.jpg', text: 'Das Tor fährt auf. Dahinter schlägt euch Hitze entgegen. Die Kühlung läuft nur noch für den Löschrechner, alles andere glüht.' }],
    see: [
      { bild: 'see.jpg', titel: 'Der Solesee', text: 'Am Ende der Halle öffnet sich eine Tür, die auf keinem Plan steht. Dahinter ein schwarzer See, und mitten darin eine Bildwand.' },
      { bild: 'see.jpg', text: 'Echo läuft noch. Er hat einen letzten Auftrag: den Fall mit Geständnissen zuzuschütten, bis niemand mehr weiß, welches stimmt.', knopf: 'Hört ihm zu' },
    ],
    stille: [{ bild: 'see.jpg', titel: 'Stille', text: 'Drei Gesichter haben gestanden, was sie nicht getan haben. Eines hat ein Alibi verteidigt, nach dem niemand gefragt hatte.\n\nDie Bildwand wird dunkel. Jetzt redet ihr.', knopf: 'Zur Anklage' }],
    schluss: [
      { portraet: 'samuel', titel: 'Samuel Achter', text: '„Ihr klagt ein Bild an“, sagt die Stimme am Grubentelefon, und diesmal ist es seine eigene.\n\n„Nein“, sagt ihr. „Das Bild war in Lissabon. Sie waren am See.“' },
      { aufbau: zeitleiste, text: '' },
      { portraet: 'jakob', titel: 'Jakob Nordin', text: 'Er hatte herausgefunden, woraus Echo gelernt hatte: aus den Akten von Kranken, die nie gefragt worden waren. Freigegeben von der Technikleitung, unterschrieben mit einem Schlüssel, der Elif Demir nie gehört hat.\n\nEr wollte es am 19. Juni sagen. Seinen Partner hat er vorher gewarnt. Das war sein Fehler.' },
      { bild: 'ausgang.jpg', titel: '19. Juni, 05:12 Uhr', text: 'Samuel Achter wird am Flughafen München festgenommen. Er hat ein Ticket nach Lissabon.\n\nÜber den Bergen geht die Sonne auf. Auf die Minute genau, wie berechnet.' },
    ],
  },
  start: () => ({
    loesch: 12, warnung: 0, gestoppt: false, schluessel: false,
    tor: false, ventile: [0, 0, 0], kuehl: false, heiss: [],
    reihe: [], kette: false, gegen: false, wahl: null, laden: false, zeit: false, fenster: false,
    see: false, gesicht: 0, antwort: '', vorschlag: null,
    anklage: { taeter: {}, mittel: {}, quelle: {}, motiv: {} }, unter: [], urteil: '', fertig: false,
  }),

  // ---- Schauplätze ---------------------------------------------------------------
  startszene: 'tor',
  szenen: {
    tor: {
      name: 'Stollentor', bild: 'tor.jpg', licht: { rgb: [150, 215, 255], hell: 70 },
      effekte: [{ art: 'staub', x: 1200, y: 420, b: 500, h: 330, menge: 26 }, { art: 'schein', x: 1475, y: 600, r: 260, staerke: .16, flackern: .08 }],
      stellen: [
        { id: 'brett', name: 'Markenbrett', x: 165, y: 320, b: 420, h: 370, nah: 'ordnung' },
        { id: 'uhr', name: 'Stempeluhr', x: 600, y: 425, b: 120, h: 180, nah: 'stempel' },
        { id: 'buch', name: 'Schichtbuch', x: 1360, y: 670, b: 230, h: 85, nah: 'buch' },
        { id: 'lade', name: 'Tischlade', x: 1330, y: 758, b: 400, h: 110, wenn: (z) => !z.schluessel, tu: 'lade' },
        { id: 'telefon', name: 'Grubentelefon', x: 1375, y: 435, b: 150, h: 160, nah: 'telefon' },
        { id: 'pult', name: 'Torschloss', x: 1225, y: 495, b: 105, h: 130, nah: 'schloss' },
        { id: 'tor', name: 'Stahltor', x: 755, y: 335, b: 410, h: 420, nah: (z) => (z.tor ? null : 'schloss'), tu: 'durchsTor' },
        { id: 'salz', name: 'Salzwand', x: 1600, y: 380, b: 300, h: 230, text: 'Zweihundertfünfzig Millionen Jahre altes Meer. Trocken, dunkel, konstant acht Grad. Eigentlich ideal für Server.' },
      ],
      zeichne(g, t, z) {
        g.fillStyle = z.tor ? '#5fe0a6' : `rgba(255,107,87,${.5 + .5 * Math.sin(t * 4)})`; g.fillRect(1249, 503, 56, 7);
        if (z.tor) { g.textAlign = 'center'; g.font = '700 30px Grotesk, sans-serif'; g.fillText('OFFEN', 960, 388); }
      },
    },
    halle: {
      name: 'Serverhalle', bild: 'halle.jpg', offen: (z) => z.tor, licht: { rgb: [60, 190, 220], hell: 80 },
      stellen: [
        { id: 'ventile', name: 'Ventile', x: 60, y: 395, b: 400, h: 550, nah: 'ventile' },
        { id: 'regale', name: 'Serverregale', x: 470, y: 370, b: 230, h: 440, nah: 'regale' },
        { id: 'schirm', name: 'Großer Schirm', x: 740, y: 305, b: 440, h: 245, nah: 'auftrag' },
        { id: 'm1', name: 'Protokoll', x: 685, y: 600, b: 265, h: 165, nah: 'kette' },
        { id: 'm2', name: 'Aufzeichnung', x: 965, y: 600, b: 270, h: 165, nah: 'fenster' },
        { id: 'm3', name: 'Ladenetz', x: 1245, y: 600, b: 275, h: 165, nah: 'laden' },
        { id: 'tafel', name: 'Stollentafel', x: 1590, y: 460, b: 310, h: 255, nah: 'tafel' },
        { id: 'becher', name: 'Becher', x: 1485, y: 770, b: 70, h: 65, text: 'Eiskalter Kaffee. Auf dem Becher steht: „Es gibt keine Cloud. Es gibt nur diesen Berg.“' },
        { id: 'seetuer', name: 'Durchgang zum See', x: 1190, y: 440, b: 200, h: 150, wenn: (z) => z.see, tu: 'zumSee' },
      ],
      zeichne(g, t, z) {
        loeschschirm(g, t, z); blinken(g, t);
        monitor(g, t, 820, 688, z.kuehl, 'PROTOKOLL', z.gegen); monitor(g, t, 1100, 688, z.kuehl, 'VIDEO', z.fenster); monitor(g, t, 1381, 688, z.kuehl, 'LADENETZ', z.laden);
      },
    },
    see: {
      name: 'Solesee', bild: 'see.jpg', offen: (z) => z.see, licht: { rgb: [40, 160, 200], hell: 55 },
      effekte: [{ art: 'schein', x: 735, y: 930, r: 220, staerke: .18, flackern: .3 }],
      stellen: [
        { id: 'wand', name: 'Bildwand', x: 760, y: 165, b: 400, h: 510, nah: (z) => (beimFinale(z) ? 'anklage' : 'gesichter') },
        { id: 'konsole', name: 'Konsole', x: 860, y: 715, b: 200, h: 200, nah: (z) => (beimFinale(z) ? 'anklage' : 'gesichter') },
        { id: 'laterne', name: 'Grubenlaterne', x: 690, y: 850, b: 110, h: 130, text: 'Eine Flamme. Sie braucht Sauerstoff, genau wie Jakob Nordin.' },
        { id: 'wasser', name: 'Wasser', x: 80, y: 770, b: 520, h: 200, text: 'Gesättigte Sole. Man kann darin nicht untergehen. Schuldgefühle angeblich schon.' },
      ],
      zeichne(g, t, z) { const f = D.GESICHTER[z.gesicht]; gesicht(g, t, f?.id, z.antwort !== ''); if (f) sprechtext(g, f.name, `„${f.sagt}“`); },
    },
  },

  // ---- Nahansichten ----------------------------------------------------------------
  nahansichten: {
    ordnung: {
      titel: 'Markenbrett',
      aufbau(el, api) {
        el.append(text('An den Haken hängen Messingmarken. Wer einfährt, nimmt eine mit. Wer ausfährt, stempelt mit ihr und hängt sie zurück.'), h('div', { style: { height: '12px' } }),
          teil(api, 2, 3, () => h('div.papier', h('h4', 'Betriebsordnung Hallgrub'), text('**§ 3** Gerade Marken: eigenes Personal (Kältetechnik, Sicherheit). Ungerade Marken: Fremdfirmen.\n\n**§ 5** Niemand bleibt länger als acht Stunden im Berg. Das wird streng eingehalten.\n\n**§ 9** Fällt das Netz aus, gilt am Tor die Handlosung: die Marke der letzten Sicherheitsprüfung, dann deren Ausfahrt.'),
            h('div', { style: { font: '400 23px/1.2 var(--hand)', color: 'var(--blautinte)', marginTop: '10px' } }, 'Achtung, Stempeluhr geht 12 Minuten vor! Im Schichtbuch steht die richtige Zeit.')),
          'Darunter klebt die Betriebsordnung, von Salz überwachsen. Aus deinem Winkel ist sie nicht zu lesen. Jemand anderer sieht mehr.')());
      },
      blick: { marlin: 'Papier, Messing, Stempel. Hier hat nie jemand etwas nachträglich umgeschrieben.' },
    },
    stempel: {
      titel: 'Stempeluhr',
      aufbau(el, api) {
        el.append(teil(api, 1, 3, () => h('div.papier.maschine', h('h4', 'Ausfahrt, 18. Juni 2026'), tabelle(['Marke', 'Uhrzeit'], D.STEMPEL)),
          'Der Papierstreifen steckt tief im Gehäuse. Du erwischst ihn nicht, aber jemand mit ruhigeren Händen schon.')());
      },
    },
    buch: {
      titel: 'Schichtbuch',
      aufbau(el, api) {
        el.append(teil(api, 0, 3, () => h('div.papier.hand', h('h4', 'Einfahrt, 18. Juni 2026'), h('table', { style: { fontSize: '21px' } }, D.SCHICHTBUCH.map((zeile) => h('tr', zeile.map((c) => h('td', c))))), h('div', { style: { marginTop: '10px', opacity: .7 } }, 'Alle fünf sind wieder ausgefahren.')),
          'Die Handschrift verschwimmt im Lampenlicht. Jemand mit besseren Augen soll vorlesen.')());
      },
      blick: { haddad: 'Ein Buch aus Papier. Kein Admin der Welt kann darin eine Zeile löschen.' },
    },
    telefon: {
      titel: 'Grubentelefon',
      text: (z) => (!z.tor ? '„Demir. Ihr müsst mir nicht glauben, ich würde mir auch nicht glauben. Aber ich war hier unten, und dieser Berg führt Buch. Auf Papier.“\n\n„Das Tor hat eine Handlosung. Ich darf sie euch nicht sagen. Ihr könnt sie herausfinden.“'
        : !z.kuehl ? '„Wenn die Regale zu heiß sind, sind sie nicht lesbar. Bringt die Sole dorthin, wo ihr sie braucht. Und dreht dem Löschrechner das Wasser ab. Der Vierkant für die Ventile liegt in der Tischlade.“'
          : !z.see ? '„Alles im Rechenzentrum rechnet in UTC. Und noch etwas: Löschprogramme löschen nicht nur. Manchmal legen sie etwas dazu.“'
            : '„Eine Tür zum See? Die steht auf keinem Plan, den ich je gesehen habe. Passt auf euch auf.“'),
    },
    schloss: {
      titel: 'Torschloss',
      aufbau(el, api) {
        if (api.z.tor) { el.append(an('Handlosung angenommen. Das Tor ist offen.'), knopfreihe(h('button.knopf', { onclick: () => api.tu('durchsTor') }, 'In die Serverhalle'))); return; }
        const zeile = h('div.anzeige.mono', { style: { fontSize: '34px', letterSpacing: '.16em', textAlign: 'center', color: 'var(--akzent-hell)' } });
        const male = () => { const c = (api.lokal.code || '').padEnd(6, '·'); zeile.textContent = `${c.slice(0, 2)} ${c.slice(2, 4)}:${c.slice(4)}`; };
        const tippe = (n) => { const c = api.lokal.code || ''; api.lokal.code = n === '⌫' ? c.slice(0, -1) : (c + n).slice(0, 6); male(); };
        const tasten = [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0].map((n) => h('button.knopf.dunkel', { style: { fontSize: '22px' }, onclick: () => tippe(n) }, n));
        tasten.push(h('button.knopf', { onclick: async () => { if (!(await api.tu('torschloss', { code: api.lokal.code || '' }))?.ok) { wackeln(zeile); api.lokal.code = ''; male(); } } }, 'OK'));
        el.append(text('*Netz ausgefallen. Handlosung eingeben:* Marke, dann Ausfahrt.'), h('div', { style: { height: '10px' } }), zeile, h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' } }, tasten));
        male();
        return { neu(a) { if (a.z.tor) a.schliesse(); } };
      },
    },

    auftrag: {
      titel: 'Löschauftrag',
      aufbau(el, api) {
        const z = api.z;
        el.append(h('div.anzeige.mono', tabelle(null, [['Auftrag', 'Hallgrub, alles'], ['Erteilt', '18.06. 21:07 UTC'], ['Konto', 'DEMIR-2'], ['Stand', z.loesch + ' %'], ['Status', z.gestoppt ? 'gestoppt' : z.kuehl ? 'gebremst' : 'läuft']])),
          text(z.gestoppt ? 'Der Balken steht. Was ihr habt, bleibt.' : 'Jedes Beweisstück, das ihr sichert, wirft den Balken zurück. Bei 100 Prozent greift eine Notsicherung, das kostet euch eine Minute.', 'leise'));
      },
    },
    ventile: {
      titel: 'Ventile', breit: false,
      aufbau(el, api) {
        const z = api.z;
        if (z.kuehl) { el.append(an('Die Sole rauscht. Archiv, Bildspeicher und Notstrom kühlen ab, der Löschrechner drosselt sich.')); return; }
        el.append(text('Drei Mischventile teilen die Sole auf. Jedes hat fünf Raststellungen, **links : rechts**.'));
        z.ventile.forEach((v, i) => {
          const dreh = (d) => () => api.tu('ventil', { i, v: v + d });
          el.append(h('div.anzeige', { style: { display: 'flex', alignItems: 'center', gap: '10px', margin: '10px 0 0' } }, h('b', { style: { width: '34px', fontSize: '20px' } }, ['I', 'II', 'III'][i]),
            h('button.knopf.dunkel', { onclick: dreh(-1), disabled: v === 0 }, '◀'), h('div.mono', { style: { flex: 1, textAlign: 'center', fontSize: '28px', color: 'var(--akzent-hell)' } }, D.STELLUNGEN[v].join(' : ')), h('button.knopf.dunkel', { onclick: dreh(1), disabled: v === 4 }, '▶')));
        });
        if (z.heiss.length) el.append(h('div.anzeige', { style: { marginTop: '12px', color: 'var(--rot)' } }, z.heiss.map((id) => h('div', id === 'loesch' ? 'Löschrechner: bekommt zu viel, läuft weiter' : `${D.REGALE.find((r) => r.id === id).name}: noch zu heiß`))));
        el.append(knopfreihe(h('button.knopf', { onclick: () => api.tu('sole') }, 'Sole freigeben')));
      },
      blick: { kovac: 'Wie ein Kreislauf: Was der eine Arm bekommt, fehlt dem anderen.' },
    },
    regale: {
      titel: 'Serverregale',
      aufbau(el, api) {
        el.append(teil(api, 1, 3, () => h('div', h('div.anzeige.mono', tabelle(['Regal', 'Temperatur'], D.REGALE.map((r) => [r.name, api.z.kuehl ? (r.id === 'loesch' ? '61 °C' : '19 °C') : r.grad + ' °C']))),
          h('div.papier', h('h4', 'Kühlvorschrift'), text('Lesbar ist ein Regal erst bei 18 °C. Je 3 °C darüber braucht es mindestens 1 Liter Sole je Sekunde.\n\nDer Löschrechner drosselt sich selbst, sobald bei ihm höchstens 3 Liter je Sekunde ankommen.'))),
        'Die Hitze flimmert vor den Anzeigen. Von deinem Platz aus ist nichts abzulesen.')());
      },
    },
    tafel: {
      titel: 'Stollentafel',
      aufbau(el, api) {
        const nah = 'Von dieser Seite spiegelt das Glas der Tafel. Jemand anderer steht besser.';
        el.append(merktab(api, {
          Rohrplan: teil(api, 0, 3, () => h('div.papier', svg(rohrplan)), nah),
          Belegung: teil(api, 2, 3, () => h('div.papier', h('h4', 'Alte Strecken, neue Mieter'), tabelle(['Strecke', 'Heute'], [['Barbara', 'Archiv'], ['Kaiserin', 'Bildspeicher'], ['Leopold', 'Löschrechner'], ['Rudolf', 'Notstrom']])), nah),
        }));
      },
    },

    kette: {
      titel: 'Türprotokoll, Sicherung',
      aufbau(el, api) {
        const z = api.z;
        if (!z.kuehl) { el.append(text('Das Archiv ist zu heiß. Solange die Regale glühen, lässt sich nichts lesen.')); return; }
        if (z.kette) {
          el.append(h('div.anzeige.mono', h('h4', 'Wiederhergestellt, Zeiten in UTC'), tabelle(null, D.KETTE.map((k) => { const b = D.BLOECKE[k]; return [b.zeit.replace('▒', k === 'B' ? '3' : '5'), h('div', b.was, h('div', { style: { color: FARBEN.leise } }, b.wer))]; }))),
            h('div.anzeige', h('h4', 'Schlüsselverwaltung'), text('**DEMIR-2**, Zweitschlüssel von Elif Demir. Ausgestellt nach einem Anruf, Freigabe allein durch Stimmerkennung. Keine Unterschrift, keine Abholung.')));
          if (z.gegen) el.append(an('Gesichert: Elif Demirs Zugang wurde missbraucht.'));
          else el.append(text('Laut Protokoll steht Elif Demir um 21:01 Uhr mit ihrem Schlüssel an der Villa. Habt ihr etwas, das dagegen spricht?'), knopfreihe(h('button.knopf', { onclick: async () => { const b = await api.waehleBeweis('Was widerspricht dem Schlüssel?'); if (b) api.tu('gegenbeleg', { beweis: b }); } }, 'Gegenbeleg vorlegen')));
          return;
        }
        const namen = Object.keys(D.BLOECKE), meine = api.teile(namen.length).map((i) => namen[i]);
        el.append(text('Die Sicherung ist in Blöcke zerfallen. **Prüfzahl = Prüfzahl davor + Minute + Leser**, davon die letzten zwei Stellen. Was nicht in die Kette passt, gehört nicht hinein.', 'leise'),
          h('div.anzeige.mono', { style: { marginTop: '10px', textAlign: 'center' } }, `19:00 Tür geschlossen · Leser 8 · Prüfzahl ${D.KETTE_START}`));
        el.append(h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: '6px', marginBottom: '12px' } }, Array.from({ length: 6 }, (_, i) => h('button.knopf.dunkel', { style: { padding: '12px 0', fontSize: '22px', minHeight: '48px' }, onclick: () => z.reihe[i] && api.tu('blockWeg', { i }) }, z.reihe[i] || '·'))));
        el.append(h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '7px' } }, namen.map((n) => {
          const b = D.BLOECKE[n], da = z.reihe.includes(n);
          return h('button.anzeige', { style: { margin: 0, padding: '8px 9px', textAlign: 'left', color: 'var(--elfenbein)', opacity: da ? .38 : 1, font: '500 12.5px/1.35 var(--maschine)', minHeight: '92px' }, onclick: () => !da && api.tu('block', { n }) },
            h('b', { style: { float: 'right', fontSize: '20px', color: 'var(--akzent)' } }, n), meine.includes(n) ? [b.zeit, h('br'), b.was, h('br'), h('span', { style: { color: FARBEN.leise } }, b.wer), h('br'), `Leser ${b.leser} · PZ ${D.zwei(b.pz)}`] : h('span', { style: { color: FARBEN.leise } }, '▒▒:▒▒', h('br'), 'liegt auf einem', h('br'), 'anderen Handy'));
        })));
        el.append(knopfreihe(h('button.knopf', { disabled: z.reihe.length < 6, onclick: () => api.tu('kettePruefen') }, 'Kette prüfen')));
      },
      blick: { haddad: 'Rechne rückwärts: Prüfzahl minus Leser minus Minute muss beim Vorgänger landen.' },
    },

    laden: {
      titel: 'Ladenetz Attersee',
      aufbau(el, api) {
        const z = api.z;
        if (!z.kuehl) { el.append(text('Keine Verbindung. Das Regal ist überhitzt.')); return; }
        if (z.laden) { el.append(an('Gesichert: 24,0 kWh am Ladepunkt Seeleiten Süd, 20:38 bis 21:14 Uhr MESZ.'), text(api.beweisInfo('ladebeleg_mietwagen').text)); return; }
        const wahl = z.wahl;
        el.append(text('Lumen hat an diesem Tag einen Mietwagen bezahlt. Der Name des Fahrers ist gelöscht. **Welcher Ladevorgang gehört zu dem Wagen?**', 'leise'), h('div', { style: { height: '10px' } }), merktab(api, {
          Mietvertrag: teil(api, 0, 3, () => h('div.papier', h('h4', 'Mietvertrag, E-Limousine'), tabelle(null, [['Fahrer', '▒▒▒▒▒▒ (Firmenkunde Lumen)'], ['Übernahme', '18.06., 15:10 Uhr, Flughafen München'], ['Rückgabe', '19.06., 00:20 Uhr, ebendort'], ['Akku', '80 kWh, übernommen voll, zurück mit 10 %'], ['Strecke', '480 km, hin und zurück'], ['Verbrauch', '20 kWh je 100 km'], ['Laden', 'ein einziges Mal, am See']]))),
          Ladungen: teil(api, 1, 3, () => h('div', D.LADUNGEN.map((l, i) => h('button.anzeige.mono', { style: { display: 'block', width: '100%', textAlign: 'left', margin: '0 0 6px', padding: '8px 10px', fontSize: '13.5px', color: 'var(--elfenbein)', borderColor: wahl === i ? 'var(--akzent)' : null, background: wahl === i ? 'var(--nacht3)' : null }, onclick: () => api.tu('ladung', { i }) },
            h('b', l[0]), ` · ${l[1]}–${l[2]}`, h('br'), h('span', { style: { color: FARBEN.leise } }, `Zähler ${l[3]} → ${l[4]} · Karte *${l[5]}`))))),
          Karte: teil(api, 2, 3, () => h('div', h('div.anzeige', h('h4', 'Ladepunkte, Luftlinie zur Villa Nordin'), tabelle(null, [['Seeleiten Süd', '120 m'], ['Kirchenplatz', '1,4 km'], ['Steg Ost', '3,1 km, anderes Ufer']])), h('div.anzeige', text('Fahrzeit München–Attersee: mindestens 2½ Stunden.\n\nDas Ladenetz schreibt UTC. Im Juni gilt hier MESZ, also UTC + 2.')))),
        }), knopfreihe(h('button.knopf', { disabled: wahl == null, onclick: () => api.tu('ladungSichern') }, wahl == null ? 'Ladung auswählen' : `Sichern: ${D.LADUNGEN[wahl][0]}, ${D.LADUNGEN[wahl][1]}`)));
      },
      blick: { brandt: 'Wer lädt schon am Tatort? Jemand, der ohnehin dort warten muss.' },
    },

    fenster: {
      titel: 'Aufzeichnung 21:04 Uhr',
      // Beim Einstellen nicht neu aufbauen, erst wenn ein Schritt gelöst ist oder sich das Team ändert
      aufbau(huelle, api0) {
        const el = h('div'), key = (a) => [a.z.kuehl, a.z.zeit, a.z.fenster, a.anzahl, a.nummer].join();
        let k = key(api0);
        huelle.append(el); fensterAnsicht(el, api0);
        return { neu(a) { if (key(a) !== k) { k = key(a); el.replaceChildren(); fensterAnsicht(el, a); } } };
      },
      blick: { marlin: 'Ich war im Juni einmal dort. Man sitzt bis spät im Hellen auf der Terrasse.' },
    },

    gesichter: {
      titel: 'Echo',
      aufbau(el, api) {
        const z = api.z, f = D.GESICHTER[z.gesicht];
        if (!f) { el.append(text('Die Bildwand ist dunkel.'), knopfreihe(h('button.knopf', { onclick: () => api.oeffne('anklage') }, 'Zur Anklage'))); return; }
        el.append(h('div', { style: { display: 'flex', gap: '14px', alignItems: 'center' } }, svg(portraet(f.id), { style: { width: '104px', flex: 'none', filter: 'saturate(.5) hue-rotate(8deg)' } }), h('div', h('h3', f.name), h('div', f.rolle), h('div.leise', `Gesicht ${z.gesicht + 1} von ${D.GESICHTER.length}`))),
          h('div.anzeige', { style: { marginTop: '12px', fontSize: '18px' } }, `„${f.sagt}“`));
        if (z.antwort) el.append(h('div', { style: { color: 'var(--rot)', margin: '0 0 10px' } }, z.antwort));
        const v = z.vorschlag;
        if (v) {
          const titel = api.beweisInfo(v.beweis).titel;
          el.append(h('div.papier', h('b', v.name), ` will vorlegen: ${titel}`));
          el.append(v.von === api.ich.id ? h('div', text('Jemand aus dem Team muss zustimmen.', 'leise'), knopfreihe(h('button.knopf.dunkel', { onclick: () => api.tu('zurueck') }, 'Zurückziehen')))
            : knopfreihe(h('button.knopf', { onclick: () => api.tu('zustimmen', { beweis: v.beweis }) }, 'Einverstanden'), h('button.knopf.dunkel', { onclick: () => api.tu('zurueck') }, 'Nein, warte')));
        } else el.append(knopfreihe(h('button.knopf', { onclick: async () => { const b = await api.waehleBeweis('Womit widerlegt ihr das?'); if (b) api.tu('vorlegen', { beweis: b, nr: z.gesicht }); } }, 'Mit Beweis widerlegen')));
      },
      blick: { brandt: 'Achtet darauf, wer gesteht und wer sich verteidigt.' },
    },
    anklage: {
      titel: 'Anklage',
      aufbau(el, api) {
        const z = api.z;
        if (!beimFinale(z)) return;
        el.append(text('Vier Punkte, zu jedem ein Beleg. Ändern könnt ihr alles, bis alle unterschrieben haben.', 'leise'));
        for (const [k, a] of Object.entries(D.ANKLAGE)) {
          const f = z.anklage[k];
          el.append(h('div.anzeige', { style: { margin: '10px 0 0' } }, h('b', a.frage), h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', margin: '8px 0' } }, Object.entries(a.wahl).map(([id, n]) => h('button.knopf' + (f.wahl === id ? '' : '.dunkel'), { style: { fontSize: '14px', padding: '9px 6px' }, onclick: () => api.tu('anklagen', { k, wahl: id }) }, k === 'taeter' ? svg(portraet(id), { style: { width: '58px', height: '70px', overflow: 'hidden', margin: '0 auto 4px' } }) : null, n))),
            h('button.knopf.dunkel', { style: { width: '100%', fontSize: '14.5px', padding: '10px' }, onclick: async () => { const b = await api.waehleBeweis(a.beleg); if (b) api.tu('anklagen', { k, beleg: b }); } }, f.beleg ? 'Beleg: ' + api.beweisInfo(f.beleg).titel : a.beleg + ' Beleg wählen')));
        }
        const voll = Object.values(z.anklage).every((f) => f.wahl && f.beleg), schon = z.unter.includes(api.ich.id), offen = online(api).filter((p) => !z.unter.includes(p.id)).map((p) => p.name);
        if (z.urteil) el.append(h('div', { style: { color: 'var(--rot)', marginTop: '12px' } }, z.urteil));
        el.append(knopfreihe(h('button.knopf', { disabled: !voll || schon, onclick: () => api.tu('unterschreiben') }, schon ? `Wartet auf ${offen.join(', ') || 'das Team'}` : voll ? 'Unterschreiben' : 'Noch unvollständig')));
      },
    },
  },

  gegenstaende: { vierkant: { name: 'Vierkantschlüssel', text: 'Passt auf Ventile. Schwer, ölig und garantiert nicht vernetzt.' } },
  beweise: {
    stollenbuch: { titel: 'Schichtbuch im Berg', text: 'Papier und Stempeluhr: Elif Demir war am 18. Juni von 19:38 bis 22:12 Uhr im Stollen Hallgrub, gut vierzig Kilometer vom Attersee entfernt.' },
    original_protokoll: { titel: 'Originales Türprotokoll', text: '21:01 Uhr Tür geöffnet mit Zweitschlüssel DEMIR-2, gehalten von Gerät LX-07. 21:02 verriegelt, 21:03 Notöffner gesperrt, 21:04 Löschgas von Hand ausgelöst, 21:05 entriegelt und Einträge gelöscht. LX-07 ist ein Dienstgerät der Technikleitung, Kürzel TL-1.' },
    elif_zugang_missbraucht: { titel: 'Elif Demirs Zugang missbraucht', text: 'Als ihr Zweitschlüssel DEMIR-2 an der Villa benutzt wurde, war Elif Demir nachweislich im Berg. Den Schlüssel hatte sich jemand mit ihrer nachgemachten Stimme ausstellen lassen.' },
    ladebeleg_mietwagen: { titel: 'Ladebeleg des Mietwagens', text: 'Der Mietwagen aus München stand am 18. Juni von 20:38 bis 21:14 Uhr am Ladepunkt Seeleiten Süd, 120 Meter von der Villa und damit in ihrem WLAN. Bezahlt mit Firmenkarte *4417, Technikleitung, Kürzel TL-1.' },
    fenster_lissabon: { titel: 'Das Fenster in Lissabon', text: 'Um 21:04 Uhr MESZ war es in Lissabon 20:04 Uhr und taghell, die Sonne stand zehn Grad hoch. Im Videobild von Samuel Achter ist hinter dem Fenster tiefe Nacht. Das Bild ist nicht echt.' },
  },

  raetsel: [
    { id: 'tor', name: 'Das Stollentor', offen: (z) => !z.tor, hinweise: ['Schichtbuch, Stempelstreifen und Betriebsordnung gehören zusammen. Lest sie euch vor und ordnet die Marken den Leuten zu.', 'Die Sicherheitsprüfung trägt eine gerade Marke, die Kältetechnik auch. Nur eine Zuordnung hält die acht Stunden ein. Und die Stempeluhr geht vor.', 'Marke 14, gestempelt um 22:24, richtig also 22:12. Die Losung ist 14 22:12.'] },
    { id: 'kuehlung', name: 'Die Kühlung', offen: (z) => z.tor && !z.kuehl, hinweise: ['Rechnet zuerst aus, wie viel Sole jedes Regal braucht. Die Stollentafel sagt, welche Strecke zu welchem Regal führt. Für die Ventile braucht ihr Werkzeug aus der Lade am Stollentor.', 'Archiv 8, Bildspeicher 7, Notstrom 4 Liter mindestens, Löschrechner höchstens 3. Archiv und Löschrechner hängen am selben Ventil.', 'Ventil I auf 1 : 1, Ventil II auf 3 : 1, Ventil III auf 2 : 1.'] },
    { id: 'kette', name: 'Die zerfallene Sicherung', offen: (z) => z.kuehl && !z.kette, hinweise: ['Beginnt bei Prüfzahl 37 und sucht den Block, der genau darauf folgt. Sechs Blöcke sind echt, zwei wurden untergeschoben.', 'Der erste Block ist M: 37 + 1 + 23 = 61. Bei den Blöcken mit unlesbarer Minute verrät die Rechnung die Minute.', 'Die Reihenfolge ist M, R, B, A, K, G.'] },
    { id: 'schluessel', name: 'Der Zweitschlüssel', offen: (z) => z.kette && !z.gegen, hinweise: ['Ein Schlüssel ist noch keine Person. Wo war Elif Demir an diesem Abend wirklich?', 'Am Stollentor habt ihr etwas gefunden, das niemand löschen kann.', 'Legt das Schichtbuch im Berg als Gegenbeleg vor.'] },
    { id: 'laden', name: 'Der Mietwagen', offen: (z) => z.kuehl && !z.laden, hinweise: ['Wie viel Strom muss der Wagen unterwegs geladen haben? Akku, Strecke und Rückgabe verraten es.', 'Verbraucht wurden 96 kWh, voll gestartet, 8 kWh übrig: geladen wurden 24. Rechnet die Zeiten in MESZ um und prüft, wann der Wagen überhaupt dort sein konnte und wie nah der Ladepunkt an der Villa ist.', 'Es ist Seeleiten Süd, 18:38 bis 19:14 UTC.'] },
    { id: 'fenster', name: 'Das Videobild', offen: (z) => z.kuehl && !z.fenster, hinweise: ['Der Stempel im Bild zeigt UTC. Welche Zeit gilt im Juni in Lissabon, und wo steht dann die Sonne?', '19:04 UTC ist in Lissabon 20:04 Uhr Sommerzeit, die Sonne steht rund 10 Grad hoch. Vergleicht das mit dem Standbild.', 'Stellt 20:04 und 10 Grad ein und tippt dann im Standbild auf das Fenster.'] },
    { id: 'gesichter', name: 'Vier Gesichter', offen: (z) => z.see && !beimFinale(z), hinweise: ['Zu jedem Gesicht gibt es genau das eine Beweisstück, das seine Behauptung unmöglich macht. Blättert euer Notizbuch durch.', 'Mira Nordin, Elif Demir und Konstantin Voss werden durch ihre eigenen Belege entlastet. Beim letzten Gesicht müsst ihr das Alibi selbst angreifen.', 'Der Reihe nach: Mira Nordin auf dem See, Elif Demirs Zugang missbraucht, der Beleg für Konstantin Voss, das Fenster in Lissabon.'] },
    { id: 'anklage', name: 'Die Anklage', offen: (z) => beimFinale(z) && !z.fertig, hinweise: ['Wer hat sich als Einziger verteidigt statt gestanden? Und welcher Beleg bringt diese Person an den See?', 'Das Kürzel TL-1 steht auf mehreren Belegen: Es ist die Technikleitung. Das Fenster entlarvt die gefälschte Quelle, die Patientendaten erklären das Warum.', 'Samuel Achter (Ladebeleg), Löschgas (Löschgas), Videobild (Fenster in Lissabon), gestohlene Patientendaten (Patientendaten).'] },
  ],

  // ---- Aktionen, laufen nur am Fernseher ------------------------------------------------
  aktionen: {
    lade(ctx) { if (ctx.z.schluessel) return; ctx.z.schluessel = true; ctx.nimm('vierkant'); ctx.sage('In der Lade liegt ein Vierkantschlüssel, ölig und schwer.'); },
    torschloss(ctx, { code }) {
      const z = ctx.z;
      if (z.tor) return { ok: true };
      if (code !== D.TOR_CODE) { ctx.sage(String(code).length < 6 ? 'Die Losung hat sechs Ziffern.' : 'Das Schloss summt ablehnend.'); return { ok: false }; }
      z.tor = true; ctx.geloest('tor'); ctx.beweis('stollenbuch'); ctx.schliesse(true); ctx.film('halle', { aktion: 'durchsTor', daten: { alle: true } });
      return { ok: true };
    },
    durchsTor(ctx, { alle }) { if (ctx.z.tor) ctx.szene('halle', !!alle); },
    ventil(ctx, { i, v }) {
      const z = ctx.z;
      if (z.kuehl || !(i in z.ventile) || !D.STELLUNGEN[v]) return;
      if (!ctx.hat('vierkant')) { ctx.sage('Das Ventil sitzt fest. Ohne Vierkantschlüssel dreht sich nichts. Vielleicht liegt einer vorne am Tor.'); return; }
      z.ventile[i] = v; z.heiss = [];
    },
    sole(ctx) {
      const z = ctx.z;
      if (z.kuehl) return;
      if (!ctx.hat('vierkant')) { ctx.sage('Der Haupthahn braucht einen Vierkantschlüssel. Vielleicht liegt einer vorne am Tor.'); return; }
      z.heiss = D.kuehlFehler(z.ventile);
      if (z.heiss.length) { ctx.vibriere(200); return; }
      z.kuehl = true; ctx.geloest('kuehlung'); geschafft(ctx); ctx.melde('Die Regale kühlen ab. Drei Bildschirme am Leitstand wachen auf.', 'Serverhalle');
    },
    block(ctx, { n }) { const z = ctx.z; if (z.kuehl && !z.kette && D.BLOECKE[n] && !z.reihe.includes(n) && z.reihe.length < 6) z.reihe.push(n); },
    blockWeg(ctx, { i }) { if (!ctx.z.kette) ctx.z.reihe.splice(i, 1); },
    kettePruefen(ctx) {
      const z = ctx.z;
      if (z.kette || z.reihe.length < 6) return;
      let p = D.KETTE_START, gut = 0;
      for (const n of z.reihe) { const b = D.BLOECKE[n]; const min = (b.pz - b.leser - p + 200) % 100; if (n !== D.KETTE[gut] || min > 5) break; p = b.pz; gut++; }
      if (gut < 6) { ctx.sage(gut ? `Die Kette hält bis Glied ${gut}, danach reißt sie.` : 'Schon das erste Glied passt nicht zur Prüfzahl 37.'); ctx.vibriere(200); return; }
      z.kette = true; ctx.geloest('kette'); ctx.beweis('original_protokoll'); geschafft(ctx);
    },
    gegenbeleg(ctx, { beweis }) {
      const z = ctx.z;
      if (!z.kette || z.gegen) return;
      if (beweis !== 'stollenbuch') { ctx.sage('Das widerspricht dem Schlüssel nicht. Wo war Elif Demir selbst?'); return; }
      z.gegen = true; ctx.geloest('schluessel'); ctx.beweis('elif_zugang_missbraucht'); geschafft(ctx);
    },
    ladung(ctx, { i }) { if (!ctx.z.laden && D.LADUNGEN[i]) ctx.z.wahl = i; },
    ladungSichern(ctx) {
      const z = ctx.z;
      if (z.laden || !z.kuehl || z.wahl == null) return;
      if (z.wahl !== D.LADUNG_RICHTIG) { z.wahl = null; ctx.strafe(30); ctx.sage('Dieser Ladevorgang passt nicht zum Wagen. Prüft Strommenge, Uhrzeit und Entfernung.'); return; }
      z.laden = true; ctx.geloest('laden'); ctx.beweis('ladebeleg_mietwagen'); geschafft(ctx);
    },
    himmel(ctx, { zeit, grad }) {
      const z = ctx.z;
      if (z.zeit) return { ok: true };
      if (!z.kuehl) return { ok: false };
      const uhr = `${String(zeit).slice(0, 2)}:${String(zeit).slice(2)}`;
      if (uhr !== D.ORTSZEIT) { ctx.sage('Das ist nicht die Ortszeit zum Stempel im Bild.'); return { ok: false }; }
      if (grad < D.SONNE[0] || grad > D.SONNE[1]) { ctx.sage('Die Uhrzeit stimmt. Aber dort steht die Sonne nicht.'); return { ok: false }; }
      z.zeit = true; ctx.vibriere(80, true); return { ok: true };
    },
    widerspruch(ctx, { ort }) {
      const z = ctx.z;
      if (!z.zeit || z.fenster) return;
      const sonst = { person: 'Jedes Haar sitzt. Echo ist gut, am Gesicht werdet ihr nichts finden.', lampe: 'Eine Lampe darf auch am Abend schon brennen.', bild: 'Ein Bild vom Meer. Unauffällig.', stempel: 'Der Stempel kommt vom Server und stimmt.', kommode: 'Eine Kommode. Sie wirft Schatten, wie sie soll.', wand: 'Nur eine Wand.' };
      if (ort !== 'fenster') { ctx.sage(sonst[ort] || sonst.wand); return; }
      z.fenster = true; ctx.geloest('fenster'); ctx.beweis('fenster_lissabon'); geschafft(ctx);
    },
    zumSee(ctx, { alle }) { if (ctx.z.see) ctx.szene('see', !!alle); },

    vorlegen(ctx, { beweis, nr }) {
      const z = ctx.z;
      if (beimFinale(z) || !z.see || z.vorschlag || nr !== z.gesicht || !ctx.hatBeweis(beweis)) return;
      z.antwort = '';
      if (ctx.anzahl > 1) { z.vorschlag = { beweis, von: ctx.spieler.id, name: ctx.spieler.name }; ctx.vibriere(120, true); } else pruefeGesicht(ctx, beweis);
    },
    zustimmen(ctx, { beweis }) {
      const v = ctx.z.vorschlag;
      if (!v || v.beweis !== beweis || (v.von === ctx.spieler.id && ctx.anzahl > 1)) return;
      ctx.z.vorschlag = null; pruefeGesicht(ctx, beweis);
    },
    zurueck(ctx) { ctx.z.vorschlag = null; },

    anklagen(ctx, { k, wahl, beleg }) {
      const z = ctx.z, f = z.anklage[k];
      if (!f || z.fertig || !beimFinale(z)) return;
      if (wahl && D.ANKLAGE[k].wahl[wahl]) f.wahl = wahl;
      if (beleg && ctx.hatBeweis(beleg)) f.beleg = beleg;
      z.unter = []; z.urteil = '';
    },
    unterschreiben(ctx) {
      const z = ctx.z;
      if (z.fertig || !beimFinale(z) || !Object.values(z.anklage).every((f) => f.wahl && f.beleg)) return;
      if (!z.unter.includes(ctx.spieler.id)) z.unter.push(ctx.spieler.id);
      if (!ctx.alle.every((p) => z.unter.includes(p.id))) return;
      const { richtig, tipp } = D.pruefeAnklage(z.anklage);
      z.unter = [];
      if (richtig < 4) { ctx.strafe(120); z.urteil = `${richtig} von 4 Punkten halten stand. ${tipp}`; ctx.vibriere(250, true); return; }
      z.fertig = true; z.urteil = ''; ctx.geloest('anklage'); ctx.schliesse(true); ctx.film('schluss', { aktion: 'fertig' });
    },
    fertig(ctx) {
      const w = ctx.wertung(), tipps = w.reduce((a, r) => a + r.tipps, 0), falsch = w.reduce((a, r) => a + r.falsch, 0);
      const rang = tipps + falsch === 0 ? 'Lückenlos. Kein Hinweis, kein Fehlgriff. So etwas glaubt euch kein Protokoll der Welt.'
        : tipps + falsch <= 4 ? 'Eine Anklage, die vor jedem Gericht hält. Echo hat kein weiteres Wort gesagt.'
          : 'Der Weg war nicht der kürzeste, aber das Ergebnis stimmt. Und nur das zählt vor Gericht.';
      ctx.abschluss({ titel: 'Fall Nullpunkt gelöst', text: rang + '\n\nDaten lügen. Physik nicht.', bild: 'ausgang.jpg' });
    },
  },

  // Der Löschbalken steigt langsam. Er macht Druck, beendet aber nie das Spiel.
  takt(ctx) {
    const z = ctx.z;
    if (z.gestoppt || ++sekunden < (z.kuehl ? 32 : 18)) return;
    sekunden = 0; z.loesch++;
    const stufe = [50, 75, 90].filter((s) => z.loesch >= s).length;
    if (stufe > z.warnung) ctx.melde(['Die Hälfte der Sicherung ist weg.', 'Drei Viertel sind gelöscht.', 'Es wird knapp. Gleich greift die Notsicherung.'][stufe - 1], 'Löschauftrag');
    z.warnung = stufe;
    if (z.loesch >= 100) { z.loesch = 70; z.warnung = 1; ctx.strafe(60); ctx.melde('Die Notsicherung hat den Balken zurückgeworfen.', 'Löschauftrag'); }
  },
};

function pruefeGesicht(ctx, beweis) {
  const z = ctx.z, f = D.GESICHTER[z.gesicht];
  if (!f.belege.includes(beweis)) { ctx.strafe(30); z.antwort = 'Das Gesicht lächelt ungerührt. Dieser Beweis trifft die Behauptung nicht.'; return; }
  z.antwort = ''; z.gesicht++; ctx.melde(f.nach, f.name); ctx.blitz([80, 220, 240]);
  if (beimFinale(z)) { z.gestoppt = true; ctx.geloest('gesichter'); ctx.schliesse(true); ctx.film('stille'); }
}
