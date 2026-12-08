import assert from 'node:assert/strict';
import { test } from 'node:test';
import { planAuthorSeeds } from './anon-seed.js';

test('planAuthorSeeds assigns P# / ORG# by first sample_id order', () => {
  const plan = planAuthorSeeds([
    { sample_id: 'S02', author_name: 'Bob', author_type: 'profile' },
    { sample_id: 'S01', author_name: 'Ada', author_type: 'profile' },
    { sample_id: 'S03', author_name: 'Acme', author_type: 'company' },
    { sample_id: 'S04', author_name: 'Ada', author_type: 'profile' },
  ]);
  assert.deepEqual(plan.map(p => p.code), ['P1', 'P2', 'ORG1']);
  assert.equal(plan[0].surface, 'Ada');
  assert.deepEqual(plan[0].linked_sample_authors, ['S01', 'S04']);
  assert.equal(plan[1].surface, 'Bob');
  assert.equal(plan[2].entity_kind, 'org');
});

test('planAuthorSeeds skips empty author_name', () => {
  const plan = planAuthorSeeds([
    { sample_id: 'S01', author_name: '  ', author_type: 'profile' },
    { sample_id: 'S02', author_name: null, author_type: 'company' },
    { sample_id: 'S03', author_name: 'Kai', author_type: 'profile' },
  ]);
  assert.equal(plan.length, 1);
  assert.equal(plan[0].code, 'P1');
  assert.equal(plan[0].surface, 'Kai');
});

test('planAuthorSeeds promotes person to org when any row is company', () => {
  const plan = planAuthorSeeds([
    { sample_id: 'S01', author_name: 'Brand X', author_type: 'profile' },
    { sample_id: 'S02', author_name: 'Brand X', author_type: 'company' },
  ]);
  assert.equal(plan.length, 1);
  assert.equal(plan[0].entity_kind, 'org');
  assert.equal(plan[0].code, 'ORG1');
  assert.deepEqual(plan[0].linked_sample_authors, ['S01', 'S02']);
});
