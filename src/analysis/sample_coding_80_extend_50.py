"""Compose Stage-4 coding sample as Stage-3's 50 posts + 30 new posts.

Composition (n = 80):
1. Carry over all 50 Stage-3 posts (`S01`..`S50`) with unchanged `sample_id`s
   so highlights, notes, and coded status can transfer with literal continuity.
2. Draw n = 30 fresh posts (`E01`..`E30`) from the remaining eligible `keep`
   pool (excluding `S01`..`S50`) via 2D proportional stratified random sampling
   (`reviewer_set` × `primary_family`, Hamilton quotas), with strict author
   uniqueness across the full 80-post composition (authors already in the 50
   are blocked for the 30).

Data sources (prefer Neon when `DATABASE_URL` is set; else local snapshot):
- Keep decisions: `_saintiment_swipe_team_db.decisions` / local JSON export
- Post text & families: `_saintiment_apify_three_layer_db.master_posts` / local SQLite
- Stage-3 membership: `_saintiment_coding_db.coding_posts` / Stage-1 manifest

This composition intentionally supersedes the 2026-12-07 “fresh 80 excluding
Stage 3” design for Stage 4, pending team confirmation. Undecided: whether
Stage 4 presentation should later remumber `S##`/`E##` into a single `C##`
blind series (left explicit; current IDs preserve continuity).

Usage:
    DATABASE_URL=... python3 src/analysis/sample_coding_80_extend_50.py
    python3 src/analysis/sample_coding_80_extend_50.py --from-local
"""
from __future__ import annotations

import argparse
import json
import os
import random
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlparse, urlunparse

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sample_initial_coding_50 as s50  # noqa: E402
import sample_main_coding_80 as s80  # noqa: E402

ROOT = s50.ROOT
OUT_DIR = s50.DATA_DIR / "coding_sample_80_extend_2026-12-08"
MANIFEST_PATH = OUT_DIR / "coding_80_extend_50_plus_30_manifest.json"
COMPOSITION_PUBLIC_PATH = (
    ROOT / "experiments/2026-12-08-coding-80-extend-50-plus-30-composition.json"
)

SEED = 20261208
BLIND_SEED = SEED + 1
NEW_SAMPLE_SIZE = 30
CODING_DB = "_saintiment_coding_db"
SWIPE_DB = "_saintiment_swipe_team_db"
THREE_LAYER_DB = "_saintiment_apify_three_layer_db"


def _base_url_from_database_url(database_url: str) -> str:
    """Strip DB name / query so sibling Neon databases can be addressed."""
    parsed = urlparse(database_url)
    return urlunparse((parsed.scheme, parsed.netloc, "/", "", "", ""))


def _db_url(base_url: str, db_name: str) -> str:
    parsed = urlparse(base_url)
    return urlunparse((parsed.scheme, parsed.netloc, f"/{db_name}", "", "sslmode=require", ""))


def load_stage50_from_neon(base_url: str) -> list[dict]:
    import psycopg

    with psycopg.connect(_db_url(base_url, CODING_DB)) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT sample_id, source_post_id, reviewer_set, primary_family,
                   author_type, author_name, posted_at, text_chars
            FROM coding_posts
            ORDER BY sample_id
            """
        )
        rows = cur.fetchall()
    if len(rows) != 50:
        raise RuntimeError(f"Expected 50 Stage-3 posts in {CODING_DB}, found {len(rows)}")
    out = []
    for sample_id, source_post_id, reviewer_set, primary_family, author_type, author_name, posted_at, text_chars in rows:
        out.append({
            "sample_id": str(sample_id),
            "source_post_id": str(source_post_id),
            "reviewer_set": str(reviewer_set),
            "primary_family": str(primary_family),
            "author_type": author_type or "",
            "author_name": author_name or "",
            "posted_at": (str(posted_at) if posted_at is not None else "")[:10],
            "text_chars": int(text_chars or 0),
            "role": "carry_over_stage_50",
        })
    return out


def load_kept_posts_from_neon(base_url: str) -> list[dict]:
    import psycopg

    with psycopg.connect(_db_url(base_url, SWIPE_DB)) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT d.source_post_id, r.name_en AS set_name
            FROM decisions d
            JOIN reviewers r ON r.id = d.reviewer_id
            WHERE d.status = 'keep'
            """
        )
        kept = {str(pid): str(set_name) for pid, set_name in cur.fetchall()}
    if len(kept) != 395:
        raise RuntimeError(f"Expected 395 kept posts in Neon swipe DB, found {len(kept)}")

    with psycopg.connect(_db_url(base_url, THREE_LAYER_DB)) as conn, conn.cursor() as cur:
        cur.execute(
            """
            SELECT source_post_id, post_type, post_url, posted_at, post_text, text_chars,
                   author_type, author_name, author_headline,
                   reactions, comments, shares,
                   matched_query_codes, matched_families
            FROM master_posts
            """
        )
        cols = [d.name for d in cur.description]
        db_rows = [dict(zip(cols, row)) for row in cur.fetchall()]

    by_id = {str(r["source_post_id"]): r for r in db_rows}
    missing = [pid for pid in kept if pid not in by_id]
    if missing:
        raise RuntimeError(f"Missing {len(missing)} kept IDs in three-layer DB: {missing[:5]}")

    merged = []
    for pid in sorted(kept.keys()):
        row = dict(by_id[pid])
        row["source_post_id"] = pid
        row["reviewer_set"] = kept[pid]
        row["primary_family"] = s50.primary_family_of(row.get("matched_families"))
        # Normalize posted_at to ISO date string
        posted = row.get("posted_at")
        if posted is not None and not isinstance(posted, str):
            row["posted_at"] = posted.isoformat()
        merged.append(row)
    return merged


def sample_stratified_30(
    remaining: list[dict],
    blocked_authors: set[str],
) -> tuple[list[dict], dict[tuple[str, str], int], dict[tuple[str, str], int]]:
    """Draw 30 posts with Hamilton quotas; respect authors already used in the 50."""
    strata: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for p in remaining:
        strata[(p["reviewer_set"], p["primary_family"])].append(p)

    counts = {k: len(v) for k, v in strata.items()}
    quotas = s50.hamilton_apportionment(counts, NEW_SAMPLE_SIZE)

    rng = random.Random(SEED)
    used_authors = set(blocked_authors)
    selected: list[dict] = []
    realized: dict[tuple[str, str], int] = {}

    for key in sorted(strata.keys()):
        pool = sorted(strata[key], key=lambda p: p["source_post_id"])
        rng.shuffle(pool)
        quota = quotas[key]
        taken = 0
        for p in pool:
            if taken >= quota:
                break
            author_key = s50.normalize_author(p.get("author_name") or "")
            if author_key and author_key in used_authors:
                continue
            if author_key:
                used_authors.add(author_key)
            selected.append(p)
            taken += 1
        if taken < quota:
            raise RuntimeError(
                f"Stratum {key} could only fill {taken}/{quota} posts under author uniqueness."
            )
        realized[key] = taken

    blind_rng = random.Random(BLIND_SEED)
    blind_order = list(selected)
    blind_rng.shuffle(blind_order)
    for idx, p in enumerate(blind_order, start=1):
        p["sample_id"] = f"E{idx:02d}"
        p["role"] = "new_extension"

    return blind_order, quotas, realized


def public_composition_item(p: dict) -> dict:
    return {
        "sample_id": p["sample_id"],
        "source_post_id": p["source_post_id"],
        "role": p["role"],
        "reviewer_set": p["reviewer_set"],
        "primary_family": p["primary_family"],
        "author_type": p.get("author_type") or "",
        "posted_at": (p.get("posted_at") or "")[:10],
        "text_chars": int(p.get("text_chars") or 0),
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument(
        "--from-local",
        action="store_true",
        help="Use local git-ignored snapshot files instead of Neon.",
    )
    args = ap.parse_args()

    database_url = os.environ.get("DATABASE_URL", "").strip()
    if args.from_local or not database_url:
        if not args.from_local and not database_url:
            print("DATABASE_URL unset; falling back to local snapshot files.")
        stage50 = []
        m50 = json.loads(s80.MANIFEST_50_PATH.read_text(encoding="utf-8"))
        for item in m50["sample_posts"]:
            stage50.append({
                "sample_id": item["sample_id"],
                "source_post_id": str(item["source_post_id"]),
                "reviewer_set": item["reviewer_set"],
                "primary_family": item["primary_family"],
                "author_type": item.get("author_type") or "",
                "author_name": item.get("author_name") or "",
                "posted_at": (item.get("posted_at") or "")[:10],
                "text_chars": int(item.get("text_chars") or 0),
                "role": "carry_over_stage_50",
            })
        # Local Stage-1 manifest may omit author_name; reload from kept posts.
        kept_posts = s50.load_kept_posts()
        by_id = {p["source_post_id"]: p for p in kept_posts}
        for row in stage50:
            full = by_id.get(row["source_post_id"])
            if full:
                row["author_name"] = full.get("author_name") or ""
                row["author_type"] = full.get("author_type") or row["author_type"]
                row["posted_at"] = (full.get("posted_at") or row["posted_at"])[:10]
                row["text_chars"] = int(full.get("text_chars") or row["text_chars"])
        source_mode = "local"
        input_note = {
            "decisions_path": str(s50.DECISIONS_PATH.relative_to(ROOT)),
            "sqlite_path": str(s50.SQLITE_PATH.relative_to(ROOT)),
            "stage_50_manifest_path": str(s80.MANIFEST_50_PATH.relative_to(ROOT)),
        }
    else:
        base_url = _base_url_from_database_url(database_url)
        stage50 = load_stage50_from_neon(base_url)
        kept_posts = load_kept_posts_from_neon(base_url)
        source_mode = "neon"
        input_note = {
            "coding_db": CODING_DB,
            "swipe_db": SWIPE_DB,
            "three_layer_db": THREE_LAYER_DB,
        }

    if len(stage50) != 50:
        raise RuntimeError(f"Expected 50 carry-over posts, found {len(stage50)}")

    eligible, pre_excluded = s50.filter_eligible(kept_posts)
    stage50_ids = {p["source_post_id"] for p in stage50}
    remaining = [p for p in eligible if p["source_post_id"] not in stage50_ids]
    if len(remaining) != 329:
        raise RuntimeError(
            f"Expected 329 remaining eligible posts after Stage-3 exclusion, found {len(remaining)}"
        )

    blocked_authors = {
        s50.normalize_author(p.get("author_name") or "")
        for p in stage50
    } - {""}

    new30, quotas, realized = sample_stratified_30(remaining, blocked_authors)

    authors_50 = blocked_authors
    authors_30 = {
        s50.normalize_author(p.get("author_name") or "")
        for p in new30
    } - {""}
    if authors_50 & authors_30:
        raise RuntimeError("Author uniqueness violated between carry-over 50 and new 30.")

    composition = sorted(stage50, key=lambda p: p["sample_id"]) + sorted(
        new30, key=lambda p: p["sample_id"]
    )
    remaining_summary = s50.distribution_summary(remaining)
    new_summary = s50.distribution_summary(new30)
    full_summary = s50.distribution_summary([
        {
            **p,
            # distribution_summary expects these keys; carry-over rows already have them
        }
        for p in composition
    ])

    strata_table = [
        {
            "reviewer_set": k[0],
            "primary_family": k[1],
            "eligible_remaining_count": sum(
                1 for p in remaining if p["reviewer_set"] == k[0] and p["primary_family"] == k[1]
            ),
            "quota": quotas[k],
            "realized": realized[k],
        }
        for k in sorted(quotas.keys())
    ]

    public_doc = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "composition": "stage50_carry_over_plus_30_new",
        "sample_size": 80,
        "carry_over_count": 50,
        "new_count": 30,
        "carry_over_sample_ids": [p["sample_id"] for p in sorted(stage50, key=lambda x: x["sample_id"])],
        "new_sample_ids": [p["sample_id"] for p in sorted(new30, key=lambda x: x["sample_id"])],
        "seed": SEED,
        "blind_order_seed": BLIND_SEED,
        "eligibility_rules": {
            "min_prose_words": s50.MIN_PROSE_WORDS,
            "min_prose_chars": s50.MIN_PROSE_CHARS,
            "exact_normalized_text_dedup": True,
            "exclude_stage_50_posts_from_new_30": True,
            "max_posts_per_author_within_full_composition": 1,
            "blocked_authors_from_carry_over_50": True,
        },
        "source_mode": source_mode,
        "inputs": input_note,
        "counts": {
            "curated_keep_total": len(kept_posts),
            "excluded_insufficient_prose": sum(
                1 for e in pre_excluded if e["reason"] == "insufficient_prose"
            ),
            "excluded_exact_duplicate_text": sum(
                1 for e in pre_excluded if e["reason"] == "exact_duplicate_text"
            ),
            "eligible_frame_before_50_exclusion": len(eligible),
            "carry_over_stage_50": 50,
            "eligible_remaining_for_new_30": len(remaining),
            "new_extension_total": len(new30),
            "unique_authors_in_full_composition": len(authors_50 | authors_30),
            "author_overlap_carry_vs_new": 0,
        },
        "new_30_strata_quotas": strata_table,
        "representativeness_new_30": {
            "eligible_remaining": remaining_summary,
            "new_30": new_summary,
        },
        "representativeness_full_80": full_summary,
        "posts": [public_composition_item(p) for p in composition],
        "notes": {
            "supersedes": "experiments/2026-12-07-main-coding-sample-80.md (fresh C01-C80 excluding Stage 3)",
            "undecided_id_scheme": (
                "Keeping S01-S50 + E01-E30 for continuity; whether to remumber into a single "
                "C01-C80 blind series later is undecided and left to the team."
            ),
            "production_apply": (
                "Do not rebuild production `_saintiment_coding_80_db` until the team confirms "
                "this composition; preview migration first."
            ),
        },
    }

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(public_doc, ensure_ascii=False, indent=2), encoding="utf-8")
    COMPOSITION_PUBLIC_PATH.write_text(
        json.dumps(public_doc, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"Source mode: {source_mode}")
    print(f"Carry-over Stage 3: {len(stage50)} (S01..S50)")
    print(f"Remaining eligible pool: {len(remaining)}")
    print(f"New extension: {len(new30)} (E01..E30)")
    print(f"Full composition authors: {len(authors_50 | authors_30)}")
    print("\nNew-30 12-stratum quotas:")
    for row in strata_table:
        print(
            f"  {row['reviewer_set']:7s} x {row['primary_family']:22s}: "
            f"pool={row['eligible_remaining_count']:3d} -> quota={row['quota']:2d} "
            f"(realized={row['realized']:2d})"
        )
    print(f"\nWrote local manifest: {MANIFEST_PATH}")
    print(f"Wrote public composition: {COMPOSITION_PUBLIC_PATH}")


if __name__ == "__main__":
    main()
