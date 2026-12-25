import sys,glob
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
d,a,b,cols,w,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]),sys.argv[6]; f=ImageFont.truetype('arial.ttf',22); T=[]
for n in range(a,b):
    p=glob.glob(f'{d}/b{n:03d}.*')
    if not p: continue
    im=Image.open(p[0]).convert('L'); im=im.resize((w,int(im.height*w/im.width)),Image.LANCZOS); ImageDraw.Draw(im).text((4,2),str(n),fill=0,font=f); T.append(im)
R=[T[i:i+cols] for i in range(0,len(T),cols)]; O=Image.new('L',(w*cols,sum(max(i.height for i in r) for r in R)),255); y=0
for r in R:
    for k,i in enumerate(r): O.paste(i,(k*w,y))
    y+=max(i.height for i in r)
O.save(out); print(out,O.size)
