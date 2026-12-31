// Saintiment Team Qualitative Coding Studio API (Express on Vercel).
// Static UI lives in public/; every /api/coding* route except login requires the shared swipe_session cookie.
// Supports Stage 3 (/code -> /api/coding -> _saintiment_coding_db, 50 posts)
// and Stage 4 (/code-80 -> /api/coding-80 -> _saintiment_coding_80_db, 80 posts).
// Env: DATABASE_URL (or CODING_DATABASE_URL / CODING_80_DATABASE_URL), TEAM_PASSWORD, SESSION_SECRET.
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { neon } from '@neondatabase/serverless';
import { planAuthorSeeds } from './anon-seed.js';

const COOKIE = 'swipe_session';
const SESSION_DAYS = 30;
// Individual coders exist in both stages. Stage 4 adds coder 4, "مثلث" (Triangle): the team's joint
// consensus coding of the same 80 posts, with its own empty codebook (no Stage-3 carry-over).
const INDIVIDUAL_CODER_IDS = new Set([1, 2, 3]);
const CODER_80_IDS = new Set([1, 2, 3, 4]);
const CODING_50_DB = '_saintiment_coding_db';
const CODING_80_DB = '_saintiment_coding_80_db';
const THIS_FILE = fileURLToPath(import.meta.url);

function makeDbUrl(dbName, overrideEnv) {
  if (overrideEnv && process.env[overrideEnv]) return process.env[overrideEnv];
  const base = process.env.DATABASE_URL;
  if (!base) throw new Error('DATABASE_URL is not set');
  const u = new URL(base);
  u.pathname = `/${dbName}`;
  return u.toString();
}

const clients = new Map();
function getNeonClient(dbName, overrideEnv) {
  const key = `${dbName}:${overrideEnv || ''}`;
  if (!clients.has(key)) clients.set(key, neon(makeDbUrl(dbName, overrideEnv)));
  return clients.get(key);
}

const sql50 = () => getNeonClient(CODING_50_DB, 'CODING_DATABASE_URL');
const sql80 = () => getNeonClient(CODING_80_DB, 'CODING_80_DATABASE_URL');

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error('SESSION_SECRET is not set (min 16 chars)');
  return s;
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function makeToken() {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_DAYS * 864e5 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function validToken(token) {
  if (!token || !token.includes('.')) return false;
  const [payload, mac] = token.split('.');
  if (!safeEqual(mac, sign(payload))) return false;
  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString()).exp > Date.now();
  } catch {
    return false;
  }
}

function readCookie(req, name) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return decodeURIComponent(v.join('='));
  }
  return null;
}

function requireSession(req, res, next) {
  if (validToken(readCookie(req, COOKIE))) return next();
  res.status(401).json({ error: 'unauthorized' });
}

function makeCoderParser(ids) {
  return raw => {
    const n = Number(raw);
    return ids.has(n) ? n : null;
  };
}

function isDirectRun() {
  const entry = process.argv[1] && path.resolve(process.argv[1]);
  return Boolean(entry) && path.resolve(entry) === THIS_FILE;
}

// Optional multi-segment grouping: one shared code on several disjoint spans.
// Ensured once per database on first use so older Neon schemas stay readable.
const ensuredSegmentGroup = new Set();
async function ensureSegmentGroupColumn(sql, dbKey) {
  if (ensuredSegmentGroup.has(dbKey)) return;
  await sql`ALTER TABLE coding_highlights ADD COLUMN IF NOT EXISTS segment_group_id TEXT`;
  await sql`CREATE INDEX IF NOT EXISTS coding_hl_segment_group_idx ON coding_highlights (coder_id, segment_group_id) WHERE segment_group_id IS NOT NULL`;
  ensuredSegmentGroup.add(dbKey);
}

// Valence («والانس»; Saldaña's magnitude coding: + − 0 ±): the author's expressed stance toward the coded idea.
// One of four values per highlight row (= per code application), NULL = not set yet. Column name stays `sentiment`.
export const SENTIMENTS = ['positive', 'negative', 'neutral', 'mixed'];
/** undefined = not sent; null = clear; a valid value; or false = invalid. */
export function parseSentiment(raw) {
  if (raw === undefined) return undefined;
  if (raw === null || raw === '') return null;
  const v = String(raw).trim().toLowerCase();
  return SENTIMENTS.includes(v) ? v : false;
}
// Post relevance («ربط»): a coder's judgement that a whole post is (not) relevant to the study.
// Stored per coder on coding_post_status; NULL = not decided yet.
export const RELEVANCE = ['relevant', 'not_relevant'];
export function parseRelevance(raw) {
  if (raw === undefined) return undefined;
  if (raw === null || raw === '') return null;
  const v = String(raw).trim().toLowerCase();
  return RELEVANCE.includes(v) ? v : false;
}
const ensuredRelevance = new Set();
async function ensureRelevanceColumn(sql, dbKey) {
  if (ensuredRelevance.has(dbKey)) return;
  await sql`ALTER TABLE coding_post_status ADD COLUMN IF NOT EXISTS relevance TEXT`;
  const has = await sql`
    SELECT 1 FROM pg_constraint
    WHERE conname = 'coding_post_status_relevance_chk'
      AND conrelid = 'coding_post_status'::regclass`;
  if (!has.length) {
    await sql`
      ALTER TABLE coding_post_status
      ADD CONSTRAINT coding_post_status_relevance_chk
      CHECK (relevance IS NULL OR relevance IN ('relevant', 'not_relevant'))`;
  }
  ensuredRelevance.add(dbKey);
}
// Why a post is out of the study. This list is the single source: the review desk draws its choices
// from it and /export carries it, so a person or a coding agent can read each stored key.
// Stored as keys in coding_post_status.relevance_reasons (several allowed, list order), with an optional
// free-text relevance_note. No CHECK on the keys: the list may grow; retired keys must stay readable.
export const EXCLUSION_REASONS = [
  { key: 'outside_aec', group: 'topic', fa: 'بیرون از معماری و ساخت', hint_fa: 'نرم‌افزار، بازی، دیتاسنتر، صنعت دیگر',
    en: 'Outside AEC', definition: 'About another field (software, games, data centres, …) and gives no insight on skills that carries over to architecture, engineering or construction.' },
  { key: 'no_ai', group: 'topic', fa: 'بدون هوش مصنوعی', hint_fa: 'معماری هست، حرفی از AI نیست',
    en: 'No AI', definition: 'About AEC, but AI is absent or only mentioned in passing.' },
  { key: 'no_skill_angle', group: 'topic', fa: 'بدون بحث مهارت', hint_fa: 'AI هست؛ از مهارت، قضاوت یا نقش معمار نمی‌گوید',
    en: 'No skill angle', definition: 'About AI in AEC, but says nothing about skills, learning, judgment or the role of the professional.' },
  { key: 'promotion', group: 'kind', fa: 'تبلیغاتی', hint_fa: 'محصول، دوره، کارگاه، رویداد',
    en: 'Promotion', definition: 'Mainly sells or advertises a product, service, course, workshop or event.' },
  { key: 'personal_news', group: 'kind', fa: 'خبر شخصی', hint_fa: 'گواهی، فارغ‌التحصیلی، شغل تازه، تشکر',
    en: 'Personal news', definition: 'Announces a certificate, graduation, new job, thanks or greeting, with no view on the topic.' },
  { key: 'showcase', group: 'kind', fa: 'نمایش کار', hint_fa: 'رندر، تصویر یا پروژه، بدون نظر',
    en: 'Showcase', definition: 'Shows images, renders or a project without making a claim about practice or skills.' },
  { key: 'thin_content', group: 'kind', fa: 'کم‌محتوا', hint_fa: 'شعار، تیزر، فهرست، فقط لینک',
    en: 'Thin content', definition: 'Too little to code: a slogan, teaser, table of contents, list of prompts or tools, or only a link.' },
  { key: 'other', group: 'other', fa: 'دلیل دیگر', hint_fa: 'در یادداشت بنویسید',
    en: 'Other', definition: 'None of the above; the note says why.' },
];
const RELEVANCE_NOTE_MAX = 500;
/** Canonical list of reason keys (null when none are given), or false when any key is unknown. */
export function parseReasons(raw) {
  if (raw === undefined || raw === null) return null;
  if (!Array.isArray(raw)) return false;
  const keys = EXCLUSION_REASONS.map(r => r.key);
  if (raw.some(k => !keys.includes(k))) return false;
  return raw.length ? keys.filter(k => raw.includes(k)) : null;
}
const ensuredReasons = new Set();
async function ensureReasonColumns(sql, dbKey) {
  if (ensuredReasons.has(dbKey)) return;
  // Look first: ALTER TABLE takes an exclusive lock even when there is nothing to add.
  const have = await sql`
    SELECT attname FROM pg_attribute
    WHERE attrelid = 'coding_post_status'::regclass
      AND attname IN ('relevance_reasons', 'relevance_note') AND NOT attisdropped`;
  if (have.length < 2) {
    await sql`
      ALTER TABLE coding_post_status
      ADD COLUMN IF NOT EXISTS relevance_reasons TEXT[],
      ADD COLUMN IF NOT EXISTS relevance_note TEXT`;
  }
  ensuredReasons.add(dbKey);
}
const ensuredSentiment = new Set();
async function ensureSentimentColumn(sql, dbKey) {
  if (ensuredSentiment.has(dbKey)) return;
  await sql`ALTER TABLE coding_highlights ADD COLUMN IF NOT EXISTS sentiment TEXT`;
  const has = await sql`
    SELECT 1 FROM pg_constraint
    WHERE conname = 'coding_highlights_sentiment_chk'
      AND conrelid = 'coding_highlights'::regclass`;
  if (!has.length) {
    await sql`
      ALTER TABLE coding_highlights
      ADD CONSTRAINT coding_highlights_sentiment_chk
      CHECK (sentiment IS NULL OR sentiment IN ('positive', 'negative', 'neutral', 'mixed'))`;
  }
  ensuredSentiment.add(dbKey);
}

// Codebook («دفترچهٔ کد», Stage 4): one entry per consensus-coder («مثلث») code, keyed by coding_codes.id,
// so a code created, picked, renamed or merged in the desk/Studio shows up here on the next read.
// ref_no is the stable public index (C01, C02 …), given once in order of first appearance and never reused.
// No FK on purpose: when a code is merged or deleted its entry is archived, not lost.
export const CODEBOOK_FIELDS = ['description', 'inclusion', 'exclusion', 'example', 'notes'];
const CODEBOOK_FIELD_MAX = 4000;
const ensuredCodebook = new Set();
async function ensureCodebookSchema(sql, dbKey) {
  if (ensuredCodebook.has(dbKey)) return;
  await sql`
    CREATE TABLE IF NOT EXISTS codebook_entries (
      code_id BIGINT PRIMARY KEY,
      ref_no INT NOT NULL UNIQUE,
      label_snapshot TEXT,
      description TEXT NOT NULL DEFAULT '',
      inclusion TEXT NOT NULL DEFAULT '',
      exclusion TEXT NOT NULL DEFAULT '',
      example TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      merged_into BIGINT,
      archived_at TIMESTAMPTZ,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  // Draft texts for the empty fields ({description, inclusion, exclusion, example, example_from}).
  // Kept apart from the team's own text: a draft only becomes entry text when someone confirms or edits it.
  await sql`ALTER TABLE codebook_entries ADD COLUMN IF NOT EXISTS suggestions JSONB`;
  ensuredCodebook.add(dbKey);
}
/** Pick the codebook text fields present in a request body (trimmed, capped). */
export function pickCodebookFields(body) {
  const out = {};
  for (const f of CODEBOOK_FIELDS) {
    if (body && body[f] !== undefined && body[f] !== null) out[f] = String(body[f]).replace(/\r\n/g, '\n').trim().slice(0, CODEBOOK_FIELD_MAX);
  }
  return out;
}
/** Merge two entries' text: keep the target's text, fill its empty fields from the source. */
export function mergeCodebookText(target, source) {
  const out = {};
  for (const f of CODEBOOK_FIELDS) {
    const t = String(target?.[f] || '').trim();
    const s = String(source?.[f] || '').trim();
    out[f] = t || s;
  }
  return out;
}

// Display-only anonymization map (Option C). Seeded from author_name; never rewrites post_text.
const ensuredAnon = new Set();
async function seedAnonAuthors(sql) {
  const existing = await sql`SELECT count(*)::int AS n FROM coding_anon_entities`;
  if ((existing[0]?.n || 0) > 0) return { seeded: 0 };
  const posts = await sql`
    SELECT sample_id, author_name, author_type
    FROM coding_posts
    ORDER BY sample_id`;
  const plan = planAuthorSeeds(posts);
  for (const row of plan) {
    const inserted = await sql`
      INSERT INTO coding_anon_entities (entity_kind, code, linked_sample_authors)
      VALUES (${row.entity_kind}, ${row.code}, ${row.linked_sample_authors})
      ON CONFLICT (entity_kind, code) DO NOTHING
      RETURNING id`;
    const entityId = inserted[0]?.id;
    if (!entityId) continue;
    await sql`
      INSERT INTO coding_anon_aliases (entity_id, surface, match_mode)
      VALUES (${entityId}, ${row.surface}, 'exact')
      ON CONFLICT (entity_id, surface) DO NOTHING`;
  }
  return { seeded: plan.length };
}

async function ensureAnonSchema(sql, dbKey) {
  if (ensuredAnon.has(dbKey)) return;
  await sql`
    CREATE TABLE IF NOT EXISTS coding_anon_entities (
      id BIGSERIAL PRIMARY KEY,
      entity_kind TEXT NOT NULL CHECK (entity_kind IN ('person', 'org', 'loc', 'handle', 'other')),
      code TEXT NOT NULL,
      display_label TEXT,
      linked_sample_authors TEXT[] NOT NULL DEFAULT '{}',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (entity_kind, code)
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS coding_anon_aliases (
      id BIGSERIAL PRIMARY KEY,
      entity_id BIGINT NOT NULL REFERENCES coding_anon_entities(id) ON DELETE CASCADE,
      surface TEXT NOT NULL,
      match_mode TEXT NOT NULL DEFAULT 'exact' CHECK (match_mode IN ('exact', 'ci', 'regex')),
      UNIQUE (entity_id, surface)
    )`;
  await sql`CREATE INDEX IF NOT EXISTS coding_anon_aliases_entity_idx ON coding_anon_aliases (entity_id)`;
  await seedAnonAuthors(sql);
  ensuredAnon.add(dbKey);
}

async function carryCodebookOnMerge(sql, sourceId, targetId, sourceLabel) {
  const rows = await sql`
    SELECT code_id, description, inclusion, exclusion, example, notes, suggestions
    FROM codebook_entries WHERE code_id IN (${sourceId}, ${targetId})`;
  const src = rows.find(r => Number(r.code_id) === sourceId);
  const tgt = rows.find(r => Number(r.code_id) === targetId);
  if (!src) return;
  if (tgt) {
    const m = mergeCodebookText(tgt, src);
    // drafts follow the same rule as text: the target's own first, gaps filled from the source
    const drafts = src.suggestions || tgt.suggestions ? JSON.stringify({ ...src.suggestions, ...tgt.suggestions }) : null;
    await sql`
      UPDATE codebook_entries
      SET description = ${m.description}, inclusion = ${m.inclusion}, exclusion = ${m.exclusion},
          example = ${m.example}, notes = ${m.notes}, suggestions = ${drafts}::jsonb, updated_at = now()
      WHERE code_id = ${targetId}`;
  }
  await sql`
    UPDATE codebook_entries
    SET archived_at = now(), merged_into = ${targetId}, label_snapshot = ${sourceLabel ?? null}, updated_at = now()
    WHERE code_id = ${sourceId}`;
}

function createCodingRouter({ getSql, dbName, exportFilename, getPrevSql = null, coderIds = INDIVIDUAL_CODER_IDS, codebookCoder = null }) {
  const router = express.Router();
  const parseCoderId = makeCoderParser(coderIds);
  const parsePrevCoderId = makeCoderParser(INDIVIDUAL_CODER_IDS);
  router.use((req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });
  const readySql = async () => {
    const sql = getSql();
    await ensureSegmentGroupColumn(sql, dbName);
    await ensureSentimentColumn(sql, dbName);
    await ensureRelevanceColumn(sql, dbName);
    await ensureReasonColumns(sql, dbName);
    await ensureAnonSchema(sql, dbName);
    if (codebookCoder) await ensureCodebookSchema(sql, dbName);
    return sql;
  };

  router.post('/login', async (req, res) => {
    const expected = process.env.TEAM_PASSWORD;
    if (!expected) return res.status(500).json({ error: 'TEAM_PASSWORD is not set' });
    const given = String(req.body?.password || '');
    if (!safeEqual(given, expected)) {
      await new Promise(r => setTimeout(r, 600));
      return res.status(401).json({ error: 'wrong_password' });
    }
    const secure = req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : '';
    res.set(
      'Set-Cookie',
      `${COOKIE}=${makeToken()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_DAYS * 86400}${secure}`
    );
    res.json({ ok: true });
  });

  router.post('/logout', (req, res) => {
    res.set('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
    res.json({ ok: true });
  });

  router.get('/me', requireSession, (req, res) => res.json({ ok: true }));

  router.get('/coders', requireSession, async (req, res, next) => {
    try {
      const sql = getSql();
      const rows = await sql`
        SELECT c.id, c.name, c.name_en,
               (SELECT count(*)::int FROM coding_posts) AS total_posts,
               (SELECT count(*)::int FROM coding_post_status s WHERE s.coder_id = c.id AND s.is_coded) AS coded_count,
               (SELECT count(*)::int FROM coding_codes cd WHERE cd.coder_id = c.id) AS codes_count,
               (SELECT count(*)::int FROM coding_highlights h WHERE h.coder_id = c.id) AS highlights_count,
               (SELECT max(s.updated_at) FROM coding_post_status s WHERE s.coder_id = c.id) AS last_activity
        FROM coders c
        ORDER BY c.id`;
      res.json({ coders: rows });
    } catch (e) {
      next(e);
    }
  });

  router.get('/workspace', requireSession, async (req, res, next) => {
    const coderId = parseCoderId(req.query.coder);
    if (!coderId) return res.status(400).json({ error: 'bad_coder' });
    try {
      const sql = await readySql();
      const [posts, externalSources, themes, codes, highlights, postStatus, anonEntities, anonAliases] = await Promise.all([
        // Blind post projection: omits reviewer_set, matched_families, matched_query_codes
        sql`
          SELECT sample_id, source_post_id, posted_at, post_text, text_chars,
                 author_type, author_name, author_headline, post_url,
                 reactions, comments, shares,
                 has_external_link, external_url_count, newsletter_title, newsletter_url
          FROM coding_posts
          ORDER BY sample_id`,
        sql`
          SELECT id, sample_id, source_kind, original_url, resolved_url, domain,
                 title, extracted_text, extracted_chars, fetch_status, http_status
          FROM coding_external_sources
          ORDER BY sample_id, id`,
        sql`
          SELECT id, name, sort_order, created_at
          FROM coding_themes
          WHERE coder_id = ${coderId}
          ORDER BY sort_order, id`,
        sql`
          SELECT id, label, color_idx, theme_id, created_at, updated_at
          FROM coding_codes
          WHERE coder_id = ${coderId}
          ORDER BY created_at, id`,
        sql`
          SELECT id, sample_id, source, external_source_id, paragraph_idx,
                 start_offset, end_offset, quote, code_id, segment_group_id, sentiment,
                 created_at, updated_at
          FROM coding_highlights
          WHERE coder_id = ${coderId}
          ORDER BY sample_id, source, paragraph_idx, start_offset, id`,
        sql`
          SELECT sample_id, is_coded, link_reviewed, coder_notes, relevance, relevance_reasons, relevance_note, updated_at
          FROM coding_post_status
          WHERE coder_id = ${coderId}`,
        sql`
          SELECT id, entity_kind, code, display_label, linked_sample_authors, created_at, updated_at
          FROM coding_anon_entities
          ORDER BY entity_kind, code`,
        sql`
          SELECT id, entity_id, surface, match_mode
          FROM coding_anon_aliases
          ORDER BY entity_id, id`,
      ]);
      res.json({
        coder_id: coderId,
        posts,
        external_sources: externalSources,
        themes,
        codes,
        highlights,
        post_status: postStatus,
        anon_entities: anonEntities,
        anon_aliases: anonAliases,
      });
    } catch (e) {
      next(e);
    }
  });

  router.post('/codes', requireSession, async (req, res, next) => {
    const coderId = parseCoderId(req.body?.coder_id);
    const label = String(req.body?.label || '').trim().slice(0, 120);
    const colorIdx = Math.min(6, Math.max(1, Number(req.body?.color_idx) || 1));
    const themeId = req.body?.theme_id ? Number(req.body.theme_id) : null;
    if (!coderId) return res.status(400).json({ error: 'bad_coder' });
    if (!label) return res.status(400).json({ error: 'missing_label' });
    try {
      const sql = getSql();
      const existing = await sql`
        SELECT id, label, color_idx, theme_id, created_at, updated_at
        FROM coding_codes
        WHERE coder_id = ${coderId} AND lower(label) = lower(${label})
        LIMIT 1`;
      if (existing.length) return res.json({ ok: true, code: existing[0], existed: true });

      const rows = await sql`
        INSERT INTO coding_codes (coder_id, label, color_idx, theme_id)
        VALUES (${coderId}, ${label}, ${colorIdx}, ${themeId})
        RETURNING id, label, color_idx, theme_id, created_at, updated_at`;
      res.json({ ok: true, code: rows[0], existed: false });
    } catch (e) {
      next(e);
    }
  });

  router.patch('/codes/:id', requireSession, async (req, res, next) => {
    const codeId = Number(req.params.id);
    const coderId = parseCoderId(req.body?.coder_id);
    if (!codeId || !coderId) return res.status(400).json({ error: 'bad_request' });
    try {
      const sql = getSql();
      const currentRows = await sql`
        SELECT id, label, color_idx, theme_id
        FROM coding_codes
        WHERE id = ${codeId} AND coder_id = ${coderId}`;
      if (!currentRows.length) return res.status(404).json({ error: 'not_found' });
      const cur = currentRows[0];

      const label = req.body?.label !== undefined ? String(req.body.label).trim().slice(0, 120) : cur.label;
      if (!label) return res.status(400).json({ error: 'missing_label' });
      const colorIdx = req.body?.color_idx !== undefined
        ? Math.min(6, Math.max(1, Number(req.body.color_idx) || 1))
        : cur.color_idx;
      const themeId = req.body?.theme_id === undefined
        ? cur.theme_id
        : (req.body.theme_id === null ? null : Number(req.body.theme_id));

      const updated = await sql`
        UPDATE coding_codes
        SET label = ${label}, color_idx = ${colorIdx}, theme_id = ${themeId}, updated_at = now()
        WHERE id = ${codeId} AND coder_id = ${coderId}
        RETURNING id, label, color_idx, theme_id, created_at, updated_at`;
      res.json({ ok: true, code: updated[0] });
    } catch (e) {
      // Another code of this coder already has the label: the UI offers a merge instead.
      if (/duplicate key|unique/i.test(String(e.message))) return res.status(409).json({ error: 'label_taken' });
      next(e);
    }
  });

  router.post('/codes/:id/merge', requireSession, async (req, res, next) => {
    const sourceId = Number(req.params.id);
    const coderId = parseCoderId(req.body?.coder_id);
    const targetId = Number(req.body?.target_code_id);
    if (!sourceId || !coderId || !targetId || sourceId === targetId) {
      return res.status(400).json({ error: 'bad_request' });
    }
    try {
      const sql = await readySql();
      const found = await sql`
        SELECT id, label FROM coding_codes
        WHERE coder_id = ${coderId} AND id IN (${sourceId}, ${targetId})`;
      if (found.length !== 2) return res.status(404).json({ error: 'not_found' });
      if (codebookCoder && coderId === codebookCoder) {
        await carryCodebookOnMerge(sql, sourceId, targetId, found.find(r => Number(r.id) === sourceId)?.label);
      }

      const moved = await sql`
        UPDATE coding_highlights
        SET code_id = ${targetId}, updated_at = now()
        WHERE coder_id = ${coderId} AND code_id = ${sourceId}
        RETURNING id`;
      await sql`
        DELETE FROM coding_codes
        WHERE id = ${sourceId} AND coder_id = ${coderId}`;

      res.json({ ok: true, moved_count: moved.length, source_id: sourceId, target_code_id: targetId });
    } catch (e) {
      next(e);
    }
  });

  router.delete('/codes/:id', requireSession, async (req, res, next) => {
    const codeId = Number(req.params.id);
    const coderId = parseCoderId(req.query.coder ?? req.body?.coder_id);
    if (!codeId || !coderId) return res.status(400).json({ error: 'bad_request' });
    try {
      const sql = await readySql();
      const rows = await sql`
        DELETE FROM coding_codes
        WHERE id = ${codeId} AND coder_id = ${coderId}
        RETURNING id, label`;
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      if (codebookCoder && coderId === codebookCoder) {
        await sql`
          UPDATE codebook_entries
          SET archived_at = now(), label_snapshot = ${rows[0].label}, updated_at = now()
          WHERE code_id = ${codeId}`;
      }
      res.json({ ok: true, id: codeId });
    } catch (e) {
      next(e);
    }
  });

  router.post('/themes', requireSession, async (req, res, next) => {
    const coderId = parseCoderId(req.body?.coder_id);
    const name = String(req.body?.name || '').trim().slice(0, 120);
    if (!coderId || !name) return res.status(400).json({ error: 'bad_request' });
    try {
      const sql = getSql();
      const rows = await sql`
        INSERT INTO coding_themes (coder_id, name)
        VALUES (${coderId}, ${name})
        ON CONFLICT (coder_id, name) DO UPDATE SET name = EXCLUDED.name
        RETURNING id, name, sort_order, created_at`;
      res.json({ ok: true, theme: rows[0] });
    } catch (e) {
      next(e);
    }
  });

  router.delete('/themes/:id', requireSession, async (req, res, next) => {
    const themeId = Number(req.params.id);
    const coderId = parseCoderId(req.query.coder ?? req.body?.coder_id);
    if (!themeId || !coderId) return res.status(400).json({ error: 'bad_request' });
    try {
      const sql = getSql();
      const rows = await sql`
        DELETE FROM coding_themes
        WHERE id = ${themeId} AND coder_id = ${coderId}
        RETURNING id`;
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      res.json({ ok: true, id: themeId });
    } catch (e) {
      next(e);
    }
  });

  router.post('/highlights', requireSession, async (req, res, next) => {
    const coderId = parseCoderId(req.body?.coder_id);
    const sampleId = String(req.body?.sample_id || '').trim();
    const source = req.body?.source === 'external' ? 'external' : 'post';
    const extSourceId = req.body?.external_source_id ? Number(req.body.external_source_id) : null;
    const pIdx = Number(req.body?.paragraph_idx ?? 0);
    const startOffset = Number(req.body?.start_offset ?? 0);
    const endOffset = Number(req.body?.end_offset ?? 0);
    const quote = String(req.body?.quote || '').slice(0, 2000);
    const codeId = Number(req.body?.code_id);
    const rawGroup = req.body?.segment_group_id;
    const segmentGroupId = rawGroup == null || rawGroup === ''
      ? null
      : String(rawGroup).slice(0, 64);
    if (!coderId || !sampleId || !codeId || !quote) return res.status(400).json({ error: 'bad_request' });
    const sentiment = parseSentiment(req.body?.sentiment);
    if (sentiment === false) return res.status(400).json({ error: 'bad_sentiment' });

    try {
      const sql = await readySql();
      const existing = await sql`
        SELECT id, sample_id, source, external_source_id, paragraph_idx,
               start_offset, end_offset, quote, code_id, segment_group_id, sentiment,
               created_at, updated_at
        FROM coding_highlights
        WHERE coder_id = ${coderId}
          AND sample_id = ${sampleId}
          AND source = ${source}
          AND paragraph_idx = ${pIdx}
          AND start_offset = ${startOffset}
          AND end_offset = ${endOffset}
          AND code_id = ${codeId}
          AND segment_group_id IS NOT DISTINCT FROM ${segmentGroupId}
        LIMIT 1`;
      if (existing.length) {
        // null here means "not set yet" (Studio sends it with every new code): it must not wipe a valence already given.
        if (sentiment && existing[0].sentiment !== sentiment) {
          const upd = await sql`
            UPDATE coding_highlights SET sentiment = ${sentiment}, updated_at = now()
            WHERE id = ${existing[0].id} AND coder_id = ${coderId}
            RETURNING id, sample_id, source, external_source_id, paragraph_idx,
                      start_offset, end_offset, quote, code_id, segment_group_id, sentiment,
                      created_at, updated_at`;
          return res.json({ ok: true, highlight: upd[0] || existing[0], existed: true });
        }
        return res.json({ ok: true, highlight: existing[0], existed: true });
      }

      const rows = await sql`
        INSERT INTO coding_highlights (
          coder_id, sample_id, source, external_source_id,
          paragraph_idx, start_offset, end_offset, quote, code_id, segment_group_id, sentiment
        )
        SELECT ${coderId}, ${sampleId}, ${source}, ${extSourceId},
               ${pIdx}, ${startOffset}, ${endOffset}, ${quote}, c.id, ${segmentGroupId}, ${sentiment ?? null}
        FROM coding_codes c
        WHERE c.id = ${codeId} AND c.coder_id = ${coderId}
        RETURNING id, sample_id, source, external_source_id, paragraph_idx,
                  start_offset, end_offset, quote, code_id, segment_group_id, sentiment,
                  created_at, updated_at`;
      if (!rows.length) return res.status(404).json({ error: 'bad_code' });
      res.json({ ok: true, highlight: rows[0], existed: false });
    } catch (e) {
      next(e);
    }
  });

  router.patch('/highlights/:id', requireSession, async (req, res, next) => {
    const hlId = Number(req.params.id);
    const coderId = parseCoderId(req.body?.coder_id);
    const hasCode = req.body?.code_id !== undefined && req.body?.code_id !== null;
    const codeId = hasCode ? Number(req.body.code_id) : null;
    const sentiment = parseSentiment(req.body?.sentiment);
    if (!hlId || !coderId) return res.status(400).json({ error: 'bad_request' });
    if (sentiment === false) return res.status(400).json({ error: 'bad_sentiment' });
    if (hasCode && !codeId) return res.status(400).json({ error: 'bad_request' });
    // joining a saved highlight to others under one code (same key = one shared code); null separates it
    const rawGroup = req.body?.segment_group_id;
    const hasGroup = rawGroup !== undefined;
    const groupId = rawGroup == null || rawGroup === '' ? null : String(rawGroup).slice(0, 64);
    if (!hasCode && !hasGroup && sentiment === undefined) return res.status(400).json({ error: 'bad_request' });
    try {
      const sql = await readySql();
      let rows;
      if (hasCode) {
        rows = await sql`
          UPDATE coding_highlights h
          SET code_id = c.id,
              sentiment = CASE WHEN ${sentiment !== undefined} THEN ${sentiment ?? null} ELSE h.sentiment END,
              segment_group_id = CASE WHEN ${hasGroup} THEN ${groupId} ELSE h.segment_group_id END,
              updated_at = now()
          FROM coding_codes c
          WHERE h.id = ${hlId} AND h.coder_id = ${coderId}
            AND c.id = ${codeId} AND c.coder_id = ${coderId}
          RETURNING h.id, h.sample_id, h.source, h.external_source_id, h.paragraph_idx,
                  h.start_offset, h.end_offset, h.quote, h.code_id, h.segment_group_id, h.sentiment,
                  h.created_at, h.updated_at`;
      } else {
        rows = await sql`
          UPDATE coding_highlights h
          SET sentiment = CASE WHEN ${sentiment !== undefined} THEN ${sentiment ?? null} ELSE h.sentiment END,
              segment_group_id = CASE WHEN ${hasGroup} THEN ${groupId} ELSE h.segment_group_id END,
              updated_at = now()
          WHERE h.id = ${hlId} AND h.coder_id = ${coderId}
          RETURNING h.id, h.sample_id, h.source, h.external_source_id, h.paragraph_idx,
                  h.start_offset, h.end_offset, h.quote, h.code_id, h.segment_group_id, h.sentiment,
                  h.created_at, h.updated_at`;
      }
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      res.json({ ok: true, highlight: rows[0] });
    } catch (e) {
      next(e);
    }
  });

  router.delete('/highlights/:id', requireSession, async (req, res, next) => {
    const hlId = Number(req.params.id);
    const coderId = parseCoderId(req.query.coder ?? req.body?.coder_id);
    if (!hlId || !coderId) return res.status(400).json({ error: 'bad_request' });
    try {
      const sql = getSql();
      const rows = await sql`
        DELETE FROM coding_highlights
        WHERE id = ${hlId} AND coder_id = ${coderId}
        RETURNING id`;
      if (!rows.length) return res.status(404).json({ error: 'not_found' });
      res.json({ ok: true, id: hlId });
    } catch (e) {
      next(e);
    }
  });

  router.put('/post-status', requireSession, async (req, res, next) => {
    const coderId = parseCoderId(req.body?.coder_id);
    const sampleId = String(req.body?.sample_id || '').trim();
    if (!coderId || !sampleId) return res.status(400).json({ error: 'bad_request' });
    const isCoded = Boolean(req.body?.is_coded);
    const linkReviewed = Boolean(req.body?.link_reviewed);
    const coderNotes = String(req.body?.coder_notes || '').slice(0, 4000);
    try {
      const sql = getSql();
      const rows = await sql`
        INSERT INTO coding_post_status (coder_id, sample_id, is_coded, link_reviewed, coder_notes)
        VALUES (${coderId}, ${sampleId}, ${isCoded}, ${linkReviewed}, ${coderNotes})
        ON CONFLICT (coder_id, sample_id) DO UPDATE
          SET is_coded = EXCLUDED.is_coded,
              link_reviewed = EXCLUDED.link_reviewed,
              coder_notes = EXCLUDED.coder_notes,
              updated_at = now()
        RETURNING sample_id, is_coded, link_reviewed, coder_notes, updated_at`;
      res.json({ ok: true, status: rows[0] });
    } catch (e) {
      next(e);
    }
  });

  // Only touches the relevance columns; is_coded / link_reviewed / coder_notes of an existing row are kept.
  router.put('/post-relevance', requireSession, async (req, res, next) => {
    const coderId = parseCoderId(req.body?.coder_id);
    const sampleId = String(req.body?.sample_id || '').trim();
    const relevance = parseRelevance(req.body?.relevance);
    if (!coderId || !sampleId || relevance === undefined) return res.status(400).json({ error: 'bad_request' });
    if (relevance === false) return res.status(400).json({ error: 'bad_relevance' });
    // Reasons and note only describe an exclusion; any other decision clears them.
    const out = relevance === 'not_relevant';
    const reasons = out ? parseReasons(req.body?.reasons) : null;
    const note = (out && String(req.body?.note ?? '').trim().slice(0, RELEVANCE_NOTE_MAX)) || null;
    if (reasons === false) return res.status(400).json({ error: 'bad_reason' });
    if (reasons?.includes('other') && !note) return res.status(400).json({ error: 'missing_note' });
    try {
      const sql = await readySql();
      const post = await sql`SELECT 1 FROM coding_posts WHERE sample_id = ${sampleId}`;
      if (!post.length) return res.status(404).json({ error: 'not_found' });
      const rows = await sql`
        INSERT INTO coding_post_status (coder_id, sample_id, relevance, relevance_reasons, relevance_note)
        VALUES (${coderId}, ${sampleId}, ${relevance}, ${reasons}::text[], ${note})
        ON CONFLICT (coder_id, sample_id) DO UPDATE
          SET relevance = EXCLUDED.relevance,
              relevance_reasons = EXCLUDED.relevance_reasons,
              relevance_note = EXCLUDED.relevance_note,
              updated_at = now()
        RETURNING sample_id, is_coded, link_reviewed, coder_notes, relevance, relevance_reasons, relevance_note, updated_at`;
      res.json({ ok: true, status: rows[0] });
    } catch (e) {
      next(e);
    }
  });

  if (getPrevSql) {
    router.post('/sync-codebook', requireSession, async (req, res, next) => {
      // Only individual coders had a Stage-3 codebook; the consensus coder starts empty on purpose.
      const coderId = parsePrevCoderId(req.body?.coder_id);
      if (!coderId) return res.status(400).json({ error: 'bad_coder' });
      try {
        const prevSql = getPrevSql();
        const sql = getSql();
        const [srcThemes, srcCodes] = await Promise.all([
          prevSql`
            SELECT id, name, sort_order
            FROM coding_themes
            WHERE coder_id = ${coderId}
            ORDER BY sort_order, id`,
          prevSql`
            SELECT c.id, c.label, c.color_idx, c.theme_id, count(h.id)::int AS usage_cnt
            FROM coding_codes c
            LEFT JOIN coding_highlights h ON h.code_id = c.id
            WHERE c.coder_id = ${coderId}
            GROUP BY c.id, c.label, c.color_idx, c.theme_id
            ORDER BY usage_cnt DESC, c.id ASC`,
        ]);

        const srcThemeNameById = new Map(srcThemes.map(t => [Number(t.id), String(t.name)]));
        let addedThemes = 0;
        for (const t of srcThemes) {
          const ins = await sql`
            INSERT INTO coding_themes (coder_id, name, sort_order)
            VALUES (${coderId}, ${t.name}, ${Number(t.sort_order) || 0})
            ON CONFLICT (coder_id, name) DO NOTHING
            RETURNING id`;
          if (ins.length) addedThemes += 1;
        }

        const targetThemes = await sql`
          SELECT id, name, sort_order, created_at
          FROM coding_themes
          WHERE coder_id = ${coderId}
          ORDER BY sort_order, id`;
        const targetThemeIdByName = new Map(targetThemes.map(t => [String(t.name), Number(t.id)]));

        let addedCodes = 0;
        for (const c of srcCodes) {
          const themeName = c.theme_id != null ? srcThemeNameById.get(Number(c.theme_id)) : null;
          const targetThemeId = themeName ? (targetThemeIdByName.get(themeName) ?? null) : null;
          const ins = await sql`
            INSERT INTO coding_codes (coder_id, label, color_idx, theme_id)
            VALUES (${coderId}, ${c.label}, ${Math.min(6, Math.max(1, Number(c.color_idx) || 1))}, ${targetThemeId})
            ON CONFLICT (coder_id, label) DO NOTHING
            RETURNING id`;
          if (ins.length) addedCodes += 1;
        }

        const codes = await sql`
          SELECT id, label, color_idx, theme_id, created_at, updated_at
          FROM coding_codes
          WHERE coder_id = ${coderId}
          ORDER BY created_at, id`;

        res.json({ ok: true, added_themes: addedThemes, added_codes: addedCodes, themes: targetThemes, codes });
      } catch (e) {
        next(e);
      }
    });
  }

  if (codebookCoder) {
    // Live codebook of the consensus coder. Creates missing entries (new codes) on read.
    router.get('/codebook', requireSession, async (req, res, next) => {
      try {
        const sql = await readySql();
        try {
          await sql`
            INSERT INTO codebook_entries (code_id, ref_no, label_snapshot)
            SELECT c.id,
                   (SELECT coalesce(max(ref_no), 0) FROM codebook_entries)
                     + row_number() OVER (ORDER BY c.created_at, c.id),
                   c.label
            FROM coding_codes c
            WHERE c.coder_id = ${codebookCoder}
              AND NOT EXISTS (SELECT 1 FROM codebook_entries e WHERE e.code_id = c.id)
            ON CONFLICT DO NOTHING`;
        } catch (e) {
          // Two readers numbering new codes at once: one wins, the other picks them up next read.
          if (!/duplicate key|unique/i.test(String(e.message))) throw e;
        }
        const [entries, archived] = await Promise.all([
          sql`
            SELECT e.code_id, e.ref_no, c.label, c.color_idx, c.theme_id,
                   e.description, e.inclusion, e.exclusion, e.example, e.notes, e.suggestions,
                   e.created_at, e.updated_at
            FROM codebook_entries e
            JOIN coding_codes c ON c.id = e.code_id AND c.coder_id = ${codebookCoder}
            ORDER BY e.ref_no`,
          sql`
            SELECT code_id, ref_no, label_snapshot, merged_into, archived_at,
                   description, inclusion, exclusion, example, notes
            FROM codebook_entries
            WHERE archived_at IS NOT NULL
            ORDER BY ref_no`,
        ]);
        res.json({ coder_id: codebookCoder, entries, archived });
      } catch (e) {
        next(e);
      }
    });

    // Save one or more text fields of an entry. Only the fields sent are written, so two people
    // editing different fields of the same code don't overwrite each other.
    router.patch('/codebook/:codeId', requireSession, async (req, res, next) => {
      const codeId = Number(req.params.codeId);
      const f = pickCodebookFields(req.body);
      if (!codeId || !Object.keys(f).length) return res.status(400).json({ error: 'bad_request' });
      const cleared = Object.keys(f).filter(k => !f[k]); // emptying a field also discards its draft, or the draft would come back
      try {
        const sql = await readySql();
        const rows = await sql`
          UPDATE codebook_entries e
          SET description = coalesce(${f.description ?? null}, e.description),
              inclusion = coalesce(${f.inclusion ?? null}, e.inclusion),
              exclusion = coalesce(${f.exclusion ?? null}, e.exclusion),
              example = coalesce(${f.example ?? null}, e.example),
              notes = coalesce(${f.notes ?? null}, e.notes),
              suggestions = e.suggestions - ${cleared}::text[],
              updated_at = now()
          FROM coding_codes c
          WHERE e.code_id = ${codeId} AND c.id = e.code_id AND c.coder_id = ${codebookCoder}
          RETURNING e.code_id, e.ref_no, c.label, e.description, e.inclusion, e.exclusion,
                    e.example, e.notes, e.updated_at`;
        if (!rows.length) return res.status(404).json({ error: 'not_found' });
        res.json({ ok: true, entry: rows[0] });
      } catch (e) {
        next(e);
      }
    });
  }

  router.get('/export', requireSession, async (req, res, next) => {
    try {
      const sql = await readySql();
      const [coders, posts, externalSources, themes, codes, highlights, statuses, anonEntities, anonAliases] = await Promise.all([
        sql`SELECT id, name, name_en FROM coders ORDER BY id`,
        sql`SELECT * FROM coding_posts ORDER BY sample_id`,
        sql`SELECT * FROM coding_external_sources ORDER BY sample_id, id`,
        sql`SELECT * FROM coding_themes ORDER BY coder_id, sort_order, id`,
        sql`SELECT * FROM coding_codes ORDER BY coder_id, id`,
        sql`SELECT * FROM coding_highlights ORDER BY coder_id, sample_id, id`,
        sql`SELECT * FROM coding_post_status ORDER BY coder_id, sample_id`,
        sql`SELECT * FROM coding_anon_entities ORDER BY entity_kind, code`,
        sql`SELECT * FROM coding_anon_aliases ORDER BY entity_id, id`,
      ]);
      res.set('Content-Disposition', `attachment; filename="${exportFilename}"`);
      res.json({
        project: 'Saintiment',
        database: dbName,
        exported_at: new Date().toISOString(),
        coders,
        posts,
        external_sources: externalSources,
        themes,
        codes,
        highlights,
        post_status: statuses,
        exclusion_reasons: EXCLUSION_REASONS,
        anon_entities: anonEntities,
        anon_aliases: anonAliases,
      });
    } catch (e) {
      next(e);
    }
  });

  router.use((req, res) => res.status(404).json({ error: 'not_found' }));
  return router;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

app.use('/api/coding', createCodingRouter({
  getSql: sql50,
  dbName: CODING_50_DB,
  exportFilename: 'saintiment_coding_50_export.json',
  getPrevSql: null,
}));

app.use('/api/coding-80', createCodingRouter({
  getSql: sql80,
  dbName: CODING_80_DB,
  exportFilename: 'saintiment_coding_80_export.json',
  getPrevSql: sql50,
  coderIds: CODER_80_IDS,
  codebookCoder: 4,
}));

const PUBLIC_DIR = path.join(path.dirname(THIS_FILE), 'public');
const FONTS_STATIC = express.static(path.join(PUBLIC_DIR, 'fonts'), {
  maxAge: '7d',
  setHeaders: (res, file) => { if (file.endsWith('.css')) res.set('Cache-Control', 'no-cache'); },
});
app.use('/code/fonts', FONTS_STATIC);
app.use('/code/fonts', (req, res) => res.status(404).end());
app.use('/code-80/fonts', FONTS_STATIC);
app.use('/code-80/fonts', (req, res) => res.status(404).end());

const HTML_HEADERS = { 'Cache-Control': 'no-store, max-age=0' };
const noStoreHtml = (res, file) => { if (file.endsWith('.html')) res.set(HTML_HEADERS); };
const sendHtml = (res, name) => res.sendFile(path.join(PUBLIC_DIR, name), { headers: HTML_HEADERS, etag: false, lastModified: false });

for (const base of ['/code', '/code-80']) {
  app.get([`${base}/compare`, `${base}/compare/`], (req, res) => sendHtml(res, 'compare.html'));
  app.get(`${base}/compare.html`, (req, res) => res.redirect(301, `${base}/compare`));
  app.get([`${base}/codes`, `${base}/codes/`], (req, res) => sendHtml(res, 'codes.html'));
  app.get([`${base}/review`, `${base}/review/`], (req, res) => sendHtml(res, 'review.html'));
  app.get([`${base}/space`, `${base}/space/`], (req, res) => sendHtml(res, 'space.html'));
  app.get(`${base}/space.html`, (req, res) => res.redirect(301, `${base}/space`));
  app.get([`${base}/codebook`, `${base}/codebook/`], (req, res) => sendHtml(res, 'codebook.html'));
  app.use(base, express.static(PUBLIC_DIR, { maxAge: 0, setHeaders: noStoreHtml }));
}

app.use(express.static(PUBLIC_DIR, { maxAge: 0, setHeaders: noStoreHtml }));
app.get(['/code-80', '/code-80/{*splat}'], (req, res) => sendHtml(res, 'index.html'));
app.get(['/code', '/code/{*splat}', '/{*splat}'], (req, res) => sendHtml(res, 'index.html'));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'server_error', message: String(err.message || err) });
});

if (!process.env.VERCEL && isDirectRun()) {
  const port = Number(process.env.PORT || 3001);
  app.listen(port, () => console.log(`Coding studio on http://localhost:${port}/code and /code-80`));
}

export default app;
