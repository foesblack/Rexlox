import json,re,glob,os,subprocess
R='/home/user/Rexlox/episodes/LF002/audio/raw/'
it=json.load(open('inv.json'))
norm=lambda s:re.sub(r'[^a-z0-9]+',' ',re.sub(r'\[[^\]]+\]','',s).lower()).strip()
VO={'Narator':'Ganesh','Rexlox':'Rehan','Ayah':'Mizani','Ibu':'Zorin','Dimas':'Beni','Sunyi':'Harsh','Dokter':'Baron','Nelayan':'Amir','Petugas':'Amir','Penumpang':'Amir','Lira':'Fena','Satpam':'Kang-Dede','Penguji':'Everton','Raka':'Edward','Mesin':'Danny','Raksa':'Titan','Batu Agung':'Jon-Peters','Gerhana':'Jonh','Bambang':'Drew'}
SP={'Everton':1.2,'Danny':1.1,'Harsh':1.05,'Beni':1.15,'Fena':1.05,'Rehan':1.12,'Edward':1.1}
SAD={'somber','gentle','tender','soft','softly','moved','hushed','reverent','reflective','grave','warm'}
# recordings per voice: list (file, normtext, tag, num)
rec={}
for md in glob.glob(R+'*/*.md'):
    v=md.split('/')[-2]; t=open(md).read()
    for m in re.finditer(r'^\| (\w+\.mp3) \| ([\d–]+) \| ([\d.]+) \| (.+?) \|$',t,re.M): rec.setdefault(v,[]).append([m.group(1),norm(m.group(4)),m.group(4),m.group(2)])
    for m in re.finditer(r'^##+ (N\d+) • ([\d.]+) detik\s*\n\s*\n(.+)$',t,re.M): rec.setdefault(v,[]).append([m.group(1)+'.mp3',norm(m.group(3)),m.group(3),''])
used=set(); seq=[]; lastbab=None; ntag=None
for i in it:
    v=VO[i['spk']]; n=norm(i['text'])
    if i['spk']=='Narator' and i['hit']: files=i['hit'][0].split(' + ')
    else:
        c=[r for r in rec[v] if r[1]==n and (v,r[0]) not in used]
        if not c: c=[r for r in rec[v] if (v,r[0]) not in used and (n.startswith(r[1]) or r[1] in n) and r[1]]
        if not c: raise SystemExit(f'NO MATCH {i}')
        if i['spk']=='Mesin' and len(c)>1 and c[0][1]!=n:  # multi-file line
            acc=[];s=''
            for r in c:
                acc.append(r[0]); s=(s+' '+r[1]).strip()
                if s==n: break
            files=acc
        else: files=[c[0][0]]
    for f in files: used.add((v,f))
    if i['bab']!=lastbab: ntag=None
    tg=re.findall(r'\[([a-z ]+)\]',i['text'])
    if i['spk']=='Narator':
        if tg: ntag=tg[0]
        sp=1.05 if ntag in SAD else 1.15
    else: sp=SP.get(v,1.0)
    seq.append(dict(bab=i['bab'],spk=i['spk'],num=i['num'],text=re.sub(r'\[[^\]]+\]\s*','',i['text']).strip(),voice=v,files=files,speed=sp,newbab=i['bab']!=lastbab))
    lastbab=i['bab']
allf={(v,r[0]) for v,l in rec.items() for r in l if os.path.exists(R+v+'/'+r[0])}
print('unused',allf-used, 'items',len(seq))
json.dump(seq,open('seq.json','w'),ensure_ascii=False,indent=0)
