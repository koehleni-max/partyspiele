// Gemeinschaftsspiele ohne Trinkzwang: Begriffe erklaeren, Pantomime, Wer bin ich, Spion, Stadt-Land-Fluss, Quiz-Duell.
import { spiele as klang } from "./ton.js";
import { esc, knopf, zufall, mischen, name } from "./hilfe.js";
import { BEGRIFFE, PANTOMIME, FIGUREN, ORTE, SLF_KAT, QUIZ, QUIZ_HALLOWEEN } from "./inhalte2.js";
import * as STAPEL from "./stapel.js";
import * as FG from "./fragen_gedaechtnis.js";
import { QUIZ_POOL } from "./fragen_pool/quiz.js";

// data-zahl: neue Punkte zaehlen sichtbar hoch (weich.js, Schritt 4b)
const punkteTafel = (namen, punkte) => `<div class="tafel">${namen.map((nm, j) => `<div><span class="farbe f${j}"></span><b>${esc(nm)}</b><span data-zahl="${punkte[j] || 0}">🏅 ${punkte[j] || 0}</span></div>`).join("")}</div>`;
// mit raum: ohne Wiederholung ueber den ganzen Abend (stapel.js); ohne raum (alte Aufrufe, Tests): je Partie
function stapelZiehen(s, liste, raum, schluessel) {
  if (raum && schluessel) return STAPEL.eins(raum, schluessel, liste.length);
  if (!s.rest || !s.rest.length) s.rest = mischen(liste.map((_, i) => i));
  return s.rest.pop();
}
// lange Woerter (Figuren, Orte) am Handy nicht mitten im Wort trennen: Schrift je nach laengstem Wort kleiner
export function wortKlasse(t) {
  const l = Math.max(0, ...String(t ?? "").split(/[\s-]+/).map((w) => w.length));
  return l > 15 ? "lang3" : l > 12 ? "lang2" : l > 10 ? "lang1" : "";
}

// lokaler Countdown, je Handy selbst gezaehlt (keine Uhren-Abgleiche noetig)
const uhren = {};
function countdown(schluessel, sekunden, beiEnde) {
  if (!uhren[schluessel]) uhren[schluessel] = { ende: performance.now() + sekunden * 1000, gemeldet: false };
  const u = uhren[schluessel];
  const zeichne = () => {
    const rest = Math.max(0, Math.ceil((u.ende - performance.now()) / 1000));
    document.querySelectorAll(`[data-uhr="${schluessel}"]`).forEach((el) => { el.textContent = `⏱️ ${rest}`; el.classList.toggle("knapp", rest <= 10); });
    if (rest > 0 && rest <= 5 && u.tick !== rest) { u.tick = rest; klang("tick"); }
    if (rest <= 0 && !u.gong) { u.gong = true; klang("gong"); }
    if (rest <= 0) { if (!u.gemeldet && beiEnde) { u.gemeldet = true; beiEnde(); } return; }
    requestAnimationFrame(() => setTimeout(zeichne, 200));
  };
  if (!u.laeuft) { u.laeuft = true; zeichne(); } else {
    const rest = Math.max(0, Math.ceil((u.ende - performance.now()) / 1000));
    document.querySelectorAll(`[data-uhr="${schluessel}"]`).forEach((el) => (el.textContent = `⏱️ ${rest}`));
  }
}

// ================================================================ Begriffe erklaeren / Pantomime
function erklaerSpiel(id, titel, emoji, kurz, farben, liste, mitVerboten, sekunden) {
  const spiel = {
    id, name: titel, emoji, kurz, farben,
    start: (namen) => ({ dran: 0, phase: "bereit", punkte: namen.map(() => 0), runde: 0, wort: null, geschafft: 0 }),
    // Gesamtwertung: nach jedem Durchgang (jeder war einmal dran) gewinnt, wer in diesem Durchgang die meisten Punkte holte
    ergebnis(s) {
      if (s.phase !== "pause" || !s.kreisStart || s.dran !== s.punkte.length - 1) return null;
      const plus = s.punkte.map((p, j) => p - (s.kreisStart[j] || 0));
      const max = Math.max(...plus);
      return max > 0 ? { nr: `k${s.runde}`, sieger: plus.map((p, j) => (p === max ? j : -1)).filter((j) => j >= 0) } : null;
    },
    aktion(s, i, a, namen, raum) {
      const zieh = () => stapelZiehen(s, liste, raum, id);
      if (a.typ === "start" && i === s.dran && s.phase === "bereit") { if (s.dran === 0) s.kreisStart = [...s.punkte]; s.phase = "laeuft"; s.runde++; s.geschafft = 0; s.wort = zieh(); }
      else if (s.phase === "laeuft" && i === s.dran) {
        if (a.typ === "richtig") { s.punkte[i]++; if (a.wer !== undefined && a.wer !== i) s.punkte[a.wer]++; s.geschafft++; s.wort = zieh(); }
        if (a.typ === "skip") s.wort = zieh();
        if (a.typ === "verboten") { s.punkte[i] = Math.max(0, s.punkte[i] - 1); s.wort = zieh(); }
        if (a.typ === "zeit") { s.phase = "pause"; }
      } else if (a.typ === "weiter" && s.phase === "pause") { s.dran = (s.dran + 1) % namen.length; s.phase = "bereit"; }
    },
    render(s, ich, namen) {
      const istDran = ich === s.dran;
      const tafel = punkteTafel(namen, s.punkte);
      if (s.phase === "bereit") return `${tafel}<div class="frage">${name(namen, s.dran)} ist dran mit ${mitVerboten ? "Erklären" : "Vorspielen"}</div>
        <p class="mitte leise">${sekunden} Sekunden. Die anderen raten laut. Wer richtig rät, bekommt auch einen Punkt.</p>
        ${istDran ? `<i hidden data-key="${id}d${s.runde}" data-ton="dran"></i>${knopf("▶️ Los – Zeit starten", { typ: "start" }, "gross gruen")}` : `<div class="hinweisbox warten">${esc(namen[s.dran])} startet gleich …</div>`}`;
      if (s.phase === "pause") return `${tafel}<div class="urteil gut">⏰ Zeit um! ${esc(namen[s.dran])} hat ${s.geschafft} Begriff${s.geschafft === 1 ? "" : "e"} geschafft.</div>
        ${knopf("Nächster Spieler ➜", { typ: "weiter" }, "gross")}`;
      const uhr = `<div class="uhr" data-uhr="${id}-${s.runde}">⏱️ ${sekunden}</div>`;
      // Schritt 4b: Begriffe als Tabu-Karte (Wort oben, verbotene Woerter im roten Feld), Pantomime auf einer Buehne mit Vorhang
      const look = mitVerboten ? "bg-tabu" : "pm-buehne";
      if (!istDran) return `${tafel}${uhr}<div class="fragekarte ${look}" style="--k1:${farben[0]};--k2:${farben[1]}"><div class="vor">${esc(namen[s.dran])} ${mitVerboten ? "erklärt" : "spielt vor"}</div>
        <div class="text">Ratet laut mit! 🗣️</div></div><p class="mitte leise">Geschafft: <b data-zahl="${s.geschafft}">${s.geschafft}</b></p>`;
      const w = liste[s.wort];
      const [wort, ...verboten] = Array.isArray(w) ? w : [w];
      return `${tafel}${uhr}<div class="fragekarte fk-zieh ${look}" data-key="${esc(wort)}" data-ton="karte" style="--k1:${farben[0]};--k2:${farben[1]}"><div class="vor">${mitVerboten ? "Erkläre ohne die roten Wörter:" : "Spiel vor – ohne Worte:"}</div>
        <div class="text">${esc(wort)}</div>${verboten.length ? `<div class="verboten">${verboten.map((v) => `<span>${esc(v)}</span>`).join("")}</div>` : ""}</div>
        <p class="mitte leise">Wer hat's erraten?</p>
        <div class="raster">${namen.map((nm, j) => (j === ich ? "" : knopf(`✅ ${esc(nm)}`, { typ: "richtig", wer: j }, "gruen"))).join("")}</div>
        <div class="raster2" style="margin-top:10px">${knopf("⏭️ Überspringen", { typ: "skip" })}${mitVerboten ? knopf("⛔ Verbotenes Wort", { typ: "verboten" }, "rot") : knopf("✅ Richtig", { typ: "richtig" }, "gruen")}</div>`;
    },
    nach(s, ich, senden) {
      if (s.phase === "laeuft") countdown(`${id}-${s.runde}`, sekunden, ich === s.dran ? () => senden({ typ: "zeit" }) : null);
    },
  };
  return spiel;
}
export const begriffe = erklaerSpiel("begriffe", "Begriffe-Rallye", "🗣️", "Erklären ohne die verbotenen Wörter – 60 Sekunden", ["#00b894", "#0a5e57"], BEGRIFFE, true, 60);
export const pantomime = erklaerSpiel("pantomime", "Pantomime", "🤹", "Vorspielen ohne Worte – die anderen raten", ["#fd79a8", "#8e2d6b"], PANTOMIME, false, 60);

// ================================================================ Wer bin ich?
// Am Beamer (Schritt D): die Figur dessen, der fragt, steht gross an der Wand (er sitzt mit dem Ruecken dazu), dazu die
// Zeit je Zug (zeit Sekunden ab seit, Uhr des Gastgebers) und wie viele Zuege jeder schon gebraucht hat (fragen).
// Erraten heisst seit 31.10.2026 (Nico: "ein Druck auf 'Ich weiss, wer ich bin' zaehlt sofort als Gewinn"): Namen
// eintippen, der Gastgeber prueft ihn tolerant (nameTreffer). Falsch = nicht erraten, kurze Meldung nur fuer den Ratenden.
const FUELLWOERTER = new Set(["der", "die", "das", "den", "dem", "des", "aus", "von", "und", "mit", "the", "of", "sendung", "super", "captain", "queen", "kleine", "frau", "herr"]);
const namensForm = (t) => String(t ?? "").toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
function abstand(x, y) {
  if (x === y) return 0;
  let vor = Array.from({ length: y.length + 1 }, (_, j) => j);
  for (let i = 1; i <= x.length; i++) {
    const neu = [i];
    for (let j = 1; j <= y.length; j++) neu[j] = Math.min(vor[j] + 1, neu[j - 1] + 1, vor[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    vor = neu;
  }
  return vor[y.length];
}
// erlaubte Tippfehler je Laenge: kurze Namen genau, laengere mit ein, zwei Fehlern
const toleranz = (n) => (n <= 3 ? 0 : n <= 5 ? 1 : n <= 10 ? 2 : 3);
// -> true, wenn die Eingabe die Figur meint: ganzer Name (auch ohne Klammerzusatz oder nur der Zusatz), ein Teilname
// ab 4 Buchstaben (kein Fuellwort), Gross/klein und Umlaute egal, Leerzeichen/Bindestriche egal, wenige Tippfehler
export function nameTreffer(eingabe, figur) {
  const e = namensForm(eingabe), ek = e.replace(/ /g, "");
  if (ek.length < 2) return false;
  const ohne = String(figur).replace(/\(.*?\)/g, " "), zusatz = (String(figur).match(/\((.*?)\)/) || [])[1] || "";
  const ganze = [figur, ohne, zusatz].map(namensForm).filter((x) => x.replace(/ /g, "").length >= 2);
  const teile = namensForm(figur).split(" ").filter((w) => w.length >= 4 && !FUELLWOERTER.has(w));
  const passt = (k) => { const kk = k.replace(/ /g, ""); return abstand(ek, kk) <= toleranz(kk.length); };
  if (ganze.some(passt) || teile.some(passt)) return true;
  // mehrere Woerter, jedes davon steckt im Namen ("Jack Sparrow" fuer "Captain Jack Sparrow")
  const woerter = namensForm(figur).split(" ");
  const ew = e.split(" ").filter((w) => w.length >= 3 && !FUELLWOERTER.has(w));
  const nah = (w, t) => abstand(w, t) <= toleranz(t.length);
  if (ew.length && ew.every((w) => woerter.some((t) => nah(w, t))) && ew.some((w) => teile.some((t) => nah(w, t)))) return true;
  // ganzer Satz mit dem Namen darin ("ich bin Harry Potter")
  return ganze.some((k) => k.replace(/ /g, "").length >= 4 && ek.includes(k.replace(/ /g, "")));
}
// Figur von Spieler j: von der Gruppe gewaehlt (s.eigen) oder aus der Liste
export const figurVon = (s, j) => (s && s.eigen && s.eigen[j]) || FIGUREN[s.figur[j]] || "";
// Gruppe waehlt (Nico 31.10.2026, Punkt 10): einer schlaegt fuer einen Mitspieler eine Figur vor, die anderen stimmen zu,
// der Betroffene sieht davon nichts. Angenommen ist sie mit der Mehrheit der anderen (der Vorschlagende zaehlt mit).
const mehrheit = (n) => Math.floor((n - 1) / 2) + 1;
const VORSCHLAG_MAX = 40;
export const werbinich = {
  id: "werbinich", name: "Wer bin ich?", emoji: "🎭", kurz: "Alle sehen deine Figur – nur du nicht. Ja/Nein-Fragen stellen!", farben: ["#a29bfe", "#4834d4"],
  zeit: 180, // Nico 27.10.2026: 3 Minuten je Zug
  // Figuren ohne Wiederholung am ganzen Abend: der Raum merkt sich die gezogenen (stapel.js, Nico 31.10.2026)
  start: (namen, raum) => {
    const f = raum ? STAPEL.ziehen(raum, "figuren", FIGUREN.length, namen.length) : mischen(FIGUREN.map((_, i) => i)).slice(0, namen.length);
    return { figur: f, erraten: namen.map(() => 0), dran: 0, nr: 0, seit: Date.now(), fragen: namen.map(() => 0), falsch: {}, eigen: {}, vorschlag: {} };
  },
  // Gesamtwertung (Nico 27.10.2026): JEDER, der seine Figur erraten hat, bekommt einen Punkt - gebucht, sobald alle
  // durch sind oder jemand "Spiel beenden" drueckt (wer bis dahin nicht erraten hat, geht leer aus).
  ergebnis: (s) => ((s.erraten.every((x) => x) || s.beendet) && s.erraten.some((x) => x)
    ? { nr: s.figur.join("-"), sieger: s.erraten.map((x, j) => (x ? j : -1)).filter((j) => j >= 0) } : null),
  aktion(s, i, a, namen, raum) {
    const n = namen.length;
    if (a.typ === "erraten" && !s.erraten[i] && String(a.wert ?? "").trim()) {
      const t = String(a.wert).replace(/\s+/g, " ").trim().slice(0, 40);
      if (nameTreffer(t, figurVon(s, i))) { s.nr++; s.erraten[i] = s.nr; if (s.falsch) delete s.falsch[i]; if (s.vorschlag) delete s.vorschlag[i]; }
      else { s.falsch = s.falsch || {}; s.falsch[i] = { t, n: ((s.falsch[i] && s.falsch[i].n) || 0) + 1 }; }
    }
    if (a.typ === "naechster") {
      if (Array.isArray(s.fragen)) s.fragen[s.dran] = (s.fragen[s.dran] || 0) + 1;
      s.dran = (s.dran + 1) % n; s.seit = Date.now();
    }
    // ---- Gruppe waehlt: vorschlagen (werte = [Ziel, Name]), zustimmen/ablehnen, zuruecknehmen
    if (a.typ === "vorschlag") {
      const w = Array.isArray(a.werte) ? a.werte : [a.ziel, a.wert];
      const ziel = Number(w[0]), t = String(w[1] ?? "").replace(/\s+/g, " ").trim().slice(0, VORSCHLAG_MAX);
      s.vorschlag = s.vorschlag || {};
      if (!Number.isInteger(ziel) || ziel < 0 || ziel >= n || ziel === i || s.erraten[ziel] || !t || s.vorschlag[ziel]) return;
      s.vorschlag[ziel] = { von: i, name: t, ja: [i], nein: [] };
      vorschlagPruefen(s, ziel, n);
    }
    if (a.typ === "zustimmung" && s.vorschlag && s.vorschlag[a.ziel] && a.ziel !== i) {
      const v = s.vorschlag[a.ziel];
      if (v.ja.includes(i) || v.nein.includes(i)) return;
      (a.ja ? v.ja : v.nein).push(i);
      vorschlagPruefen(s, a.ziel, n);
    }
    if (a.typ === "zuruecknehmen" && s.vorschlag && s.vorschlag[a.ziel] && s.vorschlag[a.ziel].von === i) delete s.vorschlag[a.ziel];
    if (a.typ === "beenden" && s.erraten.some((x) => x)) s.beendet = true;
    if (a.typ === "neu") { Object.assign(s, werbinich.start(namen, raum)); s.beendet = false; }
  },
  render(s, ich, namen) {
    const alle = s.erraten.every((x) => x) || s.beendet;
    const falsch = !s.erraten[ich] && s.falsch && s.falsch[ich];
    const raten = s.erraten[ich] || alle ? "" : `<div class="zeile-knoepfe wbi-raten"><input id="wbi-name" data-rk="${esc(s.figur.join("-"))}" maxlength="40" placeholder="Wer bist du?" autocomplete="off" autocapitalize="words" enterkeyhint="send">${knopf("✅ Raten", { typ: "erraten" }, "gruen", `data-feld="wbi-name" data-leeren`)}</div>
      ${falsch ? `<div class="hinweisbox wbi-falsch" data-key="wbf-${falsch.n}" data-ton="falsch">❌ „${esc(falsch.t)}“ ist es nicht – weiter fragen!</div>` : ""}`;
    const karte = (nm, j) => {
      const verdeckt = j === ich && !s.erraten[j];
      const f = figurVon(s, j);
      // der Betroffene sieht nichts von der Gruppenwahl - auch nicht, dass es sie gab
      const gruppe = !verdeckt && s.eigen && s.eigen[j] ? `<em class="wbi-gruppe-marke">🗳️ von der Gruppe</em>` : "";
      // Schritt 4b: Stirn-Zettel (Klebezettel mit Klebestreifen), wer fragt, leuchtet; Erraten = Stempel mit Klang
      return `<div class="figurkarte ${j === ich ? "ich" : ""} ${s.erraten[j] ? "geschafft" : ""} ${j === s.dran ? "dran" : ""}" data-key="wbk${j}-${esc(s.figur[j] ?? "")}" style="--i:${j}">
        <small>${esc(nm)}${j === ich ? " (du)" : ""}</small><b class="${verdeckt ? "" : wortKlasse(f)}">${verdeckt ? "❓ ??? ❓" : esc(f)}</b>${gruppe}${s.erraten[j] ? `<em class="wbi-stempel" data-key="wbs${j}-${s.erraten[j]}-${esc(s.figur[j] ?? "")}" data-ton="richtig">#${s.erraten[j]} erraten</em>` : ""}</div>`;
    };
    return `<div class="frage">${name(namen, s.dran)} stellt eine Ja/Nein-Frage über sich</div>${ich === s.dran && !alle ? `<i hidden data-key="wbd${s.dran}-${s.erraten.filter(Boolean).length}-${esc(String(s.figur[ich] ?? ""))}" data-ton="dran"></i>` : ""}
      <div class="figurenliste">${namen.map(karte).join("")}</div>
      ${raten}
      ${knopf("➜ Nächster fragt", { typ: "naechster" }, "zweit")}
      ${!alle && s.erraten.some((x) => x) ? knopf("🏁 Spiel beenden", { typ: "beenden" }, "zweit") : ""}
      ${alle ? `<div class="urteil">🏆 ${s.erraten.every((x) => x) ? "Alle erraten!" : "Spiel beendet!"} Je einen Punkt: ${s.erraten.map((x, j) => (x ? name(namen, j) : "")).filter(Boolean).join(", ")}</div>${knopf("Neue Figuren", { typ: "neu" }, "gross")}` : ""}
      ${alle ? "" : gruppenWahl(s, ich, namen)}
      <p class="mitte leise klein">Tipp: Wer mit „Nein“ antwortet bekommt, ist der Nächste dran.</p>`;
  },
};
function vorschlagPruefen(s, ziel, n) {
  const v = s.vorschlag[ziel];
  const noetig = mehrheit(n), stimmen = n - 1;
  if (v.ja.length >= noetig) {
    s.eigen = s.eigen || {};
    s.eigen[ziel] = v.name;
    if (s.falsch) delete s.falsch[ziel];
    delete s.vorschlag[ziel];
    s.gruppeNr = (s.gruppeNr || 0) + 1;
  } else if (v.nein.length > stimmen - noetig) delete s.vorschlag[ziel];
}
// Kasten "Gruppe waehlt": offene Vorschlaege fuer andere (zustimmen/ablehnen) und ein eigener Vorschlag. Vorschlaege fuer
// mich selbst tauchen hier nie auf.
function gruppenWahl(s, ich, namen) {
  if (ich < 0) return "";
  const n = namen.length, noetig = mehrheit(n);
  const v = s.vorschlag || {};
  const offen = Object.keys(v).map(Number).filter((j) => j !== ich && v[j] && !s.erraten[j]).map((j) => {
    const x = v[j], abgestimmt = x.ja.includes(ich) || x.nein.includes(ich);
    return `<div class="wbi-vorschlag" data-key="wbv-${j}-${esc(x.name)}"><span>${name(namen, x.von)} schlägt für ${name(namen, j)} vor: <b>${esc(x.name)}</b>
      <small class="leise">👍 ${x.ja.length} von ${noetig} nötig${x.nein.length ? ` · 👎 ${x.nein.length}` : ""}</small></span>
      ${x.von === ich ? knopf("Zurücknehmen", { typ: "zuruecknehmen", ziel: j }, "klein2 zweit")
        : abgestimmt ? `<small class="ok">✓ abgestimmt</small>`
        : `<span class="wbi-stimmen">${knopf("👍 Ja", { typ: "zustimmung", ziel: j, ja: true }, "klein2 gruen")}${knopf("👎 Nein", { typ: "zustimmung", ziel: j, ja: false }, "klein2 rot")}</span>`}</div>`;
  }).join("");
  const ziele = namen.map((nm, j) => j).filter((j) => j !== ich && !s.erraten[j] && !v[j]);
  const form = ziele.length ? `<label class="wbi-ziel">Für wen?<select id="wbi-ziel" data-rk="${esc(s.figur.join("-"))}">${ziele.map((j) => `<option value="${j}">${esc(namen[j])}</option>`).join("")}</select></label>
      <div class="zeile-knoepfe wbi-raten"><input id="wbi-vor" data-rk="${esc(s.figur.join("-"))}" maxlength="${VORSCHLAG_MAX}" placeholder="Figur, z. B. Gandalf" autocomplete="off" autocapitalize="words">${knopf("🗳️ Vorschlagen", { typ: "vorschlag" }, "", `data-felder="wbi-ziel,wbi-vor" data-leeren`)}</div>` : "";
  if (!offen && !form) return "";
  return `<div class="wbi-gruppe"><b>🗳️ Gruppe wählt eine Figur</b>
    <small class="leise">Statt Zufall: schlagt jemandem eine Figur vor. Stimmt die Mehrheit zu, gilt sie – die Person selbst sieht davon nichts.</small>
    ${offen}${form}</div>`;
}

// ================================================================ Spion
const ORT_AUSWAHL = 30;   // so viele Orte stehen dem Spion zur Wahl (wie die Ortsliste bei bekannten Spionspielen)
export const spion = {
  id: "spion", name: "Der Spion", emoji: "🕵️", kurz: "Alle kennen den Ort – bis auf einen. Findet den Spion!", farben: ["#2d3436", "#6c5ce7"],
  // Orte ohne Wiederholung am Abend; der Spion raet aus ORT_AUSWAHL Orten (der richtige ist dabei) statt aus allen
  start: (namen, raum) => {
    const ort = raum ? STAPEL.eins(raum, "orte", ORTE.length) : zufall(ORTE.length);
    const auswahl = mischen([ort, ...mischen(ORTE.map((_, i) => i).filter((i) => i !== ort)).slice(0, ORT_AUSWAHL - 1)]);
    return { ort, auswahl, spion: zufall(namen.length), phase: "fragen", runde: Date.now() % 100000, stimmen: {}, tipp: null };
  },
  // Gesamtwertung: gleiche Regel wie die Aufloesung unten - der Spion allein oder alle anderen
  ergebnis(s, namen) {
    if (s.phase !== "ende") return null;
    const n = namen.length;
    const andere = Array.from({ length: n }, (_, j) => j).filter((j) => j !== s.spion);
    let spionGewinnt;
    if (s.tipp !== null) spionGewinnt = s.tipp === s.ort;
    else {
      const zaehl = Array.from({ length: n }, (_, j) => Object.values(s.stimmen).filter((z) => z === j).length);
      spionGewinnt = zaehl.indexOf(Math.max(...zaehl)) !== s.spion;
    }
    return { nr: String(s.runde), sieger: spionGewinnt ? [s.spion] : andere };
  },
  aktion(s, i, a, namen, raum) {
    if (a.typ === "abstimmen" && s.phase === "fragen") s.phase = "wahl";
    if (a.typ === "stimme" && s.phase === "wahl") { s.stimmen[i] = a.ziel; if (Object.keys(s.stimmen).length >= namen.length) s.phase = "aufloesung"; }
    if (a.typ === "ortraten" && i === s.spion && s.phase !== "ende") { s.tipp = a.ort; s.phase = "ende"; }
    if (a.typ === "aufloesen" && s.phase === "aufloesung") s.phase = "ende";
    if (a.typ === "neu") Object.assign(s, spion.start(namen, raum));
  },
  render(s, ich, namen) {
    const binSpion = ich === s.spion;
    const karteHtml = binSpion
      ? `<div class="fragekarte" style="--k1:#d63031;--k2:#4a0d0d"><div class="vor">Du bist …</div><div class="text">🕵️ DER SPION</div><div class="vor">Finde heraus, wo ihr seid – ohne aufzufliegen!</div></div>`
      : `<div class="fragekarte" style="--k1:#00b894;--k2:#0a5e57"><div class="vor">Ihr seid alle hier:</div><div class="text">📍 ${esc(ORTE[s.ort])}</div><div class="vor">Einer von euch weiß es nicht …</div></div>`;
    const verdeckt = `<details class="verdeckt"><summary>👁️ Antippen zum Ansehen (Handy abschirmen!)</summary>${karteHtml}</details>`;
    if (s.phase === "fragen") return `${verdeckt}<div class="uhr" data-uhr="spion-${s.runde}">⏱️ 360</div>
      <p class="mitte">Reihum stellt jeder jemandem eine Frage zum Ort. Nicht zu deutlich – sonst weiß der Spion Bescheid!</p>
      ${knopf("🗳️ Jetzt abstimmen", { typ: "abstimmen" }, "gross")}
      ${binSpion ? `<details class="grundregeln"><summary>🕵️ Ort raten (beendet das Spiel)</summary><div class="raster">${(s.auswahl || ORTE.map((_, k) => k)).map((k) => knopf(esc(ORTE[k]), { typ: "ortraten", ort: k }, "klein2")).join("")}</div></details>` : ""}`;
    if (s.phase === "wahl") return `${verdeckt}<div class="frage">Wer ist der Spion?</div>
      <div class="raster">${namen.map((nm, j) => (j === ich ? "" : knopf(esc(nm), { typ: "stimme", ziel: j }, `wahl ${s.stimmen[ich] === j ? "gewaehlt" : ""}`))).join("")}</div>
      <p class="mitte leise">${Object.keys(s.stimmen).length}/${namen.length} abgestimmt</p>`;
    const zaehl = namen.map((_, j) => Object.values(s.stimmen).filter((z) => z === j).length);
    const verdacht = zaehl.indexOf(Math.max(...zaehl));
    let ergebnis;
    if (s.tipp !== null) ergebnis = s.tipp === s.ort ? `🕵️ ${name(namen, s.spion)} hat den Ort erraten – der Spion gewinnt!` : `🕵️ ${name(namen, s.spion)} hat falsch geraten – die anderen gewinnen!`;
    else ergebnis = verdacht === s.spion ? `🎉 Erwischt! ${name(namen, s.spion)} war der Spion – das Dorf gewinnt!` : `😈 Falsch verdächtigt! ${name(namen, s.spion)} war der Spion und gewinnt!`;
    return `<div class="urteil">${ergebnis}</div><p class="mitte">Der Ort war: <b>${esc(ORTE[s.ort])}</b></p>${knopf("Neue Runde", { typ: "neu" }, "gross")}`;
  },
  nach(s) { if (s.phase === "fragen") countdown(`spion-${s.runde}`, 360, null); },
};

// ================================================================ Stadt-Land-Fluss
const BUCHSTABEN = "ABDEFGHIKLMNOPRSTUVW";
const norm = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
export const slf = {
  id: "slf", name: "Stadt-Land-Fluss", emoji: "✏️", kurz: "Ein Buchstabe, sechs Kategorien – wer zuerst fertig ist, ruft Stopp", farben: ["#fdcb6e", "#e17055"],
  start: (namen) => ({ runde: 0, phase: "bereit", punkte: namen.map(() => 0) }),
  // Gesamtwertung: je Runde, wer in dieser Runde die meisten Punkte holte
  ergebnis(s) {
    if (s.phase !== "wertung" || !s.wertung) return null;
    const plus = s.punkte.map((_, j) => s.kats.reduce((sum, _k, k) => sum + (s.wertung[`${j}-${k}`] || 0), 0));
    const max = Math.max(...plus);
    return max > 0 ? { nr: `r${s.runde}`, sieger: plus.map((p, j) => (p === max ? j : -1)).filter((j) => j >= 0) } : null;
  },
  aktion(s, i, a, namen) {
    if (a.typ === "start" && (s.phase === "bereit" || s.phase === "wertung")) {
      s.runde++; s.phase = "schreiben"; s.buchstabe = BUCHSTABEN[zufall(BUCHSTABEN.length)]; s.kats = mischen([...SLF_KAT]).slice(0, 6); s.antworten = {}; s.stopp = null;
    } else if (a.typ === "stopp" && s.phase === "schreiben") { s.phase = "stopp"; s.stopp = i; s.antworten[i] = a.liste; }
    else if (a.typ === "abgabe" && (s.phase === "schreiben" || s.phase === "stopp") && !s.antworten[i]) {
      s.antworten[i] = a.liste;
      if (Object.keys(s.antworten).length >= namen.length) {
        s.phase = "wertung"; s.wertung = {};
        s.kats.forEach((_, k) => {
          const werte = namen.map((_, j) => norm((s.antworten[j] || [])[k]));
          namen.forEach((_, j) => {
            const w = werte[j];
            const ok = w && w[0] === s.buchstabe.toLowerCase();
            const p = !ok ? 0 : werte.filter((x) => x === w).length > 1 ? 5 : 10;
            s.wertung[`${j}-${k}`] = p; s.punkte[j] += p;
          });
        });
      }
    }
  },
  render(s, ich, namen) {
    const tafel = punkteTafel(namen, s.punkte);
    if (s.phase === "bereit") return `${tafel}<p class="mitte">Gleich wird ein Buchstabe gezogen. Schreibt zu jeder Kategorie ein Wort mit diesem Anfangsbuchstaben.</p>${knopf("🎲 Buchstaben ziehen", { typ: "start" }, "gross")}`;
    if (s.phase === "wertung") return `${tafel}<i hidden data-ergebnis="slf${s.runde}"></i><div class="frage">Buchstabe <span class="buchstabe">${s.buchstabe}</span></div>
      <div class="slf-tabelle"><table><tr><th></th>${namen.map((n) => `<th>${esc(n)}</th>`).join("")}</tr>
      ${s.kats.map((k, ki) => `<tr><td><b>${esc(k)}</b></td>${namen.map((_, j) => `<td>${esc((s.antworten[j] || [])[ki] || "–")}<small>${s.wertung[`${j}-${ki}`]}</small></td>`).join("")}</tr>`).join("")}</table></div>
      <p class="mitte leise klein">10 Punkte = einzigartig, 5 = doppelt, 0 = leer oder falscher Buchstabe</p>${knopf("Nächste Runde ➜", { typ: "start" }, "gross")}`;
    const fertig = !!s.antworten[ich];
    return `${tafel}<div class="frage">Buchstabe <span class="buchstabe" data-key="b${s.runde}" data-ton="wirbel">${s.buchstabe}</span></div>
      ${s.phase === "stopp" ? `<div class="urteil slf-stopp-urteil" data-key="slfs${s.runde}" data-ton="gong">✋ STOPP! ${esc(namen[s.stopp])} ist fertig – Stifte weg!</div>` : ""}
      ${fertig ? `<div class="hinweisbox warten">Abgegeben – warte auf die anderen</div>` : `<div class="slf-felder">${s.kats.map((k, ki) => `<label>${esc(k)}<input id="slf${ki}" data-rk="${s.runde}" autocomplete="off" placeholder="${s.buchstabe}…"></label>`).join("")}</div>
      <button class="gross rot" id="slf-stopp">✋ Fertig – STOPP!</button>`}`;
  },
  nach(s, ich, senden) {
    if (s.phase !== "schreiben" && s.phase !== "stopp") return;
    const liste = () => s.kats.map((_, k) => { const f = document.getElementById(`slf${k}`); return f ? f.value : ""; });
    // Eingaben ueber Neuzeichnungen retten
    window.__slf = window.__slf || {};
    s.kats.forEach((_, k) => { const f = document.getElementById(`slf${k}`); if (!f) return; const key = `${s.runde}-${k}`; if (window.__slf[key]) f.value = window.__slf[key]; f.oninput = () => (window.__slf[key] = f.value); });
    const b = document.getElementById("slf-stopp");
    if (b) b.onclick = () => senden({ typ: "stopp", liste: liste() });
    if (s.phase === "stopp" && !s.antworten[ich]) setTimeout(() => senden({ typ: "abgabe", liste: liste() }), 2500);
  },
};

// ================================================================ Quiz-Duell
// ================================================================ Quizshow (Huettenplan 17.3, ausgebaut 27.10.2026)
// Alle antworten gleichzeitig am Handy, Frage + Countdown + Aufloesung gross am Beamer (beamer_spiele.js).
// Fragen-Pakete: Allgemein, Halloween, Gemischt (Knopfreihe, gilt ab der naechsten Frage). Laeuft die Zeit ab,
// meldet das jedes Handy ("zeit"); der Gastgeber loest dann auf (doppelte Meldungen werden ignoriert).
// Grosser Fragen-Pool (DUM-E 09.11.2026) HINTEN angehaengt: gespeicherte Fragenummern (s.frage) bleiben gueltig.
export const QUIZ_ALLE = QUIZ.concat(QUIZ_HALLOWEEN, QUIZ_POOL);
const POOL_AB = QUIZ.length + QUIZ_HALLOWEEN.length;
const PAKETE = {
  allgemein: ["🧠 Allgemein", QUIZ.map((_, i) => i).concat(QUIZ_POOL.map((_, i) => POOL_AB + i))],
  halloween: ["🎃 Halloween", QUIZ_HALLOWEEN.map((_, i) => QUIZ.length + i)],
  gemischt: ["🔀 Gemischt", QUIZ_ALLE.map((_, i) => i)],
};
export const QUIZ_ZEIT = 20;
// Hinweis "es geht wieder von vorn los" - nur bei der einen Frage, bei der das Gedaechtnis neu anfing
export const vonVornHTML = (text) => (text ? `<p class="mitte leise klein fg-hinweis">🔁 ${esc(text)}</p>` : "");
function quizZiehen(s, raum) {
  const im = new Set((PAKETE[s.paket] || PAKETE.allgemein)[1]);
  // ohne Wiederholung ueber Spiele und Abende (fragen_gedaechtnis.js, gemeinsam mit Millionaer, Damals, Quizduell) und
  // ueber alle Pakete (eine Halloween-Frage kommt im Gemischt-Paket nicht nochmal)
  const z = FG.naechste("quiz", QUIZ_ALLE, { nur: (e, i) => im.has(i) });
  s.frage = z.nr; s.vonVorn = z.vonVorn ? z.hinweis : "";
  delete s.rest; delete s.restPaket;
  s.reihe = mischen([0, 1, 2, 3]); s.seit = Date.now(); s.antworten = {}; s.phase = "frage";
}
function quizAufloesen(s) {
  s.phase = "aufloesung";
  const richtige = Object.entries(s.antworten).filter(([, x]) => x.w === 0).sort((x, y) => x[1].ms - y[1].ms);
  richtige.forEach(([j], p) => (s.punkte[j] += p === 0 ? 3 : 2));
}
export const quiz = {
  id: "quiz", name: "Quizshow", emoji: "🧠", kurz: "Frage am Beamer, Antwort am Handy – schnell und richtig gibt Punkte", farben: ["#0984e3", "#2d1e8a"],
  zeit: QUIZ_ZEIT,
  start: (namen, raum) => { const s = { nr: 0, punkte: namen.map(() => 0), paket: "allgemein" }; quizZiehen(s, raum); return s; },
  // viele Computer: schneller hintereinander, damit alle vor Ablauf der Zeit antworten (ab dem fuenften kam sonst keiner mehr dran)
  botPause: (s) => Math.min(4500, (QUIZ_ZEIT * 750) / (s.anzahl || 1)),
  // Gesamtwertung: je Frage, wer am schnellsten richtig lag
  ergebnis(s) {
    if (s.phase !== "aufloesung") return null;
    const richtige = Object.entries(s.antworten).filter(([, x]) => x.w === 0).sort((x, y) => x[1].ms - y[1].ms);
    return richtige.length ? { nr: `q${s.nr}`, sieger: [Number(richtige[0][0])] } : null;
  },
  bot(s, i) {
    if (s.phase !== "frage" || s.antworten[i] !== undefined) return null;
    const w = Math.random() < 0.55 ? 0 : 1 + Math.floor(Math.random() * 3);
    return { typ: "antwort", w, ms: 2500 + Math.floor(Math.random() * 7000) };
  },
  aktion(s, i, a, namen, raum) {
    if (a.typ === "antwort" && s.phase === "frage" && s.antworten[i] === undefined) {
      s.antworten[i] = { w: a.w, ms: Number(a.ms) || 9999 };
      if (Object.keys(s.antworten).length >= namen.length) quizAufloesen(s);
    } else if (a.typ === "zeit" && s.phase === "frage" && a.nr === s.nr) {
      quizAufloesen(s);
    } else if (a.typ === "weiter" && s.phase === "aufloesung") {
      s.nr++; quizZiehen(s, raum);
    } else if (a.typ === "paket" && PAKETE[a.paket]) {
      s.paket = a.paket;
    }
  },
  render(s, ich, namen) {
    const q = QUIZ_ALLE[s.frage];
    const tafel = punkteTafel(namen, s.punkte);
    const knoepfe = s.reihe.map((k) => {
      let kl = "quizknopf";
      if (s.phase === "aufloesung") kl += k === 0 ? " richtig" : s.antworten[ich] && s.antworten[ich].w === k ? " falsch" : " aus";
      else if (s.antworten[ich] && s.antworten[ich].w === k) kl += " gewaehlt";
      const wer = s.phase === "aufloesung" ? namen.map((n, j) => (s.antworten[j] && s.antworten[j].w === k ? `<i class="farbe f${j}"></i>` : "")).join("") : "";
      return `<button class="${kl}" ${s.phase === "frage" && s.antworten[ich] === undefined ? `data-quiz="${k}"` : ""}>${esc(q[1 + k])}<span>${wer}</span></button>`;
    }).join("");
    const pakete = `<div class="quizpakete mitte">${Object.entries(PAKETE).map(([id, [txt]]) => knopf(txt, { typ: "paket", paket: id }, `klein ${s.paket === id ? "" : "zweit"}`)).join(" ")}</div>
      <p class="mitte leise klein">Fragen-Paket gilt ab der nächsten Frage</p>`;
    return `${tafel}<div class="fragekarte" data-key="q${s.nr}" style="--k1:#0984e3;--k2:#2d1e8a"><span class="kat">Frage ${s.nr + 1}</span><div class="text" style="font-size:21px">${esc(q[0])}</div></div>
      ${vonVornHTML(s.vonVorn)}
      ${s.phase === "frage" ? `<div class="uhr mitte" data-uhr="quiz-${s.nr}-${s.seit}">⏱️ ${QUIZ_ZEIT}</div>` : ""}
      <div class="quizraster">${knoepfe}</div>
      ${s.phase === "aufloesung" ? `<i hidden data-ergebnis="qa${s.nr}"></i><i hidden data-key="qa${s.nr}" data-ton="${s.antworten[ich] && s.antworten[ich].w === 0 ? "richtig" : "falsch"}"></i>` : ""}
      ${s.phase === "aufloesung" ? knopf("Nächste Frage ➜", { typ: "weiter" }, "gross") : `<p class="mitte leise">${Object.keys(s.antworten).length}/${namen.length} haben geantwortet</p>`}
      ${pakete}`;
  },
  nach(s, ich, senden) {
    window.__quiz = window.__quiz || {};
    if (!window.__quiz[`${s.nr}-${s.seit}`]) window.__quiz[`${s.nr}-${s.seit}`] = performance.now();
    document.querySelectorAll("[data-quiz]").forEach((b) => (b.onclick = () => senden({ typ: "antwort", w: Number(b.dataset.quiz), ms: Math.round(performance.now() - window.__quiz[`${s.nr}-${s.seit}`]) })));
    if (s.phase === "frage") {
      const rest = Math.max(1, Math.ceil(QUIZ_ZEIT - (Date.now() - (s.seit || Date.now())) / 1000));
      // nur melden, solange die Frage noch auf dem Schirm steht (Raum beendet / Spiel verlassen -> still)
      countdown(`quiz-${s.nr}-${s.seit}`, rest, () => { if (document.querySelector(`[data-uhr="quiz-${s.nr}-${s.seit}"]`)) senden({ typ: "zeit", nr: s.nr }); });
    }
  },
};

export const ELTERNSPIELE = [begriffe, pantomime, quiz, werbinich, spion, slf];
