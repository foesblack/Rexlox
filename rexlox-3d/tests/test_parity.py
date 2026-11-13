"""shared/proportions.json must match the 2D sources it copies, and the proxy must
follow it (no gaps, ~2.9H tall). These tests only read source text; no npm needed."""
import math
from pathlib import Path
import re
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from geometry import load_proportions, proxy_blocks, srgb_hex_to_linear  # noqa: E402
from pipeline import REPO  # noqa: E402


def js_round(x):
    return math.floor(x + 0.5)  # Math.round, not Python's banker's rounding


def source(rel):
    return (REPO / rel).read_text(encoding="utf-8")


def grab(pattern, text):
    m = re.search(pattern, text)
    if not m:
        raise AssertionError(f"pattern not found in 2D source: {pattern}")
    return m.groups()


class LayoutParityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = load_proportions()
        cls.lay = cls.p["fromLayout"]
        cls.ts = source("src/characters/base/layout.ts")

    def test_unit(self):
        (h,) = grab(r"export const H = (\d+);", self.ts)
        self.assertEqual(int(h), self.p["svgUnitsPerH"])
        self.assertEqual(self.lay["headWidth"], int(h))

    def test_torso(self):
        y, wmul, height = grab(r"torso: \{ x: \d+, y: (\d+), w: Math\.round\(([\d.]+) \* H\), h: (\d+) \}", self.ts)
        H = self.p["svgUnitsPerH"]
        self.assertEqual(self.lay["torsoTopY"], int(y))
        self.assertEqual(self.lay["torsoWidth"], js_round(float(wmul) * H))
        self.assertEqual(self.lay["torsoHeight"], int(height))

    def test_arm(self):
        wmul, length = grab(r"arm: \{ w: Math\.round\(([\d.]+) \* H\), length: (\d+) \}", self.ts)
        self.assertEqual(self.lay["armWidth"], js_round(float(wmul) * self.p["svgUnitsPerH"]))
        self.assertEqual(self.lay["armLength"], int(length))
        dx, dy = grab(r"armRight = \{ x: torso\.x - armHalf \+ (\d+), y: torso\.y \+ (\d+) \}", self.ts)
        self.assertEqual(self.lay["armTorsoOverlap"], int(dx))
        self.assertEqual(self.lay["armTopOffset"], int(dy))
        (sleeve,) = grab(r"long: ([\d.]+)", self.ts)
        self.assertEqual(self.lay["sleeveLong"], float(sleeve))

    def test_legs_and_shoes(self):
        H = self.p["svgUnitsPerH"]
        (vis,) = grab(r"legVisible: Math\.round\(([\d.]+) \* H\)", self.ts)
        (overlap,) = grab(r"legOverlap: (\d+)", self.ts)
        (shoe,) = grab(r"shoe: \{ h: Math\.round\(([\d.]+) \* H\)", self.ts)
        self.assertEqual(self.lay["legVisible"], js_round(float(vis) * H))
        self.assertEqual(self.lay["legOverlap"], int(overlap))
        self.assertEqual(self.lay["shoeHeight"], js_round(float(shoe) * H))
        grab(r"const legW = \(torsoW / 2\) \* sl\.w;", self.ts)  # geometry.py assumes this

    def test_head_bottom(self):
        (y,) = grab(r"head: \{ x: \d+, y: (\d+) \}", self.ts)
        self.assertEqual(self.lay["headBottomY"], int(y))


class BibleAndPaletteParityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = load_proportions()

    def test_bible_heights(self):
        bible = source("REXLOX_CHARACTER_BIBLE.md")
        b = self.p["fromBible"]
        self.assertRegex(bible, rf"Rambut \+ goggles.*≈{b['hairGogglesHeightH']}H")
        self.assertRegex(bible, rf"Kepala bagian wajah.*≈{b['faceHeightH']}H")
        self.assertIn(f"≈ {b['totalHeightH']}H", bible)

    def test_palette(self):
        tokens = source("src/style/tokens.ts")
        for key, hex_color in self.p["palette"].items():
            if key == "source":
                continue
            with self.subTest(key=key):
                (base,) = grab(rf"\n\t{key}: \{{ base: '(#[0-9A-Fa-f]{{6}})'", tokens)
                self.assertEqual(base.upper(), hex_color.upper())
                srgb_hex_to_linear(hex_color)


class ProxyGeometryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.p = load_proportions()
        cls.b = {blk["name"]: blk for blk in proxy_blocks(cls.p)}

    def edges(self, name):
        b = self.b[name]
        return b["x"] - b["w"] / 2, b["x"] + b["w"] / 2, b["z"] - b["h"] / 2, b["z"] + b["h"] / 2

    def test_total_height(self):
        top = max(self.edges(n)[3] for n in self.b)
        self.assertAlmostEqual(top, self.p["fromBible"]["totalHeightH"], delta=0.05)
        self.assertAlmostEqual(min(self.edges(n)[2] for n in self.b), 0.0)

    def test_no_vertical_gaps(self):
        _, _, torso_bottom, torso_top = self.edges("Torso_proxy")
        _, _, head_bottom, head_top = self.edges("Head_proxy")
        self.assertLessEqual(head_bottom, torso_top)          # chin overlaps torso
        self.assertAlmostEqual(self.edges("Hair_proxy")[2], head_top)
        for side in "RL":
            self.assertGreaterEqual(self.edges(f"Leg_{side}_proxy")[3], torso_bottom)
            self.assertAlmostEqual(self.edges(f"Shoe_{side}_proxy")[3], self.edges(f"Leg_{side}_proxy")[2])
            self.assertAlmostEqual(self.edges(f"Hand_{side}_proxy")[3], self.edges(f"Sleeve_{side}_proxy")[2])

    def test_arms_touch_torso_and_legs_touch_each_other(self):
        t_left, t_right, _, _ = self.edges("Torso_proxy")
        self.assertGreaterEqual(self.edges("Sleeve_R_proxy")[1], t_left)   # no shoulder gap
        self.assertLessEqual(self.edges("Sleeve_L_proxy")[0], t_right)
        self.assertAlmostEqual(self.edges("Leg_R_proxy")[1], 0.0)
        self.assertAlmostEqual(self.edges("Leg_L_proxy")[0], 0.0)
        self.assertAlmostEqual(self.edges("Leg_R_proxy")[0], t_left)       # two legs = torso width

    def test_bible_ratios(self):
        self.assertAlmostEqual(self.b["Torso_proxy"]["w"], 1.04)
        self.assertAlmostEqual(self.b["Sleeve_R_proxy"]["w"], 0.44)
        self.assertAlmostEqual(self.b["Leg_R_proxy"]["w"], 0.52)
        self.assertAlmostEqual(self.b["Hand_R_proxy"]["h"], 0.29, delta=0.03)
        self.assertAlmostEqual(self.b["Shoe_R_proxy"]["h"], 0.17, delta=0.01)

    def test_colors_exist(self):
        for b in self.b.values():
            self.assertIn(b["color"], self.p["palette"])


if __name__ == "__main__":
    unittest.main()
