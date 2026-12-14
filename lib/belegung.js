// Feste Kursbelegung je Zugang (Name aus ACCESS_KEYS, Groß-/Kleinschreibung egal).
// null = alles sichtbar und Kurse selbst per Schalter wählbar (Eddi).
// Steuert, was auf der Seite erscheint, welche Mitteilungen ankommen und was das Kalender-Abo enthält.
const PFLICHT = ['MW3', 'M3', 'Me', 'Gp', 'TM'];

export const BELEGUNG = {
  eddi: null,
  clara: [...PFLICHT],
  greta: [...PFLICHT],
  'paul s.': [...PFLICHT],
  'paul h.': [...PFLICHT, 'Bio'],
  noah: [...PFLICHT, '3D', 'Sw'],
  finn: [...PFLICHT, '3D'],
  milan: [...PFLICHT],
  nora: [...PFLICHT, 'MW5'],
  ida: [...PFLICHT, '3D'],
  ben: [...PFLICHT],
  leo: [...PFLICHT],
  karl: [...PFLICHT],
  oskar: [...PFLICHT],
  anton: [...PFLICHT],
  elias: [...PFLICHT],
  elyas: [...PFLICHT], // gleiche Person, falls in ACCESS_KEYS noch „Elyas“ steht
  jan: [...PFLICHT],
  // Mia: statt GP II das FP II (dafür gibt es noch keine Daten), zusätzlich MaWi VI
  mia: [...PFLICHT.filter((k) => k !== 'Gp'), 'M6'],
};

// Gruppe im Grundpraktikum II (Gruppenliste vom 30.10.2026): Gruppen 1–7 dienstags, 11–17 und W1 mittwochs
export const GP2_GRUPPE = {
  eddi: '3', 'paul s.': '2', noah: '5', milan: '5', finn: '5',
  clara: '14', 'paul h.': '14', ida: '14', greta: '11', ben: '11', nora: '11',
  anton: '4', elias: '4', elyas: '4', jan: '4', leo: '12', oskar: '12', karl: '12',
};

// Kurse, die nur einzelne Personen haben – alle anderen (auch Eddi mit Schaltern) sehen sie nie
export const NUR_FUER = { Bio: ['paul h.'], Sw: ['noah'], TD: ['eddi'], M2: ['eddi'], BM: ['eddi'] };

const schluessel = (name) => String(name || '').trim().toLowerCase();
// undefined (unbekannter Zugang) wird wie null behandelt: alles sichtbar
export const kurseFuer = (name) => BELEGUNG[schluessel(name)] ?? null;
export const gp2GruppeFuer = (name) => GP2_GRUPPE[schluessel(name)] ?? null;
// Kurse, die für diesen Zugang komplett verborgen sind (auch in Cloud und Einstellungen)
export const verborgenFuer = (name) => Object.entries(NUR_FUER).filter(([, wer]) => !wer.includes(schluessel(name))).map(([k]) => k);

// Ordnername (Cloud, MaWi Cloud, Hausaufgaben) → Kurskürzel. Muss zu public/data/kurse.json passen (Test prüft das).
// Unbekannte Ordner gehören zu keinem Kurs und sind für alle sichtbar.
export const KURS_ORDNER = {
  'Materialwissenschaft III': 'MW3',
  'Mathematik III': 'M3',
  'Technische Mechanik': 'TM',
  'Methoden der Materialwissenschaft': 'Me',
  'Grundpraktikum II': 'Gp',
  'MaWi Grundpraktikum II': 'Gp',
  'Einführung 3D-Druck und Additive Fertigung': '3D',
  'Materialwissenschaft VI': 'M6',
  'Physikalische Chemie II': 'PC',
  'Materialwissenschaft V': 'MW5',
  'Biologie': 'Bio',
  'Technische Thermodynamik I': 'TD',
  'Mathematik II': 'M2',
  'Einführung in die Biomechanik': 'BM',
};
export const kursVonOrdner = (ordner) => KURS_ORDNER[ordner] ?? null;

// Darf dieser Zugang Inhalte des Kurses sehen? (ohne Kurs: ja)
export function darfKurs(name, kurs) {
  if (!kurs) return true;
  if (verborgenFuer(name).includes(kurs)) return false;
  const liste = kurseFuer(name);
  return !liste || liste.includes(kurs);
}

// Datenlisten je Zugang filtern, bevor sie an den Browser gehen
export function filtereDaten(art, daten, name) {
  const darf = (kurs) => darfKurs(name, kurs);
  const nachOrdner = (liste = []) => liste.filter((k) => darf(kursVonOrdner(k.name)));
  switch (art) {
    case 'cloud': return { ...daten, kurse: nachOrdner(daten.kurse), archiv: nachOrdner(daten.archiv) };
    case 'hausaufgaben': return { ...daten, aufgaben: (daten.aufgaben || []).filter((a) => darf(a.kurs)) };
    case 'nachrichten': return { ...daten, nachrichten: (daten.nachrichten || []).filter((n) => darf(n.kurs)) };
    case 'termine': return { ...daten, vorlesungen: (daten.vorlesungen || []).filter((v) => darf(v.kurs)), klausuren: (daten.klausuren || []).filter((k) => darf(k.kurs)) };
    default: return daten;
  }
}

// Simulationen (public/sims/<slug>.html) → Kurs; muss zu public/data/sims.json passen (Test prüft das)
export const SIM_KURS = {
  'balken-studio': 'TM', 'kraefte-gleichgewicht': 'TM', 'querschnitt-baukasten': 'TM',
  'dgl-labor': 'M3', 'schwinger': 'M3', 'phasenportrait': 'M3', 'statistik-labor': 'M3',
  'elektronen-in-der-probe': 'Me', 'spektren-labor': 'Me', 'auger-labor': 'Me', 'ionenstrahl-labor': 'Me',
  'diffusions-labor': 'MW5', 'inhomogene-medien': 'MW5', 'gefuege-evolution': 'MW5',
  'kristall-viewer': 'MW3', 'mechanik-labor': 'MW3', 'versetzungs-labor': 'MW3', 'einkristall-plastizitaet': 'MW3',
  'festigkeits-baukasten': 'MW3', 'mohrscher-spannungskreis': 'MW3', 'kroeger-vink-labor': 'MW3',
};
