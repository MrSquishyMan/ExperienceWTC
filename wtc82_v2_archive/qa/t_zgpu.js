// RULES 22, seen as the screen sees it (round 068: t_zfight.js reads the world builder's face log -- it skips the base's storeys and every part,
// merged and instanced mesh).  From many viewpoints every visible mesh is drawn with its own id and its view depth (pass 1: the nearest surface),
// then again with each pixel's winner left out (pass 2: the nearest OTHER surface).  Where the two lie closer than the depth buffer can tell apart
// at that distance (3 z^2 / (near 2^24) + 0.0005'), the screen flickers between them.  Pairs of one flat colour cannot show and are not reported.
// window.__ZV = [[x,y,z,yaw,pit],...] to choose the views (default: a grid over the base's levels and round it)
(()=>{const q=__qa,cam=q.cam,ren=q.ren,scn=q.scn,Wd=400,Hd=250,R=[];
 // the real three.js (REAL=1): the same two passes with render targets -- every mesh's material swapped for an id material of its own side
 if(!ren.idRender){const rt=[0,1].map(()=>new T.WebGLRenderTarget(Wd,Hd,{type:T.FloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:true,stencilBuffer:true}));   /* (stencil: a 24-bit depth buffer, as the canvas has) */
  const U={id:{value:0},peel:{value:0},prev:{value:rt[0].texture},res:{value:new T.Vector2(Wd,Hd)}};
  const VS='varying float vz;\n#include <common>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\nvz=-mvPosition.z;}';
  const FS='uniform float id;uniform float peel;uniform sampler2D prev;uniform vec2 res;varying float vz;void main(){if(peel>.5){vec4 p=texture2D(prev,gl_FragCoord.xy/res);if(p.b>.5&&abs(p.r-id)<.5)discard;}gl_FragColor=vec4(id,vz,1.,1.);}';
  const MS=[0,1,2].map(sd=>new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,side:sd}));
  ren.idRender=(scene,camera,w,h,peel)=>{const ids=[null],sw=[],hid=[];
   scene.traverse(o=>{if(!o.isMesh||!o.visible)return;const m=Array.isArray(o.material)?(o.material[4]||o.material[0]):o.material;
    if(!m||m.visible===false||m.depthWrite===false||m.depthTest===false||m.colorWrite===false||m.transparent&&m.opacity<.5||o.isSprite||o.isPoints){hid.push(o);o.visible=false;return}
    const i=ids.length;ids.push(o);sw.push([o,o.material,o.onBeforeRender]);o.material=MS[m.side||0];o.onBeforeRender=(r,s,c,g,mt)=>{mt.uniforms.id.value=i;mt.uniformsNeedUpdate=true}});
   const bg=scene.background,fog=scene.fog,cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha();scene.background=null;scene.fog=null;ren.setClearColor(0x000000,0);
   U.peel.value=peel?1:0;U.prev.value=rt[peel?0:1].texture;const t=rt[peel?1:0];   /* (never sample the target being drawn: WebGL drops a feedback loop) */ren.setRenderTarget(t);ren.clear(true,true,true);ren.render(scene,camera);const buf=new Float32Array(w*h*4);ren.readRenderTargetPixels(t,0,0,w,h,buf);ren.setRenderTarget(null);
   for(const [o,m,f] of sw){o.material=m;o.onBeforeRender=f}for(const o of hid)o.visible=true;scene.background=bg;scene.fog=fog;ren.setClearColor(cc,ca);return {buf,ids}}}
 const keyOf=o=>{const m=Array.isArray(o.material)?o.material[0]:o.material;return (m&&m.userData&&m.userData.key)||(m&&m.type)||'?'};
 const flat=k=>{const m=MAT[k.split('@')[0]];return m&&!(m.uniforms&&m.uniforms.tMap&&m.uniforms.tMap.value)&&!m.map};
 const C=new Map(),K=3/(cam.near*16777216),asp=cam.aspect;cam.aspect=Wd/Hd;cam.updateProjectionMatrix();
 const SETS={78:()=>{const v=[];for(let x=-64;x<=64;x+=8)for(const [z,yaw] of [[-18,PI/2],[-18,-PI/2],[-19,0],[-30,PI/2],[-30,-PI/2]])for(const pit of [.05,.32])v.push([x,FY(78)+5.4,z,yaw,pit]);for(let x=-90;x<=90;x+=12)for(let z=-90;z<=90;z+=12)for(const yaw of [0,PI/2,PI,-PI/2])v.push([x,FY(78)+5.4,z,yaw,.1]);return v},
   82:()=>{const v=[];for(let x=-90;x<=90;x+=12)for(let z=-90;z<=90;z+=12)for(const yaw of [0,PI/2,PI,-PI/2])v.push([x,FY(82)+5.4,z,yaw,.1]);return v}};
 const views=window.__ZV||(window.__ZSET&&SETS[window.__ZSET]&&SETS[window.__ZSET]())||(()=>{const v=[];for(const [y,pit] of [[8,.03],[30,.03],[41.5,-.05]])for(let x=-96;x<=96;x+=16)for(let z=-96;z<=96;z+=16)for(const yaw of [0,PI/2,PI,-PI/2])v.push([x,y+5.4,z,yaw,pit]);
   for(let x=-150;x<=150;x+=30)for(const z of [-140,140])for(const yaw of [0,PI])v.push([x,35.4,z,yaw,.05]);for(let z=-150;z<=150;z+=30)for(const x of [-140,140])for(const yaw of [PI/2,-PI/2])v.push([x,35.4,z,yaw,.05]);return v})();
 let nv=0;const dir=new T.Vector3(),fw=new T.Vector3();
 if(window.__ZPIX){const [x,y,z,yaw,pit]=views[0];q.set({x,y,z,yaw,pit,god:true});q.frames(1);cam.position.set(x,y,z);cam.rotation.set(pit,yaw,0);cam.updateMatrixWorld();const A=ren.idRender(scn,cam,Wd,Hd,false),B=ren.idRender(scn,cam,Wd,Hd,true);
  let ca=0,cb=0;for(let p=0;p<Wd*Hd;p++){if(A.buf[p*4+2]>.5)ca++;if(B.buf[p*4+2]>.5)cb++}if(window.__ZCOV)return 'cov '+ca+' '+cb+' ids '+A.ids.length;
  return window.__ZPIX.map(([px,py])=>{const k=((Hd-1-py)*Wd+px)*4,a=A.ids[A.buf[k]|0],b=B.ids[B.buf[k]|0];const box=o=>{if(!o)return '-';o.geometry.computeBoundingBox&&o.geometry.computeBoundingBox();const bb=o.geometry.boundingBox;return keyOf(o)+' '+o.type+(bb?' ['+[bb.min.x,bb.min.y,bb.min.z,bb.max.x,bb.max.y,bb.max.z].map(v=>v.toFixed(2))+']':'')+' pos '+[o.position.x,o.position.y,o.position.z].map(v=>v.toFixed(2))};const th=Math.tan(cam.fov*PI/360),dz=A.buf[k+1],cx_=(px/Wd*2-1)*th*Wd/Hd*dz,cy_=(1-py/Hd*2)*th*dz,cz_=-dz,cp=Math.cos(pit),sp=Math.sin(pit),y1=cy_*cp-cz_*sp,z1=cy_*sp+cz_*cp,cy2=Math.cos(yaw),sy=Math.sin(yaw),wp=[x+cx_*cy2+z1*sy,y+y1,z-cx_*sy+z1*cy2].map(v=>v.toFixed(2));return px+','+py+' @'+wp+': A '+box(a)+' z'+A.buf[k+1].toFixed(4)+' | B '+box(b)+' z'+B.buf[k+1].toFixed(4)}).join('\n')}
 for(const [x,y,z,yaw,pit] of views){let inside=false;for(const o of q.W.near(x,z,.3))if(o.y0<y&&o.y1>y&&circleOBB(x,z,.25,o)){inside=true;break}if(inside)continue;
  q.set({x,y,z,yaw,pit,god:true});q.frames(1);cam.position.set(x,y,z);cam.rotation.set(pit,yaw,0);cam.updateMatrixWorld();nv++;
  const A=ren.idRender(scn,cam,Wd,Hd,false),B=ren.idRender(scn,cam,Wd,Hd,true),fa=A.buf,fb=B.buf,loc=new Map();
  for(let p=0;p<Wd*Hd;p++){const k=p*4;if(fa[k+2]<.5||fb[k+2]<.5)continue;const z1=fa[k+1],z2=fb[k+1];if(Math.abs(z2-z1)>K*z1*z1+.0005)continue;
   const oa=A.ids[fa[k]|0],ob=B.ids[fb[k]|0],ka=keyOf(oa),kb=keyOf(ob);if(ka==kb&&flat(ka))continue;const pk=ka<kb?ka+'~'+kb:kb+'~'+ka;let c=loc.get(pk);if(!c){c={n:0,p,z:z1,z2,oa,ob};loc.set(pk,c)}c.n++}
  for(const [pk,c] of loc){if(c.n<20)continue;const px=c.p%Wd,py=(c.p/Wd)|0;dir.set(px/Wd*2-1,py/Hd*2-1,.5).unproject(cam).sub(cam.position).normalize();fw.set(0,0,-1).applyQuaternion(cam.quaternion);
   const t=c.z/dir.dot(fw),w=[x+dir.x*t,y+dir.y*t,z+dir.z*t];let g=C.get(pk);if(!g){g={px:0,v:0,ex:[]};C.set(pk,g)}g.px+=c.n;g.v++;
   const bb=o=>{if(!o||!o.geometry)return '?';if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);return o.type[0]+(o.isInstancedMesh?o.count:'')+'['+[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].map(v=>v.toFixed(1))+']'};
   if(window.__ZRAY&&T.Raycaster){const rc=new T.Raycaster(),nd=new T.Vector2(((c.p%Wd)+.5)/Wd*2-1,(((c.p/Wd)|0)+.5)/Hd*2-1);rc.setFromCamera(nd,cam);const hs=rc.intersectObjects([c.oa,c.ob].filter(Boolean),false).slice(0,4);
    c.ray=hs.map(h=>{const f=h.face,g=h.object.geometry,P=g.attributes.position,e=h.object.matrixWorld,V=[f.a,f.b,f.c].map(i=>new T.Vector3(P.getX(i),P.getY(i),P.getZ(i)).applyMatrix4(e).toArray().map(v=>v.toFixed(2)).join(','));return keyOf(h.object)+'@'+h.distance.toFixed(4)+' pt '+h.point.toArray().map(v=>v.toFixed(2)).join(',')+' tri '+V.join(' | ')}).join(' || ')}
   g.ex.push([c.n,w.map(v=>v.toFixed(1)).join(',')+' ('+c.n+'px; from '+[x,y,z].map(v=>v.toFixed(0)).join(',')+' yaw '+yaw.toFixed(2)+')'+(window.__ZOBJ?' '+bb(c.oa)+' / '+bb(c.ob)+' z '+c.z.toFixed(4)+'/'+c.z2.toFixed(4):'')+(c.ray?' RAY '+c.ray:'')])}}
 cam.aspect=asp;cam.updateProjectionMatrix();
 const bad=[...C].sort((a,b)=>b[1].px-a[1].px);
 R.push((bad.length?'FAIL':'ok  ')+' 22 (screen) no z-fighting from '+nv+' viewpoints'+(bad.length?': '+bad.length+' material pairs, '+bad.reduce((s,b)=>s+b[1].px,0)+' px':''));
 for(const [pk,g] of bad.slice(0,window.__ALL?400:40))R.push('   '+pk+' px'+g.px+' views'+g.v+' :: '+g.ex.sort((a,b)=>b[0]-a[0]).slice(0,3).map(e=>e[1]).join(' ; '));
 return R.join('\n')})()
