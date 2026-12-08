const test = require('node:test');
const assert = require('node:assert');
const MRS = require('../services.js');

const PART = 'A ház a város szélén áll. A kertben két alma fa van.';
const good = { translation: 'The house stands at the edge of the town.', practices: Array.from({ length: 10 }, () => ({ type: 'meaning', noun: 'ház', question: 'What does "ház" mean?', options: ['house', 'tree', 'town'], answer: 0 })) };
const bad = { translation: 'x', practices: [] };

const res = (status, body) => ({ ok: status < 400, status, json: async () => body });
const geminiReply = obj => res(200, { candidates: [{ content: { parts: [{ text: JSON.stringify(obj) }] } }] });
const store = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; };
const modelsList = res(200, { models: [{ name: 'models/gemini-3.8-flash' }] });

test('gemini: 429 -> QUOTA', async () => {
  globalThis.fetch = async () => res(429, { error: { message: 'quota' } });
  await assert.rejects(MRS.gemini('k', 'p', { model: 'gemini-3.8-flash' }), /QUOTA/);
});

test('gemini: 403 -> KEY', async () => {
  globalThis.fetch = async () => res(403, { error: { message: 'bad key' } });
  await assert.rejects(MRS.gemini('k', 'p', { model: 'gemini-3.8-flash' }), /KEY/);
});

test('geminiModel picks and caches', async () => {
  let calls = 0; const s = store();
  globalThis.fetch = async () => { calls++; return modelsList; };
  assert.strictEqual(await MRS.geminiModel('k', s), 'gemini-3.8-flash');
  assert.strictEqual(await MRS.geminiModel('k', s), 'gemini-3.8-flash');
  assert.strictEqual(calls, 1);
});

test('fetchArticle: no results -> NOTFOUND', async () => {
  globalThis.fetch = async () => res(200, { query: { search: [] } });
  await assert.rejects(MRS.fetchArticle('xyz'), /NOTFOUND/);
});

test('fetchArticle: skips short article, cleans headings and reference sections', async () => {
  const longText = Array.from({ length: 10 }, (_, i) => `A tó ${i} partján sok ember fürdik nyáron a meleg vízben.`).join(' ');
  globalThis.fetch = async url => {
    if (url.includes('list=search')) return res(200, { query: { search: [{ title: 'Rövid' }, { title: 'Balaton' }] } });
    if (url.includes('Rövid')) return res(200, { query: { pages: { 1: { title: 'Rövid', extract: 'Csak egy mondat.' } } } });
    return res(200, { query: { pages: { 2: { title: 'Balaton', extract: `${longText}\n\nFöldrajz\n\n${longText}\n\nJegyzetek\n\nForrás 1.` } } } });
  };
  const a = await MRS.fetchArticle('Balaton');
  assert.strictEqual(a.title, 'Balaton');
  assert.strictEqual(a.url, 'https://hu.wikipedia.org/wiki/Balaton');
  assert.ok(!a.text.includes('Földrajz'));
  assert.ok(!a.text.includes('Jegyzetek'));
  assert.ok(!a.text.includes('Forrás 1'));
});

test('makePractices: invalid then valid -> resolves after one retry', async () => {
  let n = 0;
  globalThis.fetch = async () => (n++ === 0 ? geminiReply(bad) : geminiReply(good));
  const out = await MRS.makePractices('k', PART, 'A1', { model: 'gemini-3.8-flash' });
  assert.strictEqual(out.practices.length, 10);
  assert.strictEqual(n, 2);
});

test('makePractices: invalid twice -> BADJSON', async () => {
  globalThis.fetch = async () => geminiReply(bad);
  await assert.rejects(MRS.makePractices('k', PART, 'A1', { model: 'gemini-3.8-flash' }), /BADJSON/);
});

test('practicePrompt lists level types', () => {
  assert.ok(MRS.practicePrompt(PART, 'A1').includes('-ban/-ben'));
  assert.ok(!MRS.practicePrompt(PART, 'A1').includes('-val/-vel'));
  assert.ok(MRS.practicePrompt(PART, 'B1').includes('-val/-vel'));
});

test('makePractices: answer given as text "1" is accepted (normalized to number)', async () => {
  const g = JSON.parse(JSON.stringify(good)); g.practices.forEach(p => { p.answer = '1'; });
  globalThis.fetch = async () => geminiReply(g);
  const out = await MRS.makePractices('k', PART, 'A1', { model: 'gemini-3.8-flash' });
  assert.strictEqual(out.practices[0].answer, 1);
});

test('gemini: no answer within the time limit -> TIMEOUT', async () => {
  globalThis.fetch = (url, o) => new Promise((_, rej) => o.signal.addEventListener('abort', () => rej(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
  await assert.rejects(MRS.gemini('k', 'p', { model: 'gemini-3.8-flash', timeoutMs: 50 }), /TIMEOUT/);
});

test('gemini: asks for low thinking, and retries without it if the model refuses the setting', async () => {
  const bodies = [];
  globalThis.fetch = async (url, o) => { bodies.push(JSON.parse(o.body)); return bodies.length === 1 ? res(400, { error: { message: 'Invalid JSON payload received. Unknown name "thinkingConfig"' } }) : geminiReply({ term: 'x' }); };
  const out = await MRS.gemini('k', 'p', { model: 'gemini-3.8-flash' });
  assert.deepStrictEqual(out, { term: 'x' });
  assert.ok(bodies[0].generationConfig.thinkingConfig);
  assert.ok(!bodies[1].generationConfig.thinkingConfig);
});
