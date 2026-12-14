// Schnee über dem Hero: Flocken in Tiefenebenen (Wind, Maus-Böen), Schneedecken auf den Oberkanten
// von Karten und Knöpfen (Höhenfeld mit Schüttwinkel – zu steiler Schnee rutscht ab und fällt über
// die Kante). Zwei Mengen zum Einstellen am Besen:
//   „kurz“ – Schnee bleibt dünn liegen und taut schnell wieder weg, keine Erinnerung
//   „viel“ – Schnee türmt sich zu hohen Wehen auf (bis alles zugeschneit ist); alle 20 min Bitte zu kehren
const KEHREN_NACH = 20 * 60 * 1000;
const SPEICHER = 'mawi-schnee';
const ZELLE = 2; // px pro Zelle im Höhenfeld
const MODI = {
  // faktor: Höhe gegenüber der Grundhöhe · fuell: Sekunden bis voll · schmelz: Tau-Rate (1/s) · schuett: px Höhe pro Zelle
  kurz: { faktor: 1, fuell: 300, schmelz: 1 / 150, schuett: 1.15, erinnern: false },
  viel: { faktor: 7, fuell: 3600, schmelz: 0, schuett: 2.3, erinnern: true }, // nasser Pappschnee hält steilere Hänge
};
export const SCHNEE_MENGEN = Object.keys(MODI);

// Saison: 20. November bis 10. Januar
export function istAdvent(d = new Date()) {
  const m = d.getMonth();
  const t = d.getDate();
  return (m === 10 && t >= 20) || m === 11 || (m === 0 && t <= 10);
}

const lesen = () => { try { return JSON.parse(localStorage.getItem(SPEICHER) || 'null') || {}; } catch { return {}; } };
const schreiben = (d) => { try { localStorage.setItem(SPEICHER, JSON.stringify(d)); } catch {} };

export function initSchnee(hero, { menge = 'viel', aendern } = {}) {
  let modus = MODI[menge] || MODI.viel;
  let mengeJetzt = MODI[menge] ? menge : 'viel';
  const canvas = document.createElement('canvas');
  canvas.className = 'schnee-ebene';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.append(canvas);
  const ctx = canvas.getContext('2d');

  const knopf = document.createElement('button');
  knopf.className = 'besen-knopf';
  knopf.type = 'button';
  knopf.title = 'Schnee kehren';
  knopf.setAttribute('aria-label', 'Schnee kehren');
  knopf.innerHTML = '<span>🧹</span>';
  // Menge einstellen: kurz liegen lassen / viel ansammeln / aus
  const mengeKnopf = document.createElement('button');
  mengeKnopf.className = 'besen-knopf schnee-menge-knopf';
  mengeKnopf.type = 'button';
  mengeKnopf.title = 'Wie viel Schnee?';
  mengeKnopf.setAttribute('aria-label', 'Schneemenge einstellen');
  mengeKnopf.setAttribute('aria-expanded', 'false');
  mengeKnopf.innerHTML = '<span>❄️</span>';
  const menue = document.createElement('div');
  menue.className = 'schnee-menue';
  menue.hidden = true;
  menue.setAttribute('role', 'menu');
  const OPTIONEN = [
    ['kurz', 'Kurz liegen lassen', 'Dünne Schicht, taut schnell wieder weg'],
    ['viel', 'Viel ansammeln', 'Türmt sich zu hohen Wehen auf – ab und zu kehren'],
    ['aus', 'Aus', 'Kein Schneefall (in den Einstellungen wieder an)'],
  ];
  function menueZeichnen() {
    menue.innerHTML = '<strong>Schnee</strong>' + OPTIONEN.map(([id, name, text]) =>
      `<button type="button" role="menuitemradio" aria-checked="${id === mengeJetzt}" data-menge="${id}"><span class="punkt"></span><span>${name}<small>${text}</small></span></button>`).join('');
  }
  menueZeichnen();
  mengeKnopf.onclick = (e) => {
    e.stopPropagation();
    menue.hidden = !menue.hidden;
    mengeKnopf.setAttribute('aria-expanded', String(!menue.hidden));
  };
  menue.addEventListener('click', (e) => {
    const b = e.target.closest('[data-menge]');
    if (!b) return;
    const m = b.dataset.menge;
    menue.hidden = true;
    mengeKnopf.setAttribute('aria-expanded', 'false');
    if (m !== 'aus') setMenge(m);
    aendern?.(m);
  });
  document.addEventListener('click', (e) => { if (!menue.hidden && !menue.contains(e.target)) { menue.hidden = true; mengeKnopf.setAttribute('aria-expanded', 'false'); } });
  hero.append(knopf, mengeKnopf, menue);
  function setMenge(m) {
    if (!MODI[m]) return;
    mengeJetzt = m;
    modus = MODI[m];
    menueZeichnen();
    flaechenAktualisieren();
  }

  const hinweis = document.createElement('div');
  hinweis.className = 'schnee-hinweis';
  hinweis.setAttribute('role', 'status');
  hinweis.hidden = true;
  document.body.append(hinweis);

  let W = 0;
  let Hc = 0;
  let oben = 0; // Seitenkoordinate der Canvas-Oberkante
  let dpr = 1;
  const gespeichert = lesen();
  let seit = gespeichert.seit || 0; // sichtbare Zeit seit dem letzten Kehren
  let startVoll = Math.min(0.9, gespeichert.voll ?? 0.08);

  // ---------- Flächen ----------
  // Oberkanten, auf denen Schnee liegen bleibt; Grundhöhe in px (× faktor des Modus)
  const QUELLEN = [
    ['.werkstoff-info', 18],
    ['.lattice-ui .btn.icon', 6],
    ['#strukturen .chip', 7],
    ['#dashboard > *', 14],
  ];
  const flaechen = new Map(); // Selektor#Index → Fläche (neu gezeichnete Karten behalten ihren Schnee)
  function flaecheFuer(key, el, grund) {
    const max = grund * modus.faktor;
    const r = el.getBoundingClientRect();
    if (r.width < 20 || r.height < 10) return null;
    const x0 = r.left;
    const y = r.top + scrollY - oben;
    if (y < 30 || y > Hc - 4) return null; // außerhalb der Ebene
    const n = Math.max(2, Math.floor(r.width / ZELLE));
    let f = flaechen.get(key);
    const radius = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, r.height / 2, r.width / 2);
    if (!f || f.n !== n) {
      const alt = f;
      f = { max, n, h: new Float32Array(n), basis: new Float32Array(n), kap: new Float32Array(n), funkeln: [] };
      if (alt) for (let i = 0; i < n; i++) f.h[i] = alt.h[Math.min(alt.n - 1, Math.floor((i / n) * alt.n))];
      else f.neu = true;
      for (let k = 0; k < Math.ceil(n / 25); k++) f.funkeln.push({ i: Math.floor(Math.random() * n), p: Math.random() * 6.28, f: 1 + Math.random() * 2 });
      flaechen.set(key, f);
    }
    f.x0 = x0;
    f.y = y;
    f.max = max;
    // Fassungsvermögen je Zelle: zum Rand hin begrenzt der Schüttwinkel die Höhe (Wehe statt Quader)
    for (let i = 0; i < n; i++) f.kap[i] = Math.min(max, Math.min(i, n - 1 - i) * modus.schuett + 1.6);
    if (f.neu) { f.neu = false; for (let i = 0; i < n; i++) f.h[i] = startVoll * f.kap[i] * (0.85 + 0.3 * Math.random()); }
    // Rundung der Ecken: dort liegt die Kante tiefer
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * ZELLE;
      const d = Math.min(x, n * ZELLE - x);
      f.basis[i] = d < radius ? y + radius - Math.sqrt(Math.max(0, radius * radius - (radius - d) ** 2)) : y;
    }
    f.lebt = true;
    return f;
  }
  function flaechenAktualisieren() {
    for (const f of flaechen.values()) f.lebt = false;
    for (const [sel, max] of QUELLEN) document.querySelectorAll(sel).forEach((el, i) => el.offsetParent && flaecheFuer(sel + '#' + i, el, max));
    for (const [k, f] of flaechen) if (!f.lebt) flaechen.delete(k);
  }

  function groesse() {
    const r = hero.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = document.documentElement.clientWidth;
    oben = r.top + scrollY;
    Hc = Math.round(r.height + 70); // etwas über den Hero hinaus: Oberkanten der Karten darunter
    canvas.style.top = oben + 'px';
    canvas.style.height = Hc + 'px';
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(Hc * dpr);
    flaechenAktualisieren();
    flockenAnpassen();
  }

  // ---------- Flocken ----------
  const flocken = [];
  const sprites = [];
  for (let s = 0; s < 14; s++) {
    const r = 1 + s * 0.55;
    const c = document.createElement('canvas');
    const g = Math.ceil(r * 4);
    c.width = c.height = g;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(g / 2, g / 2, 0, g / 2, g / 2, g / 2);
    const weich = s > 9 ? 0.15 : 0.45; // große, nahe Flocken: unscharf (Tiefenschärfe)
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(weich, 'rgba(255,255,255,0.85)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, g, g);
    sprites.push(c);
  }
  function neueFlocke(f = {}, ganzOben = false) {
    const z = Math.random();
    f.z = z;
    f.r = 0.6 + z ** 2.2 * 3.1;
    f.vy = 16 + z * 52 + Math.random() * 8;
    f.x = Math.random() * (W + 80) - 40;
    f.y = ganzOben ? -10 - Math.random() * 40 : Math.random() * Hc;
    f.p = Math.random() * 6.28;
    f.w = 0.4 + Math.random() * 1.2;
    f.a = 6 + Math.random() * 22;
    f.vx = 0;
    f.landet = z > 0.32 && z < 0.82; // nur die mittlere Ebene liegt in der Höhe der Karten
    return f;
  }
  let landende = 1;
  function flockenAnpassen() {
    const soll = Math.min(380, Math.round((W * Hc) / 3200));
    while (flocken.length < soll) flocken.push(neueFlocke());
    flocken.length = soll;
    landende = flocken.filter((x) => x.landet).length || 1;
  }

  // Ablagerung pro Flocke so, dass eine Fläche nach modus.fuell Sekunden ihr Maximum erreicht
  function ablage(f) {
    const rate = (landende * 46) / (Hc * W); // Flocken pro px Breite und Sekunde
    return f.max / modus.fuell / rate;
  }

  // ---------- Pulver & Brocken (gekehrt oder abgerutscht) ----------
  const pulver = [];
  function staub(x, y, vx, vy, masse, r = 1 + Math.random() * 1.6) {
    if (pulver.length > 1800) return;
    pulver.push({ x, y, vx, vy, m: masse, r, t: 0, leben: 1.2 + Math.random() * 0.8 });
  }

  // ---------- Physik der Schneedecke ----------
  function entspannen(f) {
    const { h, basis, n } = f;
    for (let durch = 0; durch < 2; durch++) {
      for (let i = 0; i < n; i++) {
        const l = basis[i] - h[i];
        // Rand: daneben geht es abwärts – zu viel Schnee kippt über die Kante
        if (i === 0 || i === n - 1) {
          const ueber = h[i] - 1.6;
          if (ueber > 0.3) {
            const weg = ueber * 0.5;
            h[i] -= weg;
            if (Math.random() < 0.25) staub(f.x0 + (i === 0 ? -1 : n * ZELLE + 1), l, (i === 0 ? -1 : 1) * (8 + Math.random() * 14), 0, weg * 4, 1.2 + Math.random() * 2);
          }
        }
        if (i < n - 1) {
          const l2 = basis[i + 1] - h[i + 1];
          const d = l2 - l; // >0: rechts tiefer
          if (Math.abs(d) > modus.schuett) {
            const geber = d > 0 ? i : i + 1;
            const nehmer = d > 0 ? i + 1 : i;
            const m = Math.min(h[geber], (Math.abs(d) - modus.schuett) * 0.5);
            h[geber] -= m;
            h[nehmer] += m;
          }
        }
      }
    }
  }
  function ablegen(f, x, masse) {
    const i = Math.floor((x - f.x0) / ZELLE);
    for (let k = -2; k <= 2; k++) {
      const j = i + k;
      if (j >= 0 && j < f.n) f.h[j] = Math.min(f.max, f.h[j] + (masse * [0.1, 0.22, 0.36, 0.22, 0.1][k + 2]) / ZELLE);
    }
  }
  const pegel = (f, x) => {
    const i = Math.floor((x - f.x0) / ZELLE);
    return i < 0 || i >= f.n ? null : f.basis[i] - f.h[i];
  };
  function fuellung() {
    let s = 0;
    let m = 0;
    for (const f of flaechen.values()) for (let i = 0; i < f.n; i++) { s += f.h[i]; m += f.kap[i]; }
    return m ? s / m : 0;
  }

  // ---------- Wind & Maus ----------
  const maus = { x: -999, y: -999, vx: 0, vy: 0, t: 0, ueber: false };
  addEventListener('pointermove', (e) => {
    const x = e.clientX;
    const y = e.clientY + scrollY - oben;
    const dt = Math.max(8, e.timeStamp - maus.t) / 1000;
    if (maus.t && x > -900) {
      maus.vx = maus.vx * 0.5 + ((x - maus.x) / dt) * 0.5;
      maus.vy = maus.vy * 0.5 + ((y - maus.y) / dt) * 0.5;
    }
    maus.x = x;
    maus.y = y;
    maus.t = e.timeStamp;
    maus.ueber = y > 0 && y < Hc;
    if (wischen) {
      if (e.buttons & 1) kehren(x, y, dt, true);
      return;
    }
    if (!besen.an && e.pointerType === 'mouse' && !e.buttons) {
      // Zeiger über einer Schneewehe (und nicht über einem Knopf): Hand zeigt, dass man wischen kann
      document.documentElement.classList.toggle('schnee-greifbar', aufSchnee(x, y) && !interaktiv(e.target));
    }
    if (besen.an) {
      // gekehrt wird nur mit gedrückter Maustaste / gedrücktem Trackpad, sonst schwebt der Besen nur mit
      if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
        if (e.buttons & 1) kehren(x, y, dt);
        else { besen.x = x; besen.y = y; besen.lx = null; besen.gedrueckt = false; dispatchEvent(new Event('mawi-aktiv')); }
      }
    }
  }, { passive: true });

  // ---------- Wischen ohne Besen: auf eine Wehe drücken und ziehen ----------
  // Knöpfe, Links und Eingabefelder bleiben unberührt – dort startet nie ein Wischen.
  const interaktiv = (el) => !!el?.closest?.('button, a, input, select, textarea, label, summary, [role="button"], [role="menuitemradio"], [contenteditable=""], [contenteditable="true"], dialog, .schnee-menue, .schnee-hinweis');
  function aufSchnee(x, y) {
    for (const f of flaechen.values()) {
      const i = Math.floor((x - f.x0) / ZELLE);
      if (i < 0 || i >= f.n || f.h[i] < 1.5) continue;
      if (y >= f.basis[i] - f.h[i] - 3 && y <= f.basis[i] + 1) return true;
    }
    return false;
  }
  let wischen = false;
  addEventListener('pointerdown', (e) => {
    if (besen.an || e.button !== 0 || e.pointerType === 'touch') return; // auf dem Handy wischt der Besen (sonst klemmt das Scrollen)
    const y = e.clientY + scrollY - oben;
    if (interaktiv(e.target) || !aufSchnee(e.clientX, y)) return;
    e.preventDefault(); // kein Textmarkieren
    e.stopPropagation(); // das 3D-Rad darunter dreht sich nicht mit
    wischen = true;
    besen.lx = e.clientX;
    besen.ly = y;
    document.documentElement.classList.add('schnee-wischen');
  }, { capture: true });
  const wischenEnde = () => {
    if (!wischen) return;
    wischen = false;
    besen.lx = null;
    document.documentElement.classList.remove('schnee-wischen');
    sichern();
  };
  addEventListener('pointerup', wischenEnde);
  addEventListener('pointercancel', wischenEnde);
  addEventListener('blur', wischenEnde);

  // ---------- Besen ----------
  const besen = { an: false, x: -999, y: -999, winkel: 0, lx: null, ly: null };
  function kehren(x, y, dt, hand = false) {
    if (!hand) besen.gedrueckt = true;
    dispatchEvent(new Event('mawi-aktiv')); // Rad dreht beim Kehren nicht automatisch weiter
    if (besen.lx == null) { besen.lx = x; besen.ly = y; }
    const dx = x - besen.lx;
    const dy = y - besen.ly;
    const tempo = Math.hypot(dx, dy) / dt;
    besen.winkel += (Math.max(-0.6, Math.min(0.6, dx * 0.02)) - besen.winkel) * 0.3;
    const breite = hand ? 14 : 30; // Hand wischt schmaler als der Besen
    const richtung = Math.sign(dx) || 1;
    for (const f of flaechen.values()) {
      const von = Math.min(besen.lx, x) - breite;
      const bis = Math.max(besen.lx, x) + breite;
      if (bis < f.x0 || von > f.x0 + f.n * ZELLE) continue;
      for (let i = Math.max(0, Math.floor((von - f.x0) / ZELLE)); i <= Math.min(f.n - 1, Math.floor((bis - f.x0) / ZELLE)); i++) {
        const l = f.basis[i] - f.h[i];
        const yy = Math.max(Math.min(y, besen.ly), Math.min(Math.max(y, besen.ly), l));
        if (yy < l - 26 || yy > f.basis[i] + 14 || f.h[i] <= 0.01) continue;
        const weg = Math.min(f.h[i], (0.25 + Math.min(tempo, 2500) / 700) * Math.min(1, Math.abs(dx) / 6 + Math.abs(dy) / 10 + 0.2) * (1 + f.h[i] / 25));
        f.h[i] -= weg;
        // Hälfte schiebt der Besen vor sich her, der Rest wirbelt als Pulver auf
        const vor = Math.floor((x - f.x0 + richtung * (breite + 4)) / ZELLE);
        if (vor >= 0 && vor < f.n && Math.random() < 0.6) f.h[vor] += weg * 0.5;
        else if (Math.random() < 0.6) staub(f.x0 + i * ZELLE, l, (vor < 0 ? -1 : 1) * 30 + dx / dt * 0.25, -20 - Math.random() * 60, weg * 2);
        if (Math.random() < 0.5) staub(f.x0 + i * ZELLE, l - Math.random() * 3, (dx / dt) * (0.35 + Math.random() * 0.4) + (Math.random() - 0.5) * 60, -40 - Math.random() * 120 - Math.min(tempo, 1500) * 0.08, weg);
      }
    }
    besen.lx = x;
    besen.ly = y;
    besen.x = x;
    besen.y = y;
    // auch der Weihnachtsbaum (3D) bekommt den Besen zu spüren
    if (hand) return;
    const info = { x, y: y - scrollY + oben, tempo, baumRest: 0 };
    dispatchEvent(new CustomEvent('mawi-besen', { detail: info })); // der Baum trägt seinen Restschnee ein
    if (fuellung() < 0.02 && info.baumRest < 0.04) besenWeg(true);
  }
  function besenHolen() {
    besen.an = true;
    besen.lx = null;
    canvas.classList.add('kehren');
    knopf.classList.add('an');
    zeigeHinweis('🧹 Maustaste gedrückt halten und über den Schnee fahren – auf Karten, Knöpfen und dem Baum. <button data-a="fertig">Fertig</button>');
    if (hero.getBoundingClientRect().top < -100 || hero.getBoundingClientRect().bottom < 200) scrollTo({ top: 0, behavior: 'smooth' });
  }
  function besenWeg(sauber) {
    besen.an = false;
    canvas.classList.remove('kehren');
    knopf.classList.remove('an');
    seit = 0;
    sichern();
    if (sauber) { zeigeHinweis('✨ Alles sauber – danke fürs Kehren!'); setTimeout(() => hinweisZu(), 2600); }
    else hinweisZu();
  }
  knopf.onclick = () => (besen.an ? besenWeg(false) : besenHolen());
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && besen.an) besenWeg(false); });
  canvas.addEventListener('pointerdown', (e) => { if (besen.an) { e.preventDefault(); besen.lx = e.clientX; besen.ly = e.clientY + scrollY - oben; besen.gedrueckt = true; } });
  addEventListener('pointerup', () => { besen.gedrueckt = false; besen.lx = null; });
  canvas.addEventListener('pointermove', (e) => { if (besen.an && e.pointerType !== 'mouse') kehren(e.clientX, e.clientY + scrollY - oben, 1 / 60); });

  function zeigeHinweis(html) {
    hinweis.innerHTML = html;
    hinweis.hidden = false;
    requestAnimationFrame(() => hinweis.classList.add('da'));
  }
  function hinweisZu() {
    hinweis.classList.remove('da');
    setTimeout(() => { if (!hinweis.classList.contains('da')) hinweis.hidden = true; }, 300);
  }
  hinweis.addEventListener('click', (e) => {
    const a = e.target.closest('[data-a]')?.dataset.a;
    if (a === 'besen') besenHolen();
    else if (a === 'spaeter') { seit = 0; sichern(); hinweisZu(); }
    else if (a === 'fertig') besenWeg(false);
  });
  let zugeschneitGemeldet = false;
  function erinnern(voll) {
    if (voll > 0.85) {
      zugeschneitGemeldet = true;
      zeigeHinweis('🌨️ Der Mawi Hub ist komplett zugeschneit! Erst mal alles wegwischen … <button data-a="besen">🧹 Besen nehmen</button><button data-a="spaeter" class="leise">Später</button>');
    } else zeigeHinweis('❄️ Auf dem Mawi Hub hat sich ordentlich Schnee gesammelt. Mit gedrückter Maus wegwischen – oder gleich den Besen nehmen. <button data-a="besen">🧹 Besen nehmen</button><button data-a="spaeter" class="leise">Später</button>');
  }

  function sichern() {
    schreiben({ voll: Math.round(fuellung() * 1000) / 1000, seit: Math.round(seit), t: Date.now() });
  }

  // ---------- Zeichnen ----------
  function deckeZeichnen(f, zeit) {
    const { h, basis, n, x0 } = f;
    let hat = false;
    for (let i = 0; i < n; i++) if (h[i] > 0.15) { hat = true; break; }
    if (!hat) return;
    let minL = Infinity;
    for (let i = 0; i < n; i++) minL = Math.min(minL, basis[i] - h[i]);
    ctx.beginPath();
    ctx.moveTo(x0, basis[0]);
    let px = x0;
    let py = basis[0] - h[0];
    ctx.lineTo(px, py);
    for (let i = 1; i < n; i++) {
      const x = x0 + (i + 0.5) * ZELLE;
      const y = basis[i] - h[i];
      ctx.quadraticCurveTo(px, py, (px + x) / 2, (py + y) / 2);
      px = x;
      py = y;
    }
    ctx.lineTo(x0 + n * ZELLE, basis[n - 1] - h[n - 1]);
    ctx.lineTo(x0 + n * ZELLE, basis[n - 1]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(x0 + (i + 0.5) * ZELLE, basis[i]);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, minL, 0, f.y + 2);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.45, '#f3f7fc');
    g.addColorStop(1, '#c9d6e8');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.35)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    // Glanzkante oben
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * ZELLE; const y = basis[i] - h[i] + 0.4; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    // Funkeln der Eiskristalle
    for (const s of f.funkeln) {
      if (h[s.i] < 2) continue;
      const a = Math.max(0, Math.sin(zeit * s.f + s.p)) ** 12;
      if (a < 0.05) continue;
      const x = x0 + (s.i + 0.5) * ZELLE;
      const y = basis[s.i] - h[s.i] + 1.2;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.fillRect(x - 2.5 * a, y - 0.4, 5 * a, 0.8);
      ctx.fillRect(x - 0.4, y - 2.5 * a, 0.8, 5 * a);
    }
  }
  function besenZeichnen() {
    if (!besen.an || besen.x < -900) return;
    ctx.save();
    // nicht gedrückt: Besen schwebt leicht angehoben und schräg – gedrückt: setzt auf
    ctx.translate(besen.x, besen.y - (besen.gedrueckt ? 0 : 10));
    ctx.rotate(besen.winkel - (besen.gedrueckt ? 0.35 : 0.7));
    if (!besen.gedrueckt) ctx.globalAlpha = 0.8;
    // Stiel
    const holz = ctx.createLinearGradient(-3, 0, 3, 0);
    holz.addColorStop(0, '#7a4b24'); holz.addColorStop(0.5, '#c58a4c'); holz.addColorStop(1, '#6b3f1d');
    ctx.fillStyle = holz;
    ctx.fillRect(-2.5, -78, 5, 64);
    // Bindung
    ctx.fillStyle = '#b3121f';
    ctx.fillRect(-9, -18, 18, 5);
    // Reisig
    for (let i = -14; i <= 14; i += 1.5) {
      ctx.strokeStyle = i % 3 ? '#d6b06a' : '#a97f3c';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(i * 0.5, -14);
      ctx.quadraticCurveTo(i * 0.8, -4, i * 1.05 - besen.winkel * 10, 8);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Schleife ----------
  let zeit = 0;
  let letzt = 0;
  let laeuft = false;
  let heroSichtbar = true;
  let messen = 0;
  let taktSek = 0;
  let sichernUhr = 0;
  function frame(t) {
    if (!laeuft) return;
    requestAnimationFrame(frame);
    const echt = Math.min(5, (t - (letzt || t)) / 1000); // echte Zeit – zählt auch bei niedriger Bildrate
    const dt = Math.min(0.05, echt);
    letzt = t;
    zeit += dt;
    seit += echt * 1000;
    taktSek += echt;
    if ((messen += echt) > 0.3) {
      messen = 0;
      flaechenAktualisieren();
      dispatchEvent(new CustomEvent('mawi-schnee-takt', { detail: { sek: taktSek, fuell: modus.fuell, schmelz: modus.schmelz } }));
      taktSek = 0;
    }
    if ((sichernUhr += echt) > 10) {
      sichernUhr = 0;
      sichern();
      const voll = fuellung();
      if (modus.erinnern && !besen.an && hinweis.hidden && ((seit > KEHREN_NACH && voll > 0.25) || (voll > 0.85 && !zugeschneitGemeldet))) erinnern(voll);
      if (voll < 0.5) zugeschneitGemeldet = false;
    }
    // Tauwetter (Modus „kurz“): je höher, desto schneller schmilzt es
    if (modus.schmelz) for (const f of flaechen.values()) for (let i = 0; i < f.n; i++) if (f.h[i] > 0) f.h[i] = Math.max(0, f.h[i] - (f.h[i] * modus.schmelz + 0.01) * echt);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, Hc);
    const wind = 10 * Math.sin(zeit * 0.08) + 6 * Math.sin(zeit * 0.31 + 1.3);
    const fl = [...flaechen.values()];

    // Flocken: hinten → vorne, damit nahe Flocken oben liegen
    for (const f of flocken) {
      const tief = 0.35 + f.z * 0.9;
      // Maus-Böe
      const dx = f.x - maus.x;
      const dy = f.y - maus.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < 120 * 120) {
        const k = (1 - Math.sqrt(d2) / 120) * dt * 2.2;
        f.vx += maus.vx * k * 0.5;
        f.vy += maus.vy * k * 0.12;
      }
      f.vx *= Math.pow(0.35, dt);
      const ay = f.y;
      f.x += (wind * tief + Math.sin(zeit * f.w + f.p) * f.a * 0.6 + f.vx) * dt;
      f.y += f.vy * dt;
      if (f.landet) {
        for (const s of fl) {
          if (f.x < s.x0 || f.x >= s.x0 + s.n * ZELLE) continue;
          const l = pegel(s, f.x);
          if (l != null && ay <= l && f.y >= l - 0.5) {
            ablegen(s, f.x, ablage(s) * (f.r / 2.2) ** 2);
            neueFlocke(f, true);
            break;
          }
        }
      }
      if (f.y > Hc + 10 || f.x < -60 || f.x > W + 60) neueFlocke(f, true);
      const sp = sprites[Math.max(0, Math.min(13, Math.round((f.r - 1) / 0.55)))];
      const a = 0.22 + f.z * 0.5;
      ctx.globalAlpha = f.y > Hc - 60 ? a * Math.max(0, (Hc - f.y) / 60) : a;
      ctx.drawImage(sp, f.x - sp.width / 2, f.y - sp.height / 2);
    }
    ctx.globalAlpha = 1;

    for (const s of fl) { entspannen(s); deckeZeichnen(s, zeit); }

    // Pulver und Brocken: ballistisch mit Luftwiderstand, können wieder landen
    ctx.fillStyle = '#fff';
    for (let i = pulver.length - 1; i >= 0; i--) {
      const p = pulver[i];
      const ay = p.y;
      p.vy += 700 * dt;
      p.vx *= Math.pow(0.25, dt);
      p.vy *= Math.pow(0.6, dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.t += dt;
      let weg = p.t > p.leben || p.y > Hc;
      if (!weg && p.vy > 0) {
        for (const s of fl) {
          const l = pegel(s, p.x);
          if (l != null && ay <= l && p.y >= l) { ablegen(s, p.x, p.m * 0.5); weg = true; break; }
        }
      }
      if (weg) { pulver.splice(i, 1); continue; }
      ctx.globalAlpha = Math.max(0, 1 - p.t / p.leben) * 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 6.283);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    besenZeichnen();
  }

  function pruefen() {
    const soll = heroSichtbar && !document.hidden;
    if (soll && !laeuft) { laeuft = true; letzt = 0; requestAnimationFrame(frame); }
    if (!soll && laeuft) { laeuft = false; sichern(); }
  }
  new IntersectionObserver(([e]) => { heroSichtbar = e.isIntersecting; pruefen(); }).observe(hero);
  document.addEventListener('visibilitychange', pruefen);
  addEventListener('pagehide', sichern);
  new ResizeObserver(groesse).observe(hero);
  addEventListener('resize', groesse);
  groesse();
  setTimeout(() => { startVoll = 0; }, 8000); // was später erst erscheint, startet ohne Schnee
  pruefen();

  return {
    setMenge,
    stop() {
      laeuft = false;
      dispatchEvent(new CustomEvent('mawi-schnee-aus'));
      sichern();
      canvas.remove();
      knopf.remove();
      mengeKnopf.remove();
      menue.remove();
      hinweis.remove();
    },
  };
}
