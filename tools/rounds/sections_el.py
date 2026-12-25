import os
# the sections with a line at each foot of elevation: python lev.py ; (sheet, name, x0, x1, y of El 264, y of El 242 at the crop's left and right, thumb px of 1890)
import sys
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
R=os.environ['WTC']+"/2 - Drawings/2 - Tower A/WTC 1 - Mechanical/"; S=os.environ['SITE']+'/'
A={n:Image.open(R+n+'.tif').convert('L') for n in ('M-A-4_revision-4','M-A-5_revision-5')}; F=ImageFont.truetype('arial.ttf',17)
import numpy as np
def line(a,x0,x1,y,r=11):   # the darkest row near y, in full px
    q=255-np.asarray(a.crop((int(x0),int(y-r),int(x1),int(y+r)))).astype(float); return y-r+int(q.mean(1).argmax())
Q=[('M-A-4_revision-4','s2_a',160,560,123.6,331),('M-A-4_revision-4','s2_b',560,960,123.6,331),('M-A-4_revision-4','s2_c',930,1330,123.6,331),('M-A-4_revision-4','s2_d',1330,1840,123.6,331),
 ('M-A-4_revision-4','s1_a',150,560,771,977),('M-A-4_revision-4','s1_b',560,1000,771,977),('M-A-4_revision-4','s1_c',960,1400,771,979),('M-A-4_revision-4','s1_d',1380,1790,771,979),
 ('M-A-4_revision-4','s2k',120,510,442.5,650),('M-A-4_revision-4','s10_',600,900,442.5,650),('M-A-4_revision-4','s11_a',1040,1400,447,653),('M-A-4_revision-4','s1k',140,510,1073,1279),('M-A-4_revision-4','s5_',560,890,1073,1279)]
f=5003/1890
T5='M-A-5_revision-5'
Q+=[(T5,'t4_a',110,520,141,349),(T5,'t4_b',500,900,141,349),(T5,'t4_c',800,1200,141,349),(T5,'t7_',1210,1690,141,349),(T5,'t6_a',120,540,448,657),(T5,'t6_b',480,940,448,657),(T5,'t8_a',1010,1420,448,657),(T5,'t8_b',1380,1830,448,657),
 (T5,'t3_a',110,560,771,977),(T5,'t3_b',540,960,771,977),(T5,'t3_c',930,1380,771,977),(T5,'t3_d',1340,1790,771,977),(T5,'t3k',140,530,1055,1262),(T5,'t9_',590,1040,1055,1262)]
for sh,n,x0,x1,y264,y242 in Q:
    a=A[sh]; k=1900/((x1-x0)*f); t,b=y264*f,y242*f; t=line(a,x0*f,x1*f,t); b=line(a,x0*f,x1*f,b); t=b-22*24.95; y0,y1=t-60,b+40
    c=a.crop((int(x0*f),int(y0),int(x1*f),int(y1))); c=c.resize((1900,int(c.height*k)),Image.LANCZOS).convert('RGB'); D=ImageDraw.Draw(c); s=(b-t)/22*k
    for e in range(242,266): y=(b-y0)*k-(e-242)*s; D.line((0,y,1900,y),fill=(255,140,140) if e%2 else (255,60,60)); D.text((2,y-17),str(e),fill=(200,0,0),font=F); D.text((960,y-17),str(e),fill=(200,0,0),font=F)
    c.save(S+n+'.png'); print(n,c.size,t,b,round((b-t)/22,2))
