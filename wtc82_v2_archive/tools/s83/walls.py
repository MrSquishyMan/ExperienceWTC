# tenant partitions off an E-0xx sheet: double-line walls -> centre-line segments in world feet (outside the core box)
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
from sheet import SHEETS,REG
Image.MAX_IMAGE_PIXELS=None
WH=102.03
CORE=(-67.4,-43.7,67.4,43.1)
def extract(k,minlen=1.0):
    S,cx,cz=REG[k];im=Image.open(SHEETS[k]).convert('L')
    x0p,z0p=int(cx-104*S),int(cz-104*S);a=np.array(im.crop((x0p,z0p,int(cx+104*S),int(cz+104*S))))<150
    W=lambda px:(px+x0p-cx)/S;Zw=lambda py:(py+z0p-cz)/S
    out=[]
    for o in 'HV':
        b=a if o=='H' else a.T
        c=nd.binary_closing(b,structure=np.ones((13,1)))                    # merge the wall's two lines across it
        L=int(minlen*S);op=nd.binary_opening(c,structure=np.ones((1,L)))   # keep long runs along it
        # thickness filter: rows where the run is at least 5 px thick
        lab,n=nd.label(op);sl=nd.find_objects(lab)
        for i,s in enumerate(sl):
            m=lab[s]==i+1;rows=m.sum(1);core=rows>=.5*rows.max();th=int(core.sum())
            if th<4 or th>20:continue
            r=np.where(core)[0];rr=slice(s[0].start+r[0],s[0].start+r[-1]+1)
            cols=m[r[0]:r[-1]+1].mean(0)>.6;cc=np.where(cols)[0]
            if len(cc)<L:continue
            c0,c1=s[1].start+cc[0],s[1].start+cc[-1]+1
            dark=b[rr,c0:c1].mean()
            if dark<.42:continue                                            # text: a closed band with holes
            y=(rr.start+rr.stop-1)/2
            if o=='H':seg=dict(o='H',k=Zw(y),a=W(c0),b=W(c1),t=th/S)
            else:seg=dict(o='V',k=W(y),a=Zw(c0),b=Zw(c1),t=th/S)
            out.append(seg)
    return out
if __name__=='__main__':
    segs=extract(sys.argv[1]);json.dump(segs,open(sys.argv[2],'w'));print(len(segs))
