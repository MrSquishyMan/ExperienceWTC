# room labels off an E-0xx sheet: tesseract word boxes grouped into lines -> [{text, x, z, h}] in world feet
import sys,json,numpy as np,pytesseract
from PIL import Image
from sheet import SHEETS,REG,img
def labels(k):
    S,cx,cz=REG[k];im=img(k);x0p,z0p=int(cx-104*S),int(cz-104*S);c=im.crop((x0p,z0p,int(cx+104*S),int(cz+104*S)))
    W=[];T=1400;up=2
    for ty in range(0,c.size[1],T-200):
        for tx in range(0,c.size[0],T-200):
            t=c.crop((tx,ty,min(tx+T,c.size[0]),min(ty+T,c.size[1])));t=t.resize((t.size[0]*up,t.size[1]*up),Image.LANCZOS)
            d=pytesseract.image_to_data(t,config='--psm 11',output_type=pytesseract.Output.DICT)
            for i,s_ in enumerate(d['text']):
                s_=s_.strip()
                if len(s_)<2 or sum(ch.isalpha() for ch in s_)<2 or float(d['conf'][i])<55:continue
                w=dict(t=s_,x=tx+d['left'][i]/up,y=ty+d['top'][i]/up,w=d['width'][i]/up,h=d['height'][i]/up)
                if not any(abs(o['x']-w['x'])<4 and abs(o['y']-w['y'])<4 for o in W):W.append(w)
    # lines: same baseline (+-h/2), gap < 1.2 h
    W.sort(key=lambda w:(w['y'],w['x']));L=[]
    for w in W:
        for l in L:
            if abs(l['y']-w['y'])<l['h']*.6 and 0<=w['x']-(l['x']+l['w'])<1.5*l['h']:
                l['t']+=' '+w['t'];l['w']=w['x']+w['w']-l['x'];break
        else:L.append(dict(w))
    out=[]
    for l in L:
        out.append(dict(text=l['t'],x=(l['x']+l['w']/2+x0p-cx)/S,z=(l['y']+l['h']/2+z0p-cz)/S,box=[(l['x']+x0p-cx)/S,(l['y']+z0p-cz)/S,(l['x']+l['w']+x0p-cx)/S,(l['y']+l['h']+z0p-cz)/S]))
    return out
if __name__=='__main__':
    o=labels(sys.argv[1]);json.dump(o,open(sys.argv[2],'w'),indent=0);print(len(o))
    for l in o:print('%7.1f %7.1f  %s'%(l['x'],l['z'],l['text']))
