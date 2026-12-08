/* Magyar Ruleta — network + device services: Gemini, Hungarian Wikipedia, session recorder. */
(function (root) {
  const MR = typeof module !== 'undefined' && module.exports ? require('./lib.js') : root.MR;
  const API = 'https://generativelanguage.googleapis.com/v1beta';
  const WIKI = 'https://hu.wikipedia.org/w/api.php';

  const LEVEL_TYPES = {
    A1: ['meaning (what the noun means in English)', 'plural with -k (e.g. ház → házak)', 'article a or az before the noun', 'where? with -ban/-ben (inessive)'],
  };
  LEVEL_TYPES.A2 = [...LEVEL_TYPES.A1, 'where to? with -ba/-be (illative)', 'where from? with -ból/-ből (elative)', 'object with -t (accusative)', 'my / your with -m / -d (possessive)'];
  LEVEL_TYPES.B1 = [...LEVEL_TYPES.A2, 'on with -on/-en/-ön (superessive)', 'onto with -ra/-re (sublative)', 'off/about with -ról/-ről (delative)', 'at with -nál/-nél (adessive)', 'towards with -hoz/-hez/-höz (allative)', 'away from with -tól/-től (ablative)', 'with -val/-vel (instrumental)'];

  async function getJson(url, opts = {}, timeoutMs = 30000) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs);
    let r;
    try { r = await fetch(url, { ...opts, signal: ctl.signal }); }
    catch (e) { throw new Error(e.name === 'AbortError' ? 'TIMEOUT' : 'NET'); }
    finally { clearTimeout(timer); }
    const body = await r.json().catch(() => ({}));
    if (r.status === 429) throw new Error('QUOTA');
    if ([400, 401, 403].includes(r.status)) throw new Error('KEY: ' + ((body.error && body.error.message) || r.status));
    if (!r.ok) throw new Error('NET: ' + r.status);
    return body;
  }

  async function geminiModel(key, storage) {
    const cached = storage && storage.getItem('mr_model');
    if (cached) return cached;
    const j = await getJson(`${API}/models?key=${encodeURIComponent(key)}`);
    const m = MR.chooseModel((j.models || []).map(x => x.name.replace('models/', '')));
    if (!m) throw new Error('KEY: no free flash model available for this key');
    if (storage) storage.setItem('mr_model', m);
    return m;
  }

  async function gemini(key, prompt, opts = {}) {
    const model = opts.model || (await geminiModel(key, opts.storage));
    // Less "thinking" = much faster answers. Older/newer models name the setting differently.
    const thinking = /2\.5/.test(model) ? { thinkingBudget: 0 } : { thinkingLevel: 'low' };
    const call = withThinking => getJson(`${API}/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: Object.assign({ responseMimeType: 'application/json', temperature: 0.4 }, withThinking ? { thinkingConfig: thinking } : {}) })
    }, opts.timeoutMs || 90000);
    let j;
    try { j = await call(true); }
    catch (e) { if (/^KEY/.test(e.message) && /thinking|Invalid JSON payload|Unknown name/i.test(e.message)) j = await call(false); else throw e; }
    const text = (((j.candidates || [])[0] || {}).content || { parts: [] }).parts.map(p => p.text || '').join('');
    try { return JSON.parse(text); } catch (e) { throw new Error('BADJSON'); }
  }

  async function searchTerm(key, topic, level, learn, opts) {
    const p = `A learner of Hungarian (level ${level}) wants to read about: "${topic}". Their goal: "${learn || 'reading practice'}".
Give ONE short Hungarian Wikipedia search phrase (1-3 words, Hungarian) for a real article on this topic with everyday vocabulary.
Answer as JSON: {"term": "..."}`;
    const j = await gemini(key, p, opts);
    if (!j || typeof j.term !== 'string' || !j.term.trim()) throw new Error('BADJSON');
    return j.term.trim();
  }

  const STOP = /^(Jegyzetek|Források|Forrás|További információk|Kapcsolódó szócikkek|Irodalom|Lásd még|Külső hivatkozások)\s*$/;
  function cleanExtract(raw) {
    const out = [];
    for (const line of raw.split('\n').map(l => l.trim())) {
      if (STOP.test(line)) break;
      if (!line) continue;
      if (!/[.!?…]$/.test(line) && MR.wordCount(line) < 8) continue; // section headings
      out.push(line);
    }
    return out.join(' ').replace(/\s+/g, ' ').trim();
  }

  async function fetchArticle(term) {
    const s = await getJson(`${WIKI}?action=query&list=search&srsearch=${encodeURIComponent(term)}&srlimit=3&format=json&origin=*`);
    const hits = ((s.query || {}).search || []).map(h => h.title);
    for (const title of hits) {
      const e = await getJson(`${WIKI}?action=query&prop=extracts&explaintext=1&exsectionformat=plain&titles=${encodeURIComponent(title)}&format=json&origin=*`);
      const page = Object.values((e.query || {}).pages || {})[0] || {};
      const text = cleanExtract(page.extract || '');
      if (MR.wordCount(text) >= 60) {
        return { title: page.title || title, url: 'https://hu.wikipedia.org/wiki/' + encodeURIComponent((page.title || title).replace(/ /g, '_')), text };
      }
    }
    throw new Error('NOTFOUND');
  }

  function practicePrompt(part, level) {
    const types = LEVEL_TYPES[level] || LEVEL_TYPES.A1;
    return `You are a careful Hungarian teacher. The learner (CEFR ${level}) reads this authentic Hungarian text aloud:
"""${part}"""
1) "translation": a faithful English translation of the whole text.
2) "practices": exactly 10 multiple-choice noun practices. Use nouns that appear in the text. Spread them over these practice types:
${types.map(t => '- ' + t).join('\n')}
Rules: "noun" = the noun exactly as written in the text. "explanation" = one short line (max 12 words) saying why the correct option is right, e.g. "házak — plural: ház + -ak (vowel harmony)". "type" = a short label (2-3 words, e.g. "Plural -k"). Questions in English, Hungarian forms in options.
Exactly 3 options, exactly one correct; wrong options must be real-looking but wrong forms (e.g. wrong vowel harmony). "answer" = index 0, 1 or 2 of the correct option; vary its position.
Answer as JSON: {"translation":"...","practices":[{"type":"...","noun":"...","question":"...","options":["...","...","..."],"answer":0,"explanation":"..."}]}`;
  }

  async function makePractices(key, part, level, opts) {
    for (let attempt = 0; attempt < 2; attempt++) {
      let j;
      try { j = await gemini(key, practicePrompt(part, level), opts); } catch (e) { if (e.message !== 'BADJSON') throw e; continue; }
      if (j && Array.isArray(j.practices)) j.practices.forEach(p => { if (p && typeof p.answer === 'string' && /^[0-2]$/.test(p.answer.trim())) p.answer = Number(p.answer); });
      if (j && typeof j.translation === 'string' && MR.validatePractices(j.practices, part).ok) return j;
    }
    throw new Error('BADJSON');
  }

  /* ---------- Recorder (browser only): vertical 9:16 video = cropped screen + chosen microphone ---------- */
  const rec = { screen: null, cam: null, audio: null, recorder: null, chunks: [], mime: '', canvas: null, loop: null, centerX: null };
  const W = 720, H = 1280;

  function pickMime() {
    if (typeof MediaRecorder === 'undefined') return null;
    for (const m of ['video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']) if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) return m;
    return '';
  }
  const AUDIO = { echoCancellation: true, noiseSuppression: true, autoGainControl: true };

  async function listMics() {
    return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
  }

  async function useMic(id) {
    const s = await navigator.mediaDevices.getUserMedia({ audio: id ? Object.assign({ deviceId: { exact: id } }, AUDIO) : AUDIO });
    if (rec.audio) rec.audio.getTracks().forEach(t => t.stop());
    rec.audio = s;
    const t = s.getAudioTracks()[0];
    return { id: (t.getSettings && t.getSettings().deviceId) || id, label: t.label || 'Microphone' };
  }

  function startRecorder() {
    const v = rec.canvas.captureStream(30).getVideoTracks();
    const stream = new MediaStream([...v, ...rec.audio.getAudioTracks()]);
    const mime = pickMime();
    rec.chunks = [];
    rec.recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    rec.mime = rec.recorder.mimeType || mime || 'video/webm';
    rec.recorder.ondataavailable = e => { if (e.data && e.data.size) rec.chunks.push(e.data); };
    rec.recorder.start(1000);
  }

  // centerX(): where the game column's middle is, in CSS pixels (from the page).
  async function startRecording(videoEl, { savedMicId = null, centerX = () => innerWidth / 2 } = {}) {
    const md = navigator.mediaDevices;
    let reason = null;
    // Ask for the screen FIRST: browsers only allow it straight after the tap.
    if (!md.getDisplayMedia || pickMime() === null) reason = 'This browser cannot record the screen from the page.';
    else {
      try { rec.screen = await md.getDisplayMedia({ video: { displaySurface: 'browser', frameRate: 30 }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' }); }
      catch (e) { reason = 'Screen recording was not allowed (' + e.name + ').'; }
    }
    rec.cam = await md.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 1280 } }, audio: false });
    videoEl.srcObject = rec.cam; videoEl.muted = true;
    try { await videoEl.play(); } catch (e) { /* preview starts on next tap */ }
    let mic = await useMic(null);                       // permission first, so device names become visible
    const best = MR.chooseMic(await listMics(), savedMicId);
    if (best && best !== mic.id) { try { mic = await useMic(best); } catch (e) { mic = await useMic(null); } }
    if (reason) return { mode: 'camera-only', reason, mic };

    const sv = document.createElement('video');
    sv.muted = true; sv.playsInline = true; sv.srcObject = rec.screen; await sv.play().catch(() => {});
    rec.canvas = document.createElement('canvas'); rec.canvas.width = W; rec.canvas.height = H;
    const ctx = rec.canvas.getContext('2d');
    const surface = (rec.screen.getVideoTracks()[0].getSettings() || {}).displaySurface;
    const draw = () => {
      const fw = sv.videoWidth, fh = sv.videoHeight;
      if (fw && fh) {
        const cx = surface === 'browser' ? centerX() * fw / innerWidth : fw / 2;
        const c = MR.cropRect(fw, fh, cx);
        ctx.drawImage(sv, c.x, c.y, c.w, c.h, 0, 0, W, H);
      }
    };
    rec.loop = setInterval(draw, 1000 / 30);
    startRecorder();
    return { mode: 'page', mic, surface };
  }

  // Change microphone: restarts the recording with the new mic (only offered before reading starts).
  async function switchMic(id) {
    const mic = await useMic(id);
    if (rec.recorder && rec.recorder.state !== 'inactive') { rec.recorder.ondataavailable = null; rec.recorder.stop(); startRecorder(); }
    return mic;
  }

  function saveBlob(blob, filename) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }

  async function stopRecording(filenameBase) {
    let saved = null;
    if (rec.recorder && rec.recorder.state !== 'inactive') {
      await new Promise(res => { rec.recorder.onstop = res; rec.recorder.stop(); });
      const ext = rec.mime.includes('mp4') ? 'mp4' : 'webm';
      saved = `${filenameBase}.${ext}`;
      saveBlob(new Blob(rec.chunks, { type: rec.mime }), saved);
    }
    clearInterval(rec.loop);
    [rec.screen, rec.cam, rec.audio].forEach(s => s && s.getTracks().forEach(t => t.stop()));
    rec.recorder = rec.screen = rec.cam = rec.audio = null;
    return saved;
  }

  const MRS = { gemini, geminiModel, searchTerm, fetchArticle, cleanExtract, practicePrompt, makePractices, startRecording, stopRecording, switchMic, listMics, saveBlob, LEVEL_TYPES };
  if (typeof module !== 'undefined' && module.exports) module.exports = MRS;
  else root.MRS = MRS;
})(typeof window !== 'undefined' ? window : globalThis);
