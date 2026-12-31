(window.WW = window.WW || {}).GESCHICHTEN = WW.GESCHICHTEN || []; WW.GESCHICHTEN.push({
  id: "seniorenheim", nr: 5, titel: "Haus Abendruh", unter: "Zur Kaffeefahrt fuhr ein halber Bus. Zurück kam ein voller.",
  farbe: "#b98a4a", gruppe: "die Bingorunde", gruppe3: "der Bingorunde", leiter: "Heimleiter", ort: "im Seniorenheim",
  personen: { p1: "wohnt hier am längsten", p2: "wollte 1994 nur kurz jemanden besuchen" },
  wuerfel: {
    ausflug: ["in eine Fabrik für Heizdecken", "zu einem Fachvortrag über Magnetmatratzen", "in ein Museum für Dachpappe", "zur größten Kartoffel des Landkreises", "zur Einweihung eines Kreisverkehrs", "zu einem Möbelhaus, aber nur wegen der Toiletten", "zu einer Ausstellung über Parkuhren", "in die Nachbarstadt, um zu sehen, ob es dort auch nichts gibt"],
    besuch: ["Ausgang nicht gefunden", "es gab noch Kuchen", "das Parkhaus war zu teuer, Bleiben war billiger", "im Treppenlift eingeschlafen", "Hauptgewinn beim Bingo, lebenslang Vollpension", "Stuhlgymnastik. Rein ging, raus nicht", "aus Höflichkeit ein Zimmer genommen"],
    schild: ["Am Rastplatz hing ein Schild: Wölfe bitte nicht füttern. Daneben lag ein leerer Kuchenkarton", "Am Rastplatz hing ein Schild: Achtung, Wölfe. Wir dachten, so heißt der Imbiss, und haben uns angestellt", "Am Rastplatz hing ein Schild: Achtung, Wölfe. Gelesen hat es keiner, die Brillen lagen alle im Bus", "Am Rastplatz hing ein Schild: Wölfe, nächste drei Kilometer. Wir haben dort vier Stunden Pause gemacht", "Am Rastplatz hing ein Schild: Vorsicht, Wölfe. Einer von uns hat sich beschwert, dass keine zu sehen waren", "Am Rastplatz hing ein Schild: Achtung, Wölfe. Darunter stand klein: Sie mögen Rosinenschnecken. Wir hatten vierzig"],
    bus: ["Der Busfahrer hat durchgezählt, kam auf vierhundert und hat es dabei belassen", "Der Busfahrer hat gezählt, aber nur die Kuchenstücke", "Der Busfahrer hat gezählt und ist dabei eingeschlafen. Auf der Autobahn. Es war trotzdem seine beste Fahrt", "Der Busfahrer sagt, bei ihm fährt jeder mit, der grau ist", "Der Busfahrer hat nicht gezählt. Er ist selbst erst am Rastplatz zugestiegen", "Der Busfahrer hat jedem beim Einsteigen die Hand gegeben. Zwei davon waren Pfoten, aber er wollte nichts sagen"],
    essen: ["Püree mit Püree", "Suppe zum Kauen", "Graubrot in Kamillentee", "Götterspeise mit Zwiebeln", "Milchreis mit Gewürzgurke", "lauwarmer Aufschnitt", "Eintopf von vorletztem Montag"],
    gewinn: ["eine Heizdecke", "eine halbe Salami", "eine zweite Heizdecke", "einen Eierkocher ohne Kabel", "einen Fensterplatz", "zwölf Meter Mullbinde", "ein Gebiss, fast neu"]
  },
  intro: [
    { text: "Willkommen im Seniorenheim Haus Abendruh. Ihr seid jetzt alle über achtzig. Das ging schnell, das sagen hier alle.", klang: null, stimmung: "seniorenheim-stimmung", bild: "tag", wirkung: null },
    { text: "Am längsten wohnt {p1} hier. Das Haus wurde drum herum gebaut. {p2} wollte 1994 nur kurz jemanden besuchen. Aber dann: {besuch}. Da kann man jetzt auch nichts mehr machen.", klang: "seniorenheim-rollator", stimmung: null, bild: "tag", wirkung: null },
    { text: "Heute war Kaffeefahrt. Es ging {ausflug}. Unterwegs haben wir zusammen vierzehn Heizdecken gekauft. Es sind draußen dreißig Grad.", klang: "seniorenheim-klingel", stimmung: null, bild: "tag", wirkung: null },
    { text: "{schild}.", klang: "heulen-fern", stimmung: null, bild: "tag", wirkung: null },
    { text: "Losgefahren sind wir mit einem halben Bus. Zurückgekommen ist ein voller. {bus}.", klang: "bass", stimmung: null, bild: "tag", wirkung: "beben" },
    { text: "Was keiner weiß: Die Wölfe sind Gestaltwandler. Sie sehen aus wie wir, sie reden wie wir, sie beschweren sich sogar über den Kaffee. Nur die Zähne sind echt.", klang: "seniorenheim-gebiss", stimmung: null, bild: "nacht", wirkung: "dunkel" },
    { text: "Ein paar von uns fehlen auch schon. Gemerkt haben wir es beim Abendbrot. Es gab {essen}, und es blieb etwas übrig. Das gab es hier noch nie.", klang: "raunen", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Ich leite dieses Heim, und ich sage: Erst mal schlafen. Wölfe sind Sache der Frühschicht. Außerdem ist es schon Viertel vor sechs.", klang: "seniorenheim-treppenlift", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Die Rollatoren sind geparkt, die Zähne liegen im Glas. Einer schnarcht, einer tut nur so. Und dann hört man Schritte auf dem Flur. Keine Pantoffeln. Kein Stock. Krallen.", klang: "schritte-tier", stimmung: null, bild: "nacht", wirkung: "dunkel" }
  ],
  rollen: {
    wolf: { name: "Grauwolf", ein: "ein Grauwolf", mehrzahl: "Grauwölfe", kurz: "Holt nachts einen. Hat als Einziger noch eigene Zähne.", ruf: "Grauwölfe, unsere Werwölfe, wacht auf und öffnet die Augen. Es gibt Spätstück. Zeigt stumm, wen ihr heute Nacht holt.", zu: "Grauwölfe, unsere Werwölfe, Mund abwischen, Augen zu und wieder schnarchen wie alle anderen.", tat: "Die Grauwölfe kommen ohne Rollator, und zwar erstaunlich schnell." },
    dorf: { name: "Bingo-Profi", ein: "ein Bingo-Profi", mehrzahl: "Bingo-Profis", kurz: "Spielt neun Zettel gleichzeitig. Hört aber nichts.", ruf: null, zu: null, tat: "Der Bingo-Profi ruft Bingo. Es war nicht seine Zahl. Es war auch kein Bingo." },
    dorf2: { name: "Rollator-Raserin", ein: "eine Rollator-Raserin", mehrzahl: "Rollator-Raserinnen", kurz: "Punkte in Flensburg. Alle vom Flur.", ruf: null, zu: null, tat: "Die Rollator-Raserin nimmt die Kurve am Speisesaal auf zwei Rädern." },
    dorf3: { name: "Kuchenschmugglerin", ein: "eine Kuchenschmugglerin", mehrzahl: "Kuchenschmugglerinnen", kurz: "In der Handtasche: ein halbes Blech Bienenstich.", ruf: null, zu: null, tat: "Die Kuchenschmugglerin klappt die Handtasche zu. Es macht ein Geräusch wie Sahne." },
    seherin: { name: "Frau am Fenster", ein: "die Frau am Fenster", mehrzahl: "Frauen am Fenster", kurz: "Sitzt am Fenster. Sieht jede Nacht eine fremde Karte.", ruf: "Frau am Fenster, unsere Seherin, wach auf und öffne die Augen. Das Kissen liegt schon auf dem Fensterbrett. Wessen Karte willst du sehen?", zu: "Frau am Fenster, unsere Seherin, zieh die Gardine zu, schließ die Augen und schlaf ein.", tat: "Die Frau am Fenster schreibt alles auf, auch das Kennzeichen vom Rollator." },
    hexe: { name: "Likör-Oma", ein: "eine Likör-Oma", mehrzahl: "Likör-Omas", kurz: "Ihr Eierlikör rettet einmal, ihr Tee tötet einmal.", ruf: "Likör-Oma, unsere Hexe, wach auf und öffne die Augen. Der Nachtschrank steht offen, der Eierlikör ist kalt, der Tee zieht noch. Du hast die Wahl.", zu: "Likör-Oma, unsere Hexe, Deckel drauf, Augen zu und schlaf ein.", tat: "Die Likör-Oma schenkt nach. Gefragt hat keiner.", heil: { name: "Eierlikör von 1974" }, gift: { name: "Hagebuttentee" } },
    jaeger: { name: "Gebiss-Schütze", ein: "ein Gebiss-Schütze", mehrzahl: "Gebiss-Schützen", kurz: "Nimmt im Tod einen mit. Per Gebiss, es beißt nach.", ruf: "Gebiss-Schütze, unser Jäger, wach auf und öffne kurz die Augen. Die Zähne bleiben vorerst drin.", zu: "Gebiss-Schütze, unser Jäger, schließ die Augen und schlaf ein.", tat: "Das Gebiss trifft so hart, dass der Wolf erst umfällt und dann noch gebissen wird." },
    amor: { name: "Tanztee-Kavalier", ein: "ein Tanztee-Kavalier", mehrzahl: "Tanztee-Kavaliere", kurz: "Verkuppelt in der ersten Nacht zwei Leute. Per Walzer.", ruf: "Tanztee-Kavalier, unser Amor, wach auf und öffne die Augen. Der letzte Walzer läuft. Welche zwei sollen sich verlieben?", zu: "Tanztee-Kavalier, unser Amor, verbeug dich, schließ die Augen und schlaf ein.", tat: "Ein Walzer, zwei neue Hüften, und schon ist es Liebe." },
    blinzel: { name: "Nachteule", ein: "eine Nachteule", mehrzahl: "Nachteulen", kurz: "Darf blinzeln, wenn die Wölfe wach sind. Schläft eh nie.", ruf: "Nachteule, unser Blinzelmädchen, wach auf und zeig dich mir kurz.", zu: "Nachteule, unser Blinzelmädchen, Tür leise anlehnen und Augen zu.", tat: "Die Nachteule will nur kurz ein Glas Wasser holen. Seit vier Stunden." },
    dieb: { name: "Puddingdieb", ein: "ein Puddingdieb", mehrzahl: "Puddingdiebe", kurz: "Tauscht in der ersten Nacht die Karte. Und den Pudding.", ruf: "Puddingdieb, unser Dieb, wach auf und öffne die Augen. Sieh dir die zwei Karten in der Mitte an. Eine davon darfst du mitgehen lassen.", zu: "Puddingdieb, unser Dieb, Löffel ablecken, Augen zu und schlaf ein.", tat: "Der Puddingdieb war das nicht. Das Karamell am Kinn ist von früher." },
    hauptmann: { name: "Vorsitz im Heimbeirat", ein: "der Vorsitz im Heimbeirat", mehrzahl: "Vorsitzende im Heimbeirat", kurz: "Die Stimme zählt doppelt. Seit 31 Jahren.", ruf: "Vorsitz im Heimbeirat, unser Hauptmann, deine Stimme zählt doppelt.", zu: "Vorsitz im Heimbeirat, unser Hauptmann, die Sitzung ist geschlossen. Augen zu.", tat: "Der Vorsitz läutet mit dem Glöckchen. Dann zählt die Stimme doppelt, so steht es in der Hausordnung." },
    beschuetzer: { name: "Heizdeckenvertreter", ein: "ein Heizdeckenvertreter", mehrzahl: "Heizdeckenvertreter", kurz: "Wickelt jede Nacht einen ein. Den kriegt kein Wolf.", ruf: "Heizdeckenvertreter, unser Beschützer, wach auf und öffne die Augen. Heute nur eine Decke im Angebot. Wen wickelst du ein?", zu: "Heizdeckenvertreter, unser Beschützer, Stecker rein, Augen zu und schlaf ein.", tat: "Stufe drei, vierzehn Decken übereinander. Der Wolf findet den Anfang nicht." }
  },
  saetze: {
    nacht: [
      "Es ist zwanzig vor sechs, die Nacht beginnt. Zähne ins Glas, Hörgeräte aus.",
      "Der Fernseher im Gemeinschaftsraum läuft noch, es guckt aber schon lange keiner mehr. Licht aus.",
      "Der Treppenlift hat die letzte Fahrt gemacht. Oben angekommen ist er leer.",
      "Es wird Nacht im Haus Abendruh. Wer noch einmal muss, hätte das vorher sagen sollen."
    ],
    morgen: [
      "Es ist halb fünf, alle sind seit einer Stunde wach. Guten Morgen!",
      "Der Kaffeewagen rollt über den Flur. Es schiebt ihn aber keiner.",
      "Guten Morgen, Haus Abendruh! Wer sich noch bewegt, bekommt Frühstück. Wir zählen dann durch.",
      "Die Frühschicht ist da und fragt, wie wir heute Nacht geschlafen haben. Unterschiedlich."
    ],
    keine_toten: [
      "Beim Frühstück sind alle da. Das gab es hier seit März nicht mehr.",
      "Heute Nacht ist niemand gestorben. Die Verwaltung ist ganz durcheinander.",
      "Alle vollzählig, alle am Leben. Es hat sich trotzdem schon jemand beschwert.",
      "Keiner tot. Das Zimmer war aber schon neu vermietet, da rutschen jetzt alle ein bisschen zusammen."
    ],
    tod: [
      "{name} hat um Mitternacht nach der Schwester geklingelt. Gekommen ist jemand mit mehr Haaren.",
      "Von {name} ist nur das Gebiss übrig. Es klappert noch. Vermutlich eine Aussage.",
      "{name} hat das Heulen für den Gesangsverein gehalten und das Fenster aufgemacht, um mitzusingen.",
      "{name} wollte nur kurz den Kuchen vor den Wölfen retten. Der Kuchen lebt.",
      "{name} hat gesagt: Was habt ihr denn für große Zähne? Das war als Kompliment gemeint.",
      "{name} ist mit dem Treppenlift geflohen. Der Wolf ist nebenhergegangen und hat noch einen Kaffee getrunken.",
      "{name} hat die ganze Nacht laut von früher erzählt. Irgendwann konnte es jemand nicht mehr hören.",
      "{name} hat sich tot gestellt. Sehr überzeugend. Leider auch nachhaltig.",
      "Im Bett von {name} liegt nur noch eine Heizdecke, Stufe drei, und ein zufriedener Abdruck.",
      "{name} hat gestern noch gesagt: Mich holt hier keiner mehr weg. Doch.",
      "{name} hatte beim Bingo {gewinn} gewonnen. Es gab einen Neider mit Fell.",
      "{name} ist über Nacht verschieden. Und zwar sehr verschieden, es liegt überall etwas."
    ],
    gift: [
      "{name} hat den Hagebuttentee ausgetrunken. Das hat vorher noch nie jemand geschafft.",
      "{name} hat gesagt, der Tee schmeckt wie immer. Da hätte man stutzig werden müssen.",
      "{name} hat noch um Zucker gebeten. Am Zucker lag es nicht."
    ],
    schuss: [
      "{name} spannt den Hosenträger, nimmt die Dritten heraus und zielt. Es pfeift, es klappert, und {opfer} ist gebissen und tot, in dieser Reihenfolge.",
      "{name} nuschelt noch etwas, dann fliegt das Gebiss. {opfer} fällt um. Das Gebiss kaut weiter.",
      "Das Gebiss von {name} prallt von der Bettpfanne ab, vom Kronleuchter, von der Heimleitung, und trifft {opfer} genau da, wo es wehtut.",
      "{name} schießt. {opfer} lacht noch, weil es ja nur Zähne sind. Es waren aber sehr gute Zähne, die hat die Kasse nicht bezahlt."
    ],
    liebe: [
      "{name} hat nur für den nächsten Tanztee gelebt. Der fällt jetzt aus. Gebrochenes Herz.",
      "{name} schiebt zwei Sessel zusammen, setzt sich in den einen und steht nicht mehr auf. Das war Liebe, die ging fast bis zum Nachtisch.",
      "{name} stirbt an gebrochenem Herzen. Der Arzt sagt, die Hüfte hätte noch zwanzig Jahre gehalten."
    ],
    diskussion: [
      "Unter uns sitzt jemand mit eigenen Zähnen. Wer hat gestern ohne Hilfe einen Apfel gegessen? Redet!",
      "Wer war heute Nacht auf dem Flur, und warum hatte er es so eilig? Redet, und zwar laut, sonst hört es keiner.",
      "Irgendwer in dieser Runde hat noch nie über seinen Rücken geklagt. Das ist verdächtig. Redet darüber!",
      "Wer kann beweisen, dass er wirklich alt ist? Zeigt eure besten Beschwerden!"
    ],
    abstimmen: [
      "Der Heimbeirat stimmt ab. Ich zähle bis drei, dann zeigen alle gleichzeitig auf eine Person. Bitte nicht auf das Buffet.",
      "Genug gemeckert. Ich zähle bis drei, dann zeigen alle auf eine Person. Zittern gilt als Enthaltung.",
      "Wer soll das Haus verlassen? Bei drei zeigen alle gleichzeitig, mit dem Finger oder mit dem Stock."
    ],
    urteil: [
      "{name} kommt in den Bus zur nächsten Kaffeefahrt. Es gibt keine Rückfahrt. Es gibt nicht einmal Kaffee.",
      "{name} wird mit dem Rollator die Rampe hinuntergeschoben. Unten ist der Ententeich. Die Enten wissen Bescheid.",
      "{name} bekommt die volle Vorführung: sechs Stunden Heizdecken, ohne Pause. Nach vier Stunden war es vorbei.",
      "{name} fährt mit dem Treppenlift aufs Dach. Das dauert vierzig Minuten. Alle winken. Oben ist dann leider das Gleis zu Ende.",
      "{name} muss alle Reste aufessen. Heute gibt es {essen}. Und zwar alles seit der Eröffnung.",
      "{name} wird vom Mittagsschlaf nicht mehr geweckt. Das ist hier die Höchststrafe, und ehrlich gesagt auch der größte Wunsch."
    ],
    unschuldig: [
      "Das war kein Wolf. Das war einfach nur jemand mit einem gepflegten Oberkiefer.",
      "Kein Wolf. Die Haare in den Ohren waren ganz normales Alter.",
      "Unschuldig. Der Heimbeirat bedauert das und nimmt den freien Fensterplatz an.",
      "Das war einer von uns. Peinlich. Aber morgen haben wir das ja alle wieder vergessen."
    ],
    schuldig: [
      "Ein Wolf! Und der hat sich zwei Jahre lang die Suppe pürieren lassen.",
      "Ein Wolf! Deshalb hat der Friseur immer nach Quadratmetern abgerechnet.",
      "Ein Wolf! Das erklärt, wer immer die Knochen aus der Brühe geholt hat.",
      "Ein Wolf! Und wir haben ihm Socken gestrickt. Vier Stück."
    ],
    sieg_dorf: [
      "Die Bingorunde hat gewonnen! Alle Wölfe sind weg, und zum Abendbrot gibt es zur Feier des Tages etwas mit Biss.",
      "Gewonnen! Das Haus Abendruh ist wolfsfrei. Die Heizdecken behalten wir, der Umtausch wäre bis gestern gegangen.",
      "Durchschnittsalter der Überlebenden: vierundachtzig. Das nehmen wir als Sieg."
    ],
    sieg_wolf: [
      "Die Wölfe haben gewonnen. Im Haus Abendruh ist es jetzt wirklich ruhig. Es sind noch Zimmer frei.",
      "Die Wölfe haben gewonnen. Sie bleiben gleich hier wohnen, das Essen kommt ja aufs Zimmer.",
      "Die Wölfe haben gewonnen. Der Heimbeirat besteht jetzt aus drei Fellen und einer Heizdecke, und er arbeitet besser als vorher."
    ]
  },
  ereignisse: [
    { titel: "Hörgeräte leer", text: "Bis zum Abend muss jeder laut sprechen. Wer zu leise ist, dem rufen alle zu: Wie bitte?", dauer: "tag", klang: "seniorenheim-klingel" },
    { titel: "Namen vergessen", text: "{zufall} spricht heute alle mit einem falschen Namen an. Wer sich beschwert, trinkt einen Schluck.", dauer: "tag", klang: "seniorenheim-treppenlift" },
    { titel: "Früher war alles besser", text: "{zufall} muss heute jeden Satz mit \"Früher\" anfangen.", dauer: "tag", klang: "glocke" },
    { titel: "Beste Umgangsformen", text: "Heute wird gesiezt, mit Herr oder Frau und dem Vornamen. Wer jemanden duzt, trinkt einen Schluck.", dauer: "tag", klang: "karte" },
    { titel: "Das böse Wort", text: "Bis zum Abend sagt niemand \"Wolf\". Erlaubt ist nur \"der Herr mit den Zähnen\". Wer es vergisst, trinkt.", dauer: "tag", klang: "wolf-nah" },
    { titel: "Bingo!", text: "Wer als Letzter \"Bingo\" ruft, holt für zwei Leute Nachschub. Jetzt!", dauer: "tag", klang: "seniorenheim-bingo" },
    { titel: "Zähne raus", text: "{zufall} spricht bis zum Abend ohne Zähne, also mit den Lippen über den Zähnen. Die Verdächtigungen gelten trotzdem.", dauer: "tag", klang: "seniorenheim-gebiss" },
    { titel: "Wo tut es weh?", text: "Beim Aufwachen sagt jeder reihum genau eine Sache, die heute wehtut. Doppelte Beschwerden kosten einen Schluck.", dauer: "nacht", klang: "seniorenheim-rollator" },
    { titel: "Nachtruhe", text: "Wer bis zum Morgen ungefragt spricht, bringt danach allen etwas zu trinken. Die Hausordnung gilt.", dauer: "nacht", klang: "seniorenheim-klingel" },
    { titel: "Enkelbesuch", text: "Bis das Spiel vorbei ist, darf {zufall} einmal \"Als ich in deinem Alter war\" rufen. Dann müssen alle zehn Sekunden andächtig zuhören.", dauer: "runde", klang: "raunen" },
    { titel: "Aufstehen!", text: "Wer heute jemanden verdächtigt, muss dafür aufstehen und dabei hörbar ächzen.", dauer: "tag", klang: "seniorenheim-rollator" }
  ]
});
