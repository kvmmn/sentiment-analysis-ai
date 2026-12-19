import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commonSentiment, normSentiment, SENTIMENTS } from './sentiment.ts';

test('four tones in picker order', () => {
  assert.deepEqual(SENTIMENTS.map(s => s.key), ['positive', 'negative', 'neutral', 'mixed']);
});
test('normSentiment accepts only the four values', () => {
  assert.equal(normSentiment('Positive'), 'positive');
  assert.equal(normSentiment(' mixed '), 'mixed');
  assert.equal(normSentiment('good'), null);
  assert.equal(normSentiment(null), null);
});
test('commonSentiment: shared value, else null', () => {
  assert.equal(commonSentiment([{ sentiment: 'negative' }, { sentiment: 'negative' }]), 'negative');
  assert.equal(commonSentiment([{ sentiment: 'negative' }, { sentiment: 'positive' }]), null);
  assert.equal(commonSentiment([{ sentiment: null }, {}]), null);
  assert.equal(commonSentiment([]), null);
});
