// Shared helpers for Coding Studio anonymization seed (Option C).
// Assigns stable Latin codes from distinct author_name values within one coding DB.
// Does not rewrite post_text.

/**
 * @typedef {{ sample_id: string, author_name?: string | null, author_type?: string | null }} AuthorRow
 * @typedef {{ entity_kind: 'person' | 'org', code: string, linked_sample_authors: string[], surface: string }} SeedEntity
 */

/**
 * Group posts by trimmed author_name (order by first sample_id).
 * company pages → ORG#; everyone else with a name → P#.
 * Empty / whitespace-only names are skipped (chrome falls back without a linked code).
 * @param {AuthorRow[]} posts
 * @returns {SeedEntity[]}
 */
export function planAuthorSeeds(posts) {
  /** @type {Map<string, { kind: 'person' | 'org', samples: string[], surface: string }>} */
  const byName = new Map();
  const ordered = [...posts].sort((a, b) => String(a.sample_id).localeCompare(String(b.sample_id)));
  for (const p of ordered) {
    const surface = String(p.author_name || '').trim();
    if (!surface) continue;
    const key = surface.toLowerCase();
    const isOrg = String(p.author_type || '').toLowerCase() === 'company';
    const existing = byName.get(key);
    if (existing) {
      if (!existing.samples.includes(p.sample_id)) existing.samples.push(p.sample_id);
      // Prefer org if any post for this name is a company page.
      if (isOrg) existing.kind = 'org';
      continue;
    }
    byName.set(key, { kind: isOrg ? 'org' : 'person', samples: [p.sample_id], surface });
  }

  let pN = 0;
  let orgN = 0;
  /** @type {SeedEntity[]} */
  const out = [];
  for (const g of byName.values()) {
    if (g.kind === 'org') {
      orgN += 1;
      out.push({ entity_kind: 'org', code: `ORG${orgN}`, linked_sample_authors: g.samples, surface: g.surface });
    } else {
      pN += 1;
      out.push({ entity_kind: 'person', code: `P${pN}`, linked_sample_authors: g.samples, surface: g.surface });
    }
  }
  return out;
}
