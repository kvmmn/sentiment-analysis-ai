import { useEffect, useMemo, useRef, useState } from 'react';
import type { Code, Sentiment, Theme } from '@/lib/types';
import { SENTIMENTS } from '@/lib/sentiment';
import { colorVar, fa } from '@/lib/text';
import type { CodeRef } from '@/lib/useStudio';
import type { DraftSpan } from '@/lib/segments';

interface Props {
  codes: Code[]; // "recently used" order
  themes?: Theme[];
  counts: Map<number, number>;
  applied: Set<number>; // codes already on this exact passage / group
  onToggle: (ref: CodeRef, on: boolean) => void;
  onClose: () => void;
  focusToken?: unknown; // changes when the same passage is clicked again
  dropUp?: boolean; // suggestions open upward when the bar sits above the passage
  /** Mobile bottom sheet: sticky actions + no autofocus (avoids Safari keyboard covering «افزودن قطعه»). */
  sheet?: boolean;
  spans?: DraftSpan[];
  collecting?: boolean;
  canAddSpan?: boolean;
  onStartCollect?: () => void;
  onRemoveSpan?: (idx: number) => void;
  /** Display-only quote rewrite (e.g. anonymization mode). Persisted quotes stay original. */
  formatQuote?: (quote: string) => string;
  /** Triangle (consensus) only: every other coder's code labels, so any of them can be picked in one tap. */
  team?: { label: string; who: string }[];
  /** Valence («والانس») belongs to each code application: value of one applied code on this passage, and its setter. */
  toneOf?: (codeId: number) => Sentiment | null;
  onCodeTone?: (codeId: number, s: Sentiment | null) => void;
}

const norm = (l: string) => l.trim().toLowerCase().replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/\s+/g, ' ');
type Row = { kind: 'code'; code: Code } | { kind: 'team'; label: string; who: string } | { kind: 'new'; label: string };

const RECENT = 6;

// Compact tag bar: tags already on the passage (pinned), recent tags one tap away, and one input.
// Suggestions appear only while typing, so the text around the passage stays visible.
export function CodePicker({
  codes, themes, counts, applied, onToggle, onClose, focusToken, dropUp, sheet = false,
  spans = [], collecting = false, canAddSpan = false, onStartCollect, onRemoveSpan,
  formatQuote = (q: string) => q,
  team, toneOf, onCodeTone,
}: Props) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  // Desktop: focus the input. Sheet: leave focus alone so Safari chrome/keyboard do not hide «افزودن قطعه».
  useEffect(() => {
    if (sheet) return;
    input.current?.focus({ preventScroll: true });
  }, [focusToken, sheet]);

  // Recent row is fixed at open time so chips do not jump while toggling.
  const recentIds = useRef(codes.filter(c => !applied.has(c.id)).slice(0, RECENT).map(c => c.id));
  const byId = useMemo(() => new Map(codes.map(c => [c.id, c])), [codes]);
  const themeById = useMemo(() => new Map((themes || []).map(t => [t.id, t.name])), [themes]);
  const pinned = codes.filter(c => applied.has(c.id));
  const recent = recentIds.current.map(id => byId.get(id)).filter((c): c is Code => Boolean(c) && !applied.has(c!.id));

  const query = q.trim().toLowerCase();
  const matches = useMemo(() => {
    if (!query) return [];
    const list = codes.filter(c => {
      if (c.label.toLowerCase().includes(query)) return true;
      const tName = c.theme_id != null ? (themeById.get(c.theme_id) || '') : '';
      return tName.toLowerCase().includes(query);
    });
    return list.sort((a, b) =>
      Number(a.label.toLowerCase() !== query) - Number(b.label.toLowerCase() !== query) ||
      Number(!a.label.toLowerCase().startsWith(query)) - Number(!b.label.toLowerCase().startsWith(query))).slice(0, 6);
  }, [codes, query, themeById]);
  const exact = matches.find(c => c.label.toLowerCase() === query);
  // Triangle: one browsable list of all codes (own + every coder's), filtered by the input.
  const teamRows = useMemo((): Row[] | null => {
    if (!team) return null;
    const nq = norm(query);
    const own = new Set(codes.map(c => norm(c.label)));
    const list: Row[] = [
      ...codes.filter(c => !applied.has(c.id)).map(code => ({ kind: 'code' as const, code })),
      ...team.filter(t => !own.has(norm(t.label))).map(t => ({ kind: 'team' as const, label: t.label, who: t.who })),
    ];
    const lab = (r: Row) => norm(r.kind === 'code' ? r.code.label : r.label);
    const hit = nq ? list.filter(r => lab(r).includes(nq)) : list;
    hit.sort((a, b) => Number(lab(a) !== nq) - Number(lab(b) !== nq) || Number(!lab(a).startsWith(nq)) - Number(!lab(b).startsWith(nq)) || lab(a).localeCompare(lab(b)));
    const exists = nq && (list.some(r => lab(r) === nq) || codes.some(c => applied.has(c.id) && norm(c.label) === nq));
    return [...hit, ...(nq && !exists ? [{ kind: 'new' as const, label: q.trim() }] : [])];
  }, [team, codes, applied, query, q]);
  const rows: Row[] = teamRows ?? [
    ...matches.map(code => ({ kind: 'code' as const, code })),
    ...(query && !exact ? [{ kind: 'new' as const, label: q.trim() }] : []),
  ];
  useEffect(() => { setActive(0); }, [query]);

  const pickRow = (i: number) => {
    const r = rows[i];
    if (!r) return;
    if (r.kind === 'code') onToggle({ id: r.code.id }, !applied.has(r.code.id));
    else onToggle({ label: r.label }, true);
    setQ('');
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(a => Math.min(rows.length - 1, a + 1)); return; }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActive(a => Math.max(0, a - 1)); return; }
    if (e.key === 'Enter') { e.preventDefault(); if (q) pickRow(active); else onClose(); return; }
    if (!q && e.key === 'Backspace' && pinned.length) { e.preventDefault(); onToggle({ id: pinned[pinned.length - 1].id }, false); return; }
    if (!q && /^[1-6]$/.test(e.key) && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const c = recent[Number(e.key) - 1];
      if (c) { e.preventDefault(); onToggle({ id: c.id }, true); }
    }
  };

  const chip = (c: Code, on: boolean, n?: number) => {
    const col = colorVar(c.color_idx);
    return (
      <button key={c.id} type="button" onClick={() => onToggle({ id: c.id }, !on)}
        title={on ? `برداشتن ${c.label}` : `افزودن ${c.label}`} aria-pressed={on}
        dir="ltr" className={`tag-chip ${on ? 'tag-chip-on' : ''}`}
        style={on ? { background: col.bg, color: col.fg, borderColor: 'transparent' } : { borderColor: 'var(--line)' }}>
        {!on && <i className="h-1.5 w-1.5 rounded-full" style={{ background: col.fg }} />}
        <span className="min-w-0 whitespace-normal break-words py-0.5 leading-snug">{c.label}</span>
        {on ? <span aria-hidden="true" className="opacity-60">×</span> : n ? <kbd className="kbd-mini">{fa(n)}</kbd> : null}
      </button>
    );
  };

  const multi = spans.length > 1;
  const place = collecting
    ? 'قطعهٔ بعدی را در متن انتخاب کنید…'
    : multi
      ? 'کد مشترک برای این قطعه‌ها…'
      : (pinned.length ? 'کد دیگر…' : 'نام کد…');

  const showGroup = multi || collecting || canAddSpan;

  return (
    <div className={`code-picker ${sheet ? 'code-picker-sheet' : ''}`} onMouseDown={e => e.stopPropagation()}>
      {sheet && <div className="code-sheet-handle" aria-hidden="true" />}

      {showGroup && (
        <div className="code-picker-head" aria-label="قطعه‌های گروه">
          <div className="flex items-center justify-between gap-2 text-[12px] text-[var(--muted)]">
            <span className="min-w-0 truncate">{multi ? `${fa(spans.length)} قطعهٔ پراکنده` : 'کدگذاری چندقطعه'}</span>
            {collecting
              ? <span className="flex-none text-[var(--accent)]">در حال افزودن…</span>
              : canAddSpan && onStartCollect
                ? (
                  <button type="button" className="code-add-span" onClick={onStartCollect}>
                    افزودن قطعه
                  </button>
                )
                : null}
          </div>
          {spans.length > 0 && (
            <ul className="mt-1 grid grid-cols-[minmax(0,1fr)] gap-0.5">
              {spans.map((s, i) => (
                <li key={`${s.pIdx}-${s.start}-${s.end}`} className="flex items-start gap-1 text-[11.5px]">
                  <span className="mt-0.5 font-mono text-[10px] text-[var(--faint)]">¶{fa(s.pIdx + 1)}</span>
                  <span className="ltr line-clamp-2 min-w-0 flex-1 break-words text-[var(--ink)]" dir="auto">“{formatQuote(s.quote)}”</span>
                  {onRemoveSpan && spans.length > 1 && (
                    <button type="button" className="px-1 text-[var(--faint)] hover:text-[var(--danger)]" aria-label="حذف این قطعه از گروه"
                      onClick={() => onRemoveSpan(i)}>×</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="code-picker-body">
        {pinned.length > 0 && (
          <div className="flex flex-col items-stretch gap-1" aria-label="کدهای این عبارت و والانس هر کد">
            {pinned.map(c => (
              <div key={c.id} className="code-val-row">
                {chip(c, true)}
                {onCodeTone && toneOf && !collecting && (
                  <ToneMini value={toneOf(c.id)} onChange={s => onCodeTone(c.id, s)} label={c.label} />
                )}
              </div>
            ))}
          </div>
        )}
        {!q && !collecting && recent.length > 0 && (
          <div className="flex flex-wrap items-center gap-1" aria-label="کدهای اخیر">
            {recent.map((c, i) => chip(c, false, i + 1))}
          </div>
        )}
        {teamRows && !collecting && (
          <div className="code-all" role="listbox" id="code-options" aria-label="همهٔ کدها">
            <div className="code-all-h">{q ? 'نتیجه' : 'همهٔ کدها'} <span>{fa(teamRows.filter(r => r.kind !== 'new').length)}</span></div>
            {teamRows.map((r, i) => (
              <button key={r.kind === 'code' ? `c${r.code.id}` : `${r.kind}:${r.label}`} id={`opt-${i}`} role="option" type="button"
                aria-selected={i === active} onMouseEnter={() => setActive(i)} onClick={() => pickRow(i)}
                className={`code-all-row ${i === active && q ? 'is-active' : ''}`}>
                {r.kind === 'new' ? (
                  <><span className="text-[var(--accent)]">+ کد تازه</span><b className="ltr font-mono" dir="auto">{r.label}</b></>
                ) : r.kind === 'code' ? (
                  <><i className="h-2 w-2 flex-none rounded-full" style={{ background: colorVar(r.code.color_idx).fg }} />
                    <span className="min-w-0 flex-1 break-words font-mono" dir="auto">{r.code.label}</span>
                    <span className="code-all-who">{[team?.find(t => norm(t.label) === norm(r.code.label))?.who, 'مثلث'].filter(Boolean).join('، ')}</span></>
                ) : (
                  <><i className="h-2 w-2 flex-none rounded-full border border-[var(--faint)]" />
                    <span className="min-w-0 flex-1 break-words font-mono" dir="auto">{r.label}</span>
                    <span className="code-all-who">{r.who}</span></>
                )}
              </button>
            ))}
          </div>
        )}
        {collecting && (
          <div className="flex items-center justify-between gap-2 px-0.5">
            <p className="text-[12px] text-[var(--muted)]">یک جمله بزنید یا بخشی را در پاراگراف دیگری انتخاب کنید.</p>
            <button type="button" className="btn-ghost !px-2 !py-1 text-[12px]" onClick={onClose}>انصراف</button>
          </div>
        )}
      </div>

      {!collecting && (
        <div className="code-picker-foot relative">
          <input
            ref={input} value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKey}
            dir="auto" maxLength={120}
            placeholder={place}
            aria-label="نام کد" role="combobox" aria-expanded={rows.length > 0} aria-controls="code-options"
            aria-activedescendant={rows.length ? `opt-${active}` : undefined}
            className="h-9 w-full rounded-[4px] border border-[var(--line)] bg-[var(--paper)] pe-7 ps-2.5 text-[13px] outline-none focus:border-[var(--accent)]"
          />
          <button type="button" onClick={onClose} aria-label="بستن" title="بستن (Esc)" className="absolute inset-y-0 end-1 grid w-6 place-items-center text-[14px] text-[var(--faint)] hover:text-[var(--ink)]">×</button>
          {!teamRows && rows.length > 0 && (
            <div id="code-options" role="listbox" className={`pop absolute inset-x-0 z-10 p-1 ${dropUp ? 'bottom-[calc(100%+4px)]' : 'top-[calc(100%+4px)]'}`}>
              {rows.map((r, i) => (
                <button key={r.kind === 'code' ? r.code.id : r.label} id={`opt-${i}`} role="option" type="button"
                  aria-selected={r.kind === 'code' && applied.has(r.code.id)}
                  onMouseEnter={() => setActive(i)} onClick={() => pickRow(i)}
                  className={`flex w-full items-center gap-2 rounded-[3px] px-2 py-1 text-start text-[12.5px] ${i === active ? 'bg-[var(--sunk)]' : ''}`}>
                  {r.kind !== 'code' ? (
                    <><span className="text-[var(--muted)]">+ کد تازه</span><b className="ltr font-mono">{r.label}</b></>
                  ) : (
                    <>
                      <i className="h-2 w-2 flex-none rounded-full" style={{ background: colorVar(r.code.color_idx).fg }} />
                      <span className="ltr min-w-0 flex-1 break-words font-mono" dir="ltr">{r.code.label}</span>
                      {r.code.theme_id != null && themeById.get(r.code.theme_id) && (
                        <span className="max-w-[80px] truncate rounded-[3px] bg-[var(--paper)] px-1.5 text-[10px] text-[var(--muted)]">{themeById.get(r.code.theme_id)}</span>
                      )}
                      {applied.has(r.code.id) ? <span className="text-[11px] text-[var(--ok)]">✓</span> : <span className="text-[11px] text-[var(--faint)]">{fa(counts.get(r.code.id))}</span>}
                    </>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Four-way valence («والانس») for one code on this passage. Tapping the current value clears it. */
export function ToneMini({ value, onChange, label }: { value: Sentiment | null; onChange: (s: Sentiment | null) => void; label: string }) {
  return (
    <div className="tone-mini" role="radiogroup" aria-label={`والانس «${label}»`}>
      {SENTIMENTS.map(s => (
        <button key={s.key} type="button" role="radio" aria-checked={value === s.key}
          title={`والانس: ${s.fa}`} aria-label={s.fa}
          className={`tone-mini-opt ${value === s.key ? 'is-on' : ''}`} style={{ ['--tone' as string]: s.color }}
          onClick={() => onChange(value === s.key ? null : s.key)}>
          {s.glyph}
        </button>
      ))}
      {!value && <span className="tone-mini-unset">والانس؟</span>}
    </div>
  );
}
