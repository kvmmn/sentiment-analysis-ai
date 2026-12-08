import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..');
const app = readFileSync(join(src, 'App.tsx'), 'utf8');
const appNav = readFileSync(join(src, 'components/AppNav.tsx'), 'utf8');
const studio = readFileSync(join(src, 'components/Studio.tsx'), 'utf8');
const backend = readFileSync(join(src, 'lib/backend.ts'), 'utf8');
const css = readFileSync(join(src, 'index.css'), 'utf8');

test('Coding Studio has no user-facing demo/display-mode chrome', () => {
  assert.doesNotMatch(app, /حالت نمایشی/);
  assert.doesNotMatch(app, /ادامه در حالت نمایشی/);
  assert.doesNotMatch(app, /createDemoBackend/);
  assert.doesNotMatch(app, /demoMode/);
  assert.doesNotMatch(appNav, /demoMode|demo-badge|حالت نمایشی/);
  assert.doesNotMatch(studio, /demoMode|بازنشانی دادهٔ نمایشی/);
  assert.doesNotMatch(css, /\.demo-badge/);
  assert.doesNotMatch(backend, /params\.has\(['"]demo['"]\)/);
});

test('Stage stepper and tools subnav stay mounted without remote-mode gates', () => {
  assert.match(app, /function ShellChrome/);
  assert.match(app, /<ToolsSubnav active="studio"/);
  assert.doesNotMatch(app, /backend\.mode === 'remote' && <ToolsSubnav/);
  assert.doesNotMatch(studio, /backend\.mode === 'remote' && <ToolsSubnav/);
  assert.match(studio, /<ToolsSubnav active="studio"/);
  assert.match(app, /href=\{COMPARE_URL\}/);
  assert.match(app, /href=\{CODES_URL\}/);
  assert.doesNotMatch(app, /backend\.mode === 'remote' && \(\s*<a href=\{COMPARE_URL\}/);
});

test('AppNav marks the current stage with aria-current and active classes', () => {
  assert.match(appNav, /aria-current=\{on \? 'page' : undefined\}/);
  assert.match(appNav, /function revealStageTab/);
  assert.doesNotMatch(appNav, /scrollIntoView/);
  assert.match(appNav, /stage-tab-on on/);
  assert.match(appNav, /sub-tab-on/);
  assert.match(appNav, /aria-current=\{active === 'studio' \? 'page'/);
});
