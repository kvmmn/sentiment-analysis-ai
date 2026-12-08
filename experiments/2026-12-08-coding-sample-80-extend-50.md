# Coding Stage 4 Sample (`n = 80`) — Extend Composition: Stage-3 50 + 30 New (2026-12-08)

**Status:** planned (PR held for team confirmation; production DB not rebuilt)  
**Date:** 2026-12-08  
**Purpose:** Redefine the Stage-4 shared coding sample as **the same 50 posts already coded in Stage 3** (`S01`–`S50`, with full continuity of codes, highlights, notes, and coded status) **plus 30 new posts** (`E01`–`E30`) drawn from the remaining eligible `keep` pool. This record serves as shared methodological evidence for both the scientific article and master's thesis.

> [!NOTE]
> This public record contains aggregate counts, methodological rules, and cryptographic-ready provenance pointers. Post texts, author names, and URLs are not stored here. The machine-readable composition (including `source_post_id` for seed reproducibility) is [`2026-12-08-coding-80-extend-50-plus-30-composition.json`](2026-12-08-coding-80-extend-50-plus-30-composition.json).

> [!IMPORTANT]
> **Supersedes Stage-4 intent of** [`2026-12-07-main-coding-sample-80.md`](2026-12-07-main-coding-sample-80.md) (fresh `C01`–`C80` excluding Stage 3). That 2026-12-07 design remains a completed historical sampling record. **Production** Neon `_saintiment_coding_80_db` still holds the fresh `C01`–`C80` seed until the team confirms this composition and an explicit apply is run. Stage 3 `_saintiment_coding_db` is never wiped or rebuilt by this work.

---

## 1. Composition Rule

| Part | IDs | Count | Continuity |
| --- | --- | ---: | --- |
| Carry-over from Stage 3 | `S01`–`S50` | 50 | Same posts and same `sample_id`s; themes, codes, highlights (incl. multi-segment groups when present), external sources, coded flags, link-reviewed flags, and coder notes are copied from `_saintiment_coding_db` |
| New extension | `E01`–`E30` | 30 | Stratified draw from the 329 eligible posts that remain after excluding `S01`–`S50` |
| **Total** | **`S##` + `E##`** | **80** | Strict author uniqueness across the full 80 |

**Undecided (left explicit):** whether Stage 4 should later remumber `S01`–`S50` / `E01`–`E30` into a single blind `C01`–`C80` presentation series. Current IDs preserve literal continuity with Stage 3.

---

## 2. How the 30 Were Chosen

- **Frame:** same eligibility rules as Stage 1 / 2026-12-07 (prose threshold + exact-text dedup) → 379 eligible; exclude the 50 Stage-3 `source_post_id`s → **329** remaining.
- **Design:** 2D proportional stratified random sample across `reviewer_set × primary_family` (12 cells), Hamilton (Largest Remainder) quotas summing to **30**.
- **Seeds:** `SEED = 20261208`, blind shuffle `BLIND_SEED = 20261209` → IDs `E01`–`E30`.
- **Author constraint:** max 1 post per normalized author across the **full** 80; authors already present in the carry-over 50 are blocked when drawing the 30.
- **Script:** [`src/analysis/sample_coding_80_extend_50.py`](../src/analysis/sample_coding_80_extend_50.py) (Neon-first; optional `--from-local`).

### 2.1 Verified Quotas (Remaining Eligible Pool → New 30)

| Reviewer Set | Primary Family | Remaining Pool | Hamilton Quota | Realized |
| --- | --- | ---: | ---: | ---: |
| Iman | `cognition` | 65 | 6 | 6 |
| Iman | `direct` | 26 | 2 | 2 |
| Iman | `process` | 36 | 3 | 3 |
| Iman | `technical_and_pedagogy` | 12 | 1 | 1 |
| Kaveh | `cognition` | 50 | 5 | 5 |
| Kaveh | `direct` | 15 | 1 | 1 |
| Kaveh | `process` | 23 | 2 | 2 |
| Kaveh | `technical_and_pedagogy` | 13 | 1 | 1 |
| Morteza | `cognition` | 48 | 4 | 4 |
| Morteza | `direct` | 16 | 2 | 2 |
| Morteza | `process` | 17 | 2 | 2 |
| Morteza | `technical_and_pedagogy` | 8 | 1 | 1 |
| **Total** | **All 12 strata** | **329** | **30** | **30** |

---

## 3. Seed / Migration Path

- **Builder:** [`src/ingest/build_coding_80_db.py`](../src/ingest/build_coding_80_db.py)  
  - Copies Stage-3 posts + external sources + themes + codes + highlights + post status into `_saintiment_coding_80_db`.  
  - Inserts `E01`–`E30` from the composition file + three-layer post bodies.  
  - `--verify-only` compares Stage-3 vs Stage-4 fingerprints for the carried 50.  
  - Refuses to overwrite existing highlights without `--force`.
- **Preview verification (2026-12-08):** applied on Neon branch `coding-80-50-plus-30-preview` (`br-long-field-b28sm6ps`) only. Continuity check **passed** (209 highlights, 99 status rows, per-coder coded/notes totals match Stage 3; composition 50 `S` + 30 `E`).
- **Production:** `_saintiment_coding_80_db` on branch `production` **not** rebuilt by this PR. Apply only after team confirmation:

```bash
DATABASE_URL=... python3 src/ingest/build_coding_80_db.py --force --skip-fetch
DATABASE_URL=... python3 src/ingest/build_coding_80_db.py --verify-only
```

---

## 4. Carry-Over Inventory (`S01`–`S50`)

All Stage-3 sample IDs are carried unchanged. See the composition JSON `carry_over_sample_ids` array for the complete ordered list. Live Stage-3 counts verified at composition time: Morteza 52 codes / 79 highlights / 50 coded / 24 notes; Iman 5 themes / 126 codes / 130 highlights / 48 coded / 48 notes; Kaveh 0 / 0 / 0.
