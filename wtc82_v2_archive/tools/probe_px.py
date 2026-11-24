# profile of dark pixels across a wall on the base sheet: probe_px.py V x0 x1 z  (vertical wall: scan x at depth z)  /  H z0 z1 x
import sys,json,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
m=json.load(open('/home/claude/qa/f82/map.json'));S=m['Sx'];CX=m['cx'];CZ=m['cz']
a=np.load('/home/claude/v2/tools/base_blk.npy')
o=sys.argv[1];lo,hi,c=map(float,sys.argv[2:5])
span=float(sys.argv[5]) if len(sys.argv)>5 else 1.0
if o=='V':  # find dark columns between x lo..hi, averaged over z c-span..c+span
    r0=int((c-span)*S+CZ);r1=int((c+span)*S+CZ);c0=int(lo*S+CX);c1=int(hi*S+CX)
    prof=a[r0:r1,c0:c1].mean(0);xs=[(c0+i-CX)/S for i in range(c1-c0)]
else:
    c0=int((c-span)*S+CX);c1=int((c+span)*S+CX);r0=int(lo*S+CZ);r1=int(hi*S+CZ)
    prof=a[r0:r1,c0:c1].mean(1);xs=[(r0+i-CZ)/S for i in range(r1-r0)]
runs=[];cur=None
for x,p in zip(xs,prof):
    if p>.5:
        if cur is None:cur=[x,x]
        else:cur[1]=x
    elif cur:runs.append(cur);cur=None
if cur:runs.append(cur)
print(' '.join('[%.2f..%.2f]'%(r[0],r[1]) for r in runs))
