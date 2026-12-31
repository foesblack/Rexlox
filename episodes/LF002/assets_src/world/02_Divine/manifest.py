from pathlib import Path
import json,hashlib,struct,datetime
out=[]
for m in json.load(open('models.json')):
 n=m['name'];p=Path('public/assets/LF002')/(n+'.glb');b=p.read_bytes();d=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 a=dict(**m,path=str(p),bones=len(d['skins'][0]['joints']),clips={x['name']:round(d['accessors'][x['samplers'][0]['input']]['max'][0],3) for x in d['animations']},morphs=next(a['extras']['targetNames'] for a in d['meshes'] if 'targetNames' in a.get('extras',{})),author='Astra / OpenAI untuk REXLOX',date=datetime.date.today().isoformat(),tools='Three.js 0.170 GLTFExporter, NumPy, Pillow dan Embreex. Inspeksi Blender 4.3.2.',source='Original REXLOX. Geometri dan tekstur prosedural dalam build.mjs dan bake.py dengan basis internal Cast 03. Tanpa gambar AI atau model unduhan.',license='Internal REXLOX. Tim boleh mengadaptasi aset dan menggunakannya dalam produksi serta render komersial REXLOX. Tidak untuk penjualan model terpisah.',sha256=hashlib.sha256(b).hexdigest())
 Path(str(p)+'.json').write_text(json.dumps(a,indent=2));out.append(a)
print(len(out),sum(len(a['clips']) for a in out))
Path('manifest.json').write_text(json.dumps(out,indent=2))
