# tenant partitions of one floor off its fire alarm sheet -> tools/fNN_tenant.py (walls with their doors, room labels)
#   usage: gen.py SHEET FLOOR [--img out.png]
import sys,json,math,numpy as np
from PIL import Image
from walls import extract,CORE,WH
from ocr import labels
from sheet import REG,img
k,F=sys.argv[1],int(sys.argv[2]);S,cx,cz=REG[k];A=np.array(img(k))<150
IN=WH-1.37                                                    # the convector face line: tenant walls end at the perimeter
ENDS=F<83                                                     # the end stairs' enclosures (stairs A / C on 77-82)
def incore(x,z,m=0):return CORE[0]-m<x<CORE[2]+m and CORE[1]-m<z<CORE[3]+m or (ENDS and abs(x)>67-m and abs(x)<85.5+m and -44-m<z<-23+m)
segs=extract(k);L=labels(k)
boxes=[l['box'] for l in L]
def intext(s):
    for b in boxes:
        if s['o']=='H' and b[1]-.2<s['k']<b[3]+.2 and s['a']>b[0]-.6 and s['b']<b[2]+.6:return True
        if s['o']=='V' and b[0]-.2<s['k']<b[2]+.2 and s['a']>b[1]-.6 and s['b']<b[3]+.6:return True
    return False
segs=[s for s in segs if not intext(s)]
# clip to the tenant zone: drop the parts inside the core box / beyond the convector line
def clip(s):
    out=[];n=max(2,int((s['b']-s['a'])/.25));run=None
    for i in range(n+1):
        u=s['a']+(s['b']-s['a'])*i/n;x,z=(u,s['k']) if s['o']=='H' else (s['k'],u)
        ok=not incore(x,z,.3) and max(abs(x),abs(z))<IN+.6 and abs(x)+abs(z)<WH+29*40/12+1-1.37-.3
        if ok:run=[run[0] if run else u,u]
        elif run:out.append(run);run=None
    if run:out.append(run)
    return [dict(s,a=a,b=b) for a,b in out if b-a>1.2]
segs=[c for s in segs for c in clip(s)]
# merge collinear pieces (same line within .25, overlap or gap < .5)
def merge(segs):
    out=[]
    for o in 'HV':
        ss=sorted([s for s in segs if s['o']==o],key=lambda s:(round(s['k']*2)/2,s['a']))
        used=[False]*len(ss)
        for i,s in enumerate(ss):
            if used[i]:continue
            cur=dict(s);used[i]=True;ch=True
            while ch:
                ch=False
                for j,t in enumerate(ss):
                    if used[j] or abs(t['k']-cur['k'])>.25:continue
                    if t['a']<=cur['b']+.5 and t['b']>=cur['a']-.5:
                        w=(cur['b']-cur['a']),(t['b']-t['a']);cur['k']=(cur['k']*w[0]+t['k']*w[1])/(w[0]+w[1]);cur['a']=min(cur['a'],t['a']);cur['b']=max(cur['b'],t['b']);used[j]=True;ch=True
            out.append(cur)
    return out
segs=merge(segs)
# doors: a gap of a door's width between two pieces on one line, an arc on one side of it
def dark(x0,z0,x1,z1):
    p0,p1=int(cx+min(x0,x1)*S),int(cx+max(x0,x1)*S);q0,q1=int(cz+min(z0,z1)*S),int(cz+max(z0,z1)*S)
    if p1<=p0 or q1<=q0:return 0
    return A[q0:q1,p0:p1].mean()
def door_at(o,kk,a,b):
    g=b-a;r=g*.85
    P=lambda u,n:(u,kk+n) if o=='H' else (kk+n,u)
    side={}
    for sd in (1,-1):
        (x0,z0),(x1,z1)=P(a+.15,sd*.3),P(b-.15,sd*r);side[sd]=dark(x0,z0,x1,z1)
    sd=1 if side[1]>side[-1] else -1
    if side[sd]<.012:return None
    # hinge: the leaf line runs straight out from one end
    lf={}
    for e,u in (('a',a+.12),('b',b-.12)):
        (x0,z0),(x1,z1)=P(u-.1,sd*.35),P(u+.1,sd*r*.95);lf[e]=dark(x0,z0,x1,z1)
    return sd,('a' if lf['a']>lf['b'] else 'b'),lf
from doors import find as find_doors
DR=[d for d in find_doors(k) if max(abs(d['k']),abs(d['hinge']))<IN-.3 and not incore(*((d['hinge'],d['k']) if d['o']=='H' else (d['k'],d['hinge'])),1.0)]
# each swing onto its wall: the nearest parallel wall line within 3.2' carrying a piece near it; the hinge where the leaf's line is
def leaf_at(o,kk,u,sw):
    P=lambda uu,n:(uu,kk+n) if o=='H' else (kk+n,uu);(x0,z0),(x1,z1)=P(u-.06,sw*.4),P(u+.06,sw*2.4);return dark(x0,z0,x1,z1)
for d in DR:
    cand=[s_ for s_ in segs if s_['o']==d['o'] and abs(s_['k']-d['k'])<3.2 and s_['a']-4<d['hinge']<s_['b']+4]
    if not cand:d['bad']=True;continue
    w=min(cand,key=lambda s_:abs(s_['k']-d['k']));d['k']=w['k'];dr=1 if d['end']>d['hinge'] else -1
    best=max(np.arange(d['hinge']-1.4,d['hinge']+1.4,.04),key=lambda u:leaf_at(d['o'],d['k'],u,d['swing']))
    d['hinge']=best;d['end']=best+dr*3.1
DR=[d for d in DR if not d.get('bad')]
# pairs: two leaves on one line, hinges at the outer ends, tips meeting
pairs=[];used=set()
for i,a in enumerate(DR):
    for j,b in enumerate(DR):
        if j<=i or a['o']!=b['o'] or abs(a['k']-b['k'])>.4 or i in used or j in used:continue
        if abs(a['end']-b['end'])<.6 and a['swing']==b['swing']:pairs.append((a,b));used|={i,j}
# hand corrections after review: swings read off the wrong line / off a symbol's leader (no door there)
NODOOR={77:[(-4.67,58.3),(31.2,-54.5)]}.get(F,[])
DR=[d for d in DR if not any(math.hypot(*((d['hinge']-p[0],d['k']-p[1]) if d['o']=='H' else (d['k']-p[0],d['hinge']-p[1])))<2.2 for p in NODOOR)]
OPS=[]
for a,b in pairs:OPS.append(dict(o=a['o'],k=(a['k']+b['k'])/2,s=min(a['hinge'],b['hinge']),e=max(a['hinge'],b['hinge']),ty='pair',swing=a['swing'],hinge=None))
for i,d in enumerate(DR):
    if i in used:continue
    OPS.append(dict(o=d['o'],k=d['k'],s=min(d['hinge'],d['end']),e=max(d['hinge'],d['end']),ty='door',swing=d['swing'],hinge='a' if d['hinge']<d['end'] else 'b'))
# walls: per line, the pieces and the openings on it united where they touch (within 1.2'); each opening widened to its frame
lines=[]
for s_ in segs+[dict(o=p['o'],k=p['k'],a=p['s'],b=p['e'],t=.42,op=p) for p in OPS]:
    for ln in lines:
        if ln['o']==s_['o'] and abs(ln['k']-s_['k'])<.35:ln['m'].append(s_);break
    else:lines.append(dict(o=s_['o'],k=s_['k'],m=[s_]))
walls=[]
for ln in lines:
    ms=sorted(ln['m'],key=lambda q:q['a']);kk=None
    wp=[q for q in ms if 'op' not in q];kk=(sum(q['k']*(q['b']-q['a']) for q in wp)/sum(q['b']-q['a'] for q in wp)) if wp else ms[0]['k']
    cur=None
    for q in ms:
        if cur and q['a']<=cur['b']+1.2:cur['b']=max(cur['b'],q['b'])
        else:
            if cur:walls.append(cur)
            cur=dict(o=ln['o'],k=kk,a=q['a'],b=q['b'],ops=[])
        if 'op' in q:cur['ops'].append(q['op'])
    walls.append(cur)
walls=[w for w in walls if (w['b']-w['a']>1.0 or w['ops']) and abs(w['k'])<IN-1.2]
# not inside the escalator halls (77: the west pair lands here) and not doubling a core wall (a line within 2' of a parallel core wall over it)
KEEP_OUT={77:[(-86,-4,-62,34)],83:[]}.get(F,[])
def bbx(w):return (w['a'],w['k'],w['b'],w['k']) if w['o']=='H' else (w['k'],w['a'],w['k'],w['b'])
walls=[w for w in walls if not any(b[0]<bbx(w)[2] and bbx(w)[0]<b[2] and b[1]<bbx(w)[3] and bbx(w)[1]<b[3] for b in KEEP_OUT)]
# ends: onto a perpendicular wall within .9' (its line), onto the perimeter within 2.5' (the WH line); core walls from the floor's plan
import importlib,os;sys.path.insert(0,'/home/claude/v2/tools');os.environ['NO_TENANT']='1'
PL=importlib.import_module('f%d_plan'%F)
corew=[dict(o=w['o'],k=w['k'],a=w['a'],b=w['b']) for w in PL.WALLS]
def snap(w):
    for e in ('a','b'):
        u=w[e];best=None
        for p in walls+corew:
            if p['o']==w['o'] or p is w:continue
            if p['a']-.6<=w['k']<=p['b']+.6 and abs(p['k']-u)<.9 and (best is None or abs(p['k']-u)<abs(best-u)):best=p['k']
        if best is not None:w[e]=best
        elif abs(u)>IN-2.5:w[e]=math.copysign(WH,u)
for w in walls:snap(w)
walls=[w for w in walls if not any(p['o']==w['o'] and abs(p['k']-w['k'])<2.0 and min(p['b'],w['b'])-max(p['a'],w['a'])>.5*(w['b']-w['a']) for p in PL.WALLS)]
# nothing in front of a core door (4' each side, over its width): the sheet's core differs from the one carried from 81
ZONES=[]
for p in PL.WALLS:
    for op in p['ops']:
        if op[0] in ('door','pair'):
            if p['o']=='H':ZONES.append((op[1],p['k']-4.2,op[2],p['k']+4.2))
            else:ZONES.append((p['k']-4.2,op[1],p['k']+4.2,op[2]))
def bb2(w):return (w['a'],w['k']-.2,w['b'],w['k']+.2) if w['o']=='H' else (w['k']-.2,w['a'],w['k']+.2,w['b'])
walls=[w for w in walls if not any(z[0]<bb2(w)[2] and bb2(w)[0]<z[2] and z[1]<bb2(w)[3] and bb2(w)[1]<z[3] for z in ZONES)]
# a tenant wall may not land in a core wall's opening: pull its end back clear of it
for w in walls:
    for p in PL.WALLS:
        if p['o']==w['o']:continue
        for e in ('a','b'):
            if abs(p['k']-w[e])>.05:continue
            for op in p['ops']:
                if op[1]-.3<w['k']<op[2]+.3:w[e]+=(.6 if e=='a' else -.6)*(1 if w[e]==p['k'] else 0);w['drop']=True
walls=[w for w in walls if not w.get('drop')]
# the plan file: H / V walls, D(s, e, hinge, swing) / P(s, e, swing) in compass letters; the room labels for the furniture
f=lambda v:'%.2f'%v
L_=[]
for w in sorted(walls,key=lambda w:(w['o'],w['k'],w['a'])):
    if w['b']-w['a']<.3:continue
    ops=[];used_=[]
    for o in sorted(w['ops'],key=lambda o:o['s']):
        wd=o['e']-o['s']
        if w['b']-w['a']<wd+.5:continue                                                     # (no wall round it: no door)
        s0=min(max(o['s'],w['a']+.25),w['b']-.25-wd);e0=s0+wd
        cross=[p['k'] for p in walls+corew if p['o']!=w['o'] and p['a']-.3<=w['k']<=p['b']+.3 and w['a']+.1<p['k']<w['b']-.1]   # walls meeting / crossing this one
        for c in cross:
            if s0-.35<c<e0+.35:
                if c<(s0+e0)/2:s0=c+.35;e0=s0+wd
                else:e0=c-.35;s0=e0-wd
        if any(s0-.3<c<e0+.3 for c in cross) or s0<w['a']+.2 or e0>w['b']-.2 or any(not(e0<=q[0] or s0>=q[1]) for q in used_):continue
        used_.append((s0,e0))
        if any(incore(*((u,w['k']) if w['o']=='H' else (w['k'],u)),.8) for u in (s0,e0)):continue
        sw=('S' if o['swing']>0 else 'N') if w['o']=='H' else ('E' if o['swing']>0 else 'W')
        if o['ty']=='pair' and not 4.6<=wd<=7.2:continue
        if o['ty']=='pair':ops.append("P(%s, %s, '%s')"%(f(s0),f(e0),sw))
        else:hg=('W' if o['hinge']=='a' else 'E') if w['o']=='H' else ('N' if o['hinge']=='a' else 'S');ops.append("D(%s, %s, '%s', '%s')"%(f(s0),f(e0),hg,sw))
    L_.append("%s(%s, %s, %s%s, t=.4)"%(w['o'],f(w['k']),f(w['a']),f(w['b']),''.join(', '+o for o in ops)))
open('/home/claude/v2/tools/f%d_tenant.py'%F,'w').write('# FLOOR %d TENANT PARTITIONS: generated by tools/s83/gen.py off sheet %s (double-line walls, door swings), registered on the core.\n'%(F,k)+
 '# Edit by hand after generation like any plan file.\nfrom f82_plan import D, P\ndef walls(H, V):\n'+''.join('    '+l+'\n' for l in L_)+
 'LABELS = '+json.dumps([[round(l['x'],1),round(l['z'],1),l['text']] for l in L if not incore(l['x'],l['z'])])+'\n')
print('wrote',len(L_),'walls')
# a lone door at a wall's end against another wall / the core: the gap between the piece's end and the perpendicular it meets
json.dump(dict(walls=walls,labels=L),open('/home/claude/v2/tools/s83/f%d_raw.json'%F,'w'))
print(len(walls),'walls',sum(len(w['ops']) for w in walls),'doors')
