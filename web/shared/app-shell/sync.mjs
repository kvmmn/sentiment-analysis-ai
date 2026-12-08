#!/usr/bin/env node
/**
 * Copy canonical web/shared/app-shell assets into swipe + coding public folders.
 * Edit web/shared/app-shell/* only, then run: node web/shared/app-shell/sync.mjs
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '../../..');
const files = ['app-shell.css', 'app-shell.js'];
const dests = [
  join(repoRoot, 'web/swipe/public/app-shell'),
  join(repoRoot, 'web/coding/public/app-shell'),
];

for (const dest of dests) {
  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dest, { recursive: true });
  for (const name of files) {
    cpSync(join(here, name), join(dest, name));
  }
  writeFileSync(
    join(dest, 'README.md'),
    [
      '# Generated Saintiment app-shell assets',
      '',
      'Do not edit these files by hand.',
      'Canonical source: `web/shared/app-shell/`.',
      'Refresh with: `node web/shared/app-shell/sync.mjs`',
      '',
    ].join('\n'),
    'utf8'
  );
}

console.log('Synced web/shared/app-shell → web/swipe/public/app-shell + web/coding/public/app-shell');
