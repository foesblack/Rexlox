import bpy as b,mathutils as m,os
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=34;s.cycles.use_denoising=False;s.render.resolution_x=1536;s.render.resolution_y=760;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Sky');s.world.color=(.042,.064,.141)
s.view_settings.look='AgX - Medium High Contrast'
for i,n in enumerate(['Dimas','Rexlox_Akademi','Raka']):
 b.ops.import_scene.gltf(filepath=os.path.abspath('public/assets/LF002/'+n+'.glb'))
 for o in b.context.selected_objects:
  if not o.parent:
   o.location.x=(i-1)*.949;o.location.y=.42 if i!=1 else 0;o.location.z=[.06,.06,-.03][i];o.rotation_euler.z=[-.41,.14,.46][i]
  if o.type=='MESH' and o.data.shape_keys:
   for k,v in [{'mouth_O':.85,'brow_up':.75},{'mouth_smile':.95,'brow_angry':.28},{'mouth_frown':.88,'brow_angry':.53}][i].items():o.data.shape_keys.key_blocks[k].value=v
  if o.type=='ARMATURE':
   for k,z in [('Head',[.09,-.105,.055][i]),('L_UpperArm',.19),('R_UpperArm',-.18)]:
    bone=o.pose.bones[k];bone.rotation_mode='XYZ';bone.rotation_euler.z=z
for x,y,z,p,c in [(-3,-4,4,500,(1,.76,.61)),(2,-3,2,200,(.55,.76,1)),(-2,1.5,3,610,(.17,.67,1)),(3,2,3,600,(1,.32,.15))]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.data.energy=p;o.data.color=c;o.data.shape='DISK';o.data.size=3;o.rotation_euler=(m.Vector((0,0,1.3))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-4,1.34));o=b.context.object;s.camera=o;o.data.type='ORTHO';o.data.ortho_scale=3.07;o.rotation_euler=(m.Vector((0,0,1.24))-o.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.abspath('detail.png');b.ops.render.render(write_still=True)
