// ---------------------------------------------------------------------------------------------------------------
// INSIDE 1 WTC AFTER 8:46:40 (round 076b; the user, 2026-11-20 09:27, his answer 5 -- docs/day_plan.md):
//   "On 78, banks b thru d would have erupted out on to the level causing mass destruction and chaos. the entire area would have cracked and
//    fallen panels of marble/travertine, damaged lights, blown out elevators, hanging wires and ducts, MAYBE firealarms or strobes? FE50 and
//    CE6 and 7 would have erupted at their openings on floors below the impact zone all the way down to the lobby. ... even at the lobby glass
//    was shattered everywhere on the main windows, marble was falling off the wall, some can lights were hanging down from the ceiling, etc.
//    conditions were smokey."
// What is built (all of it a function of the clock -- RULES 53: drag the clock back and it is gone):
//   blown entrances  78: banks B, C, D (PE 81 - 98) and CE 6 / FE 50; below the impact down to the lobby: FE 50 and CE 6 on every built floor
//                    and the lobby's "7" (the car beside CE 6 at the concourse lobby -- ASSUMED: the model's PE 7 there).  The hoistway doors gone
//                    (two lie bent on the floor), the opening dark, soot fanned up the wall, over the ceiling and out across the floor, debris;
//                    a burst of fire out of it as the fireball comes down the shaft (a few seconds after the impact, later the lower it is),
//                    smoke trickling out after.  Nobody falls in: the doorway stays solid
//   78               round the banks: wall panels fallen (the stone's backing showing, the pieces on the floor), cracks; ceiling tiles down,
//                    holes, hanging wires and ducts, light fixtures hanging by a corner or down on the floor; a strobe hanging by its wires
//   the lobby        the plaza level's tall glass shattered (most lites gone, the rest cracked; the shards on the floor in and out); marble off the
//                    core's walls and the pieces below; cans hanging on their wires from holes in the ceiling
//   smoke            a haze indoors -- heaviest on 78, then the lobby, the other built floors, the concourse, B1; thickening over minutes
//   the elevators    every car stops where it is (the supply's flicker and the damage: out of service -- calls are not answered); a car at a
//                    landing still opens its doors.  ELEV_OUT
// Placed by looking at the model: walls by rays from the rooms (W.OCCB: every opaque box), ceilings by the first opaque box overhead, fixtures from
// FIX, entrances from HWD.  Random, but seeded: the same every load.
// ---------------------------------------------------------------------------------------------------------------
const DMG=(()=>{const TA=DAY.TA,root=new T.Group();root.userData.storey='dmg';scn.add(root);let sd=7311;const r=()=>(sd=(sd*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*r();
 const O=W.OCCB,BLOWN=[],AREAS=[],M=MAT,BLK=M.handleBlack;let built=false,on=false,haze=null,flash=null,tp=null;const WET=[];
 // ---- the model looked at: the ceiling over a point (the first opaque box's underside) and the first wall along a level ray
 const inBox=(i,x,z)=>{const dx=x-O[i],dz=z-O[i+1],c=O[i+4],s=O[i+5];return Math.abs(dx*c-dz*s)<=O[i+2]&&Math.abs(dx*s+dz*c)<=O[i+3]};
 const inPoly=(P_,x,z)=>{let c=false;for(let i=0,j=P_.length-1;i<P_.length;j=i++){const a=P_[i],b=P_[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 function ceilAt(x,y,z){let b=1e9;for(let i=0;i<O.length;i+=8){const y0=O[i+6];if(y0>y+1&&y0<b&&inBox(i,x,z))b=y0}
  for(const q of W.OCCP)if(q.y0>y+1&&q.y0<b&&inPoly(q.pts,x,z)&&!q.holes.some(h=>inPoly(h,x,z)))b=q.y0;   // (the slabs and hung ceilings built as prisms)
  return b<y+40?b:y+99}   // (no ceiling found: far above, so nothing is hung from the air -- the user, 17:14: "the ceiling damage elements are appearing as floating")
 function hitWall(x,y,z,dx,dz,mx){const L=[],x1=x+dx*mx,z1=z+dz*mx,bx0=Math.min(x,x1)-1,bx1=Math.max(x,x1)+1,bz0=Math.min(z,z1)-1,bz1=Math.max(z,z1)+1;
  for(let i=0;i<O.length;i+=8){if(O[i+6]>y||O[i+7]<y||O[i+7]-O[i+6]<5)continue;const e=O[i+2]+O[i+3];if(O[i]+e<bx0||O[i]-e>bx1||O[i+1]+e<bz0||O[i+1]-e>bz1)continue;L.push(i)}
  for(let d=.5;d<mx;d+=.2){const px=x+dx*d,pz=z+dz*d;for(const i of L)if(inBox(i,px,pz)){let a=d-.2,b=d;for(let k=0;k<8;k++){const m=(a+b)/2;inBox(i,x+dx*m,z+dz*m)?b=m:a=m}return{d:a,x:x+dx*a,z:z+dz*a,top:O[i+7],bot:O[i+6]}}}return null}
 // (round 077) a second seeded stream for what this round adds, so 076b's pieces stay where they were
 let s2=9157;const q=()=>(s2=(s2*16807)%2147483647)/2147483647,qq=(a,b)=>a+(b-a)*q();
 // ---- sparks: an arc now and then where the wiring was torn (the user, 18:27: "you might cuold even insert sparks and electrical flashes around damaged
 //      fixtures").  Each emitter fires in some of its periods (a 24-bit pattern, the same in the shader and here, for the sound); a burst is a blue-white
 //      flash and a dozen sparks falling.  They stop when the power is cut (9:59)
 const ARCS=[];function arc(x,y,z){let m=0;for(let i=0;i<24;i++)if(q()<.42)m|=1<<i;ARCS.push({p:[x,y,z],t0:qq(2.6,40),per:qq(1.6,6.5),m,k:-1})}
 // ---- pieces (into one group per area, merged per material: KIT.compact)
 const box=(g,w,h,d,m,x,y,z,ry,rx,rz)=>part(g,new T.BoxGeometry(w,h,d),m,x,y,z,rx||0,ry||0,rz||0);
 function seg(g,a,b,rad,m){const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length();if(L<1e-3)return;const k=new T.Mesh(new T.CylinderGeometry(rad,rad,m===BLK&&rad>.2?L*.12:L,rad>.2?12:6),m);k.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());g.add(k)}
 const SOOT=(()=>{const t=canvasTex(256,256,(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(8,6,5,.92)');g.addColorStop(.45,'rgba(10,8,6,.7)');g.addColorStop(1,'rgba(12,10,8,0)');c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let i=0;i<900;i++){const a=Math.random()*6.283,rd=Math.pow(Math.random(),.7)*w*.5;c.fillStyle='rgba(0,0,0,'+(.22*Math.random())+')';c.beginPath();c.arc(w/2+Math.cos(a)*rd,h/2+Math.sin(a)*rd,1+Math.random()*3.5,0,7);c.fill()}});
  return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})})();
 const soot=(g,w,h,x,y,z,n)=>{const k=new T.Mesh(new T.PlaneGeometry(w,h),SOOT);k.position.set(x,y,z);k.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(n[0],n[1],n[2]));k.renderOrder=1;g.add(k);return k};   /* (the plane's +z turned to n) */
 let sparks=null;
 const SPV=`attribute vec4 aE;attribute vec4 aS;uniform float uT;uniform float uEnd;varying float vA;varying float vF;varying vec2 vC;
float hh(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float tt=uT-aE.w;vA=0.0;vF=aS.w;vC=position.xy;gl_Position=vec4(2.0,2.0,2.0,1.0);if(tt<0.0||uT>uEnd)return;float per=aS.x,k=floor(tt/per),a=tt-k*per;
 if(mod(floor(aS.y/exp2(mod(k,24.0))),2.0)<.5)return;
 vec4 mv;if(vF>.5){if(a>.11)return;vA=1.0-a/.11;mv=viewMatrix*vec4(aE.xyz,1.0);mv.xy+=position.xy*(.5+1.6*vA);}
 else{float i=position.z+k*13.0,life=.3+.5*hh(i*3.1);if(a>life)return;vA=1.0-a/life;float th=6.283*hh(i*1.7+.37),ph=(hh(i*5.3+1.9)-.35)*1.3;
  vec3 v=vec3(cos(th)*cos(ph),sin(ph),sin(th)*cos(ph))*(4.0+10.0*hh(i+2.3));vec3 x=aE.xyz+v*a+vec3(0.0,-16.0,0.0)*a*a,vel=v+vec3(0.0,-32.0,0.0)*a;
  vec4 m0=viewMatrix*vec4(x,1.0),m1=viewMatrix*vec4(x-vel*.03,1.0);vec2 d=m0.xy-m1.xy;float L=length(d);vec2 dn=L>1e-4?d/L:vec2(1.0,0.0),nn=vec2(-dn.y,dn.x);
  mv=m0;mv.xy=mix(m1.xy,m0.xy,position.y*.5+.5)+nn*position.x*.022;}
 gl_Position=projectionMatrix*mv;}`;
 const SPF=`uniform float uEye;varying float vA;varying float vF;varying vec2 vC;void main(){if(vA<=0.0)discard;
 if(vF>.5){float r=length(vC);if(r>1.0)discard;float a=vA*pow(1.0-r,2.2);gl_FragColor=vec4(vec3(.75,.85,1.0)*a*2.2*max(1.0,uEye*.6),1.0);}
 else{float a=vA*(1.0-abs(vC.x));gl_FragColor=vec4(vec3(1.0,.82,.45)*a*2.0*max(1.0,uEye*.6),1.0);}}`;
 const SHARD=new T.MeshBasicMaterial({color:0xcfd8d6,transparent:true,opacity:.75,side:T.DoubleSide}),GONE=M.concrete;
 // a stone panel fallen off a wall face (the hit h, n = the face's outward normal): the backing where it was, its anchors, the pieces at the foot
 function fallen(g,h,n,y0,yf,stone){const w=rr(1.6,3.3),hh=rr(1.8,4.2),y=Math.min(h.top-hh/2-.2,y0+rr(2.5,12)),u=[-n[1],n[0]],ry=Math.atan2(-u[1],u[0]);if(y-hh/2<yf+.2)return;
  const c=[h.x+n[0]*.03,h.z+n[1]*.03];box(g,w,hh,.04,GONE,c[0],y,c[1],ry);for(const [a,b] of [[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35]])box(g,.08,.08,.08,M.steel,c[0]+u[0]*a*w,y+b*hh,c[1]+u[1]*a*w,ry);
  for(let k=0;k<5;k++){const d=rr(.4,4.5),s=rr(-.5,.5)*w,p=[h.x+n[0]*d+u[0]*s,h.z+n[1]*d+u[1]*s],sz=rr(.4,1.5);box(g,sz,.07,sz*rr(.5,1),stone,p[0],yf+.04+.03*k%2,p[1],rr(0,6.28),rr(-.15,.15),rr(-.15,.15))}
  if(r()<.5){const p=[h.x+n[0]*.45,h.z+n[1]*.45];box(g,w*.6,hh*.55,.07,stone,p[0],yf+hh*.26,p[1],ry,-.3*(r()<.5?1:-1)*0+.32,0)}   // one leaning on the wall
  crack(g,h,n,y+hh/2+.1,Math.min(h.top-.1,y+hh/2+rr(2,5)))}
 // a crack up a wall face: a jagged dark line
 function crack(g,h,n,ya,yb){const u=[-n[1],n[0]];let s=rr(-1,1),y=ya;const pts=[];while(y<yb){pts.push([h.x+n[0]*.012+u[0]*s,y,h.z+n[1]*.012+u[1]*s]);y+=rr(.3,.8);s+=rr(-.45,.45)}for(let i=0;i+1<pts.length;i++)seg(g,pts[i],pts[i+1],.012,BLK)}
 // the ceiling torn: a hole, wires hanging, a duct sagging, a fixture hanging by a corner, tiles on the floor
 function ceilingTorn(g,x,yf,z,kind){const yc=ceilAt(x,yf+1,z);if(yc-yf>16)return;if(q()<.55)arc(x,yc-.4,z);const hw=rr(1.5,3),hd=rr(1.2,2.5),ry=rr(0,1.57);box(g,hw*2,.08,hd*2,BLK,x,yc-.03,z,ry);
  for(let k=0;k<5;k++){const a=[x+rr(-hw,hw)*.8,yc-.05,z+rr(-hd,hd)*.8],L=rr(1.5,4.5),b=[a[0]+rr(-.6,.6),a[1]-L,a[2]+rr(-.6,.6)],m=[(a[0]+b[0])/2+rr(-.3,.3),a[1]-L*.55,(a[2]+b[2])/2+rr(-.3,.3)];seg(g,a,m,.025,k%2?BLK:M.faRed||BLK);seg(g,m,b,.025,k%2?BLK:M.faRed||BLK)}
  if(kind!='can'){const a=[x-hw*.6,yc-.35,z],sag=rr(1.8,3.6),n=14,ang=rr(0,6.28),dx=Math.cos(ang),dz=Math.sin(ang),L=rr(5,8);let p=a;for(let i=1;i<=n;i++){const t=i/n,q=[a[0]+dx*t*L,a[1]-sag*Math.sin(t*PI*.85),a[2]+dz*t*L];seg(g,p,q,.3,M.alum||M.steel);seg(g,p,q,.315,BLK);p=q}}   // a flexible duct (12"), torn down from its run, its wire ribs dark
  if(kind=='can')canDown(g,{x:x+rr(-1,1),y:yc,z:z+rr(-1,1)});
  if(kind=='troffer'){const a=[x+hw*.5,yc-.2,z+hd*.3];box(g,2,.35,4,M.steel,a[0],a[1]-1.6,a[2],rr(0,3),.95,0);seg(g,a,[a[0],a[1]-.9,a[2]],.02,BLK)}
  for(let k=0;k<4;k++)box(g,2,.05,r()<.5?2:4,M.ceilTile||M.paintW,x+rr(-4,4),yf+.03+.02*k,z+rr(-4,4),rr(0,6.28),rr(-.12,.12),rr(-.12,.12))}
 // a recessed can hanging on its wire out of its hole
 function canDown(g,f){const yc=f.y+.05,L=rr(1.4,4.5),tilt=rr(-.6,.6);box(g,.9,.06,.9,BLK,f.x,f.y-.02,f.z,0);if(f.cid)DEAD.push(f);   /* (round 077b: a can down is out -- "hanging can lights still show as on") */const b=[f.x+rr(-.4,.4),yc-L,f.z+rr(-.4,.4)];if(q()<.6)arc(b[0],b[1]-.55,b[2]);seg(g,[f.x,yc,f.z],b,.02,BLK);
  const k=part(g,new T.CylinderGeometry(.33,.3,.55,14),M.steel,b[0],b[1]-.3,b[2],tilt,0,rr(-.5,.5));const tr=part(g,new T.CylinderGeometry(.36,.36,.05,14),M.paintW,b[0],b[1]-.58,b[2],tilt,0,0);void k;void tr}
 // ---- a blown entrance
 function blow(e,dly,lv){const g=new T.Group(),n=e.n,u=e.u,face=[e.x+n[0]*e.t/2,e.z+n[1]*e.t/2],ry=Math.atan2(-u[1],u[0]),y0=e.y0,dw=e.dw||4,dh=e.dh||7.5;
  box(g,dw+.1,dh,.8,BLK,face[0]-n[0]*.55,y0+dh/2+.02,face[1]-n[1]*.55,ry);                                                             // the hoistway beyond, dark
  soot(g,dw*3.2,dh*1.7,face[0]+n[0]*.015,y0+dh*.95,face[1]+n[1]*.015,[n[0],0,n[1]]);                                                     // up the wall
  soot(g,dw*3.4,dw*3.4,face[0]+n[0]*dw*1.2,y0+.02,face[1]+n[1]*dw*1.2,[0,1,0]);                                                          // out over the floor
  {const yc=ceilAt(face[0]+n[0]*2,y0+1,face[1]+n[1]*2);if(yc-y0<14)soot(g,dw*2.6,dw*2.2,face[0]+n[0]*2.4,yc-.02,face[1]+n[1]*2.4,[0,-1,0])}   // and over the ceiling
  for(let k=0;k<2;k++){const d=rr(3,13)*lv,s=rr(-5,5)*lv;box(g,dw/2,dh*.92,.1,M.steel,face[0]+n[0]*d+u[0]*s,y0+.12+k*.11,face[1]+n[1]*d+u[1]*s,rr(0,6.28),PI/2+rr(-.25,.25),rr(-.3,.3))}   // the door panels, thrown out
  for(let k=0;k<26*lv;k++){const d=rr(.8,16)*lv,s=rr(-7,7)*lv,sz=rr(.15,1);box(g,sz,rr(.05,.25),sz*rr(.4,1),r()<.5?M.steel:BLK,face[0]+n[0]*d+u[0]*s,y0+.06,face[1]+n[1]*d+u[1]*s,rr(0,6.28),rr(-.3,.3),0)}   // debris
  if(lv>1.2){for(let k=0;k<3;k++){const d=rr(4,18),s=rr(-12,12);box(g,rr(1,2.5),.08,rr(1,3),r()<.5?(BASE.MB||M.marble):M.ceilTile||M.paintW,face[0]+n[0]*d+u[0]*s,y0+.05,face[1]+n[1]*d+u[1]*s,rr(0,6.28),rr(-.2,.2),0)}   // the stone and the ceiling round it down too
   const yc=ceilAt(face[0]+n[0]*6,y0+1,face[1]+n[1]*6);if(yc-y0<16)ceilingTorn(g,face[0]+n[0]*6+u[0]*rr(-4,4),y0,face[1]+n[1]*6+u[1]*rr(-4,4),r()<.5?'troffer':'duct')}
  KIT.compact(g);root.add(g);
  // the doorway stays solid: nobody walks into the hoistway
  const bk=W.addPhys(face[0]-n[0]*.3,face[1]-n[1]*.3,dw/2+.2,.15,ry,-9999,-9998,'wall');
  // the fire out of it and the smoke after: each started from the impact (DAY's puffs, their time = the clock less TA)
  const P_=[],S_=[];for(let k=0;k<20*lv;k++)P_.push({p:[face[0]+n[0]*.3+u[0]*rr(-dw/2,dw/2),y0+rr(.5,dh),face[1]+n[1]*.3+u[1]*rr(-dw/2,dw/2)],v:[n[0]*rr(12,32)*lv+u[0]*rr(-6,6),rr(-1,5),n[1]*rr(12,32)*lv+u[1]*rr(-6,6)],t:dly+rr(0,.5),life:rr(1.6,3.4),s:r()});
  for(let k=0;k<10;k++)S_.push({p:[face[0]+n[0]*.4+u[0]*rr(-dw/2,dw/2),y0+rr(dh*.5,dh),face[1]+n[1]*.4+u[1]*rr(-dw/2,dw/2)],v:[n[0]*rr(1,3),rr(.2,1),n[1]*rr(1,3)],t:rr(0,20),life:rr(14,22),s:r()});
  const fb=DAY.puffs(P_,{k:[1.8,2,1.5,0],s:[1.6,3,.6,.2],hot:2.4,a:.8,gy:y0}),sm=DAY.puffs(S_,{k:[.4,.6,6,0],s:[2.2,.5,1,.05],a:.4,loop:1,gy:y0});root.add(fb,sm);
  const nf=typeof nextF=='function'?nextF(e.f):null,hc=nf!=null?FY(nf)-.1:y0+26;   /* (the storey's lights: up to the next floor) */BLOWN.push({e,g,bk,fb,sm,dly,y0,face,lv,hc});AREAS.push({g,y0,y1:y0+15,t0:dly})}
 // ---- an area's damage round a point (rays to the walls; the ceiling torn here and there)
 function walls(g,x,yf,z,n,stone,hmax){for(let k=0;k<n;k++){const a=rr(0,6.283),dx=Math.cos(a),dz=Math.sin(a),h=hitWall(x,yf+5,z,dx,dz,hmax||45);if(!h||h.d<1.5)continue;fallen(g,h,[-dx,-dz],yf,yf,stone)}}
 // ---- (round 077) lights broken by the impact: the lens dark (a cover just under it), the light it gave gone (LIGHT.dead, from 2.2 s on)
 const DEAD=[];let deadOn=null;const DEADL=litMat('deadLens',0x8f8d87,null,4),SPH=new T.SphereGeometry(.078,8,6),DISC=new T.CylinderGeometry(.34,.34,.006,20);
 function deadCover(g,f){DEAD.push(f);return;if(f.omni&&f.P>=15){for(const [r_,dy] of [[.7,-.45],[.35,-.9]])for(let i=0;i<6;i++){const a=i/6*2*PI,k=new T.Mesh(SPH,DEADL);k.position.set(f.x+Math.cos(a)*r_,f.y+.9+dy,f.z+Math.sin(a)*r_);g.add(k)}}
  else if(f.len){const L=f.len-.1;box(g,f.o=='x'?L:.97,.006,f.o=='x'?.97:L,DEADL,f.x,f.y+.004,f.z,0)}
  else part(g,DISC,DEADL,f.x,f.y-.004,f.z);DEAD.push(f)}
 // ---- (round 077) stone off in whole panels (the Naudet frames, 8:52: "Marble in the lobby cracked and fell off in large segments"): the wall's backing
 //      showing with its bonding dabs, the panel broken on the floor in big pieces, chips and dust round them, the panels beside it cracked
 const BOND=litMat('bondBack',0xffffff,canvasTex(512,512,(c,w,h)=>{c.fillStyle='#8b7a62';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){c.fillStyle='rgba('+(90+Math.random()*60|0)+','+(80+Math.random()*50|0)+','+(60+Math.random()*40|0)+',.25)';c.fillRect(Math.random()*w,Math.random()*h,2,2)}
   for(let j=0;j<6;j++)for(let i=0;i<5;i++){const x=(i+.5)*w/5+(Math.random()-.5)*30,y=(j+.5)*h/6+(Math.random()-.5)*30,rx=14+Math.random()*12,ry=11+Math.random()*10;c.fillStyle='rgba(222,214,196,.95)';c.beginPath();c.ellipse(x,y,rx,ry,Math.random()*3,0,7);c.fill();
    c.fillStyle='rgba(180,170,150,.6)';for(let k=0;k<6;k++){c.beginPath();c.arc(x+(Math.random()-.5)*rx*1.6,y+(Math.random()-.5)*ry*1.6,2+Math.random()*4,0,7);c.fill()}}}),4);
 const DUSTD=new T.MeshBasicMaterial({map:canvasTex(256,256,(c,w,h)=>{for(let i=0;i<1400;i++){const a=Math.random()*6.283,rd=Math.pow(Math.random(),.6)*w*.48;c.fillStyle='rgba(205,198,184,'+(.35*Math.random())+')';c.beginPath();c.arc(w/2+Math.cos(a)*rd,h/2+Math.sin(a)*rd,1+Math.random()*5,0,7);c.fill()}}),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});
 function bigPanel(g,h,n,yf,stone,o){o=o||{};const w=o.w||qq(3.6,6.4),hh=Math.min(h.top-(o.ylo||yf)-.4,o.hmax||qq(5,10)),u=[-n[1],n[0]],ry=Math.atan2(-u[1],u[0]);if(hh<2.5)return;const y=Math.min(h.top-hh/2-.3,(o.ylo||yf+qq(.2,3))+hh/2);
  const c=[h.x+n[0]*.03,h.z+n[1]*.03];box(g,w,hh,.04,BOND,c[0],y,c[1],ry);
  for(const [a,b] of [[-.42,-.42],[.42,-.42],[-.42,.42],[.42,.42],[0,0]])box(g,.07,.07,.09,M.steel,c[0]+u[0]*a*w,y+b*hh,c[1]+u[1]*a*w,ry);
  // what it broke into: the big pieces flat, one on its edge against the wall, chips, dust
  const nb=2+Math.floor(q()*3);for(let k=0;k<nb;k++){const d=qq(.6,4.5),sv=qq(-.6,.6)*w,p=[h.x+n[0]*d+u[0]*sv,h.z+n[1]*d+u[1]*sv],a=qq(1.4,3),b=qq(1.1,2.6);box(g,a,.09,b,stone,p[0],yf+.05+.09*k,p[1],qq(0,6.28),qq(-.08,.08),qq(-.08,.08))}
  {const p=[h.x+n[0]*.5,h.z+n[1]*.5];box(g,w*qq(.45,.7),hh*qq(.35,.5),.09,stone,p[0],yf+hh*.2,p[1],ry,qq(.18,.32),0)}
  for(let k=0;k<18;k++){const d=qq(.3,7),sv=qq(-.8,.8)*w,p=[h.x+n[0]*d+u[0]*sv,h.z+n[1]*d+u[1]*sv],sz=qq(.12,.7);box(g,sz,.06,sz*qq(.4,1),stone,p[0],yf+.035,p[1],qq(0,6.28),qq(-.2,.2),qq(-.2,.2))}
  {const k=new T.Mesh(new T.PlaneGeometry(w*1.9,w*1.6),DUSTD);k.rotation.x=-PI/2;k.position.set(h.x+n[0]*w*.55,yf+.015,h.z+n[1]*w*.55);k.rotation.z=qq(0,6.28);k.renderOrder=1;g.add(k)}
  for(const sd of [-1,1]){const e={x:h.x+u[0]*sd*(w/2+qq(.4,2)),z:h.z+u[1]*sd*(w/2+qq(.4,2))};crack(g,e,n,yf+qq(.5,2),Math.min(h.top-.2,yf+qq(5,12)))}}
 function bigWalls(g,x,yf,z,n,stone,hmax){for(let k=0;k<n;k++){const a=qq(0,6.283),dx=Math.cos(a),dz=Math.sin(a),h=hitWall(x,yf+5,z,dx,dz,hmax||45);if(!h||h.d<1.5||h.top-yf<6)continue;bigPanel(g,h,[-dx,-dz],yf,stone)}}
 // ---- (round 077) smoke hanging under the ceiling and drifting (78's hall; "more smoke")
 const SMK=[];
 function build(){if(built)return;built=true;const Y1=BASE.Y1,Y2=BASE.Y2,TRAV=M.travertine||M.marble,MB=BASE.MB||M.marble;
  // the blown entrances: 78's banks B - D, and FE 50 / CE 6 down to the lobby, the lobby's "7"
  const yI=FY(95),dlyOf=y=>.4+(yI-y)/900;   // (the fireball down the shafts: ~900 ft/s, ASSUMED)
  // (round 076b, the user: "the lobby and b1 explosion was more severe since it was towards the bottom of the shaft. major flash bang, doors ejected, damaged lights
  // around, black soot on the walls cracked marble and missing wall panels, etc. That's not limited to the area around those elevators either. all around the
  // core hallway and outer walls had varying damage") -- B1 (FE 50, CE 6) added; at the bottom of the shafts every effect doubled
  for(const e of HWD){const c=String(e.car||'').replace(/^lobby:/,''),f=e.f,banksBD=f==78&&/^PE (8[1-9]|9[0-8])$/.test(c),shaft=(c=='FE 50'||c=='CE 6')&&f>=-1&&f<=83&&f!=0,seven=c=='PE 7'&&f==1;
   if(banksBD||shaft||seven)blow(e,dlyOf(e.y0),f<=2?1.7:banksBD?1.6:.75)}   // (round 077: 78's banks 1 -> 1.6, "the entire thing just needs to be bigger")
  // 78: round the banks B - D and in the sky lobby
  {const yf=FY(78),g=new T.Group();
   for(const x of [-54.5,-27.5,27])for(const z of [-1,8,17]){walls(g,x,yf,z,2,TRAV,14);ceilingTorn(g,x+rr(-2,2),yf,z+rr(-2,2),r()<.5?'troffer':'duct')}
   for(const [x,z] of [[0,-12],[0,30],[-40,32],[40,32],[-45,-15],[45,-15],[-80,0],[80,0]]){walls(g,x,yf,z,3,TRAV,40);if(r()<.7)ceilingTorn(g,x,yf,z,r()<.5?'troffer':'duct')}
   // a strobe hanging off the wall by its wires (the user: "MAYBE firealarms or strobes?")
   {const h=hitWall(-40,yf+7,32,0,-1,30);if(h){const p=[h.x,yf+7.2,h.z+.3];seg(g,[h.x,yf+7.6,h.z+.05],p,.015,BLK);box(g,.45,.6,.25,M.faRed||M.steel,p[0],p[1]-.4,p[2],0,.5,.2)}}
   KIT.compact(g);root.add(g);AREAS.push({g,y0:yf-1,y1:FY(79),t0:dlyOf(yf)})}
  // the lobby: the concourse level's elevator lobbies and the plaza level round the core
  {const g=new T.Group();for(const z of [48,-48])for(const x of [-50,-35,-20,0,15,30,45])walls(g,x,Y1,z,3,MB,18);walls(g,-9,Y1,15,3,MB,14);   /* (the concourse level's elevator lobbies outside the core, z +-48; FE 50's) */
   // (round 077b, the user: "i dont think there was damaged marble above the plaza level in the lobby or outside the core" -- the outer walls' and the plaza
   // level's stone left whole)
   for(const z of [48,-48])for(const x of [-45,-10,25,50])if(r()<.7)ceilingTorn(g,x,Y1,z,r()<.4?'troffer':'can');
   // cans down on their wires
   const near=f=>Math.min(...BLOWN.filter(b=>f.y>b.y0&&f.y<=b.hc).map(b=>Math.hypot(f.x-b.face[0],f.z-b.face[1])),1e9);   // (round 077b: by the blown entrances -- "it was localized")
   const cans=FIX.filter(f=>!f.omni&&f.P>=10&&f.P<=14&&f.y>Y1+6&&f.y<Y2+26&&Math.max(Math.abs(f.x),Math.abs(f.z))<WH-2&&near(f)<40);for(let k=0;k<14&&cans.length;k++)canDown(g,cans.splice(Math.floor(r()*cans.length),1)[0]);
   // glass on the floor along the plaza level's tall glass, in and out
   const sh=new T.Group();for(let fi=0;fi<3;fi++)for(let k=0;k<70;k++){   /* (round 077b: some of the main windows, not all -- 260 -> 70 a face) */const u_=rr(-96,96),d=r()<.6?rr(-14,-.8):rr(1.5,16),q=FP(FACES[fi],u_,d+BASE.DG);if(q[0]<BASE.XLOW+2)continue;const gy=groundAt(q[0],q[1],Y2+1,.1);if(Math.abs(gy-Y2)>.3)continue;
    const s=rr(.08,.5);part(sh,new T.PlaneGeometry(s,s*rr(.3,1)),SHARD,q[0],Y2+.012+r()*.01,q[1],-PI/2,0,rr(0,6.28))}
   KIT.compact(sh);g.add(sh);KIT.compact(g);root.add(g);AREAS.push({g,y0:Y1-1,y1:Y2+40,t0:dlyOf(Y1)})}
  // B1 round the core
  {const g=new T.Group(),yb=FY(-1);for(const [x,z] of [[-10,35],[-12,16],[0,-12],[20,30],[-30,30],[0,52],[-50,-10]]){walls(g,x,yb,z,3,M.cmu||M.concrete,30);if(r()<.6)ceilingTorn(g,x,yb,z,r()<.5?'troffer':'duct')}
   KIT.compact(g);root.add(g);AREAS.push({g,y0:yb-1,y1:yb+14,t0:dlyOf(yb)})}
  // the smoke indoors: a haze over the view
  haze=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShaderMaterial({uniforms:{uA:{value:0},uC:{value:new T.Color(.36,.34,.31)}},vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}',
   fragmentShader:'uniform float uA;uniform vec3 uC;void main(){gl_FragColor=vec4(uC,uA);}',transparent:true,depthTest:false,depthWrite:false}));haze.renderOrder=999;haze.frustumCulled=false;haze.visible=false;root.add(haze);
  flash=new T.Mesh(new T.PlaneGeometry(4,4),new T.ShaderMaterial({uniforms:{uA:{value:0}},vertexShader:'void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}',
   fragmentShader:'uniform float uA;void main(){gl_FragColor=vec4(1.0,.93,.78,uA);}',transparent:true,depthTest:false,depthWrite:false}));flash.renderOrder=1000;flash.frustumCulled=false;flash.visible=false;scn.add(flash);flash.userData.storey='dmg';
  water();
  // ==== (round 077) the user, 18:27: "78 isnt intense enough. there should be some of the main hall lights out, more smoke, etc." / "the middle area of the
  // 1st floor main elevator hall was pretty dark, i think several fixtures around that spot should be out.."
  {const yf=FY(78),g=new T.Group();
   // (round 077b: the broken lights are picked below, by the blown entrances)
   // more down: stone in whole panels, ceilings, the hall's floor strewn
   for(const [x,z] of [[-54.5,-16],[-27,-16],[0,-16],[27,-16],[-40,-16],[13,-16],[40,-16],[-62,-16],[60,-16]]){bigWalls(g,x,yf,z,3,TRAV,14);if(q()<.65)ceilingTorn(g,x+qq(-3,3),yf,z+qq(-3,3),q()<.5?'troffer':'duct')}
   for(let k=0;k<260;k++){const x=qq(-66,66),z=qq(-23.5,-7.7),sz=qq(.15,1.6);box(g,sz,qq(.04,.18),sz*qq(.3,1),q()<.35?TRAV:q()<.5?M.ceilTile||M.paintW:q()<.5?M.steel:BLK,x,yf+.05,z,qq(0,6.28),qq(-.2,.2),qq(-.2,.2))}
   for(let k=0;k<14;k++){const k_=soot(g,qq(6,14),qq(6,14),qq(-60,60),yf+.02,qq(-22,-9),[0,1,0]);k_.rotation.z=qq(0,6.28)}
   KIT.compact(g);root.add(g);AREAS.push({g,y0:yf-1,y1:FY(79),t0:dlyOf(yf)});
   // the smoke under the vault, drifting east and west along the hall, and pouring out of the blown banks
   const L_=[];for(let k=0;k<70;k++)L_.push({p:[qq(-66,66),yf+qq(7.5,11),qq(-22,-9)],v:[qq(-.8,.8),qq(-.05,.1),qq(-.2,.2)],t:qq(6,40),life:qq(24,40),s:q()});
   for(const x of [-54.5,-27.5,27])for(let k=0;k<10;k++)L_.push({p:[x+qq(-8,8),yf+qq(4,9),qq(-3,18)],v:[qq(-.6,.6),qq(.05,.3),qq(-1.4,-.3)],t:qq(3,30),life:qq(18,30),s:q()});
   const sm=DAY.puffs(L_,{k:[.25,.12,9,0],s:[5,1.6,.55,.04],a:.42,loop:1,gy:yf});root.add(sm);SMK.push({m:sm,y0:yf})}
  {const Y1=BASE.Y1,MB=BASE.MB||M.marble,g=new T.Group();
   // (round 077b) the broken lights, by the blown entrances: within ~16' nearly all, ~28' half, ~40' a few, beyond none -- the user, 11-23: "there are too
   // many lights in the direct vicinity of the elevator explosions still on and too many that are farther away that went out. it was localized"
   for(const f of FIX){if(Math.max(Math.abs(f.x),Math.abs(f.z))>WH||(f.omni&&f.P<1)||String(f.cid).startsWith('flash'))continue;let dm=1e9;
    for(const b of BLOWN){if(f.y<b.y0||f.y>b.hc)continue;const d=Math.hypot(f.x-b.face[0],f.z-b.face[1])/Math.max(.8,Math.min(1.3,b.lv));if(d<dm)dm=d}
    const p=dm<16?.95:dm<28?.55:dm<40?.12:0;if(p&&q()<p){DEAD.push(f);if(q()<.3)arc(f.x+qq(-.4,.4),f.y-.1,f.z+qq(-.4,.4))}}
   // (round 077b) the marble round the elevator doors of the core's halls, floors 1 and 2: "not enough marble falling off around the elevator doors in the
   // main lobby core hallway" -- beside the door or over it
   for(const e of HWD){if(!(e.f==1||e.f==2)||BLOWN.some(b=>b.e===e))continue;const n=e.n,u=e.u,face=[e.x+n[0]*e.t/2,e.z+n[1]*e.t/2],dw=e.dw||4,dh=e.dh||7.5;
    for(const sd of [-1,1]){if(q()>.5)continue;const w=qq(3,4.8),o=dw/2+w/2+qq(.3,1.2),p=[face[0]+n[0]*1.5+u[0]*sd*o,face[1]+n[1]*1.5+u[1]*sd*o],h=hitWall(p[0],e.y0+4,p[1],-n[0],-n[1],3);
     if(h&&h.d<2.5&&h.top-e.y0>6)bigPanel(g,h,n,e.y0,MB,{w,ylo:e.y0+qq(.1,2.5)})}
    if(q()<.3){const p=[face[0]+n[0]*1.5,face[1]+n[1]*1.5],h=hitWall(p[0],e.y0+dh+2,p[1],-n[0],-n[1],3);if(h&&h.d<2.5&&h.top-e.y0>dh+4)bigPanel(g,h,n,e.y0,MB,{w:dw+qq(.5,2),ylo:e.y0+dh+.4,hmax:Math.min(8,h.top-e.y0-dh-.8)})}}
   // the marble off in whole panels: the hall through the core, the elevator lobbies round it, the lobby's outer walls
   for(const x of [-48,-34,-20,-6,8,22,36,50])bigWalls(g,x,Y1,-8,2,MB,16);
   for(const z of [52,-52])for(const x of [-50,-30,-10,10,30,50])bigWalls(g,x,Y1,z,2,MB,20);
   KIT.compact(g);root.add(g);AREAS.push({g,y0:Y1-1,y1:BASE.Y2+40,t0:dlyOf(Y1)})}
  // (round 077b) the broken lenses, for the shader: centre, half-length along the fixture (x, or z), half-width, half-height
  {const D=new Float32Array(256*2*4);DEAD.slice(0,256).forEach((f,i)=>{const L=f.len?f.len/2+.35:f.omni&&f.P>=15?1.2:.55,oz=f.o=='z'?1:0,w=f.len?1.05:f.omni&&f.P>=15?1.2:.55;
    D.set([f.x,f.y,f.z,L],i*4);D.set([oz,w,f.omni&&f.P>=15?1.6:.5,0],(256+i)*4)});const t=new T.DataTexture(D,256,2,T.RGBAFormat,T.FloatType);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;LU.tDead.value=t}
  // the sparks: one mesh, every emitter (a flash quad and 12 sparks each)
  {const n=ARCS.length*13,P=new Float32Array(n*12),E=new Float32Array(n*16),S4=new Float32Array(n*16),I=new Uint32Array(n*6);let v=0,ii=0;
   ARCS.forEach(a=>{for(let k=0;k<13;k++){for(const [cx,cy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){P.set([cx,cy,k],v*3);E.set([...a.p,a.t0],v*4);S4.set([a.per,a.m,0,k==12?1:0],v*4);v++}const b=v-4;I.set([b,b+1,b+2,b+2,b+1,b+3],ii);ii+=6}});
   const gm=new T.BufferGeometry();gm.setAttribute('position',new T.BufferAttribute(P,3));gm.setAttribute('aE',new T.BufferAttribute(E,4));gm.setAttribute('aS',new T.BufferAttribute(S4,4));gm.setIndex(new T.BufferAttribute(I,1));
   sparks=new T.Mesh(gm,new T.ShaderMaterial({uniforms:{uT:{value:-1},uEnd:{value:1e9},uEye:LU.uEye},vertexShader:SPV,fragmentShader:SPF,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));sparks.frustumCulled=false;sparks.renderOrder=4;root.add(sparks)}
  // doors jamming as the building settles after the sway: one in nine, any door in the building, at a time between half a minute and 50 minutes after the impact
  // (round 077b, the user: "the random doors jamming can be literally any door. generally more in the upper portions of the building. fewer in the lower floors")
  for(const d of DOORS){const k=Math.min(1,Math.max(0,(d.y0-BASE.Y2)/(FY(84)-BASE.Y2)));if(r()<.025+.25*k)d.jamAt=TA+rr(30,3000)}
  root.visible=false}
 // ---- WATER (round 076b, the user: "by 9:40 the eastern side of the lobby was getting some pretty decent standing water from the mall and leaking ceilings in the main
 // corridor because of the water pouring down stairs a and c. im sure the service corridor by stair b had a little too") -- spreading from where it comes in, by
 // the clock: the concourse level's east side from the mall (from 9:00, deep by 9:40); A and C (they end at the plaza level) pouring out at their foot from 8:55;
 // the main corridor's ceilings (the concourse level's elevator lobbies) leaking from 9:10; a little by stair B's door on the service corridor.  ASSUMED: the
 // extents and the times between his two
 const WATV='varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
 const WATF=`uniform float uK;uniform float uTm;uniform vec4 uS;uniform float uEye;uniform vec3 uSky;varying vec3 vW;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1.0,0.0)),f.x),mix(h(i+vec2(0.0,1.0)),h(i+vec2(1.0,1.0)),f.x),f.y);}
void main(){float r=uS.w>.5?(uS.x-vW.x)/uS.z:length(vW.xz-uS.xy)/uS.z;float n=nz(vW.xz*.12)*.6+nz(vW.xz*.45)*.4,c=uK*1.15-r+(n-.5)*.45;if(c<=0.0)discard;
 vec3 V=normalize(vW-cameraPosition);float F=.04+.96*pow(1.0-abs(V.y),5.0);float rp=nz(vW.xz*2.2+vec2(uTm*.7,-uTm*.5))*nz(vW.xz*3.1-vec2(uTm*.4,uTm*.6));
 vec3 col=mix(vec3(.05,.06,.07),uSky*.55+vec3(.08),clamp(F+rp*.25,0.0,1.0));gl_FragColor=vec4(col*uEye,smoothstep(0.0,.06,c)*(.55+.35*F));}`;
 function sheet(x0,z0,x1,z1,y,S,ta,tb){const m=new T.ShaderMaterial({uniforms:{uK:{value:0},uTm:{value:0},uS:{value:new T.Vector4(...S)},uEye:LU.uEye,uSky:GLASSU.uSky},vertexShader:WATV,fragmentShader:WATF,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
   k=new T.Mesh(new T.PlaneGeometry(x1-x0,z1-z0),m);k.rotation.x=-PI/2;k.position.set((x0+x1)/2,y+.015,(z0+z1)/2);k.renderOrder=2;k.frustumCulled=false;k.userData.storey='dmg';scn.add(k);
  WET.push({on:()=>k.visible,set(t){const kk=Math.max(0,Math.min(1,(t-ta)/(tb-ta)));k.visible=kk>0;m.uniforms.uK.value=kk;m.uniforms.uTm.value=performance.now()/1000%1000}})}
 // a stream of water: from the ceiling (a leak) or down a stair, scrolling, with its splash ring on the floor
 const STV='varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.0);}';
 const STF='uniform float uTm;uniform float uA;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){float s=fract(vU.y*6.0+uTm*2.6+h(vec2(floor(vU.x*6.0),1.0)));float a=(.35+.55*smoothstep(.2,.9,s))*uA;gl_FragColor=vec4(.72,.78,.82,a);}';
 function stream(x,y0,y1,z,w,ta){const m=new T.ShaderMaterial({uniforms:{uTm:{value:0},uA:{value:0}},vertexShader:STV,fragmentShader:STF,transparent:true,depthWrite:false,side:T.DoubleSide});
  const k=new T.Mesh(new T.CylinderGeometry(w,w*1.3,y1-y0,8,1,true),m);k.position.set(x,(y0+y1)/2,z);k.frustumCulled=false;k.userData.storey='dmg';scn.add(k);
  WET.push({on:()=>k.visible,set(t){const kk=Math.max(0,Math.min(1,(t-ta)/600));k.visible=kk>0;m.uniforms.uA.value=.3+.7*kk;m.uniforms.uTm.value=performance.now()/1000%1000}})}
 function water(){const Y1=BASE.Y1,Y2=BASE.Y2,T9=9*3600,M9=n=>T9+n*60;
  sheet(40,-102,102,102,Y1,[102,0,62,1],M9(0),M9(40));                                                                                         // the concourse level's east side, from the mall
  for(const [x,z] of [[-54,18],[58,19]]){sheet(x-26,z-24,x+26,z+24,Y2,[x,z,24,0],M9(-5),M9(40));for(let k=0;k<3;k++)stream(x+rr(-3,3),Y2,Y2+11,z+rr(-2,3),.12,M9(-5)+k*90)}   // A and C pouring out at the plaza level
  for(const x of [-46,-34,-20,-6,8,22,36,48]){const z=rr(9.2,11.8),yc=ceilAt(x,Y2+1,z);if(yc-Y2>14)continue;stream(x,Y2,yc,z,.04+r()*.04,M9(10)+r()*900);sheet(x-7,z-5,x+7,z+5,Y2,[x,z,6,0],M9(12)+r()*600,M9(40))}   // the main corridor's ceilings: the plaza level's core corridor from stair C to stair A, under the floors the water came down through
  sheet(-6,-20,10,-4,Y1,[3,-12,7,0],M9(15),M9(40))}                                                                                            // by stair B's door
 // ---- every frame: t = the clock (seconds from midnight of the 11th)
 // the haze by floor: [floor, [s after the impact, how thick]...] -- straight between.  The lobby (the user: "1s lobby (only inside) fills with some light haze that never
// fully dissipates either because of the elevators") thick at once, thinning to a light haze that stays; "over time, the upper floors will fill with a smokey haze"
const LOB=[[0,0],[3,0],[25,.55],[300,.34],[900,.24]],UP=(a,b)=>[[0,0],[30,0],[300,a],[1800,b],[3000,b*1.15]];
const HZ=[[78,[[0,0],[4,0],[30,.55],[600,.64],[1800,.76],[3000,.84]]],[1,LOB],[2,LOB],[-1,[[0,0],[3,0],[25,.26],[600,.14],[1200,.1]]],[77,UP(.2,.42)],[79,UP(.2,.42)],[80,UP(.18,.4)],[81,UP(.18,.4)],[82,UP(.16,.38)],[83,UP(.16,.38)],[84,UP(.14,.36)]];
const prof=(L,s)=>{if(s<=L[0][0])return L[0][1];for(let i=0;i+1<L.length;i++)if(s<L[i+1][0])return L[i][1]+(L[i+1][1]-L[i][1])*(s-L[i][0])/(L[i+1][0]-L[i][0]);return L[L.length-1][1]};
 const inT1=()=>Math.max(Math.abs(P.x),Math.abs(P.z))<WH+.5&&Math.abs(P.x)+Math.abs(P.z)<K+2;
 function step(t){if(!built)return;const s=t-TA,now=s>=0&&!(typeof COL!='undefined'&&t>=COL.TC[0]+12);   // (round 077: 1 WTC down -- nothing of it left, its blockers gone)
  if(now!==on){on=now;root.visible=now;for(const b of BLOWN){for(const p of b.e.panels){p.m.visible=!now;if(now){if(p.col.y1s==null){p.col.y0s=p.col.y0;p.col.y1s=p.col.y1}p.col.y0=-9999;p.col.y1=-9998}else if(p.col.y1s!=null){p.col.y0=p.col.y0s;p.col.y1=p.col.y1s}}
    b.bk.y0=now?b.y0:-9999;b.bk.y1=now?b.y0+9:-9998;if(b.e.lens)for(const k of [1,-1])if(b.e.lens[k])b.e.lens[k].visible=!now}
   GLASSU.uShat.value=now?1:0}
  {const k=!now?0:(typeof COL!='undefined'&&t>=COL.TC[1]+8)?2:1;if(GLASSU.uShat.value!==k)GLASSU.uShat.value=k}   // (round 077b: more of them when 2 WTC falls)
  ELEV_OUT=(s>=0&&s<2.2)||(typeof COL!='undefined'&&COL.cutDone(t));   // (round 077: and for good once the mains are cut at 9:59)
   // (every car frozen through the flicker; after it, each its own fate -- 34_day.js)
  const live=tp!=null&&t>tp&&t-tp<1.5,t0=tp;tp=t;
  // (round 077b) the escalators stop about a minute after the impact (the user, 11-23) -- and run again if the clock is dragged back before it
  if(t0!=null){const te=TA+60;if(t0<te&&t>=te)for(const u of ESC.U)u.run=false;else if(t0>=te&&t<te)for(const u of ESC.U)u.run=true}
  for(const w of WET)w.set(t);
  {const dn=s>=2.2;if(dn!==deadOn){deadOn=dn;LIGHT.dead(DEAD,dn);LU.uDeadN.value=dn?Math.min(256,DEAD.length):0}}   // (round 077) the broken fixtures out once the flicker is over
  LU.uFogD.value=0;
  if(!now){haze.visible=false;flash.visible=false;return}
  // (round 077) the sparks, and their crackle close by
  if(sparks){const cut=typeof COL!='undefined'?COL.cutAt()-TA:1e9;sparks.material.uniforms.uT.value=s;sparks.material.uniforms.uEnd.value=cut;
   if(live&&s<cut)for(const a of ARCS){const tt=s-a.t0;if(tt<0)continue;const k=Math.floor(tt/a.per);if(k===a.k)continue;const was=a.k;a.k=k;if(was<0||!((a.m>>(k%24))&1))continue;
    const d=Math.hypot(cam.position.x-a.p[0],cam.position.y-a.p[1],cam.position.z-a.p[2]);if(d<45)AUD.zap(new T.Vector3(...a.p))}}
  for(const q_ of SMK){q_.m.material.uniforms.uT.value=s;q_.m.visible=Math.abs(cam.position.y-q_.y0)<30}
  // the flash-bang of a doorway close by as the fireball comes out of it
  {let fa=0;for(const b of BLOWN){const dy=Math.abs(cam.position.y-(b.y0+5)),d=Math.hypot(cam.position.x-b.face[0],cam.position.z-b.face[1]);if(dy>9||d>140)continue;
    const near=(1-d/140)*Math.min(1,b.lv);if(s>=b.dly)fa=Math.max(fa,near*Math.exp(-(s-b.dly)/.2));if(live&&t0-TA<b.dly&&s>=b.dly&&near>.08)AUD.bang(new T.Vector3(b.face[0],b.y0+4,b.face[1]),near*1.4)}
   flash.visible=fa>.01;if(flash.visible){flash.material.uniforms.uA.value=Math.min(.95,fa);const d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);flash.position.copy(cam.position).addScaledVector(d,.45);flash.quaternion.copy(cam.quaternion)}}
  for(const b of BLOWN){b.fb.material.uniforms.uT.value=s;b.sm.material.uniforms.uT.value=s;const v=Math.abs(cam.position.y-b.y0)<30;b.fb.visible=b.sm.visible=v&&s>b.dly-.1}
  for(const a of AREAS)a.g.visible=s>=(a.t0||0)&&cam.position.y>a.y0-14&&cam.position.y<a.y1+14;   // (round 077b: not before the blast reaches it -- the user: "it just spawns in before the explosions even happen")
  // the haze where he is
  let k=0;if(inT1()&&!P.god){const f=storeyAt(P.y+2.5),fl=P.y<FY(1)-.5?-1:P.y<FY(2)-.5?1:f;for(const [q,L] of HZ)if(q==fl)k=prof(L,s)}
  // (round 077) the smoke as a fog by distance, lit by the light where he stands, and a lighter veil over the view
  if(k>.005){const E=LIGHT.here(),e=(E[0]+E[1]+E[2])/3,fl=LU.uFloorL.value,Lm=fl+(1-fl)*(1-Math.exp(-LU.uExpo.value*e));LU.uFogD.value=k*.026;LU.uFogC.value.set(.46*Lm,.44*Lm,.41*Lm)}
  haze.visible=k>.005;if(haze.visible){haze.material.uniforms.uA.value=k*.38;const d=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion);haze.position.copy(cam.position).addScaledVector(d,.5);haze.quaternion.copy(cam.quaternion)}}
 return{build,step,wet:()=>WET,blown:()=>BLOWN,areas:()=>AREAS,haze:()=>haze,ceilAt,hitWall}})();
