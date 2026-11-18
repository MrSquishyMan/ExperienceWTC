import asyncio,os,base64,json,sys
from playwright.async_api import async_playwright
lib=open('/home/claude/qa/mt.js').read()+'\n'+open('/home/claude/qa/mt_gl.js').read()
SH=[]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);pg=await b.new_page(viewport={'width':960,'height':600})
    await pg.route('**/three.min.js',lambda r:r.fulfill(body=lib,content_type='application/javascript'))
    await pg.goto('file://'+os.path.abspath('../wtc_v2.html')+'#qa');await pg.wait_for_function('window.__qa',timeout=180000)
    async def shot(name,o,n=40):
      await pg.evaluate('([o,n])=>{__qa.set(o);__qa.frames(n,false)}',[o,n]);d=await pg.evaluate('()=>{__qa.frames(1,true);return document.getElementById("c").toDataURL("image/png")}')
      open('out_e/'+name+'.png','wb').write(base64.b64decode(d.split(',')[1]))
    os.makedirs('out_e',exist_ok=True);Y=1010;P=3.14159
    await shot('a_corrFBE',{'x':-30,'y':Y,'z':-11,'yaw':P/2,'pit':.35})
    await shot('b_closetC',{'x':5.0,'y':Y,'z':3.5,'yaw':-P/2+.4,'pit':0.05})
    await pg.evaluate('()=>{__qa.set({x:5.95,y:1010,z:3.3,yaw:0,pit:-0.05});__qa.frames(2);__qa.use();__qa.frames(30)}')
    await shot('c_tsc_open',{'x':5.0,'y':Y,'z':3.4,'yaw':0.35,'pit':-0.1},5)
    await shot('d_tsc_side',{'x':8.5,'y':Y,'z':1.5,'yaw':P/2+.2,'pit':-0.05},5)
    await shot('e_men',{'x':-28,'y':Y,'z':2,'yaw':P/2,'pit':.45})
    await shot('f_vestW',{'x':-68,'y':Y,'z':-30,'yaw':0,'pit':.3})
    await shot('g_closet',{'x':-40,'y':Y,'z':-17.5,'yaw':P,'pit':.1})
    await shot('h_SEoffice',{'x':58,'y':Y,'z':36,'yaw':0,'pit':.1})
    await shot('i_modelshop',{'x':32,'y':Y,'z':35,'yaw':0,'pit':.1})
    await shot('j_exitTen',{'x':-88,'y':Y,'z':-11,'yaw':-P/2,'pit':.08})
    await shot('k_exitD14',{'x':-11,'y':Y,'z':-46.5,'yaw':-P/2,'pit':.1})
    await shot('l_office',{'x':-40,'y':Y,'z':-75,'yaw':0,'pit':.05})
    await shot('m_svc',{'x':-9,'y':Y,'z':20,'yaw':0,'pit':.35})
    await shot('n_f81',{'x':-30,'y':998,'z':-60,'yaw':P/2+.3,'pit':0})
    await pg.evaluate('()=>{__qa.set({x:53.5,y:1010,z:12,yaw:-1.2,pit:0});__qa.frames(3,true)}')
    await pg.screenshot(path='out_e/o_hud.png')
    await b.close()
asyncio.run(main())
from PIL import Image;import glob
fs=sorted(glob.glob('out_e/*.png'));ims=[Image.open(f).resize((480,300)) for f in fs]
for k in range(0,len(ims),8):
  sub=ims[k:k+8];S=Image.new('RGB',(960,300*((len(sub)+1)//2)),'white')
  for i,im in enumerate(sub):S.paste(im,((i%2)*480,(i//2)*300))
  S.save('out_e/_s%d.jpg'%k)
