/* Spielleiter-Pult: Namen, Karten, Rollen, dann das Spiel mit "Als Nächstes", Leute, Nacht, Bühne, Mehr.
   Rechnen tut WW.LEIT, reden mit dem Fernseher WW.FUNK, Hinhalten WW.UEBERGABE, Einsprechen WW.NAMEN. Hier steht nur Oberfläche.
   Alles wird nach jedem Schritt gesichert (ww-pult): Neuladen, Sperren und Anrufe verlieren nichts.
   Für Tests: WW.pultErkennung = nachgemachte Spracherkennung, WW.PULT = Einblick in den Stand. */
(function () {
  "use strict";
  const WW = window.WW = window.WW || {}, L = WW.LEIT, N = WW.NAMEN, F = WW.FUNK;
  const SPEICHER = "ww-pult", OFFEN_MS = 6000, MIND = 4;
  const $ = (id) => document.getElementById(id), pult = $("pult"), blattEl = $("blatt"), hinweisEl = $("hinweis");

  // Gemalte Zeichen aus der Klangtafel des Fernsehers: [Fläche, helle Linie, dunkle Linie]
  const Z = {nacht:["M42 6A27 27 0 1 0 58 44 23 23 0 0 1 42 6zM49 13l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"],tag:["M32 20a12 12 0 1 0 .1 0z","M32 5v8M32 51v8M5 32h8M51 32h8M13 13l6 6M45 45l6 6M51 13l-6 6M19 45l-6 6"],morgen:["M17 42a15 15 0 0 1 30 0z","M5 42h54M14 51h36M32 11v10M12 21l7 7M52 21l-7 7"],daemmerung:["M20 42a12 12 0 0 1 24 0z","M5 42h54M14 51h36M32 8v15M25 17l7 7 7-7"],blutmond:["M32 7a24 24 0 1 0 .1 0z","","M22 20a5 5 0 1 0 .1 0M41 29a7 7 0 1 0 .1 0M25 41a4 4 0 1 0 .1 0"],gewitter:["M16 38C5 38 4 24 15 23 16 10 34 7 39 18c9-3 17 4 14 12 7 4 3 9-3 8zM33 34l-13 15h9l-5 12 17-17h-9l7-10z"],nebel:["","M8 18c8-6 14 6 24 0s16 6 24 0M5 32c9-6 17 6 27 0s18 6 27 0M10 46c7-6 13 6 22 0s14 6 22 0"],schnee:["","M32 6v52M9 19l46 26M55 19L9 45M25 10l7 7 7-7M25 54l7-7 7 7M9 28l9-3-2-9M55 36l-9 3 2 9M55 28l-9-3 2-9M9 36l9 3-2 9"],wolf:["M8 8l15 10h18L56 8l-3 26-12 13-9 11-9-11-12-13z","","M18 27l9 5M46 27l-9 5M27 45h10l-5 6zM32 51v5"],"wolf-nah":["M5 12l21 11c-4 10-19 8-21-11zM59 12L38 23c4 10 19 8 21-11zM7 38h50l-6 14-6-9-6 13-7-13-7 13-6-13-6 9z","","M18 22v3M46 22v3"],schrei:["M32 4c13 0 20 10 20 22 0 10-5 14-8 20-2 8-6 14-12 14s-10-6-12-14c-3-6-8-10-8-20C12 14 19 4 32 4z","","M22 24a3 4 0 1 0 .1 0M42 24a3 4 0 1 0 .1 0M32 36c-7 0-7 16 0 16s7-16 0-16z"],schritte:["M16 28c7-1 9 6 8 14l-9 2c-4-7-6-15 1-16zM16 48l8-2c1 9-7 10-8 2zM42 5c7 1 6 10 2 17l-9-2C34 12 36 5 42 5zM35 24l8 2c-2 8-9 7-8-2z"],tuer:["M12 60V20C12 8 40 4 46 4v56z","M46 9h8v48h-8","M22 12v46M34 7v51M12 24l34-4M12 48l34 2M40 34v5"],eule:["M12 6c6 5 12 6 20 6s14-1 20-6c3 10 2 20 0 27 0 16-8 26-20 26S12 49 12 33c-2-7-3-17 0-27z","","M23 19a7 7 0 1 0 .1 0M41 19a7 7 0 1 0 .1 0M29 34l3 6 3-6zM24 46l4 4 4-4 4 4 4-4"],"wind-boee":["","M5 24h34c10 0 9-15 0-14-5 1-6 6-3 8M5 34h45c11 0 10 16 0 15-5-1-6-6-3-8M10 44h22c9 0 8 13 0 12-4-1-5-5-2-7"],donner:["M39 3L12 36h15l-8 25 33-37H36z"],kraehe:["M4 17l12-4c3-7 13-8 17 0l5 11 22 19-15-1-8 6c-12 3-22-4-22-16v-9z","M27 48l-3 11M35 47l1 12","M19 14h.5M26 26c1 9 8 12 17 13"],hahn:["M18 16c-3-5 1-9 4-6 1-6 7-6 8 0 5-3 8 2 5 7 0 9 6 11 13 8 4-6 5-13 11-15 3 14 1 34-18 40H27C15 44 15 30 17 25L7 22z","M27 50l-3 10M37 50l3 10","M25 19h.5M29 33c3 8 11 8 17 3"],glocke:["M32 7c3 0 5 2 5 5 9 3 12 11 12 20 0 8 3 12 7 16H8c4-4 7-8 7-16 0-9 3-17 12-20 0-3 2-5 5-5zM26 51h12c0 4-3 7-6 7s-6-3-6-7z"],"glocken-toten":["M32 7c3 0 5 2 5 5 9 3 12 11 12 20 0 8 3 12 7 16H8c4-4 7-8 7-16 0-9 3-17 12-20 0-3 2-5 5-5zM26 51h12c0 4-3 7-6 7s-6-3-6-7z","","M32 20v22M25 28h14"],menge:["M14 24a7 7 0 1 0 .1 0zM50 24a7 7 0 1 0 .1 0zM32 17a8 8 0 1 0 .1 0zM3 60c0-14 4-20 11-20s9 4 9 8c1-9 5-12 9-12s8 3 9 12c0-4 2-8 9-8s11 6 11 20z","M10 40L6 9M54 40l4-31"],raunen:["M6 10h32v20H22l-9 9v-9H6zM28 35h30v18h-6v8l-9-8H28z","","M14 20h.5M22 20h.5M30 20h.5M36 44h.5M43 44h.5M50 44h.5"],herz:["M32 58C10 42 4 31 6 20 9 7 26 5 32 18 38 5 55 7 58 20c2 11-4 22-26 38z","","M9 33h13l5-9 7 17 5-8h16"],trommel:["M8 28c0-12 48-12 48 0v20c0 13-48 13-48 0z","M22 20L6 5M42 20L58 5","M8 28c0 12 48 12 48 0M18 36l7 20M46 36l-7 20M32 38v20"],schlag:["M8 8l12-4 8 10-4 12-13 1-6-9z","M24 23l20 22M36 58h22M46 39l4-9M53 45l8-3"],spannung:["M14 5h36v7c0 10-12 14-12 20s12 10 12 20v7H14v-7c0-10 12-14 12-20S14 22 14 12z","","M21 13h22M32 25v14M22 54l10-8 10 8"],schuss:["M4 22l38-4 1 9-20 3c-1 6-5 8-6 18L5 50c0-9 4-15 4-20H4z","M49 21h11M47 13l8-8M47 30l8 7","M25 30l3 7"],trank:["M25 5h14v6h-3v12l15 25c4 8 0 12-6 12H19c-6 0-10-4-6-12l15-25V11h-3z","","M19 42c8-5 16 5 26 0M29 51h.5M37 49h.5"],magie:["M32 4a21 21 0 1 0 .1 0zM16 48h32l6 12H10z","","M32 14l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"],harfe:["M10 8c16-6 22 9 36 5 7-2 10 3 7 8L26 59h-9z","","M19 14l1 38M27 17v30M35 21l-1 16M43 21l-1 6"],karte:["M17 6l28-2 5 52-29 4z","","M33 20l8 11-7 12-8-11z"],siegel:["M32 5l7 5 9-1 2 9 7 6-3 8 3 8-7 6-2 9-9-1-7 5-7-5-9 1-2-9-7-6 3-8-3-8 7-6 2-9 9 1z","","M21 23l5 17 6-12 6 12 5-17"],oeffnen:["M32 14C24 6 12 7 4 9v43c9-2 20-2 28 5 8-7 19-7 28-5V9c-8-2-20-3-28 5z","","M32 15v40M11 20c5-1 9-1 14 2M11 31c5-1 9-1 14 2M53 20c-5-1-9-1-14 2M53 31c-5-1-9-1-14 2"],"erfolg-dorf":["M32 5l25 23h-7v31H14V28H7z","","M27 59V44h10v15M23 33h.5M41 33h.5"],"erfolg-wolf":["M32 30c10 0 19 11 17 21-2 9-11 4-17 4s-15 5-17-4c-2-10 7-21 17-21zM9 22c6-2 10 10 5 14-6 1-11-11-5-14zM55 22c-6-2-10 10-5 14 6 1 11-11 5-14zM24 6c7 0 8 16 2 18-7 0-9-17-2-18zM40 6c-7 0-8 16-2 18 7 0 9-17 2-18z"],vogel:["M6 27l10-4c2-8 13-9 17-1 4 6 13 8 25 6-4 14-15 22-27 21-10-1-16-9-15-19z","M27 49l-2 10M35 49l2 10M44 14v-8l8-2v8","M21 23h.5M29 32c3 7 10 8 17 4"],feuer:["M34 3c3 13 17 18 17 35 0 13-8 21-19 21S13 51 13 39c0-9 6-13 8-21 5 3 6 7 6 11 6-6 9-14 7-26z","","M32 54c-6 0-8-8-1-16 8 7 8 16 1 16z"],beratung:["M32 25c14 0 20 5 20 10s-6 10-20 10-20-5-20-10 6-10 20-10zM32 6a6 6 0 1 0 .1 0zM9 14a6 6 0 1 0 .1 0zM55 14a6 6 0 1 0 .1 0zM18 48a6 6 0 1 0 .1 0zM46 48a6 6 0 1 0 .1 0z"],abstimmung:["M3 24l31-6c7-1 8 7 2 9l-9 2h13l9-3h11v23H45c-5 5-15 6-20 2-4-3-6-9-4-14l-2-7-15 3c-5 1-6-8-1-9z","","M28 38h13M29 45h11"],stirbt:["M26 4h12v14h14v11H38v31H26V29H12V18h14z","M8 60h48"],zurueck:["M32 5a9 9 0 1 0 .1 0zM15 60c0-23 5-32 17-32s17 9 17 32z","M8 27V9M2 15l6-7 6 7M56 27V9M50 15l6-7 6 7"],aufdecken:["M17 6l28-2 5 52-29 4z","","M22 32c7-10 17-10 23-1-6 9-16 10-23 1zM33 28v6"],name:["M58 4C36 6 20 20 15 46l6 1c4-6 7-7 14-7l-5-4c10 0 14-4 16-10l-5-2c9-3 14-10 17-20z","M15 46L9 60M22 60h32","M20 44C27 30 37 19 48 12"],rolle:["M6 9l22-3 4 34-22 3zM36 23l22 3-4 34-22-3z","M38 10c9-3 15 1 17 8M50 15l5 5 5-6M26 54c-9 2-14-2-15-7M16 50l-5-6-5 6"],heim:["M4 32L25 12l8 8v-9h7v16l7 6h-6v26H12V32z","M47 48h13M54 41l7 7-7 7","M22 58V42h10v16"],auge:["M3 32c14-24 44-24 58 0-14 24-44 24-58 0z","","M32 21a11 11 0 1 0 .1 0M32 30a2 2 0 1 0 .1 0"],dazu:["M25 6a10 10 0 1 0 .1 0zM6 60c0-23 6-31 19-31s19 8 19 31z","M52 14v20M42 24h20"],uhr:["M32 6a26 26 0 1 0 .1 0z","","M32 16v17l11 7"],stopp:["M14 14h36v36H14z"],klar:["M32 4l6 22 22 6-22 6-6 22-6-22-22-6 22-6z"]};
  Object.assign(Z, {
    leute: ["M20 12a9 9 0 1 0 .1 0zM44 12a9 9 0 1 0 .1 0zM4 54c0-15 5-20 16-20 6 0 10 2 12 6 2-4 6-6 12-6 11 0 16 5 16 20z"], mehr: ["M8 14h48v8H8zM8 28h48v8H8zM8 42h48v8H8z"],
    rueck: ["", "M12 26h28c18 0 18 26 0 26H22M24 12L10 26l14 14"], falten: ["", "M12 40l20-18 20 18"], winkel: ["", "M40 10L18 32l22 22"], buehne: ["M6 6h52v10c-8 8-12 20-12 42h-4c0-20-4-32-10-40-6 8-10 20-10 40h-4C18 36 14 24 6 16z"],
    wuerfel: ["M13 7h38a6 6 0 0 1 6 6v38a6 6 0 0 1-6 6H13a6 6 0 0 1-6-6V13a6 6 0 0 1 6-6zM20 15a5 5 0 1 0 .1 0zM44 15a5 5 0 1 0 .1 0zM32 27a5 5 0 1 0 .1 0zM20 39a5 5 0 1 0 .1 0zM44 39a5 5 0 1 0 .1 0z"], film: ["M6 10h52v44H6zM25 20v24l20-12z"],
    falle: ["M32 8c14 0 24 12 28 24-4 12-14 24-28 24S8 44 4 32C8 20 18 8 32 8z", "", "M20 28l8 8M28 28l-8 8M36 28l8 8M44 28l-8 8M24 46c5-4 11-4 16 0"],
  });
  const zeichen = (id) => { const z = Z[id] || Z.glocke; return `<svg class="zeichen" viewBox="0 0 64 64" aria-hidden="true">${["f", "l", "d"].map((k, i) => (z[i] ? `<path class="${k}" d="${z[i]}"/>` : "")).join("")}</svg>`; };
  const MIKRO = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 4a11 11 0 0 1 11 11v17a11 11 0 0 1-22 0V15A11 11 0 0 1 32 4zM13 29h6c0 18 26 18 26 0h6c0 13-7 20-16 22v5h9v5H20v-5h9v-5c-9-2-16-9-16-22z"/></svg>';

  /* ---------------------------------------------------------------- Bausteine */
  // e("button.k.haupt", "Text" | [Kinder] | {html}, beiTipp, {aria-label...}); Namen kommen immer als Text hinein, nie als HTML
  function e(art, inhalt, tipp, mehr) {
    const [tag, ...kl] = art.split("."), x = document.createElement(tag || "div"); if (kl.length) x.className = kl.join(" ");
    if (tag === "button") x.type = "button";
    const rein = (i) => { if (i == null || i === false) return; if (Array.isArray(i)) i.forEach(rein); else if (i instanceof Node) x.append(i); else if (i.html !== undefined) x.insertAdjacentHTML("beforeend", i.html); else x.append(String(i)); };
    rein(inhalt); if (tipp) x.addEventListener("click", tipp); for (const k in mehr || {}) if (mehr[k] != null) x.setAttribute(k, mehr[k]);
    return x;
  }
  const echt = (id) => (id ? (WW.KARTE && WW.KARTE[id]) || L.karte(id) : null);                    // die Karte auf dem Tisch
  const karte = (id, wer) => { const k = echt(id); return k && E ? E.rolle(k, wer) : k; };         // dieselbe Karte in der laufenden Geschichte
  const beide = (k) => (k.echt ? k.name + " (" + k.echt + ")" : k.name);
  const echtZeile = (k) => (E ? E.echtZeile(k) : null);
  let E = null;                                                                    // Geschichten (erzaehlen.js); fehlt etwas, bleibt alles klassisch
  function bildchen(k) {
    const d = e(".bildchen", e("span", (k && k.name || "?").replace(/^(Der|Die|Das) /, "").slice(0, 1))); if (k && k.farbe) d.style.setProperty("--farbe", k.farbe);
    if (k && k.bild) { const b = new Image(); b.alt = ""; b.decoding = "async"; b.onerror = () => { if (k.ersatz && b.dataset.zweit !== "1") { b.dataset.zweit = "1"; b.src = k.ersatz; } else b.remove(); }; b.src = k.bild; d.append(b); }
    return d;
  }
  const und = (l) => (l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " und " + l[l.length - 1]);
  const mal = (n, id) => { const k = echt(id); return n + " " + (n === 1 ? k.name : k.mehrzahl || k.name); };
  const langerName = (n) => n.length > 13 || n.split(/[\s-]/).some((w) => w.length > 11);
  const brumm = (ms) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (x) { /* egal */ } };

  /* ---------------------------------------------------------------- Stand */
  const P0 = () => ({ seite: "start", reiter: "leute", zu: false, wieso: false, ohneTv: false, art: "einsteiger", artHand: false, wer: null, gesehen: [], bekannte: [], vorhin: [], buehne: { wetter: {}, bett: null, schwarz: false }, laut: 0.8, lauf: null, einstieg: null, nachzaehlen: false, augeZu: 0, runden: 0, geraeusche: "viel" });
  let z = null, stapel = [], P = P0(), offenBis = 0, sperre = 0, funkZ = { lage: "aus" }, mikro = null, zettel = null, hoertext = "", mikroGrund = "", getippt = "";

  function sichern() { if (z && WW.GESCHICHTE) try { WW.GESCHICHTE.merken(z); } catch (x) { /* nur die Liste von heute Abend */ } try { localStorage.setItem(SPEICHER, JSON.stringify({ z, stapel: stapel.slice(-30), P })); } catch (x) { try { localStorage.setItem(SPEICHER, JSON.stringify({ z, stapel: [], P })); } catch (y) { hinweis("Das Handy kann nichts speichern. Bitte die Seite nicht neu laden."); } } }
  function laden() {
    try {
      const d = JSON.parse(localStorage.getItem(SPEICHER)); if (!d) return;
      P = Object.assign(P0(), d.P); P.buehne = Object.assign(P0().buehne, P.buehne); z = d.z ? L.laden(d.z) : null; stapel = (d.stapel || []).filter(Boolean);
    } catch (x) { z = null; stapel = []; P = P0(); }
  }
  const verbunden = () => !P.ohneTv && !!F;
  const sende = (d) => { if (verbunden()) try { F.senden(d); } catch (x) { console.error(x); } };
  const sendeRegler = () => { sende({ was: "geraeusche", wert: P.geraeusche }); sende({ was: "laut", wert: P.laut }); turtelt = null; sendeAmor(); };   // nach dem Verbinden: Am Fernseher kann noch etwas von vorhin eingestellt sein
  // Liegt die Amor-Karte im Spiel (das weiß der ganze Tisch), darf es nachts am Fernseher auch einmal kichern. Wer verliebt ist, erfährt er nicht
  let turtelt = null;
  const sendeAmor = () => { const an = !!(z && z.karten && z.karten.amor); if (an !== turtelt) { turtelt = an; sende({ was: "turteln", an }); } };
  const sendeStand = () => { if (z) sende(Object.assign({ was: "stand" }, L.fuerFernseher(z))); };

  // Jede Änderung am Spiel läuft hier durch
  function tun(a, still) {
    if (!a || !z) return false;
    const neu = L.tun(z, a); if (neu === z) return false;
    stapel.push(z); if (stapel.length > 40) stapel.shift();
    const post = L.befehle(z, neu, a); post.forEach(sende); z = neu; sendeAmor();
    if (a.art === "nacht") { P.reiter = "nacht"; offenBis = 0; P.buehne.schwarz = false; } if (a.art === "daemmern" || a.art === "tag") P.reiter = "leute";
    if (a.art === "nochmal" || a.art === "zufall") { P.gesehen = []; P.wer = null; } if (a.art === "nochmal") { P.runden++; if (E) E.stufe(); }
    if (a.art === "falle") gross("Jetzt Gesichter ansehen", "Am Fernseher steht gerade " + L.fallenname(z.falle.nr) + ".", 5200);
    sichern(); if (!still) zeichne(); const w = E && a.art === "schicksal" && post.find((d) => d.was === "schicksal"); if (w) E.schicksalZeigen(w); return true;
  }
  function rueckgaengig() {
    if (!stapel.length) return;
    // Einstellungen sind kein Spielzug: Sie bleiben, wie sie jetzt sind, sonst ginge z. B. "Rolle am Fernseher ansagen" heimlich wieder an.
    const alt = z, vorher = stapel.pop(); springe(Object.assign({}, vorher, { optionen: alt.optionen })); const hier = z;
    hinweis("Zurück zu: " + L.naechstes(z).titel, "Doch nicht", () => { if (z !== hier) return hinweis("Dafür ist es zu spät."); stapel.push(vorher); springe(alt); });
  }
  function springe(neu) {
    const alt = z; z = neu; zettel = null; schliesse();
    // Was der zurückgenommene Schritt am Fernseher zeigt (Name, Karte, Text), muss sofort weg. Nachts bleibt das Bild unberührt, sonst fiele es auf.
    const anders = alt.phase !== z.phase || alt.nacht !== z.nacht;
    if (anders || z.phase !== "nacht" || JSON.stringify(L.fuerFernseher(alt)) !== JSON.stringify(L.fuerFernseher(z))) sende({ was: "weg" });
    if (anders) { if (z.phase === "einrichten") { /* weg genügt */ } else if (z.phase !== "ende") sende({ was: "szene", id: z.phase, nr: z.phase === "nacht" ? z.nacht : z.tag }); }
    if (anders) P.reiter = z.phase === "nacht" ? "nacht" : P.reiter === "nacht" ? "leute" : P.reiter;
    sendeStand(); sichern(); zeichne();
  }

  /* ---------------------------------------------------------------- Meldung und Blatt */
  let hinweisUhr = 0;
  function hinweis(text, knopf, tu, ms) {
    const dock = P.seite === "namen" && blattEl.hidden && pult.querySelector(".namendock"); hinweisEl.style.bottom = dock ? innerHeight - dock.getBoundingClientRect().top + 10 + "px" : "";   // Mikrofon und Feld bleiben frei
    clearTimeout(hinweisUhr); hinweisEl.replaceChildren(e("div", [e("span", text), knopf && e("button.k", knopf, () => { hinweisEl.replaceChildren(); tu(); })]));
    hinweisUhr = setTimeout(() => hinweisEl.replaceChildren(), ms || (knopf ? 6000 : 2600));
  }
  function gross(titel, text, ms) { clearTimeout(hinweisUhr); hinweisEl.style.bottom = ""; brumm(60); hinweisEl.replaceChildren(e("div.gross", [titel, e("small", text)])); hinweisUhr = setTimeout(() => hinweisEl.replaceChildren(), ms); }
  let blattZu = null, blattNeu = null, blattGeheim = false;
  // bau() -> {titel, innen:[...], fuss:[...]}; wird bei jeder Änderung neu gebaut. geheim: geht beim Sperren des Handys von selbst zu
  function blatt(bau, beiZu, geheim) {
    blattZu = beiZu || null; blattGeheim = !!geheim; blattNeu = () => {
      const b = bau(); if (!b) return schliesse();
      const war = blattEl.querySelector(".innen"), rollt = war ? war.scrollTop : 0;
      const kasten = e("div", [e(".kopfteil", [e("h1", b.titel), e("button.k", "×", schliesse, { "aria-label": "Schließen" })]), e(".innen", b.innen), e(".fuss", b.fuss)], null, { role: "dialog", "aria-modal": "true", "aria-label": b.titel });
      if (war) kasten.style.animation = "none"; blattEl.replaceChildren(kasten); blattEl.querySelector(".innen").scrollTop = rollt;
    };
    blattEl.replaceChildren(); blattEl.hidden = false; blattNeu();
  }
  // Steht unter dem Knopfrand noch Text, läuft er dort weich aus: Man sieht, dass es weitergeht
  function mehrText() { const l = pult.querySelector(".lies"); if (!l) return; const p = () => l.classList.toggle("mehr", l.scrollHeight - l.clientHeight - l.scrollTop > 14); p(); requestAnimationFrame(p); l.onscroll = p; }
  function schliesse() { if (blattEl.hidden) return false; blattEl.hidden = true; blattEl.replaceChildren(); blattNeu = null; blattGeheim = false; const f = blattZu; blattZu = null; if (f) f(); return true; }
  blattEl.addEventListener("click", (x) => { if (x.target === blattEl) schliesse(); });
  function frage(titel, text, ja, tu, nein) { blatt(() => ({ titel, innen: [e("p", text)], fuss: [e(".stapel", [e("button.k.haupt", ja, () => { schliesse(); tu(); }), e("button.k.leise", nein || "Doch nicht", schliesse)])] })); }

  /* ---------------------------------------------------------------- Sichtschutz: halten = offen, tippen = sechs Sekunden */
  let augeUhr = 0, haelt = false;
  const offen = () => haelt || Date.now() < offenBis;
  function verdecke() { haelt = false; offenBis = 0; clearTimeout(augeUhr); }
  // Nach einer abgebrochenen Wahl hält vielleicht noch die Hexe das Handy: Rollen und Reiter bleiben so lange zu, bis der Spielleiter es wieder hat.
  const augeFrei = () => { if (Date.now() >= P.augeZu) return true; hinweis("Eine Wahl wurde abgebrochen. Rollen bleiben noch kurz verdeckt."); return false; };
  function abgebrochen(text) { verdecke(); schliesse(); P.augeZu = Date.now() + 10000; sichern(); zeichne(); gross("Wahl abgebrochen", text, 5000); brumm([220, 90, 220]); }
  function auge(text, ms) {
    ms = ms || OFFEN_MS;
    const b = e("button.k.auge" + (offen() ? ".offen" : ""), [{ html: zeichen("auge") }, offen() ? "Verdecken" : text || "Rollen zeigen"]);
    let um = 0;
    b.addEventListener("pointerdown", (x) => {
      x.preventDefault(); if (offen()) { verdecke(); neuZeigen(); return; } if (!augeFrei()) return;
      um = Date.now(); haelt = true; neuZeigen();
      const los = () => { window.removeEventListener("pointerup", los); window.removeEventListener("pointercancel", los); if (!haelt) return; haelt = false; if (Date.now() - um < 400) { offenBis = Date.now() + ms; augeUhr = setTimeout(() => { verdecke(); neuZeigen(); }, ms); } neuZeigen(); };
      window.addEventListener("pointerup", los); window.addEventListener("pointercancel", los);
    });
    b.addEventListener("keydown", (x) => { if (x.key === "Enter" || x.key === " ") { x.preventDefault(); if (offen()) verdecke(); else if (augeFrei()) { offenBis = Date.now() + ms; augeUhr = setTimeout(() => { verdecke(); neuZeigen(); }, ms); } neuZeigen(); } });
    b.style.setProperty("--offen", ms + "ms"); return b;
  }
  function neuZeigen() { if (blattNeu) blattNeu(); else zeichne(); }

  /* ---------------------------------------------------------------- Zeichnen */
  let zuletztSeite = "", schritt = null;
  function zeichne() {
    const nacht = !!z && z.phase === "nacht" && P.seite === "spiel"; document.body.classList.toggle("nacht", nacht);
    const f = document.querySelector('meta[name="theme-color"]'); if (f) f.content = nacht ? "#060202" : "#140c07";
    const roll = pult.querySelector(".rollt"), lies = pult.querySelector(".lies"), wo = P.seite + "/" + (P.seite === "spiel" ? P.reiter + z.phase + z.nacht : ""), oben = roll && wo === zuletztSeite ? roll.scrollTop : 0, warId = schritt && schritt.id;
    const teile = (SEITE[P.seite] || SEITE.start)(); pult.replaceChildren(...teile.filter(Boolean));
    const neu = pult.querySelector(".rollt"); if (neu) neu.scrollTop = oben; zuletztSeite = wo;
    if (lies && schritt && schritt.id === warId) { const l2 = pult.querySelector(".lies"); if (l2) l2.scrollTop = lies.scrollTop; }
    mehrText();
    if (blattNeu) blattNeu();
  }
  let vorNamen = null;
  const leuteText = (x) => JSON.stringify(x.leute.map((p) => [p.id, p.name]));
  function gehe(seite) {
    if (P.seite === "namen" && seite !== "namen") { mikroAus(); uebernehmeNamen(); if (vorNamen && vorNamen.leute.length >= MIND && leuteText(vorNamen) !== leuteText(z)) stapel.push(vorNamen); vorNamen = null; }
    if (seite === "namen" && P.seite !== "namen") { zettel = null; vorNamen = z; } P.seite = seite; schliesse(); sichern(); zeichne(); }

  /* ---------------------------------------------------------------- Start: Verbindung */
  const LAGE = {
    aus: ["Scann den Code am Fernseher", "Am Fernseher Werwolf öffnen, „Mit Handy leiten“ wählen und den Code mit der Kamera scannen."],
    kein_code: ["Scann den Code am Fernseher", "Am Fernseher Werwolf öffnen, „Mit Handy leiten“ wählen und den Code mit der Kamera scannen."],
    koppelt: ["Ich rufe den Fernseher", "Das dauert nur einen Augenblick."], unterbrochen: ["Kein Netz", "Ich versuche es von selbst weiter. Prüf kurz WLAN oder mobile Daten."],
    benutzt: ["Dieser Code ist schon benutzt", "Ein anderes Handy leitet das Spiel. Wähl am Fernseher „Neuer Spielleiter“ und scann den neuen Code."],
    abgelaufen: ["Der Code gilt nicht mehr", "Hol am Fernseher einen neuen Code und scann ihn noch einmal."],
    abgemeldet: ["Du leitest nicht mehr", "Die Leitung ist abgegeben. Alle Rollen sind von diesem Handy gelöscht."], anderswo: ["Schon in einem anderen Fenster offen", "Das Pult läuft auf diesem Handy schon. Schließ den anderen Tab und lad diese Seite neu."],
  };
  function start() {
    if (begruesst) return [e(".rollt", e(".leer.gekoppelt", [e("div", { html: F.wappenBild(begruesst, 190) }), e("h1", begruesst.wort), e("p", "Am Fernseher steht dasselbe Wappen? Dann sind die beiden verbunden.")])), e(".dock", e("button.k.haupt", "Los geht es", weiterNachGruss, { style: "width:100%" }))];
    const [t, s] = LAGE[funkZ.lage] || LAGE.koppelt, ruft = funkZ.lage === "koppelt" || funkZ.lage === "unterbrochen";
    return [e(".rollt", e(".leer", [bildchenGross(), e("h1", t), e("p", s)])), e(".dock", e(".stapel", [
      z && !ruft && e("button.k.haupt", "Am Handy weiterspielen", () => { P.ohneTv = true; gehe(naechsteSeite()); }),
      !z && !ruft && funkZ.lage !== "anderswo" && e("button.k", "Ohne Fernseher leiten", () => { P.ohneTv = true; los(); }) ]))];
  }
  // Kurz nach dem Scannen: dasselbe Wappen wie am Fernseher, geht nach drei Sekunden von selbst weiter
  let begruesst = null, grussUhr = 0;
  function weiterNachGruss() { clearTimeout(grussUhr); if (!begruesst) return; begruesst = null; if (P.seite === "start") los(); }
  function bildchenGross() { const b = new Image(); b.src = "bild/siegel-wolf.webp"; b.alt = ""; b.width = 128; b.height = 128; b.onerror = () => b.remove(); return b; }
  const naechsteSeite = () => (z && (z.leute.length >= MIND || z.phase !== "einrichten") ? "spiel" : "namen");
  function los() { if (!z) { z = L.neu({}); stapel = []; } gehe(naechsteSeite()); }

  /* ---------------------------------------------------------------- Namen */
  function machZettel() {
    zettel = N.Zettel(P.bekannte); zettel.setze(z.leute.map((p) => ({ id: p.id, name: p.name, roh: "", art: "getippt" })));
    zettel.beiAenderung(() => { if (P.seite === "namen") zeichneNamen(); uebernehmeSpaeter(); });
    mikro = N.Mikrofon(zettel, { Erkennung: WW.pultErkennung, text: (t) => { hoertext = t; zeichneNamen(); }, zustand: (s, g) => { mikroGrund = g; if (s !== "an") hoertext = ""; if (s === "an") brumm(25); zeichneNamen(); } });
  }
  const mikroAus = () => { if (mikro && mikro.an()) mikro.aus(); };
  let uebUhr = 0;
  function uebernehmeSpaeter() { clearTimeout(uebUhr); uebUhr = setTimeout(uebernehmeNamen, 250); }
  function uebernehmeNamen() {
    clearTimeout(uebUhr); if (!zettel || !z) return; const l = zettel.liste(), a = z.leute;
    if (l.length === a.length && l.every((p, i) => p.id === a[i].id && p.name === a[i].name)) return;
    const neu = L.tun(z, { art: "leute", leute: l.map((p) => ({ id: p.id, name: p.name })) }); L.befehle(z, neu, { art: "leute" }).forEach(sende);
    z = neu; sichern();                                                            // beim Tippen kein eigener Rückgängig-Schritt je Buchstabe
  }
  function namen() {
    if (!zettel) machZettel();
    return [e(".kopf", [e(".wo", "Wer spielt mit?"), e("span.fein", { html: "" })]), e(".rollt.namenfeld"), e(".dock.namendock", [e(".vor"), e(".eingabe", [
      Object.assign(e("input.feld", null, null, { placeholder: "Name tippen", autocomplete: "off", autocapitalize: "words", autocorrect: "off", spellcheck: "false", enterkeyhint: "done", "aria-label": "Name tippen", maxlength: 200 }), { value: getippt }), e("button.k", "Dazu", () => eintragen(true), { style: "min-width:84px" })]), e(".hoert", null, null, { "aria-live": "polite" }), e(".unten")])];
  }
  function eintragen(fokus) {
    const f = pult.querySelector("input.feld"); if (!f) return; const l = N.ausFeld(f.value); f.value = getippt = "";
    l.forEach((n) => { if (!zettel.dazu(n) && zettel.warnung()) hinweis(zettel.warnung()); }); zeichneNamen(true); if (fokus) f.focus();
  }
  // Fragt die Führung jetzt nach Klassisch oder Geschichte?
  const fragtModus = () => !!E && E.da() && z.phase === "einrichten" && L.naechstes(Object.assign({}, z, { getan: Object.assign({}, z.getan, { namen: true }) })).id === "geschichte";
  let warZahl = 0;
  // Nur die beweglichen Teile neu: das Feld behält Tastatur und Schreibmarke
  function zeichneNamen(runter) {
    const feld = pult.querySelector(".namenfeld"); if (!feld) return;
    const l = zettel.liste(), an = mikro.an(), dock = pult.querySelector(".namendock"), da = new Map([...feld.querySelectorAll(".schild")].map((x) => [x.dataset.id, x])), eng = dock.classList.contains("tippt");
    pult.querySelector(".kopf .fein").textContent = l.length ? (l.length === 1 ? "1 Person" : l.length + " Leute") : "";
    const mk = () => e("button.mikro" + (an ? ".an" : ""), { html: MIKRO }, () => { mikroGrund = ""; const f = pult.querySelector("input.feld"); if (f && f.value.trim()) eintragen(); mikro.um(); zeichneNamen(); }, { "aria-label": an ? "Mikrofon ausmachen" : "Namen einsprechen", "aria-pressed": an });
    if (!l.length && P.lauf && !eng && !an) feld.replaceChildren(e(".leer", [e("h1", "Ein Spiel läuft noch"), e("p", laufText() + " Geh einmal herum und trag die Karten neu ein, dann geht es weiter."), e("button.k.haupt", "Laufendes Spiel übernehmen", uebernimm, { style: "width:100%" }),
      e("p.fein", "Oder fangt neu an und sprich die Namen ein:"), mk(), P.vorhin.length >= MIND && e("button.k", "Alle " + P.vorhin.length + " von vorhin übernehmen", () => { P.vorhin.forEach((n) => zettel.dazu(n)); zeichneNamen(true); })]));
    else if (!l.length) feld.replaceChildren(e(".leer", eng ? [e("p.fein", "Mehrere Namen auf einmal gehen auch: mit Komma dazwischen.")] : [mk(), e("h1", an ? "Ich höre zu" : "Sprich die Namen ein"), e("p", an ? "Sag einfach alle Namen nacheinander, so wie ihr sitzt." : "Mikrofon antippen und alle Namen nacheinander sagen, am besten so, wie ihr sitzt. Dich selbst lässt du weg."), e("p.fein", "Dein Browser schickt die Aufnahme zum Erkennen ins Internet, bei Chrome zu Google."), !an && P.vorhin.length >= MIND && e("button.k", "Alle " + P.vorhin.length + " von vorhin übernehmen", () => { P.vorhin.forEach((n) => zettel.dazu(n)); zeichneNamen(true); }), zettel.kannAllesZurueck() && e("button.k", "Gelöschte Namen zurückholen", () => zettel.allesZurueck())]));
    else {
      let r = feld.querySelector(".schilder"); if (!r) { r = e(".schilder"); feld.replaceChildren(r, e(".unterliste")); }
      r.replaceChildren(...l.map((p, i) => { const x = e("button.schild" + (da.has(p.id) ? "" : ".neu") + (p.art === "verhoert" ? ".verhoert" : p.art === "neu" ? ".fremd" : ""), [e("small", i + 1), e("span", p.name)], () => namensBlatt(p.id)); x.dataset.id = p.id;
        return p.art === "neu" ? e(".fremdpaar", [x, e("button.fort", "×", () => schilderWeg([p.id]), { "aria-label": p.name + " löschen" })]) : x; }));
      const fremde = l.filter((p) => p.art === "neu").map((p) => p.id);
      feld.querySelector(".unterliste").replaceChildren(...[fremde.length > 1 && e("button.k", "Alle gestrichelten weg", () => schilderWeg(fremde)), e("p.fein", (fremde.length ? "Gestrichelt: kenne ich nicht, stimmt das? " : "") + "Antippen zum Ändern. Beim Sprechen nimmt „löschen“ den letzten Namen zurück.")].filter(Boolean));
      if (runter || l.length > warZahl) feld.scrollTop = feld.scrollHeight;
    }
    if (an && l.length > warZahl) brumm(12); warZahl = l.length;
    const h = pult.querySelector(".hoert"), w = zettel.warnung(); h.className = "hoert" + (an ? " an" : ""); h.textContent = mikroGrund || (an ? (w ? w : hoertext ? "Gehört: " + (hoertext.length > 70 ? "… " + hoertext.slice(-68) : hoertext) : "Ich höre zu. Zum Ausmachen antippen.") : l.length && l.length < MIND ? "Mindestens vier Leute braucht ihr." : ""); h.hidden = !h.textContent;
    const u = pult.querySelector(".unten"); u.replaceChildren(...[l.length ? mk() : null, e("button.k.haupt", l.length < MIND ? (l.length ? "Noch " + (MIND - l.length) : "Weiter") : "Alle da", () => { eintragen(); if (zettel.liste().length < MIND) { hinweis("Ihr braucht mindestens vier Leute."); return; } mikroAus(); uebernehmeNamen(); P.lauf = null; if (fragtModus()) tun({ art: "erledigt", schritt: "namen" }, true); else if (z.phase === "einrichten" && !z.karten) kartenVor(); gehe(z.phase !== "einrichten" || z.getan.karten ? "spiel" : fragtModus() ? "geschichte" : "karten"); }, l.length < MIND ? { "aria-disabled": "true", style: "opacity:.5" } : {})].filter(Boolean));
    vorschlaege();
  }
  // Partygerede, das wie ein Name klang: ein Tipp, und das Mikrofon hört weiter zu
  function schilderWeg(ids) {
    const namen = zettel.liste().filter((p) => ids.includes(p.id)).map((p) => p.name), w = ids.map((id) => zettel.loesche(id)).filter(Boolean); brumm(12);
    hinweis(namen.length === 1 ? namen[0] + " ist weg" : namen.length + " Schilder sind weg", "Zurück", () => w.reverse().forEach((x) => zettel.zurueck(x)));
  }
  function vorschlaege() {
    const f = pult.querySelector("input.feld"), v = pult.querySelector(".vor"); if (!f) return;
    const l = f.value || document.activeElement === f || !mikro.an() ? N.vorschlaege(f.value, zettel.liste().map((p) => p.name), P.bekannte, f.value ? 5 : 8) : [];
    v.hidden = !l.length || (!f.value && document.activeElement !== f && !zettel.liste().length && P.vorhin.length >= MIND);   // dann steht oben schon "Alle von vorhin"
    v.replaceChildren(...l.map((n) => { const b = e("button.k", n, () => { zettel.dazu(n); f.value = getippt = ""; zeichneNamen(true); }); b.addEventListener("pointerdown", (x) => x.preventDefault()); return b; }));   // Tastatur bleibt offen
  }
  function namensBlatt(id) {
    mikroAus(); let wert = null;
    blatt(() => {
      const l = zettel.liste(), i = l.findIndex((p) => p.id === id), p = l[i]; if (!p) return null;
      const f = e("input.feld", null, null, { autocomplete: "off", autocapitalize: "words", spellcheck: "false", enterkeyhint: "done", "aria-label": "Name ändern", maxlength: N.LAENGE }); f.value = wert == null ? p.name : wert; f.addEventListener("input", () => { wert = f.value; });
      const fertig = () => { if (f.value.trim() && (f.value.trim() !== p.name || p.art === "neu")) zettel.aendere(id, f.value); schliesse(); }; f.addEventListener("keydown", (x) => { if (x.key === "Enter") fertig(); });
      const andere = zettel.andere(id), doppel = /[\s-]/.test(p.name) && !/\.$/.test(p.name);
      const schieb = (um) => { zettel.verschiebe(id, um); blattNeu(); };
      return { titel: p.name, innen: [e(".eingabe", f), andere.length ? [e("p.fein", "Oder war gemeint:", null, { style: "margin-bottom:8px" }), e(".schilder", andere.map((n) => e("button.k", n, () => { zettel.aendere(id, n); schliesse(); })), null, { style: "margin-bottom:12px" })] : null,
        e(".zwei", [doppel && e("button.k.breit", "Das sind zwei Leute", () => { zettel.teile(id); schliesse(); }), Object.assign(e("button.k", "Weiter nach vorn", () => schieb(-1)), { disabled: i === 0 }), Object.assign(e("button.k", "Weiter nach hinten", () => schieb(1)), { disabled: i === l.length - 1 })])],
        fuss: [e(".reihe", [e("button.k.weg", "Löschen", () => { const w = zettel.loesche(id); schliesse(); if (w) hinweis(p.name + " ist weg", "Zurück", () => zettel.zurueck(w)); }), e("button.k.haupt", "Fertig", fertig)])] };
    });
  }

  /* ---------------------------------------------------------------- Laufendes Spiel von einem anderen Handy übernehmen */
  // Wer lebt, wer Hauptmann ist und was aufgedeckt wurde, schickt der Fernseher. Die Rollen kommen von den echten Karten, der Rest sind zwei, drei Fragen.
  const laufText = () => { const g = P.lauf, n = g.leute.filter((p) => p.lebt).length; return (g.phase === "nacht" ? g.nacht + ". Nacht" : (g.tag || g.nacht) + ". Tag") + ", " + n + " von " + g.leute.length + " leben noch."; };
  function uebernimm() {
    const g = P.lauf; mikroAus(); zettel = null;
    let n = L.neu({ leute: g.leute.map((p) => ({ id: p.id, name: p.name })) }); g.leute.forEach((p) => { if (p.karte) n = L.tun(n, { art: "rolle", id: p.id, rolle: p.karte }); });
    // Läuft gerade eine Geschichte, bleibt sie samt Wurf und Hauptfiguren; erzählt ist sie schon
    const gs = g.geschichte; if (gs && gs.id && WW.GESCHICHTE) try {
      const m = L.tun(n, { art: "geschichte", id: gs.id });
      if (m.geschichte) { n = m; const pers = Object.assign({}, n.geschichte.personen); Object.keys(gs.namen || {}).forEach((k) => { const w = gs.namen[k], x = g.leute.find((q) => q.name === String((w && w.name) || w)); if (x) pers[k] = x.id; }); n = Object.assign({}, n, { geschichte: Object.assign({}, n.geschichte, { wurf: Object.assign({}, n.geschichte.wurf, gs.wurf), personen: pers, intro: "ende", los: true }) }); }
    } catch (x) { console.error("Geschichte", x); }
    z = Object.assign({}, n, { getan: { namen: true, geschichte: true, besetzung: true, karten: true, austeilen: true, regeln: true } }); stapel = []; P.nachzaehlen = true;
    P.einstieg = { nacht: g.phase === "nacht" ? g.nacht : g.tag || g.nacht, abend: g.phase === "nacht", tote: g.leute.filter((p) => !p.lebt).map((p) => p.id), aufgedeckt: g.leute.filter((p) => p.karte).map((p) => p.id), hauptmann: (g.leute.find((p) => p.hauptmann) || {}).id || null, heil: true, gift: true, verliebt: [] };
    P.wer = ersterOhne(); gehe("rollen");
  }
  function neuAnfangen() { frage("Doch neu anfangen?", "Die eingetragenen Karten gehen verloren.", "Neu anfangen", () => { z = L.neu({}); stapel = []; P.einstieg = null; P.nachzaehlen = false; P.wer = null; gehe("namen"); }); }
  function einstiegSeite() {
    const g = P.einstieg, hat = (r) => z.leute.some((p) => p.rolle === r), um = (l, id, hoechst) => { const i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else { l.push(id); if (l.length > hoechst) l.shift(); } sichern(); zeichne(); };
    const leute = (l, hoechst) => e(".zwei", z.leute.map((p) => e("button.k" + (l.includes(p.id) ? ".an" : ""), p.name, () => um(l, p.id, hoechst), { "aria-pressed": l.includes(p.id) })));
    return [e(".kopf", [e("button.k", { html: zeichen("winkel") }, () => { P.wer = ersterOhne(); gehe("rollen"); }, { "aria-label": "Zurück zu den Karten" }), e(".wo", "Wo steht ihr gerade?")]),
      e(".rollt", [
        hat("hexe") && [e("h2", "Tränke der Hexe"), schalter("Heiltrank ist noch da", "", g.heil, () => { g.heil = !g.heil; sichern(); zeichne(); }), schalter("Gift ist noch da", "Weißt du es nicht, lass beide an.", g.gift, () => { g.gift = !g.gift; sichern(); zeichne(); })],
        hat("amor") && !(g.abend && g.nacht <= 1) && [e("h2", "Wer ist verliebt?"), e("p.fein", "Zwei antippen. Weiß es niemand mehr, lass es frei.", null, { style: "margin-bottom:8px" }), leute(g.verliebt, 2)],
        e("h2", "Wer ist tot?"), e("p.fein", "So steht es am Fernseher. Antippen, wenn etwas nicht stimmt.", null, { style: "margin-bottom:8px" }), leute(g.tote, 99) ]),
      e(".dock", e("button.k.haupt", g.abend ? "Weiter zur Nacht" : "Weiterspielen", () => {
        if (g.verliebt.length === 1) return hinweis("Tipp zwei Verliebte an oder niemanden.");
        zaehleNach(); P.einstieg = P.lauf = null; P.reiter = "leute"; P.seite = "spiel"; tun(Object.assign({ art: "einsteigen" }, g), true); stapel = []; gehe("spiel");
      }, { style: "width:100%" }))];
  }

  /* ---------------------------------------------------------------- Karten wählen */
  const kartenZahl = () => Object.values(z.karten || {}).reduce((a, b) => a + b, 0);
  function kartenVor(art) { if (art) P.art = art; setzeKarten(WW.kartenVorschlag(z.leute.length, P.art)); }
  function setzeKarten(k) { z = L.tun(z, { art: "karten", karten: k }); z = Object.assign({}, z, { getan: Object.assign({}, z.getan) }); delete z.getan.karten; sichern(); }   // gewählt ist erst, was mit "Passt" bestätigt wurde
  function sorte(k) {
    const n = (z.karten || {})[k.id] || 0, um = (d) => { const neu = Object.assign({}, z.karten); neu[k.id] = Math.max(0, n + d); if (k.id === "schwestern" && d > 0) neu[k.id] = 2; if (k.id === "brueder" && d > 0) neu[k.id] = 3; if ((k.id === "schwestern" || k.id === "brueder") && d < 0) neu[k.id] = 0; P.artHand = true; setzeKarten(neu); zeichne(); };
    return e(".sorte" + (n ? "" : ".null"), [e("button.mehr", [bildchen(k), e(".wort", [e("b", k.name), e("span", k.kurz)])], () => kartenBlatt(k)), e(".kopien", [Object.assign(e("button", "−", () => um(-1), { "aria-label": k.name + " weniger" }), { disabled: !n }), e("b", n), e("button", "+", () => um(1), { "aria-label": k.name + " mehr" })])]);
  }
  const kartenBild = (k) => e(".gross-karte", [bildchen(k), e("div", [e("b", k.name), echtZeile(k), e("p", k.lang || k.kurz)])]);
  function kartenBlatt(k) { blatt(() => ({ titel: "Die Karte", innen: [kartenBild(k), k.hinweis && e("p.merk", k.hinweis), k.wann && Object.values(k.wann).map((t) => e("p.merk", t)), k.braucht && e("p.fein", "Braucht: " + k.braucht + ".")] })); }
  let auf = {};
  const falte = (id, titel, inhalt) => { const d = e("details", [e("summary", titel), e(".stapel", inhalt)]); d.open = !!auf[id]; d.addEventListener("toggle", () => { auf[id] = d.open; }); return d; };
  const schalter = (titel, text, an, tu) => e("button.schalter" + (an ? ".an" : ""), [e("span.wort", [e("b", titel), text && e("span", text)]), e("i")], tu, { role: "switch", "aria-checked": !!an });
  const option = (name, wert) => { z = L.tun(z, { art: "option", name, wert }); sichern(); zeichne(); };
  function kartenSeite() {
    const n = z.leute.length, aus = (s) => WW.KARTEN.filter((k) => s.includes(k.schachtel)).map(sorte), pr = WW.kartenPruefen(z.karten || {}, n), ernst = pr.filter((p) => p.ernst), handy = z.optionen.verteilen === "handy";
    const da = kartenZahl(), rest = pr.filter((p) => !p.ernst);
    return [e(".kopf", [e("button.k", { html: zeichen("winkel") }, () => gehe(E && E.da() ? "geschichte" : "namen"), { "aria-label": "Zurück" }), e(".wo", "Karten im Spiel"), e("span.fein", n + " Leute", null, { style: "padding-right:10px" })]),
      e(".rollt", [
        e("p.fein", "Vorschlag für " + n + " Leute:", null, { style: "margin-bottom:8px" }),
        e(".wahl3", [["einsteiger", "Einfach"], ["klassisch", "Klassisch"], ["voll", "Alles drin"]].map(([a, t]) => e("button" + (!P.artHand && P.art === a ? ".an" : ""), t, () => { P.artHand = false; kartenVor(a); zeichne(); }))),
        e("h2", "Grundspiel"), e(".stapel", aus(["Grundspiel"])), e("h2", "Die Gemeinde"), e(".stapel", aus(["Die Gemeinde"])),
        falte("mehr", "Karten aus anderen Schachteln", aus(["Neumond", "Charaktere"])), falte("eigene", "Eigene Rollen", aus(["Eigene"])),
        e("h2", "So wird gespielt"),
        schalter("Handy verteilt die Rollen", handy ? "Ihr braucht keine Karten. Jeder schaut einmal ins Handy." : "Aus: Du teilst die echten Karten aus.", handy, () => option("verteilen", handy ? "karten" : "handy")),
        schalter("Hauptmann wählen", "Seine Stimme zählt doppelt.", z.optionen.hauptmann, () => option("hauptmann", !z.optionen.hauptmann)),
        schalter("Gebäude und Berufe", "Aus Die Gemeinde. Für die erste Runde besser aus.", z.optionen.berufe, () => option("berufe", !z.optionen.berufe)) ]),
      e(".dock", [e("p.stand" + (ernst.length ? ".ernst" : ""), ernst.length ? ernst.map((p) => p.text).join(" ") : da + " Karten für " + n + " Leute. " + rest.map((p) => p.text).join(" ")), e("button.k.haupt", ernst.length ? "Trotzdem so" : "Passt", () => { tun({ art: "karten", karten: z.karten }, true); gehe("spiel"); }, { style: "width:100%" })])];
  }

  /* ---------------------------------------------------------------- Rollen zuordnen: eine Person nach der anderen */
  const ersterOhne = (nach) => { const l = z.leute, i = nach ? l.findIndex((p) => p.id === nach) : -1; const r = l.slice(i + 1).concat(l.slice(0, i + 1)).find((p) => !p.rolle); return r ? r.id : null; };
  const restText = () => { const r = L.rest(z), k = Object.keys(r); if (!Object.keys(z.karten || {}).length) return "Tipp an, was auf der Karte steht"; return k.length ? "Noch " + und(k.map((id) => mal(r[id], id))) : "Alle Karten sind vergeben"; };
  const wahlkarten = () => { const k = Object.keys(z.karten || {}); const l = k.length ? WW.KARTEN.filter((x) => k.includes(x.id)) : WW.KARTEN.filter((x) => ["Grundspiel", "Die Gemeinde"].includes(x.schachtel) && x.id !== "hauptmann"); z.leute.forEach((p) => { if (p.rolle && !l.some((x) => x.id === p.rolle)) l.push(echt(p.rolle)); }); return l; };
  // Lag eine Karte da, die nicht ausgewählt war (oder gab es keine Auswahl), gilt am Ende, was wirklich vor den Leuten liegt
  function zaehleNach() {
    if (!P.nachzaehlen) return; P.nachzaehlen = false; if (z.karten && z.karten.dieb) return;
    const k = {}; WW.KARTEN.forEach((x) => { const n = z.leute.filter((p) => p.rolle === x.id).length; if (n) k[x.id] = n; }); if (z.karten && z.karten.hauptmann) k.hauptmann = 1;
    z = L.tun(z, { art: "karten", karten: k }); sichern();
  }
  function rollenSeite() {
    let p = z.leute.find((x) => x.id === P.wer); if (!p) { P.wer = ersterOhne(); p = z.leute.find((x) => x.id === P.wer); }
    const fertig = () => { P.wer = null; gehe(P.einstieg ? "einstieg" : "spiel"); };
    if (!p) { zaehleNach(); return rollenListe(fertig); }
    const i = z.leute.indexOf(p), rest = L.rest(z), hat = !!Object.keys(z.karten || {}).length, sorten = Object.keys(rest), ohne = z.leute.filter((x) => !x.rolle), alleGleich = sorten.length === 1 && ohne.length > 1 && rest[sorten[0]] >= ohne.length;
    const setze = (id) => {
      if (Date.now() < sperre) return; sperre = Date.now() + 260;
      if (hat && p.rolle !== id && !L.rest(z)[id]) { hinweis("Die sind alle schon vergeben. Schau in die Liste."); return; }
      const war = p.rolle; brumm(15); tun({ art: "rolle", id: p.id, rolle: war === id ? null : id }, true);
      P.wer = war === id ? p.id : war ? ersterOhne() : ersterOhne(p.id); sichern(); zeichne(); const g = pult.querySelector(".rollt"); if (g && war !== id) g.scrollTop = 0;
    };
    const andere = () => blatt(() => ({ titel: "Welche Karte liegt da?", innen: [e("p", "Alle Karten aus euren beiden Schachteln."), e(".karten", WW.KARTEN.filter((k) => ["Grundspiel", "Die Gemeinde"].includes(k.schachtel) && k.id !== "hauptmann").map((k) => e("button.karte", [bildchen(k), e("b", k.name)], () => {
      schliesse(); if (!L.rest(z)[k.id] && p.rolle !== k.id) { z = L.tun(z, { art: "karten", karten: Object.assign({}, z.karten, { [k.id]: (z.karten[k.id] || 0) + 1 }) }); P.nachzaehlen = true; } sperre = 0; setze(k.id); })))] }));
    return [e(".kopf", [e("button.k", { html: zeichen("winkel") }, () => { if (i > 0) { P.wer = z.leute[i - 1].id; zeichne(); } else if (P.einstieg) neuAnfangen(); else fertig(); }, { "aria-label": i ? "Zur Person davor" : "Zurück" }), e(".wo", ["Wer hat was?", e("small", (i + 1) + " von " + z.leute.length)]), e("button.k", "Liste", () => blatt(() => ({ titel: "Eingetragen", innen: [e(".leutekopf", [e("p", offen() ? "Halt das Handy zu dir." : "Antippen zum Ändern."), auge("Rollen zeigen", LISTE_MS)]), e(".stapel", z.leute.map((x) => rollenZeile(x, () => { P.wer = x.id; schliesse(); zeichne(); })))], fuss: [e("button.k", P.einstieg ? "Weiter" : "Zum Spiel", fertig, { style: "width:100%" })] })))]),
      e(".wer", [e("h1" + (langerName(p.name) ? ".lang" : ""), p.name), e(".faden", z.leute.map((x) => e("i" + (x === p ? ".hier" : x.rolle ? ".da" : ""))))]),
      e(".rollt", e(".karten", wahlkarten().map((k) => e("button.karte" + (p.rolle === k.id ? ".gewaehlt" : hat && !rest[k.id] ? ".leer0" : ""), [bildchen(karte(k.id)), e("b", k.name), karte(k.id).echt && e("small", karte(k.id).name), hat && e("span.noch", rest[k.id] || 0)], () => setze(k.id))).concat(hat ? e("button.karte.andere", [e(".bildchen", e("span", "?")), e("b", "Andere Karte")], andere) : []))),
      e(".dock", [e("p.zaehlt", restText() + ".", null, { style: alleGleich ? "" : "margin:0" }), alleGleich && e("button.k.haupt", "Alle übrigen: " + (echt(sorten[0]).mehrzahl || echt(sorten[0]).name), () => { ohne.forEach((x) => { z = L.tun(z, { art: "rolle", id: x.id, rolle: sorten[0] }); }); P.wer = null; sendeStand(); sichern(); zeichne(); }, { style: "width:100%" })])];
  }
  // Beim Eintragen steht der Spielleiter zwischen den Bänken: Auch hier gibt es Rollen nur mit offenem Auge
  const LISTE_MS = 12000;
  const rollenZeile = (p, tu) => { const k = karte(p.rolle, p.id), auf = offen(); return e("button.zeile", [bildchen(!k ? { name: "?" } : auf ? k : { name: " ", bild: "bild/karte-rueck.webp" }), e("span.wort", [e("b", p.name), e("span", !k ? "noch keine Karte" : auf ? (k.echt ? k.echt + ": " + k.name : k.name) : "eingetragen")])], tu); };
  function rollenListe(fertig) {
    const pr = L.pruefung(z);
    return [e(".kopf", [e(".wo", "Stimmt alles?")]), e(".rollt", [e(".leutekopf", [e("p", offen() ? "Halt das Handy zu dir." : "Antippen, wenn etwas nicht stimmt."), auge("Rollen zeigen", LISTE_MS)]), e(".stapel", z.leute.map((p) => rollenZeile(p, () => { P.wer = p.id; zeichne(); })))]),
      e(".dock", [e("p.stand" + (pr.length ? ".ernst" : ""), pr.length ? pr.join(" ") : "Alle Rollen sind eingetragen. Halt das Handy ab jetzt bei dir."), e("button.k.haupt", "Stimmt", fertig, { style: "width:100%" })])];
  }

  /* ---------------------------------------------------------------- Spiel */
  const PHASE = () => (z.phase === "nacht" ? ["nacht", z.nacht + ". Nacht"] : z.phase === "morgen" ? ["morgen", z.tag + ". Morgen"] : z.phase === "tag" ? ["tag", z.tag + ". Tag"] : z.phase === "ende" ? ["siegel", "Ende"] : ["oeffnen", "Vorbereitung"]);
  function kopf() {
    const [b, t] = PHASE(), leben = z.leute.filter((p) => p.lebt).length, gut = funkZ.lage === "verbunden" && funkZ.gegenueber !== false;
    return e(".kopf", [e(".wo", [{ html: zeichen(b) }, t, z.phase !== "einrichten" && e("small", leben + " leben")]),
      e("button.k", e("span.funk" + (P.ohneTv ? ".ohne" : gut ? "" : ".fort")), verbindungsBlatt, { "aria-label": P.ohneTv ? "Ohne Fernseher" : gut ? "Fernseher verbunden" : "Fernseher gerade nicht erreichbar" }),
      Object.assign(e("button.k", { html: zeichen("rueck") }, rueckgaengig, { "aria-label": "Rückgängig" }), { disabled: !stapel.length })]);
  }
  const NUR_ICH = new Set(["geschichte", "besetzung", "urteil", "hauptmann", "tote", "eintragen", "sieger", "rolle", "namen", "karten", "rollen"]);
  const tvDa = () => verbunden() && funkZ.lage === "verbunden" && funkZ.gegenueber !== false;
  // Ohne Fernseher gibt es keine Falle, also schlägt die Führung auch keine vor
  const jetzt = () => L.naechstes(P.ohneTv && z.optionen.falle ? Object.assign({}, z, { optionen: Object.assign({}, z.optionen, { falle: false }) }) : z);
  function falle(a) { if (!tvDa()) return hinweis(P.ohneTv ? "Die Falle braucht den Fernseher." : "Der Fernseher hört gerade nicht. Stell die Falle später."); tun(a); }
  // Ein Fingertipp daneben darf keinen Zug wegwerfen
  const trotzdem = (fehlt, tu) => { if (!fehlt) return tu(); brumm(40); blatt(() => ({ titel: "Moment", innen: [e("p", fehlt)], fuss: [e(".stapel", [e("button.k.haupt", "Zurück zur Wahl", schliesse), e("button.k.leise", "Trotzdem weiter", () => { schliesse(); tu(); })])] })); };
  let warte = null, warteUhr = 0;                                                   // Scheinpause: läuft beim Neuzeichnen weiter
  const warteRest = (s) => (s.warten && warte ? s.warten * 1000 - (Date.now() - warte.ab) : 0);
  function naechst() {
    const s = schritt = jetzt(), zeigt = s.oeffne && !NUR_ICH.has(s.oeffne.art) && s.oeffne.art !== "verteilen", w = s.rundgang;
    const zu = P.zu;
    const knopf = e("button.k.haupt" + (s.warten ? ".wartet" : ""), s.knopf, () => druecke(s, false)); clearTimeout(warteUhr);
    if (s.warten) {
      const id = z.partie + "|" + z.nacht + "|" + s.id; if (!warte || warte.id !== id) warte = { id, ab: Date.now(), frueh: false }; const r = warteRest(s);
      knopf.style.setProperty("--dauer", s.warten + "s"); knopf.style.setProperty("--ab", Math.min(0, warte.ab - Date.now()) + "ms");
      if (r > 0) { knopf.textContent = "Noch kurz warten ..."; warteUhr = setTimeout(() => { if (knopf.isConnected) knopf.textContent = s.knopf; }, r); }
    }
    const wegtext = s.weg_knopf || "Überspringen";
    const pfad = w && w.length ? e("p.pfad", [e("i", s.nachgang ? "Geh erst noch leise vorbei an:" : s.schein ? "Heute wacht niemand auf. Geh trotzdem leise hier vorbei:" : "Erst hingehen, dann drücken. Unterstrichen wacht auf:"), w.map((p) => e("span" + (p.echt ? ".echt" : ""), p.name))]) : null;
    return e("section.naechst" + (zu ? ".zu" : ""), [
      e(".titelzeile", [e("h1" + (s.titel.length > 34 ? ".lang" : ""), s.titel), e("button.falten", { html: zeichen("falten") }, () => { P.zu = !P.zu; sichern(); zeichne(); }, { "aria-label": zu ? "Führung aufklappen" : "Führung einklappen", "aria-expanded": !zu })]),
      e(".lies", [s.nachgang && pfad, s.sag && e("p.sag", s.sag), !s.nachgang && pfad,
        s.hinweis && e("p.merk", s.hinweis), s.geheim && (offen() ? e("p.merk", s.geheim) : null), P.wieso && s.wieso && e("p.wieso", s.wieso)]),
      knopf,
      e(".neben", [s.geheim && auge("Nur für dich"), zeigt && e("button.k", "Selbst tippen", () => druecke(s, true)), s.anpassen && e("button.k", "Ändern", () => selbst(s.anpassen)), s.nachholen && e("button.k", "Nachholen", () => { if (gesperrt()) return; tun(s.nachholen); }), s.weg && e("button.k", wegtext, () => { if (gesperrt()) return; trotzdem(s.fehlt, () => tun(s.weg)); }), s.wieso && e("button.k", P.wieso ? "Schon klar" : "Warum?", () => { P.wieso = !P.wieso; sichern(); zeichne(); })]),
      s.danach && s.danach.length ? e("p.danach", "Danach: " + s.danach.map((d) => d.titel).join(", ")) : null ]);
  }
  const gesperrt = () => { if (Date.now() < sperre) return true; sperre = Date.now() + 450; return false; };   // Doppeltipp darf keinen Schritt überspringen
  function druecke(s, ich) {
    if (gesperrt()) return; brumm(20); hinweisEl.replaceChildren();
    if (warteRest(s) > 0 && !warte.frueh) { warte.frueh = true; return hinweis("Zu schnell, sonst merken es alle."); }
    if (s.aktion && s.aktion.art === "falle") return falle(s.aktion);
    if (s.aktion) tun(s.aktion);
    if (s.oeffne) { if (ich || NUR_ICH.has(s.oeffne.art)) selbst(s.oeffne); else hinhalten(s.oeffne); }
  }

  // Handy weitergeben: danach ist das Pult verdeckt
  const zeigKarte = (id) => { const p = z.leute.find((x) => x.id === id), k = p && karte(p.rolle, id); return k ? { name: k.name, bild: k.bild, ersatz: k.ersatz, kurz: k.kurz, ein: k.ein, echt: k.echt } : { name: "Zeig die Karte", bild: "bild/karte-rueck.webp", kurz: "Die Spielleitung zeigt dir die echte Karte." }; };
  async function hinhalten(o) {
    const d = Object.assign({}, o.daten), art = o.art === "nachfolge" ? "waehlen" : o.art;
    if (["seherin", "sehen", "verteilen"].includes(art)) d.karte = zeigKarte; if (E && z.geschichte) d.geschichte = true;
    if (art === "verteilen") { d.gesehen = P.gesehen.slice(); d.jetzt = (id) => { if (!P.gesehen.includes(id)) P.gesehen.push(id); sichern(); }; }
    if (art === "hexe" && E && !d.traenke) d.traenke = E.traenke();
    if (z.phase !== "nacht" && !d.licht) d.licht = "warm";                          // am Tag ist Licht an: gut lesbar statt nachtdunkel
    verdecke(); let r = null, kaputt = false; try { r = await WW.UEBERGABE.zeigen(art, d); } catch (x) { kaputt = true; console.error(x); hinweis("Das Hinhalten klappt gerade nicht. Tipp die Wahl selbst ein."); }
    verdecke(); if (!z) return; sperre = Date.now() + 450; if (!r && !kaputt) return abgebrochen("Rollen bleiben noch kurz verdeckt."); const a = r && L.ergebnis(z, o, r); if (a) tun(a); else zeichne();
  }

  // Der Spielleiter tippt selbst ein, worauf stumm gezeigt wird
  const ZAHL = { amor: 2, verlieben: 2, verzaubern: 2 };
  function selbst(o) {
    const geheim = z.phase === "nacht", d = o.daten || {}, gib = (r) => { schliesse(); const a = L.ergebnis(z, o, r); if (a) tun(a); };
    if (o.art === "namen") return gehe("namen"); if (o.art === "geschichte") return gehe("geschichte"); if (o.art === "besetzung") return gehe("besetzung"); if (o.art === "karten") { if (!z.karten) kartenVor(); return gehe("karten"); } if (o.art === "rollen") { P.wer = ersterOhne(); return gehe("rollen"); }
    if (o.art === "rolle") return rollenBlatt(o.person);
    if (o.art === "hexe") return hexenBlatt(d, gib);
    if (o.art === "verliebte") return blatt(() => ({ titel: "Die Verliebten", innen: [e("p", "Tipp beide leise an: " + und(d.paar.map((p) => p.name)) + ". Sie heben kurz den Kopf und sehen sich an.")], fuss: [e("button.k.haupt", "Haben sich gesehen", () => gib({ gesehen: true }), { style: "width:100%" })] }), null, true);
    if (o.art === "janein") return blatt(() => ({ titel: d.titel, innen: [e("p", d.satz), e(".zwei", [e("button.k", d.ja, () => gib({ ja: true })), e("button.k", d.nein, () => gib({ ja: false }))])] }), null, true);
    if (o.art === "sieger") return blatt(() => ({ titel: "Wer hat gewonnen?", innen: [e(".stapel", d.auswahl.map((a) => e("button.k", a.text, () => gib({ team: a.team }))))] }));
    if (o.art === "kartenwahl") return blatt(() => ({ titel: d.titel, innen: [e("p", d.satz), e(".stapel", d.karten.map((k, i) => e("button.zeile", [bildchen(k), e("span.wort", [e("b", k.name), e("span", k.kurz)])], () => gib({ nr: i })))), e("button.k", d.keiner, () => gib({ nr: -1 }), { style: "width:100%;margin-top:10px" })] }), null, true);
    const zahl = o.art === "tote" ? 99 : d.zahl || ZAHL[o.art] || 1, min = o.art === "tote" ? 0 : d.min || zahl, zu = new Set(d.gesperrt || []); const laut = o.art === "urteil" || o.art === "hauptmann"; let wahl = (d.gewaehlt || []).slice();   // laut: gleich danach steht der Name am Fernseher, darum noch einmal bestätigen
    const titel = o.art === "tote" ? "Wer ist gestorben?" : d.titel || { woelfe: "Werwölfe", jaeger: "Der letzte Schuss" }[o.art] || (o.rolle && karte(o.rolle) ? beide(karte(o.rolle)) : "Wer?"), satz = { woelfe: "Auf wen zeigen die Werwölfe?", seherin: "Wessen Karte?", amor: "Wer verliebt sich?", beschuetzer: "Wer wird bewacht?", jaeger: "Auf wen schießt der Jäger?", tote: "Tippe an, wer heute Nacht gestorben ist." }[o.art] || d.satz;
    const keiner = d.keiner || { woelfe: "Niemand, sie sind sich uneinig", jaeger: "Kein Schuss" }[o.art];
    const nimm = (id) => { if (wahl.includes(id)) wahl = wahl.filter((x) => x !== id); else { wahl.push(id); if (wahl.length > zahl) wahl.shift(); } if (zahl === 1 && wahl.length) { if (o.art === "seherin" || o.art === "sehen") return gesehen(wahl[0]); if (!laut) return gib({ ids: wahl }); } blattNeu(); };
    const gesehen = (id) => blatt(() => ({ titel: z.leute.find((p) => p.id === id).name, innen: [kartenBild(Object.assign({ lang: "" }, karte(z.leute.find((p) => p.id === id).rolle, id) || zeigKarte(id))), e("p", "Zeig die echte Karte stumm und kurz.")], fuss: [e("button.k.haupt", "Gezeigt", () => gib({ ids: [id] }), { style: "width:100%" })] }), null, true);
    // Gleich viele Stimmen: genau dann schreien alle, also steht hier, wie es weitergeht
    const haupt = z.leute.some((p) => p.lebt && p.marken.hauptmann);
    const gleich = () => blatt(() => ({ titel: "Gleich viele Stimmen", innen: [e("p", haupt ? "Der Hauptmann entscheidet, wen von den Gleichen es trifft." : "Noch einmal, nur zwischen den Gleichen. Bei drei zeigen alle auf eine von ihnen."), !haupt && e("p.fein", "Wieder gleich? Dann muss heute niemand gehen.")],
      fuss: [e(".stapel", [!haupt && e("button.k.haupt", "3, 2, 1 ...", () => { sende({ was: "zaehlen" }); selbst(o); }), e("button.k" + (haupt ? ".haupt" : ".leise"), "Zu den Namen", () => selbst(o))])] }));
    blatt(() => ({ titel, innen: [satz && e("p", satz), geheim && o.rolle && !NUR_ICH.has(o.art) && e("p.fein", "Lass stumm auf jemanden zeigen und tipp den Namen an."), e(".zwei", (d.leute || []).map((p) => Object.assign(e("button.k" + (wahl.includes(p.id) ? ".an" : ""), p.name, () => nimm(p.id), { "aria-pressed": wahl.includes(p.id) }), { disabled: zu.has(p.id) }))), keiner && (o.art === "urteil" ? e(".zwei", [e("button.k.leise", keiner, () => gib({ ids: [] })), e("button.k.leise", "Gleich viele", gleich)], null, { style: "margin-top:10px" }) : e("button.k.leise", keiner, () => gib({ ids: [] }), { style: "width:100%;margin-top:10px" }))],
      fuss: zahl > 1 ? [Object.assign(e("button.k.haupt", o.art === "tote" ? (wahl.length ? "Verkünden" : "Niemand ist gestorben") : wahl.length + " von " + zahl + " gewählt", () => gib({ ids: wahl }), { style: "width:100%" }), { disabled: wahl.length < min })]
        : laut && wahl.length ? [e("button.k.haupt", d.frage.replace("{name}", z.leute.find((p) => p.id === wahl[0]).name).replace("?", ""), () => gib({ ids: wahl }), { style: "width:100%" })] : null }), null, geheim);
  }
  function hexenBlatt(d, gib) {
    let rettet = d.gerettet && d.opfer ? d.opfer.id : null, gift = d.vergiftet ? d.vergiftet.id : null; const tr = d.traenke || (E && E.traenke()) || {}, kopf = (t, x) => [e("h2", t), x && e("p.fein", x.name, null, { style: "margin:-8px 0 8px" })];
    blatt(() => ({ titel: beide(karte("hexe")), innen: [
      kopf("Heiltrank", tr.heil), !d.heilen ? e("p", "Schon verbraucht.") : d.opfer === null ? e("p", "Heute gibt es kein Opfer.") : d.opfer ? e("button.k" + (rettet ? ".an" : ""), rettet ? d.opfer.name + " wird gerettet" : d.opfer.name + " retten", () => { rettet = rettet ? null : d.opfer.id; blattNeu(); }, { style: "width:100%", "aria-pressed": !!rettet }) : e("p", "Das Opfer ist noch nicht eingetragen. Ruf erst die Werwölfe."),
      kopf("Gift", tr.gift), !d.gift ? e("p", "Schon verbraucht.") : e(".zwei", d.leute.filter((p) => p.id !== rettet).map((p) => e("button.k" + (gift === p.id ? ".an" : ""), p.name, () => { gift = gift === p.id ? null : p.id; blattNeu(); }, { "aria-pressed": gift === p.id })))],
      fuss: [e("button.k.haupt", rettet || gift ? "So eintragen" : "Nichts tun", () => gib({ heilen: rettet, gift }), { style: "width:100%" })] }), null, true);
  }

  /* ---------------------------------------------------------------- Reiter Leute */
  const MARKE = { hauptmann: "Hauptmann", verliebt: "verliebt", verzaubert: "verzaubert", markiert: "markiert", wolf: "gehört jetzt zu den Wölfen", stimmlos: "ohne Stimme", biss: "ein Biss überlebt" };
  function person(p) {
    const auf = offen(), m = p.marken || {}, k = karte(p.rolle, p.id), stirbt = z.hand.some((t) => t.id === p.id), heim = auf ? Object.keys(MARKE).filter((x) => m[x] && x !== "hauptmann").map((x) => MARKE[x]) : [];
    const offenes = [m.hauptmann && "Hauptmann", p.beruf && z.optionen.berufe && WW.AEMTER[p.beruf] && WW.AEMTER[p.beruf].name, p.aufgedeckt && k && !auf && (k.echt || k.name), m.ohneStimme === z.nacht && z.nacht && "heute ohne Stimme", auf && stirbt && "stirbt am Morgen"].filter(Boolean);
    return e("button.person" + (p.lebt ? "" : ".tot"), [e("span.n" + (langerName(p.name) ? ".lang" : ""), p.name), auf && e("span.r", k ? k.echt || k.name : "keine Karte"), auf && k && k.echt && e("span.z", k.name), heim.length ? e("span.z", heim.join(", ")) : null, offenes.length ? e("span.z", offenes.join(", ")) : null], () => personBlatt(p.id));
  }
  function leute() {
    if (z.phase === "einrichten") return vorbereitung();
    return [e(".leutekopf", [e("p", offen() ? "Halt das Handy zu dir." : "Tippe auf eine Person."), auge()]), E && E.gilt(), e(".leute", z.leute.map(person))];
  }
  function vorbereitung() {
    const zeile = (id, t, s, tu) => e("button.zeile", [e("span", { html: zeichen(id) }, null, { style: "padding:0 4px 0 9px" }), e("span.wort", [e("b", t), e("span", s)])], tu), ohne = z.leute.filter((p) => !p.rolle).length, n = z.leute.length;
    return [e("h2", "Vorbereitung"), e(".stapel", [zeile("name", "Namen", n ? n + " Leute" : "noch niemand", () => gehe("namen")), n >= MIND && E && E.da() && zeile("oeffnen", "Geschichte", (E.aktuell() || { titel: "Klassisch" }).titel, () => gehe("geschichte")), n >= MIND && zeile("karte", "Karten", z.karten ? und(Object.keys(z.karten).map((id) => mal(z.karten[id], id))) : "noch nicht gewählt", () => selbst({ art: "karten" })),
      n >= MIND && z.karten && zeile("aufdecken", "Rollen", ohne === n ? "noch nicht eingetragen" : ohne ? ohne + " fehlen noch" : "alle eingetragen", () => { if (!ohne) P.wer = null; gehe("rollen"); })])];
  }
  function personBlatt(id) {
    blatt(() => {
      const p = z.leute.find((x) => x.id === id); if (!p) return null; const m = p.marken || {}, k = karte(p.rolle, p.id), stirbt = z.hand.some((t) => t.id === id), nachts = z.phase === "nacht" || z.morgenOffen, tu = (a) => { schliesse(); tun(a); };
      const marke = (x, t) => e("button.k" + (m[x] ? ".an" : ""), t, () => { tun({ art: "marke", id, marke: x, an: m[x] ? false : true }); }, { "aria-pressed": !!m[x] });
      return { titel: p.name, innen: [e(".zwei", [
        p.lebt ? stirbt ? e("button.k", "Stirbt doch nicht", () => tu({ art: "leben", id })) : e("button.k", [{ html: zeichen("stirbt") }, nachts ? "Stirbt heute Nacht" : "Stirbt"], () => { tu({ art: "tod", id }); hinweis(nachts ? p.name + " steht am Morgen auf der Liste" : p.name + " ist tot", "Zurück", rueckgaengig); }) : e("button.k", [{ html: zeichen("zurueck") }, "Lebt wieder"], () => tu({ art: "leben", id })),
        p.aufgedeckt ? Object.assign(e("button.k", "Ist aufgedeckt"), { disabled: true }) : e("button.k", [{ html: zeichen("aufdecken") }, "Karte aufdecken"], () => { if (!p.rolle) return rollenBlatt(id); frage(p.name + " aufdecken?", "Am Fernseher kommt ein Trommelwirbel, dann sehen alle die Karte.", "Trommelwirbel!", () => tun({ art: "aufdecken", id })); }),
        p.lebt && e("button.k", [{ html: zeichen("falle") }, "Erwischt!"], () => erwischt(p)), z.phase !== "nacht" && e("button.k" + (m.hauptmann ? ".an" : ""), "Hauptmann", () => tun({ art: "hauptmann", id: m.hauptmann ? null : id }), { "aria-pressed": !!m.hauptmann }),
        z.optionen.berufe && e("button.k.breit", p.beruf ? "Beruf: " + WW.AEMTER[p.beruf].name : "Gebäude oder Beruf", () => berufBlatt(id)) ]),
        e("h2", "Geheim"), offen() ? [k ? kartenBild(k) : e("p", "Noch keine Karte eingetragen."), e(".zwei", [e("button.k", k ? "Rolle ändern" : "Rolle eintragen", () => rollenBlatt(id)), k && e("button.k", "Dieser Person zeigen", () => { schliesse(); verdecke(); WW.UEBERGABE.zeigen("karte", { person: { id, name: p.name }, karte: zeigKarte(id) }).then(() => zeichne()); }), marke("verliebt", "Verliebt"), marke("verzaubert", "Verzaubert"), marke("wolf", "Jetzt ein Wolf"), marke("stimmlos", "Ohne Stimme")]), e("div", auge(), null, { style: "margin-top:10px" })] : auge("Rolle zeigen"),
        e("div", e("button.k.leise", "Umbenennen", () => umbenennen(id)), null, { style: "margin-top:14px" })] };
    });
  }
  function erwischt(p) {
    const spaeter = z.phase === "nacht" || z.morgenOffen, tu = (strafe) => { schliesse(); tun({ art: "erwischt", id: p.id, strafe }); if (strafe === "raus" && spaeter) hinweis(p.name + " steht am Morgen auf der Liste", null, null, 4000); };
    blatt(() => ({ titel: p.name + " hat geblinzelt", innen: [e("p", "Der Fernseher schlägt Alarm und nennt den Namen. Welche Strafe?"), e(".stapel", [e("button.k", "Ein Schluck", () => tu("schluck")), e("button.k", "Heute keine Stimme", () => tu("stimme")), e("button.k.weg", "Raus aus dem Spiel", () => tu("raus"))])] }));
  }
  function rollenBlatt(id) {
    const p = z.leute.find((x) => x.id === id), l = wahlkarten(), auswahl = l.concat(WW.KARTEN.filter((k) => !l.includes(k)));
    blatt(() => ({ titel: "Karte von " + p.name, innen: [e(".karten", auswahl.map((k) => e("button.karte" + (p.rolle === k.id && offen() ? ".gewaehlt" : ""), [bildchen(karte(k.id)), e("b", k.name)], () => { schliesse(); tun({ art: "rolle", id, rolle: k.id }); })))] }));
  }
  function berufBlatt(id) {
    blatt(() => ({ titel: "Beruf", innen: [e("p", "Diese Karte liegt offen vor der Person."), e(".stapel", Object.values(WW.AEMTER).filter((a) => a.beruf).map((a) => e("button.zeile", e("span.wort", [e("b", a.name + ", " + a.ort), e("span", a.kurz)], null, { style: "padding-left:8px" }), () => { schliesse(); tun({ art: "beruf", id, beruf: a.id }); }))), e("button.k.leise", "Kein Beruf", () => { schliesse(); tun({ art: "beruf", id, beruf: null }); }, { style: "width:100%;margin-top:10px" })] }));
  }
  function umbenennen(id) {
    const p = z.leute.find((x) => x.id === id); let wert = p.name;
    blatt(() => { const f = e("input.feld", null, null, { autocomplete: "off", autocapitalize: "words", enterkeyhint: "done", maxlength: N.LAENGE, "aria-label": "Name" }); f.value = wert; f.addEventListener("input", () => { wert = f.value; }); const ok = () => { schliesse(); tun({ art: "umbenennen", id, name: wert }); zettel = null; }; f.addEventListener("keydown", (x) => { if (x.key === "Enter") ok(); }); return { titel: "Umbenennen", innen: [e(".eingabe", f)], fuss: [e("button.k.haupt", "Fertig", ok, { style: "width:100%" })] }; });
  }

  /* ---------------------------------------------------------------- Reiter Nacht */
  // Name wie in der Nachtliste (Mehrzahl bei den Wölfen), in einer Geschichte der von dort
  const nachtKarte = (x) => { const k = karte(x.rolle === "verliebte" ? null : x.rolle); return !k ? null : k.echt ? Object.assign({}, k, { name: x.wer.length > 1 && k.mehrzahl || k.name }) : Object.assign({}, k, { name: x.name }); };
  function nacht() {
    if (z.phase !== "nacht") return z.phase === "einrichten" ? [e("p", "Hier stehen nachts alle Rollen, die aufwachen. Erst kommt die Vorbereitung.")] : [e("p", "Es ist hell. Nachts stehen hier alle Rollen, die aufwachen.", null, { style: "margin-bottom:12px" }), z.phase !== "ende" && e("button.k", [{ html: zeichen("nacht") }, "Nacht beginnen"], () => frage("Nacht beginnen?", "Der Fernseher wird dunkel. Was heute noch offen war, fällt weg.", "Nacht beginnt", () => tun({ art: "nacht" })), { style: "width:100%" })];
    const auf = offen();
    return [e(".leutekopf", [e("p", "Antippen ruft eine Rolle, auch außer der Reihe."), auge("Wer?")]), e(".stapel", L.nachtliste(z).map((x) => {
      const k = nachtKarte(x) || { name: "Verliebte", bild: "bild/herz.webp", farbe: "#5a1a22" }, w = x.wer.map((id) => z.leute.find((p) => p.id === id).name);
      return e("button.zeile" + (x.dran ? ".dran" : x.erledigt ? ".fertig" : ""), [bildchen(k), e("span.wort", [e("b", k.name), echtZeile(k), e("span", auf ? (w.length ? und(w) : x.unbekannt ? "noch nicht eingetragen" : "niemand mehr, nur zum Schein rufen") : (k.kurz || "Sehen sich an und wissen Bescheid."))]), e("span.stand", x.dran ? "wach" : x.erledigt ? "war dran" : "")], () => { if (gesperrt() || x.dran) return; trotzdem(L.ohneWahl(z, z.dran), () => { P.zu = false; tun({ art: "dran", rolle: x.rolle }); }); });
    })), e("button.k", [{ html: zeichen("falle") }, "Falle stellen"], () => { if (z.dran) return hinweis("Erst, wenn niemand wach ist."); falle({ art: "falle" }); }, { style: "width:100%;margin-top:12px" })];
  }

  /* ---------------------------------------------------------------- Reiter Bühne */
  const KLAENGE = [["Wölfe", "wolf:Wolfsgeheul,wolf-nah:Wolf ganz nah,schrei:Schrei,schritte:Schritte,tuer:Knarrende Tür"], ["Nacht und Wetter", "eule:Eule,wind-boee:Windböe,donner:Donner,kraehe:Krähen"], ["Dorf", "hahn:Hahnenschrei,glocke:Kirchenglocke,glocken-toten:Totenglocke,menge:Wütende Menge,raunen:Raunen"],
    ["Spannung", "herz:Herzschlag,trommel:Trommelwirbel,schlag:Paukenschlag,spannung:Anspannung,schuss:Schuss"], ["Zauber", "trank:Hexentrank,magie:Magie,harfe:Harfe,karte:Karte umdrehen,siegel:Wachssiegel,oeffnen:Buch aufschlagen"], ["Ende", "erfolg-dorf:Sieg des Dorfes,erfolg-wolf:Sieg der Wölfe"]];
  const HEIKEL = new Set(["trank", "magie", "harfe", "karte", "siegel", "schuss"]);   // verraten nachts, wer gerade wach ist
  const ZEICHEN_ZU = { Wölfe: "wolf", Spannung: "spannung", Dorf: "vogel", Zauber: "magie", Übergänge: "daemmerung" }, klangZeichen = (x) => (/schuss$/.test(x.id) ? "schuss" : /heul|atem|angriff/.test(x.id) ? "wolf-nah" : /schritt|schlappen/.test(x.id) ? "schritte" : /knack/.test(x.id) ? "wind-boee" : /nacht/.test(x.id) ? "nacht" : /morgen/.test(x.id) ? "morgen" : /wuerfel/.test(x.id) ? "wuerfel" : /glocke|gong|klingel|horn/.test(x.id) ? "glocke" : "klar");
  function buehne() {
    const B = P.buehne, k = (id, t, tu, an) => e("button.k.klang" + (an ? ".an" : ""), [{ html: zeichen(id) }, e("span", t)], () => { brumm(12); tu(); }, an === undefined ? {} : { "aria-pressed": !!an }), neu = () => { sichern(); zeichne(); };
    const bild = (id, t) => k(id, t, () => { B.schwarz = false; sende({ was: "szene", id, nr: id === "nacht" ? z.nacht || 1 : z.tag || 1 }); hinweis(t + " am Fernseher"); neu(); }), dauer = (id, z0, t) => k(z0, t, () => { const an = B.bett !== id; B.bett = an ? id : null; sende({ was: "stimmung", id, an }); neu(); }, B.bett === id), wetter = (id, t) => k(id === "glut" ? "feuer" : id, t, () => { B.wetter[id] = !B.wetter[id]; sende({ was: "wetter", id, an: B.wetter[id] }); neu(); }, !!B.wetter[id]);
    const wahlKlang = (x) => { const heikel = z.phase === "nacht" && (HEIKEL.has(x.id) || /-schuss$/.test(x.id)); if (x.art === "stimmung") return dauer(x.id, ZEICHEN_ZU[x.gruppe] || "wind-boee", x.name);
      return k(Z[x.id] ? x.id : klangZeichen(x), [x.name, heikel && e("small", "verrät gerade etwas")], () => { if (heikel) return frage(x.name + " jetzt?", "Dieser Klang verrät nachts, wer gerade wach ist.", "Trotzdem", () => sende({ was: "klang", id: x.id })); sende({ was: "klang", id: x.id }); }); };
    const gruppen = E && E.klanggruppen(), eigene = E && E.aktuell() && gruppen ? gruppen.shift() : null, FEST = new Set(["nacht", "gewitter", "feuer", "spannung", "tag", "beratung", "abstimmung"]);
    return [P.ohneTv && e("p.merk", "Kein Fernseher verbunden. Diese Knöpfe bewirken gerade nichts."),
      E && e(".zwei", [k("wuerfel", "Schicksal würfeln", () => E.schicksal()), k("film", "Erklärfilm", () => E.film())]), eigene && [e("h2", eigene[0]), e(".zwei", eigene[1].map(wahlKlang))],
      e("h2", "Ablauf"), e(".zwei", [k("abstimmung", "3, 2, 1, zeigt!", () => sende({ was: "zaehlen" })), k("falle", "Falle", () => { if (z.phase === "nacht" && z.dran) return hinweis("Erst, wenn niemand wach ist."); falle({ art: "falle" }); }), k("uhr", "Uhr 3 Minuten", () => sende({ was: "uhr", sekunden: 180 })), k("uhr", "Uhr 5 Minuten", () => sende({ was: "uhr", sekunden: 300 })), k("stopp", "Uhr anhalten", () => { B.halt = !B.halt; sende({ was: "uhr", sekunden: B.halt ? "halt" : "weiter" }); neu(); }, !!B.halt), k("uhr", "Uhr weg", () => { B.halt = false; sende({ was: "uhr", sekunden: "weg" }); neu(); }), k("name", "Eigener Text", textBlatt), k("schlag", "Bild freiräumen", () => sende({ was: "weg" }))]),
      e("h2", "Bild"), e(".zwei", [bild("nacht", "Nacht"), bild("daemmerung", "Dämmerung"), bild("morgen", "Morgen"), bild("tag", "Tag"), bild("blutmond", "Blutmond"), k("auge", "Stockdunkel", () => { B.schwarz = !B.schwarz; sende({ was: "schwarz", an: B.schwarz }); neu(); }, B.schwarz)]),
      e("h2", "Wetter"), e(".zwei", [wetter("nebel", "Nebel"), wetter("gewitter", "Gewitter"), wetter("schnee", "Schnee"), wetter("glut", "Funkenflug")]),
      e("h2", "Klangteppich"), e("p.fein", "Läuft durch und überdeckt nachts Schritte und Rascheln.", null, { style: "margin-bottom:8px" }), e(".zwei", [dauer("nacht", "nacht", "Nacht"), dauer("gewitter", "gewitter", "Regen und Donner"), dauer("feuer", "feuer", "Lagerfeuer"), dauer("spannung", "spannung", "Spannung"), dauer("tag", "vogel", "Tag im Dorf"), dauer("beratung", "beratung", "Beratung"), dauer("abstimmung", "abstimmung", "Abstimmung")]),
      e("h2", "Lautstärke"), e(".wahl3", [[0, "Aus"], [.4, "Leise"], [.8, "Normal"], [1, "Laut"]].map(([w, t]) => e("button" + (P.laut === w ? ".an" : ""), t, () => { P.laut = w; sende({ was: "laut", wert: w }); neu(); }))),
      e("h2", "Hintergrundgeräusche"), e("p.fein", "Knacken, Wind, Tiere, Stimmen: kommen von selbst und verraten nichts.", null, { style: "margin-bottom:8px" }), e(".wahl3", [["viel", "Viel"], ["wenig", "Wenig"], ["aus", "Aus"]].map(([w, t]) => e("button" + (P.geraeusche === w ? ".an" : ""), t, () => { P.geraeusche = w; sende({ was: "geraeusche", wert: w }); neu(); }))),
      gruppen ? gruppen.map(([g, l]) => { const r = l.filter((x) => !(x.art === "stimmung" && FEST.has(x.id))); return r.length ? [e("h2", g), e(".zwei", r.map(wahlKlang))] : null; }) : KLAENGE.map(([g, l]) => [e("h2", g), e(".zwei", l.split(",").map((x) => { const [id, t] = x.split(":"), heikel = HEIKEL.has(id) && z.phase === "nacht"; return k(id, [t, heikel && e("small", "verrät gerade etwas")], () => { if (heikel) return frage(t + " jetzt?", "Dieser Klang verrät nachts, wer gerade wach ist.", "Trotzdem", () => sende({ was: "klang", id })); sende({ was: "klang", id }); }); }))]) ];
  }
  function textBlatt() {
    let t = ""; blatt(() => { const f = e("input.feld", null, null, { maxlength: 60, placeholder: "Zum Beispiel: Pause, Pizza ist da", enterkeyhint: "send", "aria-label": "Text für den Fernseher" }); f.value = t; f.addEventListener("input", () => { t = f.value; }); const ok = () => { if (!t.trim()) return; schliesse(); sende({ was: "text", titel: t.trim(), text: "" }); }; f.addEventListener("keydown", (x) => { if (x.key === "Enter") ok(); }); return { titel: "Text am Fernseher", innen: [e(".eingabe", f)], fuss: [e("button.k.haupt", "Zeigen", ok, { style: "width:100%" })] }; });
  }

  /* ---------------------------------------------------------------- Reiter Mehr */
  function mehr() {
    const o = z.optionen, uhr = [[0, "Ohne"], [180, "3 Min."], [300, "5 Min."], [480, "8 Min."]];
    return [e(".zwei", [e("button.k", "So geht das Spiel", anleitung), E && e("button.k", "Erklärfilm am Fernseher", () => E.film()), e("button.k", "Was bisher war", verlauf), e("button.k", "Jemand kommt dazu", dazu), e("button.k", "Jemand geht heim", heim)]),
      e("h2", "Regeln heute"),
      schalter("Karte nach dem Tod anbieten", "Aus: Alle Karten bleiben bis zum Ende verdeckt.", o.aufdecken !== "verdeckt", () => option("aufdecken", o.aufdecken === "verdeckt" ? "fragen" : "verdeckt")), E && schalter("Schicksalswürfel vorschlagen", "Höchstens einmal am Tag eine lustige Regel für alle. Verrät nie etwas.", E.wuerfelAn(), () => option("schicksal", E.wuerfelUm())), schalter("Hauptmann", "Seine Stimme zählt doppelt.", o.hauptmann, () => option("hauptmann", !o.hauptmann)),
      schalter("Sanfte erste Nacht", "Die Werwölfe lernen sich nur kennen, niemand stirbt.", o.erstnacht === "kennenlernen", () => option("erstnacht", o.erstnacht === "kennenlernen" ? "voll" : "kennenlernen")), schalter("Gebäude und Berufe", "Aus Die Gemeinde.", o.berufe, () => option("berufe", !o.berufe)),
      e("p", "Uhr fürs erste Gespräch", null, { style: "margin:16px 0 8px;font-weight:700" }), e(".wahl3", uhr.map(([s, t]) => e("button" + (o.uhr === s ? ".an" : ""), t, () => option("uhr", s)))),
      e("h2", "Gegen Schummler"), schalter("Falle vorschlagen", "Etwa einmal je Nacht zeigt der Fernseher lautlos Unsinn.", o.falle, () => option("falle", !o.falle)), schalter("Scheinbesuche", "Du gehst jedes Mal an mehreren Leuten vorbei.", o.rundgang, () => option("rundgang", !o.rundgang)), schalter("Rolle am Fernseher ansagen", "Zeigt, wer gerade wach sein soll. Sonst bleibt das Bild gleich.", o.ansagen, () => option("ansagen", !o.ansagen)),
      e("h2", "Spiel"), e(".stapel", [
        z.phase !== "einrichten" && e("button.k", "Neue Runde, gleiche Leute", () => frage("Neue Runde?", "Alle leben wieder, die Rollen werden gelöscht. Namen und Karten bleiben.", "Neue Runde", () => { P.gesehen = []; P.wer = null; tun({ art: "nochmal" }); })),
        z.phase !== "einrichten" && z.phase !== "ende" && e("button.k", "Spiel jetzt beenden", () => selbst({ art: "sieger", daten: { auswahl: [["dorf", "Das Dorf gewinnt"], ["wolf", "Die Werwölfe gewinnen"], ["liebe", "Die Verliebten gewinnen"], ["niemand", "Niemand gewinnt"]].map(([team, text]) => ({ team, text })) } })),
        z.phase === "einrichten" && e("button.k", "Ganz von vorn", () => frage("Ganz von vorn?", "Namen, Karten und Rollen werden gelöscht.", "Alles löschen", () => { P.bekannte = [...new Set(z.leute.map((p) => p.name).concat(P.bekannte))].slice(0, 40); z = L.neu({}); stapel = []; zettel = null; P.gesehen = []; P.artHand = false; sendeStand(); gehe("namen"); })),
        !P.ohneTv && e("button.k.weg", "Leitung abgeben", () => frage("Leitung abgeben?", "Der Fernseher zeigt einen neuen Code. Auf diesem Handy werden alle Rollen gelöscht. Das nächste Handy kann das Spiel übernehmen und trägt die Karten neu ein.", "Abgeben und löschen", () => { F.abgeben(); hinweis("Der Fernseher zeigt gleich den neuen Code."); })) ])];
  }
  function anleitung() { blatt(() => ({ titel: "So geht das Spiel", innen: ["Oben steht immer, was als Nächstes kommt. Lies den Satz laut vor und drück den großen Knopf. Mehr musst du nicht können.", "Nachts weckst du eine Rolle nach der anderen. Steht dort „Handy an“ und ein Name, halt der Person das Handy hin. Sie tippt, du drückst danach lange auf das Siegel.",
    "Will jemand lieber stumm zeigen, nimm „Selbst tippen“ und trag es für sie ein.", "Am Morgen sagst du nur, wer fehlt. Nie, woran es lag.", "Am Tag reden alle, dann zählt der Fernseher drei, zwei, eins, und jeder zeigt auf jemanden.", "Vertippt? Der gebogene Pfeil oben rechts nimmt jeden Schritt zurück.", "Lad das Handy vorher voll und leg ein Ladekabel bereit. Geht es doch aus: am Fernseher Kanal hoch drücken, „Neuer Spielleiter“ wählen und mit einem anderen Handy scannen. Das übernimmt das laufende Spiel.", "Halt das Handy immer so, dass nur du es siehst. Rollen stehen nur da, solange du das Auge drückst."].map((t) => e("p", t)), fuss: [e("button.k.haupt", "Alles klar", schliesse, { style: "width:100%" })] })); }
  function verlauf() { blatt(() => ({ titel: "Was bisher war", innen: offen() ? (z.verlauf.length ? z.verlauf.map((v, i) => { const t = (v.phase === "nacht" ? v.nacht + ". Nacht" : v.tag + ". Tag"), a = z.verlauf[i - 1], neu = !a || (a.phase === "nacht") !== (v.phase === "nacht") || a.nacht !== v.nacht; return [neu && e("h2", t), e("p", v.text)]; }) : e("p", "Noch ist nichts passiert.")) : [e("p", "Hier steht Geheimes."), auge("Verlauf zeigen")] })); }
  function dazu() {
    let t = ""; blatt(() => { const f = e("input.feld", null, null, { autocomplete: "off", autocapitalize: "words", enterkeyhint: "done", maxlength: N.LAENGE, placeholder: "Name", "aria-label": "Name" }); f.value = t; f.addEventListener("input", () => { t = f.value; });
      const ok = () => { const n = N.sauber(t); if (!n) return; if (z.leute.some((p) => N.falte(p.name) === N.falte(n))) return hinweis(n + " ist schon dabei"); const id = N.neueId(); schliesse(); tun({ art: "person_neu", id, name: n }); zettel = null; if (z.phase !== "einrichten") rollenBlatt(id); }; f.addEventListener("keydown", (x) => { if (x.key === "Enter") ok(); });
      return { titel: "Wer kommt dazu?", innen: [e(".eingabe", f)], fuss: [e("button.k.haupt", "Dazu", ok, { style: "width:100%" })] }; });
  }
  function heim() { blatt(() => ({ titel: "Wer geht heim?", innen: [e("p", "Die Person verschwindet ganz aus dem Spiel."), e(".zwei", z.leute.map((p) => e("button.k", p.name, () => { schliesse(); tun({ art: "person_weg", id: p.id }); zettel = null; hinweis(p.name + " ist heimgegangen", "Zurück", rueckgaengig); })))] })); }
  function verbindungsBlatt() {
    const gut = funkZ.lage === "verbunden"; blatt(() => ({ titel: P.ohneTv ? "Ohne Fernseher" : gut ? "Verbunden" : "Fernseher weg", innen: [funkZ.wappen && !P.ohneTv ? e(".gross-karte", [e("div", { html: F.wappenBild(funkZ.wappen, 96) }), e("div", [e("b", funkZ.wappen.wort), e("p", "Dasselbe Wappen muss am Fernseher stehen.")])]) : null, e("p", P.ohneTv ? "Du leitest nur mit dem Handy. Scann den Code am Fernseher, dann macht er Bild und Ton." : gut && funkZ.gegenueber === false ? "Der Fernseher meldet sich gerade nicht. Schau, ob er an ist und Werwolf offen hat." : gut ? "Der Fernseher hört auf dieses Handy." : "Ich versuche es von selbst weiter. Du kannst ruhig weiterspielen, der Fernseher holt danach auf.")], fuss: [!P.ohneTv && e("button.k", "Stand noch einmal schicken", () => { schliesse(); if (z.phase !== "einrichten" && z.phase !== "ende") sende({ was: "szene", id: z.phase, nr: z.phase === "nacht" ? z.nacht : z.tag }); sendeStand(); hinweis("Geschickt"); }, { style: "width:100%" })] }));
  }

  const REITER = { leute: ["leute", "Leute", leute], nacht: ["nacht", "Nacht", nacht], buehne: ["buehne", "Bühne", buehne], mehr: ["mehr", "Mehr", mehr] };
  function spiel() {
    if (E) { const s = jetzt(); if (E.istLesen(s)) { schritt = s; clearTimeout(warteUhr); return E.leseSeite(s); } }
    return [kopf(), naechst(), e(".rollt", REITER[P.reiter][2]()), e("nav.reiter", Object.keys(REITER).map((r) => e("button" + (P.reiter === r ? ".an" : ""), [{ html: zeichen(REITER[r][0]) }, REITER[r][1]], () => { if (P.reiter !== r && !augeFrei()) return; P.reiter = r; sichern(); zeichne(); }, P.reiter === r ? { "aria-current": "page" } : {})))];
  }
  const SEITE = { start, namen, geschichte: () => (E ? E.modusSeite() : kartenSeite()), besetzung: () => (E ? E.besetzungSeite() : kartenSeite()), karten: kartenSeite, rollen: rollenSeite, einstieg: einstiegSeite, spiel };
  const zeichneRoh = zeichne; zeichne = function () { zeichneRoh(); if (P.seite === "namen") { feldHoeren(); zeichneNamen(); } };
  function feldHoeren() {
    const f = pult.querySelector("input.feld"), dock = pult.querySelector(".namendock"); if (!f) return;
    f.addEventListener("input", () => { getippt = f.value; const m = /^(.*[,;\n])\s*([^,;\n]*)$/.exec(f.value); if (m && m[1].trim().length > 1) { N.ausFeld(m[1]).forEach((n) => zettel.dazu(n)); f.value = getippt = m[2]; zeichneNamen(true); } vorschlaege(); });
    f.addEventListener("keydown", (x) => { if (x.key === "Enter") { x.preventDefault(); eintragen(true); } });
    f.addEventListener("focus", () => { mikroAus(); dock.classList.add("tippt"); zeichneNamen(true); }); f.addEventListener("blur", () => setTimeout(() => { if (document.activeElement !== f) { dock.classList.remove("tippt"); zeichneNamen(); } }, 120));
  }

  /* ---------------------------------------------------------------- Nicht versehentlich verlassen */
  const wall = () => { try { if (!history.state || !history.state.wwPult) history.pushState({ wwPult: 1 }, ""); } catch (x) { /* egal */ } };
  addEventListener("pointerup", wall); addEventListener("keyup", wall);
  addEventListener("popstate", () => {                                             // Zurück-Geste: Blatt zu, sonst eine Seite zurück, nie hinaus
    if (WW.UEBERGABE && WW.UEBERGABE.offen) return; wall();
    if (schliesse()) { zeichne(); return; }
    if (P.seite === "einstieg") { P.wer = ersterOhne(); gehe("rollen"); return; }
    if (P.seite === "geschichte") { H.zurueckVonModus(); return; } if (P.seite === "besetzung") { gehe("geschichte"); return; }
    if (P.seite === "rollen" || P.seite === "karten") { const i = z.leute.findIndex((p) => p.id === P.wer); if (P.seite === "rollen" && i > 0) { P.wer = z.leute[i - 1].id; zeichne(); } else if (P.seite === "rollen" && P.einstieg) neuAnfangen(); else gehe(P.seite === "karten" && !z.getan.karten ? "namen" : "spiel"); return; }
    if (P.seite === "spiel" && E && E.istLesen(jetzt())) { E.blaettereZurueck(jetzt()); return; }
    if (P.seite === "spiel" && P.reiter !== "leute") { P.reiter = "leute"; zeichne(); return; }
    if (z && z.leute.length) hinweis("Das Spiel bleibt offen. Es ist alles gesichert.");
  });
  addEventListener("beforeunload", (x) => { uebernehmeNamen(); if (z && P.seite !== "start" && z.phase !== "einrichten" && z.phase !== "ende") { x.preventDefault(); x.returnValue = ""; } });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { mikroAus(); verdecke(); if (blattGeheim) schliesse(); uebernehmeNamen(); geheimWeg(); sichern(); if (z) zeichne(); } });
  // Beim Zurückkommen aus der Sperre steht nirgends mehr eine Rolle offen da
  function geheimWeg() { if (!z) return; if (P.seite === "einstieg") P.seite = "rollen"; if (P.seite === "rollen") P.wer = ersterOhne(); }
  addEventListener("pagehide", () => { uebernehmeNamen(); sichern(); });
  addEventListener("contextmenu", (x) => { if (x.target.tagName !== "INPUT") x.preventDefault(); });
  addEventListener("ww-uebergabe-abgebrochen", () => { if (z) abgebrochen("Halt das Handy noch einmal hin."); });

  /* ---------------------------------------------------------------- Geschichten (Oberfläche in erzaehlen.js) */
  const H = {
    e, zeichen, blatt, schliesse, hinweis, brumm, frage, sende, tun, gehe, gesperrt, tvDa, z: () => z, P: () => P, zeichne: () => zeichne(),
    weiter() { if (z.phase !== "einrichten" || z.getan.karten || z.leute.every((p) => p.rolle)) return gehe("spiel"); if (!z.karten) kartenVor(); gehe("karten"); },
    zurueckVonModus() { gehe(z.phase !== "einrichten" || z.getan.karten ? "spiel" : "namen"); },
    passt() { const s = L.naechstes(z); if (s.id === "besetzung" && s.aktion) tun(s.aktion, true); H.weiter(); },
  };
  try { if (WW.ERZAEHLEN) E = WW.ERZAEHLEN(H); } catch (x) { console.error("Geschichten", x); }

  /* ---------------------------------------------------------------- Los */
  function lageNeu(n) {
    const war = funkZ.lage; funkZ = n || F.zustand();
    if (funkZ.lage === "abgemeldet" && war !== "abgemeldet" && !P.ohneTv) {        // Leitung abgegeben: hier bleibt nichts Geheimes liegen
      if (WW.UEBERGABE) WW.UEBERGABE.schliessen(); mikroAus(); clearTimeout(uebUhr); const namen = z ? z.leute.map((p) => p.name) : []; z = null; stapel = []; zettel = null; schritt = null; P = Object.assign(P0(), { bekannte: [...new Set(namen.concat(P.bekannte))].slice(0, 40) }); schliesse(); sichern(); zeichne(); return;
    }
    if (funkZ.lage === "verbunden") { P.ohneTv = false; if (P.seite === "start") { if (!funkZ.wappen) { los(); return; } if (!begruesst) { begruesst = funkZ.wappen; brumm(40); grussUhr = setTimeout(weiterNachGruss, 3200); } zeichne(); return; } if (war !== "verbunden" && P.seite === "spiel") sendeStand(); }
    if (P.seite === "start") zeichne();
    else if (P.seite === "spiel") { const k = pult.querySelector(".kopf"); if (k) k.replaceWith(kopf()); }
  }
  function anfang() {
    laden(); const c = (/[#&]k=([a-z0-9]+)/.exec(location.hash) || [])[1];
    if (z && P.seite === "start") P.seite = naechsteSeite();
    if (!z && P.seite !== "start") P.seite = "start";
    if (z && (P.seite === "einstieg" || P.seite === "rollen")) { geheimWeg(); if (!P.wer && !P.einstieg) P.seite = "spiel"; }
    if (F && !(P.ohneTv && !c)) {
      F.beiZustand(lageNeu); F.an((d) => {
        if (d.was === "namen" && Array.isArray(d.namen)) { const l = d.namen.map((x) => N.sauber(x && x.name ? x.name : x)).filter(Boolean); P.vorhin = [...new Set(l)]; P.bekannte = [...new Set(l.concat(P.bekannte))].slice(0, 40); if (zettel) zettel.bekannte.splice(0, zettel.bekannte.length, ...P.bekannte); const g = d.spiel; P.lauf = g && Array.isArray(g.leute) && g.leute.length >= MIND && g.leute.every((p) => p && p.id && p.name) && ["nacht", "morgen", "tag"].includes(g.phase) ? g : null; sichern(); if (P.seite === "namen") zeichneNamen(); }
        if (d.was === "fertig" && d.von === "film" && E) E.filmVorbei();
        if (d.was === "da") { sendeRegler(); if (z && z.leute.length) sendeStand(); }
      });
      if (c) P.ohneTv = false; funkZ = { lage: "koppelt" };
      F.verbinden(c).then(() => { if (c && F.zustand().lage !== "benutzt") try { history.replaceState(history.state, "", location.pathname + location.search); } catch (x) { /* egal */ } }).catch((x) => { console.error(x); });
      if (F.wach) F.wach(true);
    } else if (!c && !z) funkZ = { lage: "kein_code" };
    if (F && F.wach) { F.wach(true); addEventListener("pointerup", () => F.wach(true), { once: true }); }
    zeichne();
    const bilder = () => WW.KARTEN.filter((k) => k.bild && ["Grundspiel", "Die Gemeinde"].includes(k.schachtel)).forEach((k) => { new Image().src = k.bild; }); setTimeout(bilder, 1500);
    // Ablage für Neuladen ohne Netz (sw.js). Von file:// aus gibt es das nicht
    if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) setTimeout(() => navigator.serviceWorker.register("sw.js").catch((x) => console.warn("Ablage", x)), 1200);
    if (WW.UEBERGABE) setTimeout(() => WW.UEBERGABE.bilder(["bild/karte-rueck.webp"]), 2500);
  }
  WW.PULT = { schritt: () => jetzt(), stand: () => z, P: () => P, tun, zettel: () => zettel, zeichne: () => zeichne(), setze(n, p) { z = n; stapel = []; zettel = null; Object.assign(P, p || {}); sichern(); zeichne(); } };
  anfang();
})();
