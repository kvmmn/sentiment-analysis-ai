"""Stratified random sampling (n = 80) from the 329 remaining eligible `keep`
posts (excluding the 50 posts sampled in `initial_coding_50_manifest.json`)
for Stage 2 shared coding across Morteza, Iman, and Kaveh.

Methodology:
1. Reuse `load_kept_posts()` and `filter_eligible()` from
   `sample_initial_coding_50.py` (395 kept -> 379 eligible).
2. Exclude all 50 `source_post_id`s from Stage 1 (`S01`..`S50`) to leave 329
   fresh eligible posts.
3. Draw n = 80 posts using 2D proportional stratified random sampling across
   (reviewer_set x primary_family) via Hamilton (Largest Remainder) quotas
   with fixed SEED = 20261207 and strict author uniqueness (max 1 post per
   normalized author_name across the 80-post sample).
4. Shuffle selected posts with SEED + 1 (20261208) for blind presentation order
   (C01..C80) and export a 5-sheet XLSX workbook, blind CSV, and full
   provenance manifest.

Usage:
    .venv/bin/python3 src/analysis/sample_main_coding_80.py
"""
from __future__ import annotations

import csv
import json
import random
import sys
from collections import defaultdict
from datetime import datetime, timezone
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sample_initial_coding_50 as s50  # noqa: E402

ROOT = s50.ROOT
DATA_DIR = s50.DATA_DIR
MANIFEST_50_PATH = DATA_DIR / "coding_sample_50_2026-11-25/initial_coding_50_manifest.json"
OUT_DIR = DATA_DIR / "coding_sample_80_2026-12-07"

XLSX_PATH = OUT_DIR / "saintiment_main_coding_80_2026-12-07.xlsx"
CSV_PATH = OUT_DIR / "main_coding_80_blind.csv"
MANIFEST_PATH = OUT_DIR / "main_coding_80_manifest.json"

SEED = 20261207
BLIND_SEED = SEED + 1
SAMPLE_SIZE = 80


def exclude_stage_50(eligible: list[dict]) -> tuple[list[dict], list[dict], set[str]]:
    """Remove the 50 posts already assigned in Stage 1 (`S01`..`S50`)."""
    m50 = json.loads(MANIFEST_50_PATH.read_text(encoding="utf-8"))
    stage_50_map = {
        str(item["source_post_id"]): str(item["sample_id"])
        for item in m50["sample_posts"]
    }
    remaining: list[dict] = []
    excluded_50: list[dict] = []
    for p in eligible:
        pid = p["source_post_id"]
        if pid in stage_50_map:
            excluded_50.append({
                "source_post_id": pid,
                "stage_50_sample_id": stage_50_map[pid],
                "reviewer_set": p["reviewer_set"],
                "text_chars": int(p.get("text_chars") or 0),
                "reason": "in_initial_coding_sample_50",
            })
        else:
            remaining.append(p)
    if len(excluded_50) != 50:
        raise RuntimeError(f"Expected 50 Stage-1 exclusions, found {len(excluded_50)}")
    return remaining, excluded_50, stage_50_map


def sample_stratified_80(
    remaining: list[dict],
) -> tuple[list[dict], dict[tuple[str, str], int], dict[tuple[str, str], int]]:
    """Draw 80 posts proportionally across 12 strata with strict author uniqueness."""
    strata: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for p in remaining:
        strata[(p["reviewer_set"], p["primary_family"])].append(p)

    counts = {k: len(v) for k, v in strata.items()}
    quotas = s50.hamilton_apportionment(counts, SAMPLE_SIZE)

    rng = random.Random(SEED)
    used_authors: set[str] = set()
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
                f"Stratum {key} could only fill {taken}/{quota} posts under strict author uniqueness."
            )
        realized[key] = taken

    blind_rng = random.Random(BLIND_SEED)
    blind_order = list(selected)
    blind_rng.shuffle(blind_order)
    for idx, p in enumerate(blind_order, start=1):
        p["sample_id"] = f"C{idx:02d}"

    return blind_order, quotas, realized


def write_workbook(
    sample: list[dict],
    eligible_summary: dict,
    sample_summary: dict,
    excluded_total_count: int,
) -> None:
    """Export 5-tab blind coding workbook for C01..C80."""
    wb = Workbook()
    readme_ws = wb.active
    readme_ws.title = "README_Protocol"

    readme_rows = [
        ["Saintiment — Main Team Coding Sample (n = 80)", ""],
        ["Purpose", "Independent shared team coding across Morteza, Iman, and Kaveh on 80 fresh posts (C01..C80) using codebooks carried over from Stage 1 (n = 50)."],
        ["Sampling Frame", "395 team-curated `keep` posts from the 48-query three-layer Apify corpus (run X2gdX05u8rP41b4rG), minus 16 ineligible (11 insufficient prose, 5 duplicates) and minus 50 Stage-1 posts (S01..S50) -> 329 eligible fresh posts."],
        ["Sampling Design", f"2D proportional stratified random sample (reviewer_set x primary_family) using Hamilton quotas, SEED={SEED}, max 1 post per author within sample, shuffled in blind order C01..C80 (seed {BLIND_SEED})."],
        ["Excluded Prior Stage", f"{excluded_total_count} total exclusions (16 pre-sampling eligibility + 50 Stage-1 posts)."],
        ["Sample Size", f"{sample_summary['n']} unique posts by {sample_summary['n']} unique authors (median {sample_summary['text_chars']['median']} chars)."],
    ]
    for r in readme_rows:
        readme_ws.append(r)
    readme_ws.column_dimensions["A"].width = 28
    readme_ws.column_dimensions["B"].width = 96
    readme_ws["A1"].font = Font(bold=True, size=13)
    for row in readme_ws.iter_rows(min_row=2, max_row=len(readme_rows)):
        row[0].font = Font(bold=True, size=10)
        row[0].alignment = Alignment(vertical="top", wrap_text=True)
        row[1].alignment = Alignment(vertical="top", wrap_text=True)

    blind_widths = {
        "sample_id": 11,
        "source_post_id": 22,
        "posted_at": 14,
        "author_name": 24,
        "author_headline": 36,
        "author_type": 13,
        "post_url": 34,
        "post_text": 72,
        "initial_codes": 28,
        "primary_theme": 22,
        "stance_sentiment": 16,
        "stakeholder_role": 20,
        "relevance_flag": 15,
        "coder_notes": 30,
    }
    blind_wrap = {"author_headline", "post_text", "initial_codes", "primary_theme", "coder_notes"}

    for tab in s50.CODER_TABS:
        ws = wb.create_sheet(title=tab)
        ws.append(s50.BLIND_COLS)
        for p in sample:
            ws.append([
                p["sample_id"],
                p["source_post_id"],
                (p.get("posted_at") or "")[:10],
                p.get("author_name") or "",
                p.get("author_headline") or "",
                p.get("author_type") or "",
                p.get("post_url") or "",
                p.get("post_text") or "",
                "",
                "",
                "",
                "",
                "",
                "",
            ])
        s50.style_sheet(ws, s50.BLIND_COLS, blind_widths, blind_wrap)

    meta_ws = wb.create_sheet(title="Master_Metadata")
    meta_ws.append(s50.MASTER_COLS)
    for p in sample:
        meta_ws.append([
            p["sample_id"],
            p["source_post_id"],
            p["reviewer_set"],
            p["primary_family"],
            p.get("matched_families") or "",
            p.get("matched_query_codes") or "",
            int(p.get("text_chars") or 0),
            int(p.get("reactions") or 0),
            int(p.get("comments") or 0),
            int(p.get("shares") or 0),
            (p.get("posted_at") or "")[:10],
            p.get("author_type") or "",
            p.get("post_url") or "",
        ])
    meta_widths = {
        "sample_id": 11,
        "source_post_id": 22,
        "reviewer_set": 14,
        "primary_family": 22,
        "matched_families": 26,
        "matched_query_codes": 24,
        "text_chars": 12,
        "reactions": 11,
        "comments": 11,
        "shares": 10,
        "posted_at": 14,
        "author_type": 13,
        "post_url": 34,
    }
    s50.style_sheet(meta_ws, s50.MASTER_COLS, meta_widths, {"matched_families", "matched_query_codes"})

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    wb.save(str(XLSX_PATH))


def write_blind_csv(sample: list[dict]) -> None:
    """Export blind CSV for C01..C80."""
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    with CSV_PATH.open("w", encoding="utf-8-sig", newline="") as fh:
        writer = csv.writer(fh)
        writer.writerow(s50.BLIND_COLS)
        for p in sample:
            writer.writerow([
                p["sample_id"],
                p["source_post_id"],
                (p.get("posted_at") or "")[:10],
                p.get("author_name") or "",
                p.get("author_headline") or "",
                p.get("author_type") or "",
                p.get("post_url") or "",
                p.get("post_text") or "",
                "",
                "",
                "",
                "",
                "",
                "",
            ])


def main() -> None:
    kept_posts = s50.load_kept_posts()
    eligible, pre_excluded = s50.filter_eligible(kept_posts)
    remaining, excluded_50, stage_50_map = exclude_stage_50(eligible)
    sample, quotas, realized = sample_stratified_80(remaining)

    # Check author overlap with Stage 1 (informational provenance only)
    authors_50 = {
        s50.normalize_author(p.get("author_name") or "")
        for p in eligible
        if p["source_post_id"] in stage_50_map
    } - {""}
    authors_80 = {
        s50.normalize_author(p.get("author_name") or "")
        for p in sample
    } - {""}
    author_overlap_with_50 = len(authors_50 & authors_80)

    remaining_summary = s50.distribution_summary(remaining)
    sample_summary = s50.distribution_summary(sample)

    write_workbook(sample, remaining_summary, sample_summary, len(pre_excluded) + len(excluded_50))
    write_blind_csv(sample)

    strata_table = [
        {
            "reviewer_set": k[0],
            "primary_family": k[1],
            "eligible_count": sum(
                1 for p in remaining if p["reviewer_set"] == k[0] and p["primary_family"] == k[1]
            ),
            "quota": quotas[k],
            "realized": realized[k],
        }
        for k in sorted(quotas.keys())
    ]

    manifest = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "seed": SEED,
        "blind_order_seed": BLIND_SEED,
        "sample_size": len(sample),
        "eligibility_rules": {
            "min_prose_words": s50.MIN_PROSE_WORDS,
            "min_prose_chars": s50.MIN_PROSE_CHARS,
            "exact_normalized_text_dedup": True,
            "exclude_stage_50_posts": True,
            "max_posts_per_author_within_sample": 1,
        },
        "inputs": {
            "decisions_path": str(s50.DECISIONS_PATH.relative_to(ROOT)),
            "decisions_sha256": s50.sha256_file(s50.DECISIONS_PATH),
            "sqlite_path": str(s50.SQLITE_PATH.relative_to(ROOT)),
            "sqlite_sha256": s50.sha256_file(s50.SQLITE_PATH),
            "stage_50_manifest_path": str(MANIFEST_50_PATH.relative_to(ROOT)),
            "stage_50_manifest_sha256": s50.sha256_file(MANIFEST_50_PATH),
        },
        "outputs": {
            "xlsx_path": str(XLSX_PATH.relative_to(ROOT)),
            "xlsx_sha256": s50.sha256_file(XLSX_PATH),
            "csv_path": str(CSV_PATH.relative_to(ROOT)),
            "csv_sha256": s50.sha256_file(CSV_PATH),
        },
        "counts": {
            "curated_keep_total": len(kept_posts),
            "excluded_insufficient_prose": sum(1 for e in pre_excluded if e["reason"] == "insufficient_prose"),
            "excluded_exact_duplicate_text": sum(1 for e in pre_excluded if e["reason"] == "exact_duplicate_text"),
            "eligible_frame_before_50_exclusion": len(eligible),
            "excluded_stage_50": len(excluded_50),
            "eligible_remaining_total": len(remaining),
            "sample_total": len(sample),
            "unique_authors_in_sample": len(authors_80),
            "author_overlap_with_stage_50": author_overlap_with_50,
        },
        "strata_quotas": strata_table,
        "representativeness": {
            "eligible_remaining": remaining_summary,
            "sample": sample_summary,
        },
        "sample_posts": [
            {
                "sample_id": p["sample_id"],
                "source_post_id": p["source_post_id"],
                "reviewer_set": p["reviewer_set"],
                "primary_family": p["primary_family"],
                "author_type": p.get("author_type") or "",
                "posted_at": (p.get("posted_at") or "")[:10],
                "text_chars": int(p.get("text_chars") or 0),
            }
            for p in sample
        ],
    }
    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Curated keep total: {len(kept_posts)}")
    print(f"Pre-sampling eligible: {len(eligible)} (excluded {len(pre_excluded)})")
    print(f"Excluded Stage-1 (S01..S50): {len(excluded_50)}")
    print(f"Remaining eligible pool: {len(remaining)}")
    print(f"Sample size: {len(sample)} (unique authors={len(authors_80)}, author overlap with Stage 1={author_overlap_with_50})")
    print("\n12-Stratum Quotas:")
    for row in strata_table:
        print(
            f"  {row['reviewer_set']:7s} x {row['primary_family']:22s}: "
            f"pool={row['eligible_count']:3d} -> quota={row['quota']:2d} (realized={row['realized']:2d})"
        )
    print("\nBalance (Remaining Eligible Pool vs. Sample n=80):")
    for dim in ["reviewer_set", "primary_family", "author_type", "year"]:
        print(f"  [{dim}]")
        e_dim = remaining_summary[dim]
        s_dim = sample_summary[dim]
        for k in sorted(set(e_dim) | set(s_dim)):
            ec = e_dim.get(k, {"count": 0, "pct": 0.0})
            sc = s_dim.get(k, {"count": 0, "pct": 0.0})
            diff = sc["pct"] - ec["pct"]
            print(f"    {k:24s}: pool={ec['count']:3d} ({ec['pct']:5.2f}%) | sample={sc['count']:2d} ({sc['pct']:5.2f}%) | delta={diff:+5.2f} pp")
    print(f"  [text_chars] pool={remaining_summary['text_chars']} | sample={sample_summary['text_chars']}")
    print(f"\nInputs SHA-256: decisions={manifest['inputs']['decisions_sha256']}, sqlite={manifest['inputs']['sqlite_sha256']}, m50={manifest['inputs']['stage_50_manifest_sha256']}")
    print(f"Outputs SHA-256: xlsx={manifest['outputs']['xlsx_sha256']}, csv={manifest['outputs']['csv_sha256']}")
    print(f"Wrote XLSX: {XLSX_PATH}")
    print(f"Wrote CSV : {CSV_PATH}")
    print(f"Wrote JSON: {MANIFEST_PATH}")


if __name__ == "__main__":
    main()
