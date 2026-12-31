import bpy as b,mathutils as m,os,sys
mode=sys.argv[-1]
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=8;s.cycles.max_bounces=3;s.cycles.use_denoising=False;s.render.resolution_x=1280;s.render.resolution_y=720;s.render.resolution_percentage=100
s.world=b.data.worlds.new('Sky');s.world.color=(.395,.609,.862)
def load(p,x=0,y=0,z=0,a=0):
 b.ops.import_scene.gltf(filepath=os.path.abspath(p+'.glb'))
 for o in b.context.selected_objects:
  if o.animation_data:o.animation_data_clear()
  if not o.parent:o.location+=m.Vector((x,y,z));o.rotation_mode='XYZ';o.rotation_euler.z+=a
def actor(n,x,y,a=0):
 load(('01_Cast' if n in ['Rexlox_Akademi','Raka'] else '03_Expansion')+'/public/assets/LF002/'+n,x,y,0,a)
if mode=='Cast':
 for i,n in enumerate(['Rexlox_Bayi','Rexlox_02','Rexlox_04','Rexlox_06','Rexlox_08','Rexlox_10','Rexlox_Dewasa']):actor(n,[-2.5,-1.91,-1.2,-.389,.504,1.48,2.615][i],0)
 b.ops.mesh.primitive_plane_add(size=80);o=b.context.object;mat=b.data.materials.new('dark');mat.diffuse_color=(.024,.036,.071,1);o.data.materials.append(mat)
 cam=(0,-9,1.66);target=(0,0,.87);s.render.resolution_y=520
else:
 load('04_Sets/'+mode)
 if mode=='Hospital':
  actor('Dokter',-1.51,.89,-.42);actor('Perawat',1.45,1.844,.34);cam=(2.068,-5,2.33);target=(0,1.8,1.23)
 elif mode=='Arena':
  actor('Rexlox_Akademi',-2.5,0,1.34);actor('Raka',2.5,0,-1.24);cam=(-3.2,-10.31,3.3);target=(0,1.33,1.722)
 elif mode=='City':cam=(-3.26,-12.86,3.46);target=(1,6,3.34)
for x,y,z,p in [(-3,-3,5,580),(3,-1,4,365),(0,3,5,360)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.data.energy=p;o.data.size=4;o.rotation_euler=(m.Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.light_add(type='SUN',location=(1,1,7));o=b.context.object;o.rotation_euler=(.64,-.38,.5);o.data.energy=1.65
b.ops.object.camera_add(location=cam);o=b.context.object;s.camera=o;o.data.lens=34 if mode!='Cast' else 48;o.rotation_euler=(m.Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();s.render.filepath=os.path.abspath(mode+'.png');b.ops.render.render(write_still=True)
