# register another 1/4" core plan sheet onto b137 (hoistway block x -48..-15, z -7..23 is the same on every Zone III floor)
import sys,numpy as np,glob
from PIL import Image
from scipy.signal import fftconvolve
Image.MAX_IMAGE_PIXELS=None
def reg(path,win=(-48,-15,-7,23)):
    S,X0,Z0,r=76.52,7220,5278,.0058
    A=Image.open('/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/7443695c-A-B-137_revision-15_2.tif').convert('L').rotate(-r*180/np.pi,center=(X0,Z0),resample=Image.BILINEAR,fillcolor=255)
    B=Image.open(path).convert('L');k=4
    a=(np.array(A.resize((A.size[0]//k,A.size[1]//k)))<200).astype(float);b=(np.array(B.resize((B.size[0]//k,B.size[1]//k)))<200).astype(float)
    x0,x1,z0,z1=win;T=a[int((Z0+z0*S)/k):int((Z0+z1*S)/k),int((X0+x0*S)/k):int((X0+x1*S)/k)];T=T-T.mean()
    c=fftconvolve(b-b.mean(),T[::-1,::-1],mode='valid');iy,ix=np.unravel_index(np.argmax(c),c.shape)
    return ix*k-x0*S,iy*k-z0*S
if __name__=='__main__':
    for p in sys.argv[1:]:
        f=glob.glob('/mnt/user-data/attachments/3a278e2d-8638-5341-8ccd-3c144df8ea34/*'+p+'*')[0];print(p,f.split('/')[-1],reg(f))
