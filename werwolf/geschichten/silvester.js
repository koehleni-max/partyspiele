(window.WW = window.WW || {}).GESCHICHTEN = WW.GESCHICHTEN || []; WW.GESCHICHTEN.push({
  id: "silvester", nr: 8, titel: "Die Nacht, die nicht aufhört", unter: "Der Countdown springt immer wieder zurück. Und jedes Mal fehlt jemand.",
  farbe: "#d6a83e", gruppe: "die Partyrunde", gruppe3: "der Partyrunde", leiter: "Gastgeber", ort: "auf der Silvesterparty",
  personen: { p1: "hat Blei gegossen", p2: "bewacht das Raclette" },
  wuerfel: {
    mitbringsel: ["sieben Nudelsalate und keine Gabel", "elf Flaschen Sekt und einen Korkenzieher ohne Griff", "neun Baguettes und genau eine Butter", "dreizehn Tüten Salzstangen und ein schlechtes Gewissen", "sechs Kartoffelsalate, die nicht miteinander reden", "vier Raclettegeräte und eine Steckdose", "acht Käseplatten und einen Gast, der keinen Käse mag"],
    blei: ["einen Klumpen. Das bedeutet: Klumpen", "einen Dackel mit Hut", "eine sehr genaue Steuererklärung", "ein zweites, kleineres Stück Blei", "einen Löffel. Es war der Löffel", "den Grundriss von diesem Zimmer, mit einem Kreuz darin", "einen Wolf. Alle haben gesagt, das ist eindeutig ein Schaf"],
    pfanne: ["inzwischen auch Nudelsalat", "eine einzelne Kartoffel, die keiner kennt", "Ananas, und niemand gibt es zu", "ein Käse, der vorhin geantwortet hat", "etwas, das um sieben noch ein Untersetzer war", "ein Handy, gut durch", "eine Wunderkerze, überbacken"],
    sprung: ["Der Sekt war wieder voll. Das fanden erst mal alle gut", "Das Feuerwerk ist zurück in die Flaschen geflogen", "Die guten Vorsätze waren auch wieder weg. Das ging sogar schneller als sonst", "Sogar der Nudelsalat war wieder ganz. Es hatte ihn aber auch keiner angefasst", "Der Käse ist rückwärts in die Packung gekrochen", "Die Nachbarn beschweren sich jedes Mal, und jedes Mal ist es das erste Mal", "Nur der Kater, der ist geblieben"],
    mal: ["vierte", "siebte", "zwölfte", "neunzehnte", "sechsunddreißigste", "dreihundertelfte"]
  },
  intro: [
    { text: "Es ist Silvester. Wir sind alle hier, es ist warm, es gibt zu trinken. Jeder sollte etwas mitbringen. Abgesprochen hat sich keiner. Wir haben jetzt {mitbringsel}.", klang: "silvester-glaeser", stimmung: "silvester-stimmung", bild: "nacht", wirkung: null },
    { text: "{p1} hat beim Bleigießen etwas ganz Besonderes gegossen, nämlich {blei}.", klang: "silvester-blei", stimmung: null, bild: "nacht", wirkung: null },
    { text: "{p2} bewacht seit sechs Uhr das Raclette. In den Pfännchen liegt {pfanne}. Gegessen wird trotzdem.", klang: "silvester-korken", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Dann kam der Countdown. Fünf. Vier. Drei. Zwei. Und dann war es wieder kurz nach acht.", klang: "silvester-zeitsprung", stimmung: null, bild: "nacht", wirkung: "beben" },
    { text: "{sprung}. Das ist jetzt das {mal} Mal. Das neue Jahr will uns offenbar nicht.", klang: "silvester-countdown", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Was keiner weiß: Wölfe verwandeln sich bei Vollmond. Und über der Tanzfläche hängt eine Discokugel. Die ist rund, die leuchtet, das reicht denen.", klang: "heulen-fern", stimmung: null, bild: "nacht", wirkung: "blitz" },
    { text: "Seitdem sind mehr Leute auf der Party als Jacken auf dem Bett. Alle sagen, sie kennen den Gastgeber. Der Gastgeber bin ich. Ich kenne hier zwei.", klang: "raunen", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Und nach jedem Sprung fehlt jemand. Leichen gibt es keine. Die liegen im alten Jahr, da kommt jetzt keiner mehr ran.", klang: "bass", stimmung: null, bild: "nacht", wirkung: "dunkel" },
    { text: "Also sage ich als Gastgeber: Wir legen uns jetzt alle kurz hin. Vielleicht ist morgen dann endlich mal morgen.", klang: "silvester-rakete", stimmung: null, bild: "nacht", wirkung: null },
    { text: "Die Musik geht aus. Die Discokugel dreht sich weiter. Und dann hört man Schritte zwischen den Jacken. Auf vier Beinen. Und niemand hat einen Hund mitgebracht.", klang: "schritte-tier", stimmung: null, bild: "nacht", wirkung: "dunkel" }
  ],
  rollen: {
    wolf: { name: "Partywolf", ein: "ein Partywolf", mehrzahl: "Partywölfe", kurz: "Holt nachts einen. Stand nicht auf der Gästeliste.", ruf: "Partywölfe, unsere Werwölfe, wacht auf und öffnet die Augen. Das Buffet ist euch zu kalt. Zeigt stumm, wen ihr heute Nacht holt.", zu: "Partywölfe, unsere Werwölfe, Hütchen gerade rücken, Augen zu und schlaft ein.", tat: "Die Partywölfe bringen nichts mit. Sie nehmen nur jemanden mit." },
    dorf: { name: "Nudelsalat-Bringer", ein: "ein Nudelsalat-Bringer", mehrzahl: "Nudelsalat-Bringer", kurz: "Bringt Nudelsalat. Nimmt Nudelsalat wieder mit.", ruf: null, zu: null, tat: "Der Nudelsalat-Bringer fragt, ob schon jemand probiert hat. Es wird sehr still." },
    dorf2: { name: "Wunderkerzen-Frau", ein: "eine Wunderkerzen-Frau", mehrzahl: "Wunderkerzen-Frauen", kurz: "Acht auf einmal. Die Gardine hat Angst.", ruf: null, zu: null, tat: "Die Wunderkerzen-Frau schreibt ihren Namen in die Luft. Und versehentlich in die Tapete." },
    dorf3: { name: "Vorsatz-Fasser", ein: "ein Vorsatz-Fasser", mehrzahl: "Vorsatz-Fasser", kurz: "Hört morgen mit allem auf. Seit 1998.", ruf: null, zu: null, tat: "Der Vorsatz-Fasser macht eine Kniebeuge. Den Rest erledigt ab morgen das neue Ich." },
    seherin: { name: "Bleigießerin", ein: "eine Bleigießerin", mehrzahl: "Bleigießerinnen", kurz: "Sieht jede Nacht eine fremde Karte. Im Bleiklumpen.", ruf: "Bleigießerin, unsere Seherin, wach auf und öffne die Augen. Der Löffel ist heiß, das Wasser steht bereit. Wessen Karte willst du sehen?", zu: "Bleigießerin, unsere Seherin, Kerze aus, Augen zu und schlaf ein.", tat: "Es zischt. Sie dreht den Klumpen dreimal und sagt: Aha." },
    hexe: { name: "Bowle-Hexe", ein: "eine Bowle-Hexe", mehrzahl: "Bowle-Hexen", kurz: "Ein Rollmops, der rettet. Eine Bowle, die nicht rettet.", ruf: "Bowle-Hexe, unsere Hexe, wach auf und öffne die Augen. Der Rollmops liegt bereit, die Bowle bewegt sich noch. Du hast die Wahl.", zu: "Bowle-Hexe, unsere Hexe, Deckel auf die Schüssel, Augen zu und schlaf ein.", tat: "Sie rührt einmal um. Eine Kirsche blinzelt.", heil: { name: "Rollmops der Auferstehung" }, gift: { name: "Bowle vom letzten Jahr" } },
    jaeger: { name: "Raclette-Schütze", ein: "ein Raclette-Schütze", mehrzahl: "Raclette-Schützen", kurz: "Nimmt im Tod einen mit. Mit 200 Grad heißem Käse.", ruf: "Raclette-Schütze, unser Jäger, wach auf und öffne kurz die Augen. Das Pfännchen muss noch heiß werden.", zu: "Raclette-Schütze, unser Jäger, schließ die Augen und schlaf ein.", tat: "Ein Pfännchen, eine Schleuder, zweihundert Grad. Der Wolf ist tot und überbacken." },
    amor: { name: "Polonaise-Anführer", ein: "ein Polonaise-Anführer", mehrzahl: "Polonaise-Anführer", kurz: "Verkuppelt in der ersten Nacht zwei Leute. Per Polonaise.", ruf: "Polonaise-Anführer, unser Amor, wach auf und öffne die Augen. Einmal ums Sofa und durch die Küche. Welche zwei sollen sich verlieben?", zu: "Polonaise-Anführer, unser Amor, Hände von den Schultern, Augen zu und schlaf ein.", tat: "Zwei Hände auf zwei Schultern, dreimal um den Couchtisch. Das Standesamt ist schon informiert." },
    blinzel: { name: "Sofa-Schläferin", ein: "eine Sofa-Schläferin", mehrzahl: "Sofa-Schläferinnen", kurz: "Darf blinzeln, wenn die Wölfe wach sind. Vom Sofa aus.", ruf: "Sofa-Schläferin, unser Blinzelmädchen, wach auf und zeig dich mir kurz.", zu: "Sofa-Schläferin, unser Blinzelmädchen, Jacke übers Gesicht und Augen zu.", tat: "Aus dem Jackenhaufen auf dem Sofa schaut ein Auge. Dann verschwindet eine Erdnuss." },
    dieb: { name: "Jackendieb", ein: "ein Jackendieb", mehrzahl: "Jackendiebe", kurz: "Tauscht in der ersten Nacht die Karte. Und die Jacke.", ruf: "Jackendieb, unser Dieb, wach auf und öffne die Augen. Sieh dir die zwei Karten in der Mitte an. Eine davon könnte deine Größe sein.", zu: "Jackendieb, unser Dieb, Reißverschluss zu, Augen zu und schlaf ein.", tat: "Er greift in den Jackenberg. Der Jackenberg wird kleiner, der Jackendieb wird dicker." },
    hauptmann: { name: "Countdown-Kommando", ein: "das Countdown-Kommando", mehrzahl: "Countdown-Kommandos", kurz: "Die Stimme zählt doppelt. Die Uhr geht trotzdem falsch.", ruf: "Countdown-Kommando, unser Hauptmann, deine Stimme zählt doppelt.", zu: "Countdown-Kommando, unser Hauptmann, Uhr aus, Augen zu.", tat: "Das Kommando ruft: Noch nicht! Seitdem zählt die Stimme doppelt, aus Respekt vor der Lautstärke." },
    beschuetzer: { name: "Nachbar mit Eimer", ein: "ein Nachbar mit Eimer", mehrzahl: "Nachbarn mit Eimer", kurz: "Bewacht jede Nacht eine Tür. Mit zwölf Litern Wasser.", ruf: "Nachbar mit Eimer, unser Beschützer, wach auf und öffne die Augen. Das Wasser reicht nur für eine Tür. Wen bewachst du heute Nacht?", zu: "Nachbar mit Eimer, unser Beschützer, Eimer abstellen, Augen zu und schlaf ein.", tat: "Zwölf Liter, eiskalt, voll auf die Schnauze. Der Wolf riecht jetzt nach Wolf und geht sich schämen." }
  },
  saetze: {
    nacht: [
      "Und wieder ist es kurz vor zwölf, und wieder wird nichts daraus. Licht aus.",
      "Die Musik wird leiser, das Licht wird schlechter, die Bowle wird dunkler.",
      "Zehn, neun, acht, ach, lasst es. Es wird Nacht.",
      "Draußen knallt es noch. Drinnen knurrt es schon. Es wird Nacht."
    ],
    morgen: [
      "Guten Morgen! Es ist der 31. Dezember. Schon wieder.",
      "Die Sonne geht auf, der Teppich klebt, das Raclette ist noch warm.",
      "Aufwachen! Wer jetzt noch ein Hütchen trägt, darf es aufbehalten.",
      "Der Morgen danach ist da. Es ist leider der Morgen davor."
    ],
    keine_toten: [
      "Alle da, alle am Leben. Einer riecht, als wäre es knapp gewesen.",
      "Heute Nacht ist niemand gestorben. Nur ein Glas, und das stand sowieso doof.",
      "Alle leben noch. Damit bleibt leider auch niemand übrig, dem wir den Nudelsalat vererben können.",
      "Keiner fehlt. Dafür haben wir jetzt endgültig zu wenig Sekt."
    ],
    tod: [
      "{name} wollte nur kurz raus, Luft schnappen. Die Luft hat zurückgeschnappt.",
      "Von {name} liegt nur noch das Partyhütchen da. Es steht dem Wolf auch nicht besser.",
      "{name} hat im Dunkeln eine Polonaise angefangen. Hinten hat sich etwas mit Krallen eingereiht.",
      "{name} hatte sich fürs neue Jahr weniger Stress vorgenommen. Das hat jetzt schon geklappt.",
      "{name} hat das Heulen für Karaoke gehalten und eine Zugabe verlangt.",
      "{name} hat zum Wolf gesagt: Du kommst mir bekannt vor. Der Wolf fand das auch. Vom Buffet.",
      "{name} wollte die letzte Flasche aus dem Keller holen. Die Flasche ist wieder da.",
      "{name} ist mit zwei Salzstangen in der Nase eingeschlafen. Der Wolf hat das als Garnitur verstanden.",
      "{name} hat alle umarmt und „Ich hab euch so lieb“ gesagt. Aus dem Flur kam zurück: Ich dich auch. Zum Fressen.",
      "{name} ist im alten Jahr geblieben. Und zwar in mehreren Zimmern.",
      "{name} hat sich im Jackenberg versteckt. Heute Morgen fehlen eine Jacke, zwei Schals und {name}.",
      "{name} wollte wissen, wer da im Bad so lange braucht. Jetzt ist das Bad frei. Bitte nicht reingehen."
    ],
    gift: [
      "{name} hat die Bowle vom letzten Jahr getrunken und gesagt: Die hat was. Ja. Hatte sie.",
      "{name} hat sogar die Früchte aus der Bowle gegessen. Das waren keine Früchte.",
      "{name} hat das Glas gehoben, auf die Gesundheit getrunken und damit beide Seiten überrascht."
    ],
    schuss: [
      "{name} zieht die Schleuder durch. Ein Pfännchen fliegt durchs Wohnzimmer, zweihundert Grad heiß, mit Paprika. {opfer} ist tot und überbacken.",
      "{name} zielt, der Käse zieht Fäden quer über das Sofa, und am Ende vom Faden hängt {opfer}.",
      "Es riecht kurz sehr gut. Dann fällt {opfer} um. {name} fragt, ob noch jemand Kartoffeln dazu möchte.",
      "{name} schießt auf die Discokugel. Der Käse prallt ab, dreht eine Runde und landet auf {opfer}. Alle klatschen, bis sie es merken."
    ],
    liebe: [
      "{name} hatte schon jemanden für den Kuss um Mitternacht. Jetzt braucht {name} auch kein Mitternacht mehr.",
      "{name} stellt zwei Gläser hin, stößt mit dem leeren an und kippt um. Gebrochenes Herz.",
      "{name} tanzt noch ein Lied allein. Beim Refrain bleibt das Herz stehen. Es war aber auch ein sehr trauriger Schlager."
    ],
    diskussion: [
      "Zählt mal die Jacken auf dem Bett. Es sind zu wenige. Wer ist hier ohne Jacke gekommen, und zwar mit Fell? Redet!",
      "Wen von euch hat eigentlich wer mitgebracht? Ich habe nämlich niemanden eingeladen, der knurrt. Redet!",
      "Einer hat den ganzen Abend kein einziges Mal gefragt, was es zu essen gibt. Der hatte schon. Wer war das?",
      "Wer hat unter der Discokugel so komisch gezuckt? Wir dachten alle, das ist Tanzen. Redet!"
    ],
    abstimmen: [
      "Wer muss gehen? Wir machen das mit einem Countdown, der funktioniert. Bei drei zeigen alle gleichzeitig auf eine Person.",
      "Die Party ist zu voll, einer fliegt raus. Ich zähle bis drei, dann zeigen alle gleichzeitig auf eine Person.",
      "Genug geredet, Gläser abstellen, Finger bereithalten. Bei drei zeigen alle auf eine Person."
    ],
    urteil: [
      "{name} muss die Party verlassen. Durchs Fenster. Die Rakete war schon festgebunden.",
      "{name} bekommt sieben Nudelsalate. Alle auf einmal. Es war ein ehrenvoller Kampf, der dritte war mit Rosinen.",
      "{name} geht allein in den Keller und schaut nach der Sicherung. Das hat noch in keinem Film jemand überlebt.",
      "{name} darf beim nächsten Countdown ganz vorn stehen. Genau da, wo die Batterie mit den hundert Schuss steht.",
      "{name} wird ins alte Jahr zurückgeschickt. Dort ist noch Montag, und es gibt eine Steuerprüfung.",
      "{name} muss draußen in der Kälte warten, bis das Taxi kommt. Es ist Silvester. Es kommt kein Taxi. Es kam noch nie ein Taxi."
    ],
    unschuldig: [
      "Kein Wolf. Nur jemand, der beim Tanzen so aussieht. Wir hätten fragen können.",
      "Unschuldig. Das tut uns leid. Wir nehmen uns fürs neue Jahr vor, besser zu raten.",
      "Das war ein echter Gast. Mit eigener Jacke. Die Jacke ist jetzt zu haben.",
      "Kein Wolf. Na ja. Beim nächsten Zeitsprung sagen wir einfach, das wären wir nicht gewesen."
    ],
    schuldig: [
      "Ein Wolf! Deshalb hat der beim Raclette nie auf den Käse gewartet. Und das Pfännchen mitgegessen.",
      "Ein Wolf! Und wir dachten den ganzen Abend, das ist ein Mantel.",
      "Ein Wolf! Und mit dem haben wir vorhin noch Brüderschaft getrunken. Das heißt, wir sind jetzt verwandt.",
      "Ein Wolf! Das erklärt, warum bei jeder Rakete jemand unter dem Tisch saß und gewinselt hat."
    ],
    sieg_dorf: [
      "Die Partyrunde hat gewonnen! Alle Wölfe sind weg, die Uhr läuft wieder, und das neue Jahr darf jetzt reinkommen. Schuhe bitte ausziehen.",
      "Gewonnen! Die Wölfe sind raus, der Nudelsalat ist noch da. Beides war abzusehen. Prost!",
      "Drei, zwei, eins, und diesmal kommt wirklich etwas danach. Gläser hoch!"
    ],
    sieg_wolf: [
      "Die Wölfe haben gewonnen. Um Mitternacht heulen sie den Countdown, und diesmal klappt er sogar. Frohes neues Rudel!",
      "Die Wölfe haben gewonnen. Die Party geht weiter, die Gästeliste wurde aufgegessen.",
      "Die Wölfe haben gewonnen. Vorsatz fürs neue Jahr: weniger Kohlenhydrate, mehr Nachbarn."
    ]
  },
  ereignisse: [
    { titel: "Zeitsprung", text: "Alles auf Anfang: {zufall} muss die letzte Verdächtigung noch einmal Wort für Wort wiederholen. Mit genau derselben Überzeugung.", dauer: "tag", klang: "silvester-zeitsprung" },
    { titel: "Kinderpunsch", text: "Wer heute lacht, während jemand beschuldigt wird, trinkt einen Schluck.", dauer: "tag", klang: "silvester-glaeser" },
    { titel: "Prosit", text: "Alle stoßen jetzt mit jedem an, den sie erreichen. Wer dabei nicht in die Augen schaut, trinkt noch einmal.", dauer: "tag", klang: "silvester-glaeser" },
    { titel: "Das verbotene Wort", text: "Bis zum Abend sagt niemand „Wolf“. Erlaubt ist nur „ungebetener Gast“. Wer es vergisst, trinkt.", dauer: "tag", klang: "wolf-nah" },
    { titel: "Guter Vorsatz", text: "{zufall} nennt jetzt einen Vorsatz fürs neue Jahr und hält ihn bis zum Abend durch. Alle passen auf.", dauer: "tag", klang: "erfolg-dorf" },
    { titel: "Countdown", text: "Gemeinsam laut von zehn herunterzählen! Wer die Eins mitspricht, trinkt, denn die Eins gibt es heute nicht.", dauer: "tag", klang: "silvester-countdown" },
    { titel: "Bleigießen", text: "Alle deuten {zufall} einen Klumpen: Jeder sagt reihum ein einziges Wort zur Zukunft. {zufall} nickt ernst.", dauer: "tag", klang: "silvester-blei" },
    { titel: "Zum Wohl, Verdacht", text: "{zufall} stößt heute vor jeder Verdächtigung erst mit der beschuldigten Person an. So viel Anstand muss sein.", dauer: "tag", klang: "silvester-glaeser" },
    { titel: "Stille Nacht", text: "Wer bis zum Morgen ungefragt spricht, holt danach für alle Nachschub.", dauer: "nacht", klang: "silvester-rakete" },
    { titel: "Frohes Neues", text: "Beim Aufwachen wünschen sich alle ein frohes neues Jahr, so überzeugend wie möglich. Es stimmt ja wieder nicht.", dauer: "nacht", klang: "silvester-glaeser" },
    { titel: "Rakete!", text: "Ruft bis zum Ende des Spiels jemand „Rakete“, machen alle sofort „Ohhh“. Jeder darf das nur einmal rufen.", dauer: "runde", klang: "silvester-rakete" }
  ]
});
