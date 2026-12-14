// Interaktives 3D-Kristallgitter (Three.js) für Hero und Login.
import * as THREE from './vendor/three.module.min.js';
import { OrbitControls } from './vendor/OrbitControls.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const H = Math.sqrt(3) / 2;
const C_A = Math.sqrt(8 / 3); // ideales c/a der hdp-Packung

export const STRUKTUREN = {
  kfz: {
    name: 'kfz (fcc)', beispiel: 'Cu, Al, Ni, Au', kz: 12, packung: '74 %',
    zelle: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    basis: [[0, 0, 0, 0], [0.5, 0.5, 0, 0], [0.5, 0, 0.5, 0], [0, 0.5, 0.5, 0]],
  },
  krz: {
    name: 'krz (bcc)', beispiel: 'α-Fe, Cr, W', kz: 8, packung: '68 %',
    zelle: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    basis: [[0, 0, 0, 0], [0.5, 0.5, 0.5, 0]],
  },
  hdp: {
    name: 'hdp (hcp)', beispiel: 'Mg, Ti, Zn', kz: 12, packung: '74 %',
    zelle: [[1, 0, 0], [-0.5, H, 0], [0, 0, C_A]],
    basis: [[0, 0, 0, 0], [1 / 3, 2 / 3, 0.5, 0]],
  },
  diamant: {
    name: 'Diamant', beispiel: 'C, Si, Ge', kz: 4, packung: '34 %',
    zelle: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    basis: [
      [0, 0, 0, 0], [0.5, 0.5, 0, 0], [0.5, 0, 0.5, 0], [0, 0.5, 0.5, 0],
      [0.25, 0.25, 0.25, 0], [0.75, 0.75, 0.25, 0], [0.75, 0.25, 0.75, 0], [0.25, 0.75, 0.75, 0],
    ],
  },
  nacl: {
    name: 'NaCl (B1)', beispiel: 'NaCl, MgO, TiC', kz: 6, packung: '—',
    zelle: [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
    basis: [
      [0, 0, 0, 0], [0.5, 0.5, 0, 0], [0.5, 0, 0.5, 0], [0, 0.5, 0.5, 0],
      [0.5, 0, 0, 1], [0, 0.5, 0, 1], [0, 0, 0.5, 1], [0.5, 0.5, 0.5, 1],
    ],
  },
};

const FARBEN = [0x5eead4, 0x818cf8];

function aufbauen(s, n) {
  const [a, b, c] = s.zelle.map((v) => new THREE.Vector3(...v));
  const atome = [];
  const eps = 1e-6;
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= n; j++)
      for (let k = 0; k <= n; k++)
        for (const [x, y, z, art] of s.basis) {
          const f = [i + x, j + y, k + z];
          if (f.some((v) => v > n + eps)) continue;
          const p = a.clone().multiplyScalar(f[0]).add(b.clone().multiplyScalar(f[1])).add(c.clone().multiplyScalar(f[2]));
          atome.push({ p, art });
        }
  const mitte = a.clone().add(b).add(c).multiplyScalar(n / 2);
  atome.forEach((t) => t.p.sub(mitte));

  let dmin = Infinity;
  for (let i = 0; i < atome.length; i++)
    for (let j = i + 1; j < atome.length; j++) dmin = Math.min(dmin, atome[i].p.distanceTo(atome[j].p));
  const bindungen = [];
  for (let i = 0; i < atome.length; i++)
    for (let j = i + 1; j < atome.length; j++)
      if (atome[i].p.distanceTo(atome[j].p) < dmin * 1.05) bindungen.push([atome[i].p, atome[j].p]);

  // Kanten der mittleren Elementarzelle
  const o = a.clone().add(b).add(c).multiplyScalar(Math.floor(n / 2)).sub(mitte);
  const ecken = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) =>
    o.clone().add(a.clone().multiplyScalar(x)).add(b.clone().multiplyScalar(y)).add(c.clone().multiplyScalar(z)))));
  const kanten = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];

  return { atome, bindungen, dmin, kanten: kanten.map(([i, j]) => [ecken[i], ecken[j]]), radius: mitte.length() * 1.15 };
}

export function initLattice(canvas, { struktur = 'kfz', zellen = 3, interaktiv = true, versatz = true, onChange } = {}) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.style.display = 'none';
    return { setStruktur() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.fog = new THREE.Fog(0x060a13, 6, 16);

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const licht = new THREE.DirectionalLight(0xffffff, 1.6);
  licht.position.set(4, 6, 5);
  scene.add(licht, new THREE.AmbientLight(0x8899ff, 0.3));

  const halter = new THREE.Group();
  scene.add(halter);
  let gitter = null;
  let radius = 3;
  let skalaZiel = 1;
  let wechsel = null;

  const reduziert = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enabled = interaktiv;
  controls.autoRotate = !reduziert;
  controls.autoRotateSpeed = 0.7;

  function erstellen(name) {
    const s = STRUKTUREN[name];
    const { atome, bindungen, dmin, kanten, radius: r } = aufbauen(s, zellen);
    const g = new THREE.Group();
    const atomR = dmin * 0.24;

    for (const art of [0, 1]) {
      const liste = atome.filter((t) => t.art === art);
      if (!liste.length) continue;
      const mesh = new THREE.InstancedMesh(
        new THREE.SphereGeometry(art === 1 ? atomR * 1.35 : atomR, 32, 24),
        new THREE.MeshPhysicalMaterial({ color: FARBEN[art], metalness: 0.15, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.15 }),
        liste.length,
      );
      const m = new THREE.Matrix4();
      liste.forEach((t, i) => mesh.setMatrixAt(i, m.makeTranslation(t.p.x, t.p.y, t.p.z)));
      g.add(mesh);
    }

    const zyl = new THREE.CylinderGeometry(atomR * 0.18, atomR * 0.18, 1, 8, 1, true);
    const bonds = new THREE.InstancedMesh(zyl, new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.35, roughness: 0.6 }), bindungen.length);
    const up = new THREE.Vector3(0, 1, 0);
    const m = new THREE.Matrix4();
    bindungen.forEach(([p, q], i) => {
      const dir = q.clone().sub(p);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
      m.compose(p.clone().add(q).multiplyScalar(0.5), quat, new THREE.Vector3(1, dir.length(), 1));
      bonds.setMatrixAt(i, m);
    });
    g.add(bonds);

    const linien = new THREE.BufferGeometry().setFromPoints(kanten.flat());
    g.add(new THREE.LineSegments(linien, new THREE.LineBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 })));

    radius = r;
    onChange?.({ id: name, ...s, atome: atome.length });
    return g;
  }

  function entsorgen(g) {
    g.traverse((o) => {
      o.geometry?.dispose();
      o.material?.dispose();
    });
  }

  function groesse() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const breit = versatz && camera.aspect > 1.15;
    const dist = (radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * (camera.aspect < 1 ? 1.25 / camera.aspect : 1) * (breit ? 1.2 : 1.3);
    camera.position.setLength(dist);
    if (camera.position.lengthSq() === 0) camera.position.set(dist * 0.6, dist * 0.35, dist * 0.7);
    camera.updateProjectionMatrix();
    // Text links, Kristall rechts
    camera.clearViewOffset();
    if (breit) camera.setViewOffset(w, h, -w * 0.18, 0, w, h);
    else if (versatz && camera.aspect < 0.9) camera.setViewOffset(w, h, 0, h * 0.22, w, h);
    scene.fog.near = dist - radius;
    scene.fog.far = dist + radius * 2;
  }

  function setStruktur(name) {
    if (!STRUKTUREN[name]) return;
    if (!gitter) {
      gitter = erstellen(name);
      halter.add(gitter);
      camera.position.set(1, 0.55, 1.2);
      groesse();
      return;
    }
    wechsel = name;
    skalaZiel = 0;
  }

  const uhr = new THREE.Clock();
  function frame() {
    const t = uhr.getElapsedTime();
    const s = halter.scale.x + (skalaZiel - halter.scale.x) * 0.15;
    halter.scale.setScalar(Math.max(s, 0.001));
    if (wechsel && s < 0.02) {
      halter.remove(gitter);
      entsorgen(gitter);
      gitter = erstellen(wechsel);
      halter.add(gitter);
      wechsel = null;
      skalaZiel = 1;
      groesse();
    }
    if (!reduziert) halter.position.y = Math.sin(t * 0.8) * 0.05;
    controls.update();
    renderer.render(scene, camera);
  }

  // Nur rendern, wenn sichtbar (spart Akku)
  let laeuft = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !laeuft) renderer.setAnimationLoop(frame);
    else if (!e.isIntersecting && laeuft) renderer.setAnimationLoop(null);
    laeuft = e.isIntersecting;
  }).observe(canvas);
  new ResizeObserver(groesse).observe(canvas);

  setStruktur(struktur);
  return { setStruktur };
}
