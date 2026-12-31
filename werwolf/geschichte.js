/* WW.GESCHICHTE: skurrile Geschichten für das Spielleiter-Pult. Reine Logik, kein DOM, läuft auch in node.
   Ohne laufende Geschichte ändert nichts hier einen Text oder Befehl. leit_kern.js rechnet das Spiel, diese Datei kleidet es nur ein.
   Überall, wo z steht, geht auch der öffentliche Stand des Fernsehers. Referenz: scratchpad/werwolf/geschichten/KERN2.md */
(function () {
  "use strict";
  const G = typeof window !== "undefined" ? window : globalThis;
  const WW = (G.WW = G.WW || {});
  const alle = () => (WW.GESCHICHTEN || []).filter((g) => g && g.id);
  const datei = (id) => (id && alle().find((g) => g.id === id)) || null;
  const lauf = (z) => (z && typeof z === "object" && z.geschichte) || null;
  const von = (z) => { const g = lauf(z); return g ? datei(g.id) : null; };
  const gross = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
  const oeffentlich = (o) => JSON.stringify(o);

  /* ---------- Würfel ohne Zustand ---------- */
  function wuerfel(saat) {
    let h = 2166136261;
    const t = String(saat);
    for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
    return function () {
      h = (h + 0x6d2b79f5) >>> 0;
      let x = Math.imul(h ^ (h >>> 15), h | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  const nimm = (l, w) => l[Math.floor(w() * l.length)];
  function mische(l, w) {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(w() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* ---------- Was heute Abend schon dran war (überlebt "Noch eine Runde") ---------- */
  const SCHLUESSEL = "ww-abend", FRIST = 14 * 3600 * 1000;
  const abend = (z) => (z.abend = Object.assign({ gespielt: [], runden: {}, topf: {}, personen: [], ereignisse: [], gezogen: [], nr: 0 }, z.abend));
  function merken(z) { try { if (z && z.abend) G.localStorage.setItem(SCHLUESSEL, JSON.stringify({ zeit: Date.now(), abend: z.abend })); } catch (e) { /* ohne Speicher geht es auch */ } }
  function erinnern() {
    try { const d = JSON.parse(G.localStorage.getItem(SCHLUESSEL)); return d && d.abend && Date.now() - d.zeit < FRIST ? d.abend : null; } catch (e) { return null; }
  }

  /* ---------- Platzhalter ---------- */
  function name(z, id) { const p = (z.leute || []).find((x) => x.id === id); return p ? p.name : ""; }
  function namen(z) {
    const g = lauf(z), r = {};
    if (g && g.namen) return g.namen;                    // Stand am Fernseher
    Object.keys((g && g.personen) || {}).forEach((p) => { r[p] = name(z, g.personen[p]); });
    return r;
  }
  function fuelle(z, text, daten) {
    if (text == null) return null;
    const d = datei((lauf(z) || {}).id), wurf = (lauf(z) || {}).wurf || {}, n = namen(z), gr = gruppe(z), da = daten || {};
    let t = String(text);
    // Am Satzanfang groß: vor dem Platzhalter steht nichts, ein Satzende oder ein öffnendes Anführungszeichen danach.
    const setze = (muster, was) => { t = t.replace(muster, (ganz, k, stelle, alles) => {
      const w = was(k, alles.slice(stelle + ganz.length));
      if (w == null) return ganz;
      const vor = alles.slice(0, stelle);
      return /(^|[.!?…]["“”«»)]?\s+)["„“»(]?$/.test(vor) ? gross(String(w)) : String(w);
    }); };
    for (let i = 0; i < 4 && /\{/.test(t); i++) setze(/\{([\wäöüß]+)\}/gi, (k, danach) => {
      if (!Object.prototype.hasOwnProperty.call(wurf, k)) return null;
      const w = String(wurf[k]).trim();                  // ganze Sätze behalten ihren Punkt, mitten im Satz fällt er weg
      return /^\s*[a-zäöüß.,;:!?]/.test(danach) ? w.replace(/[.]+$/, "") : w;
    });
    const fest = { gruppe: gr.wer, gruppe3: gr.wem, gruppe4: gr.wen, leiter: gr.leiter, ort: gr.ort };
    setze(/\{([\wäöüß]+)\}/gi, (k) => {
      if (da[k] != null) return da[k];
      if (n[k]) return n[k];
      const klein = k.toLowerCase();
      if (fest[klein] != null) return k[0] === k[0].toUpperCase() && k[0] !== klein[0] ? gross(fest[klein]) : fest[klein];
      const topf = d && d.wuerfel && d.wuerfel[k];
      return topf ? topf[0] : "jemand";
    });
    return t.replace(/\s+/g, " ").replace(/\s+([.,!?;:])/g, "$1").trim();
  }

  /* ---------- Auskunft ---------- */
  function gruppe(z) {
    const d = von(z), wer = d ? d.gruppe : "das Dorf", wem = d ? d.gruppe3 || d.gruppe : "dem Dorf";
    return { wer, wem, wen: wer.replace(/^der /, "den "), mehrzahl: /^die /.test(wer) && /^den /.test(wem), leiter: d ? d.leiter : "Spielleiter", ort: d ? d.ort : "im Dorf" };
  }
  const bilderDa = (id, was) => !WW.GBILDER || (WW.GBILDER[id] || []).includes(was);
  function karteEcht(rolle) {
    const l = WW.KARTEN || [];
    return (Array.isArray(l) ? l.find((k) => k.id === rolle) : l[rolle]) || (WW.AEMTER || {})[rolle] || (WW.ROLLEN && WW.ROLLEN[rolle]) || { id: rolle, name: String(rolle), ein: String(rolle), team: "dorf", bild: null };
  }
  const klein = (b) => (b ? String(b).replace("karte-", "klein-") : null);
  function liste(z) {
    const weg = ((z && z.abend) || erinnern() || {}).gespielt || [];
    return alle().slice().sort((a, b) => (a.nr || 0) - (b.nr || 0)).map((d) => ({ id: d.id, nr: d.nr, titel: d.titel, unter: d.unter, farbe: d.farbe, gespielt: weg.includes(d.id),
      bild: bilderDa(d.id, "szene-nacht") ? "bild/g/" + d.id + "/szene-nacht.webp" : "bild/dorf-nacht.webp", ersatz: "bild/dorf-nacht.webp" }));
  }
  function intro(z) {
    const d = von(z);
    return d ? (d.intro || []).map((s, i) => ({ nr: i + 1, von: d.intro.length, text: fuelle(z, s.text), klang: s.klang || null, stimmung: s.stimmung || null, bild: s.bild || "nacht", wirkung: s.wirkung || null })) : [];
  }
  // Drei verschiedene Dorfbewohner, fest nach Sitzplatz: So behält jede Person ihr Bild, auch wenn sich Rollen ändern.
  function fassung(z, rolle, wer) {
    if (rolle !== "dorf" || !wer) return rolle;
    const i = (z.leute || []).findIndex((p) => p.id === wer);
    return i < 0 ? "dorf" : ["dorf", "dorf2", "dorf3"][(i + ((lauf(z).saat || 0) % 3)) % 3];
  }
  function rolle(z, id, wer) {
    const e = karteEcht(id), d = von(z), hell = { id, name: e.name, ein: e.ein || e.name, mehrzahl: e.mehrzahl || e.name, kurz: e.kurz || null, tat: null, bild: e.bild || null, klein: klein(e.bild), ersatz: { bild: e.bild || null, klein: klein(e.bild) }, echt: null, team: e.team };
    if (!d) return hell;
    const f = fassung(z, id, wer), r = d.rollen && (d.rollen[f] || d.rollen[id]);
    if (!r || !r.name) return hell;
    const datei_ = (d.rollen[f] ? f : id), ort = "bild/g/" + d.id + "/", da = bilderDa(d.id, "karte-" + datei_), handy = !!WW.GBILDER;
    return Object.assign(hell, { name: fuelle(z, r.name), ein: fuelle(z, r.ein) || r.name, mehrzahl: fuelle(z, r.mehrzahl) || r.name, kurz: fuelle(z, r.kurz) || e.kurz, tat: fuelle(z, r.tat), echt: e.name, geschichte: d.id,
      bild: da ? ort + "karte-" + datei_ + ".webp" : e.bild, klein: !da ? klein(e.bild) : handy ? ort + "karte-" + datei_ + ".webp" : ort + "klein-" + datei_ + ".webp" });
  }
  function traenke(z) {
    const h = ((von(z) || {}).rollen || {}).hexe;
    return h && h.heil && h.gift ? { heil: Object.assign({}, h.heil, { name: fuelle(z, h.heil.name) }), gift: Object.assign({}, h.gift, { name: fuelle(z, h.gift.name) }) } : null;
  }
  // Gleiche Lage, gleicher Satz. nr zählt den Anlass: Innerhalb der Runde kommt die ganze Liste dran, bevor sich etwas wiederholt.
  function satz(z, art, daten) {
    const d = von(z), l = ((d && d.saetze) || {})[art];
    if (!l || !l.length) return null;
    const g = lauf(z), nr = daten && daten.nr != null ? daten.nr : ["nacht"].includes(art) ? z.nacht || 0 : z.tag || 0;
    const reihe = mische(l.map((_, i) => i), wuerfel(g.abend + "|" + g.id + "|" + art));
    return fuelle(z, l[reihe[(nr + (g.runde || 0) * 3) % l.length]], daten);
  }

  /* ---------- Wählen und Würfeln (nur aus leit_kern.js heraus auf der Kopie) ---------- */
  function wurfFuer(z, d, topf) {
    const a = abend(z), g = z.geschichte, l = d.wuerfel[topf] || [], schl = d.id + "." + topf, weg = a.topf[schl] || [];
    let frei = l.map((_, i) => i).filter((i) => !weg.includes(i) && l[i] !== g.wurf[topf]);
    if (!frei.length) { a.topf[schl] = []; frei = l.map((_, i) => i).filter((i) => l[i] !== g.wurf[topf]); }
    if (!frei.length) frei = [0];
    const i = nimm(frei, wuerfel(g.saat + "|" + topf + "|" + a.nr));
    a.topf[schl] = (a.topf[schl] || []).concat(i);
    g.wurf[topf] = l[i];
  }
  function besetze(z, d) {
    const g = z.geschichte, a = abend(z), w = wuerfel(g.saat + "|leute|" + a.nr), da = z.leute.map((p) => p.id);
    Object.keys(d.personen || {}).forEach((p) => {
      if (g.personen[p] && da.includes(g.personen[p])) return;
      const sonst = Object.keys(g.personen).filter((q) => q !== p).map((q) => g.personen[q]);
      let l = da.filter((id) => !sonst.includes(id)), frisch = l.filter((id) => !a.personen.includes(id));
      if (!l.length) l = da;
      if (l.length) g.personen[p] = nimm(frisch.length ? frisch : l, w);
    });
  }
  function waehle(z, id) {
    const jetzt = z.geschichte && z.geschichte.id;
    z.getan.geschichte = true; delete z.getan.besetzung;
    if (!id) { z.geschichte = null; return !!jetzt; }
    const a = abend(z), l = alle().map((g) => g.id);
    a.nr += 1;
    if (id === "zufall") {
      const w = wuerfel(z.saat + "|geschichte|" + a.nr), neu = l.filter((x) => !a.gespielt.includes(x) && x !== jetzt);
      // Alles schon gespielt: die am längsten zurückliegenden zuerst, nie dieselbe zweimal hintereinander.
      const alt = a.gespielt.filter((x) => l.includes(x) && x !== jetzt).slice(0, Math.max(1, Math.floor(l.length / 2)));
      const ungezogen = neu.filter((x) => !a.gezogen.includes(x));
      const topf = ungezogen.length ? ungezogen : neu.length ? neu : alt.length ? alt : l;
      id = nimm(topf, w);
      a.gezogen = (ungezogen.length ? a.gezogen : []).concat(id);
    }
    const d = datei(id);
    if (!d) { delete z.getan.geschichte; return false; }
    z.geschichte = { id, saat: Math.floor(wuerfel(z.saat + "|" + id + "|" + a.nr)() * 4294967296), abend: z.saat, runde: a.runden[id] || 0, wurf: {}, personen: {}, intro: null };
    Object.keys(d.wuerfel || {}).forEach((t) => wurfFuer(z, d, t));
    besetze(z, d);
    return true;
  }
  function wuerfeln(z, topf) {
    const d = von(z);
    if (!d) return false;
    abend(z).nr += 1;
    Object.keys(d.wuerfel || {}).filter((t) => !topf || t === topf).forEach((t) => wurfFuer(z, d, t));
    return true;
  }
  function person(z, p, id) {
    const d = von(z), g = z.geschichte;
    if (!d || !(d.personen || {})[p] || !name(z, id) || g.personen[p] === id) return false;
    const andere = Object.keys(g.personen).find((q) => q !== p && g.personen[q] === id);
    if (andere) g.personen[andere] = g.personen[p];
    g.personen[p] = id;
    return true;
  }
  function blaettern(z, nr) {
    const d = von(z), g = z.geschichte;
    if (!d) return false;
    const n = nr === "ende" ? "ende" : Math.max(0, Math.min((d.intro || []).length, Math.floor(Number(nr) || 0)));
    if (g.intro === n) return false;
    g.intro = n;
    return true;
  }
  const beginnt = (z) => { // erste Nacht oder Tag: ab jetzt zählt die Geschichte als gespielt
    const g = z.geschichte;
    if (!g || g.los) return;
    const a = abend(z);
    g.los = true; g.intro = "ende";
    a.gespielt = a.gespielt.filter((x) => x !== g.id).concat(g.id);
    a.runden[g.id] = (a.runden[g.id] || 0) + 1;
    a.gezogen = [];
    const viele = a.personen.concat(Object.keys(g.personen).map((p) => g.personen[p]));
    a.personen = viele.length > z.leute.length - 3 ? viele.slice(-3) : viele;
  };
  // Nach jeder Aktion: Lücken in der Besetzung schließen, abgelaufene Ereignisse streichen.
  function pflege(alt, z) {
    const d = von(z);
    if (z.geschichte && !d) z.geschichte = null;
    if (d) { besetze(z, d); if (z.phase !== "einrichten") beginnt(z); }
    if (z.schicksal && z.schicksal.length && alt.phase !== z.phase) {
      if (z.phase === "nacht") z.schicksal = z.schicksal.filter((e) => e.dauer !== "tag");
      else if (alt.phase === "nacht") z.schicksal = z.schicksal.filter((e) => e.dauer !== "nacht");
      if (z.phase === "ende") z.schicksal = [];
    }
  }

  /* ---------- Schicksalswürfel ---------- */
  // Für das klassische Spiel. Nie Rollen, Stimmen oder Leben anfassen, nie jemanden verraten, nie den Platz wechseln.
  const ALLGEMEIN = [
    { titel: "Flüstertag", text: "Bis zum Abend wird nur geflüstert. Wer laut wird, trinkt einen Schluck.", dauer: "tag" },
    { titel: "Das verbotene Wort", text: "Wer heute Werwolf sagt, trinkt einen Schluck. Umschreiben ist erlaubt.", dauer: "tag" },
    { titel: "Fragestunde", text: "{zufall} darf heute nur in Fragen sprechen. Oder etwa nicht?", dauer: "tag" },
    { titel: "Höflicher Tag", text: "Heute wird gesiezt. Auch beim Beschuldigen. Vor allem beim Beschuldigen.", dauer: "tag" },
    { titel: "Königliche Hoheit", text: "{zufall} wird heute nur mit Eure Majestät angesprochen.", dauer: "tag" },
    { titel: "Linkshänder", text: "Bis zum Abend trinken alle nur mit links. Wer es vergisst, trinkt gleich noch einen.", dauer: "tag" },
    { titel: "Dritte Person", text: "{zufall} spricht heute von sich selbst nur beim eigenen Namen.", dauer: "tag" },
    { titel: "Prost der Lebenden", text: "Alle Lebenden stoßen einmal an und sehen sich dabei tief in die Augen. Jemand hier lügt.", dauer: "tag" },
    { titel: "Schnarchkonzert", text: "Nach dem Hinlegen schnarchen alle dreimal laut. Dann ist Ruhe, und die Nacht geht weiter.", dauer: "nacht" },
    { titel: "Gute Nacht", text: "Vor dem Einschlafen wünscht jeder der Person links eine gute Nacht. Es könnte die letzte sein.", dauer: "nacht" },
    { titel: "Ehrenwort", text: "Wer für den Rest der Runde Ehrenwort sagt, trinkt einen Schluck. Ehrenwort.", dauer: "runde" }
  ];
  const ereignisse = (z) => { const d = von(z); return d && d.ereignisse && d.ereignisse.length ? d.ereignisse : ALLGEMEIN; };
  const wuerfelAn = (z) => { const o = (z.optionen || {}).schicksal; return o === true || (o !== false && !!von(z)); };
  const abends = (z) => !!(z.getan.urteil || z.phase === "einrichten");
  function auswahl(z, spaet) {
    const schl = (e, i) => (von(z) ? z.geschichte.id : "klassisch") + "." + i, weg = ((z.abend || {}).ereignisse || []);
    const passt = ereignisse(z).map((e, i) => ({ e, k: schl(e, i) })).filter((x) => x.e.dauer === "runde" || x.e.dauer === (spaet ? "nacht" : "tag"));
    const frisch = passt.filter((x) => !weg.includes(x.k));
    return frisch.length ? frisch : passt;
  }
  // Ein Vorschlag je Tag, mal vor dem Gespräch, mal vor der Nacht.
  function schicksalDran(z, stelle) {
    if (!wuerfelAn(z) || z.getan.schicksal || !z.tag) return false;
    const spaet = wuerfel(z.saat + "|" + z.partie + "|schicksal|" + z.tag)() < 0.4 && ereignisse(z).some((e) => e.dauer === "nacht");
    return stelle === (spaet ? "nacht" : "tag");
  }
  function schicksal(z) {
    if (z.phase === "nacht" || z.phase === "ende" || z.morgenOffen || !z.leute.length) return false;
    const a = abend(z), l = auswahl(z, abends(z));
    if (!l.length) return false;
    a.nr += 1;
    const w = wuerfel(z.saat + "|" + z.partie + "|ereignis|" + a.nr), x = nimm(l, w), da = z.leute.filter((p) => p.lebt);
    // Was sofort erledigt ist ("Alle trinken einen Schluck"), soll nicht die ganze Runde als Regel am Handy stehen.
    const lang = x.e.dauer !== "runde" || /\b(ende|bis|vorbei|runde|spiels?)\b/i.test(x.e.text);
    const e = { titel: "", text: "", dauer: lang ? x.e.dauer : abends(z) ? "nacht" : "tag", klang: x.e.klang || null, wurf: 1 + Math.floor(w() * 6) }, daten = { zufall: da.length ? nimm(da, w).name : "jemand" };
    e.titel = fuelle(z, x.e.titel, daten); e.text = fuelle(z, x.e.text, daten);
    a.ereignisse = a.ereignisse.concat(x.k);
    if (a.ereignisse.filter((k) => k.split(".")[0] === x.k.split(".")[0]).length > ereignisse(z).length) a.ereignisse = a.ereignisse.filter((k) => k.split(".")[0] !== x.k.split(".")[0]).concat(x.k);
    z.schicksal = (z.schicksal || []).filter((y) => y.dauer !== e.dauer).concat(e);
    z.getan.schicksal = true;
    z.letztesSchicksal = e;
    return true;
  }

  /* ---------- Schritte der Führung ---------- */
  const W = (s) => ({ art: "ueberspringen", schritt: s });
  function besetzung(z) {
    const d = von(z), g = lauf(z);
    return { personen: Object.keys(d.personen || {}).map((p) => ({ p, was: d.personen[p], id: g.personen[p] || null, name: name(z, g.personen[p]) })), leute: z.leute.map((p) => ({ id: p.id, name: p.name })), wurf: g.wurf };
  }
  // Zusätzliche Schritte. stelle: wahl | vorspiel | tag | nacht. null = hier nichts.
  function extra(z, stelle) {
    if (stelle === "wahl") {
      if (!z.getan.geschichte && !z.geschichte && alle().length) return { id: "geschichte", titel: "Was spielen wir?", sag: null, oeffne: { art: "geschichte", daten: { liste: liste(z), vorschlag: null } }, knopf: "Spiel aussuchen", weg: { art: "geschichte", id: null }, weg_knopf: "Klassisch",
        wieso: "Klassisch ist das normale Dorf und am besten für die erste Runde. Die Geschichten haben dieselben Regeln und dieselben Karten, nur viel mehr Unsinn." };
      if (von(z) && !z.getan.besetzung && !z.geschichte.los) return { id: "besetzung", titel: von(z).titel, sag: null, aktion: { art: "erledigt", schritt: "besetzung" }, knopf: "Passt so", anpassen: { art: "besetzung", daten: besetzung(z) },
        hinweis: Object.keys(von(z).personen || {}).length ? "Hauptfiguren: " + besetzung(z).personen.map((p) => p.name + " (" + p.was + ")").join(", ") + "." : null, wieso: "Diese Leute kommen in der Geschichte vor. Mit ihrer Karte hat das nichts zu tun. Tippe auf Ändern, um andere zu nehmen oder den Text neu zu würfeln." };
      return null;
    }
    if (stelle === "vorspiel") {
      const g = z.geschichte, l = von(z) ? intro(z) : [];
      if (!g || g.intro === "ende" || !l.length || g.intro >= l.length) return null;
      const weg = { art: "intro", nr: "ende" };
      if (g.intro == null) return { id: "intro-0", titel: von(z).titel, sag: null, aktion: { art: "intro", nr: 0 }, knopf: "Vorhang auf", weg, weg_knopf: "Ohne Geschichte los", hinweis: "Du liest vor, der Fernseher macht Bild und Ton dazu.", wieso: "Erst die Seite vorlesen, dann auf Weiter tippen: Danach kommt am Fernseher, was gerade erzählt wurde." };
      const s = l[g.intro];
      return { id: "intro-" + s.nr, titel: von(z).titel, sag: s.text, aktion: { art: "intro", nr: s.nr }, knopf: "Weiter", weg, weg_knopf: "Geschichte überspringen", wieso: "Vorlesen, kurz warten, weiter. Seite " + s.nr + " von " + s.von + ".", erzaehlen: { nr: s.nr, von: s.von, klang: s.klang, stimmung: s.stimmung, bild: s.bild, wirkung: s.wirkung } };
    }
    if (!schicksalDran(z, stelle) || !auswahl(z, abends(z)).length) return null;
    return { id: "schicksal", titel: "Der Schicksalswürfel", sag: "Moment. Das Schicksal möchte auch noch etwas sagen.", aktion: { art: "schicksal" }, knopf: "Würfeln", weg: W("schicksal"), weg_knopf: "Heute nicht", wieso: "Der Fernseher würfelt eine alberne Regel aus. An Rollen und Stimmen ändert sie nichts." };
  }

  const beide = (r) => (r.echt && r.echt !== r.name ? r.name + " (" + r.echt + ")" : r.name);
  const beideMehr = (z) => { const r = rolle(z, "wolf"); return r.echt ? r.mehrzahl + " (Werwölfe)" : "Werwölfe"; };
  // Auf dem Tisch liegen die normalen Karten: Ohne den echten Namen wacht niemand auf.
  function mitNamen(z, id, text) {
    const e = karteEcht(id), wie = [e.name, e.mehrzahl].filter(Boolean).map((x) => x.toLowerCase());
    return wie.some((x) => text.toLowerCase().includes(x)) ? text : (id === "wolf" ? e.mehrzahl : e.name) + "! " + text;
  }
  const siegtext = (z, team, sonst) => {
    const g = gruppe(z);
    if (!von(z)) return sonst;
    return team === "dorf" ? gross(g.wer) + (g.mehrzahl ? " haben" : " hat") + " gewonnen" : team === "wolf" ? rolle(z, "wolf").echt ? gross("die Werwölfe haben gewonnen") : sonst : sonst;
  };
  function oeffne(z, o) {
    if (!o || !von(z)) return o;
    const n = Object.assign({}, o, { daten: Object.assign({}, o.daten) }), id = o.rolle || (o.art === "jaeger" ? "jaeger" : /^(hauptmann|nachfolge)$/.test(o.art) ? "hauptmann" : null);
    if (o.art === "sieger") n.daten.auswahl = o.daten.auswahl.map((a) => Object.assign({}, a, { text: siegtext(z, a.team, a.text) }));
    if (!id) return n;
    const r = rolle(z, id);
    if (!r.echt) return n;
    Object.assign(n.daten, { echt: r.echt, bild: r.bild, rolle: r.name });
    if (n.daten.titel === r.echt) n.daten.titel = beide(r);
    if (o.art === "hexe" && traenke(z)) n.daten.traenke = traenke(z);
    if (o.art === "kartenwahl") n.daten.karten = o.mitte.map((m, i) => { const k = rolle(z, m); return Object.assign({}, o.daten.karten[i], { name: beide(k), bild: k.bild, kurz: k.kurz }); });
    return n;
  }
  // Der Kern sagt selbst "Augen zu", zweimal hintereinander klingt nach Stottern.
  const ohneAugen = (t) => t.replace(/\s+(Und )?Augen zu[.!]$/i, "");
  // "Die Klasse hat gewonnen!" steht schon in der Überschrift.
  const siegsatz = (z, team) => { const t = satz(z, "sieg_" + team, { nr: 0 }); return t && (t.replace(/^(Gewonnen|[^.!?]{3,40} (hat|haben) (gewonnen|überlebt))[!.]\s+(?=\S)/, "") || t); };
  // Klarstellen nur, wenn der Satz es nicht selbst sagt: Nach einem Witz über Zimmerpalmen soll niemand rätseln.
  const niemandTot = (t) => t && (/gestorben|am leben|alle leben|leben noch|alle (noch )?da\b|keiner (tot|fehlt)|fehlt keiner|vollzählig/i.test(t) ? t : t + " Heute Nacht ist niemand gestorben!");
  const todNr = (z) => (z.verlauf || []).filter((v) => v.art === "tod").length;
  const todSaetze = (z, tote) => tote.map((t, i) => satz(z, "tod", { name: t.name, nr: todNr(z) + i }));

  // Kleidet einen fertigen Schritt von leit_kern.js ein.
  function kleide(z, s) {
    const jetzt = (z.schicksal || []).filter((e) => (/^(nacht|daemmern)$/.test(s.id) ? (s.id === "nacht" ? e.dauer !== "tag" : e.dauer === "nacht" && /aufwach|morgen/i.test(e.text)) : /^(diskussion|abstimmen)$/.test(s.id) && e.dauer !== "nacht")).map((e) => "Schicksal: " + e.text);
    if (jetzt.length) s.hinweis = [].concat(s.hinweis || [], jetzt);
    const d = von(z);
    if (!d) return s;
    const g = gruppe(z), Wer = gross(g.wer), m = /^(ruf|tat|zu)-(.+)$/.exec(s.id), p = /^(jaeger|nachfolge)-/.exec(s.id);
    const zeige = (id) => { const r = rolle(z, id); if (r.echt) { s.echt = "Karte: " + r.echt; s.bild = r.bild; } return r; };
    s.oeffne = oeffne(z, s.oeffne); s.anpassen = s.anpassen && s.anpassen.rolle ? oeffne(z, s.anpassen) : s.anpassen;
    if (m) {
      const id = m[2], e = d.rollen && d.rollen[id];
      const r = zeige(id);
      if (!r.echt || !e) return s;
      const titel = id === "wolf" ? beideMehr(z) : beide(r);
      s.titel = m[1] === "ruf" ? titel + " wecken" : m[1] === "tat" ? titel + ": Wahl eintragen" : titel + ": wieder schlafen";
      if (m[1] === "zu") { if (e.zu) s.sag = mitNamen(z, id, fuelle(z, e.zu)); }
      else if (/erkennt euch/.test(s.sag || "")) s.sag = r.mehrzahl + ", unsere Werwölfe, wacht auf, öffnet die Augen und erkennt euch.";
      else if (e.ruf) s.sag = mitNamen(z, id, fuelle(z, e.ruf));
      return s;
    }
    if (p) {
      const wer = (s.wer[0] || {}).name;
      if (p[1] === "jaeger") { const r = zeige("jaeger"); if (r.echt) s.sag = wer + ", du bist der Jäger. Beruf: " + r.name + ". Auf wen zielst du zum Abschied?"; }
      else { const r = zeige("hauptmann"); if (r.echt) { s.titel = "Neue Wahl: " + beide(r); s.sag = wer + ", wem gibst du dein Amt?"; } }
      return s;
    }
    const plus = (art, rest, daten) => { const t = satz(z, art, daten); return t ? t + (rest ? " " + rest : "") : null; };
    switch (s.id) {
      case "vortag": s.sag = Wer + (g.mehrzahl ? " versammeln" : " versammelt") + " sich. Schon heute wird abgestimmt."; break;
      case "nacht": { const t = plus("nacht", "", { nr: z.nacht }); if (t) s.sag = ohneAugen(t) + " " + String(s.sag).replace(/^Es wird Nacht\. /, ""); break; }
      case "daemmern": s.sag = plus("morgen", "Köpfe hoch, Augen auf!", { nr: z.nacht }) || s.sag; break;
      case "tote": {
        const t = s.wer.length ? todSaetze(z, s.wer) : [niemandTot(satz(z, "keine_toten", { nr: z.tag }))];
        if (t.every(Boolean)) s.sag = t.join(" ");
        break;
      }
      case "hauptmann": {
        const r = zeige("hauptmann");
        if (r.echt) { s.titel = beide(r) + " wählen"; s.sag = "Wir wählen einen Hauptmann. Bei uns heißt das: " + r.name + ". Diese Stimme zählt doppelt. Wer soll es sein? Bei drei zeigen alle."; }
        break;
      }
      case "diskussion": s.titel = Wer + (g.mehrzahl ? " diskutieren" : " diskutiert"); s.sag = plus("diskussion", "") || s.sag; break;
      case "abstimmen": { const t = plus("abstimmen", ""); if (t) s.sag = /\bdrei\b/i.test(t) ? t : t + " Ich zähle bis drei, dann zeigen alle gleichzeitig auf eine Person."; break; }
      case "sieg": {
        const team = s.team || (/Werwölfe/.test(s.titel) ? "wolf" : /Das Dorf hat/.test(s.titel) ? "dorf" : null);
        if (team) { s.titel = siegtext(z, team, s.titel); s.sag = s.titel + "! " + (siegsatz(z, team) || ""); s.sag = s.sag.trim(); }
        else if (/Das Dorf/.test(s.sag || "")) s.sag = "Stille. Niemand ist mehr übrig.";
        break;
      }
      case "ende": s.titel = siegtext(z, (z.sieger || {}).team, s.titel); break;
    }
    return s;
  }

  /* ---------- Fernseher ---------- */
  function stand(z, o) {
    const g = lauf(z), d = von(z);
    if (d) {
      o.geschichte = { id: g.id, wurf: g.wurf, namen: namen(z), intro: typeof g.intro === "number" ? g.intro : null };
      if (o.sieger) o.sieger = Object.assign({}, o.sieger, { text: siegtext(z, o.sieger.team, o.sieger.text) });
    }
    if (z.schicksal && z.schicksal.length) o.schicksal = z.schicksal.map((e) => ({ titel: e.titel, text: e.text, dauer: e.dauer }));
    return o;
  }
  const titelbefehl = (z) => { const d = von(z); return d ? { was: "geschichte", id: d.id, titel: d.titel, unter: d.unter, farbe: d.farbe, wurf: z.geschichte.wurf, namen: namen(z) } : { was: "geschichte", id: null }; };
  // l = fertige Befehle des Kerns ohne "stand".
  function befehle(alt, neu, a, l) {
    const vorher = lauf(alt), d = von(neu);
    if ((vorher || d) && oeffentlich(titelbefehl(alt)) !== oeffentlich(titelbefehl(neu))) l.push(titelbefehl(neu));
    if (a.art === "schicksal") { const e = neu.letztesSchicksal; l.push({ was: "schicksal", wurf: e.wurf, titel: e.titel, text: e.text, dauer: e.dauer, klang: e.klang }); }
    if (!d) return l;
    const wie = (id) => neu.leute.find((p) => p.id === id) || { name: "", tod: null, marken: {} };
    if (a.art === "intro") {
      const nr = neu.geschichte.intro, s = intro(neu)[nr - 1];
      if (nr === "ende") l.push({ was: "intro_ende" });
      else if (!nr) l.push(Object.assign({ was: "intro", nr: 0, von: d.intro.length, titel: d.titel, unter: d.unter }, a.still ? { still: true } : {}));
      else l.push(Object.assign({ was: "intro" }, s, a.still ? { still: true, klang: null, wirkung: null } : {}));
    } else if (vorher && vorher.intro !== "ende" && neu.geschichte.intro === "ende" && neu.geschichte.los) l.unshift({ was: "intro_ende" });
    let tot = todNr(alt), letzter = null;
    l.forEach((b) => {
      let t = null;
      if (b.was === "szene") {
        if (b.id === "nacht") { t = satz(neu, "nacht", { nr: alt.nacht }); if (t && b.satz) t = ohneAugen(t) + " " + b.satz; }
        else if (b.id === "morgen") t = satz(neu, "morgen", { nr: neu.nacht });
        else if (b.id === "tag" && a.art === "diskussion") t = satz(neu, "diskussion", { nr: neu.tag });
      } else if (b.was === "tod") {
        const w = (wie(b.id).tod || {}).warum, nr = tot++;
        // Tagsüber nur sagen, was ohnehin alle gesehen haben. Morgens immer derselbe Topf, sonst verriete der Satz das Gift.
        if (a.art === "tote") t = satz(neu, "tod", { name: b.name, nr });
        else if (b.grund === "jaeger") t = satz(neu, "schuss", { name: wie(a.id).name || "Jemand", opfer: b.name, nr });
        else if (b.grund === "liebe") t = satz(neu, "liebe", { name: b.name, opfer: letzter || wie(a.id).name || "jemand", nr });
        else if (w === "urteil") t = satz(neu, "urteil", { name: b.name, nr: neu.tag });
        letzter = b.name;
      } else if (b.was === "urteil") { tot++; letzter = b.name; t = satz(neu, "urteil", { name: b.name, nr: neu.tag }); }
      else if (b.was === "aufdecken") {
        const p = wie(b.id), art = !(p.tod && p.tod.warum === "urteil") && !(p.marken && p.marken.stimmlos) ? null : (b.karte || {}).team === "wolf" ? "schuldig" : (b.karte || {}).team === "dorf" ? "unschuldig" : null;   // nur die Karte zählt: Wer heimlich verwandelt wurde, bleibt geheim
        t = art && satz(neu, art, { name: b.name, nr: neu.tag });
      } else if (b.was === "ende") { b.text = siegtext(neu, b.sieger, b.text); if (b.sieger === "dorf" || b.sieger === "wolf") t = siegsatz(neu, b.sieger); }
      else if (b.was === "text" && b.titel === "Ein stiller Morgen") b.text = niemandTot(satz(neu, "keine_toten", { nr: neu.tag })) || b.text;
      else if (b.was === "text" && /^Das Dorf /.test(b.text || "")) { const g = gruppe(neu); b.text = gross(g.wer) + (/konnte/.test(b.text) ? (g.mehrzahl ? " konnten" : " konnte") + " sich nicht einigen." : (g.mehrzahl ? " haben" : " hat") + " es sich anders überlegt."); }
      else if (b.was === "text" && b.titel === "Hauptmann") { const r = rolle(neu, "hauptmann"); if (r.echt) b.titel = beide(r); }
      else if (b.was === "rolle_wacht" && b.titel) { const r = rolle(neu, a.rolle); if (r.echt) b.titel = a.rolle === "wolf" ? beideMehr(neu) : beide(r); }
      if (t) b.satz = t;
    });
    return l;
  }

  WW.GESCHICHTE = { liste, datei, von, intro, rolle, traenke, gruppe, satz, fuelle, merken, erinnern, ereignisse, ALLGEMEIN,
    kern: { waehle, wuerfeln, person, blaettern, schicksal, pflege, extra, kleide, oeffne, stand, befehle, abend } };
  if (typeof module !== "undefined" && module.exports) module.exports = WW;
})();
