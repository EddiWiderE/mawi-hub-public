// Inhalt GP II · dsc (unverändert übernommen)
// ============================================================
// INHALT
// ============================================================
const META = {
"id": "dsc",
"file": "GP2_DSC_Quiz.html",
"title": "Quiz: Dynamische Differenzkalorimetrie (DSC) an Polymeren – GP II",
"subtitle": "Grundpraktikum MaWi II – Polymerarten, Polymerisation, DSC-Prinzip, Phasenübergänge, Kristallisationsgrad & PET-Flaschen · TU Darmstadt",
"footer": "GP II · Versuch DSC an Polymeren"
};
const flashcards = [
{
"t": "Polymere",
"q": "Was sind Polymere?",
"a": "Langkettige <strong>Makromoleküle<\/strong> aus vielen (meist N ≳ $10^4$) gleichen oder verschiedenen <strong>Wiederholeinheiten<\/strong> (konstitutionelle Repetiereinheiten). Ab ca. <strong>$10^4$ g/mol<\/strong> spricht man von Polymeren."
},
{
"t": "Polymere",
"q": "Homopolymer, Copolymer, Polymerblend?",
"a": "<strong>Homopolymer:<\/strong> eine Monomerart, meist lange Hauptkette. <strong>Copolymer (Heteropolymer):<\/strong> verschiedene Monomere, oft verzweigt. <strong>Blend:<\/strong> Mischung mehrerer Homo-/Copolymere (in der Schmelze)."
},
{
"t": "Polymere",
"q": "Wovon hängen Dichte, Festigkeit und Schmelzpunkt eines Polymers ab?",
"a": "Von <strong>Kettenlänge<\/strong> und <strong>Verzweigungsgrad<\/strong> (Grundstruktur linear/verzweigt/vernetzt). Hochverzweigte Ketten verknäueln → amorph; lineare, regelmäßige Ketten bilden <strong>kristalline Bereiche<\/strong> (Nebenvalenzbindungen) → Schmelzpunkt."
},
{
"t": "Polymere",
"q": "Was sind Thermoplaste?",
"a": "Ketten nur <strong>physikalisch<\/strong> (nicht chemisch) verbunden → in einem T-Bereich <strong>reversibel<\/strong> plastisch formbar und schmelzbar (bis zur Zersetzung). <strong>Amorph<\/strong> (verknäuelt) oder <strong>teilkristallin<\/strong> (teilweise geordnet, mit Schmelzpunkt). Beispiel: PE, PET, PS, PP."
},
{
"t": "Polymere",
"q": "Was sind Elastomere und thermoplastische Elastomere?",
"a": "<strong>Elastomere:<\/strong> <strong>weitmaschig<\/strong> chemisch vernetzt, bei RT gummielastisch, schmelzen nicht ohne Zersetzung (Kautschuk). <strong>Thermoplastische Elastomere:<\/strong> statt kovalenter Vernetzung <strong>physikalische Vernetzungspunkte<\/strong> (Kristallite) → bei hoher T schmelz-/formbar, bei tiefer T elastisch."
},
{
"t": "Polymere",
"q": "Was sind Duroplaste?",
"a": "<strong>Engmaschig<\/strong> vernetzt, hart und spröde, <strong>kein Schmelzpunkt<\/strong> – zersetzen sich bei Erwärmung. Thermische Beständigkeit höher als bei Elastomeren. Beispiel: Epoxidharz."
},
{
"t": "Polymerisation",
"q": "Wann ist eine Polymerisation thermodynamisch möglich?",
"a": "$$\\Delta G_p = \\Delta H_p - T\\Delta S_p < 0$$ ΔS < 0 (mehr Ordnung, weniger Teilchen), ΔH < 0 (exotherm). Funktioniert, solange |ΔH| > |TΔS|."
},
{
"t": "Polymerisation",
"q": "Was ist die Ceiling-Temperatur $T_c$?",
"a": "Temperatur, bei der $\\Delta G_p = 0$, also $T_c\\Delta S_p = \\Delta H_p$: <strong>Polymerisation und Depolymerisation im Gleichgewicht<\/strong>. Oberhalb überwiegt der Abbau des Polymers."
},
{
"t": "Polymerisation",
"q": "Stufen- vs. Kettenwachstum?",
"a": "<strong>Stufenwachstum:<\/strong> Monomere mit ≥ 2 unabhängig reaktiven Gruppen; erst Di-, Tri-, Oligomere, hochmolekular erst bei fast vollständigem Umsatz (Polyaddition, Polykondensation). <strong>Kettenwachstum:<\/strong> nach Start lagern sich Monomere an ein <strong>aktives Kettenende<\/strong> an: $P_i + M \\to P_{i+1}$ (radikalisch, anionisch, kationisch, koordinativ)."
},
{
"t": "Polymerisation",
"q": "Polyaddition vs. Polykondensation?",
"a": "<strong>Polyaddition:<\/strong> keine Abspaltung eines Nebenprodukts, oft Aktivator (Base) nötig; Beispiel <strong>Polyurethan<\/strong>. <strong>Polykondensation:<\/strong> Verknüpfung unter <strong>Abspaltung<\/strong> kleiner Moleküle (H₂O, HCl …); Beispiele <strong>Polyester (PET)<\/strong>, <strong>Nylon<\/strong>."
},
{
"t": "Polymerisation",
"q": "Wie läuft eine radikalische Polymerisation ab?",
"a": "Initiatoren werden durch Photolyse oder Wärme zu <strong>Radikalen<\/strong>, die Doppelbindungen der Monomere angreifen und diese radikalisieren → Kettenwachstum. Abbruch, wenn Monomer verbraucht ist oder zwei Radikale <strong>rekombinieren<\/strong>. Beispiel: <strong>Polystyrol<\/strong>."
},
{
"t": "Polymerisation",
"q": "Was ist eine anionische („lebende“) Polymerisation?",
"a": "Start z. B. mit <strong>Butyllithium<\/strong> (oder Wasser beim Sekundenkleber/Cyanacrylat) → <strong>Carbanionen<\/strong> am Kettenende. Ohne Abbruchreagenz (z. B. Wasser) bleibt das Kettenende aktiv → „lebende“ Polymerisation."
},
{
"t": "Polymerisation",
"q": "Was ist eine kationische Polymerisation?",
"a": "Ein Proton (z. B. aus H₂SO₄) lagert sich an eine Doppelbindung → <strong>Carbokation<\/strong>, das weitere Monomere addiert. Abbruch durch Gegenion (HSO₄⁻) oder Monomerverbrauch. Beispiel: Polystyrol, Polyisobutylen."
},
{
"t": "Polymerisation",
"q": "Was leisten Ziegler-Natta-Katalysatoren?",
"a": "<strong>Koordinative, stereospezifische<\/strong> Polymerisation: metallorganische Katalysatoren ordnen Seitengruppen (z. B. CH₃) gezielt an → <strong>isotaktische<\/strong> Ketten → starke Auswirkung auf Kristallinität und Mechanik. Beispiel: <strong>Polypropylen<\/strong>."
},
{
"t": "DSC-Prinzip",
"q": "Was misst die DSC?",
"a": "Die <strong>Wärmestromdifferenz<\/strong> zwischen Probe und Referenz während eines Temperaturprogramms → Wärmemengen bei physikalischen/chemischen Umwandlungen (Enthalpieänderungen), Umwandlungstemperaturen und $c_p$."
},
{
"t": "DSC-Prinzip",
"q": "Wie ist eine Wärmestrom-DSC (DWDK) aufgebaut?",
"a": "Ofen mit <strong>Probe- und Referenztiegel<\/strong> (Referenz meist leer) auf einer wärmeleitenden Metallscheibe; Temperaturen beider Messstellen werden kontinuierlich gemessen. Über die bekannte <strong>Wärmeleitstrecke<\/strong> wird ΔT in einen Wärmestrom umgerechnet. Gleiches Verhalten → Basislinie; Umwandlung in der Probe → Abweichung von der Basislinie."
},
{
"t": "DSC-Prinzip",
"q": "Welche Beziehung besteht zwischen Wärmestrom, Heizrate und $c_p$?",
"a": "$$\\frac{\\dot Q}{m} = \\beta\\cdot c_p$$ Der massenbezogene Wärmestrom ist proportional zur spezifischen Wärmekapazität; Proportionalitätsfaktor = <strong>Heizrate β<\/strong>. Deshalb muss β <strong>konstant<\/strong> sein."
},
{
"t": "DSC-Prinzip",
"q": "Wie hängen Wärmestrom und Enthalpie zusammen?",
"a": "$$\\Delta\\dot Q = \\frac{dQ}{dt} = \\frac{dH}{dt}\\Big|_p,\\qquad \\Delta H = \\int c_p\\,dT$$ Die <strong>Peakfläche<\/strong> unter der Kurve (gegen die Basislinie) entspricht der Umwandlungsenthalpie."
},
{
"t": "DSC-Prinzip",
"q": "Welche Vorgänge sind endotherm, welche exotherm?",
"a": "<strong>Endotherm<\/strong> (H steigt): Schmelzen, Verdampfen, Glasübergang (Stufe), Zersetzung in Inertgas (Pyrolyse). <strong>Exotherm<\/strong> (H sinkt): Kristallisation, Kaltkristallisation, Härtung/Vernetzung, Oxidation in O₂."
},
{
"t": "Phasenübergänge",
"q": "Phasenübergang 1. vs. 2. Ordnung?",
"a": "<strong>1. Ordnung:<\/strong> latente Wärme ΔH ≠ 0, H (und V, S) springen, $c_p$ divergiert → <strong>Peak<\/strong> (Schmelzen, Kristallisation). <strong>2. Ordnung:<\/strong> ΔH = 0, H stetig, erste Ableitung ($c_p$) springt → <strong>Stufe<\/strong> (Glasübergang)."
},
{
"t": "Phasenübergänge",
"q": "Was passiert am Glasübergang $T_g$?",
"a": "Unterhalb $T_g$ sind die Ketten <strong>eingefroren<\/strong> (fest, spröde). Bei $T_g$ setzen <strong>mikrobrownsche Molekularbewegungen<\/strong> ein → Ketten werden beweglich, Material erweicht. In der DSC: <strong>Stufe<\/strong> im Wärmestrom (Δ$c_p$). Merkmal amorpher bzw. des amorphen Anteils teilkristalliner Thermoplaste."
},
{
"t": "Phasenübergänge",
"q": "Wovon hängt $T_g$ eines Thermoplasten ab?",
"a": "Vom <strong>chemischen Aufbau<\/strong> (Kettensteifigkeit, Seitengruppen), <strong>Weichmachern<\/strong>, <strong>Feuchtigkeitsgehalt<\/strong> und der <strong>Orientierung<\/strong> des amorphen Anteils (sowie Kristallinität, Heizrate)."
},
{
"t": "Phasenübergänge",
"q": "Was ist (Kalt-)Kristallisation in der DSC?",
"a": "Oberhalb $T_g$ sind Ketten mobil und können sich <strong>ordnen<\/strong> → <strong>exothermer Peak<\/strong> mit Maximum bei $T_c$. Fläche = $\\Delta H_c$; Entropie sinkt: $\\Delta S = \\Delta H_c/T_c < 0$. Beim Heizen eines abgeschreckten (amorphen) Polymers heißt das <strong>Kaltkristallisation<\/strong>."
},
{
"t": "Phasenübergänge",
"q": "Was passiert beim Schmelzen in der DSC?",
"a": "Kristalline Ordnung → amorphe Schmelze; zwischenmolekulare Kräfte müssen überwunden werden → <strong>endothermer Peak<\/strong> (Maximum = $T_m$), Fläche = Schmelzenthalpie $\\Delta H_m$. Übergang 1. Ordnung, thermisch viel größer als der Glasübergang."
},
{
"t": "Phasenübergänge",
"q": "Was zeigt eine DSC-Kurve eines idealen teilkristallinen Thermoplasten beim Heizen?",
"a": "Reihenfolge: <strong>Glasstufe $T_g$<\/strong> → exothermer <strong>Kaltkristallisationspeak $T_c$<\/strong> → endothermer <strong>Schmelzpeak $T_m$<\/strong> → bei hoher T <strong>Zersetzung $T_d$<\/strong>."
},
{
"t": "Phasenübergänge",
"q": "Warum zeigt ein (nahezu) 100 % kristallines Polymer keinen Glasübergang?",
"a": "Der Glasübergang betrifft nur den <strong>amorphen Anteil<\/strong>; fehlt dieser, gibt es keine Stufe – das Material schmilzt nur bei $T_m$."
},
{
"t": "Kristallinität",
"q": "Wie berechnet man den Kristallisationsgrad?",
"a": "$$\\alpha = \\frac{\\Delta H_m + \\Delta H_c}{\\Delta H_m^0}$$ mit <strong>Vorzeichen<\/strong> (ΔH_c exotherm negativ!). In Beträgen: $\\alpha = (|\\Delta H_m| - |\\Delta H_c|)/\\Delta H_m^0$. $\\Delta H_m^0$ = Schmelzenthalpie eines 100 % kristallinen Polymers."
},
{
"t": "Kristallinität",
"q": "Welche $\\Delta H_m^0$-Werte nennt der Sichina-Artikel?",
"a": "PET <strong>140,1 J/g<\/strong> · PP <strong>207,1 J/g<\/strong> · PE <strong>293,6 J/g<\/strong> · Nylon 6 <strong>230,1 J/g<\/strong> · Nylon 6,6 <strong>255,8 J/g<\/strong>."
},
{
"t": "Kristallinität",
"q": "Warum muss man die Kaltkristallisation abziehen?",
"a": "Kristalle, die erst <strong>während der Messung<\/strong> (beim Heizen) entstehen, schmelzen im Schmelzpeak mit. Um die Kristallinität des <strong>Ausgangszustands<\/strong> zu erhalten, wird ihr Beitrag ($\\Delta H_c$) abgezogen."
},
{
"t": "Kristallinität",
"q": "Welche Eigenschaften hängen von der Kristallinität ab?",
"a": "Sprödigkeit, Zähigkeit, Steifigkeit/Modul, <strong>optische Transparenz<\/strong>, Kriechen, <strong>Barrierewirkung<\/strong> (Gasdurchlässigkeit), Langzeitstabilität. Beispiel Ketchupflasche: zu geringe Kristallinität (Rezyklat) → Wasser diffundiert hinaus."
},
{
"t": "Kristallinität",
"q": "PET-Beispiel (Sichina): „as received“, getempert, abgeschreckt?",
"a": "<strong>As received:<\/strong> $T_g$ 75 °C, Kaltkrist. 101 °C (1,65 J/g), $T_m$ 247 °C (46,5 J/g) → <strong>32,0 %<\/strong>. <strong>3 min 180 °C getempert:<\/strong> $T_g$ ↑ auf 93 °C, kein Kaltkrist.-Peak, Vorschmelzpeak bei 188 °C → <strong>39,6 %<\/strong>. <strong>Abgeschreckt:<\/strong> 44,9 − 42,9 J/g → <strong>1,4 %<\/strong> ≈ amorph."
},
{
"t": "Kristallinität",
"q": "Wie hängen $T_g$ und Kristallinität α zusammen?",
"a": "Kristallite <strong>behindern<\/strong> die Beweglichkeit der amorphen Ketten → mit steigender α wird die Glasstufe <strong>kleiner<\/strong> (weniger amorpher Anteil, kleineres Δ$c_p$), <strong>breiter<\/strong> und verschiebt sich zu <strong>höheren<\/strong> Temperaturen (PET: 75 → 93 °C nach Tempern)."
},
{
"t": "Durchführung",
"q": "Wie wird die Probe präpariert?",
"a": "Probe (ca. 5–10 mg) in einen <strong>Aluminiumtiegel<\/strong> einwiegen, mit Deckel in der <strong>Kapselpresse<\/strong> verschließen, <strong>kleines Loch<\/strong> in den Deckel stechen (Druckausgleich, Gase entweichen). Tiegelboden muss <strong>flach<\/strong> sein."
},
{
"t": "Durchführung",
"q": "Warum muss der Tiegelboden flach sein?",
"a": "Für einen guten, reproduzierbaren <strong>Wärmekontakt<\/strong> zum Sensor. Ein verbogener Boden erzeugt einen variablen Wärmewiderstand → verfälschte Wärmeströme, verschobene/verbreiterte Peaks, schlechte Basislinie."
},
{
"t": "Durchführung",
"q": "Warum Stickstoff als Spülgas und was bewirkt eine Atmosphärenänderung?",
"a": "N₂ ist <strong>inert<\/strong> → verhindert <strong>Oxidation<\/strong>, sorgt für definierten Wärmeübergang und entfernt Zersetzungsprodukte. In O₂/Luft: oxidative Zersetzung = <strong>exotherm<\/strong> (früher), in N₂/Ar: Pyrolyse = <strong>endotherm<\/strong>."
},
{
"t": "Durchführung",
"q": "Warum muss die DSC kalibriert werden und womit?",
"a": "Um gemessene Temperatur und Signal in <strong>wahre Temperaturen und Wärmeströme/Enthalpien<\/strong> umzurechnen (Sensorempfindlichkeit, thermische Widerstände, Heizrate). Mit <strong>Reinstoffen bekannter Schmelztemperatur und -enthalpie<\/strong>, z. B. <strong>Indium<\/strong> (156,6 °C), Zinn, Zink, Bismut, Blei; für $c_p$ Saphir."
},
{
"t": "Durchführung",
"q": "Wie wählt man ein Messprogramm?",
"a": "Start unterhalb des ersten Effekts (z. B. RT oder darunter, für PP/PE unter $T_g$), Ende ca. <strong>30 °C über $T_m$<\/strong>, aber deutlich unter $T_d$; typisch <strong>10 K/min<\/strong> in N₂. Oft <strong>Heizen–Kühlen–Heizen<\/strong>: 1. Heizen = thermische Vorgeschichte (Verarbeitung), 2. Heizen = Materialeigenschaft."
},
{
"t": "Durchführung",
"q": "Wie erhöht man die Kristallinität der Polymergefäße im Ofen?",
"a": "Tempern bei einer Temperatur <strong>zwischen $T_g$ und $T_m$<\/strong> (im Bereich der Kaltkristallisation, für PET z. B. ≈ 120–180 °C): Ketten werden beweglich und kristallisieren. Literaturdaten ($T_g$, $T_c$, $T_m$) nutzen."
},
{
"t": "Anwendung",
"q": "Wie werden PET-Flaschen und Becher industriell hergestellt?",
"a": "<strong>PET-Flaschen:<\/strong> Spritzgießen eines <strong>Vorformlings (Preform)<\/strong>, dann <strong>Streckblasformen<\/strong> (Erwärmen über $T_g$, axial recken + mit Druckluft aufblasen) → biaxiale Orientierung, dehnungsinduzierte Kristallisation, transparent. <strong>Becher:<\/strong> <strong>Thermoformen/Tiefziehen<\/strong> aus Folie (PS, PP) oder Spritzguss."
},
{
"t": "Anwendung",
"q": "Was passiert bei der thermischen Behandlung von Flaschen und Bechern?",
"a": "Oberhalb $T_g$ relaxieren die eingefrorenen <strong>Orientierungen<\/strong> → <strong>Schrumpfen<\/strong> (Formgedächtnis: PS-Becher wird wieder zur flachen Scheibe). PET kann zusätzlich <strong>kaltkristallisieren<\/strong> → wird trüb/weiß (Sphärolithe), steifer, spröder; Hals (wenig verstreckt, eher amorph) und Wand (verstreckt) verhalten sich unterschiedlich."
},
{
"t": "Anwendung",
"q": "Welche Polymere sollen untersucht/recherchiert werden?",
"a": "PET, PS, PP, PC, PMMA, PVA, PBT, PE (verschiedene), PA (verschiedene). Vorbereitung: Literaturwerte $T_g$, $T_c$, $T_m$, $\\Delta H_m^0$ recherchieren."
},
{
"t": "Anwendung",
"q": "Ungefähre Literaturwerte für PET, PS, PP, PE?",
"a": "<strong>PET:<\/strong> $T_g$ ≈ 70–80 °C, $T_m$ ≈ 250–260 °C. <strong>PS<\/strong> (ataktisch, amorph): $T_g$ ≈ 100 °C, kein $T_m$. <strong>PP<\/strong> (isotaktisch): $T_g$ ≈ −10 bis −20 °C, $T_m$ ≈ 160–165 °C. <strong>PE:<\/strong> $T_g$ ≈ −120 °C, $T_m$ ≈ 110–135 °C (LD/HD). (Werte im Protokoll mit Quelle belegen.)"
},
{
"t": "Anwendung",
"q": "Welche weiteren Methoden helfen bei der Polymeridentifikation?",
"a": "<strong>FTIR/Raman<\/strong> (funktionelle Gruppen), <strong>TGA<\/strong> (Zersetzung, Füllstoffe), <strong>DMA<\/strong> ($T_g$, Modul), <strong>XRD<\/strong> (Kristallinität), <strong>NMR<\/strong>, GPC (Molmasse), Dichtemessung, Brennprobe/Beilstein-Test."
}
];
const mcQuestions = [
{
"q": "Ab welcher Molmasse spricht man laut Skript von Polymeren?",
"o": [
"$10^2$ g/mol",
"$10^3$ g/mol",
"$10^4$ g/mol",
"$10^6$ g/mol"
],
"c": 2,
"e": "Oberhalb von $1\\times10^4$ g/mol."
},
{
"q": "Welche Polymerklasse schmilzt reversibel?",
"o": [
"Duroplaste",
"Elastomere",
"Thermoplaste",
"keine"
],
"c": 2,
"e": "Nur physikalische Bindungen zwischen den Ketten."
},
{
"q": "Welche Polymerklasse ist engmaschig vernetzt?",
"o": [
"Thermoplaste",
"Elastomere",
"Duroplaste",
"Thermoplastische Elastomere"
],
"c": 2,
"e": "Duroplaste (z. B. Epoxidharz) – hart, spröde, zersetzen sich."
},
{
"q": "Was beschreibt die Ceiling-Temperatur?",
"o": [
"$T_g$",
"Gleichgewicht Polymerisation/Depolymerisation ($\\Delta G_p = 0$)",
"Schmelztemperatur",
"Zersetzung in O₂"
],
"c": 1,
"e": "$T_c\\Delta S_p = \\Delta H_p$."
},
{
"q": "PET entsteht durch …",
"o": [
"radikalische Polymerisation",
"Polykondensation",
"Polyaddition",
"Ziegler-Natta"
],
"c": 1,
"e": "Polyester bilden sich unter Wasser-/Alkoholabspaltung."
},
{
"q": "Polypropylen (isotaktisch) wird hergestellt durch …",
"o": [
"kationische Polymerisation",
"koordinative Polymerisation (Ziegler-Natta)",
"Polykondensation",
"anionisch mit Wasser"
],
"c": 1,
"e": "Stereospezifische Katalysatoren ordnen die CH₃-Gruppen."
},
{
"q": "Welche Gleichung verknüpft Wärmestrom und $c_p$?",
"o": [
"$\\dot Q/m = \\beta c_p$",
"$\\dot Q = c_p/\\beta$",
"$\\dot Q = m\\Delta H$",
"$\\dot Q = \\lambda A\\Delta T$"
],
"c": 0,
"e": "Proportionalitätsfaktor = Heizrate β."
},
{
"q": "Was dient meist als Referenz?",
"o": [
"Indium",
"Ein leerer Tiegel",
"Saphir",
"Die gleiche Probe"
],
"c": 1,
"e": "Laut Skript meist ein leerer Tiegel."
},
{
"q": "Der Glasübergang erscheint in der DSC als …",
"o": [
"endothermer Peak",
"exothermer Peak",
"Stufe in der Basislinie",
"gar nicht"
],
"c": 2,
"e": "Übergang 2. Ordnung: Sprung in $c_p$."
},
{
"q": "Kristallisation ist …",
"o": [
"endotherm",
"exotherm",
"thermoneutral",
"nur bei Duroplasten"
],
"c": 1,
"e": "Ordnung → Energie wird frei, ΔS < 0."
},
{
"q": "Schmelzen ist ein Übergang …",
"o": [
"1. Ordnung",
"2. Ordnung",
"0. Ordnung",
"kein Phasenübergang"
],
"c": 0,
"e": "Latente Wärme ΔH ≠ 0."
},
{
"q": "Zersetzung in N₂ erscheint als …",
"o": [
"exothermer Peak",
"endothermer Peak",
"Stufe",
"keine Änderung"
],
"c": 1,
"e": "Pyrolyse = endotherm; Oxidation in O₂ = exotherm."
},
{
"q": "$\\Delta H_m^0$ von PET?",
"o": [
"140,1 J/g",
"207,1 J/g",
"293,6 J/g",
"46,5 J/g"
],
"c": 0,
"e": "Sichina: PET 140,1, PP 207,1, PE 293,6 J/g."
},
{
"q": "PET: $\\Delta H_m$ = 46,5 J/g, $\\Delta H_c$ = 1,65 J/g. Kristallinität?",
"o": [
"33,2 %",
"32,0 %",
"1,2 %",
"46,5 %"
],
"c": 1,
"e": "(46,5 − 1,65)/140,1 = 32,0 %."
},
{
"q": "Was bewirkt kurzes Tempern von PET bei 180 °C?",
"o": [
"$T_g$ sinkt, Kristallinität sinkt",
"$T_g$ steigt, Kristallinität steigt, Kaltkristallisation verschwindet",
"PET wird amorph",
"keine Änderung"
],
"c": 1,
"e": "Sichina: $T_g$ 75 → 93 °C, 32,0 → 39,6 %."
},
{
"q": "Abgeschrecktes PET hat …",
"o": [
"sehr hohe Kristallinität",
"nahezu keine Kristallinität (großer Kaltkristallisationspeak)",
"keinen Glasübergang",
"keinen Schmelzpeak"
],
"c": 1,
"e": "(44,9 − 42,9)/140,1 ≈ 1,4 %."
},
{
"q": "Warum sticht man ein Loch in den Tiegeldeckel?",
"o": [
"Für den Laser",
"Druckausgleich, Gase können entweichen",
"Bessere Wägung",
"Kalibrierung"
],
"c": 1,
"e": "Verhindert Aufblähen/Deformation durch Feuchte- oder Zersetzungsgase."
},
{
"q": "Welches Material eignet sich zur Temperatur-/Enthalpiekalibrierung?",
"o": [
"PET",
"Indium",
"Wasser",
"Polystyrol"
],
"c": 1,
"e": "Reinmetalle mit bekannter Schmelztemperatur/-enthalpie (In, Sn, Zn …)."
},
{
"q": "Wie werden PET-Flaschen hergestellt?",
"o": [
"Tiefziehen",
"Streckblasformen aus einem Preform",
"Pressen",
"Gießen in Formen"
],
"c": 1,
"e": "Spritzgegossener Vorformling wird über $T_g$ gereckt und aufgeblasen."
},
{
"q": "Was passiert mit einem tiefgezogenen PS-Becher oberhalb $T_g$?",
"o": [
"Er kristallisiert",
"Er schrumpft zurück (Orientierung relaxiert)",
"Er zersetzt sich sofort",
"Nichts"
],
"c": 1,
"e": "Formgedächtnis: eingefrorene Orientierung entspannt sich."
},
{
"q": "Wie wirkt steigende Kristallinität auf die Glasstufe?",
"o": [
"größer und tiefer",
"kleiner, breiter, zu höherer T verschoben",
"verschwindet sofort",
"keine Wirkung"
],
"c": 1,
"e": "Kristallite schränken die amorphen Ketten ein."
},
{
"q": "Typische Endtemperatur für eine Kristallinitätsmessung (Sichina)?",
"o": [
"$T_g$",
"30 °C über $T_m$",
"$T_d$ + 100 °C",
"Raumtemperatur"
],
"c": 1,
"e": "Room temperature → 30 °C above melting, 10 °C/min."
}
];
const ftQuestions = [
{
"q": "Was ist das Ziel des Versuchs und welche Eigenschaften lassen sich mit DSC bestimmen?",
"s": [
"Identifikation und thermische Charakterisierung von Polymeren über ihren „Fingerprint“.",
"Bestimmbar: $T_g$, $T_c$, $T_m$, $T_d$, Δ$c_p$, $\\Delta H_c$, $\\Delta H_m$, Kristallisationsgrad, thermische Vorgeschichte, Reinheit/Blends.",
"Einfluss thermischer Behandlung auf Flaschen und Becher.",
"Identifikation einer unbekannten Probe aus bereitgestellten Messdaten."
]
},
{
"q": "Wie werden Polymere unterteilt und welche Eigenschaften haben sie?",
"s": [
"Nach Vernetzung: Thermoplaste (unvernetzt, schmelzbar, amorph/teilkristallin), Elastomere (weitmaschig, gummielastisch), Duroplaste (engmaschig, hart, zersetzen sich).",
"Thermoplastische Elastomere: physikalische Vernetzung durch Kristallite.",
"Nach Aufbau: Homo-/Copolymere, Blends; linear/verzweigt.",
"Struktur bestimmt Dichte, Festigkeit, $T_g$/$T_m$."
]
},
{
"q": "Welche Polymerisationsarten gibt es?",
"s": [
"Stufenwachstum: Polyaddition (ohne Abspaltung, z. B. PUR), Polykondensation (mit Abspaltung, z. B. PET, Nylon).",
"Kettenwachstum über aktive Kettenenden: radikalisch (PS), anionisch/„lebend“ (Butyllithium, Cyanacrylat), kationisch (H₂SO₄), koordinativ/stereospezifisch (Ziegler-Natta, PP).",
"Thermodynamik: $\\Delta G_p = \\Delta H_p - T\\Delta S_p < 0$; Ceiling-Temperatur."
]
},
{
"q": "Wie arbeitet eine (Wärmestrom-)DSC und worauf kommt es bei Probe/Referenz an?",
"s": [
"Ofen mit Probe- und Referenztiegel auf wärmeleitender Scheibe, Temperaturprogramm.",
"ΔT zwischen den Messstellen → über bekannten Wärmewiderstand → Wärmestromdifferenz.",
"Referenz und Probe: gleiche Tiegelart, flacher Boden, guter Kontakt, ähnliche Wärmekapazität; Referenz meist leer.",
"Konstante Heizrate, da $\\dot Q/m = \\beta c_p$; Stickstoff gegen Oxidation.",
"Kalibrierung mit Reinmetallen (In, Sn, Zn)."
]
},
{
"q": "Welche Phasenübergänge gibt es und wie wirken sie auf H, S und $c_p$?",
"s": [
"1. Ordnung (Schmelzen, Kristallisation): H, S, V springen; latente Wärme; $c_p$ divergiert → Peak.",
"2. Ordnung (Glasübergang): H stetig, $c_p$ springt → Stufe; keine latente Wärme.",
"Kristallisation: ΔS = ΔH_c/T_c < 0 (exotherm); Schmelzen: ΔS > 0 (endotherm).",
"Zersetzung: endotherm (N₂) bzw. exotherm (O₂)."
]
},
{
"q": "Berechne und diskutiere den Kristallisationsgrad. Wann ist die Berechnung sinnvoll?",
"s": [
"$\\alpha = (\\Delta H_m + \\Delta H_c)/\\Delta H_m^0$ mit Vorzeichen (ΔH_c < 0).",
"Integrationsgrenzen/Basislinie konsistent wählen; Masse genau bestimmen.",
"Sinnvoll für teilkristalline Thermoplaste mit bekanntem $\\Delta H_m^0$; nicht für amorphe (PS) oder Duroplaste.",
"Probleme: Kristallisation/Umkristallisation während des Heizens, überlappende Peaks, Additive/Füllstoffe, Copolymere, unsichere $\\Delta H_m^0$.",
"Vergleich mit Literatur und PET-Beispiel (32 % / 39,6 % / 1,4 %)."
]
},
{
"q": "Was erwartest du bei der thermischen Behandlung von Flaschen und Bechern – und warum?",
"s": [
"Herstellung: PET-Flasche streckgeblasen (biaxial orientiert, dehnungskristallisiert), Becher tiefgezogen (orientiert, PS amorph / PP teilkristallin).",
"Über $T_g$: Orientierung relaxiert → Schrumpfen/Verformen (Formgedächtnis).",
"PET zwischen $T_g$ und $T_m$: Kaltkristallisation → trüb/weiß, Kristallinität ↑, $T_g$ ↑, Kaltkristallisationspeak verschwindet.",
"Hals vs. Wand: Hals kaum verstreckt → amorpher, größerer Kaltkristallisationspeak.",
"PS: kein Schmelzpeak, nur Glasstufe; PP: Schmelzpeak ~165 °C."
]
},
{
"q": "Wie hängen $T_g$ und Kristallisationsgrad zusammen?",
"s": [
"Glasübergang nur im amorphen Anteil → Stufenhöhe Δ$c_p$ ∝ (1 − α).",
"Kristallite fixieren Ketten (Kettensegmente zwischen Kristalliten) → eingeschränkte Beweglichkeit.",
"Folge: Glasstufe kleiner, breiter, zu höheren Temperaturen verschoben (PET 75 → 93 °C).",
"Vollständig kristallin: kein Glasübergang."
]
},
{
"q": "Was bedeutet das Konzept der „Freiheitsgrade“ in diesem Kontext?",
"s": [
"Moleküle besitzen Translations-, Rotations- und Schwingungsfreiheitsgrade; deren Anregung bestimmt $c_p$.",
"Am Glasübergang werden zusätzliche Freiheitsgrade (kooperative Segmentbewegungen, mikrobrownsche Bewegung) „aufgetaut“ → Sprung in $c_p$.",
"Bei Kristallisation werden Freiheitsgrade eingeschränkt → Entropie sinkt.",
"Thermodynamisch auch Gibbs: F = C − P + 2 für Gleichgewichte (Schmelzen eines Reinstoffs bei p = konst. → F = 0 → feste $T_m$)."
]
},
{
"q": "Wie identifizierst du eine unbekannte Polymerprobe aus DSC-Daten?",
"s": [
"Alle Effekte bestimmen: $T_g$ (Onset/Mitte), Kaltkristallisation, $T_m$ (Peak), ggf. Zersetzung.",
"Mit Literaturwerten vergleichen (z. B. PS nur $T_g$ ≈ 100 °C; PP $T_m$ ≈ 165 °C; PET $T_g$ ≈ 75, $T_m$ ≈ 250 °C; PE $T_m$ 110–135 °C; PA6 $T_m$ ≈ 220 °C).",
"Enthalpien/Kristallinität berechnen, Konsistenz prüfen (2. Heizen!).",
"Abweichungen diskutieren: Heizrate, Vorgeschichte, Additive, Copolymere, Kalibrierung.",
"Ergänzend: FTIR, TGA, DMA, XRD."
]
}
];
const formulas = [
{
"title": "Freie Polymerisationsenthalpie",
"tex": "$$\\Delta G_p = \\Delta H_p - T\\Delta S_p < 0$$",
"note": "Polymerisation spontan."
},
{
"title": "Ceiling-Temperatur",
"tex": "$$T_c = \\frac{\\Delta H_p}{\\Delta S_p}$$",
"note": "Gleichgewicht Polymerisation ⇌ Depolymerisation."
},
{
"title": "Kettenwachstum",
"tex": "$$P_i + M \\rightarrow P_{i+1}$$",
"note": "Anlagerung an das aktive Kettenende."
},
{
"title": "Enthalpiedifferenz",
"tex": "$$\\Delta H = \\int c_p\\,dT$$",
"note": "Gl. (1)."
},
{
"title": "Wärmestrom ↔ $c_p$",
"tex": "$$\\frac{\\dot Q}{m} = \\beta\\,c_p$$",
"note": "Gl. (2); β = Heizrate."
},
{
"title": "Wärmestromdifferenz",
"tex": "$$\\Delta\\dot Q = \\frac{dQ}{dt} = \\frac{dH}{dt}\\Big|_p$$",
"note": "Gl. (3); Peakfläche = ΔH."
},
{
"title": "Wärmekapazität",
"tex": "$$c_p = \\frac{\\text{Wärmestrom}}{\\text{Heizrate}} = \\frac{\\Delta H}{\\Delta T}\\Big|_p$$",
"note": "Gl. (4)."
},
{
"title": "Peakintegration",
"tex": "$$\\Delta H = \\frac{1}{m\\,\\beta}\\int_{T_1}^{T_2}(\\dot Q - \\dot Q_{BL})\\,dT = \\frac{1}{m}\\int_{t_1}^{t_2}(\\dot Q - \\dot Q_{BL})\\,dt$$",
"note": "BL = Basislinie; Ergebnis in J/g."
},
{
"title": "Entropie der Kristallisation",
"tex": "$$\\Delta S = \\frac{\\Delta H_c}{T_c} < 0$$",
"note": "Ordnung nimmt zu."
},
{
"title": "Kristallisationsgrad",
"tex": "$$\\alpha = \\frac{\\Delta H_m + \\Delta H_c}{\\Delta H_m^0}\\quad\\left(= \\frac{|\\Delta H_m| - |\\Delta H_c|}{\\Delta H_m^0}\\right)$$",
"note": "Gl. (5); Vorzeichen beachten!"
},
{
"title": "$\\Delta H_m^0$ (Sichina)",
"tex": "$$\\text{PET } 140{,}1\\quad \\text{PP } 207{,}1\\quad \\text{PE } 293{,}6\\quad \\text{PA6 } 230{,}1\\quad \\text{PA66 } 255{,}8\\;\\;\\mathrm{J/g}$$",
"note": "Theoretische Schmelzenthalpien 100 % kristalliner Polymere."
},
{
"title": "Gibbs-Phasenregel",
"tex": "$$F = C - P + 2$$",
"note": "Zum Konzept der Freiheitsgrade."
}
];
const glossar = [
{
"t": "DSC",
"d": "Differential Scanning Calorimetry – Dynamische Differenzkalorimetrie."
},
{
"t": "DWDK",
"d": "Dynamische Wärmestrom-Differenzkalorimetrie (heat-flux DSC)."
},
{
"t": "Basislinie",
"d": "Signalverlauf ohne Umwandlung; Bezug für Peakintegration."
},
{
"t": "Heizrate β",
"d": "Temperaturänderung pro Zeit, typ. 10 K/min."
},
{
"t": "$T_g$",
"d": "Glasübergangstemperatur – Übergang hart/spröde ↔ weich (amorpher Anteil)."
},
{
"t": "$T_c$ (Kristallisation)",
"d": "Peaktemperatur der (Kalt-)Kristallisation."
},
{
"t": "$T_m$",
"d": "Schmelztemperatur (Peakmaximum)."
},
{
"t": "$T_d$",
"d": "Zersetzungs-/Degradationstemperatur."
},
{
"t": "Ceiling-Temperatur",
"d": "T, bei der Polymerisation und Depolymerisation im Gleichgewicht sind."
},
{
"t": "Kaltkristallisation",
"d": "Kristallisation beim Heizen oberhalb $T_g$ (exotherm)."
},
{
"t": "Latente Wärme",
"d": "Umwandlungswärme bei Übergängen 1. Ordnung."
},
{
"t": "Kristallisationsgrad α",
"d": "Anteil kristalliner Bereiche, aus Enthalpien bestimmt."
},
{
"t": "$\\Delta H_m^0$",
"d": "Schmelzenthalpie eines hypothetisch 100 % kristallinen Polymers."
},
{
"t": "Thermoplast",
"d": "Unvernetztes, reversibel schmelzbares Polymer."
},
{
"t": "Elastomer",
"d": "Weitmaschig vernetztes, gummielastisches Polymer."
},
{
"t": "Duroplast",
"d": "Engmaschig vernetztes, nicht schmelzbares Polymer."
},
{
"t": "Teilkristallin",
"d": "Polymer mit kristallinen und amorphen Bereichen."
},
{
"t": "Isotaktisch",
"d": "Alle Seitengruppen auf derselben Seite der Kette (z. B. iPP)."
},
{
"t": "Polykondensation",
"d": "Stufenreaktion unter Abspaltung kleiner Moleküle."
},
{
"t": "Polyaddition",
"d": "Stufenreaktion ohne Abspaltung."
},
{
"t": "Radikalische Polymerisation",
"d": "Kettenwachstum über Radikale, z. B. PS."
},
{
"t": "Ziegler-Natta-Katalysator",
"d": "Metallorganischer Katalysator für stereospezifische Polymerisation."
},
{
"t": "Mikrobrownsche Bewegung",
"d": "Segmentbewegung der Ketten oberhalb $T_g$."
},
{
"t": "Streckblasformen",
"d": "Herstellung von PET-Flaschen aus einem Vorformling."
},
{
"t": "Thermoformen / Tiefziehen",
"d": "Umformen erwärmter Folien, z. B. zu Bechern."
},
{
"t": "Kapselpresse",
"d": "Werkzeug zum Verschließen der Al-Tiegel."
},
{
"t": "Proteus",
"d": "NETZSCH-Auswertesoftware für DSC-Kurven."
},
{
"t": "PET / PS / PP / PE",
"d": "Polyethylenterephthalat / Polystyrol / Polypropylen / Polyethylen."
}
];
