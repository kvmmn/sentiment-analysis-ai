"""Unit tests for Coding 80 sheet sync helpers (no database required)."""
from __future__ import annotations

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "src" / "ingest"))

import sync_coding_80_sheets as sync  # noqa: E402


class ParseNotesTests(unittest.TestCase):
    def test_imported_sheet_block(self):
        notes = (
            "Imported from Google Sheet (Iman tab, last edited 2026-11-26):\n"
            "primary_theme: Education, Upskilling & Labor Shifts\n"
            "stance_sentiment: 0\n"
            "stakeholder_role: Other\n"
            "relevance_flag: No\n"
            "coder_notes: Workforce Upskilling"
        )
        parsed = sync.parse_structured_notes(notes)
        self.assertEqual(parsed["primary_theme"], "Education, Upskilling & Labor Shifts")
        self.assertEqual(parsed["stance_sentiment"], "0")
        self.assertEqual(parsed["coder_notes"], "Workforce Upskilling")

    def test_freeform_notes(self):
        parsed = sync.parse_structured_notes("not related to BE")
        self.assertEqual(parsed["coder_notes"], "not related to BE")
        self.assertEqual(parsed["primary_theme"], "")


class MergePrefillTests(unittest.TestCase):
    def test_neon_highlights_win_over_sheet_codes(self):
        neon = {
            "S01": {
                "is_coded": True,
                "code_labels": "a | b",
                "initial_codes": "",
                "primary_theme": "Theme N",
                "stance_sentiment": "1",
                "stakeholder_role": "Academic",
                "relevance_flag": "Yes",
                "coder_notes": "neon note",
                "raw_notes": "",
                "hl_count": 2,
            }
        }
        sheet = {
            "S01": {
                "initial_codes": "sheet only codes",
                "primary_theme": "Theme S",
                "stance_sentiment": "1",
                "stakeholder_role": "Academic",
                "relevance_flag": "Yes",
                "coder_notes": "sheet note",
            }
        }
        merged, conflicts = sync.merge_prefill(neon, sheet)
        self.assertEqual(merged["S01"]["initial_codes"], "a | b")
        self.assertEqual(merged["S01"]["primary_theme"], "Theme N")
        fields = {c["field"] for c in conflicts}
        self.assertIn("initial_codes", fields)
        self.assertIn("primary_theme", fields)
        self.assertIn("coder_notes", fields)

    def test_sheet_only_preserved(self):
        neon = {}
        sheet = {
            "S35": {
                "initial_codes": "excluded promo",
                "primary_theme": "",
                "stance_sentiment": "",
                "stakeholder_role": "",
                "relevance_flag": "",
                "coder_notes": "",
            }
        }
        merged, conflicts = sync.merge_prefill(neon, sheet)
        self.assertEqual(merged["S35"]["initial_codes"], "excluded promo")
        self.assertEqual(conflicts, [])


class PackNotesTests(unittest.TestCase):
    def test_pack_and_roundtrip_fields(self):
        packed = sync.pack_status_notes(
            {
                "initial_codes": "x | y",
                "primary_theme": "T",
                "stance_sentiment": "Mixed",
                "stakeholder_role": "Practitioner",
                "relevance_flag": "Yes",
                "coder_notes": "hello",
            },
            source_label="Iman tab",
        )
        parsed = sync.parse_structured_notes(packed)
        self.assertEqual(parsed["initial_codes"], "x | y")
        self.assertEqual(parsed["stance_sentiment"], "Mixed")
        self.assertEqual(parsed["coder_notes"], "hello")


if __name__ == "__main__":
    unittest.main()
