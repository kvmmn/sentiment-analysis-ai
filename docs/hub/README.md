# Shared project status hub

Canonical content for the public Saintiment status hub.

| File | Role |
| --- | --- |
| `status.json` | Facts, verified counts, links, open items (edit this) |
| `render.js` | Shared renderer used by GitHub Pages and Vercel |
| `hub.css` | Shared styles |
| `sync-public-copy.mjs` | Copies the three assets into `web/swipe/public/hub-assets/` |

## Surfaces

1. **GitHub Pages:** `docs/index.html` loads `./hub/*` → https://kvmmn.github.io/sentiment-analysis-ai/
2. **Vercel status tab:** `/hub` loads `/hub-assets/*` → https://saintiment.vercel.app/hub

Keep both until the team asks to unpublish Pages. Prefer editing `docs/hub/` only, then run:

```bash
node docs/hub/sync-public-copy.mjs
```

Do not invent stats. Re-verify Neon counts or cite a dated recorded figure and source. No personal post text in the public hub.

**Language:** UI chrome (titles, headings, helper text, open items, nav-facing labels) is **Persian** with `lang=fa` / `dir=rtl` on both shells. Keep English for identifiers, database names, paths, query filenames, sample IDs (`S01`–`S50`, `C01`–`C80`), family keys, and numeric counts.
