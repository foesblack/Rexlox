"""Run with:
  blender --background --factory-startup --python rexlox-3d/blender/build_proxy.py -- \
      --plan rexlox-3d/examples/smoke.json --output rexlox-3d/build/smoke.blend

Creates a technical proxy .blend only. Never renders, never overwrites, and only
writes inside rexlox-3d/build/. Geometry and colors come from shared/proportions.json
(via geometry.py); nothing here is an approved Rexlox model.
"""
import argparse
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from geometry import load_proportions, proxy_blocks, srgb_hex_to_linear  # noqa: E402
from pipeline import ROOT, load_plan  # noqa: E402

BUILD = ROOT / "build"
DESIGN_STATUS = "TECHNICAL PROXY - NOT APPROVED CHARACTER"
CAMERA_DISTANCE = 8.0
CAMERA_ORTHO_SCALE = 4.0  # vertical extent in H (portrait): character is ~2.9H tall


def parse_cli(argv):
    """Parse args after '--' and check the output path. Raises SystemExit on errors."""
    parser = argparse.ArgumentParser(prog="build_proxy.py")
    parser.add_argument("--plan", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    if "--" not in argv:
        parser.error("pass script arguments after '--' (blender ... --python build_proxy.py -- --plan ...)")
    args = parser.parse_args(argv[argv.index("--") + 1:])
    output = args.output.resolve()
    if not output.is_relative_to(BUILD.resolve()) or output.suffix != ".blend":
        parser.error("output must be a .blend inside rexlox-3d/build/")
    if output.exists():
        parser.error("refusing to overwrite existing file")
    try:
        plan = load_plan(args.plan)
    except (ValueError, OSError) as exc:
        parser.error(f"invalid plan: {exc}")
    if any(s["character"] != "rexlox" for s in plan["shots"]):
        parser.error("only the Rexlox technical proxy is implemented")
    return plan, output


def build(plan, output):
    import bpy  # only available inside Blender
    from mathutils import Vector

    # Start from an empty file: no default cube/camera/light and no second scene.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = "REXLOX_3D_PROXY"
    scene["design_status"] = DESIGN_STATUS
    scene["shot_plan"] = json.dumps(plan)
    scene.render.resolution_x = plan["width"]
    scene.render.resolution_y = plan["height"]
    scene.render.resolution_percentage = 100
    scene.render.fps = plan["fps"]
    scene.render.film_transparent = True
    # Plan frames are zero-based [start, end); Blender frames are 1..durationFrames.
    scene.frame_start, scene.frame_end = 1, plan["durationFrames"]
    # Keep tokens.ts hex values exact: no AgX/Filmic tone mapping.
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"

    collection = bpy.data.collections.new("TechnicalProxy")
    scene.collection.children.link(collection)

    proportions = load_proportions()
    palette = proportions["palette"]
    materials = {}

    def material(key):
        if key not in materials:
            rgb = srgb_hex_to_linear(palette[key])
            mat = bpy.data.materials.new(f"{key}_proxy")
            mat.diffuse_color = (*rgb, 1.0)  # solid viewport
            mat.use_nodes = True
            nodes, links = mat.node_tree.nodes, mat.node_tree.links
            nodes.clear()
            emit = nodes.new("ShaderNodeEmission")  # flat color, matches 2D base fills
            emit.inputs["Color"].default_value = (*rgb, 1.0)
            out = nodes.new("ShaderNodeOutputMaterial")
            links.new(emit.outputs["Emission"], out.inputs["Surface"])
            materials[key] = mat
        return materials[key]

    for b in proxy_blocks(proportions):
        x, y, z = b["w"] / 2, b["depth"] / 2, b["h"] / 2
        mesh = bpy.data.meshes.new(b["name"])
        mesh.from_pydata(
            [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z),
             (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)], [],
            [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
        mesh.update()
        mesh.materials.append(material(b["color"]))
        obj = bpy.data.objects.new(b["name"], mesh)
        obj.location = (b["x"], 0.0, b["z"])
        obj["design_status"] = DESIGN_STATUS
        collection.objects.link(obj)

    height = max(b["z"] + b["h"] / 2 for b in proxy_blocks(proportions))
    target = Vector((0.0, 0.0, height / 2))
    camera = bpy.data.objects.new("FrontCamera", bpy.data.cameras.new("FrontCamera"))
    collection.objects.link(camera)
    camera.location = (0.0, -CAMERA_DISTANCE, height / 2)
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = CAMERA_ORTHO_SCALE
    scene.camera = camera

    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(output))
    print(f"Saved technical proxy to {output}; no render performed.")


def main():
    plan, output = parse_cli(sys.argv)
    build(plan, output)


if __name__ == "__main__":
    main()
