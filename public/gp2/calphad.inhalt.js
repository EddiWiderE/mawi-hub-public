// Inhalt GP II · calphad (unverändert übernommen)
// ============================================================
// INHALT
// ============================================================
const META = {
"id": "calphad",
"file": "GP2_CALPHAD_Quiz.html",
"title": "Quiz: CALPHAD & Thermo-Calc – GP II",
"subtitle": "Grundpraktikum MaWi II – Computational Thermodynamics, Hauptsätze, Gibbs-Energie, Phasendiagramme & Thermo-Calc Console Mode · TU Darmstadt",
"footer": "GP II · Versuch CALPHAD (Lab Course: Computational Thermodynamics)"
};
const flashcards = [
{
"t": "CALPHAD-Methode",
"q": "Wofür steht CALPHAD und was ist die Grundidee?",
"a": "<strong>CAL<\/strong>culation of <strong>PHA<\/strong>se <strong>D<\/strong>iagrams. Ein Phasendiagramm ist eine Darstellung der thermodynamischen Eigenschaften eines Systems. Kennt man die <strong>Gibbs-Energien aller Phasen<\/strong> als Funktion von T, p und Zusammensetzung, kann man Phasendiagramme (auch Mehrkomponentensysteme) berechnen."
},
{
"t": "CALPHAD-Methode",
"q": "Wie werden in CALPHAD die thermodynamischen Funktionen gewonnen?",
"a": "Gibbs-Energien werden als <strong>Polynome in T und Zusammensetzung<\/strong> modelliert. Die Koeffizienten werden durch <strong>numerische Optimierung<\/strong> an alle verfügbaren Daten angepasst: <strong>Experimente<\/strong> (DTA, Kalorimetrie, EMK, Dampfdruck, Metallografie, XRD) und <strong>Theorie<\/strong> (Quantenmechanik/DFT, statistische Thermodynamik)."
},
{
"t": "CALPHAD-Methode",
"q": "Wie baut man mit CALPHAD Datenbanken für Mehrkomponentensysteme auf?",
"a": "Systematisch von unten: <strong>unär → binär → ternär → quaternär<\/strong>. Beschreibungen niederer Systeme (z. B. G jeder Phase) werden kombiniert und auf höhere Systeme <strong>extrapoliert<\/strong>. Datenbanken gibt es kommerziell oder aus Publikationen."
},
{
"t": "CALPHAD-Methode",
"q": "Wer hat CALPHAD begründet und wozu nutzt man es heute?",
"a": "Pionierarbeit von <strong>Larry Kaufman<\/strong> (frühe 1970er). Heute: Legierungsentwicklung, Wärmebehandlung, Gefügesimulation (z. B. MICRESS), Beschleunigung durch DFT und Machine Learning."
},
{
"t": "Thermo-Calc",
"q": "Was ist Thermo-Calc?",
"a": "Kommerzielle Software auf Basis eines leistungsfähigen <strong>Gibbs-Energie-Minimierers<\/strong> für thermodynamische und Phasendiagramm-Berechnungen, speziell für Mehrkomponentensysteme mit stark nicht-idealem Verhalten. Zwei Oberflächen: <strong>Console Mode<\/strong> (Kommandozeile, im Praktikum) und <strong>Graphical Mode<\/strong> (GUI)."
},
{
"t": "Thermo-Calc",
"q": "Welche Module hat Thermo-Calc (Console Mode)?",
"a": "<strong>SYS<\/strong> (Start), <strong>TDB<\/strong> (Datenbank), <strong>GES<\/strong> (Modelle/Daten), <strong>TAB<\/strong> (Tabellen), <strong>POLY(_3)<\/strong> (Gleichgewichte, Hauptmodul), <strong>POST<\/strong> (Plotten, Untermodul von POLY), <strong>PARROT<\/strong> (Parameteroptimierung), <strong>BIN<\/strong> (schnell binär), <strong>TERN<\/strong> (schnell ternär), <strong>ED_EXP<\/strong> (experimentelle Punkte)."
},
{
"t": "Thermo-Calc",
"q": "Wie sieht der typische Workflow aus?",
"a": "<strong>SYS<\/strong> → <code>go da<\/code> → <strong>TDB<\/strong>: Datenbank wählen (<code>sw<\/code>), System definieren (<code>def-sys<\/code>), Daten holen (<code>get<\/code>) → <code>go p-3<\/code> → <strong>POLY_3<\/strong>: Bedingungen (<code>s-c<\/code>), Gleichgewicht (<code>c-e<\/code>), Achsen (<code>s-a-v<\/code>), <code>step<\/code>/<code>map<\/code> → <code>post<\/code> → <strong>POST<\/strong>: Achsen setzen, <code>plot<\/code>."
},
{
"t": "Thermo-Calc",
"q": "Welche Regeln gelten für Befehle im Console Mode?",
"a": "Groß-/Kleinschreibung egal; <strong>„-“ und „_“ gleichwertig<\/strong>; jedes Wort darf abgekürzt werden, solange <strong>eindeutig<\/strong> (LIST_EQUILIBRIUM = <code>l-e<\/code>). <code>?<\/code> zeigt Menü/Hilfe, <code>??<\/code> mehr Details. Default-Werte stehen zwischen <code>/…/<\/code> → Enter übernimmt."
},
{
"t": "Thermo-Calc",
"q": "Wie schreibt man Kommentare in Makrodateien?",
"a": "Zeile mit <code>@@<\/code> beginnen, oder Blöcke zwischen <code>@(<\/code> und <code>@)<\/code> einschließen – diese werden beim Ausführen ignoriert."
},
{
"t": "Thermo-Calc",
"q": "Was bewirkt <code>;<\/code> bzw. <code>,<\/code> nach einem Befehl?",
"a": "Ein <strong>Komma<\/strong> (mit Leerzeichen davor/dahinter) übernimmt den Default für einen Parameter; mehrere hintereinander, z. B. <code>read,,,<\/code> bzw. <code>l-e;;<\/code>, akzeptieren mehrere Defaults auf einmal."
},
{
"t": "Thermodynamik",
"q": "Wie lautet der 1. Hauptsatz?",
"a": "Energieerhaltung: $$U = Q + W,\\qquad dU = dQ + dW = dQ - P\\,dV$$ U ist Zustandsfunktion; nur <strong>Änderungen<\/strong> sind definiert (kein natürlicher Nullpunkt)."
},
{
"t": "Thermodynamik",
"q": "Was ist die Enthalpie und warum ist sie praktisch?",
"a": "$H = U + PV$; bei konstantem Druck gilt $dQ = dH$ („Wärmeinhalt“). Praktisch, weil meist bei konstantem P gearbeitet wird; H(T) lässt sich kalorimetrisch messen."
},
{
"t": "Thermodynamik",
"q": "Was sagt der 2. Hauptsatz aus?",
"a": "Wärme fließt spontan von warm nach kalt; spontane Prozesse laufen Richtung Gleichgewicht. Für interne Prozesse: $$d_{ip}S > 0,\\qquad dS = \\frac{dQ}{T} + d_{ip}S$$"
},
{
"t": "Thermodynamik",
"q": "Was sagt der 3. Hauptsatz aus?",
"a": "T = 0 K ist nur asymptotisch erreichbar; die Entropieänderung reversibler Reaktionen → 0 für T → 0. Dadurch ist ein <strong>absoluter Wert<\/strong> für S definierbar (Konvention: S(0 K) = 0) – im Gegensatz zu U."
},
{
"t": "Thermodynamik",
"q": "Wie ist die Gibbs-Energie definiert und warum ist sie zentral?",
"a": "$G = U + PV - TS = H - TS$. Kombinierter Hauptsatz: $$dG = V\\,dP - S\\,dT - T\\,d_{ip}S$$ Bei konstantem P, T: spontan, wenn dG < 0; Gleichgewicht = <strong>Minimum von G<\/strong>. G hängt von den gut messbaren Variablen P, T ab."
},
{
"t": "Thermodynamik",
"q": "Wie leitet man S, H, V, μ, $C_p$ aus G ab?",
"a": "$S = -(\\partial G/\\partial T)_{P,N}$ · $H = G - T(\\partial G/\\partial T)$ · $V = (\\partial G/\\partial P)_{T,N}$ · $\\mu_i = (\\partial G/\\partial N_i)_{T,P,N_j}$ · $C_p = -T(\\partial^2G/\\partial T^2) = (\\partial H/\\partial T)_P$"
},
{
"t": "Thermodynamik",
"q": "Wie erhält man G(T) aus $H_{298}$, $S_{298}$ und $C_p$?",
"a": "$$G_T = H_{298} + \\int_{298}^{T} C_p\\,dT - T\\left(S_{298} + \\int_{298}^{T}\\frac{C_p}{T}dT\\right)$$ (Aufgabe Ex. 4, Frage 3: $S_p$ und G aus $C_p$-Tabelle in Excel/Origin)."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was ist eine Phase?",
"a": "Homogenes System(teil), <strong>einheitlich<\/strong> in chemischer Zusammensetzung und physikalischem Zustand. Phasen werden über ihre <strong>Struktur<\/strong> (z. B. BCC, FCC, Liquid) identifiziert, nicht über ihre Zusammensetzung."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Lösungsphase vs. stöchiometrische Phase?",
"a": "<strong>Lösungsphase:<\/strong> variable Zusammensetzung (z. B. FCC_A1-Mischkristall, Liquid). <strong>Stöchiometrische Phase:<\/strong> (nahezu) konstante Zusammensetzung, Formel mit kleinen ganzen Zahlen (z. B. Al₂O₃, Fe₃C)."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Wie lautet die Gibbssche Phasenregel?",
"a": "$$F = C - P + 2$$ F = Freiheitsgrade (unabhängig veränderliche intensive Variablen), C = Komponenten, P = Phasen. Bei <strong>konstantem Druck<\/strong> (Phasendiagramm bei 1 bar): $F = C - P + 1$."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was ist eine Komponente, was ein Konstituent?",
"a": "<strong>Komponente:<\/strong> chemisch unabhängiger Bestandteil; C = minimale Zahl unabhängiger Spezies, um alle Phasen zu beschreiben. <strong>Konstituent:<\/strong> jede vorhandene chemische Spezies."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Phasenregel im binären Diagramm bei p = 1 bar: Einphasenfeld, Zweiphasenfeld, Dreiphasenpunkt?",
"a": "C = 2 ⇒ $F = 3 - P$. <strong>1 Phase:<\/strong> F = 2 (T und x frei). <strong>2 Phasen:<\/strong> F = 1 (T wählbar, Zusammensetzungen festgelegt). <strong>3 Phasen<\/strong> (eutektisch/peritektisch): <strong>F = 0<\/strong> → invariant (feste T und Zusammensetzungen)."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Warum „verletzt“ das FCC+L-Feld im Ag-Cu-Diagramm mit Aktivität als Achse scheinbar die Phasenregel?",
"a": "Die Regel wurde für <strong>intensive<\/strong> Variablen hergeleitet. Mit T und <strong>Aktivität/chem. Potential<\/strong> (intensiv) als Achsen schrumpft ein Zweiphasenfeld zu einer <strong>Linie<\/strong>; mit dem Molenbruch (keine Potentialgröße) erscheint es als Fläche. Beide Darstellungen sind konsistent mit F = C − P + 1."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was ist ein binäres isomorphes System?",
"a": "Komponenten mit gleicher Kristallstruktur, <strong>vollständig mischbar<\/strong> in fest und flüssig (z. B. Cu-Ni). Zwei Einphasenfelder (L, α) getrennt durch ein Zweiphasenfeld L+α. Grenze L/L+α = <strong>Liquidus<\/strong>, L+α/α = <strong>Solidus<\/strong>; koexistierende Phasen = <strong>konjugierte Phasen<\/strong>."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was ist eine eutektische Reaktion?",
"a": "Eine Schmelze erstarrt bei einer festen Temperatur zu <strong>zwei festen<\/strong> Phasen: $$L \\rightarrow \\alpha + \\beta$$ Eutektischer Punkt = niedrigster Schmelzpunkt des Systems, invariant. Beispiele: Ag-Cu, Pb-Sn."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was sind peritektische und peritektoide Reaktionen?",
"a": "<strong>Peritektisch:<\/strong> Schmelze + feste Phase → neue feste Phase: $L + \\alpha \\rightarrow \\beta$ (bei $T_p$). <strong>Peritektoid:<\/strong> zwei feste Phasen → neue feste Phase: $\\alpha + \\beta \\rightarrow \\gamma$. Beispiel: Fe-Cu."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was ist die Tangentenregel (common tangent)?",
"a": "Die Zusammensetzungen zweier koexistierender Phasen bei T erhält man durch die <strong>gemeinsame Tangente<\/strong> an ihre G(x)-Kurven. Die Berührpunkte werden als Solidus-/Liquiduspunkte ins Diagramm übertragen; die Verbindungslinie im Diagramm ist die <strong>Konode (tie line)<\/strong>."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was zeigen die G(x)-Kurven von Cu-Ni bei verschiedenen T?",
"a": "T > Liquidus: G_L überall unterhalb G_FCC → nur Liquid. Bei $T_m$(Cu) = 1357 K berühren sich die Kurven bei reinem Cu. Zwischen den Schmelzpunkten (z. B. 1473 K) <strong>schneiden<\/strong> sich die Kurven → gemeinsame Tangente → L, L+FCC, FCC. Bei $T_m$(Ni) = 1728 K Berührung bei reinem Ni. Darunter (1073 K) FCC überall stabiler."
},
{
"t": "Phasen & Phasendiagramme",
"q": "Was sind Konoden und Konodendreiecke?",
"a": "Isotherme Verbindungslinien zwischen koexistierenden Phasen in <strong>Zweiphasenfeldern<\/strong> (binär). In ternären Systemen verbinden <strong>Konodendreiecke<\/strong> die drei koexistierenden Phasen in Dreiphasenräumen."
},
{
"t": "Wichtige Systeme",
"q": "Stabiles vs. metastabiles Fe-C-Diagramm?",
"a": "<strong>Stabil:<\/strong> Fe-Graphit (bildet sich sehr langsam). <strong>Metastabil:<\/strong> Fe-Fe₃C (Zementit) – technisch wichtiger. In Thermo-Calc: Graphit (<code>GRA<\/code>) mit <code>ch-st<\/code> auf <strong>SUSPENDED<\/strong> setzen, dann <code>c-e<\/code> und <code>map<\/code>."
},
{
"t": "Wichtige Systeme",
"q": "Warum erscheint im Fe-C-Plot Diamant stabiler als Zementit?",
"a": "Weil die Daten des <strong>stabilen<\/strong> Diagramms noch im Workspace liegen (nicht mit SAVE entfernt). Bei tiefer T ist Diamant tatsächlich stabiler als Fe₃C – in Stahl bildet sich aber kinetisch zuerst Graphit."
},
{
"t": "Wichtige Systeme",
"q": "Welche Kennwerte nennt das Skript für Fe-C?",
"a": "α-Fe löst max. <strong>0,028 Gew.-% C<\/strong> (738 °C), γ-Fe <strong>2,08 Gew.-%<\/strong> (1154 °C). α stabil bis <strong>912 °C<\/strong>, γ bis <strong>1394 °C<\/strong>, δ bis zur Schmelze bei <strong>1538 °C<\/strong>. Stahl 0–2,08 %, Gusseisen 2,08–6,67 % C. Eutektoide Reaktion γ → α + Fe₃C (Perlit)."
},
{
"t": "Wichtige Systeme",
"q": "Welche Phasen und Reaktionen hat das Ti-reiche Al-Ti-System?",
"a": "α (HCP), β (BCC), <strong>Ti₃Al<\/strong> (geordnet, D0₁₉ auf HCP-Basis), <strong>TiAl (γ)<\/strong> (geordnet, L1₀ auf FCC-Basis, 48–68 at.-% Al). Zwei Peritektika (β+L→α bei 1503 °C; α+L→γ bei 1443 °C), ein Eutektoid (α → γ + Ti₃Al bei 1111 °C), zwei kongruente Umwandlungen (L → β bei 1715 °C; α → Ti₃Al bei 1179 °C)."
},
{
"t": "Wichtige Systeme",
"q": "Was ist besonders an Al als Legierungselement in Ti?",
"a": "Einziges gängiges Metall, das die <strong>β-Transus-Temperatur anhebt<\/strong> (α-Stabilisator) und in α und β <strong>gut löslich<\/strong> ist. Reines Ti: α(HCP) → β(BCC) bei 882 °C, Schmelzpunkt 1668 °C."
},
{
"t": "Wichtige Systeme",
"q": "Wie liest man ein ternäres Phasendiagramm (gleichseitiges Dreieck)?",
"a": "$x_A + x_B + x_C = 1$; Ecken = reine Komponenten, Kanten = binäre Systeme. Bei konstantem T, p: $F^{\\prime\\prime} = 3 - P$ → <strong>Fläche<\/strong> = 1 Phase, <strong>Linie<\/strong> = 2 Phasen, <strong>Punkt<\/strong> = 3 Phasen. Beispiel 18-8-Edelstahl: 74 % Fe, 18 % Cr, 8 % Ni."
},
{
"t": "Übungen",
"q": "Ex. 1: Wie bestimmt man die Schmelzwärme von fcc-Ni bei 1 bar?",
"a": "PURE5 (oder NIDEMO), System Ni, <code>get<\/code>. In POLY: alle Phasen <code>sus<\/code>, nur FCC_A1 <code>entered<\/code>; <code>s-c t=1728 p=1e5 n=1<\/code>, <code>c-e<\/code>, <code>show HM<\/code>. <code>reinitiate_module<\/code>, analog für LIQUID. $$\\Delta H_m = H_m^{liq} - H_m^{fcc}$$ ($T_m$ = 1728,25 K)."
},
{
"t": "Übungen",
"q": "Ex. 2: Wie berechnet man $\\Delta_{ip}S$ für die Erstarrung von Ni bei 1720 K?",
"a": "Unterkühlte Schmelze → spontane Erstarrung. Referenzzustand Ni/FCC_A1, HM und SM für FCC und LIQUID bei 1720 K abfragen: $$\\Delta_{ip}S_m = S_m^{fcc} - S_m^{liq} - \\frac{H_m^{fcc} - H_m^{liq}}{1720\\,\\mathrm{K}} > 0$$"
},
{
"t": "Übungen",
"q": "Ex. 3: $\\Delta_{ip}S$ aus ΔG?",
"a": "GM für FCC und LIQUID bei 1720 K abfragen: $$\\Delta_{ip}S = -\\frac{\\Delta G_m}{T} = -\\frac{G_m^{fcc} - G_m^{liq}}{T}$$ Muss mit Ex. 2 übereinstimmen."
},
{
"t": "Übungen",
"q": "Ex. 4: Wie plottet man $G_m$, $H_m$, $C_p$ der Fe-Phasen?",
"a": "FEDEMO, unär Fe. POLY: <code>s-c t=300,p=1e5,n=1<\/code>, <code>c-e<\/code>, <code>s-a-v 1 t 300 2000 42.5<\/code>, <code>step normal<\/code>, <code>post<\/code>. Tabelle <code>ent tab g1<\/code> mit <code>gm(bcc_a2) gm(fcc_a1) gm(liq) gm(hcp_a3)<\/code>; Differenzen per <code>ent fun dgf=gm(fcc_a1)-gm(bcc_a2);<\/code>; $C_p$ als <code>hm(bcc_a2).t<\/code>."
},
{
"t": "Übungen",
"q": "Ex. 4: Wo wandelt BCC-Fe um und würde BCC-Fe schmelzen?",
"a": "Am Schnittpunkt von $G_{FCC}$ und $G_{BCC}$ (Differenz $\\Delta G = 0$): ≈ 1185 K (912 °C) BCC → FCC und ≈ 1667 K (1394 °C) FCC → BCC (δ). BCC-Fe (δ) ist bis zum Schmelzpunkt (≈ 1811 K) stabil und <strong>schmilzt<\/strong>, wenn $G_{liq} < G_{BCC}$."
},
{
"t": "Übungen",
"q": "Ex. 5: Wie plottet man Fe-Al mit einer User-Datenbank?",
"a": "<code>go da<\/code>, <code>sw user<\/code> (Fe-Al.TDB laden), <code>def-sys Fe Al<\/code>, <code>get<\/code>, <code>go p-3<\/code>, <code>s-a-v 1 x(Al) 0 1 .025<\/code>, <code>s-a-v 2 T 300 2000 42.5<\/code>, <code>l-c<\/code>, <code>c-e<\/code>, <code>map<\/code>, <code>post<\/code>, Skalierung setzen, <code>plot<\/code>, Labels mit <code>add<\/code>."
},
{
"t": "Übungen",
"q": "Ex. 8: Wie berechnet man $G_m$ von Zementit bei 1000 °C?",
"a": "System Fe-C, mit <code>l-s<\/code> die Phasen prüfen, <strong>alle Phasen außer Fe₃C verwerfen<\/strong> (<code>rej ph *<\/code>, <code>rest ph cementite<\/code>) <strong>vor<\/strong> <code>get<\/code>. Betreuer-Hinweis: TCBIN verwenden, nach <code>go p-3<\/code> <code>read,,,<\/code>, Fehler nach <code>c-e<\/code> ignorieren, solange GM ≠ 0."
},
{
"t": "Übungen",
"q": "Wie berechnet man die Standard-Bildungsenthalpie/-Gibbs-Energie von Fe₃C?",
"a": "Differenz zwischen 1 mol Formeleinheiten Zementit und den Elementen in ihren <strong>stabilen<\/strong> Zuständen bei aktuellem T, p: <strong>3 mol fcc-Fe + 1 mol Graphit<\/strong>. Dazu Referenzzustände mit <code>set-reference-state<\/code> umstellen (FCC und Graphit mit abrufen) und GMR/HMR auswerten."
},
{
"t": "Übungen",
"q": "Was verlangt der Betreuer im Report (Moodle)?",
"a": "Zusammenfassung der CALPHAD-Methode + Kurzeinführung Thermo-Calc; <strong>Ex. 1–5<\/strong> mit Gleichungen, Ergebnissen, Analyse; Ag-Cu optional; <strong>Ex. 6 + Hausaufgaben: 2 von 4 Systemen<\/strong> (Cu-Ni, Nb-V, Fe-Cu, Ag-Cu; Pb-Sn entfällt); <strong>Ex. 7<\/strong> (TCBIN); <strong>Ex. 8 mit allen Hausaufgaben<\/strong>; Ex. 9 optional."
}
];
const mcQuestions = [
{
"q": "Wofür steht CALPHAD?",
"o": [
"Calibration of Phase Data",
"CALculation of PHAse Diagrams",
"Computer Aided Laboratory for Phase Diffusion",
"Calorimetric Phase Determination"
],
"c": 1,
"e": "CALculation of PHAse Diagrams."
},
{
"q": "Welche Größe wird bei konstantem P, T im Gleichgewicht minimiert?",
"o": [
"U",
"H",
"S",
"G"
],
"c": 3,
"e": "Thermo-Calc ist ein Gibbs-Energie-Minimierer."
},
{
"q": "In welchem Modul werden Gleichgewichte berechnet?",
"o": [
"TDB",
"GES",
"POLY_3",
"PARROT"
],
"c": 2,
"e": "POLY ist das Gleichgewichtsmodul; POST ist sein Untermodul zum Plotten."
},
{
"q": "Welcher Befehl holt nach def-sys die Daten aus der Datenbank?",
"o": [
"go p-3",
"get",
"read",
"c-e"
],
"c": 1,
"e": "GET_DATA – erst danach sind GES/POLY nutzbar."
},
{
"q": "Was bewirkt <code>ch-st ph gra = sus<\/code>?",
"o": [
"Graphit wird zur Referenz",
"Graphit wird bei der Rechnung nicht berücksichtigt",
"Graphit wird fixiert",
"Graphit wird gelöscht"
],
"c": 1,
"e": "SUSPENDED-Phasen werden ignoriert → metastabiles Fe-Fe₃C-Diagramm."
},
{
"q": "Was ist der Default-Status von Phasen?",
"o": [
"SUSPENDED",
"DORMANT",
"ENTERED",
"FIXED"
],
"c": 2,
"e": "ENTERED. DORMANT: Treibkraft wird berechnet, Phase aber nicht stabil."
},
{
"q": "STEP vs. MAP?",
"o": [
"STEP: Phasendiagramm, MAP: Eigenschaftsdiagramm",
"STEP: Eigenschaftsdiagramm (1 Achse), MAP: Phasendiagramm (≥ 2 Achsen)",
"Beide identisch",
"MAP nur im BIN-Modul"
],
"c": 1,
"e": "Property diagram: eine Achsvariable; phase diagram: mindestens zwei."
},
{
"q": "Wie erhält man $C_p$ in Thermo-Calc?",
"o": [
"<code>cp(bcc)<\/code>",
"<code>hm(bcc_a2).t<\/code>",
"<code>gm.t<\/code>",
"<code>show cp<\/code>"
],
"c": 1,
"e": "Punktnotation = partielle Ableitung: dH/dT."
},
{
"q": "Was bedeutet der Suffix M in GM?",
"o": [
"Massenbezogen",
"Pro Mol",
"Maximum",
"Metastabil"
],
"c": 1,
"e": "M = pro Mol, W = pro Masse, V = pro Volumen, F = pro Formeleinheit, R = bzgl. Referenzzustand."
},
{
"q": "Welcher Befehl entfernt alle Bedingungen, Achsen und Ergebnisse in POLY?",
"o": [
"back",
"reinitiate_module",
"list_status",
"set-inter"
],
"c": 1,
"e": "REINITIATE_MODULE setzt POLY komplett zurück."
},
{
"q": "Wie viele Freiheitsgrade hat ein Dreiphasenpunkt im binären System bei 1 bar?",
"o": [
"0",
"1",
"2",
"3"
],
"c": 0,
"e": "$F = C - P + 1 = 2 - 3 + 1 = 0$ → invariant."
},
{
"q": "Welche Reaktion ist eutektisch?",
"o": [
"$L + \\alpha \\rightarrow \\beta$",
"$L \\rightarrow \\alpha + \\beta$",
"$\\alpha + \\beta \\rightarrow \\gamma$",
"$\\gamma \\rightarrow \\alpha + \\beta$"
],
"c": 1,
"e": "Eutektisch: Schmelze → zwei Festphasen. Letzte Option ist eutektoid."
},
{
"q": "Welches System ist isomorph?",
"o": [
"Ag-Cu",
"Pb-Sn",
"Cu-Ni",
"Fe-Cu"
],
"c": 2,
"e": "Cu-Ni: vollständige Mischbarkeit fest und flüssig."
},
{
"q": "Was zeigt die gemeinsame Tangente an zwei G(x)-Kurven?",
"o": [
"Die Schmelztemperatur",
"Die Zusammensetzungen der koexistierenden Phasen",
"Die Aktivität 1",
"Die Wärmekapazität"
],
"c": 1,
"e": "Berührpunkte = Solidus- und Liquiduszusammensetzung bei dieser T."
},
{
"q": "Welche Struktur hat TiAl (γ)?",
"o": [
"geordnet HCP (D0₁₉)",
"geordnet FCC (L1₀)",
"BCC",
"amorph"
],
"c": 1,
"e": "TiAl: geordnete FCC-basierte Struktur; Ti₃Al: D0₁₉ auf HCP-Basis."
},
{
"q": "Welche Datenbank verwendet man laut Skript für reines Ni (Ex. 1–3)?",
"o": [
"TCBIN",
"PURE5",
"FEDEMO",
"USER"
],
"c": 1,
"e": "PURE5 (alternativ NIDEMO)."
},
{
"q": "Welcher Befehl wechselt die Datenbank im TDB-Modul?",
"o": [
"def-sys",
"sw",
"get",
"go"
],
"c": 1,
"e": "SWITCH_DATABASE, z. B. <code>sw PURE5<\/code> oder <code>sw user<\/code>."
},
{
"q": "Wozu dient <code>set-log<\/code>?",
"o": [
"Logarithmische Achse",
"Protokolliert alle Eingaben in eine .TCM-Datei",
"Setzt den Logarithmus der Aktivität",
"Loggt sich auf dem Lizenzserver ein"
],
"c": 1,
"e": "SET_LOG_FILE – Befehlsfolge als Makro (.TCM) speichern."
},
{
"q": "Welche Achsvariable plottet die Aktivität von C?",
"o": [
"<code>x(c)<\/code>",
"<code>w-p c<\/code>",
"<code>ac c<\/code>",
"<code>mu c<\/code>"
],
"c": 2,
"e": "ac = Aktivität; w-p = Gewichtsprozent; m-f = Molenbruch."
},
{
"q": "Was macht <code>s-t-s 0<\/code> in POST?",
"o": [
"Schaltet Tie-Lines aus",
"Setzt die Temperatur auf 0",
"Löscht Labels",
"Setzt Skalierung zurück"
],
"c": 0,
"e": "SET_TIELINE_STATUS 0 → keine Konoden zeichnen."
},
{
"q": "Phasenregel im ternären System bei konstantem T und p?",
"o": [
"$F = 5 - P$",
"$F = 3 - P$",
"$F = 2 - P$",
"$F = 4 - P$"
],
"c": 1,
"e": "C = 3: F = 5 − P; zwei Variablen fix → F″ = 3 − P."
},
{
"q": "Wie wird G(T) aus Tabellendaten berechnet?",
"o": [
"$G = H + TS$",
"$G_T = H_{298} + \\int C_p dT - T(S_{298} + \\int C_p/T\\,dT)$",
"$G = C_p T$",
"$G = -RT\\ln K$ nur"
],
"c": 1,
"e": "Aus $H(T)$ und $S(T)$ mit $G = H - TS$."
}
];
const ftQuestions = [
{
"q": "Fasse die CALPHAD-Methode zusammen (für die Report-Einleitung).",
"s": [
"Phasendiagramm = Abbild der thermodynamischen Eigenschaften (G aller Phasen).",
"Modelle mit anpassbaren Parametern: G als Polynome in T und Zusammensetzung.",
"Parameteroptimierung an Experimente (DTA, Kalorimetrie, EMK, Dampfdruck, Metallografie, XRD) und Theorie (DFT, stat. Thermodynamik).",
"Speicherung in Datenbanken → Gleichgewichte & Phasendiagramme durch G-Minimierung; Extrapolation unär → binär → ternär → höher.",
"Anwendungen: Legierungsdesign, Wärmebehandlung, Gefügesimulation; Beschleunigung durch DFT/ML."
]
},
{
"q": "Beschreibe kurz Thermo-Calc, seine Module und den typischen Workflow.",
"s": [
"Kommerzielles Programm, Gibbs-Energie-Minimierer, Console- und Graphical Mode.",
"Module: SYS, TDB, GES, TAB, POLY_3, POST, PARROT, BIN, TERN, ED_EXP.",
"Workflow: <code>go da<\/code> → <code>sw<\/code> → <code>def-sys<\/code> → <code>get<\/code> → <code>go p-3<\/code> → <code>s-c<\/code> → <code>c-e<\/code> → <code>s-a-v<\/code> → <code>step/map<\/code> → <code>post<\/code> → <code>s-d-a<\/code> → <code>plot<\/code>.",
"Syntax: Abkürzungen, - = _, @@-Kommentare, Defaults /…/."
]
},
{
"q": "Ex. 1–3: Wie hängen ΔH_m, $\\Delta_{ip}S$ und ΔG bei der Ni-Erstarrung zusammen?",
"s": [
"Ex. 1: $\\Delta H_m = H^{liq} - H^{fcc}$ bei $T_m$ = 1728 K (gleicher T, P → Phasen behalten ihre Eigenschaften).",
"Ex. 2: bei 1720 K (unterkühlt): $\\Delta_{ip}S = \\Delta S - \\Delta H/T$ mit ΔX = X^{fcc} − X^{liq}; Ergebnis > 0 → spontan.",
"Ex. 3: $\\Delta_{ip}S = -\\Delta G/T$; da $\\Delta G = \\Delta H - T\\Delta S$, identisch mit Ex. 2.",
"Bei $T_m$ selbst wäre ΔG = 0 und $\\Delta_{ip}S = 0$ (Gleichgewicht)."
]
},
{
"q": "Ex. 4: Interpretiere die G-, H- und $C_p$-Kurven der Fe-Phasen.",
"s": [
"Absolute G-Kurven liegen eng beieinander → Differenzen zu BCC plotten.",
"ΔG(FCC−BCC) wechselt das Vorzeichen bei ≈ 912 °C und ≈ 1394 °C → α/γ/δ-Umwandlungen.",
"ΔG(LIQ−BCC) = 0 bei ≈ 1538 °C → BCC (δ) schmilzt.",
"H(T) zeigt Sprünge = Umwandlungsenthalpien zwischen stabilen Phasen; $C_p$ von BCC zeigt den <strong>magnetischen λ-Peak<\/strong> bei der Curie-Temperatur (≈ 1043 K).",
"HCP ist bei 1 bar nie stabil (nur unter hohem Druck)."
]
},
{
"q": "Erkläre die Gibbssche Phasenregel und wende sie auf Ag-Cu an.",
"s": [
"$F = C - P + 2$; bei p = konst.: $F = C - P + 1$.",
"Ag-Cu, C = 2: Einphasenfeld F = 2, FCC+L-Feld F = 1, eutektischer Punkt (L + FCC#1 + FCC#2) F = 0.",
"Zwei FCC-Phasen (Ag-reich, Cu-reich) wegen Mischungslücke.",
"Mit T-x-Achsen: Zweiphasenfeld als Fläche; mit T–Aktivität (intensiv): als Linie – Regel gilt für intensive Variablen."
]
},
{
"q": "Erkläre, wie man ein Phasendiagramm aus G(x)-Kurven konstruiert (isomorph, eutektisch, peritektisch).",
"s": [
"Bei jeder T: G(x) für alle Phasen (inkl. Mischungsterm) zeichnen.",
"Unterste Kurve = stabile Phase; wo zwei Kurven sich schneiden: gemeinsame Tangente → Zweiphasengebiet zwischen den Berührpunkten.",
"Berührpunkte auf Solidus/Liquidus übertragen, viele T wiederholen.",
"Eutektisch: eine Tangente berührt drei Kurven (α, L, β) → invariante Linie.",
"Peritektisch analog mit L + α → β; ternär: Tangentialebenen."
]
},
{
"q": "Ex. 7: Berechne das stabile und metastabile Fe-C-Diagramm und benenne Phasen/Reaktionen.",
"s": [
"BIN-Modul/TCBIN: stabiles Diagramm Fe-Graphit (Labels mit <code>add<\/code> oder <code>set-lab<\/code>).",
"Metastabil: <code>go p-3<\/code>, <code>read,,,<\/code>, <code>ch-st ph gra=sus<\/code>, <code>c-e<\/code>, <code>map<\/code>, <code>post<\/code>, Achsen <code>s-d-a x w-p c<\/code>, <code>s-d-a y t<\/code>.",
"Phasen: LIQUID, BCC_A2 (α/δ), FCC_A1 (γ), CEMENTITE bzw. GRAPHITE.",
"Reaktionen: peritektisch (δ + L → γ), eutektisch (L → γ + Fe₃C, Ledeburit), eutektoid (γ → α + Fe₃C, Perlit)."
]
},
{
"q": "Ex. 8 + Hausaufgaben: Thermodynamik von Zementit.",
"s": [
"$G_m$(Fe₃C) bei 1000 °C: nur CEMENTITE zulassen (rej/rest vor get), c-e, show GM.",
"$C_p$ bei 1000 K: aus H ableiten, z. B. <code>show hm.t<\/code> (Bedingung T gesetzt).",
"$G_m(T)$ und $H_m(T)$ 300–1500 K: s-a-v T, step, post, plotten.",
"Standard-Bildungs-G bei 1000 °C: Referenzzustände Fe → FCC_A1, C → GRAPHITE (set-reference-state), dann GMR bzw. Differenz $G(\\mathrm{Fe_3C}) - 3G(\\mathrm{Fe_{fcc}}) - G(\\mathrm{C_{gra}})$."
]
},
{
"q": "Ex. 9: Welche intermetallischen Phasen und Reaktionen zeigt Al-Ti (Ti-reich)?",
"s": [
"Phasen: α-Ti (HCP), β-Ti (BCC), Ti₃Al (D0₁₉), TiAl γ (L1₀), Liquid.",
"Peritektisch: β + L → α (1503 °C, 32,4 Gew.-% Al); α + L → γ (1443 °C, 40 Gew.-% Al).",
"Eutektoid: α → γ + Ti₃Al (1111 °C, 27,6 Gew.-% Al).",
"Kongruent: L → β (1715 °C, ≈ 12,3 %); α → Ti₃Al (1179 °C, ≈ 21 %).",
"Bedeutung: Titanaluminide für Hochtemperaturanwendungen."
]
},
{
"q": "Wie berechnet man ein ternäres isothermes Schnittbild (Fe-Cr-Ni) und wie liest man es?",
"s": [
"<code>go tern<\/code>, FEDEMO, Fe/Ni/Cr, Phase_Diagram, 1200 °C, Global minimization Y.",
"Labels mit <code>add<\/code>; Achse auf Aktivität: <code>s-d-a x ac c<\/code>, <code>s-dia-type<\/code> N (quadratisch), <code>s-a-ty x log<\/code>.",
"Gibbs-Dreieck: Summe der Molenbrüche = 1; Ecken rein, Kanten binär.",
"F″ = 3 − P: Flächen 1 Phase, Linien/Konoden 2 Phasen, Konodendreiecke 3 Phasen."
]
}
];
const formulas = [
{
"title": "1. Hauptsatz",
"tex": "$$U = Q + W,\\qquad dU = dQ - P\\,dV$$",
"note": "Gl. 4.1–4.3."
},
{
"title": "Enthalpie",
"tex": "$$H = U + PV,\\qquad dQ\\big|_P = dH$$",
"note": "Gl. 4.5."
},
{
"title": "2. Hauptsatz",
"tex": "$$d_{ip}S > 0,\\qquad dS = \\frac{dQ}{T} + d_{ip}S$$",
"note": "Gl. 4.6/4.7 (ip = internal process)."
},
{
"title": "Gibbs-Energie",
"tex": "$$G = H - TS,\\qquad dG = V\\,dP - S\\,dT - T\\,d_{ip}S$$",
"note": "Gl. 4.10; spontan bei dG < 0 (P, T konst.)."
},
{
"title": "Ableitungen aus G",
"tex": "$$S = -\\left(\\frac{\\partial G}{\\partial T}\\right)_{P,N},\\; H = G - T\\left(\\frac{\\partial G}{\\partial T}\\right),\\; V = \\left(\\frac{\\partial G}{\\partial P}\\right)_{T,N},\\; \\mu_i = \\left(\\frac{\\partial G}{\\partial N_i}\\right)_{T,P,N_{j\\neq i}}$$",
"note": "Abschnitt 4.5."
},
{
"title": "Wärmekapazität",
"tex": "$$C_p = -T\\left(\\frac{\\partial^2 G}{\\partial T^2}\\right)_{P,N} = \\left(\\frac{\\partial H}{\\partial T}\\right)_{P,N}$$",
"note": "In Thermo-Calc: <code>hm.t<\/code>."
},
{
"title": "Ausdehnung & Kompressibilität",
"tex": "$$\\alpha = \\frac1V\\frac{\\partial^2 G}{\\partial P\\,\\partial T},\\quad \\kappa = -\\frac1V\\frac{\\partial^2 G}{\\partial P^2},\\quad B = \\frac1\\kappa$$",
"note": "Thermische Ausdehnung, isotherme Kompressibilität, Kompressionsmodul."
},
{
"title": "Absolute Entropie",
"tex": "$$S_T = S_0 + \\int_0^T \\frac{C_p}{T}\\,dT$$",
"note": "3. Hauptsatz: $S_0 = 0$."
},
{
"title": "G bei T aus Tabellendaten",
"tex": "$$G_T = H_{298} + \\int_{298}^T C_p\\,dT - T\\left(S_{298} + \\int_{298}^T \\frac{C_p}{T}dT\\right)$$",
"note": "Ex. 4, Frage 3."
},
{
"title": "Schmelzwärme (Ex. 1)",
"tex": "$$\\Delta H_m = H_m^{liq}(T_m) - H_m^{fcc}(T_m),\\quad T_m(\\mathrm{Ni}) = 1728{,}25\\,\\mathrm{K}$$",
"note": ""
},
{
"title": "Entropieproduktion (Ex. 2/3)",
"tex": "$$\\Delta_{ip}S_m = \\left(S_m^{fcc} - S_m^{liq}\\right) - \\frac{H_m^{fcc} - H_m^{liq}}{T} = -\\frac{G_m^{fcc} - G_m^{liq}}{T}$$",
"note": "T = 1720 K."
},
{
"title": "Gibbssche Phasenregel",
"tex": "$$F = C - P + 2\\qquad(P = \\mathrm{konst.}: F = C - P + 1)$$",
"note": "Gl. 4.11."
},
{
"title": "Ternär",
"tex": "$$x_A + x_B + x_C = 1,\\qquad F^{\\prime\\prime} = 3 - P\\;(T, p\\text{ konst.})$$",
"note": "Gibbs-Dreieck."
},
{
"title": "Reaktionstypen",
"tex": "$$\\text{eutektisch: } L \\to \\alpha + \\beta\\quad \\text{peritektisch: } L + \\alpha \\to \\beta\\quad \\text{peritektoid: } \\alpha + \\beta \\to \\gamma$$",
"note": "Gl. 4.12/4.13."
},
{
"title": "Bildungs-Gibbs-Energie Fe₃C",
"tex": "$$\\Delta_f G^\\circ = G_m(\\mathrm{Fe_3C}) - 3\\,G(\\mathrm{Fe}_{fcc}) - G(\\mathrm{C}_{gra})$$",
"note": "Bei 1000 °C; Referenzen = stabile Elementzustände."
}
];
const glossar = [
{
"t": "CALPHAD",
"d": "CALculation of PHAse Diagrams – thermodynamische Modellierung von Phasengleichgewichten."
},
{
"t": "Thermo-Calc",
"d": "Software zur Gibbs-Energie-Minimierung und Phasendiagrammberechnung."
},
{
"t": "Gibbs-Energie G",
"d": "H − TS; im Gleichgewicht bei konst. P, T minimal."
},
{
"t": "Chemisches Potential μ",
"d": "Partielle molare Gibbs-Energie einer Komponente."
},
{
"t": "Aktivität a",
"d": "Effektive Konzentration; a = 1 entspricht dem Referenzzustand (z. B. Graphit für C)."
},
{
"t": "Referenzzustand / SER",
"d": "Stable Element Reference: Element in stabiler Form bei 298,15 K und 1 bar."
},
{
"t": "Phase",
"d": "Homogener Bereich einheitlicher Zusammensetzung und Struktur."
},
{
"t": "Lösungsphase",
"d": "Phase mit variabler Zusammensetzung (Mischkristall, Schmelze)."
},
{
"t": "Stöchiometrische Phase",
"d": "Phase mit fester Zusammensetzung (z. B. Fe₃C)."
},
{
"t": "Komponente",
"d": "Chemisch unabhängiger Systembestandteil."
},
{
"t": "Freiheitsgrad",
"d": "Unabhängig veränderliche intensive Variable bei gleicher Phasenzahl."
},
{
"t": "Liquidus / Solidus",
"d": "Beginn der Erstarrung beim Abkühlen / Ende der Erstarrung."
},
{
"t": "Konode (tie line)",
"d": "Isotherme Verbindung koexistierender Phasen im Zweiphasenfeld."
},
{
"t": "Konjugierte Phasen",
"d": "Im Gleichgewicht koexistierende Phasen an den Enden einer Konode."
},
{
"t": "Eutektikum",
"d": "L → α + β bei minimaler Schmelztemperatur, invariant."
},
{
"t": "Peritektikum",
"d": "L + α → β."
},
{
"t": "Peritektoid",
"d": "α + β → γ (nur feste Phasen)."
},
{
"t": "Kongruente Umwandlung",
"d": "Phase wandelt ohne Zusammensetzungsänderung um (z. B. L → β)."
},
{
"t": "Intermetallische Phase",
"d": "Geordnete Verbindung von Metallen, z. B. TiAl, Ti₃Al."
},
{
"t": "Mischungslücke",
"d": "Zusammensetzungsbereich, in dem eine Lösung in zwei Phasen gleicher Struktur zerfällt (z. B. zwei FCC in Ag-Cu)."
},
{
"t": "Gemeinsame Tangente",
"d": "Konstruktion der Gleichgewichtszusammensetzungen aus G(x)-Kurven."
},
{
"t": "Eigenschaftsdiagramm",
"d": "Property diagram: Größe über einer Achsvariable (STEP)."
},
{
"t": "Phasendiagramm (Mapping)",
"d": "Phasengrenzen = Nullphasenlinien, berechnet mit MAP."
},
{
"t": "Metastabiles Gleichgewicht",
"d": "Gleichgewicht unter Ausschluss stabilerer Phasen (z. B. Fe₃C statt Graphit)."
},
{
"t": "Unterkühlung",
"d": "Zustand unterhalb der Gleichgewichtsumwandlungstemperatur; ermöglicht spontane Umwandlung."
},
{
"t": "Magnetischer Beitrag",
"d": "Ferromagnetische Ordnung erzeugt den λ-förmigen $C_p$-Peak bei $T_C$ von BCC-Fe."
}
];
const lexikon = [
{
"g": "Syntax & Bedienung",
"c": "?",
"a": "",
"m": "alle",
"d": "Zeigt alle Befehle des aktuellen Moduls bzw. Hilfe zur aktuellen Frage; <code>??<\/code> = ausführlicher.",
"x": "SYS: ?"
},
{
"g": "Syntax & Bedienung",
"c": "@@",
"a": "",
"m": "Makro",
"d": "Kommentarzeile in Makro/Log – wird ignoriert.",
"x": "SYS: @@ Fe-C binary phase diagram"
},
{
"g": "Syntax & Bedienung",
"c": "@( … @)",
"a": "",
"m": "Makro",
"d": "Kommentarblock: alle Zeilen zwischen <code>@(<\/code> und <code>@)<\/code> werden ignoriert.",
"x": ""
},
{
"g": "Syntax & Bedienung",
"c": "/Default/",
"a": "",
"m": "alle",
"d": "Vorgeschlagener Standardwert zwischen Schrägstrichen – mit Enter übernehmen.",
"x": "Status: /ENTERED/:"
},
{
"g": "Syntax & Bedienung",
"c": ", bzw. ;",
"a": "",
"m": "alle",
"d": "Komma (mit Leerzeichen) übernimmt den Default eines Parameters; mehrere Kommas/Semikolons = mehrere Defaults.",
"x": "POLY_3: read,,,   ·   l-e;;"
},
{
"g": "Syntax & Bedienung",
"c": "Abkürzung",
"a": "L_E / L-E",
"m": "alle",
"d": "Jedes Wort eines Befehls kann abgekürzt werden, solange eindeutig; <code>-<\/code> und <code>_<\/code> sind gleichwertig, Groß/klein egal.",
"x": "LIST_EQUILIBRIUM = l-e"
},
{
"g": "Syntax & Bedienung",
"c": "HELP",
"a": "help",
"m": "alle",
"d": "Erklärt einen bestimmten Befehl.",
"x": "POLY_3: help → COMMAND: list-status"
},
{
"g": "Syntax & Bedienung",
"c": "INFORMATION",
"a": "info",
"m": "SYS/POLY",
"d": "Allgemeine Infos zu Themen, z. B. PURPOSE oder STATE (Zustandsvariablen).",
"x": "POLY_3: INFO → STATE"
},
{
"g": "Syntax & Bedienung",
"c": "BACK",
"a": "back",
"m": "POST/Module",
"d": "Zurück zum vorherigen Modul (z. B. von POST nach SYS/POLY).",
"x": "POST: back"
},
{
"g": "Syntax & Bedienung",
"c": "SET_INTERACTIVE",
"a": "set-inter",
"m": "alle",
"d": "Beendet ein Makro und gibt die Kontrolle an die Tastatur zurück.",
"x": "POST: set-inter"
},
{
"g": "Module (go …)",
"c": "GOTO_MODULE",
"a": "go",
"m": "SYS",
"d": "Modul wechseln; mit <code>?<\/code> Liste aller Module.",
"x": "SYS: go → MODULE NAME: BIN"
},
{
"g": "Module (go …)",
"c": "SYS",
"a": "",
"m": "Modul",
"d": "System-Modul: Startpunkt, Log-Dateien, Makros.",
"x": ""
},
{
"g": "Module (go …)",
"c": "TDB / DATABASE_RETRIEVAL",
"a": "go da",
"m": "Modul",
"d": "Datenbankmodul: Datenbank wählen, System definieren, Daten holen.",
"x": "SYS: go da"
},
{
"g": "Module (go …)",
"c": "GES",
"a": "",
"m": "Modul",
"d": "Gibbs Energy System: Handhabung der thermodynamischen Modelle und Daten.",
"x": ""
},
{
"g": "Module (go …)",
"c": "TAB",
"a": "",
"m": "Modul",
"d": "Tabellierung thermodynamischer Eigenschaften (Substanzen, Reaktionen).",
"x": ""
},
{
"g": "Module (go …)",
"c": "POLY_3",
"a": "go p-3",
"m": "Modul",
"d": "Gleichgewichtsrechnung in Mehrkomponentensystemen – Hauptmodul im Praktikum.",
"x": "TDB_PURE5: go p-3"
},
{
"g": "Module (go …)",
"c": "POST",
"a": "post",
"m": "Modul",
"d": "Post-Prozessor zum Plotten (Untermodul von POLY).",
"x": "POLY_3: post"
},
{
"g": "Module (go …)",
"c": "PARROT",
"a": "",
"m": "Modul",
"d": "Parameteroptimierung (Assessment) an experimentelle Daten.",
"x": ""
},
{
"g": "Module (go …)",
"c": "BIN",
"a": "go bin",
"m": "Modul",
"d": "Schnelles binäres Phasendiagramm (fragt Datenbank, Elemente, Diagrammtyp ab).",
"x": "SYS: go → BIN"
},
{
"g": "Module (go …)",
"c": "TERN",
"a": "go tern",
"m": "Modul",
"d": "Schnelles ternäres Phasendiagramm (isothermer Schnitt, Monovarianten, Liquidusfläche).",
"x": "SYS: go tern"
},
{
"g": "Module (go …)",
"c": "ED_EXP",
"a": "",
"m": "Modul",
"d": "Editieren experimenteller Datenpunkte (für PARROT).",
"x": ""
},
{
"g": "SYS-Modul",
"c": "SET_LOG_FILE",
"a": "set-log",
"m": "SYS",
"d": "Speichert alle Eingaben in eine Textdatei (.TCM) – nützlich zur Fehlersuche und als Makro.",
"x": "SYS: set-log Fe-Al-test"
},
{
"g": "TDB-Modul (Datenbank)",
"c": "SWITCH_DATABASE",
"a": "sw",
"m": "TDB",
"d": "Datenbank wechseln (z. B. PURE5, FEDEMO, TCBIN oder eigene TDB über USER).",
"x": "TDB_FEDEMO: sw PURE5   ·   sw user"
},
{
"g": "TDB-Modul (Datenbank)",
"c": "DEFINE_SYSTEM",
"a": "def-sys",
"m": "TDB",
"d": "System über Elemente definieren; alle daraus bildbaren Spezies werden gesucht. Bis 40 Elemente, Wildcards möglich.",
"x": "TDB_PURE5: def-sys → ELEMENTS: Ni"
},
{
"g": "TDB-Modul (Datenbank)",
"c": "DEFINE_ELEMENTS",
"a": "d-e",
"m": "TDB",
"d": "Wie DEFINE_SYSTEM: Elemente festlegen.",
"x": ""
},
{
"g": "TDB-Modul (Datenbank)",
"c": "LIST_SYSTEM",
"a": "l-s",
"m": "TDB",
"d": "Listet Elemente, Spezies, Phasen oder Konstituenten des definierten Systems.",
"x": "TDB: l-s → PHASES"
},
{
"g": "TDB-Modul (Datenbank)",
"c": "REJECT",
"a": "rej",
"m": "TDB",
"d": "Phasen/Spezies vor dem Datenabruf ausschließen.",
"x": "TDB: rej ph *"
},
{
"g": "TDB-Modul (Datenbank)",
"c": "RESTORE",
"a": "rest",
"m": "TDB",
"d": "Ausgeschlossene Phasen wieder zulassen (z. B. nur Zementit für Ex. 8).",
"x": "TDB: rest ph cementite"
},
{
"g": "TDB-Modul (Datenbank)",
"c": "GET_DATA",
"a": "get",
"m": "TDB",
"d": "Holt Parameter/Funktionen des Systems aus der Datenbank – erst danach GES/POLY nutzbar; nach APPEND erneut ausführen.",
"x": "TDB_PURE5: get"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "CHANGE_STATUS",
"a": "ch-st",
"m": "POLY_3",
"d": "Status von Phasen/Spezies/Komponenten ändern: ENTERED, SUSPENDED, DORMANT, FIXED; Komponenten auch SPECIAL.",
"x": "POLY_3: ch-st → Phase: GRA → Status: SUS"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "ENTERED",
"a": "ent",
"m": "Status",
"d": "Standardstatus: Phase nimmt an der Rechnung teil.",
"x": ""
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "SUSPENDED",
"a": "sus",
"m": "Status",
"d": "Phase wird nicht berücksichtigt → metastabile Gleichgewichte/Diagramme.",
"x": "Phase name(s): * → Status: sus"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "DORMANT",
"a": "dor",
"m": "Status",
"d": "Phase wird nicht stabil, aber ihre Treibkraft wird berechnet.",
"x": ""
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "FIXED",
"a": "fix",
"m": "Status",
"d": "Phase ist mit vorgegebener Menge stabil – zählt als eine Bedingung.",
"x": ""
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "SPECIAL",
"a": "",
"m": "Status",
"d": "Komponentenstatus für Paragleichgewichte.",
"x": ""
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "LIST_STATUS",
"a": "l-st",
"m": "POLY_3",
"d": "Listet Status aller Komponenten, Phasen, Spezies (Option CPS).",
"x": "POLY_3: l-st"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "SET_CONDITION",
"a": "s-c",
"m": "POLY_3",
"d": "Gleichgewichtsbedingungen setzen, bis Freiheitsgrade = 0 (T, P, N, x(…), w(…), ac(…) …).",
"x": "POLY_3: s-c t=1728   s-c p=1e5   s-c n=1"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "LIST_CONDITIONS",
"a": "l-c",
"m": "POLY_3",
"d": "Zeigt die gesetzten Bedingungen (und verbleibende Freiheitsgrade).",
"x": "POLY_3: l-c"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "SET_REFERENCE_STATE",
"a": "s-r-s",
"m": "POLY_3",
"d": "Referenzzustand einer Komponente festlegen (Phase, T, P) → R-Suffix-Größen (HMR, GMR, ACR …).",
"x": "Component: Ni → Reference phase: FCC_A1 → T: * → P: 1e5"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "REINITIATE_MODULE",
"a": "re-in",
"m": "POLY_3",
"d": "Setzt POLY komplett zurück (Bedingungen, Status, Achsen, Ergebnisse).",
"x": "POLY_3: REINITIATE_MODULE"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "READ_WORKSPACE",
"a": "read",
"m": "POLY_3",
"d": "Liest einen gespeicherten POLY-Workspace (z. B. vom BIN-Modul) wieder ein.",
"x": "POLY_3: read,,,"
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "SAVE_WORKSPACE",
"a": "save",
"m": "POLY_3",
"d": "Workspace speichern bzw. überschreiben – entfernt dabei alte Step/Map-Ergebnisse (sonst bleiben alte Diagramme im Plot).",
"x": ""
},
{
"g": "POLY_3 – Status & Bedingungen",
"c": "ENTER_SYMBOL",
"a": "ent sym",
"m": "POLY/POST",
"d": "Eigene Funktionen/Variablen definieren, z. B. Einheitenumrechnung. Funktionen nicht als Bedingung nutzbar, Variablen schon.",
"x": "ENTER_SYMBOL FUNCTION PB = P/1E5;"
},
{
"g": "POLY_3 – Rechnen & Achsen",
"c": "COMPUTE_EQUILIBRIUM",
"a": "c-e",
"m": "POLY_3",
"d": "Berechnet das Gleichgewicht für die gesetzten Bedingungen (Startpunkt für STEP/MAP).",
"x": "POLY_3: c-e"
},
{
"g": "POLY_3 – Rechnen & Achsen",
"c": "LIST_EQUILIBRIUM",
"a": "l-e",
"m": "POLY_3",
"d": "Gibt das aktuelle Gleichgewicht aus (Bildschirm/Datei, Optionen VWCS).",
"x": "POLY_3: l-e;;"
},
{
"g": "POLY_3 – Rechnen & Achsen",
"c": "SHOW_VALUE",
"a": "sh",
"m": "POLY_3",
"d": "Zeigt den Wert einer Zustandsvariablen oder eines Symbols.",
"x": "POLY_3: SHOW_VALUE → HM"
},
{
"g": "POLY_3 – Rechnen & Achsen",
"c": "SET_AXIS_VARIABLE",
"a": "s-a-v",
"m": "POLY_3",
"d": "Achsvariable mit Min, Max, Schrittweite. STEP: ≥ 1 Achse, MAP: ≥ 2 Achsen; bis zu 5 Achsen (3–5 nur μ, T, P).",
"x": "POLY_3: s-a-v 1 x(Al) 0 1 .025"
},
{
"g": "POLY_3 – Rechnen & Achsen",
"c": "STEP_WITH_OPTIONS",
"a": "step",
"m": "POLY_3",
"d": "Schrittweise Rechnung entlang einer Achse → Eigenschaftsdiagramm (property diagram).",
"x": "POLY_3: step → NORMAL"
},
{
"g": "POLY_3 – Rechnen & Achsen",
"c": "MAP",
"a": "map",
"m": "POLY_3",
"d": "Kartierung der Phasengrenzen (Nullphasenlinien) → Phasendiagramm.",
"x": "POLY_3: map"
},
{
"g": "POST – Plotten",
"c": "PLOT_DIAGRAM",
"a": "plot",
"m": "POST",
"d": "Zeichnet das Diagramm.",
"x": "POST: plot"
},
{
"g": "POST – Plotten",
"c": "SET_DIAGRAM_AXIS",
"a": "s-d-a",
"m": "POST",
"d": "Achsvariable für x/y(/z) des Plots wählen (T, x, w-p, ac, Tabelle …).",
"x": "POST: s-d-a x w-p c   ·   s-d-a y t"
},
{
"g": "POST – Plotten",
"c": "SET_TITLE",
"a": "set-title",
"m": "POST",
"d": "Titel des Diagramms setzen.",
"x": "POST: set-title Fe-C a"
},
{
"g": "POST – Plotten",
"c": "ADD_LABEL_TEXT",
"a": "add",
"m": "POST",
"d": "Label an Koordinate setzen; „Automatic phase labels? Y“ beschriftet das Phasenfeld automatisch.",
"x": "POST: add .4 900"
},
{
"g": "POST – Plotten",
"c": "MODIFY_LABEL_TEXT",
"a": "modify",
"m": "POST",
"d": "Position/Text eines vorhandenen Labels ändern.",
"x": "POST: modify → label 4 → .2 1300"
},
{
"g": "POST – Plotten",
"c": "SET_LABEL_CURVE_OPTION",
"a": "set-lab / s-lab",
"m": "POST",
"d": "Kurven automatisch beschriften (Optionen A–F, N = keine).",
"x": "POST: set-lab B"
},
{
"g": "POST – Plotten",
"c": "SET_TIELINE_STATUS",
"a": "s-t-s / set-tieline",
"m": "POST",
"d": "Jede n-te Konode zeichnen; 0 = keine Konoden.",
"x": "POST: s-t-s 0"
},
{
"g": "POST – Plotten",
"c": "SET_SCALING_STATUS",
"a": "s-s",
"m": "POST",
"d": "Achsenbereich manuell (N) oder automatisch (Y).",
"x": "POST: s-s x n 0 5"
},
{
"g": "POST – Plotten",
"c": "SET_AXIS_TYPE",
"a": "s-a-ty",
"m": "POST",
"d": "Achse linear oder logarithmisch.",
"x": "POST: s-a-ty x → log"
},
{
"g": "POST – Plotten",
"c": "SET_DIAGRAM_TYPE",
"a": "s-dia-type",
"m": "POST",
"d": "Dreiecks- (ternär) oder quadratisches Diagramm.",
"x": "TRIANGULAR DIAGRAM: N"
},
{
"g": "POST – Plotten",
"c": "ENTER_TABLE",
"a": "ent tab",
"m": "POST",
"d": "Tabelle mehrerer Variablen anlegen, die als Achse geplottet werden kann (Spalten wählbar).",
"x": "POST: ent tab g1 → gm(bcc_a2) gm(fcc_a1) gm(liq) gm(hcp_a3)"
},
{
"g": "POST – Plotten",
"c": "ENTER_FUNCTION",
"a": "ent fun",
"m": "POST",
"d": "Eigene Funktion definieren, z. B. Differenzen oder Ableitungen.",
"x": "POST: ent fun dgf=gm(fcc_a1)-gm(bcc_a2);"
},
{
"g": "BIN / TERN",
"c": "Phase-Diagram",
"a": "",
"m": "BIN/TERN",
"d": "Diagrammtyp-Abfrage im BIN-Modul: Phase Diagram, Phase fraction (F) oder G-/A-Kurven (G/A).",
"x": "Phase Diagram, Phase fraction (F), G- or A-curves (G/A): Phase-Diagram"
},
{
"g": "BIN / TERN",
"c": "G-curves (G)",
"a": "G",
"m": "BIN",
"d": "Gibbs-Energie-Kurven G(x) aller Phasen bei gewählter T (Ex. 6: Cu-Ni bei 1073…1873 K).",
"x": ""
},
{
"g": "BIN / TERN",
"c": "A-curves (A)",
"a": "A",
"m": "BIN",
"d": "Aktivitätskurven bei gewählter Temperatur.",
"x": ""
},
{
"g": "BIN / TERN",
"c": "Monovariants / Liquidus Surface",
"a": "",
"m": "TERN",
"d": "Weitere Diagrammtypen im TERN-Modul neben dem isothermen Schnitt.",
"x": ""
},
{
"g": "BIN / TERN",
"c": "Global minimization",
"a": "Y/N",
"m": "TERN",
"d": "Globale Minimierung zum sicheren Finden des stabilen Gleichgewichts.",
"x": "Global minimization on: /Y/: Y"
},
{
"g": "Zustandsvariablen",
"c": "T",
"a": "t",
"m": "Variable",
"d": "Temperatur in K (in POST auch T-K / T-C).",
"x": "s-c t=1720"
},
{
"g": "Zustandsvariablen",
"c": "P",
"a": "p",
"m": "Variable",
"d": "Druck in Pa (1 bar = 1e5 Pa).",
"x": "s-c p=1e5"
},
{
"g": "Zustandsvariablen",
"c": "N",
"a": "n",
"m": "Variable",
"d": "Gesamtstoffmenge des Systems in mol.",
"x": "s-c n=1"
},
{
"g": "Zustandsvariablen",
"c": "X(comp)",
"a": "x(Al) · m-f",
"m": "Variable",
"d": "Molenbruch einer Komponente (POST: mole-fraction <code>m-f<\/code>).",
"x": "s-a-v 1 x(Al) 0 1 .025"
},
{
"g": "Zustandsvariablen",
"c": "W(comp)",
"a": "w(c) · w-p",
"m": "Variable",
"d": "Massenbruch; in POST als Gewichtsprozent <code>w-p<\/code>.",
"x": "s-d-a x w-p c"
},
{
"g": "Zustandsvariablen",
"c": "AC(comp)",
"a": "ac",
"m": "Variable",
"d": "Aktivität einer Komponente (bzgl. Referenz).",
"x": "s-d-a x ac c"
},
{
"g": "Zustandsvariablen",
"c": "MU(comp)",
"a": "mu",
"m": "Variable",
"d": "Chemisches Potential.",
"x": ""
},
{
"g": "Zustandsvariablen",
"c": "LNAC",
"a": "",
"m": "Variable",
"d": "ln der Aktivität.",
"x": ""
},
{
"g": "Zustandsvariablen",
"c": "G / GM",
"a": "gm(ph)",
"m": "Variable",
"d": "Gibbs-Energie (System bzw. molar, auch je Phase).",
"x": "show GM · gm(fcc_a1)"
},
{
"g": "Zustandsvariablen",
"c": "H / HM",
"a": "hm(ph)",
"m": "Variable",
"d": "Enthalpie (molar).",
"x": "show HM"
},
{
"g": "Zustandsvariablen",
"c": "S / SM",
"a": "sm",
"m": "Variable",
"d": "Entropie (molar).",
"x": "show SM"
},
{
"g": "Zustandsvariablen",
"c": "V / VM",
"a": "vm",
"m": "Variable",
"d": "Volumen (molar).",
"x": ""
},
{
"g": "Zustandsvariablen",
"c": "U, A",
"a": "um, am",
"m": "Variable",
"d": "Innere Energie, Helmholtz-Energie.",
"x": ""
},
{
"g": "Zustandsvariablen",
"c": "NP(ph), BP(ph), VP(ph)",
"a": "",
"m": "Variable",
"d": "Phasenmenge in mol, Masse bzw. Volumen.",
"x": ""
},
{
"g": "Zustandsvariablen",
"c": "Y(ph,const#sub)",
"a": "y(BCC,C#2)",
"m": "Variable",
"d": "Platzanteil eines Konstituenten auf einem Untergitter (Skript-Schreibweise mit %).",
"x": "y(BCC,C%2)"
},
{
"g": "Suffixe & Ableitungen",
"c": "M",
"a": "GM, HM …",
"m": "Suffix",
"d": "Pro Mol (normiert auf Stoffmenge).",
"x": ""
},
{
"g": "Suffixe & Ableitungen",
"c": "W",
"a": "GW, HW …",
"m": "Suffix",
"d": "Pro Masse.",
"x": ""
},
{
"g": "Suffixe & Ableitungen",
"c": "V",
"a": "GV …",
"m": "Suffix",
"d": "Pro Volumen.",
"x": ""
},
{
"g": "Suffixe & Ableitungen",
"c": "F",
"a": "GF …",
"m": "Suffix",
"d": "Pro Formeleinheit (Phasengrößen).",
"x": ""
},
{
"g": "Suffixe & Ableitungen",
"c": "R",
"a": "GMR, HMR, ACR, MUR",
"m": "Suffix",
"d": "Bezogen auf den mit SET_REFERENCE_STATE gewählten Referenzzustand; bei SER gilt MUR = MU, ACR = AC.",
"x": "show GMR"
},
{
"g": "Suffixe & Ableitungen",
"c": "Punktnotation .",
"a": "hm.t",
"m": "Ableitung",
"d": "Partielle Ableitung einer Zustandsvariablen nach einer gesetzten Bedingung: <code>hm.t<\/code> = $C_p$, <code>vm.t<\/code> → Ausdehnung.",
"x": "ent fun cpb=hm(bcc_a2).t;"
},
{
"g": "Phasen- & Datenbanknamen",
"c": "FCC_A1",
"a": "fcc",
"m": "Phase",
"d": "Kubisch flächenzentriert (z. B. γ-Fe, Ni, Cu, Ag).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "BCC_A2",
"a": "bcc",
"m": "Phase",
"d": "Kubisch raumzentriert (α-/δ-Fe, Nb, V, β-Ti).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "HCP_A3",
"a": "hcp",
"m": "Phase",
"d": "Hexagonal dichteste Packung (α-Ti; ε-Fe unter Druck).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "LIQUID",
"a": "liq / L",
"m": "Phase",
"d": "Schmelze.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "GRAPHITE",
"a": "gra",
"m": "Phase",
"d": "Graphit – im stabilen Fe-C-System; für metastabil suspendieren.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "CEMENTITE",
"a": "Fe₃C",
"m": "Phase",
"d": "Zementit, stöchiometrisch.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "DIAMOND",
"a": "",
"m": "Phase",
"d": "Diamant – erscheint bei tiefer T stabiler als Fe₃C.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "TCBIN",
"a": "",
"m": "Datenbank",
"d": "Binäre Standarddatenbank des BIN-Moduls (für Ex. 7 und 8 empfohlen).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "FEDEMO",
"a": "",
"m": "Datenbank",
"d": "Eisen-Demodatenbank (Ex. 4, Fe-Cr-Ni).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "PURE5",
"a": "",
"m": "Datenbank",
"d": "Datenbank der reinen Elemente (Ex. 1–3).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "NIDEMO",
"a": "",
"m": "Datenbank",
"d": "Nickel-Demodatenbank (Alternative für Ex. 1).",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "USER / *.TDB",
"a": "sw user",
"m": "Datenbank",
"d": "Eigene Datenbankdatei laden: Fe-Al, Al-Ti, Ag-Cu, Cu-Ni, Fe-C, Fe-Cu, In-Pt, Nb-V.",
"x": "TDB_FEDEMO: sw user"
},
{
"g": "Phasen- & Datenbanknamen",
"c": "SER",
"a": "",
"m": "Abkürzung",
"d": "Stable Element Reference – Standard-Referenzzustand der Datenbank.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": ".TCM",
"a": "",
"m": "Datei",
"d": "Makro-/Logdatei von Thermo-Calc.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "TC",
"a": "",
"m": "Abkürzung",
"d": "Thermo-Calc.",
"x": ""
},
{
"g": "Phasen- & Datenbanknamen",
"c": "CPS",
"a": "",
"m": "Option",
"d": "Option bei LIST_STATUS: Components, Phases, Species.",
"x": "Option /CPS/:"
},
{
"g": "Phasen- & Datenbanknamen",
"c": "VWCS",
"a": "",
"m": "Option",
"d": "Ausgabeoptionen bei LIST_EQUILIBRIUM (z. B. Werte, Massen-/Molanteile, Konstitution, sortiert).",
"x": "Options /VWCS/:"
}
];
const LEX_GROUPS = [
"Syntax & Bedienung",
"Module (go …)",
"SYS-Modul",
"TDB-Modul (Datenbank)",
"POLY_3 – Status & Bedingungen",
"POLY_3 – Rechnen & Achsen",
"POST – Plotten",
"BIN / TERN",
"Zustandsvariablen",
"Suffixe & Ableitungen",
"Phasen- & Datenbanknamen"
];
const LEX_INTRO = "<strong>Thermo-Calc-Lexikon.<\/strong> Alle Befehle, Kurzformen und Abkürzungen aus dem CALPHAD-Skript (Console Mode). Suche nach Befehl, Kurzform oder Stichwort, filtere nach Kategorie und hake ab, was sitzt – das zählt im Fortschritts-Tracker mit. <br><span class=\"muted\">Merke: Groß/klein egal · <code>-<\/code> = <code>_<\/code> · jedes Wort abkürzbar, solange eindeutig · <code>?<\/code> = Hilfe · Default steht in <code>/…/<\/code>.<\/span>";
