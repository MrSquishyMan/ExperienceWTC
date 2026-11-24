import sys,json
from PIL import ImageDraw
from sheet import crop
k,js=sys.argv[1],sys.argv[2];x0,x1,z0,z1=map(float,sys.argv[3:7]);out=sys.argv[7];sc=float(sys.argv[8])
segs=json.load(open(js));im=crop(k,x0,x1,z0,z1,sc);d=ImageDraw.Draw(im)
from sheet import REG
S=REG[k][0];X=lambda x:(x-x0)*S*sc;Z=lambda z:(z-z0)*S*sc
for s in segs:
    col=(0,190,0) if s.get('src')!='core' else (200,120,0)
    if s['o']=='H':d.line([(X(s['a']),Z(s['k'])),(X(s['b']),Z(s['k']))],fill=col,width=3)
    else:d.line([(X(s['k']),Z(s['a'])),(X(s['k']),Z(s['b']))],fill=col,width=3)
    for op in s.get('ops',[]):
        a,b=op[1],op[2]
        if s['o']=='H':d.line([(X(a),Z(s['k'])),(X(b),Z(s['k']))],fill=(255,0,255),width=5)
        else:d.line([(X(s['k']),Z(a)),(X(s['k']),Z(b))],fill=(255,0,255),width=5)
im.save(out)
