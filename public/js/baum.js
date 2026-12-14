// Weihnachtsbaum fürs Werkstoff-Rad: prozedural gebaute Nordmanntanne mit Lichterkette
// und Christbaumschmuck, der aus Kisten auf den Baum gezogen wird. Jeder Anhänger hängt als
// gedämpftes Pendel am Zweig und schwingt mit, wenn der Baum gedreht wird.
import * as THREE from './vendor/three.module.min.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

import { istAdvent } from './schnee.js';

export { istAdvent };

export const BAUM_INFO = {
  id: 'baum', name: 'Weihnachtsbaum', kurz: 'Weihnachten', farbe: '#f87171', deko: true,
  untertitel: 'Zieh Schmuck aus den Kisten auf den Baum',
  fakten: ['Nordmanntanne: Nadeln bis 3 cm, glänzend dunkelgrün'],
};

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const H = 3.2; // Baumhöhe (lokale Einheiten)
const SPEICHER = 'mawi-baum';

export const TYPEN = [
  { id: 'kugel', name: 'Kugeln', farbig: true },
  { id: 'tropfen', name: 'Glastropfen', farbig: true },
  { id: 'schleife', name: 'Schleifen', farbig: true },
  { id: 'stroh', name: 'Strohsterne' },
  { id: 'orange', name: 'Orangen' },
  { id: 'zimt', name: 'Zimtstangen' },
  { id: 'zapfen', name: 'Zapfen' },
  { id: 'herz', name: 'Lebkuchen' },
  { id: 'fisch', name: 'Lebkuchenfisch' },
];
export const FARBEN = [
  ['#b3121f', 'Rot'], ['#c9971c', 'Gold'], ['#c9ced6', 'Silber'], ['#1f4fa8', 'Blau'],
  ['#1d6b3a', 'Grün'], ['#f2efe6', 'Weiß'], ['#c97b84', 'Rosé'], ['#b8643c', 'Kupfer'],
];
const SPITZEN = [['stern', 'Goldstern'], ['spitze', 'Glasspitze'], ['stroh', 'Strohstern']];
const LICHTER = [['warm', 'Warmweiß'], ['bunt', 'Bunt'], ['aus', 'Aus']];

// ---------- kleine Helfer ----------
function zufall(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function leinwand(w, h, malen) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const texturen = {};
const tex = (name, w, h, malen) => (texturen[name] ||= leinwand(w, h, malen));

// Zweig mit Nadeln als Alpha-Karte (wie Vegetation in Spielen): Mittelstiel mit Seitentrieben
function nadelTextur() {
  return tex('nadeln', 256, 256, (c, w, h) => {
    const r = zufall(7);
    const gruen = ['#163a20', '#1c4828', '#225431', '#2a6139', '#1a4426', '#2f6a3d'];
    c.lineCap = 'round';
    const nadeln = (x0, y0, winkel, laenge, dicke, hell) => {
      // Stielchen
      const x1 = x0 + Math.sin(winkel) * laenge;
      const y1 = y0 - Math.cos(winkel) * laenge;
      c.strokeStyle = '#3e3320'; c.lineWidth = dicke * 0.6;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      const n = Math.round(laenge / 2.6);
      for (let i = 1; i <= n; i++) {
        const t = i / n;
        const x = x0 + (x1 - x0) * t;
        const y = y0 + (y1 - y0) * t;
        const nl = (10 + r() * 5) * (1 - t * 0.35) * (laenge > 80 ? 1.15 : 1);
        for (const s of [-1, 1]) {
          const a = winkel + s * (1.0 + r() * 0.3) - 0.25 * s * t;
          const g = c.createLinearGradient(x, y, x + Math.sin(a) * nl, y - Math.cos(a) * nl);
          g.addColorStop(0, '#10281a');
          g.addColorStop(0.55, gruen[Math.floor(r() * gruen.length)]);
          g.addColorStop(1, t > 0.8 ? '#5a9a55' : hell ? '#3f7d46' : '#2b5e36');
          c.strokeStyle = g; c.lineWidth = dicke;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * nl, y - Math.cos(a) * nl); c.stroke();
        }
      }
    };
    // Seitentriebe, dann Haupttrieb obendrauf
    for (let i = 0; i < 7; i++) {
      const t = 0.12 + i * 0.12;
      const y = h - 8 - t * (h - 30);
      for (const s of [-1, 1]) nadeln(w / 2, y, s * (0.85 + r() * 0.25), (90 - t * 55) * (0.85 + r() * 0.3), 2.6, i % 2);
    }
    nadeln(w / 2, h - 4, 0, h - 16, 3.2, 1);
  });
}

function rindenTextur() {
  return tex('rinde', 128, 256, (c, w, h) => {
    const r = zufall(3);
    c.fillStyle = '#6e4a2c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      c.strokeStyle = `rgba(${20 + r() * 60},${14 + r() * 40},${8 + r() * 20},${0.3 + r() * 0.5})`;
      c.lineWidth = 1 + r() * 3;
      const x = r() * w;
      const y = r() * h;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 4, y + 10 + r() * 40); c.stroke();
    }
  });
}

// ---------- Baum ----------
// Radius der Silhouette (Spitze der Äste) in Höhe y
const silhouette = (y) => 1.12 * Math.max(0, 1 - y / H) ** 1.02 + 0.06;

export function baumBauen() {
  const r = zufall(2024);
  const baum = new THREE.Group();
  // Drehteller: der Baum dreht sich (zum Schmücken von allen Seiten), die Kartons bleiben stehen
  const dreh = new THREE.Group();
  baum.add(dreh);
  baum.userData.zoom = 1.28;

  // Stamm und Christbaumständer
  const rinde = new THREE.MeshStandardMaterial({ map: rindenTextur(), roughness: 0.95 });
  const stamm = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.11, H + 0.35, 24), rinde);
  stamm.position.y = (H + 0.35) / 2 - 0.35;
  dreh.add(stamm);
  const staenderMat = new THREE.MeshPhysicalMaterial({ color: 0x7a0e14, roughness: 0.35, metalness: 0.2, clearcoat: 0.8 });
  const staender = new THREE.Mesh(new THREE.LatheGeometry([[0, -0.42], [0.36, -0.42], [0.4, -0.38], [0.33, -0.2], [0.2, -0.16], [0.11, -0.1], [0, -0.1]].map(([a, b]) => new THREE.Vector2(a, b)), 64), staenderMat);
  const rand = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.012, 10, 64), new THREE.MeshPhysicalMaterial({ color: 0xd4a83a, metalness: 1, roughness: 0.25 }));
  rand.rotation.x = Math.PI / 2;
  rand.position.y = -0.39;
  dreh.add(staender, rand);

  // Äste in Quirlen, an jedem Ast Zweig-Karten (je zwei gekreuzte Flächen)
  const zweige = [];
  const aeste = [];
  for (let y = 0.12; y < H - 0.12; y += 0.155 + r() * 0.03) {
    const rel = y / H;
    const laenge = silhouette(y) * (0.92 + r() * 0.1);
    const anzahl = Math.round(5 + 8 * (1 - rel));
    const versatz = r() * Math.PI * 2;
    for (let k = 0; k < anzahl; k++) {
      const a = versatz + (k / anzahl) * Math.PI * 2 + (r() - 0.5) * 0.35;
      const raus = V(Math.cos(a), 0, Math.sin(a));
      const haengen = 0.1 + r() * 0.1 + (1 - rel) * 0.08;
      const start = V(0, y, 0).addScaledVector(raus, 0.04);
      const ende = V(0, y - haengen * laenge + 0.06 * laenge, 0).addScaledVector(raus, laenge);
      const mitte = V(0, y - haengen * laenge * 0.9, 0).addScaledVector(raus, laenge * 0.55);
      const kurve = new THREE.QuadraticBezierCurve3(start, mitte, ende);
      aeste.push(kurve);
      const n = Math.max(2, Math.round(laenge / 0.085));
      for (let i = 1; i <= n; i++) {
        const t = 0.12 + 0.88 * (i / n);
        const p = kurve.getPoint(t);
        const tang = kurve.getTangent(t);
        const seiten = i === n ? [0] : [-1, 1];
        for (const s of seiten) {
          const dir = tang.clone().applyAxisAngle(V(0, 1, 0), s * (0.75 + r() * 0.35)).add(V(0, 0.12 + r() * 0.12, 0)).normalize();
          const groesse = (0.55 + 0.5 * Math.min(1, laenge / 0.9)) * (0.85 + r() * 0.3) * (i === n ? 1.15 : 1);
          zweige.push({ p, dir, groesse, roll: (r() - 0.5) * 0.6, hell: r(), aussen: t });
        }
      }
    }
  }
  // Spitzentrieb
  for (let i = 0; i < 5; i++) zweige.push({ p: V(0, H - 0.3 + i * 0.06, 0), dir: V((r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3).normalize(), groesse: 0.7, roll: r() * 3, hell: 0.8 });

  // Kartengeometrie: zwei gekreuzte Flächen, Fuß im Ursprung, Spitze bei +y
  const karte = new THREE.BufferGeometry();
  const pos = [-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0, 0, 0, -0.5, 0, 0, 0.5, 0, 1, 0.5, 0, 1, -0.5];
  const uv = [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1];
  // Normalen leicht nach oben gekippt: Zweige wirken von oben beleuchtet statt flach
  const nor = [0, 0.7, 0.7, 0, 0.7, 0.7, 0, 0.7, 0.7, 0, 0.7, 0.7, 0.7, 0.7, 0, 0.7, 0.7, 0, 0.7, 0.7, 0, 0.7, 0.7, 0];
  karte.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  karte.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  karte.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  karte.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  const nadelMat = new THREE.MeshStandardMaterial({ map: nadelTextur(), alphaTest: 0.42, alphaToCoverage: true, side: THREE.DoubleSide, roughness: 0.78, metalness: 0 });
  const zweigMesh = new THREE.InstancedMesh(karte, nadelMat, zweige.length);
  const m = new THREE.Matrix4();
  const farbe = new THREE.Color();
  const seite = V();
  const quer = V();
  zweige.forEach((z, i) => {
    seite.crossVectors(z.dir, V(0, 1, 0));
    if (seite.lengthSq() < 1e-4) seite.set(1, 0, 0);
    seite.normalize().applyAxisAngle(z.dir, z.roll);
    quer.crossVectors(seite, z.dir).normalize();
    const b = 0.34 * z.groesse;
    const l = 0.34 * z.groesse;
    m.makeBasis(seite.clone().multiplyScalar(b), z.dir.clone().multiplyScalar(l), quer.clone().multiplyScalar(b));
    m.setPosition(z.p);
    zweigMesh.setMatrixAt(i, m);
    farbe.setHSL(0.36 + (z.hell - 0.5) * 0.04, 0.45 + z.hell * 0.15, (0.62 + z.hell * 0.3) * (0.45 + 0.55 * (z.aussen ?? 1))); // innen dunkler (Eigenschatten)
    zweigMesh.setColorAt(i, farbe);
  });
  zweigMesh.computeBoundingSphere();
  dreh.add(zweigMesh);

  // Schnee auf den Ästen: Polster oben auf den äußeren Zweigen, jedes mit eigener Menge (0…1)
  const polster = [];
  zweige.forEach((z) => {
    if ((z.aussen ?? 1) < 0.4 || r() > 0.42) return;
    const flach = V(z.dir.x, 0, z.dir.z);
    polster.push({
      p: z.p.clone().addScaledVector(z.dir, 0.34 * z.groesse * 0.42).add(V(0, 0.035, 0)),
      s: 0.075 * z.groesse * (0.8 + r() * 0.4),
      gier: Math.atan2(flach.x, flach.z),
      kipp: (r() - 0.5) * 0.3,
    });
  });
  const klumpenGeo = new THREE.IcosahedronGeometry(1, 1);
  const kp = klumpenGeo.attributes.position;
  for (let i = 0; i < kp.count; i++) {
    const y = kp.getY(i);
    const k = 0.85 + r() * 0.3;
    kp.setXYZ(i, kp.getX(i) * k, (y < 0 ? y * 0.25 : y) * k, kp.getZ(i) * k); // unten flach, oben gewölbt
  }
  klumpenGeo.computeVertexNormals();
  const schneeMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.85, emissive: 0x2a3340, emissiveIntensity: 0.6 });
  const schneeAst = new THREE.InstancedMesh(klumpenGeo, schneeMat, polster.length);
  schneeAst.frustumCulled = false;
  const schneeMenge = new Float32Array(polster.length);
  const qS = new THREE.Quaternion();
  const eS = new THREE.Euler();
  function schneeZeichnen() {
    polster.forEach((k, i) => {
      const a = schneeMenge[i];
      const g = a < 0.03 ? 0 : k.s * (0.35 + 0.65 * Math.sqrt(a));
      eS.set(k.kipp, k.gier, 0, 'YXZ');
      qS.setFromEuler(eS);
      m.compose(k.p.clone().add(V(0, g * 0.25, 0)), qS, V(g * 0.75, g * (0.35 + a * 0.5), g * 1.35));
      schneeAst.setMatrixAt(i, m);
    });
    schneeAst.instanceMatrix.needsUpdate = true;
  }
  schneeZeichnen();
  dreh.add(schneeAst);
  // abgeschüttelter Schnee: rieselt als Pulver herunter
  const rieselN = 260;
  const rieselGeo = new THREE.BufferGeometry();
  rieselGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(rieselN * 3).fill(-99), 3));
  const riesel = new THREE.Points(rieselGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, map: glanzTextur(), transparent: true, depthWrite: false }));
  riesel.frustumCulled = false;
  // feste Grenzen: die geparkten Körnchen (y = −99) dürfen die automatische Größenanpassung nicht verfälschen
  rieselGeo.boundingBox = new THREE.Box3(V(-1, -0.4, -1), V(1, H, 1));
  rieselGeo.boundingSphere = new THREE.Sphere(V(0, H / 2, 0), H);
  const rieselTeile = Array.from({ length: rieselN }, () => ({ an: false, p: V(), v: V() }));
  let rieselNaechst = 0;
  dreh.add(riesel);

  // Astholz
  const astGeo = new THREE.CylinderGeometry(0.008, 0.02, 1, 6);
  astGeo.translate(0, 0.5, 0);
  const astMesh = new THREE.InstancedMesh(astGeo, rinde, aeste.length);
  aeste.forEach((k, i) => {
    const a = k.getPoint(0);
    const b = k.getPoint(0.85);
    const d = b.clone().sub(a);
    m.compose(a, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()), V(1, d.length(), 1));
    astMesh.setMatrixAt(i, m);
  });
  dreh.add(astMesh);

  // Unsichtbare Hülle: Trefferfläche zum Aufhängen
  const huelle = new THREE.Mesh(
    new THREE.LatheGeometry(Array.from({ length: 30 }, (_, i) => { const y = 0.05 + (i / 29) * (H - 0.18); return new THREE.Vector2(silhouette(y) * 0.86, y - 0.05); }), 48),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide }),
  );
  dreh.add(huelle);

  // Lichterkette: Spirale um den Baum, Birnchen + weiches Leuchten
  const anzahl = 150;
  const birnenPos = [];
  for (let i = 0; i < anzahl; i++) {
    const t = i / anzahl;
    const y = 0.15 + t * (H - 0.45);
    const a = t * Math.PI * 2 * 7.5 + r() * 0.3;
    const rad = silhouette(y) * (0.8 + r() * 0.12);
    birnenPos.push(V(Math.cos(a) * rad, y + (r() - 0.5) * 0.06, Math.sin(a) * rad));
  }
  const birnen = new THREE.InstancedMesh(new THREE.SphereGeometry(0.016, 10, 8), new THREE.MeshBasicMaterial({ toneMapped: false }), anzahl);
  birnenPos.forEach((p, i) => { m.makeTranslation(p.x, p.y, p.z); birnen.setMatrixAt(i, m); birnen.setColorAt(i, farbe.set(0xffd9a0)); });
  const glanzGeo = new THREE.BufferGeometry().setFromPoints(birnenPos);
  glanzGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(anzahl * 3), 3));
  const glanz = new THREE.Points(glanzGeo, new THREE.PointsMaterial({ size: 0.2, map: glanzTextur(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  const kabel = new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.CatmullRomCurve3(birnenPos).getPoints(900)), new THREE.LineBasicMaterial({ color: 0x0f2414 }));
  dreh.add(kabel, birnen, glanz);
  const phase = birnenPos.map(() => [r() * 6.28, 0.6 + r() * 1.8]);
  const BUNT = [0xff4d4d, 0xffd24d, 0x4dff88, 0x4db8ff, 0xff66d9].map((c) => new THREE.Color(c));
  const WARM = new THREE.Color(0xffc98a);

  const schmuck = new THREE.Group();
  dreh.add(schmuck);
  const spitzeHalter = new THREE.Group();
  spitzeHalter.position.y = H - 0.08;
  dreh.add(spitzeHalter);

  // Kartons mit Schmuck auf dem Boden neben dem Baum, dazu ein weicher Schatten
  const kisten = kistenBauen();
  baum.add(kisten, bodenSchatten());
  // Schnee auf dem Boden rund um den Baum (wächst mit dem Schnee auf den Ästen)
  const bodenSchnee = new THREE.Mesh(new THREE.CircleGeometry(1.55, 48), new THREE.MeshStandardMaterial({ map: glanzTextur(), color: 0xf2f6ff, transparent: true, opacity: 0, depthWrite: false, roughness: 0.9, emissive: 0x2a3340, emissiveIntensity: 0.5 }));
  bodenSchnee.rotation.x = -Math.PI / 2;
  bodenSchnee.position.y = -0.415;
  bodenSchnee.scale.setScalar(1.6);
  baum.add(bodenSchnee);
  const lokalS = V();
  const schnee = {
    menge: schneeMenge,
    // alle Polster bekommen Schnee (fallender Schnee trifft oben mehr als unten)
    zuwachs(d) {
      for (let i = 0; i < polster.length; i++) schneeMenge[i] = Math.min(1, schneeMenge[i] + d * (0.7 + 0.6 * ((i * 7919) % 97) / 97));
    },
    tauen(rate, sek) {
      for (let i = 0; i < polster.length; i++) if (schneeMenge[i] > 0) schneeMenge[i] = Math.max(0, schneeMenge[i] - (schneeMenge[i] * rate + 0.004) * sek);
    },
    mittel() { let x = 0; for (const a of schneeMenge) x += a; return polster.length ? x / polster.length : 0; },
    setzen(wert) { for (let i = 0; i < polster.length; i++) schneeMenge[i] = Math.min(1, wert * (0.8 + 0.4 * (((i * 7919) % 97) / 97))); },
    zeichnen() {
      schneeZeichnen();
      bodenSchnee.material.opacity = Math.min(0.95, schnee.mittel() * 1.4);
    },
    // Besen trifft den Baum an Punkt p (dreh-Koordinaten): Schnee in der Nähe fällt herunter
    schuetteln(p, staerke) {
      let weg = 0;
      polster.forEach((k, i) => {
        const d = k.p.distanceTo(p);
        if (d > 0.7 || schneeMenge[i] < 0.03) return;
        const ab = Math.min(schneeMenge[i], staerke * (1 - d / 0.7));
        schneeMenge[i] -= ab;
        weg += ab;
        for (let j = 0; j < Math.ceil(ab * 6); j++) {
          const t = rieselTeile[rieselNaechst];
          rieselNaechst = (rieselNaechst + 1) % rieselN;
          t.an = true;
          t.p.copy(k.p).add(lokalS.set((Math.random() - 0.5) * 0.08, Math.random() * 0.04, (Math.random() - 0.5) * 0.08));
          t.v.set((Math.random() - 0.5) * 0.5, Math.random() * 0.4, (Math.random() - 0.5) * 0.5);
        }
      });
      return weg;
    },
    rieseln(dt) {
      const pa = rieselGeo.attributes.position;
      let aktiv = false;
      rieselTeile.forEach((t, i) => {
        if (!t.an) return;
        aktiv = true;
        t.v.y -= 3.2 * dt;
        t.v.multiplyScalar(Math.pow(0.4, dt));
        t.p.addScaledVector(t.v, dt);
        if (t.p.y < -0.41) { t.an = false; t.p.set(0, -99, 0); }
        pa.setXYZ(i, t.p.x, t.p.y, t.p.z);
      });
      if (aktiv) pa.needsUpdate = true;
    },
  };

  let lichtModus = 'warm';
  const c = new THREE.Color();
  baum.userData = {
    ...baum.userData, huelle, schmuck, spitzeHalter, kisten, dreh, schnee,
    drehen(w) { dreh.rotation.y += w; },
    setLichter(modus) { lichtModus = modus; },
    setSpitze(typ) {
      spitzeHalter.clear();
      spitzeHalter.add(spitzeBauen(typ));
    },
    tick(zeit) {
      const farben = glanzGeo.attributes.color;
      for (let i = 0; i < anzahl; i++) {
        const [ph, f] = phase[i];
        const hell = lichtModus === 'aus' ? 0 : 0.55 + 0.45 * Math.sin(zeit * f + ph) ** 2;
        c.copy(lichtModus === 'bunt' ? BUNT[i % BUNT.length] : WARM).multiplyScalar(hell);
        farben.setXYZ(i, c.r * 0.55, c.g * 0.55, c.b * 0.55);
        birnen.setColorAt(i, lichtModus === 'aus' ? c.set(0x2a2a20) : c.multiplyScalar(2.2));
      }
      farben.needsUpdate = true;
      birnen.instanceColor.needsUpdate = true;
      spitzeHalter.rotation.y = Math.sin(zeit * 0.4) * 0.15;
    },
  };
  baum.userData.setSpitze('stern');
  return baum;
}

function glanzTextur() {
  return tex('glanz', 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.18, 'rgba(255,255,255,.6)');
    g.addColorStop(0.5, 'rgba(255,255,255,.12)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  });
}

// ---------- Christbaumspitzen ----------
function sternForm(zacken, aussen, innen) {
  const s = new THREE.Shape();
  for (let i = 0; i <= zacken * 2; i++) {
    const a = Math.PI / 2 + (i / (zacken * 2)) * Math.PI * 2;
    const rad = i % 2 ? innen : aussen;
    const x = Math.cos(a) * rad;
    const y = Math.sin(a) * rad;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  return s;
}

function spitzeBauen(typ) {
  const g = new THREE.Group();
  if (typ === 'spitze') {
    const glas = new THREE.MeshPhysicalMaterial({ color: 0xb0101c, metalness: 0.7, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
    const p = [[0.03, 0], [0.06, 0.05], [0.075, 0.1], [0.06, 0.15], [0.035, 0.2], [0.06, 0.26], [0.09, 0.32], [0.07, 0.4], [0.03, 0.46], [0.018, 0.56], [0.012, 0.7], [0, 0.78]];
    g.add(new THREE.Mesh(new THREE.LatheGeometry(p.map(([a, b]) => new THREE.Vector2(a, b)), 48), glas));
    g.position.y = 0.02;
  } else if (typ === 'stroh') {
    const st = strohstern(0.17);
    st.position.y = 0.2;
    g.add(st);
  } else {
    const gold = new THREE.MeshPhysicalMaterial({ color: 0xffc23d, metalness: 1, roughness: 0.18, emissive: 0x6b4500, emissiveIntensity: 0.35 });
    const stern = new THREE.Mesh(new THREE.ExtrudeGeometry(sternForm(5, 0.2, 0.085), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3 }), gold);
    stern.geometry.center();
    stern.position.y = 0.24;
    const stiel = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.12, 12), gold);
    stiel.position.y = 0.06;
    g.add(stern, stiel);
  }
  return g;
}

// ---------- Schmuck ----------
// Jeder Anhänger: Ursprung = Aufhängepunkt am Zweig, das Stück hängt entlang -y.
const goldMat = () => new THREE.MeshPhysicalMaterial({ color: 0xd8b25a, metalness: 1, roughness: 0.3 });
function faden(laenge, farbe = 0xd9c9a3, dicke = 0.0025) {
  const f = new THREE.Mesh(new THREE.CylinderGeometry(dicke, dicke, laenge, 5), new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.9 }));
  f.position.y = -laenge / 2;
  return f;
}
function kappe(y) {
  const g = new THREE.Group();
  const k = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.022, 20), goldMat());
  k.position.y = y - 0.011;
  const oese = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.0022, 6, 16), goldMat());
  oese.position.y = y + 0.006;
  g.add(k, oese);
  return g;
}

function kugel(farbe) {
  const g = new THREE.Group();
  const L = 0.05;
  g.add(faden(L), kappe(-L));
  const r = 0.072;
  const mat = new THREE.MeshPhysicalMaterial({ color: farbe, metalness: 0.85, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3 });
  const k = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat);
  k.position.y = -L - 0.018 - r;
  g.add(k);
  g.userData.schwer = L + 0.02 + r;
  return g;
}

function tropfen(farbe) {
  const g = new THREE.Group();
  const L = 0.05;
  g.add(faden(L), kappe(-L));
  const profil = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const rad = 0.055 * Math.sin(Math.PI * t ** 0.7) * (1 - 0.35 * t) + 0.012 * (1 - t);
    profil.push(new THREE.Vector2(Math.max(0.0005, rad), -t * 0.2));
  }
  profil.push(new THREE.Vector2(0, -0.205));
  const geo = new THREE.LatheGeometry(profil, 64);
  // Rippen wie bei mundgeblasenem Glas
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const z = p.getZ(i);
    const w = Math.atan2(z, x);
    const f = 1 + 0.09 * Math.abs(Math.sin(w * 6));
    p.setX(i, x * f);
    p.setZ(i, z * f);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({ color: farbe, metalness: 0.55, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05 });
  const k = new THREE.Mesh(geo, mat);
  k.position.y = -L - 0.02;
  g.add(k);
  g.userData.schwer = L + 0.1;
  return g;
}

function schleife(farbe) {
  const g = new THREE.Group();
  const L = 0.03;
  g.add(faden(L, 0x8a1d1d));
  const mat = new THREE.MeshPhysicalMaterial({ color: farbe, roughness: 0.55, sheen: 1, sheenRoughness: 0.4, sheenColor: new THREE.Color(farbe).offsetHSL(0, 0, 0.25), side: THREE.DoubleSide });
  const band = (punkte) => {
    const kurve = new THREE.CatmullRomCurve3(punkte.map(([x, y, z]) => V(x, y, z)));
    const geo = new THREE.TubeGeometry(kurve, 48, 0.012, 8, false);
    geo.scale(1, 1, 0.35); // flaches Band
    return new THREE.Mesh(geo, mat);
  };
  const y0 = -L - 0.02;
  g.add(
    band([[0, y0, 0], [0.04, y0 + 0.035, 0.005], [0.085, y0 + 0.02, 0.01], [0.075, y0 - 0.02, 0.008], [0.03, y0 - 0.01, 0.004], [0, y0, 0]]),
    band([[0, y0, 0], [-0.04, y0 + 0.035, 0.005], [-0.085, y0 + 0.02, 0.01], [-0.075, y0 - 0.02, 0.008], [-0.03, y0 - 0.01, 0.004], [0, y0, 0]]),
    band([[0, y0, 0.002], [0.02, y0 - 0.05, 0.004], [0.035, y0 - 0.1, 0.002], [0.05, y0 - 0.14, 0]]),
    band([[0, y0, 0.002], [-0.02, y0 - 0.05, 0.004], [-0.03, y0 - 0.1, 0.002], [-0.045, y0 - 0.145, 0]]),
  );
  const knoten = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), mat);
  knoten.scale.set(1, 1, 0.6);
  knoten.position.y = y0;
  g.add(knoten);
  g.userData.schwer = L + 0.05;
  g.userData.flach = true;
  return g;
}

function strohstern(groesse = 0.11) {
  const g = new THREE.Group();
  const stroh = tex('stroh', 32, 256, (c, w, h) => {
    const r = zufall(11);
    const gr = c.createLinearGradient(0, 0, w, 0);
    gr.addColorStop(0, '#b98d3e'); gr.addColorStop(0.5, '#f1d48c'); gr.addColorStop(1, '#b98d3e');
    c.fillStyle = gr; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(120,80,30,${r() * 0.25})`; c.fillRect(r() * w, 0, 1, h); }
  });
  const mat = new THREE.MeshStandardMaterial({ map: stroh, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) {
    const lang = i % 2 ? groesse * 0.62 : groesse;
    const s = new THREE.Mesh(new THREE.BoxGeometry(groesse * 0.16, lang * 2, 0.003), mat);
    s.rotation.z = (i / 8) * Math.PI;
    s.position.z = (i % 4) * 0.0035;
    // spitz zulaufende Enden: Box an den Enden verjüngen
    const p = s.geometry.attributes.position;
    for (let k = 0; k < p.count; k++) if (Math.abs(p.getY(k)) > lang * 0.9) p.setX(k, p.getX(k) * 0.15);
    g.add(s);
  }
  const knoten = new THREE.Mesh(new THREE.TorusGeometry(groesse * 0.09, 0.004, 6, 20), new THREE.MeshStandardMaterial({ color: 0xa3121b, roughness: 0.7 }));
  knoten.position.z = 0.012;
  g.add(knoten);
  return g;
}
function strohAnhaenger() {
  const g = new THREE.Group();
  const L = 0.04;
  g.add(faden(L, 0xa3121b));
  const s = strohstern(0.1);
  s.position.y = -L - 0.1;
  g.add(s);
  g.userData.schwer = L + 0.1;
  g.userData.flach = true;
  return g;
}

function orange() {
  const g = new THREE.Group();
  const L = 0.04;
  g.add(faden(L, 0xcdb98f));
  const scheibe = tex('orange', 256, 256, (c, w, h) => {
    const r = zufall(5);
    const m = w / 2;
    c.fillStyle = '#9a3d07'; c.beginPath(); c.arc(m, m, m, 0, 7); c.fill();
    c.fillStyle = '#f2c27a'; c.beginPath(); c.arc(m, m, m * 0.9, 0, 7); c.fill();
    const n = 11;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2 + 0.03;
      const a1 = ((i + 1) / n) * Math.PI * 2 - 0.03;
      const gr = c.createRadialGradient(m, m, m * 0.1, m, m, m * 0.85);
      gr.addColorStop(0, '#f7a640'); gr.addColorStop(0.7, '#e87812'); gr.addColorStop(1, '#c95a06');
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(m, m); c.arc(m, m, m * 0.84, a0, a1); c.closePath(); c.fill();
      // Fruchtfleisch-Fasern
      for (let k = 0; k < 30; k++) {
        const a = a0 + r() * (a1 - a0);
        const d = m * (0.2 + r() * 0.6);
        c.strokeStyle = `rgba(255,${190 + r() * 40},${90 + r() * 60},0.35)`;
        c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(m + Math.cos(a) * d, m + Math.sin(a) * d); c.lineTo(m + Math.cos(a) * (d + 8), m + Math.sin(a) * (d + 8)); c.stroke();
      }
    }
    c.fillStyle = '#f2d39c'; c.beginPath(); c.arc(m, m, m * 0.08, 0, 7); c.fill();
  });
  const flaeche = new THREE.MeshPhysicalMaterial({ map: scheibe, roughness: 0.55, emissiveMap: scheibe, emissive: 0xffffff, emissiveIntensity: 0.12, sheen: 0.5, clearcoat: 0.3 });
  const rand = new THREE.MeshStandardMaterial({ color: 0x8f3406, roughness: 0.7 });
  const k = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.008, 48), [rand, flaeche, flaeche]);
  k.rotation.x = Math.PI / 2;
  k.position.y = -L - 0.068;
  g.add(k);
  g.userData.schwer = L + 0.068;
  g.userData.flach = true;
  return g;
}

function zimt() {
  const g = new THREE.Group();
  const L = 0.045;
  g.add(faden(L, 0xcdb98f));
  const rinde = tex('zimt', 64, 256, (c, w, h) => {
    const r = zufall(9);
    c.fillStyle = '#8a4a22'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(${60 + r() * 60},${25 + r() * 25},${10 + r() * 10},${0.4 + r() * 0.4})`; c.fillRect(r() * w, r() * h, 1 + r() * 2, 8 + r() * 40); }
  });
  const ende = tex('zimtende', 64, 64, (c, w) => {
    c.fillStyle = '#6b3415'; c.fillRect(0, 0, w, w);
    c.strokeStyle = '#a65f2c'; c.lineWidth = 3;
    c.beginPath();
    for (let a = 0; a < 14; a += 0.1) { const rr = 2 + a * 2; c.lineTo(32 + Math.cos(a) * rr, 32 + Math.sin(a) * rr); }
    c.stroke();
  });
  const mat = [new THREE.MeshStandardMaterial({ map: rinde, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: ende, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: ende, roughness: 0.9 })];
  const y = -L - 0.022;
  [[0, 0, 0], [0.024, 0.006, 0.012], [-0.022, 0.004, 0.014]].forEach(([dy, dz, x], i) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.19 - i * 0.012, 18), mat);
    s.rotation.z = Math.PI / 2;
    s.position.set(x * 0.3, y + dy * 0.8 - 0.008, dz);
    g.add(s);
  });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.004, 6, 24), new THREE.MeshStandardMaterial({ color: 0xcdb98f, roughness: 0.95 }));
  band.rotation.y = Math.PI / 2;
  band.scale.set(1, 1.1, 0.8);
  band.position.y = y + 0.002;
  g.add(band);
  g.userData.schwer = L + 0.03;
  return g;
}

function zapfen() {
  const g = new THREE.Group();
  const L = 0.04;
  g.add(faden(L, 0xcdb98f));
  const r = zufall(13);
  const hoehe = 0.17;
  const n = 90;
  const schuppe = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  const mesh = new THREE.InstancedMesh(schuppe, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 }), n);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const farbe = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const t = i / n;
    const a = i * 2.39996; // goldener Winkel
    const rad = 0.052 * Math.sin(Math.PI * (0.12 + 0.88 * t)) ** 0.8 + 0.008;
    const y = -L - 0.01 - t * hoehe;
    const raus = V(Math.cos(a), 0, Math.sin(a));
    q.setFromUnitVectors(V(0, 1, 0), raus.clone().add(V(0, 0.55, 0)).normalize());
    const s = 0.012 + 0.016 * Math.sin(Math.PI * (0.15 + 0.85 * t));
    m.compose(raus.clone().multiplyScalar(rad * 0.8).setY(y), q, V(s, s * 1.4, s * 0.45));
    mesh.setMatrixAt(i, m);
    mesh.setColorAt(i, farbe.setHSL(0.07, 0.5, 0.18 + r() * 0.1 + (t > 0.85 ? -0.04 : 0)));
  }
  const kern = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.006, hoehe, 10), new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.9 }));
  kern.position.y = -L - 0.01 - hoehe / 2;
  g.add(kern, mesh);
  g.userData.schwer = L + 0.09;
  return g;
}

// Lebkuchen: ausgestochene Form mit Zuckerguss-Textur auf Vorder- und Rückseite
function lebkuchen(name, form, guss, groesse) {
  const geo = new THREE.ExtrudeGeometry(form, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 24 });
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const w = bb.max.x - bb.min.x;
  const h = bb.max.y - bb.min.y;
  const t = tex(name, 256, 256, (c) => {
    c.fillStyle = '#a5602c'; c.fillRect(0, 0, 256, 256);
    const r = zufall(17);
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${90 + r() * 40},${45 + r() * 20},15,${r() * 0.3})`; c.fillRect(r() * 256, r() * 256, 2, 2); }
    c.save(); c.translate(0, 256); c.scale(256 / w, -256 / h); c.translate(-bb.min.x, -bb.min.y);
    c.strokeStyle = '#fbf6ec'; c.fillStyle = '#fbf6ec'; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = groesse * 0.035;
    guss(c);
    c.restore();
  });
  t.repeat.set(1 / w, 1 / h);
  t.offset.set(-bb.min.x / w, -bb.min.y / h);
  geo.center();
  const vorne = new THREE.MeshStandardMaterial({ map: t, roughness: 0.75 });
  const seite = new THREE.MeshStandardMaterial({ color: 0x8c4a1f, roughness: 0.9 });
  return new THREE.Mesh(geo, [vorne, seite]);
}

function herz() {
  const g = new THREE.Group();
  const L = 0.035;
  g.add(faden(L, 0xb3121f, 0.003));
  const s = new THREE.Shape();
  const k = 0.06;
  s.moveTo(0, -k * 1.35);
  s.bezierCurveTo(-k * 0.4, -k * 0.95, -k * 1.25, -k * 0.5, -k * 1.15, k * 0.25);
  s.bezierCurveTo(-k * 1.05, k * 0.95, -k * 0.2, k * 1.05, 0, k * 0.45);
  s.bezierCurveTo(k * 0.2, k * 1.05, k * 1.05, k * 0.95, k * 1.15, k * 0.25);
  s.bezierCurveTo(k * 1.25, -k * 0.5, k * 0.4, -k * 0.95, 0, -k * 1.35);
  const mesh = lebkuchen('herz', s, (c) => {
    const innen = s.getPoints(60).map((p) => p.clone().multiplyScalar(0.8));
    c.beginPath(); innen.forEach((p, i) => (i ? c.lineTo(p.x, p.y + k * 0.03) : c.moveTo(p.x, p.y + k * 0.03))); c.closePath(); c.stroke();
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; c.beginPath(); c.arc(Math.cos(a) * k * 0.4, Math.sin(a) * k * 0.4 - k * 0.1, k * 0.05, 0, 7); c.fill(); }
  }, k);
  mesh.position.y = -L - k * 1.1;
  g.add(mesh);
  g.userData.schwer = L + 0.07;
  g.userData.flach = true;
  return g;
}

function fisch() {
  const g = new THREE.Group();
  const L = 0.035;
  g.add(faden(L, 0xb3121f, 0.003));
  const k = 0.07;
  const s = new THREE.Shape();
  s.moveTo(-k * 1.2, 0);
  s.bezierCurveTo(-k * 0.8, k * 0.75, k * 0.4, k * 0.7, k * 0.75, k * 0.1);
  s.lineTo(k * 1.25, k * 0.55);
  s.quadraticCurveTo(k * 1.1, 0, k * 1.25, -k * 0.55);
  s.lineTo(k * 0.75, -k * 0.1);
  s.bezierCurveTo(k * 0.4, -k * 0.7, -k * 0.8, -k * 0.75, -k * 1.2, 0);
  const mesh = lebkuchen('fisch', s, (c) => {
    c.beginPath(); c.arc(-k * 0.75, k * 0.12, k * 0.08, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(-k * 0.45, k * 0.45); c.quadraticCurveTo(-k * 0.3, 0, -k * 0.45, -k * 0.45); c.stroke();
    for (let row = -1; row <= 1; row++) for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-k * 0.15 + i * k * 0.22, row * k * 0.22, k * 0.11, -1.2, 1.2); c.stroke(); }
    c.beginPath(); c.moveTo(k * 0.95, k * 0.35); c.lineTo(k * 1.1, 0); c.lineTo(k * 0.95, -k * 0.35); c.stroke();
  }, k);
  // Fisch hängt waagerecht am Rücken
  mesh.position.y = -L - k * 0.62;
  g.add(mesh);
  g.userData.schwer = L + 0.06;
  g.userData.flach = true;
  return g;
}

// ---------- Kartons unter dem Baum ----------
function kartonTextur(name, beschriftung) {
  return tex(name, 512, 256, (c, w, h) => {
    const r = zufall(name.length * 31);
    c.fillStyle = '#b7875a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(${90 + r() * 70},${55 + r() * 45},${25 + r() * 25},${r() * 0.18})`; c.fillRect(r() * w, r() * h, 1 + r() * 3, 1); }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,240,215,0.10)'); g.addColorStop(1, 'rgba(40,20,5,0.18)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (!beschriftung) return;
    // handgeschriebenes Etikett mit gezeichneten Anhängern (wie Wichtelbaumschmuck-Schachteln)
    c.fillStyle = '#3b2412'; c.strokeStyle = '#3b2412';
    c.font = 'italic 46px "Segoe Script", "Brush Script MT", "Snell Roundhand", cursive';
    c.textAlign = 'center';
    c.fillText(beschriftung, w / 2, h * 0.34);
    c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(40, h * 0.55); c.bezierCurveTo(w * 0.3, h * 0.75, w * 0.6, h * 0.45, w - 40, h * 0.62); c.stroke();
    for (let i = 0; i < 7; i++) {
      const x = 70 + i * 62;
      const y = h * 0.55 + Math.sin(i * 1.3) * 16 + 30;
      c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x, y - 8); c.stroke();
      c.fillStyle = 'rgba(230,140,150,0.75)';
      c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill();
      c.beginPath(); c.arc(x, y, 9, 0, 7); c.stroke();
    }
  });
}
function holzTextur() {
  return tex('holz', 256, 64, (c, w, h) => {
    const r = zufall(21);
    c.fillStyle = '#a77846'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(${80 + r() * 40},${45 + r() * 25},20,${0.15 + r() * 0.25})`; c.lineWidth = 1 + r() * 2; const y = r() * h; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 8, w * 0.7, y + (r() - 0.5) * 8, w, y); c.stroke(); }
  });
}

// offener Karton mit aufgeklappten Laschen; b = Breite (x), h = Höhe, t = Tiefe (z)
function karton(b, h, t, beschriftung, laschen = true) {
  const g = new THREE.Group();
  const kraft = new THREE.MeshStandardMaterial({ map: kartonTextur('kraft'), color: 0xd2b08a, roughness: 0.93, envMapIntensity: 0.6 });
  const innen = new THREE.MeshStandardMaterial({ map: kartonTextur('kraft'), color: 0xb9a48c, roughness: 0.95 });
  const etikett = beschriftung ? new THREE.MeshStandardMaterial({ map: kartonTextur('etikett-' + beschriftung, beschriftung), color: 0xd2b08a, roughness: 0.9, envMapIntensity: 0.6 }) : kraft;
  const d = 0.012;
  const wand = (w, hh, aussen) => new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), [innen, innen, kraft, kraft, aussen, innen]);
  const boden = new THREE.Mesh(new THREE.BoxGeometry(b, d, t), innen);
  boden.position.y = d / 2;
  const vorne = wand(b, h, etikett);
  vorne.position.set(0, h / 2, t / 2);
  const hinten = wand(b, h, kraft);
  hinten.position.set(0, h / 2, -t / 2);
  hinten.rotation.y = Math.PI;
  const rechts = wand(t, h, kraft);
  rechts.rotation.y = Math.PI / 2;
  rechts.position.set(b / 2, h / 2, 0);
  const links = wand(t, h, kraft);
  links.rotation.y = -Math.PI / 2;
  links.position.set(-b / 2, h / 2, 0);
  g.add(boden, vorne, hinten, rechts, links);
  if (laschen) {
    const tiefe = Math.min(b, t) * 0.48;
    const lasche = (laenge, pos, achse, winkel) => {
      const gelenk = new THREE.Group();
      gelenk.position.set(...pos);
      const m = new THREE.Mesh(new THREE.BoxGeometry(achse === 'x' ? laenge : d, tiefe, achse === 'x' ? d : laenge), kraft);
      m.position.y = tiefe / 2;
      gelenk.add(m);
      gelenk.rotation[achse === 'x' ? 'x' : 'z'] = winkel;
      return gelenk;
    };
    g.add(
      lasche(b, [0, h, t / 2], 'x', 1.95),
      lasche(b, [0, h, -t / 2], 'x', -1.75),
      lasche(t, [b / 2, h, 0], 'z', -2.0),
      lasche(t, [-b / 2, h, 0], 'z', 1.85),
    );
  }
  g.userData.innen = { b: b - 2 * d, t: t - 2 * d, boden: d + h * 0.55 };
  g.add(seidenpapier(b - 2 * d, t - 2 * d, d + h * 0.55, beschriftung === 'Lebkuchen' ? 0xb3121f : 0xf1ede4));
  return g;
}

// zerknülltes Seidenpapier als Polster: der Schmuck liegt obenauf und schaut aus dem Karton
function seidenpapier(b, t, y, farbe) {
  const geo = new THREE.PlaneGeometry(b * 1.04, t * 1.04, 24, 18);
  const r = zufall(Math.round(b * 1000));
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, (Math.sin(p.getX(i) * 40 + r() * 2) * Math.cos(p.getY(i) * 37) * 0.012) + r() * 0.014);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: farbe, roughness: 0.95, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = y;
  return m;
}

// flache Holzkiste aus Latten
function holzkiste(b, h, t) {
  const g = new THREE.Group();
  const holz = new THREE.MeshStandardMaterial({ map: holzTextur(), roughness: 0.8 });
  const d = 0.018;
  const latte = (w, hh, tt, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, tt), holz); m.position.set(x, y, z); g.add(m); };
  latte(b, d, t, 0, d / 2, 0);
  for (const y of [h * 0.3, h * 0.78]) {
    latte(b, h * 0.36, d, 0, y, t / 2);
    latte(b, h * 0.36, d, 0, y, -t / 2);
    latte(d, h * 0.36, t, b / 2, y, 0);
    latte(d, h * 0.36, t, -b / 2, y, 0);
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) latte(0.03, h, 0.03, x * (b / 2 - 0.006), h / 2, z * (t / 2 - 0.006));
  // Holzwolle als Polster
  const wolle = seidenpapier(b - 2 * d, t - 2 * d, h * 0.42, 0xc9a25e);
  wolle.material.roughness = 1;
  g.add(wolle);
  g.userData.innen = { b: b - 2 * d, t: t - 2 * d, boden: h * 0.42 };
  return g;
}

// Schmuckstück, wie es in der Kiste liegt (ohne Faden, auf den Boden gestellt)
function liegend(typ, farbe, drehung = [0, 0, 0], skala = 0.62) {
  const a = anhaenger(typ, farbe);
  const inh = a.children[0];
  inh.remove(inh.children[0]); // Faden
  a.rotation.set(...drehung);
  a.scale.setScalar(skala);
  const w = new THREE.Group();
  w.add(a);
  w.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(a);
  a.position.set(-(bb.min.x + bb.max.x) / 2, -bb.min.y, -(bb.min.z + bb.max.z) / 2);
  w.userData.kistenTyp = typ;
  w.userData.kistenFarbe = farbe;
  w.userData.groesse = bb.getSize(V());
  return w;
}
// Gegenstände in einem Raster in die Kiste legen
function einraeumen(kiste, teile, { x0 = -0.5, x1 = 0.5, spalten, hoehe = 0, zufaellig = 0.3 } = {}) {
  const r = zufall(teile.length * 7 + 3);
  const { b, t, boden } = kiste.userData.innen;
  const zeilen = Math.ceil(teile.length / spalten);
  teile.forEach((w, i) => {
    const sp = i % spalten;
    const ze = Math.floor(i / spalten);
    const x = (x0 + (x1 - x0) * ((sp + 0.5) / spalten)) * b;
    const z = (-0.5 + (ze + 0.5) / zeilen) * t * 0.92;
    w.position.set(x + (r() - 0.5) * 0.01, boden + hoehe, z + (r() - 0.5) * 0.01);
    w.rotation.y = (r() - 0.5) * zufaellig;
    kiste.add(w);
  });
}

function kistenBauen() {
  const alle = new THREE.Group();
  const boden = -0.42;
  const flach = [-Math.PI / 2, 0, 0];

  // großer Karton: Kugeln in allen Farben (wie im Einsatz) und Glastropfen
  const gross = karton(0.82, 0.3, 0.58, 'Christbaumkugeln');
  const einsatz = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.54), new THREE.MeshPhysicalMaterial({ color: 0x9e1520, roughness: 0.45, clearcoat: 0.4 }));
  einsatz.position.set(-0.14, gross.userData.innen.boden + 0.015, 0);
  gross.add(einsatz);
  einraeumen(gross, FARBEN.concat(FARBEN.slice(0, 4)).map(([f]) => liegend('kugel', f)), { x0: -0.48, x1: 0.12, spalten: 4, hoehe: 0.03 });
  einraeumen(gross, ['#b3121f', '#c9971c', '#1f4fa8', '#c9ced6'].map((f) => liegend('tropfen', f, [0, 0, Math.PI / 2])), { x0: 0.16, x1: 0.48, spalten: 1, hoehe: 0 });
  gross.position.set(1.3, boden, 0.62);
  gross.rotation.y = -0.45;

  // Kraftpapier-Schachtel: Schleifen und Strohsterne
  const schachtel = karton(0.52, 0.24, 0.42, 'Weihnachtsschmuck');
  einraeumen(schachtel, ['#b3121f', '#c9971c', '#1d6b3a'].map((f) => liegend('schleife', f, flach)), { x0: -0.5, x1: 0, spalten: 1 });
  einraeumen(schachtel, [0, 1, 2].map(() => liegend('stroh', undefined, flach)), { x0: 0, x1: 0.5, spalten: 1, hoehe: 0.004 });
  schachtel.position.set(-1.3, boden, 0.6);
  schachtel.rotation.y = 0.5;

  // Holzkiste mit Naturschmuck
  const kiste = holzkiste(0.6, 0.16, 0.38);
  einraeumen(kiste, [liegend('orange', undefined, flach), liegend('orange', undefined, flach), liegend('zimt'), liegend('zapfen', undefined, [0, 0, Math.PI / 2]), liegend('zapfen', undefined, [0, 0, Math.PI / 2.2]), liegend('zimt')], { spalten: 3 });
  kiste.position.set(-0.5, boden, 1.18);
  kiste.rotation.y = 0.15;

  // kleine Schachtel mit Lebkuchen
  const klein = karton(0.36, 0.17, 0.3, 'Lebkuchen', false);
  einraeumen(klein, [liegend('herz', undefined, flach), liegend('fisch', undefined, flach)], { spalten: 2, hoehe: 0.004 });
  klein.position.set(0.5, boden, 1.2);
  klein.rotation.y = -0.2;

  // gut greifbar: Kartons etwas größer als maßstäblich, nach außen gerückt
  for (const k of [gross, schachtel, kiste, klein]) { k.scale.setScalar(1.35); k.position.x *= 1.12; k.position.z *= 1.08; }
  alle.add(gross, schachtel, kiste, klein);
  return alle;
}

function bodenSchatten() {
  const t = tex('schatten', 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(0.6, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(0, -0.418, 0.45);
  return m;
}

const BAUER = { kugel, tropfen, schleife, stroh: strohAnhaenger, orange, zimt, zapfen, herz, fisch };
export function anhaenger(typ, farbe) {
  const inhalt = (BAUER[typ] || kugel)(farbe || '#b3121f');
  // gut sichtbar am Baum: alles etwas größer als maßstäblich
  const g = new THREE.Group();
  inhalt.scale.setScalar(1.55);
  g.add(inhalt);
  g.userData.schwer = (inhalt.userData.schwer || 0.1) * 1.55;
  g.userData.flach = inhalt.userData.flach;
  g.userData.typ = typ;
  g.userData.farbe = farbe;
  g.traverse((o) => { if (o.isMesh) o.userData.anhaenger = g; });
  return g;
}

// ---------- Vorschaubilder für die Kisten (eigener kleiner Renderer, danach freigegeben) ----------
const bilder = new Map();
let bildRenderer = null;
function bildchen(typ, farbe) {
  const key = typ + (farbe || '');
  if (bilder.has(key)) return bilder.get(key);
  if (!bildRenderer) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setSize(140, 140, false);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    const s = new THREE.Scene();
    s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
    const l = new THREE.DirectionalLight(0xfff1dd, 2.2);
    l.position.set(2, 3, 4);
    s.add(l, new THREE.AmbientLight(0xffffff, 0.3));
    bildRenderer = { r, s, cam: new THREE.PerspectiveCamera(28, 1, 0.01, 10) };
  }
  // zweiten WebGL-Kontext nach kurzer Ruhe wieder freigeben
  clearTimeout(bildRenderer.timer);
  bildRenderer.timer = setTimeout(() => { bildRenderer.r.dispose(); bildRenderer.r.forceContextLoss(); bildRenderer = null; }, 5000);
  const { r, s, cam } = bildRenderer;
  const obj = anhaenger(typ, farbe);
  obj.children[0].children[0].visible = false; // Faden ausblenden
  if (obj.userData.flach) obj.rotation.y = -0.35;
  s.add(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const mitte = box.getCenter(V());
  const groesse = box.getSize(V()).length();
  cam.position.copy(mitte).add(V(0, groesse * 0.25, groesse * 2.1));
  cam.lookAt(mitte);
  r.render(s, cam);
  const url = r.domElement.toDataURL('image/png');
  s.remove(obj);
  bilder.set(key, url);
  return url;
}

// ---------- Zustand ----------
const LEER = { t: 0, spitze: 'stern', lichter: 'warm', deko: [] };
function laden() {
  try { return { ...LEER, ...JSON.parse(localStorage.getItem(SPEICHER) || 'null') }; } catch { return { ...LEER }; }
}

// Zufällige, gleichmäßig verteilte Anordnung (Startschmuck und Knopf „Zufällig schmücken“)
function zufallsDeko(seed = Date.now()) {
  const r = zufall(seed);
  const deko = [];
  const satz = [['kugel', '#b3121f'], ['kugel', '#c9971c'], ['kugel', '#b3121f'], ['tropfen', '#b3121f'], ['stroh'], ['orange'], ['zimt'], ['zapfen'], ['schleife', '#b3121f'], ['herz'], ['fisch'], ['kugel', '#c9ced6']];
  const n = 38;
  for (let i = 0; i < n; i++) {
    const t = (i + r() * 0.8) / n;
    const y = 0.35 + (1 - Math.sqrt(1 - t)) * 0 + t * (H - 0.9); // gleichmäßig nach Höhe
    const a = i * 2.39996 + r() * 0.4;
    const rad = silhouette(y) * 0.86;
    const [typ, farbe] = satz[Math.floor(r() * satz.length)];
    deko.push({ t: typ, c: farbe, p: [Math.cos(a) * rad, y, Math.sin(a) * rad].map((v) => Math.round(v * 1000) / 1000) });
  }
  return deko;
}

// ---------- Steuerung: Ziehen, Pendelphysik, Kisten-Panel ----------
export function baumSteuern({ canvas, camera, baum, istFokus, aktiv }) {
  const { huelle, schmuck, kisten, dreh, schnee } = baum.userData;
  let st = laden();
  if (!st.t) st = { ...LEER, deko: zufallsDeko(42) };
  let panelEl = null;
  let timer = null;
  let status = '';

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const strahl = (x, y) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray;
  };
  const trifftBaum = (x, y) => {
    if (!istFokus()) return null;
    const hit = strahl(x, y).intersectObject(huelle, false)[0];
    if (!hit) return null;
    const p = dreh.worldToLocal(hit.point.clone());
    if (p.y < 0.12 || p.y > H - 0.35) return null;
    return p;
  };

  // Anhänger an einen Punkt (Baum-Koordinaten) hängen
  function aufhaengen(o, p) {
    o.position.copy(p);
    o.userData.haken = p.clone();
    o.userData.m = null; // Pendel neu starten
    o.userData.gier = Math.atan2(p.x, p.z) + (Math.random() - 0.5) * 0.6; // flache Stücke zeigen nach außen
    if (!o.parent) schmuck.add(o);
  }
  function neuAufbauen() {
    schmuck.clear();
    for (const d of st.deko) {
      const o = anhaenger(d.t, d.c);
      aufhaengen(o, V(...d.p));
    }
    baum.userData.setSpitze(st.spitze);
    baum.userData.setLichter(st.lichter);
  }
  function merken() {
    st.deko = schmuck.children.filter((o) => !o.userData.faellt).map((o) => ({ t: o.userData.typ, c: o.userData.farbe, p: o.userData.haken.toArray().map((v) => Math.round(v * 1000) / 1000) }));
    speichern();
  }
  function speichern() {
    st.t = Date.now();
    try { localStorage.setItem(SPEICHER, JSON.stringify(st)); } catch {}
    zeigeStatus('speichert …');
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const r = await fetch('/api/settings', { method: 'PUT', credentials: 'same-origin', body: JSON.stringify({ baum: st }) }).catch(() => null);
      zeigeStatus(r?.ok ? '✓ im Konto gespeichert' : 'auf diesem Gerät gespeichert');
    }, 700);
  }
  function zeigeStatus(s) {
    status = s;
    const el = panelEl?.querySelector('.deko-status');
    if (el) el.textContent = s;
  }
  neuAufbauen();
  // Stand aus dem Konto (neuerer gewinnt)
  fetch('/api/settings', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((r) => {
    const konto = r?.einstellungen?.baum;
    if (konto && (konto.t || 0) > (st.t || 0)) {
      st = { ...LEER, ...konto };
      try { localStorage.setItem(SPEICHER, JSON.stringify(st)); } catch {}
      neuAufbauen();
      panelZeichnen();
    }
  }).catch(() => {});

  // ----- Schnee auf dem Baum: wächst mit dem Schneefall der Seite, der Besen schüttelt ihn ab -----
  const SCHNEE_SPEICHER = 'mawi-baum-schnee';
  try { schnee.setzen(Number(localStorage.getItem(SCHNEE_SPEICHER)) || 0); } catch {}
  schnee.zeichnen();
  let schneeSichern = 0;
  addEventListener('mawi-schnee-takt', (e) => {
    const { sek, fuell, schmelz } = e.detail;
    schnee.zuwachs(sek / fuell);
    if (schmelz) schnee.tauen(schmelz, sek);
    schnee.zeichnen();
    if ((schneeSichern += sek) > 10) {
      schneeSichern = 0;
      try { localStorage.setItem(SCHNEE_SPEICHER, schnee.mittel().toFixed(3)); } catch {}
    }
  });
  addEventListener('mawi-schnee-aus', () => {
    schnee.setzen(0);
    schnee.zeichnen();
    try { localStorage.removeItem(SCHNEE_SPEICHER); } catch {}
  });
  const stoss = V();
  addEventListener('mawi-besen', (e) => {
    if (!istFokus()) return;
    e.detail.baumRest = schnee.mittel();
    const { x, y, tempo } = e.detail;
    const hit = strahl(x, y).intersectObject(huelle, false)[0];
    if (!hit) return;
    const p = dreh.worldToLocal(hit.point.clone());
    const weg = schnee.schuetteln(p, 0.35 + Math.min(tempo, 2500) / 2000);
    // der Ast federt: Schmuck in der Nähe schaukelt mit
    dreh.getWorldScale(skala);
    for (const o of schmuck.children) {
      const u = o.userData;
      if (!u.mp || u.faellt || u.haken.distanceTo(p) > 0.6) continue;
      stoss.set(Math.random() - 0.5, Math.random() * 0.3, Math.random() - 0.5).multiplyScalar(0.035 * skala.x);
      u.mp.sub(stoss);
    }
    if (weg > 0) schnee.zeichnen();
    aktiv();
  });

  // ----- Ziehen -----
  let zug = null; // { o, neu, geist }
  function geistZeigen(url, x, y) {
    if (!zug.geist) {
      zug.geist = document.createElement('img');
      zug.geist.className = 'deko-geist';
      zug.geist.alt = '';
      zug.geist.src = url;
      document.body.append(zug.geist);
    }
    zug.geist.style.transform = `translate(${x - 35}px, ${y - 35}px)`;
  }
  function bewegen(x, y) {
    aktiv();
    const p = trifftBaum(x, y);
    if (p) {
      zug.geist?.classList.add('weg');
      aufhaengen(zug.o, p);
      zug.o.visible = true;
    } else {
      if (zug.o.parent) schmuck.remove(zug.o);
      geistZeigen(bildchen(zug.o.userData.typ, zug.o.userData.farbe), x, y);
      zug.geist.classList.remove('weg');
    }
    canvas.classList.toggle('deko-ziel', !!p);
  }
  function ablegen() {
    canvas.classList.remove('deko-ziel');
    if (zug.geist) {
      const g = zug.geist;
      g.classList.add('weg', 'fallen');
      setTimeout(() => g.remove(), 400);
    }
    zug = null;
    merken();
  }
  function ziehenStarten(o, e, quelle) {
    zug = { o };
    quelle.setPointerCapture?.(e.pointerId);
    const move = (ev) => zug && bewegen(ev.clientX, ev.clientY);
    const up = () => {
      quelle.removeEventListener('pointermove', move);
      quelle.removeEventListener('pointerup', up);
      quelle.removeEventListener('pointercancel', up);
      if (zug) ablegen();
    };
    quelle.addEventListener('pointermove', move);
    quelle.addEventListener('pointerup', up);
    quelle.addEventListener('pointercancel', up);
    bewegen(e.clientX, e.clientY);
  }

  // Klick auf vorhandenen Schmuck: greifen (zum Umhängen oder Abnehmen)
  // Schmuckstück aus einer Kiste unter dem Strahl (liefert die Gruppe mit kistenTyp)
  const ausKiste = (x, y) => {
    let o = strahl(x, y).intersectObject(kisten, true)[0]?.object;
    while (o && !o.userData.kistenTyp) o = o.parent;
    return o || null;
  };
  let angehoben = null;
  function greifen(e) {
    if (!istFokus()) return false;
    const hit = strahl(e.clientX, e.clientY).intersectObjects(schmuck.children, true).find((h) => h.object.userData.anhaenger && !h.object.userData.anhaenger.userData.faellt);
    if (hit) {
      e.preventDefault();
      ziehenStarten(hit.object.userData.anhaenger, e, canvas);
      return true;
    }
    const k = ausKiste(e.clientX, e.clientY);
    if (!k) return false;
    e.preventDefault();
    ziehenStarten(anhaenger(k.userData.kistenTyp, k.userData.kistenFarbe), e, canvas);
    return true;
  }
  canvas.addEventListener('pointermove', (e) => {
    if (zug || !istFokus() || e.buttons) return;
    const hit = strahl(e.clientX, e.clientY).intersectObjects(schmuck.children, true)[0];
    const k = hit ? null : ausKiste(e.clientX, e.clientY);
    // Stück in der Kiste leicht anheben, wenn die Maus darauf zeigt
    if (angehoben !== k) {
      if (angehoben) angehoben.position.y -= 0.035;
      if (k) k.position.y += 0.035;
      angehoben = k;
    }
    canvas.classList.toggle('deko-greifen', !!(hit || k));
  });

  // ----- Pendelphysik -----
  const g = V();
  const hw = V();
  const lokal = V();
  const unten = V(0, -1, 0);
  const q = new THREE.Quaternion();
  const qGier = new THREE.Quaternion();
  const skala = V();
  let drehZiel = 0;
  function tick(dt) {
    if (!dt || !baum.parent?.parent?.visible) return;
    schnee.rieseln(dt);
    if (drehZiel) {
      const schritt = drehZiel * Math.min(1, dt * 4);
      dreh.rotation.y += schritt;
      drehZiel -= schritt;
      if (Math.abs(drehZiel) < 1e-3) drehZiel = 0;
    }
    dreh.updateWorldMatrix(true, false);
    baum.getWorldScale(skala);
    const s = skala.x;
    g.set(0, -17 * s, 0);
    const daempf = Math.pow(0.12, dt);
    for (const o of [...schmuck.children]) {
      const u = o.userData;
      if (u.faellt) {
        u.faellt.v -= 9 * dt;
        o.position.y += u.faellt.v * dt;
        o.rotation.z += u.faellt.dreh * dt;
        if ((u.faellt.zeit += dt) > 0.9) schmuck.remove(o);
        continue;
      }
      const Lw = (u.schwer || 0.1) * s;
      hw.copy(u.haken).applyMatrix4(dreh.matrixWorld);
      if (!u.m) { u.m = hw.clone().addScaledVector(unten, Lw); u.mp = u.m.clone(); u.gw = 0; }
      const vx = (u.m.x - u.mp.x) * daempf;
      const vy = (u.m.y - u.mp.y) * daempf;
      const vz = (u.m.z - u.mp.z) * daempf;
      u.mp.copy(u.m);
      u.m.x += vx + g.x * dt * dt;
      u.m.y += vy + g.y * dt * dt;
      u.m.z += vz + g.z * dt * dt;
      u.m.sub(hw).setLength(Lw).add(hw);
      lokal.copy(u.m);
      dreh.worldToLocal(lokal).sub(u.haken).normalize();
      q.setFromUnitVectors(unten, lokal);
      // leichtes Drehen um den Faden, federt zur Ausgangsrichtung zurück
      u.gw = (u.gw || 0) * Math.pow(0.5, dt) + (Math.random() - 0.5) * dt * 0.6;
      qGier.setFromAxisAngle(V(0, 1, 0), (u.gier || 0) + u.gw);
      o.quaternion.copy(q).multiply(qGier);
    }
  }

  // ----- Kisten-Panel -----
  function panelZeichnen() {
    if (!panelEl) return;
    panelEl.innerHTML = `
      <div class="deko-zeile"><span>Spitze</span><div class="deko-wahl">${SPITZEN.map(([id, n]) => `<button class="chip${st.spitze === id ? ' on' : ''}" data-spitze="${id}">${n}</button>`).join('')}</div></div>
      <div class="deko-zeile"><span>Lichter</span><div class="deko-wahl">${LICHTER.map(([id, n]) => `<button class="chip${st.lichter === id ? ' on' : ''}" data-lichter="${id}">${n}</button>`).join('')}</div></div>
      <div class="deko-zeile aktionen"><button class="chip" data-aktion="links" aria-label="Baum nach links drehen" title="Baum drehen">⟲</button><button class="chip" data-aktion="rechts" aria-label="Baum nach rechts drehen" title="Baum drehen">⟳</button><button class="chip" data-aktion="zufall">Zufällig schmücken</button><button class="chip" data-aktion="leer">Alles abnehmen</button></div>
      <ul class="deko-tipps">
        <li>Greif Schmuck aus den Kartons unter dem Baum und zieh ihn auf die Zweige.</li>
        <li>Neben dem Baum ziehen (oder ⟲ ⟳) dreht ihn – so schmückst du auch die Seiten und hinten.</li>
        <li>Zum Abnehmen ein Stück vom Baum wegziehen.</li>
      </ul>
      <small class="muted deko-status">${status}</small>`;
  }
  function panel(el) {
    panelEl = el;
    panelZeichnen();
    el.addEventListener('pointermove', aktiv, { passive: true });
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      aktiv();
      if (b.dataset.spitze) {
        st.spitze = b.dataset.spitze;
        baum.userData.setSpitze(st.spitze);
        speichern(); panelZeichnen();
      } else if (b.dataset.lichter) {
        st.lichter = b.dataset.lichter;
        baum.userData.setLichter(st.lichter);
        speichern(); panelZeichnen();
      } else if (b.dataset.aktion === 'links' || b.dataset.aktion === 'rechts') {
        drehZiel += (b.dataset.aktion === 'links' ? -1 : 1) * Math.PI / 3;
      } else if (b.dataset.aktion === 'zufall') {
        st.deko = zufallsDeko();
        neuAufbauen(); speichern();
      } else if (b.dataset.aktion === 'leer') {
        for (const o of schmuck.children) o.userData.faellt = { v: 0, zeit: Math.random() * -0.4, dreh: (Math.random() - 0.5) * 6 };
        st.deko = [];
        speichern();
      }
    });
  }

  return { greifen, tick, panel };
}
