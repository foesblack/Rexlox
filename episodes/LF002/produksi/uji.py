"""Unit test sintetis. Angka ini bukan keputusan editing."""
from timing import build
def run(fps,n,reason=True):
 data={'fps':fps,'scenes':[
 {'scene':'uji_intro','babak':1,'acuan':5*fps,'frames':n*fps,'markers':{'judul':fps},'cues':[{'on':'mulai','id':'M0'},{'on':'judul','id':'Judul'}]},
 {'scene':'uji_lanjut','babak':1,'acuan':None,'frames':fps*4,'markers':{'kontak':fps},'cues':[{'on':'mulai','id':'M1'},{'on':'kontak','id':'Pintu'}]}]}
 if reason:data['scenes'][0]['alasan']=dict(kategori='keterbacaan',masalah='Animasi masuk menutupi kata terakhir judul',perbaikan='Tahan judul setelah semua karakter huruf terlihat utuh')
 return build(data)
for fps in (24,30,60):
 a,b=run(fps,5),run(fps,7)
 assert b['cues'][0]['film_out_s']==7
 for x,y in zip(a['cues'],b['cues']):
  shift=2 if x['event'].startswith('uji_lanjut') else 0
  assert y['anchor_frame']==x['anchor_frame']+shift*fps
  assert abs(y['film_in_s']-x['film_in_s']-shift)<1e-6
 assert len(b['changes'])==1
 try:run(fps,7,False)
 except ValueError as e:assert 'alasan' in str(e)
 else:raise AssertionError
print('OK')
