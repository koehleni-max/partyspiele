// Inhalte der JGA-Spieltag-Seite (Nico 18.12.2026). {B} wird durch den Namen des Braeutigams ersetzt
// (Vorgabe "Marven" - mit V und E, Nico 18.12.2026; beim Anlegen aenderbar).
// HARTE REGEL (Nico): nichts mit anderen Frauen, Flirten oder Tanzen mit Fremden - "sonst wird er nicht heiraten".
// test_jga_spieltag.py prueft das bei jedem Lauf.

// Braeutigam-Bingo: jede Team-Karte zieht 24 davon (eigene Reihenfolge je Team), Mitte ist frei.
export const BINGO = [
  "{B} sagt „nur noch eins“",
  "{B} ruft oder schreibt seiner Verlobten",
  "{B} verliert eine Runde Billard",
  "{B} trifft beim Dart die Mitte",
  "{B} wirft einen Dartpfeil komplett daneben",
  "{B} singt laut mit",
  "{B} schläft in Bus oder Zug ein",
  "{B} bestellt etwas, das er nicht aussprechen kann",
  "{B} redet über die Hochzeitsfeier",
  "{B} sagt „Arrr“ wie ein Pirat",
  "{B} sucht sein Handy, obwohl er es in der Hand hat",
  "{B} hält eine kleine Rede",
  "{B} gibt eine Runde aus",
  "{B} isst etwas vom Weihnachtsmarkt",
  "{B} verbrennt sich am Glühwein",
  "{B} lacht so, dass er nicht mehr kann",
  "{B} verwechselt einen Namen",
  "{B} sagt „ich bin noch völlig nüchtern“",
  "{B} umarmt die ganze Gruppe",
  "{B} findet im Escape Room ein Rätsel allein",
  "{B} gibt im Escape Room einem anderen die Schuld",
  "{B} schaut auf die Uhr und fragt, wann der Zug fährt",
  "{B} macht ein Selfie mit der Gruppe",
  "{B} erzählt eine alte Geschichte von früher",
  "{B} zeigt Fotos von der Hochzeitsplanung",
  "{B} versenkt die schwarze Kugel zu früh",
  "{B} trinkt ein Wasser zwischendurch",
  "{B} vergisst, wo er sein Glas hingestellt hat",
  "{B} sagt „das ist der beste Tag“",
  "{B} macht nach einem Sieg eine Siegerpose",
];

// Team-Duell: Aufgaben mit Punkten. Ein Team meldet "geschafft" (am besten mit Foto), jemand anderes bestaetigt.
export const AUFGABEN = [
  { t: "Gruppenfoto mit Glühweintassen auf dem Weihnachtsmarkt", p: 2 },
  { t: "Foto von etwas mit Totenkopf oder Piratenflagge", p: 2 },
  { t: "{B} spricht einen Piraten-Schwur auf seine Ehe (Video oder Foto)", p: 3 },
  { t: "Findet einen Gegenstand, der wie ein Schatz aussieht, und präsentiert ihn", p: 2 },
  { t: "Lasst euch von jemandem ein Gruppenfoto machen", p: 1 },
  { t: "Billard: ein Stoß mit der falschen Hand – und trotzdem versenkt", p: 3 },
  { t: "Dart: drei Pfeile in dasselbe Feld", p: 4 },
  { t: "Dart: zusammen genau 50 Punkte mit drei Pfeilen", p: 3 },
  { t: "Kicker: ein Tor mit dem Torwart", p: 2 },
  { t: "Erfindet einen Spitznamen für {B}, den die andere Gruppe gut findet", p: 2 },
  { t: "Ratet im Zug die Ankunftszeit auf die Minute genau", p: 2 },
  { t: "Baut aus Bierdeckeln einen Turm mit mindestens fünf Stockwerken", p: 3 },
  { t: "Bringt {B} dazu, „Ahoi“ zu rufen, ohne dass er merkt, warum", p: 2 },
  { t: "Ein Foto, auf dem alle genau gleich gucken", p: 1 },
  { t: "Singt gemeinsam die erste Strophe eines Seemannslieds", p: 3 },
  { t: "Findet heraus, was {B} als Kind werden wollte", p: 1 },
  { t: "Erzählt in 30 Sekunden, wie {B} seine Verlobte kennengelernt hat", p: 2 },
  { t: "Ein Foto mit dem Rathaus oder der Kunstuhr in Heilbronn im Hintergrund", p: 2 },
  { t: "Einer aus dem Team trinkt eine ganze Runde lang nur Wasser", p: 2 },
  { t: "Schreibt {B} einen Ehe-Tipp auf einen Bierdeckel", p: 2 },
  { t: "Stellt den Escape Room in drei Fotos nach (ohne Rätsel zu verraten)", p: 3 },
  { t: "Holt euch von {B} ein Autogramm auf einer Serviette", p: 1 },
];

// Escape-Room-Quiz. Raum laut Anbieter (exodus-hn.de, abgerufen 18.12.2026): "Kapitän Flynn und der Schatz der Poseidon" -
// ihr seid die Crew von Kapitaen Flynn und findet das verschollene Schiff des alten Siegfried mit dem Schatz der Poseidon.
// Keine Raetselloesungen. Arten: "wahl" (eine richtige Antwort, 1 Punkt), "person" (Abstimmung ueber Mitspieler),
// "zahl" (Schaetzfrage ueber den Tag, Antwort wird erst nach dem Spiel eingetragen; naechste Schaetzung gewinnt 1 Punkt).
export const QUIZ = [
  { a: "wahl", f: "Wessen Crew wart ihr im Escape Room?", o: ["Kapitän Flynn", "Kapitän Hook", "Käpt'n Blaubär", "Jack Sparrow"], r: 0 },
  { a: "wahl", f: "Welchen Schatz wolltet ihr holen?", o: ["Den Schatz der Poseidon", "Das Gold von Atlantis", "Den Silbersee", "Die Truhe des Klabautermanns"], r: 0 },
  { a: "wahl", f: "Wessen verschollenes Schiff habt ihr gesucht?", o: ["Das des alten Siegfried", "Das von Störtebeker", "Das von Barbarossa", "Das von Kolumbus"], r: 0 },
  { a: "wahl", f: "Poseidon ist der Meeresgott welcher Sagenwelt?", o: ["Griechisch", "Nordisch", "Ägyptisch", "Römisch"], r: 0 },
  { a: "wahl", f: "Welche Seite ist in Fahrtrichtung links?", o: ["Backbord", "Steuerbord", "Achtern", "Bug"], r: 0 },
  { a: "wahl", f: "Wie heißt die Piratenflagge mit Totenkopf?", o: ["Jolly Roger", "Union Jack", "Blauer Peter", "Black Betty"], r: 0 },
  { a: "wahl", f: "Wo hält der Ausguck auf einem Segelschiff Wache?", o: ["Im Krähennest", "In der Kombüse", "Im Laderaum", "Am Anker"], r: 0 },
  { a: "wahl", f: "Was ist der Klabautermann?", o: ["Ein Schiffskobold", "Ein Kanonenkaliber", "Ein Knoten", "Ein Rumcocktail"], r: 0 },
  { a: "wahl", f: "In welcher Stadt wurde Klaus Störtebeker hingerichtet?", o: ["Hamburg", "Bremen", "Kiel", "Lübeck"], r: 0 },
  { a: "wahl", f: "Was ist auf einem Schiff die Kombüse?", o: ["Die Küche", "Das Gefängnis", "Die Kapitänskajüte", "Der Mast"], r: 0 },
  { a: "person", f: "Wer hat im Escape Room das erste Rätsel geknackt?" },
  { a: "person", f: "Wer wäre als Erster über Bord gegangen?" },
  { a: "person", f: "Wer hätte den Schatz heimlich für sich behalten?" },
  { a: "person", f: "Wer war der beste Kapitän der Crew?" },
  { a: "person", f: "Wer hat am meisten „Arrr“ gesagt?" },
  { a: "person", f: "Wer bekommt heute den Titel „Schiffsjunge des Tages“?" },
  { a: "zahl", f: "Wie viele Minuten waren am Ende im Escape Room noch übrig? (0 = nicht geschafft)" },
  { a: "zahl", f: "Wie viele Hinweise habt ihr im Escape Room gebraucht?" },
];

// Tagesplan Samstag 19.12.2026 - aus alltag/jga/angebote.json ("Unser Plan", Stand 16.12., Nicos Entscheidungen in
// alltag/jga/plan_samstag_entscheidungen.md). Auf der Seite frei aenderbar.
export const PLAN = [
  { z: "11:34", t: "Bus 835 ab Ortsmitte bis Oberschefflenz Bahnhof (an 11:45)" },
  { z: "11:51", t: "RE20 ab Oberschefflenz bis Neckarelz (an 12:09)" },
  { z: "12:29", t: "RE10a ab Neckarelz bis Heilbronn Hbf (an 12:50), dann 12:56 Bus 10 bis Rathaus (an 12:59) – zu Fuß ca. 15 Min." },
  { z: "13:30", t: "Escape Room Exodus, Kaiserstraße 9: „Kapitän Flynn und der Schatz der Poseidon“ – höchstens 5 Min. vorher da sein" },
  { z: "ca. 15:00", t: "Käthchen-Weihnachtsmarkt am Marktplatz – Glühwein, Essen, danach eine Bar" },
  { z: "17:21", t: "S41 ab Heilbronn Rathaus Richtung Mosbach, an Mosbach Bahnhof 18:16 – 7 Min. zu Fuß" },
  { z: "18:23", t: "Bistro Kandelschuss, Oberer Mühlenweg 3, Mosbach: Billard, Dart, Kicker" },
  { z: "bis 22:18", t: "Ruftaxi 8937 bestellen (mind. 1 Std. vorher)" },
  { z: "ca. 23:08", t: "Los zum Bahnhof Mosbach (7 Min. zu Fuß)" },
  { z: "23:20", t: "Ruftaxi 8937 ab Mosbach Bahnhof Käfertürle, an Ortsmitte 23:40 – danach nur noch Taxi" },
];

// Rueckfahrt (Quelle wie oben; Ruftaxi-Nummer und Taxipreis aus alltag/jga/angebote.json, Eintrag Heimweg).
export const HEIMWEG = {
  treffpunkt: "Bahnhof Mosbach, Haltestelle Käfertürle",
  ruftaxiTel: "+496211077077",
  ruftaxiTelText: "0621 1077077",
  bestellenBis: "22:18",
  abfahrt: "23:20",
  ankunft: "23:40",
  taxi: "Danach nur Taxi: Mosbach – zuhause ca. 27–30 €.",
  bahnVon: "Mosbach (Baden)",
  bahnNach: "Billigheim",
};
