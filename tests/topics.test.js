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
