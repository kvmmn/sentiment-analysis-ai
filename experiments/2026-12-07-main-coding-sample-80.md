# Main Team Coding Sample (`n = 80`) — Methodology & Provenance (2026-12-07)

**Status:** completed (historical Stage-4 sampling design)  
**Date:** 2026-12-07  
**Purpose:** Draw a reproducible, fresh, representative sample of **80 posts** (`C01`–`C80`) from the remaining eligible team-curated corpus (`329` posts after excluding the `50` posts in Stage 1 [`S01`–`S50`]) for shared team coding across Morteza, Iman, and Kaveh in the `/code-80/` studio, using each coder's codebook carried over from Stage 1. This record serves as shared methodological evidence for both the scientific article and master's thesis.

> [!NOTE]
> **Stage-4 composition intent (2026-12-08):** the team is considering replacing this “fresh 80 excluding Stage 3” design with **Stage-3’s 50 + 30 new** (`S01`–`S50` + `E01`–`E30`). See [`2026-12-08-coding-sample-80-extend-50.md`](2026-12-08-coding-sample-80-extend-50.md). This 2026-12-07 record stays as the completed provenance for the original `C01`–`C80` draw. Production `_saintiment_coding_80_db` still holds `C01`–`C80` until that extend composition is confirmed and applied.

> [!NOTE]
> This public record contains aggregate counts, methodological rules, and cryptographic hashes only. No post texts, author names, URLs, or personal records are stored in git.

---

## 1. Sampling Frame & Exclusion of Stage-1 Posts

- **Source corpus:** 1,858 unique LinkedIn posts from the 48-query three-layer Apify run (`X2gdX05u8rP41b4rG`, dataset `WUsK3RRYo7nKEOUbA`, 2026-10-18).
- **Curated baseline (`N = 395`):** Union of `status == "keep"` decisions exported from Neon (`_saintiment_swipe_team_db`) on 2026-11-25 (`Morteza: 103`, `Iman: 169`, `Kaveh: 123` out of `620 / 619 / 619` reviewed).
- **Pre-sampling eligibility rules** (identical to [Stage 1](2026-11-25-initial-coding-sample-50.md)):
  1. **Substantive prose threshold (`insufficient_prose`):** Strip hashtags (`#\S+`) and URLs (`https?://\S+`), collapse whitespace, and require at least **15 words** AND **100 characters** of remaining prose. Excluded **11** posts.
  2. **Exact-text deduplication (`exact_duplicate_text`):** Normalize remaining post texts (`" ".join(text.lower().split())`) and retain only the lowest `source_post_id` for identical copies. Excluded **5** duplicate posts.
  - Eligible frame before Stage-1 exclusion: **`379` unique posts**.
- **Stage-1 exclusion (`in_initial_coding_sample_50`):** Removed all **50** `source_post_id`s already sampled as `S01`–`S50` in [`initial_coding_50_manifest.json`](2026-11-25-initial-coding-sample-50.md).
- **Remaining eligible sampling frame:** **`329` unique fresh posts** (`379 - 50 = 329`).

---

## 2. Sampling Design (`2D Proportional Stratified Random Sample`)

- **Target sample size:** `n = 80` (shared across all three coders on `/code-80/`).
- **Stratification variables (`12` cells):**
  1. **Reviewer screening set (`reviewer_set`):** `Morteza`, `Iman`, `Kaveh` — preserves exact proportionality across the remaining screening partitions.
  2. **Primary analytical query family (`primary_family`):** first family listed in `matched_families` (`cognition`, `process`, `direct`, `technical_and_pedagogy`).
- **Apportionment:** Integer cell quotas computed via the **Largest Remainder Method (Hamilton apportionment)** so stratum quotas sum strictly to `80`.
- **Within-stratum selection & independence constraints:**
  - Deterministic PRNG (`SEED = 20261207`) over `source_post_id`-sorted pools.
  - **Strict author uniqueness:** maximum **1 post per normalized `author_name`** across all 80 sampled posts (`80` unique authors within the sample; `1` author also appeared in Stage 1).
- **Blind presentation order:** Selected 80 posts shuffled with `random.Random(20261208)` (`SEED + 1`) and assigned canonical IDs `C01`–`C80`. The `/code-80/` API projection omits `reviewer_set`, `matched_families`, and `matched_query_codes` to prevent framing bias.

---

## 3. Verified Quotas & Representativeness Balance

### 3.1 12-Stratum Quotas (`Remaining Eligible Pool` → `Sample n = 80`)

| Reviewer Set | Primary Family | Eligible Pool | Hamilton Quota | Realized |
| --- | --- | ---: | ---: | ---: |
| Iman | `cognition` | 65 | 16 | 16 |
| Iman | `direct` | 26 | 6 | 6 |
| Iman | `process` | 36 | 9 | 9 |
| Iman | `technical_and_pedagogy` | 12 | 3 | 3 |
| Kaveh | `cognition` | 50 | 12 | 12 |
| Kaveh | `direct` | 15 | 4 | 4 |
| Kaveh | `process` | 23 | 5 | 5 |
| Kaveh | `technical_and_pedagogy` | 13 | 3 | 3 |
| Morteza | `cognition` | 48 | 12 | 12 |
| Morteza | `direct` | 16 | 4 | 4 |
| Morteza | `process` | 17 | 4 | 4 |
| Morteza | `technical_and_pedagogy` | 8 | 2 | 2 |
| **Total** | **All 12 strata** | **329** | **80** | **80** |

### 3.2 Remaining Eligible Pool (`N = 329`) vs. Sample (`n = 80`) Balance

| Dimension | Category | Remaining Pool | Sample (`n = 80`) | Delta (pp) |
| --- | --- | ---: | ---: | ---: |
| `reviewer_set` | Iman | 139 (42.25%) | 34 (42.50%) | +0.25 |
| `reviewer_set` | Kaveh | 101 (30.70%) | 24 (30.00%) | -0.70 |
| `reviewer_set` | Morteza | 89 (27.05%) | 22 (27.50%) | +0.45 |
| `primary_family` | `cognition` | 163 (49.54%) | 40 (50.00%) | +0.46 |
| `primary_family` | `process` | 76 (23.10%) | 18 (22.50%) | -0.60 |
| `primary_family` | `direct` | 57 (17.33%) | 14 (17.50%) | +0.17 |
| `primary_family` | `technical_and_pedagogy` | 33 (10.03%) | 8 (10.00%) | -0.03 |
| `author_type` | `profile` | 278 (84.50%) | 65 (81.25%) | -3.25 |
| `author_type` | `company` | 51 (15.50%) | 15 (18.75%) | +3.25 |
| `year` | `2026` | 306 (93.01%) | 76 (95.00%) | +1.99 |
| `year` | `2025` | 21 (6.38%) | 4 (5.00%) | -1.38 |
| `year` | `2024` | 1 (0.30%) | 0 (0.00%) | -0.30 |
| `year` | `2023` | 1 (0.30%) | 0 (0.00%) | -0.30 |

- **Post length (`text_chars`):** Remaining pool median `1408.0` (Q1 `922.0`, Q3 `2055.0`, IQR `1133.0`, min `147.0`, max `3589.0`) vs. Sample median `1328.5` (Q1 `944.8`, Q3 `1923.2`, IQR `978.5`, min `303.0`, max `3293.0`).
- **Author & post independence:** `80` unique `source_post_id`s (`0` overlap with `S01`–`S50`) by `80` unique `author_name`s (`1` author overlap with Stage 1); `0` duplicate texts; `0` posts below prose threshold.

---

## 4. Provenance & Reproducibility

- **Sampling script:** [`src/analysis/sample_main_coding_80.py`](../src/analysis/sample_main_coding_80.py) (`SEED = 20261207`, `blind_order_seed = 20261208`).
- **Inputs (local-only, git-ignored):**
  - `data/local/linkedin-apify-2026-10-17/saintiment_swipe_decisions_2026-11-25.json` (SHA-256: `3df2effc5557862b8e9ea9f728c83586e2ca14667efb8aa06b10b5d4128d6cc5`)
  - `data/local/linkedin-apify-2026-10-17/apify_three_layer_2026-10-18.db` (SHA-256: `b1029855ed5269cff30906f5af69304ad56bcf1b82b3a3110d5e3b9df9c5dc0e`)
  - `data/local/linkedin-apify-2026-10-17/coding_sample_50_2026-11-25/initial_coding_50_manifest.json` (SHA-256: `4e981337307c74ac33ee75e3868b4fa7cc9be29f9bee8571db0ece7755e517b`)
- **Local outputs (`data/local/linkedin-apify-2026-10-17/coding_sample_80_2026-12-07/`, git-ignored):**
  - `saintiment_main_coding_80_2026-12-07.xlsx` (SHA-256: `7b9d9cb3c8b26bc079ede03da92a70ead8cf3990258c3ffcaaa0ccabb129e705`) — 5 tabs: `README_Protocol`, `Morteza`, `Iman`, `Kaveh`, `Master_Metadata`.
  - `main_coding_80_blind.csv` (SHA-256: `0b4bbdcfea7b67ed57c04e2966750b89c6efa8d6abef079f1a77f07fe7a87fc1`).
  - `main_coding_80_manifest.json` (stratum quotas, balance metrics, and canonical `C01`–`C80` mapping).
