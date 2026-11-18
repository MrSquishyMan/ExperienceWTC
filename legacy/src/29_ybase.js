// ---------------------------------------------------------------------------------------------------------------
// THE BASE, floors 1-9, OUTSIDE (phase 1 of the base -- the user, 2026-11-14: "cladding / exterior for the 1st thru 9th floors").
// Read off A-AB-305 / 306 (base elevations), 307 (column cover contours: the tree), 308 (elevations + sections at base), 309,
// 311 (corners), 313 (the 7th floor mechanical level); dimensions and what each sheet says: docs/base_1-9_notes.md.
//   levels      1st (concourse) El 310, 2nd (plaza) 332, 7th (lower mech) 390, 9th 414.  Model y = El - 302
//   REF         the sheets' COL. REFERENCE LINE = the typical cover's face less 10"
//   the trees   three columns at 3'-4" sweep into one 3'-2" trunk, trees at 10'-0" (centres on columns 0, +-3 ... +-27); wings 1'-7" beyond
//               REF, the two side projections +6" at the 7th floor coping growing to +9" at the head (El 383'-3") and below, the centre
//               projection 2'-1", the merged inner wings easing out to 2'-0 1/2" between El 375 and 370; projection faces polished
//               stainless.  The limb curves are traced from A-AB-307's elevation (TPX, px at 92.1 / ft)
//   the bays    between trunks, in polished stainless frames: the lower lite (17'-0"), the curved aluminium spandrel (2'-6" min, its
//               edges arcs of 11'-11", its face bowed 12'-10" in plan), the middle lite (13'-6") to the muntin at El 365, the top lite
//               (18'-3") up into the arch; the soffit and the 7th floor's aluminium spandrel (383'-3" -> the coping at 391'-4")
//   7th floor   the MER band (as 41 / 75: louvers(fi,7)) open 17'-0" over the coping; each column's cover 2'-0 1/2" with its 6"
//               projection, leaning back from 1'-7" at the coping to the typical 10" under the 9th floor's spandrel, narrowing to the
//               typical cover over it; the projection ends 4'-4" over the 9th floor
//   west        the concourse level is above grade: the trunks run on down to El 310, glass 16'-9" and a 5'-3" insulated panel
//   NOT YET     (phase 1b / 2) the doors (9'-0" revolving / swinging), the corner lites and the 7th floor corner vestibule, the carport,
//               the plaza's paving pattern; inside: the core is a plain block and the balcony's opening is approximate -- phase 2
// ---------------------------------------------------------------------------------------------------------------
const BASE=(()=>{const M=MAT,E=el=>el-302,O={phys:false,sub:false};
 const REF=CLAD-10/12,DW=REF+19/12,DC=REF+25/12,DG=REF-.5,DSP=REF+4/12,DST=REF+9.5/12;      // wing face, centre projection, glass, spandrel (between trees / at a tree)
 const Y1=E(310),Y2=E(332),YA0=E(349),YA1=E(351.5),YM=E(365),YH=E(383.25),YCP=E(391+4/12),YSF=E(408+4/12),YSP=E(408.75),YST=E(415+8/12),YPJ=E(418+4/12),YWG=E(326.75);
 const SS=M.steel,AL=M.alum,MS=M.mirrorSS,DM=M.steel;   /* DM: the doors' stainless (as the elevator doors') */   // (polished stainless: the material of the tower's other track projections)
 const STONE=M.plazaStone||mat('plazaStone',0xffffff,TX.plaster(256,[178,170,160],12),6),WALK=M.sidewalk||mat('sidewalk',0xffffff,TX.plaster(256,[150,150,148],14),6),
  GRAN=M.graniteSard||mat('graniteSard',0xffffff,TX.plaster(256,[168,168,166],26),3),          // (Sardinian gray granite -- the user)
  MB=M.marbleCar||mat('marbleCar',0xffffff,TX.marble(256,[236,235,231],[188,191,197],{vein:.42,seed:29}),11),   // Carrara white marble (the user): white, soft gray veins
  SPN=M.spandrel,RBK=M.railBlack||mat('railBlack',0x1a1a1c);
 // the lobby's glass (the user, 2026-11-15: "more clear with that greenish hue"): the tower glass's shader, clearer, a green body tint
 const GLS=M.glassLobby||(M.glassLobby=Object.assign(new T.ShaderMaterial({uniforms:Object.assign({},M.glass.uniforms,{tint:{value:new T.Color(0x8fc4a8)},uT:{value:.84}}),transparent:true,depthWrite:false,
  vertexShader:M.glass.vertexShader,fragmentShader:M.glass.fragmentShader.replace('*.12)','*.62)')}),{userData:{u:4,key:'glassLobby',base:new T.Color(0x8fc4a8)}}));
 // ---- a small mesh builder in a face's frame: points [u along the face, y, d beyond the WH line]; quads face 'hint'
 const mk=()=>({P:[],N:[]}),
  quad=(B,p,h)=>{let A=p.map(q=>[q[0],q[1],-q[2]]);const H=[h[0],h[1],-h[2]],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
   let n=cr(sb(A[1],A[0]),sb(A[2],A[0]));if(Math.hypot(...n)<1e-9)n=cr(sb(A[2],A[0]),sb(A[3],A[0]));const l=Math.hypot(...n);if(l<1e-9)return;n=n.map(v=>v/l);
   if(n[0]*H[0]+n[1]*H[1]+n[2]*H[2]<0){A=[A[0],A[3],A[2],A[1]];n=n.map(v=>-v)}
   for(const i of [0,1,2,0,2,3]){B.P.push(...A[i]);B.N.push(...n)}},
  geo=(B,u)=>{const g=new T.BufferGeometry(),n=B.P.length/3,U=new Float32Array(n*2);g.setAttribute('position',new T.BufferAttribute(new Float32Array(B.P),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(B.N),3));
   // (u: a textured material's scale -- the faces mapped flat in feet as the world builder's are: floors by x / z, walls along their run and up)
   if(u)for(let i=0;i<n;i++){const x=B.P[3*i],y=B.P[3*i+1],z=B.P[3*i+2],nx=B.N[3*i],ny=B.N[3*i+1],nz=B.N[3*i+2],l=Math.hypot(nx,nz);
    if(Math.abs(ny)>.7||l<1e-6){U[2*i]=x/u;U[2*i+1]=z/u}else{U[2*i]=(x*nz-z*nx)/l/u;U[2*i+1]=y/u}}
   g.setAttribute('uv',new T.BufferAttribute(U,2));return g},
  OUT=[0,0,1];
 // ---- the tree's limb lines (A-AB-307, elevation of typical tree): px rows [y, outer edge, projection's outer edge, projection's
 //      inner edge, limb's inner edge (to the V's tip)]; normalised to the sheet's dimensions top (sect. A) and bottom (sect. H)
 const TPX=[[940,281,352,400,470],[980,284,352,402,472],[1020,286,354,404,474],[1060,290,358,406,478],[1100,292,362,412,484],[1140,300,368,417,490],[1180,306,374,424,498],[1220,314,382,433,508],
  [1260,324,390,442,519],[1300,334,400,452,532],[1340,342,410,462,546],[1380,354,420,472,559],[1420,364,430,483,574],[1458,375,441,493,589],[1500,388,452,506],[1540,398,462,516],[1580,410,472,528],
  [1620,420,484,538],[1660,432,494,550],[1700,442,504,560],[1740,454,515,572],[1780,464,526,582],[1820,474,534,592],[1860,484,544,600],[1900,492,552,610],[1940,500,560,616],[1980,508,566,624],
  [2020,514,572,630],[2060,522,578,634],[2100,525,582,638],[2140,528,584,642],[2180,532,586,644],[2260,534,588,646]];
 const PXF=92.1,PYH=1117,TT=[281,352,400,470],TB=[534,588,646,589],XT=[4+4.25/12,3+7/12,3+1/12,2+3.75/12],XB=[19/12,1,7.25/24+.0625,1.02],MEH=1.02,TIP=(1458-PYH)/PXF;
 const TAB=TPX.map(r=>({d:(r[0]-PYH)/PXF,v:[1,2,3,4].map(c=>r[c]==null?null:XT[c-1]+(r[c]-TT[c-1])/(TB[c-1]-TT[c-1])*(XB[c-1]-XT[c-1]))}));
 // the lines at d ft below the head (El 383'-3"; negative: above it)
 const lines=d=>{let v;if(d<=TAB[0].d)v=XT.slice();else if(d>=TAB[TAB.length-1].d)v=[XB[0],XB[1],XB[2],null];
   else{let k=0;while(TAB[k+1].d<d)k++;const a=TAB[k],b=TAB[k+1],t=(d-a.d)/(b.d-a.d);v=[0,1,2,3].map(c=>a.v[c]==null||b.v[c]==null?null:a.v[c]+(b.v[c]-a.v[c])*t)}
   if(d>=TIP-1e-6)v[3]=null;else if(v[3]==null||v[3]<MEH)v[3]=MEH;
   const cg=d<3.3?.25:d>10.3?7.25/24:.25+(7.25/24-.25)*(d-3.3)/7,ps=d<=-8.083?.5:d>=0?.75:.5+.25*(d+8.083)/8.083,di=d<=8.25?DW:d>=13.25?REF+24.5/12:DW+(REF+24.5/12-DW)*(d-8.25)/5;
   return{d,y:YH-d,o:v[0],l2:v[1],l3:v[2],l4:v[3],cg,ps,di}};
 const rowsTo=dB=>[...new Set([-8.083,0,TIP,8.25,13.25,dB].concat(TAB.map(r=>r.d)).filter(d=>d<=dB+1e-6).map(d=>+d.toFixed(4)))].sort((a,b)=>a-b).map(lines);
 // ---- one tree, from the 7th floor's coping down to yBot
 function tree(yBot){const R=rowsTo(YH-yBot),al=mk(),ss=mk(),sp=mk();
  for(let k=0;k+1<R.length;k++){const a=R[k],b=R[k+1],up=(a.d+b.d)/2<TIP,ia=up?DW:a.di,ib=up?DW:b.di;
   for(const s of [-1,1]){const S=(va,vb,da,db,wa,wb)=>[[s*va,a.y,da],[s*(wa),a.y,da],[s*(wb),b.y,db],[s*vb,b.y,db]],   // a strip between two lines at a depth
     V=(va,vb,d0a,d1a,d0b,d1b)=>[[s*va,a.y,d0a],[s*va,a.y,d1a],[s*vb,b.y,d1b],[s*vb,b.y,d0b]];                              // a return along one line between two depths
    quad(al,S(a.o,b.o,DW,DW,a.l2,b.l2),OUT);quad(al,V(a.o,b.o,DG-.12,DW,DG-.12,DW),[s,0,0]);                               // the outer wing, the trunk's side
    quad(ss,S(a.l2,b.l2,DW+a.ps,DW+b.ps,a.l3,b.l3),OUT);quad(al,V(a.l2,b.l2,DW,DW+a.ps,DW,DW+b.ps),[s,0,0]);quad(al,V(a.l3,b.l3,ia,DW+a.ps,ib,DW+b.ps),[-s,0,0]);   // the side projection (stainless face)
    if(up){const a4=a.l4==null?MEH:a.l4,b4=b.l4==null?MEH:b.l4;
     quad(al,S(a.l3,b.l3,DW,DW,a4,b4),OUT);quad(al,V(a4,b4,DST,DW,DST,DW),[-s,0,0]);                                      // the limb's inner wing, its side on the V
     quad(sp,S(a4,b4,DST,DST,MEH,MEH),OUT);quad(al,V(MEH,MEH,DST,DW,DST,DW),[s,0,0]);quad(al,S(MEH,MEH,DW,DW,a.cg,b.cg),OUT)}   // the spandrel panel in the V, the middle cover's side and wing
    else quad(al,S(a.l3,b.l3,a.di,b.di,a.cg,b.cg),OUT);                                                                   // below the V: the merged wings
    quad(al,V(a.cg,b.cg,ia,DC,ib,DC),[s,0,0])}
   quad(ss,[[-a.cg,a.y,DC],[a.cg,a.y,DC],[b.cg,b.y,DC],[-b.cg,b.y,DC]],OUT)}                                               // the centre projection (stainless face)
  {const a=R[0];for(const s of [-1,1])quad(al,[[s*a.l4,a.y,.5],[s*MEH,a.y,.5],[s*MEH,a.y,DST],[s*a.l4,a.y,DST]],[0,1,0])}   // the coping over each V's panel
  return{al:geo(al),ss:geo(ss),sp:geo(sp)}}
 // ---- one column from the coping up: through the MER band (its face leaning back from 1'-7" to the typical 10"), over the 9th floor's
 //      spandrel (narrowing to the typical cover), its projection on up to 4'-4" over the 9th floor; corner: a 2'-0" cover throughout
 //      A-AB-313 F (re-read 2026-11-15 -- the user: "they don't suddenly stop angling and go straight, they begin to angle sharper"): the
 //      cover and its 6" projection lean back evenly from the coping to the BOTTOM OF THE WINDOW WASHER TRACK (4'-4" under the top of the
 //      stool: El 411'-4"); there the projection steps in to the track and both lean sharper up to the top of the stool (El 415'-8")
 function column(corner){const al=mk(),ss=mk(),YTB=E(411+4/12),YTJ=YTB+.55,w=y=>corner?1:y<=YSP?MEH:MEH+(CW/2-MEH)*(y-YSP)/(YST-YSP),
   lin=(y,P)=>{for(let k=0;k+1<P.length;k++)if(y<=P[k+1][0])return P[k][1]+(P[k+1][1]-P[k][1])*(y-P[k][0])/(P[k+1][0]-P[k][0]);return P[P.length-1][1]},
   dF=y=>CLAD+lin(y,[[YCP,DW-CLAD],[YTB,.15],[YST,0]]),pp=y=>lin(y,[[YCP,.5],[YTB,.5],[YTJ,.27],[YST,.167]]),B=-.6,ys=[YCP,YSF,YSP,YTB,YST],yp=[YCP,YSF,YTB,YTJ,YST];
  for(let k=0;k+1<ys.length;k++){const a=ys[k],b=ys[k+1];for(const s of [-1,1]){
    quad(al,[[s*.25,a,dF(a)],[s*w(a),a,dF(a)],[s*w(b),b,dF(b)],[s*.25,b,dF(b)]],OUT);quad(al,[[s*w(a),a,B],[s*w(a),a,dF(a)],[s*w(b),b,dF(b)],[s*w(b),b,B]],[s,0,0])}
   quad(al,[[-w(a),a,B],[w(a),a,B],[w(b),b,B],[-w(b),b,B]],[0,0,-1])}
  for(let k=0;k+1<yp.length;k++){const a=yp[k],b=yp[k+1];quad(ss,[[-.25,a,dF(a)+pp(a)],[.25,a,dF(a)+pp(a)],[.25,b,dF(b)+pp(b)],[-.25,b,dF(b)+pp(b)]],OUT);
   for(const s of [-1,1])quad(al,[[s*.25,a,dF(a)-.02],[s*.25,a,dF(a)+pp(a)],[s*.25,b,dF(b)+pp(b)],[s*.25,b,dF(b)-.02]],[s,0,0])}
  quad(al,[[-.25,YST,CLAD-.02],[.25,YST,CLAD-.02],[.25,YST,CLAD+.167],[-.25,YST,CLAD+.167]],[0,1,0]);
  return{al:geo(al),ss:geo(ss)}}
 // ---- a corner column from the coping down: a 2'-0" cover, its projection growing from 6" to 9" as the trees'
 function cornerPost(yBot){const al=mk(),ss=mk(),ys=[YCP,YH,yBot],pp=y=>y<=YH?.75:.5+.25*(YCP-y)/(YCP-YH);
  for(let k=0;k+1<ys.length;k++){const a=ys[k],b=ys[k+1];for(const s of [-1,1]){quad(al,[[s*.25,a,DW],[s,a,DW],[s,b,DW],[s*.25,b,DW]],OUT);quad(al,[[s,a,DG-.12],[s,a,DW],[s,b,DW],[s,b,DG-.12]],[s,0,0]);
    quad(al,[[s*.25,a,DW-.02],[s*.25,a,DW+pp(a)],[s*.25,b,DW+pp(b)],[s*.25,b,DW-.02]],[s,0,0])}
   quad(ss,[[-.25,a,DW+pp(a)],[.25,a,DW+pp(a)],[.25,b,DW+pp(b)],[-.25,b,DW+pp(b)]],OUT)}
  return{al:geo(al),ss:geo(ss)}}
 // ---- THE DOORS (A-AB-310; the photographs; the user, 2026-11-15: "ALL the doors just flat out ignored the panel", "revolving doors are still low quality",
 //      "doors dont work. only elevator doors should be disabled rn"): all 9'-0"
 //   swing   a pair of balanced polished stainless and glass leaves (04_walls.js makeDoor 'lobby': they open away from you and close themselves) in a stainless frame
 //   rev     a 6'-6" revolving door: four wings on a shaft (they turn as you walk through), a curved glass enclosure on a stainless base with the guard rail's line, a
 //           stainless drum head; o.inset: the drum stands that far inside the wall's line, short glass returns to the jambs (the west entrance, the JP Morgan plan)
 //   ada     an automatic sliding door: two leaves parting over fixed sidelights (mode 'single': one leaf over one fixed light), an operator housing with its sensors;
 //           it opens as anybody comes within 7'
 const cyl=(r,h,n)=>new T.CylinderGeometry(r,r,h,n||20),bx=(w,h,d)=>new T.BoxGeometry(w,h,d),HD=9,REVS=[],SLIDES=[];
 const QL=(B,p,h)=>quad(B,p.map(q=>[q[0],q[1],-q[2]]),[h[0],h[1],-h[2]]);                       // a quad in a group's own [x, y, z]
 // a curved wall about the group's axis: both faces, angles a0 .. a1 at radius R, y0 .. y1
 const arcW=(B,R,a0,a1,y0,y1,n,th)=>{for(let i=0;i<n;i++){const a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2,nx=Math.cos(m),nz=Math.sin(m);
    for(const [r,sg] of th?[[R+th/2,1],[R-th/2,-1]]:[[R,1],[R,-1]])QL(B,[[r*Math.cos(a),y0,r*Math.sin(a)],[r*Math.cos(b),y0,r*Math.sin(b)],[r*Math.cos(b),y1,r*Math.sin(b)],[r*Math.cos(a),y1,r*Math.sin(a)]],[sg*nx,0,sg*nz]);
    if(th){QL(B,[[(R-th/2)*Math.cos(a),y1,(R-th/2)*Math.sin(a)],[(R+th/2)*Math.cos(a),y1,(R+th/2)*Math.sin(a)],[(R+th/2)*Math.cos(b),y1,(R+th/2)*Math.sin(b)],[(R-th/2)*Math.cos(b),y1,(R-th/2)*Math.sin(b)]],[0,1,0]);
     QL(B,[[(R-th/2)*Math.cos(a),y0,(R-th/2)*Math.sin(a)],[(R+th/2)*Math.cos(a),y0,(R+th/2)*Math.sin(a)],[(R+th/2)*Math.cos(b),y0,(R+th/2)*Math.sin(b)],[(R-th/2)*Math.cos(b),y0,(R-th/2)*Math.sin(b)]],[0,-1,0])}}};
 function revDoor(x,z,ry,y,o){o=o||{};const c=Math.cos(ry),sn=Math.sin(ry),wp=(lx,lz)=>[x+lx*c+lz*sn,z-lx*sn+lz*c],R=3.25,ins=o.inset||0,q0=wp(0,ins),g=grp(q0[0],y,q0[1]);g.rotation.y=ry;
  const gl=mk(),ss=mk(),A=PI/4;
  for(const s of [0,PI]){arcW(gl,R,s-A,s+A,.36,HD,12);arcW(ss,R,s-A,s+A,0,.36,12,.09);arcW(ss,R,s-A,s+A,3.36,3.5,12,.07);arcW(ss,R,s-A,s+A,HD-.16,HD,12,.09);
   for(const e of [-1,1]){const a=s+e*A;part(g,bx(.17,HD,.17),DM,R*Math.cos(a),HD/2,R*Math.sin(a),0,-a,0)}part(g,bx(.1,HD-.5,.12),DM,R*Math.cos(s),HD/2+.1,R*Math.sin(s),0,-s,0);
   const q=wp((s?-1:1)*(R-.1),ins);W.addPhys(q[0],q[1],.22,2.35,ry,y,y+HD+.6,'glass')}
  g.add(new T.Mesh(geo(gl),GLS));g.add(new T.Mesh(geo(ss),DM));
  part(g,new T.CylinderGeometry(R+.12,R+.12,.57,36,1,true),DM,0,HD+.335,0);part(g,new T.CylinderGeometry(R+.1,R+.1,.05,36,1,true),M.handleBlack,0,HD+.025,0);part(g,cyl(R+.12,.03,36),DM,0,HD+.62,0);part(g,cyl(R+.1,.03,36),M.paintW||M.paint,0,HD+.015,0);   // the drum head, its ceiling
  part(g,cyl(.5,.02,16),POWER.lens('lpc1a:5',0xfff1d2,'drum'),0,HD-.005,0);FIX.push({x:q0[0],y:y+HD-.04,z:q0[1],P:4,m:2,cid:'lpc1a:5'});   /* (round 074: the drum's light on a circuit and a source -- ASSUMED: LP-C1A ckt 5, the entrances' lights) */part(g,cyl(R-.06,.02,36),M.lip,0,.012,0);part(g,new T.TorusGeometry(R-.03,.03,6,36),DM,0,.02,0,PI/2,0,0);            // its light; the mat, its ring
  if(ins)for(const e of [-1,1]){const p0=[e*3.42,-ins],p1=[e*R*Math.cos(A),-R*Math.sin(A)],L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]),th=Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);
    part(g,bx(L,HD-.36,.04),GLS,(p0[0]+p1[0])/2,(HD+.36)/2,(p0[1]+p1[1])/2,0,-th,0);part(g,bx(L,.36,.1),DM,(p0[0]+p1[0])/2,.18,(p0[1]+p1[1])/2,0,-th,0);part(g,bx(L,.5,.14),DM,(p0[0]+p1[0])/2,HD+.25,(p0[1]+p1[1])/2,0,-th,0);
    const m=wp((p0[0]+p1[0])/2,ins+(p0[1]+p1[1])/2);W.addPhys(m[0],m[1],L/2,.08,ry-th,y,y+HD+.5,'glass')}
  if(ins)part(g,bx(6.9,.07,ins+.2),DM,0,HD+.535,-ins/2);                                                              // (the roof over the returns)
  for(const e of [-1,1]){part(g,bx(.26,HD+.5,.3),DM,e*3.43,(HD+.5)/2,-ins);const q=wp(e*3.43,0);W.addPhys(q[0],q[1],.13,.15,ry,y,y+HD+.5,'frame')}
  KIT.take(g);
  // the wings: stiles, rails, the mid rail with a push bar on both faces, glass; they rest as an X across the way
  const rot=new T.Group();rot.position.set(q0[0],y,q0[1]);const L=R-.3;part(rot,cyl(.15,HD-.04,12),DM,0,HD/2,0);for(const yy of [.06,3.42,HD-.1])part(rot,cyl(.21,.12,14),DM,0,yy,0);
  for(let k=0;k<4;k++){const a=A+k*PI/2,ca=Math.cos(a),sa=Math.sin(a),P_=(geo_,m,r,yy,dz)=>part(rot,geo_,m,r*ca-(dz||0)*sa,yy,r*sa+(dz||0)*ca,0,-a,0),rm=.15+L/2;
   P_(bx(.17,HD-.3,.14),DM,R-.23,HD/2-.02);P_(bx(.12,HD-.3,.14),DM,.21,HD/2-.02);P_(bx(L,.25,.13),DM,rm,HD-.3);P_(bx(L,.55,.13),DM,rm,.355);P_(bx(L,.17,.13),DM,rm,3.42);
   P_(bx(.06,HD-.3,.06),M.handleBlack,R-.115,HD/2-.02);P_(bx(L,.05,.05),M.handleBlack,rm,.055);P_(bx(L,.05,.05),M.handleBlack,rm,HD-.15);
   P_(bx(L-.1,2.78,.03),GLS,rm,1.97);P_(bx(L-.1,HD-3.86,.03),GLS,rm,(HD-.38+3.48)/2);
   for(const f of [-1,1]){P_(bx(L-.5,.07,.07),DM,rm,3.42,f*.17);for(const r of [.5,R-.55])P_(bx(.06,.07,.14),DM,r,3.42,f*.1)}}
  KIT.compact(rot);scn.add(rot);REVS.push({g:rot,x:q0[0],z:q0[1],y,ry,a:0,w:0})}
 function autoSlide(x,z,ry,y,w,mode){const c=Math.cos(ry),sn=Math.sin(ry),wp=(lx,lz)=>[x+lx*c+lz*sn,z-lx*sn+lz*c],g=grp(x,y,z),single=true,lw=w/2;g.rotation.y=ry;   /* (the user, 2026-11-15 18:31: "none of the ADA doors split to open. it's one panel sliding to the right or left ... make them all slide right": one fixed light, one leaf -- coming in, the leaf stands on your left and slides right across the fixed light) */
  part(g,bx(w+.3,.55,.5),DM,0,HD+.275,0);for(const f of [-1,1]){part(g,bx(.7,.16,.12),M.handleBlack,0,HD+.05,f*.3);part(g,bx(.16,HD,.16),DM,f*(w/2+.07),HD/2,0)}   // the operator's housing, its sensors, the jambs
  const fixed=single?[[-w/4]]:[[-3*w/8],[3*w/8]];
  for(const [fx] of fixed){part(g,bx(lw-.06,HD-.5,.035),GLS,fx,HD/2+.2,-.09);part(g,bx(lw,.42,.09),DM,fx,.21,-.09);part(g,bx(lw,.12,.09),DM,fx,HD-.06,-.09);part(g,bx(lw,.1,.07),DM,fx,3.43,-.09);
   for(const e of [-1,1])part(g,bx(.1,HD,.09),DM,fx+e*(lw/2-.05),HD/2,-.09);const q=wp(fx,-.09);W.addPhys(q[0],q[1],lw/2,.08,ry,y,y+HD,'glass')}
  part(g,bx(w,.03,.34),DM,0,.015,0);                                                                                                                       // the threshold
  for(const e of [-1,1]){const q=wp(e*(w/2+.07),0);W.addPhys(q[0],q[1],.09,.1,ry,y,y+HD+.55,'frame')}
  KIT.take(g);const leaves=[];
  for(const [lx,dir] of single?[[w/4,-1]]:[[-w/8,-1],[w/8,1]]){const lg=new T.Group(),q=wp(lx,.07);lg.position.set(q[0],y,q[1]);lg.rotation.y=ry;
   part(lg,bx(lw-.06,HD-.55,.035),GLS,0,HD/2+.2,0);part(lg,bx(lw,.42,.085),DM,0,.21+.03,0);part(lg,bx(lw,.13,.085),DM,0,HD-.1,0);part(lg,bx(lw,.1,.07),DM,0,3.43,0);
   for(const e of [-1,1])part(lg,bx(.11,HD-.04,.085),DM,e*(lw/2-.055),HD/2,0);KIT.compact(lg);scn.add(lg);
   const col={cx:q[0],cz:q[1],hx:lw/2,hz:.07,c,s:sn,y0:y,y1:y+HD,tag:'slide'};DYN.push(col);leaves.push({g:lg,col,x0:q[0],z0:q[1],dx:c*dir*(lw-.08),dz:-sn*dir*(lw-.08)})}
  SLIDES.push({x,z,y,leaves,pos:0})}
 function doorUnit(kind,x,z,ry,y,o){const c=Math.cos(ry),sn=Math.sin(ry),wp=(lx,lz)=>[x+lx*c+lz*sn,z-lx*sn+lz*c];
  if(kind=='rev')return revDoor(x,z,ry,y,o);
  if(kind=='ada')return autoSlide(x,z,ry,y,6.5);
  // a pair: the stainless frame (jambs, head), the two leaves
  const g=grp(x,y,z);g.rotation.y=ry;for(const e of [-1,1]){part(g,bx(.3,HD+.5,.3),DM,e*3.27,(HD+.5)/2,0);const q=wp(e*3.27,0);W.addPhys(q[0],q[1],.15,.15,ry,y,y+HD+.5,'frame')}
  part(g,bx(6.84,.5,.3),DM,0,HD+.25,0);part(g,bx(6.24,.03,.3),DM,0,.015,0);KIT.take(g);
  // (round 070a, the user: "make sure swinging exterior & vest doors in the tower swing open to outside for egress, AND on the pull side have the handles"): o.out --
  // the way out; the leaves swing that way only, the push bar on the inside face, a pull handle on the outside one
  const sO=o&&o.out?((-sn*o.out[0]-c*o.out[1])>=0?1:-1):1,mkL=h=>{const q=wp(-h*1.56,0);return makeDoor({cx:q[0],cz:q[1],ux:c,uz:-sn,t:.15,w:3.1,h:HD,y0:y,hinge:-h,swing:sO,style:'lobby',both:!(o&&o.out),panic:true,tag:'lobby'})};
  const d1=mkL(1),d2=mkL(-1);d1.pair=d2;d2.pair=d1}
 // every frame: the revolving doors turn while somebody is in them and come to rest as an X; the sliding doors open for whoever is near
 function step(dt){const B=[P].concat(typeof MP!='undefined'&&MP?MP.bodies():[]).filter(b=>!b.god&&!b.g);
  for(const r of REVS){const occ=B.some(b=>Math.abs(b.y-r.y)<4&&Math.hypot(b.x-r.x,b.z-r.z)<3.1),Q=PI/2;
   if(occ)r.w=Math.min(1.5,r.w+dt*4);else{const rem=(Q-(r.a%Q))%Q;if(rem<.02||r.w==0){r.a=Math.round(r.a/Q)*Q;r.w=0}else r.w=Math.max(.5,Math.min(r.w,rem*3+.3))}
   if(r.w){r.a+=r.w*dt;r.g.rotation.y=r.ry+r.a}else if(r.g.rotation.y!=r.ry+r.a)r.g.rotation.y=r.ry+r.a}
  for(const s of SLIDES){const near=B.some(b=>Math.abs(b.y-s.y)<4&&Math.hypot(b.x-s.x,b.z-s.z)<7),t=near?1:0;if(s.pos==t)continue;s.pos=t>s.pos?Math.min(1,s.pos+dt*1.3):Math.max(0,s.pos-dt*.9);
   for(const l of s.leaves){const px=l.x0+l.dx*s.pos,pz=l.z0+l.dz*s.pos;l.g.position.x=px;l.g.position.z=pz;l.col.cx=px;l.col.cz=pz}}}
 // which bays have doors (A-AB-252 / 253; the JP Morgan plan; the user): the plaza level -- east: revolving doors in the bays at +-15, swinging pairs at +-5; north and
 // south: a pair in each of the two bays past the stairs' top; the concourse level, west (the street entrance; north to south): the ADA sliding door, a revolving door,
 // two pairs, a revolving door, a pair -- the revolving drums standing 3'-1" inside the line (the JP Morgan plan)
 const DOORS={'0:-5:2':'swing','0:5:2':'swing','2:-5:2':'swing','2:5:2':'swing','1:-15:2':'rev','1:15:2':'rev','1:-5:2':'swing','1:5:2':'swing',
  '3:25:1':'ada','3:15:1':'rev','3:5:1':'swing','3:-5:1':'swing','3:-15:1':'rev','3:-25:1':'swing'},WINS=3.07;
 const place=(f,u,G)=>{const p=FP(f,u,0),g=grp(p[0],0,p[1]);g.rotation.y=FRY(f);g.add(new T.Mesh(G.al,AL));g.add(new T.Mesh(G.ss,SS));if(G.sp)g.add(new T.Mesh(G.sp,SPN));KIT.take(g)};
 // ---- which posts stand on the concourse level (El 310): the west face's; the north and south faces' at their west ends, where the
 //      stairs go down from the plaza (A-AB-305 / 306); the rest stand on the plaza
 const XLOW=-20,wx=(f,u)=>FP(f,u,0)[0],low=(fi,u)=>fi==3||((fi==0||fi==2)&&wx(FACES[fi],u)<XLOW);
 const TREE={},CPOST={},COL={t:column(false),c:column(true)};for(const y of [Y1,Y2]){TREE[y]=tree(y);CPOST[y]=cornerPost(y)}
 const UC=29*PITCH,edge=(p,y)=>p.c?1:lines(YH-y).o;                                              // a post's half width at height y
 for(let fi=0;fi<4;fi++){const f=FACES[fi],ry=FRY(f),posts=[{u:-UC,c:1}];for(let i=-27;i<=27;i+=3)posts.push({u:i*PITCH,c:0});posts.push({u:UC,c:1});
  for(const p of posts){p.yb=low(fi,p.u)?Y1:Y2;
   const pwx=FP(f,p.u,0)[0],psg=fi==0&&pwx>-50.5&&pwx<-19.9,yt_=psg?Y1+8.8:p.yb;if(!TREE[yt_])TREE[yt_]=tree(yt_);   /* (round 068: in the passages to 6 WTC the trunk's aluminium starts over the passage -- below it the column is cased in marble all round) */
   if(p.c){place(f,p.u,CPOST[p.yb]);place(f,p.u,COL.c)}else{place(f,p.u,TREE[yt_]);for(const k of [-1,0,1])place(f,p.u+k*PITCH,COL.t)}
   {const q=FP(f,p.u,(DG+DC)/2);W.addPhys(q[0],q[1],p.c?1:19/12,(DC-DG)/2+.1,ry,p.yb,YCP,'wall')}   // (the cladding stops you -- the user, 2026-11-15)
   // inside: the column's casing to the head (marble; phase 2 shapes it to the tree and adds the joints)
   // (round 068: the casing box only where nothing else cases the column -- below the concourse ceiling on the north / east / south the lobby's own casings
   //  and flat wall do (the two fought), and from where a tree leaves its trunk up its marble back does (their faces were one plane))
   const hw=p.c?1:19/12,c=FP(f,p.u,DG-.64),cb=fi!=3&&p.yb==Y1?E(326.75):p.yb,ct=p.c?YH+5/12:Math.min(YH+5/12,...TAB.map(r=>YH-r.d).filter(y=>y<YH));W.obox(c[0],c[1],2*hw,.96,ry,cb,ct,MB,{tag:'column',sub:false});   /* (its back 3/16" short of the bays' stainless side frames: they ran into it) */
   const cj=FP(f,p.u,DG-1.124);for(const el of [318.375,326.75,332,341.125,350.25,358.75,367.25])if(E(el)>p.yb+1)W.obox(cj[0],cj[1],2*hw-.02,.008,ry,E(el)-.012,E(el)+.012,M.marbleJoint||mat('marbleJoint',0xc2c4c8),O)}   /* the casing's joints (the courses of A-AB-265 C) */
  // ---- the bays between the posts
  const c0=FP(f,0,0),g=grp(c0[0],0,c0[1]);g.rotation.y=ry;
  const put=(pts,th,dc,m)=>{const k=new T.Mesh(xt(new T.Shape(pts.map(q=>new T.Vector2(q[0],q[1]))),th,0),m);k.position.z=-dc;g.add(k)},rect=(u0,u1,y0,y1)=>[[u0,y0],[u1,y0],[u1,y1],[u0,y1]];
  const RA=11+11/12,RB=12+10/12,sag=s=>RA-Math.sqrt(Math.max(0,RA*RA-s*s));
  // inside, behind each tree from where it leaves the trunk up to the head: its back (marble, to the tree's outline -- phase 2 details it)
  for(const p of posts){if(p.c)continue;const ys=TAB.map(r=>YH-r.d).filter(y=>y<YH).reverse().concat([YH+5/12]);
   put(ys.map(y=>[p.u+edge(p,Math.min(y,YH)),y]).concat(ys.slice().reverse().map(y=>[p.u-edge(p,Math.min(y,YH)),y])),1.0,DG-.62,MB)}
  const HBN=Math.max(...posts.slice(0,-1).map((A,k)=>(posts[k+1].u-edge(posts[k+1],Y2)-A.u-edge(A,Y2))/2));   // a typical opening's half width
  for(let k=0;k+1<posts.length;k++){const A=posts[k],B=posts[k+1],eL=y=>A.u+edge(A,y),eR=y=>B.u-edge(B,y),u0=eL(Y2),u1=eR(Y2),um=(u0+u1)/2,hb=(u1-u0)/2,lo=A.yb==Y1||B.yb==Y1,N=12,nar=hb<HBN-.3,sgu=u=>nar?sag(HBN):sag(u-um);   /* (round 071a, the user: in "the more narrow openings ... instead of being bowties they are just rectangles but the same height as the ends of the bowties before they taper in") */
   const d1=DOORS[fi+':'+Math.round(um)+':1'],d2=DOORS[fi+':'+Math.round(um)+':2'],pc=FP(f,um,DG),yg=A.yb==Y1&&B.yb==Y1?Y1:Y2;
   const DSW={out:[-f.n[0],-f.n[1]]};   /* (round 071a: this was named OUT in round 070a and SHADOWED the outward normal OUT=[0,0,1] -- the curved spandrels' outer faces were wound by an object and culled: "the front face seems to have turned invisible") */if(d1){doorUnit(d1,pc[0],pc[1],ry,Y1,fi==3&&d1=='rev'?{inset:WINS}:DSW);W.addPhys(pc[0],pc[1],hb,.1,ry,Y1+HD+.5,YH,'glass')}else if(d2){doorUnit(d2,pc[0],pc[1],ry,Y2,DSW);W.addPhys(pc[0],pc[1],hb,.1,ry,Y2+HD+.5,YH,'glass')}
   else W.addPhys(pc[0],pc[1],hb,.1,ry,yg,YH,'glass');
   if(lo){if(fi==3){put(rect(u0,u1,Y1+(d1?HD+.5:.5),YWG),.04,DG,GLS);if(!d1)put(rect(u0,u1,Y1,Y1+.5),.3,DG+.05,SS);put(rect(u0,u1,YWG,Y2),DSP-DG+.1,(DSP+DG)/2,AL);if(!d1)put(rect(u0,u1,Y1+3.42,Y1+3.58),.06,DG-.35,SS);put(rect(u0,u1,YWG-.08,YWG+.08),.3,DG+.05,SS)}   // west: the concourse's glass, the 5'-3" insulated panel
    else put(rect(u0,u1,fi==0&&um>-50&&um<0?Y1+8.8:Y1,Y2),DSP-DG+.1,(DSP+DG)/2,AL)}   /* (north, x -50 .. 0: open below for the passages to 6 WTC under the stairs) */   // (closed back to the glass line: the user, 2026-11-15: "its just not connected to the building")                                                                                  // beside the plaza stairs: insulated aluminium panels
   if(!d2)put(rect(u0,u1,Y2,Y2+.5),.3,DG+.05,SS);if(!d2)put(rect(u0,u1,Y2+3.42,Y2+3.58),.06,DG-.35,SS);   /* the 3/4" x 2" polished stainless guard rail across the lite (A-AB-309 note) */                                                                              // the stainless base
   {const top=[],y0=Y2+(d2?HD+.5:.5);for(let i=0;i<=N;i++){const u=u1-(u1-u0)*i/N;top.push([u,YA0-sgu(u)])}put([[u0,y0],[u1,y0]].concat(top),.04,DG,GLS)}   // the lower lite, its head an arc
   {const bot=[];for(let i=0;i<=N;i++){const u=u0+(u1-u0)*i/N;bot.push([u,YA1+sgu(u)])}put(bot.concat([[u1,YM-.1],[u0,YM-.1]]),.04,DG,GLS)}   // the middle lite
   put(rect(u0,u1,YM-.1,YM+.1),.3,DG+.05,SS);                                                                                  // the muntin (El 365)
   // the curved spandrel: aluminium, its face bowed out in plan, its top and bottom edges the two arcs; polished stainless trim on both edges
   {const al=mk(),ss=mk(),dS=u=>nar?REF+2/12:REF+2/12+Math.sqrt(RB*RB-(u-um)**2)-Math.sqrt(RB*RB-hb*hb),yb=u=>YA0-sgu(u),yt=u=>YA1+sgu(u);
    for(let i=0;i<N;i++){const a=u0+(u1-u0)*i/N,b=u0+(u1-u0)*(i+1)/N,L=(u,y,d)=>[u-0,y,d];
     quad(al,[L(a,yb(a),dS(a)),L(b,yb(b),dS(b)),L(b,yt(b),dS(b)),L(a,yt(a),dS(a))],OUT);
     quad(ss,[L(a,yt(a),DG-.1),L(b,yt(b),DG-.1),L(b,yt(b),dS(b)),L(a,yt(a),dS(a))],[0,1,0]);quad(ss,[L(a,yb(a),DG-.1),L(b,yb(b),DG-.1),L(b,yb(b),dS(b)),L(a,yb(a),dS(a))],[0,-1,0])}
    // inside: the marble spandrel panel FLAT, 1 1/2" behind the marble columns' face (the user, 2026-11-15: "bowties are flat on the marble side and don't protrude
    // farther than the columns"), stainless sill / head casings from the glass to it
    const mb=mk(),dM=DG-1.0;
    for(let i=0;i<N;i++){const a=u0+(u1-u0)*i/N,b=u0+(u1-u0)*(i+1)/N;
     quad(mb,[[a,yb(a),dM],[b,yb(b),dM],[b,yt(b),dM],[a,yt(a),dM]],[0,0,-1]);
     quad(ss,[[a,yt(a),DG],[b,yt(b),DG],[b,yt(b),dM],[a,yt(a),dM]],[0,1,0]);quad(ss,[[a,yb(a),DG],[b,yb(b),DG],[b,yb(b),dM],[a,yb(a),dM]],[0,-1,0])}
    g.add(new T.Mesh(geo(al),AL));g.add(new T.Mesh(geo(ss),SS));g.add(new T.Mesh(geo(mb,MB.userData.u),MB))}
   // the top lite, up into the arch between the limbs; the frames up both sides; the soffit; the 7th floor's spandrel; the coping
   const ys=[YM+.1].concat(TAB.map(r=>YH-r.d).filter(y=>y>YM+.1&&y<YH).reverse(),[YH]),yf=[A.yb==Y1&&B.yb==Y1?(fi==0&&um>-50&&um<0?Y1+8.8:Y1):Y2].concat(ys);   /* (round 068: over the passages to 6 WTC the side frames start at the passage's head) */
   put(ys.map(y=>[eR(y),y]).concat(ys.slice().reverse().map(y=>[eL(y),y])),.04,DG,GLS);
   put(yf.map(y=>[eL(y)+.17,y]).concat(yf.slice().reverse().map(y=>[eL(y)-.02,y])),.34,DG+.03,SS);put(yf.map(y=>[eR(y)+.02,y]).concat(yf.slice().reverse().map(y=>[eR(y)-.17,y])),.34,DG+.03,SS);
   put(rect(eL(YH),eR(YH),YH,YH+5/12),DSP-DG+.2,(DSP+DG)/2-.1,SPN);
   {const yq=[YH+5/12].concat(TAB.map(r=>YH-r.d).filter(y=>y>YH+5/12&&y<YCP).reverse(),[YCP]);put(yq.map(y=>[eR(y),y]).concat(yq.slice().reverse().map(y=>[eL(y),y])),.2,DSP-.1,SPN)}
   put(rect(eL(YCP),eR(YCP),YCP-.08,YCP),DSP-.45,(DSP+.5)/2,AL)}
  KIT.take(g);
  // ---- the 7th floor's louver wall, balcony, parapet, coping and rail (as 41 / 75)
  louvers(fi,7);
  // ---- the corner after this face: the aluminium corner panels on the diagonal (1'-11 1/8" + 3'-4" + 1'-11 1/8"), their returns, down to grade
  {const gF=FACES[(fi+1)%4],G=(u,d)=>FP(gF,u,d),P=(u,d)=>FP(f,u,d),C=cornerLine(fi,CSET,CRET),off=[-C.dn[0]*.05,-C.dn[1]*.05],yb=fi>=2?Y1:Y2;   // (the SW and NW corners stand on the concourse level)
   W.obox(C.m[0]+off[0],C.m[1]+off[1],C.L,.1,C.ry,yb,YSP,AL,{sub:false,tag:'wall'});
   for(const [F_,Q_,s_] of [[P,ry,1],[G,FRY(gF),-1]]){const c=F_(s_*(QC+CRET/2),CSET+.05);W.obox(c[0],c[1],CRET,.1,Q_,yb,YSP,AL,O)}
   // inside: marble on the diagonal from the concourse floor up, set in behind the corner panel's duct space (A-AB-311: "A.C. duct behind, marble inside") so
   // it meets the ends of the perimeter walls
   // (round 070, A-AB-267 B "plan of corner at base", the user 2026-11-16 16:50: "fix the marble corners of the lobby"): the marble runs on the diagonal from WINDOW
   //  JAMB TO WINDOW JAMB -- its ends at the corner columns' far sides, where each face's last bay begins (its polished stainless jamb casing there, det. C) --
   //  the corner columns stand behind it in the duct space; its face on the walls' / casings' line; marble wall panels in 3 equal spaces, a 1'-0 5/8" border at
   //  each end where it meets the concourse walls, the courses at the lintels of section A (El 317'-0 1/2", 327'-8", 341'-4 1/2", 350'-1", 359'-0", 367'-4", 375'-8")
   {const Ci=cornerLine(fi,DG-1.12,-CWC),dn=Ci.dn,ux=-dn[1],uz=dn[0],c=[Ci.m[0]-dn[0]*.05,Ci.m[1]-dn[1]*.05],JM=M.marbleJoint||mat('marbleJoint',0xc2c4c8),JO={phys:false,sub:false};
    W.obox(c[0],c[1],Ci.L-.02,.1,Ci.ry,Y1,YH+5/12,MB,{tag:'wall',sub:false});
    const at=(t,o)=>[Ci.m[0]+ux*t+dn[0]*o,Ci.m[1]+uz*t+dn[1]*o],vj=(t,y0,y1)=>{const q=at(t,.004);W.obox(q[0],q[1],.024,.008,Ci.ry,y0,y1,JM,JO)};
    for(const k of [-1,1])vj(k*Ci.L/6,Y1,YH+5/12);                                                                    // the 3 equal panels
    for(const k of [-1,1])vj(k*(Ci.L/2-1.05),Y1,Y2);                                              // the border at each end, concourse level
    for(const el of [317.04,327.67,341.375,350.08,359,367.33,375.67]){const q=at(0,.004);W.obox(q[0],q[1],Ci.L-.04,.008,Ci.ry,E(el)-.012,E(el)+.012,JM,JO)}}
   for(const k of [-1,1]){const t=k*20/12/7.1875*C.L,ux=-C.dn[1],uz=C.dn[0],q=[C.m[0]+ux*t-C.dn[0]*.103,C.m[1]+uz*t-C.dn[1]*.103];W.obox(q[0],q[1],.04,.006,C.ry,yb,YSP,M.cladSeam,O)}
   /* (round 072b: the 072a aluminium return at each end is gone -- the user: "this protruding bit actually wasn't even there" (WTC-861 det.: the corner panel meets the column's cover); what showed in the slot was the concourse wall's marble outer face: 29_ylobby.js skins that face) */}}
 // ---- the floors (phase 1: enough to stand the outside on; phase 2 builds the lobby): the concourse level's slab, the plaza level's
 //      balcony round a rounded opening (approximate until A-AB-252 is built), the 7th floor's slab, the plaster ceiling's level at the
 //      head, the core as a plain marble block (3rd - 6th are core floors only), the core columns through 7 / 8
 const RUN=['PE 12','PE 13','PE 14','PE 15','PE 16','CE 17','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23','FE 50','CE 6'].filter(id=>LIFTS[id]),LOW={'CE 17':-1,'CE 6':-1,'FE 50':-6};
 const SHX=id=>LIFTS[id].shaft.slice();   /* (round 068a: a car with doors at both ends is held inside its hoistway -- the lobby's door line comes to it) */   /* (round 068a: a car with doors at both ends reaches the lobby's door line -- its hoistway here out to the core's face) */
 slab(Y1,ESCALATOR_CUTS(1).concat(RUN.map(SHX),[[3.3,-23.9,12.6,-13.4]]),GRAN,true,0);   /* (round 073: stair #3's well down to the service level -- A-A-20's CELLAR STAIR #3) */   /* (round 068: the running cars' hoistways open through the lobby's slab too -- the car's floor lay on the granite, the two fought) */
 // their pits: 5' below the lowest landing, concrete -- a floor, and walls from it up to the slab's underside (the subgrade storeys are not built: the hoistway is closed round)
 for(const id of RUN){const q=SHX(id),yp=FY(LOW[id]||1)-5,CN=M.concrete,D=.3;W.box(q[0],q[1],q[2],q[3],yp-.5,yp,{s:CN,t:CN,b:CN},{tag:'floor',sub:false});
  const nb=(x,z)=>RUN.some(o=>o!=id&&(s=>x>s[0]&&x<s[2]&&z>s[1]&&z<s[3])(SHX(o)));   /* (a side shared with the next pit: built once, by the west / north one) */
  const wx=nb(q[0]-.1,(q[1]+q[3])/2)?D:0;   /* (the west neighbour's east wall stands inside this pit's west edge) */
  for(const [r,tx,tz,own] of [[[q[0]+wx,q[1]-D,q[2],q[1]],(q[0]+q[2])/2,q[1]-.1,0],[[q[0]+wx,q[3],q[2],q[3]+D],(q[0]+q[2])/2,q[3]+.1,1],[[q[0]-D,q[1]-D,q[0],q[3]+D],q[0]-.1,(q[1]+q[3])/2,0],[[q[2],q[1]-D,q[2]+D,q[3]+D],q[2]+.1,(q[1]+q[3])/2,1]])if(own||!nb(tx,tz)){const fr=(LOW[id]||1)<1&&own==(LIFTS[id].n[1]>0?1:0)&&Math.abs(tz-(q[1]+q[3])/2)>.5;   /* (round 073) a car with an entrance at the service level: its front wall there is the entrance's (29_yservice.js) */
   const dn=RUN.find(o=>o!=id&&(LOW[o]||1)<1&&(s=>tx>s[0]-.2&&tx<s[2]+.2&&tz>s[1]&&tz<s[3])(SHX(o)));   /* (the side shared with a hoistway that runs on down: the wall goes down with it) */
   const fz=LIFTS[id].n[1]>0?[r[1],Math.min(r[3],q[3])]:[Math.max(r[1],q[1]),r[3]];   /* (it stops at the front line: the entrance's wall at the service level stands there) */
   if((LOW[id]||1)<1||dn)W.box(r[0],dn?fz[0]:r[1],r[2],dn?fz[1]:r[3],dn?Math.min(yp,FY(LOW[dn])-5):yp,fr?FY(-1)-.33:Y1-.34,CN,{tag:'wall',sub:false})}}   /* (round 073: a pit under the lobby stands in the service level's core now -- 29_yservice.js's solids are its walls) */slab(FY(7),['PE 12','PE 13','PE 14','PE 15','PE 16','CE 17','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23','FE 50','CE 6'].filter(id=>LIFTS[id]).map(id=>LIFTS[id].shaft),null,true,0);   /* (phase 3: the running cars' hoistways pass through the 7th floor's slab) */
 for(const c of DATA_F82.typical.cols)if(c.host=='steel')wideFlange(c.x,c.z,FY(7),FY(9));else W.box(c.x-.75,c.z-.75,c.x+.75,c.z+.75,FY(7),FY(9),M.fireproof,{tag:'column',sub:false});
 // ---- grade (enough to stand the base on; the paving pattern, the planters and the carport come with phase 1b): the plaza at El 332
 //      on the north, east and south; West Street's level at El 310 on the west; the stairs down along the north and south faces'
 //      west ends, their retaining walls
 const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),g=grp(x0,Y2,z0);g.rotation.y=Math.atan2(-(z1-z0),x1-x0);const B=(w,h,d,x,y)=>part(g,new T.BoxGeometry(w,h,d),RBK,x,y,0);
   B(L,.125,.21,L/2,3.5-.0625);B(L,.125,.146,L/2,.33);const np=Math.max(1,Math.round(L/7));for(let i=0;i<=np;i++)B(.083,3.5,.167,L*i/np,1.75);
   const nb=Math.round(L/(5/12));for(let i=1;i<nb;i++)B(.042,3.05,.0625,L*i/nb,1.9);KIT.take(g);W.addPhys((x0+x1)/2,(z0+z1)/2,L/2,.12,g.rotation.y,Y2,Y2+3.5,'guard')};
 // ---- grade.  The plaza stairs PL-1 (north) and PL-2 (south) per A-WP-8: between the face of the column covers and the stone wall, 11'-6" wide, from the plaza (El 331'-10 3/4")
 //      at column 124 (x -20) down westward to the street (El 309'-10 3/4"): four runs of 11 risers (6") on 10 treads (1'-0") with three landings; stone treads, a stainless
 //      centre handrail, a black scissor gate folded against the tower at the foot (phase 3 closes it).  The wall beyond the stairs -- the plaza's wall to the street-level
 //      side -- in Emperador marble (the user), the black railing on it, black louvers and a louver-faced exit door in its street face (the south elevation sent with
 //      A-WP-8); beyond it the street's level.  The plaza's wall facing west at x -20 likewise
 {const c=WH+DG-.18,cs=WH+DC+.05,FAR=300,SW=cs+12.5,XP=-(WH+6),EMP=M.emperador||mat('emperador',0xffffff,TX.marble(256,[96,66,46],[156,122,92],{vein:.7,seed:41}),9),LV=mat('louverBlack',0x18191b),
   SX=[-20,-30,-42.33,-52.33,-64.67,-74.67,-87,-97],skin=(x0,z0,x1,z1,y0,y1,m)=>W.box(x0,z0,x1,z1,y0,y1,m,{phys:false,sub:false});
  for(const sz of [-1,1]){const Z=(a,b)=>sz<0?[-b,-a]:[a,b],zb=Z(c,FAR),zs=Z(c,cs+11.5),zw=Z(cs+11.5,SW),zo=Z(SW,FAR),zf=sz*(SW+.004);
   W.box(XLOW,zb[0],FAR,zb[1],Y2-2,Y2,{s:M.concrete,t:STONE,b:M.concrete},{tag:'floor',sub:false});
   for(let r=0;r<4;r++){const xa=SX[2*r],yT=Y2-5.5*r;for(let k=0;k<10;k++){const yt=yT-(k+1)*.5;W.box(xa-k-1,zs[0],xa-k,zs[1],xa-k>-56?yt-1.5:Y1-.5,yt,STONE,{tag:'floor',sub:false})}   // (over the 6 WTC passages, x > -56: a 1'-6" slab, open under)   // the run's treads
    if(r<3)W.box(SX[2*r+2],zs[0],SX[2*r+1],zs[1],SX[2*r+1]>-56?yT-7:Y1-.5,yT-5.5,STONE,{tag:'floor',sub:false})}                                                  // its landing
   W.box(XP,zs[0],SX[7],zs[1],Y1-1,Y1,WALK,{tag:'floor',sub:false});                                                                          // the foot
   W.box(XP,zw[0],XLOW,zw[1],Y1,Y2,{s:EMP,t:STONE,b:M.concrete},{tag:'wall',sub:false});rail(XP,sz*(cs+12),XLOW,sz*(cs+12));                 // the Emperador wall, its black railing
   W.box(XP,zo[0],XLOW,zo[1],Y1-1,Y1,WALK,{tag:'floor',sub:false});                                                                          // the street-level side beyond it
   W.box(XLOW-1,zo[0],XLOW,zo[1],Y1,Y2,{s:EMP,t:STONE,b:M.concrete},{tag:'wall',sub:false});rail(XLOW-.5,sz*SW,XLOW-.5,sz*FAR);                // the plaza's wall facing west
   // the louvers: eight bays of vertical black louvers between stone piers on the wall's street side, the westernmost an exit door faced in louvers
   for(let i=0;i<8;i++){const x1=-26-i*8.6,x0=x1-7,yt=Y2-4.4;skin(x0,zf,x1,zf+sz*.02,Y1+.4,yt,LV);for(let x=x0+.25;x<x1;x+=.35)skin(x-.04,zf+sz*.02,x+.04,zf+sz*.09,Y1+.4,yt,M.handleBlack);
    skin(x0-.1,zf,x1+.1,zf+sz*.1,yt,yt+.15,M.alum);if(i==7){skin(x0+.5,zf+sz*.09,x0+3.6,zf+sz*.11,Y1+.4,Y1+7.4,M.alum);skin(x0+3.2,zf+sz*.11,x0+3.4,zf+sz*.14,Y1+3.4,Y1+3.6,M.steel)}}
   // (round 072a, the user: "include the plaza stairs, gates, and included details with this one" -- the photographs) the centre handrail: each flight its own -- a
   // flat stainless bar 2'-10" over the nosings on three flat posts, its ends turned level; none over the landings
   {const zr=sz*(cs+5.75),g=grp(0,0,0),an=Math.atan(.5);
    for(let r=0;r<4;r++){const x0=SX[2*r],xa=x0+.4,xb=x0-10.4,yT=Y2-5.5*r,ya=yT+3.03,yb_=yT-2.37,L=Math.hypot(xa-xb,ya-yb_);
     const k=part(g,bx(L,.21,.06),MS,(xa+xb)/2,(ya+yb_)/2,zr);k.rotation.z=an;for(const [x,y,e] of [[xa,ya,1],[xb,yb_,-1]])part(g,bx(.5,.21,.06),MS,x+e*.25,y,zr);
     for(const x of [xa+.3,(xa+xb)/2,xb-.3]){const yf=x>x0?yT:x<x0-10?yT-5.5:yT-Math.ceil(x0-x)*.5,yt=x>xa?ya:x<xb?yb_:ya+(yb_-ya)*(xa-x)/(xa-xb);part(g,bx(.17,yt-yf,.05),MS,x,(yt+yf)/2,zr)}
     for(let x=x0+.5;x>x0-10.5;x-=2)W.addPhys(x-1,zr,1,.1,0,yT-5.5,yT+3,'guard')}
    KIT.take(g)}
   // the raked granite curb along the tower's side (the photographs): 1'-2" wide, its top 6" over the nosing line, eased into the level pieces 6" over the landings --
   // ONE profile extruded along the stair (round 072b: the 072a pieces met in steps; the drain grating at the foot is gone -- the user: "not supposed to be there")
   {const top=[[SX[0]+1,Y2+.5]];for(let r=0;r<4;r++){const xa=SX[2*r],yT=Y2-5.5*r;top.push([xa,yT+.5],[xa-10,yT-4.5],[xa-10.8,yT-5])}top.push([SX[7]-1.6,Y1+.5]);
    const sh=new T.Shape();top.forEach((p,k)=>k?sh.lineTo(p[0],p[1]):sh.moveTo(p[0],p[1]));for(const p of top.slice().reverse())sh.lineTo(p[0],Math.max(Y1-.05,p[1]-1.4));
    const ge=new T.ExtrudeGeometry(sh,{depth:1.17,bevelEnabled:false});const k=new T.Mesh(ge,STONE);k.position.z=sz*(cs+.45)-1.17/2;const g=new T.Group();g.add(k);scn.add(g);KIT.take(g)}
   // the gate at the foot (the user, 2026-11-15: "should fold out from the tower wall like a closet door"; 18:13 "no frame around the gate"): four black steel leaves
   // hinged in a row from the tower's side -- each a tube frame with pickets at 4 1/2" and three rails -- standing folded back against one another there; nothing else:
   // no posts, no track
   // (round 072b, the user: "stair gates are affixed to the cladding and can be drug across to block the stairs. not just free standing gates") its first leaf hangs
   // on a steel jamb bolted to the column cover; folded, the leaves stack against it; E draws the gate across the stair's foot on its casters to the keeper on
   // the Emperador wall, and folds it back
   {const xg=SX[7]-.9,zf=sz*(cs+.04),z0=sz*(cs+.2),PW=2.88,H=7,BK=M.handleBlack,LV_=[],st={a:0,t:0},TH0=1.42,TH1=.23;
    {const g=grp(xg,Y1,z0);part(g,bx(.26,H+.35,.3),BK,0,(H+.35)/2,-sz*.02);for(const yy of [.6,2.4,4.6,6.6])part(g,cyl(.07,.35,10),BK,.16,yy,0);for(const yy of [1.2,6])part(g,bx(.36,.12,.08),M.steel,0,yy,-sz*.17);KIT.take(g)}   // the jamb, its knuckles, its anchor plates
    {const g=grp(xg-.33,Y1,sz*(cs+11.5));part(g,bx(.34,1.1,.12),BK,0,3.5,-sz*.06);part(g,bx(.12,.3,.22),M.steel,0,3.6,-sz*.17);KIT.take(g)}                              // the keeper on the wall
    for(let i=0;i<4;i++){const g=grp(0,Y1,0);for(const e of [-1,1]){part(g,bx(.16,H,.16),BK,e*(PW/2-.08),H/2+.2,0);part(g,cyl(.1,.07,10),BK,e*(PW/2-.08),.1,0,PI/2,0,0)}
     for(const yy of [.35,3.5,H])part(g,bx(PW-.3,.16,.12),BK,0,yy+.08,0);part(g,bx(PW-.3,.5,.05),BK,0,3.85,0);
     for(let t=-PW/2+.45;t<PW/2-.3;t+=.375)part(g,bx(.055,H-.4,.055),BK,t,H/2+.25,0);if(i==3)part(g,bx(.06,1.2,.1),M.steel,PW/2-.05,3.6,.14);KIT.compact(g);LV_.push(g)}   // (the last: its pull)
    const pF=W.addPhys(xg-1.44,z0+sz*.95,1.44,1.05,0,Y1,Y1+H,'guard'),pC=W.addPhys(xg-.35,z0+sz*5.6,.42,5.6,0,Y1,Y1+H,'guard'),hide=(o,h)=>{if(o.y1s==null){o.y0s=o.y0;o.y1s=o.y1}o.y0=h?-9999:o.y0s;o.y1=h?-9998:o.y1s};
    const place=()=>{const th=TH0+(TH1-TH0)*st.a;let px=xg,pz=z0;for(let i=0;i<4;i++){const dx=(i%2?1:-1)*Math.sin(th)*PW,dz=sz*Math.cos(th)*PW,g=LV_[i];g.position.set(px+dx/2,Y1,pz+dz/2);g.rotation.y=Math.atan2(-dz,dx);px+=dx;pz+=dz}hide(pF,st.a>.5);hide(pC,st.a<=.5)};place();
    ELEC.anims.push({step:dt=>{if(st.a!=st.t){st.a=st.a<st.t?Math.min(st.t,st.a+dt*.6):Math.max(st.t,st.a-dt*.6);place()}}});
    const ip=new T.Vector3(xg-1.2,Y1+3.8,z0+sz*1.2);INTER.push({p:ip,r:1.5,far:6,label:()=>st.t?'fold the stair gate back':'draw the stair gate across',use:()=>{st.t=st.t?0:1;AUD.click(ip)},ok:()=>true})}}
  W.box(c,-c,FAR,c,Y2-2,Y2,{s:M.concrete,t:STONE,b:M.concrete},{tag:'floor',sub:false});
  // inside each cut corner: the paving up to the corner panels (plaza at the NE / SE corners, the street's level at the NW / SW)
  for(const [sx,sz] of [[1,-1],[1,1],[-1,1],[-1,-1]]){const k=K-1-c,y=sx>0?Y2:Y1;W.prism([[sx*c,sz*c],[sx*c,sz*k],[sx*k,sz*c]],y-1,y-.004,sx>0?STONE:WALK,{sub:false,sides:false})}
  /* (round 072: the street level west of XP is the carport's -- 29_ycarport.js builds it with the driveway cut out) */W.box(XP,-c,-(WH+.5),c,Y1-1,Y1,WALK,{tag:'floor',sub:false})}
 return{REF,DW,DG,Y1,Y2,YH,YCP,lines,TIP,mk,quad,geo,MB,GRAN,GLS,STONE,XLOW,rail,doorUnit,revDoor,autoSlide,arcW,QL,step,HD,cyl,bx,WINS,REVS,SLIDES}})();
