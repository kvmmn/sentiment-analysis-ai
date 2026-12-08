"""Seed `_saintiment_coding_80_db` on Neon for Stage 2 shared team coding (80 posts,
C01..C80), politely extract readable text from attached external links, and carry
over each coder's existing themes and codes from `_saintiment_coding_db`.

Safety & Provenance:
- Isolated Neon database `_saintiment_coding_80_db` (never mutates `_saintiment_coding_db`
  or `_saintiment_swipe_team_db`; `_saintiment_coding_db` is read-only for codebook copy).
- Permanent append-only `coding_events` table + PostgreSQL audit triggers on
  `coding_themes`, `coding_codes`, `coding_highlights`, and `coding_post_status`.
- Refuses to overwrite existing coding highlights unless `--force` is passed.

Usage:
    /Users/kaveh/Desktop/base/_LIBRARY/_saintimental/.venv/bin/python3 src/ingest/build_coding_80_db.py
    /Users/kaveh/Desktop/base/_LIBRARY/_saintimental/.venv/bin/python3 src/ingest/build_coding_80_db.py --force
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


def copy_codebooks_from_stage50(base_url: str, target_cur) -> tuple[int, int]:
    """Read themes & codes from `_saintiment_coding_db` (ordered by usage DESC) and upsert into target."""
    import psycopg

    src_url = make_db_url(base_url, SOURCE_CODING_DB)
    with psycopg.connect(src_url) as src_conn, src_conn.cursor() as src_cur:
        src_cur.execute(
            "SELECT id, coder_id, name, sort_order FROM coding_themes ORDER BY coder_id, sort_order, id"
        )
        src_themes = src_cur.fetchall()

        src_cur.execute(
            """
            SELECT c.id, c.coder_id, c.label, c.color_idx, c.theme_id, COUNT(h.id) AS usage_cnt
            FROM coding_codes c
            LEFT JOIN coding_highlights h ON h.code_id = c.id
            GROUP BY c.id, c.coder_id, c.label, c.color_idx, c.theme_id
            ORDER BY c.coder_id, usage_cnt DESC, c.id ASC
            """
        )
        src_codes = src_cur.fetchall()

    theme_id_map: dict[tuple[int, int], int] = {}
    inserted_themes = 0
    for old_tid, coder_id, name, sort_order in src_themes:
        target_cur.execute(
            """
            INSERT INTO coding_themes (coder_id, name, sort_order)
            VALUES (%s, %s, %s)
            ON CONFLICT (coder_id, name) DO UPDATE SET sort_order = EXCLUDED.sort_order
            RETURNING id, (xmax = 0) AS inserted
            """,
            (coder_id, name, sort_order),
        )
        new_tid, was_inserted = target_cur.fetchone()
        theme_id_map[(int(coder_id), int(old_tid))] = int(new_tid)
        if was_inserted:
            inserted_themes += 1

    inserted_codes = 0
    for _old_cid, coder_id, label, color_idx, old_tid, _usage in src_codes:
        new_tid = theme_id_map.get((int(coder_id), int(old_tid))) if old_tid is not None else None
        target_cur.execute(
            """
            INSERT INTO coding_codes (coder_id, label, color_idx, theme_id)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (coder_id, label) DO NOTHING
            RETURNING id
            """,
            (coder_id, label, color_idx, new_tid),
        )
        if target_cur.fetchone():
            inserted_codes += 1

    return inserted_themes, inserted_codes


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--force", action="store_true", help="Wipe existing coding data and reseed.")
    ap.add_argument("--skip-fetch", action="store_true", help="Skip HTTP extraction of external links.")
    args = ap.parse_args()

    load_env_files()
    base_url = os.environ.get("DATABASE_URL")
    if not base_url:
        raise SystemExit("DATABASE_URL not found in environment, .env, or .env.local.")

    data_dir = b50.find_data_dir()
    manifest_path = data_dir / "coding_sample_80_2026-12-07/main_coding_80_manifest.json"
    sqlite_path = data_dir / "apify_three_layer_2026-10-18.db"
    if not manifest_path.exists():
        raise SystemExit(f"Manifest not found: {manifest_path}")

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    sample_items = manifest["sample_posts"]
    sample_ids = {p["source_post_id"]: p for p in sample_items}

    conn_sq = sqlite3.connect(str(sqlite_path))
    conn_sq.row_factory = sqlite3.Row
    rows = conn_sq.execute(
        """
        SELECT source_post_id, posted_at, post_text, text_chars, author_type, author_name,
               author_headline, post_url, reactions, comments, shares,
               matched_query_codes, matched_families, newsletter_title, newsletter_url, media
        FROM master_posts
        """
    ).fetchall()
    conn_sq.close()

    by_id = {str(r["source_post_id"]): dict(r) for r in rows if str(r["source_post_id"]) in sample_ids}
    if len(by_id) != 80:
        raise SystemExit(f"Expected 80 sampled posts in SQLite, found {len(by_id)}")

    posts_payload = []
    external_rows = []
    status_counts: dict[str, int] = {}

    for meta in sample_items:
        pid = meta["source_post_id"]
        r = by_id[pid]
        links = b50.discover_external_links(r)
        fetched_for_post = []
        if not args.skip_fetch:
            seen_resolved = set()
            for item in links:
                res = b50.fetch_external_source(item)
                rkey = b50.canonical_url_key(res["resolved_url"] or res["original_url"])
                if rkey in seen_resolved:
                    continue
                seen_resolved.add(rkey)
                fetched_for_post.append(res)
                status_counts[res["fetch_status"]] = status_counts.get(res["fetch_status"], 0) + 1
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

        has_ext = bool(fetched_for_post) or bool(r.get("newsletter_url")) or ("article" in (r.get("media") or "").lower())
        posts_payload.append((
            meta["sample_id"],
            pid,
            meta["reviewer_set"],
            meta["primary_family"],
            r.get("matched_families") or "",
            r.get("matched_query_codes") or "",
            (r.get("posted_at") or "")[:10],
            (r.get("post_text") or "").replace("\x00", ""),
            int(r.get("text_chars") or 0),
            r.get("author_type") or "",
            r.get("author_name") or "",
            r.get("author_headline") or "",
            r.get("post_url") or "",
            int(r.get("reactions") or 0),
            int(r.get("comments") or 0),
            int(r.get("shares") or 0),
            has_ext,
            len(fetched_for_post),
            r.get("newsletter_title") or "",
            r.get("newsletter_url") or "",
        ))
        for ext in fetched_for_post:
            external_rows.append((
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
            ))

    import psycopg

    ensure_database(base_url, CODING_80_DB)
    coding_80_url = make_db_url(base_url, CODING_80_DB)

    with psycopg.connect(coding_80_url) as conn, conn.cursor() as cur:
        cur.execute(b50.SCHEMA)
        cur.execute("SELECT count(*) FROM coding_highlights")
        n_hl = cur.fetchone()[0]
        if n_hl and not args.force:
            raise SystemExit(
                f"Existing highlights found ({n_hl} highlights) in {CODING_80_DB}; refusing to reseed without --force."
            )
        if args.force:
            cur.execute("DELETE FROM coding_highlights")
            cur.execute("DELETE FROM coding_post_status")
            cur.execute("DELETE FROM coding_codes")
            cur.execute("DELETE FROM coding_themes")

        cur.execute("DELETE FROM coding_external_sources")
        cur.execute("DELETE FROM coding_posts")
        cur.executemany(
            "INSERT INTO coders (id, name, name_en) VALUES (%s, %s, %s) "
            "ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, name_en = EXCLUDED.name_en",
            b50.CODERS,
        )
        cur.executemany(
            """
            INSERT INTO coding_posts (
                sample_id, source_post_id, reviewer_set, primary_family, matched_families,
                matched_query_codes, posted_at, post_text, text_chars, author_type, author_name,
                author_headline, post_url, reactions, comments, shares, has_external_link,
                external_url_count, newsletter_title, newsletter_url
            ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            posts_payload,
        )
        cur.executemany(
            """
            INSERT INTO coding_external_sources (
                sample_id, source_kind, original_url, resolved_url, domain,
                title, extracted_text, extracted_chars, fetch_status, http_status
            ) VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            external_rows,
        )

        added_themes, added_codes = copy_codebooks_from_stage50(base_url, cur)
        conn.commit()

        cur.execute("SELECT count(*) FROM coding_posts")
        p_cnt = cur.fetchone()[0]
        cur.execute("SELECT count(*) FROM coding_posts WHERE has_external_link")
        ext_post_cnt = cur.fetchone()[0]
        cur.execute("SELECT fetch_status, count(*) FROM coding_external_sources GROUP BY fetch_status ORDER BY count(*) DESC")
        ext_breakdown = cur.fetchall()
        cur.execute(
            "SELECT c.id, c.name_en, "
            "(SELECT count(*) FROM coding_themes t WHERE t.coder_id = c.id), "
            "(SELECT count(*) FROM coding_codes cd WHERE cd.coder_id = c.id), "
            "(SELECT count(*) FROM coding_highlights h WHERE h.coder_id = c.id) "
            "FROM coders c ORDER BY c.id"
        )
        coder_summary = cur.fetchall()
        cur.execute(
            "SELECT c.relname, t.tgname FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid "
            "WHERE NOT t.tgisinternal AND c.relname LIKE 'coding_%' ORDER BY c.relname"
        )
        triggers = cur.fetchall()

    print(f"Seeded {p_cnt} posts into {CODING_80_DB} ({ext_post_cnt} flagged has_external_link).")
    print(f"Codebook carry-over from {SOURCE_CODING_DB}: +{added_themes} themes, +{added_codes} codes.")
    print("Per-coder state (id, name_en, themes, codes, highlights):", coder_summary)
    print("External link extraction breakdown:", ext_breakdown)
    print("Audit triggers active:", triggers)


if __name__ == "__main__":
    main()
