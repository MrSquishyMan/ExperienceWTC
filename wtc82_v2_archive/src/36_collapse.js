// ---------------------------------------------------------------------------------------------------------------
// COL (round 077): THE COLLAPSES -- 2 WTC at 9:59:03, 1 WTC at 10:28:22 (the user's times).  The user, 2026-11-20 09:10: "both towers took a
// total of 9 to 11 seconds to collapse. --- no good photos for 1s collapse initiation, but the southern side began to slip first and the whole
// thing fell in somewhat more of a pancake fashion. 2s upper block buckled on the west / south-west side and you can see how it tilted before
// also just pancaking down"; 18:27: "just make sure its animated, lots of debris falling. thick smoke trailing the massive debris segments and what
// not. ive also included a photo in tower 1s lobby after 2 fell. very smokey and dust piles / debris on the floor. when 1 falls, the core structure
// remains standing for a few extra seconds, about as tall as the 60th floor with a corner column reaching the mid 70s. that falls a second after 1s
// main collapse finishes."; 09:10 (stage 4): "By the time the first bits of debris crashed through the plaza the lights flickered for a second or
// two and then all power was cut. (Tower 2 took out the PDC)"; 09:27: "battery powered stuff would've stayed on until it ran out."
// NIST (WTC Part IIB, the collapse sequence): 2 WTC -- the east wall bowed in, the top tilted east 7 - 8 deg and south 3 - 4 deg, turning to at least
// 20 - 25 deg as it fell; 1 WTC -- the south wall bowed in, the top turned at least 8 deg south, then fell straight down.  The direction of 2 WTC's
// tilt is ASKED (his "west / south-west" against NIST's east / south): one setting, TILT2 below.
// CHOREOGRAPHED, not simulated -- every piece a function of the clock (RULES 53):
//   the tower      the real model (out to 5' beyond the glass line: the column covers stand 3'-10" out), cut in the shaders (02_mats.js COL_VS / COL_FS): what stands above the split turns on its hinge and drops (the upper
//                  block); nothing of the tower below the crush front's height is drawn above it; the block is eaten from its foot.  The skin's
//                  long pieces are split at the split's height once at build, so no triangle straddles it
//   debris         the perimeter's panels (three columns by three storeys, some smaller) thrown off where the crush front passes, falling, turning,
//                  each trailing dust; dust thrown out round the front; the cloud rolling out from the foot; a fog by distance for minutes after
//   the core       1 WTC's: a remnant left standing (the user: "about as tall as the 60th floor with a corner column reaching the mid 70s"), falling a
//                  second after the rest; which side of the core -- ASKED: SPIRE below (west half, the tall column at the north-west corner)
//   power          2 WTC's fall: the lights flicker 1.6 s as the first debris reaches the plaza (6 s), then the mains are cut -- battery units stay on
//   1 WTC's lobby  after 2 WTC's fall: thick dust and smoke (the fog), dust and debris on the floors, the daylight dimmed by the cloud
//   killed         inside or near a tower as it falls (not in god mode)
// ---------------------------------------------------------------------------------------------------------------
const COL=(()=>{const root=new T.Group();root.userData.storey='col';scn.add(root);
 const TC=[37702,35943];                                  // 10:28:22, 9:59:03
 const TILT2=[.906,.423];                                 // 2 WTC's top tilts this way (x east, z south): NIST east 7 - 8, south 3 - 4 (ASKED)
 const SPIRE={side:'west',corner:'nw'};                   // 1 WTC's core remnant (ASKED)
 const CUT0=TC[1]+6.0,CUTF=1.6;                           // 2 WTC's debris reaches the plaza: the flicker, then the mains off
 const Y_END=()=>BASE.Y1+.3;
 let sd=40427;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r();
 const S=[];                                              // the two towers' collapses
 function mk(i){const c=i?{x:T2_AT.x,z:T2_AT.z}:{x:0,z:0},yS=(i?TOWER2.FY(82):FY(98))+.05,yTop=(i?TOWER2.FY(110):FY(110))+12,D=i?9.6:11.2,td=i?.7:.45,yE=Y_END();
  const dir=i?TILT2:[0,1],half=WH,piv=[c.x-dir[0]*half,yS,c.z-dir[1]*half],ax=[dir[1],0,-dir[0]],a=2*(yS-yE)/Math.pow(D-td,2);
  const th=i?(t=>{const d=PI/180;if(t<=0)return 0;if(t<1.4)return 8.5*d*Math.pow(t/1.4,2);return d*(8.5+15.5*(1-Math.exp(-(t-1.4)/1.3)))}):(t=>{const d=PI/180;if(t<=0)return 0;if(t<1.2)return 8*d*Math.pow(t/1.2,2);return d*(8+2.5*(1-Math.exp(-(t-1.2)/1.5)))});
  const drop=t=>t<td?0:Math.min(yS-yE,.5*a*Math.pow(t-td,2)),crush=t=>yS-drop(t),te=i?1.2:1.0,Hb=yTop-yS+(i?60:420);
  const eat=t=>t<te?0:Hb*Math.pow(Math.min(1,(t-te)/(D+.4-te)),1.25),mast=t=>i?0:18*Math.pow(Math.min(1,Math.max(0,t)/1.6),2);
  return {i,c,yS,yTop,D,td,dir,half,piv,ax,a,th,drop,crush,eat,mast,T0:TC[i]}}
 // the pose of a point of the upper block at time s after the start (the same as COL_VS)
 function pose(K,s,p){const v=[p[0]-K.piv[0],p[1]-K.piv[1],p[2]-K.piv[2]],k=K.ax,t=K.th(s),c=Math.cos(t),sn=Math.sin(t),kv=k[0]*v[0]+k[1]*v[1]+k[2]*v[2],
   cx=[k[1]*v[2]-k[2]*v[1],k[2]*v[0]-k[0]*v[2],k[0]*v[1]-k[1]*v[0]];return [v[0]*c+cx[0]*sn+k[0]*kv*(1-c)+K.piv[0],v[1]*c+cx[1]*sn+k[1]*kv*(1-c)+K.piv[1]-K.drop(s),v[2]*c+cx[2]*sn+k[2]*kv*(1-c)+K.piv[2]]}
 // when the crush front passes a height (below the split), when the block's foot is eaten up to one (above it)
 function bornAt(K,y){if(y<=K.yS){const d=K.yS-y;return K.td+Math.sqrt(2*d/K.a)}let lo=0,hi=K.D+.4;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(K.yS+K.eat(m)<y)lo=m;else hi=m}return hi}

 // ---- the split: every mesh in a footprint with triangles across the split's height gets them cut there (once)
 function splitAt(mesh,y){const g=mesh.geometry,pa=g.attributes.position;if(!pa||g.morphAttributes&&Object.keys(g.morphAttributes).length)return 0;mesh.updateMatrixWorld(true);
  const e=mesh.matrixWorld.elements,Y=new Float32Array(pa.count);for(let i=0;i<pa.count;i++)Y[i]=e[1]*pa.getX(i)+e[5]*pa.getY(i)+e[9]*pa.getZ(i)+e[13];
  const ix=g.index,n=ix?ix.count:pa.count,id=k=>ix?ix.getX(k):k;let cross=0;for(let t=0;t<n;t+=3){const a=Y[id(t)]-y,b=Y[id(t+1)]-y,c=Y[id(t+2)]-y;if((a>1e-4||b>1e-4||c>1e-4)&&(a<-1e-4||b<-1e-4||c<-1e-4))cross++}
  if(!cross)return 0;
  const names=Object.keys(g.attributes),A=names.map(nm=>g.attributes[nm]),nv=pa.count,add=[];let nn=nv;
  const vert=(i,j,f)=>{const o=nn++;add.push([i,j,f]);return o};   // a new vertex between i and j at f
  const out=[],grp=g.groups&&g.groups.length?g.groups.map(q=>({s:q.start,c:q.count,m:q.materialIndex,ns:0,nc:0})):null;
  for(let t=0;t<n;t+=3){const v=[id(t),id(t+1),id(t+2)],d=v.map(k=>Y[k]-y),s0=out.length;
   const up=d.map(x=>x>1e-4),dn=d.map(x=>x<-1e-4);if(!(up.some(Boolean)&&dn.some(Boolean))){out.push(...v)}
   else{// rotate so that vertex 0 is alone on its side (the others both on the other side or on the plane)
    let k0=-1;for(let k=0;k<3;k++){const s=Math.sign(d[k]),o1=Math.sign(d[(k+1)%3]),o2=Math.sign(d[(k+2)%3]);if(s!==0&&o1!==s&&o2!==s){k0=k;break}}
    const a=v[k0],b=v[(k0+1)%3],c=v[(k0+2)%3],da=d[k0],db=d[(k0+1)%3],dc=d[(k0+2)%3];
    if(Math.abs(db)<=1e-4){const q=vert(a,c,da/(da-dc));out.push(a,b,q,b,c,q)}
    else if(Math.abs(dc)<=1e-4){const p=vert(a,b,da/(da-db));out.push(a,p,c,p,b,c)}
    else{const p=vert(a,b,da/(da-db)),q=vert(a,c,da/(da-dc));out.push(a,p,q,p,b,c,p,c,q)}}
   if(grp)for(const G of grp)if(t>=G.s&&t<G.s+G.c){if(!G.done){G.ns=s0;G.done=1}G.nc+=out.length-s0}}
  for(let w=0;w<A.length;w++){const at=A[w],sz=at.itemSize,arr=new at.array.constructor((nv+add.length)*sz);arr.set(at.array.subarray(0,nv*sz));
   for(let q=0;q<add.length;q++){const [i,j,f]=add[q];for(let k=0;k<sz;k++)arr[(nv+q)*sz+k]=at.array[i*sz+k]*(1-f)+at.array[j*sz+k]*f}
   g.setAttribute(names[w],new T.BufferAttribute(arr,sz,at.normalized))}
  g.setIndex(new T.BufferAttribute(nv+add.length>65535?new Uint32Array(out):new Uint16Array(out),1));
  if(grp){g.clearGroups();for(const G of grp)g.addGroup(G.ns,G.nc,G.m)}
  g.computeBoundingSphere();g.computeBoundingBox();return cross}

 // ---- built-in materials (MeshBasic, MeshLambert ...) cut too, and fogged
 const patched=new Set();
 function patch(m){if(!m||patched.has(m)||m.isShaderMaterial||m.isRawShaderMaterial)return;patched.add(m);const prev=m.onBeforeCompile;
  m.onBeforeCompile=(sh,rd)=>{if(prev)prev(sh,rd);Object.assign(sh.uniforms,{uCA:LU.uCA,uCM:LU.uCM,uCE:LU.uCE,uFogC:LU.uFogC,uFogD:LU.uFogD,uEye:LU.uEye});
   sh.vertexShader='varying vec3 vS;varying float vMv;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vS=(modelMatrix*vec4(transformed,1.0)).xyz;vMv=0.0;');
   sh.fragmentShader=COL_FS+'\nuniform float uEye;\n'+sh.fragmentShader.replace(/void main\(\)\s*\{/,'void main(){colClip();').replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,uFogC*uEye,fogK()*.3);')};   // (built-in materials here are the glowing ones: signs, screens, lamps -- they shine through)
  m.customProgramCacheKey=()=>'col077';m.needsUpdate=true}

 // ---- debris: the perimeter's panels, instanced (each a box thrown off at its time, falling and turning; landed, it sinks into the dust)
 const PANV=`attribute vec3 iP;attribute vec3 iV;attribute vec4 iT;attribute vec4 iR;attribute vec4 iS;uniform float uT;varying vec3 vN;varying vec2 vU;varying float vA;varying float vF;
vec3 rot(vec3 v,vec3 k,float t){float c=cos(t),s=sin(t);return v*c+cross(k,v)*s+k*dot(k,v)*(1.0-c);}
void main(){float a=uT-iT.x;vA=a;if(a<0.0||a>iT.y+iT.z){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}float aa=min(a,iT.y);
 vec3 p=iP+iV*aa+vec3(0.0,-16.0,0.0)*aa*aa;float an=iR.w*aa,cy=cos(iS.w),sy=sin(iS.w);vec3 l0=position*iS.xyz,n0=normal;l0=vec3(l0.x*cy+l0.z*sy,l0.y,-l0.x*sy+l0.z*cy);n0=vec3(n0.x*cy+n0.z*sy,n0.y,-n0.x*sy+n0.z*cy);vec3 l=rot(l0,iR.xyz,an);vN=rot(n0,iR.xyz,an);vU=uv;vF=normal.z;
 if(a>iT.y)p.y-=(a-iT.y)/iT.z*iS.y*.6;
 gl_Position=projectionMatrix*viewMatrix*vec4(p+l,1.0);}`;
 const PANF=`uniform float uDay;uniform float uEye;uniform vec3 uSun;varying vec3 vN;varying vec2 vU;varying float vA;varying float vF;
void main(){vec3 n=normalize(vN);float l=.35+.65*max(0.0,dot(n,uSun))+.15*max(0.0,n.y);vec3 c=vec3(.74,.74,.73);
 if(abs(vF)>.5){float s=fract(vU.x*3.0);c=(s>.22&&s<.78)?vec3(.8,.8,.79):vec3(.36,.36,.36);if(fract(vU.y*3.0)<.12)c=vec3(.5,.5,.5);}
 c=mix(c,vec3(.62,.58,.52),clamp(vA/6.0,0.0,.7));gl_FragColor=vec4(c*l*(.2+.8*uDay)*uEye,1.0);}`;
 // ---- dust: billows (each its spawn point, velocity and drag, rise, growth), lit from above, light grey-tan
 const DV=`attribute vec4 aB;attribute vec4 aK;uniform float uT;uniform vec3 uWind;varying vec2 vC;varying vec3 vQ;
void main(){float a=uT-aB.x;vC=uv;vQ=vec3(0.0);if(a<0.0||a>aB.y){gl_Position=vec4(2.0,2.0,2.0,1.0);return;}
 float k=aK.x,e=(1.0-exp(-k*a))/k;vec3 p=position+normal*e+vec3(0.0,aK.y,0.0)*a+uWind*a*aK.w;p.y=max(p.y,aB.w);
 float sz=aK.z*(.35+.65*(1.0-exp(-a/2.2)))+a*aK.z*.03;vQ=vec3(a/aB.y,aB.z,a);
 float an=aB.z*6.283+a*(aB.z-.5)*.15,c=cos(an),s=sin(an);vec4 mv=viewMatrix*vec4(p,1.0);mv.xy+=mat2(c,s,-s,c)*uv*sz;gl_Position=projectionMatrix*mv;}`;
 const DF=`uniform float uDay;uniform float uEye;uniform float uA;varying vec2 vC;varying vec3 vQ;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}
void main(){float r=length(vC);if(r>1.0)discard;float n=nz(vC*1.3+vQ.y*37.0)*.7+nz(vC*2.9+vQ.y*91.0)*.3;
 float al=smoothstep(1.0,.15,r+(n-.5)*.7)*uA*smoothstep(0.0,.04,vQ.x)*(1.0-smoothstep(.6,1.0,vQ.x));if(al<.01)discard;
 float sh=.6+.4*clamp(vC.y*.5+.5,0.0,1.0);vec3 c=vec3(.7,.67,.62)*(.8+.3*n)*sh;gl_FragColor=vec4(c*(.18+.82*uDay)*uEye,al);}`;
 function puffMesh(L,o){const n=L.length,P=new Float32Array(n*12),N=new Float32Array(n*12),B=new Float32Array(n*16),K=new Float32Array(n*16),U=new Float32Array(n*8),I=new Uint32Array(n*6);
  L.forEach((q,i)=>{for(let c=0;c<4;c++){const j=i*4+c;P.set(q.p,j*3);N.set(q.v,j*3);B.set([q.t,q.life,q.s,q.gy!=null?q.gy:-1e9],j*4);K.set([q.k,q.rise,q.size,q.w||0],j*4);U.set([c%2?1:-1,c<2?-1:1],j*2)}I.set([i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3],i*6)});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('aB',new T.BufferAttribute(B,4));g.setAttribute('aK',new T.BufferAttribute(K,4));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1));
  const m=new T.ShaderMaterial({uniforms:{uT:{value:-1},uWind:{value:new T.Vector3(6,0,5)},uA:{value:o.a||.8},uDay:LU.uDay,uEye:LU.uEye},vertexShader:DV,fragmentShader:DF,transparent:true,depthWrite:false,side:T.DoubleSide});
  const k=new T.Mesh(g,m);k.frustumCulled=false;k.renderOrder=o.ro||5;return k}
 function panelMesh(L){const bg=new T.BoxGeometry(1,1,1),g=new T.InstancedBufferGeometry();g.index=bg.index;for(const k of ['position','normal','uv'])g.setAttribute(k,bg.attributes[k]);
  const n=L.length,F=(k,sz)=>{const a=new Float32Array(n*sz);L.forEach((q,i)=>a.set(q[k],i*sz));g.setAttribute(k,new T.InstancedBufferAttribute(a,sz))};F('iP',3);F('iV',3);F('iT',4);F('iR',4);F('iS',4);g.instanceCount=n;
  const m=new T.ShaderMaterial({uniforms:{uT:{value:-1},uDay:LU.uDay,uEye:LU.uEye,uSun:{value:new T.Vector3(.48,.84,.25).normalize()}},vertexShader:PANV,fragmentShader:PANF});const k=new T.Mesh(g,m);k.frustumCulled=false;return k}
 // a tower's debris and dust, worked out once
 function debris(K){const F=FACES,pan=[],dust=[],trail=[],cloud=[],c=K.c,yG=BASE.Y2,ang=K.i?TOWER2.RY:0,toW=(x,z)=>K.i?[c.x+x*Math.cos(ang)+z*Math.sin(ang),c.z-x*Math.sin(ang)+z*Math.cos(ang)]:[x,z];
  const H=K.yTop-12;for(let fi=0;fi<4;fi++){const f=F[fi];for(let y=FY(9)+8;y<H;y+=rr(26,40))for(let u=-WH+4;u<WH-4;u+=rr(9,13)){if(r()<.18)continue;
    const loc=FP(f,u,.6),w0=toW(loc[0],loc[1]),n0=K.i?[f.n[0]*Math.cos(ang)+f.n[1]*Math.sin(ang),-f.n[0]*Math.sin(ang)+f.n[1]*Math.cos(ang)]:f.n;
    let tb=bornAt(K,y),p=[w0[0],y,w0[1]];if(y>K.yS)p=pose(K,tb,p);tb+=rr(-.15,.25);if(tb>K.D+.6)continue;
    const big=r()<.55,sx=big?10:rr(3.4,7),sy=big?36:rr(12,26),sz=rr(1.2,1.8),out=rr(10,55)*(y>K.yS?1.2:1),vdn=-Math.min(80,K.a*(tb-K.td))*rr(.2,.7);
    const v=[n0[0]*out+rr(-8,8),vdn+rr(-4,10),n0[1]*out+rr(-8,8)];
    const A=(-v[1]-Math.sqrt(v[1]*v[1]+64*Math.max(0,p[1]-yG-sy*.3)))/-32,land=Math.max(.5,A);
    const axn=[rr(-1,1),rr(-.4,.4),rr(-1,1)],al=Math.hypot(...axn)||1,ry_=Math.atan2(n0[0],n0[1]);
    pan.push({iP:p,iV:v,iT:[tb,land,4,0],iR:[axn[0]/al,axn[1]/al,axn[2]/al,rr(.25,1.6)*(r()<.5?-1:1)],iS:[sx,sy,sz,ry_]});
    // its trail of dust
    if(r()<.6){const nt=big?6:3;for(let j=1;j<=nt;j++){const aj=j*rr(.28,.42);if(aj>land)break;const q=[p[0]+v[0]*aj,p[1]+v[1]*aj-16*aj*aj,p[2]+v[2]*aj];
      trail.push({p:q,v:[v[0]*.08,v[1]*.05,v[2]*.08],t:tb+aj,life:rr(12,26),s:r(),k:.6,rise:rr(.3,1.2),size:rr(20,42),w:.5,gy:yG})}}
    // dust thrown out at the front as it passes
    if(r()<.85)dust.push({p:[p[0]+n0[0]*3,p[1],p[2]+n0[1]*3],v:[n0[0]*rr(45,110)+rr(-14,14),rr(-25,5),n0[1]*rr(45,110)+rr(-14,14)],t:tb+rr(0,.2),life:rr(30,80),s:r(),k:rr(.3,.6),rise:rr(.4,1.6),size:rr(40,85),w:.8,gy:yG})}}
  // the block's foot shrouded: dust all round the front as it goes down
  for(let k=0;k<420;k++){const t=rr(.3,K.D),y=K.crush(t),a=rr(0,6.283),R=WH*rr(.5,1.3),p=[c.x+Math.cos(a)*R,y+rr(-20,40),c.z+Math.sin(a)*R];
   dust.push({p,v:[Math.cos(a)*rr(25,80),rr(-35,5),Math.sin(a)*rr(25,80)],t,life:rr(35,90),s:r(),k:rr(.25,.5),rise:rr(.5,2),size:rr(70,160),w:.8,gy:yG})}
  // the cloud rolling out from the foot, from when the first of it lands
  for(let k=0;k<300;k++){const t=rr(5.5,K.D+6),a=rr(0,6.283),R=WH*rr(.9,1.6),sp=rr(30,90);
   cloud.push({p:[c.x+Math.cos(a)*R,yG+rr(5,60),c.z+Math.sin(a)*R],v:[Math.cos(a)*sp,rr(0,12),Math.sin(a)*sp],t,life:rr(120,420),s:r(),k:rr(.08,.2),rise:rr(.2,1.4),size:rr(60,150),w:1,gy:yG+20})}
  return {pan,dust,trail,cloud}}

 // ---- 1 WTC's core remnant: columns at the core's grid, steel dark with dust, cross pieces here and there; the tall one at the chosen corner
 function spire(){const g=new T.Group(),m=new T.ShaderMaterial({uniforms:{uDay:LU.uDay,uEye:LU.uEye,uSink:{value:-1e9},uSun:{value:new T.Vector3(.48,.84,.25).normalize()}},
   vertexShader:`varying vec3 vN;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
   fragmentShader:`uniform float uDay;uniform float uEye;uniform float uSink;uniform vec3 uSun;varying vec3 vN;varying vec3 vW;void main(){if(vW.y<uSink)discard;vec3 n=normalize(vN);float l=.3+.7*max(0.0,dot(n,uSun));gl_FragColor=vec4(vec3(.34,.32,.3)*l*(.2+.8*uDay)*uEye,1.0);}`});
  const xs=[-66,-57,-48,-39,-30],zs=[-43,-26,-9,9,26,43],top=(x,z)=>{const nw=x==-66&&z==-43;return nw?FY(75):FY(48)+r()*(FY(60)-FY(48))};
  const cols=[];for(const x of xs)for(const z of zs){if(r()<.22&&!(x==-66&&z==-43))continue;const t=top(x,z),b=BASE.Y1;const k=new T.Mesh(new T.BoxGeometry(1.6,t-b,1.6),m);k.position.set(x,(t+b)/2,z);g.add(k);cols.push([x,z,t])}
  for(let k=0;k<60;k++){const a=cols[Math.floor(r()*cols.length)],b=cols.find(q=>(q[0]==a[0]&&Math.abs(q[1]-a[1])<18&&q[1]!=a[1])||(q[1]==a[1]&&Math.abs(q[0]-a[0])<10&&q[0]!=a[0]));if(!b)continue;
   const y=rr(FY(20),Math.min(a[2],b[2])-2),L=Math.hypot(a[0]-b[0],a[1]-b[1]),mm=new T.Mesh(new T.BoxGeometry(L,1.2,.8),m);mm.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);mm.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);g.add(mm)}
  g.visible=false;root.add(g);return {g,m}}

 // ---- after 2 WTC's fall in 1 WTC's lobby: dust over the floors, debris blown in (the user's photo)
 function lobbyDust(){const g=new T.Group(),Y1=BASE.Y1,Y2=BASE.Y2;
  const tex=canvasTex(512,512,(c,w,h)=>{for(let i=0;i<9000;i++){const x=Math.random()*w,y=Math.random()*h;c.fillStyle='rgba('+(170+Math.random()*40|0)+','+(162+Math.random()*36|0)+','+(146+Math.random()*30|0)+','+(.08+.25*Math.random())+')';c.beginPath();c.arc(x,y,1+Math.random()*7,0,7);c.fill()}});
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(6,6);const m=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
  for(const y of [Y1,Y2]){const k=new T.Mesh(new T.PlaneGeometry(2*WH-2,2*WH-2),m);k.rotation.x=-PI/2;k.position.set(0,y+.02,0);k.renderOrder=1;g.add(k)}
  const DB=[MAT.concrete,MAT.steel,BLK_(),MAT.paintW||MAT.concrete],FS=FACES.filter(f=>f.n[1]>.5||f.n[0]>.5);for(let k=0;k<420;k++){const f=FS[r()<.65?0:FS.length-1],u=rr(-96,96),d=rr(-26,-1),q=FP(f,u,d+BASE.DG),y=r()<.5?Y1:Y2;
   const gy=groundAt(q[0],q[1],y+1,.1);if(Math.abs(gy-y)>.3)continue;const s=rr(.15,1.3);const b=new T.Mesh(new T.BoxGeometry(s,rr(.05,.3),s*rr(.4,1)),DB[k%DB.length]);b.position.set(q[0],y+.06,q[1]);b.rotation.set(rr(-.2,.2),rr(0,6.28),rr(-.2,.2));g.add(b)}
  KIT.compact(g);g.visible=false;root.add(g);return {g,m}}
 const BLK_=()=>MAT.handleBlack||MAT.steel;

 let built=false,tp=null,SP=null,LD=null,PH0=null;const X=[],REAL3=!!(T.Box3&&T.InstancedBufferGeometry&&T.InstancedBufferAttribute);   // (the QA's stand-in three.js has neither: no split, no panels there)
 function build(){if(built)return;built=true;const t0=performance.now();
  for(let i=0;i<2;i++)S.push(mk(i));
  // the split, once: every mesh standing across a split's height within its tower's footprint
  scn.updateMatrixWorld(true);let nc=0,nm=0;const b=REAL3?new T.Box3():null;
  if(REAL3)scn.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();b.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
   for(const K of S){if(b.max.x<K.c.x-WH-4||b.min.x>K.c.x+WH+4||b.max.z<K.c.z-WH-4||b.min.z>K.c.z+WH+4)continue;if(b.min.y<K.yS&&b.max.y>K.yS){const n=splitAt(o,K.yS);if(n){nc+=n;nm++}}}
   const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)patch(m)});
  // the debris and dust
  for(const K of S){const D=debris(K),pm=REAL3?panelMesh(D.pan):null,dm=puffMesh(D.dust,{a:.75}),tm=puffMesh(D.trail,{a:.7}),cm=puffMesh(D.cloud,{a:.55,ro:6});if(pm)root.add(pm);root.add(dm,tm,cm);X.push({K,pm,dm,tm,cm,n:{pan:D.pan.length,dust:D.dust.length,trail:D.trail.length,cloud:D.cloud.length}})}
  SP=spire();LD=lobbyDust();
  // the spire's fall: dust off it
  {const L=[];for(let k=0;k<120;k++){const y=rr(FY(10),FY(70)),t=S[0].D+1+rr(0,3.5)+(FY(75)-y)/400;L.push({p:[rr(-68,-28),y,rr(-45,45)],v:[rr(-20,20),rr(-30,-5),rr(-20,20)],t,life:rr(30,70),s:r(),k:.5,rise:rr(.2,1),size:rr(30,70),w:.8,gy:BASE.Y2})}
   SP.dust=puffMesh(L,{a:.75});root.add(SP.dust)}
  // the tower's solids
  PH0=W.PH.filter(o=>S.some(K=>Math.max(Math.abs(o.cx-K.c.x),Math.abs(o.cz-K.c.z))<WH+5&&o.y1>Y_END()+1)).map(o=>({o,y0:o.y0,y1:o.y1,i:Math.abs(o.cx)<WH+5&&Math.abs(o.cz)<WH+5?0:1}));
  COL.stats={split:nc,meshes:nm,ms:Math.round(performance.now()-t0),ph:PH0.length,debris:X.map(x=>x.n)}}

 // ---- the clock
 const supply=t=>{const s=t-CUT0;if(s<0)return 1;if(s>=CUTF)return 0;return [1,.15,.9,.05,.7,0,.6,0,.3,0][Math.min(9,Math.floor(s/CUTF*10))]};   // the flicker, then nothing
 const cutDone=t=>t>=CUT0+CUTF;
 const inT1=()=>Math.max(Math.abs(P.x),Math.abs(P.z))<WH+.5&&Math.abs(P.x)+Math.abs(P.z)<K+2;
 const fogOut=s=>s<4?0:s<18?(s-4)/14:Math.exp(-(s-18)/420)*.92+.08*Math.exp(-(s-18)/1500);   // the cloud's thickness, 0..1
 // where the cloud is: rolling out from the foot (its reach r, its top h, growing, then settling) -- in it, the fog; outside it, its billows are what is seen
 const cloudIn=(s,d,y)=>{if(s<4)return 0;const R=WH*1.3+1100*(1-Math.exp(-(s-4)/40)),H=(140+420*(1-Math.exp(-(s-4)/18)))*Math.exp(-Math.max(0,s-240)/900);const a=Math.min(1,Math.max(0,(R-d)/180)),b=Math.min(1,Math.max(0,(H-y)/120));return a*b};
 let phOff=[false,false],skyF=false;const PHS=[null,null];
 function step(t){if(!built)return;const live=tp!=null&&t>tp&&t-tp<1.5,t_=tp;tp=t;
  let fogD=0,fogK=0,dimK=1;
  for(let n=0;n<2;n++){const K=S[n],s=t-K.T0,on=s>=0,A=LU.uCA.value[n],B=LU.uCB.value[n],R=LU.uCR.value[n],M_=LU.uCM.value[n],E=LU.uCE.value[n];
   if(!on){A.set(0,0,0,0);M_.set(0,0,-1,0)}
   else{A.set(1,K.yS,K.drop(s),K.crush(s));B.set(K.piv[0],K.piv[1],K.piv[2],0);R.set(K.ax[0],K.ax[1],K.ax[2],K.th(s));M_.set(K.c.x,K.c.z,WH+5,0);E.set(K.eat(s),FY(110)+10,K.mast(s),0)}
   const x=X[n];for(const m of [x.pm,x.dm,x.tm,x.cm])if(m){m.material.uniforms.uT.value=s;m.visible=on&&s<900}
   // the fire and smoke of the impact: the flames gone with the front, the plume thinning
   {const fx=DAY.fx()[n];if(fx&&fx.g){if(!fx.a0)fx.a0=fx.g.children.map(c=>c.material&&c.material.uniforms&&c.material.uniforms.uA?c.material.uniforms.uA.value:null);
     fx.g.children.forEach((c,j)=>{const L=fx.a0[j]!=null&&j==1?40:2;if(fx.a0[j]!=null)c.material.uniforms.uA.value=fx.a0[j]*(!on?1:Math.max(0,1-s/L));c.visible=!(on&&s>L)})}}
   // the solids where it stood
   const off=on&&s>K.D;if(off!==phOff[n]){phOff[n]=off;
    if(off){PHS[n]=W.PH.filter(o=>Math.max(Math.abs(o.cx-K.c.x),Math.abs(o.cz-K.c.z))<WH+5&&o.y1>Y_END()+1).map(o=>({o,y0:o.y0,y1:o.y1}));for(const q of PHS[n]){q.o.y0=-9999;q.o.y1=-9998}}   // (taken as they are then: some are made after the build)
    else{for(const q of PHS[n]||[]){q.o.y0=q.y0;q.o.y1=q.y1}PHS[n]=null}}
   // the cloud out of doors
   if(on){const k=fogOut(s),d=Math.hypot(cam.position.x-K.c.x,cam.position.z-K.c.z),inn=cloudIn(s,d,cam.position.y);fogK=Math.max(fogK,k*inn);dimK=Math.min(dimK,1-.85*k*inn)}
   // killed: in it, or near it, as it falls
   if(!P.god&&!DAY.isDead()&&on&&s<K.D+6){const inside=n?Math.max(Math.abs(P.x-K.c.x),Math.abs(P.z-K.c.z))<WH+12:inT1()&&P.y>BASE.Y1-12,d=Math.hypot(P.x-K.c.x,P.z-K.c.z);
    if(inside&&(n||K.crush(s)<P.y+14||P.y>K.yS-30))DAY.kill(t);else if(!inside&&!(n&&inT1())&&d<WH+330&&s>4.5)DAY.kill(t)}
   // the sound, and the ground shaking
   if(live&&t_<K.T0&&t>=K.T0){const d=Math.hypot(cam.position.x-K.c.x,cam.position.y-(K.yS*.5),cam.position.z-K.c.z),ins=inT1()&&!P.god;AUD.collapse(d/1125,Math.min(1,900/(d+300)),ins,K.D);DAY.quake(ins?.08:.05,ins?.06:0,d/1125+2,K.D)}}
  // 1 WTC's core remnant
  {const K=S[0],s=t-K.T0,sf=s-(K.D+1);SP.g.visible=s>=0&&sf<8.5;if(SP.g.visible){const dr=sf<0?0:.5*28*sf*sf;SP.g.position.y=-dr;SP.g.rotation.z=sf<0?0:-.05*Math.min(1,sf/2);SP.m.uniforms.uSink.value=BASE.Y1+.5}
   SP.dust.material.uniforms.uT.value=s;SP.dust.visible=s>=0&&s<900}
  // in 1 WTC after 2 WTC's fall: the dust in, the floors covered, the light down
  {const s=t-TC[1],s1=t-TC[0],k=s<8?0:Math.min(1,(s-8)/20);LD.g.visible=s>=10&&s1<0;LD.m.opacity=Math.min(.85,Math.max(0,(s-10)/40)*.85);
   if(k>0&&s1<0&&inT1()&&!P.god&&P.y<FY(9)){const kk=k*(Math.exp(-(s-28)/600)*.75+.25);fogD=Math.max(fogD,.045*kk);fogK=Math.max(fogK,kk*.9)}}
  // the fog: out of doors the cloud, in 1 WTC's lobby the dust that came in (the haze of the impact's smoke, set by DMG, kept if thicker)
  if(fogK>0){const D=Math.max(fogD,.035*fogK);if(D>LU.uFogD.value){const E=LIGHT.here(),e=(E[0]+E[1]+E[2])/3,fl=LU.uFloorL.value,Lm=fl+(1-fl)*(1-Math.exp(-LU.uExpo.value*e));
    const lv=Math.max(Lm,.25*LU.uDay.value);LU.uFogD.value=D;LU.uFogC.value.set(.56*lv,.53*lv,.48*lv)}}
  LIGHT.dust(dimK);
  // the sky behind the cloud
  if(fogK<.01){if(skyF){skyF=false;scn.background.copy(SKY0)}}else{skyF=true;const v=LU.uFogC.value,e=LU.uEye.value;scn.background.copy(SKY0).lerp(new T.Color(Math.min(1,v.x*e),Math.min(1,v.y*e),Math.min(1,v.z*e)),Math.min(1,fogK*1.1))}
 }
 return {build,step,supply,cutDone,cutAt:()=>CUT0,S,X,TC,TILT2,SPIRE,stats:null,spire:()=>SP,lobby:()=>LD,pose,bornAt}})();
