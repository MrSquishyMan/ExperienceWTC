# reading sheet for the ceilings: each ceiling area tinted, grid tees, troffers, breaks
import json,sys,random
sys.path.insert(0,'/home/claude/v2/tools')
from f82_zoom import crop
from f82_sheet import overlay
D=json.load(open('/home/claude/v2/data/f82.json'))
def ov(d,X,Z):
    random.seed(3)
    for c in D['ceilings']:
        col=(200,200,200) if c['kind']=='drywall' else tuple(random.randint(150,240) for _ in range(3))
        for r in c['rects']:d.rectangle([X(r[0]),Z(r[1]),X(r[2]),Z(r[3])],fill=col)
    for c in D['ceilings']:
        for t in c.get('tees',[]):
            if t[0]=='z':d.line([X(t[1]),Z(t[2]),X(t[1]),Z(t[3])],fill=(120,120,120),width=1)
            else:d.line([X(t[2]),Z(t[1]),X(t[3]),Z(t[1])],fill=(150,150,150),width=1)
        for x,z,o in c.get('lights',[]):
            hx,hz={'x':(2,1),'z':(1,2),'s':(1,1)}[o];d.rectangle([X(x-hx),Z(z-hz),X(x+hx),Z(z+hz)],fill=(255,240,120),outline=(160,120,0))
    for o,k,a,b in D['breaks']:
        d.line([X(a),Z(k),X(b),Z(k)] if o=='H' else [X(k),Z(a),X(k),Z(b)],fill=(255,0,0),width=3)
    overlay(d,X,Z)
x0,x1,z0,z1,out,sc=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5],float(sys.argv[6])
crop('b',x0,x1,z0,z1,sc,ov=ov,fade=.8).save(out)
