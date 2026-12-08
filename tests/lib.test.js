const test = require('node:test');
const assert = require('node:assert');
const MR = require('../lib.js');

const wc = s => s.trim().split(/\s+/).length;
// 30 sentences x 14 words = 420 words
const sentence = i => `A város ${i} nagy tere mellett sok régi ház áll és az emberek sétálnak.`;
const long = Array.from({ length: 30 }, (_, i) => sentence(i)).join(' ');

test('splitIntoParts: 420 words -> 3 parts near 150/100/150, whole sentences', () => {
  const parts = MR.splitIntoParts(long);
  assert.strictEqual(parts.length, 3);
  [150, 100, 150].forEach((n, i) => assert.ok(Math.abs(wc(parts[i]) - n) <= 25, `part ${i}: ${wc(parts[i])}`));
  parts.forEach(p => assert.ok(/[.!?]$/.test(p.trim())));
  assert.strictEqual(parts.join(' '), long);
});

test('splitIntoParts: short text -> one part', () => {
  const short = Array.from({ length: 4 }, (_, i) => sentence(i)).join(' ');
  assert.deepStrictEqual(MR.splitIntoParts(short), [short]);
});

test('splitIntoParts: empty -> []', () => {
  assert.deepStrictEqual(MR.splitIntoParts('  '), []);
});

test('nextPart', () => {
  assert.strictEqual(MR.nextPart(null, 3), 0);
  assert.strictEqual(MR.nextPart({ title: 'X', part: 0 }, 3), 1);
  assert.strictEqual(MR.nextPart({ title: 'X', part: 2 }, 3), -1);
});

test('pickSlice never returns a done slice', () => {
  const done = [true, true, false, true, true, true, true, false, true, true];
  for (let i = 0; i < 200; i++) {
    const s = MR.pickSlice(done);
    assert.ok(s === 2 || s === 7);
  }
  assert.strictEqual(MR.pickSlice(Array(10).fill(true)), -1);
});

const part = 'A ház a város szélén áll. A kertben két alma fa van.';
const item = (noun = 'ház', answer = 0) => ({ type: 'meaning', noun, question: `What does "${noun}" mean?`, options: ['house', 'tree', 'city'], answer });
const ten = () => Array.from({ length: 10 }, () => item());

test('validatePractices accepts 10 good items', () => {
  assert.deepStrictEqual(MR.validatePractices(ten(), part), { ok: true });
});
test('validatePractices rejects 9 items', () => {
  assert.strictEqual(MR.validatePractices(ten().slice(1), part).ok, false);
});
test('validatePractices rejects 2 options', () => {
  const l = ten(); l[3].options = ['a', 'b'];
  assert.strictEqual(MR.validatePractices(l, part).ok, false);
});
test('validatePractices rejects bad answer index', () => {
  const l = ten(); l[0].answer = 3;
  assert.strictEqual(MR.validatePractices(l, part).ok, false);
  const m = ten(); m[0].answer = undefined;
  assert.strictEqual(MR.validatePractices(m, part).ok, false);
});
test('validatePractices rejects noun not in part', () => {
  const l = ten(); l[5] = item('autó');
  assert.strictEqual(MR.validatePractices(l, part).ok, false);
});
test('validatePractices accepts noun appearing inflected (stem match)', () => {
  const l = ten(); l[5] = item('kert');
  assert.strictEqual(MR.validatePractices(l, part).ok, true);
});

test('chooseModel prefers newest plain flash', () => {
  assert.strictEqual(MR.chooseModel(['gemini-2.5-pro', 'gemini-2.5-flash', 'gemini-3.8-flash', 'gemini-3.8-flash-image']), 'gemini-3.8-flash');
  assert.strictEqual(MR.chooseModel(['gemini-2.5-pro']), null);
});

const session = () => ({
  date: '2026-12-08 10:00', topic: 'Balaton', level: 'A1', title: 'Balaton', url: 'https://hu.wikipedia.org/wiki/Balaton',
  part: 1, text: part, translation: 'The house stands at the edge of the city.',
  results: Array.from({ length: 10 }, (_, i) => ({ type: 'meaning', noun: 'ház', question: 'q', given: 'house', correct: 'house', ok: i < 7 }))
});

test('scoreTxt has header and total', () => {
  const t = MR.scoreTxt(session());
  assert.ok(t.includes('date\ttopic\tlevel\tpart\ttype\tnoun\tgiven\tcorrect\tresult'));
  assert.ok(t.includes('Total: 7/10'));
});

test('emailBody contains reading, source and total', () => {
  const b = MR.emailBody(session());
  assert.ok(b.includes(part));
  assert.ok(b.includes('https://hu.wikipedia.org/wiki/Balaton'));
  assert.ok(b.includes('Total: 7/10'));
});

test('partSizes by level: A1 40, A2 50, B1 60', () => {
  assert.deepStrictEqual(MR.partSizes('A1'), [40]);
  assert.deepStrictEqual(MR.partSizes('A2'), [50]);
  assert.deepStrictEqual(MR.partSizes('B1'), [60]);
});

test('splitIntoParts with [40]: each part close to 40 words', () => {
  const parts = MR.splitIntoParts(long, [40]);
  assert.ok(parts.length >= 9);
  parts.forEach(p => assert.ok(Math.abs(wc(p) - 40) <= 14, wc(p)));
});

test('chooseMic prefers built-in over headset, keeps a saved choice', () => {
  const d = [
    { kind: 'audioinput', deviceId: 'default', label: 'Default - Headset Microphone (Jabra)' },
    { kind: 'audioinput', deviceId: 'h1', label: 'Headset Microphone (Jabra)' },
    { kind: 'audioinput', deviceId: 'b1', label: 'Microphone Array (Intel® Smart Sound Technology)' },
    { kind: 'videoinput', deviceId: 'c1', label: 'HP Wide Vision HD Camera' }
  ];
  assert.strictEqual(MR.chooseMic(d, null), 'b1');
  assert.strictEqual(MR.chooseMic(d, 'h1'), 'h1');
  assert.strictEqual(MR.chooseMic(d, 'gone'), 'b1');
  assert.strictEqual(MR.chooseMic([{ kind: 'audioinput', deviceId: 'x', label: 'USB Mic' }], null), 'x');
  assert.strictEqual(MR.chooseMic([], null), null);
});

test('scoreTxt and emailBody include the explanation', () => {
  const s = session(); s.results[0].explain = 'házak — plural: ház + -ak';
  assert.ok(MR.scoreTxt(s).includes('házak — plural: ház + -ak'));
  assert.ok(MR.emailBody(s).includes('házak — plural: ház + -ak'));
});

test('cropRect: 9:16 box centred on a point, kept inside the frame', () => {
  assert.deepStrictEqual(MR.cropRect(1920, 1080, 960), { x: 656, y: 0, w: 608, h: 1080 });
  assert.deepStrictEqual(MR.cropRect(1920, 1080, 100), { x: 0, y: 0, w: 608, h: 1080 });
  assert.deepStrictEqual(MR.cropRect(1170, 2532, 585), { x: 0, y: 226, w: 1170, h: 2080 });
});

test('tokens: words with punctuation removed and lowercased key', () => {
  assert.deepStrictEqual(MR.tokens('A „Piactér” elnevezést, 2001. után!').map(t => t.key), ['a', 'piactér', 'elnevezést', '2001.', 'után']);
  assert.strictEqual(MR.tokens('Hello, world.')[0].raw, 'Hello,');
});
test('checkOrder: only the exact word order is right', () => {
  assert.strictEqual(MR.checkOrder(['Mi', 'a', 'neved?'], 'Mi a neved?'), true);
  assert.strictEqual(MR.checkOrder(['a', 'Mi', 'neved?'], 'Mi a neved?'), false);
});
