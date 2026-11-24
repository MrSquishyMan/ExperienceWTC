#!/usr/bin/env python3
# round 078: crop a registered sheet with the MODEL's grid drawn over it (x east, z south, feet), so positions are read off the sheet, not eyeballed.
#   gridcrop.py sheet.tif out.png ox oy pxft rot  x0 z0 x1 z1 [step] [width]
#   ox, oy: the sheet pixel of a known model point given as mx,mz (ox,oy,mx,mz joined by commas);  pxft: sheet pixels per foot;  rot: degrees the sheet's
#   up is turned from model north (0 = north up; 90 = east up)
import sys,math
from PIL import Image,ImageDraw
Image.MAX_IMAGE_PIXELS=None
def main():
    sheet,out=sys.argv[1],sys.argv[2];ox,oy,mx,mz=[float(v) for v in sys.argv[3].split(',')];k=float(sys.argv[4]);rot=math.radians(float(sys.argv[5]))
    x0,z0,x1,z1=[float(v) for v in sys.argv[6:10]];step=float(sys.argv[10]) if len(sys.argv)>10 else 10;W=int(sys.argv[11]) if len(sys.argv)>11 else 1800
    c,s=math.cos(rot),math.sin(rot)
    def P(x,z):                      # model -> sheet pixel.  north up: px = ox+(x-mx)k, py = oy+(z-mz)k
        dx,dz=(x-mx)*k,(z-mz)*k;return (ox+dx*c+dz*s,oy-dx*s+dz*c)
    im=Image.open(sheet).convert('L');pts=[P(x0,z0),P(x1,z0),P(x1,z1),P(x0,z1)]
    bx0=int(min(p[0] for p in pts));by0=int(min(p[1] for p in pts));bx1=int(max(p[0] for p in pts));by1=int(max(p[1] for p in pts))
    cr=im.crop((bx0,by0,bx1,by1)).convert('RGB');f=W/cr.size[0];cr=cr.resize((W,int(cr.size[1]*f)),Image.LANCZOS);d=ImageDraw.Draw(cr)
    Q=lambda x,z:((P(x,z)[0]-bx0)*f,(P(x,z)[1]-by0)*f)
    import numpy as np
    for x in np.arange(math.ceil(x0/step)*step,x1+.01,step):
        d.line([Q(x,z0),Q(x,z1)],fill=(255,0,0) if x%(5*step)==0 else (255,170,170),width=1);q=Q(x,z0 if abs(rot)<.1 else (z0+z1)/2);d.text((q[0]+2,q[1]+2 if abs(rot)<.1 else q[1]),'x%g'%x,fill=(200,0,0))
    for z in np.arange(math.ceil(z0/step)*step,z1+.01,step):
        d.line([Q(x0,z),Q(x1,z)],fill=(0,0,255) if z%(5*step)==0 else (170,170,255),width=1);q=Q(x0 if abs(rot)<.1 else (x0+x1)/2,z);d.text((q[0]+2,q[1]+2),'z%g'%z,fill=(0,0,200))
    cr.save(out);print(out,cr.size)
main()
