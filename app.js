/* Magyar Ruleta — app screens and games. Depends on lib.js (MR), services.js (MRS), lessons.js, topics.js. */
{
const $ = id => document.getElementById(id);
const store = { get(k){try{return localStorage.getItem(k)}catch(e){return null}}, set(k,v){try{localStorage.setItem(k,v)}catch(e){}}, getItem(k){return this.get(k)}, setItem(k,v){this.set(k,v)} };
const load = (k, d) => { try { return JSON.parse(store.get(k)) || d; } catch(e) { return d; } };
const save = (k, v) => store.set(k, JSON.stringify(v));
const pad = n => String(n).padStart(2,'0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; };
const now = () => { const d = new Date(); return `${today()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const shuffle = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const el = (tag, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; };

const S = { flow:null, practices:[], done:[], results:[], current:-1, qmode:'wheel', qi:0, spinning:false, landed:false, angle:0, rec:null };
let SRS = load('mr_srs', {}), LOG = load('mr_log', []);
const WORDS = {}; MR_TOPICS.forEach(t => t.chunks.forEach(c => c.words.forEach(w => { WORDS[w.id] = { w, t, c }; })));

function show(id){ document.querySelectorAll('.stage').forEach(s=>s.classList.toggle('active', s.id===id)); window.scrollTo(0,0); }

/* ---------- speech (device's Hungarian voice) ---------- */
let huVoice = null;
function pickVoice(){ if (!window.speechSynthesis) return; huVoice = speechSynthesis.getVoices().find(v => /^hu/i.test(v.lang)) || null; }
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text){
  if (!window.speechSynthesis) { $('voiceNote').textContent = 'This browser cannot speak.'; return; }
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'hu-HU'; u.rate = .85; if (huVoice) u.voice = huVoice;
  speechSynthesis.speak(u);
  $('voiceNote').textContent = huVoice ? '' : 'No Hungarian voice found on this device; the sound may be wrong.';
}

/* ---------- learning log + CSV ---------- */
const COLS = ['date','time','activity','topic','chunk','word','question','given','correct','result','box'];
function logAnswer(r){
  const d = new Date(); const x = WORDS[r.wordId];
  LOG.push({ date: today(), time: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`, activity: r.activity,
    topic: x ? x.t.en : (r.topic||''), chunk: x ? x.c.en : '', word: r.word, question: r.question, given: r.given, correct: r.correct,
    result: r.ok ? 'right' : 'wrong', box: x && SRS[r.wordId] ? SRS[r.wordId].box : '' });
  save('mr_log', LOG);
}
const csvText = () => MR.csv(LOG, COLS);
function downloadCsv(){ MRS.saveBlob(new Blob(['﻿' + csvText()], {type:'text/csv'}), 'magyar-ruleta-log.csv'); }
// Laptop (Edge/Chrome): keep ONE csv file updated. Handle kept in IndexedDB.
const idb = (mode, fn) => new Promise((res, rej) => { const o = indexedDB.open('mr', 1); o.onupgradeneeded = () => o.result.createObjectStore('kv');
  o.onsuccess = () => { const tx = o.result.transaction('kv', mode); const r = fn(tx.objectStore('kv')); tx.oncomplete = () => res(r && r.result); tx.onerror = () => rej(tx.error); }; o.onerror = () => rej(o.error); });
const getHandle = () => idb('readonly', s => s.get('csv')).catch(() => null);
async function writeLinked(ask){
  const h = await getHandle(); if (!h) return false;
  let p = await h.queryPermission({ mode:'readwrite' });
  if (p !== 'granted' && ask) p = await h.requestPermission({ mode:'readwrite' });
  if (p !== 'granted') { $('csvNote').textContent = 'Tap "💾 Update CSV" to save to ' + h.name; return false; }
  const w = await h.createWritable(); await w.write('﻿' + csvText()); await w.close();
  $('csvNote').textContent = `CSV updated: ${h.name} (${LOG.length} answers) at ${now().slice(11)}`; return true;
}
if (window.showSaveFilePicker) {
  $('bLink').hidden = false;
  getHandle().then(h => { if (h) $('csvNote').textContent = 'Linked CSV: ' + h.name; });
  $('bLink').onclick = async () => { try {
    const h = await showSaveFilePicker({ suggestedName:'magyar-ruleta-log.csv', types:[{ description:'CSV', accept:{ 'text/csv':['.csv'] } }] });
    await idb('readwrite', s => s.put(h, 'csv')); await writeLinked(true);
  } catch(e) { if (e.name !== 'AbortError') $('csvNote').textContent = 'Could not link the file (' + e.name + ').'; } };
}
$('bCsv').onclick = downloadCsv;
async function saveCsvButton(){ if (!(await writeLinked(true).catch(() => false))) downloadCsv(); }
$('bSaveCsv').onclick = saveCsvButton;

/* ---------- home ---------- */
function stats(){
  return { streak: MR.streak(LOG.map(r => r.date), today()), points: LOG.filter(r => r.result === 'right').length * 10,
    mastered: Object.values(SRS).filter(x => x.box >= 4).length, due: MR.dueWords(SRS, today()).length };
}
function renderHome(){
  const s = stats();
  $('stStreak').textContent = s.streak; $('stPoints').textContent = s.points; $('stMastered').textContent = s.mastered;
  $('bReview').textContent = s.due ? `🔁 Ismétlés · Review today (${s.due})` : '🔁 Nothing to review today ✓';
  $('bReview').disabled = !s.due;
  const list = $('topicList'); list.innerHTML = '';
  MR_TOPICS.forEach(t => {
    const ids = t.chunks.flatMap(c => c.words.map(w => w.id)), st = MR.wordStatus(ids, SRS);
    const badges = load('mr_badges', {}); const card = el('div', undefined, 'card topic'); card.appendChild(el('h3', `${t.emoji} ${t.hu} · ${t.en}${badges[t.id] ? ' 🏆' : ''}`));
    card.appendChild(el('div', `${st.mastered} mastered · ${st.learning} learning · ${st.new} new — of ${ids.length} words`, 'muted'));
    const bar = el('div', undefined, 'pbar'), fill = el('i'); fill.style.width = Math.round(100 * (st.mastered + st.learning * .4) / ids.length) + '%'; bar.appendChild(fill); card.appendChild(bar);
    const chips = el('div', undefined, 'chips');
    t.chunks.forEach((c, i) => { const cs = MR.wordStatus(c.words.map(w => w.id), SRS), b = el('button');
      b.append(el('span', `${i+1}. ${c.hu} · ${c.en}`), el('small', cs.new === c.words.length ? 'start' : `${cs.mastered}/${c.words.length} ✅`));
      b.onclick = () => startChunk(t, c); chips.appendChild(b); });
    if (t.reading) { const b = el('button'); b.append(el('span', `📖 Olvasás · ${t.reading.title}`), el('small', 'read')); b.onclick = () => startTopicReading(t); chips.appendChild(b); }
    const ready = ids.every(id => SRS[id]), m = el('button');
    m.append(el('span', '🏆 Mastery check'), el('small', badges[t.id] ? 'passed ✓' : ready ? 'ready' : 'finish all parts first'));
    m.disabled = !ready; m.style.opacity = ready ? 1 : .5; m.onclick = () => startMastery(t); chips.appendChild(m);
    card.appendChild(chips); list.appendChild(card);
  });
  const rl = $('readList'); rl.innerHTML = ''; const hist = load('mr_history', []); const rows = MR.progressSummary(MR_LESSONS, hist).rows;
  const rnd = el('button'); rnd.append(el('span', '🎲 Random reading'), el('small', '')); rnd.onclick = () => startReading(MR.pickLesson(MR_LESSONS, hist)); rl.appendChild(rnd);
  MR_LESSONS.forEach((l, i) => { const b = el('button'); b.append(el('span', l.theme), el('small', rows[i].plays ? `best ${rows[i].best}/10` : 'new')); b.onclick = () => startReading(l); rl.appendChild(b); });
  show('sHome');
}

/* ---------- question builders ---------- */
const KIND_LABEL = { meaning:'Meaning', magyarul:'Magyarul', listen:'Listen', pl:'Plural', acc:'Object -t', poss:'His/her' };
const FORM_Q = { pl:'plural (many)', acc:'object form ("I see the …")', poss:'"his / her …"' };
function practiceFor(w, kind, pool){
  const others = shuffle(pool.filter(x => x.hu !== w.hu)).slice(0, 2);
  const base = { type: KIND_LABEL[kind], noun: w.hu, wordId: w.id, say: null };
  const mix = (right, wrongs) => { const o = shuffle([right, ...wrongs]); return { options: o, answer: o.indexOf(right) }; };
  if (kind === 'meaning') return Object.assign(base, { question:`What does "${w.hu}" mean?`, say:w.hu, explanation:`${w.emoji} ${w.hu} = ${w.en}` }, mix(w.en, others.map(x => x.en)));
  if (kind === 'magyarul') return Object.assign(base, { question:`${w.emoji} "${w.en}" — in Hungarian?`, explanation:`${w.en} = ${w.hu}` }, mix(w.hu, others.map(x => x.hu)));
  if (kind === 'listen') return Object.assign(base, { question:'🔊 Listen — which word do you hear?', say:w.hu, explanation:`${w.emoji} ${w.hu} = ${w.en}` }, mix(w.hu, others.map(x => x.hu)));
  const f = MR.formOptions(w, kind);
  return Object.assign(base, { question:`${w.emoji} ${w.hu} → ${FORM_Q[kind]}?`, explanation:`${w.hu} → ${w.forms[kind]}`, options:f.options, answer:f.answer });
}

/* ---------- chunk flow: meet → match → wheel → forms → done ---------- */
function startChunk(t, c){
  S.flow = { kind:'chunk', t, c, words:c.words, mistakes:new Set(), right:0, total:0 };
  S.mi = 0; showMeet();
}
function showMeet(){
  const f = S.flow, w = f.words[S.mi];
  $('meetTitle').textContent = `${f.t.emoji} ${f.c.en}`; $('meetCount').textContent = `${S.mi+1}/${f.words.length}`;
  $('mPic').textContent = w.emoji; $('mHu').textContent = w.hu; $('mEn').textContent = w.en;
  $('mForms').textContent = `many: ${w.forms.pl} · object: ${w.forms.acc} · his/her: ${w.forms.poss}`;
  $('mBack').style.visibility = S.mi ? 'visible' : 'hidden';
  show('sMeet'); speak(w.hu);
}
$('mSay').onclick = () => speak(S.flow.words[S.mi].hu);
$('mBack').onclick = () => { if (S.mi > 0) { S.mi--; showMeet(); } };
$('mNext').onclick = () => { if (S.mi < S.flow.words.length - 1) { S.mi++; showMeet(); } else startMatch(); };

function startMatch(){
  const f = S.flow, g = $('matchGrid'); g.innerHTML = ''; let sel = null, left = f.words.length; const tried = new Set();
  $('matchTitle').textContent = `${f.t.emoji} ${f.c.en}`; $('matchCount').textContent = `0/${f.words.length}`;
  const hu = shuffle(f.words), en = shuffle(f.words);
  hu.forEach((w, i) => { g.appendChild(tile(w, 'hu', w.hu)); g.appendChild(tile(en[i], 'en', en[i].en)); });
  function tile(w, side, text){ const b = el('button', text); b.dataset.id = w.id; b.dataset.side = side;
    b.onclick = () => {
      if (!sel || sel.dataset.side === side) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); if (side === 'hu') speak(w.hu); return; }
      const a = sel; sel = null; a.classList.remove('sel');
      const huId = side === 'hu' ? b.dataset.id : a.dataset.id;
      if (a.dataset.id === b.dataset.id) {
        a.classList.add('ok'); b.classList.add('ok'); left--; $('matchCount').textContent = `${f.words.length-left}/${f.words.length}`;
        const ww = WORDS[huId].w; const ok = !tried.has(huId); f.total++; if (ok) f.right++;
        logAnswer({ activity:'match', wordId:huId, word:ww.hu, question:'match meaning', given: ok ? ww.en : '(wrong pair first)', correct:ww.en, ok });
        if (!left) { confetti(); setTimeout(startWheel, 1100); }
      } else { tried.add(huId); f.mistakes.add(huId); [a, b].forEach(x => { x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 500); }); }
    }; return b; }
  show('sMatch');
}

function startWheel(){
  const f = S.flow, kinds = ['meaning','magyarul','listen'];
  S.practices = f.words.map(w => practiceFor(w, kinds[Math.floor(Math.random()*3)], f.words));
  S.done = Array(S.practices.length).fill(false); S.results = []; S.landed = false; S.current = -1; S.qmode = 'wheel';
  $('wheelStep').textContent = '3 · Ruletta · Spin and answer';
  show('sWheel'); drawWheel(); updateWheelText();
}
function startForms(){
  const kinds = ['pl','acc','poss'];
  startList(S.flow.words.map(w => practiceFor(w, kinds[Math.floor(Math.random()*3)], S.flow.words)), '4 · Alakok · Word forms');
}
function startList(practices, label){
  S.practices = shuffle(practices); S.done = Array(S.practices.length).fill(false); S.results = []; S.qmode = 'list'; S.qi = 0; S.listLabel = label;
  S.current = 0; openQuestion();
}

/* ---------- review (spaced repetition) ---------- */
$('bReview').onclick = () => {
  const ids = MR.dueWords(SRS, today()).slice(0, 20); if (!ids.length) return;
  const kinds = ['meaning','magyarul','listen','pl','acc','poss'];
  S.flow = { kind:'review', mistakes:new Set(), right:0, total:0 };
  startList(ids.map(id => { const x = WORDS[id]; return x ? practiceFor(x.w, kinds[Math.floor(Math.random()*kinds.length)], x.c.words) : null; }).filter(Boolean), '🔁 Ismétlés · Review');
};

/* ---------- wheel ---------- */
const cv = $('wheel'), ctx = cv.getContext('2d');
const COLORS = ['#E4253B','#D4AC0D','#477944','#D35400','#2471A3','#7D3C98','#B03A2E','#117A65','#AF601A','#1F618D'];
const short = t => t.length > 13 ? t.slice(0,12) + '…' : t;
function drawWheel(){
  const N = S.practices.length, ARC = 2*Math.PI/N;
  ctx.clearRect(0,0,500,500); ctx.lineWidth = 3; ctx.strokeStyle = '#fff';
  for (let i=0;i<N;i++){
    const a = S.angle + i*ARC;
    ctx.fillStyle = S.done[i] ? '#3A3F4D' : COLORS[i % COLORS.length];
    ctx.beginPath(); ctx.arc(250,250,230,a,a+ARC); ctx.arc(250,250,64,a+ARC,a,true); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(250+Math.cos(a+ARC/2)*150, 250+Math.sin(a+ARC/2)*150); ctx.rotate(a+ARC/2);
    ctx.fillStyle = S.done[i] ? '#8a8f9c' : '#fff'; ctx.font = '700 17px "Plus Jakarta Sans",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(S.done[i] ? '✓' : short(S.practices[i].type), 0, 0); ctx.restore();
  }
  ctx.beginPath(); ctx.arc(250,250,60,0,2*Math.PI); ctx.fillStyle='#181A23'; ctx.fill();
  ctx.fillStyle='#fff'; ctx.font='800 17px "Plus Jakarta Sans",sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  ctx.fillText(S.landed ? 'START' : 'PÖRGESS', 250, 250);
}
function updateWheelText(){ $('wheelCount').textContent = `${S.done.filter(Boolean).length}/${S.practices.length}`; $('wheelHint').textContent = S.landed ? `${S.practices[S.current].type} — tap the wheel to open the question` : 'Tap the middle to spin'; }
cv.onclick = () => {
  if (S.spinning) return;
  if (S.landed) { openQuestion(); return; }
  const target = MR.pickSlice(S.done); if (target < 0) return;
  const ARC = 2*Math.PI/S.practices.length;
  S.spinning = true; $('wheelHint').textContent = 'Pörög a kerék…';
  let end = -Math.PI/2 - (target+.5)*ARC + (Math.random()-.5)*ARC*.6;
  while (end < S.angle + 3*2*Math.PI) end += 2*Math.PI;
  const from = S.angle, dur = 2200 + Math.random()*800, t0 = performance.now(), ease = t => 1 - Math.pow(1-t, 3);
  const step = t => { const k = Math.min(1,(t-t0)/dur); S.angle = from + (end-from)*ease(k); drawWheel();
    if (k < 1) requestAnimationFrame(step); else { S.angle = end % (2*Math.PI); S.spinning=false; S.landed=true; S.current=target; drawWheel(); updateWheelText(); } };
  requestAnimationFrame(step);
};

/* ---------- question screen ---------- */
function openQuestion(){
  const p = S.practices[S.current];
  $('ansType').textContent = S.qmode === 'list' ? `${S.listLabel} · ${p.type}` : p.type;
  $('ansCount').textContent = `${S.done.filter(Boolean).length+1}/${S.practices.length}`;
  $('ansQ').textContent = p.question; $('ansList').innerHTML = ''; $('bNext').hidden = true; $('ansFb').hidden = true;
  $('ansSayRow').hidden = !p.say;
  p.options.forEach((o,i) => { const b = el('button'); b.append(el('strong', 'ABC'[i] + ')'), el('span', o)); b.onclick = () => answer(i); $('ansList').appendChild(b); });
  show('sAns'); if (p.say && p.type === 'Listen') speak(p.say);
}
$('ansSay').onclick = () => { const p = S.practices[S.current]; if (p && p.say) speak(p.say); };
function answer(i){
  const p = S.practices[S.current], btns = [...$('ansList').children];
  if (S.done[S.current]) return;
  const ok = i === p.answer; S.done[S.current] = true; btns.forEach(b => b.disabled = true);
  btns[p.answer].classList.add('ok'); if (!ok) btns[i].classList.add('no');
  S.results.push({ type:p.type, noun:p.noun, question:p.question, given:p.options[i], correct:p.options[p.answer], ok, explain:p.explanation || '' });
  const fb = $('ansFb'); fb.innerHTML = '<b></b><span></span>'; fb.hidden = false;
  fb.firstChild.textContent = ok ? '✓ Helyes! · Correct!' : '✗ Nem egészen · Not quite — correct: ' + p.options[p.answer];
  fb.firstChild.style.color = ok ? '#7fd48a' : '#ff9b8f'; fb.lastChild.textContent = p.explanation || '';
  ok ? confetti() : tomatoes();
  const f = S.flow;
  if (p.wordId) {
    if (f) { f.total++; if (ok) f.right++; else f.mistakes.add(p.wordId); }
    if (f && (f.kind === 'review' || f.kind === 'mastery')) { const box = MR.leitner((SRS[p.wordId]||{}).box, ok); SRS[p.wordId] = { box, due: MR.dueDate(today(), box) }; save('mr_srs', SRS); }
    logAnswer({ activity: f ? (f.kind === 'review' || f.kind === 'mastery' ? f.kind : (S.qmode === 'wheel' ? 'wheel' : 'forms')) : 'reading', wordId:p.wordId, word:p.noun, question:p.question, given:p.options[i], correct:p.options[p.answer], ok });
  } else {
    if (f) { f.total++; if (ok) f.right++; }
    logAnswer({ activity: f && f.kind === 'treading' ? 'topic reading' : 'reading', topic: S.lesson ? S.lesson.theme : '', word:p.noun, question:p.question, given:p.options[i], correct:p.options[p.answer], ok });
  }
  S.landed = false;
  const last = S.done.every(Boolean);
  if (last) setTimeout(afterSet, 1800); else $('bNext').hidden = false;
}
$('bNext').onclick = () => {
  if (S.qmode === 'wheel') { show('sWheel'); drawWheel(); updateWheelText(); }
  else { S.current++; openQuestion(); }
};
function afterSet(){
  const f = S.flow;
  if (!f) return finishReading();
  if (f.kind === 'chunk' && S.qmode === 'wheel') return startForms();
  if (f.kind === 'chunk') return startBuild();
  if (f.kind === 'treading') return finishTopicReading();
  if (f.kind === 'mastery') return finishMastery();
  return finishReview();
}

/* ---------- 5 sentence builder ---------- */
function startBuild(){
  const f = S.flow; S.bi = 0; S.results = []; f.sentences = shuffle(f.c.sentences || []);
  if (!f.sentences.length) return finishChunk();
  $('buildTitle').textContent = `${f.t.emoji} ${f.c.en}`; showBuild();
}
function showBuild(){
  const f = S.flow, sen = f.sentences[S.bi]; S.placed = [];
  $('buildCount').textContent = `${S.bi+1}/${f.sentences.length}`; $('buildEn').textContent = sen.en;
  $('buildFb').hidden = true; $('buildNext').hidden = true; $('buildCheck').hidden = false; $('buildCheck').disabled = true;
  let tiles = sen.hu.split(' '); do { tiles = shuffle(tiles); } while (tiles.length > 1 && tiles.join(' ') === sen.hu);
  S.pool = tiles; drawBuild(); show('sBuild');
}
function drawBuild(){
  const slot = $('buildSlot'), pool = $('buildPool'); slot.innerHTML = ''; pool.innerHTML = '';
  S.placed.forEach((w, i) => { const b = el('button', w); b.onclick = () => { if (!$('buildNext').hidden) return; S.pool.push(S.placed.splice(i,1)[0]); drawBuild(); }; slot.appendChild(b); });
  S.pool.forEach((w, i) => { const b = el('button', w); b.onclick = () => { S.placed.push(S.pool.splice(i,1)[0]); drawBuild(); }; pool.appendChild(b); });
  $('buildCheck').disabled = S.pool.length > 0;
}
$('buildSay').onclick = () => speak(S.flow.sentences[S.bi].hu);
$('buildCheck').onclick = () => {
  const f = S.flow, sen = f.sentences[S.bi], ok = MR.checkOrder(S.placed, sen.hu);
  f.total++; if (ok) f.right++;
  S.results.push({ noun: sen.hu, given: S.placed.join(' '), correct: sen.hu, ok });
  logAnswer({ activity:'sentence', topic: f.t.en, word: sen.hu, question: sen.en, given: S.placed.join(' '), correct: sen.hu, ok });
  const fb = $('buildFb'); fb.hidden = false; fb.innerHTML = '<b></b><span></span>';
  fb.firstChild.textContent = ok ? '✓ Helyes! · Correct!' : '✗ Nem egészen · Not quite'; fb.firstChild.style.color = ok ? '#7fd48a' : '#ff9b8f';
  fb.lastChild.textContent = sen.hu; ok ? confetti() : tomatoes(); speak(sen.hu);
  $('buildCheck').hidden = true; $('buildNext').hidden = false;
};
$('buildNext').onclick = () => { S.bi++; if (S.bi < S.flow.sentences.length) showBuild(); else finishChunk(); };

/* ---------- topic reading: tap a word for help, then questions ---------- */
function startTopicReading(t){
  const r = t.reading; S.flow = { kind:'treading', t, right:0, total:0, mistakes:new Set() };
  $('trTitle').textContent = `${t.emoji} ${r.title}`; $('trWords').textContent = `${MR.wordCount(r.text)} words`;
  $('trSrc').textContent = r.title; $('trSrc').href = r.url; $('trEn').textContent = r.translation; $('trGloss').textContent = 'Tap a word to see its meaning.';
  const box = $('trText'); box.innerHTML = '';
  MR.tokens(r.text).forEach((tk, i) => { if (i) box.appendChild(document.createTextNode(' ')); const sp = el('span', tk.raw, 'tw');
    sp.onclick = () => { box.querySelectorAll('.tw.on').forEach(x => x.classList.remove('on')); sp.classList.add('on'); $('trGloss').textContent = `${tk.key} → ${r.gloss[tk.key] || '?'}`; speak(tk.key);
      logAnswer({ activity:'tap help', topic:t.en, word:tk.key, question:'looked up', given:'', correct:r.gloss[tk.key] || '', ok:true }); };
    box.appendChild(sp); });
  show('sTRead');
}
$('trSay').onclick = () => speak(S.flow.t.reading.text);
$('trGo').onclick = () => {
  const r = S.flow.t.reading;
  startList(r.questions.map(q => { const o = shuffle(q.options); return { type:'Reading', noun: q.q, question: q.q, options: o, answer: o.indexOf(q.options[0]), explanation: q.explanation }; }), '📖 Olvasás');
};
function finishTopicReading(){
  const f = S.flow;
  endScreen(`Olvasás kész! ${f.right}/${f.total}`, 'Read it aloud again tomorrow: re-reading a text you understand builds speed.', S.results, renderHome);
  $('bContinue').textContent = 'Home';
}

/* ---------- mastery check (whole topic) ---------- */
function startMastery(t){
  const words = shuffle(t.chunks.flatMap(c => c.words)).slice(0, 12), all = t.chunks.flatMap(c => c.words);
  const kinds = ['meaning','magyarul','listen','pl','acc','poss'];
  S.flow = { kind:'mastery', t, right:0, total:0, mistakes:new Set() };
  startList(words.map((w, i) => practiceFor(w, kinds[i % kinds.length], all)), '🏆 Mastery');
}
function finishMastery(){
  const f = S.flow, pass = f.right >= Math.ceil(f.total * .8);
  if (pass) { const b = load('mr_badges', {}); b[f.t.id] = today(); save('mr_badges', b); }
  endScreen(pass ? `🏆 Mastered! ${f.right}/${f.total}` : `${f.right}/${f.total} — almost!`,
    pass ? `${f.t.en}: topic mastered. Keep doing the daily review so the words stay.` : 'You need 80% (10 of 12). Missed words come back in tomorrow\'s review — try again after that.', S.results, renderHome);
  $('bContinue').textContent = 'Home';
}

/* ---------- endings ---------- */
function endScreen(title, sub, rows, cont){
  $('endTitle').textContent = title; $('endSub').textContent = sub;
  const t = $('endTable'); t.innerHTML = ''; const h = el('tr'); ['#','Word','You','Correct'].forEach(x => h.appendChild(el('th', x))); t.appendChild(h);
  rows.forEach((r,i) => { const tr = el('tr'); [i+1, r.noun, (r.ok?'✓ ':'✗ ')+r.given, r.correct].forEach(v => tr.appendChild(el('td', v))); t.appendChild(tr); });
  $('bContinue').onclick = cont; $('bStopRec').hidden = !S.rec;
  $('bMail').hidden = $('bTxt').hidden = !S.lesson || !!S.flow;
  show('sEnd'); writeLinked(false).catch(() => {});
}
function finishChunk(){
  const f = S.flow;
  f.words.forEach(w => { const prev = (SRS[w.id]||{}).box || 0; const box = f.mistakes.has(w.id) ? 1 : Math.max(prev, 2); SRS[w.id] = { box, due: MR.dueDate(today(), box) }; });
  save('mr_srs', SRS);
  const next = f.t.chunks[f.t.chunks.indexOf(f.c) + 1];
  endScreen(`Szép munka! ${f.right}/${f.total}`, `${f.c.en}: ${f.words.length} words are now in your review. Words you missed come back tomorrow; the others in 2 days.`, S.results,
    () => next ? startChunk(f.t, next) : renderHome());
  $('bContinue').textContent = next ? `Next: ${next.en} ▶` : 'Home';
}
function finishReview(){
  const f = S.flow;
  endScreen(`Ismétlés kész! ${f.right}/${f.total}`, 'Right answers move to a later review; missed words come back tomorrow.', S.results, renderHome);
  $('bContinue').textContent = 'Home';
}

/* ---------- readings (authentic texts) ---------- */
function startReading(l){
  S.flow = null; S.lesson = l;
  $('readBadge').textContent = `${l.theme} · ${l.level}`; $('readPart').textContent = `${MR.wordCount(l.text)} words`;
  $('huText').textContent = l.text; $('enText').textContent = l.translation; $('srcLink').textContent = l.title; $('srcLink').href = l.url;
  show('sRead');
}
$('bReady').onclick = () => {
  S.practices = S.lesson.practices; S.done = Array(S.practices.length).fill(false); S.results = []; S.landed = false; S.current = -1; S.qmode = 'wheel';
  $('wheelStep').textContent = `📖 ${S.lesson.theme}`; show('sWheel'); drawWheel(); updateWheelText();
};
function session(){ return { date: now(), topic: S.lesson.theme, level: S.lesson.level, title: S.lesson.title, url: S.lesson.url, part: 1, text: S.lesson.text, translation: S.lesson.translation, results: S.results }; }
function finishReading(){
  const score = S.results.filter(r => r.ok).length, h = load('mr_history', []);
  h.push({ date: now(), lessonId: S.lesson.id, theme: S.lesson.theme, score, missed: [...new Set(S.results.filter(r => !r.ok).map(r => r.noun))] }); save('mr_history', h);
  endScreen(`Kész! ${score}/${S.results.length}`, S.lesson.theme, S.results, renderHome);
  $('bContinue').textContent = 'Home';
  const to = store.get('mr_email') || ''; $('mailNote').textContent = to ? 'Email goes to: ' + to : '';
}
$('bMail').onclick = () => { const s = session(); location.href = 'mailto:' + encodeURIComponent(store.get('mr_email')||'') + '?subject=' + encodeURIComponent(`Magyar Ruleta — ${s.topic} — ${s.results.filter(r=>r.ok).length}/10`) + '&body=' + encodeURIComponent(MR.emailBody(s)); };
$('bTxt').onclick = () => MRS.saveBlob(new Blob([MR.scoreTxt(session())], {type:'text/plain'}), 'magyar-ruleta-score-' + now().replace(/[ :]/g,'-') + '.txt');
$('bHome').onclick = renderHome;
$('bReadLog').onclick = () => {
  const h = load('mr_history', []), s = MR.progressSummary(MR_LESSONS, h);
  $('progTotals').textContent = `${s.sessions} readings · ${s.played}/${MR_LESSONS.length} texts played`;
  const t = $('progTable'); t.innerHTML = ''; const hd = el('tr'); ['Text','Played','Best','Last'].forEach(x => hd.appendChild(el('th', x))); t.appendChild(hd);
  MR_LESSONS.forEach((l,i) => { const r = s.rows[i], tr = el('tr'); [l.theme, r.plays, r.best === null ? '—' : r.best + '/10', r.last || '—'].forEach(v => tr.appendChild(el('td', v))); t.appendChild(tr); });
  $('progMissed').textContent = [...new Set(h.flatMap(x => x.missed || []))].join(', ') || '—';
  show('sProg');
};
$('bProgBack').onclick = renderHome;
$('bLog').onclick = () => MRS.saveBlob(new Blob([MR.historyTxt(MR_LESSONS, load('mr_history', []))], {type:'text/plain'}), 'magyar-ruleta-reading-log-' + now().replace(/[ :]/g,'-') + '.txt');

/* ---------- optional recording (vertical video) ---------- */
async function startRec(){
  $('tv').style.display = 'block'; $('recBadge').hidden = false;
  try {
    const r = await MRS.startRecording($('cam'), { savedMicId: store.get('mr_mic'), centerX: () => { const b = $('app').getBoundingClientRect(); return b.left + b.width/2; } });
    S.rec = r.mode; $('bRec').textContent = '■ Stop & save video'; await fillMics(r.mic); $('micCard').hidden = false;
    if (r.mode !== 'page') { $('recNote').hidden = false; $('recNote').innerHTML = '<b>The page cannot record the screen here.</b> <span id="why"></span><ol><li>Open Control Center, long-press <b>Screen Recording</b>.</li><li>Turn <b>Microphone ON</b>, tap Start, come back.</li><li>Stop it at the end; the video is in Photos.</li></ol>'; $('why').textContent = r.reason; }
  } catch(e) { $('recNote').hidden = false; $('recNote').textContent = 'Camera or microphone not allowed (' + e.name + ').'; $('recBadge').hidden = true; }
}
async function stopRec(){
  const saved = await MRS.stopRecording('magyar-ruleta-' + now().replace(/[ :]/g,'-')).catch(() => null);
  S.rec = null; $('tv').style.display = 'none'; $('bRec').textContent = '● Record video'; $('bStopRec').hidden = true; $('micCard').hidden = true;
  $('recNote').hidden = false; $('recNote').textContent = saved ? `Video saved: ${saved} (Downloads on laptop, Files on iPhone).` : 'Recording stopped.';
}
$('bRec').onclick = () => (S.rec ? stopRec() : startRec());
$('bStopRec').onclick = stopRec;
async function fillMics(mic){
  try { const list = await MRS.listMics(); const sel = $('iMic'); sel.innerHTML = '';
    list.forEach(m => { const o = el('option', m.label || 'Microphone'); o.value = m.deviceId; if (mic && m.deviceId === mic.id) o.selected = true; sel.appendChild(o); });
  } catch(e) {}
}
$('iMic').onchange = async () => { try { const m = await MRS.switchMic($('iMic').value); store.set('mr_mic', m.id); } catch(e) {} };

/* ---------- effects ---------- */
function confetti(){ const c=['#E4253B','#FFFFFF','#477944','#F1C40F','#E67E22'];
  for (let i=0;i<70;i++){ const d=el('div'); d.className='conf'; d.style.left=Math.random()*100+'%'; d.style.animationDuration=(Math.random()*1.6+1.2)+'s'; d.style.background=c[i%5]; $('fx').appendChild(d); setTimeout(()=>d.remove(),2900);} }
function tomatoes(){ for (let i=0;i<3;i++) setTimeout(()=>{ const d=el('div'); d.className='splat'; d.style.top=(Math.random()*45+18)+'%'; d.style.left=(Math.random()*50+5)+'%'; $('fx').appendChild(d); setTimeout(()=>d.remove(),3000); }, i*180); }

renderHome();
window.__MR_STATE = S; // used by automated tests only
}
