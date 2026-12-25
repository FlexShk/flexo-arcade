// Nullpunkt, Raum 1: Die Villa. Achtung, enthält Lösungen.
import { h, text, walzen, tabs, wackeln } from '../../../engine/ui.js';
import { portraet } from '../portraets.js';
import { PLAN, RAEUME, planSvg, flaschenSvg, schreiberSvg, wechselrichterSvg, seekarteSvg, kameraSvg, protokoll } from './daten.js';

const LAMPEN = [['decke', 'Decke'], ['steh', 'Stehlampe'], ['kamin', 'Kamin'], ['pendel', 'Esstisch'], ['regal', 'Regal']];
const STUFEN = ['Aus', 'Halb', 'Voll'];
const svg = (s, klasse = '') => h('div' + klasse, { html: s, style: { marginBottom: '8px' } });
const anzeige = (titel, ...k) => h('div.anzeige', titel ? h('h4', titel) : null, ...k);
const tabelle = (kopf, zeilen) => h('table', kopf ? h('tr', kopf.map((x) => h('th', x))) : null, zeilen.map((z) => h('tr', z.map((x) => h('td', x)))));
const abstand = (px = 12) => h('div', { style: { height: px + 'px' } });
const anderer = (api, was) => (api.anzahl > 1 ? text(`*${was}*`, 'leise') : null);
const feld = (name) => h('div', { style: { font: '600 15px var(--ui)', color: 'var(--grau)', textAlign: 'center', margin: '12px 0 6px' } }, name);

// Eingabe mit Walzen: merkt sich die Stellung auf dem Handy, wackelt bei falscher Antwort
function eingabe(api, { schluessel, stellen, zeichen, start, aktion, knopf, trenner }) {
  const w = walzen({ stellen, zeichen, start: api.lokal[schluessel] || start, beiAenderung: (_, i) => { api.lokal[schluessel] = i; } });
  if (trenner) w.children[trenner].style.marginLeft = '18px';
  return h('div', w, h('div.reihe', { style: { marginTop: '12px' } }, h('button.knopf', {
    onclick: async (e) => { const b = e.currentTarget; b.disabled = true; const r = await api.tu(aktion, { wert: w.wert }); b.disabled = false; if (!r?.ok) w.wackeln(); },
  }, knopf)));
}

const LEUTE = {
  jakob: ['Jakob Nordin, 44', 'Gründer von Lumen. Das Opfer.', 'Von der Feuerwehr um 21:49 im Serverraum gefunden. Keine Wunden, kein Kampf, nichts gestohlen.\n\nGegen 20:45 schrieb er seinen Leuten: *„Fangt ohne mich an, hier spinnt der Serverraum.“*'],
  mira: ['Mira Nordin, 41', 'Ehefrau, Anwältin', 'Lebt seit März getrennt von Jakob in Unterach. Erbt seinen Anteil an der Firma.\n\n*„Mein Ruderboot liegt noch an seinem Steg. Ich war auf dem Wasser, wie jeden Donnerstag. Im Haus war ich nicht.“*'],
  voss: ['Konstantin Voss, 58', 'Investor', 'Will Lumen verkaufen, der Vertrag soll Ende Juni unterschrieben werden. Jakob bremste zuletzt.\n\n*„Ich war in Linz, im Studio der Firma. Was am See passiert, weiß ich aus dem Telefon.“*'],
  elif: ['Elif Demir, 36', 'Sicherheitschefin', 'Hat das Haus eingerichtet und als Einzige einen Admin-Zugang.\n\n*„Ich bin im Berg, im Rechenzentrum. Um 21:34 kam die Meldung, dass der Flaschendruck niedrig ist. Da habe ich sofort die Feuerwehr gerufen.“*'],
  samuel: ['Samuel Achter, 43', 'Mitgründer, Technikchef', 'Hat Lumen 2017 mit Jakob aufgebaut. Zuletzt stritten die beiden über den nächsten Produktstart.\n\n*„Ich bin seit Dienstag in Lissabon. Um neun saß ich mit dem Vorstand im Videocall. Ich verstehe das alles nicht.“*'],
};

const DANACH = { licht: (z) => z.p1, sensoren: (z) => z.p2, luft: (z) => z.luft, tatzeit: (z) => z.tatzeit };
const pruefEnde = (ctx) => {
  const z = ctx.z;
  if (z.see && z.tablet && z.luecke && !z.ende) { z.ende = true; ctx.film('schluss', { aktion: 'fertig' }); }
};

export default {
  titel: 'Die Villa',
  dauer: 25,
  filme: {
    intro: [
      { titel: 'Seeleiten am Attersee', text: 'Donnerstag, 18. Juni 2026, 22:10 Uhr. Die Feuerwehr packt zusammen. Das Haus am Wasser ist dunkel, nur hinter einer Tür leuchtet es rot.', bild: '../titel.jpg' },
      { titel: 'Jakob Nordin', portraet: 'jakob', text: 'Gründer der KI-Firma Lumen. Vor zwanzig Minuten tot in seinem eigenen Serverraum gefunden. Morgen wollte er vor die Presse treten.' },
      { titel: 'Das Haus', text: 'LUMA, die Stimme der Villa, meldet: *„Seit 18:52 Uhr war außer Herrn Nordin niemand im Haus. Mein Protokoll ist vollständig.“*\n\nDaten lügen nicht, heißt es. Seht selbst nach.' },
    ],
    glas: [{ titel: 'Guten Abend, Jakob', text: 'Das Licht im Raum steht wie um 20:52 Uhr. LUMA wechselt vom Gastmodus ins Eigentümerprofil. Auf der Glasfront erscheint Jakobs Handschrift.' }],
    gang: [{ titel: 'Der Technikgang ist offen', bild: 'gang.jpg', text: 'Alle acht Melder sind zugeordnet. Zu keinem Zeitpunkt war Bewegung in zwei Räumen zugleich. Jakob war also wirklich allein, und sein letzter Weg führte in den Serverraum.' }],
    luft: [
      { titel: '48 Minuten später', bild: 'gang.jpg', text: 'Der Sauerstoff steigt von 9 auf 21 Prozent. Das Rot über der Tür erlischt, der Riegel fährt zurück.' },
      { titel: 'Kein Feuer', bild: 'server.jpg', text: 'Argon und Stickstoff haben die Luft aus dem Raum gedrückt. Wer hier steht, ist in weniger als einer Minute bewusstlos. Die Rauchmelder blieben still. Jemand hat die Anlage befohlen.' },
    ],
    mira: [{ titel: 'Das Boot am Steg', portraet: 'mira', text: 'Mira Nordin hat auf der Terrasse gewartet. Sie legt ihre Sportuhr auf das Geländer. *„Sie denken, ich war es. Dann rechnen Sie bitte genau.“*' }],
    schluss: [
      { titel: 'Was feststeht', bild: 'server.jpg', text: 'Vier Minuten sind aus dem Protokoll verschwunden, und in der dritten davon starb Jakob Nordin. Druckschreiber, Wechselrichter, Sportuhr: Was nicht am Hausnetz hängt, erzählt eine andere Geschichte als LUMA.' },
      { titel: 'Die nächste Spur', text: 'Während Jakob starb, lief der Vorstandscall, zu dem er selbst geladen hatte. Aufgezeichnet wurde er im Avatar-Studio von Lumen, in Linz. Dort brennt um Mitternacht noch Licht.' },
    ],
  },

  start: () => ({ licht: { decke: 0, steh: 0, kamin: 0, pendel: 0, regal: 0 }, p1: false, sensor: {}, p2: false, luft: false, luecke: false, tatzeit: false, see: false, feld: null, tablet: false, ende: false }),

  startszene: 'wohnen',
  szenen: {
    wohnen: {
      name: 'Wohnhalle', bild: 'wohnen.jpg', licht: { rgb: [60, 130, 190], hell: 70 },
      ebenen: LAMPEN.flatMap(([id]) => [
        { bild: `licht_${id}_halb.webp`, x: 0, y: 0, b: 1920, h: 1080, wenn: (z) => z.licht[id] === 1 },
        { bild: `licht_${id}.webp`, x: 0, y: 0, b: 1920, h: 1080, wenn: (z) => z.licht[id] === 2 },
      ]),
      stellen: [
        { id: 'panel', name: 'Schalttafel', x: 1585, y: 450, b: 95, h: 100, nah: 'panel' },
        { id: 'akte', name: 'Polizeiakte', x: 1405, y: 655, b: 170, h: 60, nah: 'akte' },
        { id: 'haustablet', name: 'Haus-Tablet', x: 1410, y: 594, b: 110, h: 60, nah: 'hausdaten' },
        { id: 'glas', name: 'Glasfront', x: 735, y: 335, b: 455, h: 190, nah: (z) => (z.p1 ? 'glas' : null), text: 'Dahinter der See, in den Scheiben ihr selbst. Im Glas steckt eine Anzeige, sie ist aus.' },
        { id: 'tuer', name: 'Tür zum Technikgang', x: 1480, y: 395, b: 85, h: 270, nah: (z) => (z.p2 ? null : z.p1 ? 'sensoren' : null), text: (z) => (z.p2 ? 'Offen. Dahinter liegt der Technikgang.' : 'Verriegelt. LUMA: „Im Gastmodus nicht verfügbar.“') },
        { id: 'fernrohr', name: 'Fernrohr', x: 1290, y: 485, b: 90, h: 145, text: 'Auf die Seemitte gerichtet. Dort blinken die Leuchtbojen, jede mit eigener Nummer.' },
        { id: 'terrasse', name: 'Terrasse', x: 1190, y: 530, b: 95, h: 100, nah: (z) => (z.tatzeit ? 'mira' : null), text: 'Draußen sitzt Mira Nordin in eine Decke gewickelt. „Fragen Sie mich, wenn Sie wissen, wann es passiert ist.“' },
        { id: 'kamin', name: 'Kamin', x: 215, y: 555, b: 265, h: 130, text: 'Gasflammen hinter Stein, geschaltet von der Schalttafel.' },
        { id: 'regal', name: 'Regal', x: 535, y: 520, b: 265, h: 110, text: 'Bücher über Ethik und neuronale Netze. Mehrere sind voller Klebezettel.' },
        { id: 'robo', name: 'Saugroboter', x: 1005, y: 785, b: 95, h: 65, text: 'Er fährt nur, wenn niemand zu Hause ist. Heute stand er still.' },
        { id: 'sofa', name: 'Sofa', x: 245, y: 640, b: 670, h: 180, text: 'Ein Kissen, eine zerdrückte Stelle. Hier hat eine einzelne Person gesessen.' },
      ],
      zeichne(g, t, z) {
        if (!z.p1) return;
        g.save(); g.fillStyle = 'rgba(184,244,248,.96)'; g.textAlign = 'left'; g.font = '600 44px Caveat'; g.translate(768, 392); g.rotate(-.02);
        ['Kaffee. Zähne putzen.', 'Schlafen. Und dann', 'wieder arbeiten.   J.'].forEach((s, i) => g.fillText(s, i * 6, i * 47));
        g.restore();
      },
    },
    gang: {
      name: 'Technikgang', bild: 'gang.jpg', offen: (z) => z.p2, licht: { rgb: [90, 200, 220], hell: 80 },
      stellen: [
        { id: 'bmz', name: 'Brandmeldezentrale', x: 465, y: 415, b: 115, h: 240, nah: 'bmz' },
        { id: 'lueftung', name: 'Lüftung', x: 612, y: 440, b: 95, h: 170, nah: 'lueftung' },
        { id: 'flaschen', name: 'Löschgas-Flaschen', x: 1195, y: 380, b: 235, h: 580, nah: 'flaschen' },
        { id: 'schild', name: 'Raumschild', x: 1070, y: 490, b: 85, h: 80, nah: 'schild' },
        { id: 'tuer', name: 'Tür zum Serverraum', x: 860, y: 395, b: 200, h: 320, text: (z) => (z.luft ? 'Offen, die Luft ist rein.' : 'Gesperrt. Anzeige: „Sauerstoff 9 %. Lebensgefahr. Lüften vor Zutritt.“') },
        { id: 'loescher', name: 'Feuerlöscher', x: 340, y: 760, b: 90, h: 205, text: 'Unbenutzt, Plombe heil. Gebrannt hat es hier nie.' },
      ],
      zeichne(g, t, z) {
        if (z.luft) { g.fillStyle = 'rgba(95,224,166,.30)'; g.fillRect(921, 466, 78, 108); g.fillStyle = 'rgba(95,224,166,.75)'; g.fillRect(904, 372, 88, 22); return; }
        g.fillStyle = `rgba(255,107,87,${.10 + .10 * Math.sin(t * 2.2)})`; g.fillRect(904, 374, 112, 26);
      },
    },
    server: {
      name: 'Serverraum', bild: 'server.jpg', offen: (z) => z.luft, licht: { rgb: [60, 190, 230], hell: 90 },
      stellen: [
        { id: 'fundort', name: 'Fundort', x: 700, y: 830, b: 570, h: 190, nah: 'fundort' },
        { id: 'konsole', name: 'Konsole', x: 790, y: 400, b: 230, h: 260, nah: 'konsole' },
        { id: 'schrank', name: 'Messschrank', x: 1045, y: 335, b: 150, h: 215, nah: 'messschrank' },
        { id: 'tablet', name: 'Jakobs Tablet', x: 1150, y: 785, b: 175, h: 80, nah: 'tablet' },
        { id: 'duese', name: 'Löschdüse', x: 900, y: 100, b: 120, h: 110, text: 'Reif am Metall. Hier kam das Gas heraus, laut wie ein Triebwerk.' },
        { id: 'racks', name: 'Server', x: 130, y: 200, b: 530, h: 560, text: 'Reihe um Reihe, alles läuft. Die Übertemperatur von 20:58 Uhr findet ihr nirgends bestätigt.' },
        { id: 'gitter', name: 'Bodengitter', x: 900, y: 700, b: 120, h: 70, text: 'Die Abluft. Fremde Fußspuren gibt es hier nicht, nur die von Jakob und der Feuerwehr.' },
      ],
      zeichne(g, t) {
        g.fillStyle = '#4fe3ee';
        for (let i = 0; i < 14; i++) { if (Math.sin(t * (1.3 + i * .37) + i * 2.1) < .55) continue; const l = i % 2; g.fillRect((l ? 1310 : 560) + (i * 31) % 90, 380 + (i * 47) % 300, 7, 4); }
      },
    },
  },

  nahansichten: {
    akte: {
      titel: 'Polizeiakte',
      aufbau(el, api) {
        const seite = (id) => () => h('div', { style: { display: 'grid', gridTemplateColumns: '104px 1fr', gap: '12px' } },
          h('div', { html: portraet(id), style: { borderRadius: '6px', overflow: 'hidden', height: '125px' } }),
          h('div', h('h3', LEUTE[id][0]), text(LEUTE[id][1], 'leise')), h('div', { style: { gridColumn: '1 / 3' } }, text(LEUTE[id][2])));
        el.append(tabs({ Jakob: seite('jakob'), Mira: seite('mira'), Voss: seite('voss'), Elif: seite('elif'), Samuel: seite('samuel') }, api.lokal.i || 0, (i) => { api.lokal.i = i; }));
        return { neu() {} };
      },
      blick: { brandt: 'Vier Menschen, vier Gründe. Verdächtig ruhig ist niemand.', marlin: 'Für morgen war eine Pressekonferenz angesetzt. Das Thema kannte keiner.' },
    },
    panel: {
      titel: 'Schalttafel',
      aufbau(el, api) {
        const knoepfe = h('div');
        const neu = (a) => {
          knoepfe.replaceChildren(...LAMPEN.map(([id, name]) => h('div', { style: { display: 'grid', gridTemplateColumns: '92px 1fr', alignItems: 'center', gap: '8px', marginBottom: '8px' } }, h('b', { style: { font: '600 16px var(--ui)' } }, name),
            h('div.reiter', { style: { margin: 0 } }, STUFEN.map((s, i) => h('button' + (a.z.licht[id] === i ? '.an' : ''), { style: { borderRadius: '6px' }, onclick: () => a.tu('licht', { id, stufe: i }) }, s))))));
          kopf.replaceChildren(text(a.z.p1 ? 'Eigentümerprofil aktiv. Willkommen zurück, Jakob.' : 'Gastmodus. Gesichtserkennung ohne Ergebnis.\n\n*„Stellen Sie das Licht so ein, wie Sie es zuletzt um 20:52 Uhr hatten. Dann weiß ich, dass Sie es sind.“*'));
          unten.style.display = a.z.p1 ? 'none' : '';
        };
        const kopf = h('div.anzeige');
        const unten = h('div.reihe', h('button.knopf', { onclick: async () => { if (!(await api.tu('szeneBestaetigen'))?.ok) wackeln(knoepfe); } }, 'Szene bestätigen'));
        el.append(kopf, knoepfe, unten); neu(api);
        return { neu };
      },
      blick: { haddad: 'Eine Anmeldung über Gewohnheiten. Bequem, und leider auch zu knacken.' },
    },
    hausdaten: {
      titel: 'Haus-Tablet',
      aufbau(el, api) {
        const zaehler = () => anzeige('Stromzähler Wohnbereich', h('div', { style: { font: '700 40px/1.1 var(--maschine)', color: 'var(--akzent-hell)' } }, '425 W'), text('gemessen um 20:52 Uhr, davon 240 W für Kühlung und Netzwerk'),
          tabelle(['Licht', 'Halb', 'Voll'], [['Decke', '60 W', '140 W'], ['Stehlampe', '25 W', '45 W'], ['Kamin', '90 W', '190 W'], ['Esstisch', '35 W', '70 W'], ['Regal', '20 W', '55 W']]));
        const gewohnt = () => anzeige('LUMA: Was ich über Jakobs Abende gelernt habe', text('Genau eines der fünf Lichter läuft auf voller Stufe.\n\nGenau zwei sind ganz aus.\n\nBrennt der Kamin, bleibt die Decke aus.\n\nStehlampe und Regal stehen nie auf derselben Stufe.\n\nDen Kamin stellt er nie auf Voll. Mira war immer zu warm, das hat er beibehalten.'));
        for (const i of api.teile(2)) el.append([zaehler, gewohnt][i]());
        el.append(anderer(api, 'Auf jedem Handy ist eine andere Seite offen. Lest sie euch vor.') || '');
      },
      blick: { kovac: 'Gewohnheiten sind wie Pulsschläge. Man fälscht sie schwer.' },
    },
    glas: {
      titel: 'Jakobs Notiz',
      aufbau(el) {
        el.append(h('div.anzeige', { style: { font: '600 34px/1.25 var(--hand)', color: 'var(--akzent-hell)', padding: '22px 18px' } }, 'Kaffee. Zähne putzen. Schlafen. Und dann wieder arbeiten.', h('div', { style: { textAlign: 'right' } }, 'J.')), text('Eine Erinnerung an sich selbst, von Hand auf die Scheibe geschrieben. Die Notiz ist drei Wochen alt und wurde nie gelöscht.'));
      },
      blick: { marlin: 'Wer schreibt sich denn auf, dass er schlafen soll? Das ist keine Liste, das ist eine Eselsbrücke.', brandt: 'Genau vier Punkte. In dieser Reihenfolge.' },
    },
    sensoren: {
      titel: 'Melder',
      aufbau(el, api) {
        let wahl = api.lokal.wahl || null;
        const rolle = api.teile(2), brett = h('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' } }), ziffern = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(8,1fr)', gap: '4px', margin: '10px 0 14px' } });
        const neu = (a) => {
          brett.replaceChildren(...RAEUME.map((r) => h('button', { onclick: () => { wahl = api.lokal.wahl = r; neu(a); }, style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 11px', borderRadius: '6px', font: '600 15px var(--ui)', background: 'var(--nacht2)', border: `2px solid ${wahl === r ? 'var(--akzent)' : 'var(--akzent-dunkel)'}` } }, r, h('span', { style: { font: '500 20px var(--maschine)', color: 'var(--akzent-hell)' } }, a.z.sensor[r] || '–'))));
          ziffern.replaceChildren(...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => h('button', { disabled: !wahl, onclick: () => a.tu('sensor', { raum: wahl, nr: n }), style: { padding: '10px 0', borderRadius: '6px', font: '500 19px var(--maschine)', border: '1px solid var(--akzent-dunkel)', background: Object.values(a.z.sensor).includes(n) ? 'var(--tief)' : 'var(--nacht3)', opacity: wahl ? 1 : .5 } }, n)));
        };
        const weg = () => anzeige('Raumwechsel heute, 18:50 bis 21:45 Uhr', h('div.mono', { style: { display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '7px 6px', fontSize: '14px' } }, PLAN.weg.map(([zeit, nr]) => h('div', { style: { textAlign: 'center', background: 'var(--nacht2)', borderRadius: '4px', padding: '5px 0' } }, h('div', { style: { color: 'var(--grau)', fontSize: '12px' } }, zeit), h('b', { style: { fontSize: '19px' } }, 'M' + nr)))), text('*Jeder Schritt führt durch genau eine Tür.*', 'leise'));
        const plan = () => anzeige('Grundriss, blau sind die Türen', svg(planSvg()));
        el.append(text('LUMA: *„Nach dem Neustart kenne ich nur noch die Nummern meiner Melder, nicht mehr ihre Räume. Bis das geklärt ist, bleibt der Technikgang zu.“*'), abstand(8));
        for (const i of rolle) el.append([weg, plan][i]());
        el.append(text('Raum antippen, dann die Nummer des Melders.', 'leise'), brett, ziffern,
          h('div.reihe', h('button.knopf', { onclick: async () => { if (!(await api.tu('sensorenPruefen'))?.ok) wackeln(brett); } }, 'Zuordnung prüfen')));
        neu(api);
        return { neu };
      },
      blick: { haddad: 'Fangt bei dem Melder an, der am öftesten anschlägt. Der sitzt dort, wo alle Wege zusammenlaufen.' },
    },
    bmz: {
      titel: 'Brandmelder',
      aufbau(el, api) {
        el.append(anzeige('Serverraum', tabelle(null, [['Rauchmelder 1 bis 4', 'ruhig'], ['Temperatur', '22 °C'], ['Handauslöser', 'Plombe heil'], ['Löschanlage', 'ausgelöst'], ['Ausgelöst durch', 'Fernbefehl, Zeit unbekannt'], ['Tür', api.z.luft ? 'frei' : 'gesperrt']])),
          anzeige('Aufkleber der Wartungsfirma', text('Tür und Löschanlage nehmen Fernbefehle nur aus dem WLAN der Villa an, nicht aus dem Internet. **Reichweite im Freien: 150 Meter.**')));
      },
      blick: { haddad: 'Für den Befehl musste niemand im Haus sein. Nur in der Nähe.', brandt: 'Kein Rauch, keine Hitze, und trotzdem Gas. Das war kein Unfall.' },
    },
    flaschen: {
      titel: 'Löschgas',
      aufbau(el) { el.append(anzeige('Druck in bar', svg(flaschenSvg())), text('Argon und Stickstoff, je 80 Liter. Auf jeder Flasche klebt derselbe Hinweis: *Voll sind 150 bar. Unter 20 bar gilt die Flasche als entleert.*')); },
      blick: { kovac: 'Ohne Geruch, ohne Farbe. Man merkt nichts, man schläft einfach ein.' },
    },
    schild: {
      titel: 'Raumschild',
      aufbau(el) { el.append(h('div.papier', h('h4', 'Serverraum S 1'), tabelle(null, [['Länge', '5,0 m'], ['Breite', '4,0 m'], ['Höhe', '3,0 m'], ['Einbauten (Schränke, Technik)', '12 m³']]), h('p', { style: { margin: '12px 0 0' } }, 'Für die Lüftung zählt nur die freie Luft im Raum.'))); },
    },
    lueftung: {
      titel: 'Lüftung',
      aufbau(el, api) {
        if (api.z.luft) { el.append(anzeige('Serverraum', h('div', { style: { font: '700 40px/1.1 var(--maschine)', color: 'var(--gruen)' } }, '21 %'), text('Sauerstoff im grünen Bereich. Zutritt frei.'))); return; }
        const regel = () => h('div.papier', { style: { marginBottom: '12px' } }, h('h4', 'Betriebsanweisung: Lüften nach Auslösung'), h('p', { style: { margin: '0 0 8px' } }, 'Die freie Raumluft muss mehrmals ganz ausgetauscht werden. Wie oft, hängt von den entleerten Flaschen ab:'),
          tabelle(['Entleerte Flaschen', 'Luftwechsel'], [['1', '4-mal'], ['2', '6-mal'], ['3', '8-mal'], ['4', '10-mal']]));
        const geraet = () => anzeige('Typenschild Lüfter', tabelle(['Stufe', 'Leistung'], [['1', '240 m³ pro Stunde'], ['2', '480 m³ pro Stunde'], ['3', '720 m³ pro Stunde']]), h('div.papier.hand', { style: { padding: '10px 14px', marginTop: '10px' } }, 'Lager kaputt, Stufe 3 gesperrt! Läuft automatisch auf der höchsten freien Stufe. E. D.'));
        for (const i of api.teile(2)) el.append([regel, geraet][i]());
        el.append(anderer(api, 'Das andere Blatt hat jemand anderes vor sich.') || '', feld('Laufzeit in Minuten'), eingabe(api, { schluessel: 'm', stellen: 2, start: [0, 0], aktion: 'lueften', knopf: 'Lüfter starten' }));
        return { neu(a) { if (a.z.luft) a.schliesse(); } };
      },
      blick: { kovac: 'Zu kurz wäre lebensgefährlich. Rechnet es lieber zweimal.' },
    },
    fundort: {
      titel: 'Fundort',
      aufbau(el) { el.append(text('Nummer 1: Hier lag Jakob, den Arm zur Tür gestreckt. Am Türgriff innen sind Kratzer. Er wollte hinaus und kam nicht weit.\n\nNummer 2: Sein Tablet, eingeschaltet, mit gesperrtem Bildschirm.'), abstand(), h('div.papier', h('h4', 'Vorläufiger Befund'), h('p', { style: { margin: 0 } }, 'Tod durch Sauerstoffmangel. Keine Fremdeinwirkung am Körper. Todeszeit nach Temperatur: zwischen 20:30 und 21:30 Uhr. Genauer geht es hier nicht.'))); },
      blick: { kovac: 'Eine Stunde Spielraum. Der Körper reicht nicht, ihr braucht eine Uhr, die niemand angefasst hat.', brandt: 'Die Tür war zu, bevor das Gas kam. Er sollte nicht hinaus.' },
    },
    konsole: {
      titel: 'Konsole',
      aufbau(el, api) {
        const liste = h('div.mono', { style: { height: '330px', overflowY: 'auto', touchAction: 'pan-y', fontSize: '12.5px', lineHeight: '1.8' }, onscroll: (e) => { api.lokal.y = e.target.scrollTop; } },
          protokoll().map((p, i) => h('div', { style: { display: 'grid', gridTemplateColumns: '26px 72px 1fr', gap: '0 6px', color: p[1] === 'Lebenszeichen' ? 'var(--grau)' : 'var(--elfenbein)' } }, h('span', { style: { opacity: .6 } }, String(i + 1)), h('span', p[0]), h('span', p[1]))));
        const log = () => { requestAnimationFrame(() => { liste.scrollTop = api.lokal.y || 0; }); return h('div', anzeige('Hausprotokoll, funkgenaue Zeit', liste), text('LUMA: *„Lückenlos nummeriert. Es fehlt nichts.“*')); };
        const melden = () => {
          const box = h('div'), z = api.z;
          box.append(h('h3', 'Lücke im Protokoll'));
          if (z.luecke) box.append(anzeige('', text('Gesichert: Vier Lebenszeichen fehlen, 21:01:40 bis 21:04:40.')));
          else box.append(text('Wann fehlt das erste Lebenszeichen, und wie viele fehlen insgesamt?'), feld('Uhrzeit und Anzahl'), eingabe(api, { schluessel: 'l', stellen: 5, start: [2, 0, 0, 0, 1], zeichen: ['012', '0123456789', '012345', '0123456789', '123456789'], trenner: 4, aktion: 'luecke', knopf: 'Lücke melden' }));
          box.append(abstand(18), h('h3', 'Zeitpunkt der Auslösung'));
          if (z.tatzeit) box.append(anzeige('', text('Gesichert: Löschgas um 21:04 Uhr.')));
          else box.append(text('Wann strömte das Gas wirklich aus? Der Messschrank hat eigene Uhren.'), feld('Echte Uhrzeit'), eingabe(api, { schluessel: 't', stellen: 4, start: [2, 0, 0, 0], zeichen: ['012', '0123456789', '012345', '0123456789'], trenner: 2, aktion: 'tatzeit', knopf: 'Zeit festlegen' }));
          return box;
        };
        const bau = () => el.replaceChildren(tabs({ Protokoll: log, Auswertung: melden }, api.lokal.i || 0, (i) => { api.lokal.i = i; }));
        bau(); let stand = api.z.luecke + '' + api.z.tatzeit;
        return { neu(a) { const n = a.z.luecke + '' + a.z.tatzeit; if (n !== stand) { stand = n; api = a; bau(); } } };
      },
    },
    messschrank: {
      titel: 'Messschrank',
      aufbau(el, api) {
        const a = () => anzeige('Druckschreiber der Löschanlage', svg(schreiberSvg()), text('Eigene Batterie, eigene Uhr, seit Jahren nicht gestellt. Zacken heißen Netzstörung oder Selbsttest, sie sehen gleich aus. Der Absturz am Ende ist das Gas.'));
        const b = () => anzeige('Wechselrichter der Solaranlage', svg(wechselrichterSvg()), text('Läuft nach eigener Uhr. Dreiecke heißen Netzstörung oder Selbsttest, nicht jede Störung wird erfasst. Die Lastspitze am Ende sind die Ventile der Löschanlage.'));
        for (const i of api.teile(2)) el.append([a, b][i]());
        el.append(anderer(api, 'Im Schrank hängen zwei Geräte. Vor dir liegt eines davon. Stimmt eure Ergebnisse miteinander ab.') || '');
      },
      blick: { haddad: 'Beide hängen am selben Stromnetz wie das Haus. Was dort zuckt, zuckt überall.' },
    },
    mira: {
      titel: 'Mira Nordin',
      aufbau(el, api) {
        el.append(h('div', { style: { display: 'grid', gridTemplateColumns: '104px 1fr', gap: '12px' } }, h('div', { html: portraet('mira'), style: { borderRadius: '6px', overflow: 'hidden', height: '125px' } }), text('*„21:04 Uhr also. Da war ich auf dem Wasser, allein. Ich rudere von Boje zu Boje, immer in gleichem Tempo und nie zweimal zur selben.“*')), abstand(),
          text(api.z.see ? 'Ihr habt die Strecke geprüft. Sie sagt die Wahrheit.' : '*„Meine Uhr zeichnet jede Etappe auf. Nur gestellt habe ich sie seit dem Winter nicht. Und die Seekamera der Gemeinde muss mich auch gesehen haben.“*'), abstand(),
          h('div.reihe', h('button.knopf', { onclick: () => api.oeffne('see') }, 'Seekarte öffnen')));
      },
      blick: { brandt: 'Sie hat geweint, bevor wir kamen. Und sie hat trotzdem ein Motiv.', kovac: 'Druckstellen an beiden Handflächen, frisch. Gerudert ist sie jedenfalls.' },
    },
    see: {
      titel: 'Seekarte',
      aufbau(el, api) {
        const karte = h('div'), knopf = h('div.reihe', { style: { marginTop: '10px' } });
        const uhrBlatt = () => anzeige('Miras Sportuhr, 214 Tage nicht gestellt', tabelle(['Etappe', 'Strecke', 'Ankunft'], [['Start am Steg', '', '20:39'], ['1', '1000 m', '20:47'], ['2', '1000 m', '20:55'], ['3', '1000 m', '21:03'], ['4', '950 m', '21:11'], ['5', '950 m', '21:19'], ['6', '1150 m', '21:28']]));
        const kamera = () => anzeige('Seekamera der Gemeinde', svg(kameraSvg()), text('Drei Bilder vom Abend. Die Kamera stempelt in Weltzeit (UTC).'));
        const neu = (a) => {
          karte.replaceChildren(svg(seekarteSvg(a.z.feld)));
          karte.querySelectorAll('[data-feld]').forEach((f) => { f.onclick = () => { if (!a.z.see) a.tu('feld', { feld: f.dataset.feld }); }; });
          knopf.replaceChildren(a.z.see ? text('Bestätigt: Sie war knapp drei Kilometer von der Villa entfernt.') : h('button.knopf', { disabled: !a.z.feld, onclick: async () => { if (!(await a.tu('seePruefen'))?.ok) wackeln(karte); } }, a.z.feld ? `Sie war in Feld ${a.z.feld}` : 'Feld antippen'));
        };
        for (const i of api.teile(2)) el.append([uhrBlatt, kamera][i]());
        el.append(anderer(api, 'Die andere Aufzeichnung liegt auf einem anderen Handy.') || '', text('In welchem Feld war Mira um 21:04 Uhr? Die Zahlen an den Linien sind Meter.', 'leise'), karte, knopf); neu(api);
        return { neu };
      },
    },
    tablet: {
      titel: 'Jakobs Tablet',
      aufbau(el, api) {
        if (api.z.tablet) {
          el.append(anzeige('Kalender', h('h3', 'Vorstandscall'), text('**Donnerstag, 18. Juni, 20:45 bis 21:30 Uhr**\nAufzeichnung: Avatar-Studio Linz'),
            text('*„Morgen, am 19. Juni, gehe ich damit an die Öffentlichkeit. Vorher sollt ihr es wissen. Jakob“*'),
            tabelle(null, [['Samuel Achter', 'Video, Lissabon'], ['Ruth Palme', 'Video, Wien'], ['Georg Lind', 'Video, Wien'], ['Konstantin Voss', 'entschuldigt, Termin im Studio Linz'], ['Jakob Nordin', 'nicht beigetreten']])));
          return;
        }
        el.append(anzeige('Gesperrt', text('Merkhilfe: *Meine Notiz im Glas. Das Haus hat für jeden Raum eine Nummer.*')), feld('PIN'), eingabe(api, { schluessel: 'p', stellen: 4, start: [0, 0, 0, 0], aktion: 'pin', knopf: 'Entsperren' }));
        return { neu(a) { if (a.z.tablet) a.oeffne('tablet'); } };
      },
      blick: { haddad: 'Eine Merkhilfe auf dem Sperrbildschirm. Und das bei einem KI-Gründer.' },
    },
  },

  gegenstaende: {},
  beweise: {
    loeschgas: { titel: 'Löschgas', text: 'Jakob Nordin ist erstickt. Die Löschanlage des Serverraums wurde per Fernbefehl ausgelöst, obwohl es nicht brannte. Tür und Anlage nehmen Befehle nur aus dem WLAN der Villa an, Reichweite 150 Meter.' },
    protokoll_luecke: { titel: 'Lücke im Hausprotokoll', text: 'Vier Lebenszeichen fehlen, 21:01:40 bis 21:04:40, und alles wurde neu nummeriert. Löschen kann so etwas nur ein Admin-Zugang. Offiziell hat den nur Elif Demir.' },
    tatzeit_2104: { titel: 'Tatzeit 21:04', text: 'Druckschreiber und Wechselrichter gehen beide falsch, zeigen umgerechnet aber dieselbe Minute: 21:04 Uhr.' },
    alibi_mira: { titel: 'Mira Nordin auf dem See', text: 'Sportuhr und Seekamera zeigen unabhängig voneinander: Um 21:04 Uhr ruderte sie knapp drei Kilometer entfernt, weit außerhalb des WLANs.' },
    einladung_vorstandscall: { titel: 'Einladung zum Vorstandscall', text: '18. Juni, 20:45 bis 21:30 Uhr. Jakob wollte am nächsten Tag etwas öffentlich machen. Per Video: Samuel Achter (Lissabon), Ruth Palme und Georg Lind (Wien). Konstantin Voss entschuldigt, Termin im Studio Linz.' },
  },

  raetsel: [
    { id: 'licht', name: 'Jakobs Licht', hinweise: ['Das Haus-Tablet auf dem Esstisch zeigt den Stromverbrauch und Jakobs Gewohnheiten. Zusammen bleibt nur eine Möglichkeit.', 'Zieht zuerst die 240 W für Kühlung und Netzwerk ab. Es bleiben 185 W für drei Lichter, eines davon auf Voll.', 'Stehlampe Halb (25 W), Kamin Halb (90 W), Esstisch Voll (70 W). Decke und Regal aus.'] },
    { id: 'sensoren', name: 'Acht Melder ohne Namen', offen: (z) => z.p1, hinweise: ['Aufeinanderfolgende Melder liegen in Räumen, die eine Tür verbindet. Welcher Raum hat die meisten Türen, welcher Melder die meisten verschiedenen Nachbarn?', 'Melder 4 ist der Flur. Nach Melder 1 kommt nur wieder Melder 5: Raum 1 hat eine einzige Tür. Der letzte Weg führt durch zwei Räume hintereinander, die sonst nie betreten wurden.', 'Flur 4, Wohnen 7, Küche 2, Büro 8, Schlafen 5, Bad 1, Technikgang 6, Serverraum 3.'] },
    { id: 'luft', name: 'Neun Prozent Sauerstoff', offen: (z) => z.p2, hinweise: ['Vier Stellen im Gang gehören zusammen: Raumschild, Flaschen, Betriebsanweisung und Typenschild des Lüfters.', 'Freie Luft ist Raum minus Einbauten: 60 − 12 = 48 m³. Drei Flaschen sind entleert. Der Lüfter läuft auf Stufe 2.', '48 m³ mal 8 sind 384 m³. Stufe 2 schafft 8 m³ pro Minute. Also 48 Minuten.'] },
    { id: 'luecke', name: 'Ein lückenloses Protokoll', offen: (z) => z.luft, hinweise: ['Achtet im Protokoll an der Konsole nicht auf die Nummern, sondern auf die Uhrzeiten.', 'Jede Minute kommt zur Sekunde 40 ein Lebenszeichen. Kurz nach 21 Uhr stimmt das nicht mehr.', 'Das erste fehlende gehört zu 21:01, insgesamt fehlen 4.'] },
    { id: 'tatzeit', name: 'Zwei Uhren, die falsch gehen', offen: (z) => z.luft, hinweise: ['Im Hausprotokoll stehen drei Netzstörungen mit echter Uhrzeit. Dieselben Störungen haben auch die Geräte im Messschrank gezeichnet.', 'Die Störungen liegen 27 und dann 12 Minuten auseinander. Sucht diese Abstände in den Aufzeichnungen, beim Wechselrichter fehlt die mittlere. Daraus folgt, wie falsch jede Uhr geht.', 'Der Druckschreiber geht 53 Minuten nach (20:11 wird 21:04), der Wechselrichter 2 Stunden 2 Minuten (19:02 wird 21:04).'] },
    { id: 'see', name: 'Allein auf dem See', offen: (z) => z.tatzeit, hinweise: ['Drei Schritte: Welche Bojen passen zu den Etappen? Wie falsch geht die Sportuhr? Wo war Mira dann um 21:04? Sie sitzt auf der Terrasse.', 'Weltzeit plus zwei Stunden ist Sommerzeit. Die Kamera sieht sie um 20:44 Uhr an Boje 3, die Sportuhr sagt dazu 20:55. Der einzige passende Weg beginnt Steg, 6, 3, 7.', 'Der Weg ist Steg, 6, 3, 7, 4, 2, 1. Die Uhr geht 11 Minuten vor, 21:04 ist dort 21:15, genau die Mitte zwischen Boje 4 und Boje 2: Feld E6.'] },
    { id: 'tablet', name: 'Jakobs Tablet', offen: (z) => z.luft, hinweise: ['Jakobs Notiz steht auf der Glasfront in der Wohnhalle. Wo im Haus macht man das alles?', 'Kaffee, Zähne putzen, schlafen, arbeiten: vier Räume. Jeder Raum hat einen Melder mit einer Nummer.', 'Küche 2, Bad 1, Schlafen 5, Büro 8. Die PIN ist 2158.'] },
  ],

  aktionen: {
    licht(ctx, { id, stufe }) { if (id in ctx.z.licht && [0, 1, 2].includes(stufe)) ctx.z.licht[id] = stufe; },
    szeneBestaetigen(ctx) {
      const z = ctx.z, l = z.licht;
      if (z.p1) return { ok: true };
      if (!(l.decke === 0 && l.steh === 1 && l.kamin === 1 && l.pendel === 2 && l.regal === 0)) { ctx.sage('LUMA: „Das passt nicht zu Jakob Nordin.“'); return { ok: false }; }
      z.p1 = true; ctx.schliesse(true); ctx.film('glas', { aktion: 'danach', daten: { raetsel: 'licht' } });
      return { ok: true };
    },
    sensor(ctx, { raum, nr }) {
      const s = ctx.z.sensor;
      if (ctx.z.p2 || !RAEUME.includes(raum) || !(nr >= 1 && nr <= 8)) return;
      if (s[raum] === nr) { delete s[raum]; return; }
      for (const r of RAEUME) if (s[r] === nr) delete s[r];
      s[raum] = nr;
    },
    sensorenPruefen(ctx) {
      const z = ctx.z;
      if (z.p2) return { ok: true };
      if (RAEUME.some((r) => !z.sensor[r])) { ctx.sage('Noch nicht jeder Raum hat eine Nummer.'); return { ok: false }; }
      if (RAEUME.some((r) => z.sensor[r] !== PLAN.nummern[r])) { ctx.strafe(30); ctx.sage('LUMA: „So wäre jemand durch eine Wand gegangen.“'); return { ok: false }; }
      z.p2 = true; ctx.szene('gang'); ctx.schliesse(true); ctx.film('gang', { aktion: 'danach', daten: { raetsel: 'sensoren' } });
      return { ok: true };
    },
    lueften(ctx, { wert }) {
      const z = ctx.z;
      if (z.luft) return { ok: true };
      if (wert !== '48') { ctx.strafe(30); ctx.sage(Number(wert) < 48 ? 'Abbruch: Nach dieser Zeit wäre die Luft noch lebensgefährlich.' : 'Abbruch: Der Lüfter darf nicht länger laufen als vorgeschrieben.'); return { ok: false }; }
      z.luft = true; ctx.szene('server'); ctx.schliesse(true); ctx.film('luft', { aktion: 'danach', daten: { raetsel: 'luft', beweis: 'loeschgas' } });
      return { ok: true };
    },
    luecke(ctx, { wert }) {
      const z = ctx.z;
      if (z.luecke) return { ok: true };
      if (wert !== '21014') { ctx.strafe(30); ctx.sage('LUMA: „An dieser Stelle ist alles in Ordnung.“'); return { ok: false }; }
      z.luecke = true; ctx.geloest('luecke'); ctx.beweis('protokoll_luecke'); ctx.melde('Mein Protokoll ist … einen Moment. Es wurde bearbeitet.', 'LUMA');
      pruefEnde(ctx);
      return { ok: true };
    },
    tatzeit(ctx, { wert }) {
      const z = ctx.z;
      if (z.tatzeit) return { ok: true };
      if (wert !== '2104') { ctx.strafe(30); ctx.sage('Zu dieser Zeit passen die beiden Aufzeichnungen nicht zusammen.'); return { ok: false }; }
      z.tatzeit = true; ctx.szene('wohnen'); ctx.schliesse(true); ctx.film('mira', { aktion: 'danach', daten: { raetsel: 'tatzeit', beweis: 'tatzeit_2104' } });
      return { ok: true };
    },
    feld(ctx, { feld: f }) { if (!ctx.z.see && /^[A-F][1-7]$/.test(f)) ctx.z.feld = f; },
    seePruefen(ctx) {
      const z = ctx.z;
      if (z.see) return { ok: true };
      if (z.feld !== 'E6') { ctx.strafe(30); ctx.sage('Das passt nicht zu Uhr, Kamera und Karte zugleich.'); return { ok: false }; }
      z.see = true; ctx.geloest('see'); ctx.beweis('alibi_mira');
      if (!z.tablet) ctx.melde('Jakobs Tablet im Serverraum ist noch gesperrt.', 'Offen'); else if (!z.luecke) ctx.melde('Das Hausprotokoll an der Konsole ist noch nicht geprüft.', 'Offen');
      pruefEnde(ctx);
      return { ok: true };
    },
    pin(ctx, { wert }) {
      const z = ctx.z;
      if (z.tablet) return { ok: true };
      if (wert !== '2158') { ctx.sage('Falsche PIN.'); return { ok: false }; }
      z.tablet = true; ctx.geloest('tablet'); ctx.beweis('einladung_vorstandscall');
      if (!z.tatzeit) ctx.melde('Wann genau das Gas kam, ist noch offen.', 'Offen'); else if (!z.see) ctx.melde('Mira Nordin wartet auf der Terrasse.', 'Offen'); else if (!z.luecke) ctx.melde('Das Hausprotokoll an der Konsole ist noch nicht geprüft.', 'Offen');
      pruefEnde(ctx);
      return { ok: true };
    },
    // Meldungen erst nach der Zwischenszene, sonst verdecken sie deren Text
    danach(ctx, { raetsel, beweis }) { if (DANACH[raetsel]?.(ctx.z)) { ctx.geloest(raetsel); if (beweis) ctx.beweis(beweis); } },
    fertig(ctx) {
      ctx.abschluss({ titel: 'Die Villa schweigt nicht mehr', text: 'Ihr wisst, wie und wann Jakob Nordin starb, und wer es nicht gewesen sein kann. Die Spur führt nach Linz.', bild: 'wohnen.jpg' });
    },
  },
};
