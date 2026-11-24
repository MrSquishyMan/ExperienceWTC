# fit S, cx, cz of a sheet so that the core walls of a reference floor's data land on the sheet's dark lines (FFT correlation per S)
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy.signal import fftconvolve
from scipy import ndimage as nd
from sheet import SHEETS
Image.MAX_IMAGE_PIXELS=None
k=sys.argv[1];ref=sys.argv[2];Ss=[float(v) for v in sys.argv[3].split(',')]
D=json.load(open('/home/claude/v2/data/%s.json'%ref))
im=Image.open(SHEETS[k]).convert('L');q=4
a=(np.array(im.resize((im.size[0]//q,im.size[1]//q)))<160).astype(float);a=nd.binary_dilation(a,iterations=1).astype(float)
best=None
for S in Ss:
    s=S/q;W=int(150*s);H=int(100*s);T=Image.new('L',(W,H),0);d=ImageDraw.Draw(T)
    X=lambda x:(x+75)*s;Z=lambda z:(z+50)*s
    for w in D['walls']:
        (ax,az),(bx,bz)=w['a'],w['b']
        if max(abs(ax),abs(bx))>70 or max(abs(az),abs(bz))>45:continue
        d.line([(X(ax),Z(az)),(X(bx),Z(bz))],fill=255,width=max(1,int(w['t']*s)))
    t=np.array(T).astype(float)/255;t-=t.mean()
    c=fftconvolve(a-a.mean(),t[::-1,::-1],mode='valid');iy,ix=np.unravel_index(np.argmax(c),c.shape);v=c.max()/np.sqrt((t*t).sum())
    cx=(ix+75*s)*q;cz=(iy+50*s)*q
    print('S %.2f score %.1f cx %.0f cz %.0f'%(S,v,cx,cz))
    if best is None or v>best[0]:best=(v,S,cx,cz)
print('best',best)
