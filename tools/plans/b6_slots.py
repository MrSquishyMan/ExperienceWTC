"""v2.15.4: narrow gaps (under 8") between B6's wall pieces, the columns and the concrete, in plan at several heights, that open to a room: a corner whose two walls stop a wythe short, a slot beside a column's block.
The 3" strips behind the outer wall's diagonals and the posts' pockets are in the list too: read it, it is no pass or fail.   python tools/plans/b6_slots.py <b6_solids.json from b6_dump.ts>"""
import json,sys,numpy as np
from collections import deque
D=json.load(open(sys.argv[1])); W=json.load(open(__file__.replace('\\','/').rsplit('/tools/',1)[0]+'/data/tower_a/b6_walls.json')); s=W['srcs']
R=12; O=-106; N=212*R
A=[(b[:6],b[6]+' '+s[b[7]][:58]) for b in W['boxes']]
B=[(q[:6],q[6]) for q in D if q[6].startswith(('col:','brace:','strut:','str:','arch:b5:slab','arch:b5:casing','arch:b5:curb','arch:fdn'))]
def pt(p,c):
    r=False;j=len(p)-1
    for i in range(len(p)):
        if (p[i][1]>c[1])!=(p[j][1]>c[1]) and c[0]<(p[j][0]-p[i][0])*(c[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0]: r=not r
        j=i
    return r
for el in (244.5,247,250.2,251.8,253.5,256.5,259,261):
    g=np.zeros((N,N),np.uint8)
    for k,L in ((1,A),(2,B)):
        for b,_ in L:
            if b[1]<el<b[4]:
                x0,x1,z0,z1=[int(round((v-O)*R)) for v in(b[0],b[3],b[2],b[5])]
                if x1>0 and z1>0 and x0<N and z0<N: 
                    a=g[max(x0,0):x1,max(z0,0):z1]; a[a==0]=k
    for p in W['prisms']:      # vertical cut pieces: their own section at this height
        if p['axis'] in('x','z'):
            Y=[q[1] for q in p['pts']]
            if min(Y)<el<max(Y):
                X=[]; P=p['pts']
                for i in range(len(P)):
                    a,b=P[i],P[i-1]
                    if (a[1]>el)!=(b[1]>el): X.append(a[0]+(b[0]-a[0])*(el-a[1])/(b[1]-a[1]))
                X.sort()
                for i in range(0,len(X)-1,2):
                    u=[int(round((v-O)*R)) for v in(X[i],X[i+1])]; n=[int(round((v-O)*R)) for v in p['n']]
                    q=g[u[0]:u[1],n[0]:n[1]] if p['axis']=='x' else g[n[0]:n[1],u[0]:u[1]]; q[q==0]=1
    f=g>0; e=~f; narrow=np.zeros_like(e)
    for ax in(0,1):
        m=e if ax==0 else e.T; o=narrow if ax==0 else narrow.T
        d=np.diff(np.pad(m,((1,1),(0,0))).astype(np.int8),axis=0)
        cs=np.argwhere(d.T==1); ce=np.argwhere(d.T==-1)
        for (c,a),(_,b) in zip(cs,ce):
            if 1<b-a<8 and a>0 and b<N: o[a:b,c]=True
    wide=e&~narrow; seen=np.zeros_like(e); out=[]
    for i,j in np.argwhere(narrow):
        if seen[i,j]: continue
        q=deque([(i,j)]); seen[i,j]=True; C=[]; op=0
        while q:
            a,b=q.popleft(); C.append((a,b))
            for x,y in((a+1,b),(a-1,b),(a,b+1),(a,b-1)):
                if 0<=x<N and 0<=y<N:
                    if wide[x,y]: op+=1
                    elif narrow[x,y] and not seen[x,y]: seen[x,y]=True; q.append((x,y))
        if op and len(C)>=12:
            C=np.array(C)/R+O; out.append((len(C)/144,op,*C.min(0),*(C.max(0)+1/R)))
    print('## El',el,len(out))
    for o in sorted(out,reverse=True)[:14]: print('  %.2f sq ft, open %d", x %.2f..%.2f z %.2f..%.2f'%(o[0],o[1],o[2],o[4],o[3],o[5]))
