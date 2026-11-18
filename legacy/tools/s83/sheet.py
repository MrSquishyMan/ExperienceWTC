# E-0xx fire alarm sheets (9280 x 6528 scans, same plot as E-082-4): world <-> px.  usage: sheet.py KEY x0 x1 z0 z1 out [scale]
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
A='/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
SHEETS={'e823':A+'8b588301-E-083-3.tif','e824':A+'af81e777-E-083-4.tif','e822':A+'21c96bcd-E-083-2.tif','e772':A+'493553bb-E-077-2.tif','e773':A+'86ad7177-E-077-3.tif','e774':A+'82cf4aed-E-077-4.tif',
        'e82':A+'e0fe512b-1794254624789_E-082-4.tif','e47':A+'b8eacbcd-E-47.tif','b82':A+'81e629a8-E-082-4.png','f781':A+'5bb19039-F-1-78-1.tif','f782':A+'8a37e2f4-F-1-78-2.tif','f783':A+'ea3d1578-F-1-78-3.tif','a3':A+'c7473010-A-3.tif','b139':A+'a9abe426-A-B-139_revision-15_2.tif','b135':A+'4a586b8b-A-B-135_revision-15_2.tif','b137':A+'7443695c-A-B-137_revision-15_2.tif'}
REG={k:(19.6526,3301.25,2827.25) for k in SHEETS}   # (b82: the base sheet as registered for 82, qa/f82/map.json)
try:REG.update({k:tuple(v) for k,v in json.load(open('/home/claude/v2/tools/s83/reg.json')).items()})
except Exception:pass
_c={}
def img(k):
    if k not in _c:_c[k]=Image.open(SHEETS[k]).convert('L')
    return _c[k]
def crop(k,x0,x1,z0,z1,sc=1.0,walls=None):
    S,cx,cz=REG[k];im=img(k);c=im.crop((int(cx+x0*S),int(cz+z0*S),int(cx+x1*S),int(cz+z1*S))).convert('RGB')
    c=c.resize((int(c.size[0]*sc),int(c.size[1]*sc)),Image.LANCZOS);d=ImageDraw.Draw(c);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
    X=lambda x:(x-x0)*S*sc;Z=lambda z:(z-z0)*S*sc
    for g in range(int(np.floor(x0/5))*5,int(x1)+1,5):
        if g>=x0:d.line([(X(g),0),(X(g),c.size[1])],fill=(255,150,150) if g%10 else (230,50,50));d.text((X(g)+2,2),str(g),fill=(200,0,0),font=f)
    for g in range(int(np.floor(z0/5))*5,int(z1)+1,5):
        if g>=z0:d.line([(0,Z(g)),(c.size[0],Z(g))],fill=(150,150,255) if g%10 else (50,50,230));d.text((2,Z(g)+2),str(g),fill=(0,0,200),font=f)
    if walls:
        for w in walls:
            (ax,az),(bx,bz)=w['a'],w['b'];d.line([(X(ax),Z(az)),(X(bx),Z(bz))],fill=(0,170,0),width=2)
    return c
if __name__=='__main__':
    k=sys.argv[1];x0,x1,z0,z1=map(float,sys.argv[2:6]);sc=float(sys.argv[7]) if len(sys.argv)>7 else 1.0
    import os;W=json.load(open('/home/claude/v2/data/f%s.json'%os.environ.get('OVF','83')))['walls'] if '--ov' in sys.argv else None
    crop(k,x0,x1,z0,z1,sc,W).save(sys.argv[6])
