import os
# M-A-3 rev 7 (10150 x 7200): columns' centres at first by eye from the reduced picture (x 5.075), then refined: the dark box nearest
import numpy as np,json
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
S=os.environ['SITE']+'/'
P=os.environ['WTC']+'/2 - Drawings/2 - Tower A/WTC 1 - Mechanical/M-A-3_revision-7.tif'
M={601:(-66.08,-25.88),701:(-66.04,-4.75),708:(66.04,-4.75),608:(66.08,-25.88),1001:(-65.75,40.54),1008:(65.75,40.54),1104:(-10,-72.58),1109:(90,-72.58),1200:(-90,72.58),1209:(80,72.58),501:(-65.75,-40.54),508:(65.75,-40.54),1101:(-70,-72.58),908:(66.08,25.88)}
E=dict([(601,(566,509)),(701,(566,611)),(708,(1217,611)),(608,(1217,509)),(1001,(566,835)),(1008,(1217,835)),(1104,(845,278)),(1109,(1335,278)),(1200,(449,995)),(1209,(1284,995)),(501,(566,435)),(508,(1217,435)),(1101,(548,278)),(908,(1217,762))])
im=np.array(Image.open(P).convert('L'))<110; k=5.075; A=[];B=[]
for c,(x,y) in E.items():
    X,Y=int(x*k),int(y*k); w=im[Y-60:Y+60,X-60:X+60]
    # the column: rows and columns with the most ink
    best=None
    for dy in range(-30,31,3):
        for dx in range(-30,31,3):
            q=w[60+dy-22:60+dy+22,60+dx-10:60+dx+10].mean()
            if best is None or q>best[0]: best=(q,dx,dy)
    A.append([X+best[1],Y+best[2],1]); B.append(M[c])
A=np.array(A,float);B=np.array(B); keep=np.ones(len(A),bool)
for _ in range(4):
    T,_,_,_=np.linalg.lstsq(A[keep],B[keep],rcond=None); r=np.hypot(*(A@T-B).T); keep=r<max(0.6,np.median(r)*2)
if __name__=='__main__':
    print(T.T); print([(c,round(v*12,1)) for c,v in zip(E,r)],keep.sum())
