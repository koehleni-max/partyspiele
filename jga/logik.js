// Rechenteil ohne Oberflaeche: Punkte, Bingo-Linien, Ranglisten. Wird von app.js und zeitung.js genutzt.
import { BINGO, AUFGABEN, QUIZ } from "./inhalte.js";

export const TEAMS = ["a", "b"];
export const MITTE = 12;            // Feld in der Mitte der 5x5-Karte ist frei
export const PUNKTE = { bingoFeld: 1, bingoLinie: 3, sieg: 1, quiz: 1 };

export const mitName = (text, b) => String(text).replaceAll("{B}", b || "der Bräutigam");

// Karte je Team: 24 Ereignisse in eigener Reihenfolge, beim Anlegen einmal gezogen und gespeichert
export function karteZiehen() {
  const idx = BINGO.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  const k = idx.slice(0, 24);
  k.splice(MITTE, 0, -1);
  return k;
}

const LINIEN = (() => {
  const l = [];
  for (let i = 0; i < 5; i++) {
    l.push([0, 1, 2, 3, 4].map((j) => i * 5 + j));
    l.push([0, 1, 2, 3, 4].map((j) => j * 5 + i));
  }
  l.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]);
  return l;
})();

export const bestaetigt = (e) => !!(e && e.ok);
export function bingoStand(S, team) {
  const felder = (S.bingo && S.bingo[team]) || {};
  const ok = (pos) => pos === MITTE || bestaetigt(felder[pos]);
  const linien = LINIEN.filter((l) => l.every(ok));
  const inLinie = new Set(linien.flat());
  const anzahl = Object.keys(felder).filter((p) => bestaetigt(felder[p])).length;
  return { felder, ok, linien: linien.length, inLinie, anzahl };
}

export function alleAufgaben(S) {
  const extra = Object.entries(S.extra || {}).map(([k, v]) => ({ id: "x" + k, t: v.t, p: Number(v.p) || 1, eigen: true }));
  return AUFGABEN.map((a, i) => ({ id: "a" + i, t: a.t, p: a.p })).concat(extra);
}

export const leuteListe = (S) => Object.entries(S.leute || {}).map(([id, p]) => ({ id, ...p }))
  .sort((x, y) => (x.t || 0) - (y.t || 0));
export const teamName = (S, t) => ((S.einst && S.einst.teams && S.einst.teams[t]) || (t === "a" ? "Team A" : "Team B"));

export function quizStand(S) {
  const leute = leuteListe(S);
  const antworten = S.quiz || {};
  const wahr = S.quizwahr || {};
  const richtig = {};                 // person -> Anzahl Punkte
  const abstimmung = {};              // frage -> [{id, stimmen}]
  QUIZ.forEach((q, i) => {
    const a = antworten[i] || {};
    if (q.a === "wahl") {
      Object.entries(a).forEach(([pid, v]) => { if (Number(v) === q.r) richtig[pid] = (richtig[pid] || 0) + 1; });
    } else if (q.a === "zahl" && wahr[i] !== undefined && wahr[i] !== null && wahr[i] !== "") {
      const w = Number(wahr[i]);
      const abst = Object.entries(a).map(([pid, v]) => [pid, Math.abs(Number(v) - w)]).filter(([, d]) => Number.isFinite(d));
      if (abst.length) {
        const best = Math.min(...abst.map(([, d]) => d));
        abst.filter(([, d]) => d === best).forEach(([pid]) => { richtig[pid] = (richtig[pid] || 0) + 1; });
      }
    } else if (q.a === "person") {
      const z = {};
      Object.values(a).forEach((v) => { z[v] = (z[v] || 0) + 1; });
      abstimmung[i] = Object.entries(z).map(([id, stimmen]) => ({ id, stimmen })).sort((x, y) => y.stimmen - x.stimmen);
    }
  });
  return { leute, richtig, abstimmung };
}

export function punkte(S) {
  const leute = leuteListe(S);
  const teamVon = Object.fromEntries(leute.map((p) => [p.id, p.team]));
  const aufg = alleAufgaben(S);
  const quiz = S.aufgeloest ? quizStand(S) : { richtig: {} };
  const out = {};
  TEAMS.forEach((t) => {
    const b = bingoStand(S, t);
    const aufgaben = aufg.reduce((s, a) => s + (bestaetigt(S.duell && S.duell[a.id] && S.duell[a.id][t]) ? a.p : 0), 0);
    let siege = 0;
    Object.values(S.siege || {}).forEach((je) => Object.entries(je || {}).forEach(([pid, n]) => { if (teamVon[pid] === t) siege += Number(n) || 0; }));
    let q = 0;
    Object.entries(quiz.richtig).forEach(([pid, n]) => { if (teamVon[pid] === t) q += n; });
    const bonus = Number(S.bonus && S.bonus[t]) || 0;
    const teile = {
      bingo: b.anzahl * PUNKTE.bingoFeld + b.linien * PUNKTE.bingoLinie,
      aufgaben, siege: siege * PUNKTE.sieg, quiz: q * PUNKTE.quiz, bonus,
    };
    out[t] = { ...teile, linien: b.linien, felder: b.anzahl, summe: Object.values(teile).reduce((s, x) => s + x, 0) };
  });
  return out;
}

export function rangliste(S, art) {
  return leuteListe(S).map((p) => ({ ...p, n: Number(S.zaehler && S.zaehler[p.id] && S.zaehler[p.id][art]) || 0 }))
    .sort((x, y) => y.n - x.n);
}

export function siegerJeSpiel(S) {
  const leute = leuteListe(S);
  return Object.entries(S.spiele || {}).map(([sid, sp]) => {
    const je = (S.siege && S.siege[sid]) || {};
    const liste = leute.map((p) => ({ ...p, n: Number(je[p.id]) || 0 })).filter((p) => p.n > 0).sort((x, y) => y.n - x.n);
    return { sid, ...sp, liste };
  }).sort((x, y) => (x.r || 0) - (y.r || 0));
}
