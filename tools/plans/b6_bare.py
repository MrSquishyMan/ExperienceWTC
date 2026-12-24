"""v2.15.4: where B6's walls end in the air: tops with nothing over them, feet with nothing under them.  -> by wall and height: area (sq ft) and where.
The openings' sills, the joints under B4's beams and the slabs' own faces are in the list too: read it, it is no pass or fail.   python tools/plans/b6_bare.py <b6_solids.json from b6_dump.ts>"""
import json,sys,collections,numpy as np
sys.path.insert(0,__file__.replace('\\','/').rsplit('/',1)[0]); from block_cut import Body
D=json.load(open(sys.argv[1])); W=json.load(open(__file__.replace('\\','/').rsplit('/tools/',1)[0]+'/data/tower_a/b6_walls.json')); s=W['srcs']
B=[Body(q[:3],q[3:6],q[6],False,q[8] or None,q[9] if len(q)>9 else None) for q in D if 'arch:b6w' not in q[6]]
B+=[Body(b[:3],b[3:6],'w',False) for b in W['boxes']]
for p in W['prisms']:
    if p['axis']=='d': continue
    P=np.array(p['pts']); k,u=(2,0) if p['axis']=='x' else (0,2); lo,hi=np.zeros(3),np.zeros(3); lo[u],lo[1]=P.min(0); hi[u],hi[1]=P.max(0); lo[k],hi[k]=p['n']; B.append(Body(lo,hi,'w',False))
LO=np.array([b.lo for b in B]); HI=np.array([b.hi for b in B]); G=.125
def bare(face,dy):
    out=collections.defaultdict(lambda:[0,1e9,1e9,-1e9,-1e9])
    for b in W['boxes']:
        y=b[face]; 
        if face==4 and y>262.6 or face==1 and y<242.05: continue
        nx,nz=max(1,round((b[3]-b[0])/G)),max(1,round((b[5]-b[2])/G)); dx,dz=(b[3]-b[0])/nx,(b[5]-b[2])/nz
        X,Z=np.meshgrid(b[0]+dx*(np.arange(nx)+.5),b[2]+dz*(np.arange(nz)+.5)); P=np.c_[X.ravel(),np.full(X.size,y+dy),Z.ravel()]; free=np.ones(len(P),bool)
        for i in np.where((LO[:,0]<b[3])&(HI[:,0]>b[0])&(LO[:,2]<b[5])&(HI[:,2]>b[2])&(LO[:,1]<y+dy)&(HI[:,1]>y+dy))[0]:
            c=B[i]; free&=~(((P>=c.lo)&(P<=c.hi)).all(1) if c.planes is None else (P@c.planes[0].T<=c.planes[1]).all(1))
        if free.any():
            e=out[(s[b[7]].split(':')[0]+':'+(s[b[7]].split(':')+[''])[1][:14],b[6],round(y,2))]; Q=P[free]; e[0]+=free.sum()*dx*dz; e[1]=min(e[1],Q[:,0].min()); e[2]=min(e[2],Q[:,2].min()); e[3]=max(e[3],Q[:,0].max()); e[4]=max(e[4],Q[:,2].max())
    return out
if __name__=='__main__':
    for nm,f,d in(('TOPS',4,.03),('FEET',1,-.03)):
        o=bare(f,d); print('##',nm,round(sum(v[0] for v in o.values()),1),'sq ft')
        for k,v in sorted(o.items(),key=lambda t:-t[1][0])[:46]:
            if v[0]>.08: print(f'{v[0]:6.2f} El {k[2]:7.2f} {k[1]:5} x {v[1]:.1f}..{v[3]:.1f} z {v[2]:.1f}..{v[4]:.1f}  {k[0][:90]}')
