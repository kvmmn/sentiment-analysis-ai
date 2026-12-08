import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'app-shell.css'), 'utf8');
const jsSource = readFileSync(join(here, 'app-shell.js'), 'utf8');

test('shared shell CSS is sticky with brand + stage + tools-subnav', () => {
  assert.match(css, /\.global-header\s*\{[\s\S]*?position:\s*sticky/);
  assert.match(css, /\.tools-subnav\s*\{[\s\S]*?position:\s*sticky/);
  assert.match(css, /--shell-nav-h/);
  assert.match(css, /\.shell-logout/);
  assert.doesNotMatch(css, /prefers-color-scheme:\s*dark/);
});

test('shared shell JS lists all stage routes and separates anchors with spaces', () => {
  assert.match(jsSource, /SaintimentShell/);
  assert.match(jsSource, /href: '\/hub'/);
  assert.match(jsSource, /href: '\/'/);
  assert.match(jsSource, /href: '\/kept'/);
  assert.match(jsSource, /href: '\/code\/'/);
  assert.match(jsSource, /href: '\/code-80\/'/);
  assert.match(jsSource, /استودیو/);
  assert.match(jsSource, /مقایسه/);
  assert.match(jsSource, /نقشهٔ کدها/);
  assert.match(jsSource, /\.join\(' '\)/);
  assert.match(jsSource, /data-saintiment-shell/);
  assert.match(jsSource, /tools-subnav/);
});

test('SaintimentShell.mount renders one header and optional tools bar', () => {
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
  assert.match(root.innerHTML, /href="\/hub"/);
  assert.match(root.innerHTML, /href="\/code-80\/"/);
  assert.match(root.innerHTML, /خروج/);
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
  assert.doesNotMatch(coding.innerHTML, /<\/a><a /);
});
