"""Floors 7, 8 (FLOORS=9: 9): one picture of every KIND of joint (joint_tiles.py draws every joint).  (v2.12.2)
usage: SHEETS=<folder with jd7.json, jd8.json from region_dump.ts> python tools/plans/joint_kinds.py  -> k00.png ..; with "list": only how many"""
import json,re,sys,os,numpy as np,cv2,collections
sys.path.insert(0,'tools/plans'); import view as V
from concurrent.futures import ThreadPoolExecutor
S=os.environ['SHEETS'].rstrip('/')+'/'; EL={n:{7:390,8:402,9:414}[n] for n in map(int,os.environ.get('FLOORS','7,8').split(','))};          # (FLOORS=9: v2.13.2)
W,H=300,250; ROWS=int(os.environ.get('ROWS',7))
F={}
for n in EL:
    it=[q for q in json.load(open(S+f'jd{n}.json')) if q['polys']]
    bb=np.array([[f(np.array([p[k] for P in q['polys'] for p in P])) for k in (0,1,2)] for q in it for f in (np.min,np.max)]).reshape(-1,2,3)
    F[n]=(it,bb)
cs=[]                                                     # clusters: [sum, count, {floor: Counter(tags)}]
grid=collections.defaultdict(list); R=(1.5,1.7)
for n in EL:
    it,bb=F[n]; y=EL[n]-302
    for q,b in zip(it,bb):
        t=q['tag']
        if not t.startswith('str:f%d:'%n) or not re.search(r':conn:|:bplate',t): continue
        if (b[1]-b[0]).max()>4: continue
        c=(b[0]+b[1])/2-np.array([0,y,0]); best=None
        g=tuple(int(v//2) for v in c)
        for i in range(-1,2):
            for j in range(-1,2):
                for k in range(-1,2):
                    for K in grid.get((g[0]+i,g[1]+j,g[2]+k),()):
                        d=np.hypot(*(c-K['c'])[[0,2]])
                        if d<R[0] and abs(c[1]-K['c'][1])<R[1] and (best is None or d<best[0]): best=(d,K)
        if best: K=best[1]
        else: K=dict(c=c,pts=[],f=collections.defaultdict(collections.Counter)); grid[g].append(K); cs.append(K)
        K['pts'].append(c); K['f'][n][t]+=1
cs=[K for K in cs if len(K['pts'])>1]
for K in cs: P=np.array(K['pts']); K['m']=(P.min(0)+P.max(0))/2
cs.sort(key=lambda K:(round(K['m'][2]/8),K['m'][0]))
print(len(cs),'places',sum(len(K['f']) for K in cs),'joints')
def names(K,n):
    s=collections.Counter()
    for t,c in K['f'][n].items():
        m=re.findall(r'\b(\d{1,4}[A-Za-z]?\d*)[ab]?:?(?=:|$)',t.replace('str:f%d:'%n,'')); s[(m[0] if m else t.split(':')[-1])]+=c
    return ' '.join(k for k,_ in s.most_common(4))
MB={n:json.load(open(f'data/tower_a/f{n}_framing.json',encoding='utf-8')) for n in EL}; SC={n:{} for n in EL}
for n in EL:
    for m in MB[n]['members']:
        for e,s in (('a','left'),('b','right')): SC[n].setdefault(f"{m['no']}{e}",(m.get('sched') or {}).get(s))
def lab_src(K,n):
    for t in K['f'][n]:
        m=re.findall(r'conn:([^:]+)',t)
        if m and re.fullmatch(r'(\d+|None|x)[ab]',m[0]): yield str(SC[n].get(m[0]))
def key(K,n):
    it,bb=F[n]; c=K['m']+np.array([0,EL[n]-302,0]); r=1.35; i=np.where((bb[:,0]<c+r).all(1)&(bb[:,1]>c-r).all(1))[0]
    i=[k for k in i if 'fillet' not in it[k]['tag'] and not it[k]['tag'].startswith('col')]
    return np.array([[9*(':conn' in it[k]['tag'])+5*('bolt' in it[k]['tag']),*(np.maximum(bb[k][0],c-r)-c),*(np.minimum(bb[k][1],c+r)-c)] for k in i]).reshape(-1,7)
def eq(a,b):
    if len(a)!=len(b): return False
    return not len(a) or bool((np.abs(a[:,None]-b[None]).max(2).min(1)<.012).all() and (np.abs(a[:,None]-b[None]).max(2).min(0)<.012).all())
def one(a):
    K,n=a; it,bb=F[n]; y=EL[n]-302; c=K['m']+np.array([0,y,0]); r=2.4
    ok=np.where((bb[:,0]<c+r).all(1)&(bb[:,1]>c-r).all(1))[0]; sub=[it[i] for i in ok]
    if n not in K['f'] : lab='-'
    else: lab=names(K,n)
    # cut long members to the box: keep whole, the eye sits near enough
    col=[(bb[i][0]+bb[i][1])/2 for i in ok if it[i]['tag'].startswith('col:') and (np.abs(((bb[i][0]+bb[i][1])/2-c)[[0,2]])<2.6).all()]
    if col: d=c-np.mean(col,0); a0=np.arctan2(d[2],d[0])
    else: a0=None
    T=V.tris(sub,paint=lambda t:(60,60,60) if 'bolt' in t else (240,160,60) if ':conn:' in t else (110,150,200) if t.startswith('col') else (205,200,190)); o=[]
    for s,e in ((1,1),(-1,-1)):
        az=(a0+s*0.85) if a0 is not None else (0.7 if s>0 else 0.7+np.pi)
        D=4.6; eye=(c[0]+D*np.cos(az)*.8,c[1]+302+e*D*.6,c[2]+D*np.sin(az)*.8); o.append(V.shot(T,eye,(c[0],c[1]+302,c[2]),None,48,(W,H),None,0.6))
    return np.hstack(o),lab
def tag(im,lab,i,K,ns):
    im=im.copy(); lab='F'+'='.join(map(str,ns))+' '+lab; cv2.putText(im,f'#{i} ({K["m"][0]:.1f},{K["m"][1]:.1f},{K["m"][2]:.1f})',(4,H-6),0,.42,(255,255,255),3); cv2.putText(im,f'#{i} ({K["m"][0]:.1f},{K["m"][1]:.1f},{K["m"][2]:.1f})',(4,H-6),0,.42,(0,0,200),1); im[-1]=0; im[:,-1]=0
    cv2.putText(im,lab[:60],(4,14),0,.42,(255,255,255),3); cv2.putText(im,lab[:60],(4,14),0,.42,(0,0,0),1); return im

if __name__=='__main__':
    seen={}; G=[]
    for i,K in enumerate(cs):
        for n in K['f']:
            s=set()
            for t in K['f'][n]:
                m=re.findall(r'conn:([^:]+)',t)
                if m:
                    c=m[0]
                    if re.fullmatch(r'(\d+|None|x)[ab]',c): c='~'
                    s.add(c)
            k=(n,tuple(sorted(s)))
            if '~' in s:
                srcs=tuple(sorted({q for q in lab_src(K,n)})); k+=(srcs,)
            if k in seen: seen[k]+=1; continue
            seen[k]=1; G.append((i,K,[n],k))
    print(len(G),'kinds'); json.dump([[g[0],[float(v) for v in g[1]['m']],str(g[3]),seen[g[3]]] for g in G],open(S+'kinds.json','w'))
    if len(sys.argv)>1: sys.exit()
    with ThreadPoolExecutor(10) as ex: I=list(ex.map(one,[(g[1],g[2][0]) for g in G]))
    T=[tag(im,lab,g[0],g[1],g[2]) for (im,lab),g in zip(I,G)]
    for p in range(0,len(T),18):
        q=T[p:p+18]; q+=[np.full_like(q[0],255)]*(18-len(q)); cv2.imwrite(S+f'k{p//18:02d}.png',np.vstack([np.hstack(q[r*3:r*3+3]) for r in range(6)]))
