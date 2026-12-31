// Funk zwischen Handy (Spielleiter-Pult) und Fernseher (Buehne). Klassisches Skript, window.WW.FUNK, ohne Bibliothek, laeuft auch von file://.
//
// FERNSEHER  const { adresse, code, weiter } = WW.FUNK.oeffnen(cb)        cb(zustand) bei jeder Aenderung; der QR zeigt zustand.adresse
//              weiter = true: eine laufende Sitzung geht weiter (kein QR noetig). WW.FUNK.oeffnen(cb, { neu: true }) faengt sicher neu an.
//            WW.FUNK.neuerLeiter()      altes Handy abmelden, neuer Einmalcode -> zustand.adresse, lage "wartet"
// HANDY      await WW.FUNK.verbinden(code)   code aus location.hash (#k=...); ohne code oder nach Neuladen: die gemerkte Sitzung geht weiter
//            WW.FUNK.abgeben()          Leitung abgeben: der Fernseher zeigt von selbst einen neuen QR, dieses Handy endet mit lage "abgemeldet"
// BEIDE      WW.FUNK.senden({ was: ... })    in Reihenfolge, genau einmal, uebersteht Funkloch und Neuladen; true = angenommen
//            const weg = WW.FUNK.an((d, info) => ...)    info = { alt: ms seit dem Absenden, wieder: true = alter Stand nach dem Neuladen, ohne Tusch zeigen }
//            const weg = WW.FUNK.beiZustand(f); WW.FUNK.zustand(); WW.FUNK.gemerkt("fernseher"|"handy") -> gibt es eine Sitzung zum Fortsetzen?
//            WW.FUNK.beenden()          Schluss: Zweige in der Datenbank loeschen, die andere Seite wird abgemeldet
//            WW.FUNK.wach(true|false)   Bildschirm wach halten (Handy)
//            WW.FUNK.wappenBild(zustand.wappen, groesse) -> SVG-Text
// zustand    { seite, lage, adresse, code, wappen: { wort, farbe, zeichen }, gegenueber, offen, ms }
//   lage     aus | wartet (QR zu sehen) | koppelt | verbunden | unterbrochen (verbindet von selbst neu) | abgemeldet (Handy: Rollen loeschen!)
//            nur Handy: benutzt (Code schon vergeben) | abgelaufen (Code gilt nicht mehr) | kein_code | anderswo (in einem anderen Tab offen)
//   gegenueber  die andere Seite hat sich in den letzten 22 s gemeldet (ein gesperrtes Handy schlaeft nur); offen = noch nicht quittierte Befehle; ms = letzte Laufzeit hin und zurueck
//
// Bleibendes (stand, szene, stimmung, wetter, schwarz, uhr, ende) liegt zusaetzlich unter lage/: laedt der Fernseher neu, bekommt er es sofort mit info.wieder,
// auch wenn das Handy gerade in der Tasche steckt. Fluechtiges (Klang, Falle, 3-2-1 ...) verfaellt nach einem Funkloch, statt gesammelt loszuprasseln.
//
// Datenbank  raeume/<code>:   { offen, t } -> { h: kanal } -> { zu: Pruefzahl }          Einmalcode; das erste Handy gewinnt (bedingtes Schreiben)
//            raeume/<kanal>:  { k, h: { n000001: { d, t, w } }, f: { ... }, hq, fq, lage: { stand: { n, d, t } }, lebt: { h, f } }
//            h = vom Handy, f = vom Fernseher, hq/fq = bis dahin ausgefuehrt. Quittiertes wird geloescht. Fehlt k, ist der Kanal zu.
// Rollen gehen NIE ueber diesen Kanal, ausser das Handy deckt sie auf.
(function () {
  "use strict";
  const G = typeof window !== "undefined" ? window : globalThis, WW = G.WW = G.WW || {};
  const DB = "https://partyspiele-huette-default-rtdb.europe-west1.firebasedatabase.app/raeume/";
  const PULS = 8000, WEG_NACH = 22000, FRIST = 6000, FLUECHTIG_MS = 8000, SITZUNG_MS = 16 * 3600e3, CODE_MS = 45 * 60e3, WARTEN = [150, 500, 1000, 2000, 3000];
  const FLUECHTIG = new Set(["klang", "falle", "zaehlen", "erwischt", "rolle_wacht", "taste"]);
  const FACH = { fernseher: "ww-funk-tv", handy: "ww-funk-handy" }, MUELL = "ww-funk-muell";

  // ---------------------------------------------------------------- Kleinkram
  const ZEICHEN = "abcdefghjkmnpqrstuvwxyz23456789";
  function zufall(n) {
    let s = ""; const b = new Uint8Array(n * 2);
    while (s.length < n) { G.crypto.getRandomValues(b); for (const x of b) if (x < 248 && s.length < n) s += ZEICHEN[x % 31]; }
    return s;
  }
  const gueltig = (c) => typeof c === "string" && /^[a-z0-9]{20,40}$/.test(c);
  const schl = (n) => "n" + String(n).padStart(6, "0");
  function pruef(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  const lies = (k) => { try { return JSON.parse(G.localStorage.getItem(k)); } catch (e) { return null; } };
  const merke = (k, w) => { try { if (w == null) G.localStorage.removeItem(k); else G.localStorage.setItem(k, JSON.stringify(w)); } catch (e) { /* privater Modus: dann ohne Gedaechtnis */ } };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  const ZEIT = { ".sv": "timestamp" };

  // ---------------------------------------------------------------- Datenbank. POST mit Methode in der Adresse spart dem Browser die Vorabfrage.
  async function ruf(pfad, art, inhalt, kopf) {
    const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), FRIST);
    try {
      const m = kopf || art === "GET" ? { method: art } : { method: "POST" };
      const a = await fetch(DB + pfad + ".json" + (art === "GET" || kopf ? "" : `?x-http-method-override=${art}&print=silent`),   // bedingtes Schreiben vertraegt print=silent nicht
        Object.assign(m, { signal: ab.signal, cache: "no-store", headers: kopf || {}, body: art === "GET" ? undefined : inhalt === undefined ? "" : JSON.stringify(inhalt) }));
      if (a.status === 412) return { besetzt: true };
      if (!a.ok) { const e = new Error("Datenbank " + a.status); e.status = a.status; throw e; }
      return { wert: art === "GET" ? await a.json() : null, marke: a.headers.get("ETag") };
    } finally { clearTimeout(uhr); }
  }

  // Alte Zweige: gemerkt, bis sie nachweislich weg sind; beim naechsten Start noch einmal, falls ein verspaeteter Schreibvorgang sie wieder angelegt hat
  function wegwerfen(pfad) {
    if (!pfad) return; const l = lies(MUELL) || {}; if (!l[pfad]) { l[pfad] = Date.now(); merke(MUELL, l); }
    ruf(pfad, "DELETE").catch(() => {}); setTimeout(() => ruf(pfad, "DELETE").catch(() => {}), 7000);
  }
  function muellZettel(pfad) { const l = lies(MUELL) || {}; l[pfad] = Date.now(); merke(MUELL, l); }   // erst spaeter loeschen
  async function aufraeumen() {
    for (const [seite, fach] of Object.entries(FACH)) {
      const s = lies(fach); if (s && Date.now() - (s.zuletzt || 0) > SITZUNG_MS && !(Z.seite === seite && S)) { merke(fach, null); [s.kanal, s.code].forEach((p) => p && muellZettel(p)); }
    }
    for (const pfad of Object.keys(lies(MUELL) || {})) {
      if (S && (pfad === S.kanal || pfad === S.code)) continue;
      try { await ruf(pfad, "DELETE"); const l = lies(MUELL) || {}; if (Date.now() - l[pfad] > 60e3) { delete l[pfad]; merke(MUELL, Object.keys(l).length ? l : null); } } catch (e) { return; }   // kein Netz: naechstes Mal
    }
  }

  // ---------------------------------------------------------------- Wappen: beide Seiten rechnen es aus dem Kanal, ein Blick genuegt
  const FARBEN = [["Golden", "#e2b04a", "#3a1a12"], ["Silbern", "#d5dce6", "#24304a"], ["Rot", "#d8463c", "#f0dfb8"], ["Grün", "#6fa65a", "#1c2a18"], ["Blau", "#5b8fd6", "#f0dfb8"], ["Schwarz", "#17130f", "#d9a84e"]];
  const BILDER = [
    ["r Mond", "M62 22a30 30 0 1 0 16 47A25 25 0 0 1 62 22z"], ["r Stern", "M50 18l9 21 23 2-17 15 5 23-20-12-20 12 5-23-17-15 23-2z"], ["r Turm", "M30 22h9v8h7v-8h8v8h7v-8h9v20h-6v34h4v8H32v-8h4V42h-6zM46 84h8V68a4 4 0 0 0-8 0z"],
    ["r Kelch", "M31 22h38c1 20-4 32-15 35v13c8 1 12 4 13 10H33c1-6 5-9 13-10V57c-11-3-16-15-15-35z"], ["r Schlüssel", "M50 18a14 14 0 0 1 5 27v8h12v8H55v5h10v8H55v8H45V45a14 14 0 0 1 5-27zm0 7a7 7 0 1 0 0 14 7 7 0 0 0 0-14z"],
    ["r Hammer", "M27 26h32c8 0 13 4 16 12-7-3-11-2-16 2h-4v44H45V46H27z"], ["r Pilz", "M50 20c20 0 32 14 32 29 0 4-20 5-26 5l3 24c0 6-18 6-18 0l3-24c-6 0-26-1-26-5 0-15 12-29 32-29z"],
    ["r Fisch", "M18 50c14-22 36-24 50-6l14-12v36L68 56c-14 18-36 16-50-6zm17-7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"], ["r Baum", "M50 14l20 26h-9l15 20H56v22H44V60H24l15-20h-9z"], ["r Pfeil", "M50 14l20 24H57v26l9 9v11l-16-11-16 11V73l9-9V38H30z"],
  ];
  function wappen(kanal) {
    const h = pruef("wappen" + kanal), f = FARBEN[h % 6], b = BILDER[(h >>> 8) % 10];
    return { wort: `${f[0]}e${b[0]}`, farbe: f[1], grund: f[2], zeichen: b[1] };
  }
  const wappenBild = (w, groesse) => !w ? "" : `<svg viewBox="0 0 100 112" width="${groesse || 96}" height="${Math.round((groesse || 96) * 1.12)}" role="img" aria-label="${w.wort}"><path d="M6 6h88v50c0 26-18 42-44 52C24 98 6 82 6 56z" fill="${w.grund}" stroke="#d9a84e" stroke-width="4" stroke-linejoin="round"/><path d="M12 12h76v44c0 22-15 36-38 45-23-9-38-23-38-45z" fill="none" stroke="${w.farbe}" stroke-opacity=".45" stroke-width="1.5"/><path d="${w.zeichen}" fill="${w.farbe}" fill-rule="evenodd"/></svg>`;

  // ---------------------------------------------------------------- Zustand
  let S = null;            // Sitzung, liegt auch im Speicher: { code, kanal, ng (letzte vergebene Nummer), ne (bis dahin ausgefuehrt), aus: [{ n, d, um }], zuletzt }
  let lauf = 0;            // jede neue Sitzung zaehlt hoch; Verspaetetes aus einer alten laeuft ins Leere
  let quelle = null, bereit = false, frisch = false, versatz = null, gegen = 0, lebtUm = 0, quittung = 0, quittiert = [], pulsFaellig = false;
  let unterwegs = false, pumpUhr = 0, fehlschlag = 0, stromUhr = 0, stromNr = 0, stromUm = 0, echoBis = 0, lueckeUhr = 0;
  let vorrat = [], kasten = new Map(), tabId = "", gesendetUm = new Map();
  const hoerer = new Set(), melder = new Set();
  const Z = { seite: null, lage: "aus", adresse: null, code: null, wappen: null, gegenueber: false, offen: 0, ms: null };
  const zustand = () => Object.assign({}, Z);
  let letzter = "";
  function melde(neu) {
    if (neu) Object.assign(Z, neu);
    Z.offen = S && S.aus ? S.aus.length : 0; Z.gegenueber = Z.lage === "verbunden" && gegen > 0 && versatz !== null && Date.now() + versatz - gegen < WEG_NACH;
    const t = JSON.stringify([Z.seite, Z.lage, Z.adresse, Z.wappen, Z.gegenueber, Z.offen]); if (t === letzter) return; letzter = t;
    melder.forEach((f) => { try { f(zustand()); } catch (e) { console.error("Funk", e); } });
  }
  const sichern = () => { if (S && Z.seite) { S.zuletzt = Date.now(); merke(FACH[Z.seite], S); } };
  const ich = () => Z.seite === "fernseher" ? "f" : "h", du = () => Z.seite === "fernseher" ? "h" : "f";
  function leeren() {
    lauf++; if (quelle) quelle.close(); quelle = null; clearTimeout(stromUhr); clearTimeout(pumpUhr); clearTimeout(lueckeUhr);
    bereit = false; frisch = true; unterwegs = false; gegen = lebtUm = 0; quittung = 0; quittiert = []; pulsFaellig = false; fehlschlag = 0; stromNr = 0; echoBis = 0; lueckeUhr = 0; vorrat = []; kasten = new Map(); gesendetUm = new Map(); Z.ms = null;
  }
  function sitzung(s) { leeren(); S = s; sichern(); }

  // ---------------------------------------------------------------- Strom: die Datenbank schiebt jede Aenderung her
  function strom(pfad, empfang) {
    const l = lauf; if (quelle) quelle.close(); clearTimeout(stromUhr); bereit = false;
    const q = quelle = new EventSource(DB + pfad + ".json"); stromUm = Date.now();
    const nimm = (art) => (e) => { if (l !== lauf || q !== quelle) return; stromUm = Date.now(); stromNr = 0; let x; try { x = JSON.parse(e.data); } catch (f) { return; } if (x) empfang(art, x.path, x.data); };
    q.addEventListener("put", nimm("put")); q.addEventListener("patch", nimm("patch")); q.addEventListener("keep-alive", () => { stromUm = Date.now(); });
    const ab = () => { if (l === lauf && q === quelle) neuerStrom(pfad, empfang); };
    q.onerror = ab; q.addEventListener("cancel", ab); q.addEventListener("auth_revoked", ab);
  }
  function neuerStrom(pfad, empfang, sofort) {
    if (quelle) quelle.close(); quelle = null; bereit = false; echoBis = 0; if (S && S.kanal) melde({ lage: "unterbrochen" });
    clearTimeout(stromUhr); const l = lauf;
    stromUhr = setTimeout(() => { if (l === lauf) strom(pfad, empfang); }, sofort ? 0 : WARTEN[Math.min(stromNr++, WARTEN.length - 1)]);
  }
  let wieder = null;       // oeffnet den Strom der laufenden Sitzung neu
  const kanalStrom = () => { const k = S.kanal; wieder = (sofort) => neuerStrom(k, kanalDaten, sofort); strom(k, kanalDaten); };

  function kanalDaten(art, pfad, daten) {
    const wege = pfad.split("/").filter(Boolean);
    if (!wege.length && art === "put") {
      if (!daten || !daten.k) return geschlossen();
      // Kennt die Datenbank mehr als dieses Geraet (Speicher verloren), zaehlt die Datenbank
      S.ng = Math.max(S.ng, daten[ich() + "q"] || 0); S.ne = Math.max(S.ne, daten[du() + "q"] || 0);
      bereit = true; fehlschlag = 0; pulsFaellig = true; const l = lauf, erstes = frisch; frisch = false; melde({ lage: "verbunden" });
      if (erstes && Z.seite === "fernseher") { einreihen({ was: "da", fassung: String(WW.FASSUNG || "1") }); wiederholen(daten.lage); }
      if (l !== lauf) return; eintrag("", daten); quittieren(); pumpe(); return;
    }
    if (wege.length || art === "patch") eintrag(wege.join("/"), daten);
  }
  // Zerlegt jede Lieferung bis zu den Blaettern, die hier zaehlen - egal, ob sie als Ganzes, als Zweig oder als Blatt kommt
  function eintrag(pfad, d) {
    if (!pfad) { for (const k in d) eintrag(k, d[k]); return; }
    const [a, b] = pfad.split("/");
    if (a === "k") { if (d == null) geschlossen(); return; }
    if (a === "lebt") {
      if (b === undefined) { for (const k in d || {}) eintrag("lebt/" + k, d[k]); return; }
      if (b === ich()) { if (typeof d === "number" && lebtUm) { versatz = d - (lebtUm + Date.now()) / 2; lebtUm = 0; echoBis = 0; melde(); } } else if (typeof d === "number") { gegen = d; melde(); }
      return;
    }
    if (a === ich() + "q") { if (typeof d === "number") bestaetigt(d); return; }
    if (a === du()) {
      if (b === undefined) { for (const k in d || {}) eintrag(a + "/" + k, d[k]); return; }
      if (d && typeof d.d === "string") herein(+b.slice(1), d);
    }
  }
  function geschlossen() {     // die andere Seite hat aufgeraeumt oder einen neuen Spielleiter geholt
    const k = S && S.kanal, c = S && S.code, seite = Z.seite; leeren(); S = null; wieder = null; merke(FACH[seite], null); wegwerfen(k); if (seite === "fernseher") wegwerfen(c);
    melde({ lage: "abgemeldet", adresse: null, code: null, wappen: null });
  }

  // ---------------------------------------------------------------- Empfang: streng der Reihe nach, jede Nummer einmal
  function herein(n, x) {
    if (n <= S.ne) { quittiert.push(n); quittieren(); return; }
    kasten.set(n, x); leere();
    if (kasten.size && !lueckeUhr) { const l = lauf; lueckeUhr = setTimeout(() => { lueckeUhr = 0; if (l !== lauf || !kasten.size) return; S.ne = Math.min(...kasten.keys()) - 1; leere(); }, 4000); }   // fehlt eine Nummer fuer immer, geht es trotzdem weiter
  }
  function leere() {
    const l = lauf;
    while (kasten.has(S.ne + 1)) {
      const n = S.ne + 1, x = kasten.get(n); kasten.delete(n); S.ne = n; quittiert.push(n); sichern();
      let d; try { d = JSON.parse(x.d); } catch (e) { continue; }
      gegen = Math.max(gegen, x.t || 0);
      liefere(d, { alt: alter(x) }); if (l !== lauf) return;
    }
    if (!kasten.size) { clearTimeout(lueckeUhr); lueckeUhr = 0; }
    quittieren(); melde();
  }
  const alter = (x) => Math.max(0, Math.round((x.w || 0) + (versatz === null ? Date.now() - x.t > 3000 ? Date.now() - x.t : 0 : Date.now() + versatz - x.t)));
  function liefere(d, info) {
    if (!d) return; if (d.was === "_abgeben") { if (Z.seite === "fernseher") neuerLeiter(); return; }
    if (FLUECHTIG.has(d.was) && info.alt > FLUECHTIG_MS) return;
    if (!hoerer.size) { vorrat.push([d, info]); return; }
    hoerer.forEach((f) => { try { f(d, info); } catch (e) { console.error("Funk", d.was, e); } });
  }
  function wiederholen(lage) {
    Object.values(lage || {}).filter((x) => x && x.n <= S.ne).sort((a, b) => a.n - b.n).forEach((x) => { try { liefere(JSON.parse(x.d), { alt: alter(x), wieder: true }); } catch (e) { /* kaputter Rest */ } });
  }
  function quittieren() { if (S && S.ne > quittung || quittiert.length) pumpe(); }

  // ---------------------------------------------------------------- Senden: ein Buendel nach dem anderen, darum immer in Reihenfolge
  const fachname = (d) => ["stand", "szene", "schwarz", "uhr", "ende"].includes(d.was) ? d.was : d.was === "stimmung" || d.was === "wetter" ? `${d.was}-${String(d.id).replace(/[^\w-]/g, "_")}` : null;
  function einreihen(d) { S.aus.push({ n: 0, d: JSON.stringify(d), was: d.was, um: Date.now() }); sichern(); pumpe(); }
  function senden(d) {
    if (!S || !S.kanal || !d) return false;
    if (d.was === "stand") S.aus = S.aus.filter((x) => x.n || x.was !== "stand");   // noch nicht unterwegs: der neue ersetzt den alten
    einreihen(d); melde(); return true;
  }
  function pumpe() { if (!pumpUhr && !unterwegs) pumpUhr = setTimeout(() => { pumpUhr = 0; schub(); }, 0); }
  async function schub() {
    if (unterwegs || !bereit || !S || !S.kanal) return;
    const l = lauf, jetzt = Date.now(), k = {}, neu = [];
    S.aus = S.aus.filter((x) => x.n || !FLUECHTIG.has(x.was) || jetzt - x.um < FLUECHTIG_MS);
    for (const x of S.aus) {
      if (x.weg) continue; if (!x.n) x.n = ++S.ng; neu.push(x); const e = { d: x.d, t: ZEIT, w: Math.max(0, jetzt - x.um) };
      k[`${ich()}/${schl(x.n)}`] = e; if (!gesendetUm.has(x.n)) gesendetUm.set(x.n, jetzt);
      if (Z.seite === "handy") { const d = JSON.parse(x.d), f = fachname(d); if (f) k["lage/" + f] = { n: x.n, d: x.d, t: ZEIT }; if (d.was === "szene") k["lage/ende"] = null; }
    }
    const q = S.ne, ql = quittiert; if (q > quittung || ql.length) { k[du() + "q"] = q; ql.forEach((n) => { k[`${du()}/${schl(n)}`] = null; }); }
    const puls = pulsFaellig; if (puls) { k["lebt/" + ich()] = ZEIT; lebtUm = jetzt; pulsFaellig = false; }
    if (!Object.keys(k).length) return;
    if (neu.length) sichern(); quittiert = []; unterwegs = true; let gut = true;
    try { await ruf(S.kanal, "PATCH", k); } catch (e) { gut = false; }
    if (l !== lauf) return; unterwegs = false;
    if (gut) {
      fehlschlag = 0; neu.forEach((x) => { x.weg = 1; x.an = Date.now(); }); quittung = Math.max(quittung, q); if (puls && lebtUm === jetzt) echoBis = Date.now() + 4000;   // kam das Echo schon vor der Antwort, ist der Strom wach
     
      if (S.aus.some((x) => !x.weg) || quittiert.length || S.ne > quittung || pulsFaellig) pumpe();
    } else {
      quittiert = ql.concat(quittiert); if (puls) pulsFaellig = true; melde({ lage: "unterbrochen" });
      pumpUhr = setTimeout(() => { pumpUhr = 0; schub(); }, WARTEN[Math.min(fehlschlag++, WARTEN.length - 1)]);
      if (fehlschlag === 2 && wieder) wieder();
      return;
    }
    if (bereit) melde({ lage: "verbunden" });
  }
  function bestaetigt(n) {
    const um = gesendetUm.get(n); if (um) Z.ms = Date.now() - um; gesendetUm.forEach((_, k) => { if (k <= n) gesendetUm.delete(k); });
    const vor = S.aus.length; S.aus = S.aus.filter((x) => !x.n || x.n > n); if (S.aus.length !== vor) { sichern(); melde(); }
  }

  // ---------------------------------------------------------------- Herzschlag und Aufwachen
  let takt = 0, pulsUm = 0;
  function wache() {
    if (takt || typeof document === "undefined") return;
    takt = setInterval(() => {
      if (!S) return; const t = Date.now();
      if (!S.kanal) { if (wieder && quelle && t - stromUm > 45e3) wieder(true); return; }                 // Einmalcode: die Datenbank meldet sich sonst alle 30 s
      if (Z.seite === "handy" && document.hidden) return;
      if (bereit && t - pulsUm >= PULS) { pulsUm = t; pulsFaellig = true; pumpe(); }
      if (bereit && echoBis && t > echoBis && wieder) { echoBis = 0; wieder(true); }                     // geschrieben, aber der Strom schweigt: still tot
      if (!bereit && quelle && t - stromUm > 7000 && wieder) wieder(true);                               // haengt beim Oeffnen
      if (bereit && S.aus.some((x) => x.weg && t - x.an > 6000) && Z.gegenueber) { S.aus.forEach((x) => { if (x.weg && t - x.an > 6000) x.weg = 0; }); pumpe(); }   // keine Quittung: noch einmal
      melde();
    }, 1000);
    const auf = () => { if (S && wieder && !document.hidden) { pulsUm = 0; fehlschlag = 0; clearTimeout(pumpUhr); pumpUhr = 0; wieder(true); } };
    let weg = 0;
    document.addEventListener("visibilitychange", () => { if (document.hidden) { weg = Date.now(); sichern(); } else { if (!bereit || Date.now() - weg > 2500) auf(); if (wachWunsch) wachHolen(); } });
    G.addEventListener("online", auf); G.addEventListener("pageshow", (e) => { if (e.persisted) auf(); });
    G.addEventListener("offline", () => { if (S && S.kanal && wieder) wieder(); });
    // Dieselbe Sitzung in zwei Tabs: der zuletzt geoeffnete gewinnt
    G.addEventListener("storage", (e) => { if (e.key === "ww-funk-tab" && Z.seite === "handy" && S && e.newValue && e.newValue !== tabId) { leeren(); S = null; wieder = null; melde({ lage: "anderswo" }); } });
  }
  let wachWunsch = false, wachRiegel = null;
  async function wachHolen() { try { if (G.navigator.wakeLock && !(wachRiegel && !wachRiegel.released)) wachRiegel = await G.navigator.wakeLock.request("screen"); } catch (e) { /* Akku sparen oder nicht erlaubt */ } }
  function wach(an) { wachWunsch = an !== false; if (wachWunsch) wachHolen(); else if (wachRiegel) { wachRiegel.release().catch(() => {}); wachRiegel = null; } }

  // ---------------------------------------------------------------- Fernseher
  const adresse = (c) => WW.FUNK.BASIS + "#k=" + c;
  const brauchbar = (seite) => { const s = lies(FACH[seite]); return s && gueltig(s.kanal) && Array.isArray(s.aus) && Date.now() - (s.zuletzt || 0) < SITZUNG_MS ? s : null; };
  function oeffnen(cb, opt) {
    if (cb) melder.add(cb); letzter = ""; wache(); const vor = lies(FACH.fernseher), neu = opt && opt.neu;
    const da = Z.seite === "fernseher" && S;                                            // Schirm noch einmal aufgebaut: nichts abreissen
    if (da && !neu) { melde(); if (cb) setTimeout(() => cb(zustand()), 0); return { adresse: Z.adresse, code: Z.code, weiter: !!S.kanal }; }
    Z.seite = "fernseher"; const s = brauchbar("fernseher");
    if (s && !neu) { sitzung(s); s.aus.forEach((x) => { x.weg = 0; }); melde({ lage: "koppelt", adresse: null, code: null, wappen: wappen(s.kanal) }); kanalStrom(); return { adresse: null, code: null, weiter: true }; }
    const c = !neu && vor && !vor.kanal && gueltig(vor.code) && Date.now() - vor.zuletzt < CODE_MS ? vor.code : null;
    if (!c && vor) [vor.kanal, vor.code].forEach(wegwerfen);
    return einladen(c);
  }
  function einladen(c) {
    c = c || zufall(20); sitzung({ code: c, kanal: null, aus: [] }); wieder = (sofort) => neuerStrom(c, daten, sofort);
    melde({ lage: "wartet", adresse: adresse(c), code: c, wappen: null });
    function daten(art, pfad, d) {
      if (pfad !== "/" && pfad !== "/h") return; if (pfad === "/h") d = { h: d };
      if (!d) { ruf(c, "PUT", { offen: 1, t: ZEIT }).catch(() => { if (S && S.code === c && !S.kanal) setTimeout(() => S && S.code === c && !S.kanal && wieder(), 600); }); return; }
      if (gueltig(d.h)) annehmen(c, d.h);
    }
    strom(c, daten); return { adresse: adresse(c), code: c, weiter: false };
  }
  function annehmen(c, kanal) {
    sitzung({ code: c, kanal, ng: 0, ne: 0, aus: [] }); melde({ lage: "koppelt", adresse: null, code: null, wappen: wappen(kanal) });
    const zu = (mal) => ruf(c, "PUT", { zu: pruef(kanal) }).then(() => muellZettel(c), () => mal < 20 && setTimeout(() => zu(mal + 1), 800)); zu(0);
    kanalStrom();
  }
  function neuerLeiter() {
    if (Z.seite !== "fernseher") return null; if (S) [S.kanal, S.code].forEach(wegwerfen); return einladen(null);
  }

  // ---------------------------------------------------------------- Handy
  async function verbinden(code) {
    Z.seite = "handy"; wache(); letzter = ""; tabId = zufall(8); try { G.localStorage.setItem("ww-funk-tab", tabId); } catch (e) { /* egal */ }
    const s = brauchbar("handy"); code = code ? String(code).trim() : "";
    if (s && (!code || s.code === code)) { sitzung(s); s.aus.forEach((x) => { x.weg = 0; }); melde({ lage: "koppelt", wappen: wappen(s.kanal) }); kanalStrom(); return zustand(); }
    leeren(); S = null; wieder = null; const l = lauf, ende = (lage) => { if (l === lauf) melde({ lage, wappen: null }); return zustand(); };
    if (!gueltig(code)) return ende("kein_code");
    melde({ lage: "koppelt", wappen: null }); const kanal = zufall(28), start = Date.now(); let angelegt = false, leer = 0;
    const fort = () => { if (angelegt) wegwerfen(kanal); };
    for (let mal = 0; l === lauf && Date.now() - start < 60e3; mal++) {
      try {
        const { wert: w, marke } = await ruf(code, "GET", undefined, { "X-Firebase-ETag": "true" });
        if (l !== lauf) break;
        if (w && (w.h === kanal || w.zu === pruef(kanal))) return gekoppelt();
        if (w && (w.h || w.zu)) { fort(); return ende("benutzt"); }
        if (!w || !w.offen) { if (++leer > 5) { fort(); return ende("abgelaufen"); } await pause(700); continue; }   // der Fernseher legt den Code vielleicht gerade erst ab
        if (!angelegt) { await ruf(kanal, "PUT", { k: 1, t: ZEIT, lebt: { h: ZEIT } }); angelegt = true; }
        const r = await ruf(code, "PUT", { h: kanal }, { "if-match": marke });
        if (!r.besetzt) return gekoppelt();
      } catch (e) { if (l === lauf) melde({ lage: "unterbrochen" }); await pause(WARTEN[Math.min(mal, WARTEN.length - 1)]); if (l === lauf) melde({ lage: "koppelt" }); }
    }
    fort(); return ende("abgelaufen");
    function gekoppelt() {
      if (l !== lauf) { fort(); return zustand(); }
      if (s) wegwerfen(s.kanal);
      sitzung({ code, kanal, ng: 0, ne: 0, aus: [] }); melde({ lage: "koppelt", wappen: wappen(kanal) }); kanalStrom(); return zustand();
    }
  }
  async function abgeben() {
    if (Z.seite !== "handy" || !S) return; const l = lauf; S.aus = []; einreihen({ was: "_abgeben" });
    for (let i = 0; i < 50 && l === lauf; i++) await pause(100);
    if (l === lauf) schliessen(false);          // Fernseher gerade nicht da: er findet die Nachricht spaeter vor
  }
  function schliessen(loeschen) {
    const alt = S, seite = Z.seite; leeren(); S = null; wieder = null; if (seite) merke(FACH[seite], null); wach(false);
    if (alt && loeschen) { wegwerfen(alt.kanal); if (seite === "fernseher") wegwerfen(alt.code); } else if (alt && alt.kanal) muellZettel(alt.kanal);
    melde({ lage: "abgemeldet", adresse: null, code: null, wappen: null });
  }

  WW.FUNK = {
    BASIS: "https://koehleni-max.github.io/partyspiele/werwolf/",
    oeffnen, neuerLeiter, verbinden, abgeben, senden, zustand, wach, wappenBild, aufraeumen,
    beenden: () => schliessen(true),
    an(f) { hoerer.add(f); const v = vorrat; vorrat = []; v.forEach(([d, i]) => liefere(d, i)); return () => hoerer.delete(f); },
    beiZustand(f) { melder.add(f); return () => melder.delete(f); },
    gemerkt: (seite) => !!brauchbar(seite || "fernseher"),
  };
  if (typeof document !== "undefined") setTimeout(() => { if (lies(MUELL) || lies(FACH.fernseher) || lies(FACH.handy)) aufraeumen().catch(() => {}); }, 5000);
  if (typeof module !== "undefined" && module.exports) module.exports = WW;
})();
