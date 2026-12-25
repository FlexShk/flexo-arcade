// SPOILER bei den Beweisen. Falldaten „Der Fall Winterstein“.
import { FIGUREN } from './figuren.js';
import { portraet } from './portraets.js';

export default {
  titel: 'Der Fall Winterstein',
  zeile: 'WIEN · 19. DEZEMBER 1931',
  text: 'Ein verriegeltes Arbeitszimmer, ein toter Auktionator und vier Menschen mit gutem Grund zu lügen.',
  bild: 'titel.jpg',
  dauer: '60 bis 75 Minuten',
  raeume: ['raum1', 'raum2', 'raum3'],
  figuren: FIGUREN,
  portraet,
  // Diese Beweise liegen im Notizbuch, wenn ein späteres Kapitel einzeln gestartet wird
  uebergabe: {
    raum1: ['todeszeit_2115', 'gift_digitalis', 'faden_mechanik', 'alibi_helene', 'telefonprotokoll', 'typo_probe_buero'],
    raum2: ['bestellbrief_hoch_e', 'alibi_brandauer', 'zugkarte', 'foto_kundin_handschuh'],
    raum3: ['alibi_sandor', 'reiseschreibmaschine_hoch_e', 'brosche_nachtfalter', 'akte_falter_1913'],
  },
  // Kurzfassungen für den Fall, dass ein Raum fehlt. Sonst gilt die Definition im Raum (raum.beweise).
  beweise: {
    todeszeit_2115: { titel: 'Todeszeit 21:15 Uhr', text: 'Winterstein starb nicht um 22:47 Uhr, sondern schon um 21:15 Uhr.' },
    gift_digitalis: { titel: 'Digitalis im Cognac', text: 'Der Cognac war mit Digitalis versetzt. Das Fläschchen stammt aus der Tasche von Dr. Sandor.' },
    faden_mechanik: { titel: 'Faden an der Standuhr', text: 'Ein Zusatzwerk in der Standuhr hat um 22:47 Uhr den Riegel vorgezogen, den Stuhl umgeworfen und die Uhr angehalten.' },
    alibi_helene: { titel: 'Helene stand auf der Bühne', text: 'Helene Winterstein sang bis 21:40 Uhr vor Publikum.' },
    telefonprotokoll: { titel: 'Protokoll des Telefonamts', text: 'Ottilie Krahl führte von 22:44 bis 22:51 Uhr ein Ferngespräch.' },
    typo_probe_buero: { titel: 'Schriftprobe der Büromaschine', text: 'Die Schreibmaschine im Büro schreibt alle Buchstaben sauber auf einer Linie.' },
    bestellbrief_hoch_e: { titel: 'Brief mit hohem „e“', text: 'Das Zusatzwerk wurde brieflich bestellt. Im Brief steht jedes „e“ zu hoch.' },
    alibi_brandauer: { titel: 'Brandauer am Bahnhof', text: 'Ein Foto zeigt Leopold Brandauer um 21:15 Uhr unter einer Bahnhofsuhr.' },
    zugkarte: { titel: 'Karte für den Nachtzug', text: 'Eine Fahrkarte weist auf den Nachtzug.' },
    foto_kundin_handschuh: { titel: 'Die Kundin mit dem Handschuh', text: 'Ein Foto zeigt die Kundin, die das Werk abgeholt hat. Ihr Gesicht ist nicht zu erkennen.' },
    alibi_sandor: { titel: 'Sandor bei einer Geburt', text: 'Dr. Sandor half um 21:15 Uhr bei einer protokollierten Geburt.' },
    reiseschreibmaschine_hoch_e: { titel: 'Reiseschreibmaschine', text: 'Bei dieser Reiseschreibmaschine steht das „e“ zu hoch.' },
    brosche_nachtfalter: { titel: 'Brosche „Nachtfalter“', text: 'Die Brosche, über die 1913 ein falsches Gutachten geschrieben wurde.' },
    akte_falter_1913: { titel: 'Akte Falter, 1913', text: 'Winterstein ruinierte den Juwelier Falter mit einem falschen Gutachten.' },
  },
};
