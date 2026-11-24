import sys
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
f=open(sys.argv[1],encoding='cp1252',errors='replace').read().replace('\r','').split('\n')
P=[(f[i].strip(),f[i+1].strip()) for i in range(0,len(f)-1,2)]
segs=[];cur=None;pts=[];closed=0;inE=False;x=None
def flush():
    global pts
    if cur=='LWPOLYLINE' and len(pts)>1:
        q=pts+([pts[0]] if closed&1 else [])
        segs.append(q)
    pts=[]
for c,v in P:
    if c=='2' and v=='ENTITIES': inE=True;continue
    if not inE: continue
    if c=='0':
        flush();cur=v;closed=0
        if v=='ENDSEC':break
    elif cur=='LWPOLYLINE':
        if c=='70':closed=int(v)
        elif c=='10':x=float(v)
        elif c=='20':pts.append((x,float(v)))
fig=plt.figure(figsize=(18,13.7),dpi=110);ax=fig.add_axes([0,0,1,1])
ax.add_collection(LineCollection(segs,linewidths=.3,colors='k'));ax.set_aspect('equal');ax.autoscale();ax.axis('off')
fig.savefig(sys.argv[2]);print(len(segs))
