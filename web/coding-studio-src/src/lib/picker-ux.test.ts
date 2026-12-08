import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..');
const picker = readFileSync(join(src, 'components/CodePicker.tsx'), 'utf8');
const reader = readFileSync(join(src, 'components/Reader.tsx'), 'utf8');
const appNav = readFileSync(join(src, 'components/AppNav.tsx'), 'utf8');
const css = readFileSync(join(src, 'index.css'), 'utf8');

test('CodePicker keeps «افزودن قطعه» and sheet-friendly layout without changing the multi-segment API', () => {
  assert.match(picker, /افزودن قطعه/);
  assert.match(picker, /code-add-span/);
  assert.match(picker, /sheet\?:/);
  assert.match(picker, /if \(sheet\) return/);
  assert.match(picker, /onStartCollect/);
  assert.match(picker, /canAddSpan/);
  assert.match(picker, /code-picker-head/);
  assert.match(picker, /code-picker-foot/);
});

test('Reader portals the picker and lifts the sheet above the visual viewport inset', () => {
  assert.match(reader, /createPortal/);
  assert.match(reader, /document\.body/);
  assert.match(reader, /visualViewport/);
  assert.match(reader, /code-sheet/);
  assert.match(reader, /sheet=\{narrow\}/);
  assert.match(reader, /vvBottom/);
  // Absolute-in-wrap popup removed (was clipped by #reader-scroll).
  assert.doesNotMatch(reader, /className="pop absolute z-40/);
  assert.doesNotMatch(reader, /pb-\[env\(safe-area-inset-bottom\)\]/);
});

test('AppNav and CSS expose short stage labels for ~phone widths', () => {
  assert.match(appNav, /shortLabel: 'کد ۵۰'/);
  assert.match(appNav, /shortLabel: 'کد ۸۰'/);
  assert.match(appNav, /stage-label-short/);
  assert.match(css, /\.code-sheet/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /\.code-add-span/);
});
