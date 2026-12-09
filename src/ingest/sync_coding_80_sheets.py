"""Export / import helpers between Neon `_saintiment_coding_80_db` and Google-Sheets-shaped workbooks.

Sheet layout matches Stage-3 Coding 50 (`BLIND_COLS` / `MASTER_COLS` / coder tabs).

Sync model (intentional limitation):
- Export aggregates Studio highlights into `initial_codes` (distinct code labels) and
  fills other coding columns from `coding_post_status` notes when structured fields
  are present. Segment offsets / multi-highlight geometry are NOT written to Sheets.
- Import updates only `coding_post_status` (`is_coded`, `coder_notes`) in an
  idempotent upsert. It never inserts, updates, or deletes `coding_highlights`.

Usage (DATABASE_URL from env / .env; never commit secrets):
    python3 src/ingest/sync_coding_80_sheets.py export --out /tmp/coding80.xlsx
    python3 src/ingest/sync_coding_80_sheets.py import-status --workbook /tmp/filled.xlsx --dry-run
    python3 src/ingest/sync_coding_80_sheets.py build-workbook \\
        --coding-50-xlsx /tmp/coding50.xlsx --out /tmp/saintiment_coding_80.xlsx \\
        --conflicts-json /tmp/coding80_conflicts.json
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from build_curated_db import load_env, make_db_url  # noqa: E402

CODING_80_DB = "_saintiment_coding_80_db"
CODER_TABS = ["Morteza", "Iman", "Kaveh"]
BLIND_COLS = [
    "sample_id",
    "source_post_id",
    "posted_at",
    "author_name",
    "author_headline",
    "author_type",
    "post_url",
    "post_text",
    "initial_codes",
    "primary_theme",
    "stance_sentiment",
    "stakeholder_role",
    "relevance_flag",
    "coder_notes",
]
CODING_COLS = [
    "initial_codes",
    "primary_theme",
    "stance_sentiment",
    "stakeholder_role",
    "relevance_flag",
    "coder_notes",
]
MASTER_COLS = [
    "sample_id",
    "source_post_id",
    "reviewer_set",
    "primary_family",
    "matched_families",
    "matched_query_codes",
    "text_chars",
    "reactions",
    "comments",
    "shares",
    "posted_at",
    "author_type",
    "post_url",
]

IMPORTED_PREFIX_RE = re.compile(
    r"^Imported from Google Sheet \([^)]+\):\s*",
    re.IGNORECASE,
)
FIELD_LINE_RE = re.compile(
    r"^(primary_theme|stance_sentiment|stakeholder_role|relevance_flag|coder_notes|initial_codes)\s*:\s*(.*)$",
    re.IGNORECASE,
)


def sample_sort_key(sample_id: str) -> tuple[int, int, str]:
    sid = (sample_id or "").strip()
    m = re.fullmatch(r"([A-Za-z]+)(\d+)", sid)
    if not m:
        return (99, 0, sid)
    prefix = m.group(1).upper()
    order = {"S": 0, "E": 1, "C": 2}.get(prefix, 50)
    return (order, int(m.group(2)), sid)


def normalize_cell(value) -> str:
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    text = str(value).strip()
    # Sheets often stores stance as -1.0 / 0.0 / 1.0
    if re.fullmatch(r"-?\d+\.0", text):
        return text[:-2]
    return text


def parse_structured_notes(notes: str) -> dict[str, str]:
    """Extract sheet-shaped fields from Coding Studio notes (including prior sheet imports)."""
    raw = (notes or "").strip()
    out = {k: "" for k in CODING_COLS}
    if not raw:
        return out

    body = IMPORTED_PREFIX_RE.sub("", raw).strip()
    lines = [ln.strip() for ln in body.splitlines() if ln.strip()]
    matched_any = False
    leftover: list[str] = []
    for ln in lines:
        m = FIELD_LINE_RE.match(ln)
        if not m:
            leftover.append(ln)
            continue
        matched_any = True
        key = m.group(1).lower()
        out[key] = normalize_cell(m.group(2))

    if matched_any:
        if not out["coder_notes"] and leftover:
            out["coder_notes"] = "\n".join(leftover).strip()
        return out

    # Freeform Studio notes (typical for Morteza)
    out["coder_notes"] = raw
    return out


def pack_status_notes(fields: dict[str, str], *, source_label: str) -> str:
    """Pack sheet coding columns into coding_post_status.coder_notes for Studio continuity."""
    parts = [f"Synced from Google Sheet ({source_label}):"]
    for key in (
        "initial_codes",
        "primary_theme",
        "stance_sentiment",
        "stakeholder_role",
        "relevance_flag",
        "coder_notes",
    ):
        val = normalize_cell(fields.get(key))
        if val:
            parts.append(f"{key}: {val}")
    if len(parts) == 1:
        return ""
    return "\n".join(parts)


def coding_row_filled(fields: dict[str, str]) -> bool:
    return any(normalize_cell(fields.get(k)) for k in CODING_COLS)


def connect_coding_80():
    load_env()
    # Also accept .env.local like other coding builders.
    env_local = ROOT / ".env.local"
    if env_local.exists():
        for line in env_local.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

    base_url = os.environ.get("DATABASE_URL")
    if not base_url:
        raise SystemExit("DATABASE_URL not found in environment, .env, or .env.local.")
    try:
        import psycopg
    except ImportError as exc:
        raise SystemExit("psycopg is required: pip install 'psycopg[binary]'") from exc
    return psycopg.connect(make_db_url(base_url, CODING_80_DB))


def fetch_posts(conn) -> list[dict]:
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT sample_id, source_post_id, reviewer_set, primary_family,
                   matched_families, matched_query_codes, posted_at, post_text,
                   text_chars, author_type, author_name, author_headline, post_url,
                   reactions, comments, shares
            FROM coding_posts
            """
        )
        cols = [d.name for d in cur.description]
        rows = [dict(zip(cols, row)) for row in cur.fetchall()]
    rows.sort(key=lambda r: sample_sort_key(r["sample_id"]))
    return rows


def fetch_coder_state(conn) -> dict[str, dict[str, dict]]:
    """coder_en -> sample_id -> {is_coded, notes, code_labels, hl_count, parsed fields}."""
    with conn.cursor() as cur:
        cur.execute("SELECT id, name_en FROM coders")
        coders = {row[0]: row[1] for row in cur.fetchall()}

        cur.execute(
            """
            SELECT coder_id, sample_id, is_coded, link_reviewed, coder_notes
            FROM coding_post_status
            """
        )
        status_rows = cur.fetchall()

        cur.execute(
            """
            SELECT h.coder_id, h.sample_id,
                   string_agg(DISTINCT cc.label, ' | ' ORDER BY cc.label) AS code_labels,
                   count(*)::int AS hl_count
            FROM coding_highlights h
            JOIN coding_codes cc ON cc.id = h.code_id
            GROUP BY h.coder_id, h.sample_id
            """
        )
        hl_rows = cur.fetchall()

    state: dict[str, dict[str, dict]] = {name: {} for name in CODERS_EN()}
    for coder_id, sample_id, is_coded, link_reviewed, notes in status_rows:
        name = coders[coder_id]
        parsed = parse_structured_notes(notes or "")
        state[name][sample_id] = {
            "is_coded": bool(is_coded),
            "link_reviewed": bool(link_reviewed),
            "raw_notes": notes or "",
            "code_labels": "",
            "hl_count": 0,
            **parsed,
        }

    for coder_id, sample_id, code_labels, hl_count in hl_rows:
        name = coders[coder_id]
        slot = state[name].setdefault(
            sample_id,
            {
                "is_coded": False,
                "link_reviewed": False,
                "raw_notes": "",
                "code_labels": "",
                "hl_count": 0,
                **{k: "" for k in CODING_COLS},
            },
        )
        slot["code_labels"] = code_labels or ""
        slot["hl_count"] = int(hl_count or 0)
        if slot["code_labels"] and not slot["initial_codes"]:
            slot["initial_codes"] = slot["code_labels"]
    return state


def CODERS_EN() -> list[str]:
    return list(CODER_TABS)


def read_coder_tab_codes(path: Path, tab: str) -> dict[str, dict[str, str]]:
    wb = load_workbook(path, data_only=True)
    if tab not in wb.sheetnames:
        raise SystemExit(f"Tab {tab!r} not found in {path}")
    ws = wb[tab]
    headers = [normalize_cell(c.value) for c in next(ws.iter_rows(min_row=1, max_row=1))]
    idx = {h: i for i, h in enumerate(headers) if h}
    out: dict[str, dict[str, str]] = {}
    for row in ws.iter_rows(min_row=2, values_only=True):
        if not row or row[0] is None:
            continue
        sid = normalize_cell(row[0])
        fields = {}
        for col in CODING_COLS:
            i = idx.get(col)
            fields[col] = normalize_cell(row[i]) if i is not None and i < len(row) else ""
        out[sid] = fields
    return out


def merge_prefill(
    neon_state: dict[str, dict],
    sheet_state: dict[str, dict] | None,
) -> tuple[dict[str, dict], list[dict]]:
    """Merge Neon + optional Coding-50 sheet codes for one coder.

    Prefer Neon for Studio continuity when both have values; keep Sheet-only values.
    """
    conflicts: list[dict] = []
    sample_ids = set(neon_state) | set(sheet_state or {})
    merged: dict[str, dict] = {}
    for sid in sample_ids:
        neon = neon_state.get(sid, {})
        sheet = (sheet_state or {}).get(sid, {})
        row = {k: "" for k in CODING_COLS}
        sources = {k: "" for k in CODING_COLS}

        # initial_codes: Neon highlight labels win; else Neon parsed; else Sheet
        if normalize_cell(neon.get("code_labels")):
            row["initial_codes"] = normalize_cell(neon.get("code_labels"))
            sources["initial_codes"] = "neon_highlights"
        elif normalize_cell(neon.get("initial_codes")):
            row["initial_codes"] = normalize_cell(neon.get("initial_codes"))
            sources["initial_codes"] = "neon_notes"
        elif normalize_cell(sheet.get("initial_codes")):
            row["initial_codes"] = normalize_cell(sheet.get("initial_codes"))
            sources["initial_codes"] = "sheet"

        for key in ("primary_theme", "stance_sentiment", "stakeholder_role", "relevance_flag", "coder_notes"):
            nval = normalize_cell(neon.get(key))
            sval = normalize_cell(sheet.get(key))
            if nval and sval and nval != sval:
                conflicts.append(
                    {
                        "sample_id": sid,
                        "field": key,
                        "neon": nval,
                        "sheet": sval,
                        "chosen": "neon",
                    }
                )
                row[key] = nval
                sources[key] = "neon"
            elif nval:
                row[key] = nval
                sources[key] = "neon"
            elif sval:
                row[key] = sval
                sources[key] = "sheet"

        # If Neon has highlight labels and Sheet has different free-text initial_codes
        sheet_codes = normalize_cell(sheet.get("initial_codes"))
        neon_codes = normalize_cell(neon.get("code_labels") or neon.get("initial_codes"))
        if sheet_codes and neon_codes and sheet_codes != neon_codes:
            conflicts.append(
                {
                    "sample_id": sid,
                    "field": "initial_codes",
                    "neon": neon_codes,
                    "sheet": sheet_codes,
                    "chosen": "neon_highlights" if neon.get("code_labels") else "neon",
                }
            )

        row["_sources"] = sources
        row["_is_coded"] = bool(neon.get("is_coded")) or coding_row_filled(row)
        merged[sid] = row
    return merged, conflicts


def style_sheet(ws, headers: list[str], col_widths: dict[str, int], wrap_cols: set[str]) -> None:
    ws.freeze_panes = "A2"
    header_fill = PatternFill(start_color="1E293B", end_color="1E293B", fill_type="solid")
    header_font = Font(bold=True, color="FFFFFF", size=10)
    header_align = Alignment(vertical="center", horizontal="left", wrap_text=True)
    for col_idx, name in enumerate(headers, start=1):
        cell = ws.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = header_align
        ws.column_dimensions[cell.column_letter].width = col_widths.get(name, 18)
    ws.row_dimensions[1].height = 26
    body_font = Font(size=10)
    for row_idx in range(2, ws.max_row + 1):
        for col_idx, name in enumerate(headers, start=1):
            cell = ws.cell(row=row_idx, column=col_idx)
            cell.font = body_font
            cell.alignment = Alignment(
                vertical="top",
                horizontal="left",
                wrap_text=(name in wrap_cols),
            )


def write_readme(ws, *, prefill_summary: dict, today: str) -> None:
    rows = [
        [f"Saintiment — Coding 80 Google Sheet ({today})", ""],
        [
            "Purpose",
            "Shared Stage-4 coding workbook (n = 80 = S01–S50 continuity + E01–E30) matching the Coding 50 sheet layout for teammates who prefer Google Sheets.",
        ],
        [
            "Corpus",
            "Neon `_saintiment_coding_80_db`: same Stage-3 posts S01–S50 plus 30 new posts E01–E30 (composition SEED=20261208). Studio: /code-80/.",
        ],
        [
            "Tabs",
            "Work ONLY in your own tab (Morteza / Iman / Kaveh). README_Protocol and Master_Metadata are shared reference. Do not edit other coders' tabs.",
        ],
        [
            "Columns to fill",
            "initial_codes (comma- or | -separated), primary_theme, stance_sentiment (-1 / 0 / +1 or Mixed), stakeholder_role (Academic / Practitioner / Student / Industry Leader / Other), relevance_flag (Yes / Borderline / No), optional coder_notes.",
        ],
        [
            "Prefill",
            "S-rows already coded in Coding Studio / the Coding 50 sheet are prefilled. E-rows and uncoded cells are blank. Prefer Coding Studio for segment-level highlights; this sheet holds aggregate columns.",
        ],
        [
            "Sync with Neon",
            "Use `python3 src/ingest/sync_coding_80_sheets.py export|import-status` with DATABASE_URL. Import updates coding_post_status only and does not wipe Studio highlights.",
        ],
        [
            "Blindness",
            "Coder tabs omit reviewer_set / matched_families / matched_query_codes (those stay on Master_Metadata).",
        ],
        ["Prefill snapshot", json.dumps(prefill_summary, ensure_ascii=False)],
        [
            "Do not edit",
            "The Stage-3 sheet `saintiment_initial_coding_50_2026-11-25` remains the historical Coding 50 source; leave it unchanged.",
        ],
    ]
    for r in rows:
        ws.append(r)
    ws.column_dimensions["A"].width = 28
    ws.column_dimensions["B"].width = 100
    ws["A1"].font = Font(bold=True, size=13)
    for row in ws.iter_rows(min_row=2, max_row=len(rows)):
        row[0].font = Font(bold=True, size=10)
        row[0].alignment = Alignment(vertical="top", wrap_text=True)
        row[1].alignment = Alignment(vertical="top", wrap_text=True)


def build_workbook(
    posts: list[dict],
    merged_by_coder: dict[str, dict[str, dict]],
    *,
    out_path: Path,
    today: str,
    prefill_summary: dict,
) -> None:
    wb = Workbook()
    readme = wb.active
    readme.title = "README_Protocol"
    write_readme(readme, prefill_summary=prefill_summary, today=today)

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

    for tab in CODER_TABS:
        ws = wb.create_sheet(title=tab)
        ws.append(BLIND_COLS)
        coder_map = merged_by_coder.get(tab, {})
        for p in posts:
            sid = p["sample_id"]
            codes = coder_map.get(sid, {})
            ws.append(
                [
                    sid,
                    p.get("source_post_id") or "",
                    (p.get("posted_at") or "")[:10],
                    p.get("author_name") or "",
                    p.get("author_headline") or "",
                    p.get("author_type") or "",
                    p.get("post_url") or "",
                    p.get("post_text") or "",
                    normalize_cell(codes.get("initial_codes")),
                    normalize_cell(codes.get("primary_theme")),
                    normalize_cell(codes.get("stance_sentiment")),
                    normalize_cell(codes.get("stakeholder_role")),
                    normalize_cell(codes.get("relevance_flag")),
                    normalize_cell(codes.get("coder_notes")),
                ]
            )
        style_sheet(ws, BLIND_COLS, blind_widths, blind_wrap)

    meta = wb.create_sheet(title="Master_Metadata")
    meta.append(MASTER_COLS)
    for p in posts:
        meta.append(
            [
                p["sample_id"],
                p.get("source_post_id") or "",
                p.get("reviewer_set") or "",
                p.get("primary_family") or "",
                p.get("matched_families") or "",
                p.get("matched_query_codes") or "",
                int(p.get("text_chars") or 0),
                int(p.get("reactions") or 0),
                int(p.get("comments") or 0),
                int(p.get("shares") or 0),
                (p.get("posted_at") or "")[:10],
                p.get("author_type") or "",
                p.get("post_url") or "",
            ]
        )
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
    style_sheet(meta, MASTER_COLS, meta_widths, {"matched_families", "matched_query_codes"})

    out_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(str(out_path))


def summarize_prefill(merged_by_coder: dict[str, dict[str, dict]]) -> dict:
    summary = {}
    for coder, rows in merged_by_coder.items():
        filled = 0
        s_filled = 0
        e_filled = 0
        per = {k: 0 for k in CODING_COLS}
        for sid, fields in rows.items():
            if not coding_row_filled(fields):
                continue
            filled += 1
            if sid.startswith("S"):
                s_filled += 1
            elif sid.startswith("E"):
                e_filled += 1
            for k in CODING_COLS:
                if normalize_cell(fields.get(k)):
                    per[k] += 1
        summary[coder] = {
            "rows_with_any_coding": filled,
            "s_rows_prefilled": s_filled,
            "e_rows_prefilled": e_filled,
            "columns": per,
        }
    return summary


def cmd_build_workbook(args: argparse.Namespace) -> None:
    today = args.today or date.today().isoformat()
    with connect_coding_80() as conn:
        posts = fetch_posts(conn)
        neon = fetch_coder_state(conn)

    if len(posts) != 80:
        raise SystemExit(f"Expected 80 coding_posts, found {len(posts)}")

    sheet_by_coder: dict[str, dict[str, dict]] = {}
    if args.coding_50_xlsx:
        path = Path(args.coding_50_xlsx)
        for tab in CODER_TABS:
            sheet_by_coder[tab] = read_coder_tab_codes(path, tab)

    merged_by_coder: dict[str, dict[str, dict]] = {}
    all_conflicts: list[dict] = []
    for tab in CODER_TABS:
        merged, conflicts = merge_prefill(neon.get(tab, {}), sheet_by_coder.get(tab))
        for c in conflicts:
            c["coder"] = tab
        all_conflicts.extend(conflicts)
        # Keep only samples present in the 80 corpus for the workbook cells;
        # merge_prefill may include sheet-only keys that are already S01–S50.
        merged_by_coder[tab] = merged

    prefill_summary = summarize_prefill(merged_by_coder)
    out = Path(args.out)
    build_workbook(
        posts,
        merged_by_coder,
        out_path=out,
        today=today,
        prefill_summary=prefill_summary,
    )

    report = {
        "out": str(out),
        "posts": len(posts),
        "s_posts": sum(1 for p in posts if str(p["sample_id"]).startswith("S")),
        "e_posts": sum(1 for p in posts if str(p["sample_id"]).startswith("E")),
        "prefill": prefill_summary,
        "conflict_count": len(all_conflicts),
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    if args.conflicts_json:
        Path(args.conflicts_json).write_text(
            json.dumps(all_conflicts, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        print(f"Wrote conflicts: {args.conflicts_json}")


def cmd_export(args: argparse.Namespace) -> None:
    """Refresh a sheet-shaped workbook from Neon only (no Coding-50 merge)."""
    args.coding_50_xlsx = None
    if not args.today:
        args.today = date.today().isoformat()
    cmd_build_workbook(args)


def cmd_import_status(args: argparse.Namespace) -> None:
    path = Path(args.workbook)
    wb = load_workbook(path, data_only=True)
    missing = [t for t in CODER_TABS if t not in wb.sheetnames]
    if missing:
        raise SystemExit(f"Missing coder tabs: {missing}")

    with connect_coding_80() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id, name_en FROM coders")
            coder_ids = {name: cid for cid, name in cur.fetchall()}
            cur.execute("SELECT sample_id FROM coding_posts")
            valid_ids = {r[0] for r in cur.fetchall()}

        planned = []
        for tab in CODER_TABS:
            codes = read_coder_tab_codes(path, tab)
            coder_id = coder_ids[tab]
            for sid, fields in codes.items():
                if sid not in valid_ids:
                    planned.append({"coder": tab, "sample_id": sid, "action": "skip_unknown_sample"})
                    continue
                if not coding_row_filled(fields):
                    continue
                notes = pack_status_notes(fields, source_label=f"{tab} tab")
                planned.append(
                    {
                        "coder": tab,
                        "coder_id": coder_id,
                        "sample_id": sid,
                        "action": "upsert_status",
                        "is_coded": True,
                        "notes": notes,
                    }
                )

        summary = {
            "planned_upserts": sum(1 for p in planned if p["action"] == "upsert_status"),
            "skipped_unknown": sum(1 for p in planned if p["action"] == "skip_unknown_sample"),
            "by_coder": defaultdict(int),
        }
        for p in planned:
            if p["action"] == "upsert_status":
                summary["by_coder"][p["coder"]] += 1
        summary["by_coder"] = dict(summary["by_coder"])

        if args.dry_run:
            print(json.dumps({"dry_run": True, **summary}, ensure_ascii=False, indent=2))
            if args.plan_json:
                Path(args.plan_json).write_text(json.dumps(planned, ensure_ascii=False, indent=2), encoding="utf-8")
            return

        with conn.cursor() as cur:
            for p in planned:
                if p["action"] != "upsert_status":
                    continue
                cur.execute(
                    """
                    INSERT INTO coding_post_status (coder_id, sample_id, is_coded, link_reviewed, coder_notes, updated_at)
                    VALUES (%s, %s, TRUE, FALSE, %s, now())
                    ON CONFLICT (coder_id, sample_id) DO UPDATE
                    SET is_coded = EXCLUDED.is_coded,
                        coder_notes = EXCLUDED.coder_notes,
                        updated_at = now()
                    """,
                    (p["coder_id"], p["sample_id"], p["notes"]),
                )
        conn.commit()
        print(json.dumps({"dry_run": False, "applied": True, **summary}, ensure_ascii=False, indent=2))
        print("Note: coding_highlights were not modified.")


def cmd_verify_counts(args: argparse.Namespace) -> None:
    with connect_coding_80() as conn:
        posts = fetch_posts(conn)
        neon = fetch_coder_state(conn)
    out = {
        "posts": len(posts),
        "by_prefix": {
            "S": sum(1 for p in posts if str(p["sample_id"]).startswith("S")),
            "E": sum(1 for p in posts if str(p["sample_id"]).startswith("E")),
        },
        "coders": {},
    }
    for name, rows in neon.items():
        out["coders"][name] = {
            "status_rows": len(rows),
            "is_coded": sum(1 for r in rows.values() if r.get("is_coded")),
            "with_highlights": sum(1 for r in rows.values() if r.get("hl_count")),
            "highlight_events": sum(int(r.get("hl_count") or 0) for r in rows.values()),
            "with_notes": sum(1 for r in rows.values() if normalize_cell(r.get("raw_notes"))),
        }
    print(json.dumps(out, ensure_ascii=False, indent=2))


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="cmd", required=True)

    b = sub.add_parser("build-workbook", help="Build Coding 80 XLSX from Neon (+ optional Coding 50 sheet merge)")
    b.add_argument("--out", required=True)
    b.add_argument("--coding-50-xlsx", default=None, help="Read-only Coding 50 workbook for sheet-side prefill")
    b.add_argument("--conflicts-json", default=None)
    b.add_argument("--today", default=None, help="ISO date for README title (default: local today)")
    b.set_defaults(func=cmd_build_workbook)

    e = sub.add_parser("export", help="Export Neon coding_80 → sheet-shaped XLSX (Neon-only prefill)")
    e.add_argument("--out", required=True)
    e.add_argument("--conflicts-json", default=None)
    e.add_argument("--today", default=None)
    e.set_defaults(func=cmd_export)

    i = sub.add_parser(
        "import-status",
        help="Import coder-tab coding columns into coding_post_status (never touches highlights)",
    )
    i.add_argument("--workbook", required=True)
    i.add_argument("--dry-run", action="store_true")
    i.add_argument("--plan-json", default=None)
    i.set_defaults(func=cmd_import_status)

    v = sub.add_parser("verify-counts", help="Print Neon coding_80 post/status/highlight counts")
    v.set_defaults(func=cmd_verify_counts)
    return p


def main(argv: list[str] | None = None) -> None:
    parser = build_parser()
    args = parser.parse_args(argv)
    args.func(args)


if __name__ == "__main__":
    main()
