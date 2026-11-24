import pickle,sys,statistics as st
polys,circ=pickle.load(open(sys.argv[1],'rb'))
sm=[]
for pts,cl in polys:
    xs=[p[0] for p in pts];ys=[p[1] for p in pts]
    w=max(xs)-min(xs);h=max(ys)-min(ys)
    if 8<w<90 and 8<h<90 and len(pts)>=4: sm.append(((min(xs)+max(xs))/2,(min(ys)+max(ys))/2,w,h))
def row(ax,v,lo,hi,tol=14):
    q=sorted([s for s in sm if abs(s[ax]-v)<tol and lo<s[1-ax]<hi],key=lambda s:s[1-ax])
    a=[s[ax] for s in q];b=[s[1-ax] for s in q]
    n=len(q);mb=sum(b)/n;ma=sum(a)/n
    sl=sum((bi-mb)*(ai-ma) for ai,bi in zip(a,b))/sum((bi-mb)**2 for bi in b)
    d=[round(b[i+1]-b[i],1) for i in range(n-1)]
    print('ax',ax,'n',n,'median',round(st.median(a),2),'mean',round(ma,2),'slope',round(sl,5),'span',round(b[0],1),round(b[-1],1),'gaps',sorted(set(d))[:12],'size',round(st.median([s[2] for s in q]),1),round(st.median([s[3] for s in q]),1))
    return st.median(a)
print('T1'); n1=row(1,9447,3900,6700); s1=row(1,6954,3900,6700); e1=row(0,6486,6800,9600)
print('T2'); n2=row(1,5394,6500,9200); s2=row(1,2901,6500,9200); w2=row(0,6606,2800,5500); e2=row(0,9096,2800,5500)
