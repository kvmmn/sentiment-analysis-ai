/**
 * Saintiment shared status-hub renderer.
 * Consumes docs/hub/status.json (canonical) so GitHub Pages and the Vercel /hub tab stay aligned.
 */
(function (global) {
  'use strict';

  function esc(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function fmt(n) {
    if (n == null || n === '') return 'TODO';
    return Number(n).toLocaleString('en-US');
  }

  function linkBtn(href, label, primary) {
    if (!href) return '';
    return `<a class="btn${primary ? ' primary' : ''}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  }

  function render(data, options) {
    const opts = options || {};
    const surface = opts.surface || 'pages';
    const stats = data.stats || {};
    const screening = stats.screening || {};
    const apify = stats.apify_three_layer || {};
    const c50 = stats.coding_50 || {};
    const c80 = stats.coding_80 || {};

    const surfaceNote =
      surface === 'vercel'
        ? 'This Vercel tab renders the same shared hub content as GitHub Pages (`docs/hub/status.json`).'
        : 'This GitHub Pages hub shares one content source with the Vercel status tab (`docs/hub/status.json`).';

    const stageCards = (data.stages || [])
      .map(
        (s) => `
      <a class="stage-card" href="${esc(s.path)}" target="_blank" rel="noopener">
        <div class="step">Stage ${esc(s.step)}</div>
        <div class="label">${esc(s.label)}</div>
        <div class="count">${esc(s.count_label || '')}</div>
        <div class="detail">${esc(s.detail || '')}</div>
      </a>`
      )
      .join('');

    const reviewerRows = (screening.by_reviewer || [])
      .map(
        (r) => `
      <tr>
        <td>${esc(r.label)} <span class="muted small">(${esc(r.stored_name)})</span></td>
        <td class="num">${fmt(r.assigned)}</td>
        <td class="num">${fmt(r.keep)}</td>
        <td class="num">${fmt(r.reject)}</td>
      </tr>`
      )
      .join('');

    const familyRows = ['direct', 'cognition', 'process', 'technical_and_pedagogy']
      .map((fam) => {
        const queries =
          fam === 'direct' || fam === 'cognition' ? 16 : fam === 'process' ? 12 : 4;
        return `
      <tr>
        <td><span class="ltr">${esc(fam)}</span></td>
        <td class="num">${queries}</td>
        <td class="num">${fmt((apify.family_raw_hits || {})[fam])}</td>
        <td class="num">${fmt((apify.family_distinct_posts || {})[fam])}</td>
      </tr>`;
      })
      .join('');

    const coder50 = (c50.by_coder || [])
      .map(
        (c) => `
      <tr>
        <td>${esc(c.label)}</td>
        <td class="num">${fmt(c.themes)}</td>
        <td class="num">${fmt(c.codes)}</td>
        <td class="num">${fmt(c.highlights)}</td>
        <td class="num">${fmt(c.coded_posts)}</td>
      </tr>`
      )
      .join('');

    const coder80 = (c80.by_coder || {})
      ? (c80.by_coder || [])
          .map(
            (c) => `
      <tr>
        <td>${esc(c.label)}</td>
        <td class="num">${fmt(c.themes)}</td>
        <td class="num">${fmt(c.codes)}</td>
        <td class="num">${fmt(c.highlights)}</td>
        <td class="num">${fmt(c.coded_posts)}</td>
      </tr>`
          )
          .join('')
      : '';

    const downloadGroups = (data.downloads?.groups || [])
      .map((g) => {
        const buttons = (g.items || [])
          .map((item) => linkBtn(item.url, item.label, false))
          .join('');
        return `
        <div>
          <h3>${esc(g.title)}</h3>
          <div class="btn-row">${buttons}</div>
        </div>`;
      })
      .join('');

    const fileMap = (data.file_map || [])
      .map(
        (f) => `
      <li>
        <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.label)}</a>
        <div class="purpose">${esc(f.purpose || '')}</div>
      </li>`
      )
      .join('');

    const openItems = (data.open_items || []).map((item) => `<li>${esc(item)}</li>`).join('');

    const otherSurface =
      surface === 'vercel'
        ? linkBtn(data.surfaces?.github_pages?.url, 'Open GitHub Pages hub', false)
        : linkBtn(data.surfaces?.vercel_hub?.url, 'Open Vercel status tab', true);

    return `
<header class="hub-top">
  <a class="hub-brand ltr" href="${esc(surface === 'vercel' ? '/hub' : './')}">
    <i class="hub-dot" aria-hidden="true"></i>${esc(data.project || 'Saintiment')}
  </a>
  <div class="hub-pills">
    <span class="pill accent">Status hub</span>
    <span class="pill">Updated ${esc(data.updated || 'TODO')}</span>
    <span class="pill">Stats verified ${esc(stats.verified_on || 'TODO')}</span>
  </div>
</header>

<section class="hub-hero">
  <h1>${esc(data.title || 'Project status hub')}</h1>
  <p class="muted">${esc(data.summary || '')}</p>
</section>

<div class="note-box">${esc(surfaceNote)} ${esc(stats.note || '')}</div>

<div class="kpis" aria-label="Key counts">
  <div class="kpi accent"><b>${fmt(apify.master_posts)}</b><span>Unique posts (Apify 48-query)</span></div>
  <div class="kpi accent"><b>${fmt(apify.queries)} / ${fmt(apify.queries)}</b><span>Queries with hits</span></div>
  <div class="kpi good"><b>${fmt(screening.keep)}</b><span>Kept (screening)</span></div>
  <div class="kpi"><b>${fmt(screening.reject)}</b><span>Rejected (screening)</span></div>
  <div class="kpi accent"><b>${fmt(c50.posts)}</b><span>Stage 3 coding sample</span></div>
  <div class="kpi accent"><b>${fmt(c80.posts)}</b><span>Stage 4 coding sample</span></div>
</div>

<section class="hub-section">
  <h2>Team app stages (Vercel)</h2>
  <p class="small muted">Sign in with the shared team password. Post text stays in Neon, not in this public hub.</p>
  <div class="stage-grid">${stageCards}</div>
  <div class="btn-row" style="margin-top:4px">
    ${linkBtn(data.surfaces?.vercel_hub?.url || 'https://saintiment.vercel.app/hub', 'Status tab', surface !== 'vercel')}
    ${linkBtn('https://saintiment.vercel.app/', 'Open screening', false)}
    ${linkBtn(data.surfaces?.github_repo?.url, 'GitHub repository', false)}
    ${otherSurface}
  </div>
</section>

<section class="hub-section">
  <h2>Screening counts</h2>
  <p class="small muted">${esc(screening.source || '')}. Latest <span class="ltr">decided_at</span>: <span class="ltr">${esc(screening.latest_decided_at_utc || 'TODO')}</span>. Database <span class="ltr">${esc(screening.database || '')}</span>.</p>
  <div class="scroll">
    <table>
      <thead>
        <tr><th>Reviewer</th><th>Assigned</th><th>Keep</th><th>Reject</th></tr>
      </thead>
      <tbody>
        <tr>
          <th>All three</th>
          <td class="num">${fmt(screening.posts)}</td>
          <td class="num">${fmt(screening.keep)}</td>
          <td class="num">${fmt(screening.reject)}</td>
        </tr>
        ${reviewerRows}
      </tbody>
    </table>
  </div>
  <p class="small muted">${esc(screening.note || '')}</p>
</section>

<section class="hub-section">
  <h2>Apify three-layer corpus</h2>
  <p class="small muted">${esc(apify.source || '')}. Run <span class="ltr">${esc(apify.run_id || 'TODO')}</span> (${esc(apify.run_date || 'TODO')}). Database <span class="ltr">${esc(apify.database || '')}</span>.</p>
  <div class="scroll">
    <table>
      <thead>
        <tr><th>Family</th><th>Queries</th><th>Raw hits</th><th>Distinct posts</th></tr>
      </thead>
      <tbody>
        ${familyRows}
        <tr>
          <th>All</th>
          <td class="num">${fmt(apify.queries)}</td>
          <td class="num">${fmt(apify.sum_raw_hits || apify.raw_items)}</td>
          <td class="num">${fmt(apify.master_posts)}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="small muted">Distinct posts overlap across families, so family distinct counts do not sum to ${fmt(apify.master_posts)}. Local <span class="ltr">curation_decisions</span> on this corpus: ${fmt(apify.curation_decisions)}.</p>
</section>

<section class="hub-section">
  <h2>Coding stats</h2>
  <div>
    <h3>Stage 3 — 50 posts (<span class="ltr">${esc(c50.database || '')}</span>)</h3>
    <p class="small muted">${esc(c50.source || '')}. Totals: ${fmt(c50.themes)} themes, ${fmt(c50.codes)} codes, ${fmt(c50.highlights)} highlights, ${fmt(c50.coded_post_status_rows)} coded-status rows.</p>
    <div class="scroll">
      <table>
        <thead><tr><th>Coder</th><th>Themes</th><th>Codes</th><th>Highlights</th><th>Coded posts</th></tr></thead>
        <tbody>${coder50}</tbody>
      </table>
    </div>
  </div>
  <div>
    <h3>Stage 4 — 80 posts (<span class="ltr">${esc(c80.database || '')}</span>)</h3>
    <p class="small muted">${esc(c80.source || '')}. ${esc(c80.note || '')}</p>
    <div class="scroll">
      <table>
        <thead><tr><th>Coder</th><th>Themes</th><th>Codes</th><th>Highlights</th><th>Coded posts</th></tr></thead>
        <tbody>${coder80}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="hub-section">
  <h2>Query and keyword downloads</h2>
  <p class="small muted">${esc(data.downloads?.note || '')}</p>
  ${downloadGroups}
</section>

<section class="hub-section">
  <h2>File map and history</h2>
  <ul class="link-list">${fileMap}</ul>
</section>

<section class="hub-section">
  <h2>Open items</h2>
  <ol class="open-list">${openItems}</ol>
</section>

<footer class="hub-footer">
  <span><b>${esc(data.project || 'Saintiment')}</b> — shared research hub</span>
  <span class="ltr">Canonical: ${esc(data.sync?.canonical_path || 'docs/hub/status.json')}</span>
</footer>`;
  }

  async function mount(root, options) {
    const el = typeof root === 'string' ? document.querySelector(root) : root;
    if (!el) throw new Error('hub root not found');
    const opts = options || {};
    const statusUrl = opts.statusUrl || './hub/status.json';
    el.innerHTML = '<p class="muted">Loading status hub…</p>';
    const res = await fetch(statusUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to load status.json (' + res.status + ')');
    const data = await res.json();
    el.innerHTML = render(data, opts);
    return data;
  }

  global.SaintimentHub = { render, mount };
})(typeof window !== 'undefined' ? window : globalThis);
