// Falldaten „Nullpunkt“. Keine Lösungen hier: Täter und Auflösung stehen nur in raum3.
import { portraet } from './portraets.js';

export default {
  titel: 'Nullpunkt',
  zeile: 'ATTERSEE · 18. JUNI 2026',
  text: 'Der Gründer einer KI-Firma liegt tot im Serverraum seiner Villa. Das Haus hat alles aufgezeichnet und sagt: Niemand war da.',
  bild: 'titel.jpg',
  dauer: '60 bis 75 Minuten',
  stil: 'stil.css',
  raeume: ['raum1', 'raum2', 'raum3'],
  figuren: [
    { id: 'brandt', name: 'Lena Brandt', beruf: 'Chefinspektorin', farbe: '#e08a4a', blick: 'achtet auf Menschen und Motive' },
    { id: 'haddad', name: 'Amir Haddad', beruf: 'IT-Forensiker', farbe: '#4fe3ee', blick: 'liest zwischen den Protokollzeilen' },
    { id: 'kovac', name: 'Dr. Ines Kovac', beruf: 'Gerichtsmedizinerin', farbe: '#e8eef0', blick: 'erkennt, was ein Körper verrät' },
    { id: 'marlin', name: 'Theo Marlin', beruf: 'Journalist', farbe: '#c9d45a', blick: 'kennt die Geschichten dahinter' },
  ],
  portraet,
  uebergabe: {
    raum1: ['loeschgas', 'protokoll_luecke', 'tatzeit_2104', 'alibi_mira', 'einladung_vorstandscall'],
    raum2: ['avatar_technik', 'patientendaten', 'alibi_voss', 'zugang_rechenzentrum', 'aufzeichnung_call'],
    raum3: ['elif_zugang_missbraucht', 'ladebeleg_mietwagen', 'fenster_lissabon', 'original_protokoll'],
  },
  beweise: {
    loeschgas: { titel: 'Löschgas', text: 'Jakob Nordin ist erstickt. Die Löschanlage des Serverraums wurde ausgelöst, obwohl es nicht brannte. Tür und Anlage nehmen Befehle nur aus dem WLAN der Villa an, Reichweite 150 Meter.' },
    protokoll_luecke: { titel: 'Lücke im Hausprotokoll', text: 'Vier Lebenszeichen fehlen, 21:01:40 bis 21:04:40. Löschen kann so etwas nur ein Admin-Zugang. Offiziell hat den nur Elif Demir.' },
    tatzeit_2104: { titel: 'Tatzeit 21:04', text: 'Druckschreiber und Wechselrichter gehen beide falsch, zeigen umgerechnet aber dieselbe Minute: 21:04 Uhr.' },
    alibi_mira: { titel: 'Mira Nordin auf dem See', text: 'Sportuhr und Seekamera zeigen unabhängig voneinander: Um 21:04 Uhr ruderte sie knapp drei Kilometer entfernt, weit außerhalb des WLANs.' },
    einladung_vorstandscall: { titel: 'Einladung zum Vorstandscall', text: '18. Juni, 20:45 bis 21:30 Uhr. Jakob wollte am nächsten Tag etwas öffentlich machen. Per Video: Samuel Achter (Lissabon), Ruth Palme und Georg Lind (Wien). Konstantin Voss entschuldigt, Termin im Studio Linz.' },
  },
};
