import type { Sentiment } from './types';

/** Valence («والانس»), the author's stance toward the coded idea. Order = the order of the picker buttons. Mirrors SENTIMENTS in web/coding/server.js. */
export const SENTIMENTS: { key: Sentiment; fa: string; glyph: string; color: string }[] = [
  { key: 'positive', fa: 'مثبت', glyph: '+', color: '#0f766e' },
  { key: 'negative', fa: 'منفی', glyph: '−', color: '#be2e2e' },
  { key: 'neutral', fa: 'خنثی', glyph: '0', color: '#5f6672' },
  { key: 'mixed', fa: 'دوسویه', glyph: '±', color: '#b45309' },
];

export const sentimentOf = (k: Sentiment | null | undefined) => SENTIMENTS.find(s => s.key === k) || null;

export function normSentiment(v: unknown): Sentiment | null {
  const s = String(v ?? '').trim().toLowerCase();
  return (SENTIMENTS.some(x => x.key === s) ? s : null) as Sentiment | null;
}

/** One tone shared by all rows, or null when unset or when the rows disagree. */
export function commonSentiment(rows: { sentiment?: Sentiment | null }[]): Sentiment | null {
  if (!rows.length) return null;
  const first = rows[0].sentiment ?? null;
  return rows.every(r => (r.sentiment ?? null) === first) ? first : null;
}
