"""Build a stereo effects/music bed. Requires numpy and ffmpeg."""
import json,subprocess,wave,sys
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parent
src=Path(sys.argv[1]);plan=json.loads(src.read_text(encoding='utf8'))
rate=48000
buf=np.zeros((round(rate*plan['duration_s']),2),np.float32)
for c in plan['cues']:
 i=round(rate*c['film_in_s']);n=min(len(buf)-i,round(rate*c['duration_s']))
 raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(root/c['file']),'-ss',str(c['source_in_s']),'-t',str(c['duration_s']),'-ar','48000','-ac','2','-f','f32le','-'])
 x=np.frombuffer(raw,'<f4').reshape(-1,2)[:n].copy()
 if len(x)<n-960 or not len(x):raise ValueError(c)
 for arr,key in [(x,'fade_in_s'),(x[::-1],'fade_out_s')]:
  l=min(len(x),round(rate*c[key]))
  arr[:l]*=np.linspace(0,1,l)[:,None]
 p=c['pan']; x*=np.sqrt([1-max(0,p),1+min(0,p)])*10**(c['gain_db']/20)
 buf[i:i+len(x)]+=x
peak=max(abs(buf.max()),abs(buf.min()))
if peak>.89:buf*=.89/peak
with wave.open(str(src.parent/'bed.wav'),'wb') as w:
 w.setparams((2,2,rate,0,'NONE','NONE'))
 for j in range(0,len(buf),rate):w.writeframes((buf[j:j+rate]*32767).astype('<i2').tobytes())
