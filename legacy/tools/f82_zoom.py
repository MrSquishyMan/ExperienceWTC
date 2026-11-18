# gridded crop of the E-082-4 markup ('m') / base ('b') with a 1-ft grid, labels every 5 ft on all four edges; optional overlay of authored data
import json,sys
from PIL import Image,ImageDraw,ImageFont
Image.MAX_IMAGE_PIXELS=None
m=json.load(open('/home/claude/qa/f82/map.json'));S=m['Sx'];CX=m['cx'];CZ=m['cz']
A='/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/'
SRC={'m':A+'6eff6907-E-082-4_markup.png','b':A+'81e629a8-E-082-4.png'}
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',13)
def crop(src,x0,x1,z0,z1,sc,ov=None,fade=0):
    base=Image.open(SRC[src]).convert('RGB')
    px0=int(x0*S+CX);px1=int(x1*S+CX);pz0=int(z0*S+CZ);pz1=int(z1*S+CZ)
    im=base.crop((px0,pz0,px1,pz1)).resize((int((px1-px0)*sc),int((pz1-pz0)*sc)),Image.LANCZOS)
    if fade:im=Image.blend(im,Image.new('RGB',im.size,(255,255,255)),fade)
    d=ImageDraw.Draw(im);X=lambda x:((x*S+CX)-px0)*sc;Z=lambda z:((z*S+CZ)-pz0)*sc
    for x in range(int(x0),int(x1)+1):
        d.line([(X(x),0),(X(x),im.height)],fill=(255,90,90) if x%5==0 else (255,215,215),width=1)
        if x%5==0:
            for yy in (2,im.height-16):d.text((X(x)+2,yy),str(x),fill=(200,0,0),font=f)
    for z in range(int(z0),int(z1)+1):
        d.line([(0,Z(z)),(im.width,Z(z))],fill=(90,90,255) if z%5==0 else (215,215,255),width=1)
        if z%5==0:
            for xx in (2,im.width-38):d.text((xx,Z(z)+2),str(z),fill=(0,0,200),font=f)
    if ov:ov(d,X,Z)
    return im
if __name__=='__main__':
    src=sys.argv[1];x0,x1,z0,z1=map(float,sys.argv[2:6]);crop(src,x0,x1,z0,z1,float(sys.argv[7]) if len(sys.argv)>7 else 1.4).save(sys.argv[6])
