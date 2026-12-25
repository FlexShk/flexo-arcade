// SPOILER. Kapitel 1: Das Arbeitszimmer. Lösungen stehen in daten.js.
import * as D from './daten.js';
import { telefon, labor, asche, kataloge, tresor, uhrkasten, papierkorb, radio, mappe, schreibmaschine } from './ansichten.js';
import { text, h } from '../../../engine/ui.js';

const giftKlar = (ctx) => { if (ctx.istGeloest('gift') && ctx.hat('flaeschchen')) ctx.beweis('gift_digitalis'); };
// Das Kapitel endet erst, wenn Gift, Uhrwerk und Alibi geklärt sind, egal in welcher Reihenfolge
const letztes = (ctx, still) => {
  if (!ctx.istGeloest('alibi')) return;
  if (ctx.hatBeweis('gift_digitalis') && ctx.z.fadenOk) { ctx.schliesse(true); ctx.film('schluss', { aktion: 'fertig' }); } else if (!still) ctx.melde(ctx.z.fadenOk ? 'Das Alibi steht. Aber womit wurde er getötet? Dafür fehlt noch ein Beweis.' : 'Das Alibi steht. Aber wie kam der Riegel von innen vor die Tür?', 'Fast geschafft');
};

export default {
  titel: 'Das Arbeitszimmer',
  dauer: 24,
  filme: {
    intro: [
      { bild: 'szene.jpg', titel: 'Haus Winterstein, 23:40 Uhr', text: 'Es schneit seit Stunden. Der Auktionator Aurel Winterstein liegt tot in seinem Arbeitszimmer. Man hat ihn eben hinausgetragen.' },
      { portraet: 'winterstein', titel: 'Aurel Winterstein, 61', text: 'Er kannte den Preis von allem und machte sich damit Feinde. Um 22:47 Uhr hörte das ganze Haus ein Poltern. Im selben Augenblick blieb die Standuhr stehen.' },
      { bild: 'nah_tuer.jpg', text: 'Die Tür war von innen verriegelt, das Fenster zu, der Schnee davor unberührt. Der Polizeiarzt tippt auf das Herz. Ihr nicht.' },
      { bild: 'szene.jpg', titel: 'Euer Auftrag', text: 'Findet heraus, wie und wann Winterstein wirklich starb. Eure Handys zeigen nicht dasselbe. Lest euch vor, was ihr seht.' },
    ],
    faden: [
      { bild: 'nah_uhrwerk.jpg', titel: 'So also', text: 'Um 22:47 Uhr läuft das Zusatzwerk ab. Die Trommel zieht den Faden ein: Erst gleitet der Riegel vor, dann kippt der Stuhl, zuletzt blockiert ein Stift das Pendel.' },
      { bild: 'szene.jpg', text: 'Poltern, verriegelte Tür, stehende Uhr, und niemand musste dafür im Zimmer sein. Winterstein kann also lange vor 22:47 Uhr gestorben sein. Fragt sich nur, wann.' },
    ],
    schluss: [
      { bild: 'szene.jpg', titel: '21:15 Uhr', text: 'Ein Glas Cognac, ein schwerer Kopf, ein Sessel am Feuer. Als das Haus um 22:47 Uhr aufschreckte, war Aurel Winterstein seit anderthalb Stunden tot.' },
      { portraet: 'helene', text: 'Helene Winterstein stand da vor vierhundert Zeugen auf der Bühne. Sie erbt, aber sie war es nicht.' },
      { bild: 'nah_uhrwerk.jpg', titel: 'Eine Punze im Messing', text: 'Auf dem Zusatzwerk ist ein Stempel eingeschlagen: „L. B., Wien“. Leopold Brandauer, Uhrmacher. Seine Werkstatt liegt zehn Minuten entfernt, und dort brennt noch Licht.' },
    ],
  },

  start: () => ({ amt: 0, protokoll: false, proben: {}, bildOffen: false, tresorOffen: false, uhrOffen: false, faden: ['U'], fadenOk: false, zettel: {}, zettelOk: false, zeitOk: false, taefelchen: false, korb: false }),
  startszene: 'zimmer',
  szenen: {
    zimmer: {
      name: 'Arbeitszimmer', bild: 'szene.jpg', licht: { rgb: [255, 140, 50], hell: 80 },
      ebenen: [{ bild: 'ebene_tresor.jpg', x: 610, y: 180, b: 420, h: 330, wenn: (z) => z.bildOffen }],
      effekte: [
        { art: 'schein', x: 900, y: 715, r: 330, farbe: '255,110,30', staerke: .30, flackern: .5 }, { art: 'schein', x: 1335, y: 640, r: 260, staerke: .12, flackern: .06 },
        { art: 'schnee', x: 1448, y: 232, b: 180, h: 322, menge: 46, wind: 6 }, { art: 'staub', x: 1120, y: 420, b: 520, h: 330, menge: 26 },
      ],
      stellen: [
        { id: 'radio', name: 'Radio', x: 85, y: 535, b: 225, h: 170, nah: 'radio' },
        { id: 'tuer', name: 'Tür', x: 290, y: 300, b: 220, h: 430, nah: 'tuer' },
        { id: 'uhr', name: 'Standuhr', x: 528, y: 240, b: 130, h: 320, nah: 'uhr' },
        { id: 'gemaelde', name: 'Gemälde', x: 788, y: 285, b: 220, h: 175, nah: 'gemaelde' },
        { id: 'kamin', name: 'Kamin', x: 795, y: 585, b: 215, h: 190, nah: 'kamin' },
        { id: 'regal', name: 'Kataloge', x: 1095, y: 440, b: 155, h: 80, nah: 'regal' },
        { id: 'buecher', name: 'Bücher', x: 1262, y: 200, b: 155, h: 480, text: 'Klassiker in Halbleder, die Seiten nie aufgeschnitten.' },
        { id: 'fenster', name: 'Fenster', x: 1440, y: 215, b: 200, h: 370, nah: 'fenster' },
        { id: 'sessel', name: 'Ohrensessel', x: 415, y: 560, b: 245, h: 340, nah: 'sessel' },
        { id: 'glas', name: 'Cognac', x: 675, y: 655, b: 140, h: 115, nah: 'glas' },
        { id: 'mappe', name: 'Protokollmappe', x: 1085, y: 760, b: 150, h: 60, nah: 'mappe' },
        { id: 'telefon', name: 'Telefon', x: 1060, y: 672, b: 100, h: 84, nah: 'telefon' },
        { id: 'briefe', name: 'Briefe', x: 1245, y: 742, b: 195, h: 52, text: 'Geschäftspost. Mahnungen, Höflichkeiten, eine Rechnung vom Kohlenhändler.' },
        { id: 'taefelchen', name: 'Bietertäfelchen', x: 1446, y: 745, b: 100, h: 50, nah: 'taefelchen' },
        { id: 'maschine', name: 'Schreibmaschine', x: 1530, y: 605, b: 170, h: 165, nah: 'maschine' },
        { id: 'korb', name: 'Papierkorb', x: 850, y: 895, b: 135, h: 170, nah: 'korb' },
        { id: 'stuhl', name: 'Stuhl', x: 0, y: 860, b: 290, h: 210, nah: 'stuhl' },
        { id: 'laden', name: 'Laden', x: 1060, y: 850, b: 210, h: 220, text: 'Bleistifte, Siegellack, drei leere Hustenbonbondosen.' },
        { id: 'lampe', name: 'Lampe', x: 1270, y: 595, b: 130, h: 130, text: 'Eine Bankierslampe. Der Schirm ist noch warm.' },
      ],
      zeichne(g, t, z, a) {
        if (!z.fadenOk) return;
        // Der rekonstruierte Fadenweg glimmt einmal quer durchs Zimmer
        const p = [[602, 560], [470, 462], [560, 700], [200, 640], [330, 800], [430, 880]], n = (t * .25) % 1.6;
        g.strokeStyle = 'rgba(236,208,146,.55)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(...p[0]);
        for (let i = 1; i < p.length; i++) { const k = Math.max(0, Math.min(1, n * 5 - i + 1)); if (k <= 0) break; g.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k); }
        g.stroke();
      },
    },
  },

  nahansichten: {
    tuer: { titel: 'Tür', bild: 'nah_tuer.jpg', text: 'Schwere Mahagonitür. Der Riegel war vorgeschoben, als man sie aufdrückte, das Holz am Rahmen ist frisch gesplittert.\n\nAm Knauf des Riegels hängt eine *haarfeine schwarze Seidenfaser*.',
      blick: { detektiv: 'Der Riegel läuft wie geschmiert. Buchstäblich, das ist frisches Öl.', kommissarin: 'Von innen verriegelt heißt: Selbstmord, Unfall oder jemand, der uns für dumm hält.', reporter: '„Mord im verschlossenen Zimmer.“ Die Schlagzeile schreibt sich von selbst.', medizinerin: 'Keine Kratzspuren, kein Blut. Niemand hat versucht, hinauszukommen.' } },
    stuhl: { titel: 'Umgestürzter Stuhl', bild: 'nah_stuhl.jpg', text: 'Das Poltern von 22:47 Uhr. Der Stuhl steht sonst neben der Tür.\n\nUm ein Bein liegt eine *kleine Schlinge aus schwarzer Seide*, abgerissen. In den Dielen und Sockelleisten ringsum stecken winzige Messingösen.',
      blick: { detektiv: 'Ein sterbender Mann fällt auf einen Stuhl, nicht am Stuhl vorbei. Der wurde gezogen.', medizinerin: 'Winterstein saß im Ohrensessel, sagt der Wachtmeister. Der steht zwei Meter weiter.' } },
    fenster: { titel: 'Fenster', bild: 'nah_fenster.jpg', text: 'Beide Flügel verriegelt. Auf dem Sims liegt der Schnee fingerdick und unberührt.\n\nDas Zimmerthermometer zeigt 14 Grad. Der Kamin schafft es nicht gegen diesen Winter.',
      blick: { medizinerin: 'Bei 14 Grad verliert ein Körper gut ein Grad in der Stunde.' } },
    sessel: { titel: 'Ohrensessel', text: 'Hier fand man ihn: zurückgelehnt, die Augen geschlossen, die Hausschuhe ordentlich nebeneinander. Ein Mann, der eingeschlafen ist.\n\nIn der Sitzritze steckt nur ein Hustenbonbon.',
      blick: { kommissarin: 'Kein Kampf. Er kannte die Gefahr nicht, oder er kannte sie zu gut.', medizinerin: 'Friedlich sieht nur aus, wer langsam wegdämmert.' } },
    telefon, glas: labor, kamin: asche, regal: kataloge, radio, mappe, maschine: schreibmaschine, korb: papierkorb, uhr: uhrkasten,
    taefelchen: { titel: 'Bietertäfelchen Nr. 1', aufbau(el, api) {
      api.tu('merken', { was: 'taefelchen' });
      el.append(text('Wintersteins eigenes Täfelchen, der Griff blank gewetzt. Auf der Rückseite steht in seiner Handschrift:'), h('div.papier.hand', { style: { margin: '12px 0', whiteSpace: 'pre-line' } }, D.MERKVERS));
    }, blick: { reporter: 'Eine Eselsbrücke. Wer reimt nicht, wenn er sich etwas merken muss? Er. Er rechnet.', kommissarin: 'Kronen gab es bis 1924. Danach zahlte man in Schilling.' } },
    gemaelde: {
      titel: (z) => (z.bildOffen ? 'Wandtresor' : 'Gemälde'),
      aufbau: tresor,
    },
  },

  gegenstaende: {
    flaeschchen: { name: 'Fläschchen aus der Asche', text: 'Braunes Glas, leer. Auf dem Etikett: „Dr. V. Sandor, Praxis Josefstadt. Nur für ärztlichen Gebrauch.“ Der Name des Mittels ist verbrannt.' },
    uhrschluessel: { name: 'Uhrschlüssel', text: 'Klein, aus Messing. Daran ein Zettel: „Jemand war an meiner Standuhr! Ab heute kommt der Schlüssel in den Tresor. A. W., 12. Dezember“' },
    testament: { name: 'Testament', text: '„Mein gesamtes Vermögen fällt an meine Nichte Helene.“ Unterschrieben vor drei Wochen.' },
  },
  beweise: {
    telefonprotokoll: { titel: 'Protokoll des Fernamts', text: '21:11 bis 21:13 Uhr: Winterstein selbst am Apparat. 22:44 bis 22:51 Uhr: Ottilie Krahl im Vorzimmer, Ferngespräch nach Graz. Dazwischen kein Gespräch aus dem Haus.' },
    gift_digitalis: { titel: 'Digitalis im Cognac', text: 'Im Glas war Digitalis, in der Karaffe nicht. Das leere Fläschchen lag im Kamin und stammt aus der Tasche von Dr. Sandor.', bild: 'nah_glas.jpg' },
    faden_mechanik: { titel: 'Zusatzwerk in der Standuhr', text: 'Ein zweites Uhrwerk zog um 22:47 Uhr einen Seidenfaden ein, schob den Riegel vor, warf den Stuhl um und hielt die Uhr an. Punze „L. B., Wien“.', bild: 'nah_uhrwerk.jpg' },
    todeszeit_2115: { titel: 'Todeszeit 21:15 Uhr', text: 'Um 21:13 Uhr legte Winterstein noch den Hörer auf. Um 21:17 Uhr antwortete er nicht mehr auf Resis Klopfen.' },
    alibi_helene: { titel: 'Helene stand auf der Bühne', text: 'Helene Winterstein sang von 21:10 bis 21:40 Uhr im Varieté Apollino. Für 21:15 Uhr scheidet sie aus.' },
    typo_probe_buero: { titel: 'Schriftprobe der Büromaschine', text: 'Die Schreibmaschine im Arbeitszimmer schreibt alle Buchstaben sauber auf einer Linie.' },
  },

  raetsel: [
    { id: 'telefon', name: 'Ein Anruf beim Amt', hinweise: ['Das Fernamt schreibt jedes Gespräch mit. Am Telefon sieht ein Handy das Telefonbuch, ein anderes das Schild am Apparat.', 'Ruft zuerst die Protokollstelle an, nicht Auskunft oder Störung. Danach will man die Nummer dieses Hauses wissen.', 'Wählt B 27-4-61 und nach der Rückfrage U 19-3-08.'] },
    { id: 'gift', name: 'Was war im Cognac?', hinweise: ['Prüft auch die Karaffe. Was dort schon färbt, kommt vom Cognac und nicht vom Gift.', 'Reagenz IV wird vom Cognac selbst braun. Filtert die Probe aus dem Glas über Kohle und tropft noch einmal. Dann legt eure beiden Tabellenhälften zusammen.', 'Es ist Digitalis. Fehlt noch die Herkunft: Wischt im Kamin die Asche weg.'] },
    { id: 'tresor', name: 'Hammerpreise', offen: (z) => z.bildOffen || z.taefelchen, hinweise: ['Der Vers steht auf dem Bietertäfelchen am Schreibtisch, die Kataloge im Regal. Wer hat jeweils gekauft?', 'Sucht die fünf Stücke, die A. W. in Kronen ersteigert hat, in der Reihenfolge des Verses. Der Zuschlag in Hundertern ist die Stelle im Alphabet.', 'Spiegel 1300, Chronometer 1500, Geige 2000, Fächer 2000, Schachspiel 500: Das Wort ist MOTTE.'] },
    { id: 'uhrwerk', name: 'Der seidene Faden', offen: (z) => z.uhrOffen, hinweise: ['Wie lang der Faden war, verrät die Trommel: Rillen mal Umfang. Jeder von euch hat nur die Hälfte der Strecken gemessen.', 'Gesucht ist ein Weg von genau 740 cm. Von der Uhr geht es ohne Umweg zum Riegel.', 'Uhr, Riegel, 6, 1, 5, Stuhl.'] },
    { id: 'zettel', name: 'Zerrissenes Papier', offen: (z) => z.korb, hinweise: ['Im Papierkorb liegen acht Schnipsel. Legt sie in den Rahmen.', 'Die Rahmenlinie des Zettels zeigt, welche Stücke an den Rand gehören.', 'Oben steht der Name des Theaters, in der Mitte das Programm der Reihe nach, unten das Datum.'] },
    { id: 'todeszeit', name: 'Die wahre Stunde', offen: (z) => z.fadenOk, hinweise: ['Wann war Winterstein sicher noch am Leben, und wann hat er zum ersten Mal nicht mehr reagiert? Alles liegt in der Protokollmappe.', 'Resi liest die Küchenuhr ab, und die geht falsch. Vergleicht, wann die Köchin das Poltern gehört hat und wann es wirklich war. Für die andere Grenze hilft das Fernamt.', 'Noch am Leben um 21:13 laut Fernamt. Keine Antwort um 21:17 laut Resi, denn die Küchenuhr geht zwölf Minuten vor.'] },
    { id: 'alibi', name: 'Eine scheidet aus', offen: (z) => z.zeitOk, hinweise: ['Für 21:15 Uhr hat jemand vierhundert Zeugen. Der Zettel aus dem Papierkorb hilft.', 'Zählt die Nummern auf dem Theaterzettel zusammen, und vergesst nicht, dass der Vorhang zu spät aufging.', 'Helene Winterstein, auf der Bühne von 21:10 bis 21:40 Uhr.'] },
  ],

  aktionen: {
    merken(ctx, { was }) { if (['taefelchen', 'korb'].includes(was)) ctx.z[was] = true; },
    waehlen(ctx, { nummer }) {
      const z = ctx.z;
      if (z.amt === 2) return { stimme: 'Die Protokollstelle ist jetzt nicht mehr besetzt.' };
      if (z.amt === 1) {
        if (nummer !== D.HAUS) { z.amt = 0; return { stimme: '„Zu diesem Anschluss liegt nichts vor.“ Die Leitung ist tot. Ihr müsst neu wählen.' }; }
        z.amt = 2; z.protokoll = true; ctx.geloest('telefon'); ctx.beweis('telefonprotokoll');
        return { stimme: '„Moment, ich lese vor …“', ok: true };
      }
      if (nummer === D.AMT) { z.amt = 1; return { stimme: '„Protokollstelle. Welcher Anschluss, bitte? Wählen Sie durch.“', ok: true }; }
      if (nummer === D.HAUS) return { stimme: 'Besetzt. Ihr ruft euch gerade selbst an.' };
      return { stimme: D.VERZEICHNIS.some((v) => v[1].replace(/[ -]/g, '') === nummer) ? '„Damit kann ich Ihnen nicht helfen“, sagt eine müde Stimme und legt auf.' : 'Kein Anschluss unter dieser Nummer.' };
    },
    tropfen(ctx, { probe, filter, r }) {
      if (!['glas', 'karaffe'].includes(probe) || !(r >= 0 && r < 4)) return;
      ctx.z.proben[`${probe}${filter ? '_f' : ''}_${r}`] = D.reaktion(probe, filter, r);
    },
    giftname(ctx, { name }) {
      if (ctx.istGeloest('gift')) return { ok: true };
      if (Object.keys(ctx.z.proben).length < 4) return { text: 'Das wäre geraten. Prüft erst die Proben.' };
      if (name !== D.GIFT) { ctx.strafe(60); return { text: name === 'Aconitin' ? 'Fast zu glatt. Seid ihr sicher, dass alle Farben vom Gift kommen?' : 'Das passt nicht zu allen Proben.' }; }
      ctx.geloest('gift'); giftKlar(ctx); letztes(ctx, true);
      if (!ctx.hat('flaeschchen')) ctx.melde('Digitalis also. Aber wo ist das Fläschchen geblieben? Verbrannt vielleicht?');
      return { ok: true };
    },
    flaeschchen(ctx) { ctx.nimm('flaeschchen'); giftKlar(ctx); letztes(ctx, true); },
    bild(ctx) { ctx.z.bildOffen = true; },
    tresor(ctx, { wort }) {
      if (ctx.z.tresorOffen) return { ok: true };
      if (wort !== D.TRESOR) { ctx.vibriere(80); return { ok: false }; }
      ctx.z.tresorOffen = true; ctx.geloest('tresor'); ctx.nimm('uhrschluessel'); ctx.nimm('testament');
      return { ok: true };
    },
    uhrauf(ctx) { if (ctx.hat('uhrschluessel')) { ctx.verbrauche('uhrschluessel'); ctx.z.uhrOffen = true; ctx.melde('Hinter dem Pendel sitzt ein zweites, nagelneues Werk.', 'Die Standuhr ist offen'); } },
    faden(ctx, { punkt }) {
      const w = ctx.z.faden;
      if (ctx.z.fadenOk) return;
      if (punkt === 'neu') { ctx.z.faden = ['U']; return; }
      if (w.length > 1 && w.at(-1) === punkt) { w.pop(); return; }
      if (w.includes(punkt)) return { text: 'Durch jede Öse läuft der Faden nur einmal.' };
      if (w.at(-1) === 'S') return { text: 'Am Stuhl endet der Faden.' };
      if (!D.strecke(w.at(-1), punkt)) return { text: 'Dort steht etwas im Weg.' };
      w.push(punkt);
    },
    spannen(ctx) {
      const w = ctx.z.faden;
      if (ctx.z.fadenOk) return { ok: true };
      if (w.at(-1) !== 'S') return { text: 'Der Faden endete in der Schlinge am Stuhl.' };
      if (!w.includes('R')) return { text: 'So bewegt sich der Riegel nicht.' };
      const l = D.fadenlaenge(w);
      if (l !== D.FADEN) return { text: l > D.FADEN ? 'So lang war der Faden auf der Trommel nicht.' : 'Da bliebe Faden auf der Trommel übrig.' };
      ctx.z.fadenOk = true; ctx.geloest('uhrwerk'); ctx.beweis('faden_mechanik'); ctx.schliesse(true); ctx.film('faden', { aktion: 'weiter' });
      return { ok: true };
    },
    schnipsel(ctx, { i, x, y }) {
      if (ctx.z.zettelOk || !(i >= 0 && i < 8)) return;
      ctx.z.zettel[i] = x === true ? true : [Math.round(x), Math.round(y)];
      if (Object.values(ctx.z.zettel).filter((v) => v === true).length === 8) { ctx.z.zettelOk = true; ctx.geloest('zettel'); }
    },
    todeszeit(ctx, { a, qa, b, qb }) {
      if (ctx.z.zeitOk) return { ok: true };
      if (!ctx.z.protokoll) return { text: 'Noch fehlt eine Quelle, die auf die Minute genau ist. Wer schreibt in Wien jedes Gespräch mit?' };
      const okA = a === D.LEBTE && qa === 'protokoll', okB = b === D.STUMM && qb === 'resi';
      if (okA && okB) { ctx.z.zeitOk = true; ctx.geloest('todeszeit'); ctx.beweis('todeszeit_2115'); return { ok: true }; }
      ctx.strafe(30);
      const sagA = okA ? 'Die erste Grenze hält.' : qa === 'protokoll' ? 'Fernamt stimmt, aber auf die Minute kommt es an: Wann hat er zuletzt gesprochen?' : qa === 'radio' ? 'Die Notizen stimmen, aber es geht genauer.' : 'Die erste Grenze hält nicht.';
      const sagB = okB ? 'Die zweite Grenze hält.' : qb === 'resi' ? 'Resi sagt die Wahrheit. Ihre Uhr auch?' : 'Die zweite Grenze hält nicht.';
      return { text: sagA + ' ' + sagB };
    },
    alibi(ctx, { wer, von, bis }) {
      if (ctx.istGeloest('alibi')) return { ok: true };
      if (!ctx.z.zettelOk) return { text: 'Behauptet ist das schnell. Es fehlt ein Papier, das es belegt.' };
      if (wer !== 'helene') { ctx.strafe(30); return { text: 'Dafür gibt es hier keinen Beleg.' }; }
      if (von !== D.AUFTRITT[0] || bis !== D.AUFTRITT[1]) { ctx.strafe(30); return { text: von === '2100' ? 'Nach dem Zettel ja. Aber lief der Abend nach Plan?' : 'Helene ist richtig, die Zeiten sind es nicht.' }; }
      ctx.geloest('alibi'); ctx.beweis('alibi_helene'); ctx.beweis('typo_probe_buero');
      letztes(ctx);
      return { ok: true };
    },
    weiter(ctx) { letztes(ctx, true); },
    schriftprobe(ctx) { ctx.beweis('typo_probe_buero'); },
    fertig(ctx) { ctx.abschluss({ titel: 'Der Raum gibt nach', text: 'Kein Herzanfall. Ein Mord, nach Uhrwerk geplant. Die Spur führt zu einer Werkstatt in der Josefstadt.', bild: 'szene.jpg' }); },
  },
};
