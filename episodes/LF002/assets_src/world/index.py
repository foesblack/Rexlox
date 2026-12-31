import json,pathlib,hashlib
P=pathlib.Path
meta=dict(author="Astra / OpenAI untuk REXLOX",date="2026-12-30",tools="Three.js 0.170 GLTFExporter",source="Geometri programatis asli tanpa gambar AI",license="Internal REXLOX. Boleh disunting dan digunakan dalam produksi REXLOX termasuk video komersial.",units="meters Y up")
items={x['path']:x for x in json.load(open('geometry.json'))}
models={x['name']:x for x in json.load(open('03_Expansion/models.json'))}
files=[]
for p in sorted(P('.').glob('[01]*/**/*.glb')):
 m=P(str(p)+'.json')
 if str(p)[:2]=='03':m.write_text(json.dumps(dict(meta,**models[p.stem],generator='03_Expansion/build.mjs + bake.py'),indent=2))
 if str(p) in items:m.write_text(json.dumps(dict(meta,**items[str(p)],generator='stages.mjs'),indent=2))
 assert m.exists(),p
 files.append(dict(path=str(p),sha256=hashlib.sha256(p.read_bytes()).hexdigest(),metadata=str(m)))
P('manifest.json').write_text(json.dumps(dict(newPacks=meta,files=files),indent=2))
print(len(files))
