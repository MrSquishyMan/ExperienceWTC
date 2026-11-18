# a built floor's walls (data/fNN.json: trimmed, with openings) over its sheet
import sys,json,math
from PIL import ImageDraw
from sheet import crop,REG
k,F=sys.argv[1],sys.argv[2];x0,x1,z0,z1=map(float,sys.argv[3:7]);out=sys.argv[7];sc=float(sys.argv[8])
D=json.load(open('/home/claude/v2/data/f%s.json'%F));im=crop(k,x0,x1,z0,z1,sc);d=ImageDraw.Draw(im);S=REG[k][0];X=lambda x:(x-x0)*S*sc;Z=lambda z:(z-z0)*S*sc
for w in D['walls']:
    (ax,az),(bx,bz)=w['a'],w['b'];L=math.hypot(bx-ax,bz-az) or 1;ux,uz=(bx-ax)/L,(bz-az)/L
    d.line([(X(ax),Z(az)),(X(bx),Z(bz))],fill=(0,170,0),width=3)
    for o in w['ops']:
        a,b=o['c']-o['w']/2,o['c']+o['w']/2;col=(255,0,255) if o['type'] in('door','pair') else (255,160,0)
        d.line([(X(ax+ux*a),Z(az+uz*a)),(X(ax+ux*b),Z(az+uz*b))],fill=col,width=6)
        if o['type']=='door':h=a if o.get('hinge',-1)<0 else b;d.ellipse([X(ax+ux*h)-4,Z(az+uz*h)-4,X(ax+ux*h)+4,Z(az+uz*h)+4],fill=(255,0,0))
for l in D.get('tenant_labels',[]):d.text((X(l[0]),Z(l[1])),l[2][:14],fill=(0,0,255))
im.save(out)
