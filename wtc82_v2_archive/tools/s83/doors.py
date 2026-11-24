# door swings off a sheet: quarter-circle arcs (radius 2'-4" .. 3'-8") found by correlation; for each the hinge (arc centre), the
# wall direction (the radius with no line drawn: the opening) and the leaf (the radius drawn: the door standing open)
import sys,json,numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.signal import fftconvolve
from sheet import REG,img
def find(k,box=(-104,-104,104,104)):
    S,cx,cz=REG[k];q=2;s=S/q
    im=img(k);x0p,z0p=int(cx+box[0]*S),int(cz+box[1]*S);a=np.array(im.crop((x0p,z0p,int(cx+box[2]*S),int(cz+box[3]*S))).resize((int((box[2]-box[0])*s),int((box[3]-box[1])*s))))<160
    ad=nd.binary_dilation(a,iterations=1).astype(np.float32)
    found=[]
    for R in np.arange(2.4,3.75,.15):
        r=R*s;n=int(r)+3;yy,xx=np.mgrid[-n:n+1,-n:n+1];d=np.hypot(xx,yy)
        for qx,qz in ((1,1),(1,-1),(-1,1),(-1,-1)):
            ring=((np.abs(d-r)<.9)&(xx*qx>=r*.12)&(yy*qz>=r*.12)).astype(np.float32);inner=((d<r-2.5)&(xx*qx>2)&(yy*qz>2)).astype(np.float32)
            T=ring/ring.sum()-inner/max(1,inner.sum())*.6
            c=fftconvolve(ad,T[::-1,::-1],mode='same')
            pk=(c>.72)&(c==nd.maximum_filter(c,size=int(r)))
            for y,x in zip(*np.where(pk)):found.append(dict(x=box[0]+x/s,z=box[1]+y/s,r=R,qx=qx,qz=qz,v=float(c[y,x])))
    # keep the best per place
    found.sort(key=lambda f:-f['v']);keep=[]
    for f in found:
        if all(np.hypot(f['x']-g['x'],f['z']-g['z'])>1.2 for g in keep):keep.append(f)
    # which radius is the leaf (a drawn line) and which the opening
    A=np.array(im)<160
    def frac(x0,z0,x1,z1):
        n=int(max(abs(x1-x0),abs(z1-z0))*S);xs=np.linspace(x0,x1,n);zs=np.linspace(z0,z1,n);v=0
        for x,z in zip(xs,zs):
            px,py=int(cx+x*S),int(cz+z*S);v+=A[py-2:py+3,px-2:px+3].any()
        return v/max(1,n)
    out=[]
    for f in keep:
        fx=frac(f['x']+f['qx']*.3,f['z'],f['x']+f['qx']*f['r']*.9,f['z']);fz=frac(f['x'],f['z']+f['qz']*.3,f['x'],f['z']+f['qz']*f['r']*.9)
        if max(fx,fz)<.6 or min(fx,fz)>.6:continue
        # the leaf's true length: march out along it while the line goes on (gaps under 3 px)
        def run(dx,dz):
            n=0;miss=0;L=0
            for i in range(int(4.2*S)):
                x,z=f['x']+dx*i/S,f['z']+dz*i/S;px,py=int(cx+x*S),int(cz+z*S)
                if A[py-2:py+3,px-2:px+3].any():L=i/S;miss=0
                else:
                    miss+=1
                    if miss>3:break
            return L
        Lf=run(0,f['qz']) if fz>fx else run(f['qx'],0)
        if Lf<2.3:continue
        f['r']=3.1                                                      # (the arc's own radius is unreliable: every leaf here is 3'-0", in a 3'-4" rough opening)
        # leaf along z => the wall runs along x (H): the opening from the hinge toward qx, the leaf swings to qz
        if fz>fx:out.append(dict(o='H',k=f['z'],hinge=f['x'],end=f['x']+f['qx']*f['r'],swing=f['qz'],r=f['r'],v=f['v']))
        else:out.append(dict(o='V',k=f['x'],hinge=f['z'],end=f['z']+f['qz']*f['r'],swing=f['qx'],r=f['r'],v=f['v']))
    return out
if __name__=='__main__':
    o=find(sys.argv[1]);json.dump(o,open(sys.argv[2],'w'));print(len(o))
