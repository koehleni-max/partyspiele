/* Ablage der Spielleiter-Seite: Neuladen ohne Netz zeigt weiter das Pult statt der Fehlerseite. Der Spielstand liegt ohnehin im Handy.
   Erst das Netz mit kurzer Frist (immer frisch nachgefragt, darum nie ein alter Stand, wenn Netz da ist), sonst die Ablage.
   Gilt nur für diesen Ordner. Der Funk zur Datenbank geht unberührt vorbei. */
"use strict";
const ABLAGE = "ww-pult-3", FRIST = 3500;
const SEITE = ["./", "leitung.css", "uebergabe.css", "schrift.css", "rollen_alle.js", "leit_kern.js", "funk.js", "uebergabe.js", "namen.js", "erzaehlen.js", "erzaehlen.css", "pult.js"];
// Geschichten: Fehlt eine Datei, läuft das klassische Spiel trotzdem, darum einzeln und ohne Zwang
const DAZU = ["geschichte.js", "klangliste.js", "geschichten/bilder.js"].concat("klasse65a baumarkt raumstation campingplatz seniorenheim kreuzfahrt wellness silvester".split(" ").map((x) => "geschichten/" + x + ".js"));
const holen = (r) => fetch(r, { cache: "no-cache" });

self.addEventListener("install", (e) => e.waitUntil((async () => {
  const c = await caches.open(ABLAGE); await c.addAll(SEITE.map((x) => new Request(x, { cache: "no-cache" })));
  await Promise.all(DAZU.map((x) => c.add(new Request(x, { cache: "no-cache" })).catch(() => {})));
  self.skipWaiting();
  // Karten der Geschichten lädt das Pult erst, wenn eine gewählt ist (erzaehlen.js, laden), sie landen dann ebenfalls hier.
  // Bilder und Schriften hinterher und einzeln: Fehlt eines, bleibt das Pult trotzdem benutzbar
  const l = await holen("gemeinsam.json").then((a) => a.json()).catch(() => ({}));
  await Promise.all(Object.keys(l).filter((x) => /^(bild|schrift)\//.test(x) && (!x.startsWith("bild/g/") || x.endsWith("/szene-nacht.webp"))).map((x) => c.add(x).catch(() => {})));
})()));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("ww-pult-") && k !== ABLAGE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), hier = new URL("./", self.location).pathname;
  if (e.request.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(hier)) return;
  const pfad = u.pathname.slice(hier.length), schluessel = pfad === "" || pfad === "index.html" ? hier : u.pathname;
  e.respondWith((async () => {
    const c = await caches.open(ABLAGE), da = await c.match(schluessel), fest = /^(bild|schrift)\//.test(pfad);
    const netz = holen(e.request.mode === "navigate" ? u.origin + schluessel : e.request);
    e.waitUntil(netz.then((a) => (a.ok ? c.put(schluessel, a.clone()) : null)).catch(() => {}));
    if (!da) return netz;
    if (fest) return da;                                                          // Bilder sofort, im Hintergrund erneuert
    const frist = new Promise((r) => setTimeout(r, FRIST, null));
    const a = await Promise.race([netz.catch(() => null), frist]);
    return a && a.ok ? a : da;
  })());
});
