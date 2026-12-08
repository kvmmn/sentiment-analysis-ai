import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildAnonRules,
  resolveAuthorCode,
  transformQuote,
  transformText,
  type AnonAlias,
  type AnonEntity,
} from './anon.ts';

const entities: AnonEntity[] = [
  { id: 1, entity_kind: 'person', code: 'P1', linked_sample_authors: ['S01'] },
  { id: 2, entity_kind: 'org', code: 'ORG1', linked_sample_authors: ['S02'] },
  { id: 3, entity_kind: 'person', code: 'P2', linked_sample_authors: ['S03'] },
];

const aliases: AnonAlias[] = [
  { id: 1, entity_id: 1, surface: 'Jane Smith', match_mode: 'exact' },
  { id: 2, entity_id: 1, surface: 'J. Smith', match_mode: 'exact' },
  { id: 3, entity_id: 2, surface: 'Acme Studio', match_mode: 'ci' },
  { id: 4, entity_id: 3, surface: 'Ada', match_mode: 'exact' },
];

test('buildAnonRules prefers longest surface first via transform', () => {
  const rules = buildAnonRules(entities, aliases);
  const xf = transformText('Thanks Jane Smith and J. Smith from Acme Studio.', rules);
  assert.equal(xf.text, 'Thanks P1 and P1 from ORG1.');
  assert.ok(!xf.text.includes('Jane'));
  assert.ok(!xf.text.includes('Acme'));
});

test('transformText keeps original offsets for highlights across a shorter code', () => {
  const rules = buildAnonRules(entities, aliases);
  const original = 'Hello Jane Smith — keep coding GenAI.';
  const xf = transformText(original, rules);
  assert.equal(xf.text, 'Hello P1 — keep coding GenAI.');

  // Highlight on "keep coding" after the name
  const origStart = original.indexOf('keep coding');
  const origEnd = origStart + 'keep coding'.length;
  const dStart = xf.toDisplay(origStart);
  const dEnd = xf.toDisplay(origEnd);
  assert.equal(xf.text.slice(dStart, dEnd), 'keep coding');

  // Selection in display space maps back to original
  assert.equal(xf.toOriginal(dStart), origStart);
  assert.equal(xf.toOriginal(dEnd), origEnd);
});

test('display selection over a replaced name maps to the original span', () => {
  const rules = buildAnonRules(entities, aliases);
  const original = 'Jane Smith wrote this.';
  const xf = transformText(original, rules);
  assert.equal(xf.text, 'P1 wrote this.');
  // Clicking inside "P1" snaps to start of "Jane Smith"
  const pStart = xf.text.indexOf('P1');
  assert.equal(xf.toOriginal(pStart), 0);
  assert.equal(xf.toOriginal(pStart + 2), 'Jane Smith'.length);
});

test('ci match_mode folds Latin case without inventing Persian variants', () => {
  const rules = buildAnonRules(entities, aliases);
  const xf = transformText('Visited ACME STUDIO yesterday.', rules);
  assert.equal(xf.text, 'Visited ORG1 yesterday.');
});

test('resolveAuthorCode uses linked_sample_authors then alias then chrome fallback', () => {
  assert.equal(resolveAuthorCode('S01', entities, aliases, 'Jane Smith', 'profile'), 'P1');
  assert.equal(resolveAuthorCode('S02', entities, aliases, 'Acme Studio', 'company'), 'ORG1');
  assert.equal(resolveAuthorCode('SX', entities, aliases, 'Jane Smith', 'profile'), 'P1');
  assert.equal(resolveAuthorCode('SX', entities, aliases, 'Nobody', 'profile'), 'P?');
  assert.equal(resolveAuthorCode('SX', entities, aliases, 'Nobody', 'company'), 'ORG?');
  assert.equal(resolveAuthorCode('SX', entities, aliases, '', 'profile'), null);
});

test('transformQuote is display-only and does not require offsets', () => {
  const rules = buildAnonRules(entities, aliases);
  assert.equal(transformQuote('Ada said GenAI helps architects.', rules), 'P2 said GenAI helps architects.');
});

test('empty rules leave text and offsets unchanged', () => {
  const xf = transformText('plain text', []);
  assert.equal(xf.text, 'plain text');
  assert.equal(xf.toDisplay(4), 4);
  assert.equal(xf.toOriginal(4), 4);
});
