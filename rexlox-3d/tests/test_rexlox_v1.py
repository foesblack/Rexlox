"""Rexlox 3D v1: spec parity with the 2D sources, builder CLI guards, and (when
REXLOX_BLENDER points to blender.exe) a real build + reopen + rig check in Blender."""
import os
from pathlib import Path
import re
import subprocess
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "blender"))
import rexlox_v1 as V  # noqa: E402
import build_rexlox_v1 as B  # noqa: E402  (no bpy import at module level)

BLENDER = os.environ.get("REXLOX_BLENDER")


class SpecParityTests(unittest.TestCase):
    def setUp(self):
        self.p = V.load_proportions()
        self.u = self.p["svgUnitsPerH"]
        self.lay = self.p["fromLayout"]
        self.ext = V.front_extents()

    def test_front_widths_follow_proportions(self):
        self.assertAlmostEqual(self.ext["Head"]["w"], self.lay["headWidth"] / self.u)
        self.assertAlmostEqual(self.ext["Torso"]["w"], self.lay["torsoWidth"] / self.u)
        self.assertAlmostEqual(self.ext["Torso"]["h"], self.lay["torsoHeight"] / self.u)
        self.assertAlmostEqual(self.ext["Sleeve.R"]["w"], self.lay["armWidth"] / self.u)
        self.assertAlmostEqual(self.ext["Pants.R"]["w"] + self.ext["Pants.L"]["w"],
                               self.lay["torsoWidth"] / self.u - 0.004, places=6)
        self.assertAlmostEqual(self.ext["Shoe.R"]["z1"], self.lay["shoeHeight"] / self.u)
        self.assertAlmostEqual(self.ext["Torso"]["z0"], self.lay["legVisible"] / self.u)

    def test_arm_length_and_sleeve(self):
        top, bottom = self.ext["Sleeve.R"]["z1"], self.ext["Hand.R"]["z0"]
        self.assertAlmostEqual(top - bottom, self.lay["armLength"] / self.u)
        self.assertAlmostEqual((top - self.ext["Sleeve.R"]["z0"]) / (top - bottom), self.lay["sleeveLong"], places=2)

    def test_pivots_follow_layout(self):
        self.assertAlmostEqual(V.BONES["arm.R"][0][0], -(self.lay["torsoWidth"] / 2 + self.lay["armWidth"] / 2
                                                         - self.lay["armTorsoOverlap"]) / self.u)
        self.assertAlmostEqual(V.BONES["arm.R"][0][2], V.Z(self.lay["torsoTopY"] + self.lay["armTopOffset"]))
        self.assertAlmostEqual(V.BONES["torso"][0][2], self.ext["Torso"]["z0"])
        self.assertEqual(sorted(V.MAIN_PARTS), sorted(b for b, (_, _, _, d) in V.BONES.items() if d))

    def test_depths_are_volumes(self):
        for name in ("Head", "Torso", "Sleeve.R", "Pants.R", "Shoe.R"):
            _, _, x0, x1, y0, y1, z0, z1, _ = V.BOX_PARTS[name]
            self.assertGreater(y1 - y0, 0.4, name)
        _, _, x0, x1, y0, y1, _, _, _ = V.BOX_PARTS["Head"]
        self.assertAlmostEqual((y1 - y0) / (x1 - x0), 0.92, places=2)  # near-cube head (v1)

    def test_hair_front_is_preset_silhouette(self):
        """Cap front + the five spike-front triangles rebuild the 2D preset polygon exactly."""
        poly = V.hair_polygon()
        tips = [s[1] for s in V.FRONT_SPIKES]
        self.assertEqual(len(V.cap_polygon()) + len(tips), len(poly))
        for spike in V.FRONT_SPIKES:  # each spike is valley-tip-valley, consecutive in the polygon
            i = poly.index(spike[1])
            self.assertEqual((poly[i - 1], poly[i + 1]), (spike[0], spike[2]))
        for (sx, sy), (x, y, z) in zip(V.cap_polygon(), V.cap_sections()[0]):
            self.assertAlmostEqual(z, V.Z(sy))
            self.assertAlmostEqual(y, V.HAIR_V11["front_y"])
            self.assertLessEqual(abs(x - V.X(sx)), 0.04)  # clamp stays under the 2D outline width
        for spike in V.FRONT_SPIKES:
            front = V.front_spike_sections(spike)[0]
            for (sx, sy), (x, y, z) in zip(spike, front):
                self.assertAlmostEqual(z, V.Z(sy))
                self.assertAlmostEqual(y, V.HAIR_V11["front_y"])

    def test_hair_has_volume_toward_back(self):
        for spike in V.FRONT_SPIKES:
            secs = V.front_spike_sections(spike)
            self.assertGreater(secs[-1][1][1], 0.3)              # tip swept back
            self.assertLess(secs[-1][1][2], secs[0][1][2])        # and lower: tapers backward
        head_back = V.BOX_PARTS["Head"][5]
        self.assertTrue(all(apex[1] > head_back for _, apex in V.back_down_spikes()))
        self.assertEqual(len(V.HAIR_V11["rows"]), 2)              # v1.1 choice: two back rows
        outline = V.back_panel_outline()
        self.assertEqual(sum(1 for _, z in outline if abs(z - V.HAIR_V11["back_panel"]["tip_z"]) < 1e-9),
                         V.HAIR_V11["back_panel"]["tips"])        # zigzag nape

    def test_goggles_keep_2d_front_size(self):
        g = V.GOGGLES_V11
        self.assertAlmostEqual(g["torus_major"] + g["torus_minor"], V.GOGGLES["rim_r"], places=3)
        self.assertGreater(g["lens_base_y"] - g["lens_sag"], g["torus_y"] - g["torus_minor"])  # recessed

    def test_expressions_match_2d_source(self):
        text = (V.REPO / "src/characters/base/face/expressions.ts").read_text(encoding="utf-8")
        brows = re.findall(r"\bbrow: \{ outerY: (\d+), innerY: (\d+), ctrlY: (\d+) \}", text)
        mouths = re.findall(r"mouth: \{ kind: '(\w+)', ([^}]*)\}", text)
        for i, name in enumerate(V.EXPRESSION_ORDER):
            with self.subTest(name=name):
                self.assertEqual(tuple(map(int, brows[i])), V.EXPRESSIONS[name]["brow"])
                kind, body = mouths[i]
                nums = tuple(float(n) for n in re.findall(r":\s*(-?\d+(?:\.\d+)?)", body))
                self.assertEqual(kind, V.EXPRESSIONS[name]["mouth"][0])
                self.assertEqual(nums, tuple(float(n) for n in V.EXPRESSIONS[name]["mouth"][1:]))
        for literal in ("cy: 236", "rx: 31", "ry: 37", "pupilR: 22.5", "pupilDy: 7, upperLid: 0.2",
                        "cy: 240, rx: 31 * 1.2, ry: 37 * 1.2, pupilR: 15", "upperLid: 1 / 3", "lowerLid: 0.24"):
            self.assertIn(literal, text)

    def test_palette_keys(self):
        pal = V.palette()
        for key in ("skin", "hair", "hoodie", "pants", "shoes", "goggleStrap", "goggleRim", "goggleLens",
                    "collar", "pocket", "white", "ink", "eyeWhite", "mouthInside", "teeth", "pantsDetail", "shoeSole"):
            self.assertRegex(pal[key], r"^#[0-9A-Fa-f]{6}$", key)
        self.assertEqual(pal["skin"].upper(), V.load_proportions()["palette"]["skin"].upper())


class BuilderCliTests(unittest.TestCase):
    def test_guards(self):
        for argv in (["x", "--output", "a.blend"],
                     ["--", "--output", str(V.ROOT / "a.blend")],
                     ["--", "--output", str(V.ROOT / "build/a.txt")],
                     ["--", "--output", str(V.ROOT / "build/a.blend"), "--render", "top"],
                     ["--", "--output", str(V.ROOT / "build/a.blend"), "--samples", "0"]):
            with self.subTest(argv=argv), self.assertRaises(SystemExit):
                B.parse_cli(argv)

    def test_accepts_two_stills_only(self):
        out, views, samples = B.parse_cli(["--", "--output", str(V.ROOT / "build/__never__.blend"),
                                           "--render", "front,threequarter"])
        self.assertEqual(views, ["front", "threequarter"])
        self.assertEqual(B.VIEWS, ("front", "threequarter", "side", "back"))
        self.assertFalse(out.exists())


@unittest.skipUnless(BLENDER and Path(BLENDER).is_file(), "set REXLOX_BLENDER to run Blender checks")
class BlenderIntegrationTests(unittest.TestCase):
    def test_build_reopen_and_rig(self):
        build = V.ROOT / "build"
        build.mkdir(exist_ok=True)
        blend = build / f"_test_v1_{os.getpid()}.blend"
        report = build / f"_test_v1_{os.getpid()}-check.json"
        made = [blend, blend.with_suffix(".json"), report]
        try:
            b = subprocess.run([BLENDER, "--background", "--factory-startup", "--python",
                                str(V.ROOT / "blender/build_rexlox_v1.py"), "--", "--output", str(blend)],
                               capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
            self.assertIn("REXLOX_V1_REPORT", b.stdout, b.stdout[-2000:] + b.stderr[-2000:])
            c = subprocess.run([BLENDER, "--background", "--factory-startup", "--disable-autoexec", str(blend),
                                "--python", str(V.ROOT / "blender/check_rexlox_v1.py"), "--", "--report", str(report)],
                               capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
            self.assertIn("REXLOX_V1_CHECK PASS", c.stdout, c.stdout[-3000:])
            for log in (b.stdout + b.stderr, c.stdout + c.stderr):
                self.assertNotIn("Dependency cycle", log)
                self.assertNotIn("Traceback", log)
        finally:
            for path in made:
                if path.exists():
                    path.unlink()


if __name__ == "__main__":
    unittest.main()
