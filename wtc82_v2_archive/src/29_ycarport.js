// ---------------------------------------------------------------------------------------------------------------
// THE CARPORT ON WEST STREET (round 071b; the user, 2026-11-16 22:38: "go ahead and add the carport also. just the driveway, planter, 1WTC sign, and carport
// canopy. Pay attention to as MUCH detail as you can"; 22:42: "don't use that cad plan for anything else but the driveway right now"; 22:48 his dimensions;
// 22:55 the sign's close-ups).  READ FROM:
//   the driveway -- concourse_circ2000.dxf (12.022 units / ft, placed by the tower's base columns: 1 WTC's west face columns at 10'-0", u 0 at y 8198.6,
//     x 5239.5 the tower's centre); its curb lines shifted 0.8' east so the straight runs land on the user's numbers: the roadway 24'-0" (A-WP-2 also),
//     the sidewalk 17'-5 1/2" from the cladding's face (A-WP-2: 17'-5 1/4") -- the east curb x -123.04, the island's curb x -147.04.  A-WP-2 (1971): the
//     curb's elevations -- T.C. 309'-2" .. 309'-9", B.C. 308'-7" .. 309'-2": the curb 7" above the roadway; the sidewalk at the doors El 309'-10 1/2" ..
//     309'-11 3/4" (the model's walk is El 310'-0").
//   the island planter, the canopy, the sign -- the photographs (2001 and before) and the aerial; the user: the canopy's posts centred on the tower's centre
//     seven columns of the west face (z -30 .. +30), on the planter's lining, "8" to 1'-6"" in from the curb (built 1'-0"); the canopy's ceiling level with
//     the bottom of the plaza level's spandrel (El 326'-9"), its skylights rising just above El 332; the sign about 20' tall, on a base on the mound, its top
//     just above El 332.
// WHAT IS BUILT
//   the driveway: asphalt 7" below the walk, from West Street's curb line at the north round the island to its curb line at the south; the curbs' faces and
//     tops painted yellow along the drive (the photographs); the loading band along the sidewalk curb -- a yellow line 8' out, yellow cross stripes at 3', the
//     blue hatched accessible bay at the canopy's north end (the photographs, 1990s - 2001)
//   the island planter: its outline -- the drive side the DXF's curb, the north end rounded (the photographs, the aerial), the west side along West Street's
//     sidewalk; a 1'-0" paved strip inside the curb, a concrete lining wall 8" thick standing 7" above it, the soil mounded to about 3' at its spine; clipped
//     shrubs, pink azaleas along the edges, three small trees
//   the canopy: a flat roof 47'-6" deep from the cladding's face, 72' long (the aerial; the posts at 10'-0"), its white fascia 3'-9" deep to a parapet over the
//     roof membrane; on the roof eighteen hipped glass skylights, 3 across x 6 along, on curbs, each with its vent dome (the photographs); under each a well
//     open to the glass; the ceiling's marquee bulbs round every well, along the bays' lines and round the edge (the photographs: "lights strung ... in a
//     grid"); seven square white posts on the planter's lining, stainless-framed glass wind screens between them (the photographs)
//     (round 072a: the canopy, the sign and the walk's planters REBUILT as the final pass -- see their blocks)
//   the sign: the maroon pylon (the photographs and the user's plaza-level close-ups: an aluminium post up one edge, the lettered panel standing proud of the
//     body on each face, its top capped; the panel hinged at the post, opening from right to left onto three vertical fluorescent tubes that light the
//     lettering at night) -- 20' tall on a base on the mound.  E on a panel opens / closes it
// ASSUMED (told the user): the island's west side and north end (the DXF's are wrong, the photographs do not give them in plan); the sign's place and the way it
//   faces; the canopy's outer edge 3'-6" past the posts; the skylights' size; the wind screens' height (9'-6"); the hatch bands' extent; West Street itself is
//   not built -- the drive's mouths end at its curb line
// ---------------------------------------------------------------------------------------------------------------
const CARPORT=(()=>{const M=MAT,{Y1,cyl,bx,GLS}=BASE,NP={phys:false,sub:false},E=el=>el-302,g=grp(0,0,0),bl=grp(0,0,0);
 const XC=-(WH+BASE.REF+25/12),XE=XC-(17+5.5/12),XW=XE-24,YD=Y1-7/12,KW=.3225796,xw=z=>-219.26+KW*(z+122.95);   // the cladding's face, the curbs, the roadway, West Street's curb line
 const ASPH=mat('asphalt',0xffffff,TX.plaster(256,[62,63,66],16),8),YEL=mat('paintYellow',0xd8b020),BLU=mat('paintBlue',0x2c5fb4),CRB=M.concrete,
  PLW=mat('planterWall',0xffffff,TX.plaster(256,[196,190,178],10),6),SOIL=mat('mulch',0x3d3026),FAS=mat('canopyWhite',0xe9e7e0),SOF=mat('canopySoffit',0xd5d1c8),
  ROOF=mat('roofMembrane',0xffffff,TX.plaster(256,[128,130,132],12),6),FRW=mat('skyFrame',0xf1f0ec),SKG=mat('skyGlass',0xb5d2d4,null,4,{vertexColors:false,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}),
  BULB=(()=>{const L=POWER.lens('lpc1a:3');L.color.set(0xffe6a8);L.userData.base=new T.Color(0xffe6a8);return L})(),   /* (round 072, the user: "I assume the canopy lights and entry vest lights are in the first floor panel" -- LP-C1A ckt 3) */
  MAR=mat('signMaroon',0x6c1d22),MAR2=mat('signMaroonCap',0x9b4650),AL=M.alum||M.steel,TUBE=mat('fluorTube',0xf6f9ff,null,4,{vertexColors:false}),
  REFL=mat('signReflector',0xf2f2ee),GR=[mat('shrubA',0x34552c),mat('shrubB',0x46693a),mat('shrubC',0x2b4a2a),mat('shrubD',0x597a43)],AZ=mat('azalea',0xc8607e),TRK=mat('trunk',0x5a4634),LEAF=mat('treeLeaf',0x4f7a3a);
 const FO=new T.SphereGeometry(1,9,7);
 // ================= THE DRIVEWAY'S PLAN (model x, z) =================
 const bez=(p0,p1,p2,p3,n)=>{const o=[];for(let i=1;i<n;i++){const t=i/n,u=1-t;o.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]])}return o};
 const ND=[[-219.26,-122.95],[-217.87,-119.24],[-216.01,-115.76],[-213.8,-112.39],[-211.13,-109.37],[-208.35,-106.59],[-205.1,-104.27],[-201.73,-102.18],[-146.72,-73.39]];   // the north sidewalk's curb, its corner round to West Street
 // (round 072, the user's mark-up 23:15, "Curve"): the sidewalk's curb sweeps in ONE curve from the north sidewalk's line into the drive's straight run (the DXF's
 // straight diagonal and its kink at x -146.7 were wrong) -- a cubic tangent to both
 const CP0=[-180,-90.81],CRV=bez(CP0,[-153.4,-76.9],[XE,-64],[XE,-36],16);ND[ND.length-1]=CP0;
 const EC=[CP0].concat(CRV,[[XE,-36],[XE,39.54],[-123.39,44.07],[-124.08,48.71],[-125.25,53.12],[-126.99,57.41],[-129.08,61.48],[-131.63,65.31],[-133.83,68.67],[-135.46,72.27],[-136.85,75.98],[-137.66,79.81],[-138.01,83.76],[-137.9,87.71],[-137.32,91.65],[-136.27,95.37]]);   // the sidewalk's curb, north to south
 const WC=[[-166.22,-63.76],[-162.5,-61.55],[-159.14,-58.88],[-156,-55.87],[-153.33,-52.38],[-151.13,-48.79],[-149.27,-44.84],[-147.88,-40.78],[XW,-36.48],[XW,40.93]];   // the island's curb on the drive side
 // the island's north end: rounded from its drive curb over to its west side (a cubic: the photographs / the aerial); its south tip rounded
 const NW_=[-190.5,-62],SW_=[-156.47,42.67],CAP=bez(NW_,[-194.6,-72.9],[-176.8,-70.3],WC[0],14);   // west end -> over the top -> the drive curb
 const TIP=[];for(let i=1;i<10;i++){const a=i/10*PI,cx=(XW+SW_[0])/2,cz=(40.93+SW_[1])/2,r=Math.hypot(XW-SW_[0],40.93-SW_[1])/2,a0=Math.atan2(40.93-cz,XW-cx);TIP.push([cx+r*Math.cos(a0+a),cz+r*Math.sin(a0+a)])}   // round from the curb's end to the west side
 const ISL=[NW_].concat(CAP,WC,TIP,[SW_]);                                            // the island, clockwise from its north-west: over the top, down the drive side, round the tip, (back up the west side)
 const DRV=ND.concat(EC.slice(1),[[xw(95.37),95.37],[xw(SW_[1]),SW_[1]]],ISL.slice().reverse(),[[xw(NW_[1]),NW_[1]]]);   // the asphalt: the curbs, West Street's line at the mouths, round the island
 // ---- the walk (the model's street level, El 310) with the drive cut out of it; its edge is the curbs' face
 const XP=-(WH+6);W.prism([[-400,-300],[XP,-300],[XP,300],[-400,300]],Y1-1,Y1,{s:CRB,t:M.sidewalk,b:CRB},{holes:[DRV],sub:false});
 W.prism(DRV,Y1-1,YD,ASPH,{sub:false,sides:false});
 // the floors to walk on: strips 1' deep across the drive, the walk either side of it
 const cuts=(P,z)=>{const xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=z)!==(b[1]<=z))xs.push(a[0]+(z-a[1])/(b[1]-a[1])*(b[0]-a[0]))}return xs.sort((p,q)=>p-q)};
 for(let z=-300;z<300;z+=1){const zc=z+.5,xs=cuts(DRV,zc);let x0=-400;for(let i=0;i+1<xs.length;i+=2){if(xs[i]-x0>.05)W.addPhys((x0+xs[i])/2,zc,(xs[i]-x0)/2,.5,0,Y1-1,Y1,'floor');W.addPhys((xs[i]+xs[i+1])/2,zc,(xs[i+1]-xs[i])/2,.5,0,Y1-1,YD,'floor');x0=xs[i+1]}
  W.addPhys((x0+XP)/2,zc,(XP-x0)/2,.5,0,Y1-1,Y1,'floor')}
 // ---- the curbs' paint: yellow on the face and a 6" band of the top, along the drive's edges (n: toward the walk)
 const paint=(P,s,m)=>{for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.05)continue;const nx=s*dz/L,nz=-s*dx/L,ry=Math.atan2(-dz,dx),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;
   W.obox(cx-nx*.004,cz-nz*.004,L+.02,.008,ry,YD,Y1+.004,m,NP);W.obox(cx+nx*.25,cz+nz*.25,L+.02,.5,ry,Y1+.002,Y1+.006,m,NP)}};
 paint(ND.slice(1).concat(EC.slice(1)),1,YEL);paint(CAP.concat(WC,TIP),-1,YEL);
 // ---- the loading band along the sidewalk curb (the photographs): a 4" yellow line 8' out, cross stripes at 3'; the blue accessible bay at the canopy's north end
 {const ys=YD+.004,ye=YD+.008,band=(a,b,z0,z1)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux,ry=Math.atan2(-dz,dx);   // n: from the curb into the drive
   const at=(t,o)=>[a[0]+ux*t+nx*o,a[1]+uz*t+nz*o];{const p=at(L/2,8);W.obox(p[0],p[1],L,.33,ry,ys,ye,YEL,NP)}
   for(let t=1.5;t<L-.5;t+=3){const p=at(t,4.1),zz=p[1];if(zz>z0&&zz<z1)continue;W.obox(p[0],p[1],.33,7.9,ry,ys,ye,YEL,NP)}};
  {const L_=[CRV[5]].concat(CRV.slice(6),[[XE,-36]]);for(let k=0;k+1<L_.length;k++)band(L_[k],L_[k+1],-1e9,-1e9)}band([XE,-36],[XE,30.5],-36.5,-24.5);   /* (along the curve, segment by segment) */
  const yb=ye+.012,ya=ye+.006;for(const [x0,x1] of [[XE-8.17,XE-.3]])for(const z of [-36.5,-24.5])W.box(x0,z-.165,x1,z+.165,ya,yb,BLU,NP);W.box(XE-8.17,-36.5,XE-7.84,-24.5,ya,yb,BLU,NP);   /* (over the yellow: they cross it) */
  for(let t=-36;t<-24.5;t+=1.5){const zc=t+.75;W.obox(XE-4.1,zc,.25,8.6,-PI/4,ya,yb,BLU,NP)}}
 // ================= THE ISLAND PLANTER =================
 // insetting the island's outline (its points resampled evenly; each moved in along its normal)
 const resample=(P,step)=>{const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/step));for(let k=0;k<n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o};
 const RS=resample(ISL,1.2),inset=d=>RS.map((p,i)=>{const a=RS[(i-1+RS.length)%RS.length],b=RS[(i+1)%RS.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return[p[0]-dz/L*d,p[1]+dx/L*d]});   // (clockwise in x-z: the right-hand normal points in)
 const sgn=(()=>{const q=inset(1);let a=0;for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length];a+=p[0]*r[1]-r[0]*p[1]}let a0=0;for(let i=0;i<RS.length;i++){const p=RS[i],r=RS[(i+1)%RS.length];a0+=p[0]*r[1]-r[0]*p[1]}return Math.abs(a)<Math.abs(a0)?1:-1})();
 const IN=d=>inset(sgn*d),LO=IN(1),LI=IN(1+8/12),SO=IN(1.7);
 W.prism(LO,Y1,Y1+7/12,{s:PLW,t:PLW,b:PLW},{holes:[LI],sub:false});                        // the lining wall
 const dEdgeP=(x,z)=>dEdge(DRV,x,z);
 const inPoly=(P,x,z)=>{let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
 const dEdge=(P,x,z)=>{let d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2));d=Math.min(d,Math.hypot(a[0]+t*dx-x,a[1]+t*dz-z))}return d};
 const HM=(x,z)=>{const d=dEdge(SO,x,z),t=Math.min(1,d/7.5);return Y1+.42+2.55*t*t*(3-2*t)};                      // the mound: 5" under the lining's top at its edge, ~3' at the spine
 // the soil: the lining's inner outline triangulated, every triangle split four ways three times, each point raised to the mound
 {const sh=new T.Shape(SO.map(p=>new T.Vector2(p[0],p[1]))),sg=new T.ShapeGeometry(sh),pa=sg.attributes.position,ix=sg.index,P_=[];
  const tri=(a,b,c,lv)=>{if(lv==0){P_.push(a,b,c);return}const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=m(a,b),bc=m(b,c),ca=m(c,a);tri(a,ab,ca,lv-1);tri(ab,b,bc,lv-1);tri(ca,bc,c,lv-1);tri(ab,bc,ca,lv-1)};
  for(let k=0;k<ix.count;k+=3){const v=i=>[pa.getX(ix.getX(i)),pa.getY(ix.getX(i))];const a=v(k),b=v(k+1),c=v(k+2),cr=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);tri(a,cr<0?b:c,cr<0?c:b,3)}
  const pos=new Float32Array(P_.length*3);P_.forEach((p,i)=>{pos[i*3]=p[0];pos[i*3+1]=HM(p[0],p[1]);pos[i*3+2]=p[1]});
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.BufferAttribute(pos,3));ge.computeVertexNormals();ge.setAttribute('uv',new T.BufferAttribute(new Float32Array(P_.length*2),2));g.add(new T.Mesh(ge,SOIL));sg.dispose()}
 // the planting: clipped shrubs over the mound, azaleas toward the edges, three small trees (a hash for a steady scatter)
 const hs=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+(k||0)*74.7)*43758.5453;return v-Math.floor(v)};
 {let n=0;for(let x=-200;x<-140;x+=2.3)for(let z=-80;z<50;z+=2.3){const jx=x+(hs(x,z,1)-.5)*1.6,jz=z+(hs(x,z,2)-.5)*1.6;if(!inPoly(SO,jx,jz))continue;const d=dEdge(SO,jx,jz);if(d<.7)continue;
   const edge=d<3.2,az=edge&&hs(x,z,3)<.55,r=az?.85+hs(x,z,4)*.4:1.15+hs(x,z,5)*.75,h=HM(jx,jz);const q=part(g,FO,az?AZ:GR[(n++)%4],jx,h+r*.45,jz);q.scale.set(r,r*(az?.7:.8),r*(.9+hs(x,z,6)*.2));
   if(az&&hs(x,z,7)<.6){const q2=part(g,FO,GR[n%4],jx+.4,h+r*.3,jz-.3);q2.scale.set(r*.7,r*.55,r*.7)}}
  for(const [tx,tz] of [[-170,-52],[-163,-8],[-158,24]]){const h=HM(tx,tz);part(g,cyl(.22,9,8),TRK,tx,h+4.5,tz);for(let k=0;k<11;k++){const a=k*2.3,rr=k%3?2.3:1.1,q=part(g,FO,LEAF,tx+Math.cos(a)*rr,h+9.5+(k%4)*1.1,tz+Math.sin(a)*rr);q.scale.setScalar(1.6+hs(k,tx,1)*.9)}}}
 // walking into it: the lining (a step up), then the planting (no further)
 for(let z=-80;z<50;z+=1){const zc=z+.5;for(const [P,y1] of [[LO,Y1+7/12],[SO,Y1+3.2]]){const xs=cuts(P,zc);for(let i=0;i+1<xs.length;i+=2)W.addPhys((xs[i]+xs[i+1])/2,zc,(xs[i+1]-xs[i])/2,.5,0,Y1,y1,y1>Y1+1?'planter':'floor')}}
 // ================= THE CANOPY (round 072a, the FINAL pass -- the user, 23:58: "canopy too thick / missing white frame at back / glass canopies covered / inconsistent
 // thickness of horizontal mullions (should all be the same) / posts go on the frame ... consider what you just did the rough draft") =================
 // SECTION (elevations; the user: its bottom level with the plaza spandrel's bottom, not as high as the spandrel, the skylights rising just above El 332):
 //   El 326'-9"  the FRAME's soffit: a beam 2'-4" wide round all four sides -- the posts stand under it (the photographs: the beam on the posts' line, the ceiling
 //               stepping up inside it)
 //   El 327'-3"  the ceiling, the skylights' wells open in it: 3 x 6, every strip between them the same 9" (the wells 11'-3" across the canopy x 9'-3" along it)
 //   El 330'-0"  the roof; round its edge on ALL four sides (the tower's too) a white coping 2'-0" wide, 9" high, standing 2" proud of the fascia; inside it the
 //               gutter, then the skylights' white platform (4") and a curb round each well
 //   El 330'-9"  the fascia's top: 4'-0" in all, a joint line across it (the photographs)
 //   the skylights: hipped glass on white bars from the curb to a rectangular top frame, a milky vent dome on it -- their tops El 333'
 // PLAN: the posts (1'-3" square) on the planter's lining, centred on the tower's centre seven west columns; the fascia 1'-0" beyond their outer faces (the
 //   photographs: the posts just inside the edge), 6'-0" beyond the end posts; its tower edge in front of the column covers, filling back to the spandrel in the six
 //   bays under it.  (The round 072 "reveal" was a solid slab at the fascia's joint: it capped every well -- "glass canopies covered".)
 const YC=E(326.75),YCL=YC+.5,YR=E(330),YF=E(330.75),XPc=XW-1-.635,XO=XPc-.625-1,Z0=-36,Z1=36,XI=-105.86,XB=-103.885,FW=2.33;
 const CXm=(XO+XI)/2,CX=[-18,-6,6,18].map(v=>CXm+v),CZ=[-30,-20,-10,0,10,20,30],WELL=[];
 const SG=.75;   /* (round 072a, the user 00:24: "these gaps between the skylights are still just much much too thick" -- the strips between the wells 9", room for the two rows of bulbs and no more: the wells 11'-3" x 9'-3") */
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)WELL.push([CX[i]+SG/2,CZ[j]+SG/2,CX[i+1]-SG/2,CZ[j+1]-SG/2]);
 const ring=r=>[[r[0],r[1]],[r[2],r[1]],[r[2],r[3]],[r[0],r[3]]],BRZ=mat('bronzeDark',0x35322e),DOME=mat('skyDome',0xf1f4f5),RVL=mat('canopyJoint',0xb9b5ac);
 const BP=[[XO,Z0],[XI,Z0]];for(let j=0;j<6;j++){const a=CZ[j]+1.75,b=CZ[j+1]-1.75;BP.push([XI,a],[XB,a],[XB,b],[XI,b])}BP.push([XI,Z1],[XO,Z1]);
 W.prism(BP,YCL,YR,{s:FAS,t:ROOF,b:SOF},{holes:WELL.map(ring),sub:false});                                             // the body: fascia, roof, ceiling; the wells lined white
 W.prism(ring([XO,Z0,XI,Z1]),YC,YCL,{s:FAS,b:SOF},{holes:[ring([XO+FW,Z0+FW,XI-FW,Z1-FW])],top:false,sub:false});      // the frame under its edge, all four sides
 W.prism(ring([XO-.17,Z0-.17,XI,Z1+.17]),YR,YF,FAS,{holes:[ring([XO+1.83,Z0+1.83,XI-2,Z1-1.83])],sub:false});          // the coping, all four sides
 // (round 072b, the user: "canopy missing bottom thicker portion of fascia. get rid of that random line" -- the photograph from above: the fascia's lower third stands
 // out past its upper face) the lower band, 1'-4" high, 3" proud, on the three open sides; no joint line
 {const P_=.25,HB=1.33;W.box(XO-P_,Z0-P_,XI,Z0,YC,YC+HB,FAS,{sub:false});W.box(XO-P_,Z1,XI,Z1+P_,YC,YC+HB,FAS,{sub:false});W.box(XO-P_,Z0,XO,Z1,YC,YC+HB,FAS,{sub:false})}
 W.prism(ring([CX[0]-.4,-30.4,CX[3]+.4,30.4]),YR,YR+.75,FRW,{holes:WELL.map(ring),bottom:false,sub:false});            // the skylights' curb: one white grid, 9" high, 9" between the wells
 // a bar between two points (square section t), into the merged group
 const bar=(a,b,t,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),L=d.length(),k=new T.Mesh(new T.BoxGeometry(L,t,t),m);k.position.copy(A).add(B).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),d.normalize());bl.add(k)};
 {const GV=[],DG_=new T.SphereGeometry(1,14,5,0,2*PI,0,PI/2);
  for(const w of WELL){
   const y0=YR+.75,y1=y0+1.9,cx=(w[0]+w[2])/2,cz=(w[1]+w[3])/2,hx=(w[2]-w[0])/2+.2,hz=(w[3]-w[1])/2+.2,rx=2.6,rz=1.7,B=[[cx-hx,cz-hz],[cx+hx,cz-hz],[cx+hx,cz+hz],[cx-hx,cz+hz]],Tp=[[cx-rx,cz-rz],[cx+rx,cz-rz],[cx+rx,cz+rz],[cx-rx,cz+rz]];
   for(let k=0;k<4;k++){const a=B[k],b=B[(k+1)%4],c=Tp[(k+1)%4],d=Tp[k],P3=(p,y)=>[p[0],y,p[1]],mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    GV.push(a[0],y0,a[1],b[0],y0,b[1],c[0],y1,c[1],a[0],y0,a[1],c[0],y1,c[1],d[0],y1,d[1]);                          // the pane
    bar(P3(a,y0+.05),P3(b,y0+.05),.14,FRW);bar(P3(a,y0),P3(d,y1),.14,FRW);bar(P3(d,y1),P3(c,y1),.14,FRW);          // base rail, hip, top frame
    for(const t of k%2?[.5]:[1/3,2/3])bar(P3(mix(a,b,t),y0),P3(mix(d,c,t),y1),.08,FRW)}                              // the glazing bars
   part(bl,DG_,DOME,cx,y1+.05,cz).scale.set(rx-.05,.72,rz-.05);part(bl,bx(2*rx+.1,.1,2*rz+.1),FRW,cx,y1,cz)}       // the vent dome on its frame
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(GV,3));gg.computeVertexNormals();const gm=new T.Mesh(gg,SKG);gm.renderOrder=2;scn.add(gm)}   // all the glass: one mesh
 // the marquee (the 08:51 frames): two staggered rows of bulbs round every well's rim -- four rows in each 2'-0" strip; LP-C1A ckt 3
 {const BG=new T.SphereGeometry(.075,5,3),yb=YCL-.07,row=(r,sp,ph)=>{const R=ring(r);for(let k=0;k<4;k++){const a=R[k],b=R[(k+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/sp);for(let i=0;i<n;i++){const t=(i+ph)/n;part(bl,BG,BULB,a[0]+(b[0]-a[0])*t,yb,a[1]+(b[1]-a[1])*t)}
    if(n)FIX.push({x:(a[0]+b[0])/2,y:yb-.08,z:(a[1]+b[1])/2,P:n*.45,len:L,o:Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?'x':'z',b:.35,cid:'lpc1a:3'})}};   /* (round 074: each side's bulbs one long source of light on the canopy's circuit) */
  WELL.forEach((w,k)=>row([w[0]-.19,w[1]-.19,w[2]+.19,w[3]+.19],.72,((k%6)+(k/6|0))%2?.5:0));
  row([CX[0]+SG/2-.56,-30+SG/2-.56,CX[3]-SG/2+.56,30-SG/2+.56],.72,.25)}   /* (the user's 08:51:37.8 frame: two staggered rows along the field's outer edge too) */   /* one row round each well: two staggered rows where wells meet (the 08:51 frames) */
 // the posts: under the frame, a cap plate at the head, a base plate on the lining; between them the wind screens (the photographs): a dark bronze frame -- a top
 // rail 8'-8" up, a bottom rail over the lining, a pair of mullions at the middle -- two lites a bay
 for(const z of CZ){W.box(XPc-.625,z-.625,XPc+.625,z+.625,Y1,YC-.12,FAS,{sub:false});W.box(XPc-.73,z-.73,XPc+.73,z+.73,YC-.12,YC,FAS,NP);W.box(XPc-.7,z-.7,XPc+.7,z+.7,Y1+.6,Y1+.72,FAS,NP);W.addPhys(XPc,z,.625,.625,0,Y1,YC,'wall')}
 for(let j=0;j<6;j++){const za=CZ[j]+.625,zb=CZ[j+1]-.625,zm=(za+zb)/2,yb=Y1+.72,yt=Y1+8.67;
  W.box(XPc-.07,za,XPc+.07,zb,yt-.24,yt,BRZ,NP);W.box(XPc-.07,za,XPc+.07,zb,yb,yb+.2,BRZ,NP);for(const zz of [za+.05,zm-.22,zm+.22,zb-.05])W.box(XPc-.055,zz-.05,XPc+.055,zz+.05,yb+.2,yt-.24,BRZ,NP);
  for(const [p,q] of [[za+.1,zm-.27],[zm+.27,zb-.1]])W.box(XPc-.015,p,XPc+.015,q,yb+.2,yt-.24,GLS,NP);W.addPhys(XPc,zm,.1,(zb-za)/2,0,Y1,yt,'glass')}
 // ================= THE SIGN (round 072a: "sign looks unfinished") =================
 // from the photographs of it and the user's close-ups of the plaza's: a maroon pylon 5'-0" x 1'-0", 19'-0" on a 1'-0" black plinth (20' in all, its top just above
 // El 332 on the mound); the upper 5'-2" a plain block; under it, on each face, the lettered panel -- 5'-4" wide (2" past the body each side), 9'-7" high, standing
 // 3 1/2" proud, its top edge capped lighter; the panel is a door: a hinge strip up its LEFT edge as you read it, opening right to left (E) onto a white-lined
 // cavity with three vertical fluorescent tubes; the lettering glows after dark.  The lettering as the close-ups: the yellow 1, the rule, World / Trade / Center,
 // the two tenant lines, the Port Authority's line.  NOT reproduced: the emblem low on the street sign's panel (the photographs do not read it)
 // (round 078) ONE builder for every pylon of this kind (the user: "1 and 2s match the style of 1s west street one. 6s is the USCH emblem"): this one on West
 // Street and the plaza's three (37_site.js).  draw(c, w, h, bg) letters a face; names = what its two panels are called
 const LET1=(num,l1,l2,l3)=>(c,w,h,bg)=>{if(bg){c.fillStyle='#6c1d22';c.fillRect(0,0,w,h)}else c.clearRect(0,0,w,h);const k=w/385;c.textBaseline='alphabetic';
   c.fillStyle='#f2c418';c.font='bold '+(250*k)+'px Arial';c.textAlign='right';c.fillText(num,128*k,292*k);c.fillStyle='#f6f4ee';c.fillRect(142*k,106*k,4*k,190*k);
   c.textAlign='left';c.font='bold '+(64*k)+'px Arial';for(const [t,y] of [['World',160],['Trade',226],['Center',290]])c.fillText(t,154*k,y*k);
   c.font='bold '+(17.5*k)+'px Arial';c.fillText(l1||'',154*k,372*k);c.fillText(l2||'',154*k,396*k);c.font='italic '+(12.5*k)+'px Arial';c.fillText(l3||'',154*k,426*k);
   c.font='bold '+(19*k)+'px Arial';c.fillText('THE PORT AUTHORITY OF NY & NJ',22*k,522*k)};
 function pylon(sx,sz,N,sy,LET,key,names,what){const SIGN={open:[0,0],t:[0,0]};const s=grp(sx,sy,sz,N),sp=grp(sx,sy,sz,N),bw=5,bd=1,b0=1,H=19,P0=4.2,P1=13.8,pw=5.33,pt=.29,PH_=P1-P0,ym=b0+(P0+P1)/2,BLK=mat('signPlinth',0x1b1b1d);
  part(s,bx(bw+.5,b0,bd+.5),BLK,0,b0/2,0);part(s,bx(bw,P0,bd),MAR,0,b0+P0/2,0);part(s,bx(bw,H-P1,bd),MAR,0,b0+(P1+H)/2,0);   // plinth; the body under and over the panels
  part(s,bx(bw-.24,PH_,.2),MAR,0,ym,0);for(const e of [-1,1])part(s,bx(.12,PH_,bd),MAR,e*(bw/2-.06),ym,0);                    // between: a web and the two edges -- the cavities
  for(const sd of [-1,1]){part(s,bx(bw-.3,PH_-.1,.02),REFL,0,ym,sd*.12);for(const tx of [-1.5,0,1.5]){part(s,cyl(.055,PH_-.9,10),TUBE,tx,ym,sd*.3);for(const ty of [P0+.35,P1-.35])part(s,bx(.2,.2,.14),BLK,tx,b0+ty,sd*.27)}}
  const FT=texMat(key,canvasTex(1040,1880,(c,w,h)=>LET(c,w,h,true))),GL_=new T.MeshBasicMaterial({map:canvasTex(1040,1880,(c,w,h)=>LET(c,w,h,false)),transparent:true,depthWrite:false,opacity:0});SIGN.glow=GL_;
  s.updateMatrixWorld(true);const wp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(s.matrixWorld),nW=nOf(s);
  SIGN.pv=[1,-1].map((sd,i)=>{const pv=new T.Group();pv.position.set(-sd*pw/2,b0,sd*bd/2);sp.add(pv);const X=sd*pw/2;                // hinged on the reader's left
   part(pv,bx(pw,PH_-.09,pt),MAR,X,(P0+P1)/2-.045,sd*pt/2);part(pv,bx(pw+.03,.09,pt+.03),MAR2,X,P1-.045,sd*pt/2);part(pv,bx(.05,PH_-.09,.06),MAR2,-sd*.035,(P0+P1)/2-.045,sd*(pt-.04));   // the panel, its cap, the hinge strip
   for(const [m_,dz] of [[FT,.004],[GL_,.009]]){const f=new T.Mesh(new T.PlaneGeometry(pw-.13,PH_-.2),m_);f.position.set(X,(P0+P1)/2-.05,sd*(pt+dz));if(sd<0)f.rotation.y=PI;pv.add(f)}
   const c=wp(0,ym,sd*(bd/2+pt+.1)),nm=names[sd>0?0:1];INTER.push({p:c,r:1.4,n:nW.clone().multiplyScalar(sd),label:()=>(SIGN.t[i]?'close':'open')+' '+(what||'the sign')+'\'s '+nm+' panel',use:()=>{SIGN.t[i]=SIGN.t[i]?0:1;AUD.click(c)},ok:()=>true,far:7});
   return pv});
  KIT.take(s);W.addPhys(sx,sz,(bw+.5)/2,(bd+.5)/2+.3,Math.atan2(N[0],N[1]),sy,sy+b0+H,'wall');
  ELEC.anims.push({step:dt=>{for(let i=0;i<2;i++){const tg=SIGN.t[i];if(SIGN.open[i]!=tg){SIGN.open[i]=tg>SIGN.open[i]?Math.min(tg,SIGN.open[i]+dt*.8):Math.max(tg,SIGN.open[i]-dt*.8);SIGN.pv[i].rotation.y=-1.75*SIGN.open[i]}}
   const h=clk/3600,day=h<12?Math.min(1,Math.max(0,(h-6.75)/.25)):1-Math.min(1,Math.max(0,(h-18.75)/.25));GL_.opacity=.85*(1-day)}});return SIGN}
 const SIGN=pylon(-158.3,-30.5,[0,-1],HM(-158.3,-30.5)-.4,LET1('1','Windows On The World','107th Floor Restaurant','EMPIRE BLUECROSS BLUESHIELD'),'signFace2',['north','south']);   /* (the tubes are on a photocell: lit at night) */
 // ================= THE WALK'S PLANTERS (round 072a: "ignored layout of planters" -- the user's Minecraft views and the photographs) =================
 // big round precast tubs (exposed aggregate, 5'-6" across, 2'-6" high: the photographs -- clipped shrubs, white and pink flowers at the rim) in ONE row that follows
 // the sidewalk's curb, their centres 8'-0" in from it, 10'-0" apart: five north of the canopy round the curve, seven under it on the tower's column lines, nine
 // south of it -- round the curve and on along West Street's walk.  ASSUMED: the 8'-0" (the photographs: people pass between the tubs and the curb)
 {const POTM=mat('potAggregate',0xffffff,TX.plaster(256,[190,180,160],10),5),FL=mat('potFlowers',0xf3efe6),R=2.75,
   POT=lathe([[0,0],[2.45,0],[2.5,.08],[R-.05,2.38],[R,2.44],[R,2.5],[R-.3,2.5],[R-.36,2.3],[0,2.3]],28);
  const PATH=EC.concat([[-110.28,174.52]]),acc=[0];for(let k=0;k+1<PATH.length;k++)acc.push(acc[k]+Math.hypot(PATH[k+1][0]-PATH[k][0],PATH[k+1][1]-PATH[k][1]));
  const at=s_=>{let k=0;while(k+2<PATH.length&&acc[k+1]<s_)k++;const a=PATH[k],b=PATH[k+1],L=acc[k+1]-acc[k],t=(s_-acc[k])/L,dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return[a[0]+(b[0]-a[0])*t+dz*8,a[1]+(b[1]-a[1])*t-dx*8]};
  const iS=PATH.findIndex(p=>Math.abs(p[0]-XE)<1e-6&&Math.abs(p[1]+36)<1e-6),sA=acc[iS]+6;                              // the arc length of z -30 on the straight curb
  for(let k=-5;k<=15;k++){const [x,z]=at(sA+k*10);if(inPoly(DRV,x,z)||dEdgeP(x,z)<R+.5)continue;part(g,POT,POTM,x,Y1,z);part(g,cyl(R-.34,.02,24),SOIL,x,Y1+2.31,z);
   const tall=(k&1)==0;{const q=part(g,FO,GR[(k+8)%4],x,Y1+2.3+(tall?1.05:.6),z);q.scale.set(tall?1.9:1.6,tall?1.35:.8,tall?1.9:1.6)}
   for(let j=0;j<4;j++){const a=j*1.57+k,q=part(g,FO,GR[(k+j+9)%4],x+Math.cos(a)*.95,Y1+2.3+(tall?.7:.5),z+Math.sin(a)*.95);q.scale.set(1,tall?.9:.6,1)}
   for(let j=0;j<16;j++){const a=j*.3927+k*.2,q=part(g,FO,(j+k)%3?FL:AZ,x+Math.cos(a)*2.05,Y1+2.42,z+Math.sin(a)*2.05);q.scale.set(.3,.22,.3)}
   W.addPhys(x,z,R,R,0,Y1,Y1+2.5,'planter')}}
 KIT.take(g);KIT.take(bl);
 return{XC,XE,XW,DRV,ISL,SIGN,HM,pylon,LET1}})();
