# Review desk («جمع‌بندی») and valence («والانس», until 2026-12-24 «لحن») — spec

Status: implemented 2026-12-19 (PR pending Kawe's preview check). Requested by Kawe 2026-12-19, sketch round 5 option B approved.
Sketches: design canvas "اتود نمایش برچسب کدها", page «دور ۵ · جمع‌بندی», artboard «ب · میز جمع‌بندی».

## 1. Why

The team does the consensus («مثلث», coder 4) coding together on the compare page: look at all
three coders' codes, discuss, then pick an existing code or write a new one. Today this means
turning coder filters off to select text, writing the code, then turning the filters back on.
Too many steps. The review desk walks the post passage by passage and lets the group decide with
one key press, while every coder's code stays visible.

## 2. Valence («والانس»)

**Valence belongs to each code application, not to a post or a passage** (Kawe, 2026-12-19 and
2026-12-24): a passage with three codes has three valences. Each value is one of four. UI word: **والانس** (Valence). It follows
magnitude coding (Saldaña, 2016) as described in the paper draft: + − 0 ±, assigned from the author's
expressed viewpoint, not the researcher's judgment. The DB column keeps its name, `sentiment`.

| value (DB) | UI | meaning |
|---|---|---|
| `positive` | مثبت | the passage expresses a positive stance on the coded idea |
| `negative` | منفی | negative stance |
| `neutral` | خنثی | descriptive / no stance |
| `mixed` | دوسویه | both positive and negative |
| `NULL` | — | not set yet (all rows created before this feature) |

Data model:

- Column `coding_highlights.sentiment TEXT NULL`, constrained by
  `CHECK (sentiment IS NULL OR sentiment IN ('positive','negative','neutral','mixed'))`
  (named `coding_highlights_sentiment_chk`).
- Stored **per highlight row** (one row = one code on one span). The pieces of one multi-part
  code (same `segment_group_id`) share their value. Every screen sets and shows it per code.
- Added in both databases (`_saintiment_coding_db`, `_saintiment_coding_80_db`) by the server's
  idempotent schema check on first request (`ALTER TABLE … ADD COLUMN IF NOT EXISTS`, then the
  named constraint only if missing). Existing rows are untouched (`NULL`). The fresh-build
  scripts in `src/ingest/build_coding*_db.py` declare the same column.
- No data migration, no backfill: "not set" stays distinguishable from "neutral".

API (both `/api/coding` and `/api/coding-80`):

- `POST /highlights` accepts optional `sentiment`. Invalid value → `400 bad_sentiment`.
  If an identical row already exists and a non-null sentiment is given, the existing row's
  sentiment is updated; `null` (not set yet) leaves it alone.
- `PATCH /highlights/:id` accepts `code_id` and/or `sentiment` (`null` clears it). At least one
  is required. Scoped to `coder_id` as before.
- `GET /workspace` and `GET /export` return the column.

UI:

- Studio code picker: every applied code has its own small + − 0 ± control (tap again = clear);
  it writes only that code's rows. New codes start unset ("والانس؟").
- Studio text: the glyph follows the code name where a run starts; a run is one code with one
  valence, so the same code with another valence starts its own run. Also on the post's
  coded-passages list and on each quote in the codebook panel.
- Review desk: each chosen code (coder option or new) and each saved Triangle code has its own
  control. A coder option starts with the valence that coder gave (when unambiguous). Keys
  `Q W E R` act on the highlighted code (last picked or clicked). Changing a saved code PATCHes
  that code only (all pieces of the same multi-part code, never another code on it). «تأیید همهٔ هم‌نظرها» keeps the coders' valence when they all gave the same one.
- Compare: glyph after each code in the ledger and the tap sheet (a run splits on valence);
  Triangle codes written from compare get the same per-code control.
- Code map: per code, counts per valence; a glyph on each quote.
- Codebook tab: counts per Triangle row (already per row).

## 3. Review desk page

Route: `/code-80/review` (also served under `/code/review`, but the tab is shown on Stage 4 only,
because the Triangle coder exists only there). New tab «جمع‌بندی» in the coding tools bar
(`web/shared/app-shell/app-shell.js` + `AppNav.tsx`).

Data: `GET /api/coding-80/export` (same as compare), refreshed after every write and every 30 s.
Writes use the existing endpoints as coder 4: `POST /codes`, `POST /highlights`,
`PATCH /highlights/:id`, `DELETE /highlights/:id?coder=4`. No new tables.

Layout (desktop; stacks on phones):

- **Posts list** (same information as compare: sample id, per-coder highlight counts with coder
  marks, overlap %, plus Triangle progress "done/total passages"). Search box.
- **Post view** (Kawe, 2026-12-19: "don't hide the post, mask it"): the whole post is shown,
  faded, so you can see what it is about. The sentence around the passage is a little
  stronger; the passage itself is full ink on a soft accent tint with coder marks
  (solid / dashed / wavy, Triangle = green tint). The box scrolls the passage to its centre;
  other passages are dotted and clickable; «همهٔ پست» expands the box to the full post.
- **Passage bounds**: overlapping highlights of coders 1–3 **and the Triangle** in one paragraph form one passage. The Triangle's final code is the result, so when it covers more words than the coders did (e.g. a whole two-line sentence), the passage grows to that range (or joins a neighbour). Options and agreement still come from coders 1–3 only. Any words can be selected and coded («کد روی متن انتخابی»); saved Triangle codes are painted at their own range.
- **Options**: one card per coder 1–3 with their code(s) on that passage, key 1/2/3.
  Several can be chosen. Plus `N` = new code / search all codes (every coder's labels),
  `0` = no code (passage is explicitly left uncoded by the Triangle), `S` = later.
- **Valence** («والانس»): a 4-way control on each chosen and each saved code (see §2); keys `Q W E R` (positive, negative, neutral, mixed; physical key positions, so they also work on a Persian keyboard layout) act on the highlighted code only.
- `Enter` saves and moves to the next open passage (then to the next post with open passages). `↑/↓` previous/next passage.
- **Passage map** of the post: each passage's status (agreed ✓, partly ◐, different ≠, single ○,
  done by Triangle, skipped). Button «تأیید همهٔ هم‌نظرها» saves every passage where all coders
  who coded it used the same label.

Passages ("تکه"): union of overlapping highlights of coders 1–3 within one paragraph (post text
only). Adjacent same-code runs are merged the same way the compare ledger merges them. The span
saved for the Triangle = union of the chosen coders' spans in that passage (whole passage if only
"new code" is used). A passage is "done" when coder 4 has any highlight overlapping it, or it was
marked «بی‌کد» (stored client-side per browser in `localStorage`, since it is a working note, not data).

Safety:

- Coder 4 only ever writes its own rows (server already enforces `coder_id` scoping).
- Existing Triangle rows on a passage are shown and can be removed; the desk never deletes
  another coder's rows.
- Every write is followed by a fresh export, so two laptops in the same session stay in sync.

## 3b. Parts («بخش») inside a passage

Kawe, 2026-12-19: a passage often joins sentences that need different codes, so each part must
be codable on its own, from the codes on show or a new one, with tone and "irrelevant".

- A passage is split at sentence ends and at the edges of coders' highlights; crumbs under 14
  characters are folded into the part before. Shown only when there are 2+ parts.
- «کد روی: کل تکه / بخش n» card lists the parts (text, which coders marked it, Triangle codes
  saved on it). Select by clicking the part in the text or in the list, or with `[` / `]`;
  several parts can be selected (contiguous ones are saved as one range).
- With parts selected, every chosen label (a coder's option, an existing code, or a new one) is
  saved on the selected range(s) with the chosen tone; coder options that don't touch the
  selection are dimmed but still usable. After saving, the desk stays in the passage and selects
  the next uncoded part. With nothing selected the old behaviour holds.
- «بی‌ربط» (key 0, was «بی‌کد») marks the selected parts (or the whole passage) as not
  relevant for the Triangle; still a browser-local note, like before.

## 3e. One code over several lines (2026-12-31)

A selection may cover several lines (paragraphs). It is saved as one code: one `coding_highlights` row per line, all
with the same `segment_group_id`, as Studio and compare already do.

- If a selected line already has a Triangle code, the desk offers it («ادامهٔ کد مثلثِ همین متن»). Saving it keeps the
  existing row (same id) and joins it to the new one via `PATCH /highlights/:id` `{coder_id, segment_group_id}`.
- The pieces share one valence; × removes the shared code from all its lines. The passage list shows «✓ مثلث» as for
  any coded passage (the linked passage is in the tooltip); the saved chip says «(۲ خط)».
- Lines stay separate passages, so coders 1–3's options and agreement are unchanged.
- Codebook and code map count rows, so a code shared by two lines counts as two uses (as for Studio's multi-part codes).

## 3a. Post relevance («ربط»)

Kawe, 2026-12-19: "in review, let us mark whether a post is relevant at all; some are of no
use to us." A post-level call, separate from passage codes.

- **Data:** `coding_post_status.relevance TEXT NULL`, named CHECK
  `coding_post_status_relevance_chk` (`relevant` | `not_relevant`). NULL = not decided. Stored per
  coder, so it fits the existing status row; the review desk writes it as the Triangle (coder 4).
  The API adds the column + constraint idempotently (`ensureRelevanceColumn`, like tone); the
  ingest builders create it for new DBs. Audited by the existing `coding_events` trigger.
- **API:** `PUT {api}/post-relevance` `{coder_id, sample_id, relevance}` (null clears). Only this
  column is touched; `is_coded`, `link_reviewed`, `coder_notes` of an existing row are kept.
  400 `bad_relevance` for other values, 404 for unknown posts. Workspace + export include it.
- **UI (review desk):** one button, «✕ نامرتبط» (key `X`), sits in the post's head line and asks
  for the reason (§3c) before anything is saved. A post that is out shows only its struck-through number
  and a small ✕ in the list (reasons in the tooltip; Kawe, 2026-12-24: keep it minimal), skipped by "next open", and opens as a plain readable post with «ویرایش دلیل» and
  «برداشتن علامت». There is no «مرتبط» button (Kawe, 2026-12-24); `relevant` stays valid in the API and in old rows.
  Triangle codes already on it are kept and the card says so.

## 3c. Why a post is out («دلیل نامرتبط بودن»)

Morteza via Kawe, 2026-12-24: a bare "irrelevant" flag is not enough. Later an agent should be able to learn
which posts are out **and why**.

- **Reasons:** `EXCLUSION_REASONS` in `web/coding/server.js` is the only list (key, group, Persian label and
  hint, English label, definition). First version, drawn from the reasons already written for coder 3's
  uncoded Stage-4 posts; the team has not reviewed it yet.

| key | UI | group |
|---|---|---|
| `outside_aec` | بیرون از معماری و ساخت | topic |
| `no_ai` | بدون هوش مصنوعی | topic |
| `no_skill_angle` | بدون بحث مهارت | topic |
| `promotion` | تبلیغاتی | kind |
| `personal_news` | خبر شخصی | kind |
| `showcase` | نمایش کار | kind |
| `thin_content` | کم‌محتوا | kind |
| `other` | دلیل دیگر (note required) | other |

- **Data:** `coding_post_status.relevance_reasons TEXT[]` (one or more keys; NULL = no reason recorded) and
  `relevance_note TEXT` (optional, max 500). Added by `ensureReasonColumns`, which looks before it alters, so
  no table lock is taken once the columns exist. Keys are checked in the API, not by a DB constraint, so the
  list can grow. To retire a key, keep it readable; do not reuse it with another meaning.
- **API:** `PUT {api}/post-relevance` also takes `reasons` and `note`. 400 `bad_reason` for unknown keys, 400
  `missing_note` for `other` without a note. Any decision except `not_relevant` clears both. A call without
  reasons is still accepted, so tabs opened before the change keep working.
- **For an agent:** `GET {api}/export` returns `post_status[].relevance_reasons` / `relevance_note` and the
  list with definitions as `exclusion_reasons`.
- **UI:** `X`, then number keys `1`–`8` (several allowed), then `Enter` = save and go to the next post; `Esc`
  cancels and saves nothing. The post stays readable above the choices, with what coders 1–3 already noted
  (`No code: …`, `relevance_flag: No`) as a hint, never prefilled. The toast offers undo. «n بی‌دلیل» above the
  post list steps through posts marked out without a reason. A post nobody coded now counts as open until it
  gets a Triangle code or a reason, and opens with the reasons showing.

## 3d. Quieter desk (2026-12-24)

One line for post + relevance; the parts list became numbered buttons matching small numbers in the text; the
decision card sticks to the bottom; explanations moved behind «؟»; scroll positions survive every render.
Key `0` is now labelled «کد نمی‌خواهد» so it is not confused with an irrelevant post.

## 4. Checks

- `web/coding`: unit tests for the sentiment validation and routes (`server.test.js`).
- Studio: `npm test`, typecheck, build.
- Playwright against a mocked API: desk flow (1/2/3/N/0/Enter), tone save, Studio tone control.
- Kawe approves the Vercel preview (real DB) before merge.
