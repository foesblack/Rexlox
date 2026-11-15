"""Front-only extruded study, not an approved full 3D turnaround.

blender -b --python rexlox-3d/blender/build_front_study.py -- --output ...blend [--render]
All outputs stay in build/. One 25% still only; never render animation.
"""
import argparse
import json
import math
from pathlib import Path
import re
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from geometry import srgb_hex_to_linear
from pipeline import ROOT, REPO, load_registry


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--output', type=Path, required=True)
    parser.add_argument('--render', action='store_true')
    if '--' not in sys.argv:
        parser.error('arguments must follow --')
    args = parser.parse_args(sys.argv[sys.argv.index('--') + 1:])
    output = args.output.resolve()
    png = output.with_suffix('.png')
    report = output.with_suffix('.json')
    if not output.is_relative_to((ROOT / 'build').resolve()) or output.suffix != '.blend':
        parser.error('output must be inside rexlox-3d/build/ and end in .blend')
    if any(p.exists() for p in (output, png, report)):
        parser.error('refusing to overwrite existing deliverables')
    load_registry()
    import bpy
    from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.name = 'Rexlox_Front_Study'
    scene['design_status'] = 'FRONT STUDY PROXY; DEPTH UNAPPROVED; NO TURNAROUND OR RIG'
    scene['units'] = '1 Blender unit = 250 source SVG units = 1H'
    scene['source'] = 'Existing 2D preset, head/body parts, senang pose and tokens'
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = 8
    scene.cycles.use_denoising = False
    scene.render.threads_mode = 'FIXED'
    scene.render.threads = 2
    scene.render.resolution_x, scene.render.resolution_y = 1080, 1920
    scene.render.resolution_percentage = 25
    scene.render.fps = 30
    scene.frame_start, scene.frame_end = 1, 90
    scene.view_settings.view_transform = 'Standard'
    scene.view_settings.look = 'None'
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGBA'
    palette_text = (REPO / 'src/style/tokens.ts').read_text(encoding='utf-8')
    tones = {}
    for key, body in re.findall(r'^\s*(\w+):\s*\{([^{}]+)\}', palette_text, re.M):
        colors = dict(re.findall(r"(base|shade|highlight):\s*'(#[0-9A-Fa-f]{6})'", body))
        if colors:
            tones[key] = colors
    ink = tones['ink']['base']
    mats = {}
    def mat(color):
        if color not in mats:
            m = bpy.data.materials.new(color)
            m.use_nodes = True
            m.diffuse_color = (*srgb_hex_to_linear(color), 1)
            nodes, links = m.node_tree.nodes, m.node_tree.links
            nodes.clear()
            emit = nodes.new('ShaderNodeEmission')
            emit.inputs['Color'].default_value = (*srgb_hex_to_linear(color), 1)
            out = nodes.new('ShaderNodeOutputMaterial')
            links.new(emit.outputs[0], out.inputs['Surface'])
            mats[color] = m
        return mats[color]
    groups = {}
    def group(name):
        if name not in groups:
            c = bpy.data.collections.new(name)
            scene.collection.children.link(c)
            groups[name] = c
        return groups[name]
    def world(p, depth):
        return ((p[0]-331)/250, -depth, (748-p[1])/250)
    def stroke(name, points, depth, color=ink, width=6, closed=False, part='Details'):
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = width/500
        curve.bevel_resolution = 2
        curve.resolution_u = 1
        s = curve.splines.new('POLY')
        s.points.add(len(points)-1)
        for p, coord in zip(s.points, points):
            p.co = (*world(coord, depth), 1)
        s.use_cyclic_u = closed
        obj = bpy.data.objects.new(name, curve)
        curve.materials.append(mat(color))
        group(part).objects.link(obj)
        return obj
    def solid(name, points, depth, color, thickness=.04, outline=0, part='Details'):
        # Genuine extruded geometry; depths serve only technical layering.
        n = len(points)
        verts = [world(p, depth) for p in points] + [world(p, depth-thickness) for p in points]
        faces = [tuple(range(n)), tuple(reversed(range(n,2*n)))]
        faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(verts, [], faces)
        mesh.update()
        obj = bpy.data.objects.new(name, mesh)
        mesh.materials.append(mat(color))
        group(part).objects.link(obj)
        obj['depth_status'] = 'temporary technical extrusion, not approved design'
        if outline:
            stroke(name+'_outline', points, depth+.002, width=outline, closed=True, part=part)
        return obj
    def ellipse(cx,cy,rx,ry,n=48):
        return [(cx+rx*math.cos(i*2*math.pi/n),cy+ry*math.sin(i*2*math.pi/n)) for i in range(n)]
    def rect(x,y,w,h,r=0):
        if not r:
            return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]
        pts=[]
        for cx,cy,start in [(x+w-r,y+r,-90),(x+w-r,y+h-r,0),(x+r,y+h-r,90),(x+r,y+r,180)]:
            pts += [(cx+r*math.cos(math.radians(start+i*90/8)),cy+r*math.sin(math.radians(start+i*90/8))) for i in range(9)]
        return pts
    def q(a,b,c,n=24):
        return [((1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*c[0],(1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*c[1]) for t in [i/n for i in range(n+1)]]
    def tone(k, level='base'):
        return tones[k][level]
    # Neutral hanging arms. Their dimensions and sleeve split follow layout.ts.
    for side,x in [('R',92),('L',460)]:
        solid('Hand_'+side,rect(x,507,110,88,14),.20,tone('skin'),.32,8,'Arms')
        solid('Sleeve_'+side,rect(x,345,110,176,14),.24,tone('hoodie'),.36,8,'Arms')
        solid('SleeveShade_'+side,rect(x+86,359,18,148,4),.245,tone('hoodie','shade'),part='Arms')
        solid('SleeveShine_'+side,rect(x+14,359,16,148,8),.25,tone('hoodie','highlight'),part='Arms')
        solid('HandShine_'+side,rect(x+12,525,11,36,5),.25,tone('skin','highlight'),part='Arms')
    for side,x in [('R',201),('L',331)]:
        solid('Pants_'+side,rect(x,572,130,137,4),.24,tone('pants'),.38,8,'Legs')
        solid('PantsShine_'+side,rect(x+16,594,9,92,4),.25,tone('pants','highlight'),part='Legs')
        shoe_x=x-3 if side=='R' else x+11
        solid('Shoe_'+side,rect(shoe_x,705,122,43,7),.27,tone('shoes'),.42,8,'Legs')
        solid('Sole_'+side,rect(shoe_x+4,733,114,11,3),.28,tone('shoes','shade'),part='Legs')
    solid('Hoodie',rect(201,342,260,238,8),.29,tone('hoodie'),.48,8,'Torso')
    solid('HoodieShade',rect(417,350,39,222,4),.30,tone('hoodie','shade'),part='Torso')
    solid('HoodieShine',rect(210,368,16,136,8),.31,tone('hoodie','highlight'),part='Torso')
    collar=q((238,342),(331,404),(424,342))
    solid('Collar',collar,.315,tone('collar'),part='Torso')
    stroke('CollarSeam',collar,.32,width=4,part='Torso')
    for x in (266,398):
        stroke('HoodieString',[(x,380),(x,448)],.33,tone('white'),6,part='Torso')
        solid('StringTip',ellipse(x,456,7,7),.335,tone('white'),outline=3,part='Torso')
    # Exact existing preset letterform, not a new font. Its aperture is overlaid blue.
    logo=[(290,398),(348,398)]+q((348,398),(378,398),(378,424))[1:]+q((378,424),(378,443),(360,449))[1:]+[(381,490),(350,490),(333,453),(320,453),(320,490),(290,490)]
    solid('Existing_R_logo',logo,.34,tone('white'),outline=6,part='Torso')
    aperture=[(320,420),(344,420)]+q((344,420),(352,420),(352,428))[1:]+q((352,428),(352,436),(344,436))[1:]+[(320,436)]
    solid('R_aperture',aperture,.355,tone('hoodie'),thickness=.006,outline=3,part='Torso')
    solid('KangarooPocket',[(262,518),(409,518),(451,578),(211,578)],.34,tone('pocket'),outline=6,part='Torso')
    solid('PocketShade',[(400,518),(409,518),(451,578),(400,578)],.345,tone('pocket','shade'),part='Torso')
    solid('Buckle',rect(326.5,586,9,20,3),.35,tone('pantsDetail'),part='Torso')
    # Head outline copied from parts/head.tsx. Unknown top remains hidden by hair.
    head=[(205,130),(455,130),(455,318)]+q((455,318),(455,350),(423,350))[1:]+[(237,350)]+q((237,350),(205,350),(205,318))[1:]
    solid('Head',head,.38,tone('skin'),.50,8,'Head')
    shade=[(430,130),(455,130),(455,318)]+q((455,318),(455,350),(423,350))[1:]+[(237,350)]+q((237,350),(211,350),(207,330))[1:]+[(430,330)]
    solid('HeadShade',shade,.385,tone('skin','shade'),part='Head')
    solid('HeadShine',rect(214,178,11,118,5.5),.39,tone('skin','highlight'),part='Head')
    preset=(REPO/'src/characters/presets/rexlox.ts').read_text(encoding='utf-8')
    hair_match=re.search(r"points: '([^']+)'",preset)
    hair=[tuple(map(float,p.split(','))) for p in hair_match.group(1).split()]
    solid('SpikyHair',hair,.405,tone('hair'),.55,8,'Hair')
    for a,b in [((276,44),(260,86)),((340,28),(322,80)),((404,50),(392,82)),((218,70),(210,96))]:
        stroke('HairShine',[a,b],.415,tone('hair','highlight'),7,part='Hair')
    solid('GoggleStrap',rect(198,127,270,28,5),.44,tone('goggleStrap'),outline=8,part='Goggles')
    for x,w in [(206,30),(309,39),(422,38)]:
        solid('StrapSegment',rect(x,132,w,18,3),.45,tone('goggleStrap','highlight'),part='Goggles')
    for cx in (272,385):
        solid('GoggleRim',ellipse(cx,140,31,31),.47,tone('goggleRim'),.05,6,'Goggles')
        solid('GoggleLens',ellipse(cx,140,22,22),.48,tone('goggleLens'),.02,4,'Goggles')
        solid('LensHighlight',ellipse(cx-7,132,8,5),.49,tone('goggleLens','highlight'),part='Goggles')
        solid('LensDot',ellipse(cx+9,128,3,3),.495,tone('white'),part='Goggles')
        stroke('Eyebrow',q((cx-36,184),(cx,180),(cx+36,184)),.435,width=13,part='Face')
        solid('EyeWhite',ellipse(cx,236,31,37),.43,tone('eyeWhite'),outline=6,part='Face')
        solid('Pupil',ellipse(cx,236,22.5,22.5),.445,ink,part='Face')
        solid('EyeHighlight',ellipse(cx+7,228,5,5),.46,tone('white'),part='Face')
    stroke('Smile',q((287,292),(331,330),(375,292)),.445,width=6,part='Face')
    camera=bpy.data.objects.new('FrontCamera',bpy.data.cameras.new('FrontCamera'))
    scene.collection.objects.link(camera)
    camera.location=(0,-8,1.48)
    camera.rotation_euler=(Vector((0,0,1.48))-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.type='ORTHO'
    camera.data.ortho_scale=3.7
    scene.camera=camera
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.region_3d.view_perspective='CAMERA'
                area.spaces.active.shading.color_type='MATERIAL'
    output.parent.mkdir(parents=True,exist_ok=True)
    scene.render.filepath=str(png)
    bpy.ops.wm.save_as_mainfile(filepath=str(output))
    result={'blender':bpy.app.version_string,'status':scene['design_status'],
            'objects':len(scene.objects),'sceneCount':len(bpy.data.scenes),
            'baseResolution':[1080,1920],'previewResolution':[270,480],
            'fps':30,'frames':[1,90],'renderer':'Cycles CPU, 2 threads, 8 samples',
            'rendered':False,'animationRendered':False,'output':str(output)}
    if args.render:
        start=time.perf_counter()
        bpy.ops.render.render(write_still=True)
        result.update(rendered=True,renderSeconds=round(time.perf_counter()-start,2),png=str(png))
    report.write_text(json.dumps(result,indent=2),encoding='utf-8')
    print(json.dumps(result))


if __name__=='__main__':
    main()
