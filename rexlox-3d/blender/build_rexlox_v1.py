"""Rexlox cinematic 3D v1: volumetric model + one-armature R6 rig (docs/DESIGN-3D-V1.md).

blender --background --factory-startup --python rexlox-3d/blender/build_rexlox_v1.py -- \
    --output rexlox-3d/build/rexlox-v1-a.blend [--render front,threequarter]

Writes only inside rexlox-3d/build/, refuses to overwrite, renders at most two 270x480
stills (Cycles CPU, 2 threads). No animation render. No external assets or add-ons.
"""
import argparse
import json
import math
from pathlib import Path
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import rexlox_v1 as V  # noqa: E402
from geometry import srgb_hex_to_linear  # noqa: E402
from pipeline import ROOT, load_registry  # noqa: E402

BUILD = ROOT / "build"
STATUS = "REXLOX 3D v1 (owner-approved design, rexlox-3d only); depths are revisable v1 values"
VIEWS = ("front", "threequarter", "side", "back")  # side/back: owner-approved v1 studies


def parse_cli(argv):
    p = argparse.ArgumentParser(prog="build_rexlox_v1.py")
    p.add_argument("--output", required=True, type=Path)
    p.add_argument("--render", default="", help="comma list of: front,threequarter")
    p.add_argument("--samples", type=int, default=24)
    if "--" not in argv:
        p.error("pass arguments after '--'")
    a = p.parse_args(argv[argv.index("--") + 1:])
    out = a.output.resolve()
    if not out.is_relative_to(BUILD.resolve()) or out.suffix != ".blend":
        p.error("output must be a .blend inside rexlox-3d/build/")
    views = [v for v in a.render.split(",") if v]
    if any(v not in VIEWS for v in views):
        p.error(f"--render accepts {VIEWS}")
    targets = [out, out.with_suffix(".json")] + [out.with_name(f"{out.stem}-{v}.png") for v in views]
    if any(t.exists() for t in targets):
        p.error("refusing to overwrite existing outputs")
    if not 1 <= a.samples <= 128:
        p.error("--samples must be 1..128")
    return out, views, a.samples


def build(out, views, samples):
    import bmesh
    import bpy
    from mathutils import Matrix, Vector

    t_start = time.perf_counter()
    load_registry()  # stops if a shared master changed without approval
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "Rexlox_3D_v1"
    scene["design_status"] = STATUS
    scene["design_doc"] = "rexlox-3d/docs/DESIGN-3D-V1.md"
    scene["units"] = "1 Blender unit = 1H = 250 SVG units"
    r = scene.render
    r.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 2
    scene.cycles.transparent_max_bounces = 4
    r.threads_mode = "FIXED"
    r.threads = 2
    r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, 25
    r.fps = 30
    scene.frame_start, scene.frame_end = 1, 90
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    r.image_settings.file_format = "PNG"

    pal = V.palette()
    coll = {}

    def group(name):
        if name not in coll:
            c = bpy.data.collections.new(name)
            scene.collection.children.link(c)
            coll[name] = c
        return coll[name]

    # ---------- materials (Principled, no emission) ----------
    MAT_SPEC = {
        "skin": dict(rough=0.5),
        "hair": dict(rough=0.6, spec=0.3),
        "hoodie": dict(rough=0.88, sheen=0.25),
        "collar": dict(rough=0.88, sheen=0.25),
        "pocket": dict(rough=0.9, sheen=0.2),
        "pants": dict(rough=0.85, sheen=0.15),
        "pantsDetail": dict(rough=0.35, metal=0.8),
        "shoes": dict(rough=0.55),
        "shoeSole": dict(rough=0.7),
        "goggleStrap": dict(rough=0.7, sheen=0.1),
        "goggleRim": dict(rough=0.28, metal=0.85),
        "goggleLens": dict(rough=0.04, coat=1.0, spec=0.9),
        "lensHighlight": dict(rough=0.2),
        "white": dict(rough=0.8, sheen=0.2),
        "eyeWhite": dict(rough=0.35),
        "eyeHighlight": dict(rough=0.3),
        "ink": dict(rough=0.45),
        "mouthInside": dict(rough=0.6),
        "teeth": dict(rough=0.35),
    }
    mats = {}

    def mat(key):
        if key in mats:
            return mats[key]
        m = bpy.data.materials.new(f"RX_{key}")
        if m.node_tree is None:
            m.use_nodes = True
        nodes = m.node_tree.nodes
        bsdf = next((n for n in nodes if n.bl_idname == "ShaderNodeBsdfPrincipled"), None)
        if bsdf is None:
            nodes.clear()
            bsdf = nodes.new("ShaderNodeBsdfPrincipled")
            outn = nodes.new("ShaderNodeOutputMaterial")
            m.node_tree.links.new(bsdf.outputs[0], outn.inputs["Surface"])
        rgb = srgb_hex_to_linear(pal[key])
        spec = MAT_SPEC.get(key, {})
        values = {"Base Color": (*rgb, 1.0), "Roughness": spec.get("rough", 0.6),
                  "Metallic": spec.get("metal", 0.0), "Coat Weight": spec.get("coat", 0.0),
                  "Coat Roughness": 0.03, "Sheen Weight": spec.get("sheen", 0.0),
                  "Specular IOR Level": spec.get("spec", 0.5)}
        for name, value in values.items():
            if name in bsdf.inputs:
                bsdf.inputs[name].default_value = value
        m.diffuse_color = (*rgb, 1.0)
        m.roughness = spec.get("rough", 0.6)
        mats[key] = m
        return m

    # ---------- armature ----------
    arm_data = bpy.data.armatures.new("RexloxRig")
    arm_data.display_type = "STICK"
    rig = bpy.data.objects.new("RexloxRig", arm_data)
    group("Rig").objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name, (head, tail, parent, deform) in V.BONES.items():
        eb = arm_data.edit_bones.new(name)
        eb.head, eb.tail = Vector(head), Vector(tail)
        eb.roll = 0.0
        eb.use_deform = deform
    for name, (_, _, parent, _) in V.BONES.items():
        if parent:
            arm_data.edit_bones[name].parent = arm_data.edit_bones[parent]
            arm_data.edit_bones[name].use_connect = False
    bpy.ops.object.mode_set(mode="OBJECT")
    bc_main = arm_data.collections.new("Body")
    bc_ctrl = arm_data.collections.new("Controls")
    bc_tgt = arm_data.collections.new("Targets")
    for b in arm_data.bones:
        if b.name in V.MAIN_PARTS:
            bc_main.assign(b)
        elif b.name in ("root", "body"):
            bc_ctrl.assign(b)
        else:
            bc_tgt.assign(b)
    pb = rig.pose.bones
    for p in pb:
        p.rotation_mode = "XYZ"
    for bone, target in V.AIM.items():
        c = pb[bone].constraints.new("DAMPED_TRACK")
        c.name = "Aim"
        c.target, c.subtarget, c.track_axis = rig, target, "TRACK_Y"
        c.influence = 0.0  # FK by default; key the influence to blend IK / LookAt
    root = pb["root"]
    root["expression"] = 0
    root.id_properties_ui("expression").update(min=0, max=len(V.EXPRESSION_ORDER) - 1,
                                                description="0 senang 1 sedih 2 kaget 3 marah 4 tekad")
    root["blink"] = 0.0
    root.id_properties_ui("blink").update(min=0.0, max=1.0, description="0 open .. 1 closed")
    rig["expression_names"] = ",".join(V.EXPRESSION_ORDER)

    def parent_to_bone(obj, bname):
        b = arm_data.bones[bname]
        obj.parent, obj.parent_type, obj.parent_bone = rig, "BONE", bname
        tail = rig.matrix_world @ b.matrix_local @ Matrix.Translation((0, b.length, 0))
        obj.matrix_parent_inverse = tail.inverted()
        obj["rexlox_bone"] = bname

    # ---------- mesh helpers ----------
    def finish(name, bm, center, color, bone, part, smooth_bevel=True):
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        if smooth_bevel:
            for f in bm.faces:
                n = f.normal
                f.smooth = max(abs(n.x), abs(n.y), abs(n.z)) < 0.999
        me = bpy.data.meshes.new(name)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat(color))
        obj = bpy.data.objects.new(name, me)
        obj.location = center
        group(part).objects.link(obj)
        parent_to_bone(obj, bone)
        obj["rexlox_part"] = part
        return obj

    def rounded_box(name, bone, color, x0, x1, y0, y1, z0, z1, bevel, part, seg=3):
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        dx, dy, dz = x1 - x0, y1 - y0, z1 - z0
        for v in bm.verts:
            v.co = Vector((v.co.x * dx, v.co.y * dy, v.co.z * dz))
        bevel = min(bevel, 0.45 * min(dx, dy, dz))
        if bevel > 0:
            bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=seg,
                            profile=0.5, affect="EDGES", clamp_overlap=True)
        center = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
        return finish(name, bm, center, color, bone, part)

    def from_rings(name, rings, closed_caps, color, bone, part, smooth=False):
        """Loft through rings (lists of world points with equal length)."""
        pts = [Vector(p) for ring in rings for p in ring]
        center = sum(pts, Vector()) / len(pts)
        bm = bmesh.new()
        vs = [[bm.verts.new(Vector(p) - center) for p in ring] for ring in rings]
        n = len(rings[0])
        for a, b in zip(vs, vs[1:]):
            for i in range(n):
                j = (i + 1) % n
                bm.faces.new((a[i], a[j], b[j], b[i]))
        if closed_caps:
            bm.faces.new(vs[0][::-1])
            bm.faces.new(vs[-1])
        bm.normal_update()
        obj = finish(name, bm, center, color, bone, part, smooth_bevel=False)
        if smooth:
            for poly in obj.data.polygons:
                poly.use_smooth = True
        return obj

    def rrect(cx, cy, hx, hy, rad, n=8):
        out = []
        for qx, qy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
            ox, oy = cx + qx * (hx - rad), cy + qy * (hy - rad)
            for i in range(n + 1):
                a = math.radians(a0 + 90 * i / n)
                out.append((ox + rad * math.cos(a), oy + rad * math.sin(a)))
        return out

    def ring(name, bone, color, cx, cy, hx, hy, rad, t, z0, z1, part, axis="Z", n=8):
        """Closed band between a rounded-rect (or circle) and its offset, extruded along axis."""
        inner, outer = rrect(cx, cy, hx, hy, rad, n), rrect(cx, cy, hx + t, hy + t, rad + t, n)

        def P(u, v, w):
            return (u, v, w) if axis == "Z" else (u, w, v)  # axis "Y": plane XZ, extrude along Y
        bm = bmesh.new()
        layers = [[bm.verts.new(P(u, v, w)) for (u, v) in loop] for w in (z0, z1) for loop in (inner, outer)]
        i0, o0, i1, o1 = layers
        m = len(inner)
        for k in range(m):
            j = (k + 1) % m
            bm.faces.new((o0[k], o0[j], o1[j], o1[k]))
            bm.faces.new((i0[j], i0[k], i1[k], i1[j]))
            bm.faces.new((i0[k], i0[j], o0[j], o0[k]))
            bm.faces.new((i1[j], i1[k], o1[k], o1[j]))
        pts = [v.co.copy() for v in bm.verts]
        center = sum(pts, Vector()) / len(pts)
        for v in bm.verts:
            v.co -= center
        bm.normal_update()
        obj = finish(name, bm, center, color, bone, part, smooth_bevel=False)
        for poly in obj.data.polygons:
            poly.use_smooth = True
        return obj

    def disc(name, bone, color, cx, cz, rx, rz, y_front, t, part, n=32):
        front = [(cx + rx * math.cos(2 * math.pi * i / n), y_front, cz + rz * math.sin(2 * math.pi * i / n))
                 for i in range(n)]
        back = [(x, y + t, z) for x, y, z in front]
        return from_rings(name, [front, back], True, color, bone, part)

    def plate(name, bone, color, svg_pts, y_front, t, part):
        front = [(V.X(x), y_front, V.Z(y)) for x, y in svg_pts]
        back = [(x, y + t, z) for x, y, z in front]
        return from_rings(name, [front, back], True, color, bone, part)

    def tube(name, bone, color, svg_pts, y, radius, part, closed=False):
        cu = bpy.data.curves.new(name, "CURVE")
        cu.dimensions = "3D"
        cu.bevel_depth = radius
        cu.bevel_resolution = 3
        cu.use_fill_caps = True
        sp = cu.splines.new("POLY")
        sp.points.add(len(svg_pts) - 1)
        for p, (x, z) in zip(sp.points, svg_pts):
            p.co = (V.X(x), y, V.Z(z), 1.0)
        sp.use_cyclic_u = closed
        cu.materials.append(mat(color))
        obj = bpy.data.objects.new(name, cu)
        group(part).objects.link(obj)
        parent_to_bone(obj, bone)
        obj["rexlox_part"] = part
        return obj

    # ---------- body volumes ----------
    part_of = {"head": "Head", "torso": "Torso", "arm.R": "Arms", "arm.L": "Arms", "leg.R": "Legs", "leg.L": "Legs"}
    for name, (bone, color, x0, x1, y0, y1, z0, z1, bev) in V.BOX_PARTS.items():
        part = "Hair" if name.startswith("Hair") else part_of[bone]
        seg = V.HEAD_BEVEL_SEGMENTS if name == "Head" else 3
        rounded_box(name, bone, color, x0, x1, y0, y1, z0, z1, bev, part, seg=seg)

    def mesh_from(name, verts, faces, color, bone, part, smooth=False):
        pts = [Vector(p) for p in verts]
        center = sum(pts, Vector()) / len(pts)
        bm = bmesh.new()
        vs = [bm.verts.new(p - center) for p in pts]
        for f in faces:
            bm.faces.new([vs[i] for i in f])
        bm.normal_update()
        obj = finish(name, bm, center, color, bone, part, smooth_bevel=False)
        if smooth:
            for poly in obj.data.polygons:
                poly.use_smooth = True
        return obj

    # ---------- hair v1.1: cap + individual faceted spikes (front = 2D preset polygon) ----------
    from_rings("HairCap", V.cap_sections(), True, "hair", "head", "Hair")
    for i, spike in enumerate(V.FRONT_SPIKES, 1):
        from_rings(f"HairSpike.F{i}", V.front_spike_sections(spike), True, "hair", "head", "Hair")
    pyramid = [(3, 2, 1, 0), (0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)]
    for i, (corners, apex) in enumerate(V.back_row_spikes(), 1):
        mesh_from(f"HairSpike.B{i}", corners + [apex], pyramid, "hair", "head", "Hair")
    bp = V.HAIR_V11["back_panel"]
    outline = V.back_panel_outline()
    from_rings("HairBack", [[(x, bp["y0"], z) for x, z in outline], [(x, bp["y1"], z) for x, z in outline]],
               True, "hair", "head", "Hair")
    for i, (corners, apex) in enumerate(V.back_down_spikes(), 1):
        mesh_from(f"HairSpike.C{i}", corners + [apex], pyramid, "hair", "head", "Hair")

    # ---------- goggles v1.1: strap ring, cup + torus rim, convex lens ----------
    s = V.STRAP
    ring("GoggleStrap", "head", "goggleStrap", s["cx"], s["cy"], s["hx"], s["hy"], s["r"], s["t"],
         s["z0"], s["z1"], "Goggles")
    g, g2 = V.GOGGLES, V.GOGGLES_V11

    def torus(name, cx, cz, y, R, r, nu=40, nv=12):
        verts, faces = [], []
        for i in range(nu):
            a = 2 * math.pi * i / nu
            radial = Vector((math.cos(a), 0, math.sin(a)))
            for j in range(nv):
                b = 2 * math.pi * j / nv
                p = Vector((cx, y, cz)) + radial * (R + r * math.cos(b)) + Vector((0, r * math.sin(b), 0))
                verts.append(p)
        for i in range(nu):
            for j in range(nv):
                a, b = i * nv + j, i * nv + (j + 1) % nv
                c, d = ((i + 1) % nu) * nv + (j + 1) % nv, ((i + 1) % nu) * nv + j
                faces.append((a, b, c, d))
        return mesh_from(name, verts, faces, "goggleRim", "head", "Goggles", smooth=True)

    def dome(name, cx, cz, base_y, r, sag, n=32, rings=6):
        rs = (r * r + sag * sag) / (2 * sag)          # sphere radius of the cap
        cy = base_y - sag + rs                         # sphere center (behind the lens)
        phi_max = math.asin(r / rs)
        verts = [(cx, cy - rs, cz)]                    # apex (toward -Y, the camera)
        for k in range(1, rings + 1):
            phi = phi_max * k / rings
            for i in range(n):
                a = 2 * math.pi * i / n
                verts.append((cx + rs * math.sin(phi) * math.cos(a), cy - rs * math.cos(phi),
                              cz + rs * math.sin(phi) * math.sin(a)))
        faces = [(0, 1 + i, 1 + (i + 1) % n) for i in range(n)]
        for k in range(rings - 1):
            o0, o1 = 1 + k * n, 1 + (k + 1) * n
            faces += [(o0 + i, o1 + i, o1 + (i + 1) % n, o0 + (i + 1) % n) for i in range(n)]
        last = 1 + (rings - 1) * n
        faces.append(tuple(last + i for i in reversed(range(n))))   # flat back
        obj = mesh_from(name, verts, faces, "goggleLens", "head", "Goggles", smooth=True)
        return obj, (cy, rs)

    for side, cx in zip(("R", "L"), g["cx"]):
        ring(f"GoggleCup.{side}", "head", "goggleRim", cx, g["z"], g2["lens_r"], g2["lens_r"], g2["lens_r"],
             g["rim_r"] - g2["lens_r"], g2["cup_y0"], g2["cup_y1"], "Goggles", axis="Y", n=8)
        torus(f"GoggleRim.{side}", cx, g["z"], g2["torus_y"], g2["torus_major"], g2["torus_minor"])
        _, (sph_y, sph_r) = dome(f"GoggleLens.{side}", cx, g["z"], g2["lens_base_y"], g2["lens_r"], g2["lens_sag"])
        hx, hz = -7 / V.UNITS, 8 / V.UNITS
        surf_y = sph_y - math.sqrt(sph_r ** 2 - hx * hx - hz * hz)
        disc(f"LensHighlight.{side}", "head", "lensHighlight", cx + hx, g["z"] + hz,
             8 / V.UNITS, 5 / V.UNITS, surf_y - 0.0015, 0.0015, "Goggles", n=16)

    # ---------- torso front details ----------
    tf = V.TORSO_FRONT
    plate("Collar", "torso", "collar", V.COLLAR, tf - 0.01, 0.012, "Torso")
    plate("Pocket", "torso", "pocket", V.POCKET, tf - 0.012, 0.014, "Torso")
    tube("PocketEdge", "torso", "ink", V.POCKET + [V.POCKET[0]], tf - 0.013, 0.006, "Torso")
    plate("Logo_R", "torso", "white", V.logo_outline(), tf - 0.014, 0.016, "Torso")
    plate("Logo_R_aperture", "torso", "hoodie", V.logo_aperture(), tf - 0.016, 0.004, "Torso")
    for i, x in enumerate(V.STRINGS_X):
        tube(f"String.{i}", "torso", "white", [(x, 372), (x, 448)], tf - 0.012, 0.012, "Torso")
        disc(f"StringTip.{i}", "torso", "white", V.X(x), V.Z(456), 0.028, 0.028, tf - 0.036, 0.03, "Torso", n=16)
    bx, by, bw, bh = V.BUCKLE
    plate("Buckle", "body", "pantsDetail", [(bx, by), (bx + bw, by), (bx + bw, by + bh), (bx, by + bh)],
          V.LEG_FRONT - 0.012, 0.014, "Torso")

    # ---------- face: one sub-collection per expression, driven by root["expression"] ----------
    def drive_visibility(obj, index):
        for prop in ("hide_render", "hide_viewport"):
            fc = obj.driver_add(prop)
            d = fc.driver
            d.type = "SCRIPTED"
            v = d.variables.new()
            v.name, v.type = "e", "SINGLE_PROP"
            v.targets[0].id_type, v.targets[0].id = "OBJECT", rig
            v.targets[0].data_path = 'pose.bones["root"]["expression"]'
            d.expression = f"0 if e == {index} else 1"

    def drive_lid(obj, base, upper):
        fc = obj.driver_add("scale", 2)
        d = fc.driver
        d.type = "SCRIPTED"
        v = d.variables.new()
        v.name, v.type = "b", "SINGLE_PROP"
        v.targets[0].id_type, v.targets[0].id = "OBJECT", rig
        v.targets[0].data_path = 'pose.bones["root"]["blink"]'
        d.expression = f"max({base:.4f} + {1 - base:.4f} * b, 0.001)" if upper else f"max({base:.4f}, 0.001)"

    fy = V.FACE_Y
    face_objs = {}
    for index, ename in enumerate(V.EXPRESSION_ORDER):
        spec = V.EXPRESSIONS[ename]
        e = V.eye_pose(ename)
        part = f"Face_{ename}"
        objs = []
        outer_y, inner_y, ctrl_y = spec["brow"]
        for side, cx in zip(("R", "L"), V.EYE_CX):
            out_x = cx - V.BROW_HALF if side == "R" else cx + V.BROW_HALF
            in_x = cx + V.BROW_HALF if side == "R" else cx - V.BROW_HALF
            objs.append(tube(f"{ename}.Brow.{side}", "head", "ink",
                             V.quad((out_x, outer_y), (cx, ctrl_y), (in_x, inner_y)), fy - 0.02, 0.026, part))
            cz = V.Z(e["cy"])
            rx, rz = e["rx"] / V.UNITS, e["ry"] / V.UNITS
            objs.append(disc(f"{ename}.EyeOutline.{side}", "head", "ink", V.X(cx), cz, rx + 0.012, rz + 0.012,
                             fy - 0.002, 0.002, part))
            objs.append(disc(f"{ename}.EyeWhite.{side}", "head", "eyeWhite", V.X(cx), cz, rx, rz,
                             fy - 0.004, 0.002, part))
            pr = e["pupilR"] / V.UNITS
            pcx, pcz = V.X(cx + e["pupilDx"]), V.Z(e["cy"] + e["pupilDy"])
            objs.append(disc(f"{ename}.Pupil.{side}", "head", "ink", pcx, pcz, pr, pr, fy - 0.006, 0.002, part))
            objs.append(disc(f"{ename}.EyeHighlight.{side}", "head", "eyeHighlight", pcx + 7 / V.UNITS,
                             pcz + 8 / V.UNITS, 5 / V.UNITS, 5 / V.UNITS, fy - 0.008, 0.002, part, n=12))
            # Lids: skin ellipse just inside the ink outline (so a closed eye keeps its outline),
            # with the object origin moved to the eye top (upper) / bottom (lower) and scaled in Z.
            lr = (rx + 0.006, rz + 0.006)
            lid = disc(f"{ename}.LidUpper.{side}", "head", "skin", V.X(cx), cz, lr[0], lr[1],
                       fy - 0.010, 0.002, part)
            top = lid.location.z + lr[1]
            lid.data.transform(Matrix.Translation((0, 0, lid.location.z - top)))
            lid.location.z = top
            drive_lid(lid, e["upperLid"], True)
            objs.append(lid)
            if e["lowerLid"] > 0:
                low = disc(f"{ename}.LidLower.{side}", "head", "skin", V.X(cx), cz, lr[0], lr[1],
                           fy - 0.010, 0.002, part)
                bottom = low.location.z - lr[1]
                low.data.transform(Matrix.Translation((0, 0, low.location.z - bottom)))
                low.location.z = bottom
                drive_lid(low, e["lowerLid"], False)
                objs.append(low)
        m = spec["mouth"]
        if m[0] == "curve":
            _, x1, y1, mcx, mcy, x2, y2 = m
            objs.append(tube(f"{ename}.Mouth", "head", "ink", V.quad((x1, y1), (mcx, mcy), (x2, y2)),
                             fy - 0.008, 0.012, part))
        elif m[0] == "oval":
            _, mcx, mcy, mrx, mry = m
            objs.append(disc(f"{ename}.MouthOutline", "head", "ink", V.X(mcx), V.Z(mcy), (mrx + 3) / V.UNITS,
                             (mry + 3) / V.UNITS, fy - 0.002, 0.002, part))
            objs.append(disc(f"{ename}.MouthInside", "head", "mouthInside", V.X(mcx), V.Z(mcy), mrx / V.UNITS,
                             mry / V.UNITS, fy - 0.004, 0.002, part))
        else:  # teeth
            _, tx, ty, tw, th = m
            rect = [(tx, ty), (tx + tw, ty), (tx + tw, ty + th), (tx, ty + th)]
            objs.append(plate(f"{ename}.Teeth", "head", "teeth", rect, fy - 0.004, 0.004, part))
            objs.append(tube(f"{ename}.TeethOutline", "head", "ink", rect + [rect[0]], fy - 0.006, 0.008, part))
            objs.append(tube(f"{ename}.TeethLine", "head", "ink", [(tx, ty + th / 2), (tx + tw, ty + th / 2)],
                             fy - 0.006, 0.005, part))
        for o in objs:
            o["expression"] = ename
            drive_visibility(o, index)
        face_objs[ename] = [o.name for o in objs]

    # ---------- stage: floor, world, lights, cameras ----------
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6.0)
    me = bpy.data.meshes.new("Floor")
    bm.to_mesh(me)
    bm.free()
    floor_mat = bpy.data.materials.new("RX_floor")
    if floor_mat.node_tree is None:
        floor_mat.use_nodes = True
    fb = next(n for n in floor_mat.node_tree.nodes if n.bl_idname == "ShaderNodeBsdfPrincipled")
    fb.inputs["Base Color"].default_value = (*srgb_hex_to_linear("#2A2F3A"), 1)
    fb.inputs["Roughness"].default_value = 0.9
    me.materials.append(floor_mat)
    floor = bpy.data.objects.new("Floor", me)
    group("Stage").objects.link(floor)

    world = bpy.data.worlds.new("RX_world")
    scene.world = world
    if world.node_tree is None:
        world.use_nodes = True
    bg = next(n for n in world.node_tree.nodes if n.bl_idname == "ShaderNodeBackground")
    bg.inputs["Color"].default_value = (*srgb_hex_to_linear("#1B2030"), 1)
    bg.inputs["Strength"].default_value = 0.6

    target = Vector((0.0, 0.0, 1.45))

    def aim(obj, at):
        obj.rotation_euler = (at - obj.location).to_track_quat("-Z", "Y").to_euler()

    LIGHTS = {  # name: (location, power W, size, color)
        "Key": ((-4.0, -5.0, 5.2), 900.0, 3.0, (1.0, 0.97, 0.92)),
        "Fill": ((4.6, -3.6, 2.2), 260.0, 4.0, (0.85, 0.9, 1.0)),
        "Rim": ((2.2, 4.8, 4.4), 700.0, 1.6, (0.9, 0.95, 1.0)),
    }
    for name, (loc, power, size, color) in LIGHTS.items():
        ld = bpy.data.lights.new(name, "AREA")
        ld.energy, ld.size, ld.color = power, size, color
        lo = bpy.data.objects.new(name, ld)
        lo.location = loc
        aim(lo, target)
        group("Stage").objects.link(lo)

    cams = {}
    for name, (az, height, dist) in {"front": (0.0, 1.5, 9.5), "threequarter": (40.0, 2.3, 9.5),
                                     "side": (90.0, 1.8, 9.5), "back": (180.0, 2.0, 9.5)}.items():
        cd = bpy.data.cameras.new(f"Cam_{name}")
        cd.lens = 80
        co = bpy.data.objects.new(f"Cam_{name}", cd)
        a = math.radians(az)
        co.location = (dist * math.sin(a), -dist * math.cos(a), height)
        aim(co, target)
        group("Stage").objects.link(co)
        cams[name] = co
    scene.camera = cams["front"]

    out.parent.mkdir(parents=True, exist_ok=True)
    bpy.context.view_layer.update()
    report = {
        "blender": bpy.app.version_string, "status": STATUS, "output": str(out),
        "objects": len(bpy.data.objects), "meshes": len(bpy.data.meshes), "armatures": len(bpy.data.armatures),
        "bones": [b.name for b in arm_data.bones], "expressions": list(V.EXPRESSION_ORDER),
        "faceObjects": {k: len(v) for k, v in face_objs.items()},
        "triangles": sum(sum(len(p.vertices) - 2 for p in o.data.polygons)
                         for o in bpy.data.objects if o.type == "MESH"),
        "renderer": f"Cycles CPU, 2 threads, {samples} samples, OIDN denoise",
        "resolution": [r.resolution_x * r.resolution_percentage // 100,
                       r.resolution_y * r.resolution_percentage // 100],
        "buildSeconds": round(time.perf_counter() - t_start, 2),
        "renders": {}, "animationRendered": False,
    }
    bpy.ops.wm.save_as_mainfile(filepath=str(out))
    for v in views:
        scene.camera = cams[v]
        png = out.with_name(f"{out.stem}-{v}.png")
        r.filepath = str(png)
        t = time.perf_counter()
        bpy.ops.render.render(write_still=True)
        report["renders"][v] = {"png": str(png), "seconds": round(time.perf_counter() - t, 2)}
    out.with_suffix(".json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print("REXLOX_V1_REPORT " + json.dumps(report))


def main():
    out, views, samples = parse_cli(sys.argv)
    build(out, views, samples)


if __name__ == "__main__":
    main()
