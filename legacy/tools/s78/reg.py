# sheet <-> world for the 78 core plan A-B-137 (1/4"=1'-0", 300 dpi scan): px = X0 + x*S, py = Z0 + z*S
# usage: python3 reg.py x0 x1 z0 z1 out.png [scale] [sheet]
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
SHEETS={'b137':('/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/7443695c-A-B-137_revision-15_2.tif',76.52,7220,5278,.0058),
 'b139':('/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/a9abe426-A-B-139_revision-15_2.tif',76.52,7671,5434,0),
 'b135':('/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/4a586b8b-A-B-135_revision-15_2.tif',76.52,7291,5318,0),
 'b145':('/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/80e8949d-1794203713340_A-B-145_revision-11_2.tif',76.52,7009,5040,0)}
# rot r: the scan is turned by r rad: sheet x = x + r*z, sheet z = z - r*x (applied to the crop by rotating it)
def load(k):
    p,S,X0,Z0,rot=SHEETS[k];return Image.open(p).convert('L'),S,X0,Z0
if __name__=='__main__':
    x0,x1,z0,z1=map(float,sys.argv[1:5]);out=sys.argv[5];sc=float(sys.argv[6]) if len(sys.argv)>6 else .25;k=sys.argv[7] if len(sys.argv)>7 else 'b137'
    im,S,X0,Z0=load(k);r=SHEETS[k][4];xm,zm=(x0+x1)/2,(z0+z1)/2;pad=3
    big=im.crop((int(X0+(x0-pad+r*zm)*S),int(Z0+(z0-pad-r*xm)*S),int(X0+(x1+pad+r*zm)*S),int(Z0+(z1+pad-r*xm)*S))).rotate(-r*180/3.14159265,resample=Image.BICUBIC,fillcolor=255)
    c=big.crop((int(pad*S),int(pad*S),int((x1-x0+pad)*S),int((z1-z0+pad)*S))).convert('RGB');c=c.resize((int(c.size[0]*sc),int(c.size[1]*sc)),Image.LANCZOS)
    d=ImageDraw.Draw(c);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
    X=lambda x:(x-x0)*S*sc;Z=lambda z:(z-z0)*S*sc
    for g in range(int(x0//5)*5,int(x1)+1,5):
        if g>=x0:d.line([(X(g),0),(X(g),c.size[1])],fill=(255,140,140) if g%10 else (230,60,60),width=1);d.text((X(g)+2,2),str(g),fill=(200,0,0),font=f)
    for g in range(int(z0//5)*5,int(z1)+1,5):
        if g>=z0:d.line([(0,Z(g)),(c.size[0],Z(g))],fill=(140,140,255) if g%10 else (60,60,230),width=1);d.text((2,Z(g)+2),str(g),fill=(0,0,200),font=f)
    D=json.load(open('/home/claude/v2/data/f82.json'))
    for q in D['typical']['cols']:
        d.rectangle([X(q['x']-.65),Z(q['z']-.65),X(q['x']+.65),Z(q['z']+.65)],outline=(0,170,0),width=2)
    c.save(out)
