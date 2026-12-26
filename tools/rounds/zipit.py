import os,zipfile,shutil,sys
R='D:/Program Files (x86)/GitRepo/ExperienceWTC/unreal/build/Shipping/Windows'; V='WTC1_v'+sys.argv[1];   # zipit.py 2.18.4
out=os.environ['SITE']+'/'+V+'.zip'; dst=os.environ['WTC']+'/10 - ExperienceWTC/Builds/'+V+'.zip'
assert not os.path.exists(dst)
n=0
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=1,allowZip64=True) as z:
    for d,_,fs in os.walk(R):
        for f in fs:
            p=os.path.join(d,f); r=os.path.relpath(p,R).replace('\\','/')
            if f.startswith('Manifest_') or f.endswith('.pdb') or '/Saved/' in '/'+r: continue
            z.write(p,V+'/'+r); n+=1
print(n,'files',os.path.getsize(out)); print('bad:',zipfile.ZipFile(out).testzip()); shutil.copyfile(out,dst); print('copied',os.path.getsize(dst)==os.path.getsize(out)); os.remove(out)
