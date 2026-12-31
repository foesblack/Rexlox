"""Bake original procedural materials and near-field occlusion into each GLB."""
from pathlib import Path
import io,json,struct,numpy as np
from PIL import Image
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
def png(a):
 f=io.BytesIO();Image.fromarray(np.clip(a,0,255).astype('uint8')).save(f,format='PNG');return f.getvalue()
y,x=np.indices((512,512));rng=np.random.default_rng(34)
u=x*np.pi/256;v=y*np.pi/256
twill=np.where((x//5+y//5)%2,np.cos(u*51),np.cos(v*51))
diam=np.minimum(abs(np.sin((u+v)*2)),abs(np.sin((u-v)*2)))
fabric=png(228+9*twill+6*np.sin(22*(u+v))+17*(diam<.095)+rng.normal(0,3,x.shape))
hair=png(231+11*np.cos(u*43+4*np.sin(v))+8*np.sin(u*19+3*np.cos(v))+5*np.sin(u*63))
rosy=np.exp(-((abs(x-256)-156)**2/1600+(y-334)**2/840))
skin=png(np.stack([253-rosy*2,249-rosy*59,246-rosy*40],-1)+rng.normal(0,1.7,(*x.shape,1)))
def process(p):
 raw=p.read_bytes();L=struct.unpack_from('<I',raw,12)[0];d=json.loads(raw[20:20+L]);buf=bytearray(raw[28+L:])
 assert 'images' not in d,'Rebuild base first'
 d['images']=[];d['textures']=[]
 def view(data):
  while len(buf)%4:buf.append(0)
  ix=len(d['bufferViews']);d['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(data)));buf.extend(data);return ix
 def texture(label,data):
  ix=len(d['images']);d['images'].append(dict(name=label,mimeType='image/png',bufferView=view(data)));d['textures'].append(dict(source=ix));return ix
 def attr(arr):
  idx=len(d['accessors']);b=view(arr.astype('<f4').tobytes());d['bufferViews'][b]['target']=34962
  d['accessors'].append(dict(bufferView=b,componentType=5126,count=len(arr),type='VEC2'));return idx
 def vec(i):
  a=d['accessors'][i];v=d['bufferViews'][a['bufferView']]
  return np.frombuffer(raw,'<f4',a['count']*3,28+L+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,3)
 parts=[r for m in d['meshes'] for r in m['primitives']]
 P=np.vstack([vec(r['attributes']['POSITION']) for r in parts]);N=np.vstack([vec(r['attributes']['NORMAL']) for r in parts]);sc=rtcore_scene.EmbreeScene();mesh=TriangleMesh(sc,P.reshape(-1,3,3).copy())
 origin=P+.002*N;ao=np.zeros(len(P))
 for j in range(64):
  z=(j+.5)/32-1;phi=j*2.399963;rr=(1-z*z)**.5
  di=np.array([rr*np.cos(phi),rr*np.sin(phi),z],'f')
  dot=(N*di).sum(1);rays=np.where(dot[:,None]<0,-di,di)
  length=sc.run(origin,rays,output=1)['tfar']
  ao+=np.abs(dot)*np.maximum(0,1-length/.115)
 ao=np.clip(1-.78*ao/32,.4,1)
 tiles=np.zeros((128*128,8,8),dtype='uint8')+255
 ty,tx=np.indices((8,8));A=ao.reshape(-1,3,1,1)
 tiles[:len(A)]=np.clip(A[:,0]+(A[:,1]-A[:,0])*(tx-1)/5+(A[:,2]-A[:,0])*(ty-1)/5,.4,1)*255
 atlas=tiles.reshape(128,128,8,8).transpose(0,2,1,3).reshape(1024,1024)
 occ=texture('AO_64',png(atlas));mats={k:texture(k,v) for k,v in [('skin',skin),('hair',hair),('fabric',fabric)]}
 start=0
 for r in parts:
  a=r['attributes'];mat=d['materials'][r['material']];kind=mat['name'][9:];V=vec(a['POSITION']);n=len(V);j=np.arange(start,start+n);start+=n
  if kind in ['face','wing','halo','light']:continue
  U=np.stack([(j//3%128*8+1.5+5*(j%3==1))/1024,(j//384*8+1.5+5*(j%3==2))/1024],1)
  a['TEXCOORD_0']=attr(U);mat['occlusionTexture']=dict(index=occ,strength=.68)
  if kind=='hairBase':kind='hair'
  if kind in mats:
   X,Y,Z=V.T;norm=vec(a['NORMAL']);axis=np.argmax(abs(norm.reshape(-1,3,3).mean(1)),1).repeat(3)
   uv=np.stack([np.where(axis==0,Z,X),np.where(axis==1,Z,-Y)],1)*2.1
   if kind=='skin':
    # Head front plane spans .68 model units. Read generator scale from metadata.
    scale=next(l['h'] for l in json.load(open('models.json')) if p.stem==l['name'])/2
    uv=np.stack([.5+X/(.68*scale),.5-(Y/scale-1.63)/.63],1)
    uv[Y<1.39*scale]=.05
   if kind=='hair':uv=np.stack([X+.22*Y,-Y],1)*1.2
   a['TEXCOORD_1']=attr(uv);mat['pbrMetallicRoughness']['baseColorTexture']=dict(index=mats[kind],texCoord=1)
 d['buffers'][0]['byteLength']=len(buf);doc=json.dumps(d,separators=(',',':')).encode();doc+=b' '*(-len(doc)%4);buf.extend(bytes(-len(buf)%4))
 p.write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(doc)+28+len(buf),len(doc),b'JSON')+doc+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
 print(p.stem,len(P)//3,len(buf),flush=True)
for p in sorted(Path('public/assets/LF002').glob('*.glb')):process(p)
