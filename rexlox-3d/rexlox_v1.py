"""Rexlox cinematic 3D v1: approved design values (docs/DESIGN-3D-V1.md).

Pure Python (no bpy) so tests can check it. 1 Blender unit = 1H = 250 SVG units,
Z up, front faces -Y. Front widths/heights come from the 2D sources; depths and
detail sizes are revisable v1 values approved by the owner for rexlox-3d/ only.
"""
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parent
UNITS = 250.0
CX, GROUND = 331.0, 748.0  # SVG torso center x and ground y (layout.ts legBottom)


def X(x):
    return (x - CX) / UNITS


def Z(y):
    return (GROUND - y) / UNITS


# ---- depths / rounding (v1, revisable) -------------------------------------------
HEAD_DEPTH = 0.92
TORSO_DEPTH = 0.52
ARM_DEPTH = 0.44
LEG_DEPTH = 0.52
SHOE_BACK, SHOE_FRONT = 0.28, -0.32
SOLE_H = 0.03

HEAD_FRONT = -HEAD_DEPTH / 2
TORSO_FRONT = -TORSO_DEPTH / 2
LEG_FRONT = -LEG_DEPTH / 2

# ---- rounded-box parts: name -> (bone, colorKey, x0, x1, y0, y1, z0, z1, bevel) ----
BOX_PARTS = {
    "Head": ("head", "skin", X(205), X(455), HEAD_FRONT, -HEAD_FRONT, Z(350), Z(130), 0.12),
    "Torso": ("torso", "hoodie", X(201), X(461), TORSO_FRONT, -TORSO_FRONT, Z(580), Z(342), 0.035),
    "Sleeve.R": ("arm.R", "hoodie", X(92), X(202), -ARM_DEPTH / 2, ARM_DEPTH / 2, Z(521), Z(345), 0.05),
    "Sleeve.L": ("arm.L", "hoodie", X(460), X(570), -ARM_DEPTH / 2, ARM_DEPTH / 2, Z(521), Z(345), 0.05),
    "Hand.R": ("arm.R", "skin", X(92) + 0.004, X(202) - 0.004, -ARM_DEPTH / 2 + 0.004, ARM_DEPTH / 2 - 0.004,
               Z(595), Z(513), 0.05),
    "Hand.L": ("arm.L", "skin", X(460) + 0.004, X(570) - 0.004, -ARM_DEPTH / 2 + 0.004, ARM_DEPTH / 2 - 0.004,
               Z(595), Z(513), 0.05),
    "Pants.R": ("leg.R", "pants", X(201), X(331) - 0.002, LEG_FRONT, -LEG_FRONT, Z(709), Z(572), 0.016),
    "Pants.L": ("leg.L", "pants", X(331) + 0.002, X(461), LEG_FRONT, -LEG_FRONT, Z(709), Z(572), 0.016),
    "Shoe.R": ("leg.R", "shoes", X(198), X(320), SHOE_FRONT, SHOE_BACK, SOLE_H, Z(705), 0.04),
    "Shoe.L": ("leg.L", "shoes", X(342), X(464), SHOE_FRONT, SHOE_BACK, SOLE_H, Z(705), 0.04),
    "Sole.R": ("leg.R", "shoeSole", X(198) - 0.004, X(320) + 0.004, SHOE_FRONT - 0.004, SHOE_BACK + 0.004,
               0.0, SOLE_H + 0.004, 0.012),
    "Sole.L": ("leg.L", "shoeSole", X(342) - 0.004, X(464) + 0.004, SHOE_FRONT - 0.004, SHOE_BACK + 0.004,
               0.0, SOLE_H + 0.004, 0.012),
    "Hood": ("torso", "hoodie", -0.33, 0.33, 0.24, 0.37, 1.36, 1.63, 0.06),
    "HoodLining": ("torso", "collar", -0.29, 0.29, 0.262, 0.335, 1.60, 1.645, 0.015),
    "CollarBand": ("torso", "collar", X(201) - 0.006, X(461) + 0.006, TORSO_FRONT - 0.006, -TORSO_FRONT + 0.006,
                   Z(342) - 0.03, Z(342) + 0.004, 0.02),
}

# ---- bones (one armature); head/tail in world space at rest ------------------------
ARM_PIVOT_X = X(148)  # layout.ts armRight.x = torso.x - armHalf + 2
SHOULDER_Z = Z(345)   # layout.ts armRight.y = torso.y + 3
HIP_Z = Z(580)
NECK = (X(330), 0.0, Z(350))
BONES = {
    # name: (head, tail, parent, deform)
    "root": ((0, 0, 0), (0, -0.6, 0), None, False),
    "body": ((0, 0, HIP_Z), (0, 0, HIP_Z + 0.3), "root", False),
    "torso": ((0, 0, HIP_Z), (0, 0, Z(342)), "body", True),
    "head": (NECK, (NECK[0], -0.6, NECK[2]), "torso", True),
    "arm.R": ((ARM_PIVOT_X, 0, SHOULDER_Z), (ARM_PIVOT_X, 0, SHOULDER_Z - 1.0), "torso", True),
    "arm.L": ((-ARM_PIVOT_X, 0, SHOULDER_Z), (-ARM_PIVOT_X, 0, SHOULDER_Z - 1.0), "torso", True),
    "leg.R": ((X(266), 0, HIP_Z), (X(266), 0, 0.0), "body", True),
    "leg.L": ((X(396), 0, HIP_Z), (X(396), 0, 0.0), "body", True),
    "ik_arm.R": ((ARM_PIVOT_X, 0, SHOULDER_Z - 1.0), (ARM_PIVOT_X, 0, SHOULDER_Z - 1.2), "root", False),
    "ik_arm.L": ((-ARM_PIVOT_X, 0, SHOULDER_Z - 1.0), (-ARM_PIVOT_X, 0, SHOULDER_Z - 1.2), "root", False),
    "ik_leg.R": ((X(266), 0, 0.0), (X(266), -0.25, 0.0), "root", False),
    "ik_leg.L": ((X(396), 0, 0.0), (X(396), -0.25, 0.0), "root", False),
    "look": ((NECK[0], -3.0, NECK[2]), (NECK[0], -3.0, NECK[2] + 0.2), "root", False),
}
MAIN_PARTS = ("head", "torso", "arm.L", "arm.R", "leg.L", "leg.R")
# Damped Track "IK"/LookAt: bone -> target. Influence is the keyed control (default 0 = FK).
AIM = {"arm.R": "ik_arm.R", "arm.L": "ik_arm.L", "leg.R": "ik_leg.R", "leg.L": "ik_leg.L", "head": "look"}

# ---- goggles / strap ---------------------------------------------------------------
STRAP = {"cx": X(330), "cy": 0.0175, "hx": 0.516, "hy": 0.4875, "r": 0.13, "t": 0.03, "z0": Z(155), "z1": Z(127)}
GOGGLES = {"cx": (X(272), X(385)), "z": Z(140), "rim_r": 31 / UNITS, "lens_r": 22 / UNITS,
           "rim_y0": -0.50, "rim_y1": -0.55, "lens_front": -0.535, "lens_t": 0.02}
# v1.1 (revisable): deeper rounded rims and convex lenses; outer radius stays the 2D rim (31/250).
GOGGLES_V11 = {
    "cup_y0": -0.50, "cup_y1": -0.545,            # short tube from the strap to the torus rim
    "torus_y": -0.548, "torus_major": 0.104, "torus_minor": 0.020,   # outer = 0.124 = 2D rim
    "lens_r": 0.088, "lens_base_y": -0.528, "lens_sag": 0.018,       # dome apex at y = -0.546
    "depth_total": 0.068,                         # strap front (-0.50) to rim front (-0.568)
}
HEAD_BEVEL_SEGMENTS = 4  # v1.1 (was 3)

# ---- hair base: forehead line under the strap, x clamp just outside the head sides ----
HAIR = {"base_z": Z(140), "x_min": -0.512, "x_max": 0.508}

# ---- face: copied from src/characters/base/face/expressions.ts (parity-tested) -------
EYE_CX = (272, 385)
BROW_HALF = 36
SENANG_EYE = {"cy": 236, "rx": 31, "ry": 37, "pupilR": 22.5, "pupilDx": 0, "pupilDy": 0,
              "upperLid": 0, "lowerLid": 0}
EXPRESSIONS = {
    "senang": {"brow": (184, 184, 180), "eye": {},
               "mouth": ("curve", 287, 292, 331, 330, 375, 292)},
    "sedih": {"brow": (190, 172, 182), "eye": {"pupilDy": 7, "upperLid": 0.2},
              "mouth": ("curve", 295, 312, 331, 282, 367, 312)},
    "kaget": {"brow": (190, 190, 171), "eye": {"cy": 240, "rx": 31 * 1.2, "ry": 37 * 1.2, "pupilR": 15},
              "mouth": ("oval", 331, 306, 16, 21)},
    "marah": {"brow": (180, 200, 190), "eye": {"upperLid": 1 / 3},
              "mouth": ("teeth", 300, 292, 62, 24)},
    "tekad": {"brow": (181, 191, 185), "eye": {"lowerLid": 0.24},
              "mouth": ("curve", 290, 300, 338, 318, 377, 287)},
}
EXPRESSION_ORDER = ("senang", "sedih", "kaget", "marah", "tekad")
FACE_Y = HEAD_FRONT  # head front plane


def eye_pose(name):
    pose = dict(SENANG_EYE)
    pose.update(EXPRESSIONS[name]["eye"])
    return pose


# ---- torso front details (SVG polygons, same as the front study) --------------------
def quad(a, b, c, n=16):
    return [((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
             (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1]) for t in (i / n for i in range(n + 1))]


def ellipse(cx, cy, rx, ry, n=32):
    return [(cx + rx * math.cos(2 * math.pi * i / n), cy + ry * math.sin(2 * math.pi * i / n)) for i in range(n)]


def logo_outline():
    return ([(290, 398), (348, 398)] + quad((348, 398), (378, 398), (378, 424))[1:]
            + quad((378, 424), (378, 443), (360, 449))[1:]
            + [(381, 490), (350, 490), (333, 453), (320, 453), (320, 490), (290, 490)])


def logo_aperture():
    return ([(320, 420), (344, 420)] + quad((344, 420), (352, 420), (352, 428))[1:]
            + quad((352, 428), (352, 436), (344, 436))[1:] + [(320, 436)])


POCKET = [(262, 518), (409, 518), (451, 578), (211, 578)]
COLLAR = [(238, 342)] + quad((238, 342), (331, 404), (424, 342))[1:]
STRINGS_X = (266, 398)
BUCKLE = (326.5, 586, 9, 20)


# ---- sources -------------------------------------------------------------------------
def palette():
    """Base colors from tokens.ts, plus the v1 sole color (shoes.shade)."""
    text = (REPO / "src/style/tokens.ts").read_text(encoding="utf-8")
    tones = {}
    for key, body in re.findall(r"^\s*(\w+):\s*\{([^{}]+)\}", text, re.M):
        colors = dict(re.findall(r"(base|shade|highlight):\s*'(#[0-9A-Fa-f]{6})'", body))
        if colors:
            tones[key] = colors
    p = {k: v["base"] for k, v in tones.items()}
    p["shoeSole"] = tones["shoes"]["shade"]
    p["lensHighlight"] = tones["goggleLens"]["highlight"]
    p["eyeHighlight"] = tones["white"]["base"]
    return p


def hair_polygon():
    text = (REPO / "src/characters/presets/rexlox.ts").read_text(encoding="utf-8")
    m = re.search(r"points: '([^']+)'", text)
    return [tuple(map(float, p.split(","))) for p in m.group(1).split()]


# ---- hair v1.1: cap + individual spikes ------------------------------------------------
# Front spikes are (left valley, tip, right valley) triples of the preset polygon, so
# cap-front + spike fronts == the 2D polygon exactly (front silhouette unchanged).
FRONT_SPIKES = (((199, 92), (222, 58), (242, 82)), ((242, 82), (283, 25), (306, 66)),
                ((306, 66), (346, 10), (374, 62)), ((374, 62), (410, 32), (428, 72)),
                ((428, 72), (462, 55), (466, 92)))
HAIR_V11 = {
    "front_y": -0.495,
    # cap loft sections: (y, height scale above base_z); top slopes down toward the back
    "cap_sections": ((-0.495, 1.0), (-0.20, 1.0), (0.15, 0.82), (0.50, 0.55)),
    # front spike sections: (y, spike-height scale over its chord, extra backward tip shift)
    "spike_sections": ((-0.495, 1.0, 0.0), (-0.10, 0.88, 0.06), (0.38, 0.5, 0.22)),
    "cap_mean_height": 0.25,  # mean cap-front height above base_z (for back-row bases)
    # back rows (v1.1 choice: 2 rows, revisable): (x centers in SVG units, base y, base depth,
    # base width, apex back shift, apex rise)
    "rows": (((252, 314, 378, 440), 0.14, 0.24, 0.16, 0.30, 0.20),
             ((222, 290, 362, 432), 0.40, 0.20, 0.15, 0.30, 0.06)),
    "embed": 0.04,
    # back of the head: panel with a zigzag nape edge (replaces the v1 flat block), plus
    # rows of spikes pointing back/down: (z center, x centers SVG, base half-size, apex back, apex drop)
    "back_panel": {"y0": 0.455, "y1": 0.505, "top": 2.48, "side_bottom": 2.02,
                   "tip_z": 1.86, "notch_z": 1.99, "tips": 5, "x0": -0.512, "x1": 0.508},
    "back_rows": ((2.30, (240, 300, 362, 424), 0.08, 0.20, 0.10),
                  (2.07, (270, 331, 392), 0.075, 0.17, 0.12)),
}


def back_panel_outline():
    """(x, z) outline of the back hair panel, clockwise seen from the back."""
    b = HAIR_V11["back_panel"]
    pts = [(b["x0"], b["top"]), (b["x1"], b["top"]), (b["x1"], b["side_bottom"])]
    n = b["tips"]
    span = b["x1"] - b["x0"]
    for i in range(n):  # right -> left: notch, tip, ..., ending at the left side
        x_tip = b["x1"] - span * (i + 0.5) / n
        x_notch = b["x1"] - span * (i + 1) / n
        pts.append((x_tip, b["tip_z"]))
        if i < n - 1:
            pts.append((x_notch, b["notch_z"]))
    pts.append((b["x0"], b["side_bottom"]))
    return pts


def back_down_spikes():
    """Pyramids on the back panel pointing backward and down."""
    y = HAIR_V11["back_panel"]["y1"] - 0.02
    out = []
    for zc, xs, half, back, drop in HAIR_V11["back_rows"]:
        for sx in xs:
            cx = X(sx)
            corners = [(cx - half, y, zc + half), (cx + half, y, zc + half),
                       (cx + half, y, zc - half), (cx - half, y, zc - half)]
            out.append((corners, (cx, y + back, zc - drop)))
    return out


def _cap_scale(y):
    secs = HAIR_V11["cap_sections"]
    if y <= secs[0][0]:
        return secs[0][1]
    for (y0, s0), (y1, s1) in zip(secs, secs[1:]):
        if y <= y1:
            return s0 + (s1 - s0) * (y - y0) / (y1 - y0)
    return secs[-1][1]


def _clamp_x(sx):
    return min(max(X(sx), HAIR["x_min"]), HAIR["x_max"])


def cap_polygon():
    """Preset polygon with the five spike tips replaced by their chords."""
    tips = {spike[1] for spike in FRONT_SPIKES}
    return [p for p in hair_polygon() if p not in tips]


def cap_sections():
    base = HAIR["base_z"]
    out = []
    for y, s in HAIR_V11["cap_sections"]:
        ring = []
        for sx, sy in cap_polygon():
            z = Z(sy)
            if z > base:
                z = base + (z - base) * s
            ring.append((_clamp_x(sx), y, z))
        out.append(ring)
    return out


def front_spike_sections(spike):
    """Triangular loft sections for one front spike; section 0 is the exact 2D triangle."""
    base = HAIR["base_z"]
    (lx, ly), (tx, ty), (rx, ry) = spike
    out = []
    for y, hs, shift in HAIR_V11["spike_sections"]:
        cs = _cap_scale(y)
        left = (_clamp_x(lx), y, base + (Z(ly) - base) * cs)
        right = (_clamp_x(rx), y, base + (Z(ry) - base) * cs)
        chord = (left[2] + right[2]) / 2
        tip_front = Z(ty) - (Z(ly) + Z(ry)) / 2  # tip height above its chord at the front
        tip = (_clamp_x(tx), y + shift, chord + tip_front * hs)
        out.append([left, tip, right])
    return out


def back_row_spikes():
    """Pyramids (4 base corners + apex) growing out of the cap toward the top/back."""
    base = HAIR["base_z"]
    h = HAIR_V11
    spikes = []
    for xs, by, depth, width, back, rise in h["rows"]:
        for sx in xs:
            cx = X(sx)
            y0, y1 = by - depth / 2, by + depth / 2
            z0 = base + h["cap_mean_height"] * _cap_scale(y0) - h["embed"]
            z1 = base + h["cap_mean_height"] * _cap_scale(y1) - h["embed"]
            corners = [(cx - width / 2, y0, z0), (cx + width / 2, y0, z0),
                       (cx + width / 2, y1, z1), (cx - width / 2, y1, z1)]
            top = base + h["cap_mean_height"] * _cap_scale(by) + rise
            spikes.append((corners, (cx, by + back, top)))
    return spikes


def load_proportions():
    return json.loads((REPO / "shared/proportions.json").read_text(encoding="utf-8"))


def front_extents():
    """Expected front (X/Z) extents of main parts, for proportion tests."""
    out = {}
    for name, (_, _, x0, x1, _, _, z0, z1, _) in BOX_PARTS.items():
        out[name] = {"w": x1 - x0, "h": z1 - z0, "x0": x0, "x1": x1, "z0": z0, "z1": z1}
    return out
