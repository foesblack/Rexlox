"""Run with Blender --background --factory-startup --python ... -- --plan ... --output ...
Creates a technical proxy .blend only. Never renders or deletes existing objects.
"""
import argparse
import math
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from pipeline import ROOT, load_plan

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--plan", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:])
    plan = load_plan(args.plan)
    if any(s["character"] != "rexlox" for s in plan["shots"]):
        parser.error("only Rexlox technical proxy is implemented")
    output = args.output.resolve()
    build = (ROOT / "build").resolve()
    if not output.is_relative_to(build) or output.suffix != ".blend":
        parser.error("output must be a .blend inside rexlox-3d/build/")
    if output.exists():
        parser.error("refusing to overwrite existing file")
    import bpy
    from mathutils import Vector
    scene = bpy.data.scenes.new("REXLOX_3D_PROXY")
    bpy.context.window.scene = scene
    scene["design_status"] = "TECHNICAL PROXY - NOT APPROVED CHARACTER"
    scene.render.resolution_x = plan["width"]
    scene.render.resolution_y = plan["height"]
    scene.render.resolution_percentage = 100
    scene.render.fps = plan["fps"]
    scene.frame_start, scene.frame_end = 1, plan["durationFrames"]
    collection = bpy.data.collections.new("TechnicalProxy")
    scene.collection.children.link(collection)
    # Width/height approximate bible front ratios; all depths are arbitrary proxy values.
    def block(name, location, size, color):
        mesh = bpy.data.meshes.new(name)
        x, y, z = [n / 2 for n in size]
        mesh.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),
                          (-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)], [],
                         [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),
                          (2,3,7,6),(3,0,4,7)])
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        collection.objects.link(obj)
        obj.location = location
        mat = bpy.data.materials.new(name + "_proxy")
        mat.diffuse_color = (*color, 1)
        obj.data.materials.append(mat)
    block("Head_proxy", (0,0,2.1), (1,.5,.74), (1,.75,.1))
    block("Torso_proxy", (0,0,1.265), (1.04,.5,.93), (.1,.3,.9))
    for x in (-.76,.76):
        block("Arm_proxy", (x,0,1.24), (.44,.4,.98), (.1,.3,.9))
    for x in (-.26,.26):
        block("Leg_proxy", (x,0,.335), (.50,.4,.67), (.06,.06,.08))
    camera = bpy.data.objects.new("FrontCamera", bpy.data.cameras.new("FrontCamera"))
    collection.objects.link(camera)
    camera.location = (0,-8,1.35)
    camera.rotation_euler = (Vector((0,0,1.35)) - camera.location).to_track_quat("-Z","Y").to_euler()
    camera.data.type, camera.data.ortho_scale = "ORTHO", 4.5
    scene.camera = camera
    lamp = bpy.data.objects.new("Key", bpy.data.lights.new("Key", "AREA"))
    collection.objects.link(lamp)
    lamp.location = (-3,-4,6)
    lamp.data.energy = 500
    lamp.rotation_euler = (Vector((0,0,1)) - lamp.location).to_track_quat("-Z","Y").to_euler()
    output.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(output))
    print("Saved technical proxy; no render performed.")

if __name__ == "__main__":
    main()
