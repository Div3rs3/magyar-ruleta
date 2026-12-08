const test = require('node:test');
const assert = require('node:assert');
const MR = require('../lib.js');
const LESSONS = require('../lessons.js');

test('every lesson is valid: 10 practices, nouns in the text, unique ids', () => {
  const ids = new Set();
  for (const l of LESSONS) {
    assert.ok(!ids.has(l.id)); ids.add(l.id);
    const v = MR.validatePractices(l.practices, l.text);
    assert.ok(v.ok, `${l.id}: ${v.error}`);
    assert.ok(MR.wordCount(l.text) <= 45, `${l.id}: ${MR.wordCount(l.text)} words`);
    l.practices.forEach(p => assert.strictEqual(new Set(p.options).size, 3, `${l.id} ${p.noun}: duplicate options`));
    const pos = new Set(l.practices.map(p => p.answer));
    assert.ok(pos.size >= 2, `${l.id}: correct answer always in the same place`);
    assert.ok(l.url.startsWith('https://hu.wikipedia.org/wiki/'));
  }
});

const H = [
  { date: '2026-12-08 10:00', lessonId: 'L01', score: 6, missed: ['jármű'] },
  { date: '2026-12-08 11:00', lessonId: 'L01', score: 9, missed: [] },
  { date: '2026-12-08 12:00', lessonId: 'L02', score: 4, missed: ['róka', 'kutya'] }
];
const L = [{ id: 'L01', theme: 'A' }, { id: 'L02', theme: 'B' }, { id: 'L03', theme: 'C' }];

test('pickLesson prefers lessons never played', () => {
  for (let i = 0; i < 50; i++) assert.strictEqual(MR.pickLesson(L, H).id, 'L03');
});

test('pickLesson when all played prefers the lowest best score', () => {
  const h = H.concat([{ date: 'x', lessonId: 'L03', score: 10, missed: [] }]);
  assert.strictEqual(MR.pickLesson(L, h, () => 0).id, 'L02');
});

test('progressSummary counts plays, best and last score', () => {
  const s = MR.progressSummary(L, H);
  assert.deepStrictEqual(s.rows.find(r => r.id === 'L01'), { id: 'L01', theme: 'A', plays: 2, best: 9, last: '2026-12-08 11:00' });
  assert.strictEqual(s.rows.find(r => r.id === 'L03').plays, 0);
  assert.strictEqual(s.sessions, 3);
  assert.strictEqual(s.played, 2);
});

test('historyTxt lists every session and the nouns to review', () => {
  const t = MR.historyTxt(L, H);
  assert.ok(t.includes('2026-12-08 12:00\tL02\tB\t4/10'));
  assert.ok(t.includes('róka'));
});
