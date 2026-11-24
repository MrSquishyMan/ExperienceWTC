// ---------------------------------------------------------------------------------------------------------------
// 4, 5 AND 6 WTC (round 078, the user: "the exteriors of these buildings needs to be of the same quality as the twins. they don't need interior other than
// floors and columns").  OUTSIDE ONLY: nobody goes in (their lobbies are the next round's).
//
// SOURCES (plans/site/r078; readings in ANSWERS.md)
//   where       the user's marked concourse plan: each building's overhang (the dashed outline) and its 30' x 30' column grid ("4-6 are 30ft x 30ft grids; 6
//               has two n/s bay spacings that are 27'6 ... the overhangs on 4-6 are all 15ft c-to-c on the columns ... 6s southern-most and western-most
//               overhangs ... are 12'6"); every column of the grid stands from the plaza's level up ("4 and 5 were missing some on the concourse level. thats
//               bc of IRT below. but the normal grid resumes at plaza level and up")
//   4 and 5     4 WTC's curtain wall sheets ("for 4 and 5, use the specific sheets of 4s arch set"): A-F-106 (the wall's elevation and section) -- the levels
//               (plaza El 332; 4th 359'-0"; 5th 374'-8"; 12'-0" to the 8th at 410'-8"; 9th 423'-8"; roof slab 440'-8"; parapet 444'-8"), the glass (11'-4" /
//               7'-8" / 8'-8" / 12'-0") over 4'-4" spandrel panels, the 4'-10" fascia under the 4th floor down to the arcade (El 354'-4"); A-F-110 (plan
//               details): a 2'-6" module, MAJOR, MAJOR, minor mullions -- the major a tapered fin 11" at the wall, 7" at its nose, round a 4" x 4" tube
//   6           A-C-107 (U.S. CUSTOM HOUSE, NORTH ELEVATION): 3rd floor El 352, 12'-0" storeys to the 7th at 400, 8th 413'-6", roof slab 430'-6", coping
//               433'-6"; ALUM COLUMN COVERs every 30', on the middles of the plaza's bays, ALUM MULLIONS at 5'-0" between; ALUM FASCIA PANELS, a CEMENT
//               PLASTER SOFFIT, ALUM TRUSS COVERs (the arcade's ribs), ALUM COLUMN COVERs below
//   the arcades the elevations and the photographs (p32, p68 - p70): from each column of the outer row dark ribs curve up and out -- two along the wall, two
//               on the diagonal to the middles of the bays at the fascia (where A-C-107's column covers come down), one to a corner -- with the cream
//               soffit vaulted between them
// ASSUMED / GENERALIZED, said to be: the glass's heights on 6 WTC (the sheet read for its levels only), the ribs' curve (a quarter ellipse from 11' / 9'-6"
// over the plaza), the shop fronts (glass in 5' lights; on the street sides down to the walk), the penthouses' sizes ("all plaza buildings had rooftop
// penthouses. the main ones were 10ft. 5 had two extra ones"), the ceilings' lights (a plain grid: "for now just full empty floors")
// ---------------------------------------------------------------------------------------------------------------
const PB=(()=>{const M=MAT,Y2=BASE.Y2,E=el=>el-302,rad=PI/180;
 const DK=mat('pbBlack',0x25221f),SP=mat('pbSpandrel',0x2f2b27),DK6=mat('pb6Bronze',0x2a2622),DKL=mat('pbBlackWashed',0x181614),LOUV=mat('pbLouver',0xffffff,TX.paint(64,64,(u,v,x,y)=>{const j=(y%8)<3?-26:0,n=(TX.hash(x,y,9)-.5)*4;return[52+j+n,50+j+n,47+j+n]}),2),CRM=mat('pbSoffit',0xe6dcb6),CARPET=mat('pbFloor',0x4a4d50),COLM=mat('pbColumn',0x7a766e),ROOF=mat('pbRoof',0x3b3b39),BACK=mat('pbShopBack',0x1c1b1a);
 // the glass: the towers' glass shader, bronze, letting far less through (the photographs: near-black by day)
 const GL=Object.assign(new T.ShaderMaterial({uniforms:Object.assign({},M.glass.uniforms,{tint:{value:new T.Color(0x4a3a28)},uT:{value:.17}}),transparent:true,depthWrite:false,defines:Object.assign({},M.glass.defines),
   vertexShader:M.glass.vertexShader,fragmentShader:M.glass.fragmentShader}),{userData:{u:4,key:'glassPB',base:new T.Color(0x4a3a28)}});
 // the ceilings: a plain grid of lit fixtures (one texture = 10' x 10'), on the buildings' own supply -- dark with the mains (RULES 139)
 POWER.add('site','WTC 3 - 6: lighting',null);
 const CEIL=(()=>{const tx=canvasTex(128,128,(c,w,h)=>{c.fillStyle='#77746c';c.fillRect(0,0,w,h);c.fillStyle='#fff3d2';for(const [x,y] of [[18,12],[82,12],[18,76],[82,76]])c.fillRect(x,y,28,40)});tx.wrapS=tx.wrapT=T.RepeatWrapping;
   return Object.assign(new T.MeshBasicMaterial({map:tx}),{userData:{u:10,key:'pbCeil',base:new T.Color(0xffffff)}})})();
 const BULB=Object.assign(new T.MeshBasicMaterial({color:0x8a8778}),{userData:{u:4,key:'pbBulb',base:new T.Color(0x8a8778)}});   // the roof line's lamps (the user: "the roof line lights were there"): lit after dark
 const lit=()=>{CEIL.color.setScalar(POWER.fed('site')?1:.26)};POWER.hooks.push(lit);
 const pip=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 // a polygon's edges moved in by ov(a, b) each
 const inset=(O,ov)=>{const n=O.length,Ln=[];for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],o=typeof ov=='function'?ov(a,b):ov;Ln.push({p:[a[0]-d[1]*o,a[1]+d[0]*o],d})}
  return O.map((_,i)=>{const A=Ln[(i+n-1)%n],B=Ln[i],den=A.d[0]*B.d[1]-A.d[1]*B.d[0],t=((B.p[0]-A.p[0])*B.d[1]-(B.p[1]-A.p[1])*B.d[0])/den;return[A.p[0]+A.d[0]*t,A.p[1]+A.d[1]*t]})};
 // a vertical face on the plan segment a -> b moved q along its outward normal (the polygon runs so that (dz, -dx) points out), facing out
 const vq=(m,a,b,q,y0,y1,inw)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/L*q,nz=-(b[0]-a[0])/L*q,A=[a[0]+nx,a[1]+nz],B=[b[0]+nx,b[1]+nz];
  SB.face(m,inw?[[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]]:[[B[0],y0,B[1]],[A[0],y0,A[1]],[A[0],y1,A[1]],[B[0],y1,B[1]]])};
 const built={};
 function build(S){const g=new T.Group();g.userData.storey='site';PLAZA.group.add(g);const t0=performance.now(),k6=S.kind==6,MD=k6?DK6:DK,ML=k6?DK6:DKL;   /* (the user, 11-23: 6 "all the same tone of black"; 4 / 5 "the 4th floor spandrel and all cladding below it are a slightly darker black since they were washed recently") */
  const O=S.out.map(p=>p.slice());if(SB.area(O)<0)O.reverse();const n=O.length,ovf=S.ov||(()=>15),I=inset(O,ovf),IN=inset(O,(a,b)=>ovf(a,b)-.4),OUT_=inset(O,(a,b)=>ovf(a,b)+.4);
  const F=S.F,GH=S.G,nf=F.length,ysf=S.ysf,ys=S.ys,yR=S.roof,yP=S.par,yF=F[0]+.5,yT=F[nf-1]+.5+GH[nf-1];           // floors, glass heights; the soffit, the ribs' springing; the roof slab, the parapet; the first sill, the last head
  // ---- the columns: the whole grid from the plaza up; the outer row carries the arcade
  const cols=[],per=[];for(const x of S.xs)for(const z of S.zs)if(pip(x,z,IN)){cols.push([x,z]);if(!pip(x,z,OUT_))per.push([x,z])}
  for(const [x,z] of cols)if(!per.some(p=>p[0]==x&&p[1]==z))SB.box(COLM,x-1.1,z-1.1,x+1.1,z+1.1,Y2,yR,'tb');
  // ---- the arcade: per bay of the outer row -- the shop front, the ribs, the vault
  const N=8,curve=(c,e)=>{const P=[];for(let i=0;i<=N;i++){const t=i/N;P.push([c[0]+(e[0]-c[0])*t,ysf-(ysf-ys)*(1-Math.sqrt(1-(1-t)*(1-t))),c[1]+(e[1]-c[1])*t])}return P};
  const ribs=new Set(),rib=(c,e)=>{const key=[c,e].map(p=>p.map(v=>v.toFixed(1))).join('|');if(ribs.has(key))return;ribs.add(key);const P=curve(c,e),L=Math.hypot(e[0]-c[0],e[1]-c[1]),px=-(e[1]-c[1])/L*.55,pz=(e[0]-c[0])/L*.55;
   for(let i=0;i<N;i++){const a=P[i],b=P[i+1],da=1.5-.8*i/N,db=1.5-.8*(i+1)/N,al=[a[0],a[1]-da,a[2]],bl=[b[0],b[1]-db,b[2]];
    for(const s of [-1,1]){const o=[px*s,0,pz*s],q=[[al[0]+o[0],al[1],al[2]+o[2]],[bl[0]+o[0],bl[1],bl[2]+o[2]],[b[0]+o[0],b[1]+.05,b[2]+o[2]],[a[0]+o[0],a[1]+.05,a[2]+o[2]]];SB.face(ML,s>0?q:q.reverse())}
    SB.down(ML,[[al[0]-px,al[1],al[2]-pz],[bl[0]-px,bl[1],bl[2]-pz],[bl[0]+px,bl[1],bl[2]+pz],[al[0]+px,al[1],al[2]+pz]])}};
  const web=(c,e1,e2)=>{const A=curve(c,e1),B=curve(c,e2);SB.down(CRM,[A[0],A[1],B[1]]);for(let i=1;i<N;i++)SB.down(CRM,[A[i],A[i+1],B[i+1],B[i]])};
  const lvl=(p,nx,nz)=>{const v=PLAZA.level(p[0]+nx*2.5,p[1]+nz*2.5);return v>-1e8?v:Y2};let nbay=0,nst=0;const firstO=[],lastO=[],edgeN=[];
  for(let j=0;j<n;j++){const a=I[j],b=I[(j+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],nx=d[1],nz=-d[0],ov=ovf(O[j],O[(j+1)%n]);edgeN.push([nx,nz]);
   const on=per.map(p=>({p,t:(p[0]-a[0])*d[0]+(p[1]-a[1])*d[1],e:Math.abs((p[0]-a[0])*nx+(p[1]-a[1])*nz)})).filter(q=>q.e<.5&&q.t>-.5&&q.t<L+.5).sort((u,v)=>u.t-v.t).map(q=>q.p);
   for(let k=0;k+1<on.length;k++){const c0=on[k],c1=on[k+1],cm=[(c0[0]+c1[0])/2,(c0[1]+c1[1])/2],om=[cm[0]+nx*ov,cm[1]+nz*ov];nbay++;if(k==0)firstO[j]=om;lastO[j]=om;
    rib(c0,cm);rib(c1,cm);rib(c0,om);rib(c1,om);web(c0,cm,om);web(c1,om,cm);if(k>0){const op=[(on[k-1][0]+c0[0])/2+nx*ov,(on[k-1][1]+c0[1])/2+nz*ov];web(c0,op,om)}
    // the shop front on the column line: glass in 5' lights to the soffit; on a street side from the walk up, the floor's edge a dark band
    if(S.open&&S.open.skip(c0,c1))continue;   /* (the open bay: no shop front on the outer row there) */
    const g0=lvl(c0,nx,nz),g1=lvl(c1,nx,nz),str=Math.min(g0,g1)<Y2-.3,q=-.35,bl=Math.hypot(c1[0]-c0[0],c1[1]-c0[1]),A=[c0[0]+nx*q,c0[1]+nz*q],B=[c1[0]+nx*q,c1[1]+nz*q];if(str)nst++;
    SB.face(GL,[[B[0],g1,B[1]],[A[0],g0,A[1]],[A[0],ysf,A[1]],[B[0],ysf,B[1]]]);
    const nm=Math.round(bl/5);for(let i=1;i<nm;i++){const t=i/nm,x=c0[0]+(c1[0]-c0[0])*t,z=c0[1]+(c1[1]-c0[1])*t;SB.obox(ML,x+nx*(q+.2),z+nz*(q+.2),.22,.5,Math.atan2(-d[1],d[0]),g0+(g1-g0)*t,ysf,'tb')}
    vq(ML,c0,c1,q+.3,Y2+8.4,Y2+8.75);vq(ML,c0,c1,q+.3,ysf-1,ysf);
    if(str){vq(ML,c0,c1,q+.3,Y2-1.7,Y2+.5);SB.face(BACK,[[c1[0]-nx*3.2,Math.min(g0,g1)-.5,c1[1]-nz*3.2],[c0[0]-nx*3.2,Math.min(g0,g1)-.5,c0[1]-nz*3.2],[c0[0]-nx*3.2,Y2-1.7,c0[1]-nz*3.2],[c1[0]-nx*3.2,Y2-1.7,c1[1]-nz*3.2]])}
    else vq(ML,c0,c1,q+.3,Y2,Y2+.6);
    W.addPhys(cm[0],cm[1],bl/2,.3,Math.atan2(-d[1],d[0]),Math.min(g0,g1)-1,ysf,'glass')}}
  // the corners: where the overhang turns out, a rib to its corner and the vault each side of it
  for(let j=0;j<n;j++){const jp=(j+n-1)%n,dp=[I[j][0]-I[jp][0],I[j][1]-I[jp][1]],dn=[I[(j+1)%n][0]-I[j][0],I[(j+1)%n][1]-I[j][1]];if(dp[0]*dn[1]-dp[1]*dn[0]<=0||!lastO[jp]||!firstO[j])continue;
   const c=per.find(p=>Math.hypot(p[0]-I[j][0],p[1]-I[j][1])<.6);if(!c)continue;rib(c,O[j]);web(c,lastO[jp],O[j]);web(c,O[j],firstO[j])}
  // the outer row's covers: 4 / 5 a square on the diagonal (the 1998 sheets' details 4 and 5 / A-3); 6 square to the wall (A-C-107)
  for(const c of per){let yb=1e9;for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]])yb=Math.min(yb,PLAZA.level(c[0]+nx*2.5,c[1]+nz*2.5));if(!(yb>-1e8))yb=Y2;
   SB.obox(ML,c[0],c[1],k6?3:2.5,k6?3:2.5,k6?0:PI/4,yb-.3,ys+1.2,'tb');W.addPhys(c[0],c[1],k6?1.5:1.25,k6?1.5:1.25,k6?0:PI/4,yb-1,ysf,'column')}
  // ---- the plaza level inside: its floor, its ceiling at the soffit's level
  SB.flat(CARPET,I,Y2+.03,true);SB.flat(CEIL,I,ysf-.04,false);
  // (not built inside: 30' behind the shop fronts a plain dark wall -- nobody looks through the building at the plaza's level; the lobbies are the next round's)
  SB.prism(BACK,inset(I,k6?45:30),Y2,ysf,{top:false});
  // (6 WTC) one bay left open under the building, its glass set back (the plaza level's plan, the user: "one set of bays just be an awning since the windows are set back")
  if(S.open){const o=S.open;SB.box(CRM,o.x0-.4,o.z0-.4,o.x1+.4,o.z1+.4,ysf-.08,ysf-.06,'tnsew');SB.box(PLAZA.M.AGG||CARPET,o.x0-.4,o.z0,o.x1,o.z1+12.6,Y2+.02,Y2+.06,'bnsew');   /* (its floor the plaza's paving, laid over the interior's) */
   for(const [a,b] of o.glass){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],ry=Math.atan2(-d[1],d[0]);vq(GL,a,b,0,Y2,ysf);vq(ML,a,b,.05,Y2,Y2+.6);vq(ML,a,b,.05,Y2+8.4,Y2+8.75);vq(ML,a,b,.05,ysf-1,ysf);
    const nm=Math.round(L/5);for(let i=1;i<nm;i++)SB.obox(ML,a[0]+d[0]*i*L/nm+d[1]*.2,a[1]+d[1]*i*L/nm-d[0]*.2,.22,.5,ry,Y2,ysf,'tb');W.addPhys((a[0]+b[0])/2,(a[1]+b[1])/2,L/2,.3,ry,Y2,ysf,'glass')}
   // the elevator up from the lobby's lower level (the user: "the gray box ... is the elevator from the lower portion of the lobby (which connects to 1s lobby)") --
   // ASSUMED: its place in the open bay, its size; grey metal panels, a pair of doors on its south face
   {const e=o.elev,GR_=mat('pbElevGrey',0x8c8f91);SB.box({s:GR_,t:GR_},e[0]-4.5,e[1]-4.5,e[0]+4.5,e[1]+4.5,Y2,ysf-.1);SB.box(M.steel,e[0]-1.75,e[1]+4.5,e[0]+1.75,e[1]+4.56,Y2,Y2+7.2,'tbn');SB.box(GR_,e[0]-.02,e[1]+4.56,e[0]+.02,e[1]+4.58,Y2,Y2+7.2,'tbn');W.addPhys(e[0],e[1],4.5,4.5,0,Y2,ysf,'wall')}}
  // (6 WTC) the house's name in stainless letters on the fascia (the user's photographs)
  if(S.name6){const [a,b,c]=S.name6,tx=texMat('pb6Name',canvasTex(1024,64,(cx,w,h)=>{cx.clearRect(0,0,w,h);cx.fillStyle='#d9dbdc';cx.font='bold 52px Helvetica,Arial';cx.textAlign='center';cx.textBaseline='middle';cx.fillText('U.S. CUSTOMHOUSE',w/2,h/2+3)}));tx.defines.CUT='';tx.needsUpdate=true;
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],nx=d[1],nz=-d[0],m=[(a[0]+b[0])/2+nx*.08,(a[1]+b[1])/2+nz*.08],hw=21,yc=(ysf-.6+yF)/2;
   SB.face(tx,[[m[0]+d[0]*hw,yc-1.3,m[1]+d[1]*hw],[m[0]-d[0]*hw,yc-1.3,m[1]-d[1]*hw],[m[0]-d[0]*hw,yc+1.3,m[1]-d[1]*hw],[m[0]+d[0]*hw,yc+1.3,m[1]+d[1]*hw]],[[0,0],[4,0],[4,4],[0,4]])}
  // ---- the upper storeys.  Each face: the fascia, per storey the glass and the spandrel over it, the top panels and the coping; the mullions
  const Oi=inset(O,.5);
  for(let j=0;j<n;j++){const a=O[j],b=O[(j+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],nx=d[1],nz=-d[0],ry=Math.atan2(-d[1],d[0]);
   vq(ML,a,b,0,ysf-.6,yF);SB.down(ML,[[a[0],ysf-.6,a[1]],[b[0],ysf-.6,b[1]],[b[0]-nx*.6,ysf-.6,b[1]-nz*.6],[a[0]-nx*.6,ysf-.6,a[1]-nz*.6]]);vq(ML,a,b,-.6,ysf-.6,ysf,true);                // the fascia, its foot, its back down to the vault
   for(let f=0;f<nf;f++){const y0=F[f]+.5,y1=y0+GH[f];vq(GL,a,b,-.3,y0,y1);if(f<nf-1){vq(k6?DK6:f==0?DKL:SP,a,b,-.12,y1,F[f+1]+.5);vq(f==0?ML:MD,a,b,.06,F[f+1]+.34,F[f+1]+.5)}}                              // glass; the spandrel panel, the sill's line on it
   vq(MD,a,b,0,yT,yP);vq(MD,a,b,-1,yR,yP,true);SB.run(MD,[a[0]-nx*.4+d[0]*-.1,a[1]-nz*.4+d[1]*-.1],[b[0]-nx*.4+d[0]*.1,b[1]-nz*.4+d[1]*.1],1.5,yP,yP+.3);                                   // the top panels, the parapet's back, the coping
   if(!k6){const nm=Math.round(L/2.5);for(let i=1;i<nm;i++){const s=i*L/nm,x=a[0]+d[0]*s,z=a[1]+d[1]*s;
      if(i%3)SB.prism(MD,[[x-d[0]*.47,z-d[1]*.47],[x+d[0]*.47,z+d[1]*.47],[x+d[0]*.29+nx,z+d[1]*.29+nz],[x-d[0]*.29+nx,z-d[1]*.29+nz]],yF-.4,yT+.3,{bottom:true});   // MAJOR: the tapered fin
      else SB.obox(MD,x+nx*.25,z+nz*.25,.21,.5,ry,yF,yT,'b')}}                                                                                                       // minor
   else{const g_=(Math.abs(d[0])>.5?S.xs:S.zs).filter(v=>{const t=(v-(Math.abs(d[0])>.5?a[0]:a[1]))*(Math.abs(d[0])>.5?d[0]:d[1]);return t>1&&t<L-1}).map(v=>(v-(Math.abs(d[0])>.5?a[0]:a[1]))*(Math.abs(d[0])>.5?d[0]:d[1])).sort((u,v)=>u-v),cv=[];
    for(let i=0;i+1<g_.length;i++)cv.push((g_[i]+g_[i+1])/2);if(g_.length){if(g_[0]>20)cv.push(g_[0]-15);if(L-g_[g_.length-1]>20)cv.push(g_[g_.length-1]+15)}
    for(const s of cv)SB.obox(DK6,a[0]+d[0]*s+nx*.45,a[1]+d[1]*s+nz*.45,2,.9,ry,ysf-.6,yP,'b');                                                                       // ALUM COLUMN COVER: on the middle of a bay below, down to the ribs' meeting
    const nm=Math.round(L/5);for(let i=1;i<nm;i++){const s=i*L/nm;if(cv.some(c=>Math.abs(c-s)<1.6))continue;SB.obox(DK6,a[0]+d[0]*s+nx*.3,a[1]+d[1]*s+nz*.3,.3,.6,ry,yF,yT,'b')}}
   SB.box(MD,a[0]-.5,a[1]-.5,a[0]+.5,a[1]+.5,ysf-.6,yP+.3);                                                                                                            // the corner mullion
   // the roof line's lamps: one every 2'-6" on the coping
   for(let s=1.25;s<L;s+=2.5)SB.box(BULB,a[0]+d[0]*s-.14,a[1]+d[1]*s-.14,a[0]+d[0]*s+.14,a[1]+d[1]*s+.14,yP+.3,yP+.62,'b')}
  // ---- the floors: a slab and a lit ceiling per storey; the roof, its penthouses
  for(let f=0;f<nf;f++){SB.flat(CARPET,Oi,F[f],true);SB.flat(CEIL,Oi,F[f]+.5+GH[f]+.1,false)}SB.flat(ROOF,Oi,yR,true);
  // the penthouses (the roof plans, checked against the aerials -- the user, 11-23: "check the roof plans and check them against real photos"): metal panel walls,
  // a band of louvers (A-F-94 / 95: "LOUVER PANELS" round the mechanical equipment rooms), a coping
  for(const p of S.pent){const [x0,z0,x1,z1,h]=p;SB.box({s:MD,t:ROOF},x0,z0,x1,z1,yR,yR+h,'b');SB.box(MD,x0-.25,z0-.25,x1+.25,z1+.25,yR+h-.4,yR+h+.15,'b');
   for(const [a,b] of [[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);vq(LOUV,b,a,.03,yR+2.2,yR+h-1.6,true)}}
  const ms=SB.flush(g,S.name);built[S.name]={group:g,cols:cols.length,per:per.length,bays:nbay,street:nst,tris:ms.tris,meshes:ms.length,top:yP,ms:Math.round(performance.now()-t0),S};return built[S.name]}
 // ---- the three
 const X4=k=>365.4+30*k,Z4=k=>156.9+30*k,X5=k=>245.4+30*k,Z5=k=>-315+30*k,X6=k=>-224.4+30*k,seq=(f,n)=>[...Array(n)].map((_,k)=>f(k));
 const L45={F:[359,374+8/12,386+8/12,398+8/12,410+8/12,423+8/12].map(E),G:[11+4/12,7+8/12,7+8/12,7+8/12,8+8/12,12],ysf:E(354+4/12),ys:E(343),roof:E(440+8/12),par:E(444+8/12)};
 const SPEC=[Object.assign({name:'4 WTC',kind:4,xs:seq(X4,11),zs:seq(Z4,11),out:[[350.4,471.9],[530.4,471.9],[530.4,441.9],[680.4,441.9],[680.4,291.9],[620.4,291.9],[620.4,141.9],[470.4,141.9],[470.4,291.9],[350.4,291.9]],pent:[[512,207,575,399,10]]},L45)   /* (A-F-94 / 95: the mechanical equipment rooms and the elevator machine room, 65'-0" wide, one long penthouse over the core) */,
  Object.assign({name:'5 WTC',kind:5,xs:seq(X5,14),zs:seq(Z5,11),out:[[620.4,0],[620.4,-150],[650.4,-150],[650.4,-300],[440.4,-300],[440.4,-330],[230.4,-330],[230.4,-120],[410.4,-120],[410.4,-150],[470.4,-150],[470.4,0]],pent:[[302,-272.5,577.5,-207.5,10],[515,-118,572,-64,8],[250,-312,286,-284,8]]},L45)   /* (A-E-57 BULKHEAD ROOF PLAN: 275'-6" x 65'-0", 10'-0" over the main roof; the two smaller ones (the user: "5 had two extra ones") ASSUMED in size and place) */,
  {name:'6 WTC',kind:6,xs:seq(X6,14),zs:[-345,-315,-285,-255,-225,-195,-167.5,-140],ov:(a,b)=>(a[0]==b[0]&&a[0]==-236.9)||(a[1]==b[1]&&a[1]==-127.5)?12.5:15,
   out:[[180.6,-180],[180.6,-330],[.6,-330],[.6,-360],[-236.9,-360],[-236.9,-210],[-149.4,-210],[-149.4,-127.5],[30.6,-127.5],[30.6,-180]],pent:[[-156.4,-293,60.8,-241.5,10.5]],open:{x0:-134.4,x1:-104.4,z0:-225,z1:-140,glass:[[[-104.4,-140],[-104.4,-225]],[[-104.4,-225],[-134.4,-225]]],elev:[-119.4,-160],
    skip:(a,b)=>(Math.abs(a[0]+134.4)<.5&&Math.abs(b[0]+134.4)<.5&&Math.max(a[1],b[1])<=-139&&Math.min(a[1],b[1])>=-226)||(Math.abs(a[1]+140)<.5&&Math.abs(b[1]+140)<.5&&Math.max(a[0],b[0])<=-104&&Math.min(a[0],b[0])>=-135)},
   name6:[[180.6,-180],[30.6,-180]],   /* (A-C-34 - 37: the bulkhead 217'-2" x 51'-6" over mechanical equipment rooms 1 and 2; 6 WTC's plaza level (A-C-9): the bay x -134 .. -104 open from the 4th row to the south face) */
   F:[352,364,376,388,400,413.5].map(E),G:[7+8/12,7+8/12,7+8/12,7+8/12,9+2/12,12],ysf:E(347.5),ys:E(341.5),roof:E(430.5),par:E(433.5)}];
 function buildAll(){for(const S of SPEC)if(S.kind!=4)build(S);lit();return built}   /* (round 078A: 4 WTC is 40_wtc4.js's; 5 and 6 WTC stay here as PLACEHOLDERS until their own rounds) */
 // the roof line's lamps on after dark, while their supply is on
 let bk=-1;function step(){const h=clk/3600,day=h<12?Math.min(1,Math.max(0,(h-6.75)/.25)):1-Math.min(1,Math.max(0,(h-18.75)/.25)),k=day<.5&&POWER.fed('site')?1:0;if(k!=bk){bk=k;BULB.color.setHex(k?0xfff1c4:0x8a8778)}}
 return{build:buildAll,step,built,SPEC,GL,CEIL,BULB,inset,pip,vq}})();
