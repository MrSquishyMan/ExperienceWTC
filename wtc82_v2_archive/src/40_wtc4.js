// ---------------------------------------------------------------------------------------------------------------
// 4 WTC, THE SOUTHEAST PLAZA BUILDING -- round 078A, PASS 2: flattened and rebuilt from what each sheet DRAWS (the user, 11-24 01:48: "go through every plan to
// match specifically what is called for and designed, then check against the photos").  The readings: plans/site/r078a/4wtc/SPEC_PASS2.md (A-F-102 - 107,
// 109, 110, 112, 114, 115; the CEC 1995 stair tower set); the photographs: PHOTOS.md.  OUTSIDE ONLY.
//   the cantilever   truss covers = 1'-11" aluminium U boxes from each column at 45 deg to the fascia's mid-bays, 4' deep at the column, 1'-5" at the fascia,
//                    their soffit El 348'-11" -> level El 354'-4" at 17'-8" (A-F-107 A); the plaster soffit nearly flat between them (El 352'-11" at the columns,
//                    354'-8" mid-bay at the window wall, ~355'-6" at the fascia); the fascia's bottom a straight line at El 355'-6" (A-F-106)
//   the wall         majors (tapered covers 10" -> 7", 11" out) every 5' through the spandrels; minors 2 5/8" on the glass; 4'-4" panels; the glass set back;
//                    the fascia and the parapet panel stand past the wall's face; the 9th floor's louvers face by face (A-F-102 - 106, 109, 110)
//   the plaza level  the window wall on the column line bay by bay in its TYPE (A-F-114 / 115, tagged on A-F-102 - 105): the segmental arch head (352'-11 5/8"
//                    -> 354'-8"), spandrel 343'-5" -> 347'-7", doors, revolving doors, louvers, stone bays, the street bays two storeys high
//   2001             the tenants from the newest photographs: the Mall's entrance and its two red canopies, Xando Cosi, Gemelli, the lobby, PATH's court doors
//   the roof         gravel, the south hip, the washer track; the bulkhead (A-F-112) BLACK in 5' louver panels with flush end panels, gravel roof, gravel stop
// GENERALIZED, said: the stores' lettering plain (no logos); door hardware plain; the stone's coursing
// ---------------------------------------------------------------------------------------------------------------
const WTC4=(()=>{const M=MAT,Y2=BASE.Y2,E=el=>el-302,g=new T.Group();g.userData.storey='site';PLAZA.group.add(g);const R2=Math.SQRT2;
 // ---- materials: black anodized aluminium; the 4th floor spandrel and everything below it washed darker before 9/11 (the user)
 const BK=mat('w4Black',0x1e1c1a),BKW=mat('w4BlackWashed',0x131211),PNL=mat('w4Panel',0x1f1c19),JNT=mat('w4Joint',0x080808),
  CRM=mat('w4Plaster',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const n=(TX.fbm(u*6,v*6,6,3,7)-.5)*7+(TX.hash(x,y,8)-.5)*3;return[228+n,217+n,190+n]}),8),
  GRV=mat('w4Gravel',0xffffff,TX.paint(256,256,(u,v,x,y)=>{const n=(TX.hash(x,y,11)-.5)*70+(TX.hash(x>>1,y>>1,12)-.5)*34+(TX.fbm(u*8,v*8,8,2,13)-.5)*18;return[150+n,147+n,140+n]}),5),
  LVK=mat('w4LouverBlack',0xffffff,TX.paint(64,64,(u,v,x,y)=>{const k=x%6,j=k<1?14:k<3?-8:0,n=(TX.hash(x,y,9)-.5)*3;return[34+j+n,32+j+n,30+j+n]}),.5),
  STN=mat('w4Stone',0xffffff,TX.paint(256,256,(u,v,x,y)=>{const jt=(x%128<2)||(y%64<2),n=(TX.hash(x,y,31)-.5)*40+(TX.hash(x>>2,y>>2,32)-.5)*18;return jt?[92,88,84]:[170+n,164+n,156+n]}),10),
  GRAN=mat('w4Granite',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const n=(TX.hash(x,y,21)-.5)*36+(TX.hash(x>>2,y>>2,22)-.5)*14;return[168+n,160+n,154+n]}),3),
  GRAND=mat('w4GraniteDark',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const n=(TX.hash(x,y,23)-.5)*30;return[60+n,54+n,52+n]}),3),
  CON=M.concrete,STL=M.steel,GL=PB.GL,GLC=M.glassLobby||M.glass,BACK=mat('w4Back',0x1c1b1a),SLAB=M.slab,MET=mat('w4Metal',0x3a3632),
  MAR=mat('w4Maroon',0x7a1e28),RED=mat('w4Red',0xa51f2a),TERR=mat('w4Terracotta',0xb8582e),GRATE_=mat('w4Drain',0x55524c);
 const vq=PB.vq,inset=PB.inset,pip=PB.pip,CEIL=PB.CEIL;
 const GL4=PB.GL.clone();GL4.userData=Object.assign({},PB.GL.userData,{key:'w4Glass'});GL4.uniforms.uT.value=.07;GL4.uniforms.tint.value=new T.Color(0x34281c);
 const F2=(m,P)=>{SB.face(m,P);SB.face(m,P.slice().reverse())};                                   // a face seen from both sides
 // ---- the plan: the cladding line O; the column line I 15' in (A-F-107 F)
 const O=[[350.4,471.9],[530.4,471.9],[530.4,441.9],[680.4,441.9],[680.4,291.9],[620.4,291.9],[620.4,141.9],[470.4,141.9],[470.4,291.9],[350.4,291.9]];if(SB.area(O)<0)O.reverse();
 const I=inset(O,15),n=O.length;
 const ED=(P,j)=>{const a=P[j],b=P[(j+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L];return{a,b,L,d,n:[d[1],-d[0]],ry:Math.atan2(-d[1],d[0]),at:(s,o)=>[a[0]+d[0]*s+d[1]*o,a[1]+d[1]*s-d[0]*o]}};
 const EO=O.map((_,j)=>ED(O,j)),EI=I.map((_,j)=>ED(I,j));
 const convex=(P,j)=>{const a=P[(j+P.length-1)%P.length],b=P[j],c=P[(j+1)%P.length];return (b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])>0};
 // ---- levels (A-F-106): floors, glass openings, sills 1' over each floor; the parapet 8' over the 9th floor's glass
 const F=[359,374+8/12,386+8/12,398+8/12,410+8/12,423+8/12].map(E),GH=[11+4/12,7+8/12,7+8/12,7+8/12,8+8/12,12],SILL=1,YR=E(440+8/12),YP=E(444+8/12),
  YF4=F[0]+SILL,YT9=F[5]+SILL+GH[5],FB=E(355.5),FT=E(359+1/12),GO=-.33;                         // FB the fascia's straight bottom; GO the glass plane (behind the panels' face)
 // ================= THE WALL, 4TH - 9TH =================
 const louvered=(e,s)=>{const nx=Math.round(e.n[0]),nz=Math.round(e.n[1]),x=e.a[0]+e.d[0]*s,z=e.a[1]+e.d[1]*s;    // the 9th floor's louvers (A-F-102 - 105)
  if(nz>0)return true;if(nx<0)return false;if(nx>0)return!(e.a[0]>670&&z>411.9);if(nz<0)return e.a[1]<300&&x>620;return false};
 function wall(){
  for(const e of EO){const {a,b,L}=e,nm=Math.round(L/2.5),P=(s,o,y)=>{const p=e.at(s,o);return[p[0],y,p[1]]};
   // the fascia (the overhang's edge = the 4th floor spandrel): a plain panel 0'-9" past the wall's face, its bottom straight at El 355'-6", joints every 15'
   vq(BKW,e.at(0,.75),e.at(L,.75),0,FB,FT);for(let s=0;s<=L+.01;s+=15)vq(JNT,e.at(s-.05,.77),e.at(s+.05,.77),0,FB,FT);
   SB.down(BKW,[P(0,-.5,FB),P(L,-.5,FB),P(L,.75,FB),P(0,.75,FB)]);vq(BKW,e.at(L,-.5),e.at(0,-.5),0,FB,FB+.25);
   // its sill piece: the ledge the curtain wall stands on
   vq(BKW,e.at(0,.88),e.at(L,.88),0,FT,YF4);SB.down(BKW,[P(0,.75,FT),P(L,.75,FT),P(L,.88,FT),P(0,.88,FT)]);SB.up(BKW,[P(0,.88,YF4),P(L,.88,YF4),P(L,GO,YF4),P(0,GO,YF4)]);
   for(let f=0;f<6;f++){const y0=F[f]+SILL,y1=y0+GH[f],top=f<5?F[f+1]+SILL:YT9;
    for(let i=0;i<nm;i++){const s0=i*2.5,lv=f==5&&louvered(e,s0+1.25);
     if(lv){vq(LVK,e.at(s0,GO-.1),e.at(s0+2.5,GO-.1),0,y0,y1);const k=7;for(let j=1;j<k;j++){const t=s0+j*2.5/k;F2(BK,[P(t,GO,y0),P(t+.2,GO+.3,y0),P(t+.2,GO+.3,y1),P(t,GO,y1)])}}   // vertical blades, angled
     else vq(GL4,e.at(s0,GO),e.at(s0+2.5,GO),0,y0+.2,y1)}
    // the sill (its ends die into the majors) and the head
    vq(BK,e.at(0,.12),e.at(L,.12),0,y0-.08,y0+.2);SB.up(BK,[P(0,.12,y0+.2),P(L,.12,y0+.2),P(L,GO,y0+.2),P(0,GO,y0+.2)]);SB.down(BK,[P(0,.12,y0-.08),P(L,.12,y0-.08),P(L,0,y0-.08),P(0,0,y0-.08)]);
    SB.down(PNL,[P(0,GO,y1),P(L,GO,y1),P(L,0,y1),P(0,0,y1)]);vq(BK,e.at(0,GO+.02),e.at(L,GO+.02),0,y1-.12,y1);
    // the spandrel panel (4'-4"), flush with the wall's face
    if(f<5)vq(PNL,a,b,0,y1,top-.08);
    // the minors on the glass (2 5/8", 6" out) -- hidden behind the 9th floor's louvers
    for(let i=1;i<nm;i+=2){if(f==5&&louvered(e,i*2.5))continue;const s=i*2.5;SB.prism(BK,[e.at(s-.11,GO),e.at(s+.11,GO),e.at(s+.11,GO+.5),e.at(s-.11,GO+.5)],y0+.2,y1,{top:false,bottom:false})}}
   // the parapet panel over the 9th floor (A-F-106 / 110 G-1): 0'-9" past the face, joints every 5', its soffit; the coping; the back
   vq(BK,e.at(0,.75),e.at(L,.75),0,YT9,YP-.83);for(let s=5;s<L-.01;s+=5)vq(JNT,e.at(s-.03,.77),e.at(s+.03,.77),0,YT9,YP-.83);SB.down(BK,[P(0,GO,YT9),P(L,GO,YT9),P(L,.75,YT9),P(0,.75,YT9)]);
   SB.run(BK,e.at(-.3,.25),e.at(L+.3,.25),1.5,YP-.83,YP);vq(MET,b,a,1.05,YR,YP-.83);
   // the majors: a tapered cover every 5'-0" round the 4" tube, through the spandrels from the ledge to the parapet panel; its foot flared on the ledge
   for(let i=2;i<nm;i+=2){const s=i*2.5,Q=(t,o)=>e.at(s+t,o);
    SB.prism(BK,[Q(-.42,GO),Q(.42,GO),Q(.29,.59),Q(-.29,.59)],YF4,YT9,{top:false,bottom:false});
    SB.prism(BK,[Q(-.5,GO),Q(.5,GO),Q(.36,.86),Q(-.36,.86)],YF4,YF4+.7,{top:true,bottom:false})}}
  // the outside corners: the corner mullion on the angle (A-F-110 C / J)
  for(let j=0;j<n;j++){if(!convex(O,j))continue;const p=O[j],ep=EO[(j+n-1)%n],en=EO[j],q=[p[0]+(ep.n[0]+en.n[0])*.18,p[1]+(ep.n[1]+en.n[1])*.18];SB.obox(BK,q[0],q[1],.9,.9,PI/4,YF4,YT9,'tb')}}
 // ================= THE CANTILEVER: TRUSS COVERS, PLASTER SOFFIT, COLUMN COVERS (A-F-106 / 107) =================
 const FS=E(348+11/12),CC=1.67,WA=(354+8/12)-(352+11/12);
 const BT=[[2.36,0],[2.6,.45],[3.0,.95],[3.6,1.45],[4.6,2.05],[5.6,2.55],[7,3.15],[8.2,3.56],[9.65,4.05],[11.5,4.5],[13.4,4.86],[15.5,5.18],[17.67,5.417],[40,5.417]];   // the covers' soffit over 348'-11"
 const TT=[[0,4],[3.5,4.07],[6.03,4.67],[8.56,5.31],[11.09,5.81],[13.62,6.22],[16.15,6.47],[18.68,6.63],[21.3,6.71],[40,6.71]];                                     // the plaster line along them
 const lt=(Tb,s)=>{if(s<=Tb[0][0])return Tb[0][1];for(let i=1;i<Tb.length;i++)if(s<=Tb[i][0]){const A=Tb[i-1],B=Tb[i];return A[1]+(B[1]-A[1])*(s-A[0])/(B[0]-A[0])}return Tb[Tb.length-1][1]};
 const cb=s=>FS+lt(BT,s),ct=s=>FS+lt(TT,s);
 // the plaster soffit: along a cover its plaster line; at the window wall a shallow arch to 354'-8" mid-bay; toward the fascia ~355'-6"
 function cH(x,z){let best=null,bd=1e9;
  for(const e of EI){const s=(x-e.a[0])*e.d[0]+(z-e.a[1])*e.d[1],o=(x-e.a[0])*e.n[0]+(z-e.a[1])*e.n[1];if(o<-.6||o>16.2)continue;const ds=s<0?-s:s>e.L?s-e.L:0;if(ds>15.6)continue;
   const dist=Math.hypot(Math.max(0,o),ds);if(dist>=bd)continue;bd=dist;const d=Math.min(15,Math.max(0,o));
   if(ds>0){best=ct(Math.min(15,Math.max(d,ds))*R2)}
   else{const xb=s-30*Math.floor(s/30+1e-9);let v=ct(d*R2);if(d<15&&xb>d&&xb<30-d){const q=(xb-15)/(15-d);v+=WA*(1-d/15)*(1-q*q)}best=v}}
  return best==null?ct(21):best}
 const cols=[];for(const e of EI){for(let s=0;s<e.L-1;s+=30)cols.push(e.at(s,0))}
 function arcade(){
  // the plaster soffit: a 1' mesh between the fascia's inside face and the column line
  {const Oi=inset(O,.5),x0=Math.floor(Math.min(...Oi.map(p=>p[0]))),x1=Math.ceil(Math.max(...Oi.map(p=>p[0]))),z0=Math.floor(Math.min(...Oi.map(p=>p[1]))),z1=Math.ceil(Math.max(...Oi.map(p=>p[1])));
   const nx=x1-x0,HV=new Map(),hv=(i,j)=>{const k=j*(nx+1)+i;if(!HV.has(k))HV.set(k,cH(x0+i+.4,z0+j+.9));return HV.get(k)};      // (the grid on the plan's .4 / .9 lines)
   for(let j=0;j<z1-z0;j++)for(let i=0;i<nx;i++){const X=x0+i+.4,Z=z0+j+.9,cx=X+.5,cz=Z+.5;if(!pip(cx,cz,Oi)||pip(cx,cz,I))continue;
    SB.down(CRM,[[X,hv(i,j),Z],[X+1,hv(i+1,j),Z],[X+1,hv(i+1,j+1),Z+1],[X,hv(i,j+1),Z+1]],[[X,Z],[X+1,Z],[X+1,Z+1],[X,Z+1]])}}
  // the truss covers: from every column two, at 45 deg, to the fascia's mid-bays; one more to each outside corner
  const seen=new Set();let nc=0;
  const cover=(C,Pt)=>{const k=[C,Pt].map(p=>p.map(v=>v.toFixed(1))).join('|');if(seen.has(k))return;seen.add(k);nc++;
   const L=Math.hypot(Pt[0]-C[0],Pt[1]-C[1]),u=[(Pt[0]-C[0])/L,(Pt[1]-C[1])/L],w=[-u[1]*.96,u[0]*.96],end=L-.5*R2;
   const ss=[1.1,2.36,2.6,3.0,3.6,4.6,5.6,7,8.2,9.65,11.5,13.4,15.5,17.67,end];let pv=null;
   for(const s of ss){if(s>end+.01)continue;const c=[C[0]+u[0]*s,C[1]+u[1]*s],yb=s<2.36?FS:cb(s),yt=ct(s)+.17,Lp=[c[0]-w[0],c[1]-w[1]],Rp=[c[0]+w[0],c[1]+w[1]];
    if(pv){SB.down(BKW,[[pv.Lp[0],pv.yb,pv.Lp[1]],[pv.Rp[0],pv.yb,pv.Rp[1]],[Rp[0],yb,Rp[1]],[Lp[0],yb,Lp[1]]]);
     for(const [p0,p1] of [[pv.Lp,Lp],[pv.Rp,Rp]])F2(BKW,[[p0[0],pv.yb,p0[1]],[p1[0],yb,p1[1]],[p1[0],yt,p1[1]],[p0[0],pv.yt,p0[1]]]);
     // the folded edge along the soffit (the aluminium angle of A-F-107 G): a 1" lip that catches the light
     for(const [p0,p1] of [[pv.Lp,Lp],[pv.Rp,Rp]])F2(BK,[[p0[0],pv.yb-.06,p0[1]],[p1[0],yb-.06,p1[1]],[p1[0],yb+.02,p1[1]],[p0[0],pv.yb+.02,p0[1]]])}
    pv={Lp,Rp,yb,yt}}};
  for(const e of EI){for(let s=0;s<e.L+.1;s+=30){const C=e.at(s,0);if(s+15<=e.L+.01)cover(C,e.at(s+15,15));if(s-15>=-.01)cover(C,e.at(s-15,15));
    // where two covers meet at the fascia: the block (A/108), El 354'-4" -> 355'-6"
    if(s+15<=e.L+.01){const p=e.at(s+15,14.5-.6);SB.obox(BKW,p[0],p[1],1.7,1.2,e.ry,E(354+4/12),FB+.1,'t')}}}
  for(let j=0;j<n;j++){if(!convex(I,j))continue;const ep=EI[(j+n-1)%n],en=EI[j],C=I[j];cover(C,[C[0]+15*(ep.n[0]+en.n[0]),C[1]+15*(ep.n[1]+en.n[1])])}
  // the column covers: 3'-4" square from the ground to El 348'-11", a reveal at the foot, corner beads
  for(const C of cols){let yb=1e9;for(const [dx,dz] of [[2.4,0],[-2.4,0],[0,2.4],[0,-2.4]]){const v=PLAZA.level(C[0]+dx,C[1]+dz);if(v>-1e8)yb=Math.min(yb,v)}if(yb>1e8)yb=Y2;
   SB.box(BKW,C[0]-CC,C[1]-CC,C[0]+CC,C[1]+CC,yb-.3,FS+.02,'b');SB.box(JNT,C[0]-CC+.03,C[1]-CC+.03,C[0]+CC-.03,C[1]+CC-.03,yb-.3,yb+.35,'tb');
   for(const [dx,dz] of [[1,1],[1,-1],[-1,1],[-1,-1]])SB.box(BK,C[0]+dx*CC-.04,C[1]+dz*CC-.04,C[0]+dx*CC+.04,C[1]+dz*CC+.04,yb+.35,FS,'tb');
   W.addPhys(C[0],C[1],CC,CC,0,yb-1,FS,'column')}
  return nc}
 // ================= THE PLAZA-LEVEL WALL ON THE COLUMN LINE: BAY BY BAY IN ITS TYPE (A-F-114 / 115; where: A-F-102 - 105) =================
 const YTR=E(343+5/12),YS3=E(347+7/12),HA=xb=>E(352+11.625/12)+((354+8/12)-(352+11.625/12))*(1-((xb-15)/15)**2);   // the segmental arch head
 const TY=new Map();const ty=(x,z,t)=>TY.set(Math.round(x)+','+Math.round(z),t);
 // the north wing's east wall (x 605.4), the main block's Church Street wall (x 665.4), the court walls, the Liberty Street wall, the plaza walls (SPEC_PASS2 D)
 [[171.9,'2A'],[201.9,'2A'],[231.9,'2Ar'],[261.9,'2A'],[291.9,'8']].forEach(([z,t])=>ty(605.4,z,t));
 [[321.9,'7'],[351.9,'7'],[381.9,'7'],[411.9,'13']].forEach(([z,t])=>ty(665.4,z,t));
 ty(515.4,441.9,'14');[[560.4,'12'],[590.4,'10A'],[620.4,'9'],[650.4,'9']].forEach(([x,t])=>ty(x,426.9,t));
 [[380.4,'11A'],[410.4,'11'],[440.4,'11'],[470.4,'11A'],[500.4,'14']].forEach(([x,t])=>ty(x,456.9,t));
 [[321.9,'2'],[351.9,'2'],[381.9,'6'],[411.9,'2'],[441.9,'11']].forEach(([z,t])=>ty(365.4,z,t));
 [[171.9,'2'],[201.9,'2'],[231.9,'3'],[261.9,'2'],[291.9,'2']].forEach(([z,t])=>ty(485.4,z,t));
 [[650.4,'7'],[620.4,'3']].forEach(([x,t])=>ty(x,306.9,t));[[590.4,'1A'],[560.4,'1'],[530.4,'1A'],[500.4,'1']].forEach(([x,t])=>ty(x,156.9,t));
 [[470.4,'4'],[440.4,'5'],[410.4,'2'],[380.4,'2']].forEach(([x,t])=>ty(x,306.9,t));
 const ENT=[];   // the 2001 tenants (photographs), [x, z, kind]
 ENT.push([605.4,291.9,'mall'],[605.4,261.9,'xando'],[485.4,171.9,'gemDoor'],[485.4,201.9,'gemTents'],[440.4,306.9,'lobby'],[650.4,426.9,'path0'],[620.4,426.9,'path1'],[665.4,321.9,'canopies']);
 const sign=(key,w,h,draw)=>texMat(key,canvasTex(w,h,draw));
 const signFace=(m,A,B,y0,y1)=>SB.face(m,[[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]].reverse(),[[4,0],[0,0],[0,4],[4,4]].reverse());   // (A at the bay's start: reads left to right from outside)
 function bay(e,s,t){const sa=s+CC,sb=s+30-CC,W_=sb-sa,mid=e.at(s+15,0),Q=(u,o)=>e.at(s+u,o),VQ=(m,u0,u1,o,y0,y1)=>vq(m,Q(u0,o),Q(u1,o),0,y0,y1);
  const gl=u=>{const p=Q(u,0),v=PLAZA.level(p[0]+e.n[0]*2.5,p[1]+e.n[1]*2.5);return v>-1e8?v:Y2},g0=gl(CC),g1=gl(30-CC),gm=Math.min(g0,g1),street=gm<Y2-2.5;
  const mull=(u,y0,y1,w=.3,dp=.42)=>{const p=Q(u,.05);SB.obox(BKW,p[0],p[1],w,dp,e.ry,y0,y1,'tb')};
  const glassRow=(y0,y1,k,m=GLC)=>{VQ(m,CC,30-CC,-.12,y0,y1);for(let i=1;i<k;i++)mull(CC+W_*i/k,y0,y1)};
  const tr=(y,h=.32)=>{VQ(BKW,CC,30-CC,.06,y-h/2,y+h/2);SB.down(BKW,[Q(CC,.06),Q(30-CC,.06),Q(30-CC,-.12),Q(CC,-.12)].map(p=>[p[0],y-h/2,p[1]]))};
  const doorPair=(u,y)=>{VQ(GLC,u-3,u+3,-.02,y,y+7.5);for(const du of [-3,0,3]){const p=Q(u+du,.02);SB.obox(STL,p[0],p[1],.22,.3,e.ry,y,y+7.6,'tb')}VQ(STL,u-3,u+3,.08,y+7.5,y+7.75);
   for(const du of [-1.3,1.3]){const p=Q(u+du,.18);SB.obox(STL,p[0],p[1],.08,.1,e.ry,y+3.3,y+4.3,'')}};
  const rev=(u,y)=>{const c=Q(u,0);SB.geo(GLC,new T.CylinderGeometry(3.4,3.4,7.6,24,1,true),c[0],y+3.8,c[1]);SB.geo(STL,new T.CylinderGeometry(3.55,3.55,.5,24),c[0],y+7.85,c[1]);
   for(let k=0;k<4;k++){const a=k*PI/2+.4;SB.obox(GLC,c[0]+Math.cos(a)*1.65,c[1]+Math.sin(a)*1.65,3.3,.08,-a,y+.1,y+7.6,'tb')}W.addPhys(c[0],c[1],3.4,3.4,0,y,y+8,'glass')};
  const louv=(u0,u1,y0,y1)=>{VQ(LVK,u0,u1,-.05,y0,y1);for(let u=u0;u<=u1+.01;u+=(u1-u0)/Math.max(1,Math.round((u1-u0)/5)))mull(u,y0,y1,.25,.3)};
  const stone=(y0,y1)=>{VQ(STN,CC,30-CC,.1,y0,y1);for(let u=CC+W_/3;u<30-CC-1;u+=W_/3)VQ(JNT,u-.04,u+.04,.11,y0,y1)};
  const base=(y0,y1)=>{VQ(GRAN,CC,30-CC,.15,y0,y1);SB.up(GRAN,[Q(CC,.15),Q(30-CC,.15),Q(30-CC,-.12),Q(CC,-.12)].map(p=>[p[0],y1,p[1]]))};
  // ---- the head: the 3rd floor under the arch (A-F-114: six lights; types 3 / 4: three), its arch frame; the spandrel panel under it
  const third=(k)=>{const N=16,pts=[];for(let i=0;i<=N;i++){const u=CC+W_*i/N,p=Q(u,-.12);pts.push([p[0],HA(u),p[1]])}
   for(let i=0;i<N;i++){const a_=pts[i],b_=pts[i+1];SB.face(GL,[[b_[0],YS3,b_[2]],[a_[0],YS3,a_[2]],[a_[0],a_[1],a_[2]],[b_[0],b_[1],b_[2]]]);
    const qa=Q(CC+W_*i/N,.06),qb=Q(CC+W_*(i+1)/N,.06);SB.face(BKW,[[qb[0],b_[1]-.3,qb[1]],[qa[0],a_[1]-.3,qa[1]],[qa[0],a_[1]+.05,qa[1]],[qb[0],b_[1]+.05,qb[1]]])}
   for(let i=1;i<k;i++){const u=CC+W_*i/k;mull(u,YS3,HA(u),.25,.38)}};
  const spandrel=()=>{VQ(PNL,CC,30-CC,.1,YTR,YS3);VQ(JNT,14.97,15.03,.12,YTR,YS3);tr(YTR,.3);tr(YS3,.25)};
  const T_=t.replace(/r$/,'');
  if(T_=='1'||T_=='1A'){stone(gm,HA(15)+.2);const N=12;for(let i=0;i<N;i++){const u0=CC+W_*i/N,u1=CC+W_*(i+1)/N;VQ(STN,u0,u1,.1,HA((u0+u1)/2)-.6,HA((u0+u1)/2))}VQ(BKW,CC,30-CC,.12,gm,gm+.4)}
  else{
   third(T_=='3'||T_=='4'?3:6);
   if(T_=='4'){glassRow(gm,YS3,3);tr(YTR,.3);tr(YS3,.25)}else spandrel();
   const yP=street?Y2+.6:gm;                                    // where the plaza-level glass starts
   if(street){                                                  // two storeys at the street (types 9 - 14: the Liberty side, the court): the 1st floor's front, the 2nd floor's spandrel
    VQ(PNL,CC,30-CC,.1,Y2-1.6,Y2+.6);tr(Y2-1.6,.3);
    if(T_=='10'||T_=='10A'){base(gm,gm+2.2);louv(CC,30-CC,gm+2.2,Y2-1.6)}
    else if(T_=='14'||T_=='9'){for(let i=0;i<6;i++){const u=CC+W_*(i+.5)/6;VQ(GLC,u-2.1,u+2.1,-.05,gm,gm+7.5);mull(u-2.2,gm,Y2-1.6,.26,.36);VQ(STL,u-2.1,u+2.1,.02,gm+7.5,gm+7.7);
      for(const du of [-.9,.9]){const p=Q(u+du,.12);SB.obox(STL,p[0],p[1],.07,.1,e.ry,gm+3.3,gm+4.3,'')}}mull(30-CC-.1,gm,Y2-1.6,.26,.36);VQ(GLC,CC,30-CC,-.12,gm+7.7,Y2-1.6);tr(gm+7.6,.25)}
    else{if(T_=='13'||T_=='12')base(gm,gm+1.6);glassRow(T_=='13'||T_=='12'?gm+1.6:gm,Y2-1.6,3);if(T_=='11'||T_=='12'){doorPair(15,gm);tr(gm+7.9,.28)}}
    if(T_=='12'||T_=='10'||T_=='10A')louv(CC,30-CC,yP,YTR);else glassRow(yP,YTR,3)}
   else if(T_=='7'){const ys=Math.max(gm+.3,E(328+4/12));base(gm,ys);glassRow(ys,YTR,3)}
   else if(T_!='4'){glassRow(gm+.45,YTR,3);VQ(BKW,CC,30-CC,.1,gm,gm+.45);                  // the aluminium base
    if(T_=='3')doorPair(15,gm);
    if(T_=='5'){rev(CC+5.6,gm);doorPair(15,gm);rev(30-CC-5.6,gm);tr(gm+8.3,.3)}
    if(T_=='8'){rev(CC+6.2,gm);doorPair(15,gm);rev(30-CC-6.2,gm);tr(gm+8.3,.3)}
    if(T_=='6'){louv(CC,10.5,gm+.45,YTR);louv(19.5,30-CC,gm+.45,YTR);doorPair(15,gm);tr(gm+8,.3)}
    if(t=='2Ar'){rev(15,gm)}}}
  W.addPhys(mid[0],mid[1],15-CC,.35,e.ry,gm-1,YS3,'glass');
  return gm}
 function windowWall(){const gms=new Map();
  for(const e of EI){for(let s=0;s+30<=e.L+.01;s+=30){const m=e.at(s+15,0),k=Math.round(m[0])+','+Math.round(m[1]);const t=TY.get(k)||'2';const gm=bay(e,s,t);gms.set(k,{e,s,gm,t})}}
  // behind the glass: the plaza floor, the 3rd floor, lit ceilings, the street-level shops' ceiling; a dark wall 30' in
  const In=inset(I,.3),Ib=inset(I,30);SB.flat(SLAB,In,Y2+.02,true);SB.flat(CEIL,In,YTR-.45,false);SB.flat(SLAB,In,E(347)+.02,true);SB.flat(CEIL,In,E(355),false);SB.flat(CEIL,In,Y2-2.4,false);
  SB.prism(BACK,Ib,BASE.Y1-3,F[0],{top:false});
  for(const q of ENT){const b=gms.get(Math.round(q[0])+','+Math.round(q[1]));if(b)tenant(b.e,b.s,q[2],b.gm)}}
 // ================= 2001: THE TENANTS (the newest photographs) =================
 function tenant(e,s,kind,gm){const sa=s+CC,sb=s+30-CC,Q=(u,o)=>e.at(s+u,o);
  const onSpandrel=(m,u0,u1)=>{const A=Q(u0,.13),B=Q(u1,.13);signFace(m,A,B,YTR+.25,YS3-.35)};
  if(kind=='lobby'){   // q10 / q12: FOUR WORLD TRADE CENTER on the transom over the revolving doors; the Mall's sign on the spandrel
   const tr_=sign('w4LobbyTransom',1024,96,(c,w,h)=>{c.fillStyle='#e8ecef';c.fillRect(0,0,w,h);c.fillStyle='#1d2228';c.font='bold 62px Helvetica,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('FOUR   WORLD TRADE   CENTER',w/2,h/2+2)});
   {const A=Q(CC+2,.04),B=Q(30-CC-2,.04);signFace(tr_,A,B,gm+8.5,gm+9.6)}
   onSpandrel(sign('w4MallSign',1024,256,(c,w,h)=>{c.fillStyle='#141210';c.fillRect(0,0,w,h);c.fillStyle='#bcd6f2';c.font='bold 120px Georgia,serif';c.textAlign='center';c.fillText('THE MALL',w/2,140);c.font='bold 40px Georgia,serif';c.fillText('AT THE WORLD TRADE CENTER',w/2,212)}),8,22)}
  else if(kind=='mall'){   // q16: the maroon awning lettered THE MALL..., the OPEN EVERY DAY banner, "4 World Trade Center" over the doors
   const aw=sign('w4MallAwning',1024,256,(c,w,h)=>{c.fillStyle='#7a1e28';c.fillRect(0,0,w,h);c.fillStyle='#f4ece4';c.font='bold 130px Georgia,serif';c.textAlign='center';c.fillText('THE MALL',w/2,150);c.font='bold 44px Georgia,serif';c.fillText('AT THE WORLD TRADE CENTER',w/2,220)});
   const y0=gm+9.4,y1=gm+12.8,o=5.5,A0=Q(sa+3,0),B0=Q(sb-3,0),A1=Q(sa+3,o),B1=Q(sb-3,o);
   SB.face(aw,[[A1[0],y0,A1[1]],[B1[0],y0,B1[1]],[B0[0],y1,B0[1]],[A0[0],y1,A0[1]]],[[0,0],[4,0],[4,4],[0,4]]);SB.face(MAR,[[A0[0],y1,A0[1]],[B0[0],y1,B0[1]],[B1[0],y0,B1[1]],[A1[0],y0,A1[1]]]);
   for(const [p0,p1] of [[A0,A1],[B0,B1]])F2(MAR,[[p0[0],y1,p0[1]],[p1[0],y0,p1[1]],[p1[0],y0-.9,p1[1]]]);vq(MAR,A1,B1,0,y0-.9,y0);vq(MAR,B1,A1,0,y0-.9,y0);
   const bn=sign('w4OpenBanner',128,512,(c,w,h)=>{c.fillStyle='#b8323a';c.fillRect(0,0,w,h);c.fillStyle='#f6efe8';c.font='bold 30px Arial';c.textAlign='center';for(let k=0;k<4;k++){c.fillText('OPEN',w/2,70+k*115);c.fillText('EVERY',w/2,102+k*115);c.fillText('DAY',w/2,134+k*115)}});
   {const p=Q(sb-1.2,1.3),d=e.d;SB.face(bn,[[p[0]-d[0]*1.1,gm+8,p[1]-d[1]*1.1],[p[0]+d[0]*1.1,gm+8,p[1]+d[1]*1.1],[p[0]+d[0]*1.1,gm+17,p[1]+d[1]*1.1],[p[0]-d[0]*1.1,gm+17,p[1]-d[1]*1.1]].reverse(),[[0,0],[4,0],[4,4],[0,4]].reverse())}
   const lt_=sign('w4FourWTC',512,64,(c,w,h)=>{c.fillStyle='#0f0e0d';c.fillRect(0,0,w,h);c.fillStyle='#f0e6c8';c.font='bold 36px Helvetica,Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('4 World Trade Center',w/2,h/2)});
   {const A=Q(10,.1),B=Q(20,.1);signFace(lt_,A,B,gm+7.8,gm+8.9)}}
  else if(kind=='xando'){   // q16 / q36: Xando Cosi's black band, its lit counter
   onSpandrel(sign('w4Xando',1024,160,(c,w,h)=>{c.fillStyle='#111';c.fillRect(0,0,w,h);c.fillStyle='#eae6dc';c.font='44px Helvetica,Arial';c.textAlign='left';c.fillText('xando',90,80);c.font='26px Helvetica,Arial';c.fillText('COSI',92,118);c.fillStyle='#f2b52a';c.beginPath();c.arc(860,80,30,0,7);c.fill()}),sa+1,sb-1);
   SB.prism(mat('w4XandoGlow',0xd8e38a),[Q(sa,-1.5),Q(sb,-1.5),Q(sb,-1.6),Q(sa,-1.6)],gm,YTR-.5,{})}
  else if(kind=='gemDoor'||kind=='gemTents'){   // q15, q17, q19, q20: Gemelli's red script on the spandrel; its door's dark awning; the striped tents, tables, pots on the plaza
   onSpandrel(sign('w4Gemelli',512,128,(c,w,h)=>{c.fillStyle='#141210';c.fillRect(0,0,w,h);c.fillStyle='#c43a32';c.font='italic bold 78px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('Gemelli',w/2,h/2+4)}),9,21);
   if(kind=='gemDoor'){const aw=mat('w4GemAwning',0x2a2420),y0=gm+8.4,y1=gm+11.4,A0=Q(9,0),B0=Q(21,0),A1=Q(9,3.5),B1=Q(21,3.5);F2(aw,[[A1[0],y0,A1[1]],[B1[0],y0,B1[1]],[B0[0],y1,B0[1]],[A0[0],y1,A0[1]]]);F2(aw,[[A1[0],y0-1,A1[1]],[B1[0],y0-1,B1[1]],[B1[0],y0,B1[1]],[A1[0],y0,A1[1]]]);
    vq(GLC,Q(12,-.02),Q(18,-.02),0,gm,gm+7.5);for(const du of [12,15,18]){const p=Q(du,.02);SB.obox(STL,p[0],p[1],.22,.3,e.ry,gm,gm+7.6,'tb')}}
   else{const st=mat('w4Stripe',0xffffff,TX.paint(128,32,(u,v,x)=>((x>>4)&1)?[246,240,226]:[232,150,52]),2);
    for(const uc of [9,21]){const c0=Q(uc,14),w=5.5,y0=gm+8.2,yr=gm+10.6;const cr=[[-w,-w],[w,-w],[w,w],[-w,w]].map(([a_,b_])=>[c0[0]+a_*e.d[0]+b_*e.n[0],c0[1]+a_*e.d[1]+b_*e.n[1]]);
     for(let k=0;k<4;k++){const p=cr[k],q_=cr[(k+1)%4];F2(st,[[p[0],y0,p[1]],[q_[0],y0,q_[1]],[c0[0],yr,c0[1]]]);F2(st,[[p[0],y0-1,p[1]],[q_[0],y0-1,q_[1]],[q_[0],y0,q_[1]],[p[0],y0,p[1]]])}
     for(const p of cr){SB.geo(STL,new T.CylinderGeometry(.08,.08,y0-gm,8),p[0],(gm+y0)/2,p[1]);W.addPhys(p[0],p[1],.15,.15,0,gm,y0,'pole');SB.geo(TERR,new T.CylinderGeometry(1.3,.95,2,14),p[0]+e.n[0]*1.6,gm+1,p[1]+e.n[1]*1.6);SB.geo(PLAZA.M.GRN[1],new T.IcosahedronGeometry(1,1),p[0]+e.n[0]*1.6,gm+2.6,p[1]+e.n[1]*1.6,0,1.2,.8,1.2)}
     for(let k=0;k<4;k++){const p=[c0[0]+((k&1)-.5)*5*e.d[0]+((k>>1)-.5)*5*e.n[0],c0[1]+((k&1)-.5)*5*e.d[1]+((k>>1)-.5)*5*e.n[1]];SB.geo(STL,new T.CylinderGeometry(1.25,1.25,.08,16),p[0],gm+2.4,p[1]);SB.geo(BK,new T.CylinderGeometry(.08,.3,2.4,8),p[0],gm+1.2,p[1]);W.addPhys(p[0],p[1],1.25,1.25,0,gm,gm+2.5,'table')}}}}
  else if(kind=='path0'||kind=='path1'){   // the court: PATH's six door pairs a bay (T9); on 9/11 a black band over them, "PATH to New Jersey | 1 World Trade Center | PATH to New Jersey" (q30)
   const fx=sign('w4PathBand',2048,112,(c,w,h)=>{c.fillStyle='#121314';c.fillRect(0,0,w,h);c.fillStyle='#f2f2ee';c.font='bold 54px Helvetica,Arial';c.textAlign='center';c.textBaseline='middle';
    c.fillText('PATH to New Jersey',w*.17,h/2+3);c.fillText('1 World Trade Center',w*.5,h/2+3);c.fillText('PATH to New Jersey',w*.83,h/2+3)});
   const half=kind=='path1',y0=gm+7.8,y1=gm+9.6,u0=half?0:CC,u1=half?30-CC:30,A=Q(u0,.35),B=Q(u1,.35),uv0=half?2:0,Ai=Q(u0,-.1),Bi=Q(u1,-.1);
   SB.face(fx,[[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]].reverse(),[[4-uv0,0],[4-uv0-2,0],[4-uv0-2,4],[4-uv0,4]].reverse());
   SB.down(BK,[[A[0],y0,A[1]],[B[0],y0,B[1]],[Bi[0],y0,Bi[1]],[Ai[0],y0,Ai[1]]]);SB.up(BK,[[A[0],y1,A[1]],[B[0],y1,B[1]],[Bi[0],y1,Bi[1]],[Ai[0],y1,Ai[1]]])}
  else if(kind=='canopies'){   // Church Street: the Mall's two canopies (2001: RED fascias lettered THE MALL; curved glass barrel tops -- q14, q04, q08; the user)
   const fx=sign('w4MallCanopy',1024,128,(c,w,h)=>{c.fillStyle='#a51f2a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 60px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText('THE MALL',w*.36,h/2+3);c.font='bold 30px Georgia,serif';c.fillText('AT THE WORLD TRADE CENTER',w*.75,h/2+3)});
   for(const [u0,u1] of [[CC+.6,14.6],[15.4,30-CC-.6]]){const o=9,yf0=gm+8.4,yf1=gm+10.6,R=3.2,K=8,arc=k=>{const a=k/K*PI/2;return[o-R+R*Math.cos(a),yf1+R*Math.sin(a)]};
    const A=Q(u0,o),B=Q(u1,o);signFace(fx,A,B,yf0,yf1);vq(RED,A,B,-.02,yf0,yf1,true);
    for(const u of [u0,u1]){const a_=Q(u,0),b_=Q(u,o);F2(RED,[[a_[0],yf0,a_[1]],[b_[0],yf0,b_[1]],[b_[0],yf1,b_[1]],[a_[0],yf1,a_[1]]]);F2(GLC,[[a_[0],gm,a_[1]],[b_[0],gm,b_[1]],[b_[0],yf0,b_[1]],[a_[0],yf0,a_[1]]]);const m_=Q(u,o/2);W.addPhys(m_[0],m_[1],.2,o/2,e.ry+PI/2,gm,yf1,'glass')}
    for(let k=0;k<K;k++){const [o0,y0_]=arc(k),[o1_,y1_]=arc(k+1),a0=Q(u0,o0),b0=Q(u1,o0),a1=Q(u0,o1_),b1=Q(u1,o1_);F2(GLC,[[a0[0],y0_,a0[1]],[b0[0],y0_,b0[1]],[b1[0],y1_,b1[1]],[a1[0],y1_,a1[1]]])}
    {const a1=Q(u0,o-R),b1=Q(u1,o-R),a2=Q(u0,0),b2=Q(u1,0);F2(GLC,[[a1[0],yf1+R,a1[1]],[b1[0],yf1+R,b1[1]],[b2[0],yf1+R,b2[1]],[a2[0],yf1+R,a2[1]]])}
    for(let u=u0;u<=u1+.01;u+=(u1-u0)/4){let pr=null;for(let k=0;k<=K;k++){const [o_,y_]=arc(k),p=Q(u,o_);if(pr)SB.run(BK,pr[0],[p[0],p[1]],.16,Math.min(pr[1],y_)-.05,Math.max(pr[1],y_)+.05);pr=[[p[0],p[1]],y_]}const a_=Q(u,o-R),b_=Q(u,0);SB.run(BK,a_,b_,.16,yf1+R-.05,yf1+R+.1)}
    vq(GLC,A,B,-.02,gm,yf0);for(let i=0;i<=4;i++){const p=Q(u0+(u1-u0)*i/4,o-.05);SB.obox(BK,p[0],p[1],.25,.3,e.ry,gm,yf0,'tb')}
    for(let i=0;i<2;i++){const p=Q(u0+(u1-u0)*(i+.5)/2,o+.08);SB.obox(STL,p[0],p[1],1.2,.06,e.ry,gm+3.3,gm+4.1,'')}
    SB.flat(CEIL,[Q(u0,0),Q(u1,0),Q(u1,o),Q(u0,o)],yf0-.05,false)}}}
 // ================= THE UPPER FLOORS (not built inside: slabs, lit ceilings, a dark core) =================
 function floors(){const Oi=inset(O,.6);for(let f=0;f<6;f++){SB.flat(SLAB,Oi,F[f],true);SB.flat(CEIL,Oi,F[f]+SILL+GH[f]+.05,false)}SB.prism(BACK,inset(O,42),F[0],YR,{top:false})}
 // ================= THE ROOF (A-F-94 / 95) AND THE BULKHEAD (A-F-112) =================
 function roof(){const RF=E(441),Oi=inset(O,1.05);SB.flat(GRV,Oi,RF,true);
  {const A=[444.4,313.9],D=[444.4,437.9],B=[492.6,332.6],C_=[492.6,419.3],E_=[395.4,419.3],Fp=[395.4,332.6],h=E(442),l=RF+.03;   // the south block's hip, ridge El 442'-0"
   SB.up(GRV,[[A[0],h,A[1]],[B[0],l,B[1]],[C_[0],l,C_[1]],[D[0],h,D[1]]]);SB.up(GRV,[[D[0],h,D[1]],[E_[0],l,E_[1]],[Fp[0],l,Fp[1]],[A[0],h,A[1]]])}
  {const Tk=inset(O,3.6);for(let j=0;j<Tk.length;j++){const e=ED(Tk,j);for(const oo of [-.35,.35]){const a_=e.at(0,oo),b_=e.at(e.L,oo);SB.run(STL,a_,b_,.16,RF+1.0,RF+1.22)}   // the washer track
    for(let s=0;s<e.L;s+=7.5){const p=e.at(s,0);SB.obox(STL,p[0],p[1],.5,1.0,e.ry,RF,RF+1.0,'b');SB.obox(CON,p[0],p[1],1.2,1.4,e.ry,RF,RF+.25,'b')}}
   SB.geo(STL,new T.CylinderGeometry(1.9,1.9,.25,24),537.4,RF+1.1,421.9)}
  // the bulkhead: BLACK (the user); east / west walls 33 louver panels of 5'-0", north / south 11; flush end panels at the corners; the gravel stop; its roof gravel
  {const x0=513.6,x1=579.2,z0=215.2,z1=398.7,h0=RF,h1=E(450.5),P4=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];SB.box({s:BK,t:GRV},x0,z0,x1,z1,h0,h1,'b');
   for(let j=0;j<4;j++){const e=ED(P4,j),np=j%2==0?11:33,s0=(e.L-np*5)/2,Pp=(t,o,y)=>{const p=e.at(t,o);return[p[0],y,p[1]]};
    for(let k=0;k<np;k++){vq(LVK,e.at(s0+k*5+.15,.02),e.at(s0+(k+1)*5-.15,.02),0,h0+1.3,h1-1.1);
     const bl=e.at(s0+k*5,.12);SB.obox(BK,bl[0],bl[1],.3,.24,e.ry,h0+.8,h1-.7,'tb');
     for(let i=1;i<10;i++){const t=s0+k*5+i*.5;F2(BK,[Pp(t,.02,h0+1.3),Pp(t+.12,.22,h0+1.3),Pp(t+.12,.22,h1-1.1),Pp(t,.02,h1-1.1)])}}
    vq(BK,e.at(0,.1),e.at(e.L,.1),0,h0+.8,h0+1.3);vq(BK,e.at(0,.1),e.at(e.L,.1),0,h1-1.1,h1-.7)}
   for(let j=0;j<4;j++){const e=ED(P4,j);SB.run(BK,e.at(-.35,.18),e.at(e.L+.35,.18),.36,h1-.2,h1+.4)}SB.box(CON,x0-1,z0-1,x1+1,z1+1,RF,RF+.6,'b');W.addPhys((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,h0,h1+.35,'wall');
   for(const [x,z] of [[x1,276.9],[x1,357],[x0,250],[x0,330]]){const o=x>x0+1?1:-1;SB.box(BKW,x+o*.05,z-1.6,x+o*.2,z+1.6,h0+.6,h0+7.6,'tb')}}   // the stairs' doors
  // the open stairs #3 and #4: a concrete curb, a 2'-9" guard on it, the flights going down into the dark
  for(const [x,z] of [[379.8,317.6],[379.8,434.9]]){const ry=PI/4,w=6.6,l=13;SB.obox(CON,x,z,l,w,ry,RF,RF+.6,'b');SB.obox(BACK,x,z,l-1.4,w-1.4,ry,RF+.55,RF+.62,'b');
   const c=Math.cos(ry),s=Math.sin(ry),P_=(u,v)=>[x+u*c+v*s,z-u*s+v*c];for(const [u0,v0,u1,v1] of [[-l/2,-w/2,l/2,-w/2],[l/2,-w/2,l/2,w/2],[l/2,w/2,-l/2,w/2],[-l/2,w/2,-l/2,0]]){const A=P_(u0,v0),B=P_(u1,v1);SB.run(STL,A,B,.12,RF+.6+2.6,RF+.6+2.75);
    const L=Math.hypot(B[0]-A[0],B[1]-A[1]),k=Math.max(1,Math.round(L/4));for(let i=0;i<=k;i++){const p=[A[0]+(B[0]-A[0])*i/k,A[1]+(B[1]-A[1])*i/k];SB.box(STL,p[0]-.06,p[1]-.06,p[0]+.06,p[1]+.06,RF+.6,RF+3.35,'b')}SB.run(STL,A,B,.06,RF+.6+1.3,RF+.6+1.38)}
   for(let k=0;k<6;k++){const p=P_(-l/2+1+k*1.1,0);SB.obox(CON,p[0],p[1],1.1,w-1.6,ry,RF-1-k*.6,RF-.5-k*.6,'b')}W.addPhys(x,z,l/2,w/2,ry,RF,RF+3.35,'guard')}
  for(const [x,z] of [[401,330],[491,330],[401,421],[491,421],[586,330],[586,420],[478,186],[611,186]]){SB.box(GRATE_,x-.6,z-.6,x+.6,z+.6,RF,RF+.06,'b')}          // the drains
  for(const [x,z] of [[368.7,328],[368.7,431],[581,406.9],[599,315],[545,205],[585,170],[505,170],[510,212],[600,235],[480,250]]){SB.geo(MET,new T.CylinderGeometry(.33,.33,2.2,10),x,RF+1.1,z);SB.geo(MET,new T.CylinderGeometry(.5,.5,.25,10),x,RF+2.25,z)}}   // vents P1 - P10
 // ================= THE EGRESS STAIR TOWER (CEC 1995, A-1 - A-8): against the west curtain wall between lines 48 - 52, 65'-7" long, ~14' deep =================
 function stairTower(){const x0=336.4,x1=350.3,z0=334.1,z1=399.7,yt=YP-.5,P4=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]],EMP=M.emperador;
  let yb=1e9;for(const [x,z] of [[x0-1,z0],[x0-1,z1],[x0-1,(z0+z1)/2],[(x0+x1)/2,z1+1]]){const v=PLAZA.level(x,z);if(v>-1e8)yb=Math.min(yb,v)}if(yb>1e8)yb=Y2;
  const ym=Y2+12.5;SB.box({s:EMP,t:EMP},x0-.15,z0-.15,x1+.15,z1+.15,yb,ym,'b');
  for(let j=0;j<4;j++){if(j==1)continue;const e=ED(P4,j);vq(GL,e.a,e.b,-.12,ym,yt-3);vq(BK,e.a,e.b,.15,yt-3,yt);for(let y=F[0]+SILL;y<yt-4;y+=12.5)vq(PNL,e.a,e.b,.04,y-1.2,y);
   const k=Math.round(e.L/5);for(let i=0;i<=k;i++){const p=e.at(i*e.L/k,.25);SB.obox(BK,p[0],p[1],.42,.5,e.ry,ym,yt-3,'tb')}}
  SB.prism(BACK,inset(P4,1.4),ym,yt-3,{top:false,bottom:false});SB.flat(GRV,P4,yt,true);SB.box(BK,x0-.3,z0-.3,x1+.3,z1+.3,yt-.3,yt+.3,'b');W.addPhys((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,yb,yt,'wall');
  for(const [z,sg] of [[z0,-1],[z1,1]]){SB.box(STL,(x0+x1)/2-1.6,z+sg*.15,(x0+x1)/2+1.6,z+sg*.2,Y2,Y2+7.2,'tb')}
  {const fd=sign('w4FDNY',256,192,(c,w,h)=>{c.fillStyle='#c8202a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 64px Arial';c.textAlign='center';c.fillText('FDNY',w/2,80);c.font='bold 22px Arial';c.fillText('SIAMESE CONNECTIONS',w/2,130);c.fillText('▼',w/2,170)});
   SB.face(fd,[[x0-.18,yb+5,z1-8],[x0-.18,yb+5,z1-5.5],[x0-.18,yb+7,z1-5.5],[x0-.18,yb+7,z1-8]],[[0,0],[4,0],[4,4],[0,4]]);const BR=mat('w4Brass',0xb08a3c);SB.box(BR,x0-.3,z1-14,x0-.15,z1-11,yb+2,yb+3.4,'');for(const dz of [-.7,.7])SB.geo(BR,new T.CylinderGeometry(.25,.25,.4,10),x0-.4,yb+2.7,z1-12.5+dz,0,1,1,1,0,PI/2)}
  SB.run(STL,[x0-.1,z0],[x0-.1,z1],.12,ym+3,ym+3.15);for(let z=z0;z<=z1;z+=6)SB.box(STL,x0-.16,z-.05,x0-.04,z+.05,ym,ym+3,'tb')}   // the black railing on the marble (q22)
 // ================= THE STREET: Church Street's low granite wall, planters, the PATH sign; the 2 / 4 WTC stair's side rails =================
 function street(){const YC=PLAZA.YCH;
  for(const [z0,z1] of [[295,305],[340,440]]){SB.box({s:GRAN,t:GRAN},680.6,z0,682.1,z1,YC,YC+2.5,'b');W.addPhys(681.35,(z0+z1)/2,.75,(z1-z0)/2,0,YC,YC+2.5,'wall')}   // open in front of the Mall's canopies
  {const x=598,z=452;SB.box({s:GRAND,t:PLAZA.M.SOIL},x-3,z-3,x+3,z+3,YC,YC+3,'b');SB.geo(PLAZA.M.GRN[0],new T.IcosahedronGeometry(1,1),x,YC+3.6,z,0,2.6,1,2.6);W.addPhys(x,z,3,3,0,YC,YC+3,'planter');
   const ps=sign('w4PathSign',256,512,(c,w,h)=>{c.fillStyle='#b8202a';c.fillRect(0,0,w,h*.28);c.fillStyle='#fff';c.font='bold 70px Arial';c.textAlign='center';c.fillText('PATH',w/2,100);c.fillStyle='#f4f4f0';c.fillRect(0,h*.28,w,h*.72);c.fillStyle='#222';c.font='22px Arial';for(let k=0;k<6;k++)c.fillText(['Trains to','Hoboken','Jersey City','Newark','33rd Street','↓'][k],w/2,200+k*44)});
   SB.box(BK,x-2.6,z-.25,x-2.4,z+.25,YC+3,YC+10,'b');SB.face(ps,[[x-2.35,YC+5,z+1.4],[x-2.35,YC+5,z-1.4],[x-2.35,YC+10.4,z-1.4],[x-2.35,YC+10.4,z+1.4]],[[0,0],[4,0],[4,4],[0,4]])}
  for(let z=300;z<=420;z+=10)if(z<370||z>392){SB.box({s:GRAND,t:PLAZA.M.SOIL},703,z-1.3,705.6,z+1.3,YC,YC+2,'b');SB.geo(PLAZA.M.GRN[(z/10|0)%3],new T.IcosahedronGeometry(1,1),704.3,YC+2.6,z,z,1.5,.9,1.5);W.addPhys(704.3,z,1.3,1.3,0,YC,YC+2,'planter')}
  {const c=WH+BASE.DG-.18,cs=WH+BASE.DC+.05,SX=[-20,-30,-42.33,-52.33,-64.67,-74.67,-87,-97],xs=[T2_AT.x+c+.35,T2_AT.x+cs+11.15];
   for(const x of xs)for(let r=0;r<4;r++){const za=T2_AT.z-SX[2*r]-.3,zb=T2_AT.z-SX[2*r+1]+.3,ya=Y2-5.5*r+2.83,yb=Y2-5.5*(r+1)+2.83+.5;F2(STL,[[x,ya,za],[x,yb,zb],[x,yb+.15,zb],[x,ya+.15,za]]);
    for(const [z,y] of [[za+.4,ya],[(za+zb)/2,(ya+yb)/2],[zb-.4,yb]])SB.box(STL,x-.05,z-.05,x+.05,z+.05,y-2.83,y,'tb');W.addPhys(x,(za+zb)/2,.1,(zb-za)/2,0,yb-2.8,ya+.2,'guard')}}}
 let built=null;
 function build(){if(built)return built;const t0=performance.now();wall();const nr=arcade();windowWall();floors();roof();stairTower();street();const ms=SB.flush(g,'4 WTC');
  return built={meshes:ms.length,tris:ms.tris,ribs:nr,cols:cols.length,bays:TY.size,ms:Math.round(performance.now()-t0)}}
 return{build,H:cH,CEILY:cH,O,I,F,ENT,TY,louvered,stats:()=>built}})();
