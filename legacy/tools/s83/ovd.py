import sys,json
from PIL import ImageDraw
from sheet import crop,REG
k,js,dj=sys.argv[1],sys.argv[2],sys.argv[3];x0,x1,z0,z1=map(float,sys.argv[4:8]);out=sys.argv[8];sc=float(sys.argv[9])
im=crop(k,x0,x1,z0,z1,sc);d=ImageDraw.Draw(im);S=REG[k][0];X=lambda x:(x-x0)*S*sc;Z=lambda z:(z-z0)*S*sc
for s in (json.load(open(js)) if js!='-' else []):
    if s['o']=='H':d.line([(X(s['a']),Z(s['k'])),(X(s['b']),Z(s['k']))],fill=(0,190,0),width=3)
    else:d.line([(X(s['k']),Z(s['a'])),(X(s['k']),Z(s['b']))],fill=(0,190,0),width=3)
for o in json.load(open(dj)):
    a,b=sorted([o['hinge'],o['end']])
    if o['o']=='H':d.line([(X(a),Z(o['k'])),(X(b),Z(o['k']))],fill=(255,0,255),width=5);d.ellipse([X(o['hinge'])-4,Z(o['k'])-4,X(o['hinge'])+4,Z(o['k'])+4],fill=(255,0,0))
    else:d.line([(X(o['k']),Z(a)),(X(o['k']),Z(b))],fill=(255,0,255),width=5);d.ellipse([X(o['k'])-4,Z(o['hinge'])-4,X(o['k'])+4,Z(o['hinge'])+4],fill=(255,0,0))
im.save(out)
