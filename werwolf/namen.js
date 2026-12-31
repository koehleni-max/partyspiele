/* Namen einsprechen und eintippen. Drei Teile, jeder für sich prüfbar:
     WW.NAMEN.verstehe(saetze, opt)   gehörte Sätze -> [{name, roh, art:"bekannt|verhoert|neu", doppelt?}] und Befehle; reine Logik, läuft auch in node
     WW.NAMEN.Zettel(bekannte)        die wachsende Namensliste: nimmt Zwischenergebnisse an, ohne je etwas doppelt einzutragen; Ändern und Löschen halten
     WW.NAMEN.Mikrofon(zettel, opt)   Spracherkennung des Browsers; opt.Erkennung = nachgemachte Erkennung für Tests
   Die Erkennung liefert je nach Handy sehr verschieden: am PC wachsende Sätze, unter Android gern jeden Zwischenstand als "endgültig".
   Darum wird bei jedem Ereignis die GANZE Sitzung neu gelesen, statt Stücke anzuhängen. */
(function () {
  "use strict";
  const G = typeof window !== "undefined" ? window : globalThis, WW = G.WW = G.WW || {};
  const HOECHST = 18, LAENGE = 22;

  // Bekannte Namen zuerst, dann grob nach Häufigkeit: die Reihenfolge entscheidet bei Gleichstand
  const VORNAMEN = (
    "Anto Marven Maik Saskia Kirill Cindy Lena Leon Lea Lukas Laura Lisa Jan Julia Jonas Jana Tim Tobias Tom Tina Max Maria Marie Markus Michael Marco Martin Melanie Mia Sarah Sven Sophie Stefan Sandra Sabrina " +
    "Anna Alexander Andreas Anja Anne Alina Annika Alex Andrea Ben Benjamin Bianca Bernd Christian Christina Chris Christopher Carina Daniel David Dennis Dominik Diana Daniela Elias Emma Emily Eva Erik Elena " +
    "Felix Florian Fabian Finn Franziska Frank Fabienne Hannah Hanna Heike Holger Isabell Isabel Ines Ingo Jessica Jennifer Johanna Johannes Julian Jakob Janine Jasmin Jens Jörg Jürgen Joachim Josef Katharina " +
    "Kevin Kathrin Katrin Katja Kai Kim Klaus Karin Kerstin Lara Luca Leonie Lennart Louis Luisa Linda Linus Matthias Manuel Marcel Mario Marvin Miriam Moritz Maximilian Mona Monika Manuela Nico Nicolas Nicole " +
    "Nina Niklas Nadine Nils Noah Natalie Nadja Oliver Olaf Olivia Patrick Paul Paula Philipp Pia Peter Petra Pascal Ralf Rebecca Robin Robert Rene René Ricarda Sebastian Simon Simone Sabine Silke Susanne " +
    "Stefanie Steffen Selina Silvia Thomas Theresa Tanja Timo Till Thorsten Torsten Theo Tamara Ute Uwe Ulrike Ulrich Ursula Vanessa Vincent Verena Viktoria Viktor Valentin Vivien Volker Wolfgang Walter Werner " +
    "Wiebke Wilhelm Yannick Yvonne Yasmin Yannik Yusuf Zoe Zoé Aaron Achim Adrian Agnes Aileen Aisha Albert Alessandro Alessia Alexandra Alfred Ali Alicia Amelie Amir Andre André Angela Angelika Angelina Anke " +
    "Annalena Annemarie Annette Anneke Anton Antonia Antonio Armin Arne Arno Arthur Astrid Aylin Ayse Barbara Bastian Beate Beatrice Benedikt Benno Berta Bettina Birgit Bjarne Björn Boris Brigitte Britta Bruno " +
    "Burak Burkhard Can Carl Carla Carlos Carmen Carola Caroline Carolin Carsten Celina Celine Cem Charlotte Chantal Chiara Christa Christel Christiane Christine Christoph Clara Claudia Clemens Colin Constantin " +
    "Cora Cornelia Corinna Damian Daria Deborah Denise Deniz Detlef Dieter Dietmar Dirk Dilara Dora Doris Dorothea Edda Edgar Eileen Eike Elif Elisa Elisabeth Elke Ella Ellen Emil Emilia Emre Enno Enrico Erich " +
    "Erika Ernst Esra Esther Eugen Evelyn Ewald Fatih Fatma Felicitas Ferdinand Fiona Frauke Frederik Friederike Friedrich Fritz Frieda Fynn Gabi Gabriel Gabriele Georg Gerald Gerd Gerhard Gero Gertrud Gina " +
    "Gisela Giulia Greta Gregor Gudrun Günter Günther Guido Gustav Hakan Hanno Hans Harald Harry Hartmut Hasan Heidi Heiko Heiner Heinrich Heinz Helena Helene Helga Helmut Hendrik Henning Henri Henrik Henry " +
    "Herbert Hermann Hilde Horst Hubert Hugo Ibrahim Ida Igor Ilona Imke Ingrid Inga Inka Irene Irina Iris Isabella Ivan Ivonne Jacqueline Jaqueline Jannik Janik Jannis Janina Jason Jenny Jeremy Jessika Jette " +
    "Joana Joel Jochen Jolina Jonathan Jona Jörn Joris Joshua Josephine Josefine Judith Jule Juliane Julius Justin Justus Jutta Karl Karla Karolin Karsten Katarina Kathleen Kathi Kira Kirsten Kilian Klara " +
    "Konrad Konstantin Korbinian Kristin Kristina Kurt Lars Larissa Laurin Laurenz Leah Leandro Leif Leila Leonard Leonardo Leonhard Leopold Levi Levin Lia Liam Lian Lilli Lilly Lina Lino Lorena Lorenz Lothar " +
    "Lotta Lotte Luana Lucas Lucia Lucie Ludwig Luis Luise Luka Luke Lutz Lydia Madeleine Magdalena Mike Maja Maya Malte Mandy Manfred Mara Marc Marcus Mareike Margit Margarete Mariam Marian Marina Marion " +
    "Marius Mark Marko Marleen Marlene Marlon Marta Martha Martina Mathilda Mats Mattis Maurice Mehmet Meike Merle Merlin Mert Mila Milan Milena Mira Mirco Mirko Mohamed Muhammed Murat Mustafa Naomi Natalia " +
    "Natascha Nathalie Nele Nelly Nela Nick Nicklas Nikolas Niko Nikolai Noel Nora Norbert Norman Ole Oskar Oscar Otto Pamela Patricia Patrizia Pauline Pavel Philip Phillip Pierre Rafael Raphael Rainer Ramona " +
    "Raphaela Regina Regine Reiner Reinhard Renate Riccardo Richard Rico Rita Roland Rolf Roman Romy Ronald Ronny Rosa Rosalie Rosemarie Roswitha Rüdiger Rudi Rudolf Ruben Ruth Sam Samira Samuel Samantha Sandro " +
    "Sarina Sascha Selin Selma Sergej Severin Sibylle Siegfried Sigrid Silas Sina Sinan Sofia Sofie Sonja Sophia Sören Stella Stephan Stephanie Svenja Svea Swantje Sybille Sylvia Tabea Tamer Tarik Tatjana " +
    "Teresa Thea Thilo Tilo Theodor Thore Timm Tino Tomas Toni Tristan Udo Ulf Uli Ulla Valentina Valerie Vera Veronika Victoria Vito Waldemar Waltraud Wendy Wenke Willi William Winfried Xaver Xenia Yara Yunus " +
    "Malik Enes Emir Emin Mika Milo Timon Jonah Jamal Omar Yasin Ilyas Aras Arda Ayla Azra Leyla Layla Zeynep Emine Hatice Meryem Nur Selim Serkan Sinem Tolga Ufuk Umut Volkan Zehra Bilal Hamza Khaled Karim " +
    "Kerim Kemal Kaan Maike Mareen Maren Marit Merit Mette Neele Nike Pepe Pit Piet Phil Quentin Raik Ragnar Rasmus Ria Rike Rocco Romina Ronja Rosi Sammy Sandy Sandrine Sebi Sepp Seppi Schorsch Siggi Sigi " +
    "Steve Steven Stefano Susi Sue Swen Svetlana Sylvester Tammo Tessa Tilda Tilman Tilmann Tomke Tony Traudl Trudi Uschi Veit Vicky Vicki Wanda Werni Willy Wolf Wolfi Xander Yves Yvette Zita Alena Alica Alisa " +
    "Alva Amanda Amy Ana Anastasia Andi Andy Anika Annabel Annabell Anni Annie Antje Ariane Ava Basti Bea Benni Benny Betti Betty Bine Bo Cari Carlo Caro Cathrin Cathy Charlie Chrissi Chrissy Conni Conny Dana " +
    "Dani Danny Dario Dave Debbie Dilan Dimitri Dina Doro Eddi Eddy Eleni Eli Elli Elly Else Emmi Emmy Enzo Erwin Etienne Evi Fabio Fabi Feli Ferdi Flo Flora Francesca Francesco Franz Franzi Fred Freddy Frida " +
    "Friedel Gianni Gianluca Giovanni Gitta Gitti Giuseppe Hanni Hansi Hartwig Hedwig Heino Henrike Henriette Herta Ilka Ilse Ina Inge Ingeborg Irmgard Ilja Jacky Jamie Janis Janosch Jarne Jasper Jeanette " +
    "Jeannette Jerome Jessi Jessy Jim Jo Jockel Joe John Johnny Joni Jordan Jorg Jost Juli Juri Karo Kassandra Kathy Kati Keno Klemens Knut Kosta Larry Laurent Lasse Leni Lenja Lennard Lenny Leo Leona Leonora " +
    "Lexi Liane Liesel Lilian Lilith Lisbeth Lio Lola Lore Lou Lucy Lulu Lucien Madlen Magda Maggie Mai Malin Malina Manni Manu Marcella Margot Margret Marika Mathis Mathias Matteo Matti Matze Mattes Mael " +
    "Mechthild Melli Melissa Merve Micha Michi Michaela Michelle Mick Mickey Miguel Miri Mirjam Moni Momo Nancy Natalja Nena Nicki Nicky Niki Nikita Nikolaus Nino Nuri Olga Oli Olli Ollie Orlando Pablo Paddy " +
    "Pascale Patty Pauli Pedro Peer Penelope Percy Perry Philine Pina Rafa Ralph Ramon Randy Raoul Raul Reni Resi Rob Robby Robi Roger Rudolfo Rosina Salma Salome Sally Salvatore Sanne Sara Shirin Sila Simona " +
    "Sonny Stani Steffi Stefani Stephi Sunny Tamina Tanita Tarek Ted Tiana Tiffany Timmy Tine Titus Tobi Toby Tommi Tommy Trixi Ulli Urs Vali Vanni Viola Viviane Wladimir Yannic Yannis Yasemin Zara Zarah Zlatan Gerda Gesa Irma Edith Edeltraud Hannelore Lieselotte Margarethe Käthe Hermine Gaby Hanne Rudolph Gert Bert Berti Lukas "
  ).trim().split(/\s+/);

  // So kommen Namen aus der Erkennung zurück. Das geht vor der Liste: "Marvin" ist hier immer Marven.
  const FREUNDE = {
    Anto: "anto anton antho antoh antow ento hanto antoo antonn ando", Marven: "marven marvin marwin marwen marvyn mervin mervyn marven's marvins",
    Maik: "maik meik mike mayk maic maike's maiks mikes meick", Saskia: "saskia saskja sasskia zaskia saskias sasgia saschkia sascia",
    Kirill: "kirill kyrill cyrill kiril kyril cyril kirills krill kirrill kirille", Cindy: "cindy sindy cindi zindi sindi zindy cyndi cindys syndi cinti cindie",
  };
  // Zwei gehörte Wörter, die zusammen ein Freund sind
  const PAARE = { "an to": "Anto", "an toh": "Anto", "an tor": "Anto", "ann to": "Anto", "mar wen": "Marven", "mar wenn": "Marven", "ma wen": "Marven", "mai k": "Maik", "sas kia": "Saskia", "sask ja": "Saskia", "was kia": "Saskia", "das kia": "Saskia",
    "kira ill": "Kirill", "kir ill": "Kirill", "kiri l": "Kirill", "ki ril": "Kirill", "sin di": "Cindy", "sind die": "Cindy", "zin die": "Cindy", "sind i": "Cindy" };

  // Zusammengesetzte Vornamen, wie sie die Erkennung ohne Bindestrich liefert. Alles andere sind zwei Leute.
  const DOPPEL = ("Anna-Lena Anna-Maria Anna-Sophie Anna-Lisa Anna-Marie Anne-Marie Anne-Kathrin Anne-Sophie Ann-Kathrin Ann-Sophie Ann-Christin Eva-Maria Eva-Marie Lisa-Marie Lena-Marie Lea-Marie Lea-Sophie Marie-Luise Marie-Sophie Marie-Christin Marie-Theres " +
    "Sophie-Marie Rosa-Maria Mia-Sophie Emma-Sophie Hans-Peter Hans-Jürgen Hans-Dieter Hans-Georg Hans-Joachim Hans-Werner Karl-Heinz Karl-Josef Klaus-Dieter Klaus-Peter Heinz-Peter Heinz-Georg Franz-Josef Ernst-August Kai-Uwe Jan-Niklas Jan-Philipp Jan-Luca Jan-Hendrik " +
    "Tim-Luca Tim-Niklas Marc-André Marc-Andre Jean-Pierre Jean-Luc Kevin-Prince Leon-Noel Uwe-Jens Peter-Paul Wolf-Dieter Hans-Christian Horst-Dieter Sarah-Lena Anna-Lea").split(" ");
  const NACHNAMEN = new Set(("müller schmidt schmitt schmitz schneider fischer weber meyer meier maier mayer wagner becker schulz schulze hoffmann hofmann schäfer koch bauer richter klein wolf schröder neumann schwarz zimmermann braun krüger hartmann lange krause werner lehmann " +
    "köhler huber kaiser fuchs lang scholz weiß jung hahn schubert vogel keller günther berger winkler roth beck lorenz baumann franke albrecht schuster simon böhm winter kraus schumacher krämer vogt stein jäger sommer groß seidel brandt haas schreiber graf dietrich ziegler kuhn kühn pohl engel horn busch bergmann voigt sauer pfeiffer").split(" "));
  // Wörter, die beim Aufzählen, am Biertisch und aus der Musik mitkommen und nie ein Name sind
  const LAERM = new Set(("und u oder sowie plus dann danach als nächstes nächster nächste also ähm äh ähn öh öhm hm hmm mhm aha oh ah ach ja jap jo joa jau nein nee nö ne na nicht nichts kein keine okay ok gut genau so super passt fertig stopp stop halt ende punkt komma " +
    "der die das den dem des ein eine einen einer eines mein meine meinen dein deine sein seine ihr ihre unser unsere wir ich du er sie es man mir mich dir dich uns euch " +
    "ist sind war bin bist seid hat habe haben haben's gibt gibt's heißt heiße heißen kommt kommen spielt spiele spielen macht mach machen mal sagt sag sage schreib schreibe nimm sitzt sitzen steht " +
    "hier da dort drüben daneben neben links rechts vorne hinten jetzt noch auch dabei mit ohne für von vom zu zum zur im in an am auf aus bei nach vor wie was wer wo wen warum weil dass wenn aber doch schon nur sehr mehr viel alle alles beide heute gleich " +
    "bitte danke moment warte sekunde mikrofon handy fernseher musik licht bier biere prost schnaps wasser cola flasche glas runde karte karten rolle rollen werwolf werwölfe wolf dorf spiel spieler spielerin mitspieler mitspielerin leute namen name person personen gast gäste freund freunde freundin " +
    "hallo hey hi leiser ruhe laut lauter sorry entschuldigung mist scheiße quatsch egal ganz richtig falsch silvester neujahr party uhr eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf erste erster letzte letzter zuletzt außerdem natürlich schatz " +
    "herr frau tür stuhl tisch bank bänke küche klo toilette essen trinken lied test hören hörst höre youtube spotify jarvis google").split(" "));
  // Kleingeschrieben sind das gewöhnliche Wörter, großgeschrieben Namen
  const NUR_GROSS = new Set("ernst rosa mark kai can will mai till jo bo eli kim jost sue lang wolf lore sonny sunny amy fred bea mick lou ali ole merle ina ida heide viola herta else mal ben rob tom tim tine pit per nur ada".split(" "));
  const ANREDE = new Set("onkel tante oma opa omi opi papa mama mutti vati mami papi cousin cousine".split(" "));
  const WEG = new Set("löschen gelöscht weg wegmachen streichen gestrichen zurück rückgängig raus entfernen".split(" "));
  const OHNE = new Set("lösche streiche entferne ohne".split(" "));
  const NOCHMAL = new Set("zweite zweiter zweiten zweites andere anderer anderen weitere weiterer weiteren".split(" "));

  const klein = (s) => String(s || "").toLowerCase().normalize("NFC");
  const falte = (s) => klein(s).replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
  const gross = (s) => klein(s).replace(/(^|[\s-])(\S)/g, (m, a, b) => a + b.toUpperCase());
  const kuerze = (s, n) => { if (s.length <= n) return s; const k = s.slice(0, n + 1), i = Math.max(k.lastIndexOf(" "), k.lastIndexOf("-")); return (i > 2 ? k.slice(0, i) : s.slice(0, n)).replace(/[\s-]+$/, ""); };
  const sauber = (s) => kuerze(String(s || "").replace(/[<>\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim(), LAENGE);

  // Klang statt Schreibweise: Meik = Maik, Philip = Filipp, Thorsten = Torsten, Yannick = Jannik
  function laut(s) {
    return falte(s.replace(/ä/gi, "e").replace(/ö/gi, "oe").replace(/ü/gi, "i")).replace(/sch/g, "S").replace(/ch/g, "X").replace(/ph/g, "f").replace(/th|dt/g, "t").replace(/tz|ts/g, "z").replace(/ck/g, "k").replace(/qu/g, "kw").replace(/x/g, "ks")
      .replace(/c(?=[eiy])/g, "z").replace(/c/g, "k").replace(/z/g, "s").replace(/(?:e|a)(?:i|y)/g, "A").replace(/^y(?=[aeou])/, "j").replace(/ie|y/g, "i").replace(/ou/g, "u").replace(/v/g, "w").replace(/([aeiou])h/g, "$1").replace(/X/g, "k").replace(/(.)\1+/g, "$1");
  }
  const weich = (s) => s.replace(/d/g, "t").replace(/b/g, "p").replace(/g/g, "k").replace(/f/g, "w");
  function abstand(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9;
    let v = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; }
    return v[b.length];
  }

  const LISTE = [...new Set(VORNAMEN)].map((name, rang) => ({ name, f: falte(name), l: laut(name), rang }));
  const GENAU = new Map(); LISTE.forEach((e) => { if (!GENAU.has(e.f)) GENAU.set(e.f, e.name); });
  const EXAKT = new Map(LISTE.map((e) => [klein(e.name), e.name]));
  const FREUND = new Map(); for (const n in FREUNDE) FREUNDE[n].split(" ").forEach((w) => FREUND.set(falte(w), n));
  const DOPPELT = new Map(DOPPEL.map((d) => [falte(d), d]));

  // Ähnlich klingende Namen, beste zuerst: [{name, d}] mit d = 0 (gleicher Klang) bis 2
  function aehnlich(wort, bekannte, wieviele) {
    const f = falte(wort), l = laut(wort), w = weich(l), aus = [], da = new Set();
    const pruefe = (name, nf, nl, rang) => {
      if (da.has(name)) return;
      let d = nl === l ? 0 : weich(nl) === w ? 0.4 : Math.min(abstand(l, nl, 2), abstand(f, nf, 2) + 0.3);
      if (d && nl[0] !== l[0] && weich(nl)[0] !== w[0]) d += 1;
      if (d <= 2.4) { da.add(name); aus.push({ name, d, rang }); }
    };
    (bekannte || []).forEach((n) => pruefe(n, falte(n), laut(n), -10));
    LISTE.forEach((e) => pruefe(e.name, e.f, e.l, e.rang));
    aus.sort((a, b) => a.d - b.d || a.rang - b.rang);
    return aus.slice(0, wieviele || 6);
  }

  const grossAnfang = (w) => w[0] !== w[0].toLowerCase();

  // Ein Wort deuten: {name, art} oder null (Lärm). grob = noch unsicheres Zwischenergebnis, da nur genaue Treffer
  function deute(wort, bekannte, grob, alleKlein) {
    const f = falte(wort), k = klein(wort); if (!f || /^\d+$/.test(f)) return null;
    if (FREUND.has(f)) { const n = FREUND.get(f); return { name: n, art: falte(n) === f ? "bekannt" : "verhoert" }; }
    const eigen = (bekannte || []).find((b) => falte(b) === f); if (eigen) return { name: eigen, art: "bekannt" };
    if (/-/.test(wort)) {                                                          // Anna-Lena, aber auch erfundene Doppelnamen
      if (DOPPELT.has(f)) return { name: DOPPELT.get(f), art: "bekannt" };
      const t = wort.split("-").filter(Boolean).map((x) => deute(x, bekannte, true, alleKlein));
      if (t.length === 2 && t[0] && t[1]) return { name: t.map((x) => x.name).join("-"), art: "bekannt" };
      return grob || !grossAnfang(wort) ? null : { name: sauber(gross(wort)), art: "neu" };
    }
    if (ANREDE.has(k)) return { name: gross(wort), art: "bekannt", anrede: true };
    const hoch = alleKlein || grossAnfang(wort);
    if (GENAU.has(f) && (grossAnfang(wort) || !NUR_GROSS.has(k)) && !(LAERM.has(k) && !GENAU.has(f))) return { name: EXAKT.get(k) || GENAU.get(f), art: "bekannt" };
    if (DOPPELT.has(f)) return { name: DOPPELT.get(f), art: "bekannt" };
    if (LAERM.has(k) || !hoch || f.length < 2) return null;
    if (/s$/.test(f) && GENAU.has(f.slice(0, -1)) && f.length > 4) return { name: GENAU.get(f.slice(0, -1)), art: "verhoert" };   // "Lenas"
    if (grob) return null;
    const a = aehnlich(wort, bekannte, 1)[0];
    if (a && (a.d <= 0.4 || (a.d <= 1 && f.length >= 5) || (a.d <= 1.3 && a.rang < 0 && f.length >= 4))) return { name: a.name, art: "verhoert" };
    for (let i = 3; i <= f.length - 3; i++) if (GENAU.has(f.slice(0, i)) && GENAU.has(f.slice(i))) return { zwei: [GENAU.get(f.slice(0, i)), GENAU.get(f.slice(i))] };   // "Timjonas"
    return alleKlein ? null : { name: sauber(gross(wort)), art: "neu" };
  }

  /* saetze: [{text, fest}] oder Texte. Jeder Satz ist eine Sprechpause. Ergebnis: Folge von Schritten
     {tu:"dazu", name, roh, art, nochmal} | {tu:"weg"} (den zuletzt genannten) | {tu:"weg", name} | {tu:"alles_weg"} */
  function schritte(saetze, opt) {
    const o = opt || {}, bek = o.bekannte || [], aus = [];
    (Array.isArray(saetze) ? saetze : [saetze]).forEach((satz) => {
      const text = typeof satz === "string" ? satz : satz.text, grob = !!(satz && satz.fest === false);
      const teile = String(text || "").normalize("NFC").replace(/[“”„"!?:()\[\]…*]/g, " ").replace(/([.,;\n/&+])/g, " , ").replace(/\s[-–]\s/g, " , ").split(/\s+/).filter(Boolean);
      const alleKlein = teile.join("") === klein(teile.join(""));
      let vorher = null, nochmal = false, ohne = false;                              // vorher = Name direkt davor, ohne Trennung
      for (let i = 0; i < teile.length; i++) {
        const w = teile[i], k = klein(w), n = teile[i + 1], nk = klein(n);
        if (w === ",") { vorher = null; continue; }
        if (k === "und" || k === "u") { vorher = null; continue; }
        if ((k === "alles" || k === "alle") && WEG.has(nk)) { aus.push({ tu: "alles_weg" }); i++; vorher = null; continue; }
        if (k === "kommt" && nk === "nicht" && vorher) { aus.push({ tu: "weg", name: vorher.name }); i++; vorher = null; continue; }
        if (WEG.has(k)) { aus.push({ tu: "weg" }); vorher = null; continue; }
        if (OHNE.has(k)) { ohne = true; vorher = null; continue; }
        if (NOCHMAL.has(k) || (k === "noch" && /^(ein|eine|einen|einer|mal)$/.test(nk || ""))) { nochmal = true; vorher = null; continue; }
        // zwei Wörter, ein Freund ("An Toh"); "sind die" nur, wenn es nicht "das sind die Namen" heißt
        const paar = n && PAARE[k + " " + nk];
        if (paar && (paar !== "Cindy" || nk !== "die" || (i > 0 && !/^(das|hier|es|wir|dann|dabei|heute|da|,)$/.test(klein(teile[i - 1])) && !(teile[i + 2] && LAERM.has(klein(teile[i + 2])) && !/^(und|,)$/.test(teile[i + 2]))))) {
          aus.push(ohne ? { tu: "weg", name: paar } : { tu: "dazu", name: paar, roh: w + " " + n, art: "verhoert", nochmal }); nochmal = ohne = false; vorher = null; i++; continue;
        }
        // Lena M. / Lena Müller: gehört zum Namen davor. Einzelbuchstaben am Satzende nur, wenn sie groß sind
        if (vorher && !vorher.zusatz && /^[A-ZÄÖÜ]$/.test(w)) { vorher.name = sauber(vorher.name + " " + w + "."); vorher.roh += " " + w; vorher.zusatz = true; if (n === ",") i++; continue; }
        if (vorher && !vorher.zusatz && NACHNAMEN.has(k) && grossAnfang(w) && !FREUND.has(falte(w))) { vorher.name = sauber(vorher.name + " " + gross(w)); vorher.roh += " " + w; vorher.zusatz = true; continue; }
        const d = deute(w, bek, grob, alleKlein);
        if (!d) { if (!LAERM.has(k)) vorher = null; if (LAERM.has(k)) vorher = k === "kommt" ? vorher : null; continue; }
        if (d.zwei) { d.zwei.forEach((x) => aus.push({ tu: "dazu", name: x, roh: w, art: "verhoert" })); vorher = null; continue; }
        if (ohne) { aus.push({ tu: "weg", name: d.name }); ohne = nochmal = false; vorher = null; continue; }
        // Anna Lena ohne Pause ist Anna-Lena; Onkel Heinz ist einer
        if (vorher && !vorher.zusatz && !vorher.teile && !vorher.anrede && DOPPELT.has(falte(vorher.name + d.name))) { const z = DOPPELT.get(falte(vorher.name + d.name)); vorher.teile = [vorher.name, d.name]; vorher.name = z; vorher.roh += " " + w; continue; }
        if (vorher && vorher.anrede && !d.anrede) { vorher.name = sauber(vorher.name + " " + d.name); vorher.roh += " " + w; vorher.anrede = false; vorher.zusatz = true; continue; }
        vorher = { tu: "dazu", name: d.name, roh: w, art: d.art, nochmal, anrede: !!d.anrede }; nochmal = false;
        aus.push(vorher);
        if (k === "kommt") vorher = null;
      }
    });
    return aus;
  }
  // Nur die Namen, der Reihe nach, Löschbefehle schon ausgeführt (für Tests und fürs Tippfeld)
  function verstehe(saetze, opt) { const z = Zettel((opt || {}).bekannte); z.hoeren(saetze); z.fest(); return z.liste().map((p) => ({ name: p.name, roh: p.roh, art: p.art })); }

  // ---------------------------------------------------------------- Tippfeld: was getippt ist, bleibt wie getippt
  function ausFeld(text) {
    const teile = String(text || "").split(/[,;\n/&+]|\s+(?:und|u\.)\s+/i).map((s) => s.replace(/^\s*(?:und\s+)?|\s*$/gi, "").replace(/[.!?]+$/, "")).filter((s) => s.trim());
    const aus = [];
    teile.forEach((t) => {
      const w = t.split(/\s+/);
      const bekannt = w.filter((x) => GENAU.has(falte(x)) || FREUND.has(falte(x))).length;
      if (w.length >= 3 && bekannt >= 2) { verstehe(t).forEach((p) => aus.push(p.name)); return; }                 // mit dem Mikrofon der Tastatur gesprochen
      if (w.length === 2 && bekannt === 2 && !DOPPELT.has(falte(t)) && !ANREDE.has(klein(w[0])) && !NACHNAMEN.has(klein(w[1]))) { w.forEach((x) => aus.push(sauber(gross(x)))); return; }
      if (w.length === 2 && DOPPELT.has(falte(t))) { aus.push(DOPPELT.get(falte(t))); return; }
      aus.push(sauber(t === klein(t) ? gross(t) : t));
    });
    return aus.filter(Boolean);
  }
  function vorschlaege(anfang, ausser, bekannte, wieviele) {
    const f = falte(anfang), weg = new Set((ausser || []).map(falte)), aus = [], n = wieviele || 4;
    const nimm = (name) => { const x = falte(name); if (x && !weg.has(x) && aus.length < n) { weg.add(x); aus.push(name); } };
    if (!f) { (bekannte || []).forEach(nimm); Object.keys(FREUNDE).forEach(nimm); return aus; }
    (bekannte || []).filter((b) => falte(b).startsWith(f)).forEach(nimm);
    LISTE.filter((e) => e.f.startsWith(f)).forEach((e) => nimm(e.name));
    if (aus.length < n && f.length > 2) aehnlich(anfang, bekannte, 6).filter((a) => a.d <= 1).forEach((a) => nimm(a.name));
    return aus;
  }

  // ---------------------------------------------------------------- Zettel: die Liste selbst
  let zaehler = 0;
  const neueId = () => "n" + Date.now().toString(36) + (zaehler++).toString(36) + Math.random().toString(36).slice(2, 5);
  /* Fest eingetragene stehen in "grund". Was die laufende Hörsitzung sagt, wird bei jedem Ereignis neu daraufgerechnet; dieselbe
     Nennung behält dabei ihre Kennung, damit das Schild ruhig stehen bleibt. fest() übernimmt alles endgültig. */
  function Zettel(bekannte) {
    let grund = [], sicht = [], ids = [], saetze = [], ab = 0, letzter = null, letzterFest = null, melde = null, warnung = "", vorAllem = null;
    const bek = (bekannte || []).slice();
    const finde = (l, name) => l.find((p) => falte(p.name) === falte(name));
    const frei = (l, name) => { let n = name; for (let i = 2; finde(l, n); i++) n = kuerze(name, LAENGE - 3) + " " + i; return n; };
    const woerter = (s) => s.reduce((n, x) => n + x.text.split(/\s+/).filter(Boolean).length, 0);
    function kuerzeVorn(s) {                                                       // schon Übernommenes derselben Sitzung nicht noch einmal lesen
      let n = ab; const aus = [];
      s.forEach((x) => { const w = x.text.split(/\s+/).filter(Boolean); if (n >= w.length) { n -= w.length; return; } aus.push({ text: w.slice(n).join(" "), fest: x.fest }); n = 0; });
      return aus;
    }
    function rechne() {
      let l = grund.map((p) => p), z = 0; letzter = letzterFest; warnung = "";
      schritte(kuerzeVorn(saetze), { bekannte: bek }).forEach((s) => {
        if (s.tu === "alles_weg") { if (l.length) vorAllem = l.slice(); l = []; letzter = null; return; }
        if (s.tu === "weg") {
          const p = s.name ? finde(l, s.name) : (letzter && l.find((x) => x.id === letzter)) || l[l.length - 1];
          if (p) l = l.filter((x) => x !== p); letzter = l.length ? l[l.length - 1].id : null; return;
        }
        let schon = finde(l, s.name);
        // Marven sitzt schon da und jetzt fällt "Marvin": dann gibt es wohl wirklich beide
        const echt = schon && s.art === "verhoert" && !s.nochmal && falte(schon.roh || schon.name) !== falte(s.roh) && GENAU.get(falte(s.roh));
        if (echt && falte(echt) !== falte(s.name)) { s.name = echt; s.art = "bekannt"; schon = finde(l, echt); }
        if (schon && !s.nochmal) { letzter = schon.id; warnung = schon.name + " ist schon dabei"; return; }
        if (l.length >= HOECHST) { warnung = "Mehr als " + HOECHST + " Leute gehen nicht"; return; }
        const platz = z++; if (!ids[platz]) ids[platz] = neueId();
        const p = { id: ids[platz], name: schon ? frei(l, s.name) : s.name, roh: s.roh, art: s.art }; if (s.teile) p.teile = s.teile;
        l.push(p); letzter = p.id;
      });
      sicht = l; if (melde) melde(sicht);
    }
    const Z = {
      liste: () => sicht.map((p) => Object.assign({}, p)), warnung: () => warnung, bekannte: bek,
      beiAenderung(f) { melde = f; },
      setze(l) { Z.fest(); grund = (l || []).map((p) => Object.assign({}, p)); letzterFest = null; rechne(); },
      hoeren(s) { saetze = (Array.isArray(s) ? s : [s]).map((x) => (typeof x === "string" ? { text: x, fest: true } : { text: String(x.text || ""), fest: x.fest !== false })); rechne(); },
      // übernehmen; bleibt die Hörsitzung offen, geht es nach dem bisher Gehörten weiter
      fest(offen) { grund = sicht.slice(); letzterFest = letzter; ids = []; if (offen) ab = woerter(saetze); else { ab = 0; saetze = []; } rechne(); },
      dazu(name) { Z.fest(true); const n = sauber(name); if (!n) return null; if (grund.length >= HOECHST) { warnung = "Mehr als " + HOECHST + " Leute gehen nicht"; return null; }
        const p = { id: neueId(), name: frei(grund, n), roh: "", art: "getippt" }; grund.push(p); letzterFest = p.id; rechne(); return p; },
      aendere(id, name) { Z.fest(true); const n = sauber(name), i = grund.findIndex((p) => p.id === id); if (i < 0 || !n) return; const rest = grund.filter((p) => p.id !== id); grund[i] = { id, name: frei(rest, n), roh: grund[i].roh, art: "getippt" }; rechne(); },
      loesche(id) { Z.fest(true); const i = grund.findIndex((p) => p.id === id); if (i < 0) return null; const p = grund.splice(i, 1)[0]; if (letzterFest === id) letzterFest = grund.length ? grund[grund.length - 1].id : null; rechne(); return { p, i }; },
      zurueck(e) { Z.fest(true); grund.splice(Math.min(e.i, grund.length), 0, e.p); rechne(); },
      verschiebe(id, um) { Z.fest(true); const i = grund.findIndex((p) => p.id === id), j = i + um; if (i < 0 || j < 0 || j >= grund.length) return; const [p] = grund.splice(i, 1); grund.splice(j, 0, p); rechne(); },
      teile(id) { Z.fest(true); const i = grund.findIndex((p) => p.id === id); if (i < 0) return; const t = (grund[i].teile || grund[i].name.split(/[\s-]+/)).filter(Boolean); if (t.length < 2) return;
        const rest = grund.filter((p) => p.id !== id); const neu = []; t.forEach((n, k) => neu.push({ id: k ? neueId() : id, name: frei(rest.concat(neu), sauber(gross(n))), roh: "", art: "getippt" })); grund.splice(i, 1, ...neu); rechne(); },
      allesZurueck() { if (vorAllem) { const v = vorAllem; vorAllem = null; Z.setze(v); } }, kannAllesZurueck: () => !!vorAllem && !sicht.length,
      andere(id) { const p = sicht.find((x) => x.id === id); if (!p) return []; const aus = [], da = new Set(sicht.map((x) => falte(x.name)));
        const nimm = (n) => { n = sauber(n); if (n && !da.has(falte(n))) { da.add(falte(n)); aus.push(n); } };
        if (p.roh && !/\s/.test(p.roh)) nimm(gross(p.roh));
        aehnlich(p.roh || p.name, bek, 8).concat(aehnlich(p.name, bek, 8)).filter((a) => a.d <= 2).forEach((a) => nimm(a.name)); return aus.slice(0, 5); },
    };
    return Z;
  }

  // ---------------------------------------------------------------- Aus dem Ereignis der Erkennung Sätze machen
  /* Android meldet mit "continuous" oft: ["Anto"], ["Anto Marven"], ["Anto Marven Maik"] als drei endgültige Ergebnisse hintereinander.
     Fängt ein Ergebnis so an wie das vorige, ersetzt es dieses. Endgültige mit Zuversicht 0 sind dort noch Zwischenstände. */
  function saetzeAus(results) {
    const aus = [];
    for (let i = 0; i < results.length; i++) {
      const r = results[i], t = String((r[0] && r[0].transcript) || "").trim(); if (!t) continue;
      const v = aus[aus.length - 1], a = klein(t), b = v && klein(v.text);
      const fest = !!r.isFinal && !(r[0].confidence === 0 && i === results.length - 1);
      if (v && a.startsWith(b) && (a.length === b.length || /[\s,.-]/.test(a[b.length]) || !v.fest)) { v.text = t; v.fest = fest; }
      else if (v && b.startsWith(a) && !fest) { /* älterer, kürzerer Zwischenstand */ }
      else aus.push({ text: t, fest });
    }
    return aus;
  }

  // ---------------------------------------------------------------- Mikrofon
  const GRUND = {
    "not-allowed": "Das Mikrofon ist für diese Seite gesperrt. Tipp oben links neben der Adresse auf das Schloss und erlaube es, oder tipp die Namen ein.",
    "service-not-allowed": "Dieser Browser lässt das Einsprechen nicht zu. Öffne die Seite in Chrome oder tipp die Namen ein.",
    "audio-capture": "Ich finde kein Mikrofon. Vielleicht benutzt es gerade eine andere App.",
    "network": "Fürs Einsprechen braucht das Handy Internet. Die Namen gehen auch getippt.",
    "language-not-supported": "Dieses Handy versteht hier leider kein Deutsch. Die Namen gehen auch getippt.",
    "fehlt": "Dieser Browser kann nicht zuhören. Tipp unten ins Feld und nimm das Mikrofon der Tastatur, das geht genauso.",
    "still": "Ich höre nichts mehr und habe das Mikrofon ausgemacht. Tipp es an, wenn es weitergeht.",
  };
  function Mikrofon(zettel, opt) {
    const o = opt || {}, Art = o.Erkennung === undefined ? (G.SpeechRecognition || G.webkitSpeechRecognition) : o.Erkennung, STILL = o.still || 14000;
    let r = null, will = false, leer = 0, uhr = 0, seit = 0;
    const sag = (z, grund) => { if (o.zustand) o.zustand(z, grund ? GRUND[grund] || GRUND.fehlt : "", grund || ""); };
    const wache = () => { clearTimeout(uhr); if (will) uhr = setTimeout(() => M.aus("still"), STILL); };
    function los() {
      const e = new Art(); r = e; seit = Date.now(); let gehoert = false;
      e.lang = "de-DE"; e.continuous = true; e.interimResults = true; e.maxAlternatives = 1;
      e.onstart = () => { if (r === e && will) sag("an"); };
      e.onresult = (ev) => { if (r !== e) return; gehoert = true; leer = 0; wache(); const s = saetzeAus(ev.results); zettel.hoeren(s); if (o.text) o.text(s.map((x) => x.text).join(", ")); };
      e.onerror = (ev) => { if (r !== e) return; if (ev.error === "no-speech" || ev.error === "aborted") return; will = false; clearTimeout(uhr); r = null; zettel.fest(); sag("aus", GRUND[ev.error] ? ev.error : "network"); };
      e.onend = () => {                                                            // Android hört nach jeder Pause auf: unbemerkt weiter, solange der Knopf leuchtet
        if (r !== e) return; r = null; zettel.fest(); if (!will) return;
        if (!gehoert && Date.now() - seit < 700 && ++leer > 3) { M.aus("still"); return; }
        setTimeout(() => { if (will && !r) versuch(); }, gehoert ? 40 : 250);
      };
      e.start();
    }
    function versuch() { try { los(); } catch (x) { r = null; will = false; clearTimeout(uhr); sag("aus", "not-allowed"); } }
    const M = {
      kann: () => !!Art, an: () => will,
      ein() { if (will) return; if (!Art) { sag("aus", "fehlt"); return; } will = true; leer = 0; sag("start"); wache(); versuch(); },
      aus(grund) { const war = will; will = false; clearTimeout(uhr); const e = r; if (e) { try { e.stop(); } catch (x) { /* schon aus */ } setTimeout(() => { if (r === e) { r = null; try { e.abort(); } catch (x) { /* egal */ } zettel.fest(); } }, 1500); } else zettel.fest(); if (war || grund) sag("aus", grund); },
      um() { if (will) M.aus(); else M.ein(); },
    };
    return M;
  }

  WW.NAMEN = { HOECHST, LAENGE, LISTE: LISTE.map((e) => e.name), FREUNDE: Object.keys(FREUNDE), verstehe, schritte, ausFeld, vorschlaege, aehnlich, saetzeAus, Zettel, Mikrofon, falte, gross, sauber, neueId };
  if (typeof module !== "undefined" && module.exports) module.exports = WW;
})();
