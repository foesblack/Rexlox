import json,subprocess,os,collections
R='/home/user/Rexlox/episodes/LF002/audio/raw/'; seq=json.load(open('seq.json')); os.makedirs('seg',exist_ok=True)
print(collections.Counter((s['voice'],s['speed']) for s in seq if s['voice']=='Ganesh'))
SR=44100; parts=[]; t=0.0; srt=[]; man=[]
def dur(f): return float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
def sil(d,k):
    o=f'seg/sil_{k}.wav'; subprocess.run(['ffmpeg','-y','-v','error','-f','lavfi','-i',f'anullsrc=r={SR}:cl=mono','-t',f'{d:.3f}','-c:a','pcm_s16le',o]); return o
k=0; prev=None
MED={'Ganesh':-23.0,'Harsh':-20.1,'Mizani':-18.9,'Baron':-23.0,'Zorin':-21.8,'Amir':-16.0,'Rehan':-17.7,'Fena':-19.3,'Beni':-21.9,'Kang-Dede':-22.0,'Everton':-15.6,'Edward':-20.9,'Danny':-19.6,'Titan':-17.4,'Jon-Peters':-18.7,'Jonh':-19.1,'Drew':-17.4}
TR='silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
for idx,s in enumerate(seq):
    gap=0.18
    if idx==0: gap=0.3
    elif s['newbab']: gap=0.6
    if s['spk']=='Sunyi' and s['num']=='003': gap=0.5
    if prev and prev['spk']=='Sunyi' and prev['num']=='003': gap=0.0
    if gap>0: parts.append(sil(gap,k)); t+=gap; k+=1
    st=t
    for j,f in enumerate(s['files']):
        o=f'seg/{idx:03}_{j}.wav'
        subprocess.run(['ffmpeg','-y','-v','error','-i',R+s['voice']+'/'+f,'-af',f'{TR}atempo={s["speed"]},volume={-18-MED[s["voice"]]:.1f}dB','-ar',str(SR),'-ac','1','-c:a','pcm_s16le',o])
        if dur(o)<0.5:
            subprocess.run(['ffmpeg','-y','-v','error','-i',R+s['voice']+'/'+f,'-af',f'atempo={s["speed"]},volume={-18-MED[s["voice"]]:.1f}dB','-ar',str(SR),'-ac','1','-c:a','pcm_s16le',o]); print('untrimmed',f,dur(o))
        if j>0: parts.append(sil(0.15,k)); t+=0.15; k+=1
        parts.append(o); t+=dur(o)
    srt.append((st,t,s['text'])); man.append(dict(s,start=round(st,3),end=round(t,3))); prev=s
parts.append(sil(0.5,k)); t+=0.5
open('seg/list.txt','w').write(''.join(f"file '{os.path.abspath(p)}'\n" for p in parts))
json.dump(dict(total=round(t,3),lines=man),open('man.json','w'),ensure_ascii=False,indent=1)
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h:02}:{m:02}:{int(s):02},{int(round((s%1)*1000)) if round((s%1)*1000)<1000 else 999:03}"
open('narasi.srt','w').write(''.join(f"{n+1}\n{ts(a)} --> {ts(b)}\n{x}\n\n" for n,(a,b,x) in enumerate(srt)))
print('total',t/60)
