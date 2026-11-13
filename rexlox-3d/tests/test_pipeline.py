import copy
import json
from pathlib import Path
import sys
import unittest
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pipeline import ROOT, REPO, validate

class PlanTests(unittest.TestCase):
    def setUp(self):
        self.plan = json.loads((ROOT / "examples/smoke.json").read_text())
        self.registry = json.loads((REPO / "shared/characters.json").read_text())
    def test_example(self):
        validate(self.plan, self.registry)
    def test_registry_paths(self):
        for c in self.registry["characters"]:
            for key in ("bible", "reference", "preset2d"):
                self.assertTrue((REPO / c[key]).is_file(), c[key])
    def test_reject_invalid_timing_and_character(self):
        for key, value in (("startFrame", 1), ("endFrame", 0),
                           ("character", "unknown"), ("camera", "back")):
            with self.subTest(key=key):
                plan = copy.deepcopy(self.plan)
                plan["shots"][0][key] = value
                with self.assertRaises(ValueError):
                    validate(plan, self.registry)
    def test_reject_unbounded_duration(self):
        self.plan["durationFrames"] = 901
        with self.assertRaises(ValueError):
            validate(self.plan, self.registry)

if __name__ == "__main__":
    unittest.main()
