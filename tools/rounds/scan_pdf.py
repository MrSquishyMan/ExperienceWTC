# the page pictures of a scanned PDF: python -I ex.py file.pdf outdir
import re,sys,zlib,os,struct
f,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True); b=open(f,'rb').read(); n=0; K={}
for m in re.finditer(rb'(\d+) 0 obj(.{0,900}?)stream\r?\n',b,re.S):
    h=m.group(2)
    if b'/Image' not in h: continue
    s=m.end(); L=re.search(rb'/Length (\d+)( \d+ R)?',h); q=re.search(rb'(?:^|[\r\n])'+L.group(1)+rb' 0 obj\s*(\d+)',b) if L and L.group(2) else None; e=s+int(q.group(1) if q else L.group(1)) if L and (q or not L.group(2)) else b.find(b'endstream',s)
    d=b[s:e]; F=re.findall(rb'/(DCTDecode|JPXDecode|CCITTFaxDecode|JBIG2Decode|FlateDecode)',h); W=re.search(rb'/Width (\d+)',h); H=re.search(rb'/Height (\d+)',h)
    k=b'+'.join(F).decode(); K[k]=K.get(k,0)+1
    if not W: continue
    w,hh=int(W.group(1)),int(H.group(1)); p=os.path.join(out,f'b{n:03d}'); n+=1
    if F==[b'DCTDecode']: open(p+'.jpg','wb').write(d)
    elif F==[b'JPXDecode']: open(p+'.jp2','wb').write(d)
    elif F==[b'CCITTFaxDecode']:
        g=4 if re.search(rb'/K -1',h) else 3; bl=1 if re.search(rb'/BlackIs1 true',h) else 0
        T=[(256,4,w),(257,4,hh),(258,3,1),(259,3,g),(262,3,bl),(273,4,8+2+9*12+4),(277,3,1),(278,4,hh),(279,4,len(d))]
        open(p+'.tif','wb').write(b'II*\0'+struct.pack('<I',8)+struct.pack('<H',9)+b''.join(struct.pack('<HHI',t,y,1)+(struct.pack('<I',v)) for t,y,v in T)+b'\0\0\0\0'+d)
print(f[-40:],n,'pictures',K)
