(window.WW = window.WW || {}).GESCHICHTEN = WW.GESCHICHTEN || []; WW.GESCHICHTEN.push({
  id: "kreuzfahrt", nr: 6, titel: "Butterfahrt ohne Rückfahrt", unter: "Ein sehr kleines Schiff, ein sehr schnelles Buffet und jemand mit zu vielen Beinen.",
  farbe: "#3f8fa6", gruppe: "die Reisegruppe", gruppe3: "der Reisegruppe", leiter: "Reiseleiter", ort: "auf hoher See",
  personen: { p1: "ist mit neun Koffern gekommen", p2: "hat alle Liegen reserviert" },
  wuerfel: {
    preis: ["neun Euro neunzig, die Rettungsweste geht extra", "zwölf Euro für die Hinfahrt. Nach der Rückfahrt hat keiner gefragt", "sieben Euro, dafür muss jeder einmal lenken", "elf Euro mit Meerblick und vierzehn ohne", "acht Euro, Schwimmer zahlen die Hälfte", "gar nichts. Da hätte man stutzig werden können", "fünf Euro und eine Unterschrift, die keiner gelesen hat"],
    frueher: ["eine Fähre für genau ein Auto", "ein Eiscafé", "ein Hindernis beim Minigolf", "ein Tretboot mit großen Plänen", "ein Fischrestaurant, das sich losgerissen hat", "ein Parkplatz", "Teil eines anderen, besseren Schiffs"],
    koffer: ["Besteck von der letzten Kreuzfahrt", "Schwarzbrot, für den Notfall", "der neunte Koffer, keiner weiß, wie", "Sonnencreme, Faktor zweihundert", "ein zerlegtes Klavier", "Luft, wegen des Auftriebs", "ein Fön, auf alle acht verteilt"],
    rest: ["eine Olive, und um die gab es zwei Verletzte", "eine Scheibe Ananas, an der schon jemand dran war", "das Huhn aus Plastik, aber auch nur die Hälfte", "ein Klecks Remoulade in der Form von Dänemark", "die Petersilie, und selbst die hatte Zahnabdrücke", "eine Gurke, die nicht zu uns gehört", "der Tisch, zum größten Teil"],
    panne: ["Nach vier Minuten sind wir auf Grund gelaufen. Der Grund war das Buffet, da standen immer noch alle auf derselben Seite", "Nach vier Minuten fiel der Motor aus. Der Motor ist ein Mann mit zwei Rudern, und der hat jetzt Rücken", "Nach vier Minuten war der Sprit alle. Getankt hatten wir für sechs Euro, mehr war im Preis nicht drin", "Nach vier Minuten haben wir gewendet, weil jemand den Herd angelassen hat. Zu Hause sind wir trotzdem nicht", "Nach vier Minuten haben wir den Anker geworfen. Leider war er nirgends festgebunden", "Nach vier Minuten hat der Kapitän gefragt, ob jemand von uns so etwas schon mal gemacht hat"],
    funk: ["Über Funk kam eine Warnung: Achtung, Seewölfe. Wir haben zurückgefunkt, dass wir Fisch schon hatten", "Über Funk kam eine Warnung: Achtung, Seewölfe an Bord. Wir haben uns bedankt und die Musik lauter gemacht", "Über Funk kam eine Warnung: Achtung, Wölfe. Wir hielten das für den Wetterbericht. Wölfe, später Schauer", "Über Funk kam eine Warnung: Achtung, Seewölfe. Wir haben gefragt, ob die schon Kurtaxe bezahlt haben", "Über Funk kam eine Warnung: Achtung, Wölfe. Wir haben geantwortet: Hier auch alles gut, Grüße an die Familie", "Über Funk kam eine Warnung: Achtung, Seewölfe. Der Kapitän hat aufgelegt. Er kauft nichts am Telefon"]
  },
  intro: [
    { text: "Willkommen an Bord der MS Butterberg. Die Kreuzfahrt kostet {preis}.", klang: "kreuzfahrt-horn", stimmung: "kreuzfahrt-stimmung", bild: "tag", wirkung: "beben" },
    { text: "Das Schiff war früher {frueher}. Zugelassen ist es für zwölf Personen, und da ist der Motor schon mitgezählt. Es wird also kuschelig.", klang: "kreuzfahrt-knarzen", stimmung: null, bild: "tag", wirkung: null },
    { text: "{p1} ist mit neun Koffern gekommen. In acht davon ist {koffer}. {p2} hat um vier Uhr früh alle Liegen reserviert. Auch die auf dem Schiff nebenan.", klang: "kreuzfahrt-moewen", stimmung: null, bild: "tag", wirkung: null },
    { text: "Das Buffet war nach elf Sekunden leer. Übrig blieb {rest}.", klang: "menge", stimmung: null, bild: "tag", wirkung: null },
    { text: "{panne}. Jetzt sind wir verschollen. Vierzig Meter vom Steg. Man kann den Parkplatz sehen. Aber wir haben nun mal bis morgen gebucht.", klang: "kreuzfahrt-platsch", stimmung: null, bild: "tag", wirkung: null },
    { text: "{funk}.", klang: "kreuzfahrt-glocke", stimmung: null, bild: "nacht", wirkung: "blitz" },
    { text: "Was keiner weiß: Seewölfe sind Gestaltwandler. Sie sind heute Morgen ganz normal zugestiegen, mit Fahrschein und Sonnenhut. Einer hat sogar beim Shanty mitgesungen. Zweite Stimme, sehr sauber.", klang: "heulen-fern", stimmung: null, bild: "nacht", wirkung: "dunkel" },
    { text: "Ein paar von uns sind schon weg. Über Bord, sagt der Kapitän. Aber platschen hat es keiner gehört. Nur schmatzen.", klang: "bass", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Ich bin eure Reiseleitung, und ich sage: Ab in die Kojen. Wenn man verschollen ist, schläft man erst mal. So steht es im Reiseplan.", klang: "kreuzfahrt-glocke", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Das Licht geht aus. Unten läuft Wasser rein, das ist normal, das steht im Prospekt. Und dann hört man Schritte an Deck. Nasse Schritte. Und es sind zu viele Beine.", klang: "schritte-tier", stimmung: null, bild: "nacht", wirkung: "dunkel" }
  ],
  rollen: {
    wolf: { name: "Seewolf", ein: "ein Seewolf", mehrzahl: "Seewölfe", kurz: "Holt nachts einen von Bord. Hat Vollpension gebucht.", ruf: "Seewölfe, unsere Werwölfe, wacht auf und öffnet die Augen. Das Mitternachtsbuffet ist eröffnet. Zeigt stumm, wen ihr heute Nacht holt.", zu: "Seewölfe, unsere Werwölfe, trocknet euch ab, schließt die Augen und schlaft ein.", tat: "Die Seewölfe kommen über die Reling. Danach ist wieder eine Liege frei." },
    dorf: { name: "Buffetstürmer", ein: "ein Buffetstürmer", mehrzahl: "Buffetstürmer", kurz: "Vier Teller, zwei Hände, kein Gewissen.", ruf: null, zu: null, tat: "Der Buffetstürmer legt eine Garnele auf den Turm. Der Turm hält. Statiker weinen." },
    dorf2: { name: "Liegenwächterin", ein: "eine Liegenwächterin", mehrzahl: "Liegenwächterinnen", kurz: "Reserviert alles. Auch das Wasser rund ums Schiff.", ruf: null, zu: null, tat: "Die Liegenwächterin legt ein Handtuch auf dich. Du bist jetzt reserviert." },
    dorf3: { name: "Seekranker", ein: "ein Seekranker", mehrzahl: "Seekranke", kurz: "Grün seit dem Parkplatz. Das Meer ist spiegelglatt.", ruf: null, zu: null, tat: "Der Seekranke umarmt den Mast. Der Mast ist inzwischen auch grün." },
    seherin: { name: "Möwenflüsterin", ein: "eine Möwenflüsterin", mehrzahl: "Möwenflüsterinnen", kurz: "Sieht jede Nacht eine fremde Karte. Die Möwe petzt.", ruf: "Möwenflüsterin, unsere Seherin, wach auf und öffne die Augen. Die Möwe ist gelandet und will reden. Wessen Karte willst du sehen?", zu: "Möwenflüsterin, unsere Seherin, gib der Möwe ihre Pommes, schließ die Augen und schlaf ein.", tat: "Die Möwe flüstert ihr etwas ins Ohr. Es dauert lange, denn die Möwe schweift ab." },
    hexe: { name: "Barfrau", ein: "eine Barfrau", mehrzahl: "Barfrauen", kurz: "Ein Rum, der rettet. Ein Blauer, der nicht rettet.", ruf: "Barfrau, unsere Hexe, wach auf und öffne die Augen. Letzte Runde. Du hast einen Rettungsrum und etwas Blaues. Du hast die Wahl.", zu: "Barfrau, unsere Hexe, wisch den Tresen ab, schließ die Augen und schlaf ein.", tat: "Die Barfrau mixt etwas. Der Löffel ist danach kürzer als vorher.", heil: { name: "Rettungsrum" }, gift: { name: "Der Blaue von gestern" } },
    jaeger: { name: "Fischstäbchen-Schütze", ein: "ein Fischstäbchen-Schütze", mehrzahl: "Fischstäbchen-Schützen", kurz: "Nimmt im Tod einen mit. Mit Tiefkühlfisch.", ruf: "Fischstäbchen-Schütze, unser Jäger, wach auf und öffne kurz die Augen. Das Fischstäbchen bleibt noch im Eisfach.", zu: "Fischstäbchen-Schütze, unser Jäger, schließ die Augen und schlaf ein.", tat: "Das Fischstäbchen ist so gefroren, dass der Wolf umfällt, bevor es auftaut. Dann wird es noch gegessen." },
    amor: { name: "Schnulzensänger", ein: "ein Schnulzensänger", mehrzahl: "Schnulzensänger", kurz: "Singt in der ersten Nacht zwei Leute zusammen.", ruf: "Schnulzensänger, unser Amor, wach auf und öffne die Augen. Noch einmal das ganz langsame Lied. Welche zwei sollen sich verlieben?", zu: "Schnulzensänger, unser Amor, Mikrofon aus, Augen zu und schlaf ein.", tat: "Er schmachtet ins Mikrofon. Zwei Leute sehen sich an und kommen nicht mehr weg, das Schiff ist ja klein." },
    blinzel: { name: "Blinde Passagierin", ein: "eine blinde Passagierin", mehrzahl: "Blinde Passagierinnen", kurz: "Darf blinzeln, wenn die Wölfe wach sind. Unter der Plane.", ruf: "Blinde Passagierin, unser Blinzelmädchen, wach auf und zeig dich mir kurz.", zu: "Blinde Passagierin, unser Blinzelmädchen, zieh die Plane wieder zu und schließ die Augen.", tat: "Die Plane am Rettungsboot hebt sich einen Fingerbreit. Es riecht nach Brötchen." },
    dieb: { name: "Handtuchdieb", ein: "ein Handtuchdieb", mehrzahl: "Handtuchdiebe", kurz: "Tauscht in der ersten Nacht die Karte. Und das Handtuch.", ruf: "Handtuchdieb, unser Dieb, wach auf und öffne die Augen. Sieh dir die zwei Karten in der Mitte an. Eine darfst du unter den Mantel stecken.", zu: "Handtuchdieb, unser Dieb, Mantel zu, Augen zu und schlaf ein.", tat: "Ein Griff, ein Rascheln, und jemand liegt auf blankem Plastik." },
    hauptmann: { name: "Kapitän", ein: "der Kapitän", mehrzahl: "Kapitäne", kurz: "Die Stimme zählt doppelt. Der Tretbootschein auch.", ruf: "Kapitän, unser Hauptmann, deine Stimme zählt doppelt.", zu: "Kapitän, unser Hauptmann, geh von Bord. Ach nein. Augen zu.", tat: "Der Kapitän salutiert und lenkt energisch. Das Lenkrad ist an nichts angeschlossen." },
    beschuetzer: { name: "Schwimmflügel-Wart", ein: "ein Schwimmflügel-Wart", mehrzahl: "Schwimmflügel-Warte", kurz: "Schützt jede Nacht einen. Mit Schwimmflügeln.", ruf: "Schwimmflügel-Wart, unser Beschützer, wach auf und öffne die Augen. Es ist nur noch ein Paar da. Wer bekommt es heute Nacht?", zu: "Schwimmflügel-Wart, unser Beschützer, Luft raus, Augen zu und schlaf ein.", tat: "Der Wolf beißt in den Schwimmflügel. Es pfeift. Dem Wolf ist das sehr unangenehm." }
  },
  saetze: {
    nacht: [
      "Es wird Nacht auf der MS Butterberg. Das Meer ist ruhig. Das Meer weiß etwas.",
      "Der Kapitän macht das Licht aus, um Strom zu sparen. Es war die Positionslampe.",
      "Letzte Durchsage: Die Bar ist zu, die Kojen sind feucht, der Rest auch.",
      "Vom Steg winkt noch jemand mit der Taschenlampe. Wir winken zurück und legen uns hin."
    ],
    morgen: [
      "Guten Morgen, hier spricht die Brücke! Die Sonne geht auf, und wir haben über Nacht zwei Meter gemacht.",
      "Der Kaffee ist fertig. Er schmeckt nach Meer, weil es Meer ist.",
      "Guten Morgen! Alle Liegen sind schon wieder belegt, und es ist erst fünf.",
      "Die Schiffsglocke läutet zum Frühstück. Bitte nicht rennen, wir kentern sonst."
    ],
    keine_toten: [
      "Alle noch an Bord. Das hat der Kapitän so auch nicht erwartet.",
      "Niemand ist gestorben. Das Buffet reicht damit jetzt offiziell nicht mehr.",
      "Heute fehlt keiner. Es fehlt nur ein Rettungsring, aber den hat jemand als Kissen.",
      "Alle leben noch. Die Möwen sind enttäuscht und ziehen weiter."
    ],
    tod: [
      "{name} hat nachts noch am Buffet gestanden. Es war leider andersherum.",
      "{name} hat beim Seewolf nach dem WLAN gefragt.",
      "Die Kabine von {name} ist leer. Das Handtuch liegt noch da, die Liege bleibt also reserviert.",
      "{name} wollte an der Reling den Sonnenaufgang sehen. Gesehen hat ihn dann nur die Reling.",
      "{name} hat gerufen: Mann über Bord! Da war noch gar keiner über Bord. Dann schon.",
      "Von {name} sind nur noch die Sandalen da. Und die Socken in den Sandalen.",
      "{name} hatte die Kabine mit Vollverpflegung. Dass man selbst die Verpflegung ist, stand im Kleingedruckten.",
      "{name} hat sich im Rettungsboot versteckt. Mit einer Tüte Pommes. Die Möwen haben nicht dichtgehalten.",
      "{name} hat zum Wolf gesagt: Schicker Sonnenhut. Man war sich gleich sympathisch. Dann kam der Hunger.",
      "{name} ist in den Maschinenraum gegangen, um sich zu beschweren. Der Maschinenraum hat zurückgebissen.",
      "{name} hat gesagt: Bis zum Steg schwimme ich doch. Bis zum Steg waren es vierzig Meter. Bis zum Wolf waren es drei.",
      "{name} wurde heute Nacht ganz spontan ausgeschifft. In mehreren Etappen."
    ],
    gift: [
      "{name} hat den Blauen von gestern bestellt. Mit Schirmchen. Das Schirmchen ist noch da.",
      "{name} hat ausgetrunken und gesagt: Schmeckt nach Urlaub. Danach kam nichts mehr.",
      "{name} hat das Glas auf ex getrunken. Das Wort passt jetzt auch sonst."
    ],
    schuss: [
      "{name} reißt die Harpune hoch. Das Fischstäbchen fliegt, minus achtzehn Grad, knusprig paniert. {opfer} hat noch \"Ist das Kabeljau?\" gesagt. Es war Seelachs.",
      "{name} drückt ab. Das Fischstäbchen durchschlägt zwei Handtücher, ein Schlauchboot und dann {opfer}.",
      "{name} zielt auf nichts Bestimmtes, das Schiff schaukelt, und {opfer} steht genau da, wo das Fischstäbchen landen will.",
      "Ein Knall, ein Hauch von Panade. {opfer} kippt um. {name} hätte lieber mit Remoulade geschossen, aber die war aus."
    ],
    liebe: [
      "{name} hört an der Bar noch einmal das langsame Lied und geht dann einfach mit unter. Gebrochenes Herz.",
      "{name} hatte Doppelkabine gebucht. Allein lohnt sich das nicht, sagt das Herz, und bleibt stehen.",
      "{name} stirbt vor Kummer. Jetzt sind wieder beide auf derselben Kreuzfahrt."
    ],
    diskussion: [
      "Einer von uns hat vier Beine und zahlt nur für zwei. Wer war heute Nacht an Deck? Redet!",
      "Wer von euch ist nass? Und wer riecht nach Hund, obwohl Hunde an Bord verboten sind? Redet darüber!",
      "Wir sind vierzig Meter vom Land weg, und trotzdem wird die Gruppe kleiner. Wer hat eine Erklärung?",
      "Wer hat heute beim Frühstück gesagt, er ist noch satt? Das will ich jetzt genauer wissen."
    ],
    abstimmen: [
      "Das Schiff ist zu schwer, jemand muss runter. Ich zähle bis drei, dann zeigen alle gleichzeitig auf eine Person.",
      "Wer geht über die Planke? Bei drei zeigen alle auf eine Person. Bitte nicht alle zur selben Seite lehnen.",
      "Der Kapitän hat keine Ahnung, also stimmen wir ab. Ich zähle bis drei, dann zeigen alle gleichzeitig."
    ],
    urteil: [
      "{name} geht über die Planke. Die Planke ist ein Bügelbrett, aber es zählt der Wille.",
      "{name} wird als Anker verwendet. Endlich liegen wir ruhig.",
      "{name} muss zu Fuß nach Hause. Das Wasser ist zwei Meter tief, das ist genau das Problem.",
      "{name} wird mit einem Koffer in jeder Hand verabschiedet. In den Koffern ist {koffer}. Es ging sehr schnell abwärts.",
      "{name} darf vorn am Bug stehen und die Arme ausbreiten. Dann bremst der Kapitän.",
      "{name} bekommt das Beiboot. Das Beiboot bekommt einen Korken. Den Korken bekommt der Kapitän."
    ],
    unschuldig: [
      "Das war kein Seewolf. Das war einfach jemand, der vom Schwimmen nass war.",
      "Unschuldig. Aber das Schiff liegt jetzt deutlich besser im Wasser.",
      "Kein Wolf. Der Reisepreis wird anteilig erstattet, abzüglich Buffet, also gar nicht.",
      "Das war einer von uns. Wir werfen einen Kranz hinterher. Es ist ein Rettungsring. Etwas spät."
    ],
    schuldig: [
      "Ein Seewolf! Und der hat gestern noch auf Gräten in der Suppe bestanden.",
      "Ein Seewolf! Deshalb hat der den Rettungsring jedes Mal zurückgebracht. Im Maul.",
      "Ein Seewolf! Jetzt wissen wir auch, wer das Rettungsboot angeknabbert hat.",
      "Ein Seewolf! Er hatte sogar einen Seniorenrabatt. In Hundejahren stimmt das."
    ],
    sieg_dorf: [
      "Die Reisegruppe hat gewonnen! Alle Seewölfe sind weg. Wir schwimmen jetzt heim, das dauert ungefähr eine Minute.",
      "Gewonnen! Land in Sicht. Es war die ganze Zeit in Sicht, aber jetzt freuen wir uns darüber.",
      "Bitte vergesst beim Aussteigen eure Handtücher nicht. Und auch nicht die von den anderen."
    ],
    sieg_wolf: [
      "Die Seewölfe haben gewonnen. Sie geben der Kreuzfahrt fünf Sterne. Das Essen war persönlich.",
      "Die Seewölfe haben gewonnen. Die MS Butterberg fährt weiter im Kreis, und aus der Bordküche kommt Gesang. Zweistimmig.",
      "Die Seewölfe haben gewonnen. Endlich sind genug Liegen für alle da."
    ]
  },
  ereignisse: [
    { titel: "Seegang", text: "Bis zum Abend schaukeln alle beim Reden hin und her. Wer still sitzt, trinkt einen Schluck.", dauer: "tag", klang: "kreuzfahrt-knarzen" },
    { titel: "Schlagseite", text: "Das Schiff hängt schief. Beim Trinken neigen sich heute alle nach links. Wer gerade bleibt, trinkt noch einmal.", dauer: "tag", klang: "kreuzfahrt-knarzen" },
    { titel: "Funkdisziplin", text: "Heute endet jeder Satz mit \"Ende\". Wer es vergisst, trinkt einen Schluck. Ende.", dauer: "tag", klang: "kreuzfahrt-glocke" },
    { titel: "Verbotenes Wort", text: "Niemand sagt bis zum Abend \"Wolf\". Erlaubt ist nur \"der nasse Hund\". Wer es vergisst, trinkt.", dauer: "tag", klang: "wolf-nah" },
    { titel: "Aye, aye", text: "Bis zum Abend ist {zufall} für die Stimmung zuständig: Sagt {zufall} \"Ahoi\", rufen alle sofort \"Ahoi\" zurück. Der Letzte trinkt.", dauer: "tag", klang: "kreuzfahrt-glocke" },
    { titel: "Möwenangriff", text: "Alle halten jetzt für zehn Sekunden eine Hand über ihr Getränk. Wer zu langsam ist, nimmt einen Schluck. Sonst nimmt ihn die Möwe.", dauer: "tag", klang: "kreuzfahrt-moewen" },
    { titel: "Eine Durchsage", text: "{zufall} sagt heute vor jedem eigenen Satz: Achtung, eine Durchsage. Wer lacht, trinkt einen Schluck.", dauer: "tag", klang: "kreuzfahrt-horn" },
    { titel: "Schweigen auf See", text: "Wer bis zum Morgen ungefragt spricht, holt danach für alle Nachschub.", dauer: "nacht", klang: "kreuzfahrt-knarzen" },
    { titel: "Kapitänsfrühstück", text: "Beim Aufwachen stoßen alle miteinander an. Wer keinem in die Augen schaut, trinkt noch einmal.", dauer: "nacht", klang: "kreuzfahrt-horn" },
    { titel: "Handtuch drauf", text: "Wer bis zum Ende des Spiels aufsteht, muss vorher seinen Platz laut reservieren. Wer es vergisst, bringt allen etwas zu trinken mit.", dauer: "runde", klang: "menge" },
    { titel: "Seemannsgarn", text: "{zufall} erzählt in zwei Sätzen, wie die letzte Kreuzfahrt ausging. Alle nicken, als wären sie dabei gewesen.", dauer: "tag", klang: "kreuzfahrt-platsch" }
  ]
});
