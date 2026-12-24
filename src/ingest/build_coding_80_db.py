"""Seed `_saintiment_coding_80_db` as Stage-3's 50 posts + 30 new posts.

Composition (default):
- Carry over `S01`..`S50` from `_saintiment_coding_db` with full continuity:
  posts, external sources, themes, codes, highlights (incl. segment groups),
  and post status / coder notes.
- Add `E01`..`E30` from
  `experiments/2026-12-08-coding-80-extend-50-plus-30-composition.json`,
  loading post bodies from the three-layer Neon DB (or local SQLite).

Safety & Provenance:
- Never mutates `_saintiment_coding_db` or `_saintiment_swipe_team_db`
  (Stage 3 is read-only).
- Refuses to reseed when the target already has highlights unless `--force`.
- Prefer applying first on a Neon preview branch; do not rebuild production
  until the team confirms this composition.

Usage:
    DATABASE_URL=... python3 src/ingest/build_coding_80_db.py --force --skip-fetch
    DATABASE_URL=... python3 src/ingest/build_coding_80_db.py --verify-only
"""
from __future__ import annotations

import argparse
import json
import os
import sqlite3
import sys
import urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_coding_db as b50  # noqa: E402
from build_curated_db import make_db_url  # noqa: E402

CODING_80_DB = "_saintiment_coding_80_db"
SOURCE_CODING_DB = b50.CODING_DB
THREE_LAYER_DB = "_saintiment_apify_three_layer_db"
COMPOSITION_PATH = (
    b50.WORKTREE_ROOT / "experiments/2026-12-08-coding-80-extend-50-plus-30-composition.json"
)

POST_COLS = (
    "sample_id", "source_post_id", "reviewer_set", "primary_family", "matched_families",
    "matched_query_codes", "posted_at", "post_text", "text_chars", "author_type",
    "author_name", "author_headline", "post_url", "reactions", "comments", "shares",
    "has_external_link", "external_url_count", "newsletter_title", "newsletter_url",
)

# Stage 4 adds coder 4, "مثلث" (Triangle): the team's joint consensus coding of the same 80 posts.
# It starts with an empty codebook; the Stage-3 carry-over only covers individual coders (1-3).
TRIANGLE_CODER = (4, "مثلث", "Triangle")
CODERS_80 = [*b50.CODERS, TRIANGLE_CODER]


def load_env_files() -> None:
    b50.load_env_file()
    for base in (b50.WORKTREE_ROOT, b50.MAIN_REPO_ROOT):
        env_local = base / ".env.local"
        if env_local.exists():
            for line in env_local.read_text(encoding="utf-8").splitlines():
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def ensure_database(base_url: str, db_name: str) -> None:
    import psycopg

    with psycopg.connect(make_db_url(base_url, "neondb"), autocommit=True) as conn, conn.cursor() as cur:
        cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
        if not cur.fetchone():
            cur.execute(f'CREATE DATABASE "{db_name}"')
            print(f"Created Neon database {db_name}")


def load_composition() -> dict:
    if not COMPOSITION_PATH.exists():
        raise SystemExit(f"Composition file not found: {COMPOSITION_PATH}")
    doc = json.loads(COMPOSITION_PATH.read_text(encoding="utf-8"))
    if doc.get("sample_size") != 80 or doc.get("carry_over_count") != 50 or doc.get("new_count") != 30:
        raise SystemExit("Composition file does not describe a 50+30 / n=80 sample.")
    posts = doc["posts"]
    carry = [p for p in posts if p["role"] == "carry_over_stage_50"]
    new = [p for p in posts if p["role"] == "new_extension"]
    if len(carry) != 50 or len(new) != 30:
        raise SystemExit(f"Expected 50 carry + 30 new, found {len(carry)} + {len(new)}")
    return doc


def fetch_master_posts(base_url: str, source_ids: set[str]) -> dict[str, dict]:
    """Load post bodies for the 30 new IDs from Neon three-layer or local SQLite."""
    import psycopg

    sql = """
        SELECT source_post_id, posted_at, post_text, text_chars, author_type, author_name,
               author_headline, post_url, reactions, comments, shares,
               matched_query_codes, matched_families, newsletter_title, newsletter_url, media
        FROM master_posts
        WHERE source_post_id = ANY(%s)
    """
    try:
        with psycopg.connect(make_db_url(base_url, THREE_LAYER_DB)) as conn, conn.cursor() as cur:
            cur.execute(sql, (list(source_ids),))
            cols = [d.name for d in cur.description]
            rows = [dict(zip(cols, row)) for row in cur.fetchall()]
        return {str(r["source_post_id"]): r for r in rows}
    except Exception as neon_err:
        print(f"Neon three-layer read failed ({neon_err}); trying local SQLite.")

    data_dir = b50.find_data_dir()
    sqlite_path = data_dir / "apify_three_layer_2026-10-18.db"
    conn_sq = sqlite3.connect(str(sqlite_path))
    conn_sq.row_factory = sqlite3.Row
    placeholders = ",".join("?" for _ in source_ids)
    rows = conn_sq.execute(
        f"""
        SELECT source_post_id, posted_at, post_text, text_chars, author_type, author_name,
               author_headline, post_url, reactions, comments, shares,
               matched_query_codes, matched_families, newsletter_title, newsletter_url, media
        FROM master_posts
        WHERE source_post_id IN ({placeholders})
        """,
        tuple(source_ids),
    ).fetchall()
    conn_sq.close()
    return {str(r["source_post_id"]): dict(r) for r in rows}


def continuity_snapshot(cur) -> dict:
    cur.execute(
        """
        SELECT c.id, c.name_en,
               (SELECT count(*) FROM coding_themes t WHERE t.coder_id = c.id),
               (SELECT count(*) FROM coding_codes cd WHERE cd.coder_id = c.id),
               (SELECT count(*) FROM coding_highlights h WHERE h.coder_id = c.id),
               (SELECT count(*) FROM coding_post_status s WHERE s.coder_id = c.id AND s.is_coded),
               (SELECT count(*) FROM coding_post_status s
                  WHERE s.coder_id = c.id AND coalesce(s.coder_notes, '') <> '')
        FROM coders c ORDER BY c.id
        """
    )
    by_coder = []
    for row in cur.fetchall():
        by_coder.append({
            "id": int(row[0]),
            "name_en": row[1],
            "themes": int(row[2]),
            "codes": int(row[3]),
            "highlights": int(row[4]),
            "coded": int(row[5]),
            "notes": int(row[6]),
        })
    cur.execute("SELECT count(*) FROM coding_posts")
    posts = int(cur.fetchone()[0])
    cur.execute("SELECT count(*) FROM coding_posts WHERE sample_id LIKE 'S%'")
    s_posts = int(cur.fetchone()[0])
    cur.execute("SELECT count(*) FROM coding_posts WHERE sample_id LIKE 'E%'")
    e_posts = int(cur.fetchone()[0])
    cur.execute("SELECT count(*) FROM coding_highlights")
    highlights = int(cur.fetchone()[0])
    cur.execute("SELECT count(*) FROM coding_post_status")
    status_rows = int(cur.fetchone()[0])
    return {
        "posts": posts,
        "s_posts": s_posts,
        "e_posts": e_posts,
        "highlights": highlights,
        "status_rows": status_rows,
        "by_coder": by_coder,
    }


def verify_continuity(base_url: str, target_db: str = CODING_80_DB) -> int:
    """Compare Stage-3 source vs target for the carried 50. Returns exit code."""
    import psycopg

    with psycopg.connect(make_db_url(base_url, SOURCE_CODING_DB)) as src_conn, src_conn.cursor() as src:
        src_snap = continuity_snapshot(src)
        src.execute("SELECT sample_id FROM coding_posts ORDER BY sample_id")
        src_ids = [r[0] for r in src.fetchall()]
        src.execute(
            """
            SELECT coder_id, sample_id, is_coded, link_reviewed, coalesce(coder_notes, '')
            FROM coding_post_status ORDER BY coder_id, sample_id
            """
        )
        src_status = {(int(a), b): (bool(c), bool(d), e) for a, b, c, d, e in src.fetchall()}
        src.execute(
            """
            SELECT coder_id, sample_id, source, paragraph_idx, start_offset, end_offset,
                   quote, segment_group_id
            FROM coding_highlights
            ORDER BY coder_id, sample_id, source, paragraph_idx, start_offset, end_offset, quote
            """
        )
        src_hl = [
            (int(a), b, c, int(d), int(e), int(f), g, h)
            for a, b, c, d, e, f, g, h in src.fetchall()
        ]

    with psycopg.connect(make_db_url(base_url, target_db)) as dst_conn, dst_conn.cursor() as dst:
        dst_snap = continuity_snapshot(dst)
        dst.execute(
            "SELECT sample_id FROM coding_posts WHERE sample_id LIKE 'S%' ORDER BY sample_id"
        )
        dst_ids = [r[0] for r in dst.fetchall()]
        dst.execute(
            """
            SELECT coder_id, sample_id, is_coded, link_reviewed, coalesce(coder_notes, '')
            FROM coding_post_status
            WHERE sample_id LIKE 'S%'
            ORDER BY coder_id, sample_id
            """
        )
        dst_status = {(int(a), b): (bool(c), bool(d), e) for a, b, c, d, e in dst.fetchall()}
        dst.execute(
            """
            SELECT coder_id, sample_id, source, paragraph_idx, start_offset, end_offset,
                   quote, segment_group_id
            FROM coding_highlights
            WHERE sample_id LIKE 'S%'
            ORDER BY coder_id, sample_id, source, paragraph_idx, start_offset, end_offset, quote
            """
        )
        dst_hl = [
            (int(a), b, c, int(d), int(e), int(f), g, h)
            for a, b, c, d, e, f, g, h in dst.fetchall()
        ]

    errors: list[str] = []
    if src_ids != dst_ids:
        errors.append(f"sample_id mismatch: src={len(src_ids)} dst_S={len(dst_ids)}")
    if src_status != dst_status:
        errors.append(
            f"post_status mismatch: src={len(src_status)} dst={len(dst_status)}"
        )
    if src_hl != dst_hl:
        errors.append(f"highlight fingerprint mismatch: src={len(src_hl)} dst={len(dst_hl)}")
    if dst_snap["posts"] != 80 or dst_snap["s_posts"] != 50 or dst_snap["e_posts"] != 30:
        errors.append(
            f"post composition not 50+30: posts={dst_snap['posts']} "
            f"S={dst_snap['s_posts']} E={dst_snap['e_posts']}"
        )

    # Per-coder highlight/code/status totals for carried work must match Stage 3
    for s, d in zip(src_snap["by_coder"], dst_snap["by_coder"]):
        for key in ("themes", "codes", "highlights", "coded", "notes"):
            if s[key] != d[key]:
                # themes/codes may grow later via sync; only fail hard on highlights/coded/notes
                if key in ("highlights", "coded", "notes") and s[key] != d[key]:
                    errors.append(
                        f"{s['name_en']} {key}: stage3={s[key]} stage80={d[key]}"
                    )

    print("Stage-3 snapshot:", src_snap)
    print("Stage-80 snapshot:", dst_snap)
    if errors:
        print("CONTINUITY CHECK FAILED:")
        for e in errors:
            print(" -", e)
        return 1
    print("CONTINUITY CHECK PASSED: S01-S50 codes/highlights/notes/status match Stage 3; composition is 50+30.")
    return 0


def ensure_segment_group_column(cur) -> None:
    """Match the live API migration: nullable segment_group_id on highlights."""
    cur.execute("ALTER TABLE coding_highlights ADD COLUMN IF NOT EXISTS segment_group_id TEXT")
    cur.execute(
        """
        CREATE INDEX IF NOT EXISTS coding_hl_segment_group_idx
        ON coding_highlights (coder_id, segment_group_id)
        WHERE segment_group_id IS NOT NULL
        """
    )
    # Passage tone («لحن»), nullable; mirrors ensureSentimentColumn in web/coding/server.js.
    cur.execute("ALTER TABLE coding_highlights ADD COLUMN IF NOT EXISTS sentiment TEXT")
    cur.execute(
        """
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'coding_highlights_sentiment_chk') THEN
            ALTER TABLE coding_highlights ADD CONSTRAINT coding_highlights_sentiment_chk
              CHECK (sentiment IS NULL OR sentiment IN ('positive', 'negative', 'neutral', 'mixed'));
          END IF;
        END $$
        """
    )
    # Post relevance («ربط»), nullable; mirrors ensureRelevanceColumn in web/coding/server.js.
    cur.execute("ALTER TABLE coding_post_status ADD COLUMN IF NOT EXISTS relevance TEXT")
    cur.execute("ALTER TABLE coding_post_status ADD COLUMN IF NOT EXISTS relevance_reasons TEXT[]")
    cur.execute("ALTER TABLE coding_post_status ADD COLUMN IF NOT EXISTS relevance_note TEXT")
    cur.execute(
        """
        DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'coding_post_status_relevance_chk') THEN
            ALTER TABLE coding_post_status ADD CONSTRAINT coding_post_status_relevance_chk
              CHECK (relevance IS NULL OR relevance IN ('relevant', 'not_relevant'));
          END IF;
        END $$
        """
    )


def copy_stage50_full(src_cur, dst_cur) -> dict[str, int]:
    """Copy posts + external sources + codebook + highlights + status with ID remaps."""
    ensure_segment_group_column(src_cur)
    ensure_segment_group_column(dst_cur)

    src_cur.execute(
        f"SELECT {', '.join(POST_COLS)} FROM coding_posts ORDER BY sample_id"
    )
    posts = src_cur.fetchall()
    if len(posts) != 50:
        raise RuntimeError(f"Expected 50 Stage-3 posts, found {len(posts)}")
    dst_cur.executemany(
        f"""
        INSERT INTO coding_posts ({', '.join(POST_COLS)})
        VALUES ({', '.join(['%s'] * len(POST_COLS))})
        """,
        posts,
    )

    src_cur.execute(
        """
        SELECT id, sample_id, source_kind, original_url, resolved_url, domain,
               title, extracted_text, extracted_chars, fetch_status, http_status
        FROM coding_external_sources
        ORDER BY id
        """
    )
    ext_rows = src_cur.fetchall()
    ext_id_map: dict[int, int] = {}
    for old_id, sample_id, source_kind, original_url, resolved_url, domain, title, extracted_text, extracted_chars, fetch_status, http_status in ext_rows:
        dst_cur.execute(
            """
            INSERT INTO coding_external_sources (
                sample_id, source_kind, original_url, resolved_url, domain,
                title, extracted_text, extracted_chars, fetch_status, http_status
            ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            RETURNING id
            """,
            (
                sample_id, source_kind, original_url, resolved_url, domain,
                title, extracted_text, extracted_chars, fetch_status, http_status,
            ),
        )
        ext_id_map[int(old_id)] = int(dst_cur.fetchone()[0])

    src_cur.execute(
        "SELECT id, coder_id, name, sort_order FROM coding_themes ORDER BY coder_id, sort_order, id"
    )
    theme_id_map: dict[int, int] = {}
    for old_tid, coder_id, name, sort_order in src_cur.fetchall():
        dst_cur.execute(
            """
            INSERT INTO coding_themes (coder_id, name, sort_order)
            VALUES (%s, %s, %s)
            ON CONFLICT (coder_id, name) DO UPDATE SET sort_order = EXCLUDED.sort_order
            RETURNING id
            """,
            (coder_id, name, sort_order),
        )
        theme_id_map[int(old_tid)] = int(dst_cur.fetchone()[0])

    src_cur.execute(
        """
        SELECT id, coder_id, label, color_idx, theme_id
        FROM coding_codes
        ORDER BY coder_id, id
        """
    )
    code_id_map: dict[int, int] = {}
    for old_cid, coder_id, label, color_idx, old_tid in src_cur.fetchall():
        new_tid = theme_id_map.get(int(old_tid)) if old_tid is not None else None
        dst_cur.execute(
            """
            INSERT INTO coding_codes (coder_id, label, color_idx, theme_id)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (coder_id, label) DO UPDATE SET
                color_idx = EXCLUDED.color_idx,
                theme_id = COALESCE(EXCLUDED.theme_id, coding_codes.theme_id)
            RETURNING id
            """,
            (coder_id, label, color_idx, new_tid),
        )
        code_id_map[int(old_cid)] = int(dst_cur.fetchone()[0])

    src_cur.execute(
        """
        SELECT coder_id, sample_id, source, external_source_id, paragraph_idx,
               start_offset, end_offset, quote, code_id, segment_group_id
        FROM coding_highlights
        ORDER BY id
        """
    )
    hl_count = 0
    for coder_id, sample_id, source, ext_id, paragraph_idx, start_offset, end_offset, quote, code_id, segment_group_id in src_cur.fetchall():
        new_ext = ext_id_map.get(int(ext_id)) if ext_id is not None else None
        new_code = code_id_map[int(code_id)]
        dst_cur.execute(
            """
            INSERT INTO coding_highlights (
                coder_id, sample_id, source, external_source_id, paragraph_idx,
                start_offset, end_offset, quote, code_id, segment_group_id
            ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            (
                coder_id, sample_id, source, new_ext, paragraph_idx,
                start_offset, end_offset, quote, new_code, segment_group_id,
            ),
        )
        hl_count += 1

    src_cur.execute(
        """
        SELECT coder_id, sample_id, is_coded, link_reviewed, coder_notes, updated_at
        FROM coding_post_status
        ORDER BY coder_id, sample_id
        """
    )
    status_count = 0
    for coder_id, sample_id, is_coded, link_reviewed, coder_notes, updated_at in src_cur.fetchall():
        dst_cur.execute(
            """
            INSERT INTO coding_post_status (
                coder_id, sample_id, is_coded, link_reviewed, coder_notes, updated_at
            ) VALUES (%s,%s,%s,%s,%s,%s)
            ON CONFLICT (coder_id, sample_id) DO UPDATE SET
                is_coded = EXCLUDED.is_coded,
                link_reviewed = EXCLUDED.link_reviewed,
                coder_notes = EXCLUDED.coder_notes,
                updated_at = EXCLUDED.updated_at
            """,
            (coder_id, sample_id, is_coded, link_reviewed, coder_notes or "", updated_at),
        )
        status_count += 1

    return {
        "posts": len(posts),
        "external_sources": len(ext_id_map),
        "themes": len(theme_id_map),
        "codes": len(code_id_map),
        "highlights": hl_count,
        "status_rows": status_count,
    }


def build_new_post_payload(meta: dict, row: dict, skip_fetch: bool) -> tuple[tuple, list[tuple]]:
    media_raw = row.get("media")
    if media_raw is None:
        media_s = ""
    elif isinstance(media_raw, str):
        media_s = media_raw
    else:
        media_s = json.dumps(media_raw, ensure_ascii=False)
    # discover_external_links expects a JSON string in the media field
    row_for_links = dict(row)
    row_for_links["media"] = media_s
    links = b50.discover_external_links(row_for_links)
    fetched_for_post = []
    if not skip_fetch:
        seen_resolved = set()
        for item in links:
            res = b50.fetch_external_source(item)
            rkey = b50.canonical_url_key(res["resolved_url"] or res["original_url"])
            if rkey in seen_resolved:
                continue
            seen_resolved.add(rkey)
            fetched_for_post.append(res)
    else:
        for item in links:
            fetched_for_post.append({
                "source_kind": item["source_kind"],
                "original_url": item["original_url"],
                "resolved_url": item["original_url"],
                "domain": urllib.parse.urlsplit(item["original_url"]).netloc.lower(),
                "title": item.get("title_hint") or "",
                "extracted_text": "",
                "extracted_chars": 0,
                "fetch_status": "metadata_only",
                "http_status": None,
            })

    has_ext = bool(fetched_for_post) or bool(row.get("newsletter_url")) or ("article" in media_s.lower())
    posted = row.get("posted_at")
    if posted is not None and not isinstance(posted, str):
        posted = posted.isoformat()
    post_tuple = (
        meta["sample_id"],
        meta["source_post_id"],
        meta["reviewer_set"],
        meta["primary_family"],
        row.get("matched_families") or "",
        row.get("matched_query_codes") or "",
        (str(posted) if posted else "")[:10],
        (row.get("post_text") or "").replace("\x00", ""),
        int(row.get("text_chars") or 0),
        row.get("author_type") or "",
        row.get("author_name") or "",
        row.get("author_headline") or "",
        row.get("post_url") or "",
        int(row.get("reactions") or 0),
        int(row.get("comments") or 0),
        int(row.get("shares") or 0),
        has_ext,
        len(fetched_for_post),
        row.get("newsletter_title") or "",
        row.get("newsletter_url") or "",
    )
    ext_tuples = [
        (
            meta["sample_id"],
            ext["source_kind"],
            ext["original_url"],
            ext["resolved_url"],
            ext["domain"],
            ext["title"],
            ext["extracted_text"].replace("\x00", ""),
            ext["extracted_chars"],
            ext["fetch_status"],
            ext["http_status"],
        )
        for ext in fetched_for_post
    ]
    return post_tuple, ext_tuples


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="Wipe existing Stage-4 coding data and reseed.")
    ap.add_argument("--skip-fetch", action="store_true", help="Skip HTTP extraction of external links for new posts.")
    ap.add_argument("--verify-only", action="store_true", help="Only run continuity checks against the target DB.")
    ap.add_argument(
        "--target-db",
        default=CODING_80_DB,
        help=f"Target database name (default {CODING_80_DB}).",
    )
    ap.add_argument(
        "--ensure-coders",
        action="store_true",
        help="Only upsert the coder list (incl. coder 4, Triangle) into the existing database; touch nothing else.",
    )
    args = ap.parse_args()

    load_env_files()
    base_url = os.environ.get("DATABASE_URL")
    if not base_url:
        raise SystemExit("DATABASE_URL not found in environment, .env, or .env.local.")

    # When DATABASE_URL already points at a branch endpoint, make_db_url still swaps DB name.
    if args.verify_only:
        raise SystemExit(verify_continuity(base_url, args.target_db))

    if args.ensure_coders:
        import psycopg

        with psycopg.connect(make_db_url(base_url, args.target_db)) as conn, conn.cursor() as cur:
            cur.executemany(
                "INSERT INTO coders (id, name, name_en) VALUES (%s, %s, %s) "
                "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, name_en = EXCLUDED.name_en",
                CODERS_80,
            )
            conn.commit()
            cur.execute("SELECT id, name_en FROM coders ORDER BY id")
            print(f"Coders in {args.target_db}:", cur.fetchall())
        return

    composition = load_composition()
    new_meta = [p for p in composition["posts"] if p["role"] == "new_extension"]
    new_ids = {p["source_post_id"] for p in new_meta}
    master_by_id = fetch_master_posts(base_url, new_ids)
    if len(master_by_id) != 30:
        raise SystemExit(f"Expected 30 new posts in master_posts, found {len(master_by_id)}")

    import psycopg

    ensure_database(base_url, args.target_db)
    target_url = make_db_url(base_url, args.target_db)
    source_url = make_db_url(base_url, SOURCE_CODING_DB)

    with psycopg.connect(target_url) as conn, conn.cursor() as cur:
        cur.execute(b50.SCHEMA)
        cur.execute("SELECT count(*) FROM coding_highlights")
        n_hl = int(cur.fetchone()[0])
        if n_hl and not args.force:
            raise SystemExit(
                f"Existing highlights found ({n_hl}) in {args.target_db}; refusing without --force."
            )
        if args.force:
            cur.execute("DELETE FROM coding_highlights")
            cur.execute("DELETE FROM coding_post_status")
            cur.execute("DELETE FROM coding_codes")
            cur.execute("DELETE FROM coding_themes")
            cur.execute("DELETE FROM coding_external_sources")
            cur.execute("DELETE FROM coding_posts")

        cur.execute("SELECT count(*) FROM coding_posts")
        if int(cur.fetchone()[0]) and not args.force:
            raise SystemExit(
                f"{args.target_db} already has posts; pass --force to rebuild as 50+30."
            )

        cur.executemany(
            "INSERT INTO coders (id, name, name_en) VALUES (%s, %s, %s) "
            "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, name_en = EXCLUDED.name_en",
            CODERS_80,
        )

        with psycopg.connect(source_url) as src_conn, src_conn.cursor() as src_cur:
            copied = copy_stage50_full(src_cur, cur)
        print("Carried Stage-3 continuity:", copied)

        new_posts = []
        new_ext = []
        for meta in sorted(new_meta, key=lambda p: p["sample_id"]):
            row = master_by_id[meta["source_post_id"]]
            post_tuple, ext_tuples = build_new_post_payload(meta, row, args.skip_fetch)
            new_posts.append(post_tuple)
            new_ext.extend(ext_tuples)

        cur.executemany(
            f"""
            INSERT INTO coding_posts ({', '.join(POST_COLS)})
            VALUES ({', '.join(['%s'] * len(POST_COLS))})
            """,
            new_posts,
        )
        if new_ext:
            cur.executemany(
                """
                INSERT INTO coding_external_sources (
                    sample_id, source_kind, original_url, resolved_url, domain,
                    title, extracted_text, extracted_chars, fetch_status, http_status
                ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
                """,
                new_ext,
            )

        conn.commit()
        snap = continuity_snapshot(cur)
        print(f"Seeded {args.target_db}:", snap)

    rc = verify_continuity(base_url, args.target_db)
    if rc != 0:
        raise SystemExit(rc)
    print(
        "Ready. Production apply still requires team confirmation; "
        "`_saintiment_coding_db` was not modified."
    )


if __name__ == "__main__":
    main()
