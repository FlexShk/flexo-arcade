// Kritzel-Raten – Rate-Vergleich (läuft am Fernseher)

// Vergleichsform: klein, Umlaute ausgeschrieben, nur Buchstaben/Ziffern, ohne Artikel vorne
export function norm(s) {
  let t = String(s || '').toLowerCase().trim()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  t = t.replace(/^(der|die|das|den|dem|ein|eine|einen|einem|einer)\s+/, '');
  return t.replace(/[^a-z0-9]/g, '');
}

export function lev(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// Erlaubte Tippfehler je nach Länge
function tolerance(n) { return n >= 18 ? 3 : n >= 11 ? 2 : n >= 6 ? 1 : 0; }

// Eintrag 'Anzeige|Alternative|…' → Anzeigetext
export function shown(entry) { return String(entry).split('|')[0]; }

// 'right' | 'close' | 'wrong'
export function check(guess, entry) {
  const g = norm(guess);
  if (!g) return 'wrong';
  let close = false;
  for (const alt of String(entry).split('|')) {
    const a = norm(alt);
    if (!a) continue;
    if (g === a) return 'right';
    const d = lev(g, a), tol = tolerance(a.length);
    if (d <= tol) return 'right';
    // ganzer Satz getippt, der die Kurzform enthält ("tomaten auf den augen haben")
    if (a.length >= 8 && g.includes(a) && g.length <= a.length + 8) return 'right';
    if (a.length >= 4 && d <= tol + 2) close = true;
    if (a.length >= 8 && g.length >= 5 && a.includes(g)) close = true;
  }
  return close ? 'close' : 'wrong';
}

// Lückentext: '_' für unbekannte Buchstaben, aufgedeckte Positionen im Set
export function pattern(word, revealed = new Set()) {
  return [...word].map((ch, i) => (/[\p{L}\p{N}]/u.test(ch) && !revealed.has(i) ? '_' : ch)).join('');
}
