# dark runs across a line on the sheet (world coords, scan rotation corrected): probe.py V x0 x1 z [span]  |  H z0 z1 x [span]
import sys,numpy as np
from reg import SHEETS
k=sys.argv[6] if len(sys.argv)>6 else 'b137'
p,S,X0,Z0,r=SHEETS[k]
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
A=np.array(Image.open(p).convert('L'))<128
P=lambda x,z:(int(round(X0+(x+r*z)*S)),int(round(Z0+(z-r*x)*S)))
o=sys.argv[1];lo,hi,c=map(float,sys.argv[2:5]);sp=float(sys.argv[5]) if len(sys.argv)>5 else .3
us=np.arange(lo,hi,1/S);vs=np.arange(c-sp,c+sp,1/S);prof=[]
for u in us:
    s=0
    for v in vs:
        px,py=P(u,v) if o=='V' else P(v,u);s+=A[py,px]
    prof.append(s/len(vs))
runs=[];cur=None
for i,q in enumerate(prof):
    if q>.5:
        if cur is None:cur=[i,i]
        else:cur[1]=i
    elif cur:runs.append(cur);cur=None
if cur:runs.append(cur)
print(' '.join('[%.2f..%.2f]'%(us[a],us[b]) for a,b in runs if b-a>=2))
