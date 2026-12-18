// Gemeinsamer Stand der Handys. Weg wie bei den Partyspielen (alltag/partyspiele/web/net.js, Projekt
// alltag/partyspiele/firebase-projekt.md): Firebase Realtime Database, Gratis-Stufe, keine Konten, kein Spielserver.
// Die bestehenden Regeln (alltag/partyspiele/firebase-regeln.json) erlauben Lesen/Schreiben nur unter
// /raeume/<Code mit mind. 12 Zeichen> - der JGA liegt unter /raeume/<code>/jga, es muss also nichts an den Regeln geaendert werden.
//
// Anders als bei den Partyspielen gibt es KEINEN Gastgeber: jedes Handy schreibt seine Eintraege selbst an eigene Stellen
// (Zaehler per Transaktion, Fotos/Zitate per push). Faellt ein Handy aus, laeuft der Rest weiter. Schwaches Netz: das SDK
// zeigt eigene Eintraege sofort an und schickt sie nach, sobald wieder Netz da ist (net.js, Kommentar "Verlaesslichkeit").
//
// Lokal (file://, localhost) oder mit ?lokal laeuft alles nur im Browser (localStorage + BroadcastChannel zwischen Tabs) -
// so koennen Proben nie die echte Datenbank beschreiben.

export const SDK = "https://www.gstatic.com/firebasejs/13.1.0/";
export const KONFIG = {
  apiKey: "AIzaSyCcM9DFn2vwRJNzHpT3UrXdgIuQTFf_dOg",
  authDomain: "partyspiele-huette.firebaseapp.com",
  databaseURL: "https://partyspiele-huette-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "partyspiele-huette",
  storageBucket: "partyspiele-huette.firebasestorage.app",
  messagingSenderId: "159330683376",
  appId: "1:159330683376:web:df48626a17b27af289b535",
};

const ZEICHEN = "abcdefghjkmnpqrstuvwxyz23456789";
export function zufall(n) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => ZEICHEN[x % ZEICHEN.length]).join("");
}
export const neuerCode = () => "jga" + zufall(12);
export const codeGueltig = (c) => /^[a-z0-9]{12,32}$/.test(String(c || ""));

export function nurLokal() {
  const q = new URLSearchParams(location.search);
  if (q.has("echt")) return false;
  return q.has("lokal") || location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
}

// Teile des Stands, die einzeln beobachtet werden (Fotos getrennt, damit nicht jeder Zaehlerklick Bilder anfasst)
export const ZWEIGE = ["einst", "leute", "zaehler", "spiele", "siege", "bingo", "duell", "extra", "bonus", "quiz", "quizwahr",
  "aufgeloest", "zitate", "plan", "fotos", "chronik"];

const teile = (pfad) => String(pfad).split("/").filter(Boolean);

class Lokal {
  constructor(code) {
    this.schluessel = `jga_lokal_${code}`;
    this.kanal = "BroadcastChannel" in window ? new BroadcastChannel(this.schluessel) : null;
    this.hoerer = [];
    this.verbunden = true;
    if (this.kanal) this.kanal.onmessage = () => this.melden();
    window.addEventListener("storage", (e) => { if (e.key === this.schluessel) this.melden(); });
  }
  async start() { return this; }
  baum() { try { return JSON.parse(localStorage.getItem(this.schluessel)) || {}; } catch (e) { return {}; } }
  sichern(b) { localStorage.setItem(this.schluessel, JSON.stringify(b)); if (this.kanal) this.kanal.postMessage(1); this.melden(); }
  holen(b, pfad) { return teile(pfad).reduce((o, k) => (o == null ? undefined : o[k]), b); }
  setzenIn(b, pfad, wert) {
    const t = teile(pfad); let o = b;
    t.slice(0, -1).forEach((k) => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k]; });
    if (wert === null || wert === undefined) delete o[t[t.length - 1]]; else o[t[t.length - 1]] = wert;
  }
  melden() { const b = this.baum(); this.hoerer.forEach(([p, cb]) => cb(this.holen(b, p) ?? null)); }
  beobachten(pfad, cb) { this.hoerer.push([pfad, cb]); cb(this.holen(this.baum(), pfad) ?? null); }
  beiVerbindung(cb) { cb(true); }
  async setzen(pfad, wert) { const b = this.baum(); this.setzenIn(b, pfad, wert); this.sichern(b); }
  async loeschen(pfad) { return this.setzen(pfad, null); }
  async anhaengen(pfad, wert) { const k = Date.now().toString(36) + zufall(6); await this.setzen(`${pfad}/${k}`, wert); return k; }
  async plus(pfad, n) { const b = this.baum(); const alt = Number(this.holen(b, pfad)) || 0; this.setzenIn(b, pfad, Math.max(0, alt + n)); this.sichern(b); }
  zeit() { return Date.now(); }
}

class Firebase {
  constructor(code) { this.code = code; this.verbunden = false; }
  async start() {
    const [a, d] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-database.js")]);
    const app = a.initializeApp(KONFIG, "jga");
    this.d = d;
    this.db = d.getDatabase(app);
    this.wurzel = d.ref(this.db, `raeume/${this.code}/jga`);
    // Ein still totes Netz faellt dem SDK spaet auf - bei Rueckkehr in die Seite oder wenn das Handy "online" meldet anstossen
    const anstossen = () => { if (!this.verbunden && !document.hidden) { d.goOffline(this.db); d.goOnline(this.db); } };
    window.addEventListener("online", anstossen);
    document.addEventListener("visibilitychange", anstossen);
    setInterval(anstossen, 15000);
    return this;
  }
  r(pfad) { return pfad ? this.d.child(this.wurzel, pfad) : this.wurzel; }
  beobachten(pfad, cb) { this.d.onValue(this.r(pfad), (s) => cb(s.val()), (e) => console.warn("Lesen gesperrt:", pfad, e && e.code)); }
  beiVerbindung(cb) {
    this.d.onValue(this.d.ref(this.db, ".info/connected"), (s) => { this.verbunden = !!s.val(); cb(this.verbunden); });
  }
  setzen(pfad, wert) { return this.d.set(this.r(pfad), wert ?? null); }
  loeschen(pfad) { return this.d.remove(this.r(pfad)); }
  async anhaengen(pfad, wert) { const ref = this.d.push(this.r(pfad)); this.d.set(ref, wert); return ref.key; }
  plus(pfad, n) { return this.d.runTransaction(this.r(pfad), (alt) => Math.max(0, (Number(alt) || 0) + n)); }
  zeit() { return Date.now(); }
}

export async function verbinden(code) {
  const s = nurLokal() ? new Lokal(code) : new Firebase(code);
  await s.start();
  s.lokal = s instanceof Lokal;
  return s;
}
