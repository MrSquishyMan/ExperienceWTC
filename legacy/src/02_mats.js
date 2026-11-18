// ---------------------------------------------------------------------------------------------------------------
// MATERIALS.  Procedural, seeded, tileable textures painted per pixel.  A material's userData.u = how many feet one
// texture repeat covers; the geometry builder sets UVs in feet, so every surface shows its material at true scale.
// Textures only give a material its look -- every object, edge and opening is real geometry.
// ---------------------------------------------------------------------------------------------------------------
const TX=(()=>{
 const hash=(x,y,s)=>{let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
 const vnoise=(x,y,p,s)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf),w=(a,b)=>hash(((a%p)+p)%p,((b%p)+p)%p,s);
  return w(xi,yi)*(1-u)*(1-v)+w(xi+1,yi)*u*(1-v)+w(xi,yi+1)*(1-u)*v+w(xi+1,yi+1)*u*v};
 const fbm=(x,y,p,o,s)=>{let a=0,amp=.5,f=1;for(let i=0;i<o;i++){a+=amp*vnoise(x*f,y*f,p*f,s+i);amp*=.5;f*=2}return a};
 const paint=(W,H,fn)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),d=im.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const r=fn(x/W,y/H,x,y),i=(y*W+x)*4;d[i]=Math.max(0,Math.min(255,r[0]));d[i+1]=Math.max(0,Math.min(255,r[1]));d[i+2]=Math.max(0,Math.min(255,r[2]));d[i+3]=255}
  g.putImageData(im,0,0);return c};
 const tex=c=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
 return{hash,vnoise,fbm,paint,tex,
  // eggshell paint over gypsum board: a faint roller stipple
  plaster:(S,base,k)=>paint(S,S,(u,v,x,y)=>{const n=(fbm(u*16,v*16,16,3,7)-.5)*k+(hash(x,y,3)-.5)*k*.35;return[base[0]+n,base[1]+n,base[2]+n]}),
  // loop-pile carpet: fibre noise plus a small tonal tweed
  carpet:(S,base,o)=>{o=o||{};return paint(S,S,(u,v,x,y)=>{const f=(hash(x,y,11)-.5)*(o.fib||16),w=(fbm(u*32,v*32,32,2,5)-.5)*(o.wv||10);return[base[0]+f+w,base[1]+f+w,base[2]+f+w*1.1]})},
  // 2' x 4' fissured mineral-fibre lay-in tile (one texture = one tile); the grid tee is a separate geometric member, not painted
  ceilTile:(S)=>paint(S,S*2,(u,v,x,y)=>{let n=(fbm(u*10,v*20,10,3,21)-.5)*14;if(hash(x>>1,y>>1,4)<.06)n-=26*hash(x,y,9);return[236+n,234+n,226+n]}),
  // honed marble with soft veins
  marble:(S,base,vc,o)=>{o=o||{};return paint(S,S,(u,v,x,y)=>{const t=fbm(u*4,v*4,4,5,o.seed||13),vn=Math.abs(Math.sin((u*2+v*3+t*4)*PI*(o.f||1)));let k=Math.pow(1-vn,14)*(o.vein||.9);const n=(fbm(u*24,v*24,24,2,17)-.5)*8;
   return[base[0]*(1-k)+vc[0]*k+n,base[1]*(1-k)+vc[1]*k+n,base[2]*(1-k)+vc[2]*k+n]})},
  // verde antique breccia (the sky lobby's walls, the shuttle cabs): near-black green ground broken into angular clasts by a net of
  //   white / pale-green veins (the cell edges of a warped point field), mottled greener clasts, fine calcite threads
  verde:(S,seed)=>{const sd=seed||91,cells=(N,k)=>{const p=[];for(let i=0;i<N;i++)p.push([hash(i,1,sd+k),hash(i,2,sd+k),hash(i,3,sd+k)]);return p},A=cells(70,0),B=cells(260,7);
   const vor=(pts,wu,wv)=>{let d1=9,d2=9,k1=0,k2=0;for(let i=0;i<pts.length;i++){let dx=pts[i][0]-wu,dy=pts[i][1]-wv;dx-=Math.round(dx);dy-=Math.round(dy);const d=dx*dx+dy*dy;if(d<d1){d2=d1;k2=k1;d1=d;k1=i}else if(d<d2){d2=d;k2=i}}return[Math.sqrt(d2)-Math.sqrt(d1),k1,k2]};
   return paint(S,S,(u,v,x,y)=>{const wu=u+(fbm(u*4,v*4,4,4,92)-.5)*.12,wv=v+(fbm(u*4+7,v*4,4,4,93)-.5)*.12;
    const [e1,k1,j1]=vor(A,wu,wv),[e2,k2,j2]=vor(B,wu+.013,wv),ev=hash(Math.min(k1,j1),Math.max(k1,j1),sd+3),w1=ev<.62?Math.max(0,1-e1/(.002+.009*ev*fbm(u*11,v*11,11,2,94))):0,
     w2=hash(Math.min(k2,j2),Math.max(k2,j2),sd+4)<.3?Math.max(0,1-e2/.0018)*.7:0;
    const thread=Math.pow(Math.max(0,1-Math.abs(Math.sin((u*7+v*3+fbm(u*8,v*8,8,4,95)*6)*PI))*30),2)*.35,g=A[k1][2],h2=B[k2][2],m=(fbm(u*20,v*20,20,4,96)-.5)*22,n=(hash(x,y,97)-.5)*5;
    const tone=g<.25?.45:g>.85?1.5:1,bg=[(12+g*10+h2*5)*tone+m*.35+n,(22+g*22+h2*10)*tone+m*.8+n,(18+g*11+h2*5)*tone+m*.5+n],w=Math.min(.92,w1*.95+w2*.6+thread);
    return[bg[0]*(1-w)+196*w,bg[1]*(1-w)+214*w,bg[2]*(1-w)+200*w]})},
  // travertine veneer: one texture = one 4' x 4' area of two 2'-high slabs; fine horizontal veining, small pits, hairline joints
  travertine:(S)=>paint(S,S,(u,v,x,y)=>{const b=(fbm(u*2,v*18,2,4,31)-.5)*16,n=(hash(x,y,5)-.5)*5,p=fbm(u*48,v*96,48,2,33)>.78?-16:0,j=(u<.004||v%.5<.004)?-30:0;return[214+b+n+p+j,203+b+n+p+j,180+b*.8+n+p+j]}),
  // square tile with grout joints: n tiles per texture, grout width g (fraction of a tile), per-tile tone variation k
  tile:(S,n,base,grout,g,k)=>paint(S,S,(u,v,x,y)=>{const fu=u*n%1,fv=v*n%1,tx=Math.floor(u*n),ty=Math.floor(v*n);if(fu<g/2||fu>1-g/2||fv<g/2||fv>1-g/2)return grout;
   const t=(hash(tx,ty,71)-.5)*k,f=(hash(x,y,72)-.5)*5;return[base[0]+t+f,base[1]+t+f,base[2]+t+f]}),
  // vinyl (asbestos) composition tile with chips; n tiles per texture
  vct:(S,base,n)=>paint(S,S,(u,v,x,y)=>{const tx=Math.floor(u*n),ty=Math.floor(v*n),tt=(hash(tx,ty,41)-.5)*10,c=hash(x>>1,y>>1,43)<.08?-30:0,j=(u*n%1<.01||v*n%1<.01)?-18:0,e=(hash(x,y,44)-.5)*8;return[base[0]+tt+c+e+j,base[1]+tt+c+e+j,base[2]+tt+c+e+j]}),
  // sealed (dustproofed) smooth concrete: soft mottling, no aggregate
  concrete:(S,base)=>paint(S,S,(u,v,x,y)=>{const n=(fbm(u*6,v*6,6,4,81)-.5)*22+(hash(x,y,82)-.5)*4;return[base[0]+n,base[1]+n,base[2]+n]}),
  // milled aluminium: fine streaks along the grain (vertical: streaks run up the texture's v), faint long waves
  milled:(S,base,vert)=>paint(S,S,(u,v,x,y)=>{const a=vert?u:v,b=vert?v:u,n=(vnoise(a*S*.5,b*3,S*.5,91)-.5)*10+(vnoise(a*6,b*2,6,92)-.5)*6+(hash(x,y,93)-.5)*3;return[base[0]+n,base[1]+n,base[2]+n]}),
  // straight-grain wood veneer (grain along the texture's v)
  wood:(S,base)=>paint(S,S,(u,v,x,y)=>{const g=Math.pow(Math.sin((u*36+fbm(u*3,v*3,3,3,61)*1.4)*PI)*.5+.5,3),n=(hash(x,y,62)-.5)*4;return[base[0]-g*18+n,base[1]-g*13+n,base[2]-g*8+n]}),
 }})();
// LIT MATERIALS.  Every surface is drawn by one shader (two programs: with / without a texture) that lights it per pixel on the
// GPU from the light grid 11_light.js traces (shared tables in LU):
//   floor     the pixel finds its built floor (slab heights; a sunken machine room's floor reaches lower inside its own room)
//   probes    the floor's light grid round the pixel (1 ft, five levels), sampled a few inches out along its normal: only probes
//             on its own side of a wall count (each probe knows which neighbours it can see); the light from the direction the
//             surface faces (ambient cube) -- electric and daylight apart (the daylight follows the clock), plus the bounce
//   strobes   the 'flash:' fixtures listed in its plan cell, per pixel
//   else      a floor not built inside: the daylight from the glass (smooth falloff with depth); outside the glass line: the sky
//   output    tone-mapped (1 - e^-kx) x eye adaptation
// u = how many feet one texture repeat covers (the builders set UVs in feet).  vertexColors:false = an unlit material that shows
// its own colour (lamp lenses, glass, exit-sign legends).
const LU={uLB:{value:[...Array(16)].map(()=>new T.Vector4(1e9,1e9,-1e9,-1e9))},uLY:{value:[...Array(16)].map(()=>new T.Vector4(-1e9,0,0,0))},uLP:{value:[...Array(16)].map(()=>new T.Vector4(1,1,1,2))},uLD:{value:[...Array(16)].map(()=>new T.Vector4(1,0,0,0))},tSlc:{value:null},
 uFloorDR:{value:[...Array(32)].map(()=>new T.Vector4())},uNF:{value:0},
 tV0:{value:null},tV1:{value:null},tV2:{value:null},tV3:{value:null},uVA:{value:new T.Vector2(1,1)},
 tCell:{value:null},uCell:{value:new T.Vector4()},tIdx:{value:null},tLight:{value:null},tCirc:{value:null},uTex:{value:new T.Vector4()},uTex2:{value:new T.Vector4()},
 uExpo:{value:2.6},uFloorL:{value:.035},uEye:{value:1},uDay:{value:1},uRoofY:{value:1e9},uCrownY:{value:1e9},uR110:{value:new T.Vector4(1e9,1e9,1e9,0)},uLvY:{value:[0,0,0,0,0,0]}};
const LIT_VS=`varying vec3 vW;varying vec3 vN;varying vec2 vUv;
void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vN=mat3(modelMatrix)*normal;vUv=uv;
 gl_Position=projectionMatrix*viewMatrix*wp;}`;
const LIT_FS=`uniform vec3 diffuse;uniform sampler2D tMap;uniform vec3 uEmit;
uniform vec4 uLB[16];uniform vec4 uLY[16];uniform vec4 uLP[16];uniform vec4 uLD[16];uniform sampler2D tSlc;uniform vec4 uFloorDR[32];uniform float uNF;
uniform sampler2D tV0;uniform sampler2D tV1;uniform sampler2D tV2;uniform sampler2D tV3;uniform vec2 uVA;
uniform sampler2D tCell;uniform vec4 uCell;uniform sampler2D tIdx;uniform sampler2D tLight;uniform sampler2D tCirc;uniform vec4 uTex;uniform vec4 uTex2;
uniform float uExpo;uniform float uFloorL;uniform float uEye;uniform float uDay;uniform float uRoofY;uniform float uCrownY;uniform vec4 uR110;uniform float uLvY[6];
varying vec3 vW;varying vec3 vN;varying vec2 vUv;
vec4 at1(sampler2D t,float i,float w,float h){float y=floor(i/w);return texture2D(t,vec2((i-y*w+.5)/w,(y+.5)/h));}
float lamp(vec3 p,vec3 n,vec4 e0,vec4 e1,vec4 e3){float lh=length(e1.xyz),aa=dot(e1.xyz,e1.xyz);vec3 q=aa>0.0?e0.xyz+e1.xyz*clamp(dot(p-e0.xyz,e1.xyz)/aa,-1.0,1.0):e0.xyz;
 vec3 dv=q-p;float d2=dot(dv,dv),R2=e0.w*RANGE;if(d2>=R2)return 0.0;float dd=sqrt(d2);vec3 l=dv/max(dd,1e-4);float cr=dot(n,l);if(cr<=0.0)return 0.0;
 float m=floor(e1.w),b=e1.w-m,ce=dot(e3.xyz,e3.xyz)>.5?b+(1.0-b)*pow(max(dot(-l,e3.xyz),0.0),m):1.0,g=lh>0.0?(dd/lh)*atan(lh/max(dd,1e-3)):1.0,x=d2/R2,w=1.0-x*x;
 return e0.w*ce*cr*g*w*w/(d2+CORE2);}
float bit(float v,float b){return mod(floor(v/b),2.0);}
void main(){
 vec4 base=vec4(diffuse,1.0);
#ifdef HAS_MAP
 base*=texture2D(tMap,vUv);
#endif
 vec3 N=normalize(vN);vec3 L;float slot=-1.0;vec4 lb=vec4(0.0),ly=vec4(0.0),lp=vec4(1.0),ld=vec4(1.0);
 // (round 074) the layer of light the point belongs to: the first whose box holds it (a face looking down: the storey under it)
 float dIn0=min(WHP-max(abs(vW.x),abs(vW.z)),(KP-abs(vW.x)-abs(vW.z))*.70710678);
 for(int k=0;k<16;k++){if(float(k)>=uNF)break;vec4 b=uLB[k];if(vW.x<b.x||vW.x>=b.z||vW.z<b.y||vW.z>=b.w)continue;if(uLD[k].z>0.0&&dIn0>uLD[k].z)continue;vec4 yy=uLY[k];vec4 ra=uFloorDR[2*k];vec4 rb=uFloorDR[2*k+1];
  float dk=(vW.x>ra.x&&vW.x<ra.z&&vW.z>ra.y&&vW.z<ra.w)||(vW.x>rb.x&&vW.x<rb.z&&vW.z>rb.y&&vW.z<rb.w)?yy.z:0.34;
  bool ok=N.y<-.5?(vW.y+.05>=yy.x&&vW.y+.05<yy.x+yy.y):(vW.y+.03>=yy.x-dk&&vW.y+.03<yy.x+yy.y);if(ok){slot=float(k);lb=b;ly=yy;lp=uLP[k];ld=uLD[k];break;}}   // (round 074: a floor lying on the line between two layers belongs to the one over it -- without the 0.03' it flipped pixel by pixel)
 float mx=max(abs(vW.x),abs(vW.z)),sx=abs(vW.x)+abs(vW.z);   // 110 (under the L at the facade, under the ring slab inside the curb): a room
 bool in110=vW.y>uR110.x&&((vW.y<uR110.y+.2&&mx<WHP+.62&&sx<KP+1.47)||((vW.y<uR110.z||(vW.y<uRoofY+10.5&&normalize(vN).y<-.5))&&mx<WHP+uR110.w+.1));   // (its ceiling: everything facing down under the roof)
 bool belowPlaza=vW.y<29.7&&max(abs(vW.x),abs(vW.z))<WHP+25.0&&(vW.x>-20.0||(vW.x>-52.0&&vW.z<0.0&&vW.y<17.3&&-vW.z<WHP+15.5));   // (the concourse level's rooms beyond the glass line -- the mall's edge, the subgrade lobby, the openings: inside, not outdoors)
 bool outd=!in110&&!belowPlaza&&(max(abs(vW.x),abs(vW.z))>WHP+.62||abs(vW.x)+abs(vW.z)>KP+1.47+(vW.y<87.6?.6:0.0)||vW.y>uRoofY||(vW.y>uCrownY&&(max(abs(vW.x),abs(vW.z))>WHP-4.6||abs(vW.x)+abs(vW.z)>KP-6.2)));   // (110's room under the plenum slab is inside)   // (the crown over the 107 head: its band, fascia and roof panels are all outdoors)
 // (round 074b: the MERs' walkways and 110 are layers of light now -- their own branches gone)
 if(slot<-.5&&outd){L=vec3(.78+.22*max(0.0,dot(N,vec3(.48,.84,.25)))+.08*max(0.0,N.y))*uDay;}       // the outdoors: the sky
 else if(belowPlaza&&slot<0.0){L=vec3(uFloorL+(1.0-uFloorL)*(1.0-exp(-uExpo*.04)));}                                  // under the plaza beyond every layer: a dim interior
 else if(slot<0.0){                                                                         // a floor not built inside: daylight from the glass
  float ax=WHP-abs(vW.x),az=WHP-abs(vW.z),ac=(KP-abs(vW.x)-abs(vW.z))*.70710678,dF=max(0.0,min(ax,min(az,ac)));
  vec2 w=ax<=az&&ax<=ac?vec2(sign(vW.x),0.0):(az<=ac?vec2(0.0,sign(vW.z)):vec2(sign(vW.x),sign(vW.z))*.70710678);
  float d=(.22*exp(-dF/10.0)+.07*exp(-dF/35.0)+.025)*(.6+.4*max(0.0,dot(N.xz,w)));L=vec3(uFloorL+(1.0-uFloorL)*(1.0-exp(-uExpo*d)))*uDay;}
 else{
  vec3 s=vW+N*VOFF;s.xz+=PUSH;
  vec2 c=(s.xz-lb.xy)/lp.x-.5,i0=floor(c),f=c-i0,ao=step(.5,f),nxz=lp.yz;
  float lv=clamp((s.y-ly.w)/ld.x,0.0,lp.w-1.0),l0=min(floor(lv),lp.w-2.0),fl=lv-l0;
  vec3 cp=vec3(0.0),cm=vec3(0.0),dp=vec3(0.0),dm=vec3(0.0);float bE=0.0,bD=0.0,ws=0.0;
  for(int li=0;li<2;li++){float lay=l0+float(li),wl=li==0?1.0-fl:fl;vec4 so=texture2D(tSlc,vec2((slot*64.0+lay+.5)/1024.0,.5));
   vec2 ac=clamp(i0+ao,vec2(0.0),nxz-1.0);float fa=floor(texture2D(tV3,(so.xy+ac+.5)/uVA).r*255.0+.5),va=mod(fa,2.0);
   for(int k=0;k<4;k++){vec2 o=vec2(mod(float(k),2.0),floor(float(k)/2.0)),cc=clamp(i0+o,vec2(0.0),nxz-1.0),uv=(so.xy+cc+.5)/uVA;
    vec4 t3=texture2D(tV3,uv);float fc=floor(t3.r*255.0+.5),w=(o.x>.5?f.x:1.0-f.x)*(o.y>.5?f.y:1.0-f.y)*wl*(mod(fc,2.0)>.5?1.0:.001);vec2 dd=o-ao;
    if(va>.5){if(dd.x>.5&&bit(fa,2.0)<.5)w*=.001;if(dd.x<-.5&&bit(fa,4.0)<.5)w*=.001;if(dd.y>.5&&bit(fa,8.0)<.5)w*=.001;if(dd.y<-.5&&bit(fa,16.0)<.5)w*=.001;}   // only probes it can see
    vec4 t0=texture2D(tV0,uv),t1=texture2D(tV1,uv),t2=texture2D(tV2,uv);t0*=t0;t1*=t1;t2*=t2;t3*=t3;
    cp+=w*vec3(t0.r,t0.b,t1.r);cm+=w*vec3(t0.g,t0.a,t1.g);dp+=w*vec3(t1.b,t2.r,t2.b);dm+=w*vec3(t1.a,t2.g,t2.a);bE+=w*t3.g;bD+=w*t3.b;ws+=w;}}
  float iw=VMAX/max(ws,1e-6);vec3 n2=N*N,sp=step(0.0,N);
  float eE=(dot(n2,mix(cm,cp,sp))+bE)*iw,eD=(dot(n2,mix(dm,dp,sp))+bD)*iw;
  L=eE*vec3(1.0,.955,.89)+eD*vec3(.92,.96,1.0)*uDay;
  if(ld.y>.5&&outd){float eb=min(min(vW.x-lb.x,lb.z-vW.x),min(vW.z-lb.y,lb.w-vW.z));if(eb<8.0)L=mix(vec3(.78+.22*max(0.0,dot(N,vec3(.48,.84,.25)))+.08*max(0.0,N.y))*uDay,L,max(0.0,eb)/8.0);}   // (a sky layer's edge out of doors: into the open sky beyond it)
  // the strobes and the cars' open doors
  vec2 cq=clamp(floor((vW.xz-uCell.x)/uCell.y),0.0,uCell.z-1.0);vec4 cl=at1(tCell,slot*uCell.z*uCell.z+cq.y*uCell.z+cq.x,uCell.w,uTex2.w);
  for(int i=0;i<MAXC;i++){if(float(i)>=cl.y)break;float li=at1(tIdx,cl.x+float(i),uTex2.x,uTex2.y).r*4.0;
   vec4 e2=at1(tLight,li+2.0,uTex.x,uTex.y);if(at1(tCirc,e2.w,uTex.z,uTex.w).r<.5)continue;
   vec4 e0=at1(tLight,li,uTex.x,uTex.y),e1=at1(tLight,li+1.0,uTex.x,uTex.y),e3=at1(tLight,li+3.0,uTex.x,uTex.y);L+=e2.rgb*lamp(vW,N,e0,e1,e3);}
  L=uFloorL+(1.0-uFloorL)*(1.0-exp(-uExpo*L));}
#ifdef CUT
 if(base.a<.06)discard;gl_FragColor=vec4((L*base.rgb+uEmit)*uEye,base.a);
#else
 gl_FragColor=vec4((L*base.rgb+uEmit)*uEye,1.0);
#endif
}`;   // uEmit: a faint glow of its own (photoluminescent paint), seen when the lights are out
const LIT_DEF={VOFF:'0.45',PUSH:'vec2(0.0)',MAXC:16,RANGE:'30.0',CORE2:'2.0',VMAX:'4.0',WHP:WH.toFixed(3),KP:K.toFixed(3)};
const MAT={};
function litMat(key,color,map,u){const m=new T.ShaderMaterial({uniforms:Object.assign({diffuse:{value:new T.Color(color)},tMap:{value:map},uEmit:{value:new T.Color(0,0,0)}},LU),defines:Object.assign(map?{HAS_MAP:''}:{},LIT_DEF),
  vertexShader:LIT_VS,fragmentShader:LIT_FS});m.userData={u:u||4,key,lit:true};return m}
// a face set back behind a wall's face (the hoistway doors and their frame in a stone surround): looks up its light 1'-5" out from the
// wall along n, the entrance's outward normal (one variant per material and direction)
const deepMat=(m,n)=>{if(!m.isShaderMaterial)return m;const k=Math.round(n[0])+','+Math.round(n[1]),D=m.userData.deep||(m.userData.deep={});
 return D[k]||(D[k]=Object.assign(new T.ShaderMaterial({uniforms:m.uniforms,defines:Object.assign({},m.defines,{PUSH:'vec2('+(n[0]*1.4).toFixed(2)+','+(n[1]*1.4).toFixed(2)+')'}),
  vertexShader:m.vertexShader,fragmentShader:m.fragmentShader}),{userData:{u:m.userData.u,key:m.userData.key+'@'+k,lit:true}}))};
const texMat=(key,tex)=>MAT[key]||(MAT[key]=litMat(key,0xffffff,tex,4));                      // a printed face (signs, directories)
const mat=(key,color,map,u,o)=>MAT[key]=o&&o.vertexColors===false?Object.assign(new T.MeshBasicMaterial(Object.assign({color,map:map?TX.tex(map):null},o)),{userData:{u:u||4,key,base:new T.Color(color)}})
 :litMat(key,color,map?TX.tex(map):null,u);

// --- the palette used so far (floor 82); every later area adds its own
mat('paint',0xffffff,TX.plaster(256,[236,232,220],10),8);
mat('paintCore',0xffffff,TX.plaster(256,[228,224,212],10),8);
mat('paintSky',0xffffff,TX.plaster(256,[182,206,178],8),8);        // the sky lobby's ends: a light green paint
mat('paintW',0xffffff,TX.plaster(256,[244,243,238],6),8);         // white paint (restroom band above the tile, drywall ceilings)
mat('carpet',0xffffff,TX.carpet(256,[92,96,104]),6);
mat('carpetLt',0xffffff,TX.carpet(256,[168,166,160]),6);          // carpet inlay: light diamond
mat('carpetDk',0xffffff,TX.carpet(256,[52,52,56]),6);             // carpet inlay: dark diamond
mat('ceilTile',0xffffff,TX.ceilTile(128),4);                      // lay-in tile face; the grid tees are separate members
mat('grid',0xe9e7e0);                                             // ceiling grid tees, trim angles, seams
mat('steel',0xa9adb1);                                            // smooth metallic gray: elevator doors + frames, hardware, kick plates
mat('frame',0x8b8f93);                                            // painted hollow-metal door frames
mat('seam',0x8c9196);                                             // extruded aluminium glazing frame (the seam around each pane)
mat('mirrorSS',0xdadde0);                                         // cast stainless, buffed (hall button plates)
mat('sandblast',0x9c9fa2);                                        // sandblasted stainless groove
mat('acrylic',0xfbf8f0);                                          // translucent acrylic call buttons
mat('doorTenant',0xe6dcc4);                                       // typical tenant door: cream
mat('louver',0x6c6a64);                                           // restroom door louver blades
mat('base',0x2a2a2c);                                             // vinyl cove base
mat('vct',0xffffff,TX.vct(256,[178,172,160],4),3);                // 9" vinyl asbestos tile (freight lobby)
mat('concrete',0xffffff,TX.concrete(256,[170,170,166]),10);       // sealed concrete floors (closets, plenums, stairs)
mat('floorTile',0xffffff,TX.tile(256,2,[66,68,72],[44,45,48],.025,10),2);   // restroom floors: dark 12" tile
mat('tileW',0xffffff,TX.tile(256,4,[240,240,236],[206,206,200],.03,4),2);    // restroom walls: white 6" tile
mat('tileTrim',0x1d1d1f);                                         // dark trim course at the top of the wall tile
mat('slab',0x9a9d9f);                                             // exposed concrete
mat('alum',0xffffff,TX.milled(256,[198,202,205],true),3);         // column covers / corner panels outside: milled aluminium, grain vertical
mat('spandrel',0xffffff,TX.milled(256,[128,132,136],false),4);    // spandrel panels: darker milled aluminium, grain horizontal
mat('cladSeam',0x9a9ea2);                                         // panel joints in the aluminium cladding (a little darker than the cover)
mat('lip',0x3a3c3f);                                              // dark gutter / sill-casing lip along each spandrel's top and bottom
mat('fireproof',0xffffff,TX.concrete(128,[206,206,201]),2);       // spray-fireproofed structural steel (off-white, mottled)
mat('deck',0xffffff,TX.concrete(128,[176,176,172]),3);           // fluted metal deck under the slab, sprayed
mat('porcelain',0xf2f0ea);                                        // porcelain lampholders
mat('panelGray',0xb7bbbd);                                         // electrical panel cabinets (baked enamel)
mat('handleBlack',0x1c1c1e);mat('elevBlack',0x19191b);   /* (round 073b, the user: "elevator doors & jamb/header on b1 are matte black") */                                      // breaker handles
mat('handleRed',0xc8231b);                                        // safety switch operating handles (red)
mat('signWhite',0xfbfaf6);                                        // exit sign housing, fixture housings (white enamel)
mat('signTrim',0xe4e2dc);                                         // exit sign face ring
mat('conduit',0xa6aaad);
mat('busway',0x8f9599);                                           // busway housing (ANSI 61 gray, darker with age)
mat('unistrut',0x9da3a3);                                          // strut channel brackets (pregalvanized)
mat('firestop',0x8a8f8c);                                          // fire-stopping round a slab penetration                                          // galvanized rigid conduit / pull boxes
mat('stairFloor',0xffffff,TX.concrete(128,[156,159,165]),4);    // painted concrete treads / landings (mid gray)
mat('stairSteel',0x8a8c8a);                                       // painted steel risers / pans / pan soffits
mat('railCream',0xe6e0cc);                                        // painted stringers, balusters, guard rails
// photoluminescent paint (after 1993): pale cream by day, a faint yellow-green afterglow in the dark.  Stripes on the nosings, both ends
// of every tread, the landing edges and borders; the handrails
mat('glowStripe',0xf6f1dc);MAT.glowStripe.uniforms.uEmit.value.setRGB(.02,.032,.013);
mat('glowRail',0xf0ebd6);MAT.glowRail.uniforms.uEmit.value.setRGB(.016,.026,.011);
mat('standpipe',0x8c2a22);                                        // standpipe, hose valve, hose rack: red enamel
mat('hose',0xd8d3c2);                                             // unlined linen fire hose
mat('extRed',0xb02a20);                                           // fire extinguisher shell
mat('plaqueTan',0xb4a582);                                        // stair door ID plaque (anodized)
mat('brass',0xb8963e);                                            // hose valve cap
mat('machine',0x4f6a57);                                          // elevator machines, bedplates, selectors (Otis green enamel)
mat('machineSteel',0x7d8285);                                     // sheaves, brake drums, frames
mat('cabinet',0x6e7377);                                          // controller / dispatching cabinets
mat('partition',0xc9c3b6);                                         // toilet partitions, pilasters, stall doors (baked enamel)
mat('laminate',0xd9d4c8);                                          // lavatory counters, vanity shelves (laminated plastic)
mat('water',0xc4dbe6,null,4,{vertexColors:false,transparent:true,opacity:.55,depthWrite:false});   // running / standing water
mat('spray',0xd6e6ee,null,4,{vertexColors:false,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide});   // a flowing sprinkler's spray (streaks)
mat('puddle',0x1e262e,null,4,{vertexColors:false,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});   // water standing on the floor under it (wet carpet / tile reads darker)
mat('seat',0xf6f5f1);                                              // toilet seat (white plastic)
mat('plywood',0xffffff,TX.wood(128,[196,170,128]),3);             // fire-retardant plywood backboard
mat('cableGray',0x5a5d60);                                         // riser cable bundles
mat('mirror',0x9fabb4);                                            // mirror glass
mat('ctrlEnamel',0x3e4643);                                         // motion control / dispatching cabinets (dark gray-green enamel)
mat('sill',0xd9d6cc);                                             // painted convector enclosure / window stool / column covers inside
mat('grilleBack',0x3a3a3a);                                       // convector grille opening (dark)
// fire alarm / sprinklers
mat('faRed',0xb3261f);                                            // fire alarm devices: red (strobe plates, pull stations, cabinets, phones)
mat('faIvory',0xeeeadd);                                          // strobe lens base, warden / phone handsets' cradles
mat('faWhite',0xffffff);                                          // ceiling speakers, smoke detectors, sprinkler cover plates
mat('faLens',0xdfe3e6);                                           // strobe lens (clear polycarbonate over the reflector)
mat('faBand',0x55585a);                                           // detector smoke-entry band, speaker grille seen through the holes
mat('faWindow',0x141618);                                         // the PSR door's two dark windows
mat('faGray',0x8e9295);
mat('faGlass',0x1d2124,null,4,{vertexColors:false,transparent:true,opacity:.42,depthWrite:false});
mat('faCover',0xffffff,null,4,{vertexColors:false,transparent:true,opacity:.05,depthWrite:false});   // a module's clear cover   // the cabinets' smoked window glass
mat('faInside',0xb9bec1);                                         // inside a fire alarm cabinet (galvanized back pan)
mat('pcb',0x1f5a32);
mat('faAmber',0xc8820f);mat('faKey',0xcfd1d3);                    // keycaps' sides                                              // circuit boards
mat('wireRed',0xa52a22);mat('wireBlack',0x202022);                // wiring, battery posts                                           // keypad / display bezel, tamper and flow switch housings
mat('valve',0x6f2c25);                                            // sprinkler valves and fittings (red-primed iron)
mat('pipeRed',0x9a2f26);                                          // sprinkler riser and mains (red enamel)
mat('terrazzo',0xffffff,TX.concrete(128,[196,192,184]),2);       // mop receptor
mat('travertine',0xffffff,TX.travertine(256),4);                  // passenger elevator lobby side walls
mat('marble',0xffffff,TX.marble(256,[226,220,206],[150,140,124]),5);
mat('verde',0xffffff,TX.verde(512),4);             // sky lobby walls: verde antique breccia, polished
mat('verdeDark',0x2a3a30);                                         // its honed base
mat('gravel',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const n=(TX.hash(x>>1,y>>1,61)-.5)*70;return[118+n,114+n,108+n]}),1);   // roof gravel (MER balconies)
mat('vaultPlaster',0xffffff,TX.plaster(128,[236,232,222],6),4);     // the sky lobby's plaster vault and lobby ceilings
mat('skyCarpet',0xffffff,TX.carpet(128,[54,54,58],{fib:30,wv:8}),2);   // the sky lobby's carpet (dark, speckled)
mat('dotMirror',0xffffff,TX.paint(256,256,(u,v,x,y)=>{const c=x%16-7.5,d=y%16-7.5,r=Math.hypot(c,d),b=180+(TX.hash(x,0,7)-.5)*14+(TX.hash(x>>2,y>>6,8)-.5)*8;   // the sky lobby's lobby back walls: bead-studded mirror stainless, 2" pitch, 3/4" beads
  if(r<3.2){const k=1-r/3.2;return[200+55*k,202+53*k,206+49*k]}if(r<4.2)return[96,98,102];return[b,b+2,b+6]}),2.67);
mat('crystal',0xf6f2e8,null,4,{vertexColors:false,transparent:true,opacity:.78});   // the chandeliers' glass rods
// escalators
mat('escStep',0xffffff,TX.paint(64,64,(u,v,x)=>{const k=x%8<3?-40:6;return[150+k,152+k,156+k]}),.25);   // die-cast step tread, cleats
mat('escYellow',0xd8b21e);mat('escRiser',0x8d9094);mat('comb',0xc7a72a);mat('escStop',0xb1231a);
mat('diamond',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const a=(x+y)%32,b=(x-y+256)%32,r=(a<4||b<4)?30:0;return[150+r,152+r,156+r]}),1);   // landing plates
mat('rubber',0x141415);mat('brush',0x1d1d1e);                                                    // handrail, skirt brush
mat('woodPanel',0xffffff,TX.wood(256,[150,96,58]),4);             // lobby back wall paneling
mat('benchWood',0xffffff,TX.wood(256,[176,128,82]),3);            // the sky lobby's benches
mat('chromeV',0x55635b);   // polished stainless reflecting the verde round it (the bank signs)
mat('leaf',0x3f7038);mat('planter',0xd8d5cc);mat('soil',0x33271c);   // its plants: foliage, the round planter, the soil
// vision glass (grey-tinted): it reflects -- little looking straight through it, nearly everything at a glancing angle (Fresnel) --
// the sky above the horizon, the city below it, and lets about half the light through (each of a pane's two faces: 62%); by day
// the rooms behind are far dimmer than the sky, so from outside the tower reads as glass, not as a window onto the far side
const GLASSU={uSky:{value:new T.Color(0x8fb4d8)},uHz:{value:new T.Color(0xc4cfd8)},uGnd:{value:new T.Color(0x5a5f63)},uEye:LU.uEye,tint:{value:new T.Color(0x7c848b)},uT:{value:.62}};
MAT.glass=Object.assign(new T.ShaderMaterial({uniforms:GLASSU,transparent:true,depthWrite:false,
 vertexShader:`varying vec3 vW;varying vec3 vN;void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:`uniform vec3 uSky;uniform vec3 uHz;uniform vec3 uGnd;uniform vec3 tint;uniform float uT;uniform float uEye;varying vec3 vW;varying vec3 vN;
void main(){vec3 V=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,V)>0.0)N=-N;float c=clamp(-dot(N,V),0.0,1.0),F=.05+.95*pow(1.0-c,5.0);vec3 R=reflect(V,N);
 vec3 env=R.y>0.0?mix(uHz,uSky,clamp(R.y*1.6,0.0,1.0)):mix(uHz,uGnd,clamp(-R.y*4.0,0.0,1.0));
 float a=1.0-(1.0-F)*uT;gl_FragColor=vec4((env*F+tint*(1.0-F)*(1.0-uT)*.12)*uEye/max(a,1e-3),a);}`}),{userData:{u:4,key:'glass',base:new T.Color(0x7c848b)}});
