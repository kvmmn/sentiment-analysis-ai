/** Display-only anonymization (Option C). Never mutates stored post_text or highlight quotes. */

export type AnonEntityKind = 'person' | 'org' | 'loc' | 'handle' | 'other';

export interface AnonEntity {
  id: number;
  entity_kind: AnonEntityKind | string;
  code: string;
  display_label?: string | null;
  linked_sample_authors?: string[] | null;
}

export interface AnonAlias {
  id: number;
  entity_id: number;
  surface: string;
  match_mode: 'exact' | 'ci' | 'regex' | string;
}

export interface AnonRule {
  surface: string;
  code: string;
  match_mode: 'exact' | 'ci';
  entity_id: number;
}

export interface TextTransform {
  text: string;
  /** Map an original-text offset → display-text offset. */
  toDisplay(orig: number): number;
  /** Map a display-text offset → original-text offset. */
  toOriginal(disp: number): number;
}

interface Hit {
  start: number;
  end: number;
  code: string;
}

function foldLatin(s: string): string {
  return s.toLowerCase();
}

function findHits(text: string, rules: AnonRule[]): Hit[] {
  const claimed: boolean[] = Array.from({ length: text.length }, () => false);
  const hits: Hit[] = [];
  // Longest surface first so "Jane Smith" wins over "Jane".
  const sorted = [...rules].sort((a, b) => b.surface.length - a.surface.length || a.surface.localeCompare(b.surface));

  for (const rule of sorted) {
    const surface = rule.surface;
    if (!surface) continue;
    if (rule.match_mode === 'ci') {
      const hay = foldLatin(text);
      const needle = foldLatin(surface);
      let from = 0;
      while (from <= hay.length - needle.length) {
        const idx = hay.indexOf(needle, from);
        if (idx < 0) break;
        const end = idx + surface.length;
        let overlap = false;
        for (let i = idx; i < end; i++) if (claimed[i]) { overlap = true; break; }
        if (!overlap) {
          for (let i = idx; i < end; i++) claimed[i] = true;
          hits.push({ start: idx, end, code: rule.code });
        }
        from = idx + 1;
      }
    } else {
      // exact (default); regex intentionally unsupported in v1 client transform
      let from = 0;
      while (from <= text.length - surface.length) {
        const idx = text.indexOf(surface, from);
        if (idx < 0) break;
        const end = idx + surface.length;
        let overlap = false;
        for (let i = idx; i < end; i++) if (claimed[i]) { overlap = true; break; }
        if (!overlap) {
          for (let i = idx; i < end; i++) claimed[i] = true;
          hits.push({ start: idx, end, code: rule.code });
        }
        from = idx + 1;
      }
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

/** Build replacement rules from the shared Neon entity/alias map. */
export function buildAnonRules(entities: AnonEntity[], aliases: AnonAlias[]): AnonRule[] {
  const codeById = new Map(entities.map(e => [e.id, e.code]));
  const rules: AnonRule[] = [];
  for (const a of aliases) {
    const code = codeById.get(a.entity_id);
    const surface = String(a.surface || '');
    if (!code || !surface) continue;
    const mode = a.match_mode === 'ci' ? 'ci' : 'exact';
    rules.push({ surface, code, match_mode: mode, entity_id: a.entity_id });
  }
  return rules;
}

/**
 * Replace surfaces with codes and build bidirectional offset maps.
 * Source text is never mutated in storage — this is display-only.
 */
export function transformText(original: string, rules: AnonRule[]): TextTransform {
  const src = String(original || '');
  if (!src || !rules.length) {
    const id = (n: number) => Math.max(0, Math.min(src.length, n));
    return { text: src, toDisplay: id, toOriginal: id };
  }

  const hits = findHits(src, rules);
  if (!hits.length) {
    const id = (n: number) => Math.max(0, Math.min(src.length, n));
    return { text: src, toDisplay: id, toOriginal: id };
  }

  let out = '';
  let cursor = 0;
  /** For each original index, the display index at that point (length = src.length + 1). */
  const origToDisp: number[] = Array.from({ length: src.length + 1 }, () => 0);
  const dispToOrig: number[] = [];

  const pushPlain = (from: number, to: number) => {
    for (let i = from; i < to; i++) {
      origToDisp[i] = out.length;
      dispToOrig[out.length] = i;
      out += src[i];
    }
  };

  for (const h of hits) {
    pushPlain(cursor, h.start);
    const dispStart = out.length;
    out += h.code;
    for (let i = h.start; i < h.end; i++) origToDisp[i] = dispStart;
    // Map every display char in the code back to the start of the original span
    // (selection mid-code snaps to the span start; end maps via toOriginal(end)).
    for (let d = 0; d < h.code.length; d++) dispToOrig[dispStart + d] = h.start;
    cursor = h.end;
  }
  pushPlain(cursor, src.length);
  origToDisp[src.length] = out.length;
  dispToOrig[out.length] = src.length;

  const clampOrig = (n: number) => Math.max(0, Math.min(src.length, Math.round(n)));
  const clampDisp = (n: number) => Math.max(0, Math.min(out.length, Math.round(n)));

  return {
    text: out,
    toDisplay(orig) {
      const o = clampOrig(orig);
      return origToDisp[o];
    },
    toOriginal(disp) {
      const d = clampDisp(disp);
      return dispToOrig[d] ?? src.length;
    },
  };
}

/** Resolve author code using linked samples, then alias surfaces; chrome fallback P?/ORG?. */
export function resolveAuthorCode(
  sampleId: string,
  entities: AnonEntity[],
  aliases: AnonAlias[],
  authorName?: string | null,
  authorType?: string | null,
): string | null {
  const linked = entities.find(e => Array.isArray(e.linked_sample_authors) && e.linked_sample_authors.includes(sampleId));
  if (linked?.code) return linked.code;
  const name = String(authorName || '').trim();
  if (!name) return null;
  const codeById = new Map(entities.map(e => [e.id, e]));
  for (const a of aliases) {
    const ent = codeById.get(a.entity_id);
    if (!ent) continue;
    if (a.match_mode === 'ci') {
      if (foldLatin(a.surface) === foldLatin(name)) return ent.code;
    } else if (a.surface === name) {
      return ent.code;
    }
  }
  const isOrg = String(authorType || '').toLowerCase() === 'company';
  return isOrg ? 'ORG?' : 'P?';
}

/** Transform a free-standing quote string for display (no offset map needed). */
export function transformQuote(quote: string, rules: AnonRule[]): string {
  return transformText(quote, rules).text;
}
