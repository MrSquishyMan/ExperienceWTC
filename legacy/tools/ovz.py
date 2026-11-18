# markup crop + measured cyan segments (thin red/blue centre lines with coordinates) + green door spans, for topology reading
import json,sys
from f82_zoom import crop
from PIL import ImageFont
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
w=json.load(open('/home/claude/qa/f82/x/cyan_segs.json'))
x0,x1,z0,z1=map(float,sys.argv[1:5]);out=sys.argv[5];sc=float(sys.argv[6]) if len(sys.argv)>6 else 2.4
def ov(d,X,Z):
    for s in w['H']:
        if s[1]-s[0]<.8 or not(z0<=s[2]<=z1) or s[1]<x0 or s[0]>x1:continue
        d.line([(X(s[0]),Z(s[2])),(X(s[1]),Z(s[2]))],fill=(200,0,0),width=1);d.text((X(max(s[0],x0))+2,Z(s[2])+1),'%.2f'%s[2],fill=(200,0,0),font=f)
    for s in w['V']:
        if s[1]-s[0]<.8 or not(x0<=s[2]<=x1) or s[1]<z0 or s[0]>z1:continue
        d.line([(X(s[2]),Z(s[0])),(X(s[2]),Z(s[1]))],fill=(0,0,220),width=1);d.text((X(s[2])+2,Z(max(s[0],z0))+2),'%.2f'%s[2],fill=(0,0,220),font=f)
crop('m',x0,x1,z0,z1,sc,ov,fade=.35).save(out)
