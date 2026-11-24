// ---------------------------------------------------------------------------------------------------------------
// 1 WTC: the crown above the louver band and the roof -- OUTSIDE ONLY for now (the user, 2026-11-13: "just exterior of the building
// so far"; 106-110 inside come later).  The facade itself runs to 110 in 10_floor.js facade() (106 typical, 107's tall glass, the
// 108 / 109 louver band, the closed spandrel over 110 to the fascia).
//   roof panels   A-AB-318 section A / A-AB-319 A: aluminium roof panels sloping in from the fascia (5'-9" over 110) at the column
//                 covers' face to the top of the concrete curb, 1672'-11" (15'-4" over 110), 5'-6" in; joints at the columns (3'-4");
//                 the aluminium fascia under them
//   parapet       the concrete curb / parapet behind them with its aluminium coping and the window washer track on it (A-AB-319 C /
//                 321 F), a turntable at each corner
//   roof          A-A-176 / sections A-A-177..180: the slab low at the parapet (top of fill 1669'-4") rising to the flat over the core
//                 (1678'-2", the floor table's roof), hipped to the corners; membrane roofing (tan, photos)
//   in the roof   A-A-176: the roof stair (west) and the window washer transfer unit (east) are pits down into it with curbs and
//                 guard / chain rails -- not houses on it (the user)
//   the mast      360' over the roof.  Only its base is on these sheets: above it from the user's photos (white tube, flared
//                 pedestal on a square base frame, the antenna cage two-thirds up, slimmer tube and whip) -- proportions read off the photos
// ---------------------------------------------------------------------------------------------------------------
const CROWN=(()=>{const M=MAT,O={phys:false,sub:false},Y10=FY(110),YT=Y10+15+4/12,YB=CROWN_TOP(),YLO=Y10+11.83,YHI=EL_A[111]-302;
 const K0=WH+QC+CRET+CSET,kOf=d=>K0-(CSET-d)*Math.SQRT2,OCT=d=>oct(WH+d,Math.min(kOf(d),2*(WH+d)));                          // the plan's outline d beyond the WH line (corners cut; far enough in, the cut runs out at a square corner -- never crossing)
 const PTOP=CLAD-10/12-5.21,POUT=PTOP-.26,PIN=POUT-.667,EDGE=WH+PIN,   /* A-AB-319 A: the panels' heads 5'-2 1/2" in from the column reference line (10" behind the fascia's face); the 8" concrete curb's outer face 5'-5" in */
 SQ=a=>[[-a,-a],[a,-a],[a,a],[-a,a]];                                                                   // the parapet (concrete curb): inner / outer face (A-AB-319 A / E: 5'-2 3/4" in from the column line)
 // The roof (A-A-176, A-AB-319 B, sections A-A-177..180): inside the parapet a sunken ring (top of fill 1669'-4") where the window washer
 // track runs on its pipe supports, with a turntable at each corner; the interior curb (top 1672'-11") ~8'-5" in from the parapet's inner
 // face; inside it the roof (1672'-3" at the curb) falls to the drains round the central rectangle (1671'-10"; its sides the valleys
 // from its corners out to the curb's corners, crickets between the drains) and from the rectangle it is hipped up to the mast's base
 // (1676'-8", 20' square: the base steel on its four columns)
 const RING=Y10+11.83,CURBT=Y10+15.42,MAINO=Y10+14.75,LOWR=Y10+14.33,YAP=Y10+19.17,RX=47.5,RZ=44.5,AQ=10,DC0=PTOP-(3+1.75/12)-5.583-(1+4.75/12),DC1=DC0-1;   // (the interior curb: 3'-1 3/4" + 5'-7" + 1'-4 3/4" in from the parapet -- A-AB-319 B)
 const dOf=(x,z)=>{const ax=Math.abs(x),az=Math.abs(z);return Math.max(Math.max(ax,az)-WH,CSET-(K0-ax-az)/Math.SQRT2)};      // which outline OCT(d) a point is on
 const CI=OCT(DC1),CA=CI[3][0],CQ=CI[3][1];                                                                 // the curb's inner face: the +x side at x = CA, |z| <= CQ
 const plane=(p0,p1,p2)=>{const u=[p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]],v=[p2[0]-p0[0],p2[1]-p0[1],p2[2]-p0[2]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  return(x,z)=>p0[1]-(n[0]*(x-p0[0])+n[2]*(z-p0[2]))/n[1]};
 const VAL=plane([RX,LOWR,RZ],[CA,MAINO,CQ],[CQ,MAINO,CA]);                                                // a valley corner (first quadrant)
 const roofY=(x,z)=>{const d=dOf(x,z),ax=Math.abs(x),az=Math.abs(z);if(d>PIN)return YT+.08;if(d>DC0)return RING;if(d>DC1)return CURBT;
  if(ax<=RX&&az<=RZ){const t=Math.min(1,Math.max(0,(ax-AQ)/(RX-AQ),(az-AQ)/(RZ-AQ)));return YAP-(YAP-LOWR)*t}
  const cr=(ax-RX)*(CQ-RZ)-(az-RZ)*(CA-RX),cz=(ax-RX)*(CA-RZ)-(az-RZ)*(CQ-RX);                             // which side of the two valley lines
  if(cr>=0&&cz<=0)return VAL(ax,az);if(ax-RX>az-RZ)return LOWR+(MAINO-LOWR)*(ax-RX)/(CA-RX);return LOWR+(MAINO-LOWR)*(az-RZ)/(CA-RZ)};
 const RF0=()=>MAT.roofTan||mat('roofTan',0xffffff,TX.plaster(128,[184,164,134],18),12);                 // the roofing: tan, weathered (photos)
 // a planar quad, wound to face n's side
 const Q=(m,p,up)=>{const a=p[0],b=p[1],d=p[3],n=[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])],L=Math.hypot(...n)||1;
  let P_=p,N=n.map(v=>v/L);if(N[0]*up[0]+N[1]*up[1]+N[2]*up[2]<0){P_=[p[0],p[3],p[2],p[1]];N=N.map(v=>-v)}
  const L1=Math.hypot(P_[1][0]-P_[0][0],P_[1][1]-P_[0][1],P_[1][2]-P_[0][2]),L2=Math.hypot(P_[3][0]-P_[0][0],P_[3][1]-P_[0][1],P_[3][2]-P_[0][2]);
  W.quad(m,P_,N,[0,L1,L1,0],[0,0,L2,L2],true)};
 // The crown's outline at the corner (A-AB-321 C / D / E and the tower crown corner elevation -- the user, 2026-11-14): along each face
 // the fascia / roof panels' edge on the column covers' face (CLAD) out to the corner column cover's outer edge, there an 8 1/4"
 // return back to the corner panels' line (CSET), and across the corner on the corner panels' line -- the corner panels run straight
 // up to the roof panels, no fascia projecting over them.  OUT(s): that outline moved s out (s < 0: in, up the roof panels' slope)
 const OUT=s_=>{const dS=CSET+s_,dF=CLAD+s_,q=K0-(CSET-dS)*Math.SQRT2-WH-dS,U1=q-8.25/12,P=[];
  for(let fi=0;fi<4;fi++){const f=FACES[fi];for(const [u,d] of [[-q,dS],[-U1,dS],[-U1,dF],[U1,dF],[U1,dS],[q,dS]])P.push(FP(f,u,d))}return P};
 const NO=24,isDiag=i=>i%6==5,isFace=i=>i%6==2;
 // ---- the sloped roof (A-AB-319 A / E, A-AB-318 E, the user 2026-11-14: "the panels are mounted to the steel"): inclined WF columns at
 //      6'-8" from the fascia's slab up to the concrete curb, channel girts across them every 2'-5" up the slope, and on the girts the
 //      2" insulated aluminium roof panels (3'-4" wide, raised joints); their foot set back off the fascia's face on the corner panels'
 //      line, their heads on the curb's outer face under the coping; at each corner the corner roof panel a triangle -- its foot the
 //      7'-2 3/8" corner panel, its apex where the two faces' heads meet -- on two hip members.  Under them the plenum: its slab at the
 //      fascia, the louvers under the ring's slab edge
 const RPB=OCT(CSET),RPT=PTOP,RPH=WH+RPT,PT=1/6,Ypf=YB-.67,YC=Y10+11.33+1.75;   /* YC: the curb's top, 1'-9" over the slab (1668'-10") */                                          // foot (8 points), head (a square); panel; plenum slab top
 const H=[[RPH,RPH],[-RPH,RPH],[-RPH,-RPH],[RPH,-RPH]],near=p=>H.reduce((b,h)=>Math.hypot(h[0]-p[0],h[1]-p[1])<Math.hypot(b[0]-p[0],b[1]-p[1])?h:b);
 const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],x:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],n:v=>{const l=Math.hypot(...v)||1;return v.map(c=>c/l)},
  add:(a,v,s)=>[a[0]+v[0]*s,a[1]+v[1]*s,a[2]+v[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]};
 const PB=MAT.crownBack||mat('crownBack',0x8c9296);                                                       // the panels' backs, the steel's paint
 // a panel sheet over P (4 points; a triangle repeats its apex): its face, its back PT behind, its foot edge; returns its outward normal
 const sheet=(P,hint)=>{let n=V3.n(V3.x(V3.sub(P[1],P[0]),V3.sub(P[3],P[0])));if(V3.dot(n,hint)<0)n=n.map(c=>-c);const B=P.map(p=>V3.add(p,n,-PT));
  Q(M.alum,P,n);Q(PB,B,n.map(c=>-c));Q(M.alum,[P[0],P[1],B[1],B[0]],V3.sub(P[0],P[2]));if(V3.dot(V3.sub(P[2],P[3]),V3.sub(P[2],P[3]))>1e-6)Q(M.alum,[P[3],P[2],B[2],B[3]],[0,1,0]);return n};   // (its free head edge too)
 const SN=[];                                                                                              // each face's / triangle's normal
 {for(let i=0;i<8;i++){const j=(i+1)%8,a=RPB[i],b=RPB[j],ha=near(a),hb=near(b),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;
   const P=ha===hb?[[a[0],YB,a[1]],[b[0],YB,b[1]],[ha[0],YT,ha[1]],[ha[0],YT,ha[1]]]:[[a[0],YB,a[1]],[b[0],YB,b[1]],[hb[0],YT,hb[1]],[ha[0],YT,ha[1]]];
   SN.push({P,n:sheet(P,[mx,8,mz]),tri:ha===hb,a,b,h:ha})}
  // the steel: on each face the inclined columns (every other column: 6'-8"), the girts; at each corner the two hips
  const v=[RPT-CSET,YT-YB],L=Math.hypot(...v),no=[v[1]/L,-v[0]/L];                                          // up the slope; out of it (in d, y)
  const line=(off,y)=>{const t=(y-YB+no[1]*off)/v[1];return[CSET+v[0]*t-no[0]*off,y]};                      // the point 'off' behind the panels' face at height y
  for(let fi=0;fi<4;fi++){const f=FACES[fi],P3=(u,q)=>{const p=FP(f,u,q[0]);return[p[0],q[1],p[1]]};
   // (A-AB-319 A) the inclined column: a WF in its concrete fireproofing, 6" deep, its centre 1'-0" behind the panels' face; from the plenum's
   // slab it passes the curb's outer top corner and stands on above the curb to carry the top girt; five channel girts, the top one 6"
   // under the panels' head, 2'-5" apart down the slope
   const vh=[v[0]/L,v[1]/L],pt=(sl,off)=>[CSET+vh[0]*sl-no[0]*off,YB+vh[1]*sl-no[1]*off],s0=(Ypf-YB+no[1]*1.0)/vh[1];
   for(let i=-27;i<=27;i+=2){const u=i*PITCH;W.seg(P3(u,pt(s0,1.0)),P3(u,pt(L-.95,1.0)),.67,.5,M.fireproof||PB);
    const fl=pt((YC-YB)/vh[1]+.9,1.3);W.seg(P3(u-.5,fl),P3(u+.5,fl),.04,.5,M.steel)}                                              // its waterproofing at the curb
   for(let k=0;k<5;k++){const sl=L-.5-k*(2+5/12);W.seg(P3(-(QC-CWC)+.3,pt(sl,PT+.29)),P3(QC-CWC-.3,pt(sl,PT+.29)),.21,.5,PB);
    for(let i=-27;i<=27;i+=2)W.seg(P3(i*PITCH,pt(sl-.2,PT+.6)),P3(i*PITCH,pt(sl+.2,PT+.6)),.5,.12,PB)}}                         // a girt, its clips to the columns
  for(const S of SN){if(!S.tri)continue;for(const e of [0,1]){const p=S.P[e],h=S.P[2],o=PT+.75,q=[h[0]+(p[0]-h[0])*.08,h[1]+(p[1]-h[1])*.08,h[2]+(p[2]-h[2])*.08];W.seg(V3.add(p,S.n,-o),V3.add(q,S.n,-o),.5,.5,PB)}}   // the hips
  // panel joints at every column (3'-4"): a raised batten up the slope
  for(let fi=0;fi<4;fi++){const f=FACES[fi];for(const [u] of COLS_U){if(Math.abs(u)>QC-CWC-.5)continue;const p0=FP(f,u,CSET+.03),p1=FP(f,u,RPT+.03);
   W.seg([p0[0],YB+.03,p0[1]],[p1[0],YT+.03,p1[1]],.06,.05,M.cladSeam)}}
  // the corner triangles: the joints from the corner panel's splits (1'-11 1/8" / 3'-4" / 1'-11 1/8") to the apex, the two access doors
  for(let i=0;i<8;i++){const j=(i+1)%8,A_=RPB[i],B_=RPB[j],h=near(A_);if(h!==near(B_))continue;
   const n=[(A_[0]+B_[0])/2,6,(A_[1]+B_[1])/2],l=Math.hypot(...n),up=(p,d)=>[p[0]+n[0]/l*d,p[1]+n[1]/l*d,p[2]+n[2]/l*d],
    pt=(t,v)=>{const x=A_[0]+(B_[0]-A_[0])*t,z=A_[1]+(B_[1]-A_[1])*t;return[x+(h[0]-x)*v,YB+(YT-YB)*v,z+(h[1]-z)*v]};
   for(const t of [.268,.732])W.seg(up(pt(t,0),.03),up(pt(t,.98),.03),.06,.05,M.cladSeam);
   // the access doors (the photos: flush, only their joints and a short latch bar at each showing)
   for(const [t0,t1] of [[.06,.22],[.78,.94]]){const C4=[pt(t0,.1),pt(t1,.1),pt(t1,.42),pt(t0,.42)];for(let k=0;k<4;k++)W.seg(up(C4[k],.025),up(C4[(k+1)%4],.025),.03,.02,M.cladSeam);
    const lw=(t1-t0)*.18;W.seg(up(pt((t0+t1)/2-lw,.27),.04),up(pt((t0+t1)/2+lw,.27),.04),.05,.04,M.steel)}}
  // the plenum under the panels: its slab at the fascia (roofed, draining to the fascia's trough), the louvers under the ring's slab edge
  // the plenum behind the panels, open to the sky through the slot between their heads and the curb (A-AB-319 A): its slab at the fascia;
  // its back wall on the curb's line -- concrete 3'-4" up from the slab, then the aluminium louvers (birdscreen) 2'-2", then the roof slab's
  // edge and the 8" concrete curb, to 1'-9" over the slab; a flashing over the curb's top
  {// the L of concrete (A-AB-318 E, A-AB-319 A -- the user's mark-up 2026-11-14): its foot the plenum slab from the fascia in to the curb,
   // its leg the curb wall up to the ring's slab -- concrete, then the 2'-2" louver panels under the ring slab's edge (as 108's: the
   // extruded blades between mullions at every column, the birdscreen behind), concrete again to the curb's top; under the leg, on 110's
   // floor, concrete posts on the odd columns (6'-8", the inclined columns' spacing); between the posts the perimeter openings in 110's
   // floor down to the 108 / 109 walkway (A-A-173); at the facade, under the foot, 110's wall: metal studs and gypsum board
   const o=SQ(WH+POUT),n_=SQ(WH+PIN),lv1=RING-1.0,lv0=lv1-2.17,Lb=Ypf-.5,Y0=Y10,dm=(POUT+PIN)/2;
   W.prism(OCT(CSET-.2),Lb,Ypf,{s:M.concrete,t:RF0(),b:M.concrete},{holes:[SQ(WH+PIN)],sub:false});
   W.prism(o,Ypf,lv0,M.concrete,{holes:[n_],sub:false,bottom:false,top:false});
   W.prism(o,lv1,YC,M.concrete,{holes:[n_],sub:false,bottom:false});
   W.prism(SQ(WH+POUT+.04),YC,YC+.03,M.steel,{holes:[SQ(WH+PIN-.04)],sub:false});
   const BS=MAT.birdScreen||mat('birdScreen',0x2a2c2e,null,4,{vertexColors:false,transparent:true,opacity:.45,depthWrite:false,side:T.DoubleSide});
   for(let fi=0;fi<4;fi++){const f=FACES[fi],ry=FRY(f),P=(u,d)=>FP(f,u,d),hi=WH+PIN,Lw=2*hi;
    // the louvers: blades extruded along the face, sill and head, a mullion at every column (3'-4") through the wall, the birdscreen
    const c=P(0,dm),g=grp(c[0],0,c[1]);g.rotation.y=ry;
    for(let y=lv0+.2;y<lv1-.12;y+=1/3){const k=new T.Mesh(xt(LOUVER_BLADE,Lw,0),M.alum);k.rotation.y=PI/2;k.position.set(0,y+.145,-.15);g.add(k)}
    for(let i=-29;i<=29;i++){const u=i*PITCH;if(Math.abs(u)>hi-.1)continue;part(g,new T.BoxGeometry(.25,lv1-lv0,.75),M.alum,u,(lv0+lv1)/2,0)}
    for(const e of [-1,1])part(g,new T.BoxGeometry(.25,lv1-lv0,.75),M.alum,e*(hi-.125),(lv0+lv1)/2,0);
    part(g,new T.BoxGeometry(Lw,.1,.8),M.alum,0,lv0+.05,0);part(g,new T.BoxGeometry(Lw,.08,.75),M.alum,0,lv1-.04,0);KIT.take(g);
    const sc=P(0,PIN+.06);W.obox(sc[0],sc[1],Lw-.3,.02,ry,lv0+.1,lv1-.08,BS,{phys:false,sub:false});
    // the posts under the leg, on the odd columns
    for(let i=-27;i<=27;i+=2){const p=P(i*PITCH,dm);W.obox(p[0],p[1],1.33,PIN-POUT<0?POUT-PIN:.67,ry,Y0,Lb,M.concrete,{tag:'column'})}
    // 110's perimeter wall at the facade, floor to the foot of the L (metal C's top and bottom, studs, batt, 5/8" gypsum board)
    const wc=P(0,.3);W.obox(wc[0],wc[1],2*(QC-CWC)-.4,.28,ry,Y0,Lb,MAT.paint,{tag:'wall'});
    // the low space under the foot: a man cannot stand in it (4'-7")
    const lc=P(0,(PIN+.3)/2);W.addPhys(lc[0],lc[1],QC-CWC,(.3-PIN)/2,ry,Lb-.05,Ypf,'wall');
    const C=cornerLine(fi,.3,-.2);W.obox(C.m[0],C.m[1],C.L+.3,.28,C.ry,Y0,Lb,MAT.paint,{tag:'wall'});
    const C2=cornerLine(fi,dm,PIN+.4);W.obox(C2.m[0],C2.m[1],C2.L+.6,POUT-PIN,C2.ry,Y0,Lb,M.concrete,{tag:'column'})}
   // the ring's slab under the interior curb (its underside was open: 110 saw the sky)
   const pc=P_=>P_.filter((p,i,A)=>Math.hypot(p[0]-A[(i+1)%A.length][0],p[1]-A[(i+1)%A.length][1])>.01);
   W.prism(pc(OCT(DC0+.05)),RING-1.01,MAINO-.95,M.concrete,{holes:[pc(OCT(DC1-.03))],sub:false,top:false})}   // (and the step up to the roof's underside inside the curb)
  // the fascia's top (A-AB-319 A): behind its face an 8" trough lined with the stainless flashing, back to the roof panels' foot; in it,
  // on pedestals, the window washer's 4" x 6" steel indexing tube, 5" in from the face, its top level with the fascia's -- nothing stands
  // above the fascia's top
  const U1=(K0-WH-CSET)-8.25/12,FT=1/12,TD=8/12,yl=YB-TD;for(let fi=0;fi<4;fi++){const f=FACES[fi],P3=(u,d,y)=>{const q=FP(f,u,d);return[q[0],y,q[1]]},n=[-f.n[0],0,-f.n[1]],ni=[f.n[0],0,f.n[1]];
   Q(M.steel,[P3(-U1,CLAD,YB),P3(U1,CLAD,YB),P3(U1,CLAD-FT,YB),P3(-U1,CLAD-FT,YB)],[0,1,0]);                                   // the flashing over the fascia's top edge
   Q(M.steel,[P3(-U1,CLAD-FT,yl),P3(U1,CLAD-FT,yl),P3(U1,CLAD-FT,YB),P3(-U1,CLAD-FT,YB)],ni);                                // its back, down into the trough
   Q(M.steel,[P3(-U1,CLAD-FT,yl),P3(U1,CLAD-FT,yl),P3(U1,CSET,yl),P3(-U1,CSET,yl)],[0,1,0]);                                 // the trough's floor
   Q(M.steel,[P3(-U1,CSET,yl),P3(U1,CSET,yl),P3(U1,CSET,YB),P3(-U1,CSET,YB)],n);                                              // up the back to the panels' foot
   for(const s of [-1,1])Q(M.steel,[P3(s*U1,CLAD-FT,yl),P3(s*U1,CSET,yl),P3(s*U1,CSET,YB),P3(s*U1,CLAD-FT,YB)],[-s*f.t[0],0,-s*f.t[1]]);   // its ends at the returns
   const tc=CLAD-5.3/12,t0=P3(-U1+.15,tc,YB-1/6-.01),t1=P3(U1-.15,tc,YB-1/6-.01);W.seg(t0,t1,.5,.333,M.steel);                 // the tube (6" wide, 4" deep)
   for(let u=-U1+1.2;u<U1-1;u+=2*PITCH){const a=P3(u,tc,yl),b=P3(u,tc,YB-.333);W.seg(a,b,.3,.3,M.steel)}}}                // its pedestals
 // ---- the fascia (A-AB-321 / 319 A: aluminium, finished to match the column covers) from the top of the upper curves to the roof
 // panels, round all eight sides -- the corners too -- and its soffit back to the glass line
 {const Yt=crownY().Yt,A=OUT(0);for(let i=0;i<NO;i++){const j=(i+1)%NO,a=A[i],b=A[j],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(isDiag(i))continue;   // (across the corner: the corner panels, no fascia)
   if(Math.hypot(b[0]-a[0],b[1]-a[1])<.01)continue;Q(M.alum,[[a[0],Yt,a[1]],[b[0],Yt,b[1]],[b[0],YB,b[1]],[a[0],YB,a[1]]],[mx,0,mz]);
   if(isFace(i)){const fi=(i/6)|0,f=FACES[fi],U1=OUT(0)&&(K0-WH-CSET)-8.25/12,c=FP(f,-U1,GL),d=FP(f,U1,GL);
    Q(M.alum,[[a[0],Yt,a[1]],[b[0],Yt,b[1]],[d[0],Yt,d[1]],[c[0],Yt,c[1]]],[0,-1,0]);W.seg([a[0],Yt+.02,a[1]],[b[0],Yt+.02,b[1]],.03,.04,M.cladSeam)}}
  }
 // ---- the ring inside the curb: the window washer track and a turntable at each corner (no wall and no coping at the roof's edge:
 //      A-AB-319 A -- the low curb, the inclined columns over it, the panels' free heads)
 {// the ring's edge: the curb (above) -- what stops a man there is the curb with the inclined columns, girts and panels standing over it
  const A=SQ(WH+POUT),B=SQ(WH+PIN),B2=SQ(WH+PIN-2.6);
  for(let i=0;i<4;i++){const j=(i+1)%4,m=[(A[i][0]+B[i][0]+A[j][0]+B[j][0])/4,(A[i][1]+B[i][1]+A[j][1]+B[j][1])/4],L=Math.hypot(A[j][0]-A[i][0],A[j][1]-A[i][1]),ry=Math.atan2(-(A[j][1]-A[i][1]),A[j][0]-A[i][0]);
   W.addPhys(m[0],m[1],L/2,.34,ry,RING,YT,'wall');const m2=[(B[i][0]+B[j][0]+B2[i][0]+B2[j][0])/4,(B[i][1]+B[j][1]+B2[i][1]+B2[j][1])/4];W.addPhys(m2[0],m2[1],L/2,1.35,ry,RING-1,RING,'floor')}
  // the window washer track (A-AB-319 B / F, the photos): two 8WF31 rails 5'-7" apart, the first 3'-1 3/4" in from the parapet, their tops
  // 1'-10 1/2" over the ring's roofing, each on its own pipe supports (foam-insulated, flashed); at each corner a turntable 8' across
  // on its pivot -- a ring rail on wheels carrying a short pair of the rails, turned between the two faces' tracks (F: "turntable area")
  const TCD=PTOP-(3+1.75/12)-5.583/2,TG=5.583/2,yr=RING+1.875,RT=4.0,kT=Math.min(kOf(TCD),2*(WH+TCD))/2,TT=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([sx,sz])=>[sx*kT,sz*kT]);
  const clip=(p0,p1,m)=>{let a=p0,b=p1;const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),ux=(p1[0]-p0[0])/L,uz=(p1[1]-p0[1])/L;
   for(const c of TT){const s=(c[0]-p0[0])*ux+(c[1]-p0[1])*uz,pr=Math.abs((c[0]-p0[0])*uz-(c[1]-p0[1])*ux);if(pr>RT+m||s<-RT-m||s>L+RT+m)continue;const h=Math.sqrt(Math.max(0,(RT+m)**2-pr*pr));
    if(s<L/2)a=[p0[0]+ux*Math.max(0,s+h),p0[1]+uz*Math.max(0,s+h)];else b=[p0[0]+ux*Math.min(L,s-h),p0[1]+uz*Math.min(L,s-h)]}return[a,b]};
  const rail=(a,b,y)=>{W.seg([a[0],y-.03,a[1]],[b[0],y-.03,b[1]],.667,.06,M.steel);W.seg([a[0],y-.333,a[1]],[b[0],y-.333,b[1]],.05,.55,M.steel);W.seg([a[0],y-.637,a[1]],[b[0],y-.637,b[1]],.667,.06,M.steel)};
  for(const off of [-TG,TG]){const TC=OCT(TCD+off);for(let i=0;i<8;i++){const j=(i+1)%8;if(Math.hypot(TC[j][0]-TC[i][0],TC[j][1]-TC[i][1])<1)continue;const [a,b]=clip(TC[i],TC[j],.15);
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;rail(a,b,yr);
    const n=Math.max(1,Math.round(L/6.67));for(let k=0;k<=n;k++){const q=[a[0]+(b[0]-a[0])*(k+.0)/n,a[1]+(b[1]-a[1])*(k+.0)/n];if(k==0||k==n){const t=k?(n-.5)/n:.5/n;q[0]=a[0]+(b[0]-a[0])*t;q[1]=a[1]+(b[1]-a[1])*t}
     W.seg([q[0],RING,q[1]],[q[0],yr-.67,q[1]],.5,.5,M.steel);W.seg([q[0],yr-.69,q[1]],[q[0],yr-.67,q[1]],.9,.9,M.steel);W.seg([q[0],RING,q[1]],[q[0],RING+.15,q[1]],.75,.75,M.concrete)}}}   // a pipe support, its cap plate, its flashing
  for(const [cx,cz] of TT){const g=grp(cx,RING,cz),h=yr-RING;
   part(g,new T.CylinderGeometry(.6,.8,h-.9,20),M.steel,0,(h-.9)/2,0);part(g,new T.CylinderGeometry(1.1,1.1,.15,24),M.steel,0,h-.85,0);                     // the pivot
   part(g,new T.TorusGeometry(RT-.4,.12,6,48),M.steel,0,.35,0,PI/2);for(let k=0;k<12;k++){const a=k*PI/6;part(g,new T.BoxGeometry(.4,.3,.25),M.steel,Math.cos(a)*(RT-.4),.6,Math.sin(a)*(RT-.4),0,-a,0)}   // its ring rail, the wheels
   for(let k=0;k<4;k++){const a=k*PI/4;part(g,new T.BoxGeometry(2*RT-.3,.4,.25),M.steel,0,h-.85,0,0,a,0)}                                                    // the frame's radial arms
   part(g,new T.TorusGeometry(RT-.1,.1,6,48),M.steel,0,h-.85,0,PI/2);
   for(const s2 of [-1,1]){part(g,new T.BoxGeometry(2*RT-.4,.06,.667),M.steel,0,h-.03,s2*TG);part(g,new T.BoxGeometry(2*RT-.4,.55,.05),M.steel,0,h-.333,s2*TG);part(g,new T.BoxGeometry(2*RT-.4,.06,.667),M.steel,0,h-.637,s2*TG)}   // its pair of rails
   KIT.take(g)}
  // the ring's floor (fill, membrane) and the interior curb (gapped where the washer transfer unit opens off the ring)
  {const sh=new T.Shape(SQ(WH+PIN).map(p=>new T.Vector2(p[0],p[1])));sh.holes.push(new T.Path(OCT(DC0).filter((p,i,A)=>Math.hypot(p[0]-A[(i+1)%8][0],p[1]-A[(i+1)%8][1])>.01).map(p=>new T.Vector2(p[0],p[1])).reverse()));
   for(const [y,m,up] of [[RING,RF0(),1],[RING-1,M.concrete,0]]){const g=new T.ShapeGeometry(sh);g.rotateX(PI/2);if(up)g.index&&g.index.array.reverse();g.translate(0,y,0);g.computeVertexNormals();
    const uv=g.attributes.uv,pa=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,pa.getX(i)/12,pa.getZ(i)/12);const gg=new T.Group();gg.add(new T.Mesh(g,m));scn.add(gg);KIT.take(gg)}
   // the interior curb: a mitred prism round the octagon (no overlaps at its corners), gapped for the transfer unit; its outer face under
   // the roofing's flashing, the stainless angle on its upper outer edge only (the user)
   const P0=OCT(DC0),P1=OCT(DC1);for(let i=0;i<8;i++){const j=(i+1)%8;
    const piece=(t0,t1,cap0,cap1)=>{const L_=(P,t)=>[P[i][0]+(P[j][0]-P[i][0])*t,P[i][1]+(P[j][1]-P[i][1])*t],a0=L_(P0,t0),a1=L_(P0,t1),b0=L_(P1,t0),b1=L_(P1,t1),
      Y0=RING,Y1=CURBT,o=[(a0[0]+a1[0])/2-(b0[0]+b1[0])/2,(a0[1]+a1[1])/2-(b0[1]+b1[1])/2];
     Q(M.concrete,[[a0[0],Y1,a0[1]],[a1[0],Y1,a1[1]],[b1[0],Y1,b1[1]],[b0[0],Y1,b0[1]]],[0,1,0]);
     Q(RF0(),[[a0[0],Y0,a0[1]],[a1[0],Y0,a1[1]],[a1[0],Y1,a1[1]],[a0[0],Y1,a0[1]]],[o[0],0,o[1]]);
     Q(M.concrete,[[b0[0],Y0+1,b0[1]],[b1[0],Y0+1,b1[1]],[b1[0],Y1,b1[1]],[b0[0],Y1,b0[1]]],[-o[0],0,-o[1]]);
     if(cap0)Q(M.concrete,[[a0[0],Y0,a0[1]],[b0[0],Y0,b0[1]],[b0[0],Y1,b0[1]],[a0[0],Y1,a0[1]]],[a0[0]-a1[0],0,a0[1]-a1[1]]);
     if(cap1)Q(M.concrete,[[a1[0],Y0,a1[1]],[b1[0],Y0,b1[1]],[b1[0],Y1,b1[1]],[a1[0],Y1,a1[1]]],[a1[0]-a0[0],0,a1[1]-a0[1]]);
     const c=[(a0[0]+a1[0]+b0[0]+b1[0])/4,(a0[1]+a1[1]+b0[1]+b1[1])/4],L=(Math.hypot(a1[0]-a0[0],a1[1]-a0[1])+Math.hypot(b1[0]-b0[0],b1[1]-b0[1]))/2,ry=Math.atan2(-(a1[1]-a0[1]),a1[0]-a0[0]);
     W.addPhys(c[0],c[1],L/2,.5,ry,Y0,Y1,'wall');
     const ol=Math.hypot(...o),on=[o[0]/ol,o[1]/ol],e0=[a0[0]-on[0]*.15,a0[1]-on[1]*.15],e1=[a1[0]-on[0]*.15,a1[1]-on[1]*.15];
     W.seg([e0[0],Y1+.015,e0[1]],[e1[0],Y1+.015,e1[1]],.3,.03,M.steel);W.seg([a0[0]+on[0]*.015,Y1-.135,a0[1]+on[1]*.015],[a1[0]+on[0]*.015,Y1-.135,a1[1]+on[1]*.015],.03,.3,M.steel)};
    if(Math.hypot(P0[j][0]-P0[i][0],P0[j][1]-P0[i][1])<.01)continue;   // (a corner run out to a point)
    if(i==2){const z0=P0[2][1],z1=P0[3][1],t=z=>(z-z0)/(z1-z0);piece(0,t(-23.8),0,1);piece(t(-6.3),1,1,0)}else piece(0,1,0,0)}}}
 const RF=RF0();                      // the roofing: tan, weathered (photos)
 // ---- the roof inside the curb: the falls to the drains round the central rectangle, its valleys; the hips up to the mast's base; the
 //      slab's underside (seen from 110 and the band); the two pits (A-A-176: openings down into the roof, not houses on it -- the user)
 const PITS=[{x0:-67.5,x1:-57.7,z0:-4.8,z1:3.9,d:9.0,stair:1},{x0:68.3,x1:CA,z0:-23.8,z1:-6.3,floor:RING}];
 {// a planar roof face over the polygon P (x, y, z), triangulated in plan with the pits that fall inside it as holes
  const face=(P,dy,down)=>{const f_=plane(P[0],P[1],P[2]),yAt=(x,z)=>f_(x,z)+dy;
   const sh=new T.Shape(P.map(p=>new T.Vector2(p[0],p[2])));const inP=(x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[2]>z)!=(b[2]>z)&&x<(b[0]-a[0])*(z-a[2])/(b[2]-a[2])+a[0])c=!c}return c};
   for(const q of PITS)if(inP((q.x0+q.x1)/2,(q.z0+q.z1)/2))sh.holes.push(new T.Path([new T.Vector2(q.x0,q.z0),new T.Vector2(q.x0,q.z1),new T.Vector2(Math.min(q.x1,CA-.02),q.z1),new T.Vector2(Math.min(q.x1,CA-.02),q.z0)]));
   const g=new T.ShapeGeometry(sh),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getY(i);pa.setXYZ(i,x,yAt(x,z),z)}
   if(!down)g.index&&g.index.array.reverse();g.computeVertexNormals();if(g.attributes.uv){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,pa.getX(i)/12,pa.getZ(i)/12)}
   const gg=new T.Group();gg.add(new T.Mesh(g,down?M.concrete:RF));scn.add(gg);KIT.take(gg)};
  const R4=[[RX,RZ],[-RX,RZ],[-RX,-RZ],[RX,-RZ]],Ap=[[AQ,AQ],[-AQ,AQ],[-AQ,-AQ],[AQ,-AQ]];
  for(const [dy,down] of [[0,0],[-1.0,1]]){
   for(let i=0;i<4;i++){const j=(i+1)%4,r0=R4[i],r1=R4[j],a0=Ap[i],a1=Ap[j];
    face([[r0[0],LOWR,r0[1]],[r1[0],LOWR,r1[1]],[a1[0],YAP,a1[1]],[a0[0],YAP,a0[1]]],dy,down)}                          // the hips' faces
   face([[AQ,YAP,AQ],[-AQ,YAP,AQ],[-AQ,YAP,-AQ],[AQ,YAP,-AQ]],dy,down);                                                 // under the mast's base
   for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){const r=[sx*RX,sz*RZ];
    face([[sx*RX,LOWR,-RZ*sz],[sx*RX,LOWR,sz*RZ],[sx*CA,MAINO,sz*CQ],[sx*CA,MAINO,-sz*CQ]].map(p=>p),dy,down);              // an x side's fall (sx)
    face([[-sx*RX,LOWR,sz*RZ],[sx*RX,LOWR,sz*RZ],[sx*CQ,MAINO,sz*CA],[-sx*CQ,MAINO,sz*CA]],dy,down);                      // a z side's fall (sz)
    face([[r[0],LOWR,r[1]],[sx*CA,MAINO,sz*CQ],[sx*CQ,MAINO,sz*CA]],dy,down)}}                                            // the valley corner
  // walking on it: the roof's colliders (the ring and the curb included), not over the pits
  const inPit=(x,z,m)=>PITS.some(q=>x>q.x0-m&&x<(q.floor!=null?CA+9:q.x1)+m&&z>q.z0-m&&z<q.z1+m);
  const S=2.5;for(let x=-EDGE+S/2;x<EDGE;x+=S)for(let z=-EDGE+S/2;z<EDGE;z+=S){if(dOf(x,z)>PIN-S/2||inPit(x,z,S/2-.01))continue;W.addPhys(x,z,S/2,S/2,0,RING-1,roofY(x,z),'floor')}
  // the roof drains (dome strainers) at the low points round the rectangle, the plumbing vent stacks beside them, the roof scuttle
  // (5'-8" x 4'-8" opening, its curb and hatch) near the north side
  const drain=(x,z)=>{const y=roofY(x,z),g=grp(x,y,z);part(g,new T.CylinderGeometry(1.1,1.25,.12,24),M.steel,0,.04,0);
   part(g,new T.SphereGeometry(.55,16,8,0,PI*2,0,PI/2),MAT.handleBlack,0,.08,0);for(let k=0;k<12;k++){const a=k*PI/6;part(g,new T.BoxGeometry(.04,.5,.04),M.steel,Math.cos(a)*.5,.3,Math.sin(a)*.5)}KIT.take(g)};
  for(const x of [-38,10,38]){drain(x,RZ+.6);drain(-x,-RZ-.6)}for(const z of [-22,22]){drain(RX+.6,z);drain(-RX-.6,z)}
  for(const [x0,z] of [[-36,RZ-1.5],[27,RZ-1.5],[-36,-RZ+1.5],[27,-RZ+1.5]])for(let k=0;k<4;k++){const x=x0+k*3,y=roofY(x,z);W.seg([x,y-.1,z],[x,y+1.6,z],.33,.33,M.steel);W.seg([x,y,z],[x,y+.3,z],.55,.55,M.concrete)}
  {const x0=28,z0=-RZ+6,y=roofY(x0+2.8,z0+2.3);W.box(x0-.4,z0-.4,x0+6.1,z0+5.1,y-.3,y+1.2,M.steel,{sub:false});W.box(x0-.55,z0-.55,x0+6.25,z0+5.25,y+1.2,y+1.38,M.steel,{phys:false,sub:false});
   W.seg([x0+6.25,y+1.45,z0],[x0+6.25,y+1.45,z0+4.7],.12,.12,M.steel)}}
 const rail=(pts,y,chain)=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],ya=y(a),yb=y(b);
   W.seg([a[0],ya+3.5,a[1]],[b[0],yb+3.5,b[1]],.13,.13,M.steel);if(!chain)W.seg([a[0],ya+1.8,a[1]],[b[0],yb+1.8,b[1]],.1,.1,M.steel);
   const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/6));for(let k=0;k<=n;k++){const t=k/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];W.seg([p[0],ya+(yb-ya)*t,p[1]],[p[0],ya+(yb-ya)*t+3.5,p[1]],.13,.13,M.steel)}
   if(chain)for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,P_=t=>[a[0]+(b[0]-a[0])*t,ya+(yb-ya)*t,a[1]+(b[1]-a[1])*t];for(const hh of [3.3,1.9]){const p=P_(t0),q=P_(t1),m=P_((t0+t1)/2);
     W.seg([p[0],p[1]+hh,p[2]],[m[0],m[1]+hh-.35,m[2]],.05,.05,M.steel);W.seg([m[0],m[1]+hh-.35,m[2]],[q[0],q[1]+hh,q[2]],.05,.05,M.steel)}}}};   // (removable chain rails: sagging chains)
 for(const q of PITS){const lo=Math.min(roofY(q.x0,q.z0),roofY(q.x1-.1,q.z1),roofY(q.x0,q.z1),roofY(q.x1-.1,q.z0)),yf=q.floor!=null?q.floor:lo-q.d,CK=M.checker||mat('checker',0xffffff,TX.paint(64,64,(u,v,x,y)=>{const k=((x>>3)+(y>>3))%2,r=(x%8==3&&y%8>1&&y%8<6)||(y%8==3&&x%8>1&&x%8<6);return r?[168,170,172]:[132+k*4,134+k*4,138+k*4]}),3);
  // the pit's walls (concrete, up to the roof's surface) and its floor; the curb round it (8"), its rails
  const wall=(a,b)=>{const ya=roofY(a[0],a[1]),yb=roofY(b[0],b[1]);Q(M.concrete,[[a[0],yf,a[1]],[b[0],yf,b[1]],[b[0],yb+.67,b[1]],[a[0],ya+.67,a[1]]],[(q.x0+q.x1)/2-(a[0]+b[0])/2,0,(q.z0+q.z1)/2-(a[1]+b[1])/2]);
   const m=[(a[0]+b[0])/2,(a[1]+b[1])/2],L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);W.addPhys(m[0],m[1],L/2,.25,ry,yf,Math.max(ya,yb)+.67,'wall')};
  const C=[[q.x0,q.z0],[q.x1-.05,q.z0],[q.x1-.05,q.z1],[q.x0,q.z1]],open=q.floor!=null?1:-1;for(let i=0;i<4;i++)if(i!=open)wall(C[i],C[(i+1)%4]);   // (the transfer unit open to the ring on its east side)
  for(let i=0;i<4;i++){if(i==open)continue;const a=C[i],b=C[(i+1)%4],e=.67,o=[(a[0]+b[0])/2-(q.x0+q.x1)/2,(a[1]+b[1])/2-(q.z0+q.z1)/2],l=Math.hypot(...o),dn=[o[0]/l*e,o[1]/l*e];   // the curb's top
   Q(M.concrete,[[a[0],roofY(a[0],a[1])+.67,a[1]],[b[0],roofY(b[0],b[1])+.67,b[1]],[b[0]+dn[0],roofY(b[0],b[1])+.67,b[1]+dn[1]],[a[0]+dn[0],roofY(a[0],a[1])+.67,a[1]+dn[1]]],[0,1,0]);
   Q(M.concrete,[[a[0]+dn[0],roofY(a[0],a[1]),a[1]+dn[1]],[b[0]+dn[0],roofY(b[0],b[1]),b[1]+dn[1]],[b[0]+dn[0],roofY(b[0],b[1])+.67,b[1]+dn[1]],[a[0]+dn[0],roofY(a[0],a[1])+.67,a[1]+dn[1]]],o.concat([]).length?[o[0],0,o[1]]:[0,0,1])}
  W.box(q.x0,q.z0,q.floor!=null?CA+8.5:q.x1,q.z1,yf-.3,yf+(q.floor!=null?.02:0),{s:M.concrete,t:q.stair?M.concrete:CK,b:M.concrete},{sub:false});   // (the transfer unit's deck runs on into the ring, over the track's line)
  const ry=p=>roofY(p[0],p[1])+.67,inset=.35,R_=[[q.x0+inset,q.z0+inset],[q.x1-inset,q.z0+inset],[q.x1-inset,q.z1-inset],[q.x0+inset,q.z1-inset]];
  if(q.stair){rail([R_[1],R_[2],R_[3],R_[0]],ry);                                                     // (open on the north side: the stair's head)
   // the stair: a flight down the pit's north half from the roof to the landing (12 risers), a guard on its open side; a door at the landing
   const nR=12,rise=(lo-yf)/nR,run=(q.x1-q.x0-1.2)/nR,zA=q.z0+.1,zB=q.z0+3.6;
   for(let k=0;k<nR;k++){const xa=q.x0+.6+k*run,yt=yf+(nR-k)*rise;W.box(xa,zA,xa+run,zB,yf,yt,{s:M.concrete,t:M.steel,b:M.concrete},{sub:false});W.box(xa-.02,zA,xa+.06,zB,yt-.02,yt+.02,MAT.handleBlack,{phys:false,sub:false})}
   rail([[q.x0+.6,zB+.1],[q.x1-.6,zB+.1]].map(p=>p),p=>yf+(nR-(p[0]-q.x0-.6)/run)*rise);
   W.box(q.x1-.1,q.z1-3.6,q.x1,q.z1-.6,yf,yf+7,MAT.handleBlack,{phys:false,sub:false})}
  else{rail([[q.x1-.3,R_[0][1]],R_[0],R_[3],[q.x1-.3,R_[3][1]]],ry,true);                            // removable chain guard rails (open on the ring side)
   // the transfer unit: rails across the checkered deck the washing machine rolls in on from the parapet track
   for(const dz of [-3.5,3.5])W.seg([q.x0+.5,yf+.3,(q.z0+q.z1)/2+dz],[CA+6,yf+.3,(q.z0+q.z1)/2+dz],.5,.5,M.steel)}}
 // ---- the mast: its base on A-A-176's part plan; the tower above per the user's broadcast sheets -- Fig. B "Proposed television tower
 //      configuration" (EJB 700520-1: the sections G / F / E / D / C / B and their elevations from EL 0, the interface with the building
 //      13.5' over the roof) and each station's antenna sheet -- with the photos for what the sheets do not draw (the white enclosure,
 //      the dishes on the platforms at its foot)
 ONLY1=1;   /* (round 075: the mast and what stands on the roof are 1 WTC's alone -- 2 WTC's roof is bare) */
 const BR=new T.MeshBasicMaterial({color:0xff2a1a}),WT=MAT.mastWhite||mat('mastWhite',0xeeeeea),DK=MAT.mastDark||mat('mastDark',0x3c3f42),S_=M.steel,
  GR=MAT.dishGreen||mat('dishGreen',0x7f9a86),RD=MAT.dishRed||mat('dishRed',0xc65a3c);
 {const yb=YAP,g=grp(0,yb,0),H=360,P_=(geo,m,x,y,z,rx,ry,rz)=>part(g,geo,m,x,y,z,rx,ry,rz),
   C=(r0,r1,y0,y1,m,seg,rot)=>{const k=P_(new T.CylinderGeometry(r1,r0,y1-y0,seg||28),m||WT,0,(y0+y1)/2,0);if(rot)k.rotation.y=rot;return k},
   bar=(a,b,r,m)=>{const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),k=new T.Mesh(new T.CylinderGeometry(r,r,L,8),m||WT);k.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(k);return k};
  // platforms: three tiers, octagonal, grating + edge plate, rails, posts down to the roof
  for(const [y,r,ri] of [[4,22,14.6],[9.5,18,13.6],[15,14,12.4]]){const o=lathe([[ri,0],[r,0],[r,.35],[ri,.35],[ri,0]],8);P_(o,S_,0,y-.17,0,0,PI/8);   // (grated rings round the pedestal)P_(new T.CylinderGeometry(r+.05,r+.05,.6,8,1,true),WT,0,y+.1,0,0,PI/8);
   for(const ry of [y+1.8,y+3.4])P_(new T.CylinderGeometry(r-.2,r-.2,.08,8,1,true),WT,0,ry,0,0,PI/8);
   for(let i=0;i<16;i++){const a=i/16*2*PI+PI/16,q=(r-.2)*Math.cos(PI/8)/Math.cos(((a-PI/8)%(PI/4))-PI/8);bar([Math.cos(a)*q,y,Math.sin(a)*q],[Math.cos(a)*q,y+3.5,Math.sin(a)*q],.07,WT);
    if(y<5)bar([Math.cos(a)*q,0,Math.sin(a)*q],[Math.cos(a)*q,y,Math.sin(a)*q],.18,S_)}}
  for(let i=0;i<4;i++){const a=i*PI/2+PI/4;bar([Math.cos(a)*19,4.2,Math.sin(a)*19],[Math.cos(a)*15,9.7,Math.sin(a)*15],.25,S_);bar([Math.cos(a)*16.5,9.7,Math.sin(a)*16.5],[Math.cos(a)*12.5,15.2,Math.sin(a)*12.5],.25,S_)}   // stairs / stringers between tiers
  // the dishes round the tiers: drum dishes (green), parabolic reflectors (white / red), horns
  let n=0;for(const [y,r,cnt] of [[4.2,19.5,14],[9.7,15.5,11],[15.2,11.8,8]])for(let i=0;i<cnt;i++){const a=i/cnt*2*PI+y*.3,x=Math.cos(a)*r,z=Math.sin(a)*r,dg=new T.Group();dg.position.set(x,y+2.2,z);dg.rotation.y=-a+PI/2;g.add(dg);
    bar([x,y,z],[x,y+2.2,z],.12,S_);const k=(n++)%4;
    if(k==0){part(dg,new T.CylinderGeometry(1.5,1.5,1.4,24),GR,0,0,.2,PI/2);part(dg,new T.CylinderGeometry(1.45,1.45,.05,24),GR,0,0,.92,PI/2);part(dg,new T.BoxGeometry(.6,.6,.8),S_,0,0,-.8)}
    else if(k==1||k==3){const d=part(dg,new T.SphereGeometry(1.7,20,10,0,PI*2,0,PI/2.4),k==1?WT:RD,0,0,.6,-PI/2);d.scale.set(1,.45,1);part(dg,new T.CylinderGeometry(.06,.06,1.4,6),S_,0,0,1.1,PI/2)}
    else{part(dg,new T.CylinderGeometry(.9,.25,2.2,4),WT,0,0,.4,PI/2,0,PI/4);part(dg,new T.BoxGeometry(.5,.5,.8),S_,0,0,-.9)}}
  // the pedestal: a square frustum (its faces on the building's axes), the corner tubes sweeping out with it
  // the base (A-A-176 part plan at the base of the mast): four columns on a 20' square up to the antenna base steel (1682'-8", 6' over
  // the roof's apex), deep girders round and across it; under it, on concrete curbs over the openings into the building, the
  // weatherproof insulated 1/2" steel plate panels with their stiffeners, the TV lines through them in neoprene collars
  {const GD=MAT.handleBlack;for(const sx of [-1,1])for(const sz of [-1,1]){const x=sx*10,z=sz*10;P_(new T.BoxGeometry(1.2,6,.1),S_,x,3,z+.55);P_(new T.BoxGeometry(1.2,6,.1),S_,x,3,z-.55);P_(new T.BoxGeometry(.08,6,1.1),S_,x,3,z);   // W14 columns
    P_(new T.BoxGeometry(2.2,.15,2.2),S_,x,.07,z)}
   for(const k of [0,1])for(const sd of [-1,1]){const L=21.2;P_(new T.BoxGeometry(k?1.2:L,.1,k?L:1.2),S_,k?sd*10:0,6,k?0:sd*10);P_(new T.BoxGeometry(k?1.2:L,.1,k?L:1.2),S_,k?sd*10:0,3.1,k?0:sd*10);
    P_(new T.BoxGeometry(k?.08:L,2.9,k?L:.08),S_,k?sd*10:0,4.55,k?0:sd*10)}                                                   // W36 girders
   for(const sd of [-1,1])P_(new T.BoxGeometry(.08,2.9,19),S_,sd*3.5,4.55,0);P_(new T.BoxGeometry(20,.12,21),S_,0,6.06,0);      // cross girders, the base plate
   for(const [x0,x1,z0,z1] of [[-8.6,-4.8,-4.6,4.4],[-4.0,3.0,-6.0,6.4],[3.8,8.8,-7.4,6.2]]){P_(new T.BoxGeometry(x1-x0+1,1.0,z1-z0+1),M.concrete,(x0+x1)/2,.5,(z0+z1)/2);   // the curb
    P_(new T.BoxGeometry(x1-x0,.06,z1-z0),M.panelGray||S_,(x0+x1)/2,1.03,(z0+z1)/2);for(let x=x0+.6;x<x1;x+=1.2)P_(new T.BoxGeometry(.06,.25,z1-z0-.2),S_,x,1.16,(z0+z1)/2);   // the plate, its stiffeners
    for(let k=0;k<Math.round((x1-x0)*(z1-z0)/9);k++){const x=x0+.8+((k*7)%Math.max(1,Math.floor(x1-x0-1.4))),z=z0+.8+((k*3)%Math.max(1,Math.floor(z1-z0-1.4)));
     P_(new T.CylinderGeometry(.32,.38,.5,12),GD,x,1.3,z);P_(new T.CylinderGeometry(.16,.16,4.8,10),GD,x,3.6,z)}}}             // collars, the TV lines up into the base
  // ===== the tower proper, from EL 0 (the interface with the building: the base steel's top, 13.5' over the roof -- Fig. B, EJB 700520-1)
  const E0=6.06,EL=v=>E0+v,MD=MAT.mastFace||mat('mastFace',0x8d958f),LAT=MAT.mastLat||mat('mastLat',0x4a4d50),RAD=MAT.radome||mat('radome',0xf1f0ea);
  const ring=(y,r,h,m,seg)=>C(r,r,y-h/2,y+h/2,m||WT,seg||28);
  const lad=(x0,z0,x1,z1,y0,y1,m)=>{const dx=-(z1-z0),dz=x1-x0,l=Math.hypot(dx,dz)||1,ox=dx/l*.6,oz=dz/l*.6;   // a ladder from (x0,z0) at y0 to (x1,z1) at y1, rails .6 each side of its line
   for(const s2 of [-1,1])bar([x0+ox*s2,y0,z0+oz*s2],[x1+ox*s2,y1,z1+oz*s2],.06,m||DK);for(let y=y0+.5;y<y1;y+=1){const t=(y-y0)/(y1-y0),x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;bar([x-ox,y,z-oz],[x+ox,y,z+oz],.035,m||DK)}};
  // --- G-G, EL 0-98.8: the enclosed tower.  Square, 8 legs (Fig. B G-G): the four corner legs big white tubes, flaring out with the base
  //     (to 19' square at EL 0 from 10' at the top); the faces between them set back, grey, carrying the ladders, the cable runs and the
  //     antennas: WOR-TV standby (EL 19.2, Fig. EJB-700427-2), the 4-sided bays at EL 51.3, the FM antenna (EL 54.85-72.35, EJB-700427-1),
  //     WNBC / WNEW emergency (EL 73.4-98.4, EJB 700423-1, with their framed outriggers)
  const hw=y=>y>=30?5+(98.8-y)/68.8*.6:5.6+4.0*Math.pow(1-y/30,2.2);                                      // the leg line's half width at EL y
  {const N=24,YS=[];for(let k=0;k<=N;k++)YS.push(98.8*Math.pow(k/N,1.35));
   for(let k=0;k<N;k++){const ya=YS[k],yb_=YS[k+1],a=hw(ya),b=hw(yb_);
    for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]])bar([sx*a,EL(ya),sz*a],[sx*b,EL(yb_),sz*b],1.5,WT);                    // corner legs (3' tubes)
    for(let f=0;f<4;f++){const ca=Math.cos(f*PI/2),sa=Math.sin(f*PI/2),R=(r,u)=>[ca*r-sa*u,sa*r+ca*u];                         // faces (set back), mid-side legs
     const p=[R(a-.9,-a+.9),R(a-.9,a-.9),R(b-.9,b-.9),R(b-.9,-b+.9)];
     Q(MD,[[p[0][0],yb+EL(ya),p[0][1]],[p[1][0],yb+EL(ya),p[1][1]],[p[2][0],yb+EL(yb_),p[2][1]],[p[3][0],yb+EL(yb_),p[3][1]]],[ca,0,sa]);
     const m0=R(a-.4,0),m1=R(b-.4,0);bar([m0[0],EL(ya),m0[1]],[m1[0],EL(yb_),m1[1]],.45,WT)}}
   // the legs' bolted splices (flanges) every 12', the faces' panel joints (vertical at the thirds, horizontal every 6')
   for(let y=6;y<98;y+=12)for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]]){const r=hw(y);P_(new T.CylinderGeometry(1.78,1.78,.35,18),WT,sx*r,EL(y),sz*r);
    for(let k=0;k<8;k++){const a=k*PI/4;P_(new T.BoxGeometry(.12,.5,.12),S_,sx*r+Math.cos(a)*1.72,EL(y),sz*r+Math.sin(a)*1.72)}}
   for(let f=0;f<4;f++){const ca=Math.cos(f*PI/2),sa=Math.sin(f*PI/2),R=(r,u)=>[ca*r-sa*u,sa*r+ca*u];
    for(const t of [-1/3,1/3])for(let k=0;k<N;k++){const ya=YS[k],y2=YS[k+1],p0=R(hw(ya)-.86,t*(hw(ya)-.9)),p1=R(hw(y2)-.86,t*(hw(y2)-.9));bar([p0[0],EL(ya),p0[1]],[p1[0],EL(y2),p1[1]],.04,LAT)}
    for(let y=3;y<98;y+=6){const r=hw(y)-.86,p0=R(r,-(hw(y)-.9)),p1=R(r,hw(y)-.9);bar([p0[0],EL(y),p0[1]],[p1[0],EL(y),p1[1]],.035,LAT)}}
   // the base's flare: a skirt from the legs down onto the base steel, its stiffener plates
   {const k=P_(lathe([[14.2,0],[13.2,.6],[11.6,1.6],[10.6,2.6],[10.0,3.4]],4),WT,0,E0,0,0,PI/4);k.scale.set(.72,1,.72);
    for(let f=0;f<8;f++){const a=f*PI/4,r=8.4;const q=P_(new T.BoxGeometry(.12,2.4,2.4),S_,Math.cos(a)*r,E0+1.2,Math.sin(a)*r);q.rotation.y=-a}}
   for(const y of [25,50,75,98.8])for(let f=0;f<4;f++){const r=hw(y)-.6;const k=P_(new T.BoxGeometry(2*r+1.6,.5,.5),WT,Math.cos(f*PI/2)*r,EL(y),Math.sin(f*PI/2)*r);k.rotation.y=-f*PI/2+PI/2}   // girts
   {const c0=2*hw(98.8)+2.5;P_(new T.BoxGeometry(c0,1.0,c0),WT,0,EL(99.3),0);P_(new T.BoxGeometry(c0+1.2,.18,c0+1.2),S_,0,EL(99.9),0);       // the cap (98.8-101.1)
    const k=P_(lathe([[c0/2*1.41,0],[7.6,.5],[6.3,1.0],[5.9,1.2]],4),WT,0,EL(99.9),0,0,PI/4);
    for(let i=0;i<4;i++){const a=i*PI/2,ca=Math.cos(a),sa=Math.sin(a),h=c0/2+.5;                                                // its railing
     bar([ca*h-sa*h,EL(103.4),sa*h+ca*h],[ca*h+sa*h,EL(103.4),sa*h-ca*h],.05,WT);bar([ca*h-sa*h,EL(101.9),sa*h+ca*h],[ca*h+sa*h,EL(101.9),sa*h-ca*h],.04,WT);
     for(let t=-1;t<=1.01;t+=.25)bar([ca*h-sa*h*t,EL(100),sa*h+ca*h*t],[ca*h-sa*h*t,EL(103.4),sa*h+ca*h*t],.05,WT)}}}
  // ladders up the north and south faces, the cable runs (waveguides) up the east and west; rest platforms
  for(const sd of [-1,1]){lad(.0,sd*(hw(2)-.4),.0,sd*(hw(97)-.4),EL(2),EL(97));for(let y=20;y<96;y+=19)P_(new T.BoxGeometry(2.6,.12,1.8),S_,0,EL(y),sd*(hw(y)+.2));
   for(const dz of [-1.6,-.9,.9,1.6])bar([sd*(hw(1)-.3),EL(1),dz],[sd*(hw(97)-.3),EL(97),dz],dz*dz>2?.22:.16,WT)}
  // a framed antenna bay on a face: an outrigger frame (dark) on standoffs, its batwing / bowtie element
  const bay=(f,y0,h,w,d,el)=>{const ca=Math.cos(f),sa=Math.sin(f),r=hw((y0+y0+h)/2-E0)+.2,P2=(u,o,y)=>[ca*(r+o)-sa*u,y,sa*(r+o)+ca*u];
   for(const yy of [y0,y0+h])for(const u of [-w/2,w/2])bar(P2(u,0,yy),P2(-u*.2,d,yy+(yy==y0?.0:0)),.04,DK);                    // the frame's diagonals in plan
   if(d>=3.4){const c=P2(0,d/2,y0-.1),k=P_(new T.BoxGeometry(w+.6,.1,d+.4),MAT.grate||S_,c[0],c[1],c[2]);k.rotation.y=-f+PI/2;     // the outrigger's grating deck, its rail
    for(const u of [-w/2-.3,w/2+.3])bar(P2(u,d+.2,y0),P2(u,d+.2,y0+3.4),.035,DK);bar(P2(-w/2-.3,d+.2,y0+3.4),P2(w/2+.3,d+.2,y0+3.4),.035,DK)}
   for(const u of [-w/2,w/2]){bar(P2(u,d,y0),P2(u,d,y0+h),.08,DK);bar(P2(u,0,y0),P2(u,d,y0),.06,DK);bar(P2(u,0,y0+h),P2(u,d,y0+h),.06,DK)}
   bar(P2(-w/2,d,y0),P2(w/2,d,y0),.06,DK);bar(P2(-w/2,d,y0+h),P2(w/2,d,y0+h),.06,DK);
   if(el=='bow'){const ym=y0+h/2;for(const s2 of [-1,1]){const pts=[[0,y0+.4],[s2*w*.42,y0+.4],[s2*w*.14,ym],[s2*w*.42,y0+h-.4],[0,y0+h-.4]];   // a batwing: two bowtie halves
     for(let k=0;k+1<pts.length;k++)bar(P2(pts[k][0],d*.55,pts[k][1]),P2(pts[k+1][0],d*.55,pts[k+1][1]),.05,WT);
     for(let k=1;k<6;k++){const yy=y0+.4+(h-.8)*k/6,ww=w*(.14+.28*Math.abs(yy-ym)/(h/2-.4));bar(P2(0,d*.55,yy),P2(s2*ww,d*.55,yy),.035,WT)}}bar(P2(0,d*.55,y0+.3),P2(0,d*.55,y0+h-.3),.07,WT)}
   else if(el=='ring'){const g2=new T.Group();const c=P2(0,d*.6,y0+h/2);g2.position.set(c[0],c[1],c[2]);g2.rotation.y=-f;g.add(g2);           // the FM ring dipole: a ring, four arms
     part(g2,new T.TorusGeometry(h*.26,.09,8,28),WT,0,0,0,0,PI/2);for(let k=0;k<4;k++){const a=k*PI/2+PI/4;part(g2,new T.CylinderGeometry(.06,.06,h*.75,6),WT,0,Math.sin(a)*h*.3,Math.cos(a)*h*.3,a)}
     for(let k=-3;k<=3;k++)bar(P2(k*w/7,d*.25,y0+.2),P2(k*w/7,d*.25,y0+h-.2),.03,DK)}};                                                   // its reflector screen
  // the small drum radomes on their bracket arms off the legs (photos): microwave links, at EL 34, 44 and 90
  for(const [y,f0,n_] of [[34,0,2],[44,PI/4*0+PI/2,2],[90,PI/4,4]])for(let i=0;i<n_;i++){const a=f0+i*PI*2/n_+PI/4,r=hw(y)*1.414+1.2,ca=Math.cos(a),sa=Math.sin(a);
   const dg=new T.Group();dg.position.set(ca*(r+2.4),EL(y),sa*(r+2.4));dg.rotation.y=-a+PI/2;g.add(dg);
   bar([ca*(r-.6),EL(y)-.9,sa*(r-.6)],[ca*(r+1.6),EL(y)-.9,sa*(r+1.6)],.1,S_);bar([ca*(r-.6),EL(y)+.9,sa*(r-.6)],[ca*(r+1.6),EL(y)+.9,sa*(r+1.6)],.1,S_);bar([ca*(r-.6),EL(y)-.9,sa*(r-.6)],[ca*(r+1.6),EL(y)+.9,sa*(r+1.6)],.06,S_);
   part(dg,new T.CylinderGeometry(1.3,1.3,1.1,24),RAD,0,0,0,PI/2);part(dg,new T.SphereGeometry(1.3,20,8,0,PI*2,0,PI/2),RAD,0,0,.55,PI/2).scale.set(1,.25,1);
   part(dg,new T.CylinderGeometry(1.36,1.36,.12,24),S_,0,0,-.5,PI/2);part(dg,new T.BoxGeometry(.7,.7,.6),S_,0,0,-.9)}
  for(let f=0;f<4;f++){const a=f*PI/2;for(const [y,bh] of [[EL(19.2)-5.3,5.25],[EL(19.2),5.25]])bay(a,y,bh,4.2,2.0,'bow');                 // WOR-TV standby, EL 19.2
   for(const y of [EL(51.3)-5.3,EL(51.3)])bay(a,y,5.25,4.2,2.0,'bow');                                                                   // EL 51.3
   for(const y of [EL(54.85),EL(63.6)])bay(a+PI/4*0,y,8.7,7.0,3.0,'ring');                                                                 // FM, EL 54.85-72.35
   for(const y of [EL(73.4),EL(85.9)])bay(a,y,12.4,6.0,3.4,'bow')}                                                                        // WNBC / WNEW emergency
  // --- F-F, EL 101.1-171.1: the Mark III radome (WNJU / WXTV, EJB): a white cylinder over its octagonal frame, joints every 10', a
  //     ladder up its north side with its cage hoops
  C(5.7,5.7,EL(101.1),EL(171.1),RAD,40);for(let y=111.1;y<171;y+=10)ring(EL(y),5.78,.18,WT,40);
  for(const y of [101.4,170.8])ring(EL(y),6.0,.6,WT,40);for(let k=0;k<16;k++){const a=k*PI/8;P_(new T.BoxGeometry(.12,69.4,.12),WT,Math.cos(a)*5.72,EL(136.1),Math.sin(a)*5.72)}   // its end flanges, the joints between its panels
  lad(0,-5.9,0,-5.9,EL(101.5),EL(170.5));for(let y=104;y<170;y+=4)P_(new T.TorusGeometry(1.2,.04,4,16,PI),DK,0,EL(y),-6.2,PI/2,0,0);
  // --- E-E, EL 171.1-240.1: the WNYC-TV batwing panel antenna: a triangular lattice (17.4' sides), X-braced in 8 bays, the tube on up
  //     through it; on each face four stacked panels (69' in all) with their batwings; ladders and the decks at both ends
  {const R3=17.4/Math.sqrt(3),V=[0,1,2].map(k=>[Math.cos(k*2*PI/3+PI/2)*R3,Math.sin(k*2*PI/3+PI/2)*R3]),Y0=EL(171.1),Y1=EL(240.1),nb=8,bh=(Y1-Y0)/nb;
   C(4.6,4.4,Y0,Y1,WT,28);
   for(const v of V)bar([v[0],Y0,v[1]],[v[0],Y1,v[1]],.45,LAT);
   for(let k=0;k<=nb;k++){const y=Y0+k*bh;for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3];bar([a[0],y,a[1]],[b[0],y,b[1]],.18,LAT);
     if(k<nb){bar([a[0],y,a[1]],[b[0],y+bh,b[1]],.1,LAT);bar([b[0],y,b[1]],[a[0],y+bh,a[1]],.1,LAT)}}}
   for(const y of [Y0,Y1]){const sh=new T.Shape(V.map(v=>new T.Vector2(v[0]*1.08,v[1]*1.08)));const k=new T.Mesh(xt(sh,.5,0),LAT);k.rotation.x=PI/2;k.position.y=y+.25;g.add(k);
    const D_=V.map(v=>[v[0]*1.45,v[1]*1.45]),sd_=new T.Shape(D_.map(v=>new T.Vector2(v[0],v[1])));sd_.holes.push(new T.Path(V.map(v=>new T.Vector2(v[0]*.9,v[1]*.9)).reverse()));
    const dk=new T.Mesh(xt(sd_,.12,0),MAT.grate||S_);dk.rotation.x=PI/2;dk.position.y=y+.56;g.add(dk);                                   // the decks (grating), their railings
    for(let i=0;i<3;i++){const a=D_[i],b=D_[(i+1)%3];for(const h_ of [1.8,3.5])bar([a[0],y+.6+h_,a[1]],[b[0],y+.6+h_,b[1]],.04,WT);
     for(let t=0;t<1;t+=1/6)bar([a[0]+(b[0]-a[0])*t,y+.6,a[1]+(b[1]-a[1])*t],[a[0]+(b[0]-a[0])*t,y+4.1,a[1]+(b[1]-a[1])*t],.045,WT);
     bar([a[0],y+.55,a[1]],[V[i][0],y-3,V[i][1]],.12,LAT)}}
   for(let i=0;i<3;i++){const a=V[i],b=V[(i+1)%3],mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,ang=Math.atan2(mz,mx),ry=-ang+PI/2,n=Math.hypot(mx,mz);
    for(let k=0;k<4;k++){const y=Y0+1.2+k*16.9,gg=new T.Group();gg.position.set(Math.cos(ang)*(n-.6),y+7.8,Math.sin(ang)*(n-.6));gg.rotation.y=ry;g.add(gg);
     part(gg,new T.BoxGeometry(7.4,15.2,.2),RAD,0,0,0);part(gg,new T.BoxGeometry(7.7,.25,.35),WT,0,7.55,0);part(gg,new T.BoxGeometry(7.7,.25,.35),WT,0,-7.55,0);
     for(const s2 of [-1,1])for(const yy of [-5,0,5])part(gg,new T.BoxGeometry(.12,.12,1.0),LAT,s2*3.2,yy,-.55);   /* the panel's frame, its bracket arms to the lattice */
     for(const s2 of [-1,1]){const sh=new T.Shape([[0,-6.4],[s2*2.8,-6.4],[s2*.9,0],[s2*2.8,6.4],[0,6.4]].map(q=>new T.Vector2(q[0],q[1])));
      const m=new T.Mesh(xt(sh,.08,0),WT);m.position.z=.25;gg.add(m);for(let j=-5;j<=5;j++)part(gg,new T.BoxGeometry(2.6*Math.min(1,.35+Math.abs(j)/6),.06,.08),DK,s2*1.4*Math.min(1,.35+Math.abs(j)/6),j*1.15,.36)}
     part(gg,new T.BoxGeometry(.18,13,.18),DK,0,0,.45)}}
   lad(V[0][0]*.92,V[0][1]*.92,V[0][0]*.92,V[0][1]*.92,Y0,Y1,DK)}
  // --- D-D, EL 241.1-268.1: WABC-TV's Zee panel antenna in its 8' radome (243.1-268.1) on the square stub
  P_(new T.BoxGeometry(6,1,6),LAT,0,EL(240.6),0);for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]])bar([sx*2.6,EL(241.1),sz*2.6],[sx*2.6,EL(243.1),sz*2.6],.2,LAT);
  P_(new T.BoxGeometry(6,.4,6),LAT,0,EL(243),0);C(4,4,EL(243.1),EL(268.1),RAD,32);ring(EL(255.6),4.05,.12,WT,32);for(const y of [243.4,267.8])ring(EL(y),4.25,.5,WT,32);
  for(let k=0;k<12;k++){const a=k*PI/6;P_(new T.BoxGeometry(.1,24.4,.1),WT,Math.cos(a)*4.02,EL(255.6),Math.sin(a)*4.02)}
  // --- C-C, EL 269.1-296.4: WOR / WNDT's butterfly panels in their 8' radome on the triangular legs
  P_(new T.CylinderGeometry(4.3,4.3,1,32),LAT,0,EL(268.6),0);C(4,4,EL(269.1),EL(296.4),RAD,32);for(const y of [276,283,290])ring(EL(y),4.05,.12,WT,32);for(const y of [269.4,296.1])ring(EL(y),4.25,.5,WT,32);
  for(let k=0;k<12;k++){const a=k*PI/6+PI/12;P_(new T.BoxGeometry(.1,26.8,.1),WT,Math.cos(a)*4.02,EL(282.75),Math.sin(a)*4.02)}
  // --- B-B, EL 297.4-320.4: square, white, its corner legs
  P_(new T.CylinderGeometry(4.3,4.3,1,32),LAT,0,EL(296.9),0);C(4.4,4.0,EL(297.4),EL(320.4),WT,4,PI/4);
  for(const [sx,sz] of [[1,1],[-1,1],[-1,-1],[1,-1]])bar([sx*3.05,EL(297.4),sz*3.05],[sx*2.78,EL(320.4),sz*2.78],.3,WT);
  for(let f=0;f<4;f++){const ca=Math.cos(f*PI/2),sa=Math.sin(f*PI/2),R2=(r,u,y)=>[ca*r-sa*u,y,sa*r+ca*u];for(let k=0;k<3;k++){const y0=297.6+k*7.6,y1=y0+7.6,r0=3.1-.012*k*7.6,r1=r0-.09;
    bar(R2(r0,-r0,EL(y0)),R2(r1,r1,EL(y1)),.06,WT);bar(R2(r0,r0,EL(y0)),R2(r1,-r1,EL(y1)),.06,WT);bar(R2(r1,-r1,EL(y1)),R2(r1,r1,EL(y1)),.08,WT)}}
  P_(new T.BoxGeometry(6.2,.6,6.2),LAT,0,EL(320.4),0);
  // --- EL 320.4-351.5: WNBC / WNEW's diplexed superturnstile: the pole (its sleeves), two bays of four batwings (22.7' from 2.7' up),
  //     the beacon on the top
  {const yb0=EL(320.4);C(.75,.75,yb0,yb0+.4,S_,16);C(.55,.48,yb0,yb0+28.8,WT,16);for(const [y,r] of [[11.5,.62],[17.5,.6],[24,.56]])C(r,r,yb0+y,yb0+y+1.1,S_,16);
   for(const by of [2.7,2.7+14.0])for(let k=0;k<4;k++){const a=k*PI/2,ca=Math.cos(a),sa=Math.sin(a),W2=(u,y)=>[ca*u,yb0+y,sa*u],h=8.7,ym=by+h/2;
    const pts=[[.6,by],[4.2,by],[1.4,ym],[4.2,by+h],[.6,by+h]];for(let j=0;j+1<pts.length;j++)bar(W2(pts[j][0],pts[j][1]),W2(pts[j+1][0],pts[j+1][1]),.1,DK);
    for(let j=1;j<8;j++){const y=by+h*j/8,u=1.4+2.8*Math.abs(y-ym)/(h/2);bar(W2(.55,y),W2(u,y),.06,DK)}
    for(const yy of [by,ym,by+h])bar(W2(.45,yy),W2(.75,yy),.16,S_)}                                                                // the feed clamps on the pole
   C(.35,.3,yb0+28.8,yb0+30.2,S_,12);C(.3,.02,yb0+31.4,yb0+33.0,WT,12)}                                                           // the beacon's seat, the white pointed finial
  // the waveguide / cable trays (photos): from the mast's base out across the roof on low stands, sweeping down off the platforms to
  // the plate panels and away to the roof's edge on four sides
  for(let k=0;k<4;k++){const a=k*PI/2+PI/8,ca=Math.cos(a),sa=Math.sin(a),pts=[[13,4.4],[20,1.2],[38,.9]];
   for(let j=0;j+1<pts.length;j++){const p0=pts[j],p1=pts[j+1],A_=[ca*p0[0],p0[1],sa*p0[0]],B_=[ca*p1[0],p1[1],sa*p1[0]];bar(A_,B_,.55,M.steel);bar([A_[0],A_[1]+.5,A_[2]],[B_[0],B_[1]+.5,B_[2]],.12,M.steel)}
   for(let r=22;r<=36;r+=7)bar([ca*r,-1.5,sa*r],[ca*r,.8,sa*r],.08,M.steel)}
  KIT.take(g);
  // the helipad mark (photos: "H" in a circle on the roof, south-east of the mast)
  {const hx=30,hz=30,y=roofY(hx,hz)+.03,tx=canvasTex(256,256,(c,W_,H_)=>{c.fillStyle='rgba(0,0,0,0)';c.clearRect(0,0,W_,H_);c.fillStyle='#f2f0ea';c.fillRect(8,8,W_-16,H_-16);
    c.strokeStyle='#2e2e2e';c.lineWidth=14;c.beginPath();c.arc(W_/2,H_/2,90,0,PI*2);c.stroke();c.fillStyle='#2e2e2e';c.font='bold 120px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText('H',W_/2,H_/2+6)});
   const m=new T.Mesh(new T.PlaneGeometry(14,14),new T.MeshBasicMaterial({map:tx,transparent:true,polygonOffset:true,polygonOffsetFactor:-2}));m.rotation.x=-PI/2;m.position.set(hx,y,hz);scn.add(m)}
  // obstruction lights: the beacon on the top (EL 351.5: a red ribbed lens in its cage), red lamps at the section joints
  {const b=new T.Mesh(new T.CylinderGeometry(.5,.5,1.2,16),BR);b.position.set(0,yb+EL(350.9),0);scn.add(b)}
  for(const [y,r,n_,o_] of [[99.9,hw(98.8)+1.4,4,PI/4],[171.4,17.4/Math.sqrt(3)*1.12,3,PI/2],[240.4,17.4/Math.sqrt(3)*1.12,3,PI/2],[296.9,4.5,4,PI/4],[320.6,3.3,4,PI/4]])for(let i=0;i<n_;i++){const a=i*2*PI/n_+o_,b=new T.Mesh(new T.SphereGeometry(.45,10,8),BR);b.position.set(Math.cos(a)*r,yb+EL(y),Math.sin(a)*r);scn.add(b)}}
 // ---- on the roof (photos): obstruction beacons on stands near the parapet, whip antennas on their base plates, floodlights
 {const pole=(x,z,h,r)=>{const y=roofY(x,z);W.box(x-.9,z-.9,x+.9,z+.9,y,y+.06,M.steel,{phys:false,sub:false});W.seg([x,y,z],[x,y+h,z],r,r,MAT.mastWhite);W.seg([x,y,z],[x,y+1.2,z],r*2,r*2,M.steel)};
  let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<40;i++){let x,z;do{x=(rn()*2-1)*88;z=(rn()*2-1)*88}while(Math.max(Math.abs(x),Math.abs(z))<26||dOf(x,z)>DC1-1.5||PITS.some(q=>x>q.x0-3&&x<q.x1+3&&z>q.z0-3&&z<q.z1+3)||(x>26&&x<36&&z<-RZ+12&&z>-RZ+4));
   pole(x,z,8+rn()*14,.09+rn()*.06)}
  for(const [x,z] of [[-76,-76],[76,-76],[76,76],[-76,76],[0,-82],[0,82],[-82,0],[82,0]]){const y=roofY(x,z),gg=grp(x,y,z);
   part(gg,new T.CylinderGeometry(.12,.12,2.4,8),M.steel,-.3,1.2,0);part(gg,new T.CylinderGeometry(.12,.12,2.4,8),M.steel,.3,1.2,0);part(gg,new T.BoxGeometry(1.6,.08,1.6),M.steel,0,2.4,0);
   part(gg,new T.CylinderGeometry(.6,.66,.4,16),M.steel,0,2.65,0);KIT.take(gg);
   const L=new T.Mesh(new T.CylinderGeometry(.55,.6,2.2,16),BR);L.position.set(x,y+3.95,z);scn.add(L);const cp=new T.Mesh(new T.CylinderGeometry(.3,.58,.5,16),M.steel);cp.position.set(x,y+5.3,z);scn.add(cp)}}
 ONLY1=0;
 return{roofY,YHI,YLO:RING,YT,YAP,PIN}})();
