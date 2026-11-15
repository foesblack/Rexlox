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


# ---- hair v1.2: head-following mass + merged spike groups ---------------------------
# Front spikes are (left valley, tip, right valley) triples of the preset polygon. Their
# front faces project exactly onto the 2D triangles, and every other hair part projects
# inside the 2D hair polygon / head / strap, so the front silhouette is unchanged.
FRONT_SPIKES = (((199, 92), (222, 58), (242, 82)), ((242, 82), (283, 25), (306, 66)),
                ((306, 66), (346, 10), (374, 62)), ((374, 62), (410, 32), (428, 72)),
                ((428, 72), (462, 55), (466, 92)))
HAIR_V12 = {
    # rounded mass hugging the top/sides/back of the head (x0, x1, y0, y1, z0, z1, bevel)
    "mass": (-0.512, 0.508, -0.48, 0.50, 2.38, 2.62, 0.10),
    "back": (-0.49, 0.48, 0.40, 0.515, 2.00, 2.60, 0.05),
    "sideburns": {"R": (-0.512, -0.468), "L": (0.484, 0.508), "y": (-0.47, 0.50), "z": (2.32, 2.40), "bevel": 0.015},
    # spikes grow out of the mass top (base_z is embedded under the mass top 2.62)
    "base_z": 2.58,
    "front": {"y": -0.495, "lean": 0.03, "depth": 0.30},  # near-vertical front faces
    # rows behind each front spike: (base y0, base y1, apex y, height scale, width scale)
    "rows": ((-0.20, 0.22, 0.06, 0.82, 0.85), (0.10, 0.50, 0.36, 0.55, 0.75)),
    # nape: downward locks along the bottom of the back mass
    "nape": {"tips": 5, "x0": -0.47, "x1": 0.46, "y0": 0.43, "y1": 0.515, "base_z": 2.06,
             "tip_z": 1.86, "tip_y": 0.50},
    # locks lying on the back: (z center, x centers SVG, half size, outward, drop)
    "locks": ((2.40, (240, 300, 362, 424), 0.075, 0.04, 0.16), (2.20, (270, 331, 392), 0.07, 0.04, 0.15)),
    "max_apex_shift": 0.12,
    "front_cap": (-0.49, -0.15),  # y of the valley-line front face and where it meets the mass top  # no long horizontal tips: apex stays near its base center (y)
}
SPIKE_FACES = ((3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4))  # quad base + apex


def _clamp_x(sx):
    return min(max(X(sx), HAIR["x_min"]), HAIR["x_max"])


def hair_boxes():
    """Rounded boxes of the hair mass: name -> (x0, x1, y0, y1, z0, z1, bevel)."""
    h = HAIR_V12
    s = h["sideburns"]
    out = {"HairMass": h["mass"], "HairBack": h["back"]}
    for side in ("R", "L"):
        out[f"Sideburn.{side}"] = (*s[side], *s["y"], *s["z"], s["bevel"])
    return out


def hair_spikes():
    """Pyramids: name -> (4 base corners, apex). Base corners order: FL, FR, BR, BL."""
    h = HAIR_V12
    bz, f = h["base_z"], h["front"]
    out = {}
    for i, ((lx, ly), (tx, ty), (rx, ry)) in enumerate(FRONT_SPIKES, 1):
        # spikes sit above the strap, so they keep the exact 2D x (no strap clearance clamp)
        L, T, R = (X(lx), Z(ly)), (X(tx), Z(ty)), (X(rx), Z(ry))
        yb = f["y"] + f["depth"]
        out[f"HairSpike.F{i}"] = ([(L[0], f["y"], L[1]), (R[0], f["y"], R[1]), (R[0], yb, bz), (L[0], yb, bz)],
                                  (T[0], f["y"] + f["lean"], T[1]))
        chord = (L[1] + R[1]) / 2
        for r, (y0, y1, ay, hs, ws) in enumerate(h["rows"], 1):
            x0, x1 = T[0] - ws * (T[0] - L[0]), T[0] + ws * (R[0] - T[0])
            out[f"HairSpike.R{r}.{i}"] = ([(x0, y0, bz), (x1, y0, bz), (x1, y1, bz), (x0, y1, bz)],
                                          (T[0], ay, chord + (T[1] - chord) * hs))
    n = h["nape"]
    span = (n["x1"] - n["x0"]) / n["tips"]
    for i in range(n["tips"]):
        cx = n["x0"] + span * (i + 0.5)
        out[f"HairNape.{i + 1}"] = ([(cx - span / 2, n["y0"], n["base_z"]), (cx + span / 2, n["y0"], n["base_z"]),
                                     (cx + span / 2, n["y1"], n["base_z"]), (cx - span / 2, n["y1"], n["base_z"])],
                                    (cx, n["tip_y"], n["tip_z"]))
    yb = h["back"][3] - 0.015
    k = 0
    for zc, xs, half, outward, drop in h["locks"]:
        for sx in xs:
            k += 1
            cx = X(sx)
            out[f"HairLock.{k}"] = ([(cx - half, yb, zc + half), (cx + half, yb, zc + half),
                                     (cx + half, yb, zc - half), (cx - half, yb, zc - half)],
                                    (cx, yb + outward + 0.015, zc - drop))
    return out


def cap_polygon():
    """Preset polygon with the five spike tips replaced by their chords (valley line)."""
    tips = {spike[1] for spike in FRONT_SPIKES}
    return [p for p in hair_polygon() if p not in tips]


def front_cap_rings():
    """Short loft at the front of the mass: its front ring is the 2D valley-line outline,
    its back ring is flattened to the mass top, so the front hair face matches the 2D cap
    while the mass behind follows the head."""
    h = HAIR_V12
    top = h["mass"][5]
    front = [(_clamp_x(sx), h["front_cap"][0], Z(sy)) for sx, sy in cap_polygon()]
    back = [(x, h["front_cap"][1], min(z, top)) for x, _, z in front]
    return [front, back]


def _in_poly(pts, x, z):
    inside = False
    for (x1, z1), (x2, z2) in zip(pts, pts[1:] + pts[:1]):
        if (z1 > z) != (z2 > z) and x < x1 + (z - z1) * (x2 - x1) / (z2 - z1):
            inside = not inside
    return inside


def front_allowed(x, z, tol=0.003):
    """True when (x, z) seen from the front lies inside the 2D hair polygon, the head
    block or the goggle strap, i.e. hair there cannot change the front silhouette."""
    poly = [(X(sx), Z(sy)) for sx, sy in hair_polygon()]
    _, _, hx0, hx1, _, _, hz0, hz1, _ = BOX_PARTS["Head"]
    sx0, sx1 = STRAP["cx"] - STRAP["hx"] - STRAP["t"], STRAP["cx"] + STRAP["hx"] + STRAP["t"]
    for dx in (0.0, -tol, tol):
        for dz in (0.0, -tol, tol):
            px, pz = x + dx, z + dz
            if (_in_poly(poly, px, pz) or (hx0 <= px <= hx1 and hz0 <= pz <= hz1)
                    or (sx0 <= px <= sx1 and STRAP["z0"] <= pz <= STRAP["z1"])):
                return True
    return False


def load_proportions():
    return json.loads((REPO / "shared/proportions.json").read_text(encoding="utf-8"))


def front_extents():
    """Expected front (X/Z) extents of main parts, for proportion tests."""
    out = {}
    for name, (_, _, x0, x1, _, _, z0, z1, _) in BOX_PARTS.items():
        out[name] = {"w": x1 - x0, "h": z1 - z0, "x0": x0, "x1": x1, "z0": z0, "z1": z1}
    return out
