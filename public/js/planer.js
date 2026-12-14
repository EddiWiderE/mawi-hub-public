// Klausurplaner: wählt je Modul den Termin (1./2. oder eigene), sodass jede Klausur genug Lernzeit hat,
// ähnliche Fächer zusammenliegen oder man früh fertig ist – unter Beachtung von Urlaub/Sperrzeiten.
// Die Logik (gruppieren, planen) ist rein und wird in test/planer.test.mjs geprüft.

const TAG = 864e5;
const tagNr = (iso) => Math.floor(Date.parse(iso + 'T00:00:00Z') / TAG);
const isoVon = (n) => new Date(n * TAG).toISOString().slice(0, 10);

export const STANDARD_LERNTAGE = { MW3: 10, Me: 8, TM: 10, M3: 10, M2: 8, TD: 8, PC: 8, '3D': 5, BM: 3, MW5: 8, M6: 8 };
export const GRUPPEN = ['Mathe', 'Mechanik & Thermo', 'MaWi', 'Chemie', 'Fertigung', 'Sonstiges'];
export const STANDARD_GRUPPE = { M3: 'Mathe', M2: 'Mathe', TM: 'Mechanik & Thermo', TD: 'Mechanik & Thermo', BM: 'Mechanik & Thermo', MW3: 'MaWi', Me: 'MaWi', MW5: 'MaWi', M6: 'MaWi', PC: 'Chemie', '3D': 'Fertigung' };

// Klausuren aus termine.json je Modul (Kurs) zusammenfassen; nur Termine mit Datum ab heute
export function gruppieren(klausuren, heute = new Date().toISOString().slice(0, 10)) {
  const m = new Map();
  for (const k of klausuren) {
    if (!k.datum || k.datum < heute) continue;
    const key = k.kurs || k.titel;
    if (!m.has(key)) m.set(key, { key, kurs: k.kurs, titel: k.titel.replace(/\s*\(.*\)$/, ''), optionen: [] });
    m.get(key).optionen.push({ id: k.id, datum: k.datum, start: k.start, ende: k.ende, termin: k.termin || '1. Termin', ort: k.ort });
  }
  for (const p of m.values()) p.optionen.sort((a, b) => a.datum.localeCompare(b.datum));
  return [...m.values()];
}

const gesperrt = (n, sperren) => sperren.some((s) => s.von && s.bis && n >= tagNr(s.von) && n <= tagNr(s.bis));

// pruefungen: [{ key, titel, gruppe, lerntage, wahl: 'auto' | Options-ID | 'aus', optionen: [...] }]
// einst: { modus: 'lernzeit' | 'zusammen' | 'frueh', start: ISO-Datum (Lernbeginn), sperren: [{ von, bis, grund }] }
export function planen(pruefungen, { modus = 'lernzeit', start, sperren = [] } = {}) {
  // Termine in Sperrzeiten fallen weg; bleibt für ein Modul nichts übrig, wird es als Konflikt gemeldet statt den Plan zu verhindern
  const konflikte = [];
  const aktiv = []; const wahlen = [];
  for (const p of pruefungen.filter((x) => x.wahl !== 'aus' && x.optionen.length)) {
    const moeglich = (p.wahl && p.wahl !== 'auto' ? p.optionen.filter((o) => o.id === p.wahl) : p.optionen);
    const frei = moeglich.filter((o) => !gesperrt(tagNr(o.datum), sperren));
    if (!frei.length) { konflikte.push({ key: p.key, titel: p.titel, kurs: p.kurs, optionen: moeglich }); continue; }
    aktiv.push(p); wahlen.push(frei);
  }
  if (!aktiv.length || wahlen.some((w) => !w.length)) return { ergebnis: [], ok: false, konflikte, grund: konflikte.length ? 'Alle gewählten Klausuren liegen in Sperrzeiten.' : 'Keine Klausur mit Termin ausgewählt.' };
  const beginn = tagNr(start || isoVon(Math.min(...aktiv.flatMap((p) => p.optionen.map((o) => tagNr(o.datum)))) - 21));
  let best = null; let geprueft = 0;
  const idx = new Array(aktiv.length).fill(0);
  const anzahl = wahlen.reduce((n, w) => n * Math.max(1, w.length), 1);
  for (let c = 0; c < Math.min(anzahl, 200000); c++) {
    // Kombination c → Index je Prüfung
    let r = c; for (let i = 0; i < aktiv.length; i++) { idx[i] = r % wahlen[i].length; r = Math.floor(r / wahlen[i].length); }
    const gew = aktiv.map((p, i) => ({ p, o: wahlen[i][idx[i]], n: tagNr(wahlen[i][idx[i]].datum) }));
    geprueft++;
    // harte Regeln: kein Tag doppelt, keine Klausur in einer Sperrzeit
    const tage = new Set(); let konflikt = false;
    for (const g of gew) { if (tage.has(g.n) || gesperrt(g.n, sperren)) { konflikt = true; break; } tage.add(g.n); }
    if (konflikt) continue;
    gew.sort((a, b) => a.n - b.n);
    // Lerntage verteilen: jeder freie Tag geht an die nächste Klausur, die noch Tage braucht (früheste zuerst);
    // sind alle versorgt, bekommt die nächste Klausur den Tag als Puffer. Sperr- und Klausurtage zählen nicht.
    const rest = gew.map((g) => g.p.lerntage || 7); gew.forEach((g) => { g.frei = 0; g.von = null; g.bis = null; });
    for (let t = beginn; t < gew[gew.length - 1].n; t++) {
      if (tage.has(t) || gesperrt(t, sperren)) continue;
      let k = gew.findIndex((g, i) => g.n > t && rest[i] > 0); if (k < 0) k = gew.findIndex((g) => g.n > t); if (k < 0) continue;
      const g = gew[k]; g.frei++; rest[k]--; if (g.von == null) g.von = t; g.bis = t;
    }
    let minQ = Infinity; let summeQ = 0;
    gew.forEach((g) => { g.quote = g.frei / Math.max(1, g.p.lerntage || 7); minQ = Math.min(minQ, g.quote); summeQ += Math.min(g.quote, 2); if (g.von == null) { g.von = g.n; g.bis = g.n - 1; } });
    const ende = gew[gew.length - 1].n;
    let abstandAehnlich = 0; for (let i = 0; i < gew.length; i++) for (let j = i + 1; j < gew.length; j++) if (gew[i].p.gruppe && gew[i].p.gruppe === gew[j].p.gruppe) abstandAehnlich += Math.abs(gew[i].n - gew[j].n);
    const machbar = Math.min(minQ, 1);
    const punkte = modus === 'zusammen' ? machbar * 1000 - abstandAehnlich * 2 + summeQ
      : modus === 'frueh' ? machbar * 1000 - ende + summeQ * .1
        : Math.min(minQ, 3) * 1000 + summeQ * 10 - ende * .01;
    if (!best || punkte > best.punkte) best = { punkte, gew: gew.map((g) => ({ ...g })), minQ, ende, abstandAehnlich };
  }
  if (!best) return { ergebnis: [], ok: false, konflikte, grund: 'Kein Plan möglich: Jede Kombination legt zwei Klausuren auf denselben Tag.', geprueft };
  return {
    ok: true, geprueft, konflikte, minQuote: best.minQ, ende: isoVon(best.ende), beginn: isoVon(beginn),
    ergebnis: best.gew.map((g) => ({ key: g.p.key, titel: g.p.titel, kurs: g.p.kurs, gruppe: g.p.gruppe, lerntage: g.p.lerntage, option: g.o, lernVon: isoVon(g.von), lernBis: isoVon(g.bis), freieTage: g.frei, quote: g.quote })),
  };
}

// ---------- Oberfläche ----------
const SPEICHER = 'mawi-klausurplan';
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const kurz = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
const MODI = [['lernzeit', 'Viel Lernzeit', 'Jede Klausur bekommt möglichst viele freie Lerntage – gemessen an dem, was sie braucht.'],
  ['zusammen', 'Ähnliches zusammen', 'Fächer derselben Gruppe (z. B. Mathe) liegen nah beieinander – genug Lernzeit bleibt Pflicht.'],
  ['frueh', 'Früh fertig', 'Die letzte Klausur möglichst früh – solange jede Klausur ihre Lerntage bekommt.']];

export function klausurPlaner(el, { klausuren, kurse, singleCalendar, einzelEvent }) {
  const LEER = { t: 0, modus: 'lernzeit', start: '2027-01-25', pruef: {}, eigene: [], sperren: [] };
  let st = { ...LEER };
  try { st = { ...st, ...JSON.parse(localStorage.getItem(SPEICHER) || '{}') }; } catch {}
  let status = ''; let timer = null;
  // Im Konto speichern (/api/settings, Feld klausurplan) – lokal als Sofort-Speicher und für offline
  const speichern = () => {
    st.t = Date.now();
    try { localStorage.setItem(SPEICHER, JSON.stringify(st)); } catch {}
    status = 'speichert …'; zeigeStatus();
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const r = await fetch('/api/settings', { method: 'PUT', credentials: 'same-origin', body: JSON.stringify({ klausurplan: st }) }).catch(() => null);
      status = r?.ok ? '✓ im Konto gespeichert' : 'nur auf diesem Gerät gespeichert'; zeigeStatus();
    }, 600);
  };
  const zeigeStatus = () => { const s = el.querySelector('#pl-status'); if (s) s.textContent = status; };
  // Stand aus dem Konto holen; der neuere gewinnt (Gerät oder Konto)
  fetch('/api/settings', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((r) => {
    if (!r) return;
    const konto = r.einstellungen?.klausurplan;
    if (konto && (konto.t || 0) > (st.t || 0)) { st = { ...LEER, ...konto }; try { localStorage.setItem(SPEICHER, JSON.stringify(st)); } catch {} status = '✓ aus dem Konto geladen'; zeichnen(); }
    else if (r.gespeichert && st.t && (!konto || st.t > (konto.t || 0))) speichern(); // Gerätestand ins Konto übernehmen
    else { status = r.gespeichert ? '✓ im Konto gespeichert' : 'nur auf diesem Gerät gespeichert'; zeigeStatus(); }
  }).catch(() => {});
  const farbe = (k) => kurse[k]?.farbe || 'var(--accent)';

  const alle = () => {
    const basis = gruppieren(klausuren).concat(st.eigene.map((e) => ({ key: e.id, kurs: null, titel: e.titel, eigen: true,
      optionen: [e.d1 && { id: e.id + '-1', datum: e.d1, termin: '1. Termin' }, e.d2 && { id: e.id + '-2', datum: e.d2, termin: '2. Termin' }].filter(Boolean) })));
    return basis.map((p) => { const s = st.pruef[p.key] || {}; return { ...p, wahl: s.wahl || 'auto', lerntage: s.lerntage ?? (p.eigen ? st.eigene.find((e) => e.id === p.key)?.lerntage : STANDARD_LERNTAGE[p.kurs]) ?? 7, gruppe: s.gruppe ?? (p.eigen ? st.eigene.find((e) => e.id === p.key)?.gruppe : STANDARD_GRUPPE[p.kurs]) ?? 'Sonstiges' }; });
  };

  function zeichnen() {
    const P = alle(); const plan = planen(P, st);
    el.innerHTML = `
      <div class="planer-kopf">
        <div class="chips planer-modi" role="radiogroup" aria-label="Ziel">${MODI.map(([id, n]) => `<button class="chip${st.modus === id ? ' on' : ''}" data-modus="${id}" role="radio" aria-checked="${st.modus === id}">${n}</button>`).join('')}</div>
        <label class="planer-start"><span class="speicher-status" id="pl-status">${esc(status)}</span>Lernbeginn <input type="date" id="pl-start" value="${esc(st.start)}"></label>
      </div>
      <p class="muted planer-erkl">${esc(MODI.find((m) => m[0] === st.modus)[2])}</p>
      <div class="planer-grid">
        <div class="planer-links">
          <h4>Klausuren</h4>
          <div class="planer-liste">${P.map((p) => `<div class="planer-zeile" style="--c:${p.kurs ? farbe(p.kurs) : 'var(--accent-2)'}">
            <span class="planer-name"><i></i>${esc(p.titel)}</span>
            <select data-k="${esc(p.key)}" data-f="wahl" aria-label="Termin">
              <option value="auto"${p.wahl === 'auto' ? ' selected' : ''}>automatisch</option>
              ${p.optionen.map((o) => `<option value="${esc(o.id)}"${p.wahl === o.id ? ' selected' : ''}>${esc(o.termin)} · ${kurz(o.datum)}</option>`).join('')}
              <option value="aus"${p.wahl === 'aus' ? ' selected' : ''}>nicht schreiben</option>
            </select>
            <label class="planer-zahl" title="Lerntage, die diese Klausur braucht"><input type="number" min="1" max="40" value="${p.lerntage}" data-k="${esc(p.key)}" data-f="lerntage"> Tage</label>
            <select data-k="${esc(p.key)}" data-f="gruppe" aria-label="Themengruppe">${GRUPPEN.map((g) => `<option${g === p.gruppe ? ' selected' : ''}>${g}</option>`).join('')}</select>
            ${p.eigen ? `<button class="btn small" data-weg-eigen="${esc(p.key)}" title="Entfernen">✕</button>` : ''}
          </div>`).join('')}</div>
          <details class="planer-neu"><summary>+ Eigene Klausur oder Termin</summary>
            <div class="planer-form"><input id="pl-n-titel" placeholder="Name, z. B. Physik-Nachholklausur">
              <label>1. Termin <input type="date" id="pl-n-d1"></label><label>2. Termin (optional) <input type="date" id="pl-n-d2"></label>
              <label>Lerntage <input type="number" id="pl-n-lt" value="7" min="1" max="40"></label>
              <select id="pl-n-gr">${GRUPPEN.map((g) => `<option>${g}</option>`).join('')}</select>
              <button class="btn small primary" id="pl-n-ok">Hinzufügen</button></div>
          </details>
          <h4>Urlaub & Termine, an denen du nicht kannst</h4>
          <div class="planer-sperren">${st.sperren.map((s, i) => `<div class="planer-sperre"><span>🚫 ${esc(s.grund || 'gesperrt')}</span><span class="mono">${kurz(s.von)} – ${kurz(s.bis)}</span><button class="btn small" data-weg-sperre="${i}">✕</button></div>`).join('') || '<p class="muted" style="margin:0 0 6px;font-size:13px">Noch keine Sperrzeiten.</p>'}
            <div class="planer-form"><input id="pl-s-grund" placeholder="Grund, z. B. Urlaub"><label>von <input type="date" id="pl-s-von"></label><label>bis <input type="date" id="pl-s-bis"></label><button class="btn small primary" id="pl-s-ok">Sperren</button></div>
          </div>
        </div>
        <div class="planer-rechts">${plan.ok ? ergebnisHtml(plan) : `<div class="empty">${esc(plan.grund)}</div>`}</div>
      </div>`;
    binden(plan);
  }

  function ergebnisHtml(plan) {
    const e = plan.ergebnis; const von = tagNr(plan.beginn) - 1, bis = tagNr(plan.ende) + 2; const span = bis - von;
    const x = (iso, add = 0) => ((tagNr(iso) - von + add) / span * 100).toFixed(2) + '%';
    const monate = []; for (let n = von; n <= bis; n++) { const d = isoVon(n); if (d.endsWith('-01') || n === von) monate.push(`<span style="left:${x(d)}">${new Date(d + 'T12:00:00').toLocaleDateString('de-DE', { month: 'short' })}</span>`); }
    const wochen = []; for (let n = von; n <= bis; n++) if (new Date(n * TAG).getUTCDay() === 1) wochen.push(`<i style="left:${x(isoVon(n))}"></i>`);
    const sperr = st.sperren.filter((s) => s.von && s.bis).map((s) => `<b class="pl-sperre" style="left:${x(s.von)};width:calc(${x(s.bis, 1)} - ${x(s.von)})" title="${esc(s.grund)}"></b>`).join('');
    const ampel = (q) => (q >= 1 ? 'ok' : q >= .7 ? 'knapp' : 'zuwenig');
    const satz = plan.minQuote >= 1 ? '✓ Jede Klausur bekommt ihre Lerntage.' : `⚠ Mindestens eine Klausur bekommt nur ${Math.round(plan.minQuote * 100)} % ihrer Lerntage – Lerntage senken, Sperrzeiten prüfen oder früher anfangen.`;
    const konf = (plan.konflikte || []).map((k) => `<div class="planer-satz warn">🚫 <b>${esc(k.titel)}</b> liegt in deiner Sperrzeit (${k.optionen.map((o) => kurz(o.datum)).join(', ')}) – nicht eingeplant. Sperrzeit anpassen oder Termin klären.</div>`).join('');
    return `${konf}
      <div class="planer-satz ${plan.minQuote >= 1 ? 'gut' : 'warn'}">${satz} Letzte Klausur: <b>${kurz(plan.ende)}</b>.</div>
      <div class="pl-zeitleiste">
        <div class="pl-monate">${monate.join('')}</div>
        <div class="pl-flaeche">${wochen.join('')}${sperr}
          ${e.map((r) => `<div class="pl-reihe" style="--c:${r.kurs ? farbe(r.kurs) : 'var(--accent-2)'}">
            <span class="pl-lern" style="left:${x(r.lernVon)};width:calc(${x(r.lernBis, 1)} - ${x(r.lernVon)})" title="Lernen ${kurz(r.lernVon)} – ${kurz(r.lernBis)}"></span>
            <span class="pl-klausur" style="left:${x(r.option.datum)}" title="${esc(r.titel)}"></span>
            ${(tagNr(r.option.datum) - von) / span > .62 ? `<span class="pl-label links" style="right:calc(100% - ${x(r.option.datum)})">${esc(r.titel)}</span>` : `<span class="pl-label" style="left:${x(r.option.datum, 1)}">${esc(r.titel)}</span>`}
          </div>`).join('')}
        </div>
      </div>
      <ol class="planer-ergebnis">${e.map((r) => `<li style="--c:${r.kurs ? farbe(r.kurs) : 'var(--accent-2)'}">
        <span class="pl-datum">${kurz(r.option.datum)}${r.option.start ? `<small>${esc(r.option.start)}</small>` : ''}</span>
        <span class="pl-was"><b>${esc(r.titel)}</b><small>${esc(r.option.termin)}${r.freieTage ? ` · Lerntage zwischen ${kurz(r.lernVon)} und ${kurz(r.lernBis)}` : ' · keine freien Lerntage'}</small></span>
        <span class="pl-quote ${ampel(r.quote)}" title="freie Lerntage / benötigte Lerntage">${r.freieTage} / ${r.lerntage} Tage</span>
      </li>`).join('')}</ol>
      <div class="planer-aktionen"><button class="btn small" id="pl-ics">📅 Plan als Kalenderdatei</button><button class="btn small" id="pl-reset">Zurücksetzen</button></div>`;
  }

  function binden(plan) {
    el.querySelectorAll('[data-modus]').forEach((b) => (b.onclick = () => { st.modus = b.dataset.modus; speichern(); zeichnen(); }));
    el.querySelector('#pl-start').onchange = (e) => { st.start = e.target.value; speichern(); zeichnen(); };
    el.querySelectorAll('[data-k]').forEach((x) => (x.onchange = () => { const s = (st.pruef[x.dataset.k] ||= {}); s[x.dataset.f] = x.dataset.f === 'lerntage' ? Math.max(1, Number(x.value) || 1) : x.value; speichern(); zeichnen(); }));
    el.querySelectorAll('[data-weg-eigen]').forEach((b) => (b.onclick = () => { st.eigene = st.eigene.filter((e) => e.id !== b.dataset.wegEigen); speichern(); zeichnen(); }));
    el.querySelectorAll('[data-weg-sperre]').forEach((b) => (b.onclick = () => { st.sperren.splice(Number(b.dataset.wegSperre), 1); speichern(); zeichnen(); }));
    const $ = (id) => el.querySelector('#' + id);
    $('pl-n-ok').onclick = () => { const titel = $('pl-n-titel').value.trim(), d1 = $('pl-n-d1').value, d2 = $('pl-n-d2').value; if (!titel || !d1) { $('pl-n-titel').focus(); return; }
      st.eigene.push({ id: 'eigen-' + Date.now(), titel, d1, d2: d2 || null, lerntage: Number($('pl-n-lt').value) || 7, gruppe: $('pl-n-gr').value }); speichern(); zeichnen(); };
    $('pl-s-ok').onclick = () => { const von = $('pl-s-von').value, bis = $('pl-s-bis').value || von; if (!von) { $('pl-s-von').focus(); return; }
      st.sperren.push({ von: von < bis ? von : bis, bis: von < bis ? bis : von, grund: $('pl-s-grund').value.trim() || 'Urlaub' }); speichern(); zeichnen(); };
    if ($('pl-reset')) $('pl-reset').onclick = () => { if (confirm('Planer zurücksetzen (eigene Klausuren, Sperrzeiten, Einstellungen)?')) { st = { ...LEER }; speichern(); zeichnen(); } };
    if ($('pl-ics')) $('pl-ics').onclick = () => {
      const ev = plan.ergebnis.flatMap((r) => [
        einzelEvent({ id: 'plan-' + r.option.id, titel: r.titel, datum: r.option.datum, start: r.option.start, ende: r.option.ende, ganztags: !r.option.start, ort: r.option.ort }, 'Klausur'),
        // Lernblock als mehrtägiger Ganztagstermin (Ende exklusiv = Tag der Klausur)
        einzelEvent({ id: 'plan-lernen-' + r.option.id, titel: `Lernen: ${r.titel}`, datum: r.lernVon, ganztags: true }, null)
          .map((z) => (z.startsWith('DTEND') ? 'DTEND;VALUE=DATE:' + r.option.datum.replace(/-/g, '') : z)),
      ]);
      const blob = new Blob([singleCalendar(ev.flat(), 'Klausurplan')], { type: 'text/calendar' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'klausurplan.ics'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
  }
  zeichnen();
  return { aktualisieren(d) { if (d.klausuren !== klausuren || d.kurse !== kurse) { klausuren = d.klausuren; kurse = d.kurse; zeichnen(); } } };
}
