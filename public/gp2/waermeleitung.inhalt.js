// Inhalt GP II · waermeleitung (unverändert übernommen)
// ============================================================
// INHALT
// ============================================================
const META = {
"id": "waermeleitung",
"file": "GP2_Waermeleitung_Quiz.html",
"title": "Quiz: Wärmeleitung – GP II",
"subtitle": "Grundpraktikum MaWi II – Fourier, Drude-Modell, Wiedemann-Franz, Gefügeeinflüsse & stationäre Messung · TU Darmstadt",
"footer": "GP II · Versuch Wärmeleitung (Kolloquium auf Englisch!)"
};
const flashcards = [
{
"t": "Grundlagen",
"q": "Welche drei Mechanismen der Wärmeübertragung gibt es?",
"a": "<strong>Wärmeleitung<\/strong> (Konduktion), <strong>Konvektion<\/strong> (nur in Fluiden – Flüssigkeiten, Gase) und <strong>Strahlung<\/strong> (relevant bei hohen Temperaturen und in IR-durchlässigen Medien). In Festkörpern dominiert die <strong>Wärmeleitung<\/strong>."
},
{
"t": "Grundlagen",
"q": "Wie ist die Wärmeleitfähigkeit λ definiert?",
"a": "Über das <strong>Fouriersche Gesetz<\/strong>: $$\\dot Q = \\frac{dQ}{dt} = \\lambda A \\frac{dT}{dx}$$ Wärmestrom durch die Fläche A im Temperaturgradienten. Einheit: $\\mathrm{W\\,m^{-1}K^{-1}}$."
},
{
"t": "Grundlagen",
"q": "Was ist die Wärmestromdichte $j_Q$?",
"a": "$j_Q = \\dot Q / A$, damit $j_Q = \\lambda\\, dT/dx$ (Betrag; physikalisch fließt Wärme gegen den Gradienten, $j_Q = -\\lambda\\,\\nabla T$)."
},
{
"t": "Grundlagen",
"q": "Welche Analogie besteht zwischen Wärmeleitung und Diffusion?",
"a": "Fourier ↔ <strong>1. Ficksches Gesetz<\/strong>: Temperaturgradient statt Konzentrationsgradient, Wärmestrom statt Massenstrom, λ statt Diffusionskoeffizient D. Die instationäre Wärmeleitungsgleichung entspricht dem <strong>2. Fickschen Gesetz<\/strong>."
},
{
"t": "Grundlagen",
"q": "Was ist die Temperaturleitfähigkeit $a$?",
"a": "Größe für <strong>instationäre<\/strong> Vorgänge: $$\\lambda = c_p\\,\\rho\\,a$$ mit Dichte ρ und spezifischer Wärmekapazität $c_p$. Einheit $\\mathrm{m^2\\,s^{-1}}$. Beschreibt, wie schnell sich Temperaturänderungen ausbreiten."
},
{
"t": "Grundlagen",
"q": "Wie lautet die Wärmeleitungsgleichung (instationär)?",
"a": "$$\\frac{\\partial T}{\\partial t} = a\\,\\frac{\\partial^2 T}{\\partial x^2}$$ Analog zum 2. Fickschen Gesetz. Instationäre Methoden liefern daher nur <strong>a<\/strong>, nicht direkt λ."
},
{
"t": "Literaturwerte",
"q": "Welche λ-Werte nennt das Skript (Tabelle 1)?",
"a": "Cu <strong>398<\/strong> · Al <strong>230<\/strong> · Fe <strong>75<\/strong> · Al₂O₃ <strong>20–38<\/strong> · Ti <strong>21,3<\/strong> · Ti-Legierung <strong>6,4<\/strong> (jeweils W/(m·K))."
},
{
"t": "Literaturwerte",
"q": "Welche spezifischen elektrischen Widerstände ρ nennt das Skript?",
"a": "Cu $1{,}7\\cdot10^{-8}$ · Al $2{,}6\\cdot10^{-8}$ · Fe $9{,}7\\cdot10^{-8}$ · Ti $40\\cdot10^{-8}$ · Ti-Leg. $>40\\cdot10^{-8}$ · Al₂O₃ $10^{14}$ Ω·m."
},
{
"t": "Elektronen & Phononen",
"q": "Welche Annahmen macht das Drude-Lorentz-Modell?",
"a": "Leitungselektronen bewegen sich wie ein <strong>Gas<\/strong> mit mittlerer Geschwindigkeit v durch das Gitter der Rumpfionen, bis sie nach der <strong>mittleren freien Weglänge l<\/strong> (Flugdauer $\\tau = l/v$) gestreut werden. Später von Sommerfeld (Quantenstatistik) verbessert."
},
{
"t": "Elektronen & Phononen",
"q": "Wie leitet man λ des Elektronengases her?",
"a": "Elektronen tragen je $\\tfrac32 k_BT$: $j_{links/rechts} = \\tfrac16 n v \\tfrac32 k_B T$. Differenz: $j_Q = \\tfrac14 n v k_B(T_l - T_r)$ mit $dT/dx = (T_r - T_l)/2l$ ⇒ $$\\lambda = \\tfrac12 n v l k_B$$"
},
{
"t": "Elektronen & Phononen",
"q": "Wie lautet σ des Elektronengases im Skript?",
"a": "$$\\sigma = \\frac{1}{2}\\frac{e^2 n\\tau}{m_e}$$ (Drude-Ansatz mit dem Vorfaktor des Skripts)."
},
{
"t": "Elektronen & Phononen",
"q": "Was besagt das Wiedemann-Franz-Gesetz?",
"a": "Für reine Elektronenleiter ist $\\lambda/\\sigma$ bei gegebener Temperatur <strong>konstant<\/strong> und ∝ T: $$\\frac{\\lambda}{\\sigma} = \\frac{3k_B^2}{e^2}T \\;(=LT)$$ Gute elektrische Leiter sind gute Wärmeleiter, weil dieselben Elektronen beides transportieren."
},
{
"t": "Elektronen & Phononen",
"q": "Warum leiten auch elektrische Isolatoren Wärme?",
"a": "Über <strong>Gitterschwingungen (Phononen)<\/strong>. Phononenleitung ist in allen Festkörpern möglich, spielt in Metallen aber eine untergeordnete Rolle. Beispiel: Al₂O₃ mit ρ = $10^{14}$ Ω·m hat λ = 20–38 W/(m·K)."
},
{
"t": "Elektronen & Phononen",
"q": "Warum ist Wiedemann-Franz für Nichtleiter und Halbleiter nicht sinnvoll?",
"a": "Dort wird Wärme überwiegend durch <strong>Phononen<\/strong> transportiert, die keine Ladung tragen; σ ist winzig bzw. stark T-abhängig (Ladungsträgerdichte). Das Verhältnis λ/σ ist dann nicht konstant und physikalisch nicht durch dieselben Träger begründet."
},
{
"t": "Elektronen & Phononen",
"q": "Prüfe Wiedemann-Franz mit Tabelle 1 (Cu, Al, Fe, Ti).",
"a": "$\\lambda\\rho/T$ bei 293 K: Cu ≈ $2{,}3\\cdot10^{-8}$, Al ≈ $2{,}0\\cdot10^{-8}$, Fe ≈ $2{,}5\\cdot10^{-8}$, Ti ≈ $2{,}9\\cdot10^{-8}\\;\\mathrm{W\\Omega K^{-2}}$. Klassisch $3(k_B/e)^2 \\approx 2{,}2\\cdot10^{-8}$, Sommerfeld $L = \\pi^2k_B^2/3e^2 \\approx 2{,}44\\cdot10^{-8}$. Abweichungen v. a. bei schlechteren Leitern (Ti, Legierungen): Phononenanteil, inelastische Streuung."
},
{
"t": "Einflussfaktoren",
"q": "Wie hängt λ von der Temperatur ab?",
"a": "Knapp über 0 K <strong>steigt<\/strong> λ mit T (mehr Gitterschwingungen angeregt). Bei weiter steigender T sinkt die freie Weglänge durch <strong>Elektron-Phonon- und Phonon-Phonon-Streuung<\/strong> → λ fällt. Maximum meist <strong>unter 0 °C<\/strong>; bei RT fällt λ meist mit T."
},
{
"t": "Einflussfaktoren",
"q": "Warum ist λ nicht bei T = 0 K maximal?",
"a": "Bei 0 K sind kaum Phononen angeregt und die Wärmekapazität geht gegen 0 → es gibt praktisch nichts, das Wärme trägt. Erst mit steigender T nehmen die Träger zu; dann gewinnt die Streuung → <strong>Maximum bei mittleren Temperaturen<\/strong>."
},
{
"t": "Einflussfaktoren",
"q": "Wie wirken Verunreinigungen und Defekte?",
"a": "Phononen und Elektronen werden an <strong>Leerstellen, Fremdatomen, Versetzungen, Agglomeraten<\/strong> gestreut → kürzere freie Weglänge → <strong>kleineres λ<\/strong>."
},
{
"t": "Einflussfaktoren",
"q": "Warum leiten Legierungen/Mischkristalle schlechter?",
"a": "Unterschiedliche <strong>Atommassen und -größen<\/strong> stören die Periodizität → starke Streuung von Phononen und Elektronen. Beispiel: Ti 21,3 vs. Ti-Legierung 6,4 W/(m·K)."
},
{
"t": "Einflussfaktoren",
"q": "Wie beeinflusst das Gefüge die Wärmeleitung?",
"a": "<strong>Poren<\/strong> und viele kleine <strong>Risse<\/strong> sind Barrieren → Wärmedämmstoffe. <strong>Korngrenzen<\/strong> streuen Phononen (feinkörnig < grobkörnig; bei mikrokristallinem Material geringer Einfluss). <strong>Form<\/strong> von Phasen wichtig (Gusseisen: lamellar vs. kugelig). <strong>Ausgerichtete Fasern<\/strong> → anisotrop."
},
{
"t": "Einflussfaktoren",
"q": "Warum leiten Grenzflächen zwischen zwei Körpern schlecht?",
"a": "Kontakt nur über einzelne <strong>Wärmebrücken<\/strong>; dazwischen trennt ein dünnes, isolierendes <strong>Luftpolster<\/strong> (λ_Luft ≈ 0,026 W/(m·K)) die Körper → Wärmeübergangswiderstand."
},
{
"t": "Einflussfaktoren",
"q": "Ordne nach steigendem λ: Saphir, fein-/grobkörnige Al₂O₃ (dicht, rein), poröse Al₂O₃, feinkörnige Al₂O₃ (dicht, unrein).",
"a": "<strong>porös<\/strong> < <strong>feinkörnig, niedrige Reinheit<\/strong> < <strong>feinkörnig, hohe Reinheit<\/strong> < <strong>grobkörnig, hohe Reinheit<\/strong> < <strong>Saphir-Einkristall<\/strong> (keine Korngrenzen, keine Poren)."
},
{
"t": "Einflussfaktoren",
"q": "Welche Eigenschaften hat ein guter Wärmeisolator?",
"a": "Niedriges λ: <strong>hohe Porosität<\/strong> (eingeschlossene, ruhende Gase), viele Grenzflächen/Risse, amorphe oder komplexe Struktur, keine freien Elektronen, niedrige Dichte; ggf. IR-Strahlung blockieren. Stoffklassen: <strong>poröse Keramiken, Schäume (Polymere), Fasern (Glas-/Mineralwolle), Aerogele, Holz/Kork<\/strong>."
},
{
"t": "Messmethoden",
"q": "Prinzip der stationären Messung?",
"a": "Konstanten Wärmestrom an einer Stelle zuführen, an anderer entziehen → stationäres Temperaturgefälle. ΔT zwischen zwei Punkten entlang des Wärmestroms messen: $$\\lambda = \\frac{\\dot Q}{A}\\cdot\\frac{\\Delta x}{\\Delta T}$$"
},
{
"t": "Messmethoden",
"q": "Wie funktioniert das Laser-Flash-Verfahren?",
"a": "Dünne Scheibe wird vorne durch einen <strong>kurzen Laserpuls<\/strong> aufgeheizt; ein IR-Detektor misst den Temperaturanstieg auf der <strong>Rückseite<\/strong>. Aus Anstiegszeit und Dicke folgt die Temperaturleitfähigkeit a (instationär). Schnell, berührungsfrei → gut für hohe Temperaturen. λ über $\\lambda = c_p\\rho a$."
},
{
"t": "Versuchsaufbau",
"q": "Wie ist die Messapparatur aufgebaut?",
"a": "Kork-isolierter zylindrischer Probenraum; Unterseite über <strong>Widerstand (Dehnungsmessstreifen, 120 Ω)<\/strong> elektrisch beheizt, Oberseite durch <strong>Kühlwasser<\/strong> konstant gehalten. Wärmeübertragung über zwei plane <strong>Kupferplatten<\/strong>, Federmechanismus für Andruck. <strong>Zwei Ni-CrNi-Thermoelemente<\/strong> (d = 0,05 mm) oben/unten, per Taster umschaltbar."
},
{
"t": "Versuchsaufbau",
"q": "Wie bestimmt man die Heizleistung?",
"a": "Spannungsabfall U am Heizwiderstand R = 120 Ω mit dem Multimeter (parallel) messen: $$P = \\dot Q = \\frac{U^2}{R}$$ R hat nur geringe Temperaturabhängigkeit."
},
{
"t": "Versuchsaufbau",
"q": "Wie läuft eine Messung ab?",
"a": "Probe vermessen (Länge, Durchmesser), mit <strong>sparsam Wärmeleitpaste<\/strong> einsetzen, Thermoelemente auf Plausibilität prüfen, Heizspannung langsam erhöhen bis <strong>ΔT ≈ 5 K<\/strong> (Al₂O₃: ≈ 15 K), warten bis beide T <strong>stationär<\/strong>, T oben/unten und U notieren, Heizung runter, Probe ausbauen."
},
{
"t": "Versuchsaufbau",
"q": "Welche Proben werden gemessen?",
"a": "<strong>A<\/strong> lange Cu-Probe (mit Isolation), <strong>B<\/strong> Cu mit verbreiterten Enden (ohne Isolation), <strong>C<\/strong> Titan, <strong>D<\/strong> Titanlegierung, <strong>E<\/strong> dichtes Al₂O₃, <strong>F<\/strong> poröses Al₂O₃ (ohne Paste!)."
},
{
"t": "Versuchsaufbau",
"q": "Warum keine Wärmeleitpaste bei porösem Al₂O₃?",
"a": "Die Paste würde in die <strong>offenen Poren<\/strong> eindringen und sie füllen → das Gefüge und damit λ der Probe würde verfälscht (zu hoch) und die Probe verunreinigt."
},
{
"t": "Versuchsaufbau",
"q": "Warum größere ΔT (≈ 15 K) bei Al₂O₃?",
"a": "Bei <strong>schlecht leitenden<\/strong> Proben ist die Heizleistung bei 5 K sehr klein → relativer Fehler von U und ΔT groß. Größeres ΔT verbessert die Auflösung (Gerätefehler 0,05 K wiegt weniger)."
},
{
"t": "Versuchsaufbau",
"q": "Warum ist die Wärmeleitpaste nötig – und warum schadet zu viel?",
"a": "Ohne Paste: Luftspalte an rauen Kontaktflächen → hoher <strong>Kontaktwiderstand<\/strong>, gemessenes ΔT zu groß → λ zu klein. Paste füllt die Spalte. Zu viel: eigene Schicht mit <strong>kleinem λ<\/strong> (ca. 1–10 W/(m·K)) → zusätzlicher Wärmewiderstand in Serie; quillt evtl. seitlich heraus."
},
{
"t": "Versuchsaufbau",
"q": "Welche Rolle spielt die Isolation?",
"a": "Sie minimiert <strong>seitliche Wärmeverluste<\/strong> (Konvektion/Strahlung), damit die gesamte Heizleistung durch die Probe fließt. Bei gut leitendem Cu ist der Verlust relativ klein (hoher Wärmestrom bei kleinem ΔT); bei <strong>schlecht leitendem Al₂O₃<\/strong> (großes ΔT, kleiner Wärmestrom) ist sie <strong>unverzichtbar<\/strong>."
},
{
"t": "Versuchsaufbau",
"q": "Welcher Cu-Wert (A oder B) ist sinnvoller?",
"a": "Typisch <strong>A<\/strong>: definierte, konstante Querschnittsfläche und Isolation. Bei B mit verbreiterten Enden ist A(x) nicht konstant (welcher Querschnitt gilt?), und ohne Isolation gehen über die große Oberfläche Wärme verloren. Vorteil B: größere Kontaktfläche/geringerer Kontaktwiderstand. Diskutieren!"
},
{
"t": "Versuchsaufbau",
"q": "Warum ist der Ti-Legierungswert so viel kleiner als der von reinem Ti?",
"a": "<strong>Legierungsatome<\/strong> (z. B. Al, V in Ti-6Al-4V) wirken als Streuzentren für Elektronen und Phononen (Massen-/Größenunterschiede, Gitterverzerrung, ggf. Zweiphasengefüge α+β) → kürzere freie Weglänge. Gleichzeitig steigt der elektrische Widerstand (Wiedemann-Franz)."
},
{
"t": "Zusatzversuche",
"q": "Was beobachtet man beim heißen Zylinder auf Holz und Glas mit Thermochromfolie?",
"a": "<strong>Holz:<\/strong> elliptische Farbzone – Wärme breitet sich <strong>entlang der Fasern<\/strong> schneller aus (anisotrop). <strong>Glas:<\/strong> kreisförmige Zone – amorph, <strong>isotrop<\/strong>. Thermochromie = Farbänderung mit der Temperatur."
},
{
"t": "Zusatzversuche",
"q": "Welche anderen Werkstoffe zeigen anisotrope Wärmeleitung wie Holz?",
"a": "<strong>Faserverbundwerkstoffe<\/strong> (CFK/GFK mit ausgerichteten Fasern), <strong>Graphit<\/strong> und Schichtkristalle (z. B. h-BN), nicht-kubische <strong>Einkristalle<\/strong> (Saphir, Quarz), stark texturierte/gewalzte Materialien, Bambus, Knochen."
},
{
"t": "Zusatzversuche",
"q": "Was ist der Tauchversuch?",
"a": "Platten aus <strong>fünf Werkstoffen<\/strong> werden paarweise zur Hälfte in ein <strong>heißes Silikonölbad<\/strong> getaucht und mit den Händen (<strong>Handschuhe!<\/strong>) relativ zueinander nach gefühlter Wärmeleitfähigkeit geordnet. Ergebnis mit Literaturwerten vergleichen."
},
{
"t": "Fehlerrechnung",
"q": "Welche Gerätefehler gibt das Skript an?",
"a": "Spannung <strong>0,01 V<\/strong> · Temperatur <strong>0,05 K<\/strong> · Widerstand <strong>0,25 Ω<\/strong> · Länge/Durchmesser <strong>$5\\cdot10^{-5}$ m<\/strong>."
},
{
"t": "Fehlerrechnung",
"q": "Wie lautet der relative Fehler von λ (Gauß)?",
"a": "Mit $\\lambda = \\frac{4U^2 L}{R\\pi d^2\\Delta T}$: $$\\frac{\\Delta\\lambda}{\\lambda} = \\sqrt{\\left(2\\frac{\\Delta U}{U}\\right)^2 + \\left(\\frac{\\Delta R}{R}\\right)^2 + \\left(\\frac{\\Delta L}{L}\\right)^2 + \\left(2\\frac{\\Delta d}{d}\\right)^2 + \\left(\\frac{\\Delta(\\Delta T)}{\\Delta T}\\right)^2}$$ mit $\\Delta(\\Delta T) = \\sqrt2\\cdot0{,}05$ K."
},
{
"t": "Fehlerrechnung",
"q": "Welche systematischen Fehler verfälschen λ – und in welche Richtung?",
"a": "<strong>Kontaktwiderstände<\/strong> (Luft/Paste) vergrößern das gemessene ΔT → λ wird <strong>unterschätzt<\/strong>. <strong>Seitliche Wärmeverluste<\/strong>: nicht die ganze Leistung P fließt durch die Probe, gerechnet wird aber mit P → λ wird <strong>überschätzt<\/strong>. Außerdem: Thermoelemente nicht exakt an den Probenenden, nicht stationär abgelesen, Probenreinheit/Legierungszustand anders als im Literaturmaterial."
}
];
const mcQuestions = [
{
"q": "Einheit der Wärmeleitfähigkeit?",
"o": [
"W/(m²·K)",
"W/(m·K)",
"J/(kg·K)",
"m²/s"
],
"c": 1,
"e": "Aus $\\dot Q = \\lambda A\\,dT/dx$: W = λ · m² · K/m → λ in W/(m·K)."
},
{
"q": "Einheit der Temperaturleitfähigkeit a?",
"o": [
"W/(m·K)",
"m²/s",
"K/s",
"J/K"
],
"c": 1,
"e": "$a = \\lambda/(c_p\\rho)$ → m²/s, wie ein Diffusionskoeffizient."
},
{
"q": "Welcher Mechanismus spielt in Festkörpern die Hauptrolle?",
"o": [
"Konvektion",
"Strahlung",
"Wärmeleitung",
"Verdampfung"
],
"c": 2,
"e": "Konvektion braucht Fluide, Strahlung wird erst bei hoher T wichtig."
},
{
"q": "Welche Gleichung ist analog zum 2. Fickschen Gesetz?",
"o": [
"$\\dot Q = \\lambda A\\,dT/dx$",
"$\\partial T/\\partial t = a\\,\\partial^2T/\\partial x^2$",
"$\\lambda = c_p\\rho a$",
"$P = U^2/R$"
],
"c": 1,
"e": "Die instationäre Wärmeleitungsgleichung."
},
{
"q": "Was misst das Laser-Flash-Verfahren direkt?",
"o": [
"λ",
"Die Temperaturleitfähigkeit a",
"σ",
"$c_p$"
],
"c": 1,
"e": "Instationär → nur a; λ folgt über $\\lambda = c_p\\rho a$."
},
{
"q": "Nach dem Skript gilt für das Elektronengas:",
"o": [
"$\\lambda = \\tfrac12 n v l k_B$",
"$\\lambda = n e \\mu$",
"$\\lambda = \\tfrac13 c_V v^2$",
"$\\lambda = k_B T/e$"
],
"c": 0,
"e": "Herleitung aus der Differenz der Wärmeströme von links und rechts über eine freie Weglänge."
},
{
"q": "Wiedemann-Franz: λ/σ ist proportional zu …",
"o": [
"1/T",
"T",
"T²",
"konstant, unabhängig von T"
],
"c": 1,
"e": "$\\lambda/\\sigma = LT$ – bei fester Temperatur konstant, aber ∝ T."
},
{
"q": "Welches Material hat laut Tabelle die geringste Wärmeleitfähigkeit?",
"o": [
"Ti",
"Fe",
"Ti-Legierung",
"Al₂O₃"
],
"c": 2,
"e": "Ti-Leg. 6,4 W/(m·K) < Al₂O₃ 20–38 < Ti 21,3 < Fe 75."
},
{
"q": "Wodurch leitet Al₂O₃ Wärme?",
"o": [
"Freie Elektronen",
"Phononen",
"Ionenleitung",
"Konvektion in Poren"
],
"c": 1,
"e": "Isolator (ρ = $10^{14}$ Ω·m) → Gitterschwingungen."
},
{
"q": "Wo liegt das λ-Maximum der meisten Materialien?",
"o": [
"bei 0 K",
"unter 0 °C",
"bei Raumtemperatur",
"am Schmelzpunkt"
],
"c": 1,
"e": "Steigende Phononenzahl vs. zunehmende Streuung → Maximum meist unter 0 °C."
},
{
"q": "Warum leiten grobkörnige Keramiken besser als feinkörnige?",
"o": [
"Mehr Poren",
"Weniger Korngrenzen, die Phononen streuen",
"Höhere Dichte der Elektronen",
"Höherer Schmelzpunkt"
],
"c": 1,
"e": "Korngrenzen streuen Phononen; weniger Grenzen → längere freie Weglänge."
},
{
"q": "Wie wird die Heizleistung bestimmt?",
"o": [
"$P = UI$ mit Strommessung",
"$P = U^2/R$ mit R = 120 Ω",
"$P = \\lambda A\\Delta T$",
"über das Kühlwasser"
],
"c": 1,
"e": "Spannungsabfall am 120-Ω-Dehnungsmessstreifen messen."
},
{
"q": "Welche Thermoelemente werden verwendet?",
"o": [
"Pt-PtRh (Typ S)",
"Ni-CrNi (Typ K)",
"Cu-CuNi (Typ T)",
"Widerstandsthermometer Pt100"
],
"c": 1,
"e": "Zwei Ni-CrNi-Thermoelemente mit 0,05 mm Durchmesser."
},
{
"q": "Ziel-ΔT bei der Kupferprobe?",
"o": [
"≈ 1 K",
"≈ 5 K",
"≈ 15 K",
"≈ 50 K"
],
"c": 1,
"e": "Cu: ~5 K; Al₂O₃: ~15 K."
},
{
"q": "Bei welcher Probe wird keine Wärmeleitpaste verwendet?",
"o": [
"Cu A",
"Ti C",
"Dichtes Al₂O₃",
"Poröses Al₂O₃"
],
"c": 3,
"e": "Paste würde in die Poren eindringen."
},
{
"q": "Bei welcher Probe muss auf die Isolation verzichtet werden?",
"o": [
"Cu-Probe A",
"Cu-Probe B mit verbreiterten Enden",
"Ti-Legierung",
"poröses Al₂O₃"
],
"c": 1,
"e": "Die verbreiterten Enden passen nicht in die Isolation."
},
{
"q": "Warum schadet zu viel Wärmeleitpaste?",
"o": [
"Sie leitet zu gut",
"Sie bildet eine zusätzliche Schicht mit niedrigem λ",
"Sie ist elektrisch leitend",
"Sie verdampft"
],
"c": 1,
"e": "Paste ist viel schlechter als Metall → zusätzlicher Serienwiderstand."
},
{
"q": "Holz mit Thermochromfolie zeigt …",
"o": [
"einen Kreis",
"eine Ellipse entlang der Faser",
"keine Farbänderung",
"ein Schachbrettmuster"
],
"c": 1,
"e": "Anisotrop: parallel zu den Fasern höhere Wärmeleitfähigkeit."
},
{
"q": "Richtige Reihenfolge (λ steigend)?",
"o": [
"Saphir < grobkörnig < porös",
"porös < feinkörnig unrein < feinkörnig rein < grobkörnig rein < Saphir",
"feinkörnig rein < porös < Saphir",
"alle gleich, da gleiche Chemie"
],
"c": 1,
"e": "Poren > Verunreinigungen > Korngrenzen als Streuquellen; Einkristall am besten."
},
{
"q": "Gerätefehler der Temperaturmessung laut Skript?",
"o": [
"0,01 K",
"0,05 K",
"0,25 K",
"1 K"
],
"c": 1,
"e": "Spannung 0,01 V, Temperatur 0,05 K, Widerstand 0,25 Ω, Länge $5\\cdot10^{-5}$ m."
},
{
"q": "Wie groß ist der Exponent von d im relativen Fehler von λ?",
"o": [
"1",
"2",
"½",
"3"
],
"c": 1,
"e": "$A = \\pi d^2/4$ → Faktor 2 vor $\\Delta d/d$."
}
];
const ftQuestions = [
{
"q": "Leite die Wärmeleitfähigkeit des Elektronengases nach Drude/Lorentz her.",
"s": [
"Elektronen als Gas: Dichte n, Geschwindigkeit v, freie Weglänge l, Energie $\\tfrac32k_BT$.",
"Wärmeströme durch eine Fläche: $j_{l} = \\tfrac16 n v \\tfrac32 k_B T_l$, $j_r = \\tfrac16 n v \\tfrac32 k_B T_r$ (1/6 der Elektronen fliegen in jede Richtung).",
"Netto: $j_Q = \\tfrac14 n v k_B (T_l - T_r)$.",
"Gradient über 2l: $dT/dx = (T_r - T_l)/2l$.",
"Mit $j_Q = \\lambda\\,dT/dx$ (Betrag) folgt $\\lambda = \\tfrac12 n v l k_B$."
]
},
{
"q": "Erkläre das Wiedemann-Franz-Gesetz und überprüfe es mit Tabelle 1.",
"s": [
"Gleiche Träger (Elektronen) für Ladung und Wärme → $\\lambda/\\sigma = LT$.",
"Skript: $\\lambda/\\sigma = 3k_B^2T/e^2$ (klassisch, ≈ $2{,}2\\cdot10^{-8}$ W·Ω/K²); Sommerfeld: $L = \\pi^2k_B^2/3e^2 = 2{,}44\\cdot10^{-8}$.",
"Tabelle (T ≈ 293 K): Cu 2,3, Al 2,0, Fe 2,5, Ti 2,9 (×$10^{-8}$) – gut für reine Metalle, Abweichungen bei Ti/Legierungen.",
"Gründe: Phononenbeitrag, inelastische Elektronenstreuung, Temperatur der Literaturwerte, Reinheit.",
"Nicht sinnvoll für Isolatoren/Halbleiter: Phononenleitung dominiert, σ winzig/stark T-abhängig."
]
},
{
"q": "Welche Faktoren beeinflussen die Wärmeleitfähigkeit eines Werkstoffs?",
"s": [
"<strong>Temperatur:<\/strong> Maximum bei tiefen T, bei RT meist abfallend.",
"<strong>Verunreinigungen/Defekte:<\/strong> Streuung → λ sinkt.",
"<strong>Mischkristalle/Legierungen:<\/strong> Massen-/Größenunterschiede → starke Streuung.",
"<strong>Gefüge:<\/strong> Poren, Risse, Korngröße, Phasenform (Gusseisen), Faserorientierung (Anisotropie).",
"<strong>Grenzflächen:<\/strong> Wärmebrücken + Luftpolster → Übergangswiderstand."
]
},
{
"q": "Warum hat λ ein Maximum bei mittleren Temperaturen statt bei 0 K?",
"s": [
"Bei T → 0 sind kaum Phononen angeregt, $c_V \\to 0$ → kaum Wärmetransport.",
"Mit steigender T: mehr Phononen → λ steigt (Defektstreuung begrenzt).",
"Bei höherer T: Phonon-Phonon-(Umklapp-) und Elektron-Phonon-Streuung → freie Weglänge sinkt → λ fällt.",
"Maximum meist unter 0 °C; Lage hängt von Reinheit/Defekten ab."
]
},
{
"q": "Berechne λ für Kupfer aus den Messdaten und diskutiere A vs. B.",
"s": [
"$P = U^2/R$, $A = \\pi d^2/4$, $\\lambda = \\frac{P\\,L}{A\\,\\Delta T}$.",
"Fehler nach Gauß (siehe Formelsammlung), Gerätefehler aus Skript.",
"A: konstanter Querschnitt, isoliert → klarer definierte Geometrie.",
"B: verbreiterte Enden → Querschnitt nicht konstant, keine Isolation → Verluste; aber größere Kontaktfläche.",
"Vergleich mit 398 W/(m·K); Wärmeleitpaste: nötig gegen Luftspalte, zu viel = zusätzlicher Widerstand."
]
},
{
"q": "Diskutiere Ti vs. Ti-Legierung und dichtes vs. poröses Al₂O₃.",
"s": [
"Ti 21,3 vs. Legierung 6,4 W/(m·K): Legierungsatome/Zweiphasengefüge streuen Elektronen und Phononen.",
"Dichtes Al₂O₃: Phononenleitung, 20–38 W/(m·K).",
"Poröses Al₂O₃: Poren (Gas, λ sehr klein) unterbrechen Wärmepfade → deutlich kleiner.",
"Isolation hier unverzichtbar (kleiner Wärmestrom, großes ΔT → relative Verluste groß).",
"Keine Paste bei porösem Material (füllt Poren)."
]
},
{
"q": "Erkläre die Beobachtungen an Holz und Glas mit Thermochromfolie.",
"s": [
"Thermochromie: Folie ändert ihre Farbe mit der Temperatur → macht Isothermen sichtbar.",
"Glas amorph und isotrop → kreisförmige Farbringe.",
"Holz: Zellulosefasern in Längsrichtung → höhere λ parallel zur Faser → Ellipse.",
"Weitere anisotrope Werkstoffe: Faserverbunde, Graphit, Schichtkristalle, nicht-kubische Einkristalle."
]
},
{
"q": "Welche Eigenschaften braucht ein guter Isolatorwerkstoff?",
"s": [
"Keine freien Elektronen (elektrischer Isolator).",
"Viele Streuzentren: Poren, Grenzflächen, amorphe Struktur, komplexe Einheitszellen.",
"Ruhende Gase in kleinen, geschlossenen Poren (keine Konvektion), ggf. Vakuum.",
"Niedrige Dichte; IR-Strahlung blockieren bei hohen T.",
"Beispiele: Schaumpolymere, Mineral-/Glaswolle, poröse Keramiken, Aerogele, Kork/Holz."
]
},
{
"q": "Stationäre vs. instationäre Messmethoden – Vor- und Nachteile.",
"s": [
"Stationär: konstanter Wärmestrom, ΔT messen → direkt λ; langsam (Gleichgewicht abwarten), Kontakt- und Verlustprobleme.",
"Instationär (z. B. Laser-Flash): Ausbreitung einer Temperaturänderung, liefert a; schnell, berührungsfrei, hohe T möglich.",
"Für λ aus a werden ρ und $c_p$ zusätzlich benötigt."
]
},
{
"q": "Welche Fehlerquellen treten im Versuch auf und wie wirken sie?",
"s": [
"Gerätefehler (U 0,01 V, T 0,05 K, R 0,25 Ω, Länge 5·10⁻⁵ m) → Gauß-Fortpflanzung.",
"Kontaktwiderstände an den Cu-Platten (Paste, Luft).",
"Seitliche Wärmeverluste trotz Kork; fehlende Isolation bei B.",
"Nicht-stationärer Zustand beim Ablesen; Thermoelementposition.",
"Materialabweichungen (Reinheit, Porosität, Legierungsgehalt) vs. Literaturwert."
]
}
];
const formulas = [
{
"title": "Fouriersches Gesetz",
"tex": "$$\\dot Q = \\frac{dQ}{dt} = \\lambda A \\frac{dT}{dx}$$",
"note": "Gl. 1; λ in W/(m·K)."
},
{
"title": "Wärmestromdichte",
"tex": "$$j_Q = \\frac{\\dot Q}{A} = \\lambda\\frac{dT}{dx}$$",
"note": "Gl. 2/3."
},
{
"title": "Temperaturleitfähigkeit",
"tex": "$$\\lambda = c_p\\,\\rho\\,a$$",
"note": "Gl. 4; a in m²/s."
},
{
"title": "Wärmeströme der Elektronen",
"tex": "$$j_{l,r} = \\frac16\\,n\\,v\\,\\frac32 k_B T_{l,r},\\qquad j_Q = \\frac14 n v k_B (T_l - T_r)$$",
"note": "Gl. 5–7."
},
{
"title": "Gradient über die freie Weglänge",
"tex": "$$\\frac{dT}{dx} = \\frac{T_r - T_l}{2l}$$",
"note": "Gl. 8."
},
{
"title": "λ des Elektronengases",
"tex": "$$\\lambda = \\frac12\\,n\\,v\\,l\\,k_B$$",
"note": "Gl. 9."
},
{
"title": "σ des Elektronengases",
"tex": "$$\\sigma = \\frac12\\,\\frac{e^2 n\\tau}{m_e}$$",
"note": "Gl. 10; $\\tau = l/v$."
},
{
"title": "Wiedemann-Franz",
"tex": "$$\\frac{\\lambda}{\\sigma} = \\frac{m_e k_B v^2}{e^2} = \\frac{3k_B^2}{e^2}T$$",
"note": "Gl. 11; quantenmechanisch $L = \\pi^2k_B^2/(3e^2) = 2{,}44\\cdot10^{-8}\\,\\mathrm{W\\Omega K^{-2}}$."
},
{
"title": "Wärmeleitungsgleichung",
"tex": "$$\\frac{\\partial T}{\\partial t} = a\\frac{\\partial^2 T}{\\partial x^2}$$",
"note": "Gl. 12; analog 2. Fick."
},
{
"title": "Heizleistung",
"tex": "$$P = \\frac{U^2}{R},\\quad R = 120\\,\\Omega$$",
"note": "U = Spannungsabfall am Heizwiderstand."
},
{
"title": "Auswerteformel",
"tex": "$$\\lambda = \\frac{P\\,L}{A\\,\\Delta T} = \\frac{4\\,U^2 L}{R\\,\\pi d^2\\,\\Delta T}$$",
"note": "L = Probenlänge, d = Durchmesser, ΔT = T_unten − T_oben."
},
{
"title": "Gauß-Fehler",
"tex": "$$\\frac{\\Delta\\lambda}{\\lambda} = \\sqrt{\\left(\\frac{2\\Delta U}{U}\\right)^2 + \\left(\\frac{\\Delta R}{R}\\right)^2 + \\left(\\frac{\\Delta L}{L}\\right)^2 + \\left(\\frac{2\\Delta d}{d}\\right)^2 + \\left(\\frac{\\Delta(\\Delta T)}{\\Delta T}\\right)^2}$$",
"note": "Gerätefehler: 0,01 V · 0,25 Ω · 5·10⁻⁵ m · 0,05 K (ΔT: $\\sqrt2\\cdot0{,}05$ K)."
}
];
const glossar = [
{
"t": "Wärmeleitung (Konduktion)",
"d": "Energietransport ohne Materialtransport, in Festkörpern durch Elektronen und Phononen."
},
{
"t": "Konvektion",
"d": "Wärmetransport durch strömende Fluide."
},
{
"t": "Wärmestrahlung",
"d": "Transport über elektromagnetische (IR-)Strahlung; wichtig bei hohen T."
},
{
"t": "Wärmeleitfähigkeit λ",
"d": "Proportionalitätsfaktor zwischen Wärmestromdichte und Temperaturgradient."
},
{
"t": "Temperaturleitfähigkeit a",
"d": "λ/(ρ c_p); bestimmt die Geschwindigkeit instationärer Temperaturausgleiche."
},
{
"t": "Phonon",
"d": "Quant der Gitterschwingung; Wärmeträger in Isolatoren."
},
{
"t": "Mittlere freie Weglänge",
"d": "Mittlere Strecke zwischen zwei Streuereignissen eines Trägers."
},
{
"t": "Drude-Modell",
"d": "Klassisches Modell freier Elektronen als Gas zwischen Rumpfionen."
},
{
"t": "Wiedemann-Franz-Gesetz",
"d": "λ/σ = L·T für Metalle; L = Lorenz-Zahl."
},
{
"t": "Lorenz-Zahl",
"d": "$L = \\pi^2k_B^2/(3e^2) \\approx 2{,}44\\cdot10^{-8}$ W·Ω/K²."
},
{
"t": "Umklapp-Prozess",
"d": "Phonon-Phonon-Streuung, die den Wärmestrom bei hohen T begrenzt."
},
{
"t": "Stationär",
"d": "Zeitlich unveränderlicher Zustand (konstantes T-Profil)."
},
{
"t": "Instationär",
"d": "Zeitlich veränderlicher Temperaturverlauf (z. B. Laser-Flash)."
},
{
"t": "Laser-Flash-Methode",
"d": "Laserpuls auf Vorderseite, IR-Detektion auf Rückseite → a."
},
{
"t": "Thermoelement",
"d": "Temperaturfühler aus zwei Metallen (hier Ni-CrNi), Thermospannung ∝ ΔT (Seebeck)."
},
{
"t": "Dehnungsmessstreifen",
"d": "Hier als Heizwiderstand (120 Ω) genutzt."
},
{
"t": "Wärmeleitpaste",
"d": "Paste zum Füllen von Luftspalten zwischen Kontaktflächen."
},
{
"t": "Kontaktwiderstand",
"d": "Zusätzlicher Wärmewiderstand an Grenzflächen durch Wärmebrücken und Luftpolster."
},
{
"t": "Anisotropie",
"d": "Richtungsabhängigkeit einer Eigenschaft (z. B. λ in Holz)."
},
{
"t": "Thermochromie",
"d": "Reversible Farbänderung eines Stoffes mit der Temperatur."
},
{
"t": "Porosität",
"d": "Volumenanteil der Poren; senkt λ stark."
},
{
"t": "Mischkristall",
"d": "Feste Lösung; Fremdatome streuen Elektronen und Phononen."
},
{
"t": "Saphir",
"d": "Einkristallines α-Al₂O₃ – höchste λ der Al₂O₃-Varianten."
},
{
"t": "Gauß-Fehlerfortpflanzung",
"d": "Quadratische Addition relativer bzw. absoluter Einzelfehler."
}
];
