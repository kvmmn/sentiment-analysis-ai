#!/usr/bin/env node
/**
 * Copy canonical docs/hub assets into web/swipe/public/hub-assets/
 * so the Vercel /hub tab serves the same files GitHub Pages loads.
 *
 * Edit docs/hub/* only, then run: node docs/hub/sync-public-copy.mjs
 */
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '../..');
const src = here;
const dest = join(repoRoot, 'web/swipe/public/hub-assets');

rmSync(dest, { recursive: true, force: true });
mkdirSync(dest, { recursive: true });

for (const name of ['status.json', 'render.js', 'hub.css']) {
  cpSync(join(src, name), join(dest, name));
}

writeFileSync(
  join(dest, 'README.md'),
  [
    '# Generated hub assets for Vercel',
    '',
    'Do not edit these files by hand.',
    'Canonical source: `docs/hub/`.',
    'Refresh with: `node docs/hub/sync-public-copy.mjs`',
    '',
  ].join('\n'),
  'utf8'
);

console.log('Synced docs/hub → web/swipe/public/hub-assets');
