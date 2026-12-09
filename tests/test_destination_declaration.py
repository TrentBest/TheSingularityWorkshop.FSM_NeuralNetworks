import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
from build_destination_declaration import build_declaration

ROOT = Path(__file__).resolve().parents[1]
REVISION = "a" * 40

class DestinationDeclarationTests(unittest.TestCase):
    def test_build_stamps_exact_source_revision_and_preserves_contract(self):
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary) / "site" / "storybuilder.destination.json"
            result = build_declaration(ROOT / "storybuilder.destination.template.json", output, REVISION)
            written = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(REVISION, result["sourceRevision"])
            self.assertEqual(REVISION, written["sourceRevision"])
            self.assertEqual("neural-computation-lab", written["destinationId"])
            self.assertEqual(5, len(written["beats"]))
            self.assertIsNone(written["canonicalRoute"])

    def test_rejects_non_full_or_non_lowercase_source_revision(self):
        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary) / "destination.json"
            for revision in ("abc", "A" * 40, "g" * 40):
                with self.subTest(revision=revision):
                    with self.assertRaises(ValueError):
                        build_declaration(ROOT / "storybuilder.destination.template.json", output, revision)

if __name__ == "__main__":
    unittest.main()
