const test = require('node:test');
const assert = require('node:assert');
const TOPICS = require('../topics.js');

test('topics: chunks of 6-10 words, each word complete and unique', () => {
  const seen = new Set();
  for (const t of TOPICS) for (const c of t.chunks) {
    assert.ok(c.words.length >= 6 && c.words.length <= 10, c.id);
    for (const w of c.words) {
      for (const k of ['hu', 'en', 'emoji']) assert.ok(w[k], `${c.id} ${w.hu}: missing ${k}`);
      for (const k of ['pl', 'acc', 'poss']) assert.ok(w.forms && w.forms[k], `${c.id} ${w.hu}: missing form ${k}`);
      assert.ok(!seen.has(w.hu), 'duplicate ' + w.hu); seen.add(w.hu);
    }
  }
});

const MR = require('../lib.js');
test('every chunk has 3+ sentences of 3-7 words for the sentence builder', () => {
  for (const t of TOPICS) for (const c of t.chunks) {
    assert.ok(c.sentences && c.sentences.length >= 3, c.id);
    c.sentences.forEach(s => { const n = s.hu.split(' ').length; assert.ok(n >= 3 && n <= 7, s.hu); assert.ok(s.en, s.hu); });
  }
});
test('topic reading: every word of the text has a gloss, 3 questions with 3 options', () => {
  for (const t of TOPICS) {
    const r = t.reading; assert.ok(r && r.text && r.translation && r.url.startsWith('https://hu.wikipedia.org/'));
    MR.tokens(r.text).forEach(k => assert.ok(r.gloss[k.key], `no gloss for "${k.key}"`));
    assert.strictEqual(r.questions.length, 3);
    r.questions.forEach(q => assert.strictEqual(new Set(q.options).size, 3));
  }
});
