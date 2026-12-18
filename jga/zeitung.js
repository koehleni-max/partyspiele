// JGA-Zeitung: fasst den ganzen Tag zusammen (Fotos, Bingo, Punkte, Zaehler, Spiele, Quiz, Zitate, Tagesplan, Chronik).
// Dieselbe Seite dient in der App, zum Drucken/PDF und als eigenstaendige Datei zum Verschicken (Bilder eingebettet).
import { BINGO, QUIZ, PLAN } from "./inhalte.js";
import { TEAMS, mitName, bingoStand, alleAufgaben, leuteListe, teamName, quizStand, punkte, rangliste, siegerJeSpiel, bestaetigt } from "./logik.js";

const h = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const ZEITUNG_CSS = `
.zeitung{background:#fffdf8;color:#111;font-family:Georgia,"Times New Roman",serif;border:1px solid #d8d0bf;padding:16px 14px;border-radius:8px;overflow-wrap:anywhere}
.zeitung .zk{text-align:center;border-bottom:4px double #111;padding-bottom:8px}
.zeitung .zk .titel{font-size:34px;font-weight:900;letter-spacing:.5px;line-height:1.05;text-transform:uppercase}
.zeitung .zk .unter{font-size:13px;font-family:system-ui,sans-serif;border-top:1px solid #111;margin-top:6px;padding-top:4px}
.zeitung .schlag{font-size:27px;font-weight:900;line-height:1.15;margin:14px 0 6px;text-align:center}
.zeitung .dach{font-family:system-ui,sans-serif;font-size:14px;text-align:center;color:#444}
.zeitung h4{font-size:20px;border-bottom:2px solid #111;margin:18px 0 8px;padding-bottom:2px}
.zeitung img{max-width:100%;border:1px solid #ccc}
.zeitung .titelbild{width:100%;max-height:420px;object-fit:cover;margin-top:10px;display:block}
.zeitung .bildzeile{font-size:13px;font-style:italic;color:#444;margin:2px 0 8px}
.zeitung .spalten{columns:2 240px;column-gap:20px}
.zeitung .spalten>*{break-inside:avoid}
.zeitung ul{padding-left:20px;margin:6px 0}
.zeitung blockquote{margin:6px 0 10px;padding-left:10px;border-left:4px solid #fca311;font-style:italic;font-size:18px}
.zeitung blockquote cite{display:block;font-style:normal;font-size:13px;font-family:system-ui,sans-serif;color:#444}
.zeitung table{border-collapse:collapse;width:100%;font-family:system-ui,sans-serif;font-size:15px}
.zeitung td,.zeitung th{border-bottom:1px solid #ddd;padding:4px;text-align:left}
.zeitung td+td,.zeitung th+th{text-align:right;white-space:nowrap}
.zeitung .galerie{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px}
.zeitung .galerie figure{margin:0}
.zeitung .galerie img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}
.zeitung figcaption{font-size:12px;color:#444;font-family:system-ui,sans-serif}
.zeitung .leer{color:#777;font-style:italic}
`;

function datumText(t) {
  return new Date(t || Date.now()).toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function zeitungHtml(S) {
  const B = (S.einst && S.einst.braeutigam) || "Marven";
  const leute = leuteListe(S);
  const nameVon = (id) => (S.leute && S.leute[id] && S.leute[id].name) || "?";
  const p = punkte(S);
  const [a, b] = TEAMS;
  const fuehrt = p[a].summe === p[b].summe ? null : (p[a].summe > p[b].summe ? a : b);
  const fotos = Object.entries(S.fotos || {}).map(([k, f]) => ({ k, ...f })).sort((x, y) => (x.t || 0) - (y.t || 0));
  const titelbild = fotos.length ? fotos[fotos.length - 1] : null;
  const fertig = !!S.aufgeloest;

  const schlag = fuehrt ? `${h(teamName(S, fuehrt))} gewinnt den JGA von ${h(B)}!` : `Unentschieden beim JGA von ${h(B)}!`;
  const dach = `${h(teamName(S, a))} ${p[a].summe} : ${p[b].summe} ${h(teamName(S, b))}`;

  // Bingo: was der Braeutigam heute alles gemacht hat (beide Karten, ohne Doppelte)
  const erlebt = new Map();
  TEAMS.forEach((t) => {
    const karte = (S.einst && S.einst.karten && S.einst.karten[t]) || [];
    const st = bingoStand(S, t);
    karte.forEach((idx, pos) => { if (idx >= 0 && bestaetigt(st.felder[pos])) erlebt.set(idx, st.felder[pos]); });
  });
  const aufgaben = alleAufgaben(S);
  const geschafft = (t) => aufgaben.filter((x) => bestaetigt(S.duell && S.duell[x.id] && S.duell[x.id][t]));

  const bier = rangliste(S, "bier").filter((x) => x.n > 0);
  const wasser = rangliste(S, "wasser").filter((x) => x.n > 0);
  const spiele = siegerJeSpiel(S).filter((s) => s.liste.length);
  const qs = fertig ? quizStand(S) : null;
  const zitate = Object.values(S.zitate || {}).sort((x, y) => (x.t || 0) - (y.t || 0));
  let plan = PLAN;
  try { const pl = JSON.parse(S.plan); if (Array.isArray(pl)) plan = pl; } catch (e) { /* Vorgabe */ }
  const chronik = Object.values(S.chronik || {}).sort((x, y) => (x.t || 0) - (y.t || 0));
  const uhr = (t) => new Date(t).toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });

  const titelAbstimmung = (i) => {
    const l = qs && qs.abstimmung[i];
    return l && l.length ? `${h(nameVon(l[0].id))} (${l[0].stimmen} Stimme${l[0].stimmen === 1 ? "" : "n"})` : "–";
  };

  return `<article class="zeitung">
  <header class="zk"><div class="titel">Die JGA-Zeitung</div>
    <div class="unter">Sonderausgabe · ${h(datumText(S.einst && S.einst.start))} · Preis: eine Runde</div></header>
  <div class="schlag">${schlag}</div><div class="dach">${dach}</div>
  ${titelbild ? `<img class="titelbild" src="${titelbild.d}" alt=""><div class="bildzeile">${h(titelbild.text || `Ein Bild des Tages – aufgenommen von ${nameVon(titelbild.von)}`)}</div>` : ""}

  <h4>Der Punktestand</h4>
  <table><tr><th></th><th>${h(teamName(S, a))}</th><th>${h(teamName(S, b))}</th></tr>
  <tr><td>Bingo</td><td>${p[a].bingo}</td><td>${p[b].bingo}</td></tr>
  <tr><td>Aufgaben</td><td>${p[a].aufgaben}</td><td>${p[b].aufgaben}</td></tr>
  <tr><td>Siege</td><td>${p[a].siege}</td><td>${p[b].siege}</td></tr>
  <tr><td>Quiz</td><td>${p[a].quiz}</td><td>${p[b].quiz}</td></tr>
  <tr><td>Bonus</td><td>${p[a].bonus}</td><td>${p[b].bonus}</td></tr>
  <tr><th>Gesamt</th><th>${p[a].summe}</th><th>${p[b].summe}</th></tr></table>
  <p style="font-family:system-ui,sans-serif;font-size:14px">${TEAMS.map((t) => `<b>${h(teamName(S, t))}:</b> ${leute.filter((x) => x.team === t).map((x) => h(x.name)).join(", ") || "–"}`).join(" · ")}</p>

  <div class="spalten">
  <section><h4>Was ${h(B)} heute alles getan hat</h4>
    ${erlebt.size ? `<ul>${[...erlebt.keys()].map((idx) => `<li>${h(mitName(BINGO[idx], B))}</li>`).join("")}</ul>` : `<p class="leer">Noch nichts bestätigt.</p>`}
    <p style="font-family:system-ui,sans-serif;font-size:14px">Volle Bingo-Reihen: ${TEAMS.map((t) => `${h(teamName(S, t))} ${p[t].linien}`).join(", ")}</p></section>

  <section><h4>Das Team-Duell</h4>
    ${TEAMS.map((t) => `<p><b>${h(teamName(S, t))}</b> hat geschafft:</p>${geschafft(t).length ? `<ul>${geschafft(t).map((x) => `<li>${h(mitName(x.t, B))} (${x.p} P.)</li>`).join("")}</ul>` : `<p class="leer">noch nichts</p>`}`).join("")}</section>

  <section><h4>Die Bier-Ecke</h4>
    ${bier.length ? `<p>Durstigster Matrose: <b>${h(bier[0].name)}</b> mit ${bier[0].n} Bier.</p>
      <table>${bier.map((x) => `<tr><td>${h(x.name)}</td><td>${x.n} 🍺</td></tr>`).join("")}</table>
      <p>Zusammen: ${bier.reduce((s, x) => s + x.n, 0)} Bier${wasser.length ? `, ${wasser.reduce((s, x) => s + x.n, 0)} Wasser` : ""}.</p>` : `<p class="leer">Noch nichts gezählt.</p>`}
    ${wasser.length ? `<p>Vernünftigster an Bord: <b>${h(wasser[0].name)}</b> mit ${wasser[0].n} Wasser.</p>` : ""}</section>

  <section><h4>Billard, Dart &amp; Co.</h4>
    ${spiele.length ? spiele.map((s) => `<p>${h(s.s || "")} <b>${h(s.n)}:</b> ${s.liste.map((x) => `${h(x.name)} ${x.n}`).join(", ")} – Champion: <b>${h(s.liste[0].name)}</b></p>`).join("") : `<p class="leer">Noch keine Runde eingetragen.</p>`}</section>

  <section><h4>Das Escape-Room-Quiz</h4>
    <p>Kapitän Flynn und der Schatz der Poseidon – Exodus Heilbronn.</p>
    ${fertig ? `<table>${leute.map((x) => `<tr><td>${h(x.name)}</td><td>${qs.richtig[x.id] || 0} richtig</td></tr>`).join("")}</table>
      <ul>${QUIZ.map((q, i) => q.a === "person" ? `<li>${h(mitName(q.f, B))} <b>${titelAbstimmung(i)}</b></li>` : "").join("")}
      ${QUIZ.map((q, i) => q.a === "zahl" && S.quizwahr && S.quizwahr[i] !== undefined && S.quizwahr[i] !== null ? `<li>${h(q.f)} <b>${h(S.quizwahr[i])}</b></li>` : "").join("")}</ul>`
      : `<p class="leer">Das Quiz ist noch nicht aufgelöst.</p>`}</section>
  </div>

  ${zitate.length ? `<h4>Zitate des Tages</h4>${zitate.map((z) => `<blockquote>„${h(z.text)}“<cite>– ${h(z.wer || "jemand")}, ${uhr(z.t)} Uhr</cite></blockquote>`).join("")}` : ""}

  ${fotos.length ? `<h4>Die Fotostrecke</h4><div class="galerie">${fotos.map((f) => `<figure><img src="${f.d}" alt=""><figcaption>${h(f.text || "")}${f.text ? " · " : ""}${uhr(f.t)}</figcaption></figure>`).join("")}</div>` : ""}

  <div class="spalten">
  <section><h4>So war der Tag geplant</h4><ul>${plan.map((s) => `<li><b>${h(s.z)}</b> ${h(s.t)}</li>`).join("")}</ul></section>
  ${chronik.length ? `<section><h4>Chronik</h4><ul>${chronik.map((e) => `<li>${uhr(e.t)} ${h(e.text)}</li>`).join("")}</ul></section>` : ""}
  </div>
</article>`;
}

// Eigenstaendige Datei (zum Verschicken per WhatsApp/Mail): alles eingebettet, oeffnet in jedem Browser
export function zeitungDatei(S) {
  const B = (S.einst && S.einst.braeutigam) || "Marven";
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>JGA-Zeitung – ${h(B)}</title><style>body{margin:0;background:#efe9dc;padding:10px}.zeitung{max-width:820px;margin:0 auto}
@media print{body{background:#fff;padding:0}.zeitung{border:0}}${ZEITUNG_CSS}</style></head><body>${zeitungHtml(S)}</body></html>`;
}
