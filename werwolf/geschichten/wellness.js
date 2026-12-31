(window.WW = window.WW || {}).GESCHICHTEN = WW.GESCHICHTEN || []; WW.GESCHICHTEN.push({
  id: "wellness", nr: 7, titel: "Alle Neune im Bademantel", unter: "Der Kegelverein wollte kegeln. Gebucht wurde Entgiftung.",
  farbe: "#5fa08a", gruppe: "der Kegelverein", gruppe3: "dem Kegelverein", leiter: "Hoteldirektor", ort: "im Wellnesshotel",
  personen: { p1: "liegt seit Dienstag im Schlamm", p2: "hat in der Sauna nach Bier gefragt" },
  wuerfel: {
    prospekt: ["Im Prospekt stand: große Bahnen. Gemeint war das Schwimmbad", "Im Prospekt stand: Hier fallen Sie um. Gemeint war die Sauna", "Im Prospekt stand: heiße Kugeln. Gemeint waren Steine auf dem Rücken", "Im Prospekt stand: Räumen Sie mal ab. Gemeint war die Seele", "Im Prospekt stand: alles im Holz. Gemeint waren die Liegen", "Im Prospekt stand gar nichts, er war sehr ruhig gestaltet"],
    ruhe: ["Sogar die Klospülung flüstert", "Der Feueralarm ist eine Klangschale", "Das Mineralwasser kommt ohne Kohlensäure, die war zu laut", "Wer niest, muss sich schriftlich entschuldigen", "Applaus gibt es hier nur mit den Augenlidern", "Die Fahrstuhlmusik wurde verklagt", "Der Hund vom Nachbarn hat hier ein Schweigegelübde abgelegt"],
    essen: ["eine Erbse im Dialog mit einer zweiten Erbse", "warmes Wasser an kaltem Wasser", "ein Salatblatt mit Lebenslauf", "den Duft von Schnitzel, zum Einatmen", "Gurkenschaum, davon aber nur die Hälfte", "einen Löffel. Nur den Löffel", "eine Suppe, die man sich vorstellen musste"],
    schlamm: ["der Schlamm inzwischen Beton ist", "der Therapeut Urlaub hat", "der Wecker auch im Schlamm liegt", "sich keiner traut, als Erster zu graben", "der Behandlungszettel mit eingepackt wurde", "es im Preis mit drin war", "das Hotel ein anderes Wort für vergessen hat, nämlich Tiefenentspannung"],
    strafe: ["drei Stunden lang angelächelt", "barfuß über Kräuter geführt", "in Algen gewickelt und dort vergessen", "mit Rosenblättern beworfen, einzeln und mit Nachdruck", "zu einem Gespräch mit einem Baum geschickt", "an die frische Luft gestellt, mit Urkunde"],
    zahl: ["elf", "vierzehn", "siebzehn", "neunzehn", "dreiundzwanzig", "sechsunddreißig"]
  },
  intro: [
    { text: "Der Kegelverein macht seinen Jahresausflug. Wir wollten kegeln. Gelandet sind wir in einem Wellnesshotel. {prospekt}.", klang: "wellness-gong", stimmung: "wellness-stimmung", bild: "tag", wirkung: null },
    { text: "Umbuchen ging nicht. Dafür hätte man reden müssen. Und im ganzen Haus gilt: Ruhe. {ruhe}.", klang: "wellness-schlappen", stimmung: null, bild: "tag", wirkung: null },
    { text: "{p1} liegt seit Dienstag in der Schlammpackung. Und zwar, weil {schlamm}. {p2} hat in der Sauna nach Bier gefragt. Zur Strafe wurde {p2} {strafe}.", klang: "wellness-aufguss", stimmung: null, bild: "tag", wirkung: null },
    { text: "Zum Abendessen gab es {essen}. Dreimal in der Stunde sagt jemand, wie gut ihm das tut. Dabei weint er.", klang: "wellness-blubbern", stimmung: null, bild: "tag", wirkung: null },
    { text: "Was keiner weiß: Dieses Haus ist bei Wölfen sehr beliebt. Wegen der Haarentfernung. Ein Wolf geht um neun hinein und kommt um elf als Buchhalter wieder heraus.", klang: "heulen-fern", stimmung: null, bild: "nacht", wirkung: "dunkel" },
    { text: "Und im Bademantel sehen sowieso alle gleich aus. Unser Verein hat neun Bademäntel bekommen. Heute Mittag habe ich nachgezählt. Es sind {zahl}.", klang: "bass", stimmung: null, bild: "nacht", wirkung: "beben" },
    { text: "Ein paar vom Verein sind auch schon weg. Im Ruheraum liegen nur noch ihre Gurkenscheiben, immer paarweise. Ich habe nachgefragt. Man sagt, sie sind jetzt ganz bei sich.", klang: "raunen", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Ich leite dieses Hotel, und ich sage: Erst mal schlafen. Bitte bewusst schlafen. Einfach so schlafen kann man auch zu Hause.", klang: "wellness-gong", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Das Licht wird gedimmt. Irgendwo tropft es, und zwar sehr teuer. Und dann hört man Schritte auf den Fliesen. Das sind keine Badelatschen. Und es riecht nach nassem Hund.", klang: "schritte-tier", stimmung: null, bild: "nacht", wirkung: "dunkel" }
  ],
  rollen: {
    wolf: { name: "Gewachster Wolf", ein: "ein gewachster Wolf", mehrzahl: "Gewachste Wölfe", kurz: "Holt nachts einen. Frisch enthaart bis Mitternacht.", ruf: "Gewachste Wölfe, unsere Werwölfe, wacht auf und öffnet die Augen. Das Fell ist wieder da, der Hunger auch. Zeigt stumm, wen ihr heute Nacht holt.", zu: "Gewachste Wölfe, unsere Werwölfe, zurück in die Bademäntel, Augen zu und schlaft ein.", tat: "Die Wölfe nehmen die Anwendung Rücken, Nacken, Schulter. In dieser Reihenfolge." },
    dorf: { name: "Kegelbruder", ein: "ein Kegelbruder", mehrzahl: "Kegelbrüder", kurz: "Sucht seit Freitag die Bahn. Hat die Kugel dabei.", ruf: null, zu: null, tat: "Der Kegelbruder ruft \"Gut Holz\". Das Hotel ruft den Sicherheitsdienst." },
    dorf2: { name: "Schlammpackung", ein: "eine Schlammpackung", mehrzahl: "Schlammpackungen", kurz: "Wurde vergessen. Will aber keine Umstände machen.", ruf: null, zu: null, tat: "In der Wanne macht es blubb. Es geht ihr den Umständen entsprechend." },
    dorf3: { name: "Saunakönig", ein: "ein Saunakönig", mehrzahl: "Saunakönige", kurz: "Oberste Bank, 95 Grad. Geht nie als Erster raus.", ruf: null, zu: null, tat: "Der Saunakönig sagt, es zieht. Seine Augenbrauen sind schon vorgegangen." },
    seherin: { name: "Fußleserin", ein: "eine Fußleserin", mehrzahl: "Fußleserinnen", kurz: "Sieht jede Nacht eine fremde Karte. Liest sie am Fuß.", ruf: "Fußleserin, unsere Seherin, wach auf und öffne die Augen. Irgendwo schaut ein Fuß unter der Decke heraus. Wessen Karte willst du sehen?", zu: "Fußleserin, unsere Seherin, Hände waschen, Augen zu und schlaf ein.", tat: "Sie sieht in den großen Zeh und weiß Dinge, die der Zeh selbst nicht wusste." },
    hexe: { name: "Entgiftungsfrau", ein: "eine Entgiftungsfrau", mehrzahl: "Entgiftungsfrauen", kurz: "Ein Aufguss, der rettet. Ein Smoothie, der nicht rettet.", ruf: "Entgiftungsfrau, unsere Hexe, wach auf und öffne die Augen. Der Aufguss dampft, der Smoothie lebt. Du hast die Wahl.", zu: "Entgiftungsfrau, unsere Hexe, Mixer aus, Augen zu und schlaf ein.", tat: "Die Entgiftungsfrau drückt auf den Mixer. Etwas im Mixer war dagegen.", heil: { name: "Eukalyptus-Aufguss" }, gift: { name: "Grüner Smoothie" } },
    jaeger: { name: "Kegel-Scharfschütze", ein: "ein Kegel-Scharfschütze", mehrzahl: "Kegel-Scharfschützen", kurz: "Nimmt im Tod einen mit. Mit sieben Kilo Kegelkugel.", ruf: "Kegel-Scharfschütze, unser Jäger, wach auf und öffne kurz die Augen. Die Kugel bleibt noch auf dem Nachttisch.", zu: "Kegel-Scharfschütze, unser Jäger, schließ die Augen und schlaf ein.", tat: "Die Kugel rollt durch die Lobby, zweimal über Bande, und räumt den Wolf ab. Alle Neune, dabei war er allein." },
    amor: { name: "Rezeptionistin", ein: "eine Rezeptionistin", mehrzahl: "Rezeptionistinnen", kurz: "Verkuppelt in der ersten Nacht zwei Leute. Doppeltermin.", ruf: "Rezeptionistin, unser Amor, wach auf und öffne die Augen. Es ist nur noch ein Doppeltermin frei. Welche zwei sollen sich verlieben?", zu: "Rezeptionistin, unser Amor, Glocke weg, Augen zu und schlaf ein.", tat: "Zwei Leute, eine Partnerbehandlung, ein Fußbad. Wer da nicht liebt, hat keine Füße." },
    blinzel: { name: "Gurkenschummlerin", ein: "eine Gurkenschummlerin", mehrzahl: "Gurkenschummlerinnen", kurz: "Darf blinzeln, wenn die Wölfe wach sind. Unter der Gurke.", ruf: "Gurkenschummlerin, unser Blinzelmädchen, wach auf und zeig dich mir kurz.", zu: "Gurkenschummlerin, unser Blinzelmädchen, Gurken wieder drauf und Augen zu.", tat: "Die linke Gurke hebt sich. Die rechte wurde schon gegessen." },
    dieb: { name: "Bademanteldieb", ein: "ein Bademanteldieb", mehrzahl: "Bademanteldiebe", kurz: "Tauscht in der ersten Nacht die Karte. Samt Bademantel.", ruf: "Bademanteldieb, unser Dieb, wach auf und öffne die Augen. Sieh dir die zwei Karten in der Mitte an. Eine passt noch in die Tasche.", zu: "Bademanteldieb, unser Dieb, Gürtel zu, Augen zu und schlaf ein.", tat: "Er nimmt den falschen Bademantel und mit ihm Zimmer, Schlappen und Lebenslauf." },
    hauptmann: { name: "Vereinsvorsitz", ein: "der Vereinsvorsitz", mehrzahl: "Vereinsvorsitzende", kurz: "Die Stimme zählt doppelt. Die Rede dauert dreifach.", ruf: "Vereinsvorsitz, unser Hauptmann, deine Stimme zählt doppelt.", zu: "Vereinsvorsitz, unser Hauptmann, die Rede war lang genug. Augen zu.", tat: "Der Vereinsvorsitz begrüßt alle Anwesenden einzeln. Danach sind es weniger." },
    beschuetzer: { name: "Bademeister", ein: "ein Bademeister", mehrzahl: "Bademeister", kurz: "Bewacht jede Nacht eine Tür. Vom Beckenrand aus.", ruf: "Bademeister, unser Beschützer, wach auf und öffne die Augen. Der hohe Stuhl passt nur vor eine einzige Tür. Wen bewachst du heute Nacht?", zu: "Bademeister, unser Beschützer, Pfeife raus, Augen zu und schlaf ein.", tat: "Ein Pfiff, und der Wolf geht im Schritttempo zurück. Rennen ist hier verboten." }
  },
  saetze: {
    nacht: [
      "Es wird Nacht. Wir atmen ein. Wir atmen aus. Wer kann, macht das bis morgen so weiter.",
      "Das Hotel dimmt das Licht auf Mondstein. Das ist wie dunkel, kostet aber mehr.",
      "Der Gong sagt Gute Nacht. Der Whirlpool blubbert noch. Es ist keiner drin.",
      "Wir lassen den Tag jetzt los. Manche lassen heute noch mehr los."
    ],
    morgen: [
      "Der Morgen begrüßt uns mit Vogelgezwitscher vom Band. Die echten Vögel sind weg. Warum wohl.",
      "Guten Morgen! Wir recken uns, wir strecken uns, wir zählen durch.",
      "Der Gong weckt uns sanft. Dann noch einmal. Dann mit einer Kegelkugel.",
      "Der Frühstücksraum ist geöffnet. Es gibt heute die zweite Erbse."
    ],
    keine_toten: [
      "Alle am Leben, alle ausgeruht. Das Hotel nimmt das als Werbung.",
      "Heute Nacht ist niemand gestorben. Die Wirkung hat also doch eingesetzt.",
      "Alle Bademäntel sind bewohnt. Wir danken unserem inneren Gleichgewicht.",
      "Keiner tot. Nur eine Zimmerpflanze ist gegangen, aber aus freien Stücken."
    ],
    tod: [
      "{name} hatte die Tiefenmassage gebucht. Es war wirklich sehr tief.",
      "{name} hat das Hecheln in der Sauna für eine Atemübung gehalten und mitgemacht.",
      "Von {name} liegen im Ruheraum nur noch zwei Gurkenscheiben. Eine ist angebissen. Die Gurke war also auch nicht sicher.",
      "{name} ist jetzt so entspannt, dass wir den Puls nicht mehr finden. Wir finden auch den Arm nicht mehr.",
      "{name} hat im Dampfbad gefragt, wer da so knurrt. Es war nicht der Magen. Noch nicht.",
      "{name} wollte heute Nacht heimlich an die Minibar. Die Minibar war leer. Der Wolf auch.",
      "{name} hat sich fallen lassen, so wie es im Kurs gesagt wurde. Gefangen hat dann der Falsche.",
      "{name} wurde heute Nacht komplett entschlackt. Es ist praktisch nichts mehr übrig.",
      "{name} hat zum Wolf gesagt: Schöner Bademantel. Er hat geantwortet: Danke, und du siehst lecker aus.",
      "{name} hatte sich mit Olivenöl, Rosmarin und Meersalz einreiben lassen. Im Nachhinein war das eine Marinade.",
      "{name} hat losgelassen. Der Wolf nicht.",
      "Das Zimmer von {name} ist wieder frei. Mit Bergblick und einem Fleck, den wir als Kunst verrechnen."
    ],
    gift: [
      "{name} hat den Grünen Smoothie ausgetrunken. Der Grüne Smoothie hat das nicht verziehen.",
      "{name} ist jetzt vollständig entgiftet. Nur das Gift ist noch drin.",
      "{name} hat gefragt, was da drin ist. Die Antwort war so lang wie der Rest des Lebens."
    ],
    schuss: [
      "{name} nimmt drei Schritte Anlauf. Die Kugel rollt über die Yogamatten, durch den Kräutergarten und mitten in {opfer}. Gut Holz.",
      "{name} hat nur eine Kugel und nur ein Ziel. {opfer} fällt um, wackelt noch kurz und bleibt dann liegen, wie der letzte Kegel.",
      "Es rumpelt im Ruhebereich. Eine Beschwerde geht ein, und zwar von {opfer}. Es war die letzte. {name} notiert: einer von neun.",
      "Die Kugel von {name} geht erst in die Rinne, dann in den Whirlpool, kommt wieder heraus und erwischt {opfer} porentief sauber."
    ],
    liebe: [
      "{name} hatte die Partnermassage bis Sonntag gebucht. Allein knetet es sich schlecht. Gebrochenes Herz.",
      "{name} hängt den zweiten Bademantel auf den Haken, setzt sich darunter und atmet nur noch aus.",
      "{name} stirbt an gebrochenem Herzen. Dagegen hatte das Hotel leider nur einen Tee."
    ],
    diskussion: [
      "Einer von uns ist unter dem Bademantel nicht ganz glatt. Wer hat heute Morgen den Abfluss verstopft? Redet!",
      "Wer hat bei der Haarentfernung drei Termine gebraucht? Wir sprechen das jetzt achtsam an. Und dann werden wir laut.",
      "Wir bilden einen Kreis und sagen offen, wem wir nicht trauen. Bitte in Ich-Botschaften. Ich finde, du bist ein Wolf.",
      "Hier stimmt die Zahl der Bademäntel nicht. Wer gehört nicht zum Verein? Redet!"
    ],
    abstimmen: [
      "Wir spüren jetzt alle in uns hinein. Und bei drei zeigen wir gleichzeitig auf die Person, die wir dort gefunden haben.",
      "Jemand muss heute auschecken. Ich zähle bis drei, dann zeigen alle gleichzeitig auf eine Person.",
      "Der Verein stimmt ab, so wie es in der Satzung steht. Bei drei zeigen alle gleichzeitig auf eine Person."
    ],
    urteil: [
      "{name} bekommt noch einen letzten Aufguss. Wir machen die Tür zu und kommen am Donnerstag wieder.",
      "{name} wird an das Ende der Bahn gestellt. Neben acht Kegel. Man sieht fast keinen Unterschied.",
      "{name} kommt in die Schlammpackung. Mit Deckel. Der Schlamm trocknet in zwei Stunden, die Rechnung kommt per Post.",
      "{name} muss auschecken. Aus dem vierten Stock. Der Fahrstuhl war gerade in einer Ruhephase.",
      "{name} geht barfuß über heiße Kohlen, dann nachts durch ein Kinderzimmer. Die Kohlen gingen noch.",
      "{name} wird so lange angelächelt, bis es vorbei ist. Das ist die härteste Strafe, die dieses Haus kennt."
    ],
    unschuldig: [
      "Kein Wolf. Das war einfach natürlicher Haarwuchs, und wir hätten das netter sagen können.",
      "Unschuldig. Wir nehmen das an, ohne es zu bewerten. Nächster Punkt.",
      "Das war ein echtes Vereinsmitglied. Der Beitrag für dieses Jahr war sogar schon bezahlt.",
      "Kein Wolf. Der Verein schweigt eine Minute lang. Das Hotel ist begeistert."
    ],
    schuldig: [
      "Ein Wolf! Deshalb ist der Wachs beim ersten Termin ausgegangen und beim zweiten die Kosmetikerin.",
      "Ein Wolf! Der lag gestern neben mir auf der Liege und hat im Schlaf mit dem Bein gezuckt.",
      "Ein Wolf! Und wir haben uns noch gewundert, warum er nach dem Duschen den Kopf so schüttelt.",
      "Ein Wolf! Jetzt ergibt die Bewertung Sinn: Personal zart, gern wieder."
    ],
    sieg_dorf: [
      "Der Kegelverein hat gewonnen! Alle Wölfe sind abgeräumt. Und jetzt fahren wir irgendwohin, wo es Pommes gibt.",
      "Gewonnen! Der Verein ist entspannt, entgiftet und entwolft. Gut Holz!",
      "Nächstes Jahr buchen wir wieder selbst. Also dasselbe noch mal."
    ],
    sieg_wolf: [
      "Die Wölfe haben gewonnen. Sie bleiben noch eine Woche. Halbpension, die andere Hälfte war der Kegelverein.",
      "Die Wölfe haben gewonnen. Das Fell ist weich, der Bauch ist voll, und endlich herrscht hier wirklich Ruhe.",
      "Die Wölfe haben gewonnen. Alle Neune, und keiner davon steht wieder auf."
    ]
  },
  ereignisse: [
    { titel: "Ruhebereich", text: "Bis zum Abend wird nur geflüstert. Wer laut wird, muss sich flüsternd entschuldigen und einen Schluck nehmen.", dauer: "tag", klang: "wellness-gong" },
    { titel: "Nur Ich-Botschaften", text: "Heute beginnt jeder Vorwurf mit \"Ich fühle, dass\". Wer es vergisst, trinkt.", dauer: "tag", klang: "wellness-blubbern" },
    { titel: "Atempause", text: "Sagt {zufall} heute \"Und ausatmen\", atmen alle hörbar aus. Der Letzte nimmt einen Schluck.", dauer: "tag", klang: "atem" },
    { titel: "Das W-Wort", text: "Niemand sagt bis zum Abend \"Wolf\". Erlaubt ist nur \"Mensch mit Haarthema\". Wer es vergisst, trinkt.", dauer: "tag", klang: "wolf-nah" },
    { titel: "Lächelpflicht", text: "Bis zum Abend muss {zufall} beim Reden durchgehend lächeln. Auch beim Beschuldigen. Gerade dann.", dauer: "tag", klang: "harfe" },
    { titel: "Gut Holz!", text: "Wer als Letzter \"Gut Holz\" ruft, holt für zwei Leute Nachschub. Jetzt!", dauer: "tag", klang: "wellness-kegel" },
    { titel: "Klangschale", text: "{zufall} spricht heute alle Sätze singend, wie eine Meditationsansage. Mindestens die Hälfte jedenfalls.", dauer: "tag", klang: "wellness-gong" },
    { titel: "Schweigekloster", text: "Wer bis zum Morgen ungefragt spricht, muss danach allen etwas zu trinken bringen. Barfuß wäre schön, ist aber freiwillig.", dauer: "nacht", klang: "wellness-schlappen" },
    { titel: "Morgenkreis", text: "Beim Aufwachen sagt jeder reihum ein einziges Wort dazu, wie die Nacht war. Wer lacht, trinkt.", dauer: "nacht", klang: "wellness-aufguss" },
    { titel: "Komplimente", text: "Bis das Spiel vorbei ist, muss {zufall} jeder Anklage ein Kompliment voranstellen.", dauer: "runde", klang: "harfe" },
    { titel: "Entgiftung", text: "Jeder, der heute noch kein Wasser getrunken hat, trinkt jetzt eins. Das Hotel meint das ernst.", dauer: "tag", klang: "wellness-aufguss" }
  ]
});
