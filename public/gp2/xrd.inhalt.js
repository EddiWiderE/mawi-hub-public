// Inhalt GP II · xrd (unverändert übernommen)
// ============================================================
// INHALT
// ============================================================
const META = {
"id": "xrd",
"file": "GP2_Pulver-XRD_Quiz.html",
"title": "Quiz: Röntgenbeugung an Pulvern (XRD) – GP II",
"subtitle": "Grundpraktikum MaWi II – Röntgenröhre, Strukturfaktor, Si-Standard, Scherrer & TiO₂-Phasenanalyse · TU Darmstadt",
"footer": "GP II · Versuch Pulver-XRD"
};
const flashcards = [
{
"t": "Erzeugung",
"q": "Welchen Wellenlängen- und Energiebereich hat Röntgenstrahlung?",
"a": "Elektromagnetische Wellen mit $\\lambda \\approx 10^{-3}$ bis $10^{1}$ nm. Technisch relevant: <strong>3–500 keV<\/strong>, für die klassische Röntgenbeugung bis ca. <strong>100 keV<\/strong>."
},
{
"t": "Erzeugung",
"q": "Wie funktioniert eine Röntgenröhre?",
"a": "Elektronen treten durch <strong>Glühemission<\/strong> aus der Wolfram-Kathode aus, werden mit $U_A$ (meist 20–50 kV) zur Anode beschleunigt und dort abgebremst. <strong>98–99 % → Wärme<\/strong>, der Rest erzeugt <strong>Bremsstrahlung<\/strong> + <strong>charakteristische Strahlung<\/strong>. Austritt durch ein Be-Fenster (unter ca. 6°)."
},
{
"t": "Erzeugung",
"q": "Was ist Bremsstrahlung und warum ist ihr Spektrum kontinuierlich?",
"a": "Strahlung, die entsteht, wenn Elektronen im Coulombfeld der Anodenatome abgebremst werden. Der Energieverlust erfolgt in <strong>mehreren, unvollständigen Stufen<\/strong> (auch Mehrfachabbremsung) → Photonen aller Energien bis zur Maximalenergie → <strong>kontinuierliches Spektrum<\/strong> („white radiation“)."
},
{
"t": "Erzeugung",
"q": "Was bestimmt die kürzeste Wellenlänge $\\lambda_0$ des Röhrenspektrums?",
"a": "Nur die <strong>Beschleunigungsspannung<\/strong>: gesamte kinetische Energie $eU_A$ geht in ein Photon über. $$\\lambda_0 = \\frac{hc}{eU_A} = \\frac{1{,}238}{U_A[\\mathrm{kV}]}\\,\\mathrm{nm}$$ (Duane-Hunt-Gesetz)."
},
{
"t": "Erzeugung",
"q": "Wie entsteht charakteristische Strahlung?",
"a": "Elektronen (oder Photonen) schlagen ein Elektron aus einer <strong>inneren Schale<\/strong> des Anodenatoms. Das Loch wird von einem Elektron einer äußeren Schale aufgefüllt; die Energiedifferenz wird als Photon mit <strong>elementspezifischer Energie<\/strong> abgestrahlt (alternativ: Auger-Elektron). → scharfe Linien über dem Bremsspektrum."
},
{
"t": "Erzeugung",
"q": "Was bedeuten Kα, Kβ, Kα₁ und Kα₂?",
"a": "Der Buchstabe gibt die Schale an, in die das Elektron <strong>fällt<\/strong> (K: n=1). Der griechische Index die Herkunftsschale: <strong>Kα: L→K<\/strong>, <strong>Kβ: M→K<\/strong>. Durch Bahndrehimpuls-Aufspaltung der L-Schale entsteht das <strong>Dublett Kα₁/Kα₂<\/strong> (Kα tritt immer als Dublett auf)."
},
{
"t": "Erzeugung",
"q": "Welche Wellenlänge/Energie hat Cu-Kα₁?",
"a": "$\\lambda = 1{,}54056$ Å bzw. $E = 8{,}047$ keV. Umrechnung: $E[\\mathrm{keV}] \\cdot \\lambda[\\text{Å}] \\approx 12{,}4$."
},
{
"t": "Erzeugung",
"q": "Wie selektiert man (quasi-)monochromatische Strahlung?",
"a": "<strong>Metallfilter<\/strong> (Absorptionskante zwischen Kα und Kβ, z. B. Ni für Cu-Strahlung) – billig, aber Intensitätsverlust. Besser: <strong>Monochromatoren<\/strong> (Einkristalle/texturierte Polykristalle, Bragg-Reflexion bei festem Winkel) oder <strong>Multilayer-/Göbelspiegel<\/strong>; gebogen können sie zusätzlich fokussieren oder parallelisieren."
},
{
"t": "Erzeugung",
"q": "Warum wirkt ein Filter gerade auf Kβ und kaum auf Kα?",
"a": "Liegt die <strong>K-Absorptionskante<\/strong> des Filtermaterials knapp unterhalb von Kβ, wird Kβ stark absorbiert (regt Fluoreszenz an, die isotrop abgestrahlt wird), während das etwas energieärmere Kα unterhalb der Kante kaum absorbiert wird."
},
{
"t": "Detektion",
"q": "Wie funktioniert ein Szintillationszähler?",
"a": "Röntgenquant erzeugt im <strong>Szintillator<\/strong> einen Lichtblitz → <strong>Photomultiplier (PMT)<\/strong> mit Dynodenkaskade vervielfacht die Elektronen → Spannungspuls. Lichtausbeute ∝ Energie → über <strong>Impulshöhenanalyse<\/strong> und (Einkanal-)Diskriminator lässt sich die Energie selektieren. Zählraten > $10^5$ cps; in der XRD am weitesten verbreitet."
},
{
"t": "Detektion",
"q": "Wie arbeiten Gasdetektoren (Ionisationskammer, Proportional-, Geiger-Müller-Zählrohr)?",
"a": "Strahlung ionisiert Gas. <strong>Ionisationskammer:<\/strong> Strom ∝ Intensität (µA). <strong>Proportionalzähler:<\/strong> Draht auf hohem Potential, Stoßionisation verstärkt, Pulshöhe ∝ Energie. <strong>Auslöse-/Geiger-Müller-Zählrohr:<\/strong> oberhalb Schwellspannung Lawine über ganzen Draht, sehr hohe Verstärkung, Pulshöhe <em>unabhängig<\/em> von Energie, braucht Löschgas."
},
{
"t": "Detektion",
"q": "Wozu dient der Cu-Filter vor dem Detektor bei der Justage?",
"a": "Bei der Nulljustage (Scan von θ/tth um 0°) trifft der <strong>Primärstrahl direkt<\/strong> auf den Detektor. Der Cu-Filter <strong>schwächt<\/strong> ihn ab und schützt den Detektor vor Übersteuerung/Schädigung. Für die eigentliche Messung wird er wieder entfernt."
},
{
"t": "Beugungstheorie",
"q": "Was ist der Unterschied zwischen elastischer und inelastischer Streuung?",
"a": "<strong>Elastisch:<\/strong> Energie (und damit λ) bleibt erhalten → Interferenz/Beugung möglich (Grundlage der XRD). <strong>Inelastisch:<\/strong> Energieübertrag auf die Probe → λ ändert sich."
},
{
"t": "Beugungstheorie",
"q": "Was beschreibt die Thomson-Streuung?",
"a": "Elastische Streuung an einem (freien) Elektron: Das E-Feld der Welle bringt das Elektron zum Schwingen, es strahlt als <strong>Dipol<\/strong> eine Welle gleicher Frequenz ab. Phasensprung π zum Primärstrahl. Grundlage für die Winkelabhängigkeit über den <strong>Polarisationsfaktor<\/strong>."
},
{
"t": "Beugungstheorie",
"q": "Wie lautet der Polarisationsfaktor und wozu dient er?",
"a": "$$P = \\frac{1+\\cos^2 2\\theta}{2}$$ Korrigiert, dass die einfallende Strahlung unpolarisiert, die gestreute aber teilweise polarisiert ist → Intensität hängt vom Streuwinkel ab."
},
{
"t": "Beugungstheorie",
"q": "Wie lautet die Bragg-Gleichung und was bedeutet sie?",
"a": "$$n\\lambda = 2d\\sin\\theta$$ Konstruktive Interferenz, wenn der Gangunterschied der an benachbarten Netzebenen (Abstand $d$) gestreuten Strahlen ein ganzzahliges Vielfaches von λ ist. θ = Bragg-/Glanzwinkel, gemessen wird $2\\theta$."
},
{
"t": "Beugungstheorie",
"q": "Warum misst man nur Informationen über die Elektronen der Probe?",
"a": "Röntgenstrahlen werden an der <strong>Elektronenhülle<\/strong> gestreut. Die Streuamplitude ist die <strong>Fourier-Transformierte der Elektronendichte<\/strong> ρ(r)."
},
{
"t": "Beugungstheorie",
"q": "Was ist das Phasenproblem?",
"a": "Gemessen wird nur die Intensität $I \\propto |F|^2$ – die <strong>Phase<\/strong> von F geht verloren. Sonst könnte man die Struktur direkt per inverser Fourier-Transformation aus dem Beugungsbild berechnen."
},
{
"t": "Beugungstheorie",
"q": "Was ist der Atomformfaktor $f$?",
"a": "Fourier-Transformierte der Elektronendichte eines Atoms (Streubeitrag eines Atoms). Abhängig von $\\sin\\theta/\\lambda$; bei $\\sin\\theta/\\lambda = 0$ gilt <strong>f = Z<\/strong> (Elektronenzahl). Fällt mit steigendem Winkel ab. Tabelliert in den International Tables Vol. C."
},
{
"t": "Beugungstheorie",
"q": "Wie lautet der Strukturfaktor $F(hkl)$?",
"a": "$$F(hkl) = \\sum_{j=1}^{N} f_j\\, e^{2\\pi i (hx_j + ky_j + lz_j)}$$ Summe über alle Atome der Elementarzelle. Komplex (Amplitude + Phase), unabhängig von Form und Größe der Zelle. $|F|^2 = 0$ → <strong>Auslöschung<\/strong>, obwohl die Bragg-Bedingung erfüllt ist."
},
{
"t": "Beugungstheorie",
"q": "Was ist das reziproke Gitter und welche zwei Eigenschaften sind zentral?",
"a": "Definiert über $\\vec a_i\\cdot\\vec b_j = \\delta_{ij}$, z. B. $\\vec b_1 = \\frac{\\vec a_2\\times\\vec a_3}{\\vec a_1\\cdot(\\vec a_2\\times\\vec a_3)}$. Für $\\vec r^* = h\\vec b_1 + k\\vec b_2 + l\\vec b_3$ gilt: <strong>(1)<\/strong> $\\vec r^* \\perp (hkl)$, <strong>(2)<\/strong> $|\\vec r^*| = 1/d_{hkl}$."
},
{
"t": "Beugungstheorie",
"q": "Welche Faktoren bestimmen die integrale Intensität eines Reflexes?",
"a": "$$I = K\\cdot G_f\\cdot L\\cdot P\\cdot Ex\\cdot M\\cdot H\\cdot |F|^2\\cdot A$$ Konstante K, <strong>Geometriefaktor<\/strong>, <strong>Lorentz-<\/strong>, <strong>Polarisations-<\/strong>, <strong>Extinktions-<\/strong>, <strong>Temperaturfaktor<\/strong>, <strong>Flächenhäufigkeit H<\/strong>, <strong>Strukturfaktor²<\/strong> und <strong>Absorption A<\/strong>."
},
{
"t": "Beugungstheorie",
"q": "Was korrigieren Lorentz-, Temperatur- und Extinktionsfaktor?",
"a": "<strong>Lorentz:<\/strong> 2θ-abhängige Geschwindigkeit, mit der ein reziproker Gitterpunkt durch die Ewaldkugel läuft (oft zu LP zusammengefasst). <strong>Temperatur (Debye-Waller):<\/strong> thermische Schwingungen → exponentielle Dämpfung zu hohen 2θ. <strong>Extinktion:<\/strong> Abschwächung des Primärstrahls durch Mehrfachstreuung."
},
{
"t": "Beugungstheorie",
"q": "Was ist der Flächenhäufigkeitsfaktor H?",
"a": "Anzahl <strong>symmetrieäquivalenter Netzebenen<\/strong> mit gleichem d, die im Pulver bei gleichem 2θ beitragen. Kubisch z. B. {100}: 6, {110}: 12, {111}: 8, {hk0}: 24, {hhl}: 24, {hkl}: 48. Bestimmt wesentlich die relativen Intensitäten."
},
{
"t": "Beugungstheorie",
"q": "Was ist eine Rietveldverfeinerung?",
"a": "Anpassung des <strong>gesamten Diffraktogramms<\/strong> mit einer physikalischen Modellfunktion (Struktur, Profil, Untergrund, Textur …) nach der <strong>Methode der kleinsten Quadrate<\/strong>: $S_y = \\sum w_n |y_{no}-y_{nc}|^2 \\to \\min$. Güte über R-Faktoren, z. B. $R_{Bragg}$. Programme: FullProf, GSAS, Rietica. Gefahr: alle Parameter gleichzeitig freigeben → unphysikalische Werte."
},
{
"t": "Silicium-Standard",
"q": "Welche Struktur hat Silicium und welche Auslöschungsregeln gelten?",
"a": "Diamantstruktur: <strong>kfz-Gitter<\/strong> mit zweiatomiger Basis (0,0,0) und (¼,¼,¼). kfz: h,k,l <strong>alle gerade oder alle ungerade<\/strong>. Zusätzlich durch die Basis: bei allen geraden muss <strong>h+k+l = 4n<\/strong> sein. Erlaubt: 111, 220, 311, 400, 331, 422, 511/333, 440, 531, 620 …"
},
{
"t": "Silicium-Standard",
"q": "Welches $|F|^2$ hat Silicium für die verschiedenen Reflexklassen?",
"a": "$F = 4f\\,[1 + e^{i\\frac{\\pi}{2}(h+k+l)}]$ ⇒ <strong>alle ungerade:<\/strong> $|F|^2 = 32f^2$; <strong>alle gerade, h+k+l = 4n:<\/strong> $|F|^2 = 64f^2$; <strong>h+k+l = 4n+2<\/strong> (z. B. 200, 222) oder gemischt: $|F|^2 = 0$."
},
{
"t": "Silicium-Standard",
"q": "Wo liegen die ersten Si-Reflexe mit Cu-Kα₁ (a = 5,43094 Å)?",
"a": "(111) 28,44° · (220) 47,30° · (311) 56,12° · (400) 69,13° · (331) 76,37° · (422) 88,03° · (511)/(333) 94,95° · (440) 106,70° · (531) 114,09° · <strong>(620) 127,54°<\/strong> · (533) 136,89° · (444) 158,62° (jeweils 2θ)."
},
{
"t": "Silicium-Standard",
"q": "Warum soll (200) gemessen werden, obwohl er ausgelöscht ist?",
"a": "Kontrolle der Auslöschungsregeln: Bei (200) (erwartet 2θ ≈ 33,0°) sollte <strong>keine<\/strong> (bzw. höchstens sehr schwache) Intensität auftreten. Ein Signal kann z. B. durch <strong>Mehrfachstreuung (Umweganregung)<\/strong>, Kβ/Wolfram-Linien oder Fremdphasen entstehen – das muss diskutiert werden."
},
{
"t": "Silicium-Standard",
"q": "Was sieht man beim (620)-Reflex bei hohem 2θ besonders deutlich?",
"a": "Die <strong>Kα₁/Kα₂-Aufspaltung<\/strong>: Die Winkeldifferenz $\\Delta 2\\theta$ wächst mit $\\tan\\theta$, bei 127,5° sind beide Linien klar getrennt (Intensitätsverhältnis ≈ 2:1). Deshalb zuerst grob (2–3°) scannen, um Lage und Aufspaltung zu finden."
},
{
"t": "Silicium-Standard",
"q": "Wozu dient der Si-Standard (mittlere Korngröße 4 µm)?",
"a": "Er liefert die <strong>instrumentelle Linienbreite<\/strong> (Korngrößenverbreiterung vernachlässigbar) und dient zur <strong>Justage<\/strong> (ω, z) und Überprüfung von Reflexlagen. Für Scherrer wird die Si-Breite von der Probenbreite abgezogen."
},
{
"t": "Silicium-Standard",
"q": "Warum weichen gemessene relative Intensitäten von $H\\cdot|F|^2$ ab?",
"a": "Nicht berücksichtigt: <strong>Lorentz-Polarisationsfaktor<\/strong>, Temperaturfaktor, Absorption/Eindringtiefe, <strong>Textur<\/strong>/Vorzugsorientierung, Korngrößenstatistik, Kα-Dublett, Untergrund und Fit-Fehler, Detektortotzeit. Zudem nimmt f mit $\\sin\\theta/\\lambda$ ab."
},
{
"t": "Methoden & Geometrien",
"q": "Einkristall- vs. Pulverbeugung?",
"a": "<strong>Einkristall<\/strong> (0,01–1 mm, Euler-Wiege): jede Reflexposition einzeln anfahrbar, mehr Information. <strong>Pulver<\/strong> (Kristallite ~8 µm, regellos orientiert): für jedes d stehen genug Kristallite in Reflexionsstellung → Beugungs<strong>kegel<\/strong> (Öffnungswinkel 4θ). Reflexe mit gleichem d fallen zusammen. Ideal für Gitterkonstanten, Korngrößen, Phasenanalyse."
},
{
"t": "Methoden & Geometrien",
"q": "Welche drei Kategorien von Beugungsgeometrien gibt es?",
"a": "<strong>Nicht fokussierend<\/strong> (Debye-Scherrer-Kamera, Kapillare + Film), <strong>(para-)fokussierend<\/strong> (Seemann-Bohlin, Bragg-Brentano), <strong>Parallelstrahl<\/strong> (Doppel-/Channel-cut-Monochromator, Göbelspiegel). Zusätzlich nach Probenausleuchtung: Reflexion, Transmission, Kapillare."
},
{
"t": "Methoden & Geometrien",
"q": "Was zeichnet die Bragg-Brentano-Geometrie aus?",
"a": "Reflexionsgeometrie: Quelle, (ebene) Probe und Detektorblende auf dem <strong>Fokussierungskreis<\/strong>, dessen Radius sich mit 2θ ändert; Abstände Röhre–Probe und Probe–Detektor bleiben konstant (θ/2θ-Kopplung). Großes bestrahltes Volumen bei guter Auflösung; Probe kann rotieren → bessere Statistik."
},
{
"t": "Methoden & Geometrien",
"q": "Was ist ein Channel-Cut-Monochromator?",
"a": "Zwei parallele Reflexionsflächen aus <strong>einem<\/strong> Einkristallblock: Mehrfach-Bragg-Reflexion liefert einen <strong>hochmonochromatischen, nahezu parallelen<\/strong> Strahl. Sehr hohe Auflösung, aber geringe Intensität. Sinnvoll bei höchstauflösenden Messungen (z. B. Gitterkonstanten-Präzision, Peakaufspaltungen, Dünnschicht/Rocking Curves) und an Synchrotrons."
},
{
"t": "Methoden & Geometrien",
"q": "Primär- vs. Sekundärmonochromator – wann welcher?",
"a": "<strong>Primär<\/strong> (vor Probe): kann Kα₂ entfernen → saubere Profile, aber Probenfluoreszenz erreicht den Detektor. <strong>Sekundär<\/strong> (nach Probe): filtert zusätzlich <strong>Fluoreszenzstrahlung der Probe<\/strong> und diffuse Streuung (z. B. Fe-haltige Proben mit Cu-Strahlung) → besseres Peak/Untergrund-Verhältnis."
},
{
"t": "Methoden & Geometrien",
"q": "Wozu dienen Soller-Blenden, Divergenz- und Schlitzblenden?",
"a": "<strong>Schlitz-/Divergenzblenden<\/strong> begrenzen Strahlbreite bzw. -divergenz (bestrahlte Fläche). <strong>Soller-Blenden<\/strong>: viele dünne, planparallele Bleche → nur (axial) parallele Strahlen passieren, reduziert axiale Divergenz (Peakasymmetrie)."
},
{
"t": "Methoden & Geometrien",
"q": "Was ist ein Göbelspiegel (D5000) und welchen Vorteil hat Parallelstrahl-Geometrie?",
"a": "Gebogener <strong>Multilayer-Spiegel<\/strong>, der den divergenten Röhrenstrahl parallelisiert (und teilweise monochromatisiert). Parallelstrahl ist <strong>unempfindlich gegen Probenverschiebung<\/strong> aus dem Rotationszentrum und gegen raue Oberflächen; keine Fokussierungsbedingung."
},
{
"t": "Durchführung & Auswertung",
"q": "Wie wird das D5000 justiert?",
"a": "Cu-Filter hinter Göbelspiegel, keine Probe, tth und th auf 0°, Shutter auf. <strong>tth von −1° bis +1° scannen<\/strong>, Peakzentrum als Null setzen. Shutter zu, <strong>Glasspalt<\/strong> montieren, <strong>th von −2° bis +2°<\/strong> scannen und Peakzentrum als Null setzen. Dann Si-Standard bei tth = 5° einsetzen, Filter raus."
},
{
"t": "Durchführung & Auswertung",
"q": "Wie werden die Si-Reflexe gemessen?",
"a": "Gekoppelter Scan <strong>tth/th = 2<\/strong> (2:1). Erst grob 2–3° um die berechnete Lage (Position, Aufspaltung), dann fein, sodass <strong>5–10 Punkte auf dem Peak<\/strong> liegen. Pflicht: (111), (200), (620)."
},
{
"t": "Durchführung & Auswertung",
"q": "Welche Messparameter gelten für die TiO₂-Proben?",
"a": "2θ von <strong>20° bis ≥ 60° (max. 90°)<\/strong>, Schrittweite <strong>0,02–0,05°<\/strong>, Zählzeit ≥ <strong>0,5 s/Punkt<\/strong> (D5000), reine Zählzeit ≤ 25 min. Beispiel: 40° / 0,04° = 1000 Punkte × 1,5 s = 25 min."
},
{
"t": "Durchführung & Auswertung",
"q": "Wie fittet man Reflexe mit WinPLOTR?",
"a": "Header löschen → als <strong>.dat (X,Y)<\/strong> speichern → File › Open pattern file › „X,Y data“. Reflex mit Maus eingrenzen (Untergrund beidseitig). <strong>Calculation:<\/strong> Integration (lineare Basislinie), <strong>Fit single peak<\/strong> (Pseudo-Voigt) oder <strong>Fit X-ray Kα doublet<\/strong> (Cu Kα₁+Kα₂, Ausgabe für Kα₁). „Intensity“ = integrale Intensität."
},
{
"t": "Durchführung & Auswertung",
"q": "Wie lautet die Scherrer-Gleichung?",
"a": "$$D = \\frac{K\\lambda}{\\beta\\cos\\theta}$$ D = mittlere Kristallitgröße (kohärent streuender Bereich), K = 0,88–1,00 (Formfaktor, hier <strong>0,94<\/strong>), β = Halbwertsbreite <strong>in rad<\/strong> (nach Abzug der Gerätebreite), θ = Bragg-Winkel (halber 2θ!)."
},
{
"t": "Durchführung & Auswertung",
"q": "Warum sind Reflexe von Nanopartikeln breiter?",
"a": "Wenige Netzebenen → die destruktive Interferenz neben dem exakten Bragg-Winkel ist unvollständig (begrenzte Zahl kohärenter Streuer, analog zum Gitter mit wenigen Spalten) → <strong>Reflexverbreiterung ∝ 1/D<\/strong>."
},
{
"t": "Durchführung & Auswertung",
"q": "Unter welchen Bedingungen gilt Scherrer?",
"a": "Nur für <strong>kleine Kristallite (≈ 5–100 nm)<\/strong>: darüber dominiert die Gerätebreite. Annahmen: keine <strong>Mikroverspannungen<\/strong> (Verbreiterung ∝ tanθ), keine Defekte/Stapelfehler, einheitliche Kristallitform/-größe, Gerätebreite korrekt abgezogen. Liefert Größe kohärenter Domänen, nicht zwingend Korngröße."
},
{
"t": "Durchführung & Auswertung",
"q": "Bei welchen Winkeln bestimmt man Gitterkonstanten am genauesten?",
"a": "Bei <strong>großen<\/strong> Winkeln: Aus Bragg folgt $\\frac{\\Delta d}{d} = -\\cot\\theta\\,\\Delta\\theta$. Für θ → 90° geht cot θ → 0, ein Winkelfehler wirkt sich kaum noch auf d aus."
},
{
"t": "Durchführung & Auswertung",
"q": "Wie indiziert man ein kubisches Diffraktogramm nur mit Kenntnis von λ?",
"a": "Aus Bragg + $d = a/\\sqrt{h^2+k^2+l^2}$ folgt $\\sin^2\\theta = \\frac{\\lambda^2}{4a^2}(h^2+k^2+l^2)$. Die <strong>Verhältnisse $\\sin^2\\theta_i/\\sin^2\\theta_1$<\/strong> müssen ganzzahligen Verhältnissen von $N = h^2+k^2+l^2$ entsprechen (Folge zeigt das Bravais-Gitter: sc 1,2,3,4…; bcc 2,4,6,8…; fcc 3,4,8,11…). Dann hkl zuordnen und a berechnen."
},
{
"t": "TiO₂ & Spinell",
"q": "Welche drei natürlichen TiO₂-Modifikationen gibt es?",
"a": "<strong>Rutil<\/strong> (tetragonal, P4₂/mnm, thermodynamisch stabil), <strong>Anatas<\/strong> (tetragonal, I4₁/amd, metastabil, wandelt beim Erhitzen in Rutil um) und <strong>Brookit<\/strong> (orthorhombisch, Pbca). Alle aus TiO₆-Oktaedern mit unterschiedlicher Verknüpfung."
},
{
"t": "TiO₂ & Spinell",
"q": "An welchen Leitreflexen (Cu-Kα) unterscheidet man die TiO₂-Phasen?",
"a": "<strong>Anatas (101)<\/strong> ≈ 25,3°, <strong>Rutil (110)<\/strong> ≈ 27,4°, <strong>Brookit (121)<\/strong> ≈ 30,8° (Brookit hat auch Reflexe nahe 25,3°/25,7°, die mit Anatas überlappen → 30,8° ist entscheidend). Abgleich mit den Powder Diffraction Files."
},
{
"t": "TiO₂ & Spinell",
"q": "Warum ist die Bestimmung von Atompositionen/Besetzung in Spinell MgAl₂O₄ schwierig?",
"a": "Mg²⁺ (Z = 12) und Al³⁺ (Z = 13) sind <strong>isoelektronisch<\/strong> (je 10 e⁻) bzw. haben fast gleiche Elektronenzahl → nahezu identische <strong>Atomformfaktoren<\/strong>. Röntgen kann sie kaum unterscheiden → Inversionsgrad (Tetraeder-/Oktaederbesetzung) schwer bestimmbar (besser: Neutronen, NMR)."
}
];
const mcQuestions = [
{
"q": "Was bestimmt die kürzeste Wellenlänge $\\lambda_0$ einer Röntgenröhre?",
"o": [
"Das Anodenmaterial",
"Die Beschleunigungsspannung",
"Der Röhrenstrom",
"Das Fenstermaterial"
],
"c": 1,
"e": "$\\lambda_0 = hc/(eU_A) = 1{,}238/U_A[\\mathrm{kV}]$ nm – nur die Spannung zählt (Duane-Hunt)."
},
{
"q": "Welcher Übergang erzeugt Kβ-Strahlung?",
"o": [
"L → K",
"M → K",
"M → L",
"K → L"
],
"c": 1,
"e": "Der Buchstabe gibt die Zielschale (K), β die Herkunft aus der M-Schale. Kα: L→K."
},
{
"q": "Wie viel der Elektronenenergie wird in der Röhre zu Wärme?",
"o": [
"ca. 50 %",
"ca. 80 %",
"98–99 %",
"unter 10 %"
],
"c": 2,
"e": "Nur 1–2 % werden zu Röntgenstrahlung – Anoden müssen daher gekühlt werden."
},
{
"q": "Welche Detektoreigenschaft hat ein Geiger-Müller-Zählrohr im Gegensatz zum Proportionalzähler?",
"o": [
"Pulshöhe proportional zur Energie",
"Pulshöhe unabhängig von der Energie",
"Kein Gas erforderlich",
"Höhere Energieauflösung"
],
"c": 1,
"e": "Im Auslösebereich breitet sich die Lawine über den ganzen Draht aus → Pulshöhe energieunabhängig; Löschgas nötig."
},
{
"q": "Was ist $f$ bei $\\sin\\theta/\\lambda = 0$?",
"o": [
"0",
"1",
"Die Ordnungszahl Z (Elektronenzahl)",
"Die Masse des Atoms"
],
"c": 2,
"e": "Normierung: in Vorwärtsrichtung streuen alle Elektronen in Phase → f = Z."
},
{
"q": "Wie lautet der Polarisationsfaktor?",
"o": [
"$(1+\\cos^2 2\\theta)/2$",
"$(1+\\sin^2\\theta)/2$",
"$\\cos\\theta/2$",
"$1/\\sin 2\\theta$"
],
"c": 0,
"e": "Thomson-Streuung unpolarisierter Strahlung: $P = (1+\\cos^2 2\\theta)/2$."
},
{
"q": "Welcher Si-Reflex ist ausgelöscht?",
"o": [
"(111)",
"(220)",
"(200)",
"(311)"
],
"c": 2,
"e": "Diamantstruktur: alle gerade nur mit h+k+l = 4n; (200) hat h+k+l = 2 → $|F|^2 = 0$."
},
{
"q": "$|F|^2$ von Si für (220)?",
"o": [
"$0$",
"$16f^2$",
"$32f^2$",
"$64f^2$"
],
"c": 3,
"e": "Alle gerade, h+k+l = 4 = 4n → $F = 8f$, $|F|^2 = 64f^2$."
},
{
"q": "Wo erwartet man Si (111) mit Cu-Kα₁?",
"o": [
"≈ 14,2°",
"≈ 28,4°",
"≈ 33,0°",
"≈ 47,3°"
],
"c": 1,
"e": "$d_{111} = 5{,}431/\\sqrt3 = 3{,}136$ Å → θ = 14,22° → 2θ = 28,44°."
},
{
"q": "Der reziproke Gittervektor $\\vec r^*_{hkl}$ …",
"o": [
"liegt in der Netzebene (hkl)",
"steht senkrecht auf (hkl) mit Betrag $1/d_{hkl}$",
"hat Betrag $d_{hkl}$",
"ist immer parallel zu $\\vec a_1$"
],
"c": 1,
"e": "Zentrale Eigenschaften: $\\vec r^* \\perp (hkl)$ und $|\\vec r^*| = 1/d_{hkl}$."
},
{
"q": "Welcher Faktor ist für die unterschiedlichen relativen Intensitäten bei hoher Symmetrie verantwortlich?",
"o": [
"Extinktionsfaktor",
"Flächenhäufigkeitsfaktor H",
"Konstante K",
"Absorptionsfaktor"
],
"c": 1,
"e": "H zählt die symmetrieäquivalenten Netzebenen mit gleichem d, die im Pulver zusammenfallen."
},
{
"q": "Der Öffnungswinkel eines Debye-Scherrer-Kegels beträgt …",
"o": [
"θ",
"2θ",
"4θ",
"90°"
],
"c": 2,
"e": "Der gebeugte Strahl liegt unter 2θ zum Primärstrahl, der Kegel um die Strahlachse hat daher den Öffnungswinkel 4θ."
},
{
"q": "Was bleibt in der Bragg-Brentano-Geometrie konstant?",
"o": [
"Der Radius des Fokussierungskreises",
"Die Abstände Röhre–Probe und Probe–Detektor",
"Der Einfallswinkel",
"Die bestrahlte Fläche"
],
"c": 1,
"e": "Der Fokussierungskreis ändert seinen Radius mit 2θ; Röhren- und Detektorabstand (Goniometerradius) bleiben konstant."
},
{
"q": "Wann ist ein Sekundärmonochromator besonders vorteilhaft?",
"o": [
"Bei Proben, die Fluoreszenzstrahlung aussenden",
"Wenn maximale Intensität gebraucht wird",
"Bei Einkristallen",
"Um Kα₂ vor der Probe zu entfernen"
],
"c": 0,
"e": "Er sitzt hinter der Probe und filtert deren Fluoreszenz (z. B. Fe-Proben mit Cu-Strahlung) heraus."
},
{
"q": "Channel-Cut-Monochromator: Auflösung / Intensität?",
"o": [
"++ / ++",
"++ / – –",
"– – / ++",
"o / o"
],
"c": 1,
"e": "Mehrfachreflexion im Einkristallblock: hochmonochromatisch und parallel, aber sehr intensitätsschwach."
},
{
"q": "Welche Breite β setzt man in die Scherrer-Gleichung ein?",
"o": [
"FWHM in Grad, unkorrigiert",
"FWHM in rad nach Abzug der Gerätebreite (Si-Standard)",
"Integrale Intensität",
"Halbe 2θ-Lage"
],
"c": 1,
"e": "β muss in Bogenmaß und um die instrumentelle Verbreiterung korrigiert sein, z. B. $\\beta^2 = \\beta_{mess}^2 - \\beta_{Si}^2$."
},
{
"q": "Welcher K-Wert wird im Praktikum für Scherrer verwendet?",
"o": [
"0,5",
"0,89",
"0,94",
"1,2"
],
"c": 2,
"e": "K liegt zwischen 0,88 und 1,00; vorgegeben ist der Mittelwert 0,94."
},
{
"q": "Warum wird die Gitterkonstante bei großen 2θ genauer?",
"o": [
"Höhere Intensität",
"$\\Delta d/d = -\\cot\\theta\\,\\Delta\\theta$ wird klein",
"Weniger Untergrund",
"Kα₂ verschwindet"
],
"c": 1,
"e": "cot θ → 0 für θ → 90°; Winkelfehler wirken sich kaum aus."
},
{
"q": "Welcher Reflex identifiziert Brookit eindeutig (Cu-Kα)?",
"o": [
"≈ 25,3°",
"≈ 27,4°",
"≈ 30,8°",
"≈ 48,0°"
],
"c": 2,
"e": "Brookit (121) bei ≈ 30,8°; 25,3° überlappt mit Anatas (101), 27,4° ist Rutil (110)."
},
{
"q": "Was ist ein Problem bei Mg/Al im Spinell für XRD?",
"o": [
"Beide sind amorph",
"Fast gleiche Elektronenzahl → kaum unterschiedliche Formfaktoren",
"Zu hohe Absorption",
"Spinell ist nicht kubisch"
],
"c": 1,
"e": "Mg²⁺ und Al³⁺ sind isoelektronisch – Röntgenstrahlen „sehen“ sie fast gleich."
},
{
"q": "Welche Profilfunktion nutzt WinPLOTR bei „Fit single peak“?",
"o": [
"Gauß",
"Lorentz",
"Pseudo-Voigt",
"Polynom"
],
"c": 2,
"e": "Pseudo-Voigt = gewichtete Summe aus Gauß- und Lorentzanteil."
},
{
"q": "Wozu dient der Glasspalt bei der D5000-Justage?",
"o": [
"Monochromatisierung",
"Definiert die Probenebene für die th-Nulljustage",
"Detektorschutz",
"Fluoreszenzfilter"
],
"c": 1,
"e": "Mit dem Glasspalt im Strahl wird th von −2° bis +2° gescannt und das Peakzentrum als th = 0 festgelegt."
},
{
"q": "Wie viele Punkte sollten bei Feinscans auf einem Peak liegen?",
"o": [
"1–2",
"5–10",
"50–100",
"egal"
],
"c": 1,
"e": "Laut Durchführung 5–10 Punkte, damit Profil und FWHM sauber gefittet werden können."
},
{
"q": "Was minimiert eine Rietveldverfeinerung?",
"o": [
"$\\sum |I_{obs}|$",
"$S_y = \\sum w_n |y_{no}-y_{nc}|^2$",
"Die Zählzeit",
"Den Untergrund"
],
"c": 1,
"e": "Least-Squares-Anpassung des gesamten Profils; Güte über R-Faktoren wie $R_{Bragg}$."
}
];
const ftQuestions = [
{
"q": "Erkläre das Emissionsspektrum einer Röntgenröhre und wie man daraus monochromatische Strahlung erhält.",
"s": [
"Überlagerung aus kontinuierlicher <strong>Bremsstrahlung<\/strong> (Kante bei $\\lambda_0 = 1{,}238/U_A$ nm) und scharfen <strong>charakteristischen Linien<\/strong> (Kα₁, Kα₂, Kβ) des Anodenmaterials.",
"Lage der Linien hängt von der Ordnungszahl, Intensität/Verhältnis zur Bremsstrahlung von der Spannung ab.",
"Selektion: <strong>β-Filter<\/strong> (Absorptionskante zwischen Kα und Kβ, z. B. Ni für Cu) oder <strong>Monochromator<\/strong> (Bragg-Reflexion an Einkristall bei festem Winkel) bzw. Multilayer-/Göbelspiegel.",
"Trade-off: bessere Monochromasie ↔ Intensitätsverlust."
]
},
{
"q": "Leite die Bragg-Gleichung her und erkläre, wann Beugungsreflexe auftreten.",
"s": [
"Zwei parallele Strahlen werden an benachbarten Netzebenen im Abstand d unter dem Winkel θ reflektiert.",
"Gangunterschied: $\\Delta = 2d\\sin\\theta$.",
"Konstruktive Interferenz für $\\Delta = n\\lambda$ → $n\\lambda = 2d\\sin\\theta$.",
"Zusätzlich muss $|F(hkl)|^2 \\neq 0$ sein (keine Auslöschung) – Bragg ist notwendig, nicht hinreichend.",
"Bedingung: d und λ in gleicher Größenordnung (Å), da $\\sin\\theta \\le 1 \\Rightarrow \\lambda \\le 2d$."
]
},
{
"q": "Welche Bedeutung hat der Strukturfaktor? Leite die Auslöschungsregeln für Silicium her.",
"s": [
"$F(hkl) = \\sum_j f_j e^{2\\pi i(hx_j+ky_j+lz_j)}$ – Interferenz aller Atome der Zelle; $I \\propto |F|^2$.",
"kfz-Translationen (0,0,0), (½,½,0), (½,0,½), (0,½,½) → Faktor $4$ wenn h,k,l ungemischt, sonst 0.",
"Basis (0,0,0) + (¼,¼,¼) → Faktor $1+e^{i\\pi(h+k+l)/2}$.",
"Ergebnis: alle ungerade $|F|^2=32f^2$; alle gerade & h+k+l=4n: $64f^2$; h+k+l=4n+2: 0 (z. B. 200, 222, 600)."
]
},
{
"q": "Von welchen Faktoren hängt die integrale Intensität eines Pulverreflexes ab? Warum unterscheiden sich gemessene und berechnete Si-Intensitäten?",
"s": [
"$I = K\\,G_f\\,L\\,P\\,Ex\\,M\\,H\\,|F|^2\\,A$.",
"Berechnet wird oft nur $H\\cdot|F|^2$ (mit f aus Abb. 5).",
"Abweichungen: Lorentz-Polarisation (stark 2θ-abhängig), Debye-Waller-Faktor, Absorption, Textur, schlechte Kristallitstatistik, Kα₂-Anteil, Untergrund, Fitgrenzen, Detektortotzeit, Justagefehler.",
"Vergleich auch mit $I_{rel}$ aus der Justagetabelle diskutieren."
]
},
{
"q": "Vergleiche die Aufbauten (Filter, Primär-, Sekundärmonochromator, Transmission, Channel-Cut) bzgl. Auflösung und Intensität.",
"s": [
"<strong>Bragg-Brentano + Filter:<\/strong> Intensität +/++, Auflösung o (Kα₁/Kα₂ bleiben, Kβ-Reste).",
"<strong>Primärmonochromator:<\/strong> Auflösung +/++ (nur Kα₁), Intensität o/–; Probenfluoreszenz bleibt.",
"<strong>Sekundärmonochromator:<\/strong> Auflösung +, Intensität o; unterdrückt Fluoreszenz & Untergrund.",
"<strong>Transmission + Primärmonochromator:<\/strong> geringe Probenmenge/leichte Elemente, Auflösung +, Intensität –/o.",
"<strong>Channel-Cut:<\/strong> Auflösung ++, Intensität – –; für Hochauflösung (Präzisionsgitterkonstanten, Peakaufspaltung, Schichten).",
"Hinweis: Wertung grob/qualitativ – im Protokoll mit Strahlverlauf begründen."
]
},
{
"q": "Leite die Scherrer-Auswertung her: Vorgehen, Gültigkeit und Winkelabhängigkeit.",
"s": [
"FWHM der TiO₂-Reflexe und des Si-Standards bestimmen (Pseudo-Voigt/Kα-Dublett-Fit).",
"Gerätebreite abziehen, z. B. $\\beta = \\sqrt{\\beta_{TiO_2}^2 - \\beta_{Si}^2}$, in rad umrechnen.",
"$D = K\\lambda/(\\beta\\cos\\theta)$ mit K = 0,94, θ = halber Beugungswinkel.",
"Gültig etwa 5–100 nm, ohne Mikroverspannung/Defektverbreiterung.",
"Kleine Winkel bevorzugt: Reflexe intensiver, weniger Überlapp und kaum Kα-Aufspaltung; Verspannungsverbreiterung ∝ tanθ stört bei großen Winkeln stärker."
]
},
{
"q": "Wie führst du die qualitative Phasenanalyse der TiO₂-Proben durch?",
"s": [
"Untergrund/Kα₂ beachten, Peaklagen bestimmen, in d-Werte umrechnen.",
"Mit Powder Diffraction Files von Rutil, Anatas, Brookit vergleichen (Lage <em>und<\/em> relative Intensität).",
"Leitreflexe: Anatas (101) 25,3°, Rutil (110) 27,4°, Brookit (121) 30,8°.",
"Möglichst <strong>alle<\/strong> Reflexe erklären; übrige Peaks: Kβ, W-Linien, Probenträger, Fremdphasen.",
"Peakbreiten vergleichen → Hinweise auf Kristallitgröße."
]
},
{
"q": "Wie indiziert man ein Diffraktogramm und bei welchen Winkeln wird die Gitterkonstante präziser?",
"s": [
"$\\sin^2\\theta = \\frac{\\lambda^2}{4a^2}N$ mit $N=h^2+k^2+l^2$.",
"Verhältnisse $\\sin^2\\theta_i/\\sin^2\\theta_1$ bilden und auf ganzzahlige N-Folgen abbilden (sc, bcc, fcc, Diamant).",
"Dann $a = \\lambda\\sqrt N/(2\\sin\\theta)$ pro Reflex, Mittelung/Extrapolation (z. B. Nelson-Riley).",
"Präziser bei großen θ: $\\Delta d/d = -\\cot\\theta\\,\\Delta\\theta \\to 0$."
]
},
{
"q": "Beschreibe die Justage und Messung am Siemens D5000.",
"s": [
"Cu-Filter hinter Göbelspiegel, keine Probe, tth = th = 0°, Shutter öffnen.",
"tth −1°…+1° scannen → Peakmitte = 0; Shutter zu.",
"Glasspalt montieren, th −2°…+2° scannen → Peakmitte = 0.",
"Si-Standard, tth = 5°, Filter entfernen; Reflexe (111), (200), (620) u. a. im 2:1-Scan grob, dann fein (5–10 Punkte/Peak).",
"TiO₂: 20–60(90)° 2θ, Schritt 0,02–0,05°, ≥ 0,5 s/Punkt, ≤ 25 min Zählzeit."
]
},
{
"q": "Warum ist die Röntgenbestimmung der Besetzung im Spinell MgAl₂O₄ schwierig?",
"s": [
"Streuung an Elektronen; Formfaktor $f \\approx Z$.",
"Mg²⁺ und Al³⁺ haben beide 10 Elektronen (Z = 12 bzw. 13) → $f_{Mg} \\approx f_{Al}$.",
"Austausch auf Tetraeder-/Oktaederplätzen (Inversion) ändert $F(hkl)$ kaum.",
"Abhilfe: Neutronenbeugung (verschiedene Streulängen), anomale Dispersion/Synchrotron, NMR."
]
}
];
const formulas = [
{
"title": "Maximale Elektronenenergie",
"tex": "$$E_{kin} = eU_A = \\tfrac12 mv^2 = hf = \\frac{hc}{\\lambda}$$",
"note": "Gesamte kinetische Energie eines Elektrons nach Beschleunigung mit $U_A$."
},
{
"title": "Kurzwellige Grenze",
"tex": "$$\\lambda_0 = \\frac{1{,}238}{U_A[\\mathrm{kV}]}\\;\\mathrm{nm}$$",
"note": "Duane-Hunt-Gesetz."
},
{
"title": "Energie ↔ Wellenlänge",
"tex": "$$E[\\mathrm{keV}]\\cdot\\lambda[\\text{Å}] \\approx 12{,}4$$",
"note": "Cu-Kα₁: 8,047 keV ↔ 1,54056 Å."
},
{
"title": "Bragg-Gleichung",
"tex": "$$n\\lambda = 2d_{hkl}\\sin\\theta$$",
"note": "Gemessen wird 2θ."
},
{
"title": "Polarisationsfaktor",
"tex": "$$P = \\frac{1+\\cos^2 2\\theta}{2}$$",
"note": "Thomson-Streuung unpolarisierter Strahlung."
},
{
"title": "Strukturfaktor",
"tex": "$$F(hkl) = \\sum_{j=1}^N f_j\\,e^{2\\pi i(hx_j+ky_j+lz_j)}$$",
"note": "$I \\propto |F|^2$; $|F|^2 = 0$ → Auslöschung."
},
{
"title": "Reziprokes Gitter",
"tex": "$$\\vec a_i\\cdot\\vec b_j = \\delta_{ij},\\quad \\vec b_1 = \\frac{\\vec a_2\\times\\vec a_3}{\\vec a_1\\cdot(\\vec a_2\\times\\vec a_3)},\\quad |\\vec r^*_{hkl}| = \\frac{1}{d_{hkl}}$$",
"note": "$\\vec r^* = h\\vec b_1 + k\\vec b_2 + l\\vec b_3 \\perp (hkl)$."
},
{
"title": "Integrale Intensität",
"tex": "$$I(hkl) = K\\,G_f\\,L\\,P\\,Ex\\,M\\,H\\,|F(hkl)|^2\\,A$$",
"note": "Geometrie-, Lorentz-, Polarisations-, Extinktions-, Temperatur-, Häufigkeits-, Absorptionsfaktor."
},
{
"title": "Rietveld",
"tex": "$$S_y = \\sum_n w_n|y_{no}-y_{nc}|^2 \\to \\min,\\qquad R_{Bragg} = \\frac{\\sum|I_{obs}-I_{calc}|}{\\sum I_{obs}}$$",
"note": "Least-Squares-Fit des ganzen Profils."
},
{
"title": "Netzebenenabstand",
"tex": "$$\\text{orthorh.: } \\frac{1}{d^2} = \\frac{h^2}{a^2}+\\frac{k^2}{b^2}+\\frac{l^2}{c^2}\\qquad \\text{kubisch: } d = \\frac{a}{\\sqrt{h^2+k^2+l^2}}$$",
"note": "Tetragonal: a = b."
},
{
"title": "Quadratische Bragg-Form (kubisch)",
"tex": "$$\\sin^2\\theta = \\frac{\\lambda^2}{4a^2}(h^2+k^2+l^2)$$",
"note": "Grundlage der Indizierung."
},
{
"title": "Si-Strukturfaktor (Diamant)",
"tex": "$$|F|^2 = \\begin{cases}32f^2 & h,k,l \\text{ ungerade}\\\\ 64f^2 & \\text{gerade},\\ h+k+l=4n\\\\ 0 & \\text{sonst}\\end{cases}$$",
"note": "Relative Intensität ≈ $H\\cdot|F|^2$ (ggf. · LP)."
},
{
"title": "Scherrer-Gleichung",
"tex": "$$D = \\frac{K\\lambda}{\\beta\\cos\\theta},\\quad K = 0{,}94,\\quad \\beta^2 = \\beta_{mess}^2 - \\beta_{Si}^2$$",
"note": "β in rad (FWHM); θ = Bragg-Winkel."
},
{
"title": "Fehler der Gitterkonstante",
"tex": "$$\\frac{\\Delta d}{d} = -\\cot\\theta\\;\\Delta\\theta$$",
"note": "Je größer θ, desto genauer."
},
{
"title": "Messzeit",
"tex": "$$t = \\frac{2\\theta_{end}-2\\theta_{start}}{\\Delta 2\\theta}\\cdot t_{Schritt}$$",
"note": "Vorgabe D5000: ≤ 25 min reine Zählzeit."
}
];
const glossar = [
{
"t": "Bremsstrahlung",
"d": "Kontinuierliches Röntgenspektrum durch Abbremsen der Elektronen im Anodenmaterial."
},
{
"t": "Charakteristische Strahlung",
"d": "Scharfe, elementspezifische Linien durch Elektronenübergänge in innere Schalen (Kα, Kβ …)."
},
{
"t": "Kα-Dublett",
"d": "Kα₁ und Kα₂ (Feinstrukturaufspaltung der L-Schale), Intensität ca. 2:1, Trennung wächst mit 2θ."
},
{
"t": "Auger-Elektron",
"d": "Alternative Relaxation: Energie wird an ein äußeres Elektron übertragen statt als Photon abgestrahlt."
},
{
"t": "β-Filter",
"d": "Metallfolie mit K-Kante zwischen Kα und Kβ (Ni für Cu), unterdrückt Kβ."
},
{
"t": "Monochromator",
"d": "Einkristall (oder texturierter Polykristall), der per Bragg-Reflexion eine Wellenlänge selektiert."
},
{
"t": "Göbelspiegel",
"d": "Gebogener Multilayer-Spiegel, erzeugt parallelen, monochromatisierten Strahl (D5000)."
},
{
"t": "Soller-Blende",
"d": "Paket planparalleler Bleche, begrenzt die axiale Divergenz."
},
{
"t": "Szintillationszähler",
"d": "Szintillator + Photomultiplier; schnell, effizient, Energie über Pulshöhe diskriminierbar."
},
{
"t": "Thomson-Streuung",
"d": "Elastische Streuung elektromagnetischer Strahlung an freien Elektronen."
},
{
"t": "Atomformfaktor $f$",
"d": "Fourier-Transformierte der atomaren Elektronendichte; f(0) = Z."
},
{
"t": "Strukturfaktor $F(hkl)$",
"d": "Summe der Streubeiträge aller Atome der Elementarzelle inkl. Phase."
},
{
"t": "Auslöschung",
"d": "Reflex ohne Intensität trotz erfüllter Bragg-Bedingung, weil $|F|^2 = 0$."
},
{
"t": "Reziprokes Gitter",
"d": "Gitter der Vektoren $\\vec b_j$ mit $\\vec a_i\\cdot\\vec b_j = \\delta_{ij}$; Punkte ↔ Netzebenenscharen."
},
{
"t": "Ewaldkugel",
"d": "Kugel mit Radius 1/λ; Reflex, wenn ein reziproker Gitterpunkt auf ihr liegt."
},
{
"t": "Lorentz-Faktor",
"d": "Korrektur der Verweildauer reziproker Gitterpunkte in Reflexionsstellung."
},
{
"t": "Debye-Waller-/Temperaturfaktor",
"d": "Dämpfung der Intensität durch thermische Atomschwingungen, stärker bei hohen 2θ."
},
{
"t": "Flächenhäufigkeit $H$",
"d": "Zahl symmetrieäquivalenter Netzebenen mit gleichem d."
},
{
"t": "Bragg-Brentano",
"d": "Parafokussierende θ/2θ-Reflexionsgeometrie mit variablem Fokussierungskreis."
},
{
"t": "Seemann-Bohlin",
"d": "Fokussierende Geometrie mit festem Fokussierungskreis und gekrümmtem Monochromator."
},
{
"t": "Debye-Scherrer-Kamera",
"d": "Nicht fokussierend: Kapillarprobe in Zylinder mit Film."
},
{
"t": "Channel-Cut",
"d": "Monochromator aus einem Einkristallblock mit zwei parallelen Reflexionsflächen."
},
{
"t": "Pseudo-Voigt",
"d": "Profilfunktion aus Gauß- und Lorentz-Anteil zum Fitten von Reflexen."
},
{
"t": "FWHM",
"d": "Full Width at Half Maximum – Halbwertsbreite eines Reflexes."
},
{
"t": "Scherrer-Gleichung",
"d": "Zusammenhang zwischen Reflexverbreiterung und Größe kohärent streuender Bereiche."
},
{
"t": "Rietveldverfeinerung",
"d": "Least-Squares-Anpassung des gesamten Diffraktogramms an ein Strukturmodell."
},
{
"t": "PDF (Powder Diffraction File)",
"d": "Referenzdatei mit d-Werten und Intensitäten einer Phase (ICDD)."
},
{
"t": "Rutil / Anatas / Brookit",
"d": "TiO₂-Polymorphe: tetragonal (stabil) / tetragonal (metastabil) / orthorhombisch."
},
{
"t": "Spinell",
"d": "AB₂O₄-Struktur (z. B. MgAl₂O₄), Kationen auf Tetraeder- und Oktaederplätzen."
}
];
