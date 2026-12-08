import assert from 'node:assert/strict';
import http from 'node:http';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';

process.env.SESSION_SECRET ??= 'test-session-secret-32chars-long';
process.env.TEAM_PASSWORD ??= 'test-team-password';
delete process.env.DATABASE_URL;
delete process.env.VERCEL;

const { default: app } = await import('./server.js');
const html = readFileSync(new URL('./public/index.html', import.meta.url), 'utf8');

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

test('kept API requires the session cookie', async () => {
  await withServer(async base => {
    for (const pathName of ['/api/kept', '/api/kept/export', '/api/kept/export?by=1']) {
      const res = await fetch(base + pathName);
      assert.equal(res.status, 401, pathName);
      assert.deepEqual(await res.json(), { error: 'unauthorized' });
    }
  });
});

async function loginCookie(base) {
  const login = await fetch(base + '/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password: process.env.TEAM_PASSWORD }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.getSetCookie?.()[0] || login.headers.get('set-cookie');
  assert.match(cookie, /swipe_session=/);
  return cookie.split(';')[0];
}

test('login then kept export still needs the database, not an anonymous dump', async () => {
  await withServer(async base => {
    const cookie = await loginCookie(base);
    const res = await fetch(base + '/api/kept/export', { headers: { cookie } });
    assert.equal(res.status, 500);
    const body = await res.json();
    assert.equal(body.error, 'server_error');
  });
});

test('kept export rejects an unknown reviewer without querying', async () => {
  await withServer(async base => {
    const cookie = await loginCookie(base);
    const res = await fetch(base + '/api/kept/export?by=9', { headers: { cookie } });
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: 'bad_set' });
  });
});

test('public UI has the kept page, who-kept filter, and download control', () => {
  const shellJs = readFileSync(new URL('./public/app-shell/app-shell.js', import.meta.url), 'utf8');
  assert.match(html, /id="keptScreen"/);
  assert.match(html, /id="app-shell-root"/);
  assert.match(html, /app-shell\/app-shell\.css/);
  assert.match(html, /app-shell\/app-shell\.js/);
  assert.match(html, /SaintimentShell\.mount/);
  assert.match(shellJs, /id="appNav"/);
  assert.match(shellJs, /href: '\/hub'/);
  assert.match(shellJs, /href: '\/swipe'/);
  assert.match(shellJs, /href: '\/kept'/);
  assert.match(shellJs, /href: '\/code\/'/);
  assert.match(shellJs, /href: '\/code-80\/'/);
  assert.match(shellJs, /global-header/);
  assert.doesNotMatch(html, /prefers-color-scheme:dark/);
  assert.match(html, /class="text-btn kept-link" href="\/kept"/);
  assert.match(html, /id="setsGrid"/);
  assert.ok(html.indexOf('id="setsGrid"') < html.indexOf('class="text-btn kept-link" href="/kept"'));
  assert.ok(html.indexOf('class="text-btn kept-link" href="/kept"') < html.indexOf('href="/api/export"'));
  assert.doesNotMatch(html, /class="kept-entry"/);
  assert.doesNotMatch(html, /closest\('a\[href="\/kept"\]'\)/);
  assert.doesNotMatch(html, /id="setTitle"[\s\S]{0,80}href="\/kept"/);
  assert.match(html, /id="keptByFilter"/);
  assert.match(html, /downloadKept\(/);
  assert.match(html, /دانلود پست‌های نگه داشته‌شده/);
  assert.match(html, /چه کسی نگه داشته/);
  assert.match(html, /id="reviewScreen"/);
  assert.match(html, /\/api\/export/);
  assert.match(html, /onclick="decide\('keep'\)"/);
  assert.match(html, /function onSwipePath/);
  assert.match(html, /location\.replace\('\/hub'\)/);
  assert.match(html, /id="loginTitle"/);
  assert.doesNotMatch(html, /setHidden\(id === 'loginScreen'\)/);
  assert.doesNotMatch(html, /active: onKeptPath\(\) \? 'kept' : 'swipe'/);
  assert.match(html, /window\.history\.pushState/);
  assert.match(html, /undoStack/);
  assert.doesNotMatch(html, /let [^=]*\bhistory\b/);
});

test('Express serves /kept as the same app shell', async () => {
  await withServer(async base => {
    const res = await fetch(base + '/kept');
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.match(text, /id="keptScreen"/);
    assert.match(text, /id="reviewScreen"/);
  });
});

test('root redirects to /hub; screening stays on /swipe', async () => {
  await withServer(async base => {
    const root = await fetch(base + '/', { redirect: 'manual' });
    assert.equal(root.status, 302);
    assert.equal(root.headers.get('location'), '/hub');

    const indexHtml = await fetch(base + '/index.html', { redirect: 'manual' });
    assert.equal(indexHtml.status, 302);
    assert.equal(indexHtml.headers.get('location'), '/hub');

    const swipe = await fetch(base + '/swipe');
    assert.equal(swipe.status, 200);
    const text = await swipe.text();
    assert.match(text, /id="reviewScreen"/);
    assert.match(text, /id="keptScreen"/);
    assert.match(text, /SaintimentShell\.mount/);
  });
});

test('unknown addresses redirect to the hub instead of the screening page', async () => {
  await withServer(async base => {
    const stray = await fetch(base + '/not-a-stage', { redirect: 'manual' });
    assert.equal(stray.status, 302);
    assert.equal(stray.headers.get('location'), '/hub');
    const missingFile = await fetch(base + '/missing-asset.js', { redirect: 'manual' });
    assert.equal(missingFile.status, 404);
  });
});

test('public /hub serves the shared status hub without a session', async () => {
  await withServer(async base => {
    const page = await fetch(base + '/hub');
    assert.equal(page.status, 200);
    assert.match(page.headers.get('cache-control') || '', /no-store/);
    const text = await page.text();
    assert.match(text, /hub-assets\/status\.json/);
    assert.match(text, /SaintimentHub/);
    assert.match(text, /SaintimentShell\.mount/);
    assert.match(text, /app-shell\/app-shell\.css/);
    assert.match(text, /id="app-shell-root"/);
    assert.match(text, /with-app-shell/);
    assert.match(text, /وضعیت/);
    assert.match(text, /lang="fa"/);
    assert.match(text, /dir="rtl"/);
    assert.match(text, /هاب وضعیت/);
    assert.doesNotMatch(text, /<nav class="app-nav"/);

    const status = await fetch(base + '/hub-assets/status.json');
    assert.equal(status.status, 200);
    const body = await status.json();
    assert.equal(body.project, 'Saintiment');
    assert.equal(body.language, 'fa');
    assert.match(body.title || '', /هاب وضعیت/);
    assert.equal(body.stats?.screening?.keep, 395);
    assert.equal(body.stats?.apify_three_layer?.master_posts, 1858);
    assert.ok(Array.isArray(body.open_items) && body.open_items.length > 0);
    assert.match(body.open_items[0], /[\u0600-\u06FF]/);

    const css = await fetch(base + '/hub-assets/hub.css');
    assert.equal(css.status, 200);
    const cssText = await css.text();
    assert.match(cssText, /text-align:\s*start/);
    assert.doesNotMatch(cssText, /text-align:\s*left/);

    const render = await fetch(base + '/hub-assets/render.js');
    assert.equal(render.status, 200);
    const renderText = await render.text();
    assert.match(renderText, /هاب وضعیت/);
    assert.match(renderText, /شمارش‌های غربالگری/);
    assert.match(renderText, /suppressBrand|hub-top-shell/);
    assert.doesNotMatch(renderText, /Project status hub/);

    const shell = await fetch(base + '/app-shell/app-shell.js');
    assert.equal(shell.status, 200);
    assert.match(await shell.text(), /SaintimentShell/);
  });
});
