"""Compile ordered renderer scenes into a score. Local frame numbers only."""
import json,sys
from pathlib import Path
from _audio import compile_plan, save, assets, names, chap
reasons={'keterbacaan','akting','koreografi','dialog','komedi','kontinuitas','pengungkapan','sinkronisasi','ritme'}
def check(ok,why):
 if not ok:raise ValueError(why)
def build(data):
 fps=data['fps']
 tracks=[];fx=[];base=0;seen=set();log=[];cuts=[]
 for s in data['scenes']:
  key=s['scene'];n=s['frames'];b=s['babak']
  check(key and key not in seen and b in chap and type(n)==int and n>0,key)
  seen.add(key)
  check(not cuts or cuts[-1]['babak']<=b,'Urutan babak '+key)
  check('acuan' in s,key+' perlu acuan atau null')
  ref=s['acuan']
  if ref is not None:
   check(type(ref)==int and ref>0,key)
   if ref!=n:
    a=s.get('alasan',{})
    check(a.get('kategori') in reasons and all(len(a.get(k,'').strip())>=12 for k in ('masalah','perbaikan')),key+' perlu alasan spesifik')
    log.append(dict(scene=key,acuan=ref,frames=n,**{k:a[k] for k in ('kategori','masalah','perbaikan')}))
  cuts.append(dict(scene=key,babak=b,start_frame=base,end_frame_exclusive=base+n))
  marks={'mulai':0,'akhir':n}
  for tag,v in s['markers'].items():
   check(tag not in marks and type(v)==int and 0<=v<=n,key+' '+tag)
   marks[tag]=v
  def at(tag):
   check(tag in marks,key+' marker hilang '+tag)
   return base+marks[tag]
  for c in s['cues']:
   tag=c['on'];f=at(tag);k=c['id'];k=names.get(k,k)
   check(k in assets or k=='mute',k)
   check(f<base+n,key+' pemicu di luar scene')
   q=dict(id=k,frame=f,event=key+'/'+tag)
   check(not set(c)-{'on','id','until','part','gain_db','pan','source_in_s','sync_s','fade_in_s','fade_out_s'},'Gunakan marker untuk waktu film')
   q.update({j:v for j,v in c.items() if j not in ('on','id','until')})
   stop=at(c.get('until','akhir'))
   check(stop>f,key+' urutan marker')
   if k=='mute' or k.startswith('M'):
    if 'until' in c:q['end_s']=stop/fps
    tracks.append(q)
   else:
    if 'until' in c:q['_stop']=stop
    fx.append(q)
  base+=n
 tracks.sort(key=lambda x:x['frame'])
 for i,t in enumerate(tracks[:-1]):
  check(t.get('end_s',0)<=tracks[i+1]['frame']/fps,'BGM tumpang tindih '+t['event'])
 check(tracks,'Tambahkan marker BGM atau mute')
 from _audio import bounds
 for q in fx:
  if '_stop' in q:
   s,_,p=bounds(q['id'])
   q['duration_s']=(q.pop('_stop')-q['frame'])/fps+q.get('sync_s',p)-q.get('source_in_s',s)
 plan=dict(fps=fps,duration_s=base/fps,music=tracks,events=fx)
 return dict(fps=fps,duration_s=base/fps,scenes=cuts,changes=log,cues=compile_plan(plan))
if __name__=='__main__':
 path=Path(sys.argv[1]);out=path.parent
 result=build(json.loads(path.read_text(encoding='utf-8-sig')))
 (out/'audio_timeline.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
 save(out/'audio_timeline.csv',result['cues'])
 save(out/'scene_cuts.csv',result['scenes'])
 print(len(result['scenes']),'scene,',len(result['changes']),'perubahan,',len(result['cues']),'cue')
