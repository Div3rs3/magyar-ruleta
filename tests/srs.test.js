const test = require('node:test');
const assert = require('node:assert');
const MR = require('../lib.js');

test('leitner: right moves up one box (max 5), wrong goes back to box 1', () => {
  assert.strictEqual(MR.leitner(1, true), 2);
  assert.strictEqual(MR.leitner(5, true), 5);
  assert.strictEqual(MR.leitner(4, false), 1);
});

test('dueDate: box intervals 1, 2, 4, 8, 16 days', () => {
  assert.strictEqual(MR.dueDate('2026-12-08', 1), '2026-12-09');
  assert.strictEqual(MR.dueDate('2026-12-08', 3), '2026-12-12');
  assert.strictEqual(MR.dueDate('2026-12-30', 5), '2027-01-15');
});

test('dueWords: only words due today or earlier, oldest first', () => {
  const srs = { a: { box: 2, due: '2026-12-08' }, b: { box: 1, due: '2026-12-01' }, c: { box: 3, due: '2026-12-20' } };
  assert.deepStrictEqual(MR.dueWords(srs, '2026-12-08'), ['b', 'a']);
});

test('formOptions: 3 different options, correct one included', () => {
  const w = { hu: 'város', forms: { pl: 'városok', acc: 'várost', poss: 'városa' } };
  for (const kind of ['pl', 'acc', 'poss']) {
    for (let i = 0; i < 20; i++) {
      const o = MR.formOptions(w, kind);
      assert.strictEqual(o.options.length, 3);
      assert.strictEqual(new Set(o.options).size, 3);
      assert.strictEqual(o.options[o.answer], w.forms[kind]);
    }
  }
});

test('csv: header plus one line per row, commas and quotes escaped', () => {
  const t = MR.csv([{ date: '2026-12-08', word: 'út, utca', given: 'say "hi"', ok: true }], ['date', 'word', 'given', 'ok']);
  assert.strictEqual(t, 'date,word,given,ok\n2026-12-08,"út, utca","say ""hi""",true\n');
});

test('streak: consecutive days ending today (or yesterday)', () => {
  assert.strictEqual(MR.streak(['2026-12-06', '2026-12-07', '2026-12-08', '2026-12-08'], '2026-12-08'), 3);
  assert.strictEqual(MR.streak(['2026-12-06', '2026-12-07'], '2026-12-08'), 2);
  assert.strictEqual(MR.streak(['2026-12-01'], '2026-12-08'), 0);
});

test('wordStatus: new / learning / mastered (box 4+)', () => {
  const srs = { a: { box: 1 }, b: { box: 4 } };
  assert.deepStrictEqual(MR.wordStatus(['a', 'b', 'c'], srs), { new: 1, learning: 1, mastered: 1 });
});
