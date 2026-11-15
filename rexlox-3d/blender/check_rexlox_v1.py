"""Checks a saved Rexlox v1 .blend after reopening it (never saves, never renders).

blender --background --factory-startup --disable-autoexec rexlox-3d/build/X.blend \
    --python rexlox-3d/blender/check_rexlox_v1.py -- --report rexlox-3d/build/X-check.json
"""
import json
import math
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import rexlox_v1 as V  # noqa: E402

import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

args = sys.argv[sys.argv.index("--") + 1:]
report_path = Path(args[args.index("--report") + 1]).resolve()
if not report_path.is_relative_to((V.ROOT / "build").resolve()):
    raise SystemExit("report must be inside rexlox-3d/build/")

checks = {}


def check(name, ok, detail=None):
    checks[name] = {"ok": bool(ok), "detail": detail}


scene = bpy.context.scene
rig = bpy.data.objects["RexloxRig"]
pb = rig.pose.bones
TOL = 0.006


def upd():
    bpy.context.view_layer.update()


def set_prop(key, value):
    """Custom-property edits from Python do not tag the depsgraph; tag the rig so drivers re-run
    (in the UI or with keyframes Blender tags it itself)."""
    pb["root"][key] = value
    rig.update_tag()
    upd()


def bbox(name):
    dg = bpy.context.evaluated_depsgraph_get()
    o = bpy.data.objects[name].evaluated_get(dg)
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi


def center(name):
    lo, hi = bbox(name)
    return (lo + hi) / 2


def mw(name):
    dg = bpy.context.evaluated_depsgraph_get()
    return bpy.data.objects[name].evaluated_get(dg).matrix_world.copy()


def reset():
    for p in pb:
        p.location = (0, 0, 0)
        p.rotation_euler = (0, 0, 0)
        p.scale = (1, 1, 1)
        for c in p.constraints:
            c.influence = 0.0
    pb["root"]["expression"] = 0
    pb["root"]["blink"] = 0.0
    upd()


# ---------- file / scene ----------
check("reopened_file", bpy.data.filepath.endswith(".blend"), bpy.data.filepath)
check("scene_format", (scene.render.resolution_x, scene.render.resolution_y, scene.render.fps,
                       scene.frame_start, scene.frame_end) == (1080, 1920, 30, 1, 90))
check("design_status", "owner-approved" in scene.get("design_status", ""))
check("single_armature", len([o for o in bpy.data.objects if o.type == "ARMATURE"]) == 1)
check("bones_match_spec", sorted(b.name for b in rig.data.bones) == sorted(V.BONES))
deform = sorted(b.name for b in rig.data.bones if b.use_deform)
check("six_main_parts", deform == sorted(V.MAIN_PARTS), deform)
no_hinge = all(rig.data.bones[n].children.keys() == [] or n in ("torso",) for n in ("arm.L", "arm.R", "leg.L", "leg.R", "head"))
check("rigid_limbs_no_extra_joints", no_hinge)

# Every model object follows a bone of the one armature.
model = [o for o in bpy.data.objects if o.type in ("MESH", "CURVE") and o.name != "Floor"]
unparented = [o.name for o in model if o.parent != rig or o.parent_type != "BONE" or o.parent_bone not in V.BONES]
check("all_parts_bone_parented", not unparented, unparented[:10])

# Drivers: only on face objects, simple expressions only (work with autoexec disabled).
drivers, bad = 0, []
for o in bpy.data.objects:
    ad = o.animation_data
    for fc in (ad.drivers if ad else []):
        drivers += 1
        d = fc.driver
        if d.type != "SCRIPTED" or not d.is_simple_expression or not d.is_valid:
            bad.append(f"{o.name}:{fc.data_path}")
rig_drivers = len(rig.animation_data.drivers) if rig.animation_data else 0
check("drivers_simple_valid", drivers > 0 and not bad, {"count": drivers, "bad": bad[:5]})
check("rig_has_no_drivers", rig_drivers == 0)
cons = {(p.name, c.type, c.subtarget) for p in pb for c in p.constraints}
check("constraints_only_aim", cons == {(b, "DAMPED_TRACK", t) for b, t in V.AIM.items()}, sorted(cons))
check("no_actions", len(bpy.data.actions) == 0)
check("no_images_or_libraries", len(bpy.data.images) == 0 and len(bpy.data.libraries) == 0)
emission = [m.name for m in bpy.data.materials if m.node_tree and any(
    n.bl_idname == "ShaderNodeEmission" for n in m.node_tree.nodes)]
check("no_emission_materials", not emission, emission)

# ---------- proportions at rest (world bounding boxes) ----------
reset()
exp = V.front_extents()
prop_err = {}
for name in ("Head", "Torso", "Sleeve.R", "Sleeve.L", "Pants.R", "Pants.L", "Shoe.R", "Hand.R"):
    lo, hi = bbox(name)
    e = exp[name]
    err = max(abs((hi.x - lo.x) - e["w"]), abs((hi.z - lo.z) - e["h"]), abs(lo.x - e["x0"]), abs(lo.z - e["z0"]))
    prop_err[name] = round(err, 4)
check("front_part_extents", max(prop_err.values()) < TOL, prop_err)
p = V.load_proportions()
u = p["svgUnitsPerH"]
lay = p["fromLayout"]
torso_lo, torso_hi = bbox("Torso")
check("torso_ratio", abs((torso_hi.x - torso_lo.x) - lay["torsoWidth"] / u) < TOL
      and abs((torso_hi.z - torso_lo.z) - lay["torsoHeight"] / u) < TOL)
sl, sh = bbox("Sleeve.R")
check("arm_width", abs((sh.x - sl.x) - lay["armWidth"] / u) < TOL)
pl, ph = bbox("Pants.R")
check("leg_width", abs((ph.x - pl.x) - lay["torsoWidth"] / u / 2) < TOL + 0.002)
hair = [o.name for o in bpy.data.objects if o.get("rexlox_part") == "Hair"]
hair_boxes = [bbox(n) for n in hair]
hl = Vector((min(b[0].x for b in hair_boxes), min(b[0].y for b in hair_boxes), min(b[0].z for b in hair_boxes)))
hh = Vector((max(b[1].x for b in hair_boxes), max(b[1].y for b in hair_boxes), max(b[1].z for b in hair_boxes)))
top = max(hh.z, bbox("Head")[1].z)
bottom = min(bbox(n)[0].z for n in ("Sole.R", "Sole.L"))
check("total_height", abs(top - V.Z(10)) < TOL and abs(bottom) < 1e-4,
      {"top": round(top, 4), "bottom": round(bottom, 4), "bible_total": p["fromBible"]["totalHeightH"]})
poly = V.hair_polygon()
sb_lo, _ = bbox("Sideburn.R")
check("hair_front_silhouette_z", abs(hh.z - V.Z(min(y for _, y in poly))) < TOL
      and abs(sb_lo.z - V.Z(max(y for _, y in poly))) < TOL)
check("hair_has_depth", (hh.y - hl.y) > 0.95, round(hh.y - hl.y, 3))
check("hair_parts", sorted(hair) == sorted(list(V.hair_boxes()) + list(V.hair_spikes()) + ["HairFront"]), len(hair))


def world_verts(name):
    dg = bpy.context.evaluated_depsgraph_get()
    o = bpy.data.objects[name].evaluated_get(dg)
    return [o.matrix_world @ v.co for v in o.data.vertices]


# Front silhouette: every hair vertex (and edge midpoint) seen from the front lies inside
# the 2D hair polygon / head / strap, so no hair part can change the front outline.
outside = []
for n in hair:
    dg = bpy.context.evaluated_depsgraph_get()
    o = bpy.data.objects[n].evaluated_get(dg)
    vs = [o.matrix_world @ v.co for v in o.data.vertices]
    pts = vs + [(vs[e.vertices[0]] + vs[e.vertices[1]]) / 2 for e in o.data.edges]
    outside += [n for q in pts if not V.front_allowed(q.x, q.z)][:1]
check("hair_inside_front_silhouette", not outside, outside[:5])

tip_err = 0.0
for i, (_, (tx, ty), _) in enumerate(V.FRONT_SPIKES, 1):
    tip = max(world_verts(f"HairSpike.F{i}"), key=lambda q: q.z)
    tip_err = max(tip_err, abs(tip.z - V.Z(ty)), abs(tip.x - V.X(tx)))
check("front_spike_tips_match_2d", tip_err < 1e-4, round(tip_err, 6))

# Side profile: hair hugs the head and spikes stand up instead of trailing backward.
head_back = V.BOX_PARTS["Head"][5]
shifts = []
for n, (corners, apex) in V.hair_spikes().items():
    vs = world_verts(n)
    tip = max(vs, key=lambda q: q.z) if not n.startswith(("HairNape", "HairLock")) else min(vs, key=lambda q: q.z)
    base_y = sum(c[1] for c in corners) / 4
    shifts.append(abs(tip.y - base_y))
check("no_long_horizontal_tips", max(shifts) <= V.HAIR_V12["max_apex_shift"] + 1e-6, round(max(shifts), 3))
check("hair_follows_head", hh.y <= head_back + 0.10 and hl.y >= V.HEAD_FRONT - 0.04,
      {"back": round(hh.y - head_back, 3), "front": round(hl.y - V.HEAD_FRONT, 3)})
rim_lo, rim_hi = bbox("GoggleRim.R")
lens_lo, _ = bbox("GoggleLens.R")
check("goggle_rim_matches_2d", abs((rim_hi.x - rim_lo.x) / 2 - V.GOGGLES["rim_r"]) < 0.002,
      round((rim_hi.x - rim_lo.x) / 2, 4))
check("goggle_lens_recessed_and_deep", lens_lo.y > rim_lo.y + 0.01
      and (V.GOGGLES_V11["cup_y0"] - rim_lo.y) > 0.06, [round(lens_lo.y, 3), round(rim_lo.y, 3)])
head_v = len(bpy.data.objects["Head"].data.vertices)
torso_v = len(bpy.data.objects["Torso"].data.vertices)  # 3 bevel segments
check("head_bevel_finer_than_body", head_v > torso_v, [head_v, torso_v])

# ---------- rig transforms ----------
reset()
shoulder = Vector(V.BONES["arm.R"][0])
h0 = center("Hand.R")
pb["arm.R"].rotation_euler = (math.radians(90), 0, 0)
upd()
h1 = center("Hand.R")
check("fk_arm_moves_rigidly", (h1 - h0).length > 0.5 and abs((h1 - shoulder).length - (h0 - shoulder).length) < 1e-3,
      {"before": [round(v, 3) for v in h0], "after": [round(v, 3) for v in h1]})

reset()
rel_before = {n: mw("Head").inverted() @ mw(n) for n in ("HairMass", "HairSpike.F3", "HairLock.1", "GoggleStrap", "GoggleLens.R", "GoggleRim.L", "senang.EyeWhite.R")}
pb["head"].rotation_euler = (0, 0, math.radians(30))
upd()
rel_err = max(max(abs(a - b) for ra, rb in zip(rel_before[n], mw("Head").inverted() @ mw(n)) for a, b in zip(ra, rb))
              for n in rel_before)
check("head_accessories_follow", rel_err < 1e-4, round(rel_err, 6))

reset()
c0 = {n: center(n) for n in ("Head", "Torso", "Shoe.R", "HairMass", "HairSpike.R2.3", "Sleeve.L")}
pb["body"].location = (0, 0.3, 0)  # body bone points up: local Y = world Z
upd()
dz = {n: round(center(n).z - c0[n].z, 4) for n in c0}
check("body_moves_everything", all(abs(v - 0.3) < 1e-3 for v in dz.values()), dz)

reset()
leg0, arm0 = center("Pants.R"), center("Sleeve.L")
pb["torso"].rotation_euler = (math.radians(20), 0, 0)
upd()
check("torso_moves_arms_not_legs", (center("Pants.R") - leg0).length < 1e-4 and (center("Sleeve.L") - arm0).length > 0.05)

for bone, mesh, tgt, offset in (("arm.L", "Hand.L", "ik_arm.L", (0, -0.6, 0.5)),
                                 ("leg.R", "Shoe.R", "ik_leg.R", (0, -0.5, 0.25))):
    reset()
    pivot = Vector(V.BONES[bone][0])
    target_world = Vector(V.BONES[tgt][0]) + Vector(offset)
    pb[bone].constraints["Aim"].influence = 1.0
    # Targets have the root as parent; move them in armature space.
    m = pb[tgt].matrix.copy()
    m.translation = target_world
    pb[tgt].matrix = m
    upd()
    dg = bpy.context.evaluated_depsgraph_get()
    pe = rig.evaluated_get(dg).pose.bones[bone]
    direction = (pe.tail - pe.head).normalized()
    want = (target_world - pivot).normalized()
    ang = math.degrees(direction.angle(want))
    check(f"ik_aim_{bone}", ang < 1.0 and (center(mesh) - pivot).normalized().angle(want) < math.radians(12),
          round(ang, 3))

reset()
pb["head"].constraints["Aim"].influence = 1.0
m = pb["look"].matrix.copy()
m.translation = m.translation + Vector((2.0, 0, 0))
pb["look"].matrix = m
upd()
fwd = mw("Head").to_3x3() @ Vector((0, -1, 0))
check("lookat_turns_head", fwd.x > 0.4, [round(v, 3) for v in fwd])

# ---------- face controls ----------
reset()
vis = {}
for i, e in enumerate(V.EXPRESSION_ORDER):
    set_prop("expression", i)
    dg = bpy.context.evaluated_depsgraph_get()
    shown = {o["expression"] for o in bpy.data.objects
             if "expression" in o.keys() and not o.evaluated_get(dg).hide_render}
    vis[e] = sorted(shown)
check("expression_switch", all(vis[e] == [e] for e in V.EXPRESSION_ORDER), vis)
set_prop("expression", 0)
lid = bpy.data.objects["senang.LidUpper.R"]
set_prop("blink", 0.0)
s_open = lid.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world.to_scale().z
set_prop("blink", 1.0)
s_closed = lid.evaluated_get(bpy.context.evaluated_depsgraph_get()).matrix_world.to_scale().z
check("blink", s_open < 0.01 and abs(s_closed - 1.0) < 1e-3, [round(s_open, 4), round(s_closed, 4)])
lo, hi = bbox("senang.LidUpper.R")
elo, ehi = bbox("senang.EyeWhite.R")
check("blink_covers_eye", lo.z <= elo.z + 1e-3 and hi.z >= ehi.z - 1e-3)
reset()

ok = all(c["ok"] for c in checks.values())
report = {"blender": bpy.app.version_string, "file": bpy.data.filepath, "pass": ok,
          "failed": [k for k, c in checks.items() if not c["ok"]], "checks": checks}
report_path.write_text(json.dumps(report, indent=1), encoding="utf-8")
print("REXLOX_V1_CHECK " + ("PASS" if ok else "FAIL " + ",".join(report["failed"])))
