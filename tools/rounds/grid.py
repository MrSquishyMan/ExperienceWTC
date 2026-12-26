# grid.py x0 z0 x1 z1 out [scale] : M-A-2 cropped in the model's feet with a grid each 5 ft (labels each 5)
import os,sys,numpy as np
S=os.environ['SITE']+'/'; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import os
UP=os.environ.get('UP')
if UP: from cal3 import T,P
else:
    from cal import T
    P=os.environ['WTC']+'/2 - Drawings/2 - Tower A/WTC 1 - Mechanical/M-A-2_revision-4.tif'
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
x0,z0,x1,z1=map(float,sys.argv[1:5]); out=sys.argv[5]; k=float(sys.argv[6]) if len(sys.argv)>6 else 2
im=Image.open(P).convert('L').convert('RGB')
I=np.linalg.inv(np.array([[T[0,0],T[1,0]],[T[0,1],T[1,1]]])); px=lambda x,z: I@(np.array([x,z])-T[2])
a=np.array([px(x0,z0),px(x1,z0),px(x0,z1),px(x1,z1)]); lo=a.min(0).astype(int); hi=a.max(0).astype(int)
c=im.crop((*lo,*hi)); c=c.resize((int(c.width*k),int(c.height*k)),Image.LANCZOS); d=ImageDraw.Draw(c); f=ImageFont.truetype('arial.ttf',15)
q=lambda x,z: tuple((px(x,z)-lo)*k)
for x in range(int(np.ceil(x0)),int(x1)+1):
    if x%5==0: d.line([q(x,z0),q(x,z1)],fill=(255,90,90),width=1); d.text((q(x,z0)[0]+2,2),str(x),fill=(220,0,0),font=f)
for z in range(int(np.ceil(z0)),int(z1)+1):
    if z%5==0: d.line([q(x0,z),q(x1,z)],fill=(90,140,255),width=1); d.text((2,q(x0,z)[1]+1),str(z),fill=(0,0,220),font=f)
c.save(S+out); print(c.size)
