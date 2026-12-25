// Spielkern des Escape-Rooms. Läuft nur am Fernseher, ohne DOM (dadurch in Node testbar).
// Hält den gesamten Spielstand, führt die Aktionen der Räume aus und baut die Sicht für jedes Handy.

export const MAX_SPIELER = 4;
export const TIPP_STRAFE = [60, 120, 240]; // Sekunden je Hinweisstufe
const FEHLT_NACH_MS = 15000;               // so lange behält ein getrenntes Handy seinen Wissensanteil
const kopie = (o) => JSON.parse(JSON.stringify(o));

export class Spiel {
  // faelle: { id: { …fall.js, module: { raum1: Definition, … } } }; senden(id, nachricht); ereignis(name, daten) geht an die TV-Anzeige
  constructor({ faelle, senden = () => {}, ereignis = () => {}, licht = () => {}, jetzt = () => Date.now() }) {
    Object.assign(this, { faelle, senden, ereignis, licht, jetzt });
    this.spieler = new Map();
    this.staende = {}; // gespeicherte Stände je Fall
    this.neuerStand(null);
  }

  neuerStand(fall) {
    this.S = { v: 1, fall, phase: 'lobby', raum: null, raeume: {}, beweise: [], film: null, gezeigt: null, pause: false, abschluss: null, tvSzene: null };
  }
  get fall() { return this.faelle[this.S.fall]; }
  get raeume() { return this.fall ? this.fall.module : {}; }
  get folge() { return this.fall ? this.fall.raeume : []; }
  get def() { return this.raeume[this.S.raum]; }
  get r() { return this.S.raeume[this.S.raum]; }

  // ---- Spieler ------------------------------------------------------
  beitreten(id, name) {
    let p = this.spieler.get(id);
    if (!p) {
      // Dasselbe Handy in neuem Tab: gleicher Name, gerade getrennt → Platz übernehmen
      const alt = [...this.spieler.values()].find((q) => !q.online && q.name === name);
      if (alt) { this.spieler.delete(alt.id); p = { ...alt, id }; }
      else if (this.spieler.size >= MAX_SPIELER) {
        const weg = [...this.spieler.values()].find((q) => !q.online);
        if (!weg) return null;
        this.spieler.delete(weg.id);
      }
    }
    if (!p) {
      const plaetze = new Set([...this.spieler.values()].map((q) => q.platz));
      p = { id, figur: null, platz: [0, 1, 2, 3].find((n) => !plaetze.has(n)), hand: null, nah: null, szene: null };
    }
    Object.assign(p, { name, online: true });
    if (this.def && !this.def.szenen[p.szene]) p.szene = this.S.tvSzene;
    this.spieler.set(id, p);
    if (this.S.phase !== 'lobby') this.figurenVerteilen();
    return p;
  }
  // Wer beim Start noch keine Figur hat, bekommt eine freie
  figurenVerteilen() {
    for (const p of this.spieler.values()) if (p.figur == null) p.figur = [0, 1, 2, 3].find((f) => ![...this.spieler.values()].some((q) => q.figur === f));
  }
  waehleFall(id) {
    if (id && !this.faelle[id]) return false;
    this.neuerStand(id || null);
    for (const p of this.spieler.values()) p.figur = null;
    return true;
  }
  verlassen(id) {
    const p = this.spieler.get(id);
    if (!p) return;
    if (this.S.phase === 'lobby') this.spieler.delete(id);
    else { p.online = false; p.wegSeit = this.jetzt(); p.nah = null; }
  }
  // Wer zählt fürs geteilte Wissen? Kurz getrennte Handys behalten ihren Anteil.
  aktive() {
    const da = [...this.spieler.values()].filter((p) => p.online || this.jetzt() - p.wegSeit < FEHLT_NACH_MS);
    return da.sort((a, b) => a.platz - b.platz);
  }

  // ---- Ablauf -------------------------------------------------------
  verfuegbar(id) { return !!this.raeume[id]; }

  starten(raumId) {
    if (!this.verfuegbar(raumId)) return false;
    const erster = this.folge.find((r) => this.verfuegbar(r));
    this.neuerStand(this.S.fall);
    this.figurenVerteilen();
    this.raumBeginnen(raumId, raumId !== erster);
    return true;
  }
  raumBeginnen(id, einzeln) {
    const S = this.S, def = this.raeume[id];
    // Beweise der Vorräume ergänzen, die (noch) nicht im Notizbuch stehen
    for (const vor of this.folge.slice(0, Math.max(0, this.folge.indexOf(id)))) {
      for (const b of this.fall.uebergabe?.[vor] || []) if (!S.beweise.includes(b)) S.beweise.push(b);
    }
    S.raum = id;
    S.raeume[id] = { z: def.start ? def.start() : {}, inventar: [], geloest: [], tipps: {}, gesehen: [], zeit: 0, strafe: 0, falsch: 0 };
    S.tvSzene = def.startszene || Object.keys(def.szenen)[0];
    S.phase = 'spiel'; S.abschluss = null; S.gezeigt = null; S.pause = false; S.umsehen = 0; S.film = null;
    for (const p of this.spieler.values()) { p.szene = S.tvSzene; p.nah = null; p.hand = null; }
    this.szenenLicht();
    if (einzeln && def.rueckblick) S.film = { karten: def.rueckblick, i: 0, dann: { film: 'intro' } };
    else if (def.filme && def.filme.intro) S.film = { id: 'intro', i: 0 };
  }
  szenenLicht() { const l = this.def && this.def.szenen[this.S.tvSzene]?.licht; if (l) this.licht({ aktion: 'farbe', ...l }); }

  filmKarten() { const f = this.S.film; return f ? (f.karten || this.def.filme[f.id]) : null; }
  filmWeiter(i, p) {
    const f = this.S.film;
    if (!f || f.i !== i) return; // zwei gleichzeitige Tipper zählen nur einmal
    if (++f.i < this.filmKarten().length) return;
    this.S.film = null;
    if (f.dann?.film && this.def.filme?.[f.dann.film]) this.S.film = { id: f.dann.film, i: 0 };
    else if (f.dann?.aktion) this.def.aktionen[f.dann.aktion](this.ctx(p), f.dann.daten || {});
  }

  // Jede Sekunde vom Fernseher aufgerufen
  takt() {
    const S = this.S;
    if (S.phase !== 'spiel' || S.pause || S.film) return;
    if (![...this.spieler.values()].some((p) => p.online)) return;
    this.r.zeit++;
    if (this.def.takt) this.def.takt(this.ctx(null));
  }

  // ---- Schnittstelle für die Räume (siehe RAHMEN.md) -----------------
  ctx(p) {
    const S = this.S, r = this.r, def = this.def, spiel = this;
    return {
      z: r.z, spieler: p, anzahl: Math.max(1, this.aktive().length), alle: this.aktive(),
      jetzt: () => this.jetzt(),
      hat: (id) => r.inventar.includes(id),
      nimm(id) {
        if (r.inventar.includes(id)) return;
        r.inventar.push(id);
        spiel.ereignis('fund', { art: 'gegenstand', id, name: def.gegenstaende[id].name, von: p?.id });
      },
      verbrauche(id) {
        r.inventar = r.inventar.filter((x) => x !== id);
        for (const q of spiel.spieler.values()) if (q.hand === id) q.hand = null;
      },
      hatBeweis: (id) => S.beweise.includes(id),
      beweise: () => [...S.beweise],
      beweis(id) {
        if (S.beweise.includes(id)) return;
        S.beweise.push(id);
        spiel.ereignis('fund', { art: 'beweis', id, name: spiel.beweisInfo(id).titel, von: p?.id });
      },
      istGeloest: (id) => r.geloest.includes(id),
      geloest(id) {
        if (r.geloest.includes(id)) return;
        r.geloest.push(id);
        spiel.ereignis('geloest', { id, name: def.raetsel.find((x) => x.id === id)?.name });
      },
      strafe(sek) { r.strafe += sek; r.falsch++; spiel.ereignis('strafe', { sek }); },
      sage(text) { if (p) spiel.senden(p.id, { t: 'sage', text }); },
      melde(text, kopf = '') { spiel.ereignis('melde', { text, kopf }); },
      vibriere(ms = 120, alle = false) { for (const q of alle ? spiel.spieler.values() : [p]) if (q) spiel.senden(q.id, { t: 'buzz', ms }); },
      film(id, dann) { S.film = { id, i: 0, dann }; S.gezeigt = null; },
      szene(id, alle = true) {
        for (const q of alle || !p ? spiel.spieler.values() : [p]) { q.szene = id; q.nah = null; }
        S.tvSzene = id; spiel.szenenLicht();
      },
      oeffne(id) { if (p) { p.nah = id; spiel.senden(p.id, { t: 'oeffne', nah: id }); } },
      schliesse(alle = false) {
        for (const q of alle ? spiel.spieler.values() : [p]) if (q) { q.nah = null; spiel.senden(q.id, { t: 'oeffne', nah: null }); }
        S.gezeigt = null;
      },
      licht: (m) => spiel.licht({ aktion: 'farbe', ...m }),
      blitz: (rgb) => spiel.licht({ aktion: 'blitz', rgb }),
      // Zeit, Hinweise, Fehler aller gespielten Räume (für die Schlusswertung)
      wertung: () => spiel.folge.filter((x) => S.raeume[x]).map((x) => ({ ...spiel.wertung(x), falsch: S.raeume[x].falsch })),
      abschluss(info = {}) { spiel.abschliessen(info); },
    };
  }
  beweisInfo(id) {
    for (const def of Object.values(this.raeume)) if (def.beweise?.[id]) return def.beweise[id];
    return this.fall?.beweise?.[id] || { titel: id, text: '' };
  }

  abschliessen(info) {
    const S = this.S, i = this.folge.indexOf(S.raum);
    const naechster = i >= 0 ? this.folge[i + 1] : null;
    S.phase = 'abschluss'; S.gezeigt = null; S.film = null;
    for (const p of this.spieler.values()) p.nah = null;
    S.abschluss = { ...info, ...this.wertung(S.raum), naechster: naechster && this.verfuegbar(naechster) ? naechster : null, letzter: !naechster };
    if (!naechster) S.abschluss.gesamt = this.folge.filter((r) => S.raeume[r]).map((r) => ({ titel: this.raeume[r].titel, ...this.wertung(r) }));
    this.ereignis('abschluss', {});
  }
  wertung(id) {
    const r = this.S.raeume[id], def = this.raeume[id];
    const summe = r.zeit + r.strafe, soll = (def.dauer || 22) * 60;
    const tipps = Object.values(r.tipps).reduce((a, b) => a + b, 0);
    const sterne = summe <= soll * 1.1 ? 5 : summe <= soll * 1.5 ? 4 : summe <= soll * 2 ? 3 : summe <= soll * 2.6 ? 2 : 1;
    return { raum: id, zeit: r.zeit, strafe: r.strafe, tipps, sterne };
  }

  // ---- Nachrichten der Handys ----------------------------------------
  // Rückgabe: true, wenn sich der Stand geändert hat
  nachricht(id, m) {
    const p = this.spieler.get(id), S = this.S;
    if (!p) return false;
    const spielt = S.phase === 'spiel' && !S.pause;
    switch (m.a) {
      case 'fall': return S.phase === 'lobby' && this.waehleFall(m.fall);
      case 'figur':
        if (S.phase !== 'lobby' || !S.fall || ![0, 1, 2, 3].includes(m.figur) || [...this.spieler.values()].some((q) => q !== p && q.figur === m.figur)) return false;
        p.figur = m.figur; return true;
      case 'start': return S.phase === 'lobby' && this.starten(m.raum);
      case 'weiter':
        if (S.phase !== 'abschluss') return false;
        if (S.abschluss.naechster) this.raumBeginnen(S.abschluss.naechster, false); else this.lobby(true);
        return true;
      case 'lobby': this.lobby(S.phase === 'abschluss' && !S.abschluss.naechster); return true;
      case 'fortsetzen': return S.phase === 'lobby' && this.fortsetzen(this.staende[S.fall]);
      case 'raus': if (S.phase !== 'lobby') return false; this.spieler.delete(id); return true;
      case 'szene': {
        const sz = spielt && this.def.szenen[m.szene];
        if (!sz || (sz.offen && !sz.offen(this.r.z, this.ctx(p)))) return false;
        p.szene = m.szene; p.nah = null; S.tvSzene = m.szene; this.szenenLicht();
        return true;
      }
      case 'pause': if (S.phase === 'spiel') S.pause = !!m.an; return true;
      case 'film': if (S.film && !S.pause) this.filmWeiter(m.i, p); return true;
      case 'nah': {
        if (!spielt) return false;
        p.nah = m.nah && this.def.nahansichten[m.nah] ? m.nah : null;
        if (!p.nah && S.gezeigt?.von === id) S.gezeigt = null;
        if (m.stelle && !this.r.gesehen.includes(m.stelle)) this.r.gesehen.push(m.stelle);
        if (m.stelle) { S.tvSzene = p.szene; this.ereignis('blick', { id, stelle: m.stelle }); }
        return true;
      }
      case 'tipp': this.ereignis('tipp', { id, x: m.x, y: m.y, szene: p.szene }); return false;
      case 'zeigen':
        if (!spielt || (m.an && (!p.nah || this.def.nahansichten[p.nah].privat))) return false;
        S.gezeigt = m.an ? { nah: p.nah, von: id, lokal: m.lokal || {} } : null;
        return true;
      case 'hand': p.hand = this.r?.inventar.includes(m.was) ? m.was : null; return true; // nicht „id“: das überschreibt der Server mit der Handy-Nummer
      case 'umsehen':
        if (!spielt || this.jetzt() < (S.umsehen || 0)) return false;
        S.umsehen = this.jetzt() + 30000; S.tvSzene = p.szene;
        this.ereignis('umsehen', { szene: p.szene });
        return true;
      case 'hinweis': return spielt && this.hinweis(m.raetsel, m.stufe, p);
      case 'tu': {
        let erg;
        const fn = spielt && !S.film && this.def.aktionen?.[m.name];
        if (fn) {
          try { erg = fn(this.ctx(p), m.daten || {}); } catch (e) { console.error('Aktion', m.name, e); }
          if (S.phase === 'spiel') S.tvSzene = p.szene;
        }
        this.senden(id, { t: 'antwort', n: m.n, erg: erg === undefined ? null : erg });
        return true;
      }
    }
    return false;
  }
  offeneRaetsel() {
    if (!this.def || !this.r) return [];
    return this.def.raetsel.filter((x) => !this.r.geloest.includes(x.id) && (!x.offen || x.offen(this.r.z, this.r)));
  }
  hinweis(id, stufe, p) {
    const x = this.offeneRaetsel().find((q) => q.id === id), alt = this.r.tipps[id] || 0;
    if (!x || stufe !== alt + 1 || stufe > 3) return false;
    this.r.tipps[id] = stufe;
    this.r.strafe += TIPP_STRAFE[stufe - 1];
    this.ereignis('hinweis', { name: x.name, stufe, von: p.id });
    return true;
  }
  lobby(fertig) {
    this.staende[this.S.fall] = fertig ? null : this.sichern();
    this.neuerStand(this.S.fall);
    for (const p of [...this.spieler.values()]) if (!p.online) this.spieler.delete(p.id); else p.nah = null;
  }

  // ---- Speichern ------------------------------------------------------
  sichern() { return this.S.phase === 'lobby' ? this.staende[this.S.fall] || null : kopie(this.S); }
  fortsetzen(stand) {
    if (!stand || stand.v !== 1 || !this.faelle[stand.fall]?.module[stand.raum]) return false;
    this.S = kopie(stand);
    this.figurenVerteilen();
    // Neue Felder aus einem Update ergänzen, damit alte Spielstände weiterlaufen
    if (this.def.start) this.r.z = { ...this.def.start(), ...this.r.z };
    Object.assign(this.S, { gezeigt: null, pause: false, umsehen: 0 });
    if (!this.def.szenen[this.S.tvSzene]) this.S.tvSzene = Object.keys(this.def.szenen)[0];
    for (const p of this.spieler.values()) { p.szene = this.S.tvSzene; p.nah = null; p.hand = null; }
    this.szenenLicht();
    return true;
  }

  // ---- Sicht eines Handys ------------------------------------------------
  sicht(id) {
    const S = this.S, p = this.spieler.get(id), akt = this.aktive();
    const s = {
      t: 'zustand', fall: S.fall, phase: S.phase, pause: S.pause, jetzt: this.jetzt(),
      ich: p ? { id: p.id, name: p.name, figur: p.figur, platz: p.platz, hand: p.hand, szene: p.szene } : null,
      spieler: [...this.spieler.values()].map(({ id, name, figur, online, nah }) => ({ id, name, figur, online, nah })),
      anzahl: Math.max(1, akt.length), nummer: Math.max(0, akt.findIndex((q) => q.id === id)),
    };
    if (S.phase === 'lobby' && !S.fall) return s;
    if (S.phase === 'lobby') {
      s.kapitel = this.folge.map((r, i) => ({ id: r, nr: i + 1, titel: this.raeume[r]?.titel || 'Folgt in Kürze', da: this.verfuegbar(r) }));
      const g = this.staende[S.fall];
      s.stand = g && this.verfuegbar(g.raum) ? { titel: this.raeume[g.raum].titel, zeit: g.raeume[g.raum].zeit } : null;
      return s;
    }
    const r = this.r;
    Object.assign(s, {
      raum: S.raum, z: r.z, inventar: r.inventar, geloest: r.geloest, gesehen: r.gesehen, beweise: S.beweise, zeit: r.zeit, strafe: r.strafe,
      gezeigt: S.gezeigt, film: S.film && { ...S.film, karten: this.filmKarten() }, umsehen: S.umsehen || 0, abschluss: S.abschluss,
      raetsel: this.offeneRaetsel().map((x) => ({ id: x.id, name: x.name, stufe: r.tipps[x.id] || 0, texte: x.hinweise.slice(0, r.tipps[x.id] || 0) })),
      fortschritt: [r.geloest.length, this.def.raetsel.length],
    });
    return s;
  }
}
