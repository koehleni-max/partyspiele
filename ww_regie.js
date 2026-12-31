// "Werwolf mit Spielleiter" (alltag/tv_app/app/werwolf/) am Handy: Nico fuehrt am Fernseher, die Handys zeigen nur die eigene Karte,
// nachts "Augen zu" und bei der Abstimmung die Lebenden. Hat nichts mit web/werwolf.js zu tun (dort leitet das Programm).
//
// Zwei Haelften:
//   vomTv(d, melden)   in der Fernseher-Seite (tv.js): nimmt {koe:"tv", art:"ww", was:"zuteilen"|"tag"|"nacht"|"abstimmen"|"ende"|"weg", leute, wahl, sieg}
//                      und meldet {koe:"seite", art:"ww", gaeste, da, gesehen, runde, stimmen}
//   handy(netz, id)    auf jedem Gast-Handy (app.js): legt sich nur dann ueber die Seite, wenn fuer dieses Handy etwas da ist
// Datenbank, bewusst NEBEN "stand" (den lesen alle):
//   ww/<handy>    {name, was, lebt, k, rolle, titel, ...} als JSON-Text: jedes Handy liest nur seinen eigenen Zweig
//   wwa/<handy>   {g: Kennung der angesehenen Karte, w: "<runde>|<person>"}   schreibt das Handy
//   wwp           Serverzeit: bleibt der Puls aus (Fernseher aus, PC weg), geben die Handys die Spieleseite wieder frei
const TV_STUMM = 45000, PULS = 20000, PULS_WEG = 75000, GAST_WEG = 30 * 60000;
const klein = (t) => String(t || "").trim().toLocaleLowerCase("de");

// ================================================================ Fernseher-Seite
const tv = { d: null, um: 0, netz: null, antwort: {}, war: null, puls: 0, wege: {}, gesehenUm: {}, gemeldet: "", gemeldetUm: 0, melden: null, uhr: 0 };

export function vomTv(d, melden) {
  if (!d || typeof d.was !== "string") return;
  tv.d = d; tv.um = Date.now(); tv.melden = melden;
  if (!tv.uhr) tv.uhr = setInterval(tvTakt, 400);
  tvTakt();
}
function tvTakt() {
  const h = window.__wand && window.__wand.halter(), raum = h && h.raum && h.raum(), netz = h && h.netz && h.netz();
  if (!raum || !netz) return tvMelden([], [], {}, {});
  if (tv.netz !== netz) {                                                      // neuer Raum oder neu verbunden: alles frisch
    Object.assign(tv, { netz, antwort: {}, war: null, puls: 0, wege: {} });
    netz.beobachten("wwa", (v) => { if (tv.netz === netz) { tv.antwort = v || {}; tvTakt(); } });
  }
  const jetzt = Date.now(), spieler = (raum.spieler || []).filter((x) => !x.halter && !/-pad\d+$/.test(x.id));
  spieler.forEach((x) => { if (x.online) tv.gesehenUm[x.id] = jetzt; });
  // Ein gesperrtes Handy gilt sofort als "nicht da"; der Mensch sitzt trotzdem noch auf der Bierbank
  const gaeste = spieler.filter((x) => x.online || jetzt - (tv.gesehenUm[x.id] || 0) < GAST_WEG).map((x) => ({ id: x.id, name: x.name }));
  const laeuft = jetzt - tv.um < TV_STUMM && Array.isArray(tv.d.leute), leute = laeuft ? tv.d.leute : [], wege = zuordnen(leute, spieler, raum.wechsel || {});
  schreiben(netz, leute, wege, laeuft);
  const da = [], gesehen = {}, stimmen = {}, wahl = tv.d.wahl;
  leute.forEach((p) => {
    const id = wege[p.id], a = id && tv.antwort[id]; if (!id) return;
    if (spieler.some((x) => x.id === id && x.online && !x.stv)) da.push(p.id);
    if (!a) return;
    if (a.g === p.k) gesehen[p.id] = p.k;
    const [r, ziel] = wahl ? teilen(a.w) : [];
    if (wahl && p.lebt && r === wahl.r && wahl.leute.some((x) => x.id === ziel)) stimmen[p.id] = ziel;
  });
  tvMelden(gaeste, da, gesehen, stimmen, wahl && wahl.r);
}
const teilen = (w) => { const t = String(w || ""), n = t.indexOf("|"); return n < 0 ? [] : [t.slice(0, n), t.slice(n + 1)]; };

// Person im Spiel -> Handy im Raum. Erst die Kennung (auch nach einem Wechsel auf ein anderes Handy), dann der Name (am Fernseher eingetippt)
function zuordnen(leute, spieler, wechsel) {
  const da = new Set(spieler.map((x) => x.id)), weg = {}, belegt = new Set();
  const folgen = (id) => { for (let i = 0; i < 20 && id && !da.has(id); i++) id = wechsel[id]; return da.has(id) ? id : null; };
  const nimm = (p, id) => { if (id && !belegt.has(id)) { weg[p.id] = id; belegt.add(id); } };
  leute.forEach((p) => nimm(p, folgen(p.id)));
  leute.forEach((p) => { if (!weg[p.id]) nimm(p, folgen(tv.wege[p.id])); });
  leute.forEach((p) => { if (!weg[p.id]) { const x = spieler.find((s) => klein(s.name) === klein(p.name)); nimm(p, x && x.id); } });
  tv.wege = { ...tv.wege, ...weg };
  return weg;
}
function schreiben(netz, leute, wege, laeuft) {
  const { was, wahl, sieg } = tv.d, neu = {};
  leute.forEach((p) => {
    if (!wege[p.id]) return;
    // Nachts steht auf jedem Handy dasselbe und die Karte bleibt weg: kein Licht, kein Unterschied, nichts zum Nachsehen
    const x = { was, name: p.name, lebt: p.lebt };
    if (was !== "nacht" && p.rolle) Object.assign(x, { k: p.k, rolle: p.rolle, titel: p.titel, kurz: p.kurz, lang: p.lang });
    if (was === "abstimmen" && wahl && p.lebt) x.wahl = { ...wahl, leute: wahl.leute.filter((l) => l.id !== p.id) };
    if (was === "ende") x.sieg = sieg;
    neu[wege[p.id]] = JSON.stringify(x);
  });
  const upd = {};
  if (!tv.war) { if (!laeuft && tv.d.was !== "weg") return; upd.ww = Object.keys(neu).length ? neu : null; } else {
    Object.keys(neu).forEach((id) => { if (tv.war[id] !== neu[id]) upd[`ww/${id}`] = neu[id]; });
    Object.keys(tv.war).forEach((id) => { if (!(id in neu)) upd[`ww/${id}`] = null; });
  }
  if (Object.keys(neu).length && Date.now() - tv.puls > PULS) { tv.puls = Date.now(); upd.wwp = netz.zeitstempel(); }
  if (!Object.keys(upd).length) return;
  tv.war = neu;
  netz.aendern(upd).catch((e) => { console.warn("Werwolf-Karten:", e && e.code); tv.war = null; });
}
function tvMelden(gaeste, da, gesehen, stimmen, runde) {
  const d = { art: "ww", gaeste, da, gesehen, stimmen, runde: runde || null }, text = JSON.stringify(d), n = Date.now();
  if (n - tv.um > TV_STUMM || (text === tv.gemeldet && n - tv.gemeldetUm < 3000)) return;
  tv.gemeldet = text; tv.gemeldetUm = n; tv.melden(d);
}

// ================================================================ Gast-Handy
const BILD = "karten/ww/";
let h = null;   // {netz, id, d, a, puls, klein, el, sig, offen, wach, uhr}
const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function handy(netz, id) {
  if (h && h.netz === netz && h.id === id) return;
  if (h) abbauen(h);
  const ich = h = { netz, id, d: null, a: {}, puls: 0, klein: false, el: null, sig: "", offen: false, wach: null, uhr: 0 };
  const dran = () => h === ich;
  netz.beobachten(`ww/${id}`, (v) => {
    if (!dran()) return;
    let d = null; try { d = v ? JSON.parse(v) : null; } catch (e) { d = null; }
    const war = ich.d; ich.d = d;
    if (d && (!war || war.was !== d.was || war.lebt !== d.lebt)) {
      ich.klein = false;                                                       // neuer Abschnitt: wieder nach vorn, auch wenn jemand gerade woanders blaettert
      if (war && d.lebt && (d.was === "abstimmen" || d.was === "zuteilen")) try { navigator.vibrate && navigator.vibrate(60); } catch (e) { /* iPhone */ }
    }
    if (d && d.rolle) new Image().src = `${BILD}klein-${d.rolle}.webp`;
    malen(ich);
  });
  netz.beobachten(`wwa/${id}`, (v) => { if (dran()) { ich.a = v || {}; malen(ich); } });
  netz.beobachten("wwp", (v) => { if (dran()) { ich.puls = Number(v) || 0; malen(ich); } });
  ich.uhr = setInterval(() => malen(ich), 2000);
  netz.an(() => { abbauen(ich); if (dran()) h = null; });
}
function abbauen(ich) { clearInterval(ich.uhr); ich.d = null; ich.offen = false; if (ich.el) ich.el.remove(); ich.el = null; ich.sig = ""; wachen(ich, false); }

const lebtPuls = (ich) => !ich.netz.verbunden || Date.now() + ich.netz.versatz - ich.puls < PULS_WEG;
function lageVon(ich) {
  const d = ich.d;
  if (!d || !lebtPuls(ich)) return null;
  if (ich.klein) return "klein";
  if (d.was === "ende") return "ende";
  if (!d.lebt) return "tot";
  return d.was === "nacht" ? "nacht" : d.was === "abstimmen" && d.wahl ? "wahl" : "karte";
}

function malen(ich) {
  const lage = lageVon(ich), d = ich.d;
  if (!lage) { if (ich.el) { ich.el.remove(); ich.el = null; ich.sig = ""; ich.offen = false; wachen(ich, false); } return; }
  const netz = ich.netz.verbunden;
  const sig = JSON.stringify([lage, d, ich.a.g === d.k, lage === "wahl" ? ich.a.w : 0]);
  if (!ich.el) aufbauen(ich);
  ich.el.classList.toggle("ohne-netz", !netz);
  if (sig === ich.sig) return;
  // Wer gerade seine Karte haelt, dem wird sie nicht unter dem Finger weggezeichnet - ausser es geht wirklich weiter
  if (ich.offen && lage === ich.lage && ich.karte === d.k) { ich.sig = sig; return textSetzen(ich); }
  const neu = lage !== ich.lage || !ich.sig;
  ich.offen = false; ich.sig = sig; ich.lage = lage; ich.karte = d.k;
  ich.el.className = `wr bei-${lage}${neu ? " wr-neu" : ""}${netz ? "" : " ohne-netz"}`;
  const rollt = ich.el.querySelector(".wr-namen"), oben = rollt ? rollt.scrollTop : 0;
  ich.el.innerHTML = lage === "klein" ? `<button class="wr-pille" data-ww="gross">Zurück zu Werwolf</button>` : BILDER[lage](ich, d);
  const r = ich.el.querySelector(".wr-namen"); if (r) r.scrollTop = oben;
  textSetzen(ich);
  wachen(ich, lage !== "klein");
}
const fuss = `<p class="wr-netz">Keine Verbindung. Sie kommt gleich von selbst wieder.</p><button class="wr-link" data-ww="klein">Zur Spieleseite</button>`;
const BILDER = {
  karte: (ich, d) => `<header><p class="wr-name">${esc(d.name)}</p><h1></h1><p class="wr-text"></p></header>
    <div class="wr-buehne"><div class="wr-karte" data-ww-halten><div class="wr-rueck">${RUECK}</div><div class="wr-vorn"></div></div></div>
    <button class="wr-halten" data-ww-halten>Gedrückt halten</button>${fuss}`,
  nacht: () => `<div class="wr-mitte">${MOND}<h1>Augen zu</h1><p class="wr-text">Leg das Handy umgedreht hin und schlaf.</p><p class="wr-netz">Keine Verbindung</p></div>`,
  tot: (ich, d) => `<div class="wr-mitte">${KREUZ}<h1>Du bist tot</h1><p class="wr-text">Psst, ${esc(d.name)}. Kein Wort, kein Zeichen.<br>Lehn dich zurück und sieh zu, wie es ausgeht.</p></div>${d.was === "nacht" ? "" : fuss}`,
  wahl: (ich, d) => {
    const [r, z] = teilen(ich.a.w), mein = r === d.wahl.r ? z : null, wen = d.wahl.leute.find((x) => x.id === mein);
    return `<header><p class="wr-name">${esc(d.name)}</p><h1>${esc(d.wahl.frage)}</h1><p class="wr-text">${wen ? `Deine Stimme: <b>${esc(wen.name)}</b>. Du kannst sie noch ändern.` : "Tippe auf einen Namen."}</p></header>
      <div class="wr-namen">${d.wahl.leute.map((x) => `<button data-ww-wahl="${esc(x.id)}" aria-pressed="${x.id === mein}">${esc(x.name)}</button>`).join("")}</div>${fuss}`;
  },
  ende: (ich, d) => `<header><p class="wr-name">Die Geschichte ist zu Ende</p><h1>${esc(d.sieg || "Das Spiel ist aus")}</h1></header>
    <div class="wr-buehne"><div class="wr-karte offen"><div class="wr-vorn">${vorn(d)}</div></div></div><button class="wr-halten" data-ww="klein">Zur Spieleseite</button>`,
};
const vorn = (d) => `<div class="wr-bild" style="background-image:url('${BILD}klein-${encodeURIComponent(d.rolle)}.webp')"></div><div class="wr-band"><b>${esc(d.titel)}</b><span class="kurz">${esc(d.kurz)}</span><span class="lang">${esc(d.lang)}</span></div>`;
function textSetzen(ich) {
  if (ich.lage !== "karte") return;
  const e = ich.el, d = ich.d, erst = d.was === "zuteilen", weiss = ich.a.g === d.k;
  const [t, s] = erst ? (weiss ? ["Alles gemerkt?", "Dann leg das Handy weg. Gleich wird es Nacht."] : ["Deine Karte", "Schau sie dir heimlich an. Niemand darf mitlesen."]) : ["Es ist Tag im Dorf", "Rede mit und finde die Wölfe. Deine Karte kannst du jederzeit ansehen."];
  if (e.querySelector("h1").textContent !== t) e.querySelector("h1").textContent = t;
  if (e.querySelector("header .wr-text").textContent !== s) e.querySelector("header .wr-text").textContent = s;
}

// Die Rolle steht nur im Dokument, solange der Finger liegt
function zeigen(ich, an) {
  if (!ich.el || ich.lage !== "karte" || ich.offen === an) return;
  const k = ich.el.querySelector(".wr-karte"), v = k.querySelector(".wr-vorn");
  ich.offen = an; clearTimeout(ich.halt);
  k.classList.toggle("offen", an); ich.el.querySelector(".wr-halten").classList.toggle("an", an);
  if (an) {
    v.innerHTML = vorn(ich.d);
    const karte = ich.d.k;
    ich.halt = setTimeout(() => { if (ich.offen && ich.a.g !== karte) ich.netz.schreiben(`wwa/${ich.id}/g`, karte).catch((e) => console.warn(e)); }, 600);
  } else { v.innerHTML = ""; malen(ich); }
}
function aufbauen(ich) {
  if (!document.getElementById("wr-stil")) { const s = document.createElement("style"); s.id = "wr-stil"; s.textContent = STIL; document.head.appendChild(s); }
  const e = ich.el = document.createElement("section");
  e.setAttribute("aria-label", "Werwolf"); e.className = "wr"; document.body.appendChild(e); ich.sig = "";
  e.addEventListener("contextmenu", (ev) => ev.preventDefault());
  e.addEventListener("touchmove", (ev) => ev.stopPropagation(), { passive: true });   // app.js sperrt das Schieben im Spiel
  e.addEventListener("pointerdown", (ev) => {
    const x = ev.target.closest("[data-ww-halten]"); if (!x || ev.button > 0) return;
    ich.finger = ev.pointerId; try { x.setPointerCapture(ev.pointerId); } catch (f) { /* geht auch ohne */ }
    zeigen(ich, true);
  });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((n) => e.addEventListener(n, (ev) => { if (ev.pointerId === ich.finger) zeigen(ich, false); }));
  e.addEventListener("click", (ev) => {
    ev.stopPropagation();                                                      // die Klicks der Spieleseite gehen hier nichts an
    const w = ev.target.closest("[data-ww-wahl]"), k = ev.target.closest("[data-ww]");
    if (w && ich.d && ich.d.wahl) { try { navigator.vibrate && navigator.vibrate(20); } catch (f) { /* iPhone */ } ich.netz.schreiben(`wwa/${ich.id}/w`, `${ich.d.wahl.r}|${w.dataset.wwWahl}`).catch((f) => console.warn(f)); }
    else if (k) { ich.klein = k.dataset.ww === "klein"; malen(ich); }
  });
}
document.addEventListener("visibilitychange", () => { if (!h) return; if (document.hidden) zeigen(h, false); else { if (h.wach === "weg") h.wach = null; wachen(h, !!h.el && h.lage !== "klein"); malen(h); } });
window.addEventListener("blur", () => { if (h) zeigen(h, false); });

// Handy wach halten: ein gesperrtes verliert die Verbindung und verpasst die Abstimmung
async function wachen(ich, an) {
  if (!navigator.wakeLock) return;
  try {
    if (an && !ich.wach && !document.hidden) {
      ich.wach = "holt"; const w = await navigator.wakeLock.request("screen"); ich.wach = w;
      w.addEventListener("release", () => { if (ich.wach === w) ich.wach = null; });
      if (!ich.el) wachen(ich, false);
    } else if (!an && ich.wach && ich.wach.release) { const w = ich.wach; ich.wach = null; await w.release(); }
  } catch (e) { ich.wach = "weg"; /* Stromsparmodus: dann eben nicht; nach dem Entsperren noch einmal */ }
}

const MOND = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M40 5A28 28 0 1 0 59 45 23 23 0 0 1 40 5z" fill="currentColor"/></svg>`;
const KREUZ = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M28 6h8v14h13v8H36v25h-8V28H15v-8h13zM10 55q22-7 44 0v4H10z" fill="currentColor"/></svg>`;
// Rueckseite: Mond ueber Tannen, dasselbe Zeichen fuer alle
const RUECK = `<svg viewBox="0 0 200 300" aria-hidden="true"><g fill="none" stroke="#d9a84e"><rect x="12" y="12" width="176" height="276" rx="7" stroke-width="2"/><rect x="19" y="19" width="162" height="262" rx="4" stroke-width=".8" opacity=".6"/><circle cx="100" cy="126" r="50" stroke-width="1.6"/><circle cx="100" cy="126" r="57" stroke-width=".7" stroke-dasharray="1.5 5.96"/></g>
<path d="M110 88a40 40 0 1 0 27 57 32 32 0 0 1-27-57z" fill="#e9dcc0"/><g fill="#d9a84e"><path d="M100 196l9 17h-5l9 15h-6l11 18h-15v9h-6v-9H82l11-18h-6l9-15h-5zM60 212l7 13h-4l7 12h-5l8 13H62v7h-4v-7H47l8-13h-5l7-12h-4zM140 212l7 13h-4l7 12h-5l8 13h-11v7h-4v-7h-11l8-13h-5l7-12h-4z"/><path d="M100 34l3 9 9 3-9 3-3 9-3-9-9-3 9-3zM36 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM164 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/></g></svg>`;

const STIL = `
@font-face{font-family:"WW Titel";src:url("${BILD}grenze-gotisch.woff2") format("woff2");font-weight:300 800;font-display:swap}
@font-face{font-family:"WW Text";src:url("${BILD}alegreya-sans-medium.woff2") format("woff2");font-weight:400 700;font-display:swap}
.wr{position:fixed;inset:0;z-index:2147480000;display:flex;flex-direction:column;align-items:center;gap:clamp(10px,2vh,20px);
  padding:calc(18px + env(safe-area-inset-top)) 18px calc(10px + env(safe-area-inset-bottom));color:#e9dcc0;text-align:center;
  background:#0a0f1e radial-gradient(120% 70% at 50% 0,#1d2947,#0a0f1e 72%);font:500 18px/1.35 "WW Text",system-ui,sans-serif;
  overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
.wr *{box-sizing:border-box;margin:0;-webkit-user-select:none;user-select:none}
.wr header{flex:none;width:100%}
.wr h1{font:600 clamp(32px,9.4vw,46px)/1.05 "WW Titel",Georgia,serif;color:#f3e7cc;letter-spacing:0;text-wrap:balance;overflow-wrap:anywhere;text-shadow:none;background:none;-webkit-text-fill-color:currentColor}
.wr p{color:inherit}
.wr .wr-name{font-size:17px;color:#d9a84e;margin-bottom:4px;overflow-wrap:anywhere}
.wr .wr-text{margin:8px auto 0;max-width:23em;color:#c3c8d6;text-wrap:balance}
.wr .wr-text b{color:#f0c878;font-weight:700}
.wr button{appearance:none;width:auto;min-height:0;margin:0;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;font:inherit;text-shadow:none;transform:none;cursor:pointer;touch-action:manipulation}
.wr button:focus-visible{outline:3px solid #f0c878;outline-offset:3px}
.wr-buehne{flex:1 1 0;min-height:0;width:100%;display:grid;place-items:center;container-type:size;perspective:1100px}
.wr-karte{position:relative;width:min(100cqw,66.66cqh,400px);aspect-ratio:2/3;transform-style:preserve-3d;transition:transform .13s ease-in;touch-action:none;container-type:inline-size}
.wr-karte.offen{transform:rotateY(180deg);transition:transform .32s cubic-bezier(.2,.7,.2,1)}
.wr-rueck,.wr-vorn{position:absolute;inset:0;overflow:hidden;border-radius:4.5%/3%;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#141a2b;box-shadow:0 14px 34px #000a}
.wr-rueck{background:radial-gradient(90% 60% at 50% 40%,#27355c,#10162a)}
.wr-rueck svg{display:block;width:100%;height:100%}
.wr-vorn{transform:rotateY(180deg);border:2px solid #d9a84e}
.wr-bild{position:absolute;inset:0;background:center top/cover no-repeat}
.wr-band{position:absolute;left:0;right:0;bottom:0;padding:18cqw 5cqw 4.5cqw;display:flex;flex-direction:column;gap:1.4cqw;background:linear-gradient(#0a0f1e00,#0a0f1ee0 34%,#0a0f1ef5)}
.wr-band b{font:600 clamp(28px,13cqw,50px)/1 "WW Titel",Georgia,serif;color:#f0c878;overflow-wrap:anywhere}
.wr-band span{font-size:clamp(15px,5.4cqw,19px);line-height:1.28;color:#efe6d3;text-wrap:pretty}
.wr-band .lang{display:none}
@container (min-width:270px){.wr-band .kurz{display:none}.wr-band .lang{display:block}}
.wr .wr-halten{flex:none;width:min(100%,400px);min-height:66px;padding:10px 20px;border-radius:5px;touch-action:none;color:#2a1c0c;font:600 27px/1 "WW Titel",Georgia,serif;
  background:linear-gradient(#e8c27a,#c08f3a);border:1px solid #6b4714;box-shadow:inset 0 1px 0 #fff3,0 3px 0 #5b3a12}
.wr .wr-halten.an,.wr .wr-halten:active{transform:translateY(2px);box-shadow:0 1px 0 #5b3a12;filter:brightness(1.08)}
.wr .wr-link{flex:none;min-height:44px;padding:6px 16px;color:#98a3be;font-size:16px;text-decoration:underline;text-underline-offset:4px;text-decoration-color:#98a3be66}
.wr .wr-netz{display:none;flex:none;font-size:16px;color:#f0b27a}
.wr.ohne-netz .wr-netz{display:block}
.wr-mitte{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px}
.wr-mitte svg{width:76px;height:76px;margin-bottom:8px}
.wr.bei-nacht{background:#000;color:#4d5874}
.bei-nacht h1{color:#5b678a}.wr .wr-mitte h1{font-size:clamp(46px,14vw,68px)}
.bei-nacht .wr-text,.bei-nacht .wr-netz{color:#4d5874}.bei-nacht svg{color:#39435f}
.wr.bei-tot{background:#050609}.bei-tot h1{color:#b9bfcd}.bei-tot svg{color:#7c8498}.bei-tot .wr-text{font-size:20px;color:#a3aabb}
.wr-namen{flex:1 1 0;min-height:0;width:min(100%,520px);overflow-y:auto;-webkit-overflow-scrolling:touch;display:grid;grid-template-columns:1fr 1fr;gap:10px;align-content:start;padding:3px}
.wr .wr-namen button{min-height:min(62px,8.3vh);padding:6px 10px;border-radius:4px;background:#e9dcc0;color:#2a2013;border:2px solid #8a6f4a;font-size:21px;line-height:1.12;font-weight:700;overflow-wrap:anywhere;hyphens:auto}
.wr .wr-namen button[aria-pressed=true]{background:#f7e3ae;border-color:#d9a84e;box-shadow:0 0 0 3px #d9a84e}
.wr .wr-namen button:active{transform:scale(.97)}
.wr.bei-klein{inset:auto 0 calc(14px + env(safe-area-inset-bottom)) 0;padding:0;background:none;pointer-events:none}
.wr .wr-pille{pointer-events:auto;min-height:52px;padding:10px 24px;border-radius:5px;background:#141a2b;color:#f0c878;border:2px solid #d9a84e;font:600 23px/1 "WW Titel",Georgia,serif;box-shadow:0 6px 20px #000a}
@media (max-height:480px){.wr header .wr-text,.wr .wr-link{display:none}.wr .wr-halten{min-height:48px}}
@media (prefers-reduced-motion:no-preference){.wr-neu>header,.wr-neu>.wr-buehne,.wr-neu>.wr-namen{animation:wr-auf .5s cubic-bezier(.2,.7,.2,1) both}@keyframes wr-auf{from{opacity:0;transform:translateY(10px)}}}
@media (prefers-reduced-motion:reduce){.wr-karte,.wr-karte.offen{transition:none}}
`;
