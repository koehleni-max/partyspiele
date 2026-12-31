// Bedienung per Fernbedienung in der Fernseher-App "Silvester" (alltag/tv_app/, Nico 30.12.2026).
//
// Die App auf dem Samsung zeigt diese Seite in einem Rahmen: .../partyspiele/?tv=1#tv (wand.js haelt den Raum). Die Tasten
// bekommt die App und reicht sie per Nachricht herein; ohne App (Probe im Browser) gehen die Pfeiltasten direkt.
// Ohne ?tv=1 tut diese Datei nichts - Handys, Ally und Tablet bleiben, wie sie sind.
//
// herein:  {koe: "tv", art: "taste", t: "hoch|runter|links|rechts|ok|zurueck"}   {koe: "tv", art: "spiel", id}   {koe: "tv", art: "reiter", id}
// heraus:  {koe: "seite", art: "stand", ...}  einmal je Sekunde, {koe: "seite", art: "zurueck"}  wenn es hier nichts zu schliessen gibt
import * as PULT from "./beamer_pult.js";
import { gastLink } from "./beamer.js";
import { vomTv } from "./ww_regie.js";

const AN = new URLSearchParams(location.search).get("tv") === "1";
const ZIELE = "button:not([disabled]), a[href], input:not([disabled]):not([type=hidden]), select:not([disabled]), summary, [role=button], label.hm-schalter";
let wunsch = null;          // Spiel oder Reiter, der wartet, bis der Raum offen und das Pult frei ist
let merk = null;            // Kennung des markierten Knopfs (die Seite zeichnet sich oft neu)
let losFuer = null;         // Partie, bei der die Markierung schon einmal auf "Los geht's" gesprungen ist
let letzteLage = null;      // wo er stand, falls es ihn nach dem Neuzeichnen nicht mehr gibt

const sichtbar = (el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== "hidden"; };
const kennung = (el) => el.dataset.pa || el.dataset.hm || el.id || [...el.attributes].filter((a) => a.name.startsWith("data-")).map((a) => a.name + a.value).join("|") || el.textContent.trim().slice(0, 40);
// Was gerade obenauf liegt, bekommt die Tasten: Steuerpult, dann Hauptmenue des Partybretts, sonst die ganze Seite
function ebene() {
  const pult = document.querySelector(".bm-pult");
  if (pult && !pult.hidden) return pult;
  const menue = document.querySelector(".bm-menue");
  if (menue && !menue.hidden) return menue;
  return document.getElementById("app") || document.body;
}
const ziele = () => [...ebene().querySelectorAll(ZIELE)].filter(sichtbar);
const fokus = () => { const el = document.querySelector(".tv-fokus"); return el && ebene().contains(el) && sichtbar(el) ? el : null; };
const mitte = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

function setzen(el, rollen = true) {
  document.querySelectorAll(".tv-fokus").forEach((x) => { if (x !== el) x.classList.remove("tv-fokus"); });
  if (!el) return;
  el.classList.add("tv-fokus");
  merk = kennung(el);
  if (rollen) el.scrollIntoView({ block: "center", inline: "nearest" });
  letzteLage = mitte(el);
}
// Nach dem Neuzeichnen: derselbe Knopf, sonst der naechstgelegene, sonst ein sinnvoller erster
function wieder() {
  if (fokus()) return;
  const z = ziele();
  if (!z.length) return;
  const alt = merk && z.find((el) => kennung(el) === merk);
  if (alt) return setzen(alt, false);
  const erster = z.find((el) => el.matches(".bp-inhalt .gruen, [data-wand-weiter], [data-tz='1'], .bp-reiter .an, .hm-reiter [aria-selected='true']"));
  if (erster || !letzteLage) return setzen(erster || z[0]);
  const d = (el) => { const [x, y] = mitte(el); return Math.hypot(x - letzteLage[0], y - letzteLage[1]); };
  setzen(z.reduce((a, b) => (d(b) < d(a) ? b : a)));
}

// Sobald der erste Gast mitmacht, wird "Los geht's" frei: Markierung einmal dorthin, dann reicht OK
function losAnbieten() {
  const los = document.querySelector(".bm-pult:not([hidden]) .bp-partie.sammelt .bp-knoepfe .gruen[data-pa]:not([disabled])");
  const pid = los && los.closest(".bp-partie").dataset.pid;
  if (pid && losFuer !== pid) { losFuer = pid; setzen(los); }
}

function bewegen(t) {
  const jetzt = fokus();
  if (!jetzt) return wieder();
  if (jetzt.matches("input[type=range]") && (t === "links" || t === "rechts")) {
    jetzt.value = Number(jetzt.value) + (t === "rechts" ? 1 : -1) * (Number(jetzt.step) || 1);
    ["input", "change"].forEach((e) => jetzt.dispatchEvent(new Event(e, { bubbles: true })));
    return;
  }
  const a = jetzt.getBoundingClientRect(), quer = t === "links" || t === "rechts";
  let best = null, wert = Infinity;
  ziele().forEach((el) => {
    if (el === jetzt) return;
    const b = el.getBoundingClientRect();
    const vor = { links: a.left - b.right, rechts: b.left - a.right, hoch: a.top - b.bottom, runter: b.top - a.bottom }[t];
    if (vor < -6) return;
    // Luecke quer zur Laufrichtung: 0, wenn sich die Knoepfe ueberlappen
    const luecke = quer ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right);
    if (quer && luecke > 0) return;   // links/rechts bleibt in der Zeile
    const [x, y] = mitte(el), [x0, y0] = mitte(jetzt);
    const w = Math.max(0, vor) + luecke * 3 + (quer ? Math.abs(y - y0) : Math.abs(x - x0)) * 0.3;
    if (w < wert) { wert = w; best = el; }
  });
  if (best) setzen(best);
}

function druecken() {
  const el = fokus();
  if (!el) return wieder();
  if (el.tagName === "SELECT") {
    el.selectedIndex = (el.selectedIndex + 1) % el.options.length;
    el.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (el.matches("input:not([type=checkbox]):not([type=range])")) el.focus();   // Bildschirmtastatur des Fernsehers
  else el.click();
  setTimeout(wieder, 60);
}

function taste(t) {
  if (["links", "rechts", "hoch", "runter"].includes(t)) return bewegen(t);
  if (t === "ok") return druecken();
  if (t !== "zurueck") return undefined;
  if (PULT.istOffen()) { PULT.zumachen(); merk = "data-pult-auf"; return setTimeout(wieder, 60); }
  return melden({ art: "zurueck" });
}

function melden(d) { if (window.parent !== window) window.parent.postMessage({ koe: "seite", ...d }, "*"); }
function stand() {
  const b = window.__beamer, r = b && b.raum(), h = window.__wand && window.__wand.halter();
  const offen = !!(r && h && h.raum && h.raum());
  melden({ art: "stand", offen, frei: PULT.frei(), link: offen ? gastLink() : null,
    gaeste: offen ? (r.spieler || []).filter((x) => x.online && !x.halter).length : 0, spiele: offen ? Object.keys(r.partien || {}).length : 0 });
}
function wuenscheErfuellen() {
  if (!wunsch) return;
  if (wunsch.spiel ? PULT.spielStarten(wunsch.spiel) : PULT.zeigen(wunsch.reiter)) { wunsch = null; merk = null; letzteLage = null; setTimeout(wieder, 120); }
}

// Ziffernfeld fuer den Spielleitungs-Code: am Fernseher tippt es sich mit Pfeilen und OK schneller als auf der Samsung-Tastatur
function ziffernfeld() {
  const feld = document.getElementById("wand-code");
  if (!feld || document.querySelector(".tv-pad")) return;
  const pad = document.createElement("div");
  pad.className = "tv-pad";
  pad.innerHTML = [..."123456", ..."7890"].map((z) => `<button type="button" data-tz="${z}">${z}</button>`).join("")
    + `<button type="button" data-tz="weg" aria-label="Löschen">⌫</button><button type="button" data-tz="abc">Abc</button>`;
  pad.addEventListener("click", (e) => {
    const k = e.target.closest("[data-tz]");
    if (!k) return;
    e.stopPropagation();
    if (k.dataset.tz === "abc") return feld.focus();
    feld.value = k.dataset.tz === "weg" ? feld.value.slice(0, -1) : (feld.value + k.dataset.tz).slice(0, 40);
  });
  feld.closest(".wand-feld").after(pad);
}

export function starten() {
  if (!AN) return;
  document.body.classList.add("tv");
  window.addEventListener("message", (e) => {
    if (e.source !== window.parent || !e.data || e.data.koe !== "tv") return;
    if (e.data.art === "taste") taste(e.data.t);
    else if (e.data.art === "spiel") { wunsch = { spiel: String(e.data.id) }; wuenscheErfuellen(); }
    else if (e.data.art === "reiter") { wunsch = { reiter: String(e.data.id) }; wuenscheErfuellen(); }
    else if (e.data.art === "ww") vomTv(e.data, melden);   // Werwolf mit Spielleiter (ww_regie.js)
  });
  const T = { ArrowLeft: "links", ArrowRight: "rechts", ArrowUp: "hoch", ArrowDown: "runter", Enter: "ok", Escape: "zurueck", XF86Back: "zurueck" };
  document.addEventListener("keydown", (e) => {
    const t = T[e.key] || (e.keyCode === 10009 ? "zurueck" : null);
    if (!t) return;
    if (e.target.matches && e.target.matches("input") && !["hoch", "runter"].includes(t)) return;   // tippt gerade
    e.preventDefault(); e.stopPropagation();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    taste(t);
  }, true);
  new MutationObserver(() => { ziffernfeld(); losAnbieten(); wieder(); }).observe(document.getElementById("app"), { childList: true, subtree: true });
  ziffernfeld(); wieder();
  setInterval(() => {
    const k = document.querySelector("[data-bm-start]");   // Vollbild ist die App schon: Knopf ueber dem Bild gleich wegdruecken
    if (k) k.click();
    wuenscheErfuellen(); stand();
  }, 1000);
}
