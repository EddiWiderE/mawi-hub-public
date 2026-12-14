// Werkstoff-Karussell im Hero: sieben detailliert modellierte 3D-Objekte auf einem waagerechten Ring.
// Sichtbar ist nur ein 60°-Bogen als Schiene vor dem vorderen Objekt. Ziehen dreht das vordere Objekt,
// Pfeile/Chips/Automatik drehen den Ring weiter. Alle Farben hier sind fest – unabhängig vom Seitenthema.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { istAdvent, BAUM_INFO, baumBauen, baumSteuern } from './baum.js';

const GRUND = [
  {
    id: 'turbofan', name: 'Turbofan-Triebwerk', kurz: 'Turbofan', farbe: '#7dd3fc',
    untertitel: 'Schaufeln am Limit des Machbaren',
    fakten: [
      'Turbinenschaufeln als Nickel-Einkristall – keine Korngrenzen, die bei Hitze kriechen',
      'Gastemperatur über dem Schmelzpunkt der Legierung: Filmkühlung + keramische Wärmedämmschicht (YSZ)',
      'Fanschaufeln aus hohlem Titan oder CFK, verdreht und gesichelt für hohe Wirkungsgrade',
    ],
  },
  {
    id: 'halbleiter', name: 'Halbleiter', kurz: 'Halbleiter', farbe: '#a78bfa',
    untertitel: 'Silizium-Einkristall bis auf wenige Nanometer strukturiert',
    fakten: [
      'Wafer aus Czochralski-Einkristall, Reinheit bis 99,9999999 % („9N“)',
      'Die Regenbogenfarben entstehen durch Beugung an den periodischen Strukturen',
      'Dotierung mit Bor oder Phosphor steuert die Leitfähigkeit gezielt',
    ],
  },
  {
    id: 'supraleiter', name: 'Supraleiter + LN₂', kurz: 'Supraleiter', farbe: '#67e8f9',
    untertitel: 'Schweben durch Flux-Pinning',
    fakten: [
      'YBCO (YBa₂Cu₃O₇) wird unterhalb von ≈ 92 K supraleitend',
      'Flüssiger Stickstoff siedet bei 77 K – günstige Kühlung genügt',
      'Verankerte Flussschläuche halten den Magneten stabil in der Schwebe',
    ],
  },
  {
    id: 'hitzekacheln', name: 'Hitzeschutzkacheln', kurz: 'Heat Tiles', farbe: '#fb923c',
    untertitel: 'Space-Shuttle-Wiedereintritt',
    fakten: [
      'LI-900-Kacheln: Silica-Fasern, rund 94 % Luft, nur 0,144 g/cm³',
      'Schwarze Borsilikat-Glasur strahlt Wärme ab – bis ≈ 1260 °C',
      'Nase und Flügelvorderkanten aus kohlenstofffaserverstärktem Kohlenstoff (RCC) bis ≈ 1650 °C',
    ],
  },
  {
    id: 'laser', name: 'Lasersintern', kurz: 'Laser-AM', farbe: '#4ade80',
    untertitel: 'Additive Fertigung Schicht für Schicht',
    fakten: [
      'Ein Laser schmilzt Metallpulver in Schichten von etwa 20–60 µm',
      'Mehrere Laser parallel und höhere Leistung verkürzen die Bauzeit deutlich',
      'Gitterstrukturen sparen Masse, die sich konventionell nicht fertigen ließen',
    ],
  },
  {
    id: 'komposit', name: 'Faserverbunde', kurz: 'CFK / GFK', farbe: '#2dd4bf',
    untertitel: 'Carbon und Glasfaser im Lagenaufbau',
    fakten: [
      'Fasern tragen die Last, die Epoxid-Matrix verteilt sie',
      'Lagen in 0°, ±45° und 90° bestimmen Steifigkeit und Festigkeit je Richtung',
      'GFK ist günstiger und elektrisch isolierend, CFK steifer und leichter',
    ],
  },
  {
    id: 'titan', name: 'Titan & Superstähle', kurz: 'Ti / Stahl', farbe: '#f472b6',
    untertitel: 'Hohe Festigkeit pro Masse',
    fakten: [
      'Ti-6Al-4V: Dichte 4,43 g/cm³ bei sehr hoher spezifischer Festigkeit',
      'Anodisieren erzeugt Interferenzfarben – die Farbe hängt von der Oxiddicke ab',
      'Maraging-Stähle erreichen Zugfestigkeiten über 2000 MPa',
    ],
  },
];
// In der Adventszeit steht der Weihnachtsbaum vorne im Rad
export const WERKSTOFFE = istAdvent() ? [BAUM_INFO, ...GRUND] : GRUND;

const RING = 5.2; // Radius des unsichtbaren, waagerechten Rings
const SCHRITT = (Math.PI * 2) / WERKSTOFFE.length;
const BOGEN = Math.PI / 3; // sichtbare Schiene: 60°
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- Werkzeuge ----------
// MeshStandard reicht für Metall (Physical nur, wo Klarlack/Irisieren gebraucht wird) und ist deutlich billiger.
const metall = (color, roughness = 0.3, extra = {}) => new THREE.MeshStandardMaterial({ color, metalness: 1, roughness, roughnessMap: schliff(), ...extra });

// Geschliffene Oberfläche als Rauheitskarte: feine Riefen + leichte Flecken → Glanzlichter wirken echt statt „CGI-glatt“
let schliffTex;
function schliff() {
  if (!schliffTex) {
    schliffTex = leinwand(256, 256, (c, w, h) => {
      c.fillStyle = 'rgb(200,200,200)';
      c.fillRect(0, 0, w, h);
      for (let k = 0; k < 900; k++) {
        const v = 150 + Math.random() * 105;
        c.strokeStyle = `rgba(${v},${v},${v},${0.25 + Math.random() * 0.4})`;
        c.lineWidth = Math.random() < 0.9 ? 0.6 : 1.4;
        const y = Math.random() * h;
        const x = Math.random() * w;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + Math.random() * 120, y + (Math.random() - 0.5) * 2); c.stroke();
      }
      for (let k = 0; k < 40; k++) {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
        const v = 120 + Math.random() * 135;
        g.addColorStop(0, `rgba(${v},${v},${v},.25)`);
        g.addColorStop(1, `rgba(${v},${v},${v},0)`);
        c.save(); c.translate(Math.random() * w, Math.random() * h); c.scale(10 + Math.random() * 30, 10 + Math.random() * 30);
        c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
      }
    }, [2, 2]);
    schliffTex.colorSpace = THREE.NoColorSpace;
  }
  return schliffTex;
}

// Mehrere Geometrien zu einer zusammenfügen (ein Draw-Call statt vieler)
function verschmelzen(geos) {
  const teile = geos.map((g) => (g.index ? g.toNonIndexed() : g));
  const namen = ['position', 'normal', 'uv'].filter((n) => teile.every((g) => g.attributes[n]));
  const out = new THREE.BufferGeometry();
  for (const n of namen) {
    const groesse = teile[0].attributes[n].itemSize;
    const arr = new Float32Array(teile.reduce((a, g) => a + g.attributes[n].count * groesse, 0));
    let o = 0;
    for (const g of teile) { arr.set(g.attributes[n].array, o); o += g.attributes[n].array.length; }
    out.setAttribute(n, new THREE.BufferAttribute(arr, groesse));
  }
  geos.forEach((g) => g.dispose());
  return out;
}

// Geometrie mit Lage/Drehung/Skalierung „einbacken“
function gebacken(geo, pos, quat, skala = V(1, 1, 1)) {
  return geo.applyMatrix4(new THREE.Matrix4().compose(pos, quat || new THREE.Quaternion(), skala));
}

function leinwand(w, h, malen, wiederholen) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (wiederholen) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...wiederholen);
  }
  return t;
}

let weicherPunkt;
function punktTextur() {
  if (!weicherPunkt) {
    weicherPunkt = leinwand(64, 64, (c) => {
      const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.35, 'rgba(255,255,255,.55)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 64, 64);
    });
  }
  return weicherPunkt;
}

function partikel(anzahl, farbe, groesse, deckkraft = 0.9) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(anzahl * 3), 3));
  const mat = new THREE.PointsMaterial({ color: farbe, size: groesse, map: punktTextur(), transparent: true, opacity: deckkraft, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const p = new THREE.Points(g, mat);
  p.userData.leben = Array.from({ length: anzahl }, () => ({ t: Math.random(), v: V(), o: V() }));
  p.frustumCulled = false;
  return p;
}

// Stab zwischen zwei Punkten
function stab(geo, mat, a, b) {
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.scale.y = a.distanceTo(b);
  m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  return m;
}

// NACA-Profil (Wölbung m, Wölbungsrücklage p, Dicke t) – Oberseite und Unterseite
function profil(m, p, t, n) {
  const oben = [];
  const unten = [];
  for (let i = 0; i <= n; i++) {
    const x = (1 - Math.cos((i / n) * Math.PI)) / 2;
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4);
    const yc = x < p ? (m / (p * p)) * (2 * p * x - x * x) : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x);
    oben.push([x, yc + yt]);
    unten.push([x, yc - yt]);
  }
  return [...oben, ...unten.reverse().slice(1, -1)];
}

// Schaufel mit echtem Profil: verwunden, verjüngt, gepfeilt – Fuß im Ursprung, Spannweite entlang +Y.
// Verwindung = Winkel der Sehne gegen die Umfangsrichtung (X), gemessen um die Y-Achse.
function schaufel({ spanne, sehneFuss, sehneSpitze, dicke = 0.08, woelbung = 0.05, winkelFuss, winkelSpitze, pfeil = 0, abschnitte = 18, punkte = 14 }) {
  const prof = profil(woelbung, 0.4, dicke, punkte);
  const k = prof.length;
  const pos = [];
  for (let j = 0; j <= abschnitte; j++) {
    const s = j / abschnitte;
    const c = sehneFuss + (sehneSpitze - sehneFuss) * s;
    const w = winkelFuss + (winkelSpitze - winkelFuss) * s;
    const versatz = pfeil * s * s;
    for (const [x, y] of prof) {
      const px = (x - 0.35) * c + versatz;
      const pz = y * c;
      pos.push(px * Math.cos(w) - pz * Math.sin(w), s * spanne, px * Math.sin(w) + pz * Math.cos(w));
    }
  }
  const idx = [];
  for (let j = 0; j < abschnitte; j++)
    for (let i = 0; i < k; i++) {
      const a = j * k + i;
      const b = j * k + ((i + 1) % k);
      idx.push(a, a + k, b, b, a + k, b + k);
    }
  // Deckel an der Spitze
  const spitze = abschnitte * k;
  for (let i = 1; i < k - 1; i++) idx.push(spitze, spitze + i, spitze + i + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

// Rotationskörper als Geometrie (schon um X gedreht), zum Verschmelzen
function drehGeo(punkte, segmente = 96, start = 0, laenge = Math.PI * 2) {
  return new THREE.LatheGeometry(punkte.map(([r, z]) => new THREE.Vector2(r, z)), segmente, start, laenge).rotateX(Math.PI / 2);
}

// Schaufelkranz als eine einzige Geometrie (alle Schaufeln eingebacken) – ein Draw-Call pro Kranz-Gruppe
function kranzGeo(geo, anzahl, nabe, z) {
  const q = new THREE.Quaternion();
  const teile = [];
  for (let k = 0; k < anzahl; k++) {
    const w = (k / anzahl) * Math.PI * 2;
    q.setFromAxisAngle(V(0, 0, 1), w);
    teile.push(gebacken(geo.clone(), V(-Math.sin(w) * nabe, Math.cos(w) * nabe, z), q));
  }
  geo.dispose();
  return verschmelzen(teile);
}

// ---------- 1. Turbofan (Schnittmodell: lackierte Gondel, Titan-Fan, Verdichter, Brennkammer, Turbine) ----------
function turbofan() {
  const g = new THREE.Group();
  const lack = new THREE.MeshPhysicalMaterial({ color: 0xeeeeea, roughness: 0.32, metalness: 0, clearcoat: 0.7, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const liner = new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.75, metalness: 0.2, side: THREE.DoubleSide });
  const titanMat = metall(0x9ea6b0, 0.3);
  const verdichterMat = metall(0xc3c8cf, 0.34);
  const statorMat = metall(0x6f757e, 0.45);
  const nickel = new THREE.MeshStandardMaterial({ color: 0xb48c5c, metalness: 1, roughness: 0.42, roughnessMap: schliff(), emissive: 0xff5a14, emissiveIntensity: 0.18 });
  const nickelKalt = metall(0x8e8a84, 0.4);
  const chrom = metall(0xd9dee5, 0.16);
  const glut = new THREE.MeshStandardMaterial({ color: 0x2a1408, emissive: 0xff6a1a, emissiveIntensity: 1.1, side: THREE.DoubleSide });

  // Fan: 18 breite, verwundene, gesichelte Titanschaufeln (eine Geometrie)
  const fan = new THREE.Mesh(kranzGeo(schaufel({ spanne: 1.05, sehneFuss: 0.32, sehneSpitze: 0.5, dicke: 0.06, woelbung: 0.07, winkelFuss: 1.1, winkelSpitze: 0.3, pfeil: 0.22, abschnitte: 14, punkte: 10 }), 18, 0.3, 0), titanMat);
  fan.position.z = 1.1;
  // Spinner: schwarz glänzend mit weißer Spirale (wie an echten Triebwerken)
  const spirale = leinwand(256, 256, (c, w, h) => {
    c.fillStyle = '#0e0f12';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#f2f2ee';
    c.lineWidth = 9;
    c.beginPath();
    for (let y = 0; y <= h; y += 4) { const x = ((y / h) ** 1.4) * w * 0.9; y ? c.lineTo(x, h - y) : c.moveTo(x, h - y); }
    c.stroke();
  });
  const spinner = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.78], [0.06, 0.66], [0.16, 0.46], [0.26, 0.22], [0.31, 0]].map(([r, z]) => new THREE.Vector2(r, z)), 48),
    new THREE.MeshStandardMaterial({ map: spirale, roughness: 0.18, metalness: 0.1 }));
  spinner.rotation.x = Math.PI / 2;
  spinner.position.z = 1.0;

  const kern = new THREE.Group();
  // Booster + HD-Verdichter: Rotoren drehen, Statoren stehen – je eine Geometrie
  const rotorTeile = [], statorTeile = [], scheiben = [];
  for (let s = 0; s < 7; s++) {
    const r = 0.6 - s * 0.04;
    const z = 0.55 - s * 0.16;
    rotorTeile.push(kranzGeo(schaufel({ spanne: r - 0.26, sehneFuss: 0.09, sehneSpitze: 0.075, dicke: 0.06, woelbung: 0.05, winkelFuss: 0.95, winkelSpitze: 0.55, abschnitte: 3, punkte: 5 }), 32 + s * 3, 0.26, z));
    statorTeile.push(kranzGeo(schaufel({ spanne: r - 0.26, sehneFuss: 0.065, sehneSpitze: 0.065, dicke: 0.06, woelbung: 0.04, winkelFuss: 1.35, winkelSpitze: 1.35, abschnitte: 2, punkte: 5 }), 42 + s * 3, 0.26, z - 0.075));
    scheiben.push(new THREE.CylinderGeometry(0.27, 0.27, 0.05, 40).rotateX(Math.PI / 2).translate(0, 0, z));
  }
  const rotoren = new THREE.Mesh(verschmelzen(rotorTeile), verdichterMat);
  const statoren = new THREE.Mesh(verschmelzen(statorTeile), statorMat);
  kern.add(rotoren, statoren, new THREE.Mesh(verschmelzen(scheiben), chrom));
  // Brennkammer mit 20 Einspritzdüsen (instanziert)
  const brennkammer = new THREE.Mesh(drehGeo([[0.3, -0.62], [0.44, -0.6], [0.5, -0.74], [0.47, -0.98], [0.3, -1.0]], 64), glut);
  const duesen = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.02, 0.02, 0.14, 8).rotateX(Math.PI / 2), chrom, 20);
  for (let i = 0; i < 20; i++) {
    const w = (i / 20) * Math.PI * 2;
    duesen.setMatrixAt(i, new THREE.Matrix4().makeTranslation(Math.cos(w) * 0.42, Math.sin(w) * 0.42, -0.6));
  }
  kern.add(duesen);
  // Turbine: 2 HD-Stufen (glühend angelaufen), 4 ND-Stufen
  const turbStufe = (s) => {
    const r = 0.42 + s * 0.06;
    return kranzGeo(schaufel({ spanne: r - 0.26, sehneFuss: 0.1, sehneSpitze: 0.085, dicke: 0.13, woelbung: 0.1, winkelFuss: -0.75, winkelSpitze: -0.5, abschnitte: 3, punkte: 5 }), 46 + s * 4, 0.26, -1.12 - s * 0.15);
  };
  const hd = new THREE.Mesh(verschmelzen([0, 1].map(turbStufe)), nickel);
  const nd = new THREE.Mesh(verschmelzen([2, 3, 4, 5].map(turbStufe)), nickelKalt);
  kern.add(hd, nd);
  const welle = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 2.9, 32), chrom);
  welle.rotation.x = Math.PI / 2;
  welle.position.z = -0.35;

  // Gehäuse längs aufgeschnitten: außen weißer Lack, innen dunkler Akustik-Liner
  const offen = Math.PI * 0.75;
  const start = Math.PI / 2 + offen / 2;
  const laenge = Math.PI * 2 - offen;
  const fanAussen = [[1.26, 1.55], [1.3, 1.5], [1.3, 0.55], [1.22, 0.45]];
  const kernAussen = [[0.66, 0.62], [0.68, 0.0], [0.6, -0.55], [0.6, -1.05], [0.8, -1.95], [0.84, -2.05]];
  const innen = (pk, d) => pk.map(([r, z]) => [r - d, z]);
  const huelle = new THREE.Mesh(verschmelzen([drehGeo(fanAussen, 96, start, laenge), drehGeo(kernAussen, 96, start, laenge)]), lack);
  const futter = new THREE.Mesh(verschmelzen([drehGeo(innen(fanAussen, 0.03), 96, start, laenge), drehGeo(innen(kernAussen, 0.025), 96, start, laenge)]), liner);
  // Flansche (eine Geometrie) + alle Schrauben in einem Instanz-Mesh
  const flanschPos = [[1.3, 1.52, 1.4], [1.3, 0.55, 1.4], [0.68, 0.62, 0.78], [0.62, -0.55, 0.72], [0.84, -2.05, 0.98]];
  const flansche = new THREE.Mesh(verschmelzen(flanschPos.map(([ri, z, ra]) => drehGeo([[ri - 0.03, z + 0.025], [ra, z + 0.025], [ra, z - 0.025], [ri - 0.03, z - 0.025]], 96, start, laenge))), lack);
  const lagen = [];
  const q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2);
  for (const [ri, z, ra] of flanschPos) {
    const n = Math.round(ra * 30);
    const rr = (ri + ra) / 2;
    for (let i = 0; i < n; i++) {
      const phi = start + (i / n) * laenge;
      lagen.push(new THREE.Matrix4().compose(V(rr * Math.sin(phi), -rr * Math.cos(phi), z + 0.03), q, V(1, 1, 1)));
    }
  }
  const schrauben = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 6), metall(0x9aa1aa, 0.3), lagen.length);
  lagen.forEach((m, i) => schrauben.setMatrixAt(i, m));
  // Mischer-Düse (gezackter Ring) und Schubkonus
  const zacken = new THREE.Shape();
  for (let i = 0; i <= 24; i++) {
    const w = (i / 24) * Math.PI * 2;
    const r = i % 2 ? 0.92 : 1.0;
    i ? zacken.lineTo(Math.cos(w) * r, Math.sin(w) * r) : zacken.moveTo(Math.cos(w) * r, Math.sin(w) * r);
  }
  zacken.holes.push(new THREE.Path().absarc(0, 0, 0.78, 0, Math.PI * 2, true));
  const mischer = new THREE.Mesh(new THREE.ExtrudeGeometry(zacken, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1, curveSegments: 24 }), nickelKalt);
  mischer.scale.setScalar(0.9);
  mischer.position.z = -2.12;
  const konus = new THREE.Mesh(drehGeo([[0.26, -1.9], [0.2, -2.15], [0.08, -2.4], [0, -2.46]], 40), nickelKalt);

  g.add(fan, spinner, kern, brennkammer, welle, huelle, futter, flansche, schrauben, mischer, konus);
  g.rotation.set(0.42, -1.05, 0.08);
  g.userData.tick = (t, dt) => {
    fan.rotation.z += dt * 1.4;
    spinner.rotation.y += dt * 1.4;
    rotoren.rotation.z += dt * 3.2;
    hd.rotation.z += dt * 3.2;
    nd.rotation.z += dt * 1.4;
    glut.emissiveIntensity = 1.0 + Math.sin(t * 11) * 0.18 + Math.sin(t * 17) * 0.08;
  };
  return g;
}

// ---------- 2. Halbleiter: polierter 300-mm-Wafer mit Kerbe und Chips + offenes QFP-Gehäuse mit Bonddrähten ----------
function halbleiter() {
  const g = new THREE.Group();
  const R = 1.3;
  // Chip-Layout als Textur: Speicherblöcke, Logik, Padring – auf jedem Die gleich
  const layout = leinwand(256, 256, (c, w) => {
    c.fillStyle = '#2b3146';
    c.fillRect(0, 0, w, w);
    const block = (x, y, bw, bh, farbe, raster) => {
      c.fillStyle = farbe;
      c.fillRect(x, y, bw, bh);
      if (raster) {
        c.fillStyle = 'rgba(255,255,255,.08)';
        for (let i = x; i < x + bw; i += raster) c.fillRect(i, y, 1, bh);
        for (let j = y; j < y + bh; j += raster) c.fillRect(x, j, bw, 1);
      }
    };
    block(22, 22, 100, 100, '#4a5272', 4);
    block(134, 22, 100, 100, '#4a5272', 4);
    block(22, 134, 212, 54, '#3a4566', 3);
    block(22, 198, 140, 36, '#5b4f6d', 6);
    block(172, 198, 62, 36, '#6b7397', 0);
    c.fillStyle = 'rgba(210,175,90,.9)';
    for (let i = 14; i < w - 10; i += 12) { c.fillRect(i, 6, 7, 7); c.fillRect(i, w - 13, 7, 7); c.fillRect(6, i, 7, 7); c.fillRect(w - 13, i, 7, 7); }
    c.strokeStyle = 'rgba(255,255,255,.12)';
    c.strokeRect(2, 2, w - 4, w - 4);
  });
  // Waferscheibe mit Kerbe (Orientierungsmarke) und abgerundeter Kante
  const umriss = new THREE.Shape();
  umriss.absarc(0, 0, R, -Math.PI / 2 + 0.03, Math.PI * 1.5 - 0.03, false);
  umriss.lineTo(0, -R + 0.05);
  umriss.closePath();
  const scheibeGeo = new THREE.ExtrudeGeometry(umriss, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 96 });
  scheibeGeo.rotateX(-Math.PI / 2);
  const silizium = new THREE.MeshPhysicalMaterial({ color: 0x8f96a6, metalness: 1, roughness: 0.06, iridescence: 0.35, iridescenceIOR: 1.45, iridescenceThicknessRange: [300, 700] });
  const scheibe = new THREE.Mesh(scheibeGeo, silizium);
  // Dies als Instanzen – Beugungsfarben kommen nur aus dem Irisieren (blickwinkelabhängig wie echt)
  const n = 20;
  const s = (2 * R) / n;
  const pos = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const x = -R + (i + 0.5) * s;
      const z = -R + (j + 0.5) * s;
      if (Math.hypot(Math.abs(x) + s / 2, Math.abs(z) + s / 2) < R - 0.04) pos.push([x, z]);
    }
  const dies = new THREE.InstancedMesh(new THREE.BoxGeometry(s * 0.93, 0.006, s * 0.93),
    new THREE.MeshPhysicalMaterial({ map: layout, metalness: 0.75, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [250, 950] }), pos.length);
  pos.forEach(([x, z], k) => dies.setMatrixAt(k, new THREE.Matrix4().makeTranslation(x, 0.027, z)));
  const wafer = new THREE.Group();
  wafer.add(scheibe, dies);
  wafer.rotation.x = 0.55;

  // QFP-Gehäuse: Epoxid-Körper, vergoldete Kavität, Die, 40 Beinchen, 40 Bonddrähte (je ein Mesh)
  const chip = new THREE.Group();
  const epoxid = leinwand(128, 128, (c, w) => {
    const d = c.createImageData(w, w);
    for (let i = 0; i < d.data.length; i += 4) { const v = 20 + Math.random() * 14; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v + 3; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
  });
  const koerper = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.09, 0.8), new THREE.MeshStandardMaterial({ map: epoxid, roughness: 0.7 }));
  const gold = metall(0xe6bd54, 0.2);
  const kavitaet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.02, 0.46), gold);
  kavitaet.position.y = 0.05;
  const die = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.28), [0, 0, 1, 0, 0, 0].map((k) => (k ? new THREE.MeshPhysicalMaterial({ map: layout, metalness: 0.8, roughness: 0.12, iridescence: 1, iridescenceIOR: 1.6 }) : new THREE.MeshStandardMaterial({ color: 0x555b66, roughness: 0.4 }))));
  die.position.y = 0.07;
  const zinn = metall(0xc8ccd2, 0.28);
  const beine = [], draehte = [];
  for (let seite = 0; seite < 4; seite++) {
    const a = (seite * Math.PI) / 2;
    for (let k = 0; k < 10; k++) {
      const o = -0.3 + k * 0.0667;
      // Gull-Wing-Bein: waagerecht raus, runter, Fuß
      for (const [lx, ly, bx, by] of [[0.42, -0.02, 0.05, 0.012], [0.455, -0.045, 0.012, 0.05], [0.48, -0.068, 0.05, 0.012]])
        beine.push(gebacken(new THREE.BoxGeometry(bx, by, 0.022), V(Math.cos(a) * lx - Math.sin(a) * o, ly, Math.sin(a) * lx + Math.cos(a) * o), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -a)));
      const von = V(Math.cos(a) * 0.12 - Math.sin(a) * o * 0.4, 0.085, Math.sin(a) * 0.12 + Math.cos(a) * o * 0.4);
      const bis = V(Math.cos(a) * 0.3 - Math.sin(a) * o * 0.85, 0.062, Math.sin(a) * 0.3 + Math.cos(a) * o * 0.85);
      const mitte = von.clone().lerp(bis, 0.3).add(V(0, 0.075, 0));
      draehte.push(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(von, mitte, bis), 10, 0.0035, 4));
    }
  }
  chip.add(koerper, kavitaet, die, new THREE.Mesh(verschmelzen(beine), zinn), new THREE.Mesh(verschmelzen(draehte), gold));
  chip.position.set(0.55, 0.85, 0.35);
  chip.rotation.set(0.6, 0.5, -0.1);
  g.add(wafer, chip);
  g.userData.tick = (t) => {
    chip.position.y = 0.85 + Math.sin(t * 1.4) * 0.05;
    chip.rotation.y = 0.5 + Math.sin(t * 0.5) * 0.35;
    wafer.rotation.y = t * 0.12;
  };
  return g;
}

// ---------- 3. Supraleiter: Meißner-Versuch – YBCO-Tablette in flüssigem Stickstoff, darüber schwebt ein Magnet ----------
function supraleiter() {
  const g = new THREE.Group();
  // Edelstahl-Schale (Dewar) mit Reif am Rand
  const stahl = metall(0xb7bcc3, 0.32);
  const schale = new THREE.Mesh(new THREE.LatheGeometry([
    [0, -0.42], [1.3, -0.42], [1.42, -0.36], [1.48, -0.2], [1.5, 0.18], [1.46, 0.22], [1.4, 0.2], [1.36, -0.24], [1.26, -0.3], [0, -0.3],
  ].map(([r, y]) => new THREE.Vector2(r, y)), 72), stahl);
  const reifTex = leinwand(256, 64, (c, w, h) => {
    c.fillStyle = '#cfd8de';
    c.fillRect(0, 0, w, h);
    for (let k = 0; k < 1400; k++) {
      const v = 200 + Math.random() * 55;
      c.fillStyle = `rgba(${v},${v + 3},${v + 6},${0.4 + Math.random() * 0.6})`;
      c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
  }, [8, 1]);
  const reif = new THREE.Mesh(new THREE.TorusGeometry(1.44, 0.065, 10, 72), new THREE.MeshStandardMaterial({ map: reifTex, roughness: 0.95, color: 0xffffff }));
  reif.rotation.x = Math.PI / 2;
  reif.position.y = 0.2;
  // flüssiger Stickstoff: fast klar, siedet am Rand der kalten Tablette
  const bad = new THREE.Mesh(new THREE.CircleGeometry(1.38, 72), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
      void main(){
        vec2 p = (vUv - 0.5) * 2.0; float r = length(p);
        // Siedebläschen: Zellen, die nacheinander aufploppen
        vec2 z = p * 22.0; vec2 id = floor(z); vec2 f = fract(z) - 0.5;
        float phase = fract(t * (0.6 + h(id)) + h(id + 3.1));
        float blase = smoothstep(0.32 * phase, 0.0, abs(length(f) - 0.3 * phase)) * step(h(id + 7.0), 0.35) * (1.0 - phase);
        float nahe = smoothstep(0.75, 0.42, r);
        float kraeusel = sin(r * 40.0 - t * 5.0) * 0.5 + 0.5;
        vec3 c = mix(vec3(0.62, 0.78, 0.86), vec3(0.95, 0.99, 1.0), blase * nahe + kraeusel * 0.08 + pow(1.0 - r, 3.0) * 0.15);
        gl_FragColor = vec4(c, 0.28 + blase * nahe * 0.5 + smoothstep(0.85, 1.0, r) * 0.25);
      }`,
  }));
  bad.rotation.x = -Math.PI / 2;
  bad.position.y = 0.08;
  // YBCO-Tablette: schwarze Keramik mit Reifkörnern
  const keramik = leinwand(256, 256, (c, w) => {
    const d = c.createImageData(w, w);
    for (let i = 0; i < d.data.length; i += 4) { const v = 16 + Math.random() * 18; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v + 2; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
    for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(225,235,245,${0.3 + Math.random() * 0.6})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * w, Math.random() * 1.6, 0, 7); c.fill(); }
  });
  const ybco = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.22, 64), new THREE.MeshStandardMaterial({ map: keramik, roughness: 0.75, metalness: 0.05 }));
  ybco.position.y = 0.02;
  // vernickelter NdFeB-Würfelmagnet mit runden Kanten
  const r0 = 0.04, a0 = 0.2;
  const quadrat = new THREE.Shape();
  quadrat.moveTo(-a0 + r0, -a0); quadrat.lineTo(a0 - r0, -a0); quadrat.quadraticCurveTo(a0, -a0, a0, -a0 + r0);
  quadrat.lineTo(a0, a0 - r0); quadrat.quadraticCurveTo(a0, a0, a0 - r0, a0); quadrat.lineTo(-a0 + r0, a0);
  quadrat.quadraticCurveTo(-a0, a0, -a0, a0 - r0); quadrat.lineTo(-a0, -a0 + r0); quadrat.quadraticCurveTo(-a0, -a0, -a0 + r0, -a0);
  const magnetGeo = new THREE.ExtrudeGeometry(quadrat, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3, curveSegments: 4 });
  magnetGeo.center();
  const magnet = new THREE.Mesh(magnetGeo, metall(0xdfe3e8, 0.12));
  const schwebe = new THREE.Group();
  schwebe.add(magnet);
  schwebe.position.y = 0.62;
  // kalter Stickstoffdampf: quillt aus der Schale, sinkt über den Rand nach unten (schwerer als Luft)
  const schwaden = partikel(60, 0xe6f6ff, 0.85, 0.09);
  const feine = partikel(160, 0xf2fbff, 0.05, 0.55);
  g.add(schale, reif, bad, ybco, schwebe, schwaden, feine);
  g.rotation.x = 0.12;
  const ps = schwaden.geometry.attributes.position;
  const pf = feine.geometry.attributes.position;
  const nebel = (p, i, u) => {
    const w = i * 2.399 + u * 0.6;
    // erst nach außen, über den Rand, dann absinken
    const r = 0.3 + Math.min(u, 0.6) * 2.0 + Math.max(0, u - 0.6) * 0.4;
    const y = 0.18 + Math.sin(Math.min(u, 0.6) / 0.6 * Math.PI * 0.5) * 0.12 - Math.max(0, u - 0.6) ** 1.5 * 1.6;
    return [Math.cos(w) * r, y, Math.sin(w) * r];
  };
  g.userData.tick = (t, dt) => {
    // Flusspinning: der Magnet sitzt fest in seiner Höhe, wackelt nur leicht und dreht frei
    schwebe.position.y = 0.62 + Math.sin(t * 1.7) * 0.012;
    schwebe.rotation.set(Math.sin(t * 1.3) * 0.04, schwebe.rotation.y + dt * 0.5, Math.sin(t * 1.1 + 1) * 0.04);
    bad.material.uniforms.t.value = t;
    schwaden.userData.leben.forEach((p, i) => {
      p.t += dt * 0.05 * (1 + (i % 5) * 0.15);
      if (p.t > 1) p.t = 0;
      ps.setXYZ(i, ...nebel(p, i, p.t));
    });
    feine.userData.leben.forEach((p, i) => {
      p.t += dt * (0.12 + (i % 7) * 0.025);
      if (p.t > 1) p.t = 0;
      const [x, y, z] = nebel(p, i * 3, p.t);
      pf.setXYZ(i, x * 0.9, y + 0.04, z * 0.9);
    });
    ps.needsUpdate = true;
    pf.needsUpdate = true;
  };
  return g;
}

// ---------- 4. Hitzeschutzkacheln: Flügelvorderkante beim Wiedereintritt ----------
function hitzekacheln() {
  const g = new THREE.Group();
  // eine abgerundete, gefaste Kachel
  const form = new THREE.Shape();
  const a = 0.13, r = 0.025;
  form.moveTo(-a + r, -a);
  form.lineTo(a - r, -a); form.quadraticCurveTo(a, -a, a, -a + r);
  form.lineTo(a, a - r); form.quadraticCurveTo(a, a, a - r, a);
  form.lineTo(-a + r, a); form.quadraticCurveTo(-a, a, -a, a - r);
  form.lineTo(-a, -a + r); form.quadraticCurveTo(-a, -a, -a + r, -a);
  const kachelGeo = new THREE.ExtrudeGeometry(form, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 3 });
  kachelGeo.rotateX(-Math.PI / 2);
  // Borsilikat-Glasur: matt-glänzend, leicht fleckig und verrußt; weiße Kacheln rau wie Filz/Keramik
  const glasur = leinwand(128, 128, (c, w) => {
    const d = c.createImageData(w, w);
    for (let i = 0; i < d.data.length; i += 4) { const v = 150 + Math.random() * 60; d.data[i] = v; d.data[i + 1] = v; d.data[i + 2] = v; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
    for (let k = 0; k < 30; k++) { c.fillStyle = `rgba(90,85,80,${Math.random() * 0.25})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * w, 4 + Math.random() * 18, 0, 7); c.fill(); }
  });
  glasur.colorSpace = THREE.NoColorSpace;
  const schwarz = new THREE.MeshStandardMaterial({ color: 0x0d0d0f, roughness: 0.5, roughnessMap: glasur, map: glasur, envMapIntensity: 0.6 });
  const hell = new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.92, map: glasur });
  const spalten = 13, reihen = 8, radius = 3.2;
  const unten = [], oben = [];
  for (let i = 0; i < spalten; i++)
    for (let j = 0; j < reihen; j++) {
      const w = (i - spalten / 2 + 0.5) * 0.09;
      const versatz = j % 2 ? 0.5 : 0;
      const ziel = j < 2 ? oben : unten;
      ziel.push([Math.sin(w + versatz * 0.09) * radius, Math.cos(w + versatz * 0.09) * radius - radius, (j - reihen / 2 + 0.5) * 0.29, -(w + versatz * 0.09), j]);
    }
  const baue = (liste, mat) => {
    const m = new THREE.InstancedMesh(kachelGeo, mat, liste.length);
    const mx = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const c = new THREE.Color();
    liste.forEach(([x, y, z, rz, j], k) => {
      q.setFromAxisAngle(V(0, 0, 1), rz);
      mx.compose(V(x, y, z), q, V(1, 1, 1));
      m.setMatrixAt(k, mx);
      const ton = 0.85 + ((k * 7919) % 13) / 70;
      c.setRGB(ton, ton, ton);
      m.setColorAt(k, c);
    });
    return m;
  };
  const schwarzeKacheln = baue(unten, schwarz);
  const weisseKacheln = baue(oben, hell);
  // RCC-Vorderkante mit Segmentfugen
  const rcc = new THREE.Group();
  const rccMat = new THREE.MeshStandardMaterial({ color: 0x4d4e54, roughness: 0.6, roughnessMap: schliff(), emissive: 0xff5a1f, emissiveIntensity: 0.45 });
  const rccQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, -Math.PI / 2, 0, 'XYZ'));
  rcc.add(new THREE.Mesh(verschmelzen(Array.from({ length: 6 }, (_, k) =>
    gebacken(new THREE.CylinderGeometry(0.26, 0.26, 0.385, 32, 1, false, 0, Math.PI), V(0, -0.1, -1.12 + k * 0.39 + 0.19), rccQ))), rccMat));
  rcc.rotation.y = Math.PI / 2;
  rcc.position.set(1.05, -0.17, 0);
  // Plasma-Stoßschicht: zwei leuchtende Schalen, die die Vorderkante umschließen
  const plasmaMat = (staerke) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `uniform float t; varying vec2 vUv;
      void main(){
        float um = 1.0 - abs(vUv.x - 0.5) * 2.0;          // 1 im Staupunkt, 0 an den Rändern
        float streifen = 0.7 + 0.3 * sin(vUv.y * 50.0 + sin(vUv.x * 18.0 + t * 6.0) * 3.0 - t * 10.0);
        float a = pow(um, 1.6) * streifen * smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        vec3 c = mix(vec3(1.0, 0.3, 0.55), vec3(1.0, 0.55, 0.12), um);
        c = mix(c, vec3(1.0, 0.92, 0.7), pow(um, 6.0) * 0.7);
        gl_FragColor = vec4(c, a * ${staerke.toFixed(2)}); }`,
  });
  const plasma = [[0.36, 0.7], [0.5, 0.35]].map(([r, staerke]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 2.4, 40, 1, true, 0, Math.PI), plasmaMat(staerke));
    m.rotation.x = Math.PI / 2;
    m.rotation.y = -Math.PI / 2;
    m.position.y = -0.1;
    rcc.add(m);
    return m;
  });
  const glut = partikel(200, 0xffa040, 0.08, 0.9);
  const licht = new THREE.PointLight(0xff6a2a, 6, 3.5);
  licht.position.set(1.7, 0.1, 0);
  g.add(schwarzeKacheln, weisseKacheln, rcc, glut, licht);
  g.rotation.set(0.85, -0.35, 0.15);
  const pos = glut.geometry.attributes.position;
  g.userData.tick = (t, dt) => {
    plasma.forEach((m) => (m.material.uniforms.t.value = t));
    rccMat.emissiveIntensity = 0.4 + Math.sin(t * 7) * 0.08;
    licht.intensity = 5.5 + Math.sin(t * 13) * 0.8;
    glut.userData.leben.forEach((p, i) => {
      p.t += dt * (0.6 + (i % 5) * 0.12);
      if (p.t > 1) p.t = 0;
      const z = (((i * 37) % 26) / 10 - 1.3);
      pos.setXYZ(i, 1.5 - p.t * 2.8, -0.1 + Math.sin(i) * 0.15 + p.t * 0.5, z);
    });
    pos.needsUpdate = true;
  };
  return g;
}

// ---------- 5. Lasersintern: Bauraum mit Multi-Laser ----------
function laser() {
  const g = new THREE.Group();
  // Metallpulver (Ti-6Al-4V): hellgrau, körnig, mit Rakelstreifen
  const pulver = leinwand(512, 512, (c, w) => {
    const d = c.createImageData(w, w);
    for (let i = 0; i < d.data.length; i += 4) {
      const x = (i / 4) % w;
      const v = 92 + Math.random() * 46 + Math.sin(x * 0.21) * 4;
      d.data[i] = v; d.data[i + 1] = v * 1.01; d.data[i + 2] = v * 1.04; d.data[i + 3] = 255;
    }
    c.putImageData(d, 0, 0);
  }, [2, 2]);
  const rahmen = metall(0x2e343e, 0.35);
  const bett = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 1.8), [rahmen, rahmen, new THREE.MeshStandardMaterial({ map: pulver, roughness: 0.9, metalness: 0.35 }), rahmen, rahmen, rahmen]);
  bett.position.y = -0.55;
  const kante = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.08, 1.95), rahmen);
  kante.position.y = -0.74;
  // Beschichter-Klinge fährt über das Bett
  const klinge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 1.85), metall(0xb7bec8, 0.2));
  klinge.position.y = -0.32;
  // Bauteil: Gitterstruktur – alle Streben in einem Instanz-Mesh, nach Höhe sortiert (count = schon gebaut)
  const stabMat = metall(0xb9bfc8, 0.45);
  const stabGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 6);
  const n = 4, d = 0.22;
  const knoten = (x, y, z) => V((x - n / 2) * d, y * d, (z - n / 2) * d);
  const streben = [];
  for (let x = 0; x <= n; x++)
    for (let y = 0; y < n; y++)
      for (let z = 0; z <= n; z++) {
        streben.push([knoten(x, y, z), knoten(x, y + 1, z)]);
        if (x < n && z < n) {
          streben.push([knoten(x, y, z), knoten(x + 1, y + 1, z + 1)]);
          streben.push([knoten(x + 1, y, z), knoten(x, y + 1, z + 1)]);
        }
      }
  const strebenY = streben.map(([p, q]) => (p.y + q.y) / 2);
  const reihenfolge = streben.map((_, i) => i).sort((i, j) => strebenY[i] - strebenY[j]);
  const teil = new THREE.InstancedMesh(stabGeo, stabMat, streben.length);
  teil.frustumCulled = false;
  reihenfolge.forEach((i, k) => {
    const m = stab(stabGeo, stabMat, ...streben[i]);
    m.updateMatrix();
    teil.setMatrixAt(k, m.matrix);
  });
  const sortiertY = reihenfolge.map((i) => strebenY[i]);
  teil.position.y = -0.37;
  const hoehe = n * d;
  const schmelze = new THREE.Mesh(new THREE.PlaneGeometry(n * d + 0.04, n * d + 0.04), new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  schmelze.rotation.x = -Math.PI / 2;
  // vier Scannerköpfe mit Linse und farbigem Strahl
  const koepfe = [[-0.4, -0.35, 0x34ff8f], [0.4, -0.35, 0x38bdf8], [-0.4, 0.35, 0xa78bfa], [0.4, 0.35, 0xfacc15]].map(([x, z, farbe], i) => {
    const kopf = new THREE.Group();
    kopf.add(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.2, 0.26), metall(0x3a414c, 0.3)));
    const linse = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 24), new THREE.MeshStandardMaterial({ color: 0x111418, metalness: 0.2, roughness: 0.05, emissive: farbe, emissiveIntensity: 0.7 }));
    linse.position.y = -0.11;
    kopf.add(linse);
    kopf.position.set(x, 1.65, z);
    const strahl = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1, 8), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending }));
    const hof = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 12), new THREE.MeshBasicMaterial({ color: farbe, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    // Schmelzbad: heller Kern + Glühhof (statt Punktlicht – kein Licht-Shader-Aufwand für die ganze Szene)
    const pool = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff1b8 }));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: punktTextur(), color: 0xff9a3a, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.scale.setScalar(0.32);
    pool.add(glow);
    g.add(kopf, strahl, hof, pool);
    return { kopf, strahl, hof, pool, phase: i * 0.25 };
  });
  const funken = partikel(260, 0xffc35a, 0.045, 1);
  g.add(bett, kante, klinge, teil, schmelze, funken);
  g.rotation.set(0.42, -0.6, 0);
  const pos = funken.geometry.attributes.position;
  let wachstum = 0;
  g.userData.tick = (t, dt) => {
    wachstum = (wachstum + dt * 0.06) % 1.2;
    const h = Math.min(wachstum, 1) * hoehe;
    let k = 0;
    while (k < sortiertY.length && sortiertY[k] <= h + 0.001) k++;
    teil.count = k;
    schmelze.position.y = -0.37 + h + 0.005;
    klinge.position.x = Math.sin(t * 0.7) * 1.15;
    const ziele = koepfe.map(({ kopf, strahl, hof, pool, phase }, i) => {
      const u = (t * 0.8 + phase) % 1;
      const reihe = Math.floor((t * 0.8 + phase) * 3) % 4;
      const ziel = V((u * 2 - 1) * 0.42 * (i % 2 ? 1 : -1), -0.37 + h, (reihe / 3 - 0.5) * 0.8);
      for (const m of [strahl, hof]) {
        m.position.copy(kopf.position).add(ziel).multiplyScalar(0.5);
        m.scale.y = kopf.position.distanceTo(ziel);
        m.quaternion.setFromUnitVectors(V(0, 1, 0), ziel.clone().sub(kopf.position).normalize());
      }
      pool.position.copy(ziel);
      return ziel;
    });
    funken.userData.leben.forEach((p, i) => {
      p.t += dt * 1.8;
      if (p.t > 1) {
        p.t = 0;
        p.o.copy(ziele[i % 4]);
        p.v.set((Math.random() - 0.5) * 0.9, 0.5 + Math.random() * 0.8, (Math.random() - 0.5) * 0.9);
      }
      pos.setXYZ(i, p.o.x + p.v.x * p.t, p.o.y + p.v.y * p.t - 1.1 * p.t * p.t, p.o.z + p.v.z * p.t);
    });
    pos.needsUpdate = true;
  };
  return g;
}

// ---------- 6. Faserverbunde: Lagenaufbau aus einzelnen Rovings + fertiges CFK-Rohr ----------
function komposit() {
  const g = new THREE.Group();
  // fertiges CFK-Rohr mit Köperbindung
  const koeper = leinwand(512, 512, (c, w) => {
    const s = 32;
    for (let i = 0; i < w / s; i++)
      for (let j = 0; j < w / s; j++) {
        const k = (i + Math.floor(j / 2)) % 2 === 0;
        const gr = c.createLinearGradient(i * s, j * s, k ? i * s + s : i * s, k ? j * s : j * s + s);
        gr.addColorStop(0, '#08090b');
        gr.addColorStop(0.5, k ? '#4a505c' : '#262a31');
        gr.addColorStop(1, '#08090b');
        c.fillStyle = gr;
        c.fillRect(i * s + 1, j * s + 1, s - 2, s - 2);
      }
  }, [6, 2]);
  // UD-Carbon-Roving: tiefschwarz mit feinen Längsfasern, die im Licht seidig glänzen
  const ud = leinwand(64, 256, (c, w, h) => {
    c.fillStyle = '#0a0b0d';
    c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const v = 18 + Math.random() * 46;
      c.fillStyle = `rgba(${v},${v + 2},${v + 6},${0.6 + Math.random() * 0.4})`;
      c.fillRect(0, y, w, 1);
    }
  });
  ud.wrapS = ud.wrapT = THREE.RepeatWrapping;
  const carbon = new THREE.MeshPhysicalMaterial({ map: ud, color: 0x9aa0a8, metalness: 0.2, roughness: 0.35, envMapIntensity: 0.55, clearcoat: 0.6, clearcoatRoughness: 0.12, sheen: 0.15, sheenColor: new THREE.Color(0x8b93a3), sheenRoughness: 0.25 });
  // ohne „transmission“: die würde die ganze Szene ein zweites Mal rendern
  const harz = new THREE.MeshPhysicalMaterial({ color: 0xffc66b, roughness: 0.08, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false });
  const H = 0.9; // halbe Kantenlänge der Platte
  // Rovings einer Lage in Richtung w, auf das Quadrat zugeschnitten
  function lage(w, mat, y) {
    const gruppe = new THREE.Group();
    const teile = [];
    const breite = 0.1;
    const dir = V(Math.cos(w), 0, Math.sin(w));
    const quer = V(-Math.sin(w), 0, Math.cos(w));
    const rx = Math.abs(Math.cos(w)) * H + Math.abs(Math.sin(w)) * H;
    for (let o = -rx * 1.42; o <= rx * 1.42; o += breite + 0.012) {
      // Strecke p + s*dir innerhalb von |x|,|z| <= H
      let lo = -10, hi = 10;
      for (const [p, d] of [[quer.x * o, dir.x], [quer.z * o, dir.z]]) {
        if (Math.abs(d) < 1e-6) { if (Math.abs(p) > H) { lo = 1; hi = 0; } continue; }
        const a = (-H - p) / d, b = (H - p) / d;
        lo = Math.max(lo, Math.min(a, b));
        hi = Math.min(hi, Math.max(a, b));
      }
      if (hi - lo < 0.05) continue;
      const mitte = (lo + hi) / 2;
      // leicht gewölbter Roving (Faserbündel), Länge in Faserrichtung → UV-Wiederholung passt zur Länge
      const geo = new THREE.BoxGeometry(hi - lo, 0.022, breite, 1, 1, 1);
      const uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (hi - lo) * 3);
      teile.push(gebacken(geo, V(quer.x * o + dir.x * mitte, y, quer.z * o + dir.z * mitte), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), -w)));
    }
    gruppe.add(new THREE.Mesh(verschmelzen(teile), mat));
    return gruppe;
  }
  const fasern = (w) => {
    const t = leinwand(512, 512, (c, b) => {
      c.fillStyle = '#cfeee7';
      c.fillRect(0, 0, b, b);
      c.translate(b / 2, b / 2);
      c.rotate(w);
      for (let x = -b; x < b; x += 5) {
        c.strokeStyle = x % 15 === 0 ? 'rgba(255,255,255,.95)' : 'rgba(150,200,190,.55)';
        c.lineWidth = x % 15 === 0 ? 1.6 : 1;
        c.beginPath(); c.moveTo(x, -b); c.lineTo(x, b); c.stroke();
      }
    });
    const m = new THREE.Mesh(new THREE.BoxGeometry(H * 2, 0.02, H * 2), new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.25, transparent: true, opacity: 0.88, clearcoat: 0.8, clearcoatRoughness: 0.1 }));
    const gr = new THREE.Group();
    gr.add(m);
    return gr;
  };
  const aufbau = [lage(0, carbon, 0), fasern(Math.PI / 4), lage(Math.PI / 2, carbon, 0), fasern(-Math.PI / 4), lage(0, carbon, 0)];
  aufbau.forEach((l) => g.add(l));
  const harzSchichten = [0, 1, 2, 3].map(() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(H * 2, 0.006, H * 2), harz);
    g.add(m);
    return m;
  });
  const rohr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 2.0, 64, 1, true), new THREE.MeshPhysicalMaterial({ map: koeper, metalness: 0.3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide }));
  rohr.rotation.z = Math.PI / 2;
  rohr.position.set(0, -0.7, 0.75);
  const innen = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 2.0, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x2b2f36, side: THREE.BackSide }));
  innen.rotation.z = Math.PI / 2;
  innen.position.copy(rohr.position);
  g.add(rohr, innen);
  g.rotation.set(0.6, 0.55, 0);
  g.userData.tick = (t) => {
    const abstand = 0.08 + 0.12 * (0.5 + 0.5 * Math.sin(t * 0.8));
    aufbau.forEach((l, i) => (l.position.y = 0.3 + (i - 2) * abstand));
    harzSchichten.forEach((m, i) => (m.position.y = 0.3 + (i - 1.5) * abstand));
    rohr.rotation.x = t * 0.3;
  };
  return g;
}

// ---------- 7. Titan & Superstähle: anodisierte Ti-Schraube mit echtem Gewinde + Zahnrad aus Stahl ----------
function titan() {
  const g = new THREE.Group();
  // Anlauffarben entlang der Schraube (gold → violett → blau → türkis)
  const anodisiert = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: 0.2, iridescence: 1, iridescenceIOR: 2.0, iridescenceThicknessRange: [250, 650] });
  const faerben = (geo, y0, y1) => {
    const p = geo.attributes.position;
    const farben = [];
    const stops = [new THREE.Color(0xe7b04a), new THREE.Color(0x9a4fd6), new THREE.Color(0x3d6bff), new THREE.Color(0x2fd1c8)];
    for (let i = 0; i < p.count; i++) {
      const t = THREE.MathUtils.clamp((p.getY(i) - y0) / (y1 - y0), 0, 0.999) * (stops.length - 1);
      const c = stops[Math.floor(t)].clone().lerp(stops[Math.floor(t) + 1], t % 1);
      farben.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(farben, 3));
    return geo;
  };
  const schraube = new THREE.Group();
  const kopfGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.24, 6);
  kopfGeo.translate(0, 0.78, 0);
  const fase = new THREE.CylinderGeometry(0.33, 0.4, 0.05, 6);
  fase.translate(0, 0.925, 0);
  const schaftGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.32, 48);
  schaftGeo.translate(0, 0.0, 0);
  // Gewinde: dreieckiges Profil entlang einer Schraubenlinie
  const windungen = 9, teile = 48 * windungen, steigung = 1.15 / windungen;
  const gpos = [], gidx = [];
  for (let i = 0; i <= teile; i++) {
    const w = (i / teile) * windungen * Math.PI * 2;
    const y = -0.62 + (i / teile) * windungen * steigung;
    const c = Math.cos(w), s = Math.sin(w);
    gpos.push(c * 0.16, y - steigung * 0.38, s * 0.16, c * 0.215, y, s * 0.215, c * 0.16, y + steigung * 0.38, s * 0.16);
    if (i < teile) {
      const a = i * 3, b = a + 3;
      gidx.push(a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2);
    }
  }
  const gewindeGeo = new THREE.BufferGeometry();
  gewindeGeo.setAttribute('position', new THREE.Float32BufferAttribute(gpos, 3));
  gewindeGeo.setIndex(gidx);
  gewindeGeo.computeVertexNormals();
  for (const geo of [kopfGeo, fase, schaftGeo, gewindeGeo]) schraube.add(new THREE.Mesh(faerben(geo, -0.65, 0.95), anodisiert));
  const scheibe = new THREE.Mesh(faerben(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 64).translate(0, 0.64, 0), -0.65, 0.95), anodisiert);
  schraube.add(scheibe);
  schraube.position.set(-0.7, 0.25, 0.1);
  schraube.rotation.z = 0.22;
  // Zahnrad aus Maraging-Stahl: geschliffene Flanken, Gefüge nur als feine Glanz-Unterschiede der Körner
  const gefuege = leinwand(256, 256, (c, w, h) => {
    // Körner als Voronoi über ein Gitter (nur Nachbarzellen prüfen → schnell)
    const z = 16, k = w / z;
    const pkt = Array.from({ length: k * k }, (_, i) => [((i % k) + Math.random()) * z, (Math.floor(i / k) + Math.random()) * z, 175 + Math.random() * 60]);
    const d = c.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let a = 1e9, b = 1e9, ton = 0;
        const cx = Math.floor(x / z), cy = Math.floor(y / z);
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const px = (cx + dx + k) % k, py = (cy + dy + k) % k;
            const [qx, qy, t] = pkt[py * k + px];
            const ox = qx + (cx + dx < 0 ? -w : cx + dx >= k ? w : 0); // nahtlos kachelbar
            const oy = qy + (cy + dy < 0 ? -h : cy + dy >= k ? h : 0);
            const q = (ox - x) ** 2 + (oy - y) ** 2;
            if (q < a) { b = a; a = q; ton = t; } else if (q < b) b = q;
          }
        const v = Math.sqrt(b) - Math.sqrt(a) < 1.2 ? ton * 0.85 : ton;
        const i = (y * w + x) * 4;
        d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
      }
    c.putImageData(d, 0, 0);
  }, [1.2, 1.2]);
  gefuege.colorSpace = THREE.NoColorSpace;
  const zahn = new THREE.Shape();
  const zaehne = 22, rf = 0.74, rk = 0.86;
  for (let i = 0; i < zaehne; i++) {
    const w0 = (i / zaehne) * Math.PI * 2;
    const dw = (Math.PI * 2) / zaehne;
    const pkt = [[rf, w0], [rk, w0 + dw * 0.2], [rk, w0 + dw * 0.45], [rf, w0 + dw * 0.65]];
    pkt.forEach(([r, w], k) => (i === 0 && k === 0 ? zahn.moveTo(Math.cos(w) * r, Math.sin(w) * r) : zahn.lineTo(Math.cos(w) * r, Math.sin(w) * r)));
  }
  const bohrung = new THREE.Path();
  bohrung.absarc(0, 0, 0.22, 0, Math.PI * 2, true);
  zahn.holes.push(bohrung);
  for (let k = 0; k < 6; k++) {
    const loch = new THREE.Path();
    const w = (k / 6) * Math.PI * 2;
    loch.absarc(Math.cos(w) * 0.48, Math.sin(w) * 0.48, 0.09, 0, Math.PI * 2, true);
    zahn.holes.push(loch);
  }
  const radGeo = new THREE.ExtrudeGeometry(zahn, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2, curveSegments: 20 });
  radGeo.center();
  const rad = new THREE.Mesh(radGeo, new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.3, roughnessMap: gefuege, color: 0x8d939b }));
  rad.position.set(0.55, -0.25, -0.1);
  rad.rotation.set(-1.1, 0, 0.2);
  g.add(schraube, rad);
  g.rotation.x = 0.15;
  g.userData.tick = (t) => {
    schraube.rotation.y = t * 0.45;
    rad.rotation.z = 0.2 + t * 0.3;
  };
  return g;
}

const BAUER = { turbofan, halbleiter, supraleiter, hitzekacheln, laser, komposit, titan, baum: baumBauen };

// ---------- Szene: waagerechter Ring ----------
export function initWerkstoffe(canvas, { onFokus, animation = true } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.style.display = 'none';
    return { gehe() {}, weiter() {}, setAnimation() {}, pausieren() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.85;
  const key = new THREE.DirectionalLight(0xfff4e8, 2.4);
  key.position.set(4, 7, 6);
  const kalt = new THREE.DirectionalLight(0x8fc6ff, 1.4);
  kalt.position.set(-6, 3, -3);
  const unten = new THREE.DirectionalLight(0xffffff, 0.35);
  unten.position.set(0, -5, 4);
  scene.add(key, kalt, unten, new THREE.AmbientLight(0xffffff, 0.12));

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const blick = V(0, -0.15, -1.2);

  // Schiene: 60°-Bogen des waagerechten Rings, an den Enden ausgeblendet, mit leichtem Leuchten
  const SY = -1.55;
  const bogenPunkte = Array.from({ length: 161 }, (_, i) => {
    const a = -BOGEN / 2 + (i / 160) * BOGEN;
    return V(RING * Math.sin(a), SY, RING * Math.cos(a) - RING);
  });
  const alpha = new Float32Array(bogenPunkte.map((_, i) => Math.sin((i / 160) * Math.PI) ** 1.4));
  const schienenMat = (staerke) => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: `varying float vA; void main(){ gl_FragColor = vec4(0.82,0.9,1.0, vA*${staerke.toFixed(2)}); }`,
  });
  const bogenGeo = new THREE.BufferGeometry().setFromPoints(bogenPunkte);
  bogenGeo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  scene.add(new THREE.Line(bogenGeo, schienenMat(0.6)));
  // zweite, leicht versetzte Linie als Doppelschiene
  const innenGeo = new THREE.BufferGeometry().setFromPoints(bogenPunkte.map((p) => p.clone().multiplyScalar(1).add(V(0, 0, 0)).setX(p.x * 0.94).setZ((p.z + RING) * 0.94 - RING)));
  innenGeo.setAttribute('alpha', new THREE.BufferAttribute(alpha, 1));
  scene.add(new THREE.Line(innenGeo, schienenMat(0.25)));
  // Markierungen alle 10°
  for (let i = -3; i <= 3; i++) {
    const a = (i / 6) * BOGEN;
    const m = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.05 : 0.025, 16, 16), new THREE.MeshBasicMaterial({ color: 0xe3ecff, transparent: true, opacity: i === 0 ? 0.95 : 0.4 }));
    m.position.set(RING * Math.sin(a), SY, RING * Math.cos(a) - RING);
    scene.add(m);
  }
  // weicher Lichtfleck unter dem vorderen Objekt
  const fleck = new THREE.Mesh(new THREE.CircleGeometry(1.5, 64), new THREE.MeshBasicMaterial({ map: punktTextur(), color: 0xbcd6ff, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending }));
  fleck.rotation.x = -Math.PI / 2;
  fleck.position.y = SY - 0.01;
  scene.add(fleck);

  // Objekte bauen und auf gleiche Größe bringen
  const schattenGeo = new THREE.PlaneGeometry(1, 1);
  const objekte = WERKSTOFFE.map((w) => {
    const inhalt = BAUER[w.id]();
    inhalt.userData.tick?.(0, 0);
    const box = new THREE.Box3().setFromObject(inhalt);
    const groesse = box.getSize(V()).length();
    inhalt.position.sub(box.getCenter(V()));
    const halter = new THREE.Group(); // Nutzer-Drehung
    halter.add(inhalt);
    const traeger = new THREE.Group(); // Platz auf dem Ring
    traeger.add(halter);
    traeger.userData.basis = (3.4 / groesse) * (inhalt.userData.zoom || 1);
    scene.add(traeger);
    // weicher Kontaktschatten auf der Schiene – billiger als echte Schatten, erdet das Objekt
    let schatten = null;
    if (!w.deko) {
      const fuss = box.getSize(V());
      schatten = new THREE.Mesh(schattenGeo, new THREE.MeshBasicMaterial({ map: punktTextur(), color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false }));
      schatten.rotation.x = -Math.PI / 2;
      schatten.userData.fuss = [Math.max(fuss.x, fuss.z) * 0.75, Math.min(fuss.x, fuss.z) * 0.5 + Math.max(fuss.x, fuss.z) * 0.15];
      scene.add(schatten);
    }
    return { traeger, halter, inhalt, schatten };
  });

  let fokus = 0;
  let winkel = 0;
  // Weihnachtsbaum: Schmuck ziehen, Pendelphysik, Kisten-Panel
  const baumIndex = WERKSTOFFE.findIndex((w) => w.id === 'baum');
  const baum = baumIndex < 0 ? null : baumSteuern({
    canvas, camera, baum: objekte[baumIndex].inhalt,
    istFokus: () => fokus === baumIndex && Math.abs(Math.atan2(Math.sin(baumIndex * SCHRITT - winkel), Math.cos(baumIndex * SCHRITT - winkel))) < 0.05,
    aktiv: () => { letzteAktion = performance.now(); },
  });
  let ziel = 0;
  const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let anim = animation && !reduziert;
  let letzteAktion = performance.now();
  const n = WERKSTOFFE.length;

  function gehe(i) {
    const naechst = ((i % n) + n) % n;
    let d = naechst - (((Math.round(ziel / SCHRITT) % n) + n) % n);
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    ziel += d * SCHRITT;
    fokus = naechst;
    objekte[fokus].halter.quaternion.identity();
    onFokus?.(WERKSTOFFE[fokus], fokus, baum);
  }

  // Ziehen dreht das vordere Objekt (mit Trägheit)
  let ziehen = null;
  const drall = { x: 0, y: 0 };
  const qx = new THREE.Quaternion();
  const qy = new THREE.Quaternion();
  function drehen(dx, dy) {
    // Weihnachtsbaum: nur um die Hochachse drehen (Drehteller), die Kartons bleiben stehen
    if (WERKSTOFFE[fokus].deko && baum) { objekte[fokus].inhalt.userData.drehen?.(dy); return; }
    qx.setFromAxisAngle(V(1, 0, 0), dx);
    qy.setFromAxisAngle(V(0, 1, 0), dy);
    objekte[fokus].halter.quaternion.premultiply(qy).premultiply(qx);
  }
  canvas.addEventListener('pointerdown', (e) => {
    if (baum?.greifen(e)) { letzteAktion = performance.now(); return; }
    ziehen = { x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
    letzteAktion = performance.now();
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!ziehen) return;
    drall.y = (e.clientX - ziehen.x) * 0.01;
    drall.x = (e.clientY - ziehen.y) * 0.01;
    ziehen = { x: e.clientX, y: e.clientY };
    drehen(drall.x, drall.y);
  });
  const loslassen = () => { ziehen = null; letzteAktion = performance.now(); };
  canvas.addEventListener('pointerup', loslassen);
  canvas.addEventListener('pointercancel', loslassen);
  canvas.style.touchAction = 'pan-y';
  addEventListener('mawi-aktiv', () => { letzteAktion = performance.now(); }); // z. B. Schnee kehren

  function groesseAnpassen() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const breit = camera.aspect > 1.15;
    camera.position.set(0, breit ? 2.6 : 2.0, breit ? 9.5 : 9.2);
    camera.lookAt(blick);
    camera.clearViewOffset();
    // Desktop: Ring über der Überschrift (oben, leicht links der Mitte); Handy: oberer Bereich
    if (breit) camera.setViewOffset(w, h, w * 0.07, h * 0.27, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.06, w, h);
    camera.updateProjectionMatrix();
  }

  // Adaptive Auflösung: wird es ruckelig, rendern wir mit weniger Pixeln (schwache Laptops/Handys),
  // läuft es wieder flüssig, geht die Schärfe langsam zurück nach oben.
  const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
  let dpr = maxDpr;
  const perf = { summe: 0, n: 0 };
  function aufloesungAnpassen(roh) {
    if (roh > 0.25) return; // Tab war weg o. Ä.
    perf.summe += roh;
    if (++perf.n < 90) return;
    const mittel = perf.summe / perf.n;
    perf.summe = perf.n = 0;
    let neu = dpr;
    if (mittel > 1 / 42 && dpr > 1) neu = Math.max(1, dpr - 0.25);
    else if (mittel < 1 / 57 && dpr < maxDpr) neu = Math.min(maxDpr, dpr + 0.125);
    if (neu !== dpr) {
      dpr = neu;
      renderer.setPixelRatio(dpr);
      groesseAnpassen();
    }
  }

  const uhr = new THREE.Clock();
  let zeit = 0;
  function frame() {
    const roh = uhr.getDelta();
    aufloesungAnpassen(roh);
    const dt = Math.min(roh, 0.05);
    if (anim) {
      zeit += dt;
      if (!ziehen && performance.now() - letzteAktion > (WERKSTOFFE[fokus].deko ? 40000 : 9000)) {
        gehe(fokus + 1);
        letzteAktion = performance.now();
      }
    }
    if (!ziehen && (Math.abs(drall.x) > 1e-4 || Math.abs(drall.y) > 1e-4)) {
      drall.x *= 0.92;
      drall.y *= 0.92;
      drehen(drall.x, drall.y);
    }
    winkel += (ziel - winkel) * Math.min(1, dt * 3.5);
    objekte.forEach(({ traeger, halter, inhalt, schatten }, i) => {
      let a = i * SCHRITT - winkel;
      a = Math.atan2(Math.sin(a), Math.cos(a));
      const sicht = Math.max(0, 1 - Math.abs(a) / (SCHRITT * 1.2));
      traeger.visible = sicht > 0.02;
      if (schatten) schatten.visible = traeger.visible;
      if (!traeger.visible) return;
      traeger.position.set(RING * Math.sin(a), 0, RING * Math.cos(a) - RING);
      const skala = traeger.userData.basis * (0.3 + 0.7 * sicht ** 1.3);
      traeger.scale.setScalar(skala);
      if (schatten) {
        const [sx, sz] = schatten.userData.fuss;
        schatten.position.set(traeger.position.x, SY + 0.005, traeger.position.z);
        schatten.scale.set(sx * skala, sz * skala, 1);
        schatten.material.opacity = 0.5 * sicht;
      }
      if (anim) {
        inhalt.userData.tick?.(zeit, dt);
        if (i === fokus && !ziehen && !WERKSTOFFE[i].deko) halter.rotateY(dt * 0.22); // Baum bleibt stehen, damit man schmücken kann
      }
    });
    baum?.tick(dt);
    renderer.render(scene, camera);
  }

  // Nur rendern, wenn sichtbar und nicht pausiert (z. B. Einstellungen offen)
  let sichtbar = false;
  let pausiert = false;
  const schleife = () => { renderer.setAnimationLoop(sichtbar && !pausiert ? frame : null); if (!sichtbar || pausiert) uhr.getDelta(); };
  new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; schleife(); }).observe(canvas);
  new ResizeObserver(groesseAnpassen).observe(canvas);
  groesseAnpassen();
  gehe(0);

  return {
    gehe: (i) => { letzteAktion = performance.now(); gehe(i); },
    weiter: (r) => { letzteAktion = performance.now(); gehe(fokus + r); },
    setAnimation: (an) => { anim = an && !reduziert; },
    pausieren: (p) => { pausiert = p; schleife(); },
  };
}
