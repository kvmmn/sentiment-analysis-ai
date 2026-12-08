import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Highlight } from './types.ts';
import {
  addSpanToDraft,
  appliedCodeIds,
  canAddSpan,
  draftFromSpan,
  listGroupKey,
  planApplyCode,
  planRemoveCode,
  planRemoveSpanFromGroup,
  removeSpanFromDraft,
  spanKey,
  uniqueSpansFromHighlights,
} from './segments.ts';

const anchor = { x: 0, y: 0, width: 10, height: 10, top: 0, right: 10, bottom: 10, left: 0, toJSON() { return {}; } } as DOMRect;

function span(pIdx: number, start: number, end: number, quote = 'x'.repeat(Math.max(2, end - start))) {
  return { source: 'post' as const, pIdx, start, end, quote, extId: null };
}

function hl(partial: Partial<Highlight> & Pick<Highlight, 'id' | 'paragraph_idx' | 'start_offset' | 'end_offset' | 'code_id'>): Highlight {
  return {
    sample_id: 'D01',
    source: 'post',
    external_source_id: null,
    quote: 'quote',
    segment_group_id: null,
    ...partial,
  };
}

test('canAddSpan rejects overlap and duplicate in the same paragraph', () => {
  const existing = [span(0, 10, 20)];
  assert.equal(canAddSpan(existing, span(0, 10, 20)).ok, false);
  assert.equal(canAddSpan(existing, span(0, 15, 25)).ok, false);
  assert.equal(canAddSpan(existing, span(1, 15, 25)).ok, true);
});

test('draft collect / remove spans across paragraphs', () => {
  let d = draftFromSpan(span(0, 5, 15, 'first span'), anchor);
  const added = addSpanToDraft(d, span(2, 0, 12, 'second span'), anchor);
  assert.ok(!('error' in added));
  d = added;
  assert.equal(d.spans.length, 2);
  assert.equal(d.focusSpanIdx, 1);
  const trimmed = removeSpanFromDraft(d, 0);
  assert.ok(trimmed);
  assert.equal(trimmed.spans.length, 1);
  assert.equal(trimmed.spans[0].pIdx, 2);
  assert.equal(removeSpanFromDraft(trimmed, 0), null);
});

test('planApplyCode creates one row per span with a shared segment_group_id', () => {
  const draft = {
    spans: [span(0, 5, 15, 'alpha text'), span(2, 8, 20, 'beta text here')],
    groupId: null,
    collecting: false,
    anchor,
    focusSpanIdx: 0,
  };
  const plan = planApplyCode('D01', draft, 7, []);
  assert.equal(plan.toCreate.length, 2);
  assert.ok(plan.groupId);
  assert.equal(plan.toCreate[0].segment_group_id, plan.groupId);
  assert.equal(plan.toCreate[1].segment_group_id, plan.groupId);
  assert.equal(plan.toCreate[0].paragraph_idx, 0);
  assert.equal(plan.toCreate[1].paragraph_idx, 2);
  assert.equal(plan.toCreate[0].code_id, 7);
});

test('planApplyCode skips duplicate saves for the same span+code+group', () => {
  const groupId = 'g-1';
  const draft = {
    spans: [span(0, 5, 15, 'alpha text'), span(2, 8, 20, 'beta text here')],
    groupId,
    collecting: false,
    anchor,
    focusSpanIdx: 0,
  };
  const existing = [
    hl({ id: 1, paragraph_idx: 0, start_offset: 5, end_offset: 15, code_id: 7, segment_group_id: groupId, quote: 'alpha text' }),
  ];
  const plan = planApplyCode('D01', draft, 7, existing);
  assert.equal(plan.skipped, 1);
  assert.equal(plan.toCreate.length, 1);
  assert.equal(plan.toCreate[0].paragraph_idx, 2);
});

test('planRemoveCode and planRemoveSpanFromGroup', () => {
  const groupId = 'g-2';
  const draft = {
    spans: [span(0, 5, 15, 'alpha text'), span(1, 0, 10, 'gamma')],
    groupId,
    collecting: false,
    anchor,
    focusSpanIdx: 0,
  };
  const existing = [
    hl({ id: 11, paragraph_idx: 0, start_offset: 5, end_offset: 15, code_id: 3, segment_group_id: groupId }),
    hl({ id: 12, paragraph_idx: 1, start_offset: 0, end_offset: 10, code_id: 3, segment_group_id: groupId }),
    hl({ id: 13, paragraph_idx: 0, start_offset: 5, end_offset: 15, code_id: 9, segment_group_id: groupId }),
  ];
  assert.deepEqual(planRemoveCode(draft, 3, existing).sort(), [11, 12]);
  assert.deepEqual(planRemoveSpanFromGroup(groupId, span(0, 5, 15), existing).sort(), [11, 13]);
});

test('appliedCodeIds requires the code on every span of a group', () => {
  const groupId = 'g-3';
  const draft = {
    spans: [span(0, 1, 5, 'aaaa'), span(1, 2, 8, 'bbbbbb')],
    groupId,
    collecting: false,
    anchor,
    focusSpanIdx: 0,
  };
  const partial = [
    hl({ id: 1, paragraph_idx: 0, start_offset: 1, end_offset: 5, code_id: 4, segment_group_id: groupId }),
  ];
  assert.equal(appliedCodeIds(draft, partial).has(4), false);
  const full = [
    ...partial,
    hl({ id: 2, paragraph_idx: 1, start_offset: 2, end_offset: 8, code_id: 4, segment_group_id: groupId }),
  ];
  assert.equal(appliedCodeIds(draft, full).has(4), true);
});

test('listGroupKey groups multi-segment rows together', () => {
  const a = hl({ id: 1, paragraph_idx: 0, start_offset: 0, end_offset: 4, code_id: 1, segment_group_id: 'g' });
  const b = hl({ id: 2, paragraph_idx: 3, start_offset: 1, end_offset: 5, code_id: 1, segment_group_id: 'g' });
  const c = hl({ id: 3, paragraph_idx: 0, start_offset: 0, end_offset: 4, code_id: 2, segment_group_id: null });
  assert.equal(listGroupKey(a), listGroupKey(b));
  assert.notEqual(listGroupKey(a), listGroupKey(c));
  const spans = uniqueSpansFromHighlights([a, b, a]);
  assert.equal(spans.length, 2);
  assert.equal(spanKey(spans[0]), 'post|0|0|4');
});
