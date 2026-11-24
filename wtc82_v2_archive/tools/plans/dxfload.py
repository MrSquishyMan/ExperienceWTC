import sys,pickle
def load(path):
    f=open(path,encoding='cp1252',errors='replace').read().replace('\r','').split('\n')
    P=[(f[i].strip(),f[i+1].strip()) for i in range(0,len(f)-1,2)]
    polys=[];circ=[];cur=None;pts=[];closed=0;inE=False;x=None;c={}
    def flush():
        nonlocal pts,c
        if cur=='LWPOLYLINE' and len(pts)>1: polys.append((pts,closed&1))
        if cur=='CIRCLE' and 'x' in c: circ.append((c['x'],c['y'],c['r']))
        pts=[];c={}
    for k,v in P:
        if k=='2' and v=='ENTITIES': inE=True;continue
        if not inE: continue
        if k=='0':
            flush();cur=v;closed=0
            if v=='ENDSEC':break
        elif cur=='LWPOLYLINE':
            if k=='70':closed=int(v)
            elif k=='10':x=float(v)
            elif k=='20':pts.append((x,float(v)))
        elif cur=='CIRCLE':
            if k=='10':c['x']=float(v)
            elif k=='20':c['y']=float(v)
            elif k=='40':c['r']=float(v)
    return polys,circ
if __name__=='__main__':
    polys,circ=load(sys.argv[1]);pickle.dump((polys,circ),open(sys.argv[2],'wb'));print(len(polys),len(circ))
