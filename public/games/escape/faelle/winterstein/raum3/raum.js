// SPOILER. Fall Winterstein, Kapitel 3 „Der Nachtzug“ samt Anklage und Auflösung.
import * as D from './daten.js';
import { nahansichten } from './ansichten.js';
import { landschaft, spiegelbild, fenster } from './landschaft.js';

const FENSTER = { salon: [420, 372, 884, 262], spiegel: [1462, 372, 322, 204], gang: [0, 0, 720, 1080], abteil: [740, 130, 480, 420] };
const glas = Object.fromEntries(Object.entries(FENSTER).map(([n, r]) => [n, fenster(`maske_${n}.webp`, ...r)]));
const alleGefunden = (z) => z.alibi && z.maschine && z.koffer && z.brosche;
// Hinter dem Fahrgastraum kommen Lichter vorbei: Bahnwärterhäuser, Stationen
const vorbeiziehend = (g, t, x, y, b, h, dauer = 23) => {
  const p = (t % dauer) / dauer * 9; if (p > 1) return;
  const lx = x + b * 1.2 - p * b * 1.5, v = g.createRadialGradient(lx, y + h * .55, 2, lx, y + h * .55, h * .5);
  v.addColorStop(0, 'rgba(255,214,140,.9)'); v.addColorStop(.12, 'rgba(255,190,100,.4)'); v.addColorStop(1, 'rgba(255,180,90,0)');
  g.fillStyle = v; g.fillRect(x, y, b, h);
};
const schneefall = (menge) => (el) => { // Schnee über einem Filmbild, endet mit der Karte
  const c = document.createElement('canvas'); c.width = 960; c.height = 540; c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; el.append(c);
  const g = c.getContext('2d'), f = Array.from({ length: menge }, () => [Math.random() * 960, Math.random() * 540, .4 + Math.random()]);
  let alt = performance.now();
  const bild = (t) => {
    if (!c.isConnected) return; requestAnimationFrame(bild);
    if (t - alt < 32) return; const dt = Math.min(.1, (t - alt) / 1000); alt = t;
    g.clearRect(0, 0, 960, 540); g.fillStyle = 'rgba(230,238,255,.8)';
    for (const q of f) { q[0] -= dt * 150 * q[2]; q[1] += dt * 60 * q[2]; if (q[0] < 0) q[0] += 960; if (q[1] > 540) q[1] -= 540; g.fillRect(q[0], q[1], 1.8 * q[2], 1.8 * q[2]); }
  };
  setTimeout(() => requestAnimationFrame(bild), 0);
};

export default {
  titel: 'Der Nachtzug',
  dauer: 24,
  start: () => ({
    plan: { n: Array(6).fill(null), d: Array(6).fill(null) }, tablett: false, alibi: false, koffer: false, brosche: false,
    maschine: false, gast: false, getippt: '', widerlegt: [], klage: {}, geklagt: 0,
  }),

  rueckblick: [
    { bild: 'zug.jpg', titel: 'Was bisher geschah', text: 'Aurel Winterstein starb um 21:15 Uhr an vergiftetem Cognac. Ein Uhrwerk mit Faden täuschte um 22:47 Uhr den Todeszeitpunkt vor. Helene Winterstein und Leopold Brandauer haben für 21:15 Uhr ein Alibi.' },
    { bild: 'zug.jpg', text: 'Das Uhrwerk hat eine Unbekannte unter dem Namen „A. Nachtigall“ bestellt. Im Bestellbrief steht jedes „e“ zu hoch, und an ihrem Handschuh sitzt ein sternförmiger Knopf. Ihre Spur führt zum Nachtzug.' },
  ],
  filme: {
    intro: [
      { bild: 'zug.jpg', titel: 'Der Nachtzug', text: 'Sonntag, 20. Dezember 1931, kurz nach halb drei. D 47 von Wien nach Triest kämpft sich durch den Schnee.', aufbau: schneefall(150) },
      { bild: 'salon.jpg', text: 'Im Salonwagen sitzt Dr. Sandor, der Hausarzt, und starrt in seinen Kaffee. Im Schlafwagen hat eine „A. Nachtigall“ gebucht. In Triest wartet das Schiff. Bis dahin muss der Fall gelöst sein.' },
    ],
    abteil: [{ bild: 'abteil.jpg', titel: 'Abteil 5', text: 'Der Schaffner sperrt auf. Das Bett ist unberührt, der Tee wird kalt. Von der Dame keine Spur, aber ihr Gepäck ist noch da.' }],
    koffer: [
      { bild: 'n_koffer.jpg', text: 'Die Walzen rasten ein. Unter Seidenblusen liegt ein alter Gerichtsakt. Ein Juwelier, ein falsches Gutachten und ein Kind von zwölf Jahren.' },
    ],
    brosche: [{ bild: 'brosche_licht.jpg', text: 'Ein leises Klicken, der Falter öffnet seinen Leib. Darunter eine Gravur: *„Echt. J. Falter, Wien 1912. Für Otti.“*' }],
    verhoer: [{ bild: 'salon_gast.jpg', portraet: 'krahl', text: 'Im Salonwagen sitzt jetzt eine Frau am rechten Tisch. „Sie waren in meinem Abteil“, sagt Ottilie Krahl ruhig. „Dann stellen Sie Ihre Fragen.“' }],
    schluss: [
      { bild: 'brosche_licht.jpg', titel: '1913', text: 'Winterstein nannte den „Nachtfalter“ Glas und ließ den Juwelier Falter verurteilen. Falter starb in Haft. Jahre später verkaufte Winterstein dieselbe Brosche als echt.' },
      { bild: 'n_maschine.jpg', titel: 'Die Bestellung', text: 'Falters Tochter Ottilie trug längst den Namen ihrer Tante: Krahl. Sie wurde Wintersteins Sekretärin und fand die Brosche in seinen Büchern. Als „A. Nachtigall“ bestellte sie ein Uhrwerk, das zieht, wenn niemand mehr im Zimmer ist.' },
      { bild: 'n_tasche.jpg', titel: 'Donnerstag', text: 'Dr. Sandors Tasche stand eine Viertelstunde in ihrem Vorzimmer. Das genügte für ein kleines Fläschchen Digitalis.' },
      { bild: 'n_bar.jpg', titel: 'Samstag, 21:15 Uhr', text: 'Winterstein trinkt seinen Cognac und stirbt. Um 22:47 Uhr zieht der Faden den Riegel zu, der Stuhl fällt, die Uhr bleibt stehen. Ottilie Krahl telefoniert gerade und lässt es das Amt notieren.' },
      { bild: 'salon_gast.jpg', portraet: 'krahl', text: '„Mein Vater hat nie gelogen“, sagt sie. „Schreiben Sie das auch auf?“ Sie legt den Handschuh mit dem Stern auf den Tisch.' },
      { bild: 'zug.jpg', titel: 'Morgengrauen', text: 'In Graz steigen zwei Gendarmen zu. Das Urteil von 1913 wird ein halbes Jahr später aufgehoben. Es kommt achtzehn Jahre zu spät, und für einen Mord ist es keine Entschuldigung.', aufbau: schneefall(110) },
    ],
  },

  startszene: 'salon',
  szenen: {
    salon: {
      name: 'Salonwagen', bild: (z) => (z.gast ? 'salon_gast.jpg' : 'salon.jpg'), licht: { rgb: [90, 130, 255], hell: 90 },
      effekte: [{ art: 'schein', x: 583, y: 610, r: 210, flackern: .15 }, { art: 'schein', x: 1137, y: 610, r: 210, flackern: .15 }],
      stellen: [
        { id: 'arzt', name: 'Dr. Sandor', x: 170, y: 520, b: 390, h: 410, nah: 'sandor' },
        { id: 'fahrplan', name: 'Fahrplan', x: 262, y: 395, b: 134, h: 215, nah: 'fahrplan' },
        { id: 'kalender', name: 'Kalender', x: 812, y: 440, b: 100, h: 135, text: 'Sonntag, 20. Dezember. Der Kellner hat um Mitternacht brav umgeblättert.' },
        { id: 'fenster_l', name: 'Fenster', x: 440, y: 385, b: 310, h: 200, text: 'Wald, Schnee, noch mehr Wald. Auf dieser Seite gibt es kein zweites Gleis.' },
        { id: 'fenster_r', name: 'Fenster', x: 975, y: 385, b: 310, h: 200, text: 'Der Schnee fliegt waagrecht vorbei. Auf dieser Seite gibt es kein zweites Gleis.' },
        { id: 'buch', name: 'Dienstbücher', x: 1050, y: 655, b: 98, h: 70, nah: 'buch' },
        { id: 'telegramm', name: 'Telegramm', x: 1150, y: 655, b: 92, h: 70, nah: 'telegramm' },
        { id: 'spiegel', name: 'Spiegel', x: 1470, y: 375, b: 312, h: 195, nah: 'spiegel' },
        { id: 'bar', name: 'Bar', x: 1530, y: 650, b: 390, h: 270, text: 'Der Barmann hat Cognac aus der Charente. Heute Abend will ihn nur einer.' },
        { id: 'gast', name: 'Ottilie Krahl', x: 1240, y: 535, b: 275, h: 400, wenn: alleGefunden, nah: (z) => (z.widerlegt.length >= D.WIDERSPRUECHE ? 'anklage' : 'verhoer') },
      ],
      zeichne(g, t, z, info) {
        glas.salon(g, (k) => { landschaft(k, 425, 375, 340, 255, t); landschaft(k, 958, 375, 340, 255, t, 1, 330); vorbeiziehend(k, t, 420, 372, 884, 262); });
        glas.spiegel(g, (k) => spiegelbild(k, 1470, 380, 306, 188, t, info.jetzt, D.SIGNAL));
        if (z.gast) { const y = 512 + 5 * Math.sin(t * 2.4); g.fillStyle = 'rgba(236,208,146,.85)'; g.beginPath(); g.moveTo(1346, y - 13); g.lineTo(1357, y); g.lineTo(1346, y + 13); g.lineTo(1335, y); g.fill(); }
      },
    },
    gang: {
      name: 'Schlafwagen', bild: 'gang.jpg', licht: { rgb: [255, 150, 70], hell: 80 },
      stellen: [
        { id: 'tablett', name: 'Tablett', x: 490, y: 740, b: 350, h: 180, nah: 'tablett' },
        { id: 'tuer1', name: 'Abteil 1', x: 1235, y: 240, b: 200, h: 800, text: 'Abteil 1. Drinnen klirrt ein Perlenkollier auf Porzellan.' },
        { id: 'tuer2', name: 'Abteil 2', x: 1090, y: 295, b: 82, h: 610, text: 'Abteil 2. „Ruhe da draußen!“, bellt eine Stimme mit Kasernenton.' },
        { id: 'tuer3', name: 'Abteil 3', x: 1000, y: 325, b: 62, h: 440, text: 'Abteil 3. Niemand antwortet, das Bett ist noch gemacht.' },
        { id: 'tuer4', name: 'Abteil 4', x: 935, y: 345, b: 62, h: 350, text: 'Abteil 4. Jemand rechnet halblaut Brückenlasten.' },
        { id: 'tuer56', name: 'Hintere Abteile', x: 850, y: 360, b: 82, h: 290, text: 'Abteil 5 und 6. Aus dem einen schnarcht es, im anderen ist es still.' },
        { id: 'fenster_g', name: 'Fenster', x: 60, y: 120, b: 380, h: 600, text: 'Eisblumen am Rahmen. Der Wagen ist überheizt, wie immer.' },
      ],
      zeichne(g, t) { glas.gang(g, (k) => { landschaft(k, 0, 60, 720, 980, t, -1); vorbeiziehend(k, t, 0, 0, 720, 1080, 19); }); },
    },
    abteil: {
      name: 'Abteil 5', bild: 'abteil.jpg', offen: (z) => z.tablett, licht: { rgb: [110, 120, 255], hell: 80 },
      effekte: [{ art: 'schein', x: 900, y: 500, r: 200, flackern: .12 }],
      stellen: [
        { id: 'maschine', name: 'Schreibmaschine', x: 930, y: 440, b: 200, h: 215, nah: 'maschine' },
        { id: 'handschuhe', name: 'Handschuhe', x: 1145, y: 600, b: 165, h: 75, nah: 'handschuhe' },
        { id: 'koffer', name: 'Koffer', x: 1200, y: 730, b: 390, h: 250, nah: 'koffer' },
        { id: 'hut', name: 'Hutschachtel', x: 1320, y: 555, b: 225, h: 170, text: 'Ein Hut mit Schleier und eine Schiffskarte: Triest nach Buenos Aires, einfache Fahrt.' },
        { id: 'schatulle', name: 'Schatulle', x: 350, y: 835, b: 245, h: 160, nah: 'schatulle' },
        { id: 'bett', name: 'Bett', x: 420, y: 610, b: 330, h: 180, text: 'Unter dem Polster liegt ein Kinderfoto: ein Mädchen auf den Schultern eines Mannes mit Lederschürze.' },
        { id: 'abteilspiegel', name: 'Spiegel', x: 1490, y: 110, b: 160, h: 400, text: 'Am Rand klebt Puder. Sonst verrät der Spiegel nichts.' },
      ],
      zeichne(g, t) { glas.abteil(g, (k) => { landschaft(k, 750, 135, 460, 400, t, -1, 200); vorbeiziehend(k, t, 740, 130, 480, 420, 27); }); },
    },
  },
  nahansichten,

  gegenstaende: {
    akte: { name: 'Akte Falter', text: 'Gerichtspapiere von 1913 und der Entwurf der Brosche.', nah: 'akte' },
  },
  beweise: {
    alibi_sandor: { titel: 'Sandor bei einer Geburt', text: 'Das Kind kam um 21:12 Uhr zur Welt, Dr. Sandor blieb noch eine halbe Stunde dort, weit weg von Wien.' },
    aussage_sandor: { titel: 'Sandors Aussage zur Tasche', text: 'Seine Arzttasche stand am Donnerstag eine Viertelstunde bei Ottilie Krahl im Vorzimmer. Am Abend fehlte das Digitalis.' },
    reiseschreibmaschine_hoch_e: { titel: 'Reiseschreibmaschine', text: 'Aus Abteil 5. Das „e“ steht zu hoch, genau wie im Bestellbrief an den Uhrmacher.', bild: 'n_maschine.jpg' },
    akte_falter_1913: { titel: 'Akte Falter, 1913', text: 'Winterstein brachte den Juwelier Falter mit einem falschen Gutachten ins Gefängnis. Dessen Tochter Ottilie heißt seit 1914 Krahl.' },
    brosche_nachtfalter: { titel: 'Brosche „Nachtfalter“', text: 'Echt, signiert von J. Falter, „Für Otti“. Winterstein hatte sie 1913 als Glas begutachtet.', bild: 'brosche_licht.jpg' },
  },

  raetsel: [
    { id: 'tablett', name: 'Das Tablett des Schaffners', hinweise: [
      'Im Schlafwagen steht das Tablett. Lest euch beide Hälften des Bestellzettels vor und beginnt mit den Getränken.',
      'Kaffee, Wasser, Tee und Milch: Prüft, bei welchen Nummern für den Kaffee noch zwei Nachbarplätze für Rotwein und Cognac bleiben. Der Kaffee steht in Abteil 3.',
      'Von 1 bis 6: Baronin mit Rotwein, Oberst mit Cognac, Sandor mit Kaffee, Kolm mit Wasser, Nachtigall mit Tee, Pater mit Milch.'] },
    { id: 'alibi', name: 'Die Uhr im Bahnwärterhaus', hinweise: [
      'Im Haus gab es keine Uhr, aber ein Schnellzug fuhr vorbei. Ihr braucht Protokoll, Fahrplan und die Zugmeldungen bei den Dienstbüchern.',
      'Die Tat war an einem Samstag, der Kalender ist schon weiter. Es verkehrt also D 38. Er braucht 20 Minuten für 26 Kilometer, das Haus liegt 19,5 Kilometer nach Gloggnitz.',
      'Ab Gloggnitz 20:51, dazu 6 Minuten Verspätung und 15 Minuten Fahrt: 21:12 Uhr.'] },
    { id: 'koffer', name: 'Der wahre Name', hinweise: [
      'Das Telegramm erklärt, wie der Name kommt. Vor euren Fenstern seht ihr das Nachbargleis nicht, aber im Salonwagen hängt etwas, das nach hinten schaut.',
      'Im Spiegel ist links und rechts vertauscht. Die Laterne, die ihr rechts seht, ist in Wahrheit die erste.',
      'Das Wort lautet FALTER. Es sperrt den Koffer in Abteil 5 auf.'] },
    { id: 'maschine', name: 'Das Schriftbild', offen: (z) => z.tablett, hinweise: [
      'Probiert die Schreibmaschine in Abteil 5 aus und schaut euch jeden Buchstaben an.',
      'Das kleine „e“ sitzt zu hoch. Wo habt ihr das schon gesehen? Vergleicht es mit einem Beweis aus dem Notizbuch.',
      'Tippt ein „e“, drückt auf „Schrift vergleichen“ und wählt den Bestellbrief.'] },
    { id: 'brosche', name: 'Der Nachtfalter', offen: (z) => z.tablett, hinweise: [
      'Die Schatulle liegt auf dem Bett. Die Reihenfolge der Steine steht auf dem Farbband der Schreibmaschine, ihre Lage im Entwurf aus dem Koffer.',
      'Das Farbband liest man rückwärts, vom letzten Zeichen der zweiten Hälfte bis zum ersten der ersten. Ein Stein kommt zweimal vor.',
      'Smaragd (rechts innen oben), Rubin (links unten), zweimal Opal (rechts außen oben), Saphir (links außen oben).'] },
    { id: 'verhoer', name: 'Das Verhör', offen: alleGefunden, hinweise: [
      'Ottilie Krahl sitzt im Salonwagen am rechten Tisch. Fünf ihrer acht Aussagen sind falsch. Drei braucht ihr nicht anzuzweifeln.',
      'Angreifbar sind: das Telefonat, die eigene Schreibmaschine, die Arzttasche, die Werkstatt und ihre Familie.',
      'Telefonat: Todeszeit. Schreibmaschine: Reiseschreibmaschine. Arzttasche: Sandors Aussage. Werkstatt: Foto der Kundin. Familie: Akte Falter.'] },
    { id: 'anklage', name: 'Die Anklage', offen: (z) => z.widerlegt.length >= D.WIDERSPRUECHE, hinweise: [
      'Bei den Entlastungen zählt nur, wo jemand zur wahren Todeszeit war. Das Poltern um 22:47 Uhr ist unwichtig.',
      'Das Mittel stand im Cognac, der Trick steckte in der Standuhr, der Grund liegt achtzehn Jahre zurück.',
      'Ottilie Krahl (Reiseschreibmaschine), 21:15 Uhr (Todeszeit), Digitalis im Cognac (Digitalis), Uhrwerk mit Faden (Faden), Rache für den Vater (Akte Falter). Entlastet durch das jeweilige Alibi.'] },
  ],

  aktionen: {
    plan(ctx, { a, i, w }) {
      const l = ctx.z.plan[a], erlaubt = a === 'n' ? D.GAESTE : D.GETRAENKE;
      if (ctx.z.tablett || !l || !(i >= 0 && i < 6) || (w && !erlaubt[w])) return;
      if (w) l.forEach((x, j) => { if (x === w) l[j] = null; }); // jeder Name und jedes Getränk nur einmal
      l[i] = w || null;
    },
    servieren(ctx) {
      const { z } = ctx;
      if (z.tablett) return { ok: true };
      if ([...z.plan.n, ...z.plan.d].includes(null)) { ctx.sage('Noch sind nicht alle Felder ausgefüllt.'); return { ok: false }; }
      if (['n', 'd'].some((a) => z.plan[a].some((w, i) => w !== D.PLAN[a][i]))) {
        ctx.strafe(30); ctx.sage('Aus dem Gang kommt Protest. Mindestens ein Gast hat das falsche Glas, oder er schläft woanders.'); return { ok: false };
      }
      z.tablett = true; ctx.geloest('tablett');
      ctx.film('abteil', { aktion: 'insAbteil' });
      return { ok: true };
    },
    insAbteil(ctx) { ctx.szene('abteil'); },
    geburt(ctx, { zeit }) {
      const { z } = ctx;
      if (z.alibi) return { ok: true };
      if (zeit !== D.ZEIT) {
        ctx.sage(zeit === '2106' ? 'Nach Fahrplan stimmt das. Aber war der Zug an diesem Abend pünktlich?'
          : ['2119', '2125'].includes(zeit) ? 'Fuhr dieser Zug am Tatabend überhaupt? Seht euch die Fußnoten an.'
            : ['2036', '2042'].includes(zeit) ? 'Dieser Zug fährt nur an Sonn- und Feiertagen. Welcher Tag war der 19. Dezember?'
              : ['2057', '2111', '2117'].includes(zeit) ? 'Da war der Zug an einem der Bahnhöfe. Das Haus liegt dazwischen.' : 'Dr. Sandor schüttelt den Kopf. „Das passt nicht zum Zug.“');
        ctx.strafe(20); return { ok: false };
      }
      z.alibi = true; ctx.geloest('alibi'); ctx.beweis('alibi_sandor'); ctx.beweis('aussage_sandor');
      ctx.melde('„Das Fläschchen fehlte seit Donnerstag. Meine Tasche stand im Vorzimmer von Fräulein Krahl.“', 'Dr. Sandor');
      pruefeGast(ctx);
      return { ok: true };
    },
    koffer(ctx, { wort }) {
      const { z } = ctx;
      if (z.koffer) return { ok: true };
      if (!z.tablett) return { ok: false };
      if (wort !== D.WORT) {
        const falschherum = D.SIGNAL.map((s) => String.fromCharCode(65 + s[2] * 9 + s[1] * 3 + s[0])).join('');
        ctx.sage(wort === falschherum ? 'Das kann kein Name sein. Habt ihr bedacht, dass ihr in einen Spiegel schaut?' : 'Die Walzen drehen sich, das Schloss bleibt zu.');
        return { ok: false };
      }
      z.koffer = true; ctx.geloest('koffer'); ctx.nimm('akte'); ctx.beweis('akte_falter_1913');
      ctx.film('koffer', { aktion: 'akteLesen' });
      return { ok: true };
    },
    akteLesen(ctx) { ctx.oeffne('akte'); pruefeGast(ctx); },
    tippe(ctx, { c }) { const { z } = ctx; if (typeof c === 'string' && c.length < 2) z.getippt = c ? (z.getippt + c).slice(-60) : ''; },
    vergleich(ctx, { b }) {
      const { z } = ctx;
      if (z.maschine) return { ok: true };
      if (!z.getippt) { ctx.sage('Auf dem Blatt steht noch nichts, das man vergleichen könnte.'); return { ok: false }; }
      if (b === 'bestellbrief_hoch_e' && !z.getippt.includes('e')) { ctx.sage('Bisher sieht alles gewöhnlich aus. Tippt noch andere Buchstaben.'); return { ok: false }; }
      if (b === 'typo_probe_buero') { ctx.sage('Die Büromaschine schreibt sauber auf einer Linie. Das hier ist eine andere Maschine.'); return { ok: false }; }
      if (b !== 'bestellbrief_hoch_e') { ctx.sage('Das hilft beim Schriftbild nicht weiter.'); return { ok: false }; }
      z.maschine = true; ctx.geloest('maschine'); ctx.beweis('reiseschreibmaschine_hoch_e');
      ctx.melde('Jedes „e“ tanzt aus der Reihe, hier wie im Bestellbrief.', 'Dieselbe Maschine');
      pruefeGast(ctx);
      return { ok: true };
    },
    brosche(ctx, { folge }) {
      const { z } = ctx;
      if (z.brosche) return { ok: true };
      if (!z.tablett || !Array.isArray(folge) || folge.join() !== D.FOLGE.join()) { ctx.sage('Die Steine springen zurück. Die Reihenfolge stimmt nicht.'); return { ok: false }; }
      z.brosche = true; ctx.geloest('brosche'); ctx.beweis('brosche_nachtfalter');
      ctx.film('brosche', { aktion: 'gast' });
      return { ok: true };
    },
    gast(ctx) { pruefeGast(ctx); },
    imSalon(ctx) { ctx.szene('salon'); },
    einwand(ctx, { i, b }) {
      const { z } = ctx, a = D.AUSSAGEN[i];
      if (!a || !alleGefunden(z) || z.widerlegt.includes(i) || !ctx.hatBeweis(b)) return { ok: false };
      if (!a.b) { ctx.strafe(45); ctx.melde('„Daran ist nichts falsch. Und das wissen Sie auch.“', 'Ottilie Krahl'); return { ok: false }; }
      if (!a.b.includes(b)) { ctx.strafe(45); ctx.melde('„Und was soll das mit meiner Antwort zu tun haben?“', 'Ottilie Krahl'); return { ok: false }; }
      z.widerlegt.push(i); ctx.vibriere(150, true); ctx.melde(a.r, 'Widerlegt');
      if (z.widerlegt.length >= D.WIDERSPRUECHE) { ctx.geloest('verhoer'); ctx.melde('Jetzt fehlt nur noch die Anklage. Sie muss in jedem Punkt halten.', 'Ottilie Krahl schweigt'); }
      return { ok: true };
    },
    klage(ctx, { id, w, b }) {
      const f = D.ANKLAGE.find((x) => x.id === id);
      if (!f || ctx.istGeloest('anklage')) return;
      const k = (ctx.z.klage[id] ??= {});
      if (w && f.wahl?.[w]) k.w = w;
      if (b && ctx.hatBeweis(b)) k.b = b;
    },
    anklagen(ctx) {
      const { z } = ctx;
      if (ctx.istGeloest('anklage')) return { ok: true };
      if (z.widerlegt.length < D.WIDERSPRUECHE) return { ok: false };
      if (D.ANKLAGE.some((f) => !z.klage[f.id]?.b || (f.wahl && !z.klage[f.id].w))) { ctx.sage('Die Anklage hat noch Lücken. Jeder Punkt braucht Antwort und Beweis.'); return { ok: false }; }
      const falsch = D.ANKLAGE.filter((f) => (f.wahl && z.klage[f.id].w !== f.richtig) || !f.belege.includes(z.klage[f.id].b));
      if (falsch.length) {
        z.geklagt++; ctx.strafe(120);
        const f = falsch[0], nurBeleg = f.wahl && z.klage[f.id].w === f.richtig;
        ctx.melde(nurBeleg ? `Der Punkt „${f.kurz}“ überzeugt noch nicht. Der Beweis passt nicht zur Antwort.` : f.stoss, falsch.length === 1 ? 'Ein Punkt hält nicht' : `${falsch.length} Punkte halten nicht`);
        return { ok: false };
      }
      ctx.geloest('anklage'); ctx.film('schluss', { aktion: 'fertig' });
      return { ok: true };
    },
    fertig(ctx) {
      const w = ctx.wertung(), summe = (k) => w.reduce((a, r) => a + (r[k] || 0), 0), schnitt = summe('sterne') / w.length;
      const ohne = summe('tipps') === 0, sauber = ctx.z.geklagt === 0;
      const [titel, text] = schnitt >= 4.5 && ohne && sauber ? ['Meisterhaft ermittelt', 'Kein Hinweis, keine falsche Anklage. In Wien erzählt man sich noch lange von dieser Nacht. Das Kriminalamt fragt, ob ihr am Montag anfangen könnt.']
        : schnitt >= 4 && sauber ? ['Glänzend gelöst', 'Die Anklage hielt beim ersten Mal, in jedem Punkt. Der Polizeipräsident schickt eine Flasche Cognac. Ihr lasst sie lieber zu.']
          : schnitt >= 2.5 ? ['Der Fall ist gelöst', 'Es gab Umwege und die eine oder andere kalte Tasse Kaffee. Am Ende stimmt jede Zeile im Protokoll.']
            : ['Gelöst im letzten Augenblick', 'Triest war schon in Sicht. Aber die Wahrheit kam noch vor dem Schiff ans Licht, und das zählt.'];
      ctx.abschluss({ titel, text, bild: 'zug.jpg' });
    },
  },
};

// Sobald alle vier Spuren gesichert sind, kehrt die Dame aus Abteil 5 zurück
function pruefeGast(ctx) { if (alleGefunden(ctx.z) && !ctx.z.gast) { ctx.z.gast = true; ctx.film('verhoer', { aktion: 'imSalon' }); } }
