import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Highlight, NewHighlight } from './types.ts';
import {
  draftFromSpan,
  addSpanToDraft,
  planApplyCode,
  planRemoveSpanFromGroup,
  newSegmentGroupId,
} from './segments.ts';

const anchor = { x: 0, y: 0, width: 10, height: 10, top: 0, right: 10, bottom: 10, left: 0, toJSON() { return {}; } } as DOMRect;

/** Minimal highlight store mirroring demo-backend create/delete + duplicate guard. */
function makeStore() {
  let seq = 100;
  const rows: Highlight[] = [];
  return {
    rows,
    create(h: NewHighlight): Highlight {
      const dup = rows.find(x =>
        x.sample_id === h.sample_id
        && x.source === h.source
        && x.paragraph_idx === h.paragraph_idx
        && x.start_offset === h.start_offset
        && x.end_offset === h.end_offset
        && x.code_id === h.code_id
        && (x.segment_group_id || null) === (h.segment_group_id || null));
      if (dup) return dup;
      const saved: Highlight = { ...h, id: ++seq, created_at: new Date().toISOString() };
      rows.push(saved);
      return saved;
    },
    delete(id: number) {
      const i = rows.findIndex(h => h.id === id);
      if (i >= 0) rows.splice(i, 1);
    },
  };
}

test('multi-paragraph shared code, remove one span, undo restores, no duplicate saves', () => {
  const store = makeStore();
  const s1 = { source: 'post' as const, pIdx: 0, start: 10, end: 28, quote: 'using an AI assistan', extId: null };
  const s2 = { source: 'post' as const, pIdx: 2, start: 0, end: 22, quote: 'Curious how other team', extId: null };
  let draft = draftFromSpan(s1, anchor);
  const added = addSpanToDraft(draft, s2, anchor);
  assert.ok(!('error' in added));
  draft = added;

  const groupId = newSegmentGroupId();
  draft = { ...draft, groupId };
  const plan = planApplyCode('D01', draft, 22, store.rows);
  assert.equal(plan.toCreate.length, 2);

  const created = plan.toCreate.map(row => store.create({ ...row, segment_group_id: groupId }));
  assert.equal(created.length, 2);
  assert.ok(created.every(h => h.segment_group_id === groupId && h.code_id === 22));
  assert.deepEqual(new Set(created.map(h => h.paragraph_idx)), new Set([0, 2]));

  const again = store.create({
    sample_id: 'D01',
    source: 'post',
    external_source_id: null,
    paragraph_idx: 0,
    start_offset: 10,
    end_offset: 28,
    quote: 'using an AI assistan',
    code_id: 22,
    segment_group_id: groupId,
  });
  assert.equal(again.id, created[0].id);
  assert.equal(store.rows.filter(h => h.segment_group_id === groupId).length, 2);

  const removeIds = planRemoveSpanFromGroup(groupId, s1, store.rows);
  assert.equal(removeIds.length, 1);
  store.delete(removeIds[0]);
  assert.equal(store.rows.filter(h => h.segment_group_id === groupId).length, 1);
  assert.equal(store.rows.find(h => h.segment_group_id === groupId)?.paragraph_idx, 2);

  // Undo the span removal.
  store.create({
    sample_id: 'D01',
    source: 'post',
    external_source_id: null,
    paragraph_idx: 0,
    start_offset: 10,
    end_offset: 28,
    quote: 'using an AI assistan',
    code_id: 22,
    segment_group_id: groupId,
  });
  assert.equal(store.rows.filter(h => h.segment_group_id === groupId).length, 2);

  // Undo the whole multi-segment apply.
  for (const h of [...store.rows.filter(h => h.segment_group_id === groupId)]) store.delete(h.id);
  assert.equal(store.rows.filter(h => h.segment_group_id === groupId).length, 0);
});

test('single-range multi-code keeps null segment_group_id', () => {
  const store = makeStore();
  const a = store.create({
    sample_id: 'D03', source: 'post', external_source_id: null,
    paragraph_idx: 0, start_offset: 20, end_offset: 40, quote: 'Unpopular opinion: mo',
    code_id: 21, segment_group_id: null,
  });
  const b = store.create({
    sample_id: 'D03', source: 'post', external_source_id: null,
    paragraph_idx: 0, start_offset: 20, end_offset: 40, quote: 'Unpopular opinion: mo',
    code_id: 23, segment_group_id: null,
  });
  assert.equal(a.segment_group_id, null);
  assert.equal(b.segment_group_id, null);
  assert.notEqual(a.id, b.id);
});
