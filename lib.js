/* Magyar Ruleta — pure game logic (no network, no DOM). Tested with: node --test tests/*.test.js */
(function (root) {
  const words = s => (s.trim() ? s.trim().split(/\s+/).length : 0);

  // Sentence end = . ! ? followed by space and an uppercase letter, quote or bracket.
  function sentences(text) {
    return text.trim().split(/(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÖŐÚÜŰ„"(])/).map(s => s.trim()).filter(Boolean);
  }

  function splitIntoParts(text, sizes = [150, 100, 150]) {
    const sents = sentences(text || '');
    const parts = [];
    let i = 0;
    while (i < sents.length) {
      const target = sizes[parts.length % sizes.length];
      const cur = [sents[i++]];
      let n = words(cur[0]);
      while (i < sents.length) {
        const w = words(sents[i]);
        if (Math.abs(n + w - target) > Math.abs(n - target)) break;
        cur.push(sents[i++]); n += w;
      }
      const rest = sents.slice(i).reduce((a, s) => a + words(s), 0);
      if (rest > 0 && rest < 40) { cur.push(...sents.slice(i)); i = sents.length; }
      parts.push(cur.join(' '));
    }
    return parts;
  }

  function nextPart(progress, partsCount) {
    if (!progress) return partsCount > 0 ? 0 : -1;
    return progress.part + 1 < partsCount ? progress.part + 1 : -1;
  }

  function pickSlice(done, rand = Math.random) {
    const open = done.map((d, i) => (d ? -1 : i)).filter(i => i >= 0);
    return open.length ? open[Math.floor(rand() * open.length)] : -1;
  }

  function nounInText(noun, text) {
    const t = text.toLowerCase(), n = noun.toLowerCase().trim();
    if (!n) return false;
    if (t.includes(n)) return true;
    return n.length >= 4 && t.includes(n.slice(0, -1)); // stem change: alma -> almát, kő-style stems still need exact
  }

  function validatePractices(list, partText) {
    if (!Array.isArray(list)) return { ok: false, error: 'not a list' };
    if (list.length !== 10) return { ok: false, error: `expected 10 practices, got ${list.length}` };
    for (let i = 0; i < list.length; i++) {
      const p = list[i] || {};
      if (typeof p.question !== 'string' || !p.question.trim()) return { ok: false, error: `practice ${i + 1}: no question` };
      if (!Array.isArray(p.options) || p.options.length !== 3 || p.options.some(o => typeof o !== 'string' || !o.trim()))
        return { ok: false, error: `practice ${i + 1}: needs 3 options` };
      if (!Number.isInteger(p.answer) || p.answer < 0 || p.answer > 2) return { ok: false, error: `practice ${i + 1}: answer must be 0, 1 or 2` };
      if (typeof p.noun !== 'string' || !nounInText(p.noun, partText)) return { ok: false, error: `practice ${i + 1}: noun "${p.noun}" not in the text` };
    }
    return { ok: true };
  }

  function chooseModel(names) {
    const ok = names.filter(n => /gemini/.test(n) && /flash/.test(n) && !/(pro|image|tts|live|audio|embed)/.test(n));
    if (!ok.length) return null;
    const ver = n => parseFloat((n.match(/(\d+(?:\.\d+)?)/) || [0, 0])[1]);
    const penalty = n => (/lite/.test(n) ? 1 : 0) + (/(preview|exp)/.test(n) ? 2 : 0);
    return ok.sort((a, b) => ver(b) - ver(a) || penalty(a) - penalty(b))[0];
  }

  const partSizes = level => [({ A1: 40, A2: 50, B1: 60 })[level] || 40];

  const GOOD_MIC = /(built-?in|internal|beépített|microphone array|mikrofontömb|realtek|intel|macbook|iphone)/i;
  const BAD_MIC = /(headset|headphone|fejhallgató|bluetooth|airpods|hands-?free|buds|earphone)/i;
  function chooseMic(devices, savedId) {
    const mics = (devices || []).filter(d => d.kind === 'audioinput');
    if (!mics.length) return null;
    if (savedId && mics.some(m => m.deviceId === savedId)) return savedId;
    const real = mics.filter(m => !['default', 'communications'].includes(m.deviceId));
    const built = real.find(m => GOOD_MIC.test(m.label) && !BAD_MIC.test(m.label));
    if (built) return built.deviceId;
    const notHeadset = real.find(m => !BAD_MIC.test(m.label));
    return (notHeadset || real[0] || mics[0]).deviceId;
  }

  // Largest 9:16 box inside a frame, centred horizontally on cx (frame pixels).
  function cropRect(fw, fh, cx) {
    let w = Math.round(fh * 9 / 16), h = fh, y = 0;
    if (w > fw) { w = fw; h = Math.round(fw * 16 / 9); y = Math.round((fh - h) / 2); }
    const x = Math.max(0, Math.min(fw - w, Math.round(cx - w / 2)));
    return { x, y, w, h };
  }

  function progressSummary(lessons, history) {
    const rows = lessons.map(l => {
      const h = history.filter(x => x.lessonId === l.id);
      return { id: l.id, theme: l.theme, plays: h.length, best: h.length ? Math.max(...h.map(x => x.score)) : null, last: h.length ? h[h.length - 1].date : null };
    });
    return { rows, sessions: history.length, played: rows.filter(r => r.plays).length };
  }

  function pickLesson(lessons, history, rand = Math.random) {
    const rows = progressSummary(lessons, history).rows;
    let pool = rows.filter(r => !r.plays);
    if (!pool.length) { const low = Math.min(...rows.map(r => r.best)); pool = rows.filter(r => r.best === low); }
    const id = pool[Math.floor(rand() * pool.length)].id;
    return lessons.find(l => l.id === id);
  }

  function historyTxt(lessons, history) {
    const theme = id => (lessons.find(l => l.id === id) || {}).theme || '';
    const lines = history.map(h => [h.date, h.lessonId, theme(h.lessonId), `${h.score}/10`, (h.missed || []).join(', ')].join('\t'));
    const missed = [...new Set(history.flatMap(h => h.missed || []))];
    const s = progressSummary(lessons, history);
    return ['Magyar Ruleta — learning log', `Sessions: ${s.sessions} · Lessons played: ${s.played}/${lessons.length}`, '',
      'date\tlesson\ttheme\tscore\tmissed nouns', ...lines, '', 'Nouns to review: ' + (missed.join(', ') || '—'), ''].join('\n');
  }

  /* ---------- Spaced repetition (Leitner boxes 1-5) ---------- */
  const addDays = (d, n) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  const leitner = (box, ok) => (ok ? Math.min(5, (box || 0) + 1) : 1);
  const dueDate = (today, box) => addDays(today, 2 ** (Math.max(1, box) - 1));
  const dueWords = (srs, today) => Object.keys(srs).filter(k => srs[k].due <= today).sort((a, b) => (srs[a].due < srs[b].due ? -1 : srs[a].due > srs[b].due ? 1 : 0));
  function wordStatus(ids, srs) {
    const r = { new: 0, learning: 0, mastered: 0 };
    ids.forEach(id => { const x = srs[id]; if (!x) r.new++; else if (x.box >= 4) r.mastered++; else r.learning++; });
    return r;
  }
  function streak(dates, today) {
    const set = new Set(dates);
    let d = set.has(today) ? today : addDays(today, -1), n = 0;
    while (set.has(d)) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ---------- Word forms quiz: plural (pl), object (acc), his/her (poss) ---------- */
  const ENDINGS = { pl: ['ok', 'ek', 'ök', 'ak', 'k'], acc: ['ot', 'et', 'öt', 'at', 't'], poss: ['a', 'e', 'ja', 'je'] };
  function formOptions(w, kind, rand = Math.random) {
    const right = w.forms[kind];
    const wrong = [...new Set(ENDINGS[kind].map(e => w.hu + e))].filter(x => x !== right);
    for (let i = wrong.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [wrong[i], wrong[j]] = [wrong[j], wrong[i]]; }
    const options = wrong.slice(0, 2), answer = Math.floor(rand() * 3);
    options.splice(answer, 0, right);
    return { options, answer };
  }

  /* ---------- CSV ---------- */
  const cell = v => { const t = String(v === undefined || v === null ? '' : v); return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
  const csv = (rows, cols) => [cols.join(','), ...rows.map(r => cols.map(c => cell(r[c])).join(','))].join('\n') + '\n';

  /* ---------- reading + sentence builder helpers ---------- */
  function tokens(text) {
    return text.split(/\s+/).filter(Boolean).map(raw => {
      let key = raw.toLowerCase().replace(/^[„"“'(]+/, '').replace(/[”"'),;:!?]+$/, '');
      if (key.endsWith('.') && !/\d\.$/.test(key)) key = key.slice(0, -1);
      return { raw, key };
    });
  }
  const checkOrder = (tiles, sentence) => tiles.join(' ') === sentence;

  const total = s => `Total: ${s.results.filter(r => r.ok).length}/${s.results.length}`;

  function scoreTxt(s) {
    const head = 'date\ttopic\tlevel\tpart\ttype\tnoun\tgiven\tcorrect\tresult\twhy';
    const rows = s.results.map(r => [s.date, s.topic, s.level, s.part, r.type, r.noun, r.given, r.correct, r.ok ? '✓' : '✗', r.explain || ''].join('\t'));
    return ['Magyar Ruleta — score', `Source: ${s.title} (${s.url})`, '', head, ...rows, '', total(s), ''].join('\n');
  }

  function emailBody(s) {
    const res = s.results.map((r, i) => `${i + 1}. ${r.ok ? '✓' : '✗'} ${r.type} — ${r.noun}: you chose "${r.given}", correct "${r.correct}"${r.explain ? ' — ' + r.explain : ''}`);
    return [
      `Magyar Ruleta — ${s.date}`, `Topic: ${s.topic} · Level: ${s.level} · Part ${s.part}`,
      `Source: Wikipedia — ${s.title} (CC BY-SA) ${s.url}`, '',
      'READING (Hungarian):', s.text, '', 'ENGLISH:', s.translation, '',
      'RESULTS:', ...res, '', total(s)
    ].join('\n');
  }

  const MR = { tokens, checkOrder, addDays, leitner, dueDate, dueWords, wordStatus, streak, formOptions, csv, progressSummary, pickLesson, historyTxt, partSizes, chooseMic, cropRect, splitIntoParts, nextPart, pickSlice, validatePractices, chooseModel, scoreTxt, emailBody, sentences, wordCount: words };
  if (typeof module !== 'undefined' && module.exports) module.exports = MR;
  else root.MR = MR;
})(typeof window !== 'undefined' ? window : globalThis);
