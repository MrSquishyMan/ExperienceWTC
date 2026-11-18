# usage: python3 run.py page.html script.js[,script2.js,...] [shots.json outdir]   (several scripts: one page load, run in order)
import sys,asyncio,os,json,base64
from playwright.async_api import async_playwright
REAL=os.environ.get('REAL')=='1'   # REAL=1: the real three.js r128 (the user's copy, 2026-11-15) -- renders as the browser does
LIB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lib')   # (the mock three + the real r128 travel with the repo: qa/lib)
lib=open(LIB+'/real/three.r128.min.js').read() if REAL else open(LIB+'/mt.js').read()+'\n'+open(LIB+'/mt_gl.js').read()
page,script=sys.argv[1],sys.argv[2];shots=json.load(open(sys.argv[3])) if len(sys.argv)>3 else [];out=sys.argv[4] if len(sys.argv)>4 else 'out'
W=int(os.environ.get('W','960'));H=int(os.environ.get('H','600'))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    pg=await b.new_page(viewport={'width':W,'height':H})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+' '+(getattr(e,'stack','') or '')[:900]));pg.on('console',lambda m:errs.append('console:'+m.text) if m.type=='error' else None)
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=lib,content_type='application/javascript'))
    await pg.goto('file://'+os.path.abspath(page)+'#qa'+os.environ.get('HASHX',''),timeout=300000)   # (HASHX: more flags, e.g. '&wk' -- the light's worker threads in QA)
    try:await pg.wait_for_function('window.__qa||document.getElementById("err").textContent.length>0',timeout=300000);assert await pg.evaluate('!!window.__qa')
    except Exception as e:print('NO QA HOOK');[print('ERR',x[:400]) for x in errs];print(await pg.evaluate("document.getElementById('err').textContent"));await b.close();return
    if script!='-':
      for sc in script.split(','):                       # several test scripts share one page load, run in the order given
        if ',' in script:print('== '+os.path.basename(sc).replace('.js',''))
        print(await pg.evaluate(open(sc).read()))
    os.makedirs(out,exist_ok=True)
    for s in shots:
      await pg.evaluate('([o,n])=>{__qa.set(o);__qa.frames(n,false)}',[s['set'],s.get('frames',3)])
      d=await pg.evaluate('()=>{__qa.frames(1,true);return document.getElementById("c").toDataURL("image/png")}')
      open(f"{out}/{s['name']}.png",'wb').write(base64.b64decode(d.split(',')[1]));print('shot',s['name'])
    print('page err box:',await pg.evaluate("document.getElementById('err').textContent"))
    for e in errs[:20]:print('ERR',e[:400])
    await b.close()
asyncio.run(main())
