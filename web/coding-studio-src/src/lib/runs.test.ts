import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assignLanes, buildRuns } from './runs.ts';

const h = (id: number, code_id: number, s: number, e: number) => ({ id, code_id, start_offset: s, end_offset: e });

test('adjacent same-code highlights separated by punctuation merge into one run', () => {
  const text = 'جملهٔ اول. جملهٔ دوم! جملهٔ سوم';
  const a = text.indexOf('جملهٔ اول'), b = text.indexOf('جملهٔ دوم'), c = text.indexOf('جملهٔ سوم');
  const runs = buildRuns(text, [h(1, 7, a, a + 9), h(2, 7, b, b + 9), h(3, 7, c, c + 9)]);
  assert.equal(runs.length, 1);
  assert.deepEqual(runs[0], { code_id: 7, start: a, end: c + 9, hlIds: [1, 2, 3], sentiment: null });
});

test('same code with real words between stays two runs', () => {
  const text = 'alpha beta gamma delta';
  const runs = buildRuns(text, [h(1, 1, 0, 5), h(2, 1, 17, 22)]);
  assert.equal(runs.length, 2);
});

test('different codes never merge, overlapping ranges of one code do', () => {
  const text = 'one two three four';
  const runs = buildRuns(text, [h(1, 1, 0, 7), h(2, 2, 4, 13), h(3, 1, 4, 13)]);
  assert.equal(runs.length, 2);
  const r1 = runs.find(r => r.code_id === 1)!;
  assert.equal(r1.start, 0);
  assert.equal(r1.end, 13);
  assert.deepEqual(r1.hlIds, [1, 3]);
});

test('runs are ordered by start, longer first', () => {
  const text = 'x'.repeat(40);
  const runs = buildRuns(text, [h(1, 1, 10, 20), h(2, 2, 0, 5), h(3, 3, 10, 30)]);
  assert.deepEqual(runs.map(r => r.code_id), [2, 3, 1]);
});

test('assignLanes: overlapping spans get separate lanes, later ones reuse freed lanes', () => {
  const lanes = assignLanes([{ top: 0, bottom: 30 }, { top: 10, bottom: 50 }, { top: 40, bottom: 60 }]);
  assert.deepEqual(lanes, [0, 1, 0]);
});

test('assignLanes: beyond the cap an item gets -1', () => {
  const s = { top: 0, bottom: 20 };
  assert.deepEqual(assignLanes([s, s, s, s], 3), [0, 1, 2, -1]);
});

test('assignLanes: touching spans are kept apart by the gap', () => {
  assert.deepEqual(assignLanes([{ top: 0, bottom: 20 }, { top: 21, bottom: 40 }], 3, 2), [0, 1]);
  assert.deepEqual(assignLanes([{ top: 0, bottom: 20 }, { top: 22, bottom: 40 }], 3, 2), [0, 0]);
});

test('same code with a different valence is its own run (valence is per code application)', () => {
  const text = 'Alpha one. Beta two. Gamma three.';
  const runs = buildRuns(text, [
    { id: 1, code_id: 7, start_offset: 0, end_offset: 10, sentiment: 'positive' },
    { id: 2, code_id: 7, start_offset: 11, end_offset: 20, sentiment: 'positive' },
    { id: 3, code_id: 7, start_offset: 21, end_offset: 33, sentiment: 'negative' },
  ]);
  assert.equal(runs.length, 2);
  assert.deepEqual(runs.map(r => [r.hlIds, r.sentiment]), [[[1, 2], 'positive'], [[3], 'negative']]);
});
