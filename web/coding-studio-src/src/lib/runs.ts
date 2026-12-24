// Display-only grouping for the margin view in the Studio reader.
// Stored highlights are never changed: a "run" is a run of highlights with the same code
// that sit next to each other (only whitespace or punctuation between them), so a code
// applied line by line gets one margin bar and one caption instead of one label per line.

export interface RunInput {
  id: number;
  code_id: number;
  start_offset: number;
  end_offset: number;
  /** Valence of this code application; neighbours only join into one run when it matches. */
  sentiment?: string | null;
}

export interface Run {
  code_id: number;
  start: number;
  end: number;
  hlIds: number[];
  sentiment: string | null;
}

// Whitespace and punctuation (Latin + Persian) that may separate two parts of one run.
const GAP = /^[\s.,;:!?…\-–—"'«»()[\]{}،؛؟٪\u200c\u200f\u200e]*$/;

export function buildRuns(text: string, hls: RunInput[]): Run[] {
  const byCode = new Map<number, RunInput[]>();
  for (const h of hls) {
    const list = byCode.get(h.code_id) ?? [];
    list.push(h);
    byCode.set(h.code_id, list);
  }
  const runs: Run[] = [];
  for (const [code_id, list] of byCode) {
    list.sort((a, b) => a.start_offset - b.start_offset || a.end_offset - b.end_offset);
    // A run is one code with one valence: pieces with another valence start a run of their own.
    let cur: Run | null = null;
    for (const h of list) {
      const s = Math.max(0, h.start_offset);
      const e = Math.min(text.length, h.end_offset);
      const val = h.sentiment ?? null;
      if (cur && cur.sentiment === val && (s <= cur.end || GAP.test(text.slice(cur.end, s)))) {
        cur.end = Math.max(cur.end, e);
        cur.hlIds.push(h.id);
      } else {
        cur = { code_id, start: s, end: e, hlIds: [h.id], sentiment: val };
        runs.push(cur);
      }
    }
  }
  return runs.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start) || a.code_id - b.code_id);
}

export interface Span { top: number; bottom: number }

/**
 * Greedy lane assignment on vertical extents (pixels or lines). Items that overlap vertically get
 * different lanes. Items that would need a lane past `maxLanes` get lane -1 (shown as "+n").
 * `gap` keeps a little air between two bars stacked in the same lane.
 */
export function assignLanes(items: Span[], maxLanes = 3, gap = 2): number[] {
  const order = items.map((_, i) => i).sort((a, b) => items[a].top - items[b].top || items[b].bottom - items[a].bottom);
  const laneEnd: number[] = [];
  const lanes = new Array<number>(items.length).fill(-1);
  for (const i of order) {
    const it = items[i];
    let lane = laneEnd.findIndex(end => end + gap <= it.top);
    if (lane === -1 && laneEnd.length < maxLanes) lane = laneEnd.length;
    if (lane === -1) continue;
    laneEnd[lane] = it.bottom;
    lanes[i] = lane;
  }
  return lanes;
}
