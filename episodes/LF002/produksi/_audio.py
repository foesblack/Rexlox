"""LF002 • Python 3.9+ • time in seconds, frame zero at time zero."""
import csv,json,sys,math
from pathlib import Path
root=Path(__file__).resolve().parent
def read(name):
 with (root/name).open(encoding='utf-8-sig') as f:return list(csv.DictReader(f))
def save(path,rows):
 with path.open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
assets={r['id']:r for r in read('ASET.csv')}
names={x['nama']:k for k,x in assets.items()}
chap={int(r['babak']):r['musik_urutan'].split() for r in read('BABAK.csv')}
# Entry windows chosen from the measured energy envelope. End exclusive.
windows=[[(12.04,39.6),(0,29.8)],[(0,17.85),(22.1,39.9)],[(0,17.8),(18,55.5)],[(0,19.9),(20,39.9)],[(0,26.6),(26.6,59.8)],[(0,29.9),(30,59.9)],[(0,19.8),(20,59.8)],[(0,19),(21,59.8)],[(0,32),(32,59.9)],[(0,20),(20,49.7)]]
def bounds(k):
 a=assets[k]; onset=float(a['onset_estimasi_12persen_rms_maks_s']);peak=float(a['rms_maks_10ms_s'])
 sync=peak if k in 'F0 F1 F2 F3 F6 F8 F9 F15 F19 F21 F22 F24 F25 F27 F29 F30 F32 F40 F44 F47'.split() else onset
 return max(0,onset-.07),float(a['detik']),sync
def catalog():
 rows=[]
 for k,a in assets.items():
  if k.startswith('M'):parts=[(s,t,s) for s,t in windows[int(k[1:])]]
  else:parts=[bounds(k)]
  for j,(s,t,p) in enumerate(parts):
   rows.append(dict(id=k,nama=a['nama'],bagian='AB'[j],source_in_s=round(s,3),source_out_s=t,sync_s=p))
 save(root/'POTONGAN.csv',rows)
def compile_plan(data):
 fps=float(data['fps']); length=float(data['duration_s']); rows=[]
 if not(0<fps<=240 and 0<length<86400):raise ValueError('fps atau durasi')
 def time(x):
  if 'frame' in x:return x['frame']/fps
  return float(x['at_s'])
 def add(k,start,src,dur,db,pan,fi,fo,label,anchor):
  if start<0:src-=start;dur+=start;start=0
  dur=min(dur,length-start,float(assets[k]['detik'])-src)
  if not(0<=src and dur>.001 and -1<=pan<=1 and -90<=db<=12 and 0<=anchor<length and fi>=0 and fo>=0):raise ValueError((label,k,start,src,dur,anchor))
  if not (root/assets[k]['file']).is_file():raise FileNotFoundError(k)
  rows.append(dict(id=k,file=assets[k]['file'],event=label,anchor_s=anchor,anchor_frame=round(anchor*fps),film_in_s=start,film_out_s=start+dur,source_in_s=src,source_out_s=src+dur,duration_s=dur,gain_db=db,pan=pan,fade_in_s=min(fi,dur/2),fade_out_s=min(fo,dur/2)))
 music=data['music']
 for i,b in enumerate(music):
  start=time(b);end=float(b.get('end_s',time(music[i+1]) if i+1<len(music) else length))
  if not(0<=start<end<=length and (i==0 or start>=last)):raise ValueError('Urutan musik')
  last=end
  if b.get('id')=='mute':continue
  k=b.get('id') or chap[b['babak']][0]
  if not k.startswith('M'):raise ValueError(k)
  j={'A':0,'B':1}[b.get('part','A')];n=0
  while start<end-.001:
   s,t=windows[int(k[1:])][j]
   if not n:s=float(b.get('source_in_s',s))
   if not 0<=s<t:raise ValueError(k)
   dur=min(t-s,end-start);done=start+dur>=end-.001
   add(k,start,s,dur,b.get('gain_db',-12),0,.35 if n else .18,.45 if done else .35,b.get('event','BGM '+str(b.get('babak',''))),start)
   if done:break
   start+=dur-min(.35,dur/2);n+=1
   if k!='M0':j=1-j
 for e in data['events']:
  k=names.get(e['id'],e['id']);s,t,p=bounds(k);a=time(e)
  s=e.get('source_in_s',s);p=e.get('sync_s',p);d=e.get('duration_s',t-s)
  if not 0<=s<=p<min(t,s+d):raise ValueError(e)
  add(k,a-(p-s),s,d,e.get('gain_db',-8),e.get('pan',0),e.get('fade_in_s',.004),e.get('fade_out_s',.09),e['event'],a)
 if not rows:raise ValueError('Timeline kosong')
 return [{k:round(v,6) if isinstance(v,float) else v for k,v in row.items()} for row in sorted(rows,key=lambda r:r['film_in_s'])]
