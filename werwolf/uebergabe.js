/* Werwolf, Weitergeben: Vollbild-Ansichten für die Person, die nachts das Handy vor die Nase bekommt. Gehört der Abteilung uebergabe.
   WW.UEBERGABE.zeigen(art, daten) -> Promise(Ergebnis | null). Schnittstelle: scratchpad/werwolf/leitung/UEBERGABE.md
   Grundsatz: Geheimes steht nur im Dokument, solange es zu sehen sein soll. Kein Ton, kein Vibrieren. */
(function(){ "use strict";
const WW = window.WW = window.WW || {};
const HALTEN = 1500, WALL = 3, MERKER = "ww-uebergabe", ABBRUCH = {abbruch:true};
const h = document.documentElement;

/* ---------- Kleine Helfer ---------- */
function el(tag, klasse, ...kinder){
  const e = document.createElement(tag);
  if (klasse) e.className = klasse;
  if (tag === "button"){ e.type = "button"; e.classList.add("ug-b"); }
  for (const k of kinder) if (k != null && k !== false) e.append(k);
  return e;
}
const pause = ms => new Promise(r => setTimeout(r, ms));
const bildZeile = () => new Promise(r => { let fertig = false; const f = () => { if (!fertig){ fertig = true; r(); } }; requestAnimationFrame(() => requestAnimationFrame(f)); setTimeout(f, 120); });
const nurPerson = p => ({ id:p.id, name:String(p.name == null ? "?" : p.name).trim() || "?" });
const merker = { setzen(art){ try { localStorage.setItem(MERKER, JSON.stringify({art, zeit:Date.now()})); } catch(e){} },
  weg(){ try { localStorage.removeItem(MERKER); } catch(e){} },
  lesen(){ try { const m = JSON.parse(localStorage.getItem(MERKER)); return m && Date.now() - m.zeit < 7200000 ? m : null; } catch(e){ return null; } } };

/* Schrift so groß wie möglich: data-max bis data-min, dann darf umbrochen werden */
function passt(wurzel){
  for (const e of wurzel.querySelectorAll("[data-max]")){
    const max = +e.dataset.max, min = +e.dataset.min;
    e.classList.remove("ug-bricht", "ug-notbruch");
    let g = max;
    e.style.fontSize = g + "px";
    const zuGross = () => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1 && e.dataset.hoch;
    while (g > min && zuGross()) e.style.fontSize = (g -= 1) + "px";
    if (!zuGross()) continue;
    e.classList.add("ug-bricht");                        // eine Zeile reicht nicht: zwei Zeilen an Lücke oder Bindestrich, wieder so groß es geht
    const kasten = e.closest(".ug-name"), klein = kasten || max < 30 ? 14 : 24;
    const eng = () => e.scrollWidth > e.clientWidth + 1 || e.clientHeight > (kasten ? kasten.clientHeight - 6 : parseFloat(e.style.fontSize) * 2.5);
    for (const not of [false, true]){                    // nur ein einzelnes überlanges Wort darf mitten im Wort brechen
      e.classList.toggle("ug-notbruch", not);
      g = kasten ? Math.min(max, 20) : max; e.style.fontSize = g + "px";
      while (g > klein && eng()) e.style.fontSize = (g -= 1) + "px";
      if (!eng()) break;
    }
  }
}
const gross = (text, max, min, klasse) => { const e = el("div", "ug-gross " + (klasse || ""), text); e.dataset.max = max; e.dataset.min = min; return e; };

/* ---------- Der Mantel: schwarze Fläche über allem ---------- */
let farbe = null, farbeAlt = "";
let lauf = null;                                          // der eine offene Durchgang

/* Zurück-Geste: ein kleiner Wall aus Verlaufseinträgen. Jeder Schritt zurück wird sofort wieder nach vorn geholt;
   das braucht, anders als neue Einträge, kein frisches Antippen. */
const wallTiefe = s => s && s.wwUebergabe || 0;
function wallBauen(){ try { for (let i = wallTiefe(history.state) + 1; i <= WALL; i++) history.pushState({wwUebergabe:i}, ""); } catch(e){} }
let abbau = null;
window.addEventListener("popstate", e => {
  if (abbau){ e.stopImmediatePropagation(); const f = abbau; abbau = null; f(); return; }
  if (!lauf) return;
  e.stopImmediatePropagation();
  const t = wallTiefe(e.state);
  if (t < WALL) try { history.go(WALL - t); } catch(x){}
}, true);
function wallAbbauen(){
  const t = wallTiefe(history.state);
  if (!t) return Promise.resolve();
  return new Promise(fertig => { abbau = fertig; try { history.go(-t); } catch(e){} setTimeout(() => { if (abbau === fertig) abbau = null; fertig(); }, 500); });
}

class Lauf {
  constructor(art, licht){
    this.art = art; this.sperre = 0; this.aus = false;
    this.abbruch = new Promise((_, nein) => { this.stopp = () => nein(ABBRUCH); });
    this.abbruch.catch(() => {});
    this.w = el("div", "ug" + (licht === "warm" ? " ug-warm" : ""));
    this.w.id = "ug"; this.w.setAttribute("role", "dialog"); this.w.setAttribute("aria-modal", "true"); this.w.setAttribute("aria-label", "Handy weitergegeben");
    this.platz = el("div", "ug-platz"); this.w.append(this.platz);
    this.ecke = siegel(() => this.stopp(), "klein"); this.w.append(this.ecke);
    this.hoerer = [];
    const an = (ziel, was, f, o) => { ziel.addEventListener(was, f, o); this.hoerer.push(() => ziel.removeEventListener(was, f, o)); };
    // Doppeltippen: kurz nach jedem Wechsel zählt kein Tipp, sonst träfe der zweite schon die nächste Ansicht
    an(this.w, "click", e => { if (performance.now() < this.sperre){ e.stopPropagation(); e.preventDefault(); } }, true);
    for (const was of ["contextmenu", "dragstart", "selectstart", "dblclick", "gesturestart"]) an(this.w, was, e => e.preventDefault());
    an(document, "visibilitychange", () => { if (document.hidden) this.verdecken(); else this.sperre = Math.max(this.sperre, performance.now() + 400); });
    an(window, "pagehide", () => this.verdecken());
    let r = 0; const neu = () => { cancelAnimationFrame(r); r = requestAnimationFrame(() => passt(this.w)); };
    an(window, "resize", neu); an(screen.orientation || window, "change", neu);
    an(window, "keydown", e => { if (e.key === "Escape" || e.key === "BrowserBack"){ e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    if (document.fonts) document.fonts.ready.then(neu);
    if (!h.classList.contains("ug-offen")){ farbe = document.querySelector('meta[name="theme-color"]'); farbeAlt = farbe && farbe.content; }
    if (farbe) farbe.content = "#000000";
    h.classList.add("ug-offen"); (document.body || h).append(this.w);
    merker.setzen(art);
  }
  /* eine Ansicht zeigen und auf ihre Antwort warten; bau(antwort) liefert die drei Teile */
  ansicht(klasse, bau, ruhe = 350){
    let antwort; const p = new Promise(r => antwort = r);
    this.beimVerdecken = null;
    const s = el("div", "ug-s " + klasse), {kopf, mitte, fuss} = bau(antwort, s);
    s.append(el("div", "ug-kopf", ...[].concat(kopf || [])), el("div", "ug-mitte", ...[].concat(mitte || [])));
    if (fuss) s.append(el("div", "ug-fuss", ...[].concat(fuss)));
    this.platz.replaceChildren(s); this.sperre = performance.now() + ruhe; passt(s);
    return Promise.race([p, this.abbruch]);
  }
  /* Handy gesperrt oder App gewechselt: schwarze Fläche, die Auswahl darunter bleibt (unsichtbar) stehen */
  verdecken(){
    if (this.aus || this.schloss || this.deckel) return;
    if (this.beimVerdecken) this.beimVerdecken();
    const d = this.deckel = deckelFlaeche(() => { d.remove(); this.deckel = null; this.platz.hidden = false; this.sperre = performance.now() + 350; passt(this.platz); });
    this.platz.hidden = true; this.w.append(d); this.sperre = 0;
  }
  async zu(){
    if (this.aus) return; this.aus = true;
    this.platz.replaceChildren(); this.ecke.remove(); if (this.deckel) this.deckel.remove();
    await wallAbbauen(); merker.weg();
  }
  weg(){
    this.hoerer.forEach(f => f()); this.w.remove();
    const nichts = e => { e.stopPropagation(); e.preventDefault(); };   // ein nachgereichter Tipp zählt nicht für das Pult
    window.addEventListener("click", nichts, true); setTimeout(() => window.removeEventListener("click", nichts, true), 280);
    if (lauf && lauf !== this) return;                    // die nächste Ansicht liegt schon
    lauf = null; h.classList.remove("ug-offen");
    if (farbe) farbe.content = farbeAlt;
  }
}
function deckelFlaeche(f){
  const b = el("button", "ug-deckel", el("span", "ug-deckel-gross", "Antippen"), el("span", "ug-deckel-klein", "wenn das Handy vor dir ist"), el("span", "ug-deckel-fuss", "Spielleitung: Siegel oben halten = zurück"));
  b.addEventListener("click", f, {once:true}); return b;
}

/* ---------- Siegel: 1,5 Sekunden halten ---------- */
function siegel(fertig, art){
  const b = el("button", "ug-siegel ug-siegel-" + art);
  b.setAttribute("aria-label", "Nur für die Spielleitung: anderthalb Sekunden halten");
  b.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle class="ug-ring" cx="50" cy="50" r="46" pathLength="100"/></svg><i></i>';
  halten(b, HALTEN, fertig, () => { b.classList.remove("ug-kurz"); void b.offsetWidth; b.classList.add("ug-kurz"); });
  b.append(el("span", "ug-siegel-tipp", "Halten"));
  return b;
}
/* dauer 0: melde Druck und Loslassen (Karte ansehen), sonst: nach dauer einmal fertig */
function halten(b, dauer, fertig, los){
  let zeit = 0, x = 0, y = 0, finger = null, durch = false;
  const ende = () => {
    // Erst beim Loslassen weiter: sonst träfe derselbe Finger schon einen Knopf des Pults, das darunter auftaucht
    if (durch){ durch = false; finger = null; b.classList.remove("ug-haelt", "ug-durch"); fertig(); return; }
    if (finger == null) return; finger = null; clearTimeout(zeit); b.classList.remove("ug-haelt"); if (los) los(); };
  b.addEventListener("pointerdown", e => {
    if (finger != null || e.button) return;
    e.preventDefault(); finger = e.pointerId; x = e.clientX; y = e.clientY;
    try { b.setPointerCapture(finger); } catch(z){}
    b.classList.add("ug-haelt");
    if (!dauer) fertig(); else zeit = setTimeout(() => { durch = true; b.classList.add("ug-durch"); const t = b.querySelector(".ug-siegel-tipp"); if (t) t.textContent = "Loslassen"; }, dauer);
  });
  b.addEventListener("pointermove", e => { if (e.pointerId === finger && !durch && Math.hypot(e.clientX - x, e.clientY - y) > 70) ende(); });
  for (const w of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(w, e => { if (e.pointerId === finger) ende(); });
  b.loslassen = ende;
}

/* ---------- Bausteine ---------- */
function knopf(text, f, klasse){ const b = el("button", "ug-knopf " + (klasse || ""), el("span", "", text)); b.addEventListener("click", f); return b; }
/* In einer Geschichte heißt die Rolle anders als die Karte auf dem Tisch: Beides muss dastehen */
const echt = k => k && k.echt ? el("p", "ug-echt", "Karte: " + k.echt) : null;
const titel = (t, max) => t ? gross(t, max || 38, 20, "ug-titel") : null;
const satz = t => t ? el("p", "ug-satz", t) : null;

function karteBild(k){
  const r = el("div", "ug-karte");
  const ohne = () => { r.classList.add("ug-ohnebild"); r.replaceChildren(el("b", "", (k.name || "?").slice(0, 1))); };
  if (k.bild){ const i = el("img"); i.alt = ""; i.draggable = false; i.onerror = () => { if (k.ersatz && i.dataset.zweit !== "1"){ i.dataset.zweit = "1"; i.src = k.ersatz; } else ohne(); }; i.src = k.bild; r.append(i); } else ohne();
  return r;
}

/* Namen wählen. Eine Person: ein Tipp genügt, dann kommt "Sicher?". Mehrere: antippen und wieder abwählen. */
async function waehlen(l, d){
  const leute = (d.leute || []).map(nurPerson), zu = new Set([].concat(d.gesperrt == null ? [] : d.gesperrt));
  const frei = leute.filter(p => !zu.has(p.id)).length, zahl = Math.max(1, Math.min(d.zahl || 1, frei || 1)), min = Math.min(d.min == null ? zahl : d.min, zahl);
  const vorgabe = d.satz || "Tipp " + zahlwort(zahl) + " Namen an.";
  let wahl = [];
  for (;;){
    const ruf = await l.ansicht("ug-wahl" + (leute.length > 12 ? " ug-voll" : ""), antwort => {
      const zweispaltig = leute.length > 6, reihen = Math.ceil(leute.length / (zweispaltig ? 2 : 1));
      const liste = el("div", "ug-liste" + (zweispaltig ? " ug-zwei" : "")); liste.style.setProperty("--reihen", reihen);
      liste.style.setProperty("--reihen-quer", Math.ceil(leute.length / (leute.length > 10 ? 3 : 2)));
      if (leute.length > 10) liste.classList.add("ug-drei");
      const weiter = zahl > 1 ? knopf("Weiter", () => wahl.length >= min && wahl.length && antwort("wahl"), "ug-ja") : null;
      const stand = zahl > 1 ? el("p", "ug-satz") : null;
      const malen = () => {
        for (const b of liste.children) b.classList.toggle("ug-an", wahl.includes(b.person));
        if (weiter) weiter.classList.toggle("ug-aus", !wahl.length || wahl.length < min);
        if (stand){ const fehlt = zahl - wahl.length; stand.textContent = !wahl.length ? vorgabe : fehlt === 1 ? "Noch eine Person." : fehlt > 1 ? "Noch " + zahlwort(fehlt) + " Personen." : "Passt es so? Dann weiter."; }
      };
      let laeuft = false;
      for (const p of leute){
        const n = gross(p.name, zweispaltig ? 24 : 32, zweispaltig ? 20 : 24), b = el("button", "ug-name", n); b.person = p;
        if (zu.has(p.id)){ b.classList.add("ug-zu"); b.disabled = true; n.dataset.max = zweispaltig ? 20 : 26; b.append(el("small", "", d.grund || "geht nicht")); }
        b.addEventListener("click", () => {
          if (laeuft) return;
          if (wahl.includes(p)) wahl = wahl.filter(x => x !== p);
          else { if (wahl.length >= zahl) return; wahl = [...wahl, p]; }
          malen();
          if (wahl.length === zahl){ laeuft = true; setTimeout(() => antwort("wahl"), 180); }   // kurz sehen lassen, was getroffen wurde
        });
        liste.append(b);
      }
      malen();
      const fuss = [];
      if (d.zurueck) fuss.push(knopf("Zurück", () => antwort("zurueck"), "ug-nein"));
      if (d.keiner) fuss.push(knopf(d.keiner, () => { wahl = []; malen(); antwort("keiner"); }, "ug-nein"));
      if (weiter) fuss.push(weiter);
      return { kopf:[titel(d.titel), stand || satz(vorgabe)], mitte:leute.length ? liste : satz("Niemand steht zur Wahl."), fuss:fuss.length ? fuss : null };
    });
    if (ruf === "zurueck") return null;
    if (ruf === "keiner"){ if (await sicher(l, d.keinerFrage || d.keiner + "?", [], "Ja")) return []; wahl = []; continue; }
    if (await sicher(l, d.frage || "{name}?", wahl.map(p => p.name), d.ja || "Ja")) return wahl;
    if (zahl === 1) wahl = [];
  }
}
const zahlwort = n => ["keinen", "einen", "zwei", "drei", "vier", "fünf", "sechs"][n] || String(n);

/* "Sicher?": der Name riesig, Ja ganz unten beim Daumen. Kurz gesperrt, damit ein Doppeltipp nichts bestätigt. */
function sicher(l, frage, namen, ja){
  return l.ansicht("ug-sicher", antwort => {
    const mitte = []; const [vor, nach] = frage.includes("{name}") ? frage.split("{name}") : [frage, ""];
    if (!namen.length) mitte.push(gross(frage, 52, 28, "ug-wer"));
    else {
      if (vor.trim()) mitte.push(el("p", "ug-frage", vor.trim()));
      namen.forEach((n, i) => { if (i) mitte.push(el("p", "ug-frage", "und")); mitte.push(gross(n, 76, namen.length > 1 ? 34 : 46, "ug-wer")); });
      if (nach.trim()) mitte.push(el("p", "ug-frage", nach.trim()));
    }
    return { kopf:el("p", "ug-satz", "Sicher?"), mitte, fuss:[knopf("Nein, zurück", () => antwort(false), "ug-nein"), knopf(ja, () => antwort(true), "ug-ja")] };
  }, 600);
}

/* Karte nur sehen, solange der Daumen liegt; danach "weiter" */
function halteKarte(l, name, holeKarte, weiterText, oben){
  return l.ansicht("ug-ansehen", (antwort, s) => {
    const feld = el("div", "ug-buehne"), griff = el("button", "ug-griff", el("span", "", "Hier halten")), weiter = knopf(weiterText, () => antwort(true), "ug-ja ug-unsichtbar");
    const rueck = () => { feld.replaceChildren(karteBild({name:"", bild:"bild/karte-rueck.webp"}), el("div", "ug-rolle", gross("Verdeckt", 40, 24, "ug-wer"), el("p", "ug-satz", "Daumen unten auf das Feld legen und liegen lassen."))); passt(feld); };
    let ab = 0;
    halten(griff, 0, () => {
      const k = holeKarte() || {name:"Keine Karte"}; ab = performance.now();
      feld.replaceChildren(karteBild(k), el("div", "ug-rolle", gross(k.name, k.echt ? 40 : 52, 26, "ug-wer"), echt(k), satz(k.kurz))); passt(feld);
    }, () => { rueck(); if (performance.now() - ab > 500){ weiter.classList.remove("ug-unsichtbar"); griff.firstChild.textContent = "Noch mal halten"; } });
    l.beimVerdecken = () => griff.loslassen();
    rueck(); setTimeout(() => passt(s), 0);
    return { kopf:[oben ? el("p", "ug-satz", oben) : null, gross(name || "Deine Karte", 40, 22, "ug-titel")], mitte:feld, fuss:[weiter, griff] };
  });
}

/* Ende: nichts verrät mehr, was gewählt wurde. Nur das gehaltene Siegel führt zum Pult. */
function schloss(l, t, s){
  l.ecke.hidden = true; l.schloss = true;
  return l.ansicht("ug-schloss", antwort => ({
    kopf:null, mitte:[gross(t || "Augen zu", 64, 34, "ug-wer"), el("p", "ug-satz", s || "Gib das Handy zurück."), siegel(() => antwort(true), "gross"), el("p", "ug-fein", "Spielleitung: Siegel halten")] }), 0);
}

/* ---------- Die Ansichten ---------- */
const WAHL = {
  woelfe:      { titel:"Wen holt ihr?", satz:"Zeigt stumm. Einer tippt.", frage:"{name} holen?", ja:"Ja", keiner:"Niemanden", keinerFrage:"Heute niemanden holen?", alle:"Augen zu" },
  amor:        { titel:"Wer verliebt sich?", zahl:2, frage:"{name} verlieben?", ja:"Ja" },
  beschuetzer: { titel:"Wen beschützt du?", frage:"{name} beschützen?", ja:"Ja", grund:"gestern schon" },
  jaeger:      { titel:"Wen nimmst du mit?", frage:"{name} mitnehmen?", ja:"Ja", keiner:"Niemanden", keinerFrage:"Niemanden mitnehmen?" },
  verzaubern:  { titel:"Wen verzauberst du?", zahl:2, frage:"{name} verzaubern?", ja:"Ja" },
  markieren:   { titel:"Wen wählst du?", frage:"{name} wählen?", ja:"Ja" },
  vorbild:     { titel:"Wer ist dein Vorbild?", frage:"{name} als Vorbild?", ja:"Ja" },
  tauschen:    { titel:"Mit wem tauschst du?", frage:"Mit {name} tauschen?", ja:"Ja", keiner:"Nicht tauschen", keinerFrage:"Nicht tauschen?" },
  waehlen:     { titel:"Wen wählst du?" }
};
const GLEICH = { sehen:"seherin", opfer:"woelfe", heilen_gift:"hexe", schuetzen:"beschuetzer", verlieben:"amor", nurwach:"text" };
const ANSICHT = {};
for (const art in WAHL) ANSICHT[art] = async (l, d) => {
  if (art === "tauschen" && d.karten) return ANSICHT.kartenwahl(l, d);
  return { ids:(await waehlen(l, {...WAHL[art], ...d})).map(p => p.id) };
};

ANSICHT.seherin = async (l, d) => {
  const [p] = await waehlen(l, { titel:"Wen willst du sehen?", frage:"Karte von {name} ansehen?", ja:"Ja, ansehen", ...d, zahl:1, min:1, keiner:null });
  let zeigen = true;
  for (;;){
    const ruf = await l.ansicht("ug-ansehen", antwort => {
      if (!zeigen) return { kopf:gross(p.name, 44, 22, "ug-titel"), mitte:el("div", "ug-buehne", karteBild({bild:"bild/karte-rueck.webp"}), el("div", "ug-rolle", gross("Verdeckt", 40, 24, "ug-wer"))), fuss:[knopf("Noch mal ansehen", () => antwort("auf"), "ug-nein"), knopf("Fertig", () => antwort("fertig"), "ug-ja")] };
      const k = (typeof d.karte === "function" ? d.karte(p.id) : (d.karten || {})[p.id]) || {name:"Keine Karte eingetragen"};
      const uhr = setTimeout(() => antwort("zu"), 20000), ende = w => { clearTimeout(uhr); antwort(w); };   // liegt sie zu lange offen, deckt sie sich selbst zu
      l.beimVerdecken = () => ende("zu");
      return { kopf:[gross(p.name, 44, 22, "ug-titel"), el("p", "ug-satz", "hat diese Karte:")], mitte:el("div", "ug-buehne", karteBild(k), el("div", "ug-rolle", gross(k.name, k.echt ? 40 : 56, 26, "ug-wer"), echt(k), satz(k.kurz))), fuss:knopf("Verdecken, fertig", () => ende("fertig"), "ug-ja") };
    });
    if (ruf === "fertig") return { ids:[p.id] };
    zeigen = ruf === "auf";
  }
};

ANSICHT.hexe = async (l, d) => {
  const bekannt = d.opfer !== undefined, opfer = d.opfer ? nurPerson(d.opfer) : null, leute = (d.leute || []).map(nurPerson);
  let heilen = d.gerettet && opfer ? opfer : null, gift = d.vergiftet ? nurPerson(d.vergiftet) : null;
  for (;;){
    const ruf = await l.ansicht("ug-hexe", antwort => {
      const trank = (art, text, voll, kann, wer) => {
        const eigen = d.traenke && d.traenke[art];            // die Geschichte gibt den Tränken eigene Namen
        const b = el("button", "ug-trank" + (wer ? " ug-an" : "") + (kann ? "" : " ug-aus")), i = el("img");
        i.alt = ""; i.draggable = false; i.src = "bild/trank-" + art + (voll ? "" : "-leer") + ".webp"; i.onerror = () => i.remove();
        b.append(i, el("b", "", text), wer ? gross(wer.name, 22, 14, "ug-trank-wer") : el("small", "", !voll ? "Trank ist leer" : kann ? eigen && eigen.name ? "mit: " + eigen.name : "einmal im Spiel" : "geht jetzt nicht"));
        b.disabled = !kann; b.addEventListener("click", () => antwort(art)); return b;
      };
      const einer = d.beide === false, kannH = !!d.heilen && (!bekannt || !!opfer) && !(einer && gift), kannG = !!d.gift && !(einer && heilen);
      const kopf = !bekannt ? gross("Was willst du tun?", 40, 24, "ug-titel") : !opfer ? [el("p", "ug-satz", "Heute Nacht trifft es"), gross("niemanden", 60, 30, "ug-wer")]
        : opfer.id === d.ich ? [el("p", "ug-satz", "Heute Nacht trifft es"), gross("dich selbst", 60, 30, "ug-wer")] : [el("p", "ug-satz", "Heute Nacht trifft es"), gross(opfer.name, 64, 42, "ug-wer")];
      return { kopf, mitte:el("div", "ug-traenke", trank("heil", heilen ? "Gerettet" : "Retten", !!d.heilen, kannH, heilen), trank("gift", gift ? "Vergiftet" : "Töten", !!d.gift, kannG, gift)),
        fuss:heilen || gift ? [el("p", "ug-fein", "Doch nicht? Trank noch mal antippen."), knopf("Fertig", () => antwort("fertig"), "ug-ja")] : knopf("Nichts tun", () => antwort("nichts"), "ug-nein ug-hoch") };
    });
    if (ruf === "fertig") break;
    if (ruf === "nichts"){ if (await sicher(l, "Heute nichts tun?", [], "Ja")) break; }
    else if (ruf === "heil"){
      if (heilen) heilen = null;
      else if (opfer){ if (await sicher(l, "{name} retten?", [opfer.id === d.ich ? "Dich selbst" : opfer.name], "Ja, retten")) heilen = opfer; }
      else { const w = await waehlen(l, { titel:"Wen rettest du?", leute:(d.alle || leute), frage:"{name} retten?", ja:"Ja, retten", zurueck:true }); if (w) heilen = w[0]; }
    } else if (gift) gift = null;
    else {
      const w = await waehlen(l, { titel:"Wen tötest du?", leute:leute.filter(p => p.id !== d.ich && !(opfer && p.id === opfer.id) && !(heilen && p.id === heilen.id)), frage:"{name} töten?", ja:"Ja, töten", zurueck:true });
      if (w) gift = w[0];
    }
  }
  return { heilen:heilen ? heilen.id : null, gift:gift ? gift.id : null };
};

ANSICHT.verliebte = async (l, d) => {
  const [a, b] = (d.paar || d.leute || []).map(nurPerson);
  const zeige = () => l.ansicht("ug-liebe", antwort => { const herz = el("img", "ug-herz"); herz.src = "bild/herz.webp"; herz.alt = "und"; herz.onerror = () => herz.replaceWith(el("p", "ug-frage", "und"));
    return { kopf:titel(d.titel || "Ihr seid verliebt"), mitte:[gross(a ? a.name : "?", 60, 28, "ug-wer"), herz, gross(b ? b.name : "?", 60, 28, "ug-wer")], fuss:[el("p", "ug-satz", d.satz || "Stirbt einer von euch, stirbt der andere mit."), knopf("Verstanden", () => antwort(true), "ug-ja")] }; });
  await zeige();
  // die zweite Hälfte sitzt oft woanders: schwarze Fläche für den Weg, dann dasselbe noch einmal
  const auch = await l.ansicht("ug-schloss", antwort => ({ mitte:[gross("Jetzt auch der anderen Person zeigen", 40, 28, "ug-wer ug-umbruch")], fuss:[knopf("Beide haben es gesehen", () => antwort(false), "ug-nein"), knopf("Noch mal zeigen", () => antwort(true), "ug-ja")] }));
  if (auch) await zeige();
  return { gesehen:true };
};

ANSICHT.janein = async (l, d) => {
  for (;;){
    const ja = await l.ansicht("ug-sicher", antwort => ({ mitte:[gross(d.titel || "Ja oder nein?", 52, 28, "ug-wer ug-umbruch"), satz(d.satz)], fuss:[knopf(d.nein || "Nein", () => antwort(false), "ug-nein ug-hoch"), knopf(d.ja || "Ja", () => antwort(true), "ug-ja ug-hoch")] }));
    if (await sicher(l, ja ? d.ja || "Ja" : d.nein || "Nein", [], "Ja, so ist es")) return { ja };
  }
};

ANSICHT.text = async (l, d) => {
  await l.ansicht("ug-text", antwort => { const b = d.bild ? el("img", "ug-herz") : null; if (b){ b.src = d.bild; b.alt = ""; b.onerror = () => b.remove(); }
    return { mitte:[b, gross(d.titel || "Du bist wach", 52, 28, "ug-wer ug-umbruch"), satz(d.satz)], fuss:knopf(d.knopf || "Verstanden", () => antwort(true), "ug-ja") }; });
  return { gesehen:true };
};

ANSICHT.karte = async (l, d) => { await halteKarte(l, d.person && d.person.name, () => typeof d.karte === "function" ? d.karte(d.person && d.person.id) : d.karte, "Gemerkt, fertig"); return { gesehen:true }; };

ANSICHT.kartenwahl = async (l, d) => {
  const karten = d.karten || [];
  for (;;){
    const nr = await l.ansicht("ug-kartenwahl", antwort => ({ kopf:[titel(d.titel || "Welche Karte willst du?"), satz(d.satz || "Tipp eine an.")],
      mitte:el("div", "ug-karten", ...karten.map((k, i) => { const b = el("button", "ug-kwahl", karteBild(k), gross(k.name, 24, 15)); b.addEventListener("click", () => antwort(i)); return b; })),
      fuss:d.keiner ? knopf(d.keiner, () => antwort(-1), "ug-nein") : null }));
    if (nr < 0 ? await sicher(l, d.keiner + "?", [], "Ja") : await sicher(l, "{name} nehmen?", [karten[nr].name], "Ja")) return { nr };
  }
};

/* Handy verteilt zufällig: Name -> "Ich bin Lena" -> halten -> weitergeben. Wer gerade fehlt, kommt am Ende dran. */
ANSICHT.verteilen = async (l, d) => {
  const alle = (d.leute || []).map(nurPerson), gesehen = new Set(d.gesehen || []);
  let reihe = alle.filter(p => !gesehen.has(p.id));
  const stand = () => ({ gesehen:alle.filter(p => gesehen.has(p.id)).map(p => p.id), offen:alle.filter(p => !gesehen.has(p.id)).map(p => p.id) });
  try {
    while (reihe.length){
      const p = reihe[0], oben = (gesehen.size + 1) + " von " + alle.length;
      const da = await l.ansicht("ug-weiter", antwort => ({ kopf:el("p", "ug-satz", oben), mitte:[el("p", "ug-frage", "Gib das Handy an"), gross(p.name, 84, 48, "ug-wer"), el("p", "ug-satz", "Nur du schaust hin.")],
        fuss:[reihe.length > 1 ? knopf("Ist gerade nicht da", () => antwort(false), "ug-leise") : null, knopf("Ich bin " + p.name, () => antwort(true), "ug-ja ug-hoch")] }), 700);
      if (!da){ reihe = [...reihe.slice(1), p]; continue; }
      await halteKarte(l, p.name, () => typeof d.karte === "function" ? d.karte(p.id) : (d.karten || {})[p.id], "Gemerkt, weitergeben", oben);
      gesehen.add(p.id); reihe = reihe.slice(1);
      if (d.jetzt) try { d.jetzt(p.id); } catch(e){ console.error(e); }
    }
  } catch(e){ if (e !== ABBRUCH) throw e; return Object.assign(stand(), {[HART]:true}); }
  return stand();
};
const HART = Symbol("abgebrochen");                       // abgebrochen, aber mit Zwischenstand

/* ---------- Öffentlich ---------- */
async function zeigen(art, daten){
  const d = daten || {}, name = ANSICHT[art] ? art : GLEICH[art];
  if (!name) throw new Error("Weitergeben: unbekannte Ansicht " + art);
  if (lauf) await schliessen();
  const warm = d.licht ? d.licht === "warm" : name === "verteilen" || name === "karte";
  const l = lauf = new Lauf(name, warm ? "warm" : "nacht");
  wallBauen();
  let ergebnis = null;
  try {
    if (d.deckel !== false && name !== "verteilen") await l.ansicht("ug-start", antwort => ({ mitte:deckelFlaeche(() => antwort(true)) }), 250);
    ergebnis = await ANSICHT[name](l, d);
    if (ergebnis[HART]) delete ergebnis[HART];
    else if (name === "verteilen") await schloss(l, "Alle haben ihre Karte", "Gib das Handy der Spielleitung.").catch(e => { if (e !== ABBRUCH) throw e; });
    else await schloss(l, name === "woelfe" ? "Augen zu" : name === "karte" || name === "jaeger" ? "Danke" : "Augen zu").catch(e => { if (e !== ABBRUCH) throw e; });
  } catch(e){ if (e !== ABBRUCH){ console.error(e); } ergebnis = null; }
  await l.zu();
  // erst antworten, zwei Bilder später den Mantel weg: das Pult hat sich dann schon verdeckt gezeichnet
  bildZeile().then(() => l.weg()); lauf = lauf === l ? null : lauf;
  return ergebnis;
}
async function schliessen(){
  const l = lauf; if (!l) return;
  l.stopp(); while (l.w.isConnected) await pause(20);
}
/* Wurde die Seite neu geladen, während jemand anderes das Handy hatte, liegt sofort das Siegel darüber. */
function notfall(){
  const m = merker.lesen(); if (!m) return;
  const l = lauf = new Lauf(m.art, "nacht"); wallBauen();
  schloss(l, "Kurz gestolpert", "Gib das Handy zurück.").catch(() => {}).then(() => l.zu()).then(() => {
    window.dispatchEvent(new CustomEvent("ww-uebergabe-abgebrochen", {detail:{art:m.art}}));
    bildZeile().then(() => l.weg()); if (lauf === l) lauf = null;
  });
}
const vorrat = [];
function bilder(liste){
  for (const p of ["trank-heil", "trank-heil-leer", "trank-gift", "trank-gift-leer", "siegel-wolf", "herz", "karte-rueck"].map(n => "bild/" + n + ".webp").concat(liste || [])){
    if (!p || vorrat.some(i => i.pfad === p)) continue;
    const i = new Image(); i.pfad = p; i.src = p; vorrat.push(i);
  }
}
WW.UEBERGABE = { zeigen, schliessen, bilder, get offen(){ return !!lauf || h.classList.contains("ug-offen"); } };
notfall();
})();
