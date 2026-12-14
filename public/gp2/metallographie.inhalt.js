// Inhalt GP II · metallographie (unverändert übernommen)
// ============================================================
// INHALT
// ============================================================
const META = {
"id": "stahl",
"file": "GP2_Metallographie_Stahl_Quiz.html",
"title": "Quiz: Umwandlungsverhalten von Stahl – GP II",
"subtitle": "Grundpraktikum MaWi II – Fe-Fe₃C-Diagramm, Perlit/Bainit/Martensit, ZTU, Wärmebehandlung, Metallografie & Vickers · TU Darmstadt",
"footer": "GP II · Versuch Metallografie Stahl"
};
const flashcards = [
{
"t": "Reines Eisen",
"q": "Welche Umwandlungen durchläuft reines Eisen beim Abkühlen?",
"a": "<strong>1536 °C<\/strong> Erstarrung: Schmelze → δ-Fe (krz)<br><strong>1392 °C (A4)<\/strong>: δ-Fe → γ-Fe (kfz)<br><strong>906 °C (A3)<\/strong>: γ-Fe → α-Fe (krz)<br><strong>769 °C (Tc)<\/strong>: paramagnetisches → ferromagnetisches α-Fe"
},
{
"t": "Reines Eisen",
"q": "Was sind Austenit und Ferrit?",
"a": "<strong>Austenit<\/strong> = kfz γ-Fe(-Mischkristall). <strong>Ferrit<\/strong> = krz α-Fe(-Mischkristall). Hochtemperatur-Ferrit heißt δ-Ferrit (ebenfalls krz)."
},
{
"t": "Reines Eisen",
"q": "Was war der A2-Punkt und warum ist er kaum sichtbar?",
"a": "Die <strong>Curie-Temperatur 769 °C<\/strong>: Übergang para → ferromagnetisch. Umwandlung <strong>2. Ordnung<\/strong> (keine latente Wärme) → nur schwach ausgeprägter Haltepunkt. A1 tritt bei reinem Eisen nicht auf."
},
{
"t": "Reines Eisen",
"q": "Was bedeuten Ac und Ar?",
"a": "A = <em>arrêt<\/em> (Haltepunkt). <strong>Ac<\/strong> = beim Erwärmen (<em>chauffage<\/em>), <strong>Ar<\/strong> = beim Abkühlen (<em>refroidissement<\/em>). Unterschied = <strong>thermische Hysterese<\/strong>, wächst mit der Heiz-/Abkühlgeschwindigkeit."
},
{
"t": "Fe-C-System",
"q": "Warum löst kfz-Austenit mehr Kohlenstoff als krz-Ferrit, obwohl kfz dichter gepackt ist?",
"a": "kfz besitzt <strong>große Oktaederlücken<\/strong>. Im krz sind die Oktaederlücken zwar zahlreicher, aber <strong>klein und gestaucht<\/strong> (in Würfelkantenrichtung) → starke Verzerrung, nur geringe Besetzung möglich. Die Tetraederlücken im krz werden aus energetischen Gründen nicht besetzt."
},
{
"t": "Fe-C-System",
"q": "Maximale C-Löslichkeiten im Eisen?",
"a": "<strong>kfz:<\/strong> 2,06 Gew.-% bei 1145 °C; 0,80 % bei 723 °C.<br><strong>krz:<\/strong> 0,1 % bei 1493 °C (δ); 0,02 % bei 723 °C; 0,00001 % bei RT."
},
{
"t": "Fe-C-System",
"q": "In welchen Formen liegt Kohlenstoff in Fe-Legierungen vor?",
"a": "Gelöst im Mischkristall oder ausgeschieden als <strong>Graphit<\/strong> (elementar) bzw. als <strong>Zementit Fe₃C<\/strong> (Karbid). → stabiles Fe-C- und metastabiles Fe-Fe₃C-System."
},
{
"t": "Fe-C-System",
"q": "Wann erstarrt eine Fe-C-Schmelze metastabil, wann stabil?",
"a": "<strong>Metastabil (Fe₃C):<\/strong> Karbidbildner Mn, Mo, Zr, V und <strong>schnelle Abkühlung<\/strong>.<br><strong>Stabil (Graphit):<\/strong> höhere C-Gehalte, Graphitbildner <strong>Si, Al, Ti, Ni<\/strong> und <strong>langsame<\/strong> Abkühlung. Langes Glühen zersetzt Fe₃C in Fe + Graphit."
},
{
"t": "Fe-C-System",
"q": "Wie unterscheiden sich Stahl und Gusseisen?",
"a": "<strong>Stahl:<\/strong> C < 2 Gew.-% (bis 2,06). <strong>Gusseisen:<\/strong> bis ca. 5 Gew.-% C. Relevant ist nur die Fe-reiche Seite bis <strong>6,67 % C (= 100 % Fe₃C)<\/strong>."
},
{
"t": "Fe-C-System",
"q": "Wie beeinflusst Kohlenstoff das Fe-Fe₃C-Diagramm?",
"a": "Liquidus sinkt bis zur eutektischen T (ABC). A3 (GOS) sinkt, A4 (NI) steigt → <strong>C erweitert das Austenitgebiet<\/strong> (austenitstabilisierend)."
},
{
"t": "Fe-C-System",
"q": "Wie lautet die eutektische Reaktion?",
"a": "Bei <strong>1147 °C<\/strong>: Schmelze (C: 4,3 %) → γ-MK (E: 2,06 %) + Fe₃C (F: 6,67 %). Das eutektische Gemenge heißt <strong>Ledeburit<\/strong>."
},
{
"t": "Fe-C-System",
"q": "Wie lautet die eutektoide Reaktion?",
"a": "Bei <strong>723 °C (A1, Linie PSK)<\/strong>: γ-MK (S: 0,8 %) → α-MK (P: 0,02 %) + Fe₃C (K: 6,67 %). Das Gemenge heißt <strong>Perlit<\/strong> (lamellar). Tritt bei C > 0,02 % auf."
},
{
"t": "Fe-C-System",
"q": "Was ist die peritektische Reaktion im Fe-C-System?",
"a": "Bei <strong>1493 °C<\/strong>: primär ausgeschiedene δ-MK + Schmelze → γ-MK. Für die weiteren Umwandlungen unlegierter Stähle meist ohne Bedeutung."
},
{
"t": "Fe-C-System",
"q": "Was sind Primär-, Sekundär- und Tertiärzementit?",
"a": "<strong>Primär:<\/strong> direkt aus der Schmelze (übereutektisch, längs DC). <strong>Sekundär:<\/strong> aus dem Austenit längs <strong>ES<\/strong> (sinkende C-Löslichkeit). <strong>Tertiär:<\/strong> aus dem Ferrit längs <strong>PQ<\/strong>."
},
{
"t": "Fe-C-System",
"q": "Was ist C45 und wie sieht sein Gleichgewichtsgefüge aus?",
"a": "Unlegierter Vergütungsstahl mit <strong>≈ 0,45 % C<\/strong> → <strong>untereutektoid<\/strong>. Langsam abgekühlt: <strong>voreutektoider Ferrit + Perlit<\/strong> (Hebelgesetz: ca. 55 % Perlit, 45 % Ferrit)."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Was passiert mit Ar3 und Ar1 bei schnellerer Abkühlung?",
"a": "Sie verschieben sich zu <strong>tieferen Temperaturen<\/strong> und fallen schließlich zum Haltepunkt <strong>Ar′<\/strong> zusammen. Ab der <strong>unteren kritischen Abkühlgeschwindigkeit<\/strong> wird Ar′ teilweise, dann ganz unterdrückt → Bainit/Martensit."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Was sind untere und obere kritische Abkühlgeschwindigkeit?",
"a": "<strong>Untere:<\/strong> ab hier wird die Perlitstufe (Ar′) erstmals (teilweise) unterdrückt, es entstehen Bainit/Martensit-Anteile. <strong>Obere:<\/strong> ab hier erfolgt die Umwandlung <strong>nur noch in der Martensitstufe<\/strong>."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Welche Diffusion ist in Perlit-, Bainit- und Martensitstufe möglich?",
"a": "<strong>Perlit:<\/strong> Fe- <em>und<\/em> C-Diffusion. <strong>Bainit:<\/strong> Fe-Diffusion weitgehend unterdrückt, nur <strong>C diffundiert<\/strong> (Umklapp + Diffusion gekoppelt). <strong>Martensit:<\/strong> <strong>diffusionslos<\/strong>, reines Umklappen."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Wie entsteht Perlit?",
"a": "Fe₃C-Keim an Fehlstelle (Korngrenze) wächst ins Austenitkorn → Umgebung verarmt an C → α-Keim bildet sich → angrenzend steigt C wieder → neuer Zementit … → <strong>lamellare Perlitkolonien<\/strong>. Mehr Unterkühlung → feinerer Perlit (weniger Diffusion, mehr Keime)."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Wie entsteht Bainit?",
"a": "Langsames <strong>Umklappen<\/strong> des Austenits (ausgehend von Korngrenzen) zu C-übersättigtem Ferrit; C diffundiert im krz schnell und scheidet sich als <strong>feine Karbide<\/strong> im Ferrit aus oder wandert in den Restaustenit. Basis: zwei kfz-Zellen enthalten eine trz-Zelle, die durch Stauchung krz wird. Karbide lichtmikroskopisch nicht auflösbar."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Was ist Martensit?",
"a": "Produkt der <strong>diffusionslosen<\/strong> Umwandlung durch Umklappen des kfz-Gitters bei sehr hoher Abkühlgeschwindigkeit/starker Unterkühlung. Der Kohlenstoff bleibt zwangsgelöst in Oktaederlücken → <strong>tetragonal verzerrtes krz (trz), c/a > 1<\/strong>. Schliffbild: <strong>Nadeln<\/strong> (Plättchen). Sehr hart."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Warum ist Abschreckhärten bei C-Stählen möglich?",
"a": "Austenit löst viel mehr C als Ferrit. Beim Abschrecken bleibt keine Zeit für Diffusion → C bleibt <strong>zwangsgelöst<\/strong> im umgeklappten Gitter → starke tetragonale Verzerrung → Versetzungen werden blockiert → <strong>hohe Härte<\/strong>."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Wie wirkt der C-Gehalt auf die Martensitbildung?",
"a": "Ms und Mf sinken (z. B. 0,4 % C: Ms 330 °C/Mf 160 °C; 0,8 %: 230/−60 °C), die <strong>kritische Abkühlgeschwindigkeit sinkt<\/strong>, mehr <strong>Restaustenit<\/strong> (ab ca. 0,6 % C)."
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Was sind Ms und Mf – hängen sie von der Abkühlgeschwindigkeit ab?",
"a": "<strong>Ms<\/strong> = Martensitstart, <strong>Mf<\/strong> = Martensit-Finish. Sie sind <strong>unabhängig von der Abkühlgeschwindigkeit<\/strong>, aber abhängig vom <strong>C- und Legierungsgehalt<\/strong>. (Bs dagegen sinkt mit zunehmender Abkühlgeschwindigkeit.)"
},
{
"t": "Umwandlung bei Abkühlung",
"q": "Was ist Restaustenit?",
"a": "Nicht umgeklappter Austenit zwischen den Martensitnadeln, weil die Umwandlungsenergie nicht mehr reicht, die <strong>Verzerrungsenergie<\/strong> zu überwinden (bzw. Mf unter RT liegt)."
},
{
"t": "ZTU-Schaubilder",
"q": "Was zeigt ein ZTU-Schaubild?",
"a": "Beginn und Ende der Austenitumwandlung (Zerfall, Martensitbildung) als Funktion der <strong>Temperatur (Ordinate)<\/strong> und <strong>log(Zeit) (Abszisse)<\/strong>. Beginn/Ende = <strong>1 % bzw. 99 % Umsatz<\/strong>. Oft mit Gefügeanteilen und Härtewerten."
},
{
"t": "ZTU-Schaubilder",
"q": "Isothermes vs. kontinuierliches ZTU-Schaubild?",
"a": "<strong>Isotherm:<\/strong> schnell auf Haltetemperatur abschrecken, halten bis Umwandlung fertig; Ablesen <em>waagerecht<\/em>. <strong>Kontinuierlich:<\/strong> ohne Unterbrechung in verschiedenen Medien abkühlen; Ablesen <em>entlang der Abkühlkurven<\/em>."
},
{
"t": "ZTU-Schaubilder",
"q": "Welches ZTU-Schaubild ist für den Versuch relevant?",
"a": "Das <strong>kontinuierliche<\/strong>: Die C45-Proben werden nach Austenitisieren bei 880 °C ohne Halten in verschiedenen Medien kontinuierlich abgekühlt."
},
{
"t": "ZTU-Schaubilder",
"q": "Wie erkennt man C15 vs. C75 im ZTU-Schaubild?",
"a": "<strong>C15<\/strong> (untereutektoid, wenig C): großes <strong>Ferrit<\/strong>gebiet, hohe Ms (~450 °C), Nasen weit links (sehr kurze Inkubation) → schwer durchhärtbar. <strong>C75<\/strong> (nahezu eutektoid): kaum/kein voreutektoider Ferrit, niedrigere Ms (~250 °C), Nasen weiter rechts."
},
{
"t": "ZTU-Schaubilder",
"q": "Wie zeichnet man eine Abkühlkurve ins ZTU-Diagramm?",
"a": "Abkühlzeit von 880 °C (bzw. A3) bis z. B. 500 °C abschätzen → Abkühlgeschwindigkeit; Kurve vom Austenitisierungspunkt durch das Diagramm legen und die durchlaufenen Gebiete (F, P, B, M) sowie den Härtewert am Ende ablesen und mit Gefüge/Härte vergleichen."
},
{
"t": "Wärmebehandlung",
"q": "Was passiert beim Anlassen?",
"a": "Wiedererwärmen des Martensits (100–550 °C, vier Anlassstufen): Martensit zerfällt über <strong>ε-Karbid (Fe₂C)<\/strong> zu Ferrit + <strong>Zementit<\/strong> → Verzerrung und Härte sinken, Zähigkeit steigt; Restaustenit kann zerfallen (→ Sekundärhärtung). Ziel: Formänderungsvermögen ↑, Rissrisiko ↓."
},
{
"t": "Wärmebehandlung",
"q": "Was ist die Sekundärhärtung?",
"a": "Härteanstieg in der <strong>4. Anlassstufe<\/strong> bei legierten Stählen durch Bildung feiner <strong>Sonderkarbide<\/strong> (Cr₃C₂, Mo₂C, WC, TiC …). Auch Restaustenitzerfall zu Martensit/Bainit beim Abkühlen kann beitragen."
},
{
"t": "Wärmebehandlung",
"q": "Was ist Weichglühen?",
"a": "Langes Halten <strong>dicht unterhalb A1 (PSK)<\/strong> und langsames Abkühlen. Lamellarer Perlit (hohe Grenzflächenenergie) <strong>formt sich zu körnigem Zementit<\/strong> ein → weichster Zustand, gut zerspan- und kaltumformbar."
},
{
"t": "Wärmebehandlung",
"q": "Was sind Dualphasen- und TRIP-Stähle?",
"a": "Mehrphasenstähle für den Karosseriebau: Walzen bis unter Ac3, kurz im (α+γ)-Gebiet halten, schnell abkühlen. <strong>DP:<\/strong> Ferrit + Martensit. <strong>TRIP<\/strong> (Transformation Induced Plasticity): Ferrit + Bainit/Martensit + Restaustenit, der sich bei Verformung in Martensit umwandelt → hohe Festigkeit und Energieaufnahme."
},
{
"t": "Metallografie",
"q": "Wie läuft die metallografische Präparation ab?",
"a": "<strong>Trennen<\/strong> (Trennschleifen) → <strong>Einbetten<\/strong> (Kunstharz) → <strong>Schleifen<\/strong> nass mit SiC-Papier, Körnung 80 → 2400, zwischendurch spülen → <strong>Ultraschallreinigung<\/strong> → <strong>Polieren<\/strong> mit Diamantsuspension 9 µm → 0,25 µm → <strong>Ätzen<\/strong> → spülen (Wasser, Ethanol), föhnen → Exsikkator."
},
{
"t": "Metallografie",
"q": "Womit werden Stähle geätzt und woran erkennt man die Wirkung?",
"a": "<strong>Nital<\/strong>: Ethanol mit <strong>1–3 Vol.-% HNO₃<\/strong>. Eintauchen, leicht bewegen (Gasblasen). Die polierte Fläche wird <strong>matt<\/strong>. Ätzzeit Sekunden bis Minuten (je nach Konzentration, Stahl, Gefüge)."
},
{
"t": "Metallografie",
"q": "Warum muss die Schlifffläche vollkommen eben sein?",
"a": "Bei 50–1000-facher Vergrößerung ist die <strong>Schärfentiefe sehr gering<\/strong> (bei 1000× ca. 1 µm) – nur eine ebene, polierte Fläche erscheint überall scharf."
},
{
"t": "Metallografie",
"q": "Warum Ultraschallbad und Exsikkator?",
"a": "Ultraschall entfernt <strong>Schleif-/Poliermittelreste<\/strong> (sonst Kratzer in der nächsten Stufe). Exsikkator (z. B. Silikagel) verhindert <strong>Korrosion<\/strong> der präparierten Oberfläche durch Luftfeuchtigkeit."
},
{
"t": "Metallografie",
"q": "Wie bestimmt man Volumenanteile mit der Punktanalyse?",
"a": "Punktraster (Abstand ≈ Größe des Gefügebestandteils) über das Gefügebild legen, <strong>Treffer<\/strong> des Bestandteils zählen: $V_V \\approx P_P = $ Treffer/Gesamtpunkte. Beispiel: 59 von 99 Punkten Perlit → ≈ 58 % Perlit, 42 % Ferrit. Ein Bild = nur Abschätzung."
},
{
"t": "Härteprüfung",
"q": "Was ist Härte?",
"a": "Der <strong>Widerstand<\/strong>, den ein Werkstoff dem <strong>Eindringen<\/strong> eines härteren Prüfkörpers entgegensetzt. Bedingt zerstörungsfrei; erlaubt Rückschlüsse auf Wärmebehandlung und Festigkeit. Ergebnis immer mit Verfahren und Prüflast angeben (z. B. 250 HV10)."
},
{
"t": "Härteprüfung",
"q": "Wie funktioniert die Vickers-Prüfung?",
"a": "Vierseitige <strong>Diamantpyramide, Spitzenwinkel 136°<\/strong>, wird mit Prüfkraft F (ca. 10 s Haltezeit) eingedrückt; beide Diagonalen d₁, d₂ des Eindrucks werden lichtmikroskopisch gemessen. $$HV = 0{,}102\\cdot\\frac{2F\\sin 68^\\circ}{d^2} \\approx 0{,}189\\frac{F}{d^2}$$ (F in N, d in mm)."
},
{
"t": "Härteprüfung",
"q": "Woher kommt der Faktor 0,102?",
"a": "Umrechnung von <strong>kp auf N<\/strong> (1/9,81), damit die Härtezahlen gegenüber der alten Definition unverändert bleiben. Die Einheit N/mm² wird nicht angegeben."
},
{
"t": "Härteprüfung",
"q": "Welche Regeln gelten für Prüfkraft und Eindrücke?",
"a": "Prüfkraft <strong>möglichst groß<\/strong> (kleinerer relativer Messfehler, weniger Einfluss lokaler Inhomogenitäten). Eindrucktiefe ≤ <strong>10 % der Dicke<\/strong> (Tiefe ≈ d/7). Abstand zwischen Eindrücken ≥ <strong>3 Diagonalen<\/strong>. Erst ab <strong>50 N<\/strong> lastunabhängig; bei 20 → 2 → 0,2 N steigt HV um ca. 6/12/24 %."
},
{
"t": "Härteprüfung",
"q": "Welche Härte-/Gefügereihenfolge erwartet man bei C45 nach verschiedenen Abkühlungen?",
"a": "Ofen/langsam: <strong>Ferrit + Perlit<\/strong> (niedrigste Härte) < Luft: feinerer Perlit + weniger Ferrit < Öl: <strong>Bainit/Feinstperlit + Martensit<\/strong> < Wasser: überwiegend <strong>Martensit<\/strong> (höchste Härte). Konkrete Härtewerte aus dem kontinuierlichen ZTU-Schaubild bzw. aus deiner Messung entnehmen."
}
];
const mcQuestions = [
{
"q": "Bei welcher Temperatur wandelt γ-Fe in α-Fe um (A3, reines Fe)?",
"o": [
"723 °C",
"769 °C",
"906 °C",
"1392 °C"
],
"c": 2,
"e": "906 °C (A3); 1392 °C ist A4 (δ→γ), 769 °C die Curie-Temperatur."
},
{
"q": "Welches Gitter hat Austenit?",
"o": [
"krz",
"kfz",
"hdP",
"trz"
],
"c": 1,
"e": "γ-Fe = kubisch flächenzentriert."
},
{
"q": "Maximale C-Löslichkeit im Austenit?",
"o": [
"0,02 %",
"0,8 %",
"2,06 %",
"6,67 %"
],
"c": 2,
"e": "2,06 Gew.-% bei 1145/1147 °C (Punkt E)."
},
{
"q": "Was ist Ledeburit?",
"o": [
"Ferrit + Zementit, eutektoid",
"γ-MK + Fe₃C, eutektisch",
"Martensit + Restaustenit",
"δ-Ferrit + Schmelze"
],
"c": 1,
"e": "Eutektikum bei 1147 °C, 4,3 % C."
},
{
"q": "Zusammensetzung des Perlits (Gleichgewicht)?",
"o": [
"0,02 % C",
"0,45 % C",
"0,8 % C",
"4,3 % C"
],
"c": 2,
"e": "Eutektoider Punkt S bei 0,8 % C und 723 °C."
},
{
"q": "Welches Element ist ein Graphitstabilisierer?",
"o": [
"Mn",
"Mo",
"Si",
"V"
],
"c": 2,
"e": "Si, Al, Ti, Ni fördern Graphit; Mn, Mo, Zr, V fördern Karbide."
},
{
"q": "Wie wird Zementit genannt, der sich längs ES ausscheidet?",
"o": [
"Primärzementit",
"Sekundärzementit",
"Tertiärzementit",
"Ledeburit"
],
"c": 1,
"e": "ES = Löslichkeitsgrenze des Austenits."
},
{
"q": "In welcher Stufe diffundiert nur noch Kohlenstoff, nicht aber Eisen?",
"o": [
"Perlitstufe",
"Bainitstufe",
"Martensitstufe",
"Ledeburitbildung"
],
"c": 1,
"e": "Bainit: Fe-Diffusion weitgehend unterdrückt."
},
{
"q": "Martensit ist …",
"o": [
"kfz mit gelöstem C",
"tetragonal verzerrtes krz mit c/a > 1",
"Ferrit + feine Karbide",
"lamellares Gemenge"
],
"c": 1,
"e": "Zwangsgelöster C verzerrt das Gitter tetragonal."
},
{
"q": "Wovon hängt Ms ab?",
"o": [
"Nur von der Abkühlgeschwindigkeit",
"Vom C- (und Legierungs-)Gehalt",
"Von der Probengröße",
"Von der Ätzzeit"
],
"c": 1,
"e": "Ms/Mf sind geschwindigkeitsunabhängig, sinken mit steigendem C."
},
{
"q": "Ms bei 0,4 % C laut Tabelle?",
"o": [
"+190 °C",
"+280 °C",
"+330 °C",
"+410 °C"
],
"c": 2,
"e": "0,2 %: 410, 0,4 %: 330, 0,6 %: 280, 0,8 %: 230 °C."
},
{
"q": "Ab welchem C-Gehalt tritt zunehmend Restaustenit auf?",
"o": [
"0,2 %",
"0,6 %",
"1,2 %",
"2,06 %"
],
"c": 1,
"e": "Ab ca. 0,6 % C bleibt zunehmend Austenit zwischen den Nadeln."
},
{
"q": "Wie sind Beginn und Ende der Umwandlung im ZTU definiert?",
"o": [
"10 % / 90 %",
"1 % / 99 %",
"5 % / 95 %",
"0 % / 100 %"
],
"c": 1,
"e": "Definitionsgemäß 1 % bzw. 99 % Umsatz."
},
{
"q": "Was steht auf der Abszisse eines ZTU-Schaubilds?",
"o": [
"Temperatur",
"Kohlenstoffgehalt",
"log(Zeit)",
"Härte"
],
"c": 2,
"e": "T auf der Ordinate, logarithmische Zeit auf der Abszisse."
},
{
"q": "Welches Schaubild nutzt man für Proben, die ohne Halten in Medien abgekühlt werden?",
"o": [
"Isothermes ZTU",
"Kontinuierliches ZTU",
"Fe-C-Gleichgewichtsdiagramm",
"ZTA-Diagramm"
],
"c": 1,
"e": "Kontinuierliche Abkühlung → kontinuierliches ZTU."
},
{
"q": "Was entsteht beim Weichglühen?",
"o": [
"Martensit",
"Körniger (eingeformter) Zementit in Ferrit",
"Lamellarer Feinperlit",
"Ledeburit"
],
"c": 1,
"e": "Lamellen formen sich zu energieärmeren Kugeln ein."
},
{
"q": "Was ist die Ursache der Sekundärhärtung in der 4. Anlassstufe?",
"o": [
"ε-Karbid",
"Sonderkarbide der Legierungselemente",
"Graphitbildung",
"Kornwachstum"
],
"c": 1,
"e": "Feine Cr-, Mo-, W-, Ti-Karbide."
},
{
"q": "Typisches Ätzmittel für Stahl?",
"o": [
"Flusssäure",
"Nital (1–3 % HNO₃ in Ethanol)",
"Königswasser",
"NaOH"
],
"c": 1,
"e": "Alkoholische Salpetersäure."
},
{
"q": "Spitzenwinkel der Vickers-Pyramide?",
"o": [
"90°",
"120°",
"136°",
"146°"
],
"c": 2,
"e": "136° zwischen gegenüberliegenden Flächen."
},
{
"q": "HV-Formel (F in N, d in mm)?",
"o": [
"$HV = 0{,}189\\,F/d^2$",
"$HV = F/d$",
"$HV = 1{,}854\\,F/d^2$",
"$HV = 0{,}102\\,F\\,d^2$"
],
"c": 0,
"e": "$0{,}102\\cdot 2\\sin 68^\\circ = 0{,}1891$."
},
{
"q": "Mindestabstand zwischen zwei Vickers-Eindrücken?",
"o": [
"1 Diagonale",
"3 Diagonalen",
"10 Diagonalen",
"egal"
],
"c": 1,
"e": "Sonst beeinflusst die Verfestigungszone des Nachbareindrucks die Messung."
},
{
"q": "Unterhalb welcher Prüfkraft wird HV lastabhängig?",
"o": [
"500 N",
"50 N",
"5 N",
"nie"
],
"c": 1,
"e": "Unter 50 N steigen die Härtewerte an (Kleinlastbereich)."
},
{
"q": "59 von 99 Rasterpunkten liegen auf Perlit. Perlitanteil?",
"o": [
"42 %",
"50 %",
"58–60 %",
"99 %"
],
"c": 2,
"e": "Punktanteil = Volumenanteil ≈ 59/99 ≈ 0,6 (Skript: 58 %)."
},
{
"q": "Wobei bleibt Restaustenit, der sich bei Verformung in Martensit umwandelt, gezielt erhalten?",
"o": [
"Dualphasenstahl",
"TRIP-Stahl",
"Weichglühen",
"Grauguss"
],
"c": 1,
"e": "TRIP = Transformation Induced Plasticity."
}
];
const ftQuestions = [
{
"q": "Worin unterscheiden sich Perlit-, Bainit- und Martensitbildung?",
"s": [
"<strong>Perlit:<\/strong> hohe T, Fe- und C-Diffusion, Keimbildung an Korngrenzen, lamellares α + Fe₃C; feiner bei stärkerer Unterkühlung.",
"<strong>Bainit:<\/strong> mittlere T, Fe-Diffusion unterdrückt, C diffundiert; gekoppeltes Umklappen + Diffusion; C-übersättigter Ferrit mit feinen Karbiden.",
"<strong>Martensit:<\/strong> unterhalb Ms, diffusionslos, Umklappen; C zwangsgelöst → trz, c/a > 1, Nadeln, sehr hart; Ms/Mf nur von Zusammensetzung abhängig.",
"Härte: Perlit < Bainit < Martensit."
]
},
{
"q": "Warum ist das Abschreckhärten bei Kohlenstoffstählen möglich?",
"s": [
"Polymorphie des Eisens: kfz-Austenit (viel C löslich) ↔ krz-Ferrit (kaum C löslich).",
"Abschrecken schneller als obere kritische Abkühlgeschwindigkeit → keine Diffusion.",
"C bleibt in Oktaederlücken zwangsgelöst → tetragonale Verzerrung, Eigenspannungen.",
"Versetzungsbewegung stark behindert → hohe Härte. Ohne ausreichend C (< ca. 0,2 %) kaum Härtesteigerung."
]
},
{
"q": "Beschreibe das metastabile Fe-Fe₃C-Diagramm mit seinen drei Teilsystemen.",
"s": [
"Peritektisch (1493 °C): δ + S → γ.",
"Eutektisch (1147 °C): S (4,3 %) → γ (2,06 %) + Fe₃C = Ledeburit.",
"Eutektoid (723 °C, A1/PSK): γ (0,8 %) → α (0,02 %) + Fe₃C = Perlit.",
"Löslichkeitslinien ES (Sekundärzementit) und PQ (Tertiärzementit); A3-Linie GOS.",
"Stahl < 2,06 % C, Gusseisen bis ≈ 5 %; Diagramm bis 6,67 % C (Fe₃C)."
]
},
{
"q": "Erkläre den Unterschied zwischen isothermem und kontinuierlichem ZTU-Schaubild und welches für den Versuch gilt.",
"s": [
"Beide: T über log t, Beginn/Ende = 1/99 % Umsatz, Ms-Linie, oft Härte- und Gefügeanteile.",
"Isotherm: Abschrecken auf Haltetemperatur und halten → waagerecht ablesen.",
"Kontinuierlich: Abkühlkurven unterschiedlicher Geschwindigkeit → entlang der Kurve ablesen; Nasen verschoben (später, tiefer).",
"Versuch: C45 bei 880 °C austenitisiert und in verschiedenen Medien kontinuierlich abgekühlt → kontinuierliches ZTU."
]
},
{
"q": "Ordne die Gefüge den Abkühlgeschwindigkeiten (Abb. 3) zu – vom langsamsten zum schnellsten.",
"s": [
"Sehr langsam (Ofen): voreutektoider Ferrit + grober Perlit.",
"Mäßig (Luft): weniger Ferrit, feinerer Perlit (Ar3, Ar1 sinken).",
"Schneller: Ar′ – Ferrit an Korngrenzen + feinstreifiger Perlit, ggf. Bainit.",
"Ab unterer kritischer Geschwindigkeit: Mischgefüge Bainit + Martensit.",
"Ab oberer kritischer Geschwindigkeit (Wasser): Martensit (+ ggf. Restaustenit)."
]
},
{
"q": "Ordne die beiden ZTU-Schaubilder C15 und C75 zu – woran erkennst du sie?",
"s": [
"C15 (0,15 % C): großes Ferrit-Feld (viel voreutektoider Ferrit), Ms hoch, Umwandlung beginnt sehr früh → kaum martensitisch härtbar.",
"C75 (0,75 % C): nahezu eutektoid, kaum Ferrit-Feld, Ms tiefer, Perlit-/Bainitnasen später → leichter härtbar, höhere Martensithärte.",
"Härteangaben im Diagramm ebenfalls höher bei C75."
]
},
{
"q": "Beschreibe die Präparation eines metallografischen Schliffs.",
"s": [
"Trennschleifen, Einbetten in Kunstharz.",
"Nassschleifen SiC 80 → 2400, nach jeder Stufe spülen, Probe jeweils 90° drehen.",
"Ultraschallreinigung, Polieren mit Diamant 9 → 0,25 µm + Schmiermittel, erneut Ultraschall.",
"Ätzen mit Nital (1–3 % HNO₃), bis Oberfläche matt; mit Wasser/Ethanol spülen, föhnen.",
"Aufbewahrung im Exsikkator; Mikroskopie 50–1000× (geringe Schärfentiefe → ebene Fläche nötig)."
]
},
{
"q": "Wie wertest du Härte, Gefüge und Abkühlzeiten im Protokoll aus?",
"s": [
"Abkühlzeiten abschätzen (z. B. 800 → 500 °C) → Abkühlgeschwindigkeiten.",
"Gefüge beschreiben (Ferrit hell, Perlit dunkel-lamellar, Martensit nadelig, Bainit federartig/nadelig-dunkel).",
"Phasenanteile per Punktanalyse; HV-Mittelwert ± Standardabweichung je Probe.",
"Abkühlkurven ins kontinuierliche ZTU-Schaubild einzeichnen, erwartete Gefüge/Härten vergleichen.",
"Prüfkraft beurteilen (groß genug, Eindrücke über mehrere Körner, ≥ 3 d Abstand) und sinnvolle Anzahl Eindrücke (z. B. ≥ 5) begründen."
]
},
{
"q": "Was passiert beim Anlassen gehärteter Stähle?",
"s": [
"Ungleichgewichtsgefüge → durch Diffusion stabilere Zustände.",
"Anlassstufen von 100–250 °C bis 550 °C: Martensit → ε-Karbid (Fe₂C) → Zementit + Ferrit; Verzerrung und Härte sinken.",
"Restaustenit zerfällt → ggf. Sekundärhärtung.",
"4. Stufe bei legierten Stählen: Sonderkarbide → Sekundärhärtung.",
"Ziel: höhere Zähigkeit/Umformbarkeit, geringeres Rissrisiko."
]
},
{
"q": "Erkläre die Vickers-Härteprüfung inklusive Formel und Randbedingungen.",
"s": [
"Diamantpyramide 136°, Prüfkraft F, ~10 s Haltezeit, Diagonalen d₁, d₂ messen, d = Mittelwert.",
"$HV = 0{,}102\\cdot 2F\\sin 68^\\circ/d^2 = 0{,}1891\\,F/d^2$ (F in N, d in mm).",
"Angabe mit Last: z. B. 210 HV10.",
"Prüfkraft möglichst groß; Tiefe ≈ d/7 ≤ 10 % Dicke; Abstand ≥ 3 d; < 50 N lastabhängig."
]
}
];
const formulas = [
{
"title": "Eutektische Reaktion (1147 °C)",
"tex": "$$S_{4{,}3\\%C} \\rightarrow \\gamma_{2{,}06\\%C} + \\mathrm{Fe_3C}_{6{,}67\\%C}$$",
"note": "Produkt: Ledeburit."
},
{
"title": "Eutektoide Reaktion (723 °C)",
"tex": "$$\\gamma_{0{,}8\\%C} \\rightarrow \\alpha_{0{,}02\\%C} + \\mathrm{Fe_3C}_{6{,}67\\%C}$$",
"note": "Produkt: Perlit; Linie PSK = A1."
},
{
"title": "Peritektische Reaktion (1493 °C)",
"tex": "$$\\delta + S \\rightarrow \\gamma$$",
"note": "Für unlegierte Stähle meist unbedeutend."
},
{
"title": "Hebelgesetz (Gefügeanteile)",
"tex": "$$w_{Perlit} = \\frac{c_0 - 0{,}02}{0{,}8 - 0{,}02},\\qquad w_{Ferrit} = 1 - w_{Perlit}$$",
"note": "C45: $(0{,}45-0{,}02)/0{,}78 \\approx 0{,}55$ Perlit."
},
{
"title": "Zementitanteil im Perlit",
"tex": "$$w_{Fe_3C} = \\frac{0{,}8 - 0{,}02}{6{,}67 - 0{,}02} \\approx 0{,}12$$",
"note": "Perlit besteht zu ≈ 88 % aus Ferrit."
},
{
"title": "Vickershärte",
"tex": "$$HV = 0{,}102\\,\\frac{2F\\sin\\frac{136^\\circ}{2}}{d^2} = 0{,}1891\\,\\frac{F}{d^2},\\qquad d = \\frac{d_1+d_2}{2}$$",
"note": "F in N, d in mm; Einheit wird nicht angegeben."
},
{
"title": "Eindrucktiefe",
"tex": "$$h \\approx \\frac{d}{7} \\le 0{,}1\\,s$$",
"note": "s = Proben-/Blechdicke."
},
{
"title": "Punktanalyse",
"tex": "$$V_V = P_P = \\frac{\\text{Treffer}}{\\text{Gesamtpunkte}}$$",
"note": "Volumenanteil = Punktanteil (Delesse-Prinzip)."
},
{
"title": "Abkühlgeschwindigkeit",
"tex": "$$\\dot T = \\frac{T_1 - T_2}{t_{1\\rightarrow2}}\\quad\\text{bzw.}\\; t_{8/5}$$",
"note": "Z. B. Zeit von 800 auf 500 °C."
},
{
"title": "Ms/Mf-Tabelle (Skript)",
"tex": "$$\\begin{array}{c|cccc} \\%C & 0{,}2 & 0{,}4 & 0{,}6 & 0{,}8\\\\\\hline M_s & 410 & 330 & 280 & 230\\\\ M_f & 300 & 160 & 40 & -60\\end{array}$$",
"note": "Weiter: 1,0 % 190/−100; 1,2 % 160/−130; 1,4 % 130/−160; 1,6 % 100/−180 °C."
},
{
"title": "Mittelwert & Standardabweichung",
"tex": "$$\\bar x = \\frac1n\\sum x_i,\\qquad s = \\sqrt{\\frac{1}{n-1}\\sum(x_i-\\bar x)^2}$$",
"note": "Für die Härtemessreihen."
}
];
const glossar = [
{
"t": "Polymorphie",
"d": "Fähigkeit eines Stoffes, je nach T in verschiedenen Kristallstrukturen vorzuliegen."
},
{
"t": "Austenit",
"d": "γ-Mischkristall, kfz, bis 2,06 % C."
},
{
"t": "Ferrit",
"d": "α-Mischkristall, krz, max. 0,02 % C."
},
{
"t": "δ-Ferrit",
"d": "Hochtemperatur-krz-Phase zwischen 1392 und 1536 °C."
},
{
"t": "Zementit",
"d": "Fe₃C, 6,67 % C, hart und spröde."
},
{
"t": "Perlit",
"d": "Eutektoides, lamellares Gemenge aus Ferrit und Zementit."
},
{
"t": "Ledeburit",
"d": "Eutektisches Gemenge aus Austenit und Zementit."
},
{
"t": "Bainit",
"d": "Zwischenstufengefüge aus C-übersättigtem Ferrit und feinen Karbiden."
},
{
"t": "Martensit",
"d": "Diffusionslos entstandenes, tetragonal verzerrtes C-übersättigtes Gefüge."
},
{
"t": "Restaustenit",
"d": "Nach Abschrecken nicht umgewandelter Austenit."
},
{
"t": "A1 / A3 / A4",
"d": "Haltepunkte: eutektoid (723 °C) / γ↔α (906 °C) / δ↔γ (1392 °C)."
},
{
"t": "Ac / Ar",
"d": "Haltepunkte beim Erwärmen / Abkühlen."
},
{
"t": "Ms / Mf",
"d": "Martensitstart- / Martensitendtemperatur."
},
{
"t": "Bs",
"d": "Beginn der Bainitbildung."
},
{
"t": "Kritische Abkühlgeschwindigkeit",
"d": "Untere: Perlitstufe beginnt unterdrückt zu werden; obere: nur noch Martensit."
},
{
"t": "ZTU-Schaubild",
"d": "Zeit-Temperatur-Umwandlungs-Schaubild (isotherm / kontinuierlich)."
},
{
"t": "Oktaederlücke",
"d": "Zwischengitterplatz mit 6 Nachbarn; C-Position in Fe."
},
{
"t": "Karbidbildner",
"d": "Mn, Mo, Zr, V – fördern metastabile Erstarrung."
},
{
"t": "Graphitbildner",
"d": "Si, Al, Ti, Ni – fördern stabile Erstarrung."
},
{
"t": "Anlassen",
"d": "Wiedererwärmen gehärteter Stähle zum Abbau von Spannungen/Härte."
},
{
"t": "Sekundärhärtung",
"d": "Härteanstieg durch Sonderkarbide beim Anlassen legierter Stähle."
},
{
"t": "Weichglühen",
"d": "Glühen knapp unter A1 → körniger Zementit."
},
{
"t": "TRIP-Stahl",
"d": "Mehrphasenstahl, Restaustenit wandelt bei Verformung in Martensit um."
},
{
"t": "Dualphasenstahl",
"d": "Ferrit + Martensit."
},
{
"t": "Nital",
"d": "Ätzmittel: 1–3 % HNO₃ in Ethanol."
},
{
"t": "Exsikkator",
"d": "Glasbehälter mit Trockenmittel zur korrosionsfreien Lagerung."
},
{
"t": "Punktanalyse",
"d": "Quantitative Gefügeanalyse mittels Punktraster."
},
{
"t": "Vickershärte HV",
"d": "Härte aus Prüfkraft und Diagonale einer 136°-Diamantpyramide."
},
{
"t": "C45",
"d": "Unlegierter Vergütungsstahl mit 0,45 % C (untereutektoid)."
}
];
