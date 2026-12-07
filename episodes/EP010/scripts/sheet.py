import sys
from PIL import Image, ImageDraw
fr=open('out/shotframes.txt').read().split()
W,H=180,320
for part in range(0,len(fr),35):
    chunk=fr[part:part+35]; cols=7; rows=(len(chunk)+cols-1)//cols
    sheet=Image.new('RGB',(cols*W,rows*H),'black')
    for i,f in enumerate(chunk):
        im=Image.open(f'out/stills/f{f}.png').resize((W,H))
        d=ImageDraw.Draw(im); d.text((4,4),f'#{part+i} {int(f)/30:.1f}s',fill=(255,255,0))
        sheet.paste(im,((i%cols)*W,(i//cols)*H))
    sheet.save(f'out/sheet{part//35}.jpg',quality=85)
