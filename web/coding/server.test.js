import assert from 'node:assert/strict';
import http from 'node:http';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

process.env.SESSION_SECRET ??= 'test-session-secret-32chars-long';
process.env.TEAM_PASSWORD ??= 'test-team-password';
delete process.env.DATABASE_URL;
delete process.env.CODING_DATABASE_URL;
delete process.env.CODING_80_DATABASE_URL;
delete process.env.VERCEL;

const { default: app } = await import('./server.js');
const indexHtml = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8');
const compareHtml = readFileSync(new URL('./public/compare.html', import.meta.url), 'utf8');
const codesHtml = readFileSync(new URL('./public/codes.html', import.meta.url), 'utf8');
const spaceHtml = readFileSync(new URL('./public/space.html', import.meta.url), 'utf8');
const codebookHtml = readFileSync(new URL('./public/codebook.html', import.meta.url), 'utf8');

function listen() {
  const server = http.createServer(app);
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

async function withServer(fn) {
  const server = await listen();
  try {
    const { port } = server.address();
    return await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

async function loginCookie(base, apiBase = '/api/coding') {
  const login = await fetch(`${base}${apiBase}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: process.env.TEAM_PASSWORD }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.getSetCookie?.()[0] || login.headers.get('set-cookie');
  assert.match(cookie, /swipe_session=/);
  return cookie.split(';')[0];
}

test('both /api/coding and /api/coding-80 require session cookie and share auth', async () => {
  await withServer(async base => {
    for (const p of ['/api/coding/me', '/api/coding/coders', '/api/coding-80/me', '/api/coding-80/coders']) {
      const res = await fetch(base + p);
      assert.equal(res.status, 401, p);
      assert.deepEqual(await res.json(), { error: 'unauthorized' });
    }
    const cookie = await loginCookie(base, '/api/coding-80');
    for (const p of ['/api/coding/me', '/api/coding-80/me']) {
      const res = await fetch(base + p, { headers: { cookie } });
      assert.equal(res.status, 200, p);
      assert.deepEqual(await res.json(), { ok: true });
    }
  });
});

test('/api/coding/sync-codebook is 404 while /api/coding-80/sync-codebook validates coder_id', async () => {
  await withServer(async base => {
    const cookie = await loginCookie(base, '/api/coding');
    const r50 = await fetch(`${base}/api/coding/sync-codebook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ coder_id: 2 }),
    });
    assert.equal(r50.status, 404);

    const r80Bad = await fetch(`${base}/api/coding-80/sync-codebook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ coder_id: 99 }),
    });
    assert.equal(r80Bad.status, 400);
    assert.deepEqual(await r80Bad.json(), { error: 'bad_coder' });
  });
});

test('coder 4 (Triangle consensus) is accepted only on /api/coding-80 and never syncs a Stage-3 codebook', async () => {
  await withServer(async base => {
    const cookie = await loginCookie(base, '/api/coding-80');
    const r50 = await fetch(`${base}/api/coding/workspace?coder=4`, { headers: { cookie } });
    assert.equal(r50.status, 400);
    assert.deepEqual(await r50.json(), { error: 'bad_coder' });

    // Passes coder validation; with no database configured in tests it then fails as a server error, not 400.
    const r80 = await fetch(`${base}/api/coding-80/workspace?coder=4`, { headers: { cookie } });
    assert.notEqual(r80.status, 400);
    const r80Five = await fetch(`${base}/api/coding-80/workspace?coder=5`, { headers: { cookie } });
    assert.equal(r80Five.status, 400);

    const sync = await fetch(`${base}/api/coding-80/sync-codebook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ coder_id: 4 }),
    });
    assert.equal(sync.status, 400);
    assert.deepEqual(await sync.json(), { error: 'bad_coder' });
  });
});

test('all Stage 3 (/code) and Stage 4 (/code-80) HTML routes return 200 with no-store', async () => {
  await withServer(async base => {
    for (const p of ['/code/', '/code/compare', '/code/codes', '/code/space', '/code-80/', '/code-80/compare', '/code-80/codes', '/code-80/space']) {
      const res = await fetch(base + p, { redirect: 'manual' });
      assert.equal(res.status, 200, p);
      assert.match(res.headers.get('cache-control') || '', /no-store/);
    }
    for (const p of ['/code/compare.html', '/code-80/compare.html', '/code/space.html', '/code-80/space.html']) {
      const res = await fetch(base + p, { redirect: 'manual' });
      assert.equal(res.status, 301, p);
    }
    const fontCss = await fetch(`${base}/code/fonts/fonts.css`);
    assert.equal(fontCss.status, 200);
    for (const b of ['/code', '/code-80']) assert.equal((await fetch(`${base}${b}/coder-style.js`)).status, 200, b);
  });
});

test('HTML assets include shared app-shell, chic light palette, stage-80 awareness, self-hosted fonts, and zero letter-joining links', () => {
  const shellJs = readFileSync(new URL('./public/app-shell/app-shell.js', import.meta.url), 'utf8');
  assert.match(indexHtml, /\/code-80/);
  assert.match(indexHtml, /global-header/);
  assert.match(indexHtml, /tools-subnav|ToolsSubnav/);
  assert.match(indexHtml, /#f7f6f2/);
  assert.match(indexHtml, /#0f766e/);
  assert.match(indexHtml, /fonts\.css\?v=2/);
  for (const html of [compareHtml, codesHtml]) {
    assert.match(html, /app-shell\/app-shell\.css/);
    assert.match(html, /app-shell\/app-shell\.js/);
    assert.match(html, /id="app-shell-root"/);
    assert.match(html, /SaintimentShell\.mount/);
    assert.match(html, /#f7f6f2/);
    assert.match(html, /#0f766e/);
    assert.match(html, /\/api\/coding-80/);
    assert.match(html, /fonts\.css\?v=2/);
    assert.doesNotMatch(html, /<\/a><a /);
    assert.doesNotMatch(html, /<header class="global-header">/);
    // Coders are told apart by shape and line pattern, not by colour.
    assert.match(html, /\/code\/coder-style\.js/);
    assert.doesNotMatch(html, /#2563c9|#c2410c|#15803d|#7c3aed/);
  }
  // Compare page: no inline code labels in the text; codes live in the per-sentence ledger.
  assert.doesNotMatch(compareHtml, /class="lbl|id="lblBtn"/);
  assert.match(compareHtml, /class="ledger"/);
  assert.match(shellJs, /class="global-header"/);
  assert.match(shellJs, /class="stage-nav"/);
  assert.match(shellJs, /href: '\/hub'/);
  assert.match(shellJs, /href: '\/code\/'/);
  assert.match(shellJs, /href: '\/code-80\/'/);
  assert.match(shellJs, /\.join\(' '\)/);
  // Studio shell is a Parcel-inlined React bundle, so the hub link is a JS string.
  assert.match(indexHtml, /href:"\/hub"/);
});

test('coding studio bundle exposes multi-segment UX (add span / shared group)', () => {
  assert.match(indexHtml, /افزودن قطعه/);
  assert.match(indexHtml, /segment_group_id|segmentGroupId|چندقطعه/);
  assert.match(indexHtml, /قطعهٔ پراکنده|قطعه‌های گروه|کد مشترک/);
});

test('coding studio picker sheet and compact stage labels stay usable on narrow viewports', () => {
  assert.match(indexHtml, /code-sheet/);
  assert.match(indexHtml, /code-add-span/);
  assert.match(indexHtml, /visualViewport/);
  assert.match(indexHtml, /stage-label-short/);
  assert.match(indexHtml, /کد ۵۰/);
  assert.match(indexHtml, /کد ۸۰/);
  assert.match(indexHtml, /safe-area-inset-bottom/);
  assert.match(indexHtml, /createPortal|document\.body/);
});

test('coding studio anonymization mode toggle and shared map hooks are present', () => {
  assert.match(indexHtml, /نمای ناشناس/);
  assert.match(indexHtml, /saintiment_coding_anon/);
  assert.match(indexHtml, /anon_entities|anonEntities/);
  const serverSrc = readFileSync(new URL('./server.js', import.meta.url), 'utf8');
  assert.match(serverSrc, /coding_anon_entities/);
  assert.match(serverSrc, /coding_anon_aliases/);
  assert.match(serverSrc, /planAuthorSeeds/);
  assert.match(serverSrc, /anon_entities: anonEntities/);
});

test('experimental stage 5 code space page and hatched shell tab are wired cleanly', () => {
  const shellJs = readFileSync(new URL('./public/app-shell/app-shell.js', import.meta.url), 'utf8');
  const shellCss = readFileSync(new URL('./public/app-shell/app-shell.css', import.meta.url), 'utf8');
  assert.match(shellJs, /key: 'space'/);
  assert.match(shellJs, /href: '\/code-80\/space'/);
  assert.match(shellJs, /stage-tab-exp/);
  assert.match(shellCss, /\.stage-tab-exp/);
  assert.match(indexHtml, /stage-tab-exp/);
  assert.match(spaceHtml, /app-shell\/app-shell\.css/);
  assert.match(spaceHtml, /app-shell\/app-shell\.js/);
  assert.match(spaceHtml, /\/code\/coder-style\.js/);
  assert.match(spaceHtml, /SaintimentShell\.mount/);
  assert.match(spaceHtml, /codingSubnav:\s*false/);
  assert.match(spaceHtml, /\/api\/coding-80/);
  assert.match(spaceHtml, /fonts\.css\?v=2/);
  assert.match(spaceHtml, /sankeySvg/);
  assert.match(spaceHtml, /graph2dSvg/);
  assert.match(spaceHtml, /#1F5E5B/);
  assert.doesNotMatch(spaceHtml, /<header class="global-header">/);
});

test('passage tone («لحن»): parser accepts only the four values', async () => {
  const { parseSentiment, SENTIMENTS } = await import('./server.js');
  assert.deepEqual(SENTIMENTS, ['positive', 'negative', 'neutral', 'mixed']);
  assert.equal(parseSentiment(undefined), undefined);
  assert.equal(parseSentiment(null), null);
  assert.equal(parseSentiment(''), null);
  assert.equal(parseSentiment('Mixed'), 'mixed');
  assert.equal(parseSentiment('happy'), false);
  const serverSrc = readFileSync(new URL('./server.js', import.meta.url), 'utf8');
  assert.match(serverSrc, /coding_highlights_sentiment_chk/);
  assert.match(serverSrc, /ADD COLUMN IF NOT EXISTS sentiment TEXT/);
});

test('highlight writes reject an invalid tone before touching the database', async () => {
  await withServer(async base => {
    for (const apiBase of ['/api/coding', '/api/coding-80']) {
      const cookie = await loginCookie(base, apiBase);
      const headers = { cookie, 'Content-Type': 'application/json' };
      const post = await fetch(`${base}${apiBase}/highlights`, { method: 'POST', headers,
        body: JSON.stringify({ coder_id: 1, sample_id: 'S01', quote: 'x y', code_id: 1, sentiment: 'happy' }) });
      assert.equal(post.status, 400);
      assert.deepEqual(await post.json(), { error: 'bad_sentiment' });
      const bad = await fetch(`${base}${apiBase}/highlights/5`, { method: 'PATCH', headers, body: JSON.stringify({ coder_id: 1, sentiment: 'happy' }) });
      assert.equal(bad.status, 400);
      const empty = await fetch(`${base}${apiBase}/highlights/5`, { method: 'PATCH', headers, body: JSON.stringify({ coder_id: 1 }) });
      assert.equal(empty.status, 400);
      assert.deepEqual(await empty.json(), { error: 'bad_request' });
    }
  });
});

test('post relevance («ربط»): parser, schema guard, and 400s before any DB access', async () => {
  const { parseRelevance, RELEVANCE } = await import('./server.js');
  assert.deepEqual(RELEVANCE, ['relevant', 'not_relevant']);
  assert.equal(parseRelevance(undefined), undefined);
  assert.equal(parseRelevance(null), null);
  assert.equal(parseRelevance('Not_Relevant'), 'not_relevant');
  assert.equal(parseRelevance('maybe'), false);
  const serverSrc = readFileSync(new URL('./server.js', import.meta.url), 'utf8');
  assert.match(serverSrc, /coding_post_status_relevance_chk/);
  assert.match(serverSrc, /ADD COLUMN IF NOT EXISTS relevance TEXT/);
  await withServer(async base => {
    for (const apiBase of ['/api/coding', '/api/coding-80']) {
      const cookie = await loginCookie(base, apiBase);
      const headers = { cookie, 'Content-Type': 'application/json' };
      const bad = await fetch(`${base}${apiBase}/post-relevance`, { method: 'PUT', headers, body: JSON.stringify({ coder_id: 1, sample_id: 'S01', relevance: 'maybe' }) });
      assert.equal(bad.status, 400);
      assert.deepEqual(await bad.json(), { error: 'bad_relevance' });
      const missing = await fetch(`${base}${apiBase}/post-relevance`, { method: 'PUT', headers, body: JSON.stringify({ coder_id: 1, sample_id: 'S01' }) });
      assert.equal(missing.status, 400);
      assert.deepEqual(await missing.json(), { error: 'bad_request' });
    }
  });
});

test('exclusion reasons: canonical list, unknown keys and a missing note are refused before any DB access', async () => {
  const { parseReasons, EXCLUSION_REASONS } = await import('./server.js');
  assert.equal(new Set(EXCLUSION_REASONS.map(r => r.key)).size, EXCLUSION_REASONS.length);
  for (const r of EXCLUSION_REASONS) for (const f of ['key', 'group', 'fa', 'hint_fa', 'en', 'definition']) assert.ok(r[f], `${r.key}.${f}`);
  assert.equal(parseReasons(undefined), null);
  assert.equal(parseReasons([]), null);
  assert.deepEqual(parseReasons(['promotion', 'outside_aec', 'promotion']), ['outside_aec', 'promotion']);
  assert.equal(parseReasons(['promotion', 'boring']), false);
  assert.equal(parseReasons('promotion'), false);
  await withServer(async base => {
    for (const apiBase of ['/api/coding', '/api/coding-80']) {
      const headers = { cookie: await loginCookie(base, apiBase), 'Content-Type': 'application/json' };
      const put = async extra => {
        const r = await fetch(`${base}${apiBase}/post-relevance`, { method: 'PUT', headers, body: JSON.stringify({ coder_id: 4, sample_id: 'S01', relevance: 'not_relevant', ...extra }) });
        return [r.status, (await r.json()).error];
      };
      // Stage 3 has no consensus coder, so coder 4 is refused there first.
      if (apiBase === '/api/coding') { assert.deepEqual(await put({ reasons: ['boring'] }), [400, 'bad_request']); continue; }
      assert.deepEqual(await put({ reasons: ['boring'] }), [400, 'bad_reason']);
      assert.deepEqual(await put({ reasons: ['other'], note: '  ' }), [400, 'missing_note']);
    }
  });
});

test('review desk («جمع‌بندی») is served on both bases and linked as a Stage-4 tool tab', async () => {
  const reviewHtml = readFileSync(new URL('./public/review.html', import.meta.url), 'utf8');
  assert.match(reviewHtml, /codingSubnav: "review"/);
  assert.match(reviewHtml, /\/code\/coder-style\.js/);
  assert.match(reviewHtml, /fonts\.css\?v=2/);
  assert.match(reviewHtml, /const TRI = 4/);
  assert.doesNotMatch(reviewHtml, /fonts\.googleapis|Vazirmatn/);
  const shellJs = readFileSync(new URL('./public/app-shell/app-shell.js', import.meta.url), 'utf8');
  assert.match(shellJs, /key: 'review', label: 'جمع‌بندی', icon: 'triangle', only: '\/code-80'/);
  await withServer(async base => {
    for (const p of ['/code-80/review', '/code/review']) {
      const res = await fetch(base + p);
      assert.equal(res.status, 200, p);
      assert.match(res.headers.get('cache-control') || '', /no-store/);
      assert.match(await res.text(), /جمع‌بندی «مثلث»/);
    }
  });
});

test('stage 5 codebook: page served on /code-80/codebook, tab order 5 codebook then 6 space', async () => {
  const shellJs = readFileSync(new URL('./public/app-shell/app-shell.js', import.meta.url), 'utf8');
  assert.match(shellJs, /key: 'book', num: '۵', label: 'دفترچهٔ کد'[^\n]*href: '\/code-80\/codebook'/);
  assert.match(shellJs, /key: 'space', num: '۶'/);
  assert.match(codebookHtml, /codingSubnav:\s*false/);
  assert.match(codebookHtml, /\/api\/coding-80/);
  assert.match(codebookHtml, /Inclusion or\/and Exclusion Criteria/);
  await withServer(async base => {
    const page = await fetch(`${base}/code-80/codebook`);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /دفترچهٔ کد/);
  });
});

test('codebook API: needs a session, exists only on Stage 4, validates the body', async () => {
  await withServer(async base => {
    assert.equal((await fetch(`${base}/api/coding-80/codebook`)).status, 401);
    const cookie = await loginCookie(base, '/api/coding-80');
    assert.equal((await fetch(`${base}/api/coding/codebook`, { headers: { cookie } })).status, 404);
    const bad = await fetch(`${base}/api/coding-80/codebook/7`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify({ colour: 'x' }),
    });
    assert.equal(bad.status, 400);
  });
});

test('codebook text helpers: pick only known fields, merge keeps target text and fills gaps', async () => {
  const { pickCodebookFields, mergeCodebookText } = await import('./server.js');
  assert.deepEqual(pickCodebookFields({ description: '  a\r\nb ', foo: 1, example: null }), { description: 'a\nb' });
  assert.equal(pickCodebookFields({ notes: 'x'.repeat(5000) }).notes.length, 4000);
  assert.deepEqual(
    mergeCodebookText({ description: 'T', inclusion: '', exclusion: '', example: '', notes: 'n' }, { description: 'S', inclusion: 'I', exclusion: '', example: 'E', notes: '' }),
    { description: 'T', inclusion: 'I', exclusion: '', example: 'E', notes: 'n' },
  );
});

test('codebook page: Triangle entries only, drafts kept apart from team text, valence wording', () => {
  const serverSrc = readFileSync(new URL('./server.js', import.meta.url), 'utf8');
  assert.match(serverSrc, /ADD COLUMN IF NOT EXISTS suggestions JSONB/);
  assert.match(serverSrc, /JOIN coding_codes c ON c\.id = e\.code_id AND c\.coder_id = \$\{codebookCoder\}/);
  assert.match(codebookHtml, />Valence<\/th>/);
  assert.match(codebookHtml, /\[draft\]/);
  for (const page of [codebookHtml, readFileSync(new URL('./public/review.html', import.meta.url), 'utf8')]) assert.doesNotMatch(page, /لحن/);
});

test('valence and drafts: null never wipes a stored valence, an emptied field discards its draft, pages patch one code only', () => {
  const src = readFileSync(new URL('./server.js', import.meta.url), 'utf8');
  assert.match(src, /if \(sentiment && existing\[0\]\.sentiment !== sentiment\)/);
  assert.match(src, /suggestions = e\.suggestions - \$\{cleared\}::text\[\]/);
  for (const page of ['review', 'compare']) {
    const html = readFileSync(new URL(`./public/${page}.html`, import.meta.url), 'utf8');
    assert.match(html, /x\.code_id === h\.code_id && x\.segment_group_id === h\.segment_group_id/);
  }
});

test('review desk: one code over several lines is saved as one group, never cut at the first line', () => {
  const html = readFileSync(new URL('./public/review.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, /بریده شد/);
  assert.match(html, /segment_group_id:gid/);
  const src = readFileSync(new URL('./server.js', import.meta.url), 'utf8');
  assert.equal(src.match(/segment_group_id = CASE WHEN \$\{hasGroup\}/g)?.length, 2);
});
