"""every joint of Floors 3-6: rows = one place, columns = floor x (above, below). usage: js.py make | (sheets j000.png ..)
(v2.11.5) SHEETS=<folder> holds the floors' faces, jd3.json ... jd6.json, and takes the pictures; a floor's faces, y = El - 302, by region_dump.ts bundled with esbuild:
  ONLY=F2,F3 BOX='[-75,38,-50,75,44,50]' RX='^(str|col)' OUT=<folder>/jd3.json node region_dump.mjs   (EL below: the floors looked at)"""
import json,re,sys,os,numpy as np,cv2,collections
sys.path.insert(0,'tools/plans'); import view as V
from concurrent.futures import ThreadPoolExecutor
S=os.environ['SHEETS'].rstrip('/')+'/'; EL={3:344,4:355.5,5:367,6:378.5}; W,H=300,250; ROWS=int(os.environ.get('ROWS',7))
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
        if not t.startswith('str:') or not re.search(r':conn:|:bplate',t): continue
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
    G=[]; same=0
    for i,K in enumerate(cs):
        gr=[]
        for n in K['f']:
            q=key(K,n)
            for g in gr:
                if eq(g[1],q): g[0].append(n); same+=1; break
            else: gr.append(([n],q))
        miss=[n for n in EL if n not in K['f']]
        for ns,_ in gr: G.append((i,K,ns,miss))
    print(len(G),'pictures,',same,'the same as another floor')
    if len(sys.argv)>1: sys.exit()
    with ThreadPoolExecutor(int(os.environ.get('J',10))) as ex: I=list(ex.map(one,[(g[1],g[2][0]) for g in G]))
    T=[tag(im,lab+(' (not F'+','.join(map(str,g[3]))+')' if g[3] else ''),g[0],g[1],g[2]) for (im,lab),g in zip(I,G)]
    P=4*ROWS
    for f in os.listdir(S+'js'): os.remove(S+'js/'+f)
    for k in range(0,len(T),P):
        t=T[k:k+P]; t+= [np.full_like(T[0],255)]*(-len(t)%4); cv2.imwrite(S+f'js/j{k//P:03d}.png',np.vstack([np.hstack(t[r:r+4]) for r in range(0,len(t),4)]))
    print(-(-len(T)//P),'sheets')
