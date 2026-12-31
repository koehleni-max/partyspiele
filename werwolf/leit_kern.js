/* WW.LEIT: Spielstand und Führung für das Spielleiter-Pult am Handy. Reine Logik, kein DOM, läuft auch in node.
   tun() verändert nie den übergebenen Stand. Bewirkt eine Aktion nichts, kommt DASSELBE Objekt zurück (neu === alt).
   Alles Geheime bleibt hier: Zum Fernseher geht nur, was befehle() und fuerFernseher() liefern.
   Referenz mit Beispielen: scratchpad/werwolf/leitung/KERN.md */
(function () {
  "use strict";
  const G = typeof window !== "undefined" ? window : globalThis;
  const WW = (G.WW = G.WW || {});

  const VORGABE = {
    aufdecken: "fragen",      // fragen = nach jedem Tod anbieten | verdeckt = erst am Ende
    hauptmann: false,         // auch an, wenn die Hauptmann-Karte im Spiel liegt
    erstnacht: "voll",        // voll | kennenlernen = in Nacht 1 lernen sich die Wölfe nur kennen
    falle: true,              // Führung schlägt etwa einmal je Nacht die Falle vor
    fallen: 15,               // so viele Fallen kennt der Fernseher
    rundgang: true,           // Scheinbesuche vorschlagen
    ansagen: false,           // gerufene Rolle am Fernseher nennen
    uhr: 300,                 // Sekunden für das erste Gespräch, danach kürzer; 0 = ohne Uhr
    verteilen: "karten",      // karten = echte Karten austeilen | handy = Handy verteilt
    berufe: false,            // Gebäude und Berufe (Die Gemeinde)
    schicksal: "geschichte"   // Schicksalswürfel: geschichte = nur bei Geschichten | true = immer | false = nie
  };

  /* ---------- Kleinkram ---------- */
  const kopie = (o) => JSON.parse(JSON.stringify(o));
  const person = (z, id) => z.leute.find((p) => p.id === id) || null;
  const lebende = (z) => z.leute.filter((p) => p.lebt);
  const ids = (l) => l.map((p) => p.id);
  const kurz = (l) => l.map((p) => ({ id: p.id, name: p.name }));
  const liste = (x) => (x == null ? [] : Array.isArray(x) ? x.slice() : [x]);
  const einmalig = (l) => l.filter((x, i) => l.indexOf(x) === i);
  const und = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " und " + l[l.length - 1]);

  function karte(rolle) {
    if (rolle == null) return null;
    const alle = WW.KARTEN || [];
    const k = Array.isArray(alle) ? alle.find((x) => x.id === rolle) : alle[rolle];
    return k || (WW.ROLLEN && WW.ROLLEN[rolle]) || { id: rolle, name: String(rolle), ein: String(rolle), team: "dorf", bild: null, wach: null };
  }
  // geschichte.js kleidet Texte und Befehle ein. Fehlt die Datei oder läuft keine Geschichte, bleibt alles Wort für Wort klassisch.
  // Ein Fehler in einer Geschichte darf das Spiel nie anhalten: Dann geht es an dieser Stelle klassisch weiter.
  const huelle = {};
  function GE() {
    const k = (WW.GESCHICHTE || {}).kern;
    if (!k) return null;
    if (huelle.von !== k) {
      huelle.von = k; huelle.ge = {};
      const sonst = { kleide: (z, s) => s, stand: (z, o) => o, oeffne: (z, o) => o, befehle: (alt, neu, a, l) => l, extra: () => null, pflege: () => null };
      Object.keys(k).forEach((n) => { huelle.ge[n] = function (...w) { try { return k[n](...w); } catch (e) { if (typeof console !== "undefined") console.warn("Geschichte (" + n + "): " + e.message); return sonst[n] ? sonst[n](...w) : false; } }; });
    }
    return huelle.ge;
  }
  const erzaehlt = (z) => !!(z && z.geschichte && GE());
  const KENN = { weisser: "weisserwolf", depp: "dorfnarr", floete: "floetenspieler", baer: "baerenfuehrer" };
  const ist = (rolle, was) => rolle != null && rolle === (KENN[was] || was);
  const mitRolle = (z, was) => z.leute.filter((p) => ist(p.rolle, was));
  function istWolf(p) {
    return !!p && ((p.marken && p.marken.wolf) || (p.rolle != null && (karte(p.rolle).team === "wolf" || karte(p.rolle).wachtMit === "wolf"))) === true;
  }
  const schiesst = (p) => p.rolle != null && (ist(p.rolle, "jaeger") || karte(p.rolle).tod === "jaeger");

  // Zufall ohne Zustand: gleiche Saat und gleicher Anlass ergeben immer dasselbe (Neuzeichnen, Laden, Rückgängig).
  function wuerfel(z, anlass) {
    const t = z.saat + "|" + z.partie + "|" + anlass;
    let h = 2166136261;
    for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
    return function () {
      h = (h + 0x6d2b79f5) >>> 0;
      let x = Math.imul(h ^ (h >>> 15), h | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  function mische(l, w) {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(w() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------- Anlegen ---------- */
  const neuePerson = (id, name) => ({ id, name, rolle: null, lebt: true, aufgedeckt: false, gezeigt: null, marken: {}, tod: null, beruf: null });
  function freieId(z) { let i = z.leute.length + 1; while (person(z, "p" + i)) i++; return "p" + i; }
  function setzeLeute(z, neue) {
    const alt = z.leute;
    z.leute = [];
    const vergeben = new Set(neue.map((e) => e && e.id).filter(Boolean));
    neue.forEach((e) => {
      const name = String((e && e.name) != null ? e.name : e || "").trim();
      if (!name) return;
      let id = e && e.id;
      if (!id || person(z, id)) { let i = 1; while (vergeben.has("p" + i) || person(z, "p" + i) || alt.some((p) => p.id === "p" + i)) i++; id = "p" + i; }
      const da = alt.find((p) => p.id === id);
      z.leute.push(da ? Object.assign(da, { name }) : neuePerson(id, name));
    });
  }
  function leeren(z) {
    Object.assign(z, {
      phase: "einrichten", nacht: 0, tag: 0, taten: {}, erledigt: [], dran: null, offen: [], getan: {}, hand: [],
      morgenOffen: false, traenke: { heil: true, gift: true }, letzterSchutz: [], falle: null, fallenWeg: [], weiter: null, sieger: null, verbraucht: {}, hinweise: [], verlauf: []
    });
    z.leute = z.leute.map((p) => neuePerson(p.id, p.name));
    z.geschichte = null; z.schicksal = [];
  }
  function neu(opt) {
    opt = opt || {};
    const z = { fassung: 1, saat: Math.floor((opt.zufall || Math.random)() * 4294967296), partie: 1, leute: [], karten: null, optionen: Object.assign({}, VORGABE, opt.optionen) };
    leeren(z);
    const frueher = GE() && WW.GESCHICHTE.erinnern();      // was heute Abend auf diesem Handy schon erzählt wurde
    if (frueher) z.abend = frueher;
    setzeLeute(z, opt.leute || opt.namen || []);
    if (opt.karten) z.karten = putze(opt.karten);
    return z;
  }
  function putze(k) {
    const r = {};
    Object.keys(k || {}).forEach((id) => { const n = Math.floor(Number(k[id]) || 0); if (n > 0) r[id] = n; });
    return r;
  }
  const kartenzahl = (k) => Object.keys(k || {}).reduce((s, id) => s + (ist(id, "hauptmann") ? 0 : k[id]), 0);
  // Karten, die laut Liste im Spiel sind, aber noch bei niemandem eingetragen wurden. {wolf:1, dorf:2}
  function rest(z) {
    const r = {};
    Object.keys(z.karten || {}).forEach((id) => {
      if (ist(id, "hauptmann")) return;
      const n = z.karten[id] - z.leute.filter((p) => (p.karte0 || p.rolle) === id).length;
      if (n > 0) r[id] = n;
    });
    return r;
  }
  function pruefung(z) {
    const h = [], n = z.leute.length, k = kartenzahl(z.karten);
    if (z.karten && WW.kartenPruefen) WW.kartenPruefen(z.karten, n).forEach((x) => { if (x.ernst) h.push(x.text); });
    else if (z.karten && k !== n) h.push(k < n ? "Es fehlen Karten." : "Es sind Karten zu viel.");
    const ohne = z.leute.filter((p) => !p.rolle);
    if (ohne.length && ohne.length < n) h.push("Noch ohne Rolle: " + und(ohne.map((p) => p.name)) + ".");
    const zaehl = {};
    z.leute.forEach((p) => { if (p.rolle) zaehl[p.rolle] = (zaehl[p.rolle] || 0) + 1; });
    if (z.karten) Object.keys(zaehl).forEach((r) => { if (zaehl[r] > (z.karten[r] || 0)) h.push(karte(r).name + ": " + zaehl[r] + " eingetragen, aber " + (z.karten[r] || 0) + " im Spiel."); });
    if (!ohne.length && n && !z.leute.some(istWolf)) h.push("Niemand ist Werwolf.");
    if (!ohne.length && n && z.leute.every(istWolf)) h.push("Alle sind Werwölfe.");
    return h;
  }

  const vorschlag = (n) => (WW.kartenVorschlag || WW.vorschlag || (() => null))(n, "einsteiger");

  /* ---------- Wer wacht wann ---------- */
  // Aufrufe ohne eigene Karte: Verliebte (nach Amor), Verzauberte (nach dem Flötenspieler).
  const RUFE = {
    verliebte: { id: "verliebte", name: "Die Verliebten", nur: "amor", nacht: "erste", folge: 22, ruf: "Verliebte, öffnet die Augen und findet euch.", zu: "Verliebte, schließt die Augen und schlaft ein.", tun: "nurwach" },
    verzauberte: { id: "verzauberte", name: "Die Verzauberten", nur: "floetenspieler", nacht: "jede", folge: 82, ruf: "Alle Verzauberten, öffnet die Augen und erkennt euch.", zu: "Verzauberte, schließt die Augen und schlaft ein.", tun: "nurwach" }
  };
  const zusatz = (rolle) => (RUFE[rolle] ? Object.assign({}, RUFE[rolle], (WW.ZUSATZRUFE || {})[rolle]) : null);
  function kart(rolle) {
    const z = zusatz(rolle);
    return z ? { id: rolle, name: z.name, team: "dorf", hinweis: z.hinweis || null, wach: Object.assign({}, z, { ruf: (z.vorher ? z.vorher + " " : "") + z.ruf }) } : karte(rolle);
  }
  const tatVon = (rolle) => { const w = kart(rolle).wach; return !w ? null : rolle === "urwolf" || rolle === "wolfshund" ? "janein" : w.tun || "nurwach"; };
  function rollenImSpiel(z) {
    const s = new Set(Object.keys(z.karten || {}));
    z.leute.forEach((p) => { if (p.rolle) s.add(p.rolle); });
    // Mit einem verwandelten Wolf jagt das Rudel auch dann, wenn keine Wolfskarte im Spiel ist.
    if (z.leute.some(istWolf)) s.add("wolf");
    Object.keys(RUFE).forEach((r) => { if (s.has(zusatz(r).nur)) s.add(r); });
    return [...s].filter((r) => !ist(r, "hauptmann"));
  }
  function gerufene(z, rolle) {
    if (rolle === "verliebte") return lebende(z).filter((p) => p.marken.verliebt);
    if (rolle === "verzauberte") return lebende(z).filter((p) => p.marken.verzaubert);
    if (rolle === "wolf") return lebende(z).filter(istWolf);
    // Der Dieb hat schon getauscht, sitzt aber noch mit offenen Augen da
    if (rolle === "dieb" && z.nacht <= 1) return lebende(z).filter((p) => p.rolle === rolle || p.karte0 === rolle);
    return lebende(z).filter((p) => p.rolle === rolle);
  }
  function faellig(z, rolle) {
    const w = kart(rolle).wach;
    if (!w) return false;
    const n = Math.max(1, z.nacht);
    if (w.nacht === "erste" && n !== 1) return false;
    if (w.nacht === "ab2" && n < 2) return false;
    if (w.nacht === "jedezweite" && n % 2 === 1) return false;
    if (rolle === "wolf") return true;
    if (RUFE[rolle]) return faellig(z, zusatz(rolle).nur);
    // Zum Schein gerufen wird nur, solange die Runde nicht ohnehin weiß, dass niemand mehr aufwacht.
    const halter = z.leute.filter((p) => p.rolle === rolle);
    return !(halter.length && halter.length >= ((z.karten || {})[rolle] || 0) && halter.every((p) => !p.lebt && p.aufgedeckt));
  }
  function nachtliste(z) {
    let l = rollenImSpiel(z).filter((r) => faellig(z, r)).map((r) => ({ rolle: r, folge: Number(kart(r).wach.folge) || 0 }));
    l.sort((a, b) => a.folge - b.folge || (a.rolle < b.rolle ? -1 : 1));
    // Wer von Hand gerufen wurde, gehört heute dazu, auch außer der Reihe.
    einmalig((z.dran ? [z.dran] : []).concat(z.erledigt)).forEach((r) => { if (!l.some((e) => e.rolle === r)) l.push({ rolle: r, folge: 999 }); });
    const offeneKarten = rest(z), ohneRolle = lebende(z).some((p) => !p.rolle);
    return l.map((e) => {
      const wer = ids(gerufene(z, e.rolle)), k = kart(e.rolle);
      const unbekannt = ohneRolle && !!offeneKarten[e.rolle] && (e.rolle === "wolf" || !wer.length);
      return { rolle: e.rolle, name: e.rolle === "wolf" ? k.mehrzahl || k.name : k.name, wer, dran: z.dran === e.rolle, erledigt: z.erledigt.includes(e.rolle), schein: !wer.length && !unbekannt, unbekannt };
    });
  }

  function waehlbar(z, rolle) {
    const alle = lebende(z), wer = ids(gerufene(z, rolle)), tat = tatVon(rolle), ziel = (kart(rolle).wach || {}).ziel;
    const ausser = (l) => ids(alle).filter((id) => !l.includes(id));
    if (tat === "sehen" || tat === "vorbild") return ausser(wer);
    if (tat === "schuetzen") return ausser(z.letzterSchutz);
    if (tat === "verzaubern") return ausser(wer).filter((id) => !person(z, id).marken.verzaubert || zielVon(z, rolle).includes(id));
    if (tat === "heilen_gift") return z.traenke.gift ? ausser(wer.concat(wolfsopfer(z))) : [];
    if (tat === "opfer") {
      if (ziel === "wolf") return ids(alle.filter((p) => istWolf(p) && !wer.includes(p.id)));
      const woelfe = alle.filter(istWolf);
      // Nur der letzte Wolf darf seinen Schatz nicht wählen. Sonst verriete die gesperrte Zeile den anderen Wölfen das Paar.
      const schatz = woelfe.length === 1 && woelfe[0].marken.verliebt;
      return ids(alle.filter((p) => !istWolf(p) && !(schatz && p.marken.verliebt) && !(rolle !== "wolf" && wolfsopfer(z).includes(p.id))));
    }
    return ziel === "andere" ? ausser(wer) : ids(alle);
  }
  const zielVon = (z, rolle) => (z.taten[rolle] && z.taten[rolle].ziele) || [];
  const wolfsopfer = (z) => zielVon(z, "wolf").filter((id) => { const p = person(z, id); return p && p.lebt; });

  const angesteckt = (z, id) => !!(z.taten.urwolf && z.taten.urwolf.ansteckung === id);
  const ZAHL = { verlieben: 2, verzaubern: 2 };
  // Was das Pult zum Weitergeben öffnet: art und daten passen genau zu WW.UEBERGABE.zeigen(art, daten).
  function oeffnen(z, rolle) {
    const e = nachtliste(z).find((x) => x.rolle === rolle) || { rolle, wer: ids(gerufene(z, rolle)), schein: !gerufene(z, rolle).length };
    const k = kart(rolle), tat = tatVon(rolle);
    if (rolle === "verliebte") {
      const paar = kurz(gerufene(z, rolle));
      return paar.length === 2 ? { art: "verliebte", rolle, daten: { paar } } : null;
    }
    if (e.unbekannt) {
      const frei = lebende(z).filter((p) => !p.rolle), n = Math.min(frei.length, rest(z)[rolle] || 1);
      return { art: "eintragen", rolle, daten: { leute: kurz(frei), titel: "Wer ist " + (n > 1 ? "aufgewacht" : k.name) + "?", satz: "Nur für dich: Tippe an, wer gerade aufwacht.", zahl: n, min: 1, keiner: "Niemand", frage: "", ja: "Eintragen" } };
    }
    if (e.schein || !tat || tat === "nurwach") return null;
    // Der große böse Wolf jagt nur allein weiter, solange noch kein Werwolf tot ist.
    if (rolle === "boeserwolf" && z.leute.some((p) => !p.lebt && istWolf(p))) return null;
    if (rolle === "wolfshund") return { art: "janein", rolle, daten: { titel: k.name, satz: "Gehörst du ab heute zu den Werwölfen?", ja: "Zum Rudel", nein: "Zum Dorf" } };
    if (rolle === "urwolf") {
      const o = wolfsopfer(z)[0];
      return !o || z.verbraucht.urwolf ? null : { art: "janein", rolle, daten: { titel: k.name, satz: person(z, o).name + " verwandeln statt töten? Das geht nur einmal im Spiel.", ja: "Verwandeln", nein: "Nein" } };
    }
    if (rolle === "wolf" && z.nacht <= 1 && z.optionen.erstnacht === "kennenlernen") return null;
    const darf = waehlbar(z, rolle);
    const daten = { leute: kurz(z.leute.filter((p) => darf.includes(p.id))) };
    if (tat === "heilen_gift") {
      const opfer = wolfsopfer(z).filter((id) => !angesteckt(z, id))[0];
      const gerufen = z.erledigt.includes("wolf") || z.taten.wolf;
      if (gerufen) daten.opfer = opfer ? kurz([person(z, opfer)])[0] : null;
      else daten.leute = kurz(lebende(z));
      Object.assign(daten, { ich: e.wer[0], heilen: z.traenke.heil, gift: z.traenke.gift });
      // Zum Ändern und wenn das Opfer gewechselt hat: Was sie schon gewählt hat, steht wieder da
      const h = z.taten[rolle] || {}, vergiftet = h.gift && person(z, h.gift);
      if (vergiftet && vergiftet.lebt && vergiftet.id !== opfer) daten.vergiftet = kurz([vergiftet])[0];
      if (h.heilen && h.heilen === opfer) daten.gerettet = true;
      return { art: "hexe", rolle, daten };
    }
    if (tat === "tauschen") {
      const r = rest(z), mitte = [];
      Object.keys(r).forEach((id) => { for (let i = 0; i < r[id]; i++) mitte.push(id); });
      if (!mitte.length || mitte.length > 3) return null;
      return { art: "kartenwahl", rolle, mitte, daten: { karten: mitte.map((id) => { const c = karte(id); return { name: c.name, bild: c.bild, kurz: c.kurz }; }), titel: k.name, satz: "Diese Karten liegen in der Mitte. Möchtest du tauschen?", keiner: mitte.every((id) => karte(id).team === "wolf") ? null : "Meine Karte behalten" } };
    }
    if (tat === "schuetzen") {
      const p = z.letzterSchutz.map((id) => person(z, id)).filter((x) => x && x.lebt);
      daten.leute = kurz(z.leute.filter((x) => darf.includes(x.id) || p.includes(x)));
      Object.assign(daten, { gesperrt: ids(p), grund: "letzte Nacht schon" });
    }
    const n = Math.min(Number((k.wach || {}).zahl) || ZAHL[tat] || 1, daten.leute.length);
    if (!n) return null;
    if (n !== (ZAHL[tat] || 1)) daten.zahl = n;
    const name = { sehen: "seherin", schuetzen: "beschuetzer", verlieben: "amor" }[tat];
    if (name) { if (name !== rolle) daten.titel = k.name; return { art: name, rolle, daten }; }
    if (rolle === "wolf") return { art: "woelfe", rolle, daten };
    daten.titel = k.name;
    if (tat === "opfer" || tat === "markieren") daten.keiner = "Niemanden";
    if (tat === "opfer") Object.assign(daten, { zahl: 1, min: 1, satz: "Wen holst du heute Nacht?", keiner: "Niemanden", frage: "{name} holen?" });
    return { art: tat === "opfer" ? "waehlen" : tat, rolle, daten };
  }
  // Text, wenn eine lebende Rolle dieser Nacht ihre Wahl noch nicht getroffen hat, sonst null. Das Pult fragt damit nach, bevor ein Tipp ihren Zug wegwirft.
  const MEHRERE = ["wolf", "schwestern", "brueder", "verzauberte"];
  function ohneWahl(z, rolle) {
    if (z.phase !== "nacht" || !rolle) return null;
    const e = nachtliste(z).find((x) => x.rolle === rolle);
    if (!e || e.schein) return null;
    const k = kart(rolle), wer = rolle === "wolf" ? "Die Werwölfe" : RUFE[rolle] ? k.name : (k.artikel ? k.artikel[0].toUpperCase() + k.artikel.slice(1) + " " : "") + k.name;
    if (e.unbekannt) return z.getan["unbekannt-" + rolle] ? null : wer + (MEHRERE.includes(rolle) ? " sind" : " ist") + " noch nicht eingetragen.";
    if ((z.taten[rolle] && z.taten[rolle].fertig) || !oeffnen(z, rolle)) return null;
    return rolle === "verliebte" ? "Die Verliebten haben sich noch nicht gesehen." : wer + (MEHRERE.includes(rolle) ? " haben" : " hat") + " noch nicht gewählt.";
  }
  // Ergebnis der Übergabe -> Aktion für tun(). null = abgebrochen, der Schritt bleibt stehen.
  function ergebnis(z, oeffne, e) {
    if (!oeffne || !e) return null;
    const l = liste(e.ids), rolle = oeffne.rolle;
    switch (oeffne.art) {
      case "hexe": return { art: "wahl", rolle, heilen: e.heilen || null, gift: e.gift || null };
      case "janein": return { art: "wahl", rolle, ja: !!e.ja };
      case "verliebte": return { art: "wahl", rolle, ziele: [] };
      case "eintragen": return { art: "eintragen", rolle, ids: l };
      case "kartenwahl": return { art: "wahl", rolle, neueRolle: (oeffne.mitte || [])[e.nr] || null };
      case "jaeger": return { art: "jaeger", id: oeffne.person, ziel: l[0] || null };
      case "nachfolge": return { art: "nachfolge", id: oeffne.person, ziel: l[0] || null };
      case "hauptmann": return { art: "hauptmann", id: l[0] || null };
      case "urteil": return { art: "urteil", id: l[0] || null };
      case "tote": return { art: "tote", tote: l.map((id) => ({ id })) };
      case "sieger": return { art: "ende", sieger: e.team || null };
      case "geschichte": return { art: "geschichte", id: e.id || null };
      case "verteilen": return (e.offen || []).length ? null : { art: "erledigt", schritt: "zeigen" };
      default: return { art: "wahl", rolle, ziele: l };
    }
  }

  /* ---------- Scheinbesuche ---------- */
  // Gleich viele Stationen für jede Rolle dieser Nacht, auch für tote und fehlende. Ein Gang um den Tisch: Sitzfolge, gewürfelter Anfang, die echte Person irgendwo dazwischen.
  function rundgang(z, rolle) {
    const da = lebende(z);
    const wer = ids(gerufene(z, rolle));
    const gross = nachtliste(z).reduce((m, e) => Math.max(m, e.wer.length), wer.length);
    const n = Math.min(da.length, Math.max(gross + 2, 4, Math.min(7, Math.round(z.leute.length / 2))));
    const w = wuerfel(z, "rund|" + z.nacht + "|" + rolle);
    const falsche = mische(da.filter((p) => !wer.includes(p.id)), w).slice(0, n - wer.length);
    const runde = da.filter((p) => wer.includes(p.id) || falsche.includes(p)), ab = Math.floor(w() * runde.length);
    return runde.slice(ab).concat(runde.slice(0, ab)).map((p) => ({ id: p.id, name: p.name, echt: wer.includes(p.id) }));
  }

  /* ---------- Morgen ---------- */
  const GRUND = { wolf: "Werwölfe", gift: "Gift der Hexe", liebe: "Liebeskummer", jaeger: "Schuss des Jägers", urteil: "Abstimmung", erwischt: "Erwischt", hand: "vom Spielleiter", rolle: "nächtlicher Angriff" };
  function morgen(z) {
    const tote = [], gerettet = [], hinweise = [];
    const lebt = (id) => { const p = person(z, id); return !!p && p.lebt; };
    const rein = (id, warum) => { if (lebt(id) && !tote.some((t) => t.id === id)) tote.push({ id, warum }); };
    const schutz = [];
    let hexe = {};
    Object.keys(z.taten).forEach((r) => {
      if (tatVon(r) === "schuetzen") schutz.push(...zielVon(z, r));
      if (tatVon(r) === "heilen_gift") hexe = z.taten[r];
    });
    const heil = z.traenke.heil ? liste(hexe.heilen) : [];
    Object.keys(z.taten).forEach((r) => {
      if (tatVon(r) !== "opfer") return;
      zielVon(z, r).forEach((id) => {
        const p = person(z, id);
        if (!lebt(id)) return;
        const durch = angesteckt(z, id) ? "vom Urwolf verwandelt" : schutz.includes(id) ? "Beschützer" : heil.includes(id) ? "Heiltrank" : (ist(p.rolle, "alter") || ist(p.rolle, "puppenspielerin")) && !p.marken.biss && !ist(r, "weisser") ? "zweites Leben" : null;
        if (durch) gerettet.push({ id, name: p.name, durch });
        else rein(id, ist(r, "weisser") ? "rolle" : "wolf");
      });
    });
    if (hexe.gift && z.traenke.gift) rein(hexe.gift, "gift");
    z.hand.forEach((t) => rein(t.id, t.warum || "hand"));
    // Liebeskummer schon im Vorschlag zeigen, damit die Liste am Handy vollständig ist.
    tote.slice().forEach((t) => { const s = schatz(z, person(z, t.id)); if (s) rein(s.id, "liebe"); });
    gerettet.forEach((g) => { if (ist(person(z, g.id).rolle, "puppenspielerin")) hinweise.push(karte("puppenspielerin").wann ? karte("puppenspielerin").wann.morgen : "Die Puppenspielerin darf ab jetzt nicht mehr sprechen."); });
    z.leute.filter((p) => p.lebt && p.marken.markiert && !tote.some((t) => t.id === p.id)).forEach((p) => hinweise.push("Der Brief des Raben hängt bei " + p.name + ": zwei Stimmen gegen diese Person. Laut ansagen."));
    ["mystikerin", "brandstifter"].forEach((r) => { if (z.erledigt.includes(r) && gerufene(z, r).length) hinweise.push(karte(r).wann.morgen); });
    lebende(z).filter((p) => ist(p.rolle, "baer") && !tote.some((t) => t.id === p.id)).forEach((p) => {
      const reihe = lebende(z).filter((q) => !tote.some((t) => t.id === q.id)), i = reihe.indexOf(p);
      const neben = [reihe[(i + 1) % reihe.length], reihe[(i - 1 + reihe.length) % reihe.length]].filter((q) => q !== p);
      hinweise.push(istWolf(p) || neben.some(istWolf) ? "§Brumm nach den Toten laut wie ein Bär: Neben " + p.name + " sitzt ein Werwolf (nach deiner Namensliste)." : "§Kein Bärenbrummen heute (nach deiner Namensliste).");
    });
    // Sitzreihenfolge: Die Reihenfolge der Bekanntgabe darf nichts über die Todesart verraten.
    const platz = (t) => z.leute.findIndex((p) => p.id === t.id);
    tote.sort((a, b) => platz(a) - platz(b));
    return { tote: tote.map((t) => ({ id: t.id, name: person(z, t.id).name, warum: t.warum, grund: GRUND[t.warum] || t.warum })), gerettet, hinweise };
  }
  const schatz = (z, p) => (p && p.marken.verliebt && z.leute.find((q) => q.id !== p.id && q.lebt && q.marken.verliebt)) || null;

  function schreibe(z, art, text, wer) { z.verlauf.push({ nacht: z.nacht, tag: z.tag, phase: z.phase, art, text, ids: wer || [] }); }

  // Tränke, Schutz und der erste Biss des Alten gelten ab jetzt. Danach ist die Nacht abgerechnet.
  function abrechnen(z) {
    const m = morgen(z);
    let schutz = [];
    Object.keys(z.taten).forEach((r) => {
      const t = z.taten[r];
      if (tatVon(r) === "schuetzen") schutz = zielVon(z, r);
      if (tatVon(r) === "heilen_gift") {
        if (liste(t.heilen).length) z.traenke.heil = false;
        if (t.gift) z.traenke.gift = false;
      }
    });
    z.letzterSchutz = schutz;
    m.gerettet.forEach((g) => { if (g.durch === "zweites Leben") person(z, g.id).marken.biss = true; schreibe(z, "gerettet", g.name + " überlebt (" + g.durch + ").", [g.id]); });
    if (z.taten.urwolf && z.taten.urwolf.ansteckung) z.verbraucht.urwolf = true;
    z.taten = {}; z.hand = []; z.morgenOffen = false;
    return m;
  }

  /* ---------- Sterben und Folgen ---------- */
  function sterben(z, id, warum) {
    const p = person(z, id);
    if (!p || !p.lebt) return false;
    p.lebt = false;
    p.tod = { nacht: z.nacht, tag: z.tag, warum: warum || "hand" };
    z.hand = z.hand.filter((t) => t.id !== id);
    schreibe(z, "tod", p.name + " stirbt (" + (GRUND[warum] || GRUND.hand) + ").", [id]);
    if (z.optionen.aufdecken !== "verdeckt" && !p.aufgedeckt) z.offen.push({ art: "aufdecken", id });
    if (schiesst(p)) z.offen.push({ art: "jaeger", id });
    if (p.marken.hauptmann) z.offen.push({ art: "nachfolge", id });
    z.leute.forEach((q) => {
      if (q.lebt && q.marken.vorbild === id && !q.marken.wolf) {
        q.marken.wolf = true;
        z.hinweise.push("§Vorbild tot: " + q.name + " gehört ab jetzt zu den Werwölfen und wacht nachts mit ihnen auf. Nichts sagen.");
      }
    });
    const w = p.rolle && !schiesst(p) && !ist(p.rolle, "engel") && karte(p.rolle).wann;
    const nur = { alter: ["urteil", "gift", "jaeger"], suendenbock: ["urteil"], ritter: ["wolf"], koloss: ["wolf"] }[p.rolle];
    if (w && w.tod && (!nur || nur.includes(warum))) z.hinweise.push(p.name + ": " + w.tod);
    const s = schatz(z, p);
    if (s) sterben(z, s.id, "liebe");
    return true;
  }
  function gueltig(z, o) {
    const p = person(z, o.id);
    if (!p) return false;
    if (o.art === "aufdecken") return !p.aufgedeckt && (!p.lebt || !!p.marken.stimmlos);
    if (p.lebt) return false;
    if (o.art === "nachfolge") return !!p.marken.hauptmann && lebende(z).length > 0;
    if (o.art === "jaeger" && p.rolle && !schiesst(p)) return false;             // war falsch eingetragen
    return lebende(z).length > 0;
  }
  const RANG = { aufdecken: 0, jaeger: 0, nachfolge: 1 };
  function putzeOffen(z) {
    z.offen = z.offen.filter((o) => gueltig(z, o));
    z.offen.forEach((o, i) => { o.i = i; });
    z.offen.sort((a, b) => RANG[a.art] - RANG[b.art] || a.i - b.i);
    z.offen.forEach((o) => { delete o.i; });
  }

  /* ---------- Sieg ---------- */
  const SIEG = { dorf: "Das Dorf hat gewonnen", wolf: "Die Werwölfe haben gewonnen", liebe: "Die Liebe hat gewonnen", niemand: "Niemand hat gewonnen" };
  function sieger(z) {
    if (z.phase === "einrichten" || !z.leute.length) return null;
    const da = lebende(z);
    const paar = z.leute.filter((p) => p.marken.verliebt);
    const gemischt = paar.length === 2 && istWolf(paar[0]) !== istWolf(paar[1]);
    const erg = (team, wer, frage, text) => ({ team, wer: ids(wer), text: text || SIEG[team], frage: !!frage });
    const lager = (wolf) => z.leute.filter((p) => p.rolle && istWolf(p) === wolf && !ist(p.rolle, "weisser") && (wolf || ist(p.rolle, "engel") || karte(p.rolle).team !== "allein") && !(gemischt && p.marken.verliebt));
    const allein = (p, frage) => erg("allein", [p], frage, p.name + " hat allein gewonnen");
    if (!da.length) return erg("niemand", []);
    if (da.some((p) => !p.rolle)) return null;
    const floete = da.find((p) => ist(p.rolle, "floete"));
    if (floete && da.length > 1 && da.every((p) => p === floete || p.marken.verzaubert)) return allein(floete);
    const engel = z.leute.find((p) => ist(p.rolle, "engel") && p.tod && !p.lebt && (p.tod.nacht === 0 || (p.tod.nacht === 1 && p.tod.warum !== "urteil")));
    if (engel && z.nacht <= 1) return allein(engel, true);
    if (gemischt && da.length === 2 && da.every((p) => p.marken.verliebt)) return erg("liebe", paar);
    const woelfe = da.filter(istWolf), weisser = da.find((p) => ist(p.rolle, "weisser")), d = da.length - woelfe.length;
    if (da.length === 1 && (weisser || (karte(da[0].rolle).team === "allein" && !ist(da[0].rolle, "engel"))) && !da[0].marken.wolf) return allein(da[0]);
    if (!woelfe.length) return erg("dorf", lager(false), !!floete);
    if (weisser) return null;
    if (!d) return erg("wolf", lager(true));
    if (gemischt && paar.every((p) => p.lebt)) return null;
    if (woelfe.length < d) return null;
    // Gleichzahl: nur melden, wenn das Dorf nicht mehr kippen kann.
    const kippt = da.some((p) => !istWolf(p) && (schiesst(p) || (ist(p.rolle, "hexe") && z.traenke.gift) || p.marken.hauptmann));
    return kippt ? null : erg("wolf", lager(true), true);
  }
  const marke = (z, s) => s.team + ":" + s.wer.join(",") + ":" + ids(lebende(z)).join(",");
  const hauptmannSpiel = (z) => !!z.optionen.hauptmann || Object.keys(z.karten || {}).some((r) => ist(r, "hauptmann"));

  /* ---------- Aktionen ---------- */
  function daemmern(z) {
    if (z.dran) schliesse(z);
    z.phase = "morgen"; z.morgenOffen = true; z.tag = z.nacht; z.getan = {};
  }
  function schliesse(z) {
    if (z.dran && !z.erledigt.includes(z.dran)) z.erledigt.push(z.dran);
    z.dran = null;
  }
  // Nimmt die dauerhaften Folgen einer früheren Wahl derselben Nacht zurück, damit immer nur die letzte zählt.
  function zuruecknehmen(z, rolle) {
    const t = z.taten[rolle];
    if (!t) return;
    (t.neu || []).forEach((n) => { const p = person(z, n.id); if (p) { if (n.alt == null) delete p.marken[n.marke]; else p.marken[n.marke] = n.alt; } });
    if (t.tausch) { const p = person(z, t.tausch.id); if (p) { p.rolle = t.tausch.alt; delete p.karte0; } }
    delete z.taten[rolle];
  }
  function merke(z, t, id, name, wert) {
    const p = person(z, id);
    t.neu.push({ id, marke: name, alt: p.marken[name] == null ? null : p.marken[name] });
    p.marken[name] = wert;
  }
  function wahl(z, a) {
    const rolle = a.rolle, tat = tatVon(rolle), wer = ids(gerufene(z, rolle));
    zuruecknehmen(z, rolle);
    if (rolle === "wolf") zuruecknehmen(z, "urwolf");   // neues Opfer: Der Urwolf muss neu entscheiden
    const lebt = (id) => { const p = person(z, id); return !!p && p.lebt; };
    const ziele = einmalig(liste(a.ziele)).filter(lebt);
    const t = { ziele, neu: [] };
    // Neues Opfer, nachdem die Hexe schon eines gesehen hat: Ihre Rettung gälte der falschen Person. Trank zurück, noch einmal fragen, das Gift bleibt.
    if (rolle === "wolf") Object.keys(z.taten).forEach((r) => {
      const h = z.taten[r];
      if (tatVon(r) !== "heilen_gift" || !h.wusste || h.opfer === (ziele[0] || null) || !(h.heilen || z.traenke.heil)) return;
      h.heilen = null;
      if (z.phase !== "nacht" || !gerufene(z, r).length) return;
      Object.assign(h, { fertig: false, nochmal: true });
      z.erledigt = z.erledigt.filter((x) => x !== r);
    });
    const namen = und(ziele.map((id) => person(z, id).name));
    if (tat === "heilen_gift") {
      const h = a.heilen === true ? wolfsopfer(z)[0] : a.heilen;
      t.heilen = z.traenke.heil && lebt(h) ? h : null;
      t.gift = z.traenke.gift && lebt(a.gift) ? a.gift : null;
      Object.assign(t, { ziele: [], opfer: wolfsopfer(z)[0] || null, wusste: z.erledigt.includes("wolf") || !!z.taten.wolf });
      if (t.heilen) schreibe(z, "wahl", kart(rolle).name + " rettet " + person(z, t.heilen).name + ".", [t.heilen]);
      if (t.gift) schreibe(z, "wahl", kart(rolle).name + " vergiftet " + person(z, t.gift).name + ".", [t.gift]);
    } else if (tat === "verlieben") {
      if (ziele.length === 2) {
        z.leute.forEach((p) => { if (p.marken.verliebt) { t.neu.push({ id: p.id, marke: "verliebt", alt: true }); delete p.marken.verliebt; } });
        ziele.forEach((id) => merke(z, t, id, "verliebt", true));
      } else t.ziele = [];
    } else if (tat === "janein") {
      t.ziele = [];
      if (a.ja && rolle === "wolfshund") { wer.forEach((id) => merke(z, t, id, "wolf", true)); schreibe(z, "wahl", "Der Wolfshund geht zum Rudel.", wer); }
      const o = rolle === "urwolf" && a.ja && !z.verbraucht.urwolf && wolfsopfer(z)[0];
      if (o) { t.ansteckung = o; merke(z, t, o, "wolf", true); schreibe(z, "wahl", "Der Urwolf verwandelt " + person(z, o).name + ".", [o]); }
    } else if (tat === "verzaubern") ziele.forEach((id) => merke(z, t, id, "verzaubert", true));
    else if (tat === "markieren") ziele.forEach((id) => merke(z, t, id, "markiert", rolle));
    else if (tat === "vorbild") { if (ziele[0]) wer.forEach((id) => merke(z, t, id, "vorbild", ziele[0])); }
    else if (tat === "tauschen" && a.neueRolle && wer[0]) {
      const p = person(z, wer[0]);
      t.tausch = { id: p.id, alt: p.rolle };
      p.karte0 = p.rolle; p.rolle = a.neueRolle;
      schreibe(z, "wahl", p.name + " tauscht und ist jetzt " + karte(p.rolle).name + ".", [p.id]);
    }
    z.taten[rolle] = t;
    if (z.dran !== rolle && !z.erledigt.includes(rolle)) z.erledigt.push(rolle);
    if (t.ziele.length) schreibe(z, "wahl", (rolle === "wolf" ? "Die Werwölfe wählen " : kart(rolle).name + " wählt ") + namen + ".", ziele);
    t.fertig = true;
  }

  // Liefert false, wenn nichts passiert ist.
  const AKTION = {
    leute(z, a) { setzeLeute(z, a.leute || a.namen || []); z.getan.namen = z.leute.length >= 3; putzeOffen(z); },
    person_neu(z, a) { const n = String(a.name || "").trim(); if (!n) return false; z.leute.push(neuePerson(a.id && !person(z, a.id) ? a.id : freieId(z), n)); },
    person_weg(z, a) { if (!person(z, a.id)) return false; z.leute = z.leute.filter((p) => p.id !== a.id); putzeOffen(z); },
    umbenennen(z, a) { const p = person(z, a.id), n = String(a.name || "").trim(); if (!p || !n || p.name === n) return false; p.name = n; },
    karten(z, a) { z.karten = a.karten ? putze(a.karten) : null; z.getan.karten = true; },
    rolle(z, a) {
      const p = person(z, a.id); if (!p || p.rolle === (a.rolle || null)) return false;
      const schoss = schiesst(p);
      p.rolle = a.rolle || null; delete p.karte0; delete p.marken.wolf;
      // Berichtigung bei einem Toten darf jeder sehen. Bei Lebenden zeigt der Fernseher weiter nur, was aufgedeckt wurde.
      if (p.aufgedeckt && !p.lebt && p.rolle) p.gezeigt = p.rolle;
      if (z.phase === "einrichten" && z.leute.every((x) => x.rolle)) z.getan.austeilen = true;
      // Erst beim Aufdecken gemerkt, dass es der Jäger war: Sein Schuss darf nicht verloren gehen.
      if (!p.lebt && p.tod && p.tod.nacht === z.nacht && p.tod.tag === z.tag && z.phase !== "ende" && schiesst(p) && !schoss && !z.offen.some((o) => o.art === "jaeger" && o.id === p.id)) z.offen.push({ art: "jaeger", id: p.id });
    },
    eintragen(z, a) {
      let n = 0;
      liste(a.ids).forEach((id) => { const p = person(z, id); if (p && p.rolle !== a.rolle) { p.rolle = a.rolle; n++; } });
      if (!n && !z.getan["unbekannt-" + a.rolle]) z.getan["unbekannt-" + a.rolle] = true;
    },
    beruf(z, a) { const p = person(z, a.id); if (!p) return false; p.beruf = a.beruf || null; },
    zufall(z) {
      const karten = [];
      const k = z.karten || (vorschlag(z.leute.length) ? putze(vorschlag(z.leute.length)) : { wolf: Math.max(1, Math.floor(z.leute.length / 4)) });
      if (!z.leute.length) return false;
      z.wurf = (z.wurf || 0) + 1;
      Object.keys(k).filter((r) => !ist(r, "hauptmann")).sort((x, y) => (y === "wolf") - (x === "wolf") || (x === "dorf") - (y === "dorf")).forEach((r) => { for (let i = 0; i < k[r]; i++) karten.push(r); });
      while (karten.length < z.leute.length) karten.push("dorf");
      const w = wuerfel(z, "austeilen" + z.wurf);
      let stapel = karten.length > z.leute.length ? mische(karten, w) : karten;
      // Bleiben Karten in der Mitte, muss trotzdem ein Wolf am Tisch sitzen.
      if (stapel.length > z.leute.length) { const i = stapel.findIndex((r) => karte(r).team === "wolf"); if (i >= z.leute.length) [stapel[0], stapel[i]] = [stapel[i], stapel[0]]; }
      stapel = mische(stapel.slice(0, z.leute.length), w);
      z.leute.forEach((p, i) => { p.rolle = stapel[i]; delete p.karte0; });
      z.getan.austeilen = true;
    },
    option(z, a) { if (z.optionen[a.name] === a.wert) return false; z.optionen[a.name] = a.wert; },
    geschichte(z, a) {
      if (!GE() || (a.id && z.phase !== "einrichten")) return false;
      const war = !!z.getan.geschichte;
      return GE().waehle(z, a.id || null) || !war;
    },
    wuerfeln(z, a) { return !!GE() && z.phase === "einrichten" && GE().wuerfeln(z, a.topf); },
    person(z, a) { return !!GE() && GE().person(z, a.p, a.id); },
    intro(z, a) { return erzaehlt(z) && z.phase === "einrichten" && GE().blaettern(z, a.nr); },
    schicksal(z) { return !!GE() && GE().schicksal(z); },
    erledigt(z, a) { if (z.getan[a.schritt]) return false; z.getan[a.schritt] = true; },

    // Ein anderes Handy übernimmt ein laufendes Spiel: Wer lebt, weiß der Fernseher, die Rollen stehen schon wieder da. Weiter geht es am Tag, mit abend:true vor der nächsten Nacht.
    einsteigen(z, a) {
      if (z.phase !== "einrichten" || !z.leute.length) return false;
      const n = Math.max(0, Math.floor(Number(a.nacht) || 0)), tot = liste(a.tote), auf = liste(a.aufgedeckt), paar = einmalig(liste(a.verliebt)).filter((id) => person(z, id));
      Object.assign(z, { phase: "tag", nacht: a.abend ? Math.max(0, n - 1) : n, taten: {}, erledigt: [], dran: null, offen: [], hand: [], hinweise: [], morgenOffen: false, traenke: { heil: a.heil !== false, gift: a.gift !== false } });
      z.tag = z.nacht;
      z.getan = a.abend ? { hauptmann: true, diskussion: true, abstimmen: true, urteil: true } : { hauptmann: true };
      z.leute.forEach((p) => {
        if (tot.includes(p.id)) { p.lebt = false; p.tod = { nacht: -1, tag: -1, warum: "hand" }; }
        if (auf.includes(p.id) && p.rolle) { p.aufgedeckt = true; p.gezeigt = p.rolle; }
        if (paar.length === 2 && paar.includes(p.id)) p.marken.verliebt = true;
      });
      const h = a.hauptmann && person(z, a.hauptmann);
      if (h) { h.marken.hauptmann = true; z.optionen.hauptmann = true; }
      schreibe(z, "einstieg", "Ein neues Handy leitet weiter.");
    },

    nacht(z) {
      if (z.phase === "nacht" || z.phase === "ende" || !z.leute.length) return false;
      let mit = [];
      // Nacht gerufen, bevor die Toten verkündet waren: Sie gehen nicht verloren, sondern stehen am nächsten Morgen in der Liste.
      if (z.morgenOffen) mit = abrechnen(z).tote.filter((t) => t.warum !== "liebe").map((t) => ({ id: t.id, warum: t.warum }));
      z.hand = mit; z.taten = {}; z.erledigt = []; z.dran = null; z.getan = {}; z.falle = null; z.hinweise = [];
      z.offen = z.offen.filter((o) => o.art !== "aufdecken");                       // kein Trommelwirbel mitten in der Nacht
      z.leute.forEach((p) => { delete p.marken.markiert; });
      z.nacht += 1; z.phase = "nacht";
    },
    dran(z, a) {
      if (z.phase !== "nacht" || !a.rolle || z.dran === a.rolle) return false;
      schliesse(z);
      z.dran = a.rolle;
      z.erledigt = z.erledigt.filter((r) => r !== a.rolle);
    },
    wahl(z, a) { if (!["nacht", "morgen"].includes(z.phase) || (z.phase === "morgen" && !z.morgenOffen) || !tatVon(a.rolle)) return false; wahl(z, a); },
    fertig(z) { if (!z.dran) return false; schliesse(z); },
    falle(z, a) {
      const nr = a.nr || naechsteFalle(z);
      z.falle = { nacht: z.nacht, nr }; z.fallenWeg = z.fallenWeg.filter((n) => n !== nr).concat(nr); z.getan.falle = true;
    },
    falle_frage(z) { if (!z.falle || z.getan.falle_frage) return false; z.getan.falle_frage = true; },
    daemmern(z) { if (z.phase !== "nacht") return false; daemmern(z); },
    tote(z, a) {
      if (z.phase === "nacht") daemmern(z);
      if (!z.morgenOffen) return false;
      const m = abrechnen(z);
      const l = a.tote ? a.tote.map((t) => (typeof t === "string" ? { id: t } : t)) : m.tote;
      const platz = (t) => z.leute.findIndex((p) => p.id === t.id);
      l.slice().sort((x, y) => platz(x) - platz(y)).forEach((t) => { const v = m.tote.find((x) => x.id === t.id); sterben(z, t.id, t.warum || (v ? v.warum : "hand")); });
    },
    tag(z) {
      if (z.phase === "tag" || z.phase === "ende" || !z.leute.length) return false;
      if (z.phase === "einrichten") z.getan = {};
      if (z.phase === "nacht") daemmern(z);
      z.phase = "tag";
    },
    diskussion(z) { if (z.phase === "nacht") daemmern(z); if (z.phase !== "morgen" && z.phase !== "tag") return false; z.phase = "tag"; z.getan.diskussion = true; },
    zaehlen(z) { z.getan.abstimmen = true; },
    urteil(z, a) {
      if (z.phase !== "tag" && z.phase !== "morgen") return false;
      const p = a.id ? person(z, a.id) : null;
      if (a.id && (!p || !p.lebt)) return false;
      z.phase = "tag"; z.getan.diskussion = z.getan.abstimmen = z.getan.urteil = true;
      if (!p) return schreibe(z, "urteil", "Das Dorf einigt sich nicht.");
      if (ist(p.rolle, "depp") && !p.marken.stimmlos) {
        p.marken.stimmlos = true; delete p.marken.hauptmann;
        z.offen.push({ art: "aufdecken", id: p.id });
        z.hinweise.push(p.name + " ist der Dorfnarr: Er lebt weiter, stimmt aber nie wieder mit ab.");
        return schreibe(z, "urteil", p.name + " wird verschont (Dorfnarr).", [p.id]);
      }
      sterben(z, p.id, "urteil");
    },
    hauptmann(z, a) {
      const p = a.id ? person(z, a.id) : null;
      z.leute.forEach((q) => { delete q.marken.hauptmann; });
      if (p) { p.marken.hauptmann = true; schreibe(z, "hauptmann", p.name + " ist Hauptmann.", [p.id]); }
      z.getan.hauptmann = true; putzeOffen(z);
    },
    jaeger(z, a) {
      const o = z.offen.find((x) => x.art === "jaeger" && (!a.id || x.id === a.id));
      if (!o && !a.ziel) return false;
      if (o) z.offen = z.offen.filter((x) => x !== o);
      if (a.ziel && person(z, a.ziel) && person(z, a.ziel).lebt) sterben(z, a.ziel, "jaeger");
      else if (!o) return false;
    },
    nachfolge(z, a) {
      z.offen = z.offen.filter((o) => o.art !== "nachfolge");
      z.leute.forEach((q) => { delete q.marken.hauptmann; });
      const p = a.ziel ? person(z, a.ziel) : null;
      if (p) { p.marken.hauptmann = true; schreibe(z, "hauptmann", p.name + " ist neuer Hauptmann.", [p.id]); }
    },

    tod(z, a) {
      const p = person(z, a.id);
      if (!p || !p.lebt || z.phase === "einrichten") return false;
      if ((z.phase === "nacht" || z.morgenOffen) && !a.sofort) {
        if (z.hand.some((t) => t.id === a.id)) return false;
        z.hand.push({ id: a.id, warum: a.warum || "hand" });
        return;
      }
      // Tagsüber von Hand nach der Abstimmung: Das war das Urteil.
      const urteil = z.phase === "tag" && z.getan.abstimmen && !z.getan.urteil && !a.warum;
      if (urteil) z.getan.urteil = true;
      sterben(z, a.id, urteil ? "urteil" : a.warum || "hand");
    },
    leben(z, a) {
      const p = person(z, a.id);
      if (!p) return false;
      if (p.lebt) { const n = z.hand.length; z.hand = z.hand.filter((t) => t.id !== a.id); return n !== z.hand.length; }
      p.lebt = true; p.tod = null; p.aufgedeckt = false; p.gezeigt = null; putzeOffen(z);
      schreibe(z, "leben", p.name + " lebt wieder.", [p.id]);
    },
    aufdecken(z, a) { const p = person(z, a.id); if (!p || !p.rolle || (p.aufgedeckt && p.gezeigt === p.rolle)) return false; p.aufgedeckt = true; p.gezeigt = p.rolle; },
    marke(z, a) { const p = person(z, a.id); if (!p) return false; if (a.an === false || a.an == null) delete p.marken[a.marke]; else p.marken[a.marke] = a.an; },
    erwischt(z, a) {
      const p = person(z, a.id); if (!p) return false;
      schreibe(z, "erwischt", p.name + " wurde beim Blinzeln erwischt.", [p.id]);
      if (a.strafe === "stimme") p.marken.ohneStimme = Math.max(1, z.nacht);
      if (a.strafe === "raus" && p.lebt && z.phase !== "einrichten") {
        // Nachts wie jeder Tod erst am Morgen: Sonst stünden Liebespaar oder Jägerkarte mitten in der Nacht am Fernseher.
        if (z.phase !== "nacht" && !z.morgenOffen) sterben(z, p.id, "erwischt");
        else if (!z.hand.some((t) => t.id === p.id)) z.hand.push({ id: p.id, warum: "erwischt" });
      }
    },

    ueberspringen(z, a) {
      const s = String(a.schritt || "");
      const rolle = s.replace(/^(ruf|tat|zu)-/, "");
      if (rolle !== s) {
        if (z.phase !== "nacht") return false;
        if (z.dran) schliesse(z);
        if (!z.erledigt.includes(rolle)) z.erledigt.push(rolle);
      } else if (s === "tote") { if (!z.morgenOffen) return false; abrechnen(z); }
      else if (s === "sieg" || s === "sieg_offen") return AKTION.weiter(z);
      else if (/^(aufdecken|jaeger|nachfolge)-/.test(s)) {
        const n = z.offen.length;
        z.offen = z.offen.filter((o) => o.art + "-" + o.id !== s);
        if (/^nachfolge/.test(s)) z.leute.forEach((p) => { if (!p.lebt) delete p.marken.hauptmann; });
        return n !== z.offen.length;
      } else if (z.getan[s]) return false;
      else z.getan[s] = true;
    },
    ende(z, a) {
      if (z.phase === "ende" || z.phase === "einrichten") return false;
      const s = sieger(z);
      z.sieger = a.sieger && (!s || s.team !== a.sieger) ? { team: a.sieger, wer: ids(z.leute.filter((p) => p.rolle && (a.sieger === "wolf" ? istWolf(p) : a.sieger === "dorf" ? !istWolf(p) && karte(p.rolle).team === "dorf" : a.sieger === "liebe" && !!p.marken.verliebt))), text: SIEG[a.sieger] || "Das Spiel ist vorbei" } : s || { team: "niemand", wer: [], text: "Das Spiel ist vorbei" };
      z.phase = "ende"; z.dran = null; z.offen = []; z.morgenOffen = false;
      z.leute.forEach((p) => { p.aufgedeckt = true; p.gezeigt = p.rolle; });
      schreibe(z, "ende", z.sieger.text + ".", z.sieger.wer);
    },
    weiter(z) {
      if (z.phase === "ende") { z.phase = "tag"; z.sieger = null; }
      const s = sieger(z);
      z.weiter = s ? marke(z, s) : "offen:" + ids(lebende(z)).join(",");
    },
    nochmal(z) { z.partie += 1; leeren(z); z.getan.namen = true; if (z.karten) z.getan.karten = true; }
  };
  function tun(z, a) {
    if (!a || typeof AKTION[a.art] !== "function" || !Object.prototype.hasOwnProperty.call(AKTION, a.art)) return z;
    const n = kopie(z);
    if (AKTION[a.art](n, a) === false) return z;
    putzeOffen(n);
    if (GE()) GE().pflege(z, n);
    return n;
  }

  /* ---------- Führung ---------- */
  // Dieselbe Reihenfolge wie schirme/leitung_fallen.js am Fernseher: Der Spielleiter soll wissen, worüber gleich jemand grinst.
  const FALLEN = ["ein Wolf mit Partyhut", "ein Bierkrug", "ein Sehtest", "eine Hexe mit Sonnenbrille", "riesige Glubschaugen", "ein Dackel", "ein Schaf mit Wolfsmaske", "ein Wolf auf dem Klo", "ein Testbild", "ein Bußgeldbescheid", "Amor mit Herzchenbrille", "ein Mond mit Schlafmütze", "eine Bäckerin mit lachendem Brot", "ein Salatwolf", "ein verwirrter Hahn"];
  const fallenname = (nr) => FALLEN[nr - 1] || "etwas Komisches";
  function naechsteFalle(z) {
    const n = Math.max(1, Number(z.optionen.fallen) || 15), alle = [];
    for (let i = 1; i <= n; i++) alle.push(i);
    const frisch = alle.filter((i) => !z.fallenWeg.slice(-(n - 1)).includes(i));
    return frisch[Math.floor(wuerfel(z, "fallennr|" + z.fallenWeg.length)() * frisch.length)] || 1;
  }
  // Nach wie vielen Rollen die Falle heute drankommt. 0 = heute gar nicht. Jede Nacht neu gewürfelt.
  function fallenplatz(z, zahl) {
    if (!z.optionen.falle || zahl < 1) return 0;
    const w = wuerfel(z, "falle|" + z.nacht);
    return w() < 0.85 ? 1 + Math.floor(w() * Math.max(1, zahl - 1)) : 0;
  }
  const imSpiel = (z, was) => z.leute.some((p) => p.lebt && ist(p.rolle, was)) || !!(z.karten && z.karten[KENN[was] || was] && z.leute.some((p) => !p.rolle));
  // Mit dem Blinzelmädchen bleibt der Kopf oben, sonst fällt es auf. Es zählt nur die ausgelegte Karte, sonst verriete der Satz, ob es noch lebt.
  const mitBlinzel = (z) => (z.karten ? !!z.karten.blinzel : z.leute.some((p) => p.rolle === "blinzel"));
  const augen = (z) => (mitBlinzel(z) ? "Es wird Nacht. Augen zu und beide Hände vors Gesicht. Niemand spricht." : AUGEN);
  const wannTexte = (z, wann) => einmalig(lebende(z).map((p) => p.rolle).filter(Boolean)).map((r) => (karte(r).wann || {})[wann]).filter(Boolean);
  const AUGEN = "Es wird Nacht. Legt die Köpfe auf die Arme, Gesicht nach unten, Augen zu. Niemand spricht.";

  function nachtschritt(z) {
    const l = nachtliste(z);
    const bau = (id, e, mehr) => {
      const k = kart(e.rolle), s = Object.assign({ id: id + "-" + e.rolle, wer: kurz(z.leute.filter((p) => e.wer.includes(p.id))), schein: e.schein, weg: { art: "ueberspringen", schritt: id + "-" + e.rolle } }, mehr);
      if (k.hinweis && id === "ruf" && !e.schein) s.hinweis = k.hinweis;
      if (id === "ruf" && z.taten[e.rolle] && z.taten[e.rolle].nochmal) s.hinweis = "Das Opfer hat sich geändert. Frag die Hexe noch einmal.";
      if (id === "ruf") s.fehlt = ohneWahl(z, e.rolle);
      return s;
    };
    const ruf = (e) => {
      const k = kart(e.rolle), o = oeffnen(z, e.rolle);
      const wen = z.leute.filter((p) => e.wer.includes(p.id)).map((p) => p.name);
      const s = bau("ruf", e, {
        titel: e.name + " wecken", sag: e.rolle === "wolf" && z.nacht <= 1 && z.optionen.erstnacht === "kennenlernen" ? "Werwölfe, wacht auf, öffnet die Augen und erkennt euch." : k.wach ? k.wach.ruf : null, aktion: { art: "dran", rolle: e.rolle }, oeffne: o,
        wieso: e.unbekannt ? "Diese Karte ist noch bei niemandem eingetragen. Schau, wer aufwacht." : e.schein ? "Heute wacht hier niemand auf. Lies es trotzdem vor und lass genauso viel Zeit, sonst wissen alle Bescheid." : warum(e.rolle, wen),
        knopf: e.unbekannt ? "Wer wacht auf?" : o ? (wen.length > 1 ? "Handy zeigen" : "Handy an " + wen[0]) : e.schein ? "So tun, als ob" : wen.length ? "Ist wach" : "Weiter",
        rundgang: z.optionen.rundgang && !e.unbekannt ? rundgang(z, e.rolle) : null
      });
      return s;
    };
    if (z.dran) {
      const e = l.find((x) => x.rolle === z.dran);
      const o = oeffnen(z, z.dran), k = kart(z.dran);
      if (o && !(z.taten[z.dran] && z.taten[z.dran].fertig) && !(e.unbekannt && z.getan["unbekannt-" + z.dran])) {
        const s = ruf(e);
        return Object.assign(s, { id: "tat-" + z.dran, titel: e.name + ": Wahl eintragen", aktion: null, rundgang: null, weg: { art: "ueberspringen", schritt: "tat-" + z.dran }, wieso: "Die Wahl fehlt noch. Gib das Handy hin oder tippe selbst, worauf gezeigt wird." });
      }
      // Endete der Gang bei der echten Person, hörte jeder am Tisch, wer es ist. Darum die übrigen Stationen auch noch.
      let nach = [];
      if (z.optionen.rundgang && !e.schein && !e.unbekannt) { const r = rundgang(z, z.dran); nach = r.slice(r.reduce((m, p, i) => (p.echt ? i : m), -1) + 1); }
      const aendern = o && !e.unbekannt && !["sehen", "nurwach", "tauschen"].includes(tatVon(z.dran)) ? o : null;
      return bau("zu", e, { rundgang: nach.length ? nach : null, nachgang: nach.length > 0, anpassen: aendern, titel: e.name + ": wieder schlafen", sag: k.wach ? k.wach.zu : "Schlaf wieder ein.", aktion: { art: "fertig" }, knopf: "Schläft", weg: null,
        wieso: e.schein ? "Warte so lange, wie eine echte Wahl dauern würde, dann vorlesen." : "Erst weitermachen, wenn der Kopf wieder unten ist.",
        hinweis: !o && k.wach && k.wach.tun === "nurwach" && !e.schein ? k.hinweis || null : null, warten: e.schein ? 8 + Math.floor(wuerfel(z, "warte|" + z.nacht + "|" + e.rolle)() * 8) : 0 });
    }
    const fertig = l.filter((e) => e.erledigt).length, offen = l.filter((e) => !e.erledigt);
    const platz = fallenplatz(z, l.length);
    // Direkt nach den Wölfen grinst vielleicht das Blinzelmädchen, und das zu Recht. Dann erst nach der nächsten Rolle.
    const eben = z.erledigt[z.erledigt.length - 1], geblinzelt = mitBlinzel(z) && !!eben && karte(eben).team === "wolf";
    if (platz && fertig >= platz && !z.getan.falle && !geblinzelt) return {
      id: "falle", titel: "Die Falle stellen", sag: null, aktion: { art: "falle", nr: naechsteFalle(z) }, knopf: "Falle zeigen", weg: { art: "ueberspringen", schritt: "falle" },
      hinweis: "Stell dich so hin, dass du die Gesichter siehst, dann drücken. Wer grinst, hat geblinzelt. " + (mitBlinzel(z) ? "Tote und das Blinzelmädchen" : "Tote") + " zählen nicht. Am Fernseher steht kurz und lautlos: " + fallenname(naechsteFalle(z)) + ".",
      wieso: "Gerade ist niemand wach. Sag nichts und lach nicht mit. Wen du erwischst, tippst du im Reiter Leute an."
    };
    if (offen.length) return ruf(offen[0]);
    return Object.assign({ id: "daemmern", titel: "Die Nacht geht zu Ende", sag: "Die Sonne geht auf. Köpfe hoch, Augen auf!", aktion: { art: "daemmern" }, knopf: "Es wird Morgen", wieso: "Alle Rollen waren dran. Danach verkündest du, wer die Nacht nicht überlebt hat." }, vergessen(z, l));
  }
  // Eine lebende Rolle wurde übergangen: am Ende der Nacht sagen, solange es sich noch nachholen lässt.
  function vergessen(z, l) {
    const r = l.map((e) => e.rolle).filter((x) => ohneWahl(z, x)), x = r.includes("wolf") ? "wolf" : r[0];
    return x ? { hinweis: ohneWahl(z, x).replace("noch nicht", "heute nicht"), nachholen: { art: "dran", rolle: x } } : {};
  }
  function warum(rolle, wen) {
    const t = tatVon(rolle), n = und(wen);
    if (rolle === "verzauberte") return n + " sind verzaubert. Tippe nur die Neuen an.";
    if (rolle === "verliebte") return "Tippe " + n + " an. Die beiden müssen wissen, wen sie lieben.";
    if (rolle === "wolf") return "Das Rudel einigt sich lautlos auf ein Opfer. Es wacht auf: " + n + ".";
    const was = { sehen: "sucht sich jemanden aus und sieht dessen Karte", heilen_gift: "darf einmal im Spiel retten und einmal vergiften", schuetzen: "bewacht eine Person vor den Werwölfen", verlieben: "verliebt zwei Personen. Stirbt eine, stirbt die andere mit",
      verzaubern: "verzaubert neue Zuhörer und gewinnt, wenn alle verzaubert sind", vorbild: "wählt ein Vorbild. Stirbt es, wird ein Werwolf daraus", tauschen: "darf die eigene Karte gegen eine aus der Mitte tauschen", opfer: "darf heute Nacht jemanden holen", markieren: "hängt jemandem zwei Stimmen an", janein: "trifft eine Entscheidung" }[t];
    return n + (wen.length > 1 ? " wachen auf" : " wacht auf") + (was ? ": " + was + "." : ". Einmal leise antippen genügt.");
  }

  function offenschritt(z) {
    const o = z.offen[0], p = person(z, o.id), weg = { art: "ueberspringen", schritt: o.art + "-" + o.id }, id = o.art + "-" + o.id;
    const leute = kurz(lebende(z)), wer = kurz([p]);
    if (o.art === "aufdecken") return p.rolle
      ? { id, wer, titel: p.name + ": Karte aufdecken", sag: p.name + (p.lebt ? ", zeig uns, wer du bist." : ", zeig uns, wer du warst."), aktion: { art: "aufdecken", id: p.id }, knopf: "Trommelwirbel!", weg, weg_knopf: "Geheim lassen", wieso: "Am Fernseher kommt ein Trommelwirbel, dann sehen alle die Karte. Soll sie geheim bleiben, tippe Geheim lassen." }
      : { id, wer, titel: p.name + ": Karte aufdecken", sag: p.name + ", dreh deine Karte um.", aktion: null, oeffne: { art: "rolle", person: p.id, daten: { person: wer[0] } }, knopf: "Rolle eintragen", weg, wieso: "Die Rolle ist noch nicht eingetragen. Tippe an, was auf der Karte steht." };
    if (o.art === "jaeger") return { id, wer, titel: p.name + " darf noch schießen", sag: p.name + ", du bist der Jäger. Auf wen richtest du deinen letzten Schuss?", oeffne: { art: "jaeger", person: p.id, daten: { leute } }, knopf: "Handy an " + p.name, weg, weg_knopf: "Kein Schuss", wieso: "Der Jäger nimmt im Tod sofort jemanden mit. Er darf auch verzichten." };
    return { id, wer, titel: "Neuer Hauptmann", sag: p.name + ", wem gibst du dein Amt?", oeffne: { art: "nachfolge", person: p.id, daten: { leute, titel: "Neuer Hauptmann", satz: "Wem gibst du dein Amt?", keiner: "Niemandem", frage: "{name} wird Hauptmann?", ja: "Ja" } }, knopf: "Nachfolge wählen", weg, weg_knopf: "Niemand", wieso: "Stirbt der Hauptmann, bestimmt er selbst, wer das Amt übernimmt." };
  }

  function gespraechszeit(z) {
    const u = Number(z.optionen.uhr) || 0;
    return !u ? 0 : z.nacht <= 1 ? u : Math.max(60, Math.round((lebende(z).length <= 5 ? u * 0.6 : u * 0.8) / 30) * 30);
  }

  // "Such genau diese 11 Karten heraus und misch sie: 2 Werwölfe, 1 Seherin, 8 Dorfbewohner."
  function stapelText(z) {
    const k = z.karten || {}, r = Object.keys(k).filter((id) => !ist(id, "hauptmann"));
    if (!r.length) return null;
    return "Such genau diese " + kartenzahl(k) + " Karten heraus und misch sie: " + r.map((id) => k[id] + " " + (k[id] > 1 && karte(id).mehrzahl || karte(id).name)).join(", ") + "." + (Object.keys(k).some((id) => ist(id, "hauptmann")) ? " Die Hauptmann-Karte behältst du." : "");
  }

  function schritt(z) {
    const s = grundschritt(z);
    return GE() ? GE().kleide(z, Object.assign({}, s)) || s : s;
  }
  function grundschritt(z) {
    const W = (s) => ({ art: "ueberspringen", schritt: s });
    if (z.phase === "ende") return { id: "ende", titel: z.sieger.text, sag: "Dreht alle eure Karten um. Was für eine Runde!", aktion: { art: "nochmal" }, knopf: "Noch eine Runde", wieso: "Alle Rollen stehen jetzt am Fernseher. Für die nächste Runde bleiben Namen und Karten erhalten." };
    if (z.phase === "einrichten") {
      const n = z.leute.length, h = pruefung(z).join(" ") || null, echt = z.optionen.verteilen !== "handy";
      const komplett = n > 0 && z.leute.every((p) => p.rolle);
      if (n < 4 && !z.getan.namen || (!z.getan.namen && !z.karten && !z.leute.some((p) => p.rolle)) || !n) return { id: "namen", titel: "Wer spielt mit?", sag: null, oeffne: { art: "namen", daten: {} }, knopf: n ? "Namen ändern" : "Namen eintragen", weg: n >= 4 ? W("namen") : null, weg_knopf: "Alle da", wieso: "Du leitest und spielst nicht mit. Trag alle anderen in Sitzreihenfolge ein, tippen oder einsprechen." };
      const was = GE() && GE().extra(z, "wahl");
      if (was) return was;
      if (!z.karten && !z.getan.karten && !komplett) return { id: "karten", titel: "Welche Karten liegen im Spiel?", sag: null, oeffne: { art: "karten", daten: { anzahl: n, vorschlag: vorschlag(n) } }, knopf: "Karten wählen", weg: W("karten"), wieso: "Für " + n + " Leute gibt es einen fertigen Vorschlag. So viele Karten wie Leute, nicht mehr." };
      if (!z.getan.austeilen && !komplett) return echt
        ? { id: "austeilen", titel: "Karten austeilen", sag: "Jeder bekommt eine Karte. Seht sie euch heimlich an und legt sie verdeckt vor euch hin.", aktion: { art: "erledigt", schritt: "austeilen" }, knopf: "Ausgeteilt", hinweis: [h, stapelText(z), z.karten && z.karten.dieb ? (karte("dieb").wann || {}).vorher : null], wieso: "Mische nur die gewählten Karten und gib jeder Person eine. Zeigen ist verboten, Lügen ist erlaubt." }
        : { id: "austeilen", titel: "Handy verteilt die Rollen", sag: "Heute gibt es keine Karten. Das Handy geht einmal reihum, jeder sieht nur seine eigene Rolle.", aktion: { art: "zufall" }, knopf: "Rollen verteilen", hinweis: h, wieso: "Das Handy lost aus. Danach sieht jede Person kurz ihre Rolle." };
      if (!echt && komplett && !z.getan.zeigen) return { id: "zeigen", titel: "Jeder sieht seine Rolle", sag: "Gebt das Handy reihum. Nur ansehen, wenn dein Name dasteht.", oeffne: { art: "verteilen", daten: { leute: kurz(z.leute) } }, knopf: "Handy herumgeben", weg: W("zeigen"), wieso: "Jede Person hält kurz auf ihren Namen, sieht die Rolle und gibt weiter." };
      if (!komplett && !z.getan.rollen) return { id: "rollen", titel: "Rollen eintragen", sag: "Haltet mir kurz eure Karte hin, wenn ich vorbeikomme. Nur mir.", oeffne: { art: "rollen", daten: { offen: ids(z.leute.filter((p) => !p.rolle)) } }, knopf: "Rollen eintragen", weg: W("rollen"), hinweis: h, wieso: "Nur dein Handy kennt die Rollen. Am Fernseher steht nichts, bis du aufdeckst." };
      if (!z.getan.regeln) return { id: "regeln", titel: "Kurz erklären", sag: "Unter uns sind Werwölfe. Nachts holen sie jemanden, am Tag stimmen wir ab, wen wir verdächtigen. Lügen ist erlaubt, Karten zeigen nicht. Wer tot ist, schweigt.", aktion: { art: "erledigt", schritt: "regeln" }, knopf: "Alles klar", weg: W("regeln"), hinweis: [h].concat(wannTexte(z, "vorher").filter((t) => t !== (karte("dieb").wann || {}).vorher)), wieso: "Mehr müssen Neue nicht wissen, der Rest ergibt sich beim Spielen." };
      const vor = GE() && GE().extra(z, "vorspiel");
      if (vor) return vor;
      if (imSpiel(z, "engel")) return { id: "vortag", titel: "Ein Tag vor der ersten Nacht", sag: "Das Dorf versammelt sich. Schon heute wird abgestimmt.", aktion: { art: "tag" }, knopf: "Tag beginnt", hinweis: h, wieso: "Mit dem Engel beginnt das Spiel mit einem Tag. Stirbt er gleich als Erster, gewinnt er allein." };
      return { id: "nacht", titel: "Die erste Nacht beginnt", sag: augen(z), aktion: { art: "nacht" }, knopf: "Nacht beginnt", hinweis: h || (null), wieso: "Warte, bis wirklich niemand mehr guckt. Der Fernseher wird dunkel und verrät nichts." };
    }
    if (z.phase === "nacht") {
      if (z.offen.length) return offenschritt(z);
      return lebende(z).length ? nachtschritt(z) : { id: "sieg", titel: SIEG.niemand, sag: "Das Dorf ist still. Niemand ist mehr übrig.", aktion: { art: "ende" }, knopf: "Spiel beenden", wieso: "Es lebt niemand mehr." };
    }
    if (z.morgenOffen) {
      const m = morgen(z), wer = m.tote.map((t) => t.name);
      const h = ["§" + (wer.length ? "Grund: " + m.tote.map((t) => t.name + " (" + t.grund + ")").join(", ") + ". " : "") + (m.gerettet.length ? "Gerettet, nicht verraten: " + m.gerettet.map((g) => g.name + " (" + g.durch + ")").join(", ") + "." : "")].concat(m.hinweise);
      return { id: "tote", titel: wer.length ? (wer.length === 1 ? wer[0] + " ist tot" : und(wer) + " sind tot") : "Niemand ist gestorben", sag: wer.length ? "Das Dorf ist wach. Nur " + und(wer) + (wer.length === 1 ? " rührt sich nicht mehr." : " rühren sich nicht mehr.") : "Das Dorf ist vollzählig. Heute Nacht ist niemand gestorben!",
        aktion: { art: "tote", tote: m.tote.map((t) => ({ id: t.id, warum: t.warum })) }, knopf: "Verkünden", wer: m.tote.map((t) => ({ id: t.id, name: t.name })),
        anpassen: { art: "tote", daten: { leute: kurz(lebende(z)), gewaehlt: m.tote.map((t) => t.id) } }, hinweis: h,
        wieso: wer.length ? "Sag nur, wer fehlt, und nie den Grund." : "Sag nicht, wer geholfen hat. Das soll das Dorf selbst herausfinden." };
    }
    if (z.offen.length && z.offen[0].art !== "nachfolge") return offenschritt(z);
    const s = sieger(z);
    if (s && z.weiter !== marke(z, s)) return { id: "sieg", team: s.team, titel: s.text, sag: s.text + "!", aktion: { art: "ende" }, knopf: "Finale zeigen", weg: lebende(z).length ? { art: "weiter" } : null, weg_knopf: "Weiterspielen",
      wieso: s.frage && s.team === "wolf" ? "Es sind so viele Werwölfe wie andere übrig. Das Dorf kann nicht mehr gewinnen." : s.team === "dorf" ? "Kein Werwolf lebt mehr." : "Das Spiel ist entschieden. Der Fernseher deckt alle Karten auf." };
    if (!s && lebende(z).length <= 2 && lebende(z).some((p) => !p.rolle) && z.weiter !== "offen:" + ids(lebende(z)).join(",")) return { id: "sieg_offen", titel: "Wer hat gewonnen?", sag: "Nur noch " + und(lebende(z).map((p) => p.name)) + (lebende(z).length === 1 ? " ist" : " sind") + " übrig. Dreht eure Karten um!", oeffne: { art: "sieger", daten: { auswahl: ["dorf", "wolf", "liebe", "niemand"].map((t) => ({ team: t, text: SIEG[t] })) } }, knopf: "Sieger wählen", weg: { art: "weiter" }, weg_knopf: "Weiterspielen", wieso: "Nicht alle Rollen sind eingetragen, darum entscheidest du." };
    if (z.offen.length) return offenschritt(z);
    const h = z.hinweise.slice();
    const vorbei = z.getan.diskussion || z.getan.abstimmen || z.getan.urteil;
    if (z.falle && z.falle.nacht === z.nacht && !z.getan.falle_frage && !vorbei) return { id: "falle_frage", titel: "Die Falle auflösen", sag: "Heute Nacht stand etwas am Fernseher. Nur die Lebenden antworten: Wer weiß, was?", aktion: { art: "falle_frage" }, knopf: "Am Fernseher fragen", weg: W("falle_frage"), hinweis: h, wieso: "Der Fernseher fragt und zeigt ein paar Sekunden später die Auflösung (" + fallenname(z.falle.nr) + "). Wer es vorher weiß, hat geblinzelt: im Reiter Leute antippen, dann Erwischt." };
    if (hauptmannSpiel(z) && !z.leute.some((p) => p.marken.hauptmann) && !z.getan.hauptmann && !vorbei && z.nacht <= 1) return { id: "hauptmann", titel: "Hauptmann wählen", sag: "Das Dorf braucht einen Hauptmann. Seine Stimme zählt doppelt. Wer soll es sein? Bei drei zeigen alle.", oeffne: { art: "hauptmann", daten: { leute: kurz(lebende(z)), titel: "Hauptmann", satz: "Wer hat die meisten Stimmen?", keiner: "Niemand", frage: "{name} wird Hauptmann?", ja: "Ja" } }, knopf: "Gewählt ist ...", weg: W("hauptmann"), hinweis: h, wieso: "Der Hauptmann entscheidet bei Gleichstand. Er behält seine geheime Rolle." };
    const stumm = lebende(z).filter((p) => p.marken.stimmlos || p.marken.ohneStimme === z.nacht).map((p) => p.name);
    const hs = h.concat(stumm.length ? "Ohne Stimme: " + und(stumm) + "." : null, lebende(z).filter((p) => p.marken.markiert).map((p) => p.name + " hat schon zwei Stimmen gegen sich (Rabe)."), z.optionen.berufe ? lebende(z).filter((p) => p.beruf).map((p) => p.name + ", " + beruf(p.beruf).name + ": " + (beruf(p.beruf).kurz || "")) : []);
    const ab = hs.concat(wannTexte(z, "abstimmung").filter((t) => t !== (karte("rabe").wann || {}).abstimmung));
    const redet = !z.getan.diskussion && !z.getan.urteil && !z.getan.abstimmen, los = GE() && (redet || z.getan.urteil) && GE().extra(z, redet ? "tag" : "nacht");
    if (los) return los;
    if (redet) return { id: "diskussion", titel: "Das Dorf diskutiert", sag: "Wer ist ein Werwolf? Redet, verdächtigt, verteidigt euch!", aktion: { art: "diskussion", sekunden: gespraechszeit(z) }, knopf: gespraechszeit(z) ? "Gespräch starten" : "Tag beginnt", weg: W("diskussion"), hinweis: hs, wieso: "Lass alle zu Wort kommen und bleib neutral. Drück weiter, sobald die Meinungen stehen." };
    if (!z.getan.abstimmen && !z.getan.urteil) return { id: "abstimmen", titel: "Abstimmen", sag: "Genug geredet! Ich zähle bis drei, dann zeigen alle gleichzeitig auf eine Person.", aktion: { art: "zaehlen" }, knopf: "3, 2, 1 ...", weg: W("abstimmen"), hinweis: ab, wieso: "Alle zeigen gleichzeitig, damit sich niemand anhängt. Tote stimmen nicht mit." };
    if (!z.getan.urteil) return { id: "urteil", titel: "Wen trifft es?", sag: "Die Finger bleiben oben. Wer hat die meisten Stimmen?", oeffne: { art: "urteil", daten: { leute: kurz(lebende(z)), titel: "Das Urteil", satz: "Wer hat die meisten Stimmen?", keiner: "Niemand", frage: "{name} muss gehen?", ja: "Ja" } }, knopf: "Meiste Stimmen hat ...", weg: { art: "urteil", id: null }, weg_knopf: "Niemand",
      hinweis: ab,
      wieso: z.leute.some((p) => p.lebt && p.marken.hauptmann) ? "Bei Gleichstand entscheidet der Hauptmann." : "Bei Gleichstand noch einmal nur zwischen den Gleichen abstimmen. Wieder gleich: Niemand." };
    return { id: "nacht", titel: z.nacht ? "Die " + (z.nacht + 1) + ". Nacht beginnt" : "Die erste Nacht beginnt", sag: augen(z), aktion: { art: "nacht" }, knopf: "Nacht beginnt", hinweis: h, wieso: "Warte, bis wirklich alle Köpfe unten sind." };
  }

  // Für die Vorschau: so ginge es weiter, wenn an dieser Stelle nichts Besonderes passiert.
  function einfach(z, s) {
    let n = s.aktion ? tun(z, s.aktion) : z;
    const o = s.oeffne;
    if (o) {
      if (/^(ruf|tat)-/.test(s.id)) n = tun(n, o.art === "eintragen" ? { art: "eintragen", rolle: o.rolle, ids: [] } : { art: "wahl", rolle: o.rolle, ziele: [] });
      else if (o.art === "rollen" || o.art === "karten") n = tun(n, { art: "ueberspringen", schritt: s.id });
      else if (o.art === "namen") n = tun(n, { art: "leute", leute: n.leute.length > 3 ? n.leute : ["A", "B", "C", "D", "E", "F", "G", "H"].map((name) => ({ name })) });
      else n = tun(n, s.weg || W0(s.id));
    }
    return n === z ? tun(z, s.weg || W0(s.id)) : n;
  }
  const W0 = (id) => ({ art: "ueberspringen", schritt: id });
  const LEER = { id: "", titel: "", sag: null, wieso: "", knopf: "Weiter", aktion: null, oeffne: null, anpassen: null, weg: null, weg_knopf: "Überspringen", hinweis: null, geheim: null, wer: [], schein: false, rundgang: null, nachgang: false, warten: 0, fehlt: null, nachholen: null, echt: null, bild: null, erzaehlen: null };
  function naechstes(z) {
    const s = Object.assign({}, LEER, schritt(z));
    delete s.team;
    // Mit § beginnt, was tagsüber nicht offen auf dem Handy stehen darf. Das Pult zeigt es nur, solange der Sichtschutz offen ist.
    const alle = liste(s.hinweis).filter(Boolean);
    s.geheim = alle.filter((t) => t[0] === "§").map((t) => t.slice(1)).filter(Boolean).join(" ") || null;
    s.hinweise = alle.filter((t) => t[0] !== "§");
    s.hinweis = s.hinweise.join(" ") || null;
    s.sende = s.aktion ? befehle(z, tun(z, s.aktion), s.aktion).filter((b) => b.was !== "stand") : [];
    s.danach = [];
    let da = z, jetzt = s;
    for (let i = 0; i < 12 && s.danach.length < 3 && jetzt.id !== "ende"; i++) {
      const n = einfach(da, jetzt);
      if (n === da) break;
      da = n; jetzt = schritt(da);
      // Aus einer Karte, die noch niemand gesehen hat, darf die Vorschau nichts ableiten: kein Schuss des Jägers, kein Sieg.
      if (/^sieg/.test(jetzt.id)) break;
      if (/^jaeger-/.test(jetzt.id) && !person(z, jetzt.id.slice(7)).aufgedeckt) continue;
      if (jetzt.id === "ende") s.danach.push({ id: "ende", titel: "Noch eine Runde" });
      else if (jetzt.id === "tote") s.danach.push({ id: "tote", titel: "Wer fehlt am Morgen?" });
      else if (/^intro-[1-9]/.test(jetzt.id)) continue;
      else if (!/^(zu|tat)-/.test(jetzt.id) && !(z.phase === "nacht" && /^(aufdecken|jaeger|nachfolge)-/.test(jetzt.id))) s.danach.push({ id: jetzt.id, titel: jetzt.titel });
    }
    return s;
  }

  const beruf = (id) => (WW.AEMTER || {})[id] || { name: String(id) };

  /* ---------- Was der Fernseher erfahren darf ---------- */
  const zurSchau = (rolle, z, wer) => {
    const k = karte(rolle), o = { id: k.id, name: k.name, team: k.team, bild: k.bild || null, ein: k.ein || k.name }, g = erzaehlt(z) && WW.GESCHICHTE.rolle(z, rolle, wer);
    return g && g.echt ? Object.assign(o, { name: g.name, ein: g.ein, kurz: g.kurz, bild: g.bild, klein: g.klein, ersatz: g.ersatz, echt: g.echt, tat: g.tat, geschichte: g.geschichte }) : o;
  };
  // Für das Pult: karte(rolle) bleibt klassisch, karte(rolle, z, wer) trägt die Kleidung der laufenden Geschichte.
  function karteFuer(rolle, z, wer) {
    const k = karte(rolle), g = k && erzaehlt(z) && WW.GESCHICHTE.rolle(z, rolle, typeof wer === "string" ? wer : null);
    return g && g.echt ? Object.assign({}, k, { name: g.name, ein: g.ein, mehrzahl: g.mehrzahl, kurz: g.kurz, tat: g.tat, bild: g.bild, klein: g.klein, ersatz: g.ersatz, echt: g.echt, geschichte: g.geschichte }) : k;
  }
  function listeFuer(z) {
    const l = nachtliste(z);
    if (erzaehlt(z)) l.forEach((e) => { const g = WW.GESCHICHTE.rolle(z, e.rolle); if (g.echt) Object.assign(e, { name: e.rolle === "wolf" ? g.mehrzahl : g.name, echt: g.echt, bild: g.bild, ersatz: g.ersatz }); });
    return l;
  }
  const oeffnenFuer = (z, rolle) => { const o = oeffnen(z, rolle); return erzaehlt(z) ? GE().oeffne(z, o) : o; };
  function fuerFernseher(z) {
    const o = {
      phase: z.phase, nacht: z.nacht, tag: z.tag,
      leute: z.leute.map((p) => {
        const r = { id: p.id, name: p.name, lebt: p.lebt, aufgedeckt: !!(p.aufgedeckt && p.gezeigt), hauptmann: !!p.marken.hauptmann };
        if (r.aufgedeckt) r.karte = zurSchau(p.gezeigt, z, p.id);   // nie p.rolle: Wer danach heimlich tauscht, bliebe sonst nicht geheim
        if (z.optionen.berufe && p.beruf) r.beruf = beruf(p.beruf).name;
        return r;
      })
    };
    if (z.phase === "ende" && z.sieger) o.sieger = { team: z.sieger.team, text: z.sieger.text };
    return GE() ? GE().stand(z, o) : o;
  }
  function befehle(alt, neu, a) {
    const l = [];
    if (!a || alt === neu) return l;
    const n = (id) => { const p = person(neu, id); return p ? p.name : ""; };
    // Todesart nur, wo sie am Tisch ohnehin alle sehen (Abstimmung, Schuss am hellen Tag). Morgens nie.
    const tote = neu.leute.filter((p) => !p.lebt && (person(alt, p.id) || {}).lebt);
    const tod = (p, grund) => l.push(grund ? { was: "tod", id: p.id, name: p.name, grund } : { was: "tod", id: p.id, name: p.name });
    switch (a.art) {
      case "nacht": l.push(mitBlinzel(neu) ? { was: "szene", id: "nacht", nr: neu.nacht, satz: "Augen zu, beide Hände vors Gesicht." } : { was: "szene", id: "nacht", nr: neu.nacht }); break;
      case "dran": if (neu.optionen.ansagen) l.push({ was: "rolle_wacht", titel: kart(a.rolle).id === "wolf" ? kart(a.rolle).mehrzahl : kart(a.rolle).name }); break;
      case "fertig": if (neu.optionen.ansagen) l.push({ was: "rolle_wacht" }); break;
      case "falle": l.push({ was: "falle", nr: neu.falle.nr }); break;
      case "falle_frage": l.push({ was: "morgenfrage", nr: neu.falle.nr }); break;
      case "daemmern": l.push({ was: "szene", id: "morgen", nr: neu.tag }); break;
      case "tote":
        if (alt.phase === "nacht") l.push({ was: "szene", id: "morgen", nr: neu.tag });
        if (tote.length) tote.forEach((p) => tod(p)); else l.push({ was: "text", titel: "Ein stiller Morgen", text: "Heute Nacht ist niemand gestorben." });
        break;
      case "tag": l.push({ was: "szene", id: "tag", nr: neu.tag }); break;
      case "diskussion":
        if (alt.phase !== "tag") l.push({ was: "szene", id: "tag", nr: neu.tag });
        if (a.sekunden) l.push({ was: "uhr", sekunden: a.sekunden });
        break;
      case "zaehlen": l.push({ was: "uhr", sekunden: "weg" }, { was: "zaehlen" }); break;
      case "urteil":
        if (!a.id) l.push({ was: "text", titel: "Kein Urteil", text: "Das Dorf konnte sich nicht einigen." });
        else if (person(neu, a.id).lebt) l.push({ was: "text", titel: n(a.id), text: "Das Dorf hat es sich anders überlegt." });
        else { l.push({ was: "urteil", id: a.id, name: n(a.id) }); tote.filter((p) => p.id !== a.id).forEach((p) => tod(p, "liebe")); }
        break;
      case "jaeger": tote.forEach((p) => tod(p, p.id === a.ziel ? "jaeger" : "liebe")); break;
      case "hauptmann": case "nachfolge": {
        const id = a.art === "hauptmann" ? a.id : a.ziel;
        if (id && n(id)) l.push({ was: "text", titel: "Hauptmann", text: n(id) });
        break;
      }
      case "erwischt": l.push({ was: "erwischt", name: n(a.id), strafe: a.strafe || null }); tote.filter((p) => p.id !== a.id).forEach((p) => tod(p)); break;
      case "aufdecken": l.push({ was: "aufdecken", id: a.id, name: n(a.id), karte: zurSchau(person(neu, a.id).rolle, neu, a.id) }); break;
      case "ende": l.push({ was: "ende", sieger: neu.sieger.team, text: neu.sieger.text, leute: neu.leute.map((p) => ({ id: p.id, name: p.name, karte: p.rolle ? zurSchau(p.rolle, neu, p.id) : null, lebt: p.lebt, gewonnen: neu.sieger.wer.includes(p.id) })) }); break;
      case "nochmal": l.push({ was: "weg" }); break;
      case "einsteigen": l.push({ was: "szene", id: a.abend ? "daemmerung" : "tag", nr: neu.tag }); break;   // die Toten sind längst bekannt: keine Ansagen
      default: tote.forEach((p) => tod(p));
    }
    if (GE()) GE().befehle(alt, neu, a, l);
    const nachher = fuerFernseher(neu);
    if (JSON.stringify(fuerFernseher(alt)) !== JSON.stringify(nachher)) l.push(Object.assign({ was: "stand" }, nachher));
    return l;
  }

  function laden(text) {
    try {
      const z = typeof text === "string" ? JSON.parse(text) : text;
      if (!z || z.fassung !== 1 || !Array.isArray(z.leute)) return null;
      const g = neu({ zufall: () => 0 });
      return Object.assign(g, z, { optionen: Object.assign({}, VORGABE, z.optionen) });
    } catch (e) { return null; }
  }

  WW.LEIT = { VORGABE, fallenname, neu, tun, naechstes, nachtliste: listeFuer, ohneWahl, oeffnen: oeffnenFuer, ergebnis, waehlbar, rundgang, morgen, sieger, pruefung, rest, istWolf, karte: karteFuer, befehle, fuerFernseher, laden };
  if (typeof module !== "undefined" && module.exports) module.exports = WW;
})();
