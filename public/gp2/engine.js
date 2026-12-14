// Quiz-Engine (unverändert aus den GP-II-Quizdateien übernommen)
// ============================================================
// ENGINE (Karteikarten · MC · Freitext · Formeln · Glossar · Lexikon · Tracker)
// ============================================================
const KEY = 'gp2_tracker_' + META.id;
const blank = ()=>({known:[],again:[],mc:{},ft:{},lex:[],days:[],last:null});
let S = blank();
try{ const raw = localStorage.getItem(KEY); if(raw) S = Object.assign(blank(), JSON.parse(raw)); }catch(e){}
function save(){
  const d = new Date().toISOString().slice(0,10);
  if(!S.days.includes(d)) S.days.push(d);
  S.last = new Date().toISOString();
  try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){}
  updateHeader();
}
const known = ()=>new Set(S.known), again = ()=>new Set(S.again);
function reTypeset(el){ if(window.MathJax && window.MathJax.typesetPromise) window.MathJax.typesetPromise(el?[el]:undefined).catch(()=>{}); }

document.getElementById('h-title').textContent = META.title;
document.getElementById('h-sub').textContent = META.subtitle;
document.getElementById('footer-text').textContent = 'Erstellt für Eddi · ' + META.footer + ' · TU Darmstadt';
document.title = META.title;
const HAS_LEX = typeof lexikon !== 'undefined' && lexikon.length;
if(HAS_LEX) document.getElementById('tab-btn-lexikon').style.display = '';

function openTab(name){
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active', x.dataset.tab===name));
  document.querySelectorAll('.tabcontent').forEach(x=>x.classList.remove('active'));
  document.getElementById('tab-'+name).classList.add('active');
  if(name==='tracker') renderTracker();
  reTypeset();
}
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>openTab(t.dataset.tab)));

// ---------------- Karteikarten ----------------
const topics = [...new Set(flashcards.map(c=>c.t))];
let cardOrder = [], currentCard = 0;
(function initFilter(){
  const sel = document.getElementById('flash-filter');
  sel.innerHTML = '<option value="all">Alle Karten</option><option value="open">Noch nicht gelernt</option><option value="again">Nur „Nochmal“-Karten</option>' +
    topics.map(t=>`<option value="t:${t}">Thema: ${t}</option>`).join('');
})();
function applyFilter(keepIdx){
  const f = document.getElementById('flash-filter').value, K = known(), A = again();
  let ids = flashcards.map((_,i)=>i);
  if(f==='open') ids = ids.filter(i=>!K.has(i));
  else if(f==='again') ids = ids.filter(i=>A.has(i));
  else if(f.startsWith('t:')) ids = ids.filter(i=>flashcards[i].t===f.slice(2));
  cardOrder = ids;
  if(keepIdx===undefined) currentCard = 0; else currentCard = Math.min(keepIdx, Math.max(0, ids.length-1));
  renderFlashcard();
}
function renderFlashcard(){
  const K = known(), A = again(), n = cardOrder.length;
  document.getElementById('flash-all').textContent = flashcards.length;
  document.getElementById('flash-known').textContent = K.size;
  document.getElementById('flash-progress-known').style.width = (K.size/flashcards.length*100)+'%';
  document.getElementById('flash-progress-again').style.width = ([...A].filter(i=>!K.has(i)).length/flashcards.length*100)+'%';
  document.getElementById('flashcard').classList.remove('flipped');
  if(!n){
    document.getElementById('flash-q').innerHTML = '🎉 Keine Karten in diesem Filter.<br><span class="muted">Wähle oben einen anderen Filter.</span>';
    document.getElementById('flash-a').innerHTML = '';
    ['flash-num','flash-num2'].forEach(id=>document.getElementById(id).textContent='0/0');
    document.getElementById('flash-current').textContent = 0; document.getElementById('flash-total').textContent = 0;
    document.getElementById('flash-topic').textContent=''; document.getElementById('flash-status').textContent=''; document.getElementById('flash-status').className='status';
    return;
  }
  const idx = cardOrder[currentCard], card = flashcards[idx];
  document.getElementById('flash-q').innerHTML = card.q;
  document.getElementById('flash-a').innerHTML = card.a;
  document.getElementById('flash-num').textContent = (currentCard+1)+'/'+n;
  document.getElementById('flash-num2').textContent = (currentCard+1)+'/'+n;
  document.getElementById('flash-current').textContent = currentCard+1;
  document.getElementById('flash-total').textContent = n;
  document.getElementById('flash-topic').textContent = card.t;
  const st = document.getElementById('flash-status');
  if(K.has(idx)){ st.textContent='✓ gelernt'; st.className='status known'; }
  else if(A.has(idx)){ st.textContent='↻ nochmal'; st.className='status again'; }
  else { st.textContent=''; st.className='status'; }
  reTypeset(document.getElementById('flashcard'));
}
function flipCard(){ document.getElementById('flashcard').classList.toggle('flipped'); }
function nextCard(){ if(!cardOrder.length) return; currentCard = (currentCard+1) % cardOrder.length; renderFlashcard(); }
function prevCard(){ if(!cardOrder.length) return; currentCard = (currentCard-1+cardOrder.length) % cardOrder.length; renderFlashcard(); }
function markKnown(){
  if(!cardOrder.length) return;
  const idx = cardOrder[currentCard];
  if(!S.known.includes(idx)) S.known.push(idx);
  S.again = S.again.filter(i=>i!==idx); save();
  advanceAfterMark();
}
function markAgain(){
  if(!cardOrder.length) return;
  const idx = cardOrder[currentCard];
  if(!S.again.includes(idx)) S.again.push(idx);
  S.known = S.known.filter(i=>i!==idx); save();
  advanceAfterMark();
}
function advanceAfterMark(){
  const f = document.getElementById('flash-filter').value;
  if(f==='open' || f==='again'){ const keep = currentCard; applyFilter(keep); }
  else nextCard();
}
function shuffleCards(){
  for(let i = cardOrder.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [cardOrder[i], cardOrder[j]] = [cardOrder[j], cardOrder[i]]; }
  currentCard = 0; renderFlashcard();
}
document.addEventListener('keydown', (e)=>{
  if(!document.getElementById('tab-flash').classList.contains('active')) return;
  if(['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName)) return;
  if(e.code === 'Space'){ e.preventDefault(); flipCard(); }
  else if(e.code === 'ArrowRight'){ nextCard(); }
  else if(e.code === 'ArrowLeft'){ prevCard(); }
  else if(e.key === 'g' || e.key === 'G'){ markKnown(); }
  else if(e.key === 'n' || e.key === 'N'){ markAgain(); }
});

// ---------------- Multiple Choice ----------------
function renderMC(){
  const list = document.getElementById('mc-list'); list.innerHTML = '';
  const letters = ['A','B','C','D','E','F'];
  mcQuestions.forEach((q, qi)=>{
    const ans = S.mc[qi], card = document.createElement('div');
    card.className = 'question-card'; card.id = 'mc-'+qi;
    if(ans !== undefined){ card.classList.add('answered', ans === q.c ? 'correct' : 'wrong'); }
    let opts = '<div class="options">';
    q.o.forEach((opt, oi)=>{
      let cls = 'option';
      if(ans !== undefined){ cls += ' disabled'; if(oi === q.c) cls += ' correct'; else if(oi === ans) cls += ' wrong'; }
      opts += `<div class="${cls}" onclick="answerMC(${qi}, ${oi})"><span class="letter">${letters[oi]}</span><span>${opt}</span></div>`;
    });
    opts += '</div>';
    card.innerHTML = `<div class="qnum">Frage ${qi+1} / ${mcQuestions.length}</div><div class="qtext">${q.q}</div>${opts}
      <div class="${ans!==undefined?'explanation show':'explanation'}"><strong>Erklärung:</strong> ${q.e}</div>`;
    list.appendChild(card);
  });
  updateMCStats(); reTypeset(list);
}
function answerMC(qi, oi){ if(S.mc[qi] !== undefined) return; S.mc[qi] = oi; save(); renderMCOne(qi); updateMCStats(); }
function renderMCOne(qi){
  const old = document.getElementById('mc-'+qi), y = window.scrollY;
  renderMC(); window.scrollTo(0,y);
}
function mcCounts(){ let done=0, correct=0; Object.entries(S.mc).forEach(([qi,a])=>{ if(mcQuestions[qi]){ done++; if(a===mcQuestions[qi].c) correct++; } }); return {done,correct}; }
function updateMCStats(){
  const {done, correct} = mcCounts(), n = mcQuestions.length;
  document.getElementById('mc-done').textContent = done;
  document.getElementById('mc-total').textContent = n;
  document.getElementById('mc-correct').textContent = correct;
  document.getElementById('mc-progress').style.width = (correct/n*100)+'%';
  document.getElementById('mc-progress-wrong').style.width = ((done-correct)/n*100)+'%';
  const result = document.getElementById('mc-result');
  if(done === n){
    document.getElementById('mc-final').textContent = correct+' / '+n;
    const p = correct/n;
    document.getElementById('mc-msg').textContent = p>=0.85 ? 'Hervorragend! Du bist bereit fürs Kolloquium.' : p>=0.6 ? 'Solide – wiederhole die falschen Fragen.' : 'Noch etwas üben! Geh die Karteikarten durch.';
    result.classList.add('show');
  } else result.classList.remove('show');
}
function resetMC(){ S.mc = {}; save(); renderMC(); }
function retryWrongMC(){ Object.keys(S.mc).forEach(qi=>{ if(S.mc[qi]!==mcQuestions[qi].c) delete S.mc[qi]; }); save(); renderMC();
  const first = mcQuestions.findIndex((_,i)=>S.mc[i]===undefined); if(first>=0) document.getElementById('mc-'+first).scrollIntoView({behavior:'smooth',block:'center'}); }

// ---------------- Freitext ----------------
const RATE = {1:'unsicher',2:'teilweise',3:'sicher'};
function renderFreitext(){
  const list = document.getElementById('ft-list'); list.innerHTML = '';
  ftQuestions.forEach((q, qi)=>{
    const r = S.ft[qi], card = document.createElement('div');
    card.className = 'ft-q' + (r ? ' r'+r : ''); card.id = 'ft-'+qi;
    card.innerHTML = `<div class="qnum">Frage ${qi+1} / ${ftQuestions.length}</div><div class="qtext">${q.q}</div>
      <label class="muted">Deine Antwort (optional):</label>
      <textarea placeholder="Stichpunkte / Notizen …"></textarea>
      <div style="margin-top:8px"><button class="btn btn-secondary btn-small" onclick="toggleFt(${qi})">Musterantwort zeigen</button></div>
      <div class="ft-show" id="ft-sol-${qi}"><strong>Musterantwort:</strong><ul>${q.s.map(s=>`<li>${s}</li>`).join('')}</ul></div>
      <div class="rate">Selbsteinschätzung:
        ${[1,2,3].map(v=>`<button class="r${v} ${r===v?'on':''}" onclick="rateFt(${qi},${v})">${RATE[v]}</button>`).join('')}
      </div>`;
    list.appendChild(card);
  });
  reTypeset(list);
}
function toggleFt(qi){ const el = document.getElementById('ft-sol-'+qi); el.classList.toggle('show'); reTypeset(el); }
function rateFt(qi, v){
  S.ft[qi] = (S.ft[qi]===v) ? undefined : v; if(S.ft[qi]===undefined) delete S.ft[qi]; save();
  const card = document.getElementById('ft-'+qi), r = S.ft[qi];
  card.className = 'ft-q' + (r ? ' r'+r : '');
  card.querySelectorAll('.rate button').forEach((b,i)=>b.classList.toggle('on', r===i+1));
}

// ---------------- Formeln & Glossar ----------------
function renderFormeln(){
  const list = document.getElementById('formel-list');
  list.innerHTML = formulas.map(f=>`<div class="formula-card"><h4>${f.title}</h4><div class="formula">${f.tex}</div><p>${f.note}</p></div>`).join('');
  reTypeset(list);
}
function renderGlossar(){
  const list = document.getElementById('glossar-list');
  list.innerHTML = glossar.map(g=>`<div class="term"><h4>${g.t}</h4><p>${g.d}</p></div>`).join('');
  reTypeset(list);
}

// ---------------- Lexikon ----------------
function renderLexikon(){
  if(!HAS_LEX) return;
  const q = document.getElementById('lex-search').value.trim().toLowerCase();
  const m = document.getElementById('lex-mod').value;
  const L = new Set(S.lex);
  const groups = {};
  lexikon.forEach((e,i)=>{
    if(m!=='all' && e.g!==m) return;
    const hay = (e.c+' '+(e.a||'')+' '+e.m+' '+e.d+' '+(e.x||'')).toLowerCase();
    if(q && !hay.includes(q)) return;
    (groups[e.g] = groups[e.g] || []).push([e,i]);
  });
  let html = '';
  LEX_GROUPS.forEach(g=>{
    if(!groups[g]) return;
    html += `<h3 class="lex-section">${g}</h3><div class="lex-wrap"><table class="lex-table"><thead><tr><th style="width:34px" title="sitzt">✓</th><th>Befehl / Begriff</th><th>Kurzform</th><th>Modul</th><th>Bedeutung &amp; Beispiel</th></tr></thead><tbody>`;
    groups[g].forEach(([e,i])=>{
      html += `<tr><td><input type="checkbox" class="lex-check" ${L.has(i)?'checked':''} onchange="toggleLex(${i},this.checked)" title="Als gelernt markieren"></td>
        <td class="cmd"><code>${e.c}</code></td><td>${e.a?`<code>${e.a}</code>`:'–'}</td><td><span class="modtag">${e.m}</span></td>
        <td>${e.d}${e.x?`<br><span class="lex-ex">${e.x}</span>`:''}</td></tr>`;
    });
    html += '</tbody></table></div>';
  });
  document.getElementById('lex-out').innerHTML = html || '<p class="muted">Kein Treffer.</p>';
  reTypeset(document.getElementById('lex-out'));
}
function toggleLex(i, on){ S.lex = S.lex.filter(x=>x!==i); if(on) S.lex.push(i); save(); }
if(HAS_LEX){
  document.getElementById('lex-intro').innerHTML = LEX_INTRO;
  document.getElementById('lex-mod').innerHTML = '<option value="all">Alle Kategorien</option>' + LEX_GROUPS.map(g=>`<option>${g}</option>`).join('');
}

// ---------------- Tracker ----------------
function scores(){
  const K = known(), nC = flashcards.length;
  const {done, correct} = mcCounts(), nM = mcQuestions.length;
  const ftVals = Object.values(S.ft).filter(Boolean), nF = ftQuestions.length;
  const ftScore = ftVals.reduce((s,v)=>s+(v===3?1:v===2?0.5:0),0);
  const parts = [
    {k:'Karteikarten', v:K.size/nC, w:0.45, txt:`${K.size} / ${nC} gelernt`},
    {k:'Multiple Choice', v:correct/nM, w:0.30, txt:`${correct} / ${nM} richtig (${done} beantwortet)`},
    {k:'Freitext', v:ftScore/nF, w:0.25, txt:`${ftVals.filter(v=>v===3).length} sicher · ${ftVals.filter(v=>v===2).length} teilweise · ${ftVals.filter(v=>v===1).length} unsicher`}
  ];
  if(HAS_LEX){ parts.forEach(p=>p.w*=0.85); parts.push({k:'Lexikon', v:S.lex.length/lexikon.length, w:0.15, txt:`${S.lex.length} / ${lexikon.length} Befehle sitzen`}); }
  const total = parts.reduce((s,p)=>s+p.v*p.w,0)/parts.reduce((s,p)=>s+p.w,0);
  return {parts, total};
}
function updateHeader(){
  const t = Math.round(scores().total*100);
  document.getElementById('hdr-pct').textContent = t+' %';
  document.getElementById('hdr-bar').style.width = t+'%';
}
function renderTracker(){
  const {parts, total} = scores(), pct = Math.round(total*100);
  document.getElementById('ring').setAttribute('stroke-dashoffset', (339.3*(1-total)).toFixed(1));
  document.getElementById('ring-txt').textContent = pct+' %';
  document.getElementById('trk-headline').textContent = pct>=85 ? 'Kolloquium kann kommen 💪' : pct>=50 ? 'Auf gutem Weg' : pct>0 ? 'Angefangen – dranbleiben!' : 'Noch nicht gestartet';
  document.getElementById('trk-desc').textContent = 'Gewichtet aus Karteikarten, Multiple Choice' + (HAS_LEX?', Freitext-Selbsteinschätzung und Lexikon.':' und Freitext-Selbsteinschätzung.');
  document.getElementById('trk-last').textContent = S.last ? `Zuletzt gelernt: ${new Date(S.last).toLocaleString('de-DE')} · Lerntage: ${S.days.length}` : '';
  document.getElementById('trk-cards').innerHTML = parts.map(p=>`<div class="track-card"><h4>${p.k}</h4><div class="big">${Math.round(p.v*100)} %</div><div class="sub">${p.txt}</div><div class="progress"><div class="progress-bar" style="width:${p.v*100}%"></div></div></div>`).join('');
  const K = known(), A = again();
  document.getElementById('trk-topics').innerHTML = topics.map(t=>{
    const ids = flashcards.map((c,i)=>c.t===t?i:-1).filter(i=>i>=0);
    const k = ids.filter(i=>K.has(i)).length, a = ids.filter(i=>A.has(i)&&!K.has(i)).length;
    return `<div class="topic-row"><span>${t}</span><div class="progress"><div class="progress-bar" style="width:${k/ids.length*100}%"></div><div class="progress-bar again" style="width:${a/ids.length*100}%"></div></div><span class="muted" style="text-align:right">${k}/${ids.length}</span></div>`;
  }).join('');
  const againIds = [...A].filter(i=>!K.has(i));
  const wrongMC = Object.entries(S.mc).filter(([qi,a])=>mcQuestions[qi] && a!==mcQuestions[qi].c).map(([qi])=>+qi);
  const weakFT = Object.entries(S.ft).filter(([,v])=>v===1).map(([qi])=>+qi);
  let todo = '';
  if(againIds.length) todo += `<p><strong>${againIds.length} Karteikarte(n) „Nochmal“</strong> – <a class="btn btn-warn btn-small" style="text-decoration:none" onclick="document.getElementById('flash-filter').value='again';applyFilter();openTab('flash')">jetzt üben</a></p>`;
  if(wrongMC.length) todo += `<p><strong>${wrongMC.length} MC-Frage(n) falsch:</strong></p><ul class="againlist">${wrongMC.map(qi=>`<li><a onclick="openTab('mc');document.getElementById('mc-${qi}').scrollIntoView({block:'center'})">Frage ${qi+1}</a>: ${mcQuestions[qi].q}</li>`).join('')}</ul>`;
  if(weakFT.length) todo += `<p><strong>Freitext „unsicher“:</strong></p><ul class="againlist">${weakFT.map(qi=>`<li><a onclick="openTab('freitext');document.getElementById('ft-${qi}').scrollIntoView({block:'center'})">Frage ${qi+1}</a>: ${ftQuestions[qi].q}</li>`).join('')}</ul>`;
  document.getElementById('trk-todo').innerHTML = todo || '<p class="muted">Keine offenen Baustellen markiert. 👍</p>';
  reTypeset(document.getElementById('tab-tracker'));
}
function exportProgress(){
  const blob = new Blob([JSON.stringify({key:KEY, data:S},null,1)],{type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'Fortschritt_'+META.id+'.json'; a.click();
}
function importProgress(inp){
  const f = inp.files[0]; if(!f) return;
  f.text().then(t=>{ try{ const j = JSON.parse(t); S = Object.assign(blank(), j.data||j); save(); refreshAll(); document.getElementById('trk-msg').textContent='✓ Fortschritt importiert.'; }catch(e){ document.getElementById('trk-msg').textContent='Datei konnte nicht gelesen werden.'; } });
  inp.value='';
}
let resetArmed = false;
function resetAll(){
  const msg = document.getElementById('trk-msg');
  if(!resetArmed){ resetArmed = true; msg.textContent = 'Nochmal auf „Alles zurücksetzen“ klicken, um wirklich alles zu löschen.'; setTimeout(()=>{resetArmed=false;},5000); return; }
  resetArmed = false; S = blank(); try{ localStorage.removeItem(KEY); }catch(e){} refreshAll(); msg.textContent = 'Zurückgesetzt.';
}
function refreshAll(){ applyFilter(); renderMC(); renderFreitext(); renderFormeln(); renderGlossar(); renderLexikon(); renderTracker(); updateHeader(); }
refreshAll();
