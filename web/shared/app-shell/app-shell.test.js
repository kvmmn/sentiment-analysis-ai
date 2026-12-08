import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'app-shell.css'), 'utf8');
const jsSource = readFileSync(join(here, 'app-shell.js'), 'utf8');

test('shared shell CSS is sticky with hub-home icon + stage + tools-subnav', () => {
  assert.match(css, /\.global-header\s*\{[\s\S]*?position:\s*sticky/);
  assert.match(css, /\.hub-home\s*\{/);
  assert.match(css, /\.hub-home-mark/);
  assert.match(css, /\.tools-subnav\s*\{[\s\S]*?position:\s*sticky/);
  assert.match(css, /--shell-nav-h/);
  assert.match(css, /\.shell-logout/);
  assert.match(css, /\.stage-label-short/);
  assert.match(css, /max-width:\s*420px/);
  assert.match(css, /\.stage-tab-on[\s\S]*?font-weight:\s*700/);
  assert.match(css, /\.sub-tab-on[\s\S]*?font-weight:\s*700/);
  assert.doesNotMatch(css, /\.brand-link/);
  assert.doesNotMatch(css, /\.demo-badge/);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
});

test('shared shell JS lists stage routes, one hub home icon, and separates anchors with spaces', () => {
  assert.match(jsSource, /SaintimentShell/);
  assert.match(jsSource, /href: '\/hub'/);
  assert.match(jsSource, /href: '\/swipe'/);
  assert.match(jsSource, /href: '\/kept'/);
  assert.match(jsSource, /href: '\/code\/'/);
  assert.match(jsSource, /href: '\/code-80\/'/);
  assert.match(jsSource, /هاب وضعیت/);
  assert.match(jsSource, /hub-home/);
  assert.match(jsSource, /hubHomeSvg|hub-home-mark/);
  assert.match(jsSource, /استودیو/);
  assert.match(jsSource, /مقایسه/);
  assert.match(jsSource, /نقشهٔ کدها/);
  assert.match(jsSource, /shortLabel:\s*'کد ۵۰'/);
  assert.match(jsSource, /shortLabel:\s*'کد ۸۰'/);
  assert.match(jsSource, /stage-label-full/);
  assert.match(jsSource, /stage-label-short/);
  assert.match(jsSource, /\.join\(' '\)/);
  assert.match(jsSource, /data-saintiment-shell/);
  assert.match(jsSource, /tools-subnav/);
  assert.match(jsSource, /revealStageTab/);
  assert.doesNotMatch(jsSource, /scrollIntoView/);
  assert.match(jsSource, /Unrecognized paths are not screening/);
  // Hub is the home icon only — not a competing text brand or وضعیت stage tab.
  assert.doesNotMatch(jsSource, /brand-link/);
  assert.doesNotMatch(jsSource, /brand-dot/);
  assert.doesNotMatch(jsSource, /label: 'وضعیت'/);
  assert.doesNotMatch(jsSource, />Saintiment</);
});

test('SaintimentShell.mount renders one hub-home icon header and optional tools bar', () => {
  const calls = [];
  function el() {
    const node = {
      _html: '',
      classList: { toggle() {}, add() {}, remove() {} },
      querySelector(sel) {
        if (String(sel).includes('data-saintiment-shell') && this._html.includes('data-saintiment-shell')) return node;
        if (String(sel).includes('data-saintiment-tools') && this._html.includes('data-saintiment-tools')) return node;
        if (String(sel).includes('data-shell-logout') && this._html.includes('data-shell-logout')) {
          return { addEventListener(type, fn) { calls.push([type, fn]); } };
        }
        if (String(sel) === '.hub-home' && this._html.includes('hub-home')) {
          return {
            classList: { toggle() {} },
            setAttribute() {},
            removeAttribute() {},
            getAttribute() { return null; },
          };
        }
        return null;
      },
      querySelectorAll() { return []; },
      setAttribute() {},
      getAttribute() { return null; },
      removeAttribute() {},
      addEventListener() {},
      scrollIntoView() {},
      set innerHTML(v) { this._html = String(v); },
      get innerHTML() { return this._html; },
    };
    return node;
  }
  const root = el();
  const document = { createElement: el, querySelector: () => root, body: { appendChild() {} } };
  const window = { document, location: { pathname: '/hub' } };
  // eslint-disable-next-line no-new-func
  new Function('window', 'document', 'globalThis', jsSource)(window, document, window);

  const api = window.SaintimentShell.mount(root, { active: 'hub', logout: '/api/logout' });
  assert.ok(api.header);
  assert.match(root.innerHTML, /data-saintiment-shell/);
  assert.match(root.innerHTML, /class="global-header"/);
  assert.match(root.innerHTML, /class="hub-home hub-home-on"/);
  assert.match(root.innerHTML, /aria-label="هاب وضعیت"/);
  assert.match(root.innerHTML, /title="هاب وضعیت"/);
  assert.match(root.innerHTML, /href="\/hub"/);
  assert.match(root.innerHTML, /<svg class="hub-home-mark"/);
  assert.match(root.innerHTML, /href="\/code-80\/"/);
  assert.match(root.innerHTML, /stage-label-full">کدگذاری ۵۰</);
  assert.match(root.innerHTML, /stage-label-short">کد ۵۰</);
  assert.match(root.innerHTML, /خروج/);
  assert.doesNotMatch(root.innerHTML, />Saintiment</);
  assert.doesNotMatch(root.innerHTML, />وضعیت</);
  assert.doesNotMatch(root.innerHTML, /brand-link/);
  assert.doesNotMatch(root.innerHTML, /<\/a><a /);
  assert.equal(calls.length, 1);

  const coding = el();
  window.SaintimentShell.mount(coding, {
    active: 'code',
    codingSubnav: 'compare',
    codingBase: '/code',
  });
  assert.match(coding.innerHTML, /data-saintiment-tools/);
  assert.match(coding.innerHTML, /href="\/code\/compare"/);
  assert.match(coding.innerHTML, /aria-current="page"/);
  assert.match(coding.innerHTML, /class="hub-home"/);
  assert.doesNotMatch(coding.innerHTML, /hub-home-on/);
  assert.doesNotMatch(coding.innerHTML, />وضعیت</);
  assert.doesNotMatch(coding.innerHTML, /<\/a><a /);
  assert.equal(window.SaintimentShell.detectActive('/swipe'), 'swipe');
  assert.equal(window.SaintimentShell.detectActive('/kept'), 'kept');
  assert.equal(window.SaintimentShell.detectActive('/hub'), 'hub');
  assert.equal(window.SaintimentShell.detectActive('/'), 'hub');
  assert.equal(window.SaintimentShell.detectActive('/no-such-page'), 'hub');
  assert.equal(window.SaintimentShell.detectActive('/code/compare'), 'code');
  assert.equal(window.SaintimentShell.detectActive('/code-80/codes'), 'code80');
});
