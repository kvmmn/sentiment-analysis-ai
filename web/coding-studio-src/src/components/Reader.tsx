import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Post, Source } from '@/lib/types';
import type { Studio } from '@/lib/useStudio';
import { FETCH_LABEL, colorVar, fa, offsetIn, splitParagraphs } from '@/lib/text';
import {
  type AnonRule,
  type TextTransform,
  buildAnonRules,
  resolveAuthorCode,
  transformQuote,
  transformText,
} from '@/lib/anon';
import {
  type Draft,
  type DraftSpan,
  addSpanToDraft,
  appliedCodeIds,
  draftFromSpan,
  highlightSpanKey,
  listGroupKey,
  newSegmentGroupId,
  planApplyCode,
  planRemoveCode,
  planRemoveSpanFromGroup,
  removeSpanFromDraft,
  spanKey,
  uniqueSpansFromHighlights,
} from '@/lib/segments';
import { Paragraph } from './Paragraph';
import { commonSentiment, sentimentOf } from '@/lib/sentiment';
import type { Sentiment } from '@/lib/types';
import { CodePicker } from './CodePicker';
import type { CodeRef } from '@/lib/useStudio';
import { useToast } from './Toasts';

export type { Draft, DraftSpan };

interface Props {
  studio: Studio;
  post: Post;
  draft: Draft | null;
  setDraft: (d: Draft | null) => void;
  flashHlId: number | null;
  sourceTab: Source;
  setSourceTab: (s: Source) => void;
  showTags: boolean;
  anonOn?: boolean;
  team?: { label: string; who: string }[];
}

const WORD = /[\p{L}\p{N}\p{M}\u200c]/u;

export function Reader({ studio, post, draft, setDraft, flashHlId, sourceTab, setSourceTab, showTags, anonOn = false, team }: Props) {
  const toast = useToast();
  const { ws, derived } = studio;
  const wrap = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const lastPointer = useRef<'mouse' | 'touch'>('mouse');
  const [popPos, setPopPos] = useState<{ top?: number; bottom?: number; left: number; maxHeight?: number } | null>(null);
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 639px)').matches);
  /** Visual-viewport bottom inset (Safari chrome / keyboard) so the sheet stays above the obscured band. */
  const [vvBottom, setVvBottom] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const fn = () => setNarrow(mq.matches);
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, []);

  useEffect(() => {
    if (!draft || !narrow) { setVvBottom(0); return; }
    const vv = window.visualViewport;
    if (!vv) return;
    const sync = () => {
      const inset = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      setVvBottom(inset);
    };
    sync();
    vv.addEventListener('resize', sync);
    vv.addEventListener('scroll', sync);
    return () => {
      vv.removeEventListener('resize', sync);
      vv.removeEventListener('scroll', sync);
    };
  }, [draft, narrow]);

  const exts = useMemo(() => ws!.ext.filter(e => e.sample_id === post.sample_id), [ws, post.sample_id]);
  const extracted = exts.find(e => e.fetch_status === 'extracted' && e.extracted_text);
  const firstExt = extracted || exts[0] || null;
  const source: Source = sourceTab === 'external' && extracted ? 'external' : 'post';
  const anonRules: AnonRule[] = useMemo(
    () => buildAnonRules(ws!.anon_entities || [], ws!.anon_aliases || []),
    [ws],
  );
  const originalParagraphs = useMemo(
    () => splitParagraphs(source === 'external' ? extracted!.extracted_text : post.post_text),
    [source, extracted, post.post_text],
  );
  const paraXf: TextTransform[] | null = useMemo(() => {
    if (!anonOn) return null;
    return originalParagraphs.map(t => transformText(t, anonRules));
  }, [anonOn, originalParagraphs, anonRules]);
  const paragraphs = useMemo(
    () => (paraXf ? paraXf.map(x => x.text) : originalParagraphs),
    [paraXf, originalParagraphs],
  );
  const authorCode = anonOn
    ? resolveAuthorCode(post.sample_id, ws!.anon_entities || [], ws!.anon_aliases || [], post.author_name, post.author_type)
    : null;
  const displayHeadline = anonOn && post.author_headline
    ? transformText(post.author_headline, anonRules).text
    : post.author_headline;
  const displayExtTitle = anonOn && firstExt?.title
    ? transformText(firstExt.title, anonRules).text
    : firstExt?.title;
  const displayNewsletter = anonOn && post.newsletter_title
    ? transformText(post.newsletter_title, anonRules).text
    : post.newsletter_title;
  const status = ws!.status[post.sample_id];
  const postHls = useMemo(() => ws!.highlights.filter(h => h.sample_id === post.sample_id), [ws, post.sample_id]);
  const hlsByP = useMemo(() => {
    const m = new Map<number, typeof postHls>();
    for (const h of postHls) if (h.source === source) m.set(h.paragraph_idx, [...(m.get(h.paragraph_idx) || []), h]);
    return m;
  }, [postHls, source]);
  const displayHlsByP = useMemo(() => {
    if (!paraXf) return hlsByP;
    const m = new Map<number, typeof postHls>();
    for (const [pIdx, hls] of hlsByP) {
      const xf = paraXf[pIdx];
      if (!xf) { m.set(pIdx, hls); continue; }
      m.set(pIdx, hls.map(h => ({
        ...h,
        start_offset: xf.toDisplay(h.start_offset),
        end_offset: xf.toDisplay(h.end_offset),
      })));
    }
    return m;
  }, [hlsByP, paraXf]);

  const makeSpan = useCallback((pIdx: number, start: number, end: number): DraftSpan => {
    // start/end are always original offsets; quote from stored text.
    const text = originalParagraphs[pIdx] || '';
    return {
      source,
      pIdx,
      start,
      end,
      quote: text.slice(start, end),
      extId: source === 'external' ? extracted?.id ?? null : null,
    };
  }, [originalParagraphs, source, extracted]);

  // ---- open the picker (UI offsets are in display space when anon is on)
  const openNew = useCallback((pIdx: number, start: number, end: number, rect: DOMRect) => {
    let s = start;
    let e = end;
    if (paraXf?.[pIdx]) {
      s = paraXf[pIdx].toOriginal(start);
      e = paraXf[pIdx].toOriginal(end);
      if (s > e) [s, e] = [e, s];
    }
    const span = makeSpan(pIdx, s, e);
    const cur = draftRef.current;
    if (cur?.collecting) {
      const next = addSpanToDraft(cur, span, rect);
      if ('error' in next) { toast(next.error, { error: true }); return; }
      setDraft(next);
      return;
    }
    setDraft(draftFromSpan(span, rect));
  }, [makeSpan, setDraft, toast, paraXf]);

  // A single click on a sentence/passage opens it, but only once we know it was not the start of a
  // double/triple click (word / paragraph selection). Any new press cancels the pending open.
  const pendingClick = useRef<number | undefined>(undefined);
  const later = useCallback((fn: () => void, ms: number) => {
    clearTimeout(pendingClick.current);
    pendingClick.current = window.setTimeout(fn, ms);
  }, []);
  const onSentence = useCallback((pIdx: number, start: number, end: number, el: HTMLElement) => {
    const rect = el.getBoundingClientRect();
    later(() => { if (window.getSelection()?.isCollapsed !== false) openNew(pIdx, start, end, rect); }, 240);
  }, [openNew, later]);
  const openFor = useCallback((hlId: number, el: HTMLElement) => {
    const h = ws!.highlights.find(x => x.id === hlId);
    if (!h || h.paragraph_idx < 0) return;
    const rect = el.getBoundingClientRect();
    if (h.segment_group_id) {
      const members = postHls.filter(x => x.segment_group_id === h.segment_group_id);
      const spans = uniqueSpansFromHighlights(members);
      const focus = Math.max(0, spans.findIndex(s => spanKey(s) === highlightSpanKey(h)));
      setDraft({ spans, groupId: h.segment_group_id, collecting: false, anchor: rect, focusSpanIdx: focus });
      return;
    }
    setDraft(draftFromSpan({
      source: h.source,
      pIdx: h.paragraph_idx,
      start: h.start_offset,
      end: h.end_offset,
      quote: h.quote,
      extId: h.external_source_id,
    }, rect));
  }, [ws, postHls, setDraft]);
  const onHighlight = useCallback((hlId: number, el: HTMLElement) => {
    later(() => { if (window.getSelection()?.isCollapsed !== false) openFor(hlId, el); }, 240);
  }, [openFor, later]);

  // Turn a text range into one passage per paragraph it touches. A range that only grazes the
  // next paragraph (triple-click, drag to the line end) is clamped; a real multi-paragraph drag
  // becomes a multi-segment draft instead of an error.
  const rangeSpans = useCallback((r: Range) => {
    const root = wrap.current;
    if (!root) return [];
    const out: { pIdx: number; s: number; e: number }[] = [];
    root.querySelectorAll<HTMLElement>('[data-pidx]').forEach(pEl => {
      if (!r.intersectsNode(pEl)) return;
      const pIdx = Number(pEl.dataset.pidx);
      const text = paragraphs[pIdx] || '';
      let s = pEl.contains(r.startContainer) ? offsetIn(pEl, r.startContainer, r.startOffset) : 0;
      let e = pEl.contains(r.endContainer) ? offsetIn(pEl, r.endContainer, r.endOffset) : text.length;
      if (s > e) [s, e] = [e, s];
      s = Math.max(0, Math.min(s, text.length)); e = Math.max(0, Math.min(e, text.length));
      // Snap to whole words so a slightly-off drag never cuts a word in half.
      while (s > 0 && WORD.test(text[s - 1]) && WORD.test(text[s])) s--;
      while (e < text.length && WORD.test(text[e - 1]) && WORD.test(text[e])) e++;
      while (s < e && /\s/.test(text[s])) s++;
      while (e > s && /\s/.test(text[e - 1])) e--;
      if (e - s >= 2) out.push({ pIdx, s, e });
    });
    return out;
  }, [paragraphs]);

  const lastRange = useRef<Range | null>(null);
  const [selBtn, setSelBtn] = useState<{ top: number; left: number } | null>(null);

  const capture = useCallback((given?: Range | null) => {
    const sel = window.getSelection();
    let r: Range | null = given || null;
    if (!r) {
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      r = sel.getRangeAt(0);
    }
    if (!wrap.current || !r || r.collapsed) return;
    const root = wrap.current;
    if (!root.contains(r.commonAncestorContainer) && !r.intersectsNode(root)) return;
    const parts = rangeSpans(r);
    setSelBtn(null);
    lastRange.current = null;
    if (!parts.length) return;
    const rect = r.getBoundingClientRect();
    sel?.removeAllRanges();
    if (parts.length === 1) { openNew(parts[0].pIdx, parts[0].s, parts[0].e, rect); return; }
    const toOrig = (p: { pIdx: number; s: number; e: number }) => {
      const xf = paraXf?.[p.pIdx];
      let s = xf ? xf.toOriginal(p.s) : p.s, e = xf ? xf.toOriginal(p.e) : p.e;
      if (s > e) [s, e] = [e, s];
      return makeSpan(p.pIdx, s, e);
    };
    const spans = parts.map(toOrig);
    const cur = draftRef.current;
    if (cur?.collecting) {
      let next: Draft = cur;
      for (const sp of spans) {
        const n = addSpanToDraft(next, sp, rect);
        if ('error' in n) { toast(n.error, { error: true }); return; }
        next = n;
      }
      setDraft(next);
      return;
    }
    setDraft({ spans, groupId: null, collecting: false, anchor: rect, focusSpanIdx: 0 });
  }, [rangeSpans, openNew, paraXf, makeSpan, setDraft, toast]);

  // Touch: never grab the selection on a timer (that cut people off while they were still
  // dragging the handles). Show a small «کد بزن» button under the selection instead.
  useEffect(() => {
    const onSel = () => {
      const sel = window.getSelection();
      const root = wrap.current;
      if (lastPointer.current !== 'touch' || !root || !sel || sel.isCollapsed || !sel.rangeCount) {
        if (lastPointer.current === 'touch') { setSelBtn(null); }
        return;
      }
      const r = sel.getRangeAt(0);
      if (!r.intersectsNode(root)) { setSelBtn(null); return; }
      lastRange.current = r.cloneRange();
      const b = r.getBoundingClientRect();
      const vv = window.visualViewport;
      const vh = (vv?.height ?? window.innerHeight) + (vv?.offsetTop ?? 0);
      const vw = vv?.width ?? window.innerWidth;
      // Below the selection: the system copy menu sits above it.
      let top = b.bottom + 34;
      if (top > vh - 56) top = Math.max(8, b.top - 52);
      const left = Math.max(56, Math.min(vw - 56, b.left + b.width / 2));
      setSelBtn({ top, left });
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);

  // Close on outside press (keep draft while collecting a new span from the prose)
  useEffect(() => {
    if (!draft) return;
    const fn = (e: PointerEvent) => {
      const t = e.target as Element;
      if (pop.current?.contains(t) || t.closest?.('[data-pidx]')) return;
      if (draft.collecting) return;
      setDraft(null);
    };
    document.addEventListener('pointerdown', fn);
    return () => document.removeEventListener('pointerdown', fn);
  }, [draft, setDraft]);

  // Desktop: portal + position:fixed clamped to the visual viewport so the popup is never clipped
  // by #reader-scroll overflow (absolute-in-wrap was cut off near edges).
  useLayoutEffect(() => {
    if (!draft || narrow) { setPopPos(null); return; }
    const a = draft.anchor;
    const vv = window.visualViewport;
    const vw = vv?.width ?? window.innerWidth;
    const vh = vv?.height ?? window.innerHeight;
    const vTop = vv?.offsetTop ?? 0;
    const vLeft = vv?.offsetLeft ?? 0;
    const width = Math.min(360, vw - 16);
    const left = Math.max(vLeft + 8, Math.min(vLeft + vw - width - 8, a.left + a.width / 2 - width / 2));
    const roomAbove = a.top - vTop;
    const roomBelow = vTop + vh - a.bottom;
    const preferAbove = roomAbove > 150 || roomAbove >= roomBelow;
    const gap = 6;
    if (preferAbove) {
      const maxHeight = Math.max(140, Math.min(360, roomAbove - gap - 8));
      setPopPos({ bottom: Math.max(8, window.innerHeight - a.top + gap), left, maxHeight });
    } else {
      const maxHeight = Math.max(140, Math.min(360, roomBelow - gap - 8));
      setPopPos({ top: a.bottom + gap, left, maxHeight });
    }
  }, [draft, narrow]);

  useEffect(() => {
    if (!flashHlId) return;
    wrap.current?.querySelector(`[data-hl="${flashHlId}"]`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [flashHlId, source]);

  const applied = useMemo(
    () => (draft ? appliedCodeIds(draft, postHls) : new Set<number>()),
    [draft, postHls],
  );
  const groupHlIds = useMemo(() => {
    if (!draft) return [] as number[];
    if (draft.groupId) return postHls.filter(h => h.segment_group_id === draft.groupId).map(h => h.id);
    if (draft.spans.length === 1) {
      const key = spanKey(draft.spans[0]);
      return postHls.filter(h => !h.segment_group_id && highlightSpanKey(h) === key).map(h => h.id);
    }
    return [];
  }, [draft, postHls]);
  const activeIds = useMemo(() => new Set([...groupHlIds, ...(flashHlId ? [flashHlId] : [])]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [groupHlIds.join(','), flashHlId]);
  const pickerCodes = derived!.recent.map(id => derived!.codeById.get(id)!).filter(Boolean);

  // Allow adding another span only when the current draft has no saved single-range codes yet,
  // or when already editing / building a multi-segment group.
  const canAddSpan = Boolean(
    draft
    && !draft.collecting
    && (draft.spans.length > 1 || draft.groupId || groupHlIds.length === 0),
  );

  // Valence belongs to each code application: every code on this passage has its own value,
  // set on that code's rows only (a multi-segment group shares it across its pieces).
  const groupRows = postHls.filter(h => groupHlIds.includes(h.id));
  const toneOf = (codeId: number): Sentiment | null => commonSentiment(groupRows.filter(h => h.code_id === codeId));
  const onCodeTone = (codeId: number, s: Sentiment | null) => {
    const ids = groupRows.filter(h => h.code_id === codeId && h.id > 0).map(h => h.id);
    if (ids.length) void studio.setSentiment(ids, s);
  };

  const toggle = (ref: CodeRef, on: boolean) => {
    if (!draft || draft.collecting) return;
    const codeId = 'id' in ref ? ref.id : studio.findByLabel(ref.label)?.id;
    if (on) {
      if (codeId !== undefined && applied.has(codeId)) return;
      // Pending temp ids: avoid double-submit while a save is in flight for this group.
      if (groupHlIds.some(id => id < 0)) return;
      const needsGroup = draft.spans.length > 1 || Boolean(draft.groupId);
      const groupId = needsGroup ? (draft.groupId || newSegmentGroupId()) : null;
      let rows;
      if (codeId === undefined) {
        rows = draft.spans.map(s => ({
          sample_id: post.sample_id,
          source: s.source,
          external_source_id: s.extId,
          paragraph_idx: s.pIdx,
          start_offset: s.start,
          end_offset: s.end,
          quote: s.quote,
          segment_group_id: groupId,
          sentiment: null,
        }));
      } else {
        const plan = planApplyCode(
          post.sample_id,
          { ...draft, groupId: groupId || draft.groupId },
          codeId,
          postHls,
        );
        rows = plan.toCreate.map(({ code_id: _c, ...rest }) => { void _c; return { ...rest, segment_group_id: groupId, sentiment: null }; });
      }
      if (!rows.length) return;
      void studio.addHighlights(rows, codeId === undefined ? ref : { id: codeId }).then(saved => {
        if (groupId && !draft.groupId && saved.length) {
          setDraft({ ...draft, groupId });
        }
      });
    } else {
      if (codeId === undefined) return;
      const ids = planRemoveCode(draft, codeId, postHls);
      if (!ids.length) return;
      if (ids.some(id => id < 0)) return;
      studio.deleteHighlights(ids);
    }
  };

  const startCollect = () => {
    if (!draft || !canAddSpan) return;
    setDraft({ ...draft, collecting: true });
    toast('قطعهٔ بعدی را انتخاب کنید');
  };

  const removeSpanIdx = (idx: number) => {
    if (!draft) return;
    const span = draft.spans[idx];
    if (!span) return;
    if (draft.groupId) {
      const ids = planRemoveSpanFromGroup(draft.groupId, span, postHls);
      if (ids.length) studio.deleteHighlights(ids);
    }
    const next = removeSpanFromDraft(draft, idx);
    setDraft(next);
  };

  const showQuote = (q: string) => (anonOn ? transformQuote(q, anonRules) : q);

  const picker = draft && (
    <CodePicker
      key={`${draft.groupId || 'new'}-${draft.spans.map(spanKey).join(';')}-${draft.collecting}`}
      codes={pickerCodes}
      themes={ws!.themes}
      counts={derived!.countByCode}
      applied={applied}
      focusToken={draft.anchor}
      dropUp={narrow || popPos?.bottom !== undefined}
      sheet={narrow}
      onClose={() => setDraft(null)}
      onToggle={toggle}
      spans={draft.spans}
      collecting={draft.collecting}
      canAddSpan={canAddSpan}
      onStartCollect={startCollect}
      onRemoveSpan={removeSpanIdx}
      formatQuote={showQuote}
      team={team}
      toneOf={toneOf}
      onCodeTone={onCodeTone}
    />
  );

  // Portal escapes overflow:hidden / overflow-y ancestors so mobile Safari and desktop edges stay usable.
  const pickerPortal = picker && createPortal(
    narrow ? (
      <div
        ref={pop}
        role="dialog"
        aria-label="انتخاب کد"
        className="sheet code-sheet fixed inset-x-0 z-[60]"
        style={{ bottom: vvBottom }}
      >
        {picker}
      </div>
    ) : popPos ? (
      <div
        ref={pop}
        role="dialog"
        aria-label="انتخاب کد"
        className="pop code-pop fixed z-[60] w-[360px] max-w-[calc(100vw-16px)] overflow-y-auto overflow-x-hidden"
        style={{ top: popPos.top, bottom: popPos.bottom, left: popPos.left, maxHeight: popPos.maxHeight }}
      >
        {picker}
      </div>
    ) : null,
    document.body,
  );

  const groups = useMemo(() => {
    const m = new Map<string, typeof postHls>();
    const sorted = [...postHls].sort((a, b) => (a.source === b.source ? a.paragraph_idx - b.paragraph_idx || a.start_offset - b.start_offset || a.id - b.id : a.source === 'post' ? -1 : 1));
    for (const h of sorted) {
      const key = listGroupKey(h);
      m.set(key, [...(m.get(key) || []), h]);
    }
    return [...m.entries()].map(([key, hls]) => ({ key, hls, spans: uniqueSpansFromHighlights(hls) }));
  }, [postHls]);

  // ---- manual code for links that could not be extracted
  const [mQuote, setMQuote] = useState('');
  const [mCode, setMCode] = useState('');
  const addManual = () => {
    const quote = mQuote.trim(), label = mCode.trim();
    if (!quote || !label) { toast('نقل‌قول و نام کد هر دو لازم است', { error: true }); return; }
    studio.addHighlight({ sample_id: post.sample_id, source: 'external', external_source_id: exts[0]?.id ?? null, paragraph_idx: -1, start_offset: 0, end_offset: 0, quote, segment_group_id: null }, { label });
    setMQuote(''); setMCode('');
  };

  // ---- notes (memo), saved after a pause and on blur
  const [notes, setNotes] = useState(status?.coder_notes || '');
  const savedNotes = useRef(status?.coder_notes || '');
  const [notesState, setNotesState] = useState<'idle' | 'dirty' | 'saved'>('idle');
  const notesRef = useRef(notes);
  notesRef.current = notes;
  const setStatusRef = useRef(studio.setStatus);
  setStatusRef.current = studio.setStatus;
  // Reader is keyed by post, so this runs when leaving a post: save a memo typed just before switching.
  useEffect(() => {
    const sid = post.sample_id;
    return () => { if (notesRef.current !== savedNotes.current) setStatusRef.current(sid, { coder_notes: notesRef.current }); };
  }, [post.sample_id]);
  const flushNotes = useCallback(async (value: string) => {
    if (value === savedNotes.current) return;
    const ok = await studio.setStatus(post.sample_id, { coder_notes: value });
    if (ok) { savedNotes.current = value; setNotesState('saved'); }
  }, [studio, post.sample_id]);
  useEffect(() => {
    if (notesState !== 'dirty') return;
    const t = setTimeout(() => flushNotes(notes), 900);
    return () => clearTimeout(t);
  }, [notes, notesState, flushNotes]);

  const metrics = [
    ['واکنش', post.reactions], ['نظر', post.comments], ['اشتراک', post.shares],
  ].filter(([, v]) => v !== null && v !== undefined) as [string, number][];

  const draftRangesByP = useMemo(() => {
    const m = new Map<number, { start: number; end: number }[]>();
    if (!draft) return m;
    // Hide draft tint when the span already has saved highlights (they paint themselves).
    for (const s of draft.spans) {
      if (s.source !== source) continue;
      const key = spanKey(s);
      const saved = postHls.some(h => highlightSpanKey(h) === key && (draft.groupId ? h.segment_group_id === draft.groupId : !h.segment_group_id));
      if (saved) continue;
      const xf = paraXf?.[s.pIdx];
      const start = xf ? xf.toDisplay(s.start) : s.start;
      const end = xf ? xf.toDisplay(s.end) : s.end;
      m.set(s.pIdx, [...(m.get(s.pIdx) || []), { start, end }]);
    }
    return m;
  }, [draft, source, postHls, paraXf]);

  return (
    <article className="mx-auto w-full max-w-[760px] px-3.5 pb-10 pt-4 sm:px-8 sm:pt-5">
      {/* Meta */}
      <header className="mb-5 grid gap-1.5">
        {anonOn && (
          <p className="text-[12px] text-[var(--muted)]">
            نمای ناشناس فعال
            {authorCode && <> · نویسنده: <b className="ltr font-mono" dir="ltr">{authorCode}</b></>}
            <span className="text-[var(--faint)]"> — دادهٔ خام در پایگاه می‌ماند</span>
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="sid">{post.sample_id}</span>
          <h2 className="ltr text-[17px] font-bold leading-snug" dir={anonOn ? 'ltr' : 'auto'}>
            {anonOn ? (authorCode || 'P?') : (post.author_name || 'Unknown')}
          </h2>
          <span className="tag">{post.author_type === 'company' ? 'صفحهٔ شرکت' : post.author_type === 'profile' ? 'فرد' : post.author_type || '—'}</span>
          {post.has_external_link && <span className="tag tag-warn">لینک بیرونی</span>}
        </div>
        {displayHeadline && <p className="ltr text-[13px] text-[var(--muted)]" dir="auto">{displayHeadline}</p>}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[var(--muted)]">
          {post.posted_at && <span className="ltr tabular-nums">{post.posted_at}</span>}
          {metrics.map(([k, v]) => <span key={k}>{fa(v)} {k}</span>)}
          {!anonOn && post.post_url && <a href={post.post_url} target="_blank" rel="noopener noreferrer" className="link">LinkedIn ↗</a>}
        </div>
      </header>

      {/* External link */}
      {(post.has_external_link || exts.length > 0) && (
        <section className="mb-5 rounded-[6px] border border-[var(--line)] bg-[var(--card)] p-3 text-[13px]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {extracted ? (
              <div className="seg" role="tablist" aria-label="منبع متن">
                <button type="button" role="tab" aria-selected={source === 'post'} className={source === 'post' ? 'on' : ''} onClick={() => { setDraft(null); setSourceTab('post'); }}>متن پست</button>
                <button type="button" role="tab" aria-selected={source === 'external'} className={source === 'external' ? 'on' : ''} onClick={() => { setDraft(null); setSourceTab('external'); }}>مقالهٔ استخراج‌شده</button>
              </div>
            ) : <span className="font-semibold">لینک بیرونی</span>}
            <div className="flex items-center gap-3">
              {!anonOn && (
                <a className="link" href={firstExt?.resolved_url || firstExt?.original_url || post.newsletter_url || post.post_url || '#'} target="_blank" rel="noopener noreferrer">لینک اصلی ↗</a>
              )}
              <label className="flex cursor-pointer items-center gap-1.5">
                <input type="checkbox" className="accent-[var(--accent)]" checked={Boolean(status?.link_reviewed)} onChange={e => studio.setStatus(post.sample_id, { link_reviewed: e.target.checked })} />
                <span>لینک بررسی شد</span>
              </label>
            </div>
          </div>
          <p className="mt-2 text-[12.5px] text-[var(--muted)]">
            {firstExt
              ? <><b className="ltr text-[var(--ink)]">{anonOn ? 'منبع' : (firstExt.domain || 'link')}</b>{displayExtTitle && <> — <span className="ltr" dir="auto">{displayExtTitle}</span></>} · {FETCH_LABEL[firstExt.fetch_status] || firstExt.fetch_status}</>
              : (displayNewsletter || 'لینک بیرونی پیوست است')}
          </p>
          {!extracted && (
            <div className="mt-3 grid gap-2 border-t border-dashed border-[var(--line)] pt-3">
              <p className="text-[12.5px] text-[var(--muted)]">متن لینک در دسترس نبود. اگر نکتهٔ مهمی در آن دیدید، اینجا ثبتش کنید:</p>
              <div className="flex flex-wrap gap-2">
                <input value={mQuote} onChange={e => setMQuote(e.target.value)} dir="auto" maxLength={2000} placeholder="نقل‌قول یا نکتهٔ کلیدی…" aria-label="نقل‌قول از لینک" className="field min-w-[180px] flex-[2]" />
                <input value={mCode} onChange={e => setMCode(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addManual(); } }} dir="auto" maxLength={120} list="code-labels" placeholder="کد…" aria-label="کد" className="field min-w-[120px] flex-1" />
                <datalist id="code-labels">{ws!.codes.map(c => <option key={c.id} value={c.label} />)}</datalist>
                <button type="button" className="btn" onClick={addManual}>ثبت</button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* Prose */}
      <div
        ref={wrap}
        className="relative"
        onPointerDown={e => { lastPointer.current = e.pointerType === 'touch' ? 'touch' : 'mouse'; clearTimeout(pendingClick.current); }}
        onMouseUp={e => { if (lastPointer.current === 'mouse') later(() => capture(), e.detail === 2 ? 260 : 0); }}
      >
        <p className="mb-3 text-[12px] text-[var(--faint)]">روی یک جمله بزنید یا بخشی را انتخاب کنید. برای چندقطعه، «افزودن قطعه» را بزنید و قطعه‌های پراکنده را یکی‌یکی اضافه کنید.</p>
        <div className={`prose-body ${source === 'external' ? 'is-ext' : ''}`}>
          {paragraphs.length ? paragraphs.map((t, i) => (
            <Paragraph key={`${source}-${i}`} pIdx={i} text={t} hls={displayHlsByP.get(i) || []} codeById={derived!.codeById}
              drafts={draftRangesByP.get(i) || []}
              activeHlIds={activeIds} showTags={showTags}
              onSentence={onSentence} onHighlight={onHighlight} />
          )) : <p className="text-[var(--muted)]">این پست متنی ندارد.</p>}
        </div>
      </div>
      {pickerPortal}
      {selBtn && createPortal(
        <button type="button" className="sel-code-btn" style={{ top: selBtn.top, left: selBtn.left }}
          onPointerDown={e => e.preventDefault()}
          onClick={() => capture(lastRange.current)}>
          {draft?.collecting ? 'افزودن این قطعه' : 'کد بزن'}
        </button>,
        document.body,
      )}

      {/* Segments on this post */}
      <section className="mt-8 border-t border-[var(--line)] pt-4">
        <div className="mb-2 flex items-baseline justify-between text-[12.5px] text-[var(--muted)]">
          <h3 className="font-semibold text-[var(--ink)]">قطعه‌های کدگذاری‌شدهٔ این پست</h3>
          <span>{fa(groups.length)} عبارت · {fa(postHls.length)} کد</span>
        </div>
        {groups.length ? (
          <ul className="grid gap-1">
            {groups.map(g => {
              const codesUnique = [...new Map(g.hls.map(h => [h.code_id, h])).values()];
              const multi = g.spans.length > 1;
              return (
                <li key={g.key} className="flex items-start gap-2 rounded-[4px] px-2 py-1.5 hover:bg-[var(--sunk)]">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1">
                      {codesUnique.map(h => {
                        const code = derived!.codeById.get(h.code_id);
                        const c = colorVar(code?.color_idx);
                        const ids = g.hls.filter(x => x.code_id === h.code_id).map(x => x.id);
                        return (
                          <span key={h.code_id} className="ltr inline-flex items-center rounded-[3px] font-mono text-[11.5px]" style={{ background: c.bg, color: c.fg }}>
                            <span className="ps-1.5">{code?.label}</span>
                            <ValGlyph v={commonSentiment(g.hls.filter(x => x.code_id === h.code_id))} />
                            <button type="button" className="px-1.5 opacity-60 hover:opacity-100" onClick={() => studio.deleteHighlights(ids)} aria-label={`برداشتن ${code?.label ?? ''}`} title="برداشتن این کد">×</button>
                          </span>
                        );
                      })}
                      {multi && <span className="tag">{fa(g.spans.length)} قطعه</span>}
                      {g.hls[0].source === 'external' && <span className="text-[11px] text-[var(--muted)]">[لینک]</span>}
                    </div>
                    <button type="button" className="text-start disabled:opacity-100" disabled={g.hls[0].paragraph_idx < 0} title="نمایش و ویرایش در متن"
                      onClick={() => {
                        const h = g.hls[0];
                        if (h.source !== source) setSourceTab(h.source);
                        setTimeout(() => {
                          const el = wrap.current?.querySelector(`[data-hl="${h.id}"]`) as HTMLElement | null;
                          if (el) { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); openFor(h.id, el); }
                        }, 60);
                      }}>
                      {multi ? (
                        <span className="ltr line-clamp-3 text-[13px] text-[var(--muted)]" dir="auto">
                          {g.spans.map(s => `“${showQuote(s.quote)}”`).join(' · ')}
                        </span>
                      ) : (
                        <span className="ltr line-clamp-2 text-[13px] text-[var(--muted)]" dir="auto">“{showQuote(g.hls[0].quote)}”</span>
                      )}
                    </button>
                  </div>
                  {codesUnique.length > 1 && <span className="mt-0.5 text-[11px] text-[var(--faint)]">{fa(codesUnique.length)} کد</span>}
                </li>
              );
            })}
          </ul>
        ) : <p className="text-[12.5px] text-[var(--faint)]">هنوز چیزی در این پست کدگذاری نشده.</p>}
      </section>

      {/* Memo */}
      <section className="mt-6">
        <label htmlFor="memo" className="mb-1.5 flex items-baseline justify-between text-[12.5px]">
          <span className="font-semibold">یادداشت تحلیلی (memo)</span>
          <span className="text-[var(--faint)]">{notesState === 'dirty' ? 'در حال نوشتن…' : notesState === 'saved' ? 'ذخیره شد' : 'فقط برای همین کدگذار'}</span>
        </label>
        <textarea id="memo" value={notes} dir="auto" maxLength={4000} rows={3}
          onChange={e => { setNotes(e.target.value); setNotesState('dirty'); }}
          onBlur={() => flushNotes(notes)}
          placeholder="برداشت، تردید یا ایده‌ای دربارهٔ این پست…"
          className="field w-full resize-y leading-7" />
      </section>
    </article>
  );
}

/** Valence glyph of one code application (nothing when not set). */
function ValGlyph({ v }: { v: Sentiment | null | undefined }) {
  const s = sentimentOf(v);
  return s ? <span className="tone-mark" style={{ color: s.color }} title={`والانس: ${s.fa}`}>{s.glyph}</span> : null;
}
