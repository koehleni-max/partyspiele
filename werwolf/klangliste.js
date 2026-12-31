// Verzeichnis aller Klänge, ohne DOM und ohne Töne: Fernseher, Handy und node lesen dieselbe Datei.
// WW.KLANGLISTE = [{ id, name, kurz, gruppe, geschichte: null|"klasse65a"…, art: "effekt"|"stimmung", laut, duck?, heikel?, streu? }]
//   laut = Grundlautstärke, duck = so weit tritt das Dauergeräusch zurück, heikel = verrät nachts eine Rolle, streu = streut klang.js nachts zufällig ein (Lautstärke)
(function () {
  "use strict";
  const WW = window.WW = window.WW || {}, L = [];
  const eff = (gruppe, geschichte, l) => l.forEach(([id, name, kurz, laut, duck, x]) => L.push(Object.assign({ id: geschichte ? geschichte + "-" + id : id, name, kurz, gruppe, geschichte: geschichte || null, art: "effekt", laut, duck: duck || 0 }, x)));
  const H = { heikel: true }, S = (streu) => ({ streu });

  eff("Wölfe", null, [
    ["wolf", "Wolfsgeheul", "Ein Rudel heult in der Ferne", 1, .45],
    ["wolf-nah", "Wolf ganz nah", "Knurren direkt vor der Tür", 1, .7],
    ["schritte-tier", "Schritte, kein Mensch", "Schwer, vier Beine, Krallen", .95, .55, S(.2)],
    ["atem", "Schwerer Atem", "Etwas Großes atmet hinter dir", .9, .6],
    ["angriff", "Überfall der Wölfe", "Anlauf, Fauchen, Einschlag", 1.05, .85],
    ["heulen-fern", "Fernes Heulen", "Ein einzelner Wolf, weit weg", .86, .2, S(.5)],
    ["schrei", "Schrei", "Ein Schrei zerreißt die Nacht", .92, .75],
    ["schritte", "Schritte", "Jemand schleicht durchs Dorf", .86, .3],
    ["tuer", "Knarrende Tür", "Eine alte Holztür geht auf", .86, .3]]);
  eff("Nacht und Wetter", null, [
    ["knacken", "Äste knacken", "Da war doch was", .88, .3, S(.45)],
    ["eule", "Eule", "Ein Käuzchen ruft", .8, 0, S(.45)],
    ["wind-boee", "Windböe", "Wind fährt durch die Gassen", .88, 0, S(.4)],
    ["donner", "Donner", "Donnerschlag mit Blitz", 1, .7],
    ["kraehe", "Krähen", "Krähen über den Dächern", .82]]);
  eff("Dorf", null, [
    ["hahn", "Hahnenschrei", "Der Morgen graut", .8, .3],
    ["glocke", "Kirchenglocke", "Ein einzelner Glockenschlag", .95, .5],
    ["glocken-toten", "Totenglocke", "Es gibt einen Toten im Dorf", 1, .65],
    ["menge", "Aufgebrachte Menge", "Das Dorf ist in Aufruhr", .92, .4],
    ["raunen", "Raunen", "Die Leute tuscheln", .8]]);
  eff("Spannung", null, [
    ["herz", "Herzschlag", "Langsam und schwer", .92, .5],
    ["trommel", "Trommelwirbel", "Vor der großen Enthüllung", .95, .6],
    ["schlag", "Paukenschlag", "Der große Moment", 1.05, .75],
    ["bass", "Tiefer Einschlag", "Ein einziger, sehr tiefer Schlag", 1.05, .8],
    ["spannung", "Anspannung", "Es zieht sich zusammen", .95, .6],
    ["schuss", "Schuss", "Der Jäger drückt ab", 1.1, .8, H],
    ["einbruch-nacht", "Die Nacht bricht herein", "Tief und dunkel, alles verstummt", .9, .4],
    ["morgengrauen", "Morgengrauen", "Es wird langsam hell", .88, .3],
    ["wuerfel", "Schicksalswürfel", "Ein dicker Würfel rollt", .95, .5]]);
  eff("Zauber und Karten", null, [
    ["trank", "Hexentrank", "Es blubbert im Kessel", .82, 0, H],
    ["magie", "Magie", "Die Kristallkugel leuchtet", .82, 0, H],
    ["harfe", "Harfe", "Amor schießt seinen Pfeil", .82, 0, H],
    ["karte", "Karte umdrehen", "Eine Karte wird aufgedeckt", .82, 0, H],
    ["siegel", "Wachssiegel", "Ein Siegel bricht", .86, 0, H],
    ["oeffnen", "Buch aufschlagen", "Das Märchen beginnt", .82]]);
  eff("Ende", null, [
    ["erfolg-dorf", "Sieg des Dorfes", "Das Dorf ist gerettet", .95, .85],
    ["erfolg-wolf", "Sieg der Wölfe", "Die Wölfe haben gewonnen", 1, .85]]);

  eff("Klasse 65a", "klasse65a", [
    ["absturz", "Flugzeugabsturz", "Sinkflug, Aufschlag, Radkappe", 1.1, .9],
    ["schulglocke", "Schulglocke", "Große Pause, für immer", .82, .5],
    ["tuscheln", "Tuscheln im Zelt", "Kichern und Flüstern", .82, .2, S(.35)],
    ["zelt", "Zelt zuziehen", "Der Reißverschluss klemmt nicht", .82, .2, S(.3)],
    ["schnarchen", "Schnarchen", "Letzte Reihe, wie immer", .88, .2, S(.35)],
    ["schuss", "Kronkorkenpistole", "Plopp, Sirren, Klonk", 1.05, .8, H]]);
  eff("Baumarkt", "baumarkt", [
    ["durchsage", "Durchsage", "Wichtig, aber unverständlich", .88, .6, S(.25)],
    ["licht", "Licht geht aus", "Reihe für Reihe", 1, .8],
    ["rolltor", "Rolltor", "Rasselt zu. Zu ist zu", 1, .7],
    ["regal", "Regal stürzt um", "Gang sieben, bitte wischen", 1, .8, S(.16)],
    ["bohrer", "Akkuschrauber", "Nur schnell noch eine", .82, .3, S(.2)],
    ["schuss", "Akkuschrauber mit 18 Volt", "Zack, sitzt", 1.05, .8, H]]);
  eff("Raumstation", "raumstation", [
    ["alarm", "Müder Alarm", "Er hat auch keine Lust mehr", .86, .5],
    ["schleuse", "Luftschleuse", "Zischt, klemmt, schließt", .9, .5, S(.3)],
    ["rumms", "Rumms von draußen", "Etwas trifft die Außenwand", 1.05, .8, S(.25)],
    ["computer", "Bordcomputer", "Er ist beleidigt", .8, .2, S(.4)],
    ["funk", "Funkspruch", "Rauschen und Gebrabbel", .86, .4, S(.35)],
    ["schuss", "Pümpelkanone", "Hustet erst, dann Flupp", 1.05, .8, H]]);
  eff("Campingplatz", "campingplatz", [
    ["hering", "Hering einschlagen", "Und der Daumen", .92, .3, S(.25)],
    ["dose", "Dose auf", "Zisch", .86, .2, S(.35)],
    ["grill", "Grill", "Es zischt auf dem Rost", .86, .2],
    ["pfeife", "Pfeife des Platzwarts", "Ab 22 Uhr ist Ruhe", .8, .5],
    ["zwerg", "Gartenzwerg", "Der stand eben noch woanders", .88, .3, S(.4)],
    ["schuss", "Zwille mit Hering", "Gespannt, gezielt, gezeltet", 1.05, .8, H]]);
  eff("Seniorenheim", "seniorenheim", [
    ["bingo", "Bingotrommel", "Die Kugeln rollen", .88, .4],
    ["rollator", "Rollator", "Quietscht den Flur entlang", .88, .2, S(.4)],
    ["klingel", "Schwesternruf", "Es kommt keiner", .8, .3, S(.3)],
    ["gebiss", "Gebiss", "Klappert allein im Glas", .86, .2, S(.4)],
    ["treppenlift", "Treppenlift", "Er kommt. Langsam", .88, .3, S(.25)],
    ["schuss", "Gebiss-Schleuder", "Spannt, trifft, kaut weiter", 1.1, .8, H]]);
  eff("Kreuzfahrt", "kreuzfahrt", [
    ["horn", "Nebelhorn", "Viel zu groß für dieses Schiff", 1.05, .8, S(.14)],
    ["moewen", "Möwen", "Sie wollen das Brötchen", .8, .2],
    ["platsch", "Mann über Bord", "Platsch", 1, .6, S(.18)],
    ["glocke", "Schiffsglocke", "Zwei Schläge", .86, .4, S(.3)],
    ["knarzen", "Der Rumpf ächzt", "Das ist normal. Angeblich", .9, .3, S(.45)],
    ["schuss", "Fischstäbchen-Harpune", "Leinen los", 1.1, .8, H]]);
  eff("Wellnesshotel", "wellness", [
    ["gong", "Entspannungsgong", "Bitte jetzt entspannen", .9, .6, S(.25)],
    ["aufguss", "Aufguss", "Es zischt auf den Steinen", .88, .4, S(.3)],
    ["kegel", "Alle Neune", "Der Kegelverein ist wach", 1, .6, S(.18)],
    ["blubbern", "Whirlpool", "Da sitzt noch wer drin", .86, .2, S(.35)],
    ["schlappen", "Badelatschen", "Sie kommen näher", .88, .3, S(.4)],
    ["schuss", "Kegelkugel", "Rollt an und räumt ab", 1.1, .8, H]]);
  eff("Silvesterparty", "silvester", [
    ["rakete", "Rakete", "Hoch und bumm", 1.05, .7, S(.3)],
    ["korken", "Sektkorken", "Plopp", .88, .3, S(.25)],
    ["zeitsprung", "Zeitsprung", "Der Countdown springt zurück", 1, .9],
    ["countdown", "Countdown", "Der letzte Schlag fehlt", 1, .85],
    ["blei", "Bleigießen", "Es zischt im Wasser", .86, .3],
    ["glaeser", "Anstoßen", "Zum Wohl", .82, .2, S(.3)],
    ["schuss", "Raclette-Schleuder", "Viel zu viel Wumms", 1.1, .8, H]]);

  const st = (id, name, kurz, laut, geschichte, x) => L.push(Object.assign({ id, name, kurz, gruppe: "Dauergeräusche", geschichte: geschichte || null, art: "stimmung", laut }, x));
  st("nacht", "Nacht", "Grillen, Wind, weiter Wald", 1);
  st("tag", "Tag", "Vögel und Dorfleben", .85);
  st("gewitter", "Gewitter", "Regen und fernes Grollen", 1);
  st("feuer", "Lagerfeuer", "Knisternde Glut", .9);
  st("spannung", "Spannung", "Dunkler, ruhiger Klangteppich", .85, null, { vorn: true });
  st("beratung", "Beratung", "Ruhig, das Dorf berät sich", .8, null, { vorn: true });
  st("abstimmung", "Abstimmung", "Gleich wird entschieden", .95, null, { vorn: true });
  // tag: diese Stimmung läuft auch tagsüber (wo Vögel und Kirchenglocke nicht passen)
  st("klasse65a-stimmung", "Zeltlager", "Schwarzwald, Zeltplanen flattern", 1, "klasse65a");
  st("baumarkt-stimmung", "Leerer Baumarkt", "Neonröhren und Lüftung", 1, "baumarkt", { tag: true });
  st("raumstation-stimmung", "An Bord", "Brummen, Lüfter, Piepsen", 1, "raumstation", { tag: true });
  st("campingplatz-stimmung", "Campingplatz", "Grillen, Feuer, ferner Schlager", 1, "campingplatz");
  st("seniorenheim-stimmung", "Langer Flur", "Standuhr und Heizung", 1, "seniorenheim", { tag: true });
  st("kreuzfahrt-stimmung", "Auf See", "Wellen, Diesel, Holz", 1, "kreuzfahrt", { tag: true });
  st("wellness-stimmung", "Ruheraum", "Viel zu ruhige Klangschalen", 1, "wellness", { tag: true });
  st("silvester-stimmung", "Party nebenan", "Bässe durch die Wand", 1, "silvester", { tag: true });

  WW.KLANGLISTE = L;
})();
