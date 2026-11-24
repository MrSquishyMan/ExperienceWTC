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
 uPow:{value:1},   /* (round 076) the electric light's share, 0..1: the flicker when the aircraft hit (34_day.js) */
 // (round 076) the impact holes (34_day.js): a mask per tower read off the NIST drawing (R: gone, G: the cladding scarred), laid on the face the aircraft
 // struck -- uHole: u -> pixel (x: offset, y: per foot), height -> pixel (z: offset, w: per foot); uHoleS: the mask's size and 1 = the hole is there;
 // uHoleP: 1 WTC's south face, the panel knocked out (u0, u1, y0, y1); uBurn: the storeys burnt out behind it (y0, y1)
 tHoleA:{value:null},uHoleA:{value:new T.Vector4()},uHoleSA:{value:new T.Vector3(1,1,0)},uHoleP:{value:new T.Vector4()},uBurnA:{value:new T.Vector2(1e9,1e9)},
 tHoleB:{value:null},uHoleB:{value:new T.Vector4()},uHoleSB:{value:new T.Vector3(1,1,0)},uBurnB:{value:new T.Vector2(1e9,1e9)},
 // (round 077) smoke, dust: a fog by distance (colour in light units, density per foot) -- 35_damage.js, 36_collapse.js
 uFogC:{value:new T.Vector3(0,0,0)},uFogD:{value:0},
 // (round 077b) the fixtures broken by the impact (35_damage.js): their lenses dark -- 2 rows x 256 (x y z half-length / along-z, half-width, half-height)
 tDead:{value:null},uDeadN:{value:0},
 // (round 077b) the fires by bays (34_day.js): 1 WTC's and 2 WTC's maps, the time since each impact, the maps' first floor (1 WTC's heights) and storey
 tFireA:{value:null},tFireB:{value:null},uFireT:{value:new T.Vector2(-1e9,-1e9)},uFireY:{value:new T.Vector4(0,0,12.5,12)},
 // (round 077) the collapses (36_collapse.js), per tower [1 WTC, 2 WTC]: uCA (on, the split height the upper block parts at, its drop, the crush front's
 // height -- nothing of the tower drawn above it below the split); uCB (the hinge the block turns on, x y z); uCR (the turn's axis, angle); uCM (the
 // footprint's centre x z, half width, -); uCE (the block eaten from below by, the mast's foot, the mast's drop, -)
 uCA:{value:[new T.Vector4(),new T.Vector4()]},uCB:{value:[new T.Vector4(),new T.Vector4()]},uCR:{value:[new T.Vector4(0,0,1,0),new T.Vector4(0,0,1,0)]},uCM:{value:[new T.Vector4(0,0,-1,0),new T.Vector4(0,0,-1,0)]},uCE:{value:[new T.Vector4(),new T.Vector4()]},
 uExpo:{value:2.6},uFloorL:{value:.035},uEye:{value:1},uDay:{value:1},uRoofY:{value:1e9},uCrownY:{value:1e9},uR110:{value:new T.Vector4(1e9,1e9,1e9,0)},uLvY:{value:[0,0,0,0,0,0]}};
// (round 075) T2: a material of 2 WTC's copy of the tower's outside (33_tower2.js).  Its geometry is kept in 1 WTC's frame (turned and
// moved by its group) with 2 WTC's heights (floors 43 and 67 are 12'-0" there); the light is worked out where the same piece stands
// on 1 WTC -- its place and its height there (the two squeezed bands stretched back), the sun turned into that frame (SUN)
// (round 077) the collapse: what stands above the split in a falling tower's footprint turns on the hinge and drops with its block; the fragment
// keeps where it was (vS) for the cut -- the crush front below, the block eaten from its foot -- and for everything else it is tested by
const COL_VS=`uniform vec4 uCA[2];uniform vec4 uCB[2];uniform vec4 uCR[2];uniform vec4 uCM[2];uniform vec4 uCE[2];varying vec3 vS;varying float vMv;
vec3 colMove(vec3 w){vMv=0.0;for(int i=0;i<2;i++){vec4 A=uCA[i],M=uCM[i];if(A.x<.5)continue;vec2 q=w.xz-M.xy;if(max(abs(q.x),abs(q.y))>M.z||w.y<=A.y)continue;vMv=1.0;
  vec4 R=uCR[i];vec3 v=w-uCB[i].xyz;float c=cos(R.w),s=sin(R.w);v=v*c+cross(R.xyz,v)*s+R.xyz*dot(R.xyz,v)*(1.0-c);v+=uCB[i].xyz;v.y-=A.z;
  if(length(q)<9.0&&w.y>uCE[i].y)v.y-=uCE[i].z;return v;}return w;}`;
const COL_FS=`uniform vec4 uCA[2];uniform vec4 uCM[2];uniform vec4 uCE[2];varying vec3 vS;varying float vMv;uniform vec3 uFogC;uniform float uFogD;
void colClip(){for(int i=0;i<2;i++){vec4 A=uCA[i],M=uCM[i];if(A.x<.5)continue;vec2 q=vS.xz-M.xy;if(max(abs(q.x),abs(q.y))>M.z)continue;
  if(vMv>.01&&vMv<.99)discard;if(vMv>.5){if(vS.y<A.y+uCE[i].x)discard;}else if(vS.y>A.w)discard;}}
float fogK(){return uFogD>0.0?1.0-exp(-uFogD*distance(vS,cameraPosition)):0.0;}`;
// (round 077b) the fire at a point of a tower's skin, in the tower's own frame (1 WTC's heights): x when its bay caught, y when it burnt out (s after the
// impact; -1 none), z the distance along the face, w the floor's row
const FIRE_GL=`uniform sampler2D tFireA;uniform sampler2D tFireB;uniform vec2 uFireT;uniform vec4 uFireY;
vec4 fireAt(float k,vec2 l,float y){float ax=abs(l.x),az=abs(l.y),fi,u;if(az>=ax){if(l.y<0.0){fi=0.0;u=l.x;}else{fi=2.0;u=-l.x;}}else{if(l.x>0.0){fi=1.0;u=l.y;}else{fi=3.0;u=-l.y;}}
 float b=clamp(floor((u+100.0)/20.0),0.0,9.0),row=floor((y-(k<.5?uFireY.x:uFireY.y))/uFireY.z);if(row<0.0||row>=uFireY.w)return vec4(-1.0);
 vec2 uv=vec2((fi*10.0+b+.5)/40.0,(row+.5)/uFireY.w);vec4 v=k<.5?texture2D(tFireA,uv):texture2D(tFireB,uv);return vec4(v.x,v.y,u,row);}`;
const LIT_VS=COL_VS+`varying vec3 vW;varying vec3 vN;varying vec2 vUv;
void main(){vec4 wp=modelMatrix*vec4(position,1.0);vUv=uv;vS=wp.xyz;
#ifdef T2
 float y=position.y;vW=vec3(position.x,T2Y,position.z);vN=normal;   // (T2Y: the height on 1 WTC of 2 WTC's height y -- 33_tower2.js)
#else
 vW=wp.xyz;vN=mat3(modelMatrix)*normal;
#endif
 wp.xyz=colMove(wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`;
const LIT_FS=COL_FS+FIRE_GL+`uniform sampler2D tDead;uniform float uDeadN;uniform vec3 diffuse;uniform sampler2D tMap;uniform vec3 uEmit;
uniform vec4 uLB[16];uniform vec4 uLY[16];uniform vec4 uLP[16];uniform vec4 uLD[16];uniform sampler2D tSlc;uniform vec4 uFloorDR[32];uniform float uNF;
uniform sampler2D tV0;uniform sampler2D tV1;uniform sampler2D tV2;uniform sampler2D tV3;uniform vec2 uVA;
uniform sampler2D tCell;uniform vec4 uCell;uniform sampler2D tIdx;uniform sampler2D tLight;uniform sampler2D tCirc;uniform vec4 uTex;uniform vec4 uTex2;
uniform float uPow;uniform sampler2D tHoleA;uniform vec4 uHoleA;uniform vec3 uHoleSA;uniform vec4 uHoleP;uniform vec2 uBurnA;uniform sampler2D tHoleB;uniform vec4 uHoleB;uniform vec3 uHoleSB;uniform vec2 uBurnB;
uniform float uExpo;uniform float uFloorL;uniform float uEye;uniform float uDay;uniform float uRoofY;uniform float uCrownY;uniform vec4 uR110;uniform float uLvY[6];
varying vec3 vW;varying vec3 vN;varying vec2 vUv;
vec4 at1(sampler2D t,float i,float w,float h){float y=floor(i/w);return texture2D(t,vec2((i-y*w+.5)/w,(y+.5)/h));}
float lamp(vec3 p,vec3 n,vec4 e0,vec4 e1,vec4 e3){float lh=length(e1.xyz),aa=dot(e1.xyz,e1.xyz);vec3 q=aa>0.0?e0.xyz+e1.xyz*clamp(dot(p-e0.xyz,e1.xyz)/aa,-1.0,1.0):e0.xyz;
 vec3 dv=q-p;float d2=dot(dv,dv),R2=e0.w*RANGE;if(d2>=R2)return 0.0;float dd=sqrt(d2);vec3 l=dv/max(dd,1e-4);float cr=dot(n,l);if(cr<=0.0)return 0.0;
 float m=floor(e1.w),b=e1.w-m,ce=dot(e3.xyz,e3.xyz)>.5?b+(1.0-b)*pow(max(dot(-l,e3.xyz),0.0),m):1.0,g=lh>0.0?(dd/lh)*atan(lh/max(dd,1e-3)):1.0,x=d2/R2,w=1.0-x*x;
 return e0.w*ce*cr*g*w*w/(d2+CORE2);}
float bit(float v,float b){return mod(floor(v/b),2.0);}
void main(){colClip();
 vec4 base=vec4(diffuse,1.0);
#ifdef HAS_MAP
 base*=texture2D(tMap,vUv);
#endif
 // (round 076) the impact hole: what stands in the skin's depth (1'-6" inside the glass line to 7' beyond it) where the mask says gone is not drawn; where it
 // says scarred, the cladding is torn to the dark steel; the storeys behind the hole are burnt out (dark)
 if(HS.z>.5){float hd=HD;
  if(hd>-1.5&&hd<7.0){vec2 q=vec2(HM.x+(HU)*HM.y,HM.z+vW.y*HM.w);if(q.x>0.0&&q.y>0.0&&q.x<HS.x&&q.y<HS.y){vec4 hm=texture2D(HT,q/HS.xy);if(hm.r>.5)discard;if(hm.g>.5&&hd>.3)base.rgb=mix(base.rgb,vec3(.085,.08,.075),.86);
   // (round 077b) round the hole the column covers stripped to the dark steel: most within ~9', some within ~18', a storey's length at a time
   else if(hd>.3){float nr=0.0,fr=0.0;for(int i=0;i<8;i++){float an=float(i)*.785;vec2 o=vec2(cos(an),sin(an));if(texture2D(HT,(q+o*vec2(9.0*HM.y,9.0*HM.w))/HS.xy).r>.5)nr+=1.0;if(texture2D(HT,(q+o*vec2(18.0*HM.y,18.0*HM.w))/HS.xy).r>.5)fr+=1.0;}
    float pp=nr>1.5?.75:nr>0.0?.5:fr>0.0?.22:0.0;vec2 cc=vec2(floor((HU)/3.333),floor(vW.y/12.5));if(pp>0.0&&fract(sin(dot(cc,vec2(12.9898,78.233)))*43758.5453)<pp)base.rgb=mix(base.rgb,vec3(.085,.08,.075),.88);}}}
#ifndef T2
  {float h2=vW.z-WHP;if(h2>-1.5&&h2<7.0&&-vW.x>uHoleP.x&&-vW.x<uHoleP.y&&vW.y>uHoleP.z&&vW.y<uHoleP.w)discard;}
#endif
  if(vW.y>HB.x&&vW.y<HB.y&&max(abs(vW.x),abs(vW.z))<WHP+.55&&abs(vW.x)+abs(vW.z)<KP+.9)base.rgb*=.22;
  // (round 077b) the soot of the fire up the face over every bay that has caught, heavier as it burns, black where it burnt out
  {float dI=WHP-max(abs(vW.x),abs(vW.z));if(dI>-7.0&&dI<1.6){
#ifdef T2
   float kk=1.0,ss=uFireT.y;
#else
   float kk=0.0,ss=uFireT.x;
#endif
   vec4 F=fireAt(kk,vW.xz,vW.y);float cs=fract(sin(floor(F.z/3.333)*91.7+F.w*13.1)*43758.5);   /* (streaked: column by column) */
   if(F.x>=0.0&&ss>F.x){float sk=(.36*smoothstep(F.x,F.x+900.0,ss)+.2*step(F.y,ss))*(.45+.55*cs);base.rgb*=1.0-sk;}
   vec4 F2=fireAt(kk,vW.xz,vW.y-12.5);if(F2.x>=0.0&&ss>F2.x)base.rgb*=1.0-.26*smoothstep(F2.x,F2.x+1200.0,ss)*(.3+.7*cs);}}}   // (inside the glass line and the cut corners' glass)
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
 // (round 075) out of doors, only a layer traced with the sky may light a surface: the built floors' layers reach 2' past the glass line and took the
 // corner panels beside them (no window near: black from 77 to 84 at all four corners since round 074); the crown's layer is 110's room -- between its dark
 // levels inside the roof slab and the bright ones over it the roof's top came out near black
 // (round 078, the user: "the tower lobbies went black it seems?") the base's trees and bays out of doors over the plaza (both towers: 2 WTC's skin is lit in 1 WTC's frame)
 // took the lobby layer's probes, which lie inside the trees' solid covers -- black.  Out of doors there they are lit by the sky (RULES 26: daylight only)
 if(slot>-.5&&outd&&(vW.y>uRoofY||ld.y<.5||(vW.y>29.0&&max(abs(vW.x),abs(vW.z))<WHP+6.0&&abs(vW.x)+abs(vW.z)<KP+8.0))){slot=-1.0;}
 if(slot<-.5&&outd){L=vec3(.78+.22*max(0.0,dot(N,SUN))+.08*max(0.0,N.y))*uDay;}       // the outdoors: the sky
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
  L=eE*uPow*vec3(1.0,.955,.89)+eD*vec3(.92,.96,1.0)*uDay;
  if(ld.y>.5&&outd){float eb=min(min(vW.x-lb.x,lb.z-vW.x),min(vW.z-lb.y,lb.w-vW.z));if(eb<8.0)L=mix(vec3(.78+.22*max(0.0,dot(N,SUN))+.08*max(0.0,N.y))*uDay,L,max(0.0,eb)/8.0);}   // (a sky layer's edge out of doors: into the open sky beyond it)
  // the strobes and the cars' open doors
  vec2 cq=clamp(floor((vW.xz-uCell.x)/uCell.y),0.0,uCell.z-1.0);vec4 cl=at1(tCell,slot*uCell.z*uCell.z+cq.y*uCell.z+cq.x,uCell.w,uTex2.w);
  for(int i=0;i<MAXC;i++){if(float(i)>=cl.y)break;float li=at1(tIdx,cl.x+float(i),uTex2.x,uTex2.y).r*4.0;
   vec4 e2=at1(tLight,li+2.0,uTex.x,uTex.y);if(at1(tCirc,e2.w,uTex.z,uTex.w).r<.5)continue;
   vec4 e0=at1(tLight,li,uTex.x,uTex.y),e1=at1(tLight,li+1.0,uTex.x,uTex.y),e3=at1(tLight,li+3.0,uTex.x,uTex.y);L+=e2.rgb*lamp(vW,N,e0,e1,e3);}
  L=uFloorL+(1.0-uFloorL)*(1.0-exp(-uExpo*L));}
// (round 077b) the smoke's fog takes what is lit, not what glows: a lamp or a sign shines through it (the user, 11-23: "all of the lights and exit
// signs ... display as off after the 1st impact")
 vec3 em=vec3(uEmit);
 if(uDeadN>0.0&&dot(em,em)>0.0){for(int i=0;i<256;i++){if(float(i)>=uDeadN)break;float u=(float(i)+.5)/256.0;vec4 a=texture2D(tDead,vec2(u,.25)),b=texture2D(tDead,vec2(u,.75));
   vec3 d=vS-a.xyz;float al=b.x>.5?d.z:d.x,pe=b.x>.5?d.x:d.z;if(abs(al)<a.w&&abs(pe)<b.y&&abs(d.y)<b.z){em=vec3(0.0);break;}}}
 float fk=fogK();vec3 cc=mix(L*base.rgb*uEye,uFogC*uEye,fk)+em*uEye*(1.0-.3*fk);
#ifdef CUT
 if(base.a<.06)discard;gl_FragColor=vec4(cc,base.a);
#else
 gl_FragColor=vec4(cc,1.0);
#endif
}`;   // uEmit: a faint glow of its own (photoluminescent paint), seen when the lights are out
const LIT_DEF={HD:'(-vW.z-WHP)',HU:'vW.x',HT:'tHoleA',HM:'uHoleA',HS:'uHoleSA',HB:'uBurnA',SUN:'vec3(.48,.84,.25)',VOFF:'0.45',PUSH:'vec2(0.0)',MAXC:16,RANGE:'30.0',CORE2:'2.0',VMAX:'4.0',WHP:WH.toFixed(3),KP:K.toFixed(3)};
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
const GLASSU={uShat:{value:0},uSky:{value:new T.Color(0x8fb4d8)},uHz:{value:new T.Color(0xc4cfd8)},uGnd:{value:new T.Color(0x5a5f63)},uEye:LU.uEye,tint:{value:new T.Color(0x7c848b)},uT:{value:.62},
 tHoleA:LU.tHoleA,uHoleA:LU.uHoleA,uHoleSA:LU.uHoleSA,uHoleP:LU.uHoleP,tHoleB:LU.tHoleB,uHoleB:LU.uHoleB,uHoleSB:LU.uHoleSB,
 uCA:LU.uCA,uCB:LU.uCB,uCR:LU.uCR,uCM:LU.uCM,uCE:LU.uCE,uFogC:LU.uFogC,uFogD:LU.uFogD,tFireA:LU.tFireA,tFireB:LU.tFireB,uFireT:LU.uFireT,uFireY:LU.uFireY};   /* (round 076: the impact holes -- the glass in them is gone; 2 WTC's glass is drawn in the world's frame) */
MAT.glass=Object.assign(new T.ShaderMaterial({uniforms:GLASSU,transparent:true,depthWrite:false,defines:{WHP:WH.toFixed(3),T2X:T2_AT.x.toFixed(3),T2Z:T2_AT.z.toFixed(3)},
 vertexShader:COL_VS+`varying vec3 vW;varying vec3 vN;void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vS=wp.xyz;vN=mat3(modelMatrix)*normal;wp.xyz=colMove(wp.xyz);gl_Position=projectionMatrix*viewMatrix*wp;}`,
 fragmentShader:COL_FS+FIRE_GL+`uniform vec3 uSky;uniform vec3 uHz;uniform vec3 uGnd;uniform vec3 tint;uniform float uT;uniform float uEye;varying vec3 vW;varying vec3 vN;
uniform sampler2D tHoleA;uniform vec4 uHoleA;uniform vec3 uHoleSA;uniform vec4 uHoleP;uniform sampler2D tHoleB;uniform vec4 uHoleB;uniform vec3 uHoleSB;uniform float uShat;
float gh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){colClip();
 // (round 077b) the windows of a bay that has caught break (3 in 5), the heat a quarter of a minute on
 {float k=-1.0;vec2 l=vec2(0.0);float y=vW.y;if(max(abs(vW.x),abs(vW.z))<WHP+3.0){k=0.0;l=vW.xz;}else if(max(abs(vW.x-T2X),abs(vW.z-T2Z))<WHP+3.0){k=1.0;l=vec2(T2Z-vW.z,vW.x-T2X);y+=6.0;}
  if(k>-.5&&y>uFireY.x-20.0+k*(uFireY.y-uFireY.x)){vec4 F=fireAt(k,l,y);float ss=k<.5?uFireT.x:uFireT.y;if(F.x>=0.0&&ss>F.x+15.0&&gh(vec2(floor(F.z/3.333),F.w)+k*7.0)<.62)discard;}}
#ifdef SHAT
 // (round 076b) the plaza level's tall glass after 8:46:40: by lites ~3'-4" x 6' -- most gone, the rest cracked from a point
 // (round 077b, the user: "only some of the main windows broke initially and then more when 2 fell. none of the lobby railings did") -- the tall glass in the
 // outer wall only (not the railings inside); a quarter of its lites at 8:46:40 (uShat 1), three in five after 9:59 (uShat 2); half of those gone, half crazed
 float crk=0.0;if(uShat>.5&&vW.y>29.6&&vW.y<92.0&&max(abs(vW.x),abs(vW.z))>WHP-6.0){vec2 q=vec2((vW.x+vW.z)/5.0,vW.y/7.5),c=floor(q),f=fract(q);float h=gh(c),fr=uShat>1.5?.62:.26;
  if(h<fr){if(h<fr*.45)discard;
  // what is left of a lite: crazed (tempered glass breaks into a web), holed where the web has fallen out, ragged at its edges
  vec2 o=vec2(gh(c+3.1),gh(c+7.7))*.6+.2;vec2 d=(f-o)*vec2(1.0,1.5);float rs=length(d);
  // the web: an irregular net of facets (a jittered cell pattern, ~10" across), finer and more broken toward the point of the blow
  vec2 g=q*vec2(6.0,9.0),gi=floor(g),gf=fract(g);float m1=8.0,m2=8.0;vec2 id=gi;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 b=vec2(float(i),float(j));vec2 pt=b+vec2(gh(gi+b),gh(gi+b+19.3))*.8+.1;float dd=length(pt-gf);if(dd<m1){m2=m1;m1=dd;id=gi+b;}else if(dd<m2)m2=dd;}
  float net=1.0-smoothstep(.015,.06,m2-m1);
  // a few long cracks running out from the point, each wandering a little
  float a=atan(d.y,d.x)+(gh(floor(vec2(rs*6.0,h*9.0)))-.5)*.25;float sp=abs(fract(a*1.2732+h*5.0)-.5);float spoke=(1.0-smoothstep(.0,.018,sp*rs))*step(rs,.9);
  // facets near the point have fallen out; a ragged hole at its centre
  if(gh(id+c*13.0)>.35+.75*rs||rs<.06+.08*h)discard;
  crk=clamp(max(net*.75,spoke),0.0,1.0)*.85+.12;}}
#endif

 if(uHoleSA.z>.5){float hd=-vW.z-WHP;if(hd>-1.5&&hd<7.0){vec2 q=vec2(uHoleA.x+vW.x*uHoleA.y,uHoleA.z+vW.y*uHoleA.w);if(q.x>0.0&&q.y>0.0&&q.x<uHoleSA.x&&q.y<uHoleSA.y&&texture2D(tHoleA,q/uHoleSA.xy).r>.5)discard;}
  float h2=vW.z-WHP;if(h2>-1.5&&h2<7.0&&-vW.x>uHoleP.x&&-vW.x<uHoleP.y&&vW.y>uHoleP.z&&vW.y<uHoleP.w)discard;}
 if(uHoleSB.z>.5){float hd=vW.z-T2Z-WHP;if(hd>-1.5&&hd<7.0){vec2 q=vec2(uHoleB.x+(T2X-vW.x)*uHoleB.y,uHoleB.z+(vW.y+6.0)*uHoleB.w);if(q.x>0.0&&q.y>0.0&&q.x<uHoleSB.x&&q.y<uHoleSB.y&&texture2D(tHoleB,q/uHoleSB.xy).r>.5)discard;}}
 vec3 V=normalize(vW-cameraPosition),N=normalize(vN);if(dot(N,V)>0.0)N=-N;float c=clamp(-dot(N,V),0.0,1.0),F=.05+.95*pow(1.0-c,5.0);vec3 R=reflect(V,N);
 vec3 env=R.y>0.0?mix(uHz,uSky,clamp(R.y*1.6,0.0,1.0)):mix(uHz,uGnd,clamp(-R.y*4.0,0.0,1.0));
 float a=1.0-(1.0-F)*uT;gl_FragColor=vec4((env*F+tint*(1.0-F)*(1.0-uT)*.12)*uEye/max(a,1e-3),a);
#ifdef SHAT
 gl_FragColor=mix(gl_FragColor,vec4(vec3(.82,.85,.83)*uEye,.92),clamp(crk,0.0,1.0));
#endif
 {float fk=fogK();gl_FragColor=vec4(mix(gl_FragColor.rgb,uFogC*uEye,fk),max(gl_FragColor.a,fk));}
}`}),{userData:{u:4,key:'glass',base:new T.Color(0x7c848b)}});
