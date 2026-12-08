/**
 * Saintiment shared status-hub renderer.
 * Consumes docs/hub/status.json (canonical) so GitHub Pages and the Vercel /hub tab stay aligned.
 * UI chrome is Persian (RTL); numbers, identifiers, paths, and query filenames stay Latin/LTR.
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

  function linkBtn(href, label, primary, extraClass) {
    if (!href) return '';
    const cls = ['btn', primary ? 'primary' : '', extraClass || ''].filter(Boolean).join(' ');
    return `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}</a>`;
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
        ? 'این زبانهٔ Vercel همان محتوای هاب مشترک GitHub Pages را از docs/hub/status.json نشان می‌دهد.'
        : 'این هاب GitHub Pages یک منبع محتوا با زبانهٔ وضعیت Vercel دارد (docs/hub/status.json).';

    const stageCards = (data.stages || [])
      .map(
        (s) => `
      <a class="stage-card" href="${esc(s.path)}" target="_blank" rel="noopener">
        <div class="step">مرحله ${esc(s.step)}</div>
        <div class="label">${esc(s.label)}</div>
        <div class="count ltr">${esc(s.count_label || '')}</div>
        <div class="detail">${esc(s.detail || '')}</div>
      </a>`
      )
      .join('');

    const reviewerRows = (screening.by_reviewer || [])
      .map(
        (r) => `
      <tr>
        <td>${esc(r.label)} <span class="muted small ltr">(${esc(r.stored_name)})</span></td>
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
          .map((item) => {
            const isFile = /\.(json|md|ya?ml)$/i.test(item.label || '');
            return linkBtn(item.url, item.label, false, isFile ? 'ltr' : '');
          })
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
        ? linkBtn(data.surfaces?.github_pages?.url, 'باز کردن هاب GitHub Pages', false)
        : linkBtn(data.surfaces?.vercel_hub?.url, 'باز کردن زبانهٔ وضعیت Vercel', true);

    // Vercel /hub sits under the shared app shell, so skip the duplicate brand row there.
    const suppressBrand = !!(opts.suppressBrand || surface === 'vercel');
    const brandBlock = suppressBrand
      ? ''
      : `<a class="hub-brand ltr" href="${esc(surface === 'vercel' ? '/hub' : './')}">
    <i class="hub-dot" aria-hidden="true"></i>${esc(data.project || 'Saintiment')}
  </a>`;

    return `
<header class="hub-top${suppressBrand ? ' hub-top-shell' : ''}">
  ${brandBlock}
  <div class="hub-pills">
    <span class="pill accent">هاب وضعیت</span>
    <span class="pill">به‌روز ${esc(data.updated || 'TODO')}</span>
    <span class="pill">آمار تأییدشده ${esc(stats.verified_on || 'TODO')}</span>
  </div>
</header>

<section class="hub-hero">
  <h1>${esc(data.title || 'هاب وضعیت پروژه')}</h1>
  <p class="muted">${esc(data.summary || '')}</p>
</section>

<div class="note-box">${esc(surfaceNote)} ${esc(stats.note || '')}</div>

<div class="kpis" aria-label="شمارش‌های کلیدی">
  <div class="kpi accent"><b>${fmt(apify.master_posts)}</b><span>پست یکتا (Apify ۴۸ کوئری)</span></div>
  <div class="kpi accent"><b>${fmt(apify.queries)} / ${fmt(apify.queries)}</b><span>کوئری با نتیجه</span></div>
  <div class="kpi good"><b>${fmt(screening.keep)}</b><span>keep (غربالگری)</span></div>
  <div class="kpi"><b>${fmt(screening.reject)}</b><span>reject (غربالگری)</span></div>
  <div class="kpi accent"><b>${fmt(c50.posts)}</b><span>نمونهٔ کدگذاری مرحلهٔ ۳</span></div>
  <div class="kpi accent"><b>${fmt(c80.posts)}</b><span>نمونهٔ کدگذاری مرحلهٔ ۴</span></div>
</div>

<section class="hub-section">
  <h2>مراحل اپ تیم (Vercel)</h2>
  <p class="small muted">با رمز مشترک تیم وارد شوید. متن پست‌ها در Neon می‌ماند، نه در این هاب عمومی.</p>
  <div class="stage-grid">${stageCards}</div>
  <div class="btn-row" style="margin-block-start:4px">
    ${linkBtn(data.surfaces?.vercel_hub?.url || 'https://saintiment.vercel.app/hub', 'زبانهٔ وضعیت', surface !== 'vercel')}
    ${linkBtn('https://saintiment.vercel.app/', 'باز کردن غربالگری', false)}
    ${linkBtn(data.surfaces?.github_repo?.url, 'مخزن GitHub', false)}
    ${otherSurface}
  </div>
</section>

<section class="hub-section">
  <h2>شمارش‌های غربالگری</h2>
  <p class="small muted">${esc(screening.source || '')}. آخرین <span class="ltr">decided_at</span>: <span class="ltr">${esc(screening.latest_decided_at_utc || 'TODO')}</span>. پایگاه <span class="ltr">${esc(screening.database || '')}</span>.</p>
  <div class="scroll">
    <table>
      <thead>
        <tr><th>مرورگر</th><th>اختصاص‌یافته</th><th class="ltr">Keep</th><th class="ltr">Reject</th></tr>
      </thead>
      <tbody>
        <tr>
          <th>هر سه نفر</th>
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
  <h2>پیکرهٔ سه‌لایهٔ Apify</h2>
  <p class="small muted">${esc(apify.source || '')}. اجرا <span class="ltr">${esc(apify.run_id || 'TODO')}</span> (${esc(apify.run_date || 'TODO')}). پایگاه <span class="ltr">${esc(apify.database || '')}</span>.</p>
  <div class="scroll">
    <table>
      <thead>
        <tr><th class="ltr">Family</th><th>کوئری‌ها</th><th class="ltr">Raw hits</th><th>پست متمایز</th></tr>
      </thead>
      <tbody>
        ${familyRows}
        <tr>
          <th>همه</th>
          <td class="num">${fmt(apify.queries)}</td>
          <td class="num">${fmt(apify.sum_raw_hits || apify.raw_items)}</td>
          <td class="num">${fmt(apify.master_posts)}</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="small muted">پست‌های متمایز بین خانواده‌ها هم‌پوشانی دارند؛ بنابراین جمع شمارش‌های متمایز خانواده برابر ${fmt(apify.master_posts)} نیست. <span class="ltr">curation_decisions</span> محلی روی این پیکره: ${fmt(apify.curation_decisions)}.</p>
</section>

<section class="hub-section">
  <h2>آمار کدگذاری</h2>
  <div>
    <h3>مرحلهٔ ۳ — ۵۰ پست (<span class="ltr">${esc(c50.database || '')}</span>)</h3>
    <p class="small muted">${esc(c50.source || '')}. جمع: ${fmt(c50.themes)} تم، ${fmt(c50.codes)} کد، ${fmt(c50.highlights)} هایلایت، ${fmt(c50.coded_post_status_rows)} ردیف وضعیت کدگذاری.</p>
    <div class="scroll">
      <table>
        <thead><tr><th>کدگذار</th><th>تم‌ها</th><th>کدها</th><th>هایلایت</th><th>پست کدگذاری‌شده</th></tr></thead>
        <tbody>${coder50}</tbody>
      </table>
    </div>
  </div>
  <div>
    <h3>مرحلهٔ ۴ — ۸۰ پست (<span class="ltr">${esc(c80.database || '')}</span>)</h3>
    <p class="small muted">${esc(c80.source || '')}. ${esc(c80.note || '')}</p>
    <div class="scroll">
      <table>
        <thead><tr><th>کدگذار</th><th>تم‌ها</th><th>کدها</th><th>هایلایت</th><th>پست کدگذاری‌شده</th></tr></thead>
        <tbody>${coder80}</tbody>
      </table>
    </div>
  </div>
</section>

<section class="hub-section">
  <h2>دانلود کوئری و کلیدواژه</h2>
  <p class="small muted">${esc(data.downloads?.note || '')}</p>
  ${downloadGroups}
</section>

<section class="hub-section">
  <h2>نقشهٔ فایل و تاریخچه</h2>
  <ul class="link-list">${fileMap}</ul>
</section>

<section class="hub-section">
  <h2>موارد باز</h2>
  <ol class="open-list">${openItems}</ol>
</section>

<footer class="hub-footer">
  <span><b class="ltr">${esc(data.project || 'Saintiment')}</b> — هاب پژوهشی مشترک</span>
  <span class="ltr">Canonical: ${esc(data.sync?.canonical_path || 'docs/hub/status.json')}</span>
</footer>`;
  }

  async function mount(root, options) {
    const el = typeof root === 'string' ? document.querySelector(root) : root;
    if (!el) throw new Error('hub root not found');
    const opts = options || {};
    const statusUrl = opts.statusUrl || './hub/status.json';
    el.innerHTML = '<p class="muted">در حال بارگذاری هاب وضعیت…</p>';
    const res = await fetch(statusUrl, { cache: 'no-store' });
    if (!res.ok) throw new Error('بارگذاری status.json ناموفق بود (' + res.status + ')');
    const data = await res.json();
    el.innerHTML = render(data, opts);
    return data;
  }

  global.SaintimentHub = { render, mount };
})(typeof window !== 'undefined' ? window : globalThis);
