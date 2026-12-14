// Inhalt GP II · afm (unverändert übernommen)
// ============================================================
// INHALT
// ============================================================
const META = {
"id": "afm",
"file": "GP2_AFM_Quiz.html",
"title": "Quiz: Rasterkraftmikroskopie (AFM) – GP II",
"subtitle": "Grundpraktikum MaWi II – Funktionsprinzip, Cantilever, Piezos, PI-Regler, Kräfte, Betriebsmodi, CLSM & optische Speichermedien · TU Darmstadt",
"footer": "GP II · Versuch AFM"
};
const flashcards = [
{
"t": "Motivation",
"q": "Warum braucht man Rastersondenmikroskope?",
"a": "Lichtmikroskope sind beugungsbegrenzt: Strukturen in der Größenordnung der Lichtwellenlänge (400–700 nm) und darunter lassen sich nicht mehr auflösen. Rastersondenmikroskope tasten die Oberfläche mit einer <strong>scharfen Spitze<\/strong> ab und erreichen den <strong>Nanometer- bis atomaren Bereich<\/strong>."
},
{
"t": "Motivation",
"q": "Wie lautet die Abbe-Auflösungsgrenze?",
"a": "$$d = \\frac{\\lambda}{2\\,n\\,\\sin\\alpha}$$ λ = Wellenlänge, n = Brechungsindex zwischen Objekt und Objektiv, α = halber Öffnungswinkel ($n\\sin\\alpha$ = numerische Apertur)."
},
{
"t": "Motivation",
"q": "Welche Rastersondenmikroskope gibt es und was haben sie gemeinsam?",
"a": "<strong>SNOM<\/strong> (Rasternahfeldmikroskop), <strong>STM<\/strong> (Rastertunnelmikroskop), <strong>AFM<\/strong> (Rasterkraftmikroskop). Gemeinsam: <strong>rückgekoppelter Regelmechanismus<\/strong> und <strong>zeilenweises Abtasten<\/strong> mit scharfer Spitze → lokale Probeneigenschaften."
},
{
"t": "Motivation",
"q": "Wer hat das AFM erfunden und warum?",
"a": "<strong>Binnig, Quate und Gerber, 1986<\/strong> – als Weiterentwicklung des STM (Nobelpreis 1986), um auch <strong>elektrisch isolierende<\/strong> Oberflächen mit atomarer Auflösung abzubilden. STM braucht leitfähige Proben (Tunnelstrom), AFM misst Kräfte."
},
{
"t": "Motivation",
"q": "Welche Anwendungen hat das AFM neben der Abbildung?",
"a": "<strong>Oberflächenmanipulation<\/strong> (Probenbearbeitung, Nanolithografie), Bestimmung <strong>mechanischer Eigenschaften<\/strong> (Kraft-Abstands-Kurven, Steifigkeit, Adhäsion), Messung magnetischer/elektrischer Kräfte (MFM, EFM), Bio-Anwendungen in Flüssigkeit."
},
{
"t": "Funktionsprinzip",
"q": "Wie funktioniert ein AFM grundsätzlich?",
"a": "Eine feine <strong>Spitze an einem Biegebalken (Cantilever)<\/strong> wechselwirkt mit der Probenoberfläche. Die Kraft lenkt den Balken aus (Hooke). Die Auslenkung wird per <strong>Laser + segmentierter Photodiode<\/strong> gemessen, ein <strong>Regelkreis<\/strong> steuert den z-Piezo, x-y-Piezos rastern zeilenweise."
},
{
"t": "Funktionsprinzip",
"q": "Wie hängen Kraft und Auslenkung zusammen?",
"a": "<strong>Hookesches Gesetz:<\/strong> $$F = k_c\\cdot\\Delta s$$ $k_c$ = Federkonstante des Cantilevers, Δs = Auslenkung."
},
{
"t": "Funktionsprinzip",
"q": "Wie wird die Balkenauslenkung gemessen?",
"a": "Meist optisch (<strong>Lichtzeiger<\/strong>): Laser wird von der Balkenrückseite auf eine <strong>segmentierte, positionssensitive Photodiode<\/strong> reflektiert. In Ruhe gleiche Photoströme in allen Segmenten; das <strong>Differenzsignal Top − Bottom<\/strong> ist ein Maß für die vertikale Verbiegung. Alternativen: Tunnel-, kapazitive, piezoresistive, piezoelektrische Detektion."
},
{
"t": "Bauelemente",
"q": "Woraus bestehen Spitze und Cantilever?",
"a": "Meist aus <strong>Si oder Si₃N₄<\/strong> – großtechnisch per Lithografie und Ätzen herstellbar. Typischer Balken ca. 200 µm lang, 25 µm breit; pyramidale oder konische Spitze."
},
{
"t": "Bauelemente",
"q": "Wie berechnet man die Federkonstante aus den Abmessungen?",
"a": "$$k_c = \\frac{E\\,w\\,t_c^3}{4L^3}$$ E = E-Modul, w = Breite, $t_c$ = Dicke, L = Länge. Starke Abhängigkeit von Dicke (³) und Länge (³)."
},
{
"t": "Bauelemente",
"q": "Was ist die Sader-Methode?",
"a": "Bestimmung von $k_c$ aus <strong>Breite b, Länge L, Resonanzfrequenz ω₀, Gütefaktor Q<\/strong> und der Dichte ρ des umgebenden Mediums über die <strong>hydrodynamische Funktion<\/strong> Γ(Re): $$k_c = 0{,}1906\\,\\rho\\,b^2 L\\,Q\\,\\Gamma_i(\\omega_0)\\,\\omega_0^2$$"
},
{
"t": "Bauelemente",
"q": "Typische Werte von $k_c$, $\\omega_0$ und Spitzenradius?",
"a": "<strong>Federkonstante:<\/strong> 0,03–40 N/m · <strong>Resonanzfrequenz:<\/strong> 10–400 kHz · <strong>Spitzenradius:<\/strong> 10–100 nm, Öffnungswinkel ca. 35°."
},
{
"t": "Bauelemente",
"q": "Wann wählt man weiche bzw. steife Cantilever?",
"a": "<strong>Weich (kleines k):<\/strong> empfindlich, kleine Kräfte → schont <strong>weiche/empfindliche Proben<\/strong> (Kontaktmodus). <strong>Steif, hohe Resonanzfrequenz:<\/strong> für dynamische Modi (Tapping), unempfindlich gegen <strong>externe Vibrationen<\/strong>, verhindert „Snap-in“."
},
{
"t": "Bauelemente",
"q": "Wie hängt die Resonanzfrequenz von k und m ab?",
"a": "$$\\omega_0 = \\sqrt{\\frac{k_c}{m}}$$ m = effektive Masse des Balkens. Hohe ω₀ = wenig Störung durch Gebäude-/Trittschwingungen."
},
{
"t": "Bauelemente",
"q": "Wie funktionieren Piezostellelemente?",
"a": "<strong>Piezoelektrischer Effekt:<\/strong> Druck verschiebt Ionen in Kristallen <strong>ohne Inversionszentrum<\/strong> → Ladungsschwerpunkte trennen sich → Polarisation/Spannung. <strong>Inverser Effekt (Piezostriktion):<\/strong> angelegte Spannung → Verformung, annähernd <strong>linear<\/strong> in U. Material meist <strong>PZT<\/strong> (Blei-Zirkonat-Titanat)."
},
{
"t": "Bauelemente",
"q": "Wozu dient der Regelkreis und woraus besteht er?",
"a": "Er stellt eine <strong>definierte Auflagekraft<\/strong> ein: Photodiodensignal → <strong>Vorverstärker<\/strong> → <strong>PI-Regler<\/strong> (Soll/Ist-Vergleich) → z-Piezo; Datenerfassung speichert Rohsignal und Regelsignal (Topografie)."
},
{
"t": "Bauelemente",
"q": "Was machen P- und I-Anteil des Reglers?",
"a": "<strong>P:<\/strong> Korrektur ∝ momentaner Abweichung → <strong>schnell<\/strong>, aber keine vollständige Ausregelung (bleibende Regelabweichung). <strong>I:<\/strong> integriert die Abweichung über die Zeit → je länger, desto stärker; Sprungantwort = Ursprungsgerade → <strong>vollständiger Ausgleich<\/strong>. PI = Parallelschaltung beider."
},
{
"t": "Kräfte",
"q": "Welche Kräfte wirken zwischen Spitze und Probe?",
"a": "<strong>Langreichweitig<\/strong> (ganzer Spitzenkörper): elektrostatisch, magnetostatisch. <strong>Kurzreichweitig<\/strong> (vorderste Atome): Van-der-Waals, chemische Bindung, Pauli-Abstoßung. Zusätzlich <strong>Kapillarkräfte<\/strong> an hydrophilen Oberflächen. Bei Annäherung erst attraktiv, nach dem Potentialminimum repulsiv."
},
{
"t": "Kräfte",
"q": "Wie entstehen Van-der-Waals-Kräfte und wie skalieren sie?",
"a": "Temporäre Fluktuationen der Elektronendichte bilden <strong>Dipole<\/strong>, die in Nachbarteilchen Dipole induzieren → Anziehung. Potential $$V_{vdW} \\propto r^{-6}$$"
},
{
"t": "Kräfte",
"q": "Was ist die Pauli-Abstoßung?",
"a": "Überlappen voll besetzte Orbitale, verbietet das <strong>Pauli-Prinzip<\/strong> (Fermionen nicht in allen Quantenzahlen gleich) diesen Zustand → starke Abstoßung, $$V_{Pauli} \\propto r^{-12}$$ Sehr kurzreichweitig."
},
{
"t": "Kräfte",
"q": "Elektrostatische und magnetostatische Kräfte?",
"a": "<strong>Elektrostatisch:<\/strong> unkompensierte Ladungen, v. a. auf Isolatoren; Coulomb; durch Spannung zwischen Spitze und Probe kompensierbar. <strong>Magnetostatisch:<\/strong> magnetische Spitze + magnetische Probe; abhängig von der Ausrichtung der Momente. Beide reichen weiter als VdW."
},
{
"t": "Kräfte",
"q": "Warum treten im AFM meist keine chemischen Bindungen auf?",
"a": "Die Oberfläche ist an Luft mit <strong>adsorbierten Schichten<\/strong> bedeckt; erst durch Erhitzen (Desorption, UHV) wären direkte Bindungen möglich."
},
{
"t": "Kräfte",
"q": "Woher kommen Kapillarkräfte?",
"a": "An <strong>hydrophilen<\/strong> Oberflächen kondensiert Wasser aus der Luft (je nach Luftfeuchte Monolage bis dicker Film). Zwischen Spitze und Probe bildet sich ein <strong>Meniskus<\/strong> → zusätzliche Anziehung (bis zu einigen 10 nN)."
},
{
"t": "Betriebsmodi",
"q": "Welche Betriebsmodi gibt es?",
"a": "<strong>Statischer Kontaktmodus<\/strong> (constant force / constant height), <strong>dynamischer Nicht-Kontakt-Modus<\/strong> (meist frequenzmoduliert, FM-AFM) und <strong>intermittierender Kontaktmodus / Tapping<\/strong> (amplitudenmoduliert, AM-AFM)."
},
{
"t": "Betriebsmodi",
"q": "Constant force vs. constant height?",
"a": "<strong>Konstante Kraft:<\/strong> Regelkreis hält die Auslenkung konstant, das <strong>z-Piezo-Regelsignal<\/strong> = Topografie. <strong>Konstante Höhe:<\/strong> Rückkopplung aus, z bleibt fix, die <strong>Balkenauslenkung<\/strong> wird aufgezeichnet – schnell, aber bei rauen Proben Gefahr von Schäden/Verschiebung/Spitzenkontamination."
},
{
"t": "Betriebsmodi",
"q": "Vor- und Nachteile des Kontaktmodus?",
"a": "<strong>+<\/strong> einfache Implementierung, hohe Auflösung auf harten, glatten Proben, schnell. <strong>−<\/strong> hohe laterale/Scherkräfte, Proben-/Spitzenschäden, Verschieben weicher Objekte, Kontamination der Spitze."
},
{
"t": "Betriebsmodi",
"q": "Wie funktioniert der Nicht-Kontakt-Modus (FM-AFM)?",
"a": "Balken wird bei seiner <strong>Eigenfrequenz<\/strong> angeregt; nahe der Oberfläche verschieben Kraftgradienten die Resonanzfrequenz. Regelgröße = <strong>Frequenzverschiebung<\/strong> gegenüber der freien Schwingung; sie wird konstant gehalten → Topografie. Berührungsfrei → ideal für <strong>weiche, leicht deformierbare<\/strong> Proben."
},
{
"t": "Betriebsmodi",
"q": "Wie funktioniert der Tapping-Modus?",
"a": "Anregung bei fester Frequenz nahe ω₀ (<strong>AM-AFM<\/strong>). Die Amplitude ist so groß, dass die Spitze im <strong>Umkehrpunkt periodisch die Probe berührt<\/strong>. Die Oberfläche dämpft die Amplitude; der Regler hält die <strong>RMS-Amplitude auf dem Setpoint<\/strong> → Topografie. Kaum laterale Kräfte, geringe Kraft → schonend; Auflösung v. a. durch Spitzenradius begrenzt."
},
{
"t": "Betriebsmodi",
"q": "Mit welchem Modell beschreibt man den schwingenden Cantilever?",
"a": "<strong>Gedämpfter, getriebener harmonischer Oszillator:<\/strong> $$m\\ddot z = -k_c z - \\frac{m\\omega_0}{Q}\\dot z + F_0\\cos(\\omega t) + F_{ts}(z)$$ Hooke, hydrodynamische Dämpfung, Anregung, Spitze-Probe-Wechselwirkung. Liefert A(ω) (Resonanzkurve) und φ(ω) (Phasensprung um 90° bei ω₀)."
},
{
"t": "Betriebsmodi",
"q": "Was bewirkt ein attraktiver Kraftgradient auf die Resonanz?",
"a": "Er wirkt wie eine <strong>verringerte effektive Federkonstante<\/strong> → Resonanzfrequenz sinkt, Amplitude bei fester Anregungsfrequenz sinkt → wird als Regelsignal genutzt."
},
{
"t": "CLSM",
"q": "Wie funktioniert die konfokale Laserrastermikroskopie (CLSM)?",
"a": "Laser rastert die Probe <strong>punktweise<\/strong> über zwei kippbare Spiegel (x, y); Detektor = <strong>Photomultiplier<\/strong>. Eine <strong>Lochblende<\/strong> vor dem Detektor blockiert Licht außerhalb der Fokusebene → <strong>Tiefendiskriminierung<\/strong>; durch Verschieben der Fokusebene entsteht ein 3D-Bild."
},
{
"t": "CLSM",
"q": "AFM vs. CLSM – wofür welches?",
"a": "<strong>CLSM:<\/strong> schnell, berührungslos, großes Sichtfeld, 3D/Höhenprofile im µm-Bereich, lateral beugungsbegrenzt (≈ 200 nm+). <strong>AFM:<\/strong> echte Höheninformation mit sub-nm-Auflösung, lateral nm, aber kleines Scanfeld, langsam, Spitzenartefakte. Feine Strukturen (DVD/BD) lösen nur AFM sauber auf."
},
{
"t": "Durchführung",
"q": "Wozu dient das Silizium-Kalibriergitter?",
"a": "Bekannte Periode/Stufenhöhe → <strong>Kalibrierung der Piezos<\/strong> (x, y, z), Prüfen der <strong>Regelparameter<\/strong> und Scangeschwindigkeit, Erkennen von Artefakten und Abschätzen der <strong>Spitzenform<\/strong>. Messwerte (Mittelwert ± STABW.S) mit Datenblatt vergleichen."
},
{
"t": "Durchführung",
"q": "Welche Artefakte entstehen bei falschen P/I-Gains oder zu hoher Scangeschwindigkeit?",
"a": "<strong>Gains zu hoch:<\/strong> Regelkreis schwingt → <strong>Rauschen/Oszillationen<\/strong>, Überschwinger an Kanten. <strong>Gains zu niedrig/zu schnell:<\/strong> Spitze folgt der Topografie nicht → <strong>verschmierte Kanten, „Schatten“/Schweife<\/strong>, Abweichung von Trace und Retrace, Spitze hebt an Stufen ab („parachuting“). Optimum: Trace ≈ Retrace, scharfe Kanten, wenig Rauschen."
},
{
"t": "Durchführung",
"q": "Welche weiteren typischen AFM-Artefakte gibt es?",
"a": "<strong>Spitzenfaltung<\/strong> (Strukturen erscheinen verbreitert, Gräben schmaler/flacher), Doppelspitze (Strukturen doppelt), <strong>Verkippung<\/strong>/Wölbung (Ebenenausgleich nötig), <strong>Piezo-Kriechen/Hysterese<\/strong>, thermische <strong>Drift<\/strong>, Zeilensprünge, Kontamination."
},
{
"t": "Durchführung",
"q": "Wie wertet man Strukturgrößen aus AFM-Bildern aus?",
"a": "<strong>Querschnitte (Profile)<\/strong> in die Aufnahme legen, Breiten, Längen, Höhen und Perioden mehrfach messen → <strong>Mittelwert und Standardabweichung<\/strong> (Excel STABW.S); Fehler weiterer Größen über <strong>Gauß<\/strong>."
},
{
"t": "Speichermedien",
"q": "Welche optischen Speichermedien gibt es (Recherche)?",
"a": "<strong>CD<\/strong> (≈ 700 MB, λ = 780 nm, Spurabstand 1,6 µm), <strong>DVD<\/strong> (4,7 GB/Schicht, 650 nm, 0,74 µm), <strong>Blu-ray<\/strong> (25 GB/Schicht, 405 nm, 0,32 µm). Kürzere Wellenlänge + höhere NA → kleinerer Fokus → kleinere Pits und Spurabstand → höhere Dichte."
},
{
"t": "Speichermedien",
"q": "Wie werden Daten gespeichert und ausgelesen?",
"a": "Daten liegen als <strong>Pits und Lands<\/strong> entlang einer Spiralspur. Ein Laser tastet ab; an Pits (Tiefe ≈ λ/4 im Material) interferiert das reflektierte Licht destruktiv → geringere Intensität. Die <strong>Übergänge Pit↔Land<\/strong> codieren „1“, die Länge der Abschnitte die Folge von „0“ (EFM-Kodierung)."
},
{
"t": "Speichermedien",
"q": "Gepresst vs. gebrannt – was ist der Unterschied?",
"a": "<strong>Gepresst<\/strong> (CD/DVD-ROM): Polycarbonat wird im Spritzguss von einem Master/<strong>Stamper<\/strong> geprägt → echte physische <strong>Pits<\/strong>, dann Al-Reflexionsschicht + Schutzlack. <strong>Gebrannt<\/strong> (-R/-RW): vorgeprägte <strong>Führungsrille (Pregroove)<\/strong>; ein Laser verändert lokal einen <strong>organischen Farbstoff<\/strong> (bzw. Phasenwechselschicht bei RW) → Marken mit veränderter Reflektivität statt echter Pits. Im AFM: Pits vs. kontinuierliche Rillen."
},
{
"t": "Speichermedien",
"q": "Wie schätzt man die Speicherkapazität aus AFM-Bildern ab?",
"a": "Spurlänge der Spirale ≈ beschreibbare Fläche / Spurabstand: $L = \\pi(r_a^2 - r_i^2)/p$. Mit mittlerer Bitlänge (kürzeste Pitlänge bzw. Kanallänge) → Bitanzahl ≈ L / Bitlänge; Speicherdichte = Kapazität / Fläche. Fehler über Gauß aus p und Pitlänge."
}
];
const mcQuestions = [
{
"q": "Wer stellte das AFM 1986 vor?",
"o": [
"Binnig & Rohrer",
"Binnig, Quate & Gerber",
"Ruska & Knoll",
"Sader & Mulvaney"
],
"c": 1,
"e": "Binnig & Rohrer erfanden das STM (Nobelpreis 1986); das AFM folgte von Binnig, Quate und Gerber."
},
{
"q": "Welchen Vorteil hat das AFM gegenüber dem STM?",
"o": [
"Höhere Scangeschwindigkeit",
"Auch isolierende Proben abbildbar",
"Kein Regelkreis nötig",
"Arbeitet nur im Vakuum"
],
"c": 1,
"e": "STM braucht Tunnelstrom (leitfähige Probe), AFM misst Kräfte."
},
{
"q": "Wie lautet die Abbe-Grenze?",
"o": [
"$d = \\lambda n \\sin\\alpha$",
"$d = \\lambda/(2n\\sin\\alpha)$",
"$d = 2\\lambda/n$",
"$d = \\lambda^2/\\alpha$"
],
"c": 1,
"e": "Gl. (1) im Skript."
},
{
"q": "Was wird beim Lichtzeiger-Verfahren als Maß für die vertikale Biegung genutzt?",
"o": [
"Summe aller Segmente",
"Differenz Top − Bottom",
"Differenz Links − Rechts",
"Laserintensität"
],
"c": 1,
"e": "Links − Rechts misst die Torsion (Lateralkraft)."
},
{
"q": "Wie skaliert $k_c$ mit der Balkendicke $t_c$?",
"o": [
"linear",
"quadratisch",
"kubisch",
"gar nicht"
],
"c": 2,
"e": "$k_c = Ewt_c^3/(4L^3)$."
},
{
"q": "Typischer Bereich der Federkonstanten?",
"o": [
"0,03–40 N/m",
"100–1000 N/m",
"1–10 mN/m",
"1–10 kN/m"
],
"c": 0,
"e": "Laut Skript 0,03 N/m < k < 40 N/m."
},
{
"q": "Typische Resonanzfrequenzen?",
"o": [
"10–400 Hz",
"10–400 kHz",
"1–10 MHz",
"1–10 GHz"
],
"c": 1,
"e": "10 kHz < ω₀ < 400 kHz."
},
{
"q": "Warum sind hohe Resonanzfrequenzen erwünscht?",
"o": [
"Höherer Kontrast",
"Unempfindlichkeit gegen externe Vibrationen",
"Weniger Laserleistung",
"Kleinere Spitze"
],
"c": 1,
"e": "Gebäudeschwingungen liegen bei niedrigen Frequenzen."
},
{
"q": "Piezoelektrizität setzt voraus, dass die Einheitszelle …",
"o": [
"kubisch ist",
"kein Inversionszentrum hat",
"metallisch ist",
"magnetisch ist"
],
"c": 1,
"e": "Nur nicht-zentrosymmetrische Kristalle zeigen den Effekt."
},
{
"q": "Typisches Piezomaterial im AFM?",
"o": [
"Quarz",
"PZT",
"Silizium",
"Kupfer"
],
"c": 1,
"e": "Blei-Zirkonat-Titanat."
},
{
"q": "Welcher Regleranteil gleicht Abweichungen vollständig aus?",
"o": [
"P",
"I",
"D",
"keiner"
],
"c": 1,
"e": "Der I-Anteil integriert, bis die Abweichung null ist; P allein hinterlässt eine bleibende Abweichung."
},
{
"q": "Wie skaliert das Van-der-Waals-Potential?",
"o": [
"$r^{-1}$",
"$r^{-6}$",
"$r^{-12}$",
"$r^{2}$"
],
"c": 1,
"e": "Pauli-Abstoßung ∝ $r^{-12}$, Coulomb ∝ $r^{-1}$."
},
{
"q": "Welche Kräfte sind langreichweitig?",
"o": [
"Pauli & chemisch",
"Elektrostatisch & magnetostatisch",
"Nur Van-der-Waals",
"Nur Kapillarkräfte"
],
"c": 1,
"e": "Sie wirken auf den ganzen Spitzenkörper."
},
{
"q": "Was ist das Topografiesignal im constant-force-Modus?",
"o": [
"Laserintensität",
"z-Piezo-Regelsignal",
"Phasenverschiebung",
"Resonanzfrequenz"
],
"c": 1,
"e": "Der z-Piezo hält die Auslenkung konstant; seine Stellgröße = Höhe."
},
{
"q": "Regelgröße im FM-AFM (Nicht-Kontakt)?",
"o": [
"Amplitude",
"Frequenzverschiebung",
"Auslenkung",
"Torsion"
],
"c": 1,
"e": "Frequenzmoduliert → Δf wird konstant gehalten."
},
{
"q": "Regelgröße im Tapping-Modus?",
"o": [
"Frequenzverschiebung",
"RMS-Amplitude (Setpoint)",
"Statische Auslenkung",
"Tunnelstrom"
],
"c": 1,
"e": "AM-AFM."
},
{
"q": "Welcher Modus eignet sich am besten für weiche, leicht deformierbare Proben?",
"o": [
"Kontakt, constant height",
"Kontakt, constant force",
"Nicht-Kontakt / Tapping",
"egal"
],
"c": 2,
"e": "Kaum oder nur kurze Berührung, kaum laterale Kräfte."
},
{
"q": "Was begrenzt die Auflösung im Tapping-Modus hauptsächlich?",
"o": [
"Laserwellenlänge",
"Spitzenradius",
"Piezospannung",
"Photodiodengröße"
],
"c": 1,
"e": "Laut Skript hauptsächlich der Spitzenradius."
},
{
"q": "Was verhindert die Lochblende im CLSM?",
"o": [
"Laserüberhitzung",
"Detektion von Licht außerhalb der Fokusebene",
"Beugung",
"Fluoreszenz"
],
"c": 1,
"e": "Konfokal = Tiefendiskriminierung."
},
{
"q": "Zu hohe P/I-Gains führen zu …",
"o": [
"verschmierten Kanten",
"Oszillationen/Rauschen im Bild",
"besserer Auflösung",
"Spitzenfaltung"
],
"c": 1,
"e": "Der Regelkreis schwingt."
},
{
"q": "Spurabstand einer DVD?",
"o": [
"1,6 µm",
"0,74 µm",
"0,32 µm",
"0,1 µm"
],
"c": 1,
"e": "CD 1,6 µm, DVD 0,74 µm, BD 0,32 µm."
},
{
"q": "Was unterscheidet eine gebrannte von einer gepressten Disc im AFM?",
"o": [
"Keine Unterschiede",
"Gepresst: echte Pits; gebrannt: vorgeprägte Rille mit Farbstoffmarken",
"Gebrannt hat tiefere Pits",
"Gepresst hat keine Spur"
],
"c": 1,
"e": "Beim Brennen verändert der Laser einen Farbstoff in der Pregroove."
},
{
"q": "Mit welcher Excel-Funktion soll die Standardabweichung berechnet werden?",
"o": [
"MITTELWERT",
"STABW.S",
"STABW.N",
"VARIANZ"
],
"c": 1,
"e": "Stichproben-Standardabweichung (n−1)."
}
];
const ftQuestions = [
{
"q": "Skizziere und erkläre das Funktionsschema eines AFM.",
"s": [
"Spitze am Cantilever (Si/Si₃N₄), Kraft → Auslenkung (Hooke $F = k_c\\Delta s$).",
"Laser auf Balkenrückseite → segmentierte Photodiode; Top−Bottom = Biegung.",
"Vorverstärker → PI-Regler (Soll/Ist) → z-Piezo; x-y-Piezos rastern zeilenweise.",
"Topografie aus dem Regelsignal (constant force) bzw. der Auslenkung (constant height)."
]
},
{
"q": "Erkläre die drei Abbildungsmodi und wann man welchen verwendet.",
"s": [
"<strong>Kontakt:<\/strong> Spitze dauerhaft in Kontakt, repulsiv; constant force/height; einfach, hohe Auflösung auf harten Proben, aber Scherkräfte.",
"<strong>Nicht-Kontakt (FM-AFM):<\/strong> Schwingung bei ω₀, Regelung auf Δf, attraktives Regime; für weiche/empfindliche Proben, oft UHV.",
"<strong>Tapping (AM-AFM):<\/strong> große Amplitude, periodisches Antippen, Regelung auf RMS-Amplitude; schonend, kaum laterale Kräfte, Standard an Luft."
]
},
{
"q": "Welche Kräfte wirken zwischen Spitze und Probe? Ordne nach Reichweite.",
"s": [
"Langreichweitig: elektrostatisch (Coulomb, v. a. Isolatoren, kompensierbar), magnetostatisch (magnetische Spitze).",
"Mittel: Van-der-Waals ($\\propto r^{-6}$), Kapillarkräfte (Wasserfilm, hydrophil).",
"Kurzreichweitig: chemische Bindungen (meist durch Adsorbate verhindert), Pauli-Abstoßung ($\\propto r^{-12}$).",
"Netto: erst attraktiv, nach dem Potentialminimum repulsiv (Lennard-Jones-artig)."
]
},
{
"q": "Welche Faktoren beeinflussen die Auflösung eines AFM?",
"s": [
"Spitzenradius und Öffnungswinkel (Spitzenfaltung).",
"Federkonstante/Resonanzfrequenz des Cantilevers, thermisches Rauschen.",
"Regelparameter (P, I) und Scangeschwindigkeit, Pixelzahl/Scangröße.",
"Piezo-Nichtlinearität, Kriechen, Drift, externe Vibrationen.",
"Betriebsmodus und Wechselwirkungskräfte (z. B. Kapillarkräfte)."
]
},
{
"q": "Erkläre den piezoelektrischen Effekt und seine Rolle im AFM.",
"s": [
"Kristalle ohne Inversionszentrum: mechanischer Druck verschiebt Ionen → Ladungsschwerpunkte trennen sich → Polarisation/Spannung.",
"Inverser Effekt (Piezostriktion): Spannung → Längenänderung, näherungsweise linear.",
"Material: PZT; im AFM für präzise x-, y-, z-Bewegung (sub-nm).",
"Nachteile: Hysterese, Kriechen, Nichtlinearität → Kalibrierung am Gitter."
]
},
{
"q": "Wie hängen Regelparameter und Artefakte zusammen?",
"s": [
"P-Anteil: schnelle Reaktion, aber zu hoch → Oszillationen.",
"I-Anteil: gleicht bleibende Abweichung aus, zu hoch → Schwingen; zu niedrig → Nachlaufen.",
"Scangeschwindigkeit zu hoch → Regler kommt nicht nach: Schatten, verschmierte Kanten, Trace ≠ Retrace.",
"Optimierung am Kalibriergitter: Werte tabellieren, bestes Bild wählen, Parameter begründen."
]
},
{
"q": "Beschreibe die Untersuchung der optischen Speichermedien und die Abschätzung der Kapazität.",
"s": [
"Drei Medien (z. B. CD, DVD, BD bzw. gepresst/gebrannt) mit AFM und CLSM abbilden.",
"Querschnitte: Spurabstand, Pitbreite, -länge, -tiefe; Mittelwert ± STABW.S.",
"Identifikation über Spurabstand (1,6/0,74/0,32 µm) und Pitgeometrie; gepresst = Pits, gebrannt = Rille mit Marken.",
"Kapazität ≈ (beschreibbare Fläche / Spurabstand) / Bitlänge; Dichte = Kapazität/Fläche; Fehler per Gauß.",
"Vergleich mit Literatur (≈ 0,7 / 4,7 / 25 GB) und Diskussion (Kodierung, Fehlerkorrektur, Randbereiche)."
]
},
{
"q": "Vergleiche AFM und konfokale Laserrastermikroskopie.",
"s": [
"CLSM: Laser rastert punktweise, Lochblende → Tiefenschärfe/3D, schnell, großes Feld, berührungslos.",
"Laterale Auflösung beugungsbegrenzt (Abbe) → DVD/BD-Pits kaum auflösbar.",
"AFM: sub-nm Höhenauflösung, nm lateral, kleine Scanfelder, langsamer, Spitzenartefakte.",
"Ungenauigkeiten: CLSM – Beugung/Fokus; AFM – Spitzenfaltung, Piezokalibrierung, Drift."
]
},
{
"q": "Erkläre den Tapping-Modus mithilfe des gedämpften harmonischen Oszillators.",
"s": [
"$m\\ddot z = -k_c z - \\frac{m\\omega_0}{Q}\\dot z + F_0\\cos\\omega t + F_{ts}(z)$.",
"Resonanzkurve A(ω) mit Maximum bei ω₀, Phase φ(ω) springt um 90° bei ω₀.",
"Attraktiver Kraftgradient → effektive Federkonstante sinkt → Resonanz verschiebt sich nach links → Amplitude bei fester Frequenz sinkt.",
"Im Umkehrpunkt Kontakt (repulsiv) → weitere Dämpfung; Regler hält RMS-Amplitude = Setpoint → Topografie.",
"Phasenbild liefert Materialkontrast (Dissipation)."
]
}
];
const formulas = [
{
"title": "Abbe-Auflösung",
"tex": "$$d = \\frac{\\lambda}{2\\,n\\,\\sin\\alpha}$$",
"note": "Gl. (1)."
},
{
"title": "Hookesches Gesetz",
"tex": "$$F = k_c\\,\\Delta s$$",
"note": "Gl. (2)."
},
{
"title": "Federkonstante (Rechteckbalken)",
"tex": "$$k_c = \\frac{E\\,w\\,t_c^3}{4\\,L^3}$$",
"note": "Gl. (3); E = E-Modul, w = Breite, $t_c$ = Dicke, L = Länge."
},
{
"title": "Sader-Methode",
"tex": "$$k_c = 0{,}1906\\,\\rho_f\\,b^2 L\\,Q_f\\,\\Gamma_i(\\omega_0)\\,\\omega_0^2$$",
"note": "Gl. (4); Γ_i = Imaginärteil der hydrodynamischen Funktion (abhängig von Re)."
},
{
"title": "Resonanzfrequenz",
"tex": "$$\\omega_0 = \\sqrt{\\frac{k_c}{m}}$$",
"note": "Gl. (5); m = effektive Masse."
},
{
"title": "Bewegungsgleichung",
"tex": "$$m\\ddot z = -k_c z - \\frac{m\\,\\omega_0}{Q}\\dot z + F_0\\cos(\\omega t) + F_{ts}(z)$$",
"note": "Gl. (6): Hooke, Dämpfung, Anregung, Spitze-Probe-Kraft."
},
{
"title": "Amplitude",
"tex": "$$A(\\omega) = \\frac{F_0/m}{\\sqrt{(\\omega_0^2-\\omega^2)^2 + \\left(\\frac{\\omega\\omega_0}{Q}\\right)^2}}$$",
"note": "Gl. (7)."
},
{
"title": "Phase",
"tex": "$$\\varphi(\\omega) = \\arctan\\left(\\frac{\\omega\\,\\omega_0}{Q\\,(\\omega_0^2 - \\omega^2)}\\right)$$",
"note": "Gl. (8)."
},
{
"title": "Potentiale",
"tex": "$$V_{vdW} \\propto -r^{-6},\\qquad V_{Pauli} \\propto r^{-12}$$",
"note": "Zusammen ≈ Lennard-Jones-Potential."
},
{
"title": "Speicherkapazität (Abschätzung)",
"tex": "$$L_{Spur} \\approx \\frac{\\pi(r_a^2 - r_i^2)}{p},\\qquad N_{bit} \\approx \\frac{L_{Spur}}{l_{bit}},\\qquad \\rho_{Speicher} = \\frac{N_{bit}}{\\pi(r_a^2 - r_i^2)}$$",
"note": "p = Spurabstand, $l_{bit}$ = Länge pro Bit (aus Pitlängen abgeleitet)."
},
{
"title": "Statistik",
"tex": "$$\\bar x = \\frac1n\\sum x_i,\\qquad s = \\sqrt{\\frac{1}{n-1}\\sum (x_i - \\bar x)^2}$$",
"note": "Excel: MITTELWERT, STABW.S."
},
{
"title": "Gauß-Fehlerfortpflanzung",
"tex": "$$\\Delta f = \\sqrt{\\sum_i \\left(\\frac{\\partial f}{\\partial x_i}\\Delta x_i\\right)^2}$$",
"note": "Für Kapazität und Speicherdichte."
}
];
const glossar = [
{
"t": "AFM",
"d": "Atomic Force Microscope – Rasterkraftmikroskop."
},
{
"t": "STM",
"d": "Scanning Tunneling Microscope – misst Tunnelstrom, nur leitfähige Proben."
},
{
"t": "SNOM",
"d": "Scanning Near-field Optical Microscope – Rasternahfeldmikroskop."
},
{
"t": "CLSM",
"d": "Konfokales Laserrastermikroskop mit Lochblende zur Tiefendiskriminierung."
},
{
"t": "Cantilever",
"d": "Biegebalken mit Spitze, Federkonstante 0,03–40 N/m."
},
{
"t": "Federkonstante $k_c$",
"d": "Steifigkeit des Balkens, F = k·Δs."
},
{
"t": "Gütefaktor Q",
"d": "Maß für die Dämpfung der Schwingung (Schärfe der Resonanz)."
},
{
"t": "Lichtzeiger",
"d": "Laser + segmentierte Photodiode zur Messung der Balkenauslenkung."
},
{
"t": "Piezoelektrischer Effekt",
"d": "Druck → elektrische Spannung in nicht-zentrosymmetrischen Kristallen."
},
{
"t": "Piezostriktion",
"d": "Inverser Effekt: Spannung → Verformung."
},
{
"t": "PZT",
"d": "Blei-Zirkonat-Titanat, Standardmaterial für Piezoaktoren."
},
{
"t": "PI-Regler",
"d": "Proportional-Integral-Regler im AFM-Regelkreis."
},
{
"t": "Setpoint",
"d": "Sollwert (Kraft, Amplitude oder Frequenzverschiebung)."
},
{
"t": "Contact Mode",
"d": "Statischer Modus, Spitze dauerhaft im Kontakt."
},
{
"t": "Constant force / constant height",
"d": "Kontaktmodus mit bzw. ohne Rückkopplung."
},
{
"t": "Non-Contact Mode (FM-AFM)",
"d": "Dynamisch, frequenzmoduliert, berührungsfrei."
},
{
"t": "Tapping Mode (AM-AFM)",
"d": "Intermittierender Kontakt, amplitudenmoduliert."
},
{
"t": "Van-der-Waals-Kraft",
"d": "Anziehung durch induzierte Dipole, $V \\propto r^{-6}$."
},
{
"t": "Pauli-Abstoßung",
"d": "Abstoßung überlappender voll besetzter Orbitale, $V \\propto r^{-12}$."
},
{
"t": "Kapillarkraft",
"d": "Anziehung durch Wassermeniskus zwischen Spitze und hydrophiler Probe."
},
{
"t": "Spitzenfaltung (Tip convolution)",
"d": "Abgebildete Struktur = Faltung aus Probe und Spitzenform."
},
{
"t": "Trace / Retrace",
"d": "Hin- und Rückscan einer Zeile; sollten bei guter Regelung übereinstimmen."
},
{
"t": "Kalibriergitter",
"d": "Si-Probe mit bekannter Periode und Stufenhöhe."
},
{
"t": "Pit / Land",
"d": "Vertiefung / ebene Fläche auf optischen Datenträgern."
},
{
"t": "Pregroove",
"d": "Vorgeprägte Führungsrille auf beschreibbaren Discs."
},
{
"t": "Spurabstand (Track pitch)",
"d": "Abstand benachbarter Spuren: CD 1,6 µm, DVD 0,74 µm, BD 0,32 µm."
},
{
"t": "eLabFTW",
"d": "Elektronisches Laborbuch zur Dokumentation im Versuch."
}
];
