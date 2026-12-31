import bpy as b,mathutils as m,os,sys
b.ops.wm.read_factory_settings(use_empty=True)
mode=sys.argv[-1]
names={'langit':['Raksa','Bara','Tirta','Desir'],'bumi':['Rimba','Sunyi','Batu_Agung'],'gerhana':['Gerhana','Gerhana_Kucing','Bambang']}[mode]
width={'langit':10.34,'bumi':7.48,'gerhana':8.93}[mode]
size={'langit':(1920,740),'bumi':(1600,756),'gerhana':(1760,808)}[mode]
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=20;s.cycles.use_denoising=False;s.render.resolution_x,s.render.resolution_y=size;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Sky');s.world.color=(.097,.125,.232)
s.view_settings.look='AgX - Medium High Contrast'
for i,n in enumerate(names):
 b.ops.import_scene.gltf(filepath=os.path.abspath('public/assets/LF002/'+n+'.glb'))
 for o in b.context.selected_objects:
  if o.animation_data:o.animation_data_clear()
  if not o.parent:
   o.rotation_mode='XYZ';o.location.x=(i-(len(names)-1)/2)*width/len(names);o.rotation_euler.z=((len(names)-1)/2-i)*.092
   if mode=='gerhana':
    o.location.x=[-2.16,1.03,2.951][i];o.scale*=[.785,3.53,3.54][i];o.rotation_euler.z=[.10,-.5,-.86][i]
    if i==2:o.location.z=.41
  if o.type=='MESH' and o.data.shape_keys:
   for k,v in (dict(brow_angry=.47,mouth_frown=.31) if n in ['Gerhana','Bara','Batu_Agung'] else dict(mouth_smile=.58,brow_up=.18) if n in ['Rimba','Tirta','Desir','Gerhana_Kucing'] else dict(mouth_smile=.09,brow_angry=.22)).items():o.data.shape_keys.key_blocks[k].value=v
  if o.type=='ARMATURE' and mode!='gerhana':
   for k,z in [('Head',.05*(i%3-1)),('L_UpperArm',.156),('R_UpperArm',-.156)]:
    bone=o.pose.bones[k];bone.rotation_mode='XYZ';bone.rotation_euler.z=z
b.ops.mesh.primitive_plane_add(size=200)
o=b.context.object;mat=b.data.materials.new('slate');mat.diffuse_color=(.021,.036,.071,1);o.data.materials.append(mat)
for n in range(len(names)):
 x=(n-(len(names)-1)/2)*width/len(names)
 for xx,y,z,p,c in [(x-1.35,-3,4.2,252,(1,.81,.69)),(x+.34,1.7,3.3,355,(.43,.72,1)),(x+1,-3,1.4,86,(.78,.86,1))]:
  b.ops.object.light_add(type='AREA',location=(xx,y,z));o=b.context.object;o.data.energy=p*.71;o.data.color=c;o.data.shape='DISK';o.data.size=2.3;o.rotation_euler=(m.Vector((x,0,1.24))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(0,-12,2.46));o=b.context.object;s.camera=o;o.data.type='ORTHO';o.data.ortho_scale=width;o.rotation_euler=(m.Vector((0,0,1.21 if mode=='gerhana' else 1.16))-o.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.abspath(mode+'.png');b.ops.render.render(write_still=True)
