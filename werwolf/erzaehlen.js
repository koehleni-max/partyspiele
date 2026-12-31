/* Geschichten am Handy: Moduswahl, Besetzung, große Vorleseansicht, Geschichtenklänge, Schicksalswürfel, Erklärfilm.
   Rechnen tut WW.GESCHICHTE (leitung/geschichte.js), hier steht nur Oberfläche. pult.js reicht seine Bausteine als H herein.
   Grundsatz: Fehlt etwas (Geschichte, Bild, Klangliste), läuft das klassische Spiel ohne Lücke weiter. */
(function () {
  "use strict";
  const WW = window.WW = window.WW || {};

  // Ein Satz je Zeile liest sich laut viel leichter. Abkürzungen und Zahlen ("Nr. 1", "64. Mal") trennen nicht.
  function saetze(t) {
    const aus = []; let rest = "";
    String(t || "").replace(/([.!?…][“"»]?)\s+/g, "$1\n").split("\n").forEach((s) => {
      rest = rest ? rest + " " + s : s;
      if (/(?:^|\s)(?:\d+|Nr|Dr|Hr|Fr|St|ca|bzw|[A-Za-zÄÖÜäöü])\.$/.test(rest)) return;
      aus.push(rest); rest = "";
    });
    if (rest) aus.push(rest); return aus;
  }

  WW.ERZAEHLEN = function (H) {
    const { e, zeichen, blatt, schliesse, hinweis, brumm } = H, G = () => WW.GESCHICHTE || null;
    const sicher = (f, sonst) => { try { const r = f(); return r === undefined || r === null ? sonst : r; } catch (x) { console.error("Geschichte", x); return sonst; } };
    const liste = () => (G() ? sicher(() => G().liste(H.z() || undefined), []) : []);
    const aktuell = () => { const z = H.z(); return z && z.geschichte && G() ? sicher(() => G().von(z), null) : null; };
    const da = () => liste().length > 0;
    const szene = (g, was) => { if (WW.GBILDER && !(WW.GBILDER[g.id] || []).includes("szene-" + (was || "nacht"))) return ""; return "bild/g/" + g.id + "/szene-" + (was || "nacht") + ".webp"; };

    /* ---------- Karten in der Fassung der Geschichte, der echte Name bleibt immer dabei (echt) ---------- */
    const erst = (x) => (x && typeof x === "object" ? x.bild : x) || null;
    function rolle(k, wer) {
      if (!k || !aktuell()) return k; const r = sicher(() => WW.LEIT.karte(k.id, H.z(), wer), null); if (!r || !r.echt) return k;
      return Object.assign({}, r, { ersatz: erst(r.ersatz) || k.bild });
    }
    const echtZeile = (k) => (k && k.echt ? e("span.echtname", "Karte: " + k.echt) : null);
    const traenke = () => (aktuell() ? sicher(() => G().traenke(H.z()), null) : null);

    /* ---------- Moduswahl ---------- */
    let wahl = null;                                                               // null = noch nichts angetippt
    const vorwahl = () => { const z = H.z(), P = H.P(), l = liste(); if (z.geschichte) return z.geschichte.id; if (!P.runden || !l.length) return "klassisch"; return (l.find((g) => !g.gespielt) || l[0]).id; };
    function kachel(id, titel, unter, bild, farbe, marke) {
      const an = wahl === id, b = e("button.kachel" + (an ? ".an" : "") + (marke ? ".war" : ""), [e("span.kw", [e("b", titel), e("span", unter), marke && e("small", marke)])], () => { wahl = id; brumm(12); H.zeichne(); }, { "aria-pressed": an });
      b.style.setProperty("--farbe", farbe || "#3a2618"); const i = new Image(); i.alt = ""; i.decoding = "async"; i.onerror = () => i.remove(); if (bild) { i.src = bild; b.prepend(i); } return b;
    }
    function modusSeite() {
      if (wahl === null) wahl = vorwahl(); const l = liste(), g = l.find((x) => x.id === wahl); if (wahl !== "klassisch" && !g) wahl = "klassisch";
      const fertig = (id) => { if (H.gesperrt()) return; const vor = H.z().geschichte; brumm(20);
        if (!vor || vor.id !== id) H.tun({ art: "geschichte", id: id === "klassisch" ? null : id }, true);
        wahl = null; laden(); if (H.z().geschichte) H.gehe("besetzung"); else H.weiter(); };
      return [e(".kopf", [e("button.k", { html: zeichen("winkel") }, () => { wahl = null; H.zurueckVonModus(); }, { "aria-label": "Zurück" }), e(".wo", "Was spielen wir?")]),
        e(".rollt.kacheln", [
          kachel("klassisch", "Klassisch", "Das Dorf und seine Werwölfe. Am besten für die erste Runde.", "bild/dorf-nacht.webp", "#22304a"),
          e("button.k.filmknopf", [{ html: zeichen("film") }, "Neue dabei? Erklärfilm zeigen"], film),
          l.map((x) => kachel(x.id, x.titel, x.unter, szene(x), x.farbe, x.gespielt ? "heute schon gespielt" : null)) ]),
        e(".dock.modusdock", [l.length > 1 && e("button.k.wuerfelknopf", [{ html: zeichen("wuerfel") }, e("span", "Überrasch mich")], () => fertig("zufall")), e("button.k.haupt", g ? "Diese Geschichte" : "Klassisch spielen", () => fertig(wahl))])];
    }

    /* ---------- Besetzung ---------- */
    const name = (id) => { const p = H.z().leute.find((x) => x.id === id); return p ? p.name : "?"; };
    function besetzungSeite() {
      const z = H.z(), g = aktuell(); if (!g) { setTimeout(() => H.weiter(), 0); return [e(".rollt")]; }
      const pers = Object.keys(g.personen || {}), w = (z.geschichte && z.geschichte.wurf) || {}, topf = Object.keys(w);
      const bild = e(".titelbild", [e("div", [e("h1", g.titel), e("p", g.unter)])]); bild.style.setProperty("--farbe", g.farbe || "#3a2618"); const i = new Image(); i.alt = ""; i.onerror = () => i.remove(); if (szene(g)) { i.src = szene(g); bild.prepend(i); }
      return [e(".kopf", [e("button.k", { html: zeichen("winkel") }, () => { wahl = z.geschichte.id; H.gehe("geschichte"); }, { "aria-label": "Andere Geschichte" }), e(".wo", "Besetzung")]),
        e(".rollt", [bild,
          pers.length ? [e("h2", "Die Hauptfiguren"), e("p.fein", "Tippe an, um jemand anderen zu nehmen.", null, { style: "margin-bottom:8px" }), e(".stapel", pers.map((p) => e("button.zeile.figur", [e("span.wort", [e("span", g.personen[p]), e("b", name((z.geschichte.personen || {})[p]))]), e("span.stand", "Ändern")], () => tauschen(p, g.personen[p]))))] : null,
          topf.length ? [e("h2", "Das ist heute gewürfelt"), e("p.fein", "Kommt so in der Geschichte vor. Antippen würfelt ein Stück neu.", null, { style: "margin-bottom:8px" }), e(".stapel", topf.map((t) => e("button.zeile.wurf", [{ html: zeichen("wuerfel") }, e("span.wort", e("span.wert", w[t]))], () => { brumm(20); H.tun({ art: "wuerfeln", topf: t }); }, { "aria-label": "Neu würfeln: " + w[t] })))] : null ]),
        e(".dock.modusdock", [e("button.k.wuerfelknopf", [{ html: zeichen("wuerfel") }, e("span", "Neu würfeln")], () => { brumm([20, 60, 20]); H.tun({ art: "wuerfeln" }); }), e("button.k.haupt", "Passt so", () => { if (H.gesperrt()) return; brumm(18); H.passt(); })])];
    }
    function tauschen(p, wofuer) {
      blatt(() => { const z = H.z(), jetzt = (z.geschichte.personen || {})[p];
        return { titel: "Wer spielt das?", innen: [e("p", wofuer), e(".zwei", z.leute.map((x) => e("button.k" + (x.id === jetzt ? ".an" : ""), x.name, () => {
          schliesse(); H.tun({ art: "person", p, id: x.id }); }, { "aria-pressed": x.id === jetzt })))] }; });
    }

    /* ---------- Vorlesen ---------- */
    const klangname = (id) => { const k = (WW.KLANGLISTE || []).find((x) => x.id === id); return k ? k.name : null; };
    const istLesen = (s) => !!s && /^intro-\d+$/.test(s.id) && !!aktuell();
    // Die Hauptfiguren golden, damit beim Vorlesen niemand über einen Namen stolpert
    function mitNamen(t) {
      const z = H.z(), n = Object.values((z.geschichte && z.geschichte.personen) || {}).map(name).filter((x) => x && x !== "?").sort((a, b) => b.length - a.length); if (!n.length) return [t];
      return t.split(new RegExp("(" + n.map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")")).filter(Boolean).map((x) => (n.includes(x) ? e("b", x) : x));
    }
    // Erst vorlesen, dann drücken: "Weiter" löst Bild und Klang DIESER Seite aus, das Handy zeigt schon die nächste
    function leseSeite(s) {
      const g = aktuell(), x = s.erzaehlen || {}, nr = x.nr || +s.id.slice(6), alle = sicher(() => G().intro(H.z()), []), von = x.von || alle.length || 1, vorher = nr > 1 ? alle[nr - 2] || {} : {}, kn = x.klang && klangname(x.klang), vn = vorher.klang && (klangname(vorher.klang) || "Klang");
      const weg = () => H.frage("Geschichte überspringen?", "Der Fernseher geht zurück zum Bild, das Spiel geht sofort weiter.", "Überspringen", () => H.tun(s.weg || { art: "intro", nr: "ende" }), "Weiterlesen");
      const feld = e(".lesetext" + (nr ? "" : ".auftakt"), nr ? saetze(s.sag).map((t) => e("p", mitNamen(t))) : [e("h1", g.titel), e("p", g.unter), e("p.fein", "Alle sitzen, alle haben etwas zu trinken? Dann lies jede Seite laut vor und drück danach den roten Knopf. Bild und Ton kommen von selbst.")]);
      const los = () => { if (H.gesperrt()) return; brumm(18); H.tun(s.aktion); };
      const r = e(".lese", [
        e(".lesekopf", [e("span.punkte", Array.from({ length: von }, (_, n) => e("i" + (n + 1 < nr ? ".da" : n + 1 === nr ? ".hier" : ""))), { role: "img" }), e("button.k.leise", "Überspringen", weg)]),
        feld,
        e(".lesefuss", [vn ? e("button.k.nochmal", [{ html: zeichen("glocke") }, e("span", vn + " noch mal")], () => { brumm(12); H.sende({ was: "klang", id: vorher.klang }); }) : e(".nochmal.leerzeile"),
          e(".leseknoepfe", [!nr ? e("button.k.zurueck", { html: zeichen("winkel") }, () => { if (!H.gesperrt()) H.gehe("besetzung"); }, { "aria-label": "Zurück zur Besetzung" }) : Object.assign(e("button.k.zurueck", { html: zeichen("winkel") }, () => { if (!H.gesperrt()) { brumm(12); H.tun({ art: "intro", nr: nr - 2, still: true }); } }, { "aria-label": "Eine Seite zurück" }), { disabled: nr <= 1 }),
            e("button.k.haupt", nr ? [e("span", [nr >= von ? "Fertig erzählt" : "Weiter", kn && e("small", "dann: " + kn)])] : s.knopf || "Vorhang auf", los)]) ]) ]);
      r.style.setProperty("--farbe", g.farbe || "#3a2618"); const b = szene(g, x.bild === "tag" ? "tag" : "nacht"); if (b) r.style.setProperty("--szene", "url(" + b + ")");
      requestAnimationFrame(() => anpassen(feld)); return [r];
    }
    // Der Kern zählt erledigte Seiten: Seite n steht da, wenn n-1 erledigt sind, die davor also bei n-2. Auch für die Zurück-Geste
    const blaettereZurueck = (s) => { const nr = +s.id.slice(6); if (nr > 1) H.tun({ art: "intro", nr: nr - 2, still: true }); else if (!nr) H.gehe("besetzung"); };
    // So groß wie möglich; erst unter 25 px wird gescrollt
    function anpassen(feld) { if (!feld || !feld.isConnected) return; let g = 44; feld.classList.remove("bricht"); do feld.style.fontSize = g + "px"; while ((feld.scrollHeight > feld.clientHeight + 1 || feld.scrollWidth > feld.clientWidth + 1) && --g >= 25); feld.classList.toggle("bricht", feld.scrollWidth > feld.clientWidth + 1); }
    addEventListener("resize", () => anpassen(document.querySelector(".lesetext")));
    if (document.fonts) document.fonts.ready.then(() => anpassen(document.querySelector(".lesetext")));

    /* ---------- Bühne: Würfel, Film, Klänge ---------- */
    let laeuftFilm = false;
    const filmVorbei = () => { if (laeuftFilm) schliesse(); };                    // der Fernseher meldet das Ende selbst
    function film() {
      if (!H.tvDa()) return hinweis("Der Film läuft am Fernseher. Der hört gerade nicht.");
      H.sende({ was: "film", an: true }); laeuftFilm = true;
      blatt(() => ({ titel: "Der Film läuft", innen: [e("p", "Alle schauen auf den Fernseher. Danach geht es hier weiter.")], fuss: [e(".stapel", [e("button.k.haupt", "Film ist vorbei", () => { schliesse(); }), ])] }), () => { laeuftFilm = false; H.sende({ was: "film", an: false }); });
    }
    const wuerfelAn = () => { const o = H.z().optionen.schicksal; return o === true || (o !== false && !!aktuell()); };
    const wuerfelUm = () => (wuerfelAn() ? false : aktuell() ? "geschichte" : true);
    function schicksal() {
      if (H.gesperrt()) return; const z = H.z();
      if (z.phase === "einrichten" || z.phase === "ende") return hinweis("Gewürfelt wird erst, wenn das Spiel läuft."); if (z.phase === "nacht") return hinweis("Nachts wird nicht gewürfelt."); if (z.morgenOffen) return hinweis("Erst die Toten verkünden, dann würfeln.");
      if (!H.tun({ art: "schicksal" })) hinweis("Heute fällt dem Würfel nichts mehr ein.");
    }
    const DAUER = { nacht: "Gilt für die nächste Nacht.", tag: "Gilt bis zum Abend.", runde: "Gilt für die ganze Runde." };
    // Der Fernseher rollt den Würfel, das Handy zeigt den Text zum Vorlesen
    function schicksalZeigen(x) {
      brumm([30, 60, 30, 60, 80]); blatt(() => ({ titel: x.titel, innen: [e(".schicksal", [e("p.sag", x.text), DAUER[x.dauer] && e("p.fein", DAUER[x.dauer])])], fuss: [e("button.k.haupt", "Vorgelesen", schliesse, { style: "width:100%" })] }));
    }
    const gilt = () => { const l = sicher(() => WW.LEIT.fuerFernseher(H.z()).schicksal, []); return Array.isArray(l) && l.length ? e("p.merk", ["Es gilt: ", l.map((x, i) => [i ? ", " : "", e("button.regel", x.titel, () => schicksalZeigen(x))])]) : null; };
    // Die Klangliste der Klangabteilung, gruppiert; Klänge der laufenden Geschichte zuerst, die der anderen gar nicht
    function klanggruppen() {
      const l = WW.KLANGLISTE; if (!Array.isArray(l) || !l.length) return null; const g = aktuell(), aus = [];
      const dazu = (t, x) => { let r = aus.find((a) => a[0] === t); if (!r) aus.push(r = [t, []]); r[1].push(x); };
      if (g) l.filter((x) => x.geschichte === g.id).forEach((x) => dazu(g.titel, x)); l.filter((x) => !x.geschichte).forEach((x) => dazu(x.gruppe || "Klänge", x)); return aus;
    }

    /* ---------- Bilder der gewählten Geschichte vorab, einzeln und erst nach einer Atempause ---------- */
    let geladen = "";
    function laden() {
      const g = aktuell(); if (!g || geladen === g.id) return; geladen = g.id;
      setTimeout(() => { const z = H.z(); [szene(g), szene(g, "tag")].concat(Object.keys(g.rollen || {}).map((r) => sicher(() => WW.LEIT.karte(r, z).bild, null))).filter(Boolean).forEach((p) => { new Image().src = p; }); }, 400);
    }
    const stufe = () => { wahl = null; };
    return { da, liste, aktuell, rolle, echtZeile, traenke, modusSeite, besetzungSeite, istLesen, leseSeite, blaettereZurueck, film, klanggruppen, klangname, filmVorbei, laden, stufe, schicksal, schicksalZeigen, wuerfelAn, wuerfelUm, gilt, saetze };
  };
  WW.ERZAEHLEN.saetze = saetze;
})();
