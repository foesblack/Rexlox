"""Front-view proxy geometry for Rexlox, derived from shared/proportions.json.

Pure Python (no bpy) so it can be unit tested. Units: 1 Blender unit = 1H (head width).
Z is up, ground at z=0, X is left/right as seen by the front camera (-Y looking +Y).
Y (depth) is NOT a design value: bible §5/§8 leave depth undefined.
"""
import json
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
PROPORTIONS = REPO / "shared/proportions.json"

# Arbitrary technical depths. Not approved; do not reuse for a real model.
PROXY_DEPTH = {"head": 0.5, "hair": 0.55, "torso": 0.5, "arm": 0.4, "leg": 0.4, "shoe": 0.45}


def load_proportions(path=PROPORTIONS):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def proxy_blocks(p):
    """Return a list of dicts: name, x, z (center), w, h, depth, color (palette key)."""
    u = p["svgUnitsPerH"]
    lay = p["fromLayout"]
    L = {k: lay[k] / u for k in lay if k not in ("source", "sleeveLong")}
    bible = p["fromBible"]

    torso_bottom = L["legVisible"]          # visible leg ends under the torso
    torso_top = torso_bottom + L["torsoHeight"]
    head_bottom = torso_top - (L["headBottomY"] - L["torsoTopY"])  # chin overlaps torso top
    face_top = head_bottom + bible["faceHeightH"]
    hair_top = face_top + bible["hairGogglesHeightH"]

    leg_w = L["torsoWidth"] / 2             # two legs = torso width (layout.ts legW)
    arm_w = L["armWidth"]
    arm_top = torso_top - L["armTopOffset"]
    arm_bottom = arm_top - L["armLength"]
    sleeve_bottom = arm_top - L["armLength"] * lay["sleeveLong"]
    arm_cx = L["torsoWidth"] / 2 + arm_w / 2 - L["armTorsoOverlap"]
    shoe_top = L["shoeHeight"]
    pants_top = torso_bottom + L["legOverlap"]  # hidden under the torso, like the 2D rig

    def blk(name, x, z0, z1, w, depth, color):
        return {"name": name, "x": x, "z": (z0 + z1) / 2, "w": w, "h": z1 - z0,
                "depth": PROXY_DEPTH[depth], "color": color}

    blocks = [
        blk("Hair_proxy", 0.0, face_top, hair_top, L["headWidth"], "hair", "hair"),
        blk("Head_proxy", 0.0, head_bottom, face_top, L["headWidth"], "head", "skin"),
        blk("Torso_proxy", 0.0, torso_bottom, torso_top, L["torsoWidth"], "torso", "hoodie"),
    ]
    for side, x in (("R", -arm_cx), ("L", arm_cx)):
        blocks.append(blk(f"Sleeve_{side}_proxy", x, sleeve_bottom, arm_top, arm_w, "arm", "hoodie"))
        blocks.append(blk(f"Hand_{side}_proxy", x, arm_bottom, sleeve_bottom, arm_w, "arm", "skin"))
    for side, x in (("R", -leg_w / 2), ("L", leg_w / 2)):
        blocks.append(blk(f"Leg_{side}_proxy", x, shoe_top, pants_top, leg_w, "leg", "pants"))
        blocks.append(blk(f"Shoe_{side}_proxy", x, 0.0, shoe_top, leg_w, "shoe", "shoes"))
    return blocks


def srgb_hex_to_linear(hex_color):
    """'#RRGGBB' (sRGB, as in tokens.ts) -> linear RGB floats for Blender colors."""
    def chan(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    h = hex_color.lstrip("#")
    if len(h) != 6:
        raise ValueError(f"bad hex color {hex_color!r}")
    return tuple(chan(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
