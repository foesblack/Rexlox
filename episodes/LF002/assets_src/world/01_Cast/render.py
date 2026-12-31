import bpy as b,mathutils as m,os,sys
b.ops.wm.read_factory_settings(use_empty=True)
group=sys.argv[-1]=='cast'
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=22 if group else 36;s.cycles.use_denoising=False;s.render.resolution_x=2320 if group else 1600;s.render.resolution_y=740 if group else 1000;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Sky');s.world.color=(.028,.046,.104)
s.view_settings.look='AgX - Medium High Contrast'
names=['Ayah','Ibu','Lira','Rexlox_Akademi','Dimas','Raka','Rexlox_Divine'] if group else ['Rexlox_Divine']
for i,n in enumerate(names):
 b.ops.import_scene.gltf(filepath=os.path.abspath('public/assets/LF002/'+n+'.glb'))
 for o in b.context.selected_objects:
  if not o.parent:
   o.location.x=([-3.88,-2.67,-1.56,-.39,.87,2.17,3.7][i] if group else 0);o.rotation_euler.z=(3-i)*.1 if group else -.18
  if o.type=='MESH' and o.data.shape_keys:
   for k,v in (dict(brow_angry=.53,mouth_frown=.65) if n=='Raka' else dict(mouth_smile=.63,brow_up=.27) if group and i<5 else dict(mouth_smile=.32,brow_angry=.46)).items():o.data.shape_keys.key_blocks[k].value=v
  if o.type=='ARMATURE':
   for k,z in [('Head',.04*(i%3-1) if group else .09),('L_UpperArm',.08 if group else .57),('R_UpperArm',-.08 if group else -.57)]:
    bone=o.pose.bones[k];bone.rotation_mode='XYZ';bone.rotation_euler.z=z
b.ops.mesh.primitive_plane_add(size=200)
o=b.context.object;mat=b.data.materials.new('slate');mat.diffuse_color=(.021,.036,.071,1);o.data.materials.append(mat)
for x,y,z,p,c in [(-3,-4,4,610,(1,.78,.62)),(3,-4,2.5,420,(.68,.84,1)),(-3,1.5,3,630,(.16,.6,1)),(3,1.5,3,610,(1,.46,.13)),(0,2,2,490,(.19,.55,1))]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.data.energy=p;o.data.color=c;o.data.shape='DISK';o.data.size=3;o.rotation_euler=(m.Vector((0,0,1.3))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-8,1.85 if group else 1.54));o=b.context.object;s.camera=o;o.data.type='ORTHO';o.data.ortho_scale=9.77 if group else 3.13;o.rotation_euler=(m.Vector((0,0,.87 if group else .85))-o.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.abspath('cast.png' if group else 'divine.png');b.ops.render.render(write_still=True)
