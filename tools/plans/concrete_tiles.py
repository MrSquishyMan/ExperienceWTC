"""ct.py tiles | view out 'n;x,y,z;dx,dy,dz;fov' ... : the concrete in tiles from above and below, one picture for floors that are the same there
(v2.11.5) SHEETS=<folder> holds the floors' faces, jc3.json ... jc6.json, and takes the pictures; a floor's faces, y = El - 302, by region_dump.ts bundled with esbuild:
  CONC=1 ONLY=F2,F3 BOX='[-75,38,-50,75,44,50]' RX='^(str:f|col|arch:f3)' SKIP='bolt|weld|stud' OUT=<folder>/jc3.json node region_dump.mjs   (EL below: the floors looked at)"""
import sys,os,json,cv2,numpy as np; sys.path.insert(0,'tools/plans'); import view as V
from concurrent.futures import ThreadPoolExecutor
S=os.environ['SHEETS'].rstrip('/')+'/'; EL={3:344,4:355.5,5:367,6:378.5}
paint=lambda t: ((178,182,180) if 'casing' in t or 'downstand' in t else (150,175,150) if ':wall' in t or 'curb' in t or 'edge' in t else (222,220,212)) if t.startswith('arch') else (110,140,190) if t.startswith('col') else (190,95,75)
F={}
def load(n):
    if n not in F:
        it=[q for q in json.load(open(S+f'jc{n}.json')) if q['polys']]
        F[n]=(it,np.array([[f(np.array([p[k] for P in q['polys'] for p in P])) for k in (0,1,2)] for q in it for f in (np.min,np.max)]).reshape(-1,2,3))
    return F[n]
def near(n,x0,z0,x1,z1):
    it,bb=load(n); k=np.flatnonzero((bb[:,0,0]<x1)&(bb[:,1,0]>x0)&(bb[:,0,2]<z1)&(bb[:,1,2]>z0)); return [it[i] for i in k],bb[k]
if sys.argv[1]=='view':
    ims=[]
    for a in sys.argv[3:]:
        n,c,e,f=a.split(';'); n=int(n); c=[float(v) for v in c.split(',')]; e=[float(v) for v in e.split(',')]; r=max(map(abs,e))*2.2+2
        its,_=near(n,c[0]-r,c[2]-r,c[0]+r,c[2]+r); T=V.tris(its,paint=paint); T0=EL[n]+c[1]; ims.append(V.shot(T,(c[0]+e[0],T0+e[1],c[2]+e[2]),(c[0],T0,c[2]),None,float(f),(760,600),f'F{n} {c} from {e}',.2))
    while len(ims)%3: ims.append(np.full_like(ims[0],255))
    cv2.imwrite(S+sys.argv[2],np.vstack([np.hstack(ims[i:i+3]) for i in range(0,len(ims),3)])); sys.exit()
X=np.arange(-70,70,14); Z=np.arange(-44,44,14.667); jobs=[]
for z in Z:
    for x in X:
        g={}
        for n in EL:
            its,bb=near(n,x,z,x+14,z+14.667); k=tuple(sorted((q['tag'].split(':')[2],)+tuple(np.round(b-[[0,EL[n]-302,0]]*1,2).ravel()) for q,b in zip(its,bb) if q['tag'].startswith('arch'))); g.setdefault(k,[]).append(n)
        for k,v in g.items():
            if k: jobs.append((x,z,v))
print(len(jobs),'tiles')
def one(j):
    x,z,v=j; n=v[0]; its,_=near(n,x-3,z-3,x+17,z+17.667); T=V.tris(its,paint=paint); cx,cz=x+7,z+7.333; I=[]
    for e in ((0.01,17,5.5),(0.01,-17,5.5)): I.append(V.shot(T,(cx+e[0],EL[n]+e[1],cz+e[2]),(cx,EL[n]-(.0 if e[1]>0 else 1.5),cz),None,50,(560,520),f'F{"=".join(map(str,v))} x {x:.0f} z {z:.0f} {"above" if e[1]>0 else "below"}',.3))
    return np.hstack(I)
with ThreadPoolExecutor(18) as ex: I=list(ex.map(one,jobs))
os.makedirs(S+'ct',exist_ok=True)
for f in os.listdir(S+'ct'): os.remove(S+'ct/'+f)
R=2*3
for i in range(0,len(I),R):
    b=I[i:i+R]
    while len(b)%2: b.append(np.full_like(I[0],255))
    cv2.imwrite(S+f'ct/c{i//R:02d}.png',np.vstack([np.hstack(b[k:k+2]) for k in range(0,len(b),2)]))
print(len(os.listdir(S+'ct')),'sheets')
