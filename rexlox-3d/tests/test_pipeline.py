import copy
import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "blender"))
from pipeline import ROOT, REPO, validate, verify_registry  # noqa: E402
import build_proxy  # noqa: E402  (does not import bpy at module level)


def read_json(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


class PlanTests(unittest.TestCase):
    def setUp(self):
        self.plan = read_json(ROOT / "examples/smoke.json")
        self.registry = read_json(REPO / "shared/characters.json")

    def assertInvalid(self, plan):
        with self.assertRaises(ValueError):
            validate(plan, self.registry)

    def mutated(self, fn):
        plan = copy.deepcopy(self.plan)
        fn(plan)
        return plan

    def two_shots(self, split_a=45, split_b=45):
        shot = self.plan["shots"][0]
        return self.mutated(lambda p: p.update(shots=[
            dict(shot, id="a", endFrame=split_a), dict(shot, id="b", startFrame=split_b)]))

    def test_example(self):
        validate(self.plan, self.registry)

    def test_two_contiguous_shots(self):
        validate(self.two_shots(), self.registry)

    def test_reject_gap_overlap_duplicate(self):
        self.assertInvalid(self.two_shots(40, 45))  # gap
        self.assertInvalid(self.two_shots(50, 45))  # overlap
        dup = self.two_shots()
        dup["shots"][1]["id"] = "a"
        self.assertInvalid(dup)

    def test_reject_invalid_shot_fields(self):
        for key, value in (("startFrame", 1), ("endFrame", 0), ("endFrame", 91),
                           ("startFrame", True), ("character", "unknown"),
                           ("camera", "back"), ("camera", "side"), ("action", "wave"), ("id", "")):
            with self.subTest(key=key, value=value):
                self.assertInvalid(self.mutated(lambda p: p["shots"][0].update({key: value})))

    def test_reject_unknown_or_missing_keys(self):
        self.assertInvalid(self.mutated(lambda p: p.update(extra=1)))
        self.assertInvalid(self.mutated(lambda p: p.pop("id")))
        self.assertInvalid(self.mutated(lambda p: p["shots"][0].update(expression="sedih")))
        self.assertInvalid(self.mutated(lambda p: p["shots"][0].pop("action")))

    def test_reject_wrong_format(self):
        for key, value in (("fps", 29), ("fps", 30.0), ("width", 1920), ("height", 1080)):
            with self.subTest(key=key, value=value):
                self.assertInvalid(self.mutated(lambda p: p.update({key: value})))

    def test_reject_non_objects(self):
        self.assertInvalid([])
        self.assertInvalid(self.mutated(lambda p: p.update(shots=["front"])))
        self.assertInvalid(self.mutated(lambda p: p.update(shots=[])))

    def test_reject_unbounded_duration(self):
        self.plan["durationFrames"] = 901
        self.assertInvalid(self.plan)


class RegistryTests(unittest.TestCase):
    def setUp(self):
        self.registry = read_json(REPO / "shared/characters.json")

    def test_registry_paths_and_hashes(self):
        verify_registry(self.registry)

    def test_detects_changed_master(self):
        reg = copy.deepcopy(self.registry)
        reg["characters"][0]["sha256"]["reference"] = "0" * 64
        with self.assertRaisesRegex(ValueError, "master source changed"):
            verify_registry(reg)

    def test_detects_missing_path(self):
        reg = copy.deepcopy(self.registry)
        reg["characters"][0]["preset2d"] = "src/characters/presets/missing.ts"
        with self.assertRaisesRegex(ValueError, "missing"):
            verify_registry(reg)

    def test_rejects_old_schema(self):
        reg = dict(self.registry, schemaVersion=1)
        with self.assertRaises(ValueError):
            verify_registry(reg)


class BuilderCliTests(unittest.TestCase):
    plan = str(ROOT / "examples/smoke.json")

    def test_requires_double_dash(self):
        with self.assertRaises(SystemExit):
            build_proxy.parse_cli(["blender", "--plan", self.plan, "--output", "x.blend"])

    def test_rejects_output_outside_build(self):
        for out in (str(ROOT / "smoke.blend"), str(ROOT / "build/smoke.txt"),
                    str(ROOT / "build/../smoke.blend")):
            with self.subTest(out=out), self.assertRaises(SystemExit):
                build_proxy.parse_cli(["--", "--plan", self.plan, "--output", out])

    def test_rejects_overwrite(self):
        build_dir = ROOT / "build"
        build_dir.mkdir(exist_ok=True)
        with tempfile.NamedTemporaryFile(dir=build_dir, suffix=".blend") as existing:
            with self.assertRaises(SystemExit):
                build_proxy.parse_cli(["--", "--plan", self.plan, "--output", existing.name])

    def test_accepts_valid_args(self):
        out = ROOT / "build/__test_never_written__.blend"
        self.assertFalse(out.exists())
        plan, output = build_proxy.parse_cli(["--", "--plan", self.plan, "--output", str(out)])
        self.assertEqual(plan["durationFrames"], 90)
        self.assertEqual(output, out.resolve())
        self.assertFalse(out.exists())  # parse_cli never writes


if __name__ == "__main__":
    unittest.main()
