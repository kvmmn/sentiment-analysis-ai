# Coding Studio v2 source

Source of the page served at `/code` and `/code-80` (`web/coding/public/index.html`). The page talks to the Express API in `web/coding/server.js`.

```sh
npm install
npm run typecheck
npm test        # unit + offset + multi-segment integration tests
npm run build   # writes ../coding/public/index.html (one self-contained file)
```

Commit the rebuilt `web/coding/public/index.html` together with source changes. Vercel serves that file; it does not build this folder.

**Multi-segment coding:** use «افزودن قطعه» in the code picker to collect disjoint spans across paragraphs, then apply one shared code. Persisted rows share a nullable `segment_group_id` on `coding_highlights` (added automatically by the API when missing).

Without the API (for example inside a claude.ai artifact) the page runs on placeholder demo posts that are not part of the study sample. Add `?demo` to the URL to force demo mode.
