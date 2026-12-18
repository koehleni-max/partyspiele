// JGA-Spieltag (Nico 18.12.2026): eigene Seite fuer Marvens Junggesellenabschied - Teams, Braeutigam-Bingo mit
// Foto-Beweis, Team-Duell, Bier-/Wasser-Zaehler, Billard/Dart/..., Escape-Room-Quiz, Tagesplan + Heimweg, JGA-Zeitung.
// Ein Link fuer alle (#r=<code>), keine Konten, kein Spielserver (speicher.js). Handy zuerst, grosse Knoepfe.
import { verbinden, neuerCode, codeGueltig, zufall, ZWEIGE, nurLokal } from "./speicher.js";
import { BINGO, QUIZ, PLAN, HEIMWEG } from "./inhalte.js";
import { TEAMS, MITTE, PUNKTE, mitName, karteZiehen, bingoStand, alleAufgaben, leuteListe, teamName, quizStand, punkte,
  rangliste, siegerJeSpiel, bestaetigt } from "./logik.js";
import { zeitungHtml, zeitungDatei, ZEITUNG_CSS } from "./zeitung.js";

const zstil = document.createElement("style");
zstil.textContent = ZEITUNG_CSS;
document.head.appendChild(zstil);

const $ = (s, w = document) => w.querySelector(s);
const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");
const dlg = $("#dialog");

let code = null, sp = null, ich = null, tab = "tafel", netzAn = true, bingoTeam = null, planBearbeiten = false;
const S = {};
ZWEIGE.forEach((k) => { S[k] = null; });

const B = () => (S.einst && S.einst.braeutigam) || "Marven";
const TABS = [["tafel", "🏆", "Tafel"], ["bingo", "🎯", "Bingo"], ["duell", "⚔️", "Duell"], ["zaehler", "🍺", "Zähler"],
  ["quiz", "🏴‍☠️", "Quiz"], ["plan", "🗺️", "Plan"], ["zeitung", "📰", "Zeitung"]];

// ---------- Start ----------
function hashCode() { const m = location.hash.match(/r=([a-z0-9]+)/); return m && codeGueltig(m[1]) ? m[1] : null; }
const link = () => location.href.split("#")[0].split("?")[0] + "#r=" + code;
const merken = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* voll/privat */ } };
const lesen = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };

// Vorschau mit Beispieldaten (nur lokal, ?probe): fuer die Sichtpruefung und zum Zeigen, ohne echte Datenbank
function probeAnlegen() {
  const c = "jgaprobe12345678";
  const bild = (farbe, text) => {
    const cv = document.createElement("canvas"); cv.width = 480; cv.height = 360;
    const g = cv.getContext("2d"); g.fillStyle = farbe; g.fillRect(0, 0, 480, 360);
    g.fillStyle = "#fff"; g.font = "bold 44px sans-serif"; g.fillText(text, 30, 190);
    return cv.toDataURL("image/jpeg", 0.6);
  };
  const t0 = new Date(2026, 11, 19, 11, 30).getTime();
  const karten = { a: karteZiehen(), b: karteZiehen() };
  const leute = { p1: { name: "Nico", team: "b", t: 1 }, p2: { name: "Marven", team: "a", t: 2 },
    p3: { name: "Maximilian-Alexander von Langenstein", team: "a", t: 3, ohneHandy: true }, p4: { name: "Kevin", team: "b", t: 4 } };
  const baum = {
    einst: { braeutigam: "Marven", teams: { a: "Team Marven", b: "Team Nico" }, karten, start: t0 },
    leute, plan: JSON.stringify(PLAN),
    spiele: { billard: { n: "Billard", s: "🎱", r: 1 }, dart: { n: "Dart", s: "🎯", r: 2 }, kicker: { n: "Kicker", s: "⚽", r: 3 } },
    siege: { billard: { p1: 2, p2: 1 }, dart: { p2: 3, p4: 1 } },
    zaehler: { p1: { bier: 5, wasser: 2 }, p2: { bier: 7, wasser: 1 }, p3: { bier: 3 }, p4: { bier: 4, wasser: 3 } },
    fotos: { f1: { d: bild("#14213d", "Glühwein!"), von: "p1", text: "Erster Glühwein am Marktplatz", t: t0 + 3.6e6 },
      f2: { d: bild("#e85d04", "Arrr"), von: "p2", text: "Kapitän Marven", t: t0 + 7.2e6 } },
    bingo: { a: { 0: { von: "p2", t: t0 + 4e6, ok: "p1", foto: "f2" }, 1: { von: "p3", t: t0 + 5e6, ok: "p4" }, 2: { von: "p2", t: t0 + 6e6, ok: "p1" },
      3: { von: "p2", t: t0 + 6e6, ok: "p4" }, 4: { von: "p2", t: t0 + 6e6, ok: "p1" }, 7: { von: "p2", t: t0 + 7e6 } },
      b: { 6: { von: "p1", t: t0 + 4e6, ok: "p2", foto: "f1" }, 12: null } },
    duell: { a0: { b: { von: "p1", t: t0 + 4e6, ok: "p2", foto: "f1" }, a: { von: "p2", t: t0 + 4e6 } }, a6: { a: { von: "p2", t: t0 + 9e6, ok: "p1" } } },
    bonus: { b: 1 },
    quiz: { 0: { p1: 0, p2: 0, p4: 1 }, 3: { p1: 0, p2: 2 }, 10: { p1: "p2", p2: "p2", p4: "p1" }, 16: { p1: 10, p2: 4 } },
    quizwahr: { 16: 6 },
    zitate: { z1: { text: "Ich bin noch völlig nüchtern.", wer: "Marven", von: "p1", t: t0 + 1e7 } },
    chronik: { c1: { t: t0, text: "JGA von Marven gestartet" }, c2: { t: t0 + 4e6, text: "Nico meldet: Marven sagt „nur noch eins“" } },
  };
  localStorage.setItem(`jga_lokal_${c}`, JSON.stringify(baum));
  localStorage.setItem(`jga_ich_${c}`, JSON.stringify({ id: "p1", name: "Nico", team: "b" }));
  const q = new URLSearchParams(location.search);
  if (q.get("tab")) tab = q.get("tab");
  if (q.has("aufgeloest")) { baum.aufgeloest = t0 + 2e7; localStorage.setItem(`jga_lokal_${c}`, JSON.stringify(baum)); }
  history.replaceState(null, "", location.pathname + location.search + "#r=" + c);
}

async function los() {
  if (nurLokal() && new URLSearchParams(location.search).has("probe") && !hashCode()) probeAnlegen();
  code = hashCode();
  if (!code) return startSeite();
  ich = lesen(`jga_ich_${code}`);
  const cache = lesen(`jga_cache_${code}`);
  if (cache) Object.assign(S, cache);
  zeichnen();
  try {
    sp = await verbinden(code);
  } catch (e) {
    netzAn = false;
    zeichnen();
    hinweisOben("Keine Verbindung – gezeigt wird der letzte Stand. Seite neu laden, sobald wieder Netz da ist.");
    return;
  }
  sp.beiVerbindung((an) => { netzAn = an; kopfNetz(); });
  ZWEIGE.forEach((k) => sp.beobachten(k, (v) => { S[k] = v; geaendert(k); }));
}

let zeichnenGeplant = false;
function geaendert(k) {
  if (k !== "fotos") {
    const { fotos, ...rest } = S;
    merken(`jga_cache_${code}`, rest);
  }
  if (zeichnenGeplant) return;
  zeichnenGeplant = true;
  requestAnimationFrame(() => { zeichnenGeplant = false; zeichnen(); });
}

function startSeite() {
  const letzter = lesen("jga_letzter");
  app.innerHTML = `<div class="start">
    <div class="logo">🏴‍☠️</div><h1>JGA-Spieltag</h1>
    <p class="klein">Bingo, Team-Duell, Bier-Zähler, Quiz und am Ende die JGA-Zeitung – auf allen Handys gleichzeitig.</p>
    ${letzter && codeGueltig(letzter) ? `<button class="k gold voll" id="weiter">Zurück zu unserem JGA</button><h3>Oder neu anlegen</h3>` : ""}
    <div class="karte">
      <label for="bn">Name des Bräutigams</label><input id="bn" value="Marven" maxlength="30">
      <label for="ta">Name Team 1</label><input id="ta" value="Team Marven" maxlength="30">
      <label for="tb">Name Team 2</label><input id="tb" value="Team Nico" maxlength="30">
      <p class="klein">Die Mitspieler tragen sich gleich selbst ein. Alles ist später noch änderbar.</p>
      <button class="k voll" id="neu">JGA-Tag anlegen</button>
    </div>
    ${nurLokal() ? `<p class="hinweis">Probebetrieb: Daten bleiben nur in diesem Browser.</p>` : ""}
  </div>`;
  const w = $("#weiter");
  if (w) w.onclick = () => { location.hash = "r=" + letzter; location.reload(); };
  $("#neu").onclick = async () => {
    const neu = neuerCode();
    const einst = { braeutigam: $("#bn").value.trim() || "Marven",
      teams: { a: $("#ta").value.trim() || "Team 1", b: $("#tb").value.trim() || "Team 2" },
      karten: { a: karteZiehen(), b: karteZiehen() }, start: Date.now() };
    $("#neu").disabled = true;
    try {
      const s = await verbinden(neu);
      s.anhaengen("chronik", { t: Date.now(), text: `JGA von ${einst.braeutigam} gestartet` });
      // Erst weiter, wenn die Datenbank den Raum wirklich hat (sonst ginge er beim Neuladen verloren)
      await Promise.race([Promise.all([s.setzen("einst", einst), s.setzen("plan", JSON.stringify(PLAN)),
        s.setzen("spiele", { billard: { n: "Billard", s: "🎱", r: 1 }, dart: { n: "Dart", s: "🎯", r: 2 }, kicker: { n: "Kicker", s: "⚽", r: 3 } })]),
        new Promise((_, nein) => setTimeout(() => nein(new Error("Zeit")), 15000))]);
    } catch (e) {
      $("#neu").disabled = false;
      return fehlerDialog("Keine Verbindung zum Internet – bitte gleich noch einmal versuchen.");
    }
    merken("jga_letzter", neu);
    location.hash = "r=" + neu;
    location.reload();
  };
}

function beitreten() {
  const ein = S.einst;
  if (!ein) { app.innerHTML = `<p class="laedt">Verbinde …</p>`; return; }
  app.innerHTML = `<div class="start"><div class="logo">🍻</div><h1>JGA von ${h(B())}</h1>
    <p class="klein">Trag dich ein und wähl dein Team.</p>
    <div class="karte"><label for="nm">Dein Name</label><input id="nm" maxlength="24" autocomplete="given-name">
    <label>Dein Team</label><div class="spalte">
    ${TEAMS.map((t) => `<button class="k team team-${t} voll" data-team="${t}">${h(teamName(S, t))}</button>`).join("")}
    </div></div></div>`;
  app.querySelectorAll("[data-team]").forEach((b) => { b.onclick = () => {
    const name = $("#nm").value.trim();
    if (!sp) return;
    if (!name) { $("#nm").focus(); $("#nm").style.borderColor = "var(--rot)"; return; }
    ich = { id: "p" + zufall(8), name, team: b.dataset.team };
    merken(`jga_ich_${code}`, ich);
    merken("jga_letzter", code);
    sp.setzen(`leute/${ich.id}`, { name, team: ich.team, t: Date.now() });
    chronik(`${name} ist bei ${teamName(S, ich.team)} dabei`);
    zeichnen();
  }; });
}

// ---------- Hilfen ----------
const chronik = (text) => sp && sp.anhaengen("chronik", { t: Date.now(), text });
const nameVon = (id) => (S.leute && S.leute[id] && S.leute[id].name) || "?";
const uhr = (t) => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

function hinweisOben(text) {
  const d = document.createElement("div");
  d.className = "fehler"; d.style.margin = "10px"; d.textContent = text;
  app.prepend(d);
}
function dialog(html, verdrahten) {
  dlg.innerHTML = `<div class="fenster" role="dialog">${html}</div>`;
  dlg.hidden = false;
  dlg.onclick = (e) => { if (e.target === dlg) zu(); };
  dlg.querySelectorAll("[data-zu]").forEach((b) => { b.onclick = zu; });
  if (verdrahten) verdrahten(dlg);
}
function zu() { dlg.hidden = true; dlg.innerHTML = ""; if (zeichnenAufgeschoben) zeichnen(); }
function fehlerDialog(text) { dialog(`<p class="fehler">${h(text)}</p><button class="k voll" data-zu>OK</button>`); }

// Foto aufnehmen und verkleinern (max. 900 px, JPEG) - so bleibt die Gratis-Datenbank klein und es geht auch bei wenig Netz
function fotoWaehlen() {
  return new Promise((ok) => {
    const i = document.createElement("input");
    i.type = "file"; i.accept = "image/*"; i.setAttribute("capture", "environment");
    i.onchange = async () => {
      const f = i.files && i.files[0];
      if (!f) return ok(null);
      try { ok(await verkleinern(f)); } catch (e) { ok(null); }
    };
    i.click();
  });
}
async function verkleinern(datei, max = 900) {
  const url = URL.createObjectURL(datei);
  try {
    const img = await new Promise((ok, nein) => { const im = new Image(); im.onload = () => ok(im); im.onerror = nein; im.src = url; });
    const f = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * f); c.height = Math.round(img.naturalHeight * f);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.62);
  } finally { URL.revokeObjectURL(url); }
}
async function fotoSpeichern(daten, text) {
  return sp.anhaengen("fotos", { d: daten, von: ich.id, text: text || "", t: Date.now() });
}
const fotoSrc = (k) => (k && S.fotos && S.fotos[k] && S.fotos[k].d) || "";

// Melden mit Foto-Beweis (Bingo-Feld oder Aufgabe). pfad = "bingo/a/7" bzw. "duell/a3/b"
function meldenDialog(pfad, titel, beschreibung) {
  dialog(`<h3>${h(titel)}</h3><p>${h(beschreibung)}</p>
    <p class="klein">Mit Foto-Beweis – jemand anderes aus der Gruppe bestätigt dann.</p>
    <div class="spalte"><button class="k gold voll" id="mitFoto">📷 Foto machen und melden</button>
    <button class="k hell voll" id="ohne">Ohne Foto melden</button>
    <button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
    const senden = async (foto) => {
      const eintrag = { von: ich.id, t: Date.now() };
      if (foto) eintrag.foto = await fotoSpeichern(foto, beschreibung);
      sp.setzen(pfad, eintrag);
      chronik(`${ich.name} meldet: ${beschreibung}`);
      zu();
    };
    $("#mitFoto", d).onclick = async () => { const f = await fotoWaehlen(); if (f) senden(f); };
    $("#ohne", d).onclick = () => senden(null);
  });
}
function pruefenDialog(pfad, eintrag, beschreibung, punkteText) {
  const eigen = eintrag.von === ich.id;
  const bild = fotoSrc(eintrag.foto);
  dialog(`<h3>${h(beschreibung)}</h3>
    <p class="klein">Gemeldet von ${h(nameVon(eintrag.von))} um ${uhr(eintrag.t)}${punkteText ? " · " + h(punkteText) : ""}</p>
    ${bild ? `<img class="beweis" src="${bild}" alt="Foto-Beweis">` : `<p class="hinweis">Ohne Foto gemeldet.</p>`}
    ${eintrag.ok ? `<p class="hinweis">✔ Bestätigt von ${h(nameVon(eintrag.ok))}</p>` : ""}
    <div class="spalte" style="margin-top:12px">
    ${!eintrag.ok && !eigen ? `<button class="k gruen voll" id="ja">✔ Stimmt, bestätigen</button>` : ""}
    ${!eintrag.ok && eigen ? `<p class="hinweis">Wartet darauf, dass jemand anderes bestätigt.</p>` : ""}
    ${!eintrag.ok ? `<button class="k rot voll" id="nein">${eigen ? "Zurückziehen" : "✖ Zählt nicht"}</button>` : ""}
    ${eintrag.ok ? `<button class="k hell voll" id="nein">Doch nicht – wieder öffnen</button>` : ""}
    <button class="k hell voll" data-zu>Schließen</button></div>`, (d) => {
    const ja = $("#ja", d), nein = $("#nein", d);
    if (ja) ja.onclick = () => { sp.setzen(`${pfad}/ok`, ich.id); chronik(`${ich.name} bestätigt: ${beschreibung}`); zu(); };
    if (nein) nein.onclick = () => {
      if (!confirm("Wirklich wieder entfernen?")) return;
      sp.loeschen(pfad); zu();
    };
  });
}

// ---------- Zeichnen ----------
let zeichnenAufgeschoben = false;
function zeichnen() {
  if (!code) return;
  // Waehrend jemand tippt oder ein Fenster offen ist, nicht unter ihm neu bauen
  const fokus = document.activeElement;
  if (!dlg.hidden || (fokus && app.contains(fokus) && /INPUT|TEXTAREA|SELECT/.test(fokus.tagName))) { zeichnenAufgeschoben = true; return; }
  zeichnenAufgeschoben = false;
  if (!ich || !(S.leute && S.leute[ich.id])) {
    if (ich && S.leute && !S.leute[ich.id] && sp) {   // Eintrag fehlt (z. B. Raum neu) - wieder eintragen
      sp.setzen(`leute/${ich.id}`, { name: ich.name, team: ich.team, t: Date.now() });
    }
    if (!ich) return beitreten();
  }
  if (ich && S.leute && S.leute[ich.id]) ich.team = S.leute[ich.id].team;
  const y = window.scrollY;
  const ansicht = { tafel: tafel, bingo: bingo, duell: duell, zaehler: zaehler, quiz: quiz, plan: plan, zeitung: zeitung }[tab] || tafel;
  app.innerHTML = `<header class="kopf"><h1>🏴‍☠️ JGA von ${h(B())}</h1><span class="netz" id="netz"></span>
    <span class="ich">${h(ich.name)}</span></header><main id="haupt">${ansicht()}</main>
    <nav class="leiste">${TABS.map(([k, s, n]) => `<button data-tab="${k}" class="${k === tab ? "an" : ""}${punktAn(k) ? " punkt" : ""}">
    <b>${s}</b>${n}</button>`).join("")}</nav>`;
  app.querySelectorAll("[data-tab]").forEach((b) => { b.onclick = () => { tab = b.dataset.tab; planBearbeiten = false; zeichnen(); window.scrollTo(0, 0); }; });
  kopfNetz();
  ({ tafel: tafelAn, bingo: bingoAn, duell: duellAn, zaehler: zaehlerAn, quiz: quizAn, plan: planAn, zeitung: zeitungAn }[tab] || tafelAn)();
  window.scrollTo(0, y);
}
function kopfNetz() {
  const n = $("#netz");
  if (!n) return;
  n.textContent = netzAn ? (sp && sp.lokal ? "Probe" : "● live") : "offline";
  n.className = "netz" + (netzAn ? "" : " aus");
  n.title = netzAn ? "Verbunden" : "Kein Netz – deine Eingaben werden nachgeschickt";
}
// Punkt an der Leiste: im Bingo/Duell wartet etwas auf Bestaetigung durch mich
function punktAn(k) {
  if (!ich) return false;
  if (k === "bingo") return TEAMS.some((t) => Object.values((S.bingo && S.bingo[t]) || {}).some((e) => e && !e.ok && e.von !== ich.id));
  if (k === "duell") return Object.values(S.duell || {}).some((je) => Object.values(je || {}).some((e) => e && !e.ok && e.von !== ich.id));
  return false;
}

// ---------- Tafel ----------
function tafel() {
  const p = punkte(S);
  const leute = leuteListe(S);
  const zeilen = [["Bingo-Felder", "felder", PUNKTE.bingoFeld], ["Bingo-Reihen", "linien", PUNKTE.bingoLinie]];
  const ch = Object.values(S.chronik || {}).sort((a, b) => b.t - a.t).slice(0, 10);
  return `<div class="stand">${TEAMS.map((t) => `<div class="team team-${t}"><div class="n">${h(teamName(S, t))}</div>
    <div class="p">${p[t].summe}</div><div class="l">${leute.filter((x) => x.team === t).map((x) => h(x.name)).join(", ") || "noch niemand"}</div></div>`).join("")}</div>
    <div class="karte"><table class="aufschl" style="width:100%"><tr><td></td>${TEAMS.map((t) => `<td><b>${h(teamName(S, t))}</b></td>`).join("")}</tr>
    ${zeilen.map(([n, k, f]) => `<tr><td>${n} (je ${f})</td>${TEAMS.map((t) => `<td>${p[t][k]}</td>`).join("")}</tr>`).join("")}
    <tr><td>Aufgaben</td>${TEAMS.map((t) => `<td>${p[t].aufgaben}</td>`).join("")}</tr>
    <tr><td>Siege (Billard, Dart …)</td>${TEAMS.map((t) => `<td>${p[t].siege}</td>`).join("")}</tr>
    <tr><td>Quiz</td>${TEAMS.map((t) => `<td>${S.aufgeloest ? p[t].quiz : "–"}</td>`).join("")}</tr>
    <tr><td>Bonus</td>${TEAMS.map((t) => `<td>${p[t].bonus}</td>`).join("")}</tr></table></div>
    <div class="spalte">
      <button class="k gold voll" id="teilen">🔗 Link an die Gruppe schicken</button>
      <div class="reihe"><button class="k breit" id="foto">📷 Foto</button><button class="k breit" id="zitat">💬 Zitat</button></div>
    </div>
    <h3>Was zuletzt passiert ist</h3>
    <div class="karte"><ul class="chronik">${ch.map((e) => `<li><time>${uhr(e.t)}</time>${h(e.text)}</li>`).join("") || "<li>Noch nichts.</li>"}</ul></div>
    <h3>Mitspieler</h3>
    <div class="karte"><div class="spalte">${leute.map((x) => `<div class="reihe"><span class="marke team-${x.team} ok">${h(x.name)}</span>
      <span class="klein">${h(teamName(S, x.team))}</span>${x.ohneHandy ? `<span class="klein">(ohne Handy)</span>` : ""}</div>`).join("")}
    <button class="k hell mini" id="dazu">+ Mitspieler ohne Handy</button>
    <button class="k hell mini" id="wechsel">Mein Team wechseln</button>
    <button class="k hell mini" id="namen">Namen &amp; Teams ändern</button>
    <button class="k hell mini" id="bonus">Bonuspunkte vergeben</button></div></div>`;
}
function tafelAn() {
  $("#teilen").onclick = teilen;
  $("#foto").onclick = async () => {
    const f = await fotoWaehlen();
    if (!f) return;
    dialog(`<h3>Foto speichern</h3><img class="beweis" src="${f}" alt=""><label for="ft">Bildunterschrift (für die Zeitung)</label>
      <input id="ft" maxlength="80"><div class="spalte" style="margin-top:10px"><button class="k gold voll" id="ok">Speichern</button>
      <button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
      $("#ok", d).onclick = () => { fotoSpeichern(f, $("#ft", d).value.trim()); chronik(`${ich.name} hat ein Foto hinzugefügt`); zu(); };
    });
  };
  $("#zitat").onclick = () => {
    const leute = leuteListe(S);
    dialog(`<h3>💬 Zitat des Tages</h3><label for="zt">Was wurde gesagt?</label><textarea id="zt" maxlength="200"></textarea>
      <label for="zw">Wer hat's gesagt?</label><select id="zw">${leute.map((x) => `<option value="${h(x.name)}">${h(x.name)}</option>`).join("")}
      <option value="">Jemand anderes</option></select>
      <div class="spalte" style="margin-top:10px"><button class="k gold voll" id="ok">Festhalten</button><button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
      $("#ok", d).onclick = () => {
        const text = $("#zt", d).value.trim();
        if (!text) return;
        sp.anhaengen("zitate", { text, wer: $("#zw", d).value, von: ich.id, t: Date.now() });
        chronik(`Neues Zitat festgehalten`);
        zu();
      };
    });
  };
  $("#dazu").onclick = () => dialog(`<h3>Mitspieler ohne Handy</h3><label for="dn">Name</label><input id="dn" maxlength="24">
    <div class="spalte" style="margin-top:10px">${TEAMS.map((t) => `<button class="k team team-${t} voll" data-t="${t}">zu ${h(teamName(S, t))}</button>`).join("")}
    <button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
    d.querySelectorAll("[data-t]").forEach((b) => { b.onclick = () => {
      const n = $("#dn", d).value.trim(); if (!n) return;
      sp.setzen(`leute/p${zufall(8)}`, { name: n, team: b.dataset.t, t: Date.now(), ohneHandy: true });
      chronik(`${n} ist bei ${teamName(S, b.dataset.t)} dabei`); zu();
    }; });
  });
  $("#wechsel").onclick = () => {
    const neu = ich.team === "a" ? "b" : "a";
    if (!confirm(`Zu ${teamName(S, neu)} wechseln?`)) return;
    sp.setzen(`leute/${ich.id}/team`, neu); ich.team = neu; merken(`jga_ich_${code}`, ich);
    chronik(`${ich.name} wechselt zu ${teamName(S, neu)}`);
  };
  $("#namen").onclick = () => dialog(`<h3>Namen ändern</h3><label for="bn">Bräutigam</label><input id="bn" value="${h(B())}" maxlength="30">
    ${TEAMS.map((t) => `<label for="t${t}">Team ${t === "a" ? 1 : 2}</label><input id="t${t}" value="${h(teamName(S, t))}" maxlength="30">`).join("")}
    <div class="spalte" style="margin-top:10px"><button class="k gold voll" id="ok">Speichern</button><button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
    $("#ok", d).onclick = () => {
      sp.setzen("einst/braeutigam", $("#bn", d).value.trim() || B());
      TEAMS.forEach((t) => sp.setzen(`einst/teams/${t}`, $(`#t${t}`, d).value.trim() || teamName(S, t)));
      zu();
    };
  });
  $("#bonus").onclick = () => dialog(`<h3>Bonuspunkte</h3><p class="klein">Für alles, was nicht auf der Liste steht. Wird in der Chronik vermerkt.</p>
    ${TEAMS.map((t) => `<div class="reihe" style="margin:8px 0"><b class="breit">${h(teamName(S, t))}: ${Number(S.bonus && S.bonus[t]) || 0}</b>
    <button class="k mini hell" data-b="${t}" data-n="-1">−1</button><button class="k team team-${t}" data-b="${t}" data-n="1">+1</button></div>`).join("")}
    <button class="k hell voll" data-zu>Fertig</button>`, (d) => {
    d.querySelectorAll("[data-b]").forEach((b) => { b.onclick = () => {
      const t = b.dataset.b, n = Number(b.dataset.n);
      sp.plus(`bonus/${t}`, n); chronik(`${ich.name}: ${n > 0 ? "+1" : "−1"} Bonus für ${teamName(S, t)}`); zu();
    }; });
  });
}
async function teilen() {
  const text = `JGA von ${B()} – hier eintragen, Bingo, Bier-Zähler und Quiz: ${link()}`;
  if (navigator.share) { try { await navigator.share({ title: "JGA-Spieltag", text, url: link() }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
  dialog(`<h3>Link teilen</h3><p style="overflow-wrap:anywhere">${h(link())}</p><div class="spalte">
    <a class="k gold voll" style="text-align:center;text-decoration:none" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">Per WhatsApp schicken</a>
    <button class="k voll" id="kop">Link kopieren</button><button class="k hell voll" data-zu>Schließen</button></div>`, (d) => {
    $("#kop", d).onclick = async () => { try { await navigator.clipboard.writeText(link()); $("#kop", d).textContent = "Kopiert ✔"; } catch (e) { /* ohne Rechte */ } };
  });
}

// ---------- Bingo ----------
// Im Feld ohne den Namen vorn ("sagt „nur noch eins“"), sonst passt es am kleinen Handy nicht; im Fenster steht der ganze Satz
const kurz = (text) => { const s = String(text).replace(/^\{B\}\s+/, ""); return mitName(s.charAt(0).toUpperCase() + s.slice(1), B()); };
function bingo() {
  const t = bingoTeam || ich.team;
  const karte = (S.einst && S.einst.karten && S.einst.karten[t]) || [];
  const st = bingoStand(S, t);
  return `<h2 style="margin-top:4px">Was macht ${h(B())}?</h2><div class="umschalter">${TEAMS.map((x) => `<button class="k team team-${x} mini" data-bt="${x}" style="${x === t ? "" : "opacity:.5"}">${h(teamName(S, x))}</button>`).join("")}</div>
    <p class="klein">Tippt ein Feld, sobald ${h(B())} das tut – mit Foto-Beweis. Gelb = wartet auf Bestätigung. Je Feld ${PUNKTE.bingoFeld} Punkt, je volle Reihe ${PUNKTE.bingoLinie} extra.</p>
    <div class="bingo team-${t}">${karte.map((idx, pos) => {
      if (pos === MITTE || idx < 0) return `<div class="feld frei${st.inLinie.has(pos) ? " linie" : ""}"><span>⚓</span></div>`;
      const e = st.felder[pos];
      const z = e ? (e.ok ? "ok" : "wartet") : "";
      const bild = e && fotoSrc(e.foto);
      return `<button class="feld ${z}${st.inLinie.has(pos) ? " linie" : ""}" data-pos="${pos}">${bild ? `<i class="bild" style="background-image:url(${bild})"></i>` : ""}<span>${h(kurz(BINGO[idx]))}</span></button>`;
    }).join("")}</div>
    <p class="karte" style="margin-top:12px"><b>${h(teamName(S, t))}:</b> ${st.anzahl} ${st.anzahl === 1 ? "Feld" : "Felder"} bestätigt, ${st.linien} volle Reihe${st.linien === 1 ? "" : "n"}${st.linien ? " – BINGO! 🎉" : ""}</p>`;
}
function bingoAn() {
  app.querySelectorAll("[data-bt]").forEach((b) => { b.onclick = () => { bingoTeam = b.dataset.bt; zeichnen(); }; });
  const t = bingoTeam || ich.team;
  const karte = (S.einst && S.einst.karten && S.einst.karten[t]) || [];
  app.querySelectorAll("[data-pos]").forEach((b) => { b.onclick = () => {
    const pos = Number(b.dataset.pos);
    const text = mitName(BINGO[karte[pos]], B());
    const e = bingoStand(S, t).felder[pos];
    if (e) return pruefenDialog(`bingo/${t}/${pos}`, e, text, `${teamName(S, t)}`);
    if (t !== ich.team) return fehlerDialog(`Das ist die Karte von ${teamName(S, t)}. Melden könnt ihr nur auf eurer eigenen Karte.`);
    meldenDialog(`bingo/${t}/${pos}`, "🎯 Bingo-Feld melden", text);
  }; });
}

// ---------- Duell ----------
function duell() {
  const auf = alleAufgaben(S);
  return `<p class="klein">Schafft euer Team eine Aufgabe: melden, am besten mit Foto. Jemand anderes bestätigt, dann zählen die Punkte.</p>
    ${auf.map((a) => `<div class="karte aufgabe"><div class="titel">${h(mitName(a.t, B()))}<span class="pkt">${a.p} P.</span></div>
      <div class="reihe">${TEAMS.map((t) => {
        const e = S.duell && S.duell[a.id] && S.duell[a.id][t];
        const z = e ? (e.ok ? "ok" : "wartet") : "";
        return `<button class="marke team-${t} ${z}" data-a="${a.id}" data-t="${t}" style="border:0;min-height:40px">${e ? (e.ok ? "✔ " : "⏳ ") : "○ "}${h(teamName(S, t))}</button>`;
      }).join("")}</div>
      ${!(S.duell && S.duell[a.id] && S.duell[a.id][ich.team]) ? `<button class="k team team-${ich.team} voll" data-schafft="${a.id}">Geschafft!</button>` : ""}
    </div>`).join("")}
    <button class="k hell voll" id="eigene">+ Eigene Aufgabe ausdenken</button>`;
}
function duellAn() {
  const auf = Object.fromEntries(alleAufgaben(S).map((a) => [a.id, a]));
  app.querySelectorAll("[data-schafft]").forEach((b) => { b.onclick = () => {
    const a = auf[b.dataset.schafft];
    meldenDialog(`duell/${a.id}/${ich.team}`, `⚔️ ${teamName(S, ich.team)} hat's geschafft`, mitName(a.t, B()));
  }; });
  app.querySelectorAll("[data-a]").forEach((b) => { b.onclick = () => {
    const a = auf[b.dataset.a], t = b.dataset.t;
    const e = S.duell && S.duell[a.id] && S.duell[a.id][t];
    if (e) pruefenDialog(`duell/${a.id}/${t}`, e, mitName(a.t, B()), `${teamName(S, t)} · ${a.p} Punkte`);
  }; });
  $("#eigene").onclick = () => dialog(`<h3>Eigene Aufgabe</h3><label for="at">Aufgabe</label><textarea id="at" maxlength="140"></textarea>
    <label for="ap">Punkte</label><select id="ap">${[1, 2, 3, 4, 5].map((n) => `<option ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}</select>
    <div class="spalte" style="margin-top:10px"><button class="k gold voll" id="ok">Hinzufügen</button><button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
    $("#ok", d).onclick = () => {
      const t = $("#at", d).value.trim(); if (!t) return;
      sp.anhaengen("extra", { t, p: Number($("#ap", d).value), von: ich.id });
      chronik(`${ich.name} hat eine neue Aufgabe ausgedacht`); zu();
    };
  });
}

// ---------- Zaehler ----------
function zaehlerZeile(p, gross) {
  const z = (S.zaehler && S.zaehler[p.id]) || {};
  return `<div class="karte person${gross ? " ich-karte" : ""}"><div class="name">${h(p.name)}${gross ? " (du)" : ""}<small>${h(teamName(S, p.team))}</small></div>
    <div class="spalte"><div class="zaehl"><button class="minus" data-z="${p.id}" data-art="bier" data-n="-1" aria-label="ein Bier weniger">−</button>
      <span class="zahl">${Number(z.bier) || 0}</span><button class="plus" data-z="${p.id}" data-art="bier" data-n="1" aria-label="ein Bier mehr">🍺+</button></div>
    <div class="zaehl wasser"><button class="minus" data-z="${p.id}" data-art="wasser" data-n="-1" aria-label="ein Wasser weniger">−</button>
      <span class="zahl">${Number(z.wasser) || 0}</span><button class="plus" data-z="${p.id}" data-art="wasser" data-n="1" aria-label="ein Wasser mehr">💧+</button></div></div></div>`;
}
function zaehler() {
  const leute = leuteListe(S);
  const mich = leute.find((p) => p.id === ich.id);
  const andere = leute.filter((p) => p.id !== ich.id);
  const spiele = siegerJeSpiel(S);
  const bier = rangliste(S, "bier");
  return `<h2>🍺 Getränke</h2>${mich ? zaehlerZeile(mich, true) : ""}${andere.map((p) => zaehlerZeile(p, false)).join("")}
    <p class="klein">Zusammen: ${bier.reduce((s, p) => s + p.n, 0)} Bier, ${rangliste(S, "wasser").reduce((s, p) => s + p.n, 0)} Wasser. Zwischendurch ein Wasser hilft morgen sehr.</p>
    <h2>🏆 Spiele</h2><p class="klein">Nach jeder Runde: Spiel antippen und den Sieger wählen. Jeder Sieg bringt dem Team ${PUNKTE.sieg} Punkt.</p>
    ${spiele.map((s) => `<div class="karte"><div class="reihe"><b class="breit">${h(s.s || "🏅")} ${h(s.n)}</b>
      <button class="k gold" data-sieg="${s.sid}">Sieger eintragen</button></div>
      <p class="klein" style="margin:8px 0 0">${s.liste.map((p) => `${h(p.name)}: ${p.n}`).join(" · ") || "Noch keine Runde."}</p></div>`).join("")}
    <button class="k hell voll" id="spielneu">+ Weiteres Spiel anlegen</button>`;
}
function zaehlerAn() {
  app.querySelectorAll("[data-z]").forEach((b) => { b.onclick = () => {
    const n = Number(b.dataset.n);
    sp.plus(`zaehler/${b.dataset.z}/${b.dataset.art}`, n);
    if (navigator.vibrate) navigator.vibrate(n > 0 ? 25 : 10);
  }; });
  app.querySelectorAll("[data-sieg]").forEach((b) => { b.onclick = () => {
    const sid = b.dataset.sieg, s = S.spiele[sid];
    const leute = leuteListe(S);
    dialog(`<h3>${h(s.s || "")} ${h(s.n)}: Wer hat gewonnen?</h3><div class="spalte">
      ${leute.map((p) => `<button class="k team team-${p.team} voll" data-w="${p.id}">${h(p.name)}</button>`).join("")}
      <hr style="width:100%"><p class="klein">Vertippt? Einen Sieg wieder abziehen:</p><div class="reihe">
      ${leute.filter((p) => S.siege && S.siege[sid] && S.siege[sid][p.id]).map((p) => `<button class="k hell mini" data-m="${p.id}">−1 ${h(p.name)}</button>`).join("") || `<span class="klein">–</span>`}</div>
      <button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
      d.querySelectorAll("[data-w]").forEach((x) => { x.onclick = () => {
        sp.plus(`siege/${sid}/${x.dataset.w}`, 1); chronik(`${nameVon(x.dataset.w)} gewinnt beim ${s.n}`); zu();
      }; });
      d.querySelectorAll("[data-m]").forEach((x) => { x.onclick = () => { sp.plus(`siege/${sid}/${x.dataset.m}`, -1); zu(); }; });
    });
  }; });
  $("#spielneu").onclick = () => dialog(`<h3>Weiteres Spiel</h3><label for="sn">Name</label><input id="sn" maxlength="30" placeholder="z. B. Kicker, Bierdeckel-Weitwurf">
    <div class="spalte" style="margin-top:10px"><button class="k gold voll" id="ok">Anlegen</button><button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
    $("#ok", d).onclick = () => {
      const n = $("#sn", d).value.trim(); if (!n) return;
      sp.setzen(`spiele/s${zufall(6)}`, { n, s: "🏅", r: Date.now() }); zu();
    };
  });
}

// ---------- Quiz ----------
function quiz() {
  const meine = (i) => S.quiz && S.quiz[i] && S.quiz[i][ich.id];
  const leute = leuteListe(S);
  const auf = !!S.aufgeloest;
  const qs = auf ? quizStand(S) : null;
  const zahlWahr = (i) => S.quizwahr && S.quizwahr[i];
  return `<div class="karte" style="background:var(--see);color:#fff"><b>🏴‍☠️ Kapitän Flynn und der Schatz der Poseidon</b>
    <p style="margin:6px 0 0;font-size:15px">Für <b>nach</b> dem Escape Room. Jeder beantwortet für sich – aufgelöst wird gemeinsam.
    Jede richtige Antwort bringt dem eigenen Team ${PUNKTE.quiz} Punkt, bei Schätzfragen gewinnt die nächste Schätzung.</p></div>
    ${QUIZ.map((q, i) => {
      const a = (S.quiz && S.quiz[i]) || {};
      const anz = Object.keys(a).length;
      const m = meine(i);
      let inhalt = "";
      if (q.a === "wahl") {
        // Anzeige-Reihenfolge je Frage gedreht, damit die richtige Antwort nicht immer oben steht (Wert bleibt der Index)
        const dreh = (i * 3 + 1) % q.o.length;
        const reihe = q.o.map((o, j) => [o, j]).slice(dreh).concat(q.o.map((o, j) => [o, j]).slice(0, dreh));
        inhalt = `<div class="wahl">${reihe.map(([o, j]) => {
          let z = "";
          if (auf) z = j === q.r ? "richtig" : (Number(m) === j ? "falsch" : "");
          else if (m !== undefined && Number(m) === j) z = "gewaehlt";
          return `<button class="k ${z}" data-q="${i}" data-v="${j}" ${auf ? "disabled" : ""}>${h(o)}</button>`;
        }).join("")}</div>`;
      } else if (q.a === "person") {
        inhalt = `<div class="wahl">${leute.map((p) => `<button class="k ${m === p.id ? "gewaehlt" : ""}" data-q="${i}" data-v="${p.id}" ${auf ? "disabled" : ""}>${h(p.name)}</button>`).join("")}</div>
          ${auf ? `<p><b>Gewählt:</b> ${(qs.abstimmung[i] || []).map((x) => `${h(nameVon(x.id))} (${x.stimmen})`).join(", ") || "–"}</p>` : ""}`;
      } else {
        inhalt = `<div class="reihe"><input type="number" inputmode="numeric" class="breit" id="zq${i}" value="${m ?? ""}" ${auf ? "disabled" : ""} placeholder="Deine Schätzung">
          ${auf ? "" : `<button class="k mini" data-zq="${i}">Speichern</button>`}</div>
          <div class="reihe" style="margin-top:8px"><span class="klein breit">Richtige Zahl (nach dem Raum eintragen):</span>
          <input type="number" inputmode="numeric" id="zw${i}" value="${zahlWahr(i) ?? ""}" style="width:90px" ${auf ? "disabled" : ""}>
          ${auf ? "" : `<button class="k mini hell" data-zw="${i}">OK</button>`}</div>
          ${auf ? `<p class="klein">Schätzungen: ${Object.entries(a).map(([pid, v]) => `${h(nameVon(pid))} ${h(v)}`).join(", ") || "–"}</p>` : ""}`;
      }
      return `<div class="karte"><b>${i + 1}. ${h(mitName(q.f, B()))}</b><p class="klein" style="margin:4px 0 10px">${anz} von ${leute.length} haben geantwortet</p>${inhalt}</div>`;
    }).join("")}
    ${auf ? `<div class="karte"><b>Richtige Antworten je Person</b><p>${leute.map((p) => `${h(p.name)}: ${qs.richtig[p.id] || 0}`).join(" · ")}</p>
      <button class="k hell mini" id="zurueck">Auflösung zurücknehmen</button></div>`
      : `<button class="k gold voll" id="aufloesen">🏴‍☠️ Quiz auflösen</button>`}`;
}
function quizAn() {
  app.querySelectorAll("[data-q]").forEach((b) => { b.onclick = () => {
    const q = QUIZ[Number(b.dataset.q)];
    sp.setzen(`quiz/${b.dataset.q}/${ich.id}`, q.a === "wahl" ? Number(b.dataset.v) : b.dataset.v);
  }; });
  app.querySelectorAll("[data-zq]").forEach((b) => { b.onclick = () => {
    const v = $(`#zq${b.dataset.zq}`).value; if (v === "") return;
    sp.setzen(`quiz/${b.dataset.zq}/${ich.id}`, Number(v)); b.textContent = "✔"; $(`#zq${b.dataset.zq}`).blur();
  }; });
  app.querySelectorAll("[data-zw]").forEach((b) => { b.onclick = () => {
    const v = $(`#zw${b.dataset.zw}`).value;
    sp.setzen(`quizwahr/${b.dataset.zw}`, v === "" ? null : Number(v)); b.textContent = "✔"; $(`#zw${b.dataset.zw}`).blur();
  }; });
  const a = $("#aufloesen");
  if (a) a.onclick = () => {
    if (!confirm("Quiz für alle auflösen? Danach kann niemand mehr antworten.")) return;
    sp.setzen("aufgeloest", Date.now()); chronik(`${ich.name} hat das Quiz aufgelöst`);
  };
  const z = $("#zurueck");
  if (z) z.onclick = () => { if (confirm("Auflösung zurücknehmen?")) sp.setzen("aufgeloest", null); };
}

// ---------- Plan + Heimweg ----------
function planListe() { try { const p = JSON.parse(S.plan); return Array.isArray(p) ? p : PLAN; } catch (e) { return PLAN; } }
function minuten(z) { const m = String(z).match(/(\d{1,2}):(\d{2})/); return m ? Number(m[1]) * 60 + Number(m[2]) : null; }
function bahnLink(von, nach) {
  // Aufbau wie alltag/reiseplaner.py (bahn_link): Suche ab jetzt, Nahverkehr reicht
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  const hd = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}:00`;
  const t = [["sts", "true"], ["so", von], ["zo", nach], ["kl", "2"], ["r", "13:16:KLASSENLOS:1"], ["soid", "O=" + von], ["zoid", "O=" + nach],
    ["hd", hd], ["hza", "D"], ["ar", "false"], ["s", "true"], ["d", "false"], ["vm", "00,01,02,03,04,05,06,07,08,09"], ["fm", "false"], ["bp", "false"]];
  return "https://www.bahn.de/buchung/fahrplan/suche#" + t.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%3A/g, ":").replace(/%2C/g, ",")}`).join("&");
}
function plan() {
  const liste = planListe();
  const jetzt = new Date(); const nm = jetzt.getHours() * 60 + jetzt.getMinutes();
  const heute = S.einst && new Date(S.einst.start || 0).toDateString() === jetzt.toDateString();
  let aktiv = -1;
  if (heute) liste.forEach((s, i) => { const m = minuten(s.z); if (m !== null && m <= nm) aktiv = i; });
  const bestell = minuten(HEIMWEG.bestellenBis) - nm;
  const treff = (S.einst && S.einst.treff) || HEIMWEG.treffpunkt;
  const heim = `<div class="karte heim"><h3 style="margin-top:0">🚕 Heimweg</h3>
    <p><b>Treffpunkt:</b> ${h(treff)} <button class="k hell mini" id="treff">ändern</button></p>
    <p><b>Ruftaxi 8937:</b> ab ${h(HEIMWEG.abfahrt)} Uhr, an ${h(HEIMWEG.ankunft)} Uhr. <b>Bis ${h(HEIMWEG.bestellenBis)} Uhr bestellen</b> (mind. 1 Std. vorher), bar beim Fahrer, Preis wie Busfahrschein.</p>
    ${heute && bestell > 0 && bestell < 240 ? `<p class="hinweis">Noch <span class="uhr">${Math.floor(bestell / 60)}:${String(bestell % 60).padStart(2, "0")}</span> Std. bis zur Ruftaxi-Bestellung.</p>` : ""}
    <div class="spalte"><a class="k gold voll" style="text-align:center;text-decoration:none" href="tel:${h(HEIMWEG.ruftaxiTel)}">📞 Ruftaxi anrufen (${h(HEIMWEG.ruftaxiTelText)})</a>
    <a class="k voll" style="text-align:center;text-decoration:none" href="${h(bahnLink(HEIMWEG.bahnVon, HEIMWEG.bahnNach))}" target="_blank" rel="noopener">🚆 Verbindung ab jetzt suchen (bahn.de)</a></div>
    <p class="klein">${h(HEIMWEG.taxi)}</p></div>`;
  if (planBearbeiten) {
    return `<h2>Tagesplan bearbeiten</h2>${liste.map((s, i) => `<div class="karte spalte"><div class="reihe"><input id="pz${i}" value="${h(s.z)}" style="width:110px">
      <button class="k rot mini" data-weg="${i}">Entfernen</button></div><textarea id="pt${i}">${h(s.t)}</textarea></div>`).join("")}
      <div class="spalte"><button class="k hell voll" id="pdazu">+ Punkt hinzufügen</button><button class="k gold voll" id="psp">Speichern</button>
      <button class="k hell voll" id="pab">Abbrechen</button></div>`;
  }
  return `${heim}<h2>Tagesplan</h2><div class="karte"><ul class="plan">${liste.map((s, i) => `<li class="${i === aktiv ? "jetzt" : (i < aktiv ? "vorbei" : "")}"><b>${h(s.z)}</b><span>${h(s.t)}</span></li>`).join("")}</ul></div>
    <button class="k hell voll" id="pbe">✏️ Plan ändern</button>`;
}
function planAn() {
  const liste = planListe();
  const tr = $("#treff");
  if (tr) tr.onclick = () => dialog(`<h3>Treffpunkt</h3><input id="tp" value="${h((S.einst && S.einst.treff) || HEIMWEG.treffpunkt)}" maxlength="80">
    <div class="spalte" style="margin-top:10px"><button class="k gold voll" id="ok">Speichern</button><button class="k hell voll" data-zu>Abbrechen</button></div>`, (d) => {
    $("#ok", d).onclick = () => { sp.setzen("einst/treff", $("#tp", d).value.trim() || null); chronik(`Neuer Treffpunkt: ${$("#tp", d).value.trim()}`); zu(); };
  });
  const be = $("#pbe");
  if (be) be.onclick = () => { planBearbeiten = true; zeichnen(); };
  if (!planBearbeiten) return;
  const lesenListe = () => liste.map((_, i) => ({ z: $(`#pz${i}`).value.trim(), t: $(`#pt${i}`).value.trim() })).filter((s) => s.z || s.t);
  app.querySelectorAll("[data-weg]").forEach((b) => { b.onclick = () => {
    const l = lesenListe(); l.splice(Number(b.dataset.weg), 1); sp.setzen("plan", JSON.stringify(l));
  }; });
  $("#pdazu").onclick = () => { const l = lesenListe(); l.push({ z: "", t: "" }); S.plan = JSON.stringify(l); sp.setzen("plan", S.plan); };
  $("#psp").onclick = () => { sp.setzen("plan", JSON.stringify(lesenListe())); planBearbeiten = false; chronik(`${ich.name} hat den Tagesplan geändert`); zeichnen(); };
  $("#pab").onclick = () => { planBearbeiten = false; zeichnen(); };
}

// ---------- Zeitung ----------
function zeitung() {
  return `<div class="spalte" style="margin-bottom:12px"><button class="k gold voll" id="zdruck">📄 Als PDF speichern / drucken</button>
    <button class="k voll" id="zdatei">📤 Zeitung als Datei verschicken</button>
    <p class="klein">Die Zeitung wächst den ganzen Tag mit. Am Ende einfach verschicken.</p></div>${zeitungHtml(S)}`;
}
function zeitungAn() {
  $("#zdruck").onclick = () => { $("#druck").innerHTML = zeitungHtml(S); setTimeout(() => window.print(), 50); };
  $("#zdatei").onclick = async () => {
    const datei = new File([zeitungDatei(S)], `JGA-Zeitung-${B().replace(/[^\wäöüÄÖÜß-]+/g, "_")}.html`, { type: "text/html" });
    if (navigator.canShare && navigator.canShare({ files: [datei] })) {
      try { await navigator.share({ files: [datei], title: "JGA-Zeitung" }); return; } catch (e) { if (e && e.name === "AbortError") return; }
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(datei); a.download = datei.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
}

window.addEventListener("hashchange", () => location.reload());
document.addEventListener("focusout", () => setTimeout(() => { if (zeichnenAufgeschoben && dlg.hidden) zeichnen(); }, 200));
los();
