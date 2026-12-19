# Shared project status hub

Canonical content for the public Saintiment status hub.

| File | Role |
| --- | --- |
| `status.json` | Facts, verified counts, links, open items (edit this) |
| `render.js` | Renderer used by Vercel `/hub` (and the local `docs/index.html` preview) |
| `hub.css` | Shared styles |
| `sync-public-copy.mjs` | Copies the three assets into `web/swipe/public/hub-assets/` |

## Surfaces

The only public surface is the Vercel status tab: `/hub` loads `/hub-assets/*` → https://saintiment.vercel.app/hub. GitHub Pages was turned off on 2026-12-19 (one public address: saintiment.vercel.app). `docs/index.html` is kept only as a local preview.

Edit `docs/hub/` only, then run:

```bash
node docs/hub/sync-public-copy.mjs
```

Do not invent stats. Re-verify Neon counts or cite a dated recorded figure and source. No personal post text in the public hub.

**Language:** UI chrome (titles, headings, helper text, open items, nav-facing labels) is **Persian** with `lang=fa` / `dir=rtl` on both shells. Keep English for identifiers, database names, paths, query filenames, sample IDs (`S01`–`S50`, `C01`–`C80`), family keys, and numeric counts.
