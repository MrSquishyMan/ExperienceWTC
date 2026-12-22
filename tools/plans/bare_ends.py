"""Member ends with no plate, angle or seat within 4" of them (v2.11.2): python tools/plans/bare_ends.py [3 4 5 6].  What it lists should be ends drawn as welded straight on (814A)."""
import json, sys
for f in (sys.argv[1:] or "3456"):
    J=json.load(open(f'data/tower_a/f{f}_framing.json',encoding='utf-8')); n=0
    bx=[(p['lo'][0],p['hi'][0],p['lo'][1],p['hi'][1],p['lo'][2],p['hi'][2]) for p in J['conn_parts']]
    for p in J['skew']['plates']:
        xs=[p['o'][0]+p['u'][0]*q[0] for q in p['pts']]; zs=[p['o'][1]+p['u'][1]*q[0] for q in p['pts']]; ys=[q[1] for q in p['pts']]; bx.append((min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)))
    for p in J['skew']['flats']:
        if ':flange' in p.get('tag',''): continue
        xs=[q[0] for q in p['pts']]; zs=[q[1] for q in p['pts']]; ys=[v for k,v in p.items() if k in('y0','y1','lo','hi','e0','e1','bot','top')]; bx.append((min(xs),max(xs),min(ys),max(ys),min(zs),max(zs)))
    for m in J['members']:
        for k in 'ab':
            x,z=m[k]; T=m['top']; q=m['ends'][k]
            c=sum(1 for b in bx if b[0]-.35<x<b[1]+.35 and b[4]-.35<z<b[5]+.35 and b[3]>T-1.8 and b[2]<T+.3)
            if c==0: n+=1; print('F'+f,m['no'],m['shape'],k,m[k],q.get('to'),q.get('id') or q.get('what'),(m.get('sched') or {}).get('left' if k=='a' else 'right'))
    print('F'+f,'bare ends',n,'of',2*len(J['members']))
