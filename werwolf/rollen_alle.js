(function(){ "use strict";
const W = typeof window !== "undefined" ? window : globalThis;
const WW = W.WW = W.WW || {};

/* Alle Karten der Originalschachteln, eigene Texte. Klassisches Skript, auch in node ladbar.
   WW.KARTEN          Liste in Anzeigereihenfolge (häufige zuerst)
   WW.SCHACHTELN     Namen der Schachteln in Anzeigereihenfolge
   WW.KARTE[id]       dieselben Karten nach Kennung
   WW.AEMTER          offene Ämter und Berufe, kommen zur Karte dazu (nie als Rolle verteilen)
   WW.ZUSATZRUFE      Aufrufe ohne eigene Karte: verliebte, verzauberte
   WW.kartenVorschlag(n, art) -> { id: anzahl }, nur Grundspiel; art: einsteiger | klassisch | voll
   WW.kartenPruefen(auswahl, n) -> [{ernst:true|false, text}], leer = alles gut
   WW.karteSuchen(text) -> Karten, findet auch alte und andere Namen

   Mit Artikel im Satz immer "ein" nehmen ("der weiße Werwolf"), nie artikel + name ("der Weißer Werwolf").

   Felder über den Bauplan hinaus:
   suche      andere Namen derselben Karte
   wachtMit   "wolf" = öffnet zusätzlich in der Wolfsrunde die Augen und zählt als Werwolf
   einmal     true = Gabe wirkt nur einmal im Spiel, gerufen wird trotzdem jede Nacht
   wach.ziel  "alle" | "andere" (nicht sich selbst) | "nichtwolf" | "wolf"
   wach.darfNichts  true = "Nichts tun" ist eine gültige Wahl
   hinweis    was die Spielleitung wissen muss; bei "nurwach" Schritt für Schritt
   wann       { vorher, morgen, tag, abstimmung, tod }: Satz genau dann zeigen
   tod        Kennung der Folge beim Tod, null = keine
   braucht    fehlt sonst etwas (Gebäude, Ereigniskarten, zwei Karten mehr) */

const bild = id => "bild/karte-" + id + ".webp";
const G = "Grundspiel", N = "Neumond", D = "Die Gemeinde", C = "Charaktere", E = "Eigene", J = "25 Jahre";
WW.SCHACHTELN = [G, N, C, D, J, E];

WW.KARTEN = [
// ---------- Grundspiel ----------
{ id:"wolf", name:"Werwolf", artikel:"der", mehrzahl:"Werwölfe", ein:"ein Werwolf", team:"wolf", schachtel:G, anzahl:4,
  suche:["Einfacher Werwolf","Wolf"],
  kurz:"Jagt nachts mit dem Rudel.",
  lang:"Nachts wählt das Rudel gemeinsam ein Opfer. Am Tag spielst du den braven Nachbarn. Ihr gewinnt, wenn das Dorf euch nicht mehr aufhalten kann.",
  bild:bild("wolf"), farbe:"#9e1b22",
  wach:{ nacht:"jede", folge:50, ruf:"Werwölfe, wacht auf und öffnet die Augen. Wen holt ihr heute Nacht?", zu:"Werwölfe, schließt die Augen und schlaft ein.", tun:"opfer", zahl:1, ziel:"nichtwolf", darfNichts:true },
  tod:null, hinweis:"Das Rudel zeigt gemeinsam auf eine Person. Kein Werwolf darf das Opfer sein. Werden sie sich nicht einig, stirbt niemand." },

{ id:"dorf", name:"Dorfbewohner", artikel:"der", mehrzahl:"Dorfbewohner", ein:"ein Dorfbewohner", team:"dorf", schachtel:G, anzahl:13,
  suche:["Einfacher Dorfbewohner","Normaler Dorfbewohner","Bürger"],
  kurz:"Schläft nachts und redet tagsüber um sein Leben.",
  lang:"Du hast keine besondere Gabe. Dafür hast du Augen, Ohren und eine Stimme. Finde heraus, wer lügt, und überzeuge die anderen.",
  bild:bild("dorf"), farbe:"#8a6f4a", wach:null, tod:null, hinweis:"Wacht nachts nie auf." },

{ id:"seherin", name:"Seherin", artikel:"die", mehrzahl:"Seherinnen", ein:"die Seherin", team:"dorf", schachtel:G, anzahl:1,
  suche:["Hellseherin"],
  kurz:"Sieht jede Nacht eine fremde Karte.",
  lang:"Jede Nacht zeigst du auf eine Person und siehst ihre Karte. Hilf dem Dorf mit deinem Wissen. Verrate dich aber nicht zu früh.",
  bild:bild("seherin"), farbe:"#5b6fa8",
  wach:{ nacht:"jede", folge:30, ruf:"Seherin, wach auf und öffne die Augen. Wessen Karte willst du sehen?", zu:"Seherin, schließ die Augen und schlaf ein.", tun:"sehen", zahl:1, ziel:"andere" },
  tod:null, hinweis:"Das Handy zeigt ihr die Karte. Willst du es nicht hergeben, zeig ihr die echte Karte stumm und kurz." },

{ id:"hexe", name:"Hexe", artikel:"die", mehrzahl:"Hexen", ein:"die Hexe", team:"dorf", schachtel:G, anzahl:1,
  kurz:"Hat einen Heiltrank und ein Gift.",
  lang:"Du siehst, wen die Werwölfe geholt haben. Einmal im Spiel kannst du das Opfer retten, einmal kannst du jemanden vergiften.",
  bild:bild("hexe"), farbe:"#4f6b52",
  wach:{ nacht:"jede", folge:60, ruf:"Hexe, wach auf. Öffne die Augen und denk an deine beiden Tränke.", zu:"Hexe, schließ die Augen und schlaf ein.", tun:"heilen_gift", zahl:1, ziel:"andere", darfNichts:true },
  tod:null, hinweis:"Jeder Trank wirkt nur einmal im Spiel. Beide in derselben Nacht sind erlaubt, sich selbst retten auch. Weiter rufen, wenn die Tränke leer sind." },

{ id:"jaeger", name:"Jäger", artikel:"der", mehrzahl:"Jäger", ein:"der Jäger", team:"dorf", schachtel:G, anzahl:1,
  kurz:"Nimmt im Tod noch jemanden mit.",
  lang:"Wenn du stirbst, hast du noch einen Schuss. Zeig auf eine Person, und sie geht mit dir. Oder lass die Waffe sinken.",
  bild:bild("jaeger"), farbe:"#7a4e2a", wach:null, tod:"jaeger",
  hinweis:"Wacht nachts nie auf.",
  wann:{ tod:"Der Jäger hat noch einen Schuss. Er zeigt sofort auf eine Person, und sie stirbt mit. Er darf auch verzichten." } },

{ id:"amor", name:"Amor", artikel:"der", mehrzahl:"Amore", ein:"Amor", team:"dorf", schachtel:G, anzahl:1,
  suche:["Armor","Cupido"],
  kurz:"Verliebt in der ersten Nacht zwei Menschen.",
  lang:"In der ersten Nacht wählst du zwei Verliebte, auch dich selbst, wenn du magst. Stirbt eine Hälfte, stirbt die andere mit.",
  bild:bild("amor"), farbe:"#b0626a",
  wach:{ nacht:"erste", folge:20, ruf:"Amor, wach auf und öffne die Augen. Wen soll dein Pfeil treffen?", zu:"Amor, schließ die Augen und schlaf ein.", tun:"verlieben", zahl:2, ziel:"alle" },
  tod:null, hinweis:"Danach gehst du einmal um alle herum und tippst die beiden Verliebten an. Sie öffnen kurz die Augen und erkennen sich, ohne ihre Karten zu zeigen. Sind sie Wolf und Dorf, gewinnen sie nur zu zweit." },

{ id:"blinzel", name:"Blinzelmädchen", artikel:"das", mehrzahl:"Blinzelmädchen", ein:"das Blinzelmädchen", team:"dorf", schachtel:G, anzahl:1,
  suche:["Kleines Mädchen","Mädchen","Das kleine Mädchen"],
  kurz:"Darf blinzeln, während die Wölfe jagen.",
  lang:"Sind die Werwölfe wach, darfst du heimlich blinzeln. Lass dich nicht erwischen, sonst weiß das Rudel, wen es als Nächstes holt.",
  bild:bild("blinzel"), farbe:"#6d5a8c", wach:null, tod:null,
  hinweis:"Wird nicht gerufen. Darf nur in der Wolfsrunde heimlich blinzeln. Erwischen die Werwölfe es dabei, dürfen sie es statt ihres Opfers holen, und kein Beschützer hilft.",
  wann:{ vorher:"Mit dem Blinzelmädchen darf niemand den Kopf auf den Tisch legen: Alle halten den Kopf oben, Augen zu und die Hände davor. Sonst fällt es auf." } },

{ id:"dieb", name:"Dieb", artikel:"der", mehrzahl:"Diebe", ein:"der Dieb", team:"dorf", schachtel:G, anzahl:1,
  kurz:"Darf in der ersten Nacht die Karte tauschen.",
  lang:"Zwei Karten liegen verdeckt in der Mitte. In der ersten Nacht siehst du sie dir an und darfst deine gegen eine davon tauschen. Sind beide Werwölfe, musst du tauschen.",
  bild:bild("dieb"), farbe:"#3f6f72",
  wach:{ nacht:"erste", folge:10, ruf:"Dieb, wach auf. Öffne die Augen und sieh dir die zwei Karten in der Mitte an.", zu:"Dieb, schließ die Augen und schlaf ein.", tun:"tauschen", zahl:1, ziel:"mitte", darfNichts:true },
  tod:null, braucht:"zwei Karten mehr als Leute",
  hinweis:"Zeig stumm beide Karten aus der Mitte. Eine darf getauscht werden, bei zwei Werwölfen muss es sein. Trag danach die neue Rolle ein. Sie wird ab sofort mitgerufen.",
  wann:{ vorher:"Misch zwei Dorfbewohner mehr hinein, als ihr Leute seid. Die zwei übrigen Karten kommen verdeckt in die Mitte." } },

// ---------- Neumond ----------
{ id:"beschuetzer", name:"Beschützer", artikel:"der", mehrzahl:"Beschützer", ein:"der Beschützer", team:"dorf", schachtel:N, anzahl:1,
  suche:["Heiler","Leibwächter"],
  kurz:"Bewacht jede Nacht eine Tür.",
  lang:"Jede Nacht schützt du eine Person vor den Werwölfen, auch dich selbst. Zweimal hintereinander dieselbe Person geht nicht.",
  bild:bild("beschuetzer"), farbe:"#4a6a78",
  wach:{ nacht:"jede", folge:45, ruf:"Beschützer, wach auf und öffne die Augen. Wessen Tür bewachst du heute Nacht?", zu:"Beschützer, schließ die Augen und schlaf ein.", tun:"schuetzen", zahl:1, ziel:"alle" },
  tod:null, hinweis:"Nie zwei Nächte nacheinander dieselbe Person. Der Schutz hilft nur gegen den Biss, nicht gegen Gift, Verzauberung oder den Urwolf." },

{ id:"alter", name:"Dorfältester", artikel:"der", mehrzahl:"Dorfälteste", ein:"der Dorfälteste", team:"dorf", schachtel:N, anzahl:1,
  suche:["Der Alte","Alter","Alter Mann"],
  kurz:"Übersteht den ersten Biss der Werwölfe.",
  lang:"Den ersten Angriff der Werwölfe überlebst du, erst der zweite holt dich. Bringt aber das Dorf dich um, verliert es vor Kummer alle seine Gaben.",
  bild:bild("alter"), farbe:"#6f7f4d", wach:null, tod:"alter",
  hinweis:"Wacht nachts nie auf. Beim ersten Biss stirbt er nicht. Verrate am Morgen nicht, warum niemand gestorben ist.",
  wann:{ morgen:"Haben die Werwölfe den Dorfältesten zum ersten Mal gebissen, lebt er weiter. Sag nur: Heute Nacht ist niemand gestorben.",
    tod:"Starb der Dorfälteste durch Abstimmung, Gift oder Jäger, verlieren alle im Dorf ab jetzt ihre Gaben. Ruf sie trotzdem weiter, damit nichts auffällt. Holten ihn die Werwölfe, passiert nichts weiter." } },

{ id:"suendenbock", name:"Sündenbock", artikel:"der", mehrzahl:"Sündenböcke", ein:"der Sündenbock", team:"dorf", schachtel:N, anzahl:1,
  kurz:"Muss gehen, wenn das Dorf sich nicht einig wird.",
  lang:"Endet die Abstimmung gleich, trifft es dich, egal wer die Stimmen hatte. Zum Abschied bestimmst du, wer am nächsten Tag abstimmen darf.",
  bild:bild("suendenbock"), farbe:"#a0522d", wach:null, tod:"suendenbock",
  hinweis:"Wacht nachts nie auf. Wichtig nur bei gleich vielen Stimmen.",
  wann:{ abstimmung:"Bei gleich vielen Stimmen stirbt der Sündenbock, solange er lebt. Es gibt dann keine Stichwahl.",
    tod:"Starb der Sündenbock wegen Stimmengleichheit, bestimmt er jetzt, wer morgen abstimmen darf." } },

{ id:"dorfnarr", name:"Dorfnarr", artikel:"der", mehrzahl:"Dorfnarren", ein:"der Dorfnarr", team:"dorf", schachtel:N, anzahl:1,
  suche:["Dorfdepp","Dorftrottel","Narr"],
  kurz:"Wird vom Dorf begnadigt, verliert aber seine Stimme.",
  lang:"Verurteilt dich das Dorf, deckst du deine Karte auf und lebst weiter. Von da an darfst du reden, aber nicht mehr abstimmen.",
  bild:bild("dorfnarr"), farbe:"#b98a2f", wach:null, tod:"dorfnarr",
  hinweis:"Wacht nachts nie auf. Bei Biss, Gift und Jägerschuss stirbt er ganz normal.",
  wann:{ abstimmung:"Trifft die Abstimmung den Dorfnarren, deckt er auf und bleibt am Leben. Seine Stimme zählt nie wieder. Heute wird nicht neu abgestimmt. War er Hauptmann, ist das Amt weg." } },

{ id:"floetenspieler", name:"Flötenspieler", artikel:"der", mehrzahl:"Flötenspieler", ein:"der Flötenspieler", team:"allein", schachtel:N, anzahl:1,
  suche:["Rattenfänger","Flöte"],
  kurz:"Verzaubert jede Nacht zwei Leute und spielt für sich allein.",
  lang:"Jede Nacht verzauberst du zwei Personen. Sind alle Lebenden außer dir verzaubert, gewinnst du ganz allein. Das Dorf und die Werwölfe sind dir egal.",
  bild:bild("floetenspieler"), farbe:"#a8567c",
  wach:{ nacht:"jede", folge:80, ruf:"Flötenspieler, wach auf und öffne die Augen. Wen verzauberst du heute Nacht?", zu:"Flötenspieler, schließ die Augen und schlaf ein.", tun:"verzaubern", zahl:2, ziel:"andere" },
  tod:null, hinweis:"Geh danach einmal um alle herum und tippe die zwei Neuen an. Dann öffnen alle Verzauberten kurz die Augen und erkennen sich. Sie behalten ihre Rolle. Beschützer und Hexe helfen dagegen nicht." },

// ---------- Charaktere ----------
{ id:"urwolf", name:"Urwolf", artikel:"der", mehrzahl:"Urwölfe", ein:"der Urwolf", team:"wolf", schachtel:C, anzahl:1, wachtMit:"wolf", einmal:true,
  suche:["Vater der Wölfe","Alphawolf"],
  kurz:"Macht einmal aus einem Opfer einen Werwolf.",
  lang:"Du jagst mit dem Rudel. Einmal im Spiel darfst du das Opfer verwandeln, statt es zu fressen. Es überlebt und gehört ab dann zu euch.",
  bild:bild("urwolf"), farbe:"#6e1420",
  wach:{ nacht:"jede", folge:57, ruf:"Urwolf, wach auf. Öffne die Augen. Soll das Opfer einer von euch werden?", zu:"Urwolf, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"opfer", darfNichts:true },
  tod:null, hinweis:"1. Zeig stumm auf das Opfer des Rudels. 2. Nickt der Urwolf, wird es verwandelt: Trag ein, dass es lebt und jetzt Werwolf ist. 3. Geh einmal um alle herum und tippe diese Person an. Ab der nächsten Nacht wacht sie mit dem Rudel auf und behält ihre alte Gabe. Zeig der Hexe danach kein Opfer, heilen lässt sich das nicht. Das geht nur einmal im Spiel." },

{ id:"boeserwolf", name:"Großer böser Wolf", artikel:"der", mehrzahl:"Große böse Wölfe", ein:"der große böse Wolf", team:"wolf", schachtel:C, anzahl:1, wachtMit:"wolf",
  suche:["Böser Wolf","Großer, böser Wolf"],
  kurz:"Frisst jede Nacht ein zweites Mal.",
  lang:"Du jagst mit dem Rudel und holst dir danach allein noch ein Opfer. Das geht, solange kein Werwolf gestorben ist.",
  bild:bild("boeserwolf"), farbe:"#7d1a12",
  wach:{ nacht:"jede", folge:59, ruf:"Großer böser Wolf, wach auf und öffne die Augen. Wen holst du noch?", zu:"Großer böser Wolf, schließ die Augen und schlaf ein.", tun:"opfer", zahl:1, ziel:"nichtwolf", darfNichts:true },
  tod:null, hinweis:"Das zweite Opfer gibt es nur, solange noch kein Werwolf gestorben ist. Danach rufst du ihn weiter, aber er darf niemanden mehr wählen." },

{ id:"weisserwolf", name:"Weißer Werwolf", artikel:"der", mehrzahl:"Weiße Werwölfe", ein:"der weiße Werwolf", team:"allein", schachtel:C, anzahl:1, wachtMit:"wolf",
  suche:["Weißer Wolf"],
  kurz:"Jagt mit dem Rudel und verrät es.",
  lang:"Du tust, als gehörst du zum Rudel. Jede zweite Nacht darfst du heimlich einen Werwolf töten. Du gewinnst nur, wenn am Ende niemand außer dir lebt.",
  bild:bild("weisserwolf"), farbe:"#b9bcc4",
  wach:{ nacht:"jedezweite", folge:55, ruf:"Weißer Werwolf, wach auf und öffne die Augen. Soll heute ein Werwolf sterben?", zu:"Weißer Werwolf, schließ die Augen und schlaf ein.", tun:"opfer", zahl:1, ziel:"wolf", darfNichts:true },
  tod:null, hinweis:"Wacht jede Nacht mit den Werwölfen auf und zusätzlich in jeder zweiten Nacht allein, zum ersten Mal in Nacht 2. Dann darf nur ein Werwolf sterben, niemand sonst. Niemanden töten ist erlaubt." },

{ id:"wildeskind", name:"Wildes Kind", artikel:"das", mehrzahl:"Wilde Kinder", ein:"das wilde Kind", team:"dorf", schachtel:C, anzahl:1,
  suche:["Wolfskind","Das wilde Kind"],
  kurz:"Wird zum Werwolf, wenn sein Vorbild stirbt.",
  lang:"In der ersten Nacht wählst du ein Vorbild. Solange es lebt, gehörst du zum Dorf. Stirbt es, wirst du Werwolf und jagst mit dem Rudel.",
  bild:bild("wildeskind"), farbe:"#7b5a36",
  wach:{ nacht:"erste", folge:40, ruf:"Wildes Kind, wach auf und öffne die Augen. Wer ist dein Vorbild?", zu:"Wildes Kind, schließ die Augen und schlaf ein.", tun:"vorbild", zahl:1, ziel:"andere" },
  tod:null, hinweis:"Stirbt das Vorbild, wacht das Kind ab der nächsten Nacht mit den Werwölfen auf und gewinnt mit ihnen. Gib ihm heimlich ein Zeichen, aber sag es nie laut." },

{ id:"wolfshund", name:"Wolfshund", artikel:"der", mehrzahl:"Wolfshunde", ein:"der Wolfshund", team:"dorf", schachtel:C, anzahl:1,
  kurz:"Entscheidet selbst: Dorf oder Rudel.",
  lang:"In der ersten Nacht entscheidest du, ob du zum Dorf oder zu den Werwölfen gehörst. Das gilt bis zum Ende.",
  bild:bild("wolfshund"), farbe:"#5e6a3a",
  wach:{ nacht:"erste", folge:42, ruf:"Wolfshund, wach auf und öffne die Augen. Dorf oder Rudel, wohin gehörst du?", zu:"Wolfshund, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"selbst" },
  tod:null, hinweis:"Nicken heißt Rudel, Kopfschütteln heißt Dorf. Beim Rudel trag ihn als Werwolf ein, dann wacht er gleich mit den Werwölfen auf. Die Wahl gilt bis zum Schluss." },

{ id:"schwestern", name:"Schwester", artikel:"die", mehrzahl:"Schwestern", ein:"eine der Schwestern", team:"dorf", schachtel:C, anzahl:2,
  suche:["Zwei Schwestern","Die zwei Schwestern"],
  kurz:"Zwei, die sich blind vertrauen.",
  lang:"Ihr seid zu zweit und erkennt euch in der ersten Nacht. So weißt du von Anfang an, wem du trauen kannst.",
  bild:bild("schwestern"), farbe:"#7f8fb0",
  wach:{ nacht:"erste", folge:37, ruf:"Schwestern, wacht auf. Öffnet die Augen und erkennt euch.", zu:"Schwestern, schließt die Augen und schlaft ein.", tun:"nurwach", zahl:2, ziel:"selbst" },
  tod:null, braucht:"immer beide Karten",
  hinweis:"Lass den beiden ein paar Sekunden, sich zu finden. Mehr passiert nicht. In geübten Runden darfst du sie jede zweite Nacht kurz wecken." },

{ id:"brueder", name:"Bruder", artikel:"der", mehrzahl:"Brüder", ein:"einer der Brüder", team:"dorf", schachtel:C, anzahl:3,
  suche:["Drei Brüder","Die drei Brüder"],
  kurz:"Drei, die zusammenhalten.",
  lang:"Ihr seid zu dritt und erkennt euch in der ersten Nacht. Drei sichere Stimmen sind viel, wenn ihr euch nicht verratet.",
  bild:bild("brueder"), farbe:"#80633f",
  wach:{ nacht:"erste", folge:38, ruf:"Brüder, wacht auf. Öffnet die Augen und erkennt euch.", zu:"Brüder, schließt die Augen und schlaft ein.", tun:"nurwach", zahl:2, ziel:"selbst" },
  tod:null, braucht:"immer alle drei Karten",
  hinweis:"Lass den dreien ein paar Sekunden, sich zu finden. Mehr passiert nicht. Nur in großen Runden einsetzen." },

{ id:"fuchs", name:"Fuchs", artikel:"der", mehrzahl:"Füchse", ein:"der Fuchs", team:"dorf", schachtel:C, anzahl:1,
  kurz:"Schnuppert an drei Nachbarn zugleich.",
  lang:"Nachts zeigst du auf eine Person. Du erfährst, ob bei ihr oder ihren beiden Nachbarn ein Werwolf ist. Ist keiner dabei, verlierst du deine Gabe.",
  bild:bild("fuchs"), farbe:"#c0682a",
  wach:{ nacht:"jede", folge:32, ruf:"Fuchs, wach auf. Öffne die Augen und zeig stumm, wo du schnuppern willst.", zu:"Fuchs, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"alle", darfNichts:true },
  tod:null, hinweis:"Gemeint sind drei Leute: die gezeigte Person und ihre lebenden Nachbarn links und rechts. Ist mindestens ein Werwolf dabei, nick. Sonst schüttle den Kopf, dann ist die Gabe für immer weg. Zeig keine Karte. Weiter rufen, auch ohne Gabe." },

{ id:"baerenfuehrer", name:"Bärenführer", artikel:"der", mehrzahl:"Bärenführer", ein:"der Bärenführer", team:"dorf", schachtel:C, anzahl:1,
  suche:["Bär","Bärenbändiger"],
  kurz:"Sein Bär brummt, wenn ein Wolf danebensitzt.",
  lang:"Sitzt morgens direkt neben dir ein Werwolf, brummt dein Bär für alle hörbar. Du musst nur dafür sorgen, dass man dir glaubt.",
  bild:bild("baerenfuehrer"), farbe:"#6a4326", wach:null, tod:null,
  hinweis:"Wacht nachts nie auf. Seine Gabe wirkt am Morgen.",
  wann:{ morgen:"Nenn erst die Toten. Sitzt dann links oder rechts neben dem lebenden Bärenführer ein Werwolf, brumm laut wie ein Bär. Tote Nachbarn überspringst du. Wurde er selbst verwandelt, brummst du jeden Morgen." } },

{ id:"ritter", name:"Ritter mit der rostigen Klinge", artikel:"der", mehrzahl:"Ritter", ein:"der Ritter mit der rostigen Klinge", team:"dorf", schachtel:C, anzahl:1,
  suche:["Ritter der rostigen Klinge","Ritter mit dem verrosteten Schwert","Rostiger Ritter"],
  kurz:"Wer ihn frisst, holt sich den Rost.",
  lang:"Holen dich die Werwölfe, verletzt dein rostiges Schwert einen von ihnen. Er stirbt eine Nacht später.",
  bild:bild("ritter"), farbe:"#8f4f2c", wach:null, tod:"ritter",
  hinweis:"Wacht nachts nie auf.",
  wann:{ tod:"Haben ihn die Werwölfe geholt, such von ihm aus nach links den nächsten lebenden Werwolf. Der spielt den Tag noch mit und stirbt in der kommenden Nacht. Sag es erst am Morgen danach. Bei jedem anderen Tod passiert nichts." } },

{ id:"magd", name:"Ergebene Magd", artikel:"die", mehrzahl:"Ergebene Mägde", ein:"die ergebene Magd", team:"dorf", schachtel:C, anzahl:1, einmal:true,
  suche:["Magd","Dienerin"],
  kurz:"Übernimmt die Karte eines Verurteilten.",
  lang:"Verurteilt das Dorf jemanden, darfst du dich melden, bevor die Karte aufgedeckt wird. Du nimmst sie und spielst diese Rolle weiter.",
  bild:bild("magd"), farbe:"#8b4a72", wach:null, tod:null,
  hinweis:"Wacht nachts erst auf, wenn die übernommene Rolle gerufen wird.",
  wann:{ abstimmung:"Warte vor dem Aufdecken ein paar Sekunden. Meldet sich die Magd, zeigt sie ihre Karte und bekommt die des Toten, verdeckt. Trag die neue Rolle ein. Die Gabe ist wieder frisch. Eine verliebte Magd darf nicht tauschen." } },

{ id:"gaukler", name:"Gaukler", artikel:"der", mehrzahl:"Gaukler", ein:"der Gaukler", team:"dorf", schachtel:C, anzahl:1,
  suche:["Schauspieler"],
  kurz:"Spielt jede Nacht eine andere Rolle.",
  lang:"Drei Karten mit Gaben liegen offen in der Mitte. Jede Nacht nimmst du eine und hast ihre Gabe bis zur nächsten Nacht. Danach ist sie weg.",
  bild:bild("gaukler"), farbe:"#8a5a9c",
  wach:{ nacht:"jede", folge:12, ruf:"Gaukler, wach auf. Öffne die Augen und wähl stumm eine Karte aus der Mitte.", zu:"Gaukler, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"mitte", darfNichts:true },
  tod:null, braucht:"drei Karten für die Mitte",
  hinweis:"1. Der Gaukler zeigt auf eine der offenen Karten. 2. Lass ihn die Gabe gleich nutzen, oder ruf ihn, wenn sie an der Reihe ist. Sie gilt bis zur nächsten Nacht. 3. Nimm die Karte aus dem Spiel. Sind alle drei weg, ist er ein normaler Dorfbewohner.",
  wann:{ vorher:"Leg drei Karten mit Gaben offen in die Mitte, aber keinen Werwolf." } },

{ id:"richter", name:"Richter", artikel:"der", mehrzahl:"Richter", ein:"der Richter", team:"dorf", schachtel:C, anzahl:1, einmal:true,
  suche:["Stotternder Richter","Der stotternde Richter"],
  kurz:"Erzwingt einmal eine zweite Abstimmung.",
  lang:"In der ersten Nacht zeigst du der Spielleitung dein geheimes Zeichen. Machst du es bei einer Abstimmung, wird sofort noch einmal abgestimmt.",
  bild:bild("richter"), farbe:"#4d4f6e",
  wach:{ nacht:"erste", folge:35, ruf:"Richter, wach auf. Öffne die Augen und zeig mir dein geheimes Zeichen.", zu:"Richter, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"selbst" },
  tod:null, hinweis:"Merk dir das Zeichen, zum Beispiel ans Ohr fassen, und nick. Mehr passiert nachts nicht.",
  wann:{ abstimmung:"Achte bei der Abstimmung auf das geheime Zeichen des Richters. Siehst du es, folgt sofort eine zweite Abstimmung, ohne neue Aussprache. Nur einmal im Spiel." } },

{ id:"engel", name:"Engel", artikel:"der", mehrzahl:"Engel", ein:"der Engel", team:"allein", schachtel:C, anzahl:1,
  kurz:"Will gleich zu Beginn sterben.",
  lang:"Stirbst du bei der ersten Abstimmung oder in der ersten Nacht, gewinnst du sofort allein. Klappt das nicht, bist du ab dann ein normaler Dorfbewohner.",
  bild:bild("engel"), farbe:"#6fa3c0", wach:null, tod:"engel",
  hinweis:"Wacht nachts nie auf. Mit dem Engel beginnt das Spiel mit einem Tag und einer Abstimmung, erst danach kommt die erste Nacht.",
  wann:{ vorher:"Mit dem Engel beginnt ihr mit einem Tag: erst reden und abstimmen, dann die erste Nacht.",
    tod:"Starb der Engel bei der allerersten Abstimmung oder in der ersten Nacht, hat er allein gewonnen. Später zählt er zum Dorf." } },

{ id:"reineseele", name:"Reine Seele", artikel:"die", mehrzahl:"Reine Seelen", ein:"die reine Seele", team:"dorf", schachtel:C, anzahl:1,
  suche:["Offener Dorfbewohner"],
  kurz:"Alle wissen, dass sie zum Dorf gehört.",
  lang:"Deine Karte zeigt auf beiden Seiten einen Dorfbewohner. Jeder weiß, dass du unschuldig bist. Die Werwölfe wissen es auch.",
  bild:bild("reineseele"), farbe:"#c9b98f", wach:null, tod:null,
  hinweis:"Wacht nachts nie auf. Die Rolle ist von Anfang an für alle sichtbar.",
  wann:{ vorher:"Die reine Seele liegt offen. Sag ruhig laut, wer es ist." } },

{ id:"greis", name:"Verbitterter Greis", artikel:"der", mehrzahl:"Verbitterte Greise", ein:"der verbitterte Greis", team:"allein", schachtel:C, anzahl:1,
  suche:["Greis","Griesgram"],
  kurz:"Will eine Hälfte des Dorfes loswerden.",
  lang:"Das Dorf ist in zwei Gruppen geteilt. Sind alle aus der anderen Gruppe tot und du lebst, gewinnst du allein. Dir hilft nur dein Mundwerk.",
  bild:bild("greis"), farbe:"#77705f", wach:null, tod:null,
  hinweis:"Wacht nachts nie auf. Prüf nach jedem Tod, ob aus der anderen Gruppe noch jemand lebt.",
  wann:{ vorher:"Teil das Dorf laut in zwei Gruppen, am einfachsten nach Bank oder Tischseite. Jeder muss klar zu einer gehören." } },

// ---------- Die Gemeinde (nur mit den Gebäuden) ----------
{ id:"rabe", name:"Rabe", artikel:"der", mehrzahl:"Raben", ein:"der Rabe", team:"dorf", schachtel:D, anzahl:1,
  suche:["Schwarzer Rabe"],
  kurz:"Hängt jemandem zwei Stimmen an.",
  lang:"Jede Nacht darfst du jemanden anschwärzen. Diese Person beginnt die nächste Abstimmung mit zwei Stimmen gegen sich.",
  bild:bild("rabe"), farbe:"#3d4350",
  wach:{ nacht:"jede", folge:75, ruf:"Rabe, wach auf und öffne die Augen. Wen schwärzt du heute an?", zu:"Rabe, schließ die Augen und schlaf ein.", tun:"markieren", zahl:1, ziel:"alle", darfNichts:true },
  tod:null, braucht:"laut Heft die Gebäude, geht aber auch ohne",
  hinweis:"Die gewählte Person hat bei der nächsten Abstimmung schon zwei Stimmen gegen sich. Mit Gebäuden darf er keinen Vagabunden wählen.",
  wann:{ morgen:"Sag laut, an wessen Tür der Brief des Raben hängt.", abstimmung:"Wer den Brief des Raben hat, beginnt mit zwei Stimmen gegen sich." } },

{ id:"brandstifter", name:"Brandstifter", artikel:"der", mehrzahl:"Brandstifter", ein:"der Brandstifter", team:"dorf", schachtel:D, anzahl:1, einmal:true,
  suche:["Feuerteufel"],
  kurz:"Zündet einmal im Spiel ein Haus an.",
  lang:"Einmal im Spiel darfst du nachts ein Gebäude anzünden. Triffst du das Haus, in dem die Werwölfe gerade sind, stirbt einer von ihnen und ihr Opfer lebt.",
  bild:bild("brandstifter"), farbe:"#c2491d",
  wach:{ nacht:"jede", folge:77, ruf:"Brandstifter, wach auf. Öffne die Augen und zeig stumm, ob heute ein Haus brennt.", zu:"Brandstifter, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"alle", darfNichts:true },
  tod:null, braucht:"die Gebäude aus Die Gemeinde",
  hinweis:"Kopfschütteln heißt: heute nicht. Sonst merk dir das Haus, das geht nur einmal. Wohnt dort das Opfer der Werwölfe, lebt es, und der nächste Werwolf rechts von ihm stirbt.",
  wann:{ morgen:"Hat es gebrannt, nimm das Gebäude weg. Wer dort wohnte, lebt weiter, aber ohne Beruf." } },

// ---------- Zugabe in Charaktere (nur mit Neumond) ----------
{ id:"mystikerin", name:"Mystikerin", artikel:"die", mehrzahl:"Mystikerinnen", ein:"die Mystikerin", team:"dorf", schachtel:C, anzahl:1,
  suche:["Zigeunerin","Medium","Geisterfrau"],
  kurz:"Lässt die Toten antworten.",
  lang:"Nachts wählst du eine von vier Fragen und jemanden, der sie am Morgen laut stellt. Der erste Tote antwortet mit Ja oder Nein.",
  bild:bild("mystikerin"), farbe:"#3f5f8f",
  wach:{ nacht:"jede", folge:70, ruf:"Mystikerin, wach auf. Öffne die Augen. Willst du heute die Toten fragen?", zu:"Mystikerin, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"alle", darfNichts:true },
  tod:null, braucht:"die fünf Geisterkarten aus Neumond",
  hinweis:"1. Nickt sie, lies die vier Fragen einer Geisterkarte vor. 2. Sie wählt mit den Fingern eine Frage und zeigt auf die Person, die sie morgen stellt. 3. Die Karte ist danach verbraucht. Solange niemand tot ist, kann niemand antworten.",
  wann:{ morgen:"Hat die Mystikerin gewählt, liest die bestimmte Person die Frage laut vor. Wer als Erster gestorben ist, antwortet nur mit Ja oder Nein." } },

// ---------- Jubiläumsausgabe von 2026 ----------
{ id:"koloss", name:"Koloss", artikel:"der", mehrzahl:"Kolosse", ein:"der Koloss", team:"dorf", schachtel:J, anzahl:1,
  suche:["Riese"],
  kurz:"Reißt einen Werwolf mit in den Tod.",
  lang:"Holen dich nachts die Werwölfe, packst du mit letzter Kraft einen von ihnen und nimmst ihn mit.",
  bild:bild("koloss"), farbe:"#5c6470", wach:null, tod:"koloss",
  hinweis:"Wacht nachts nur auf, wenn ihn die Werwölfe geholt haben.",
  wann:{ tod:"Nur wenn ihn die Werwölfe geholt haben: Weck den Koloss und die Werwölfe noch in dieser Nacht. Der Koloss zeigt auf einen Werwolf, und der stirbt mit. Bei jedem anderen Tod passiert nichts." } },

{ id:"puppenspielerin", name:"Puppenspielerin", artikel:"die", mehrzahl:"Puppenspielerinnen", ein:"die Puppenspielerin", team:"dorf", schachtel:J, anzahl:1,
  suche:["Marionettenspielerin","Puppenspieler"],
  kurz:"Übersteht den ersten Biss, darf dann aber nicht mehr reden.",
  lang:"Beim ersten Angriff trifft es nur deine Puppe. Du lebst weiter und stimmst mit ab, sagst aber bis zum Ende kein Wort mehr.",
  bild:bild("puppenspielerin"), farbe:"#8c3f5e", wach:null, tod:null,
  hinweis:"Wacht nachts nie auf. Beim ersten Biss der Werwölfe stirbt sie nicht, bei allem anderen schon.",
  wann:{ morgen:"Haben die Werwölfe die Puppenspielerin zum ersten Mal gebissen, lebt sie. Sag, dass es nur die Puppe war. Ab jetzt darf sie nicht mehr sprechen, nur noch zeigen und abstimmen." } },

{ id:"aeffchen", name:"Neugieriges Äffchen", artikel:"das", mehrzahl:"Neugierige Äffchen", ein:"das neugierige Äffchen", team:"dorf", schachtel:J, anzahl:1, einmal:true,
  suche:["Affe","Äffchen"],
  kurz:"Schaut einmal so viele Karten an, wie es sich traut.",
  lang:"In einer Nacht deiner Wahl siehst du eine Karte nach der anderen an. Hör rechtzeitig auf: Triffst du auf einen Werwolf, stirbst du.",
  bild:bild("aeffchen"), farbe:"#9a6b3a",
  wach:{ nacht:"jede", folge:28, ruf:"Neugieriges Äffchen, wach auf. Öffne die Augen. Willst du heute Karten ansehen?", zu:"Neugieriges Äffchen, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"andere", darfNichts:true },
  tod:null, hinweis:"Kopfschütteln heißt: heute nicht. Sonst zeigst du eine Karte nach der anderen, bis es abwinkt. Bei einem Werwolf ist Schluss, und das Äffchen stirbt am Morgen. Trag das von Hand ein. Die Gabe gibt es nur in einer einzigen Nacht." },

{ id:"wolfsmutter", name:"Mächtige Wolfsmutter", artikel:"die", mehrzahl:"Mächtige Wolfsmütter", ein:"die mächtige Wolfsmutter", team:"wolf", schachtel:J, anzahl:1, wachtMit:"wolf",
  suche:["Wolfsmutter","Mutter der Wölfe"],
  kurz:"Nimmt zwei Leuten heimlich die Gabe.",
  lang:"Du jagst mit dem Rudel. In den ersten beiden Nächten nimmst du danach allein je einer Person ihre besondere Gabe.",
  bild:bild("wolfsmutter"), farbe:"#7a2338",
  wach:{ nacht:"jede", folge:53, ruf:"Mächtige Wolfsmutter, wach auf. Öffne die Augen und zeig stumm, wessen Gabe du nimmst.", zu:"Mächtige Wolfsmutter, schließ die Augen und schlaf ein.", tun:"nurwach", zahl:1, ziel:"nichtwolf", darfNichts:true },
  tod:null, hinweis:"Das wirkt nur in Nacht 1 und 2. Merk dir die Person: Ihre Gabe ist ab jetzt weg. Tippe sie an und schüttle den Kopf. Ruf ihre Rolle trotzdem weiter, sie bleibt dann liegen." },

// ---------- Eigene ----------
{ id:"eigene", name:"Eigene Rolle", artikel:"die", mehrzahl:"Eigene Rollen", ein:"eine besondere Rolle", team:"dorf", schachtel:E, anzahl:18,
  suche:["Andere Rolle","Sonstige"],
  kurz:"Eine Karte, die hier fehlt. Schläft nachts.",
  lang:"Für Hausregeln und fremde Karten. Die Spielleitung sagt dir, was du kannst.",
  bild:bild("eigene"), farbe:"#6b6252", wach:null, tod:null, hinweis:"Wacht nachts nie auf. Was die Karte kann, regelst du von Hand." },

{ id:"eigene_nacht", name:"Eigene Nachtrolle", artikel:"die", mehrzahl:"Eigene Nachtrollen", ein:"eine besondere Rolle", team:"dorf", schachtel:E, anzahl:18,
  suche:["Andere Nachtrolle","Sonstige"],
  kurz:"Eine Karte, die hier fehlt. Wacht nachts auf.",
  lang:"Für Hausregeln und fremde Karten. Du wirst jede Nacht geweckt. Die Spielleitung sagt dir, was du kannst.",
  bild:bild("eigene"), farbe:"#5a5570",
  wach:{ nacht:"jede", folge:65, ruf:"Die besondere Rolle wacht auf. Öffne die Augen und zeig stumm, was du willst.", zu:"Die besondere Rolle schließt die Augen und schläft ein.", tun:"nurwach", zahl:1, ziel:"alle", darfNichts:true },
  tod:null, hinweis:"Lass dir stumm zeigen, was passieren soll, und trag Tote oder Marken danach von Hand ein." }
];

WW.KARTE = {};
WW.KARTEN.forEach(k => { WW.KARTE[k.id] = k; });

// Aufrufe ohne eigene Karte. nur = erst rufen, wenn die Karte im Spiel ist
WW.ZUSATZRUFE = {
  verliebte: { id:"verliebte", name:"Die Verliebten", nur:"amor", nacht:"erste", folge:22,
    vorher:"Ich gehe jetzt einmal um euch herum. Wen ich antippe, den hat der Pfeil getroffen.",
    ruf:"Verliebte, öffnet die Augen und findet euch.", zu:"Verliebte, schließt die Augen und schlaft ein.", tun:"nurwach", zahl:2,
    hinweis:"Geh um alle herum und tippe nur die zwei an. Karten zeigen sie sich nicht." },
  verzauberte: { id:"verzauberte", name:"Die Verzauberten", nur:"floetenspieler", nacht:"jede", folge:82,
    vorher:"Ich gehe jetzt einmal um euch herum. Wen ich antippe, der hört die Flöte.",
    ruf:"Alle Verzauberten, öffnet die Augen und erkennt euch.", zu:"Verzauberte, schließt die Augen und schlaft ein.", tun:"nurwach", zahl:2,
    hinweis:"Tippe die zwei Neuen an. Dann öffnen alle bisher Verzauberten kurz die Augen." }
};

/* Offen, für alle sichtbar, zusätzlich zur Rolle. */
const beruf = (id, name, artikel, ort, kurz, dauer) => ({ id, name, artikel, ein:artikel + " " + name, amt:true, beruf:true, ort, schachtel:D, kurz, dauer, bild:null });
WW.AEMTER = {
  hauptmann: { id:"hauptmann", name:"Hauptmann", artikel:"der", mehrzahl:"Hauptleute", ein:"der Hauptmann", amt:true, schachtel:G, anzahl:1,
    kurz:"Seine Stimme zählt doppelt.",
    lang:"Das Dorf wählt dich am Tag. Deine Stimme zählt doppelt, bei Gleichstand entscheidest du. Stirbst du, bestimmst du, wer das Amt bekommt.",
    bild:bild("hauptmann"), farbe:"#d9a84e" },
  buettel: { id:"buettel", name:"Büttel", artikel:"der", mehrzahl:"Büttel", ein:"der Büttel", amt:true, schachtel:C, anzahl:1,
    kurz:"Verkündet morgens ein Ereignis.",
    lang:"Der Hauptmann ernennt dich und darf dich wieder absetzen. Jeden Morgen darfst du eine deiner Ereigniskarten laut vorlesen. Geht nur mit den Karten aus Neumond.",
    bild:bild("buettel"), farbe:"#3e5f96" },
  bauer: beruf("bauer","Bauer","der","Bauernhof","Ab der zweiten Runde wählen die Bauern den Hauptmann aus ihren Reihen.","immer"),
  beichtvater: beruf("beichtvater","Beichtvater","der","Kirche","Sieht am Tag einmal heimlich die Karte einer Person.","einmal"),
  quacksalber: beruf("quacksalber","Quacksalber","der","Bruchbude","Gibt jemandem einen verbrauchten Beruf zurück.","einmal"),
  lehrerin: beruf("lehrerin","Lehrerin","die","Schulhaus","Verbietet jeden Tag bis zu zwei Leuten das Abstimmen. Stimmt selbst nie ab.","immer"),
  baecker: beruf("baecker","Bäcker","der","Bäckerei","Öffnet kurz die Augen, gleich nachdem die Werwölfe eingeschlafen sind.","immer"),
  barbier: beruf("barbier","Barbier","der","Barbierladen","Schaltet am Tag einmal jemanden aus. War es kein Werwolf, geht er selbst mit.","einmal"),
  wirt: beruf("wirt","Wirt","der","Wirtshaus","Ist vor Werwölfen und Abstimmung sicher, bis durch seine Stimme jemand verurteilt wird.","immer"),
  vogt: beruf("vogt","Vogt","der","Haus des Vogts","Gibt frei gewordene Häuser an Vagabunden.","immer"),
  schlossherr: beruf("schlossherr","Schlossherr","der","Herrensitz","Begnadigt einmal eine verurteilte Person, auch sich selbst.","einmal"),
  vagabund: beruf("vagabund","Vagabund","der","kein Haus","Hat keinen Beruf. Lehrerin, Barbier, Rabe und Brandstifter können ihm nichts tun.","immer")
};

// Ab wie vielen Leuten eine Karte dazukommt (REGELN.md Abschnitt 2), nur Grundspiel, ohne den Dieb
const AB = {
  einsteiger: { seherin:3, hexe:7, jaeger:9, amor:20, blinzel:22 },
  klassisch:  { seherin:3, hexe:6, jaeger:7, amor:9, blinzel:16 },
  voll:       { seherin:3, hexe:6, jaeger:7, amor:9, blinzel:11 }
};
const ART = a => Object.prototype.hasOwnProperty.call(AB, a) ? a : "klassisch";

WW.kartenVorschlag = function(n, art){
  n = Math.round(Number(n)) || 0;
  if (n < 3) return n > 0 ? { dorf:n } : {};
  art = ART(art);
  const r = { wolf: n < 8 ? 1 : n < 12 ? 2 : n < 18 || (n === 18 && art === "einsteiger") ? 3 : 4 };
  let rest = n - r.wolf;
  for (const k in AB[art]) if (n >= AB[art][k]) { r[k] = 1; rest--; }
  if (rest > 0) r.dorf = rest;
  return r;
};

WW.istWolfsrunde = id => { const k = WW.KARTE[id]; return !!k && (k.id === "wolf" || k.wachtMit === "wolf"); };

WW.kartenPruefen = function(auswahl, n){
  const a = auswahl || {}, z = id => Number(a[id]) || 0, aus = [];
  const sag = (ernst, text) => aus.push({ ernst, text });
  let summe = 0, woelfe = 0;
  WW.KARTEN.forEach(k => {
    summe += z(k.id); if (WW.istWolfsrunde(k.id)) woelfe += z(k.id);
    if (z(k.id) > k.anzahl) sag(false, k.name + ": In der Schachtel " + (k.anzahl === 1 ? "liegt nur eine Karte." : "liegen nur " + k.anzahl + " Karten."));
  });
  const soll = n + (z("dieb") ? 2 : 0);
  if (summe < soll) sag(true, soll - summe === 1 ? "Es fehlt noch eine Karte." : "Es fehlen noch " + (soll - summe) + " Karten.");
  if (summe > soll) sag(true, summe - soll === 1 ? "Eine Karte ist zu viel." : (summe - soll) + " Karten sind zu viel.");
  if (z("dieb")) sag(false, "Mit dem Dieb kommen zwei Karten verdeckt in die Mitte.");
  if (!woelfe) sag(true, "Es ist kein Werwolf dabei.");
  else if (woelfe * 2 >= n) sag(true, "Das sind zu viele Werwölfe für so wenige Leute.");
  else if (n >= 5 && woelfe * 3 > n) sag(false, "Mit so vielen Werwölfen hat es das Dorf sehr schwer.");
  if (z("schwestern") === 1) sag(true, "Die Schwestern gibt es nur zu zweit.");
  if (z("brueder") && z("brueder") < 3) sag(true, "Die Brüder gibt es nur zu dritt.");
  if (z("weisserwolf") && woelfe < 2) sag(false, "Der weiße Werwolf braucht mindestens einen anderen Werwolf.");
  if (z("brandstifter")) sag(false, "Der Brandstifter braucht die Gebäude aus Die Gemeinde.");
  if (z("mystikerin")) sag(false, "Die Mystikerin braucht die Geisterkarten aus Neumond.");
  return aus;
};

const glatt = s => String(s || "").toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss").replace(/[^a-z0-9]/g,"");
WW.karteSuchen = function(text){
  const t = glatt(text); if (!t) return WW.KARTEN.slice();
  return WW.KARTEN.filter(k => [k.name, k.mehrzahl].concat(k.suche || []).some(s => glatt(s).includes(t)));
};

if (typeof module !== "undefined" && module.exports) module.exports = WW;
})();
