// Muster für die Falldaten. Steht nicht in der Auswahl, Aufruf am TV: /games/escape/?fall=beispiel
export default {
  titel: 'Der Beispielfall',
  zeile: 'IRGENDWO · IRGENDWANN',
  text: 'Zeigt alle Bausteine des Rahmens.',
  bild: 'titel.jpg',            // Hintergrund der Lobby und Plakat in der Fallauswahl, 1920×1080
  dauer: '2 Minuten',
  stil: 'stil.css',             // optional: eigene Farben und Schriften, überschreibt engine/stil.css
  raeume: ['kammer'],           // Ordnernamen in Spielreihenfolge
  figuren: [                    // genau vier; „blick“ ist die Zusatzbeobachtung in Nahansichten
    { id: 'rot', name: 'Rosa Rot', beruf: 'Probierin', farbe: '#d8574a', blick: 'sieht Rotes' },
    { id: 'blau', name: 'Balduin Blau', beruf: 'Prüfer', farbe: '#5f97cf', blick: 'sieht Blaues' },
    { id: 'gruen', name: 'Gerda Grün', beruf: 'Testerin', farbe: '#58ad8b', blick: 'sieht Grünes' },
    { id: 'gelb', name: 'Gustav Gelb', beruf: 'Leser', farbe: '#d9a441', blick: 'liest Kleingedrucktes' },
  ],
  // SVG-Text oder <img …>, Format 300×360. Auch für Verdächtige.
  portraet: (id) => `<svg viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice"><rect width="300" height="360" fill="#24324a"/><circle cx="150" cy="150" r="62" fill="${{ rot: '#d8574a', blau: '#5f97cf', gruen: '#58ad8b' }[id] || '#d9a441'}"/><path d="M40 360q10-130 110-130t110 130z" fill="#0c121d"/></svg>`,
  uebergabe: { kammer: ['bsp_quittung'] },
  beweise: {},
};
