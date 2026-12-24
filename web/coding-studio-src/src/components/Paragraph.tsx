import { memo, useLayoutEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import type { Code, Highlight } from '@/lib/types';
import { colorVar, splitSentences } from '@/lib/text';
import { assignLanes, buildRuns } from '@/lib/runs';
import { sentimentOf } from '@/lib/sentiment';

const MAX_LANES = 3;

interface Bar { run: number; lane: number; top: number; height: number }

interface Props {
  pIdx: number;
  text: string;
  hls: Highlight[];
  codeById: Map<number, Code>;
  drafts: { start: number; end: number }[];
  activeHlIds: Set<number>;
  showTags: boolean;
  onSentence: (pIdx: number, start: number, end: number, el: HTMLElement) => void;
  onHighlight: (hlId: number, el: HTMLElement) => void;
}

function ParagraphImpl({ pIdx, text, hls, codeById, drafts, activeHlIds, showTags, onSentence, onHighlight }: Props) {
  const pRef = useRef<HTMLParagraphElement>(null);
  const [bars, setBars] = useState<Bar[]>([]);
  const [more, setMore] = useState<{ top: number; n: number }[]>([]);
  const sentences = splitSentences(text);
  const cuts = new Set([0, text.length]);
  for (const s of sentences) { cuts.add(s.start); cuts.add(s.end); }
  for (const h of hls) { cuts.add(Math.max(0, h.start_offset)); cuts.add(Math.min(text.length, h.end_offset)); }
  for (const d of drafts) { cuts.add(Math.max(0, d.start)); cuts.add(Math.min(text.length, d.end)); }
  const runs = useMemo(() => buildRuns(text, hls), [text, hls]);
  for (const r of runs) { cuts.add(r.start); cuts.add(r.end); }
  const pts = [...cuts].filter(x => x >= 0 && x <= text.length).sort((a, b) => a - b);

  // Measure each run's vertical extent and give it a lane in the start-side margin.
  useLayoutEffect(() => {
    const p = pRef.current;
    if (!p) return;
    const measure = () => {
      const base = p.getBoundingClientRect().top;
      const spans: { top: number; bottom: number }[] = runs.map(() => ({ top: Infinity, bottom: -Infinity }));
      p.querySelectorAll<HTMLElement>('[data-runs]').forEach(el => {
        const ids = (el.dataset.runs || '').split(' ').filter(Boolean).map(Number);
        for (const rect of el.getClientRects()) {
          for (const k of ids) {
            const sp = spans[k];
            if (!sp) continue;
            sp.top = Math.min(sp.top, rect.top - base);
            sp.bottom = Math.max(sp.bottom, rect.bottom - base);
          }
        }
      });
      const valid = spans.map((sp, k) => ({ ...sp, k })).filter(sp => Number.isFinite(sp.top));
      const lanes = assignLanes(valid, MAX_LANES);
      const next: Bar[] = [];
      const over = new Map<number, number>();
      valid.forEach((sp, i) => {
        const top = Math.round(sp.top + 2), height = Math.max(6, Math.round(sp.bottom - sp.top - 4));
        if (lanes[i] >= 0) next.push({ run: sp.k, lane: lanes[i], top, height });
        else over.set(top, (over.get(top) ?? 0) + 1);
      });
      setBars(prev => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
      const nm = [...over].map(([top, n]) => ({ top, n }));
      setMore(prev => (JSON.stringify(prev) === JSON.stringify(nm) ? prev : nm));
    };
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(p);
    return () => ro?.disconnect();
  }, [runs, showTags]);

  const out: ReactNode[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (a === b) continue;
    const chunk = text.slice(a, b);
    const covering = hls
      .filter(h => h.start_offset <= a && h.end_offset >= b)
      .sort((x, y) => (x.end_offset - x.start_offset) - (y.end_offset - y.start_offset));
    const inDraft = drafts.some(d => d.start <= a && d.end >= b);
    const sent = sentences.find(s => s.start <= a && s.end >= b);

    // One caption per run, at the point where a code starts (not after every sentence).
    const starting = showTags ? runs.filter(r => r.start === a) : [];
    if (starting.length) {
      out.push(
        <span key={`c${a}`} data-skip dir="auto" aria-hidden="true"
          className={`hl-cap ${a === 0 ? 'hl-cap-block' : ''}`}>
          {starting.map(r => {
            const code = codeById.get(r.code_id);
            return (
              <Caption key={r.code_id} label={code?.label ?? '…'} color={colorVar(code?.color_idx).fg}
                tone={sentimentOf(hls.find(h => h.id === r.hlIds[0])?.sentiment)}
                onOpen={el => { if (r.hlIds[0] !== undefined) onHighlight(r.hlIds[0], el); }} />
            );
          })}
        </span>,
      );
    }

    if (covering.length) {
      const top = covering[0];
      const col = colorVar(codeById.get(top.code_id)?.color_idx);
      const active = covering.some(h => activeHlIds.has(h.id));
      const inRuns = runs.map((r, k) => (r.start <= a && r.end >= b ? k : -1)).filter(k => k >= 0);
      out.push(
        <span key={a} data-hl={top.id} data-runs={inRuns.join(' ')} title={covering.map(h => codeById.get(h.code_id)?.label).filter(Boolean).join(' · ')}
          className={`hl cursor-pointer ${active ? 'hl-active' : ''}`}
          style={{ backgroundColor: col.bg }}
          onClick={e => { if (window.getSelection()?.isCollapsed !== false) onHighlight(top.id, e.currentTarget); }}>
          {chunk}
        </span>,
      );
    } else if (inDraft) {
      out.push(<span key={a} className="hl-draft">{chunk}</span>);
    } else if (sent) {
      out.push(
        <span key={a} className="sent"
          onClick={e => { if (window.getSelection()?.isCollapsed !== false) onSentence(pIdx, sent.start, sent.end, e.currentTarget); }}>
          {chunk}
        </span>,
      );
    } else {
      out.push(chunk);
    }
  }
  return (
    <p ref={pRef} data-pidx={pIdx} dir="auto" className="prose-p">
      {bars.map(bar => {
        const code = codeById.get(runs[bar.run]?.code_id ?? -1);
        return (
          <span key={`b${bar.run}`} data-skip aria-hidden="true" className="hl-bar"
            style={{ top: bar.top, height: bar.height, insetInlineStart: bar.lane * 6, background: colorVar(code?.color_idx).fg }} />
        );
      })}
      {more.map(m => (
        <span key={`m${m.top}`} data-skip aria-hidden="true" className="hl-more" style={{ top: m.top }}>+{m.n.toLocaleString('fa-IR')}</span>
      ))}
      {out}
    </p>
  );
}

// Code name shown once where a run starts; a tap opens that passage's codes for editing.
function Caption({ label, color, onOpen, tone }: { label: string; color: string; onOpen: (el: HTMLElement) => void; tone?: ReturnType<typeof sentimentOf> }) {
  const open = (e: ReactMouseEvent<HTMLElement>) => { e.stopPropagation(); if (window.getSelection()?.isCollapsed !== false) onOpen(e.currentTarget); };
  return (
    <>
      <span dir="auto" className="hl-cap-item" style={{ color }} title={label} onClick={open}>
        {label}
      </span>
      {tone && <span className="tone-mark" style={{ color: tone.color }} title={`والانس: ${tone.fa}`} onClick={open}>{tone.glyph}</span>}
    </>
  );
}

export const Paragraph = memo(ParagraphImpl);
