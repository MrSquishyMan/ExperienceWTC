// ---------------------------------------------------------------------------------------------------------------
// 3 WTC, THE HOTEL (round 078, the user: "get 3wtc entirely up to snuff") AND THE NORTH BRIDGE ("we may not do the south bridge ... you can add north").
// OUTSIDE ONLY: its lobby is the next round's.
//
// SOURCES (plans/site/r078/hotel; readings in ANSWERS.md)
//   the tower    Vista Hotel A-6B (5th floor plan), A-11 / A-12 (elevations; "the base building dwgs are good for exterior"): a bar 63'-6" through (H2 - H5
//                17'-6 3/8" + 22'-6" + 17'-6 3/8", 3'-0" beyond each), its north wing square to the towers on lines 1 - 5 at 26'-0", then turned to run with
//                West Street (lines 5.5 ... 14; 17.5 degrees: the concourse plan's linework).  F.F. El 332 (2nd), 351, 370 (4th), 9'-6" storeys to the 21st at
//                531'-6", the 22nd 547'-6", BALCONY 558, ROOF 570'-6" + 4'-3 1/2".  Where it stands: its north end 13' south of 1 WTC's stair, its east face
//                4' west of 1 WTC's centre line (the user's plaza layout; the concourse plan's street wall 8'-8" beyond its west face)
//   its skin     the elevations' bands and the photographs (p42, p43, p77 - p80): light aluminium spandrel bands, ribbons of silvered glass between them in
//                lights a third of a 13' bay, the two tall storeys under the 4th floor, a band of louvers at the 22nd.  GENERALIZED: the bands' exact heights
//   the entrance on West Street: wtc-3741300 (Vista phase 2) S-104 CANOPY ELEVATIONS -- sloping ribs (W14) from El 349'-4 3/8" at the building down to a beam at
//                El 323'-8", 10'-11" out, on columns; the photograph p80 (white frames, lanterns over each rib).  On the plaza: its PLAZA ROOF FRAMING PLAN -- a
//                porch 21'-7" wide between splayed wings, 60' along the building at lines H-2 / 5 - 7, a round opening in its roof
//   the bridge   the user's plaza layout (its line and width: square to West Street, into 6 WTC's south-west notch) and the photographs (p50, p57, p58,
//                p96 - p100): a closed bridge in pale panels with a row of square windows, a ridge of skylight, round white columns.  GENERALIZED; the far
//                (World Financial Center) end is a plain wall -- nothing stands beyond West Street yet
// NOT BUILT, said to be: the hotel's name high on its north face and the 2001 banner on the bridge (the user: "dw about window signs and posters right now")
// ---------------------------------------------------------------------------------------------------------------
const HOTEL=(()=>{const M=MAT,Y1=BASE.Y1,Y2=BASE.Y2,E=el=>el-302,rad=PI/180,g=new T.Group();g.userData.storey='site';PLAZA.group.add(g);
 const WHT=mat('hotelWhite',0xffffff,TX.paint(128,8,(u,v,x)=>{const j=u<.012?-26:0,n=(TX.hash(x,0,71)-.5)*4;return[232+n+j,232+n+j,226+n+j]}),13),FR=mat('hotelFrame',0xeeeeea),LV=mat('hotelLouver',0x55585a),ROOF=mat('hotelRoof',0x4a4a48),SLAB=M.slab,
  GLS=M.glass,GLC=M.glassLobby||M.glass,EMP=M.emperador,BLK=M.handleBlack,BP=mat('bridgePanel',0xffffff,TX.paint(128,128,(u,v,x,y)=>{const j=u<.01||v<.01?-22:0,n=(TX.hash(x,y,81)-.5)*5;return[214+n+j,214+n+j,208+n+j]}),10),TERR=mat('bridgeFloor',0xb9b4a6),LAMP=mat('hotelLantern',0xfff6dd,null,4,{vertexColors:false}),DARK=mat('hotelBack',0x24231f),CURT=mat('hotelCurtain',0x4f555c),SEAM=mat('hotelSeam',0xffffff,TX.paint(64,8,(u,v,x)=>{const j=x%16==0?-40:0;return[150+j,154+j,156+j]}),6);
 const TH=17.5*rad,D=[Math.sin(TH),Math.cos(TH)],EP=[Math.cos(TH),-Math.sin(TH)],HW=31.75,A=[-35.75,128],PV=[-35.75,248];
// the tower's outline (A-6C, 6th - 19th floor plans): the north part on lines 1 - 5 (26'-0" bays) square to the towers, the bar turned 17.5 degrees along West Street
 // from line 5.5 to its south end, the elevators' bay standing out of its east face (lines 9 - 44).  FULL HEIGHT -- the 6th - 19th floors' rooms run through both
 // (the user, 11-23: "you made the north section into some strange box": 078's first pass had made it a one-storey wing)
 const xl=(p,u,q,v)=>{const den=u[0]*v[1]-u[1]*v[0],t=((q[0]-p[0])*v[1]-(q[1]-p[1])*v[0])/den;return[p[0]+u[0]*t,p[1]+u[1]*t]};   // two lines' meeting
 const EN=[PV[0]+D[0]*245,PV[1]+D[1]*245],TE=s=>[PV[0]+EP[0]*HW+D[0]*s,PV[1]+EP[1]*HW+D[1]*s],TW=s=>[PV[0]-EP[0]*HW+D[0]*s,PV[1]-EP[1]*HW+D[1]*s],off=(p,k)=>[p[0]+EP[0]*k,p[1]+EP[1]*k];
 const XE=xl([A[0]+HW,A[1]],[0,1],TE(0),D),XW=xl([A[0]-HW,A[1]],[0,1],TW(0),D);
 const OUT=[[A[0]-HW,A[1]],[A[0]+HW,A[1]],XE,TE(95),off(TE(95),12),off(TE(150),12),TE(150),TE(245),TW(245),XW];
 const FL=[E(332),E(351),E(370)];for(let k=1;k<=17;k++)FL.push(E(370)+9.5*k);const Y22=E(547.5),YB=E(558),YR=E(570.5),YT=YR+4.29;       // 2nd, 3rd, 4th ... 21st; the 22nd, the balcony, the roof
 const vq=PB.vq;let nm=0;
 function tower(){const n=OUT.length;
  for(let j=0;j<n;j++){const a=OUT[j],b=OUT[(j+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],nx=d[1],nz=-d[0],ry=Math.atan2(-d[1],d[0]),north=j==0;
   // a band of glass y0 .. y1 in lights, white frames; the spandrel over it to y2
   const bandg=(y0,y1,y2,mod)=>{vq(GLS,a,b,-.25,y0,y1);vq(WHT,a,b,0,y1,y2);const k=Math.max(1,Math.round(L/mod));for(let i=1;i<k;i++){const s=i*L/k,x=a[0]+d[0]*s,z=a[1]+d[1]*s;SB.obox(FR,x+nx*.02,z+nz*.02,.3,.5,ry,y0,y1,'tb');nm++}vq(FR,a,b,.12,y0-.18,y0);vq(FR,a,b,.12,y1,y1+.18)};
   // the two tall storeys (El 332 - 370): glass; on the north face louvers (A-11 NORTH ELEVATION: two louvered panels each storey, the exit door between, SEE DWG A-102)
   const louv=(y0,y1)=>{vq(LV,a,b,-.2,y0,y1);for(let y=y0+.4;y<y1;y+=.75)vq(FR,a,b,.05,y,y+.14);const k=Math.round(L/13);for(let i=0;i<=k;i++){const s=i*L/k;SB.obox(WHT,a[0]+d[0]*s+nx*.1,a[1]+d[1]*s+nz*.1,1.2,.5,ry,y0,y1,'tb')}};
   vq(WHT,a,b,0,FL[0],FL[0]+1.6);if(north){louv(FL[0]+1.6,FL[0]+15);vq(WHT,a,b,0,FL[0]+15,FL[1]+2.6);louv(FL[1]+2.6,FL[1]+15);vq(WHT,a,b,0,FL[1]+15,FL[2]+2.6)}else{bandg(FL[0]+1.6,FL[0]+15,FL[1]+2.6,13/3);bandg(FL[1]+2.6,FL[1]+15,FL[2]+2.6,13/3)}
   for(let f=2;f<FL.length;f++){const y=FL[f],top=f==FL.length-1?Y22+1.5:FL[f+1]+2.6;bandg(y+2.6,y+7.9,top,13/3)}                               // 4th - 21st
   vq(LV,a,b,-.2,Y22+1.5,Y22+8.5);for(let y=Y22+2;y<Y22+8.5;y+=.75)vq(FR,a,b,.05,y,y+.14);vq(WHT,a,b,0,Y22+8.5,YT);vq(FR,a,b,.1,YB+.2,YB+.5);vq(WHT,a,b,-1.2,YR,YT,true);   // the 22nd's louvers; the screen wall to the roof's edge
   SB.up(WHT,[[a[0],YT,a[1]],[b[0],YT,b[1]],[b[0]-nx*1.2,YT,b[1]-nz*1.2],[a[0]-nx*1.2,YT,a[1]-nz*1.2]]);SB.box(FR,a[0]-.6,a[1]-.6,a[0]+.6,a[1]+.6,FL[0],YT)}
  const In=PB.inset(OUT,.6);for(const y of FL.concat([Y22,YB]))SB.flat(SLAB,In,y,true);SB.flat(ROOF,In,YR,true);
  SB.prism(CURT,PB.inset(OUT,7),FL[0],YR,{top:false});                                                                                        // not built inside: the rooms' back walls 7' behind the glass -- nobody looks through the tower
  {const c=[(PV[0]+EN[0])/2,(PV[1]+EN[1])/2];SB.obox({s:LV,t:ROOF},c[0],c[1],36,120,TH,YR,YR+12,'b');SB.box({s:LV,t:ROOF},A[0]-18,A[1]+30,A[0]+18,A[1]+80,YR,YR+12,'b')}   // the mechanical penthouses (A-11's ROOF - UPPER)
  // nobody walks through it
  W.addPhys(A[0],(A[1]+XE[1])/2,HW,(XE[1]-A[1])/2,0,Y2,YT,'wall');W.addPhys((PV[0]+EN[0])/2,(PV[1]+EN[1])/2,HW,122.5,TH,Y2,YT,'wall');{const c=off(TE(122.5),6);W.addPhys(c[0],c[1],6,27.5,TH,Y2,YT,'wall')}}
 // a polygon with some of its corners rounded (radius r): each named corner becomes an arc of five points
 const rnd=(pl,ix,r)=>{const o=[];pl.forEach((p,i)=>{if(!ix.includes(i)){o.push(p);return}const a=pl[(i+pl.length-1)%pl.length],b=pl[(i+1)%pl.length],ua=[a[0]-p[0],a[1]-p[1]],ub=[b[0]-p[0],b[1]-p[1]],la=Math.hypot(...ua),lb=Math.hypot(...ub),
   s=[p[0]+ua[0]/la*r,p[1]+ua[1]/la*r],e=[p[0]+ub[0]/lb*r,p[1]+ub[1]/lb*r];for(let k=0;k<=4;k++){const t=k/4,m=1-t;o.push([m*m*s[0]+2*m*t*p[0]+t*t*e[0],m*m*s[1]+2*m*t*p[1]+t*t*e[1]])}});return o};
 // THE PLAZA EXTENSION (A-11's NORTH ELEVATION, A-12 PLAZA EXTENSION ELEVATIONS, A-4's 2nd floor plan; the photographs p13, p22, n10, n17): the low block east of the
 // bar, stepping up toward the tower -- solid: pale aluminium panels with rounded corners, louvers; glass only in the shop front at the plaza's level (the user: "the
 // plaza extension is covered in windows").  Its first tier to El 359, the second along the tower to El 378.  GENERALIZED: the tiers' widths, the corners' radius
 const S1=(450-TE(0)[1])/D[1],EXT=[TE(60),[90,TE(60)[1]+(90-TE(60)[0])*EP[1]/EP[0]],[90,450],TE(S1)],EX2=[TE(60),off(TE(60),34),off(TE(S1),34),TE(S1)];
 function block(pl,ix,y0,y1,shop,lv){const P_=rnd(pl,ix,10),n=P_.length;
  for(let j=0;j<n;j++){const a=P_[j],b=P_[(j+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;const d=[(b[0]-a[0])/L,(b[1]-a[1])/L],ry=Math.atan2(-d[1],d[0]),mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   if(Math.abs((mid[0]-PV[0])*EP[0]+(mid[1]-PV[1])*EP[1]-HW)<1)continue;                                                                       // (against the tower: no face)
   const sh=shop(mid);let y=y0;if(sh){vq(WHT,a,b,0,y0,y0+.8);vq(GLC,a,b,-.25,y0+.8,y0+12);vq(FR,a,b,0,y0+12,y0+13);const k=Math.max(1,Math.round(L/6.5));for(let i=0;i<=k;i++){const s=i*L/k;SB.obox(FR,a[0]+d[0]*s,a[1]+d[1]*s,.3,.5,ry,y0,y0+12,'tb')}y=y0+13}
   vq(WHT,a,b,0,y,y1+2.5);if(lv)vq(LV,a,b,.04,y1-7,y1-1.5);vq(FR,a,b,.08,y1+2,y1+2.5);vq(WHT,a,b,-.8,y1,y1+2.5,true)}
  SB.flat(ROOF,P_,y1,true);return P_}
 function extension(){const shop=m=>m[0]>80||Math.abs(m[1]-EXT[0][1]-(m[0]-EXT[0][0])*EP[1]/EP[0])<3;                     // the plaza's sides: the east face and the north
  const P1=block(EXT,[1,2],Y2,E(359),shop,false),P2=block(EX2,[1,2],E(359),E(378),()=>false,true);SB.flat(SLAB,P1,Y2+.03,true);
  SB.prism(DARK,PB.inset(SB.area(P1)<0?P1.slice().reverse():P1,9),Y2,Y2+12.5,{top:false});                                                  // (behind the shop front: not built inside)
  for(let k=0;k<P1.length;k++){const a=P1[k],b=P1[(k+1)%P1.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.05)continue;W.addPhys((a[0]+b[0])/2,(a[1]+b[1])/2,L/2,.5,Math.atan2(-(b[1]-a[1]),b[0]-a[0]),Y2,E(359),'wall')}
  return{P1,P2}}
 // the plaza entrance (phase 2, PLAZA ROOF FRAMING PLAN): a glazed porch at the turn, its plan the sheet's -- 60' along the building, wings splayed in to 42'-5" at
 // 25' out, the porch 21'-7" wide on to 34'; a round lantern over its middle.  GENERALIZED: its heights, the frames
 function porch(){const bi=[PV[0]+EP[0]*HW+D[0]*24,PV[1]+EP[1]*HW+D[1]*24],nb=EP,tb=D,   /* (on the tower's east face, lines 5 - 7: its middle 24' south of the tower's north end) */Q=(u,v)=>[bi[0]+tb[0]*u+nb[0]*v,bi[1]+tb[1]*u+nb[1]*v],y=Y2,h=15.5;
  const pl=[Q(-30,-2),Q(-21.2,25),Q(-10.8,25),Q(-10.8,34),Q(10.8,34),Q(10.8,25),Q(21.2,25),Q(30,-2)];
  for(let j=0;j+1<pl.length;j++){const a=pl[j],b=pl[j+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],ry=Math.atan2(-d[1],d[0]),k=Math.max(1,Math.round(L/5.4));
   vq(GLC,a,b,0,y+.5,y+h-1.2);vq(FR,a,b,.1,y,y+.5);vq(FR,a,b,.1,y+h-1.2,y+h);vq(FR,a,b,.1,y+8,y+8.3);for(let i=0;i<=k;i++){const s=i*L/k;SB.obox(FR,a[0]+d[0]*s,a[1]+d[1]*s,.35,.5,ry,y,y+h,'tb')}
   W.addPhys((a[0]+b[0])/2,(a[1]+b[1])/2,L/2,.3,ry,y,y+h,'glass')}
  SB.flat(FR,pl,y+h,true);SB.flat(FR,pl,y+h-.5,false);const c=Q(0,14);SB.geo(GLC,new T.CylinderGeometry(8.5,8.5,3,28,1,true),c[0],y+h+1.5,c[1]);SB.geo(FR,new T.CylinderGeometry(8.7,8.7,.4,28),c[0],y+h+3.2,c[1]);SB.geo(GLC,new T.ConeGeometry(8.6,2.6,28),c[0],y+h+4.7,c[1]);
  // its doors, drawn shut: a revolving door's drum between two pairs (the photographs) -- not opened this round
  {const m=Q(0,34.2),dn=nb;SB.geo(GLC,new T.CylinderGeometry(3.3,3.3,7.6,20,1,true),m[0]+dn[0]*.6,y+4.1,m[1]+dn[1]*.6);SB.geo(FR,new T.CylinderGeometry(3.5,3.5,.5,20),m[0]+dn[0]*.6,y+8.1,m[1]+dn[1]*.6);W.addPhys(m[0],m[1],3.4,3.4,0,y,y+8,'glass')}
  return{at:Q(0,34),plan:pl}}
 // THE WEST STREET ENTRANCE (phase 2, S-104 CANOPY ELEVATIONS; the photographs n11, n12, n14 -- the user: "the west street awning is pretty much a broad stroke idea"):
 //   the glass front at the street's level along the wall line, in 5' lights;
 //   the sloped glass leaning on the building in two runs, one each side of the entrance: steel ribs (W14, white) from El 349'-4 3/8" at the building down to the
 //   beam at El 323'-8", 10'-11" out, on round columns; between the ribs the glass in a grid of white bars (two lights across each bay, four up the slope);
 //   the entrance between them: a box clad in aluminium panels standing 4' out, two storeys, its doors under a band of green glass lettered with the hotel's name;
 //   the street canopy in front of the doors: flat, glazed, out over the walk, the name on its end panel, on two posts at the curb's side.
 //   GENERALIZED: the box's and canopy's sizes, the bars' spacing
 function awning(){const z0=PLAZA.HE[0],z1=PLAZA.HE[1],a=[PLAZA.xWs(z0),z0],b=[PLAZA.xWs(z1),z1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/L,(b[1]-a[1])/L],nw=[-d[1],d[0]],yt=E(349.36),ye=E(323.67),pr=10.92,ry=Math.atan2(-d[1],d[0]);
  const P_=(s,q)=>[a[0]+d[0]*s+nw[0]*q,a[1]+d[1]*s+nw[1]*q],fq=(m,s0,s1,q,y0,y1)=>{const p=P_(s0,q),r=P_(s1,q);SB.face(m,[[p[0],y0,p[1]],[r[0],y0,r[1]],[r[0],y1,r[1]],[p[0],y1,p[1]]])};
  const EW=40,sm=L/2,eA=sm-EW/2,eB=sm+EW/2;                                                                                                          // the entrance box's two ends along the front
  // the glass front, under the sloped glass and behind the entrance's doors
  fq(GLC,0,L,-.3,Y1+.4,Y2);fq(FR,0,L,-.1,Y1,Y1+.4);fq(FR,0,L,-.1,Y1+8.6,Y1+9);fq(FR,0,L,-.1,Y2-1,Y2);for(let s=0;s<=L+.1;s+=L/24){const p=P_(s,-.1);SB.obox(FR,p[0],p[1],.35,.5,ry,Y1,Y2,'tb')}
  SB.run(DARK,P_(0,-6),P_(L,-6),1,Y1-1,Y2,'b');SB.flat(TERR,[P_(0,-.3),P_(L,-.3),P_(L,-5.5),P_(0,-5.5)],Y1+.02,true);   /* (behind the glass: the lobby is not built -- a dark back wall, a strip of floor) */
  {const c=P_(L/2,-.4);W.addPhys(c[0],c[1],L/2,.5,ry,Y1-1,Y2,'wall')}
  fq(FR,0,L,-.3,Y2,yt+.5);                                                                                                                        // over it to the ribs' heads: a white spandrel (the 2nd floor stands 8'-8" back)
  // the sloped glass, each run its own ribs
  const run_=(s0,s1)=>{const nb=Math.max(2,Math.round((s1-s0)/9.5)),R=[];for(let i=0;i<=nb;i++)R.push(s0+(s1-s0)*i/nb);
   for(const s of R){const w=P_(s,0),e=P_(s,pr);
    const dx=e[0]-w[0],dz=e[1]-w[1],dy=ye-yt,up=[-dx*dy,dx*dx+dz*dz,-dz*dy].map(v=>v/Math.hypot(dx*dy,dx*dx+dz*dz,dz*dy)*.45),sd=[d[0]*.17,0,d[1]*.17];   // the rib: 4" x 11" along the slope
    const c8=[];for(const u of [-1,1])for(const v of [-1,1])for(const [p,yy] of [[w,yt],[e,ye]])c8.push([p[0]+sd[0]*u+up[0]*v,yy+up[1]*v,p[1]+sd[2]*u+up[2]*v]);
    const q4=(i0,i1,i2,i3)=>{SB.face(FR,[c8[i0],c8[i1],c8[i2],c8[i3]]);SB.face(FR,[c8[i3],c8[i2],c8[i1],c8[i0]])};q4(0,1,3,2);q4(4,5,7,6);q4(0,1,5,4);q4(2,3,7,6);
    SB.geo(FR,new T.CylinderGeometry(.55,.55,ye-1-Y1,14),e[0],(Y1+ye-1)/2,e[1]);W.addPhys(e[0],e[1],.55,.55,0,Y1,ye,'column');SB.geo(LAMP,new T.SphereGeometry(.55,10,8),e[0],ye+1.9,e[1]);SB.geo(FR,new T.CylinderGeometry(.08,.08,1,6),e[0],ye+1.2,e[1])}
   for(let i=0;i<nb;i++){const sa=R[i],sb=R[i+1],w=P_(sa,0),w2=P_(sb,0),e=P_(sa,pr),e2=P_(sb,pr);SB.up(GLC,[[w[0],yt,w[1]],[w2[0],yt,w2[1]],[e2[0],ye,e2[1]],[e[0],ye,e[1]]]);SB.down(GLC,[[w[0],yt-.02,w[1]],[w2[0],yt-.02,w2[1]],[e2[0],ye-.02,e2[1]],[e[0],ye-.02,e[1]]]);
    const sm_=(sa+sb)/2,m0=P_(sm_,0),m1=P_(sm_,pr);SB.face(FR,[[m0[0],yt+.08,m0[1]],[m1[0],ye+.08,m1[1]],[m1[0]+d[0]*.12,ye+.08,m1[1]+d[1]*.12],[m0[0]+d[0]*.12,yt+.08,m0[1]+d[1]*.12]].reverse());   // the bar up the middle of the bay
    for(let k=1;k<4;k++){const t=k/4,q=pr*t,y=yt+(ye-yt)*t,p=P_(sa,q),r=P_(sb,q);SB.face(FR,[[p[0],y+.08,p[1]],[r[0],y+.08,r[1]],[r[0]+nw[0]*.1,y-.04,r[1]+nw[1]*.1],[p[0]+nw[0]*.1,y-.04,p[1]+nw[1]*.1]])}}   // the bars across
   const ea=P_(s0,pr),eb=P_(s1,pr);SB.run(FR,ea,eb,.9,ye-1,ye+1);SB.run(FR,P_(s0,.2),P_(s1,.2),.6,yt-.5,yt+.5);
   for(const [sx,q_] of [[s0,ea],[s1,eb]]){const p=P_(sx,0);SB.face(GLC,[[p[0],ye,p[1]],[q_[0],ye,q_[1]],[p[0],yt,p[1]]]);SB.face(GLC,[[q_[0],ye,q_[1]],[p[0],ye,p[1]],[p[0],yt,p[1]]])}   // the glazed ends
   return nb+1};
  const nr=run_(0,eA-1)+run_(eB+1,L);
  // the entrance box
  {const AL=MAT.alum||FR,q0=0,q1=4.5,yb=Y2+14,G=mat('hotelSignGlass',0x5f8d80),pa=P_(eA,q1),pb=P_(eB,q1);
   for(const [s0,s1] of [[eA,eA],[eB,eB]]){const p=P_(s0,q0),r=P_(s0,q1);SB.run(AL,p,r,.6,Y1,yb)}
   fq(AL,eA,eB,q1,Y1+11,yb);SB.flat(AL,[P_(eA,q0),P_(eB,q0),P_(eB,q1),P_(eA,q1)],yb,true);SB.flat(AL,[P_(eA,q0),P_(eB,q0),P_(eB,q1),P_(eA,q1)],Y1+11,false);
   for(let k=1;k<5;k++)fq(FR,eA+k*EW/5-.05,eA+k*EW/5+.05,q1+.03,Y1+11,yb);                                                                           // the panels' joints
   fq(GLC,eA+.6,eB-.6,q1-.2,Y1,Y1+11);for(let k=1;k<6;k++){const p=P_(eA+k*EW/6,q1-.1);SB.obox(FR,p[0],p[1],.3,.4,ry,Y1,Y1+11,'tb')}fq(FR,eA,eB,q1-.05,Y1+8.5,Y1+8.9);   // the doors under it
   const tx=texMat('hotelSignBand',canvasTex(1024,256,(c,w,h)=>{c.fillStyle='#5f8d80';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.08)';c.fillRect(0,0,w,h*.45);c.fillStyle='#24312d';c.textAlign='center';c.textBaseline='middle';
    c.font='italic bold 92px Georgia,serif';c.fillText('Marriott',w/2,h*.42);c.font='bold 40px Georgia,serif';c.fillText('WORLD TRADE CENTER',w/2,h*.78)}));
   {const p=P_(eA+4,q1+.06),r=P_(eB-4,q1+.06);SB.face(tx,[[p[0],Y1+13,p[1]],[r[0],Y1+13,r[1]],[r[0],yb-1.5,r[1]],[p[0],yb-1.5,p[1]]],[[0,0],[4,0],[4,4],[0,4]])}
   {const c=P_(sm,q1/2);W.addPhys(c[0],c[1],EW/2,q1/2,ry,Y1,yb,'wall')}
   // the street canopy before the doors: out 20' from the box, its glass roof on a white frame, the name on its end; two posts at its outer corners
   const cw=28,c0=sm-cw/2,c1=sm+cw/2,yc=ye-.2,qo=q1+20;SB.flat(GLC,[P_(c0,q1),P_(c1,q1),P_(c1,qo),P_(c0,qo)],yc,true);for(const [s0,s1,qa,qb] of [[c0,c1,qo-.4,qo],[c0,c0+.4,q1,qo],[c1-.4,c1,q1,qo]])SB.flat(FR,[P_(s0,qa),P_(s1,qa),P_(s1,qb),P_(s0,qb)],yc-.9,false),fq(FR,s0,s1,qb,yc-.9,yc+.3);
   for(const sx of [c0+.4,c1-.4]){const p=P_(sx,qo-.4);SB.geo(FR,new T.CylinderGeometry(.25,.25,yc-Y1,10),p[0],(yc+Y1)/2,p[1]);W.addPhys(p[0],p[1],.3,.3,0,Y1,yc,'column')}
   const tc=texMat('hotelCanopyName',canvasTex(512,96,(c,w,h)=>{c.fillStyle='#f4f3ef';c.fillRect(0,0,w,h);c.fillStyle='#b0242b';c.textAlign='center';c.textBaseline='middle';c.font='italic bold 44px Georgia,serif';c.fillText('Marriott',w/2,h*.38);c.fillStyle='#24312d';c.font='bold 20px Georgia,serif';c.fillText('WORLD TRADE CENTER',w/2,h*.78)}));
   {const p=P_(sm-7,qo+.05),r=P_(sm+7,qo+.05);SB.face(tc,[[p[0],yc+.3,p[1]],[r[0],yc+.3,r[1]],[r[0],yc+3,r[1]],[p[0],yc+3,p[1]]],[[0,0],[4,0],[4,4],[0,4]]);SB.face(FR,[[r[0],yc+.3,r[1]],[p[0],yc+.3,p[1]],[p[0],yc+3,p[1]],[r[0],yc+3,r[1]]])}}
  // the planter along the wall's top each side of the entrance (the photographs: shrubs over the marble), where the tower stands behind it
  for(const [za,zb] of [[256,z0-2],[z1+2,470]]){const p=[PLAZA.xWs(za)+2.6,za],q_=[PLAZA.xWs(zb)+2.6,zb];SB.run(PLAZA.M.GRN[0],p,q_,3.4,Y2,Y2+2.4,'b');W.addPhys((p[0]+q_[0])/2,(p[1]+q_[1])/2,Math.hypot(q_[0]-p[0],q_[1]-p[1])/2,1.7,ry,Y2,Y2+3.6,'planter')}
  return{a,b,ribs:nr,box:[eA,eB]}}
 // THE NORTH BRIDGE (the user's layout for its line; his model's count -- "how many window bays there are and how many on each side of the pillar -- only one full
 // window is inside the bounds of the plaza wall"; the photographs n07, n08, p96 - p100): closed, its sides pale panels with twenty square windows a side, each four
 // lights; ONE pier in West Street's median, six windows from the wall; its plaza end open onto the plaza by 6 WTC, one window's length inside the wall.
 // GENERALIZED: the far (World Financial Center) end is a plain wall -- nothing stands beyond West Street yet
 const BR={e:[-211.3,-162.7],b:[-.9553,.2957],L:267,w:16,y0:Y2,y1:Y2+14.5,ys:Y2-3.5,sW:15,nw:20};
 function bridge(){const {e,b,L,w,y0,y1,ys,sW,nw:NW_}=BR,p=[-b[1],b[0]],at=(s,t)=>[e[0]+b[0]*s+p[0]*t,e[1]+b[1]*s+p[1]*t],ry=Math.atan2(-b[1],b[0]),P0=L/NW_,wy0=y0+3.6,wy1=y0+10.4,WW=9.2;
  const seg=(m,s0,s1,t,ya,yb,inw)=>{const A_=at(s0,t),B_=at(s1,t);SB.face(m,inw?[[A_[0],ya,A_[1]],[B_[0],ya,B_[1]],[B_[0],yb,B_[1]],[A_[0],yb,A_[1]]]:[[B_[0],ya,B_[1]],[A_[0],ya,A_[1]],[A_[0],yb,A_[1]],[B_[0],yb,B_[1]]])};
  for(const sd of [-1,1]){const T_=sd*w,o=sd>0;                                                                                                   // (o: which way the face looks)
   let s=0;for(let i=0;i<NW_;i++){const c=(i+.5)*P0,a0=c-WW/2,a1=c+WW/2;seg(BP,s,a0,T_,y0,y1+1.5,o);seg(BP,a0,a1,T_,y0,wy0,o);seg(BP,a0,a1,T_,wy1,y1+1.5,o);s=a1;
    seg(BP,a0,a1,T_-sd*.35,wy0-.35,wy0,o);
    seg(GLS,a0,a1,T_-sd*.35,wy0,wy1,o);for(const [s0,s1,ya,yb] of [[a0,a1,wy0,wy0+.3],[a0,a1,wy1-.3,wy1],[a0,a1,(wy0+wy1)/2-.1,(wy0+wy1)/2+.1],[c-.1,c+.1,wy0,wy1],[a0,a0+.3,wy0,wy1],[a1-.3,a1,wy0,wy1]])seg(FR,s0,s1,T_-sd*.3,ya,yb,o)}   /* (the lights' frames and cross) */
   seg(BP,s,L,T_,y0,y1+1.5,o);seg(BP,sW,L,T_,ys,y0,o);seg(BP,0,L,T_-sd*.4,y0,y1,!o);                                                    // the last panel; the depth under the floor over the street; the inside face
   {const c=at(L/2,T_-sd*.2);W.addPhys(c[0],c[1],L/2,.4,ry,ys,y1,'wall')}}
  {const a_=at(L,-w),c_=at(L,w);SB.face(BP,[[a_[0],ys,a_[1]],[c_[0],ys,c_[1]],[c_[0],y1+1.5,c_[1]],[a_[0],y1+1.5,a_[1]]]);SB.face(BP,[[c_[0],ys,c_[1]],[a_[0],ys,a_[1]],[a_[0],y1+1.5,a_[1]],[c_[0],y1+1.5,c_[1]]]);const m=at(L-.5,0);W.addPhys(m[0],m[1],.5,w,ry,ys,y1,'wall')}
  const fl=[at(0,-w),at(L,-w),at(L,w),at(0,w)];SB.flat(TERR,fl,y0+.02,true);SB.flat(PB.CEIL,fl,y1,false);SB.flat(BP,[at(sW,-w),at(L,-w),at(L,w),at(sW,w)],ys,false);{const m=at(L/2,0);W.addPhys(m[0],m[1],L/2,w,ry,ys,y0,'floor')}
  // the roof: flat, a low parapet; the dark band of the structure under the floor (n07)
  SB.flat(BP,[at(0,-w-.4),at(L,-w-.4),at(L,w+.4),at(0,w+.4)],y1+1.5,true);for(const sd of [-1,1])seg(FR,0,L,sd*(w+.4),y1+1.5,y1+2.1,sd>0);
  for(const sd of [-1,1])seg(MAT.handleBlack,sW,L,sd*(w+.05),ys,ys+1.6,sd>0);
  // the portal at the plaza's end: open, its head over it
  {const a_=at(0,w),c_=at(0,-w);SB.face(BP,[[a_[0],y0+10.4,a_[1]],[c_[0],y0+10.4,c_[1]],[c_[0],y1+1.5,c_[1]],[a_[0],y1+1.5,a_[1]]].reverse())}for(const sd of [-1,1]){const r0=at(0,sd*w),r1=at(0,sd*(w-4));SB.run(BP,r0,r1,.6,y0,y0+10.4,'b');const m=at(0,sd*(w-2));W.addPhys(m[0],m[1],.4,2,ry,y0,y1,'wall')}
  // the one pier in the median (six windows out from the wall): a dark blade on a cap beam
  {const sp=sW+6*P0+P0/2,c=at(sp,0),PI_=MAT.handleBlack;SB.obox(PI_,c[0],c[1],4,22,ry,Y1,ys,'t');SB.obox(PI_,c[0],c[1],6,2*w+2,ry,ys-2,ys,'');W.addPhys(c[0],c[1],2,11,ry,Y1,ys,'column');BR.pier=c}
  return{from:e,to:at(L,0),windows:NW_*2}}
 let built=null;
 function build(){if(built)return built;const t0=performance.now();tower();const ex=extension();const po=porch(),aw=awning(),br=bridge(),ms=SB.flush(g,'hotel');return built={meshes:ms.length,tris:ms.tris,mullions:nm,ext:ex,porch:po,awning:aw,bridge:br,top:YT,ms:Math.round(performance.now()-t0)}}
 return{build,OUT,EXT,FL,BR,YT,stats:()=>built}})();
