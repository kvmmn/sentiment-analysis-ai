import type { Highlight, NewHighlight, Source } from './types';

/** One contiguous passage inside a single paragraph (multi-segment acts are lists of these). */
export interface DraftSpan {
  source: Source;
  pIdx: number;
  start: number;
  end: number;
  quote: string;
  extId: number | null;
}

export interface Draft {
  spans: DraftSpan[];
  /** Existing persisted group being edited; null for a fresh draft. */
  groupId: string | null;
  /** When true, the next text selection is appended instead of replacing the draft. */
  collecting: boolean;
  anchor: DOMRect;
  focusSpanIdx: number;
}

export function newSegmentGroupId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function spanKey(s: Pick<DraftSpan, 'source' | 'pIdx' | 'start' | 'end'>): string {
  return `${s.source}|${s.pIdx}|${s.start}|${s.end}`;
}

export function highlightSpanKey(h: Pick<Highlight, 'source' | 'paragraph_idx' | 'start_offset' | 'end_offset'>): string {
  return `${h.source}|${h.paragraph_idx}|${h.start_offset}|${h.end_offset}`;
}

export function sameSpan(a: DraftSpan, b: DraftSpan): boolean {
  return spanKey(a) === spanKey(b);
}

export function rangesOverlap(
  a: { start: number; end: number },
  b: { start: number; end: number },
): boolean {
  return a.start < b.end && b.start < a.end;
}

/** Reject duplicates and overlapping ranges in the same paragraph/source. */
export function canAddSpan(existing: DraftSpan[], next: DraftSpan): { ok: true } | { ok: false; reason: string } {
  if (next.end - next.start < 2 || !next.quote.trim()) {
    return { ok: false, reason: 'عبارت خیلی کوتاه است' };
  }
  for (const s of existing) {
    if (s.source !== next.source) {
      return { ok: false, reason: 'قطعه‌ها باید از یک منبع باشند (پست یا لینک)' };
    }
    if (spanKey(s) === spanKey(next)) {
      return { ok: false, reason: 'این قطعه از قبل در گروه است' };
    }
    if (s.pIdx === next.pIdx && rangesOverlap(s, next)) {
      return { ok: false, reason: 'با قطعهٔ دیگری در همین پاراگراف هم‌پوشانی دارد' };
    }
  }
  return { ok: true };
}

export function draftFromSpan(span: DraftSpan, anchor: DOMRect, groupId: string | null = null): Draft {
  return { spans: [span], groupId, collecting: false, anchor, focusSpanIdx: 0 };
}

export function addSpanToDraft(draft: Draft, span: DraftSpan, anchor: DOMRect): Draft | { error: string } {
  const check = canAddSpan(draft.spans, span);
  if (!check.ok) return { error: check.reason };
  const spans = [...draft.spans, span];
  return {
    ...draft,
    spans,
    collecting: false,
    anchor,
    focusSpanIdx: spans.length - 1,
  };
}

export function removeSpanFromDraft(draft: Draft, idx: number): Draft | null {
  if (idx < 0 || idx >= draft.spans.length) return draft;
  const spans = draft.spans.filter((_, i) => i !== idx);
  if (!spans.length) return null;
  const focusSpanIdx = Math.min(draft.focusSpanIdx - (idx < draft.focusSpanIdx ? 1 : 0), spans.length - 1);
  return { ...draft, spans, focusSpanIdx: Math.max(0, focusSpanIdx) };
}

/** Codes that already sit on every span of this draft (for multi) or on the single span. */
export function appliedCodeIds(draft: Draft, highlights: Highlight[]): Set<number> {
  if (!draft.spans.length) return new Set();
  if (draft.groupId) {
    const members = highlights.filter(h => h.segment_group_id === draft.groupId);
    const byCode = new Map<number, Set<string>>();
    for (const h of members) {
      const set = byCode.get(h.code_id) || new Set();
      set.add(highlightSpanKey(h));
      byCode.set(h.code_id, set);
    }
    const need = new Set(draft.spans.map(spanKey));
    const out = new Set<number>();
    for (const [codeId, keys] of byCode) {
      if ([...need].every(k => keys.has(k))) out.add(codeId);
    }
    return out;
  }
  if (draft.spans.length === 1) {
    const s = draft.spans[0];
    return new Set(
      highlights
        .filter(h => !h.segment_group_id && highlightSpanKey(h) === spanKey(s))
        .map(h => h.code_id),
    );
  }
  return new Set();
}

export interface ApplyPlan {
  groupId: string | null;
  toCreate: NewHighlight[];
  /** Highlight ids already covering a span+code (skip to avoid duplicate saves). */
  skipped: number;
}

/**
 * Plan creating one highlight per draft span for a code.
 * Multi-span drafts always share a segment_group_id; single-span keeps null unless editing a group.
 */
export function planApplyCode(
  sampleId: string,
  draft: Draft,
  codeId: number,
  highlights: Highlight[],
): ApplyPlan {
  const multi = draft.spans.length > 1 || Boolean(draft.groupId);
  const groupId = multi ? (draft.groupId || newSegmentGroupId()) : null;
  const toCreate: NewHighlight[] = [];
  let skipped = 0;

  for (const s of draft.spans) {
    const exists = highlights.some(h => {
      if (h.code_id !== codeId) return false;
      if (highlightSpanKey(h) !== spanKey(s)) return false;
      if (groupId) return h.segment_group_id === groupId || !h.segment_group_id;
      return !h.segment_group_id;
    });
    if (exists) {
      skipped += 1;
      continue;
    }
    toCreate.push({
      sample_id: sampleId,
      source: s.source,
      external_source_id: s.extId,
      paragraph_idx: s.pIdx,
      start_offset: s.start,
      end_offset: s.end,
      quote: s.quote,
      code_id: codeId,
      segment_group_id: groupId,
    });
  }
  return { groupId, toCreate, skipped };
}

/** Highlight ids to delete when turning a code off for the whole draft. */
export function planRemoveCode(draft: Draft, codeId: number, highlights: Highlight[]): number[] {
  if (draft.groupId) {
    return highlights
      .filter(h => h.segment_group_id === draft.groupId && h.code_id === codeId)
      .map(h => h.id);
  }
  if (draft.spans.length === 1) {
    const key = spanKey(draft.spans[0]);
    return highlights
      .filter(h => !h.segment_group_id && h.code_id === codeId && highlightSpanKey(h) === key)
      .map(h => h.id);
  }
  // Pending multi-span with no saved group yet: nothing to delete for this code.
  return [];
}

/** Ids for one span inside a persisted group (all codes on that span in the group). */
export function planRemoveSpanFromGroup(
  groupId: string,
  span: DraftSpan,
  highlights: Highlight[],
): number[] {
  const key = spanKey(span);
  return highlights
    .filter(h => h.segment_group_id === groupId && highlightSpanKey(h) === key)
    .map(h => h.id);
}

export function highlightsForGroup(groupId: string, highlights: Highlight[]): Highlight[] {
  return highlights.filter(h => h.segment_group_id === groupId);
}

export function uniqueSpansFromHighlights(hls: Highlight[]): DraftSpan[] {
  const seen = new Set<string>();
  const out: DraftSpan[] = [];
  const sorted = [...hls].sort(
    (a, b) => a.paragraph_idx - b.paragraph_idx || a.start_offset - b.start_offset || a.id - b.id,
  );
  for (const h of sorted) {
    const k = highlightSpanKey(h);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({
      source: h.source,
      pIdx: h.paragraph_idx,
      start: h.start_offset,
      end: h.end_offset,
      quote: h.quote,
      extId: h.external_source_id,
    });
  }
  return out;
}

/** Group key for the post's coded-segments list. */
export function listGroupKey(h: Highlight): string {
  if (h.paragraph_idx < 0) return `m${h.id}`;
  if (h.segment_group_id) return `g:${h.segment_group_id}`;
  return `${h.source}|${h.paragraph_idx}|${h.start_offset}|${h.end_offset}`;
}
