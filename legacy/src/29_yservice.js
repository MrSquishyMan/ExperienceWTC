// ---------------------------------------------------------------------------------------------------------------
// THE SERVICE LEVEL (B1), El 294'-0" (round 073; the user, 2026-11-17 05:24: "go ahead and do B1 ... the walls of b1 are white tiles with black rails along the
// walls at waist height and black floor trim. that's in the main areas / corridors. rest is CMU i think ... FE-5 is the newer vertical door freight elevator for
// b1-b3"; 05:27: "that does mean elevators and stairs too. j1 thru j3 have photos in the elevator manual").  What each sheet says: docs/b1_notes.md.
//   E-A-7   (lighting and power, service level, 1967): the structure -- the perimeter's box columns at 10'-0" on the +-103.7' line, the core's shafts and pits,
//           the corridors, the substation, the pump room with STAIR J-4 in its north side, CELLAR STAIR #3, the J cars' lobby north of the wall, STAIR K-1 and its
//           vestibule outside the west wall -- and the fixtures / circuits
//   the 2001 CAD plans (the user's photographs; the colour one registered to E-A-7 within 0.6', the labelled one read for its labels): the partitions, the doors
//           and their swings, and what each room was by then.  The model was drawn over them and every area re-read (docs/b1_notes.md, "the overlay check")
//   E-A-72  substation SS-PA (transformers, network protectors, switchboards SPAL / SPAR, load center LCAL, the emergency power center EPC-SLA)
//   L-J-2   elevators J1 - J3 (29_ylobby.js gives them their hoistways; 31_elev.js runs them)
// Built: everything inside the tower's walls at this level, the J cars' lobby and hoistways, stair K-1's vestibule and first flights, stair J-4's.  The corridors
// and the other main areas in white tile with a black base and a black rail at 3'-0"; the rooms concrete block.  A TRACED floor (11_light.js): its lights are on
// LPC-SLA (normal) and ERPC-1A (emergency) -- 29_yservice.js's second half wires them from the substation.
// Kept locked (what is behind is not built): the elevator pits' doors on the main corridor, the core's closets, TEL. CLOS., the doors in the perimeter to what
// stands outside it.  NOT built: stair J-4's flights down; marks on the 2001 plan whose meaning is not known (beside the south-west pair; three bars in the
// south-west alcove; a door on the room north of the two south shafts).
// Round 073b (the user's answers, 2026-11-17 11:36 - 11:44; docs/phase3_plan.md): the junction's pair opening west; the ceilings (main corridor 9'-0", the other
// corridors 9'-6", the east hall and the rooms open to the structure); stair K-1 to his marked-up plan; the south-west's diagonals as the 2001 plan draws them;
// the stock rooms' cages; the pump room from the plumbing plan; the entrances matte black with white stickers; every outside corner of two partitions whole.
// ASSUMED: door widths; the toilets' fixtures and the south-west toilet's door; K-1's vestibule doors (read from the marks), its hall's ceiling, the corridor's
// south end; the cages' height / posts / mesh and their openings without gates; the pump room's pipe heights and pump shapes; the tile's size
// ---------------------------------------------------------------------------------------------------------------
const B1=(()=>{const M=MAT,{Y1}=BASE,Y=FY(-1),YT=Y1-.33,H=YT-Y,HC=9,NP={phys:false,sub:false},PC=M.paintCore||M.paint,PL=103.7,PI_=103.2,PO=104.2;
 const TILE=mat('b1Tile',0xffffff,TX.tile(256,3,[238,238,232],[176,176,170],.05,4),2),BLK=mat('b1Black',0x19191b),
  CMU=mat('cmu',0xffffff,TX.paint(256,256,(u,v,x,y)=>{const r=Math.floor(v*4),fu=(u*2+(r%2)*.5)%1,fv=(v*4)%1,n=(TX.hash(x,y,31)-.5)*16+(TX.fbm(u*9,v*9,9,3,32)-.5)*14;
   return fu<.028||fv<.055?[148+n*.4,148+n*.4,144+n*.4]:[178+n,178+n,172+n]}),2.667),
  FLR=mat('b1Floor',0xffffff,TX.concrete(256,[120,121,118]),6),CLG=M.ceilTile;
 const FIN={T:[[.5,BLK],[2.9,TILE],[3.4,BLK],[H,TILE]],C:CMU,P:PC,K:M.concrete};
 const ROOMS=[],CORR=[],DOORSPEC=[];
 // ---- a partition: H(z, x0, x1, north face, south face, openings) / V(x, z0, z1, east face, west face, openings); an opening {d: its centre along the wall
 //      (absolute), w, to: the side the leaf opens toward ('n' 's' 'e' 'w'), hg: 'lo' | 'hi' (the hinge's end), pair, st: style, panic, lock: a door that is not
 //      opened (what is beyond it is not built), open: no door}.  A tile face gets its rail standing 1" proud between the openings
 const rail=(ax,c,a,b,dir)=>{if(b-a<.3)return;const d=.085,y0=Y+2.95,y1=Y+3.35;if(ax=='x')W.box(a,c,b,c+dir*d,y0,y1,BLK,NP);else W.box(c,a,c+dir*d,b,y0,y1,BLK,NP)};
 // (round 073b) the partitions are noted first and built together (flush): where two of them end at one point -- an L corner, a bend -- each is run on to
 // the line where their outer faces meet, so the outside of the corner is whole (round 073 built each to the other's centreline: a 4" notch stood open at
 // every outside corner); a partition may run in any direction (the 2001 plan's diagonals in the south-west: DW)
 const PARTS=[],part_=(a,b,fp,fm,ops,o)=>{PARTS.push({a,b,fp,fm,o:o||{},ops:(ops||[]).map(q=>{const k=q.open?'open':q.elev?'elev':q.pair?'pair':'door',w=q.w||(q.pair?6:3);
   return{q,c:q.c,hw:w/2+(q.open?0:.32),w:Object.assign({type:k,w,h:q.h||7,hinge:q.hg=='hi'?1:-1,swing:q.sw,style:q.st,panic:q.panic,inside:q.ins,car:q.elev,face:q.face,blk:k=='elev'},q.x||{})}})})};
 const flush=()=>{const L=PARTS.splice(0),ends=[],d=.085;
  L.forEach((p,i)=>{const dx=p.b[0]-p.a[0],dz=p.b[1]-p.a[1],l=Math.hypot(dx,dz);p.i=i;p.L=l;p.u=[dx/l,dz/l];p.n=[p.u[1],-p.u[0]];p.t=p.o.t||.67;p.y1=p.o.y1||YT;p.e=[0,0];p.out=[0,0];p.lead=[0,0];
   ends.push({p,k:0,P:p.a,d:[-p.u[0],-p.u[1]]},{p,k:1,P:p.b,d:p.u})});
  for(const e of ends){const m=ends.filter(q=>q.p!==e.p&&Math.abs(q.P[0]-e.P[0])<.02&&Math.abs(q.P[1]-e.P[1])<.02);if(m.length!=1||e.p.o.raw||m[0].p.o.raw)continue;
   const q=m[0],cr=e.d[0]*q.d[1]-e.d[1]*q.d[0];if(Math.abs(cr)<.2||Math.abs(e.p.y1-q.p.y1)>.01||e.p.y1<YT-.01)continue;
   const si=Math.sign(-(e.p.n[0]*q.d[0]+e.p.n[1]*q.d[1])),sj=Math.sign(-(q.p.n[0]*e.d[0]+q.p.n[1]*e.d[1]));                       /* (each one's inner side: where the other's body is) */
   const Oi=[e.P[0]-si*e.p.n[0]*e.p.t/2,e.P[1]-si*e.p.n[1]*e.p.t/2],Oj=[q.P[0]-sj*q.p.n[0]*q.p.t/2,q.P[1]-sj*q.p.n[1]*q.p.t/2],l=((Oj[0]-Oi[0])*q.d[1]-(Oj[1]-Oi[1])*q.d[0])/cr;
   if(l<0||l>1)continue;e.p.e[e.k]=l;e.p.out[e.k]=-si;e.p.lead[e.k]=e.p.i<q.p.i?1:0}
  for(const p of L){const [ea,eb]=p.e,A=[p.a[0]-p.u[0]*ea,p.a[1]-p.u[1]*ea],B=[p.b[0]+p.u[0]*eb,p.b[1]+p.u[1]*eb],ry=Math.atan2(-p.u[1],p.u[0]),so=p.ops.slice().sort((x,y)=>x.c-y.c),n0=DOORS.length,h0=HWD.length;
   wall({a:A,b:B,t:p.t,y0:Y,y1:p.y1,mp:FIN[p.fp],mm:FIN[p.fm],ops:so.map(x=>Object.assign({},x.w,{c:x.c+ea})),tag:'wall',base:false,entRet:p.o.entRet,butta:ea>0||p.o.butta,buttb:eb>0||p.o.buttb});
   let di=n0;for(const x of so){const q=x.q;if(q.open||q.elev)continue;for(let k=0;k<(q.pair?2:1);k++){const dr=DOORS[di++];if(!dr)continue;if(q.lock){dr.lock=q.lock}if(q.ss)dr.g.traverse(m=>{if(m.material===M.doorTenant)m.material=M.steel})}}
   for(let i=h0;i<HWD.length;i++)if(!LIFTS[HWD[i].car])HWD[i].car='b1:'+HWD[i].car;
   // the rails on a tile face, clear of the openings (an opening has no frame: the rail runs to its edge); round an outside corner the first of the two runs on by its own depth
   for(const sg of [1,-1]){if((sg>0?p.fp:p.fm)!='T')continue;const iv=[];let s=p.out[0]==sg?(p.lead[0]?-d:0):ea;for(const x of so){iv.push([s,x.c+ea-x.hw]);s=x.c+ea+x.hw}iv.push([s,p.out[1]==sg?ea+p.L+eb+(p.lead[1]?d:0):ea+p.L]);
    for(const [s0,s1] of iv){if(s1-s0<.3)continue;const m=(s0+s1)/2,k=sg*(p.t/2+d/2);W.obox(A[0]+p.u[0]*m+p.n[0]*k,A[1]+p.u[1]*m+p.n[1]*k,s1-s0,d,ry,Y+2.95,Y+3.35,BLK,NP)}}}};
 const HWr=(z,x0,x1,fN,fS,ops,o)=>part_([x0,z],[x1,z],fN,fS,(ops||[]).map(q=>Object.assign({},q,{c:q.d-x0,sw:(q.to=='n'||q.to=='w')?1:-1})),o),
  VWr=(x,z0,z1,fE,fW,ops,o)=>part_([x,z0],[x,z1],fE,fW,(ops||[]).map(q=>Object.assign({},q,{c:q.d-z0,sw:(q.to=='n'||q.to=='w')?-1:1})),o);
 // a partition in any direction: DW(a, b, the finish on its +n side (n = (uz, -ux): the left hand walking a -> b ... z runs south), the other side's, openings {c: the centre's
 // distance from a, to: 'p' | 'm' (the side the leaf opens toward)})
 const DW=(a,b,fP,fM,ops,o)=>part_(a,b,fP,fM,(ops||[]).map(q=>Object.assign({},q,{sw:q.to=='p'?1:-1})),o);
 let HW=HWr,VW=VWr;
 // ---- a tile finish on a solid's face (the plane at c, from a to b, facing dir): the base, the tile, the rail
 const tileFace=(ax,c,a,b,dir,y1,ext)=>{if(b-a<.05)return;const d=.045,sk={phys:false,sub:false,skip:ax=='x'?(dir>0?'n':'s'):(dir>0?'w':'e')},e=ext||[0,0],
   B_=(y0,yb,m,dd)=>{const a_=a-(e[0]?dd||d:0),b_=b+(e[1]?dd||d:0);if(ax=='x')W.box(a_,c,b_,c+dir*(dd||d),y0,yb,m,sk);else W.box(c,a_,c+dir*(dd||d),b_,y0,yb,m,sk)};   /* (ext: an end at an outside corner runs on by the band's own thickness -- the solid's edge showed between the two faces) */   /* (its back, on the solid: not built) */
  B_(Y,Y+.5,BLK);B_(Y+.5,Y+2.9,TILE);B_(Y+2.9,Y+3.4,BLK,.13);B_(Y+3.4,y1||YT,TILE)};
 const solids=[];const mass=(r,m)=>{solids.push(r);W.box(r[0],r[1],r[2],r[3],Y,YT,m||CMU,{tag:'wall',sub:false})};
 // ================= the floor (open at the hoistways that run on down) and the perimeter
 const RUNS=['CE 17','CE 6','FE 50'].filter(id=>LIFTS[id]).map(id=>LIFTS[id].shaft),FE5=[75.6,-19.5,89.3,-10.4];
 for(const r of rectMinus(-PO,-PO,PO,PO,RUNS.map(q=>[q[0]-.3,q[1]-.3,q[2]+.3,q[3]+.3]).concat([FE5])))W.box(r[0],r[1],r[2],r[3],Y-.5,Y,{s:M.concrete,t:FLR,b:M.concrete},{tag:'floor',sub:false});
 // the perimeter wall between the box columns (10'-0" o.c.; E-A-7), its doors: the J cars' lobby (north); the truck dock (east); on the west the opening to
 // stair K-1's vestibule (E-A-7) and the 2001 plan's two pairs to what stands outside the wall (not built); stair J-4's door on north (to what is outside: not built)
 const col=(x,z,s)=>W.box(x-s,z-s,x+s,z+s,Y,YT,M.concrete,{tag:'column',sub:false});
 for(let k=-9;k<=9;k++){col(k*10,-PL,1.4);col(k*10,PL,1.4);col(-PL,k*10,1.4);col(PL,k*10,1.4)}for(const sx of [-1,1])for(const sz of [-1,1])col(sx*PL,sz*PL,1.4);
 for(let x=-90;x<=90;x+=20)if(x!=30)col(x,-73,1.25);col(30.2,-72.8,1.3);for(const x of [-90,-70,-50,-30,-10,10,30,50,70.6])col(x,72.8,1.1);col(-90.3,-40.2,1.1);col(90.5,-40,1.1);   // (the inner rows: E-A-72's 1101 .. 1105 at z -73, the 2001 plan's squares)
 const PD={n:[{d:15.3,pair:true,w:6,to:'s',panic:false},{d:76.75,w:3,to:'s',hg:'lo',lock:'stair J-4 to the north (not built)',ss:true}],
  w:[{d:15.4,pair:true,w:5.4,to:'e',lock:'west of the tower (not built)',ss:true},{d:54.75,pair:true,w:5.4,to:'w',lock:'west of the tower (not built)',ss:true},{d:64.885,open:true,w:6.37,h:8}],
  e:[{d:-15,pair:true,w:6,to:'e',lock:'TRUCK DOCK (not built)',ss:true}],s:[]};
 HW(-PL,-PO,PO,'K','C',PD.n,{t:1});HW(PL,-PO,PO,'C','K',PD.s,{t:1});VW(-PL,-PL+.5,PL-.5,'C','K',PD.w,{t:1});VW(PL,-PL+.5,PL-.5,'K','C',PD.e,{t:1});
 // the tile on the perimeter's face along a corridor, clear of its doors
 const PT=(side,a,b)=>{let s=a;const G=PD[side].map(q=>{const m=q.open?0:.32;return[q.d-(q.w||3)/2-m,q.d+(q.w||3)/2+m]}).sort((p,q)=>p[0]-q[0]);
  for(const [g0,g1] of G.concat([[b,b]])){const e=Math.min(b,g0);if(e-s>.05){if(side=='n')tileFace('x',-PI_,s,e,1);else if(side=='s')tileFace('x',PI_,s,e,-1);else if(side=='w')tileFace('z',-PI_,s,e,1);else tileFace('z',PI_,s,e,-1)}s=Math.max(s,g1)}
  // the box columns that stand out of the wall into the corridor: tiled on their three faces like the wall
  const f=PL-1.4;for(let k=-9;k<=9;k++){const c=k*10;if(c-1.4<a-.01||c+1.4>b+.01)continue;
   if(side=='n'){tileFace('x',-f,c-1.4,c+1.4,1);tileFace('z',c-1.4,-PI_,-f,-1,0,[0,1]);tileFace('z',c+1.4,-PI_,-f,1,0,[0,1])}else if(side=='s'){tileFace('x',f,c-1.4,c+1.4,-1);tileFace('z',c-1.4,f,PI_,-1,0,[1,0]);tileFace('z',c+1.4,f,PI_,1,0,[1,0])}
   else if(side=='w'){tileFace('z',-f,c-1.4,c+1.4,1);tileFace('x',c-1.4,-PI_,-f,-1,0,[0,1]);tileFace('x',c+1.4,-PI_,-f,1,0,[0,1])}else{tileFace('z',f,c-1.4,c+1.4,-1);tileFace('x',c-1.4,f,PI_,-1,0,[1,0]);tileFace('x',c+1.4,f,PI_,1,0,[1,0])}}};
 // ================= the core's solids: every shaft, pit and closet that is closed at this level.  Its faces here: the closets' wall on the north (z -43.3:
 //      E-A-7), the pits' wall on the south (z 37.75); the corridors, the rooms and the three running hoistways cut out
 const CE17=LIFTS['CE 17'].shaft,CE6=LIFTS['CE 6'].shaft,FE50=LIFTS['FE 50'].shaft,ex=(r,d)=>[r[0]-d,r[1]-d,r[2]+d,r[3]+d],ZN=-43.3,ZS=37.75;
 const LB={C:[-57.33,-49.25],D:[-31.08,-22.42],B:[23,31.08],A:[49.25,57.33]};   // the local banks' lobbies over (A-AB-251's dimension string): here two rooms and two toilets, a stub of corridor to each
 const ZW={C:-7.25,D:-7.25,B:-8.25,A:-8.25};                                     // the wall across each stub (the 2001 plan)
 // doors that are kept locked on the core's faces (what is behind is a pit or a closet that is not built): [the face's z, x, width, pair, label]
 const LK=[[23.25,-64.4,3.5,0,'ELEV. PIT'],[23.25,-49.5,3,0,'ELEV. PIT'],[23.25,-37.8,3,0,'ELEV. PIT'],[23.25,27.1,3,0,'ELEV. PIT'],[23.25,43.5,3,0,'ELEV. PIT'],[23.25,51.5,3,0,'ELEV. PIT'],
  [ZN,20.25,3,0,'CLOSET'],[ZN,31.6,3,0,'CLOSET'],[ZN,52.5,5,1,'CLOSET'],[ZN,-10.6,3,0,'CLOSET']];
 const VOID=[[-3,ZN,2.8,ZS],[-67.5,7.25,67.5,23.25],[-13.75,-24.07,-3,-13.3],ex(CE17,.3),[FE50[0]-.3,FE50[1]-.3,FE50[2]+.3,7.25],[CE6[0]-.3,23.25,CE6[2]+.3,CE6[3]+.3],
  [4.6,-2.6,10.4,7.25],[2.8,-23.9,12.6,-4.5],[3.99,23.25,23.5,23.75]].concat(Object.values(LB).map(q=>[q[0],-22,q[1],7.25]),
  ['PE 12','PE 13','PE 14','PE 15','PE 16','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23'].filter(id=>LIFTS[id]).map(id=>LIFTS[id].shaft.slice()),   // (the shuttles' pits under the lobby: 29_ybase.js lays their floors; these solids are their walls)
  LK.map(([z,x,w])=>z>0?[x-w/2-.9,z,x+w/2+.9,z+.5]:[x-w/2-.9,z,x+w/2+.9,z+.5]));
 for(const r of rectMinus(-67.5,ZN,67.5,ZS,VOID))mass(r);
 for(const [z,x,w,pr,l] of LK){const q={d:x,w,to:'n',hg:'lo',lock:l,ss:true};if(pr)q.pair=true;HW(z+.25,x-w/2-.9,x+w/2+.9,z>0?'T':(x<-5?'C':'T'),'K',[q],{t:.5})}
 for(const x of [FE50[0]-.3,FE50[2]]){mass([x,7.05,x+.3,7.25],M.concrete)}for(const x of [CE6[0]-.3,CE6[2]])mass([x,23.25,x+.3,23.45],M.concrete);   // (beside the running cars' entrance walls: their pits' side walls stop short of the corridor's face)
 mass([2.8,-49.5,11.45,ZN]);mass([-5,-49.5,-3,ZN]);mass([-70,-38.3,-67.5,-30]);                                                    // TEL. CLOS. (the 1967 primary pull chamber) north of the core's face, the chase west of the corridor, the shaft on the core's west face
 mass([-67.5,ZS,-60.3,43.5]);mass([-46.8,ZS,-39.7,43.9]);mass([-26,ZS,-11.5,45.3]);mass([2.8,ZS,26,44.3]);mass([45.4,ZS,47.6,43.8]);mass([61.7,ZS,67.5,43.5]);   // the shafts and columns on the core's south face
 // ================= the corridors and the other main areas (tile; a hung ceiling) and what each is
 const C_=(n,r,ax,c1,c2,o)=>{CORR.push(Object.assign({n,r,ax,c1,c2},o||{}))};
 C_('C2',[12.1,-PI_,17.97,-53],'z','lpcsla:3','erpc1a:13');C_('CN',[17.97,-PI_,70.97,-97.73],'x','lpcsla:3','erpc1a:13');
 C_('JN',[-5,-55.45,11.45,-49.5],'x','lpcsla:3','erpc1a:15',{nl:1});C_('C3',[11.95,-53,67.5,ZN],'x','lpcsla:5','erpc1a:14');
 C_('C4n',[-3,-49.5,2.8,7.25],'z','lpcsla:3','erpc1a:8');C_('AL',[-13.75,-24.07,-3,-13.6],'x','lpcsla:3','erpc1a:10',{nl:1});
 C_('C5',[-66.9,7.25,67.25,23.25],'x','lpcsla:1','erpc1a:7',{sp:11.5,or:'z',hc:9});C_('C4s',[-3,23.25,2.8,50.17],'z','lpcsla:1','erpc1a:12');
 for(const k in LB)C_('S'+k,[LB[k][0],ZW[k]+.335,LB[k][1],7.25],'z','lpcsla:9','erpc1a:9',{nl:1});
 C_('V1',[-77.07,12.33,-67.5,18.47],'x','lpcsla:11','erpc1a:1',{nl:1});C_('WV',[-PI_,12.33,-77.73,18.47],'x','lpcsla:11','erpc1a:1');C_('WS',[-PI_,18.47,-97.98,68.07],'z','lpcsla:11','erpc1a:3');
 C_('CX',[-97.98,52.03,-78.6,57.07],'x','lpcsla:11','erpc1a:3');
 C_('NH',[67.5,-53,PI_,7.25],'g','lpcsla:5','erpc1a:16',{gx:[71.2,93,99.5],hc:10.5,noc:1});C_('NH2',[67.55,7.25,PI_,23.25],'g','lpcsla:5','erpc1a:16',{gx:[76,88,98],hc:10.5,noc:1});C_('NH3',[79.63,23.25,PI_,26.97],'x','lpcsla:5','erpc1a:16',{hc:10.5,nl:2,noc:1});
 C_('C6a',[71.63,43.88,78.97,72.47],'z','lpcsla:13','erpc1a:5');C_('C6b',[71.63,73.13,78.97,PI_],'z','lpcsla:13','erpc1a:5');
 C_('EL1',[79.63,27.63,91.2,47.42],'g','lpcsla:13','erpc1a:5',{gx:[85.4],hc:9.5});C_('EL2',[92.4,27.63,PI_,47.42],'g','lpcsla:13','erpc1a:5',{gx:[97.8],hc:9.5});
 C_('LOB',[79.63,48.08,PI_,78.3],'g','lpcsla:13','erpc1a:5',{gx:[85.5,97],hc:9.5});C_('LOBs',[79.63,78.3,91,80.97],'x','lpcsla:13','erpc1a:5',{hc:9.5,nl:1});C_('SV',[79.63,81.63,90.4,PI_],'g','lpcsla:13','erpc1a:5',{gx:[85],hc:9.5});
 // ================= partitions and doors (the 2001 plan, registered to E-A-7).  NORTH of the core
 VW(11.7,-PI_,-55.8,'T','C',[{d:-87.2,pair:true,w:6,to:'e',ss:true},{d:-79.2,w:3,to:'w',hg:'hi',ss:true}],{t:.8});               // the substation's east wall: a pair opening out to the corridor and a single door south of it
 VW(11.7,-55.8,-49.5,'T','T',[{d:-52.5,pair:true,w:5,to:'w'}],{t:.5});VW(11.7,-49.5,ZN,'T','K',[{d:-46.3,w:3,to:'e',hg:'hi',lock:'TEL. CLOS.',ss:true}],{t:.5});  // the partition between the junction and the north corridors: double doors opening west (the user, round 073b: "not sure why the newer plan didn't show them"); TEL. CLOS.'s door
 VW(18.3,-97.4,-53.4,'C','T',[{d:-87.6,w:3,to:'e',hg:'hi'}]);                                                                   // C2's east wall: the UPS room's door
 HW(-97.4,18.3,71.3,'T','C',[]);                                                                                                // the north corridor's south wall
 HW(-55.8,-6,11.7,'C','T',[{d:.1,pair:true,w:6,to:'n'}],{t:.7});VW(-5.35,-55.8,ZN,'T','C',[],{t:.7});                             // the junction: the unoccupied room's doors on its north, the thick wall on its west
 VW(-6,-72.5,-55.8,'C','C',[{d:-64,open:true,w:4,h:7}],{t:.5});                                                                 // the unoccupied room (253 sq ft): open to the field offices on its west
 HW(-72.5,-PI_,-69.5,'C','C',[{d:-79.5,w:3,to:'s',hg:'lo',ss:true}]);VW(-69.5,-90.5,-72.5,'C','C',[]);                           // the fan room: its door south to the field offices, its east wall
 HW(-90.5,-69.5,-51.5,'C','C',[{d:-55.5,w:3,to:'s',hg:'lo',ss:true}]);VW(-60,-PI_,-90.5,'C','C',[]);                             // the A.C. transfer plenum (E-A-7) north of the bay, its door, the 2001 partition in it
 VW(-51.5,-PI_,-72.5,'C','C',[{d:-77.5,w:3,to:'e',hg:'hi',ss:true}],{t:.8});HW(-72.5,-51.5,11.7,'C','C',[],{t:.8});               // the substation's west wall (its door from the bay), its south wall
 mass([-PI_,-PI_,-69.5,-90.5]);mass([-20.5,-PI_,-3,-97.4]);mass([97,-PI_,PI_,-58]);mass([90.3,-PI_,97,-97.07]);mass([97,-58,PI_,-53.8]);   // the north-west shafts (open to below), the A.C. shaft in the substation, the east wall's shafts, the closet at the pump room's corner
 HW(-43,-PI_,-67.5,'C','C',[]);                                                                                                 // the field offices' south wall west of the core
 // American Building Maintenance's block (x 18.3 .. 59.4): the security system's UPS room, the room south of it, the main room, the hall, two vendors' rooms, an alcove
 HW(-84.8,18.3,31.1,'C','C',[]);VW(31.1,-97.4,-74.1,'C','C',[{d:-86.9,w:3,to:'w',hg:'hi'},{d:-75.75,w:3,to:'w',hg:'hi'}]);HW(-73.4,18.3,28.9,'C','C',[]);
 HW(-77.8,31.1,59.4,'C','C',[{d:55.4,pair:true,w:6,to:'n'}]);mass([50,-97.07,54.5,-93.2]);
 HW(-66.1,18.3,39.4,'C','C',[{d:27.6,w:3,to:'s',hg:'hi'},{d:31.9,w:3,to:'s',hg:'lo'}]);VW(29.75,-66.1,-53.4,'C','C',[]);VW(39.4,-66.1,-53.4,'C','C',[]);VW(51.6,-64.75,-53.4,'C','C',[]);
 HW(-53.4,18.3,59.4,'C','T',[{d:46.1,w:3,to:'n',hg:'hi'},{d:55.9,pair:true,w:5.4,to:'n'}],{t:.8});VW(59.4,-97.4,-53.4,'C','C',[],{t:.8});
 // the pump room (x 59.8 .. 96.6), stair J-4's enclosure in its north side (E-A-7), its door at the south-east; the closet's door beside it
 HW(-53.4,59.4,PI_,'C','T',[{d:95,w:3,to:'n',hg:'hi',ss:true},{d:100.4,w:3,to:'n',hg:'lo',lock:'CLOSET',ss:true}],{t:.8});mass([59.8,-58.2,65.6,-53.8]);
 VW(71.3,-PI_,-97.4,'P','T',[{d:-100.45,w:3,to:'e',hg:'lo',panic:true}]);VW(71.3,-97.4,-94.3,'P','C',[]);HW(-94.3,71.3,90.3,'P','C',[]);VW(90,-PI_,-94.3,'C','P',[]);
 // ================= WEST: the Port Authority Police's rooms, the vestibule and the corridor to the west wall, the corridor south to stair K-1's vestibule
 HW(-21.7,-PI_,-67.5,'C','C',[{d:-86.3,pair:true,w:6,to:'n'}]);HW(-1.3,-PI_,-67.5,'C','C',[{d:-91.8,w:3,to:'s',hg:'hi'},{d:-85.6,pair:true,w:5.5,to:'s'}]);VW(-89.5,-1.3,12,'C','C',[]);
 HW(12,-PI_,-67.5,'C','T',[{d:-83.6,pair:true,w:6,to:'s'}],{t:.66});HW(18.8,-97.98,-67.5,'T','C',[],{t:.66});
 VW(-67.2,7.25,23.25,'T','T',[{d:15.4,pair:true,w:5.4,to:'w'}],{t:.6});VW(-77.4,12.33,18.47,'T','T',[{d:15.4,pair:true,w:5.4,to:'e'}],{t:.66});
 VW(-97.65,19.13,51.7,'C','T',[],{t:.66});VW(-97.65,57.4,68.4,'C','T',[],{t:.66});HW(68.4,-PI_,-97.65,'T','C',[],{t:.66});
 // ================= SOUTH-WEST (the 2001 plan, its diagonals as drawn -- the user, round 073b: "should just follow what the plan says. if it's diagonal in some
 //      spots then that's what it is"): WTC construction's room (629 sq ft), its south wall bending north-east to the hatched shaft that stands at 45 degrees in
 //      the room's corner; the corridor from the west widening into a hall; P.A. storage (500 sq ft) north-east of the hall behind a pair of doors in a diagonal
 //      wall, the toilet opening into it; P.A. storage south of the hall behind the long diagonal (its door in it), which turns at the diamond's corner and
 //      runs back south-west (a door in it) to the alcove in the corner (three fixtures are drawn in it: not built -- what they are is not known); the heavy diagonal to the south wall.  ASSUMED: which marks at the pair are its leaves
 //      (two marks beside them, a wedge and a dot, are not built); the toilet's door
 const SWB=[-73.92,45.27],SWC=[-73.35,48.85],SWQ=[-65.6,58.2],SWA=[-73.7,57.4],SWD=[-59,75.1],SWF=[-70.9,83.82],SWu=[(SWD[0]-SWA[0])/Math.hypot(SWD[0]-SWA[0],SWD[1]-SWA[1]),(SWD[1]-SWA[1])/Math.hypot(SWD[0]-SWA[0],SWD[1]-SWA[1])],SWP=[SWA[0]+SWu[0]*13.25,SWA[1]+SWu[1]*13.25];
 HW(51.7,-97.65,-78.6,'C','T',[{d:-82.55,w:3,to:'n',hg:'lo'}],{t:.66});DW([-78.6,51.7],SWC,'C','T',[],{t:.66});                       // the construction room's south wall (its door), bending to the shaft
 W.obox(SWB[0],SWB[1],6.3,4.4,-PI/4,Y,YT,CMU,{tag:'wall',sub:false});                                                           // the hatched shaft and the partition wrapped round it: one solid, 6'-4" x 4'-5", at 45 degrees
 DW([-73.3,40.5],[-74.414,41.664],'C','C',[],{t:.5,butta:true,buttb:true});                                             // the short diagonal from the toilet's corner to the shaft (its north-west face on the shaft's)
 HW(40.5,-73.3,-67.5,'C','C',[{d:-70.4,w:2.8,to:'s',hg:'lo',st:'restroom',ins:1}],{t:.66});VW(-73.3,33.3,40.5,'P','C',[]);HW(33.3,-73.3,-67.5,'C','P',[]);   // the toilet
 DW(SWC,SWQ,'C','T',[{c:3.76,pair:true,w:6,to:'m'}],{t:.66});HW(58.2,SWQ[0],-42.25,'C','C',[]);VW(-42.25,43.9,58.2,'C','C',[]);       // P.A. storage: the diagonal wall and its pair (opening into the hall), the south and east walls
 HW(57.4,-97.65,SWA[0],'T','C',[],{t:.66});DW(SWA,SWP,'T','C',[{c:11.43,w:3,to:'m',hg:'lo'}],{t:.66});DW(SWP,[SWD[0]+SWu[0]*1.9,SWD[1]+SWu[1]*1.9],'C','C',[],{t:.66});   // the hall's south wall, the long diagonal (tile to the store's door), on to the diamond's corner and 1'-11" past it (the plan's cap)
 DW(SWD,SWF,'C','C',[{c:12.22,w:3,to:'m',hg:'lo'}],{t:.66,butta:true});                                                               // back south-west (a door at its end) to the wall of the alcove in the corner
 mass([-PI_,79.13,-80.4,PI_]);mass([-80.4,89.6,-70.5,PI_]);mass([-80.4,79.13,-75,79.8]);mass([-75.7,76.5,-75,79.13]);mass([-71.1,83,-70.5,89.6]);   // the corner's shafts (west and south); between them an alcove open to the store at its north-east: its north wall and the stub on it, its east wall
 DW([-70.8,84.04],[-60.4,103.5],'C','C',[],{t:1,raw:true});                                                                   // the heavy diagonal from the alcove's east wall to the south wall
 // ================= SOUTH of the core: the service corridor's end and its door, the small room west of it, the General Services stock room (west), the room
 //      and the Windows on the World stock rooms (east; one space on the 2001 plan), the Coffee Station's stock room
 VW(-3.33,ZS,50.5,'T','C',[],{t:.66});HW(50.5,-11.5,-3.33,'C','C',[]);HW(50.5,-3.33,3.13,'T','C',[{d:-.1,w:3.5,to:'n',hg:'lo'}],{t:.66});VW(-11.5,45.3,50.5,'C','C',[{d:47.9,w:3,to:'w',hg:'lo'}]);
 VW(3.13,44.3,50.5,'C','T',[{d:47.4,pair:true,w:4.6,to:'e'}],{t:.66});VW(3.13,50.5,PI_,'C','C',[{d:61.75,pair:true,w:4.6,to:'e'}],{t:.66});
 VW(16.2,44.3,57.1,'C','C',[],{t:.8});HW(57.1,3.13,16.2,'C','C',[]);mass([9.5,96.7,30.2,PI_]);
 VW(46.4,43.8,73.1,'C','C',[]);HW(73.1,46.4,71.3,'C','C',[]);
 // ---- the stock rooms' cages (the 2001 plan's thin lines; the user, round 073b: "yes"): wire mesh on 2" posts with a top rail; a gap in the plan's line is an
 //      opening (no gate is drawn at any: none built).  ASSUMED: the height (8'-0"), the posts' spacing, the mesh
 {const GALV=M.galv||mat('galv',0x9da3a4),MESH=M.cageMesh||(()=>{const tx=canvasTex(128,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#b4b9ba';c.lineWidth=2.4;const s=w/6;
     for(let k=-6;k<=6;k++){c.beginPath();c.moveTo(k*s,0);c.lineTo(k*s+w,h);c.stroke();c.beginPath();c.moveTo(k*s+w,0);c.lineTo(k*s,h);c.stroke()}});tx.wrapS=tx.wrapT=T.RepeatWrapping;
    const m=litMat('cageMesh',0xffffff,tx,1);m.transparent=true;m.depthWrite=false;m.defines.CUT='';return MAT.cageMesh=m})(),h=8,rp=.1,PS=new Set();
  const post=(x,z)=>{const k=Math.round(x*20)+','+Math.round(z*20);if(PS.has(k))return;PS.add(k);const g=grp(x,Y,z);part(g,new T.CylinderGeometry(rp,rp,h+.06,12),GALV,0,(h+.06)/2,0);part(g,new T.CylinderGeometry(rp*1.3,rp*1.3,.05,12),GALV,0,h+.085,0);KIT.take(g)};
  const cage=pts=>{for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],ry=Math.atan2(-u[1],u[0]),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,n=Math.ceil(L/8.01);
    W.obox(mx,mz,L,.012,ry,Y+.17,Y+h-.07,MESH,{phys:false,sub:false,skip:'wetb'});W.addPhys(mx,mz,L/2,.1,ry,Y,Y+h,'cage');
    for(const [y,r] of [[Y+h-.07,.07],[Y+.17,.045]]){const g=grp(mx,y,mz);part(g,new T.CylinderGeometry(r,r,L,10),GALV,0,0,0,0,ry,PI/2);KIT.take(g)}
    for(let k=0;k<=n;k++)post(a[0]+u[0]*L*k/n,a[1]+u[1]*L*k/n)}};
  // the Windows on the World / Coffee Station stock rooms (east of the service corridor's end)
  cage([[16.7,56.8],[19.4,56.8],[19.4,60.7]]);cage([[23,56.7],[27.6,56.7],[27.6,65.2],[24.4,65.2]]);
  cage([[3.56,65.8],[11.5,65.8]]);cage([[15.2,65.8],[22.6,65.8],[22.6,77.2],[26,77.2]]);cage([[27.4,68.7],[27.4,75.1]]);cage([[22.4,80.7],[22.4,87]]);
  cage([[27.4,79],[27.4,85.1],[37.3,85.1]]);cage([[41.5,85.1],[44,85.1],[51.2,85.1],[51.2,88.5]]);cage([[44,85.1],[44,73.55],[46.3,73.55]]);cage([[54.5,85.1],[61,85.1]]);cage([[65,85.1],[70.87,85.1]]);
  cage([[32.3,88.5],[32.3,91.6],[22.4,91.6],[22.4,96.6]]);cage([[36,91.6],[45.5,91.6]]);cage([[49.5,91.6],[57.8,91.6]]);cage([[61.5,91.6],[70.87,91.6]]);
  // the General Services stock room: a line across it just north of the columns (four openings), its west end turning north-west
  cage([[-56.5,67.1],[-50.5,71.55],[-43.75,71.55]]);cage([[-39.85,71.55],[-32,71.55]]);cage([[-28,71.55],[-20,71.55]]);cage([[-15.9,71.55],[-7.75,71.55]]);cage([[-3.75,71.55],[2.7,71.55]])}

 // ================= EAST: the corridor to the south (its doors), the fire alarm room at its head, the east lobby (the 1967 loading dock vestibule and air locks),
 //      the hall FE-5 stands in, the U.S. Postal Service's room north of it
 mass([67.5,23.25,72.2,43.22]);mass([66.5,43.88,70.97,47.9]);HW(23.58,72.2,79.3,'T','C',[],{t:.66});HW(43.55,66.5,79.3,'C','T',[{d:75.5,pair:true,w:5.2,to:'n'}],{t:.66});
 VW(71.3,43.55,85,'T','C',[{d:45.9,w:3,to:'e',hg:'lo',lock:'CLOSET',ss:true},{d:60,pair:true,w:5.2,to:'w'}],{t:.66});VW(71.3,91.5,PI_,'T','C',[],{t:.66});
 HW(72.8,71.3,79.3,'T','T',[{d:75.45,w:4,to:'n',hg:'hi'}],{t:.66});
 VW(79.3,23.58,43.55,'T','C',[],{t:.66});VW(79.3,43.55,PI_,'T','T',[{d:60,pair:true,w:5.2,to:'w'},{d:77.5,pair:true,w:5,to:'w'},{d:91.8,open:true,w:3.6,h:7.5}],{t:.66});
 HW(27.3,79.3,PI_,'T','T',[{d:85.65,pair:true,w:5.5,to:'s'}],{t:.66});VW(91.8,27.3,47.75,'T','T',[],{t:1.2});
 HW(47.75,79.3,PI_,'T','T',[{d:85.35,open:true,w:4.7,h:7.5},{d:97.35,pair:true,w:5.3,to:'n'}],{t:.66});
 HW(81.3,79.3,91,'T','T',[],{t:.66});VW(90.7,81.3,PI_,'C','T',[{d:95.65,w:3,to:'w',hg:'lo'}],{t:.6});mass([91,78.3,PI_,92.5]);
 VW(67.4,7.25,23.25,'T','T',[{d:15.75,open:true,w:3.9,h:7.5}],{t:.3});HW(-31.3,67.5,74.94,'T','T',[],{t:.3});
 VW(75.27,-31.5,-19.83,'C','T',[]);HW(-31.5,74.94,85.53,'T','C',[{d:77.2,w:3,to:'s',hg:'lo'}]);VW(85.2,-31.5,-19.83,'T','C',[]);
 // ================= the core: the two rooms and two toilets under the local banks' lobbies (a wall across each stub: the rooms' pairs, the toilets' doors and the
 //      closets beside them), the Elec. closet, the cellar stair's enclosure
 for(const k of ['C','D'])HW(ZW[k],LB[k][0],LB[k][1],'C','T',[{d:(LB[k][0]+LB[k][1])/2,pair:true,w:6,to:'s'}]);
 HW(ZW.B,LB.B[0],LB.B[1],'P','T',[{d:LB.B[0]+1.95,w:3,to:'s',hg:'lo',st:'restroom',ins:1},{d:LB.B[1]-1.9,w:2.5,to:'s',hg:'hi',st:'louver',lock:'JAN. CL.'}]);
 HW(ZW.A,LB.A[0],LB.A[1],'P','T',[{d:LB.A[0]+1.9,w:2.5,to:'s',hg:'lo',st:'louver',lock:'JAN. CL.'},{d:LB.A[1]-1.95,w:3,to:'s',hg:'hi',st:'restroom',ins:1}]);
 HW(6.9,4.6,10.4,'P','T',[{d:7.5,w:3,to:'s',hg:'lo',st:'louver',ins:1}],{t:.7});
 VW(3.05,-23.9,-4.5,'P','T',[{d:-7.5,w:3,to:'e',hg:'hi',panic:true}],{t:.5});
 for(const [a,b,c,d] of [[2.8+.5,-23.9,12.6,-23.88],[12.58,-23.88,12.6,-4.52],[3.3,-4.52,12.6,-4.5]])W.box(a,b,c,d,Y,YT,PC,NP);   // the stair's well: painted
 flush();
 // ---- the finishes on the solids along the corridors, the perimeter's faces in them; the hung ceilings; the lights (two of three on LPC-SLA, the third on ERPC-1A)
 for(const s of solids)for(const c of CORR){const r=c.r,ov=(a0,a1,b0,b1)=>[Math.max(a0,b0),Math.min(a1,b1)];
  const inS=(x,z)=>solids.some(q=>q!=s&&x>q[0]&&x<q[2]&&z>q[1]&&z<q[3]),inC=(x,z)=>CORR.some(q=>x>q.r[0]&&x<q.r[2]&&z>q.r[1]&&z<q.r[3]),X=(a,b,xs,xc)=>[a<=s[1]+.001&&inC(xc,a-.1)&&!inS(xs,a-.1)?1:0,b>=s[3]-.001&&inC(xc,b+.1)&&!inS(xs,b+.1)?1:0];   /* (a north - south face that ends at the solid's own corner with corridor beyond it -- no other solid carrying the face on -- turns it) */
  if(Math.abs(s[2]-r[0])<.02){const [a,b]=ov(s[1],s[3],r[1],r[3]);tileFace('z',s[2],a,b,1,0,X(a,b,s[2]-.1,s[2]+.1))}if(Math.abs(s[0]-r[2])<.02){const [a,b]=ov(s[1],s[3],r[1],r[3]);tileFace('z',s[0],a,b,-1,0,X(a,b,s[0]+.1,s[0]-.1))}
  if(Math.abs(s[3]-r[1])<.02){const [a,b]=ov(s[0],s[2],r[0],r[2]);tileFace('x',s[3],a,b,1)}if(Math.abs(s[1]-r[3])<.02){const [a,b]=ov(s[0],s[2],r[0],r[2]);tileFace('x',s[1],a,b,-1)}}
 PT('n',12.1,70.97);PT('w',12.33,68.07);PT('e',-53,78.3);PT('s',71.63,78.97);PT('s',79.63,90.4);   /* (the perimeter's face in the corridors and the lobby, clear of its doors) */
 const LSEQ={},strip=(c,x,y,z,o)=>{const k=LSEQ[c.c1]=(LSEQ[c.c1]||0)+1;surfaceStrip(x,y,z,o,k%3==0?c.c2:c.c1,null)};
 // (the user, round 073b: "main corridor is 9ft, but outside the main corridor is 9'6". other areas have no ceiling and are open to structural above")
 for(const c of CORR){const r=c.r,hc=c.hc||9.5,rod=(x,z)=>{if(c.noc)W.box(x-.02,z-.02,x+.02,z+.02,Y+hc,YT,M.machineSteel||M.steel,NP)};if(!c.noc)W.box(r[0],r[1],r[2],r[3],Y+hc,Y+hc+.08,{s:M.grid||CLG,t:M.slab,b:CLG},{phys:false,sub:false,skip:'nsew'});
  if(c.ax=='g'){for(const x of c.gx){const n=Math.max(1,Math.round((r[3]-r[1])/12));for(let i=0;i<n;i++){const z=r[1]+(i+.5)*(r[3]-r[1])/n;rod(x,z);strip(c,x,Y+hc,z,'z')}}continue}
  const hz=c.ax=='x',L=hz?r[2]-r[0]:r[3]-r[1],n=c.nl||Math.max(1,Math.round(L/(c.sp||11))),mx=(r[0]+r[2])/2,mz=(r[1]+r[3])/2;
  for(let i=0;i<n;i++){const u=(hz?r[0]:r[1])+(i+.5)*L/n;rod(hz?u:mx,hz?mz:u);strip(c,hz?u:mx,Y+hc,hz?mz:u,c.or||c.ax)}}
 // the south-west hall east of the corridor (between the diagonals: the 2001 plan): its hung ceiling cut to the walls' faces, two fixtures
 {const c={c1:'lpcsla:11',c2:'erpc1a:3'},hc=9.5;W.prism([[-78.6,52.03],[-78.52,52.03],[-73.43,49.27],[-65.76,58.53],[-69.66,61.76],[-73.55,57.07],[-78.6,57.07]],Y+hc,Y+hc+.08,{s:M.grid||CLG,t:M.slab,b:CLG},{sides:false,sub:false});
  strip(c,-74.6,Y+hc,53.6,'x');strip(c,-69.9,Y+hc,58.2,'x');
  W.obox(-67.71+SWu[0]*.2,60.145+SWu[1]*.2,5.06,.4,Math.atan2(-.638,-.770),Y+hc,YT,CMU,{phys:false,sub:false,skip:'e'})}   /* (where the hall opens into the stock room: the wall over the ceiling's end) */
 // ---- the rooms' lights: industrial strips hung at 9'-6" (the pump room's at 10'-0": E-A-7), on the rooms' circuits
 const RL=(r,c1,c2,o)=>{o=o||{};const w=r[2]-r[0],d=r[3]-r[1],nx=o.nx||Math.max(1,Math.round(w/14)),nz=o.nz||Math.max(1,Math.round(d/11)),c={c1,c2:c2||c1};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=r[0]+(i+.5)*w/nx,z=r[1]+(j+.5)*d/nz;if(o.skip&&o.skip(x,z))continue;
   W.box(x-.02,z-.02,x+.02,z+.02,Y+(o.h||9.5),YT,M.machineSteel||M.steel,NP);strip(c,x,Y+(o.h||9.5),z,w/nx>d/nz?'x':'z')}};
 RL([-51.1,-96.5,11.3,-72.9],'lpcsla:12','erpc1a:11',{nx:6,nz:2,h:10.5});RL([-102.7,-90.1,-69.9,-72.9],'lpcsla:10');RL([-69.1,-90.1,-51.9,-72.9],'lpcsla:10');RL([-59.6,-102.7,-51.9,-90.9],'lpcsla:10',null,{nx:1,nz:1});
 RL([-102.7,-72.1,-6.4,-43.7],'lpcsla:10');RL([-5.7,-72.1,11.3,-56.2],'lpcsla:10');
 RL([18.7,-97,30.7,-85.2],'lpcsla:10');RL([18.7,-84.4,30.7,-73.8],'lpcsla:10');RL([31.5,-97,59,-78.2],'lpcsla:10');RL([31.5,-77.4,59,-66.5],'lpcsla:10',null,{nz:1});RL([52,-66,59,-53.9],'lpcsla:10',null,{nx:1});
 RL([18.7,-65.7,29.4,-53.9],'lpcsla:10');RL([30.1,-65.7,39,-53.9],'lpcsla:10');RL([39.8,-65.7,51.2,-53.9],'lpcsla:10');
 RL([59.9,-97,96.6,-53.9],'lpcsla:7','erpc1a:14',{nx:3,nz:3,h:10,skip:(x,z)=>x>71&&x<90.5&&z<-93});
 RL([-102.7,-42.6,-67.9,-22.1],'lpcsla:14');RL([-102.7,-21.3,-67.9,-1.7],'lpcsla:14');RL([-102.7,-.9,-89.9,11.6],'lpcsla:14');RL([-89.1,-.9,-67.9,11.6],'lpcsla:14');
 RL([-97.3,19.2,-78.4,51.3],'lpcsla:14');RL([-77.6,19.2,-67.9,33],'lpcsla:14');RL([-73,33.7,-67.9,40.1],'lpcsla:16',null,{nx:1,nz:1,h:8.5});
 RL([-66.4,43.9,-42.6,57.8],'lpcsla:14');RL([-72.6,41.4,-67.9,48.2],'lpcsla:14',null,{nx:1,nz:1});RL([-97.3,57.8,-66,78.8],'lpcsla:14');RL([-70,69.5,-62,79],'lpcsla:14',null,{nx:1,nz:1});RL([-66.5,88,-61.5,92],'lpcsla:14',null,{nx:1,nz:1});RL([-80,80.2,-71.5,89.2],'lpcsla:14',null,{nx:1,nz:1});RL([-66,59.5,-61.5,67],'lpcsla:14',null,{nx:1,nz:1});
 RL([-41.9,38.1,-3.7,102.7],'lpcsla:14',null,{skip:(x,z)=>x>-27&&z<51});RL([-61.6,58.6,-42.3,102.7],'lpcsla:14');RL([-11.1,38.1,-3.7,50.1],'lpcsla:14',null,{nx:1,nz:1});
 RL([3.5,44.7,15.8,56.7],'lpcsla:2');RL([16.6,44.7,46,72.6],'lpcsla:2');RL([3.5,73.4,71,102.7],'lpcsla:6',null,{skip:(x,z)=>x>9&&x<31&&z>95});RL([46.8,38.1,70.9,72.7],'lpcsla:4',null,{skip:(x,z)=>x>61&&z<48});
 RL([72.3,24,78.9,43.1],'lpcsla:13',null,{nx:1});RL([91.1,92.9,102.7,102.7],'lpcsla:13',null,{nx:1,nz:1});RL([75.7,-31.1,84.8,-20.2],'lpcsla:5',null,{nx:1,nz:1});
 for(const k of ['C','D'])RL([LB[k][0],-22,LB[k][1],ZW[k]-.4],'lpcsla:9',null,{nx:1,nz:2});for(const k of ['B','A'])RL([LB[k][0],-22,LB[k][1],ZW[k]-.4],'lpcsla:16',null,{nx:1,nz:2,h:8.5});RL([4.6,-2.6,10.4,6.5],'lpcsla:9',null,{nx:1,nz:1,h:9});
 // ---- the light: a traced floor (the 8th); the rooms outside the tower's walls follow the J lobby's circuit
 {const n=208,rows=[];for(let j=0;j<n;j++)rows.push([1,n]);LIGHT.zones(Y,{n,rows,count:1,res:1,x0:-104,windows:[]},0,[],[],{box:[-128,-131,106,106],nl:6})}   /* (round 074: one layer of light over the level and the rooms beyond its walls -- the J cars' lobby, K-1) */
 return{Y,YT,H,HC,HW:(...a)=>{HWr(...a);flush()},VW:(...a)=>{VWr(...a);flush()},DW,flush,mass,tileFace,rail,TILE,BLK,CMU,FLR,FIN,CORR,solids,LB,ZW,ZN,ZS,FE5,PL,PI_,PO,CE17,CE6,FE50,col,RL,strip}})();

// ---------------------------------------------------------------------------------------------------------------
// THE SERVICE LEVEL, second half: the elevators' entrances (CE 17, CE 6, FE 50 -- running; FE 48, FE 49, CE 5 -- readout cars; J1 - J3 in their lobby north of
// the wall; FE-5), stair K-1's and J-4's enclosures, the toilets, the substation's gear (E-A-72), the pump room, the fan room, Elec. closet 'C', and the power:
//   SS-PA -> switchboards SPAL / SPAR -> load center LCAL (F-SPAL-4) -> F-LCAL-5 -> the lighting panels in closet 'C' (LPC-SLA here, LPC-1A and LPC-2A over it),
//   F-LCAL-16 -> the lobby's 600A switch (29_ylobbyelec.js), F-LCAL-15 -> the receptacle panels; SPAR R-BT1 -> ATS-SLA -> the emergency power center EPC-SLA ->
//   the emergency panels ERPC-1A (this level's emergency fixtures: E-A-7), ERPC-4A (the stairs from the 2nd floor up: E-A-94), ERPC-SL5A (the cellar stair),
//   and the lobby's emergency feeder riser.  ASSUMED: which fixture is on which of a zone's circuits; the breakers' places on the gear's fronts
// ---------------------------------------------------------------------------------------------------------------
const B1X=(()=>{const M=MAT,{Y,YT,H,HW,VW,mass,tileFace,TILE,BLK,CMU,FLR,PL,PI_,PO,CE17,CE6,FE50,RL,strip,LB,FE5}=B1,{Y1}=BASE,NP={phys:false,sub:false},PC=M.paintCore||M.paint,CN=M.concrete,add=POWER.add;
 const GEAR=mat('gearGray',0x70766f),GDK=mat('gearDark',0x3d4240),GALV=mat('galvSheet',0x9aa3a7),RED=mat('pumpRed',0xa2261d),CU=mat('copperBus',0xb46a3c);
 const np=(x,y,z,n,txt,w,h,bg,fg)=>{const g=grp(x,y,z,n);lbox(g,w,h,.01,0,0,.008,ELEC.plate('np:'+txt+(bg||''),txt,bg||'#ece8dc',fg||'#111',w,h));KIT.take(g)};
 // ---- the entrances.  A car the model runs takes its own (its opening as on the floors over); the others stand shut (their cars are the starter's readouts)
 const OP=id=>{for(const D of Object.values(FLOOR_DATA))for(const w of D.walls)for(const p of w.ops||[])if(p.car==id)return p;return null};
 const eop=(id,x,face,tid,ov)=>{const t=Object.assign({},OP(tid||id)||{w:4.73,h:8.625});delete t.c;return{d:x,elev:id,w:t.w,h:t.h,face,x:Object.assign(t,{type:'elev',car:id,face},ov||{})}};
 const L17=LIFTS['CE 17'],L6=LIFTS['CE 6'],L50=LIFTS['FE 50'];
 HW(L17.z,CE17[0],CE17[2],'K','T',[eop('CE 17',L17.x,-1)],{t:L17.t});tileFace('x',L17.z+L17.t/2,CE17[2],CE17[2]+.3,1);
 HW(L6.z,CE6[0],CE6[2],'T','K',[eop('CE 6',L6.x,1)],{t:L6.t});HW(L50.z,FE50[0],FE50[2],'K','T',[eop('FE 50',L50.x,-1)],{t:L50.t});
 HW(-13.45,-13.75,-3,'T','K',[eop('FE 49',-8.9,1,'FE 50')],{t:.3});HW(23.5,3.99,23.5,'T','K',[eop('FE 48',10,1,'FE 50',{w:4.6}),eop('CE 5',18.7,1,'CE 17')],{t:.5});
 const VIRT=typeof LOBBY!='undefined'&&LOBBY.fcc&&LOBBY.fcc.virt,stn=(x,z,nx,nz,dirs,ids)=>{hallButton(Y,{x,z,nx,nz,dirs,key:false},-1);const s=HALL[HALL.length-1];if(ids&&VIRT)VIRT(s,ids);return s};
 if(VIRT){const s1=HALL.find(q=>q.f==1&&Math.abs(q.x-14.1)<.05&&q.z>20);if(s1&&!s1.virt)VIRT(s1,['CE 5'])}   // (round 073b: the concourse's station by CE 5 -- UP and DOWN now -- answers through the readout car, as its stations at B1 and the 2nd floor)
 stn(-5.75,L17.z+L17.t/2,0,1,[1]);stn(-5.3,-13.6,0,-1,[1],['FE 49']);stn(-5.75,23.25,0,-1,[1]);stn(-5.25,7.25,0,1,[1,-1]);stn(14.35,23.25,0,-1,[1],['FE 48','CE 5']);
 // ---- the J cars' lobby (north of the tower's wall, under the concourse's): tile, a plaster ceiling at 9'-2 1/2", the three entrances on the hoistways' line
 {const J=LOBBY_J,zw=J.zN-.25,yc=Y+9.21,JS=['J1','J2','J3'].map(k=>LIFTS[k]),hx0=JS[0].shaft[0]-.3,hx1=JS[2].shaft[2]+.3,hz0=JS[0].shaft[1],hz1=J.zN-.5,yb=Y-6,yt=24.75;
  W.box(J.x0-.5,J.zN-.5,J.x1+.5,-PO,Y-.5,Y,{s:CN,t:FLR,b:CN},{tag:'floor',sub:false});W.box(J.x0-.5,J.zN,J.x1+.5,-PO,yc,Y1-.5,{s:CN,t:CN,b:PC},{tag:'wall',sub:false});
  HW(zw,J.x0,J.x1,'K','T',JS.map(L=>({d:L.x,elev:L.car,w:L.w,h:8,face:-1})),{t:.5,y1:yc});VW(J.x0-.25,J.zN,-PO,'T','K',[],{t:.5,y1:yc});VW(J.x1+.25,J.zN,-PO,'K','T',[],{t:.5,y1:yc});
  tileFace('x',-PO,J.x0,11.9,-1,yc);tileFace('x',-PO,18.7,J.x1,-1,yc);
  for(const [c0,c1,sd] of [[J.x0,1.4,1],[8.6,11.4,0],[18.6,21.4,0],[28.6,J.x1,-1]]){const zf=-PL-1.4;tileFace('x',zf,c0,c1,-1,yc);if(sd<=0)tileFace('z',c0,zf,-PO,-1,yc,[1,0]);if(sd>=0)tileFace('z',c1,zf,-PO,1,yc,[1,0])}   // (the columns standing out of the wall)
  for(const x of [3.5,11.5,19.5,27.3])strip({c1:'lpcsla:8',c2:'erpc1a:13'},x,yc,(J.zN-PO)/2,'x');stn(10.5,J.zN,0,1,[1,-1]);
  // the hoistways: concrete round the three, from the pit (El 286 for this level's purposes) to the concourse lobby's head
  const Bx=(a,b,c,d,y0,y1)=>W.box(a,b,c,d,y0,y1,CN,{tag:'wall',sub:false});
  Bx(hx0,hz0-.3,hx1,hz0,yb,yt);Bx(hx0,hz0,JS[0].shaft[0],hz1,yb,yt);Bx(JS[2].shaft[2],hz0,hx1,hz1,yb,yt);for(let i=0;i<2;i++)Bx(JS[i].shaft[2],hz0,JS[i+1].shaft[0],hz1,yb,yt);
  W.box(hx0,hz0-.3,hx1,hz1,yb-.5,yb,CN,{tag:'floor',sub:false});W.box(hx0,hz0-.3,hx1,hz1,yt,yt+.5,CN,{sub:false});
  Bx(J.x0-.5,hz1,J.x1+.5,J.zN,yb,Y-.5);Bx(J.x0-.5,hz1,J.x1+.5,J.zN,yc,Y1-.5);Bx(J.x0-.5,hz1,J.x1+.5,J.zN,Y1+9.21,yt);}
 // ---- FE-5 (the labelled 2001 plan's "ELEV." east of the core; the user: "the newer vertical door freight elevator for b1-b3"): its hoistway, the car standing
 //      at this level, the bi-parting doors (the upper leaf rises, the lower drops to make the sill).  B2 / B3 are not built: it does not travel
 {const F=FE5,xm=(F[0]+F[2])/2,zf=F[3],st={a:0,t:0};
  HW(F[1]-.33,F[0]-.67,85.2,'C','K',[]);HW(F[1]-.33,85.2,F[2]+.67,'T','K',[]);VW(F[0]-.33,F[1],F[3]+.67,'K','T',[]);VW(F[2]+.33,F[1],F[3]+.67,'T','K',[]);HW(zf+.33,F[0],F[2],'K','T',[{d:xm,open:true,w:9,h:9}]);
  W.box(F[0],F[1],F[2],zf-.34,Y-.5,Y,{s:M.steel,t:M.diamond,b:M.steel},{tag:'floor',sub:false});W.addPhys(xm,zf-.17,(F[2]-F[0])/2,.17,0,Y-.5,Y,'floor');
  W.box(F[0],F[1],F[2],zf,Y+9.6,Y+9.75,M.steel,NP);for(const [a,b,c,d] of [[F[0],F[1],F[0]+.06,zf-.4],[F[2]-.06,F[1],F[2],zf-.4],[F[0]+.06,F[1],F[2]-.06,F[1]+.06]])W.box(a,b,c,d,Y,Y+4.5,M.steel,NP);
  for(const z of [F[1]+1.2,zf-2])W.box(F[0]+.06,z-.08,F[0]+.2,z+.08,Y+1.2,Y+1.6,M.rubber||BLK,NP);strip({c1:'lpcsla:15'},xm,Y+9.6,(F[1]+zf)/2,'x');
  const g=new T.Group();scn.add(g);g.userData.st=0;const leaf=(y)=>{const k=new T.Group();k.position.set(xm,y,zf-.12);g.add(k);part(k,new T.BoxGeometry(9.3,4.5,.14),MAT.elevBlack,0,0,0);
    for(const x of [-3,0,3])part(k,new T.BoxGeometry(.1,4.3,.03),MAT.elevBlack,x,0,.085);return k},up=leaf(Y+6.75),lo=leaf(Y+2.25);
  part(up,new T.BoxGeometry(9.3,.12,.2),BLK,0,-2.25,0);part(lo,new T.BoxGeometry(9.3,.12,.2),BLK,0,2.25,0);part(lo,new T.BoxGeometry(1.2,.05,.03),BLK,0,1.6,.09);
  const ph=W.addPhys(xm,zf-.12,4.65,.12,0,Y,Y+9,'door'),place=()=>{up.position.y=Y+6.75+st.a*4.45;lo.position.y=Y+2.25-st.a*4.5;const o=st.a>.9;ph.y0=o?1e6:Y;ph.y1=o?1e6+1:Y+9};place();
  ELEC.anims.push({step:dt=>{if(st.a!=st.t){st.a=st.a<st.t?Math.min(st.t,st.a+dt*.35):Math.max(st.t,st.a-dt*.35);place()}}});
  for(const [x,z] of [[F[2]-.2,zf+.75],[F[2]-1,zf-1.2]]){const p=new T.Vector3(x,Y+4,z);INTER.push({p,r:.5,far:5,label:()=>st.t?'FE-5: close the doors':'FE-5: open the doors',use:()=>{st.t=st.t?0:1;AUD.click(p)},ok:()=>true})}
  W.box(F[2]-.45,zf+.67,F[2]-.05,zf+.72,Y+3.6,Y+4.6,M.steel,NP);W.box(F[2]-.33,zf+.72,F[2]-.17,zf+.74,Y+3.95,Y+4.25,BLK,NP);
  sticker(xm-.3,Y+9.45,zf+.67,[0,1],'B1',.3,.2);sticker(xm+.3,Y+9.45,zf+.67,[0,1],'FE-5',.42,.2);B1.fe5=st}   /* (round 073b: black doors, white stickers -- as the other entrances here) */
 // ---- stair K-1 outside the west wall (E-A-7; the user's marked-up plan, round 073b -- "the corridor goes to that vest which opens to another corridor but
 //      also the k stair ... the gray line is railing. orange is wall, green is door"): the corridor from the west corridor runs out through the wall between
 //      two columns (E-A-7's VEST.) to its west end; south of that end the vestibule, a door in its north wall and one in its south, both by the stair's
 //      wall; south of it the hall the stair rises from (north, in its east lane: 29_ystairs.js -- two flights, closed over) and the corridor on south along
 //      the west wall (closed at the tower's south line: beyond is not built).  The space under the return flight is railed off.  ASSUMED: the hall's
 //      ceiling at the upper landing's underside (7'-6"); the corridor's south end
 {const t=.67,xw=-121.3,xs=-114,z1=61.7,zv=68.4,zb=75.2,zh=84.77,zp=103.2,r=[xs+.33,zv+.33,-105.3,82],yv=Y+9,yh=Y+7.5,Bw=(a,b,c,d,y1,y0)=>W.box(a,b,c,d,y0==null?Y:y0,y1,CMU,{tag:'wall',sub:false}),ES={c1:'erpcsl3a:22',c2:'erpcsl3a:22'},EH={c1:'erpcsl3a:18',c2:'erpcsl3a:18'};
  W.box(xw-t,z1-t,-PO,zp+t,Y-.5,Y,{s:CN,t:M.stairFloor,b:CN},{tag:'floor',sub:false});
  Bw(xw-t,z1-t,-PO,z1,yv+.33);Bw(xw-t,z1,xw,zb+.33,yv+.33);Bw(xw-t,zb+.33,xw,zp+t,yh+.5);                                              // the corridor's north wall; the west wall
  HW(zv,xw,-PO,'C','C',[{d:-116.05,w:2.8,to:'s',hg:'hi'}],{t:.66,y1:YT-.67});VW(xs,zv,zb+.33,'C','C',[],{t:.66,y1:YT-.67});              // the corridor's south wall (the vestibule's door in it), the stair's west wall
  HW(zb,xw,xs+.33,'C','C',[{d:-116.05,w:2.8,to:'n',hg:'hi'}],{t:.66,y1:yv+.33});                                                        // the vestibule's south wall and door
  Bw(r[2],zv+.33,-PO,r[3],YT-.67);Bw(xs-.33,zh,-PO,zh+.66,yh+.5);Bw(xs-2.93,zh,xs-.33,zh+.66,yh+.5);Bw(xs-2.93,zh+.66,xs-2.27,zp+t,yh+.5);Bw(xw,zp,xs-2.27,zp+t,yh+.5);   // the stair's east wall; the hall's south wall (the shaft's north), the shaft's west wall, the corridor's end
  Bw(xs-.33,r[3],-PO,r[3]+.67,YT-.67,yh+.5);Bw(xs-.33,zb+.33,xs+.33,r[3],YT-.67,yh+.5);                                                 // over the hall's ceiling: the stair's enclosure round its upper landing
  for(const q of [[xw,z1,-PO,zv-.33,yv],[xw,zv+.33,xs-.33,zb-.33,yv],[xw,zb+.33,xs-.33,zh,yh],[xs-.33,zb+.33,xs+.33,r[3],yh],[xs-.33,r[3],-PO,zh,yh],[xw,zh,xs-2.93,zp,yh]])W.box(q[0],q[1],q[2],q[3],q[4],q[4]+.5,{s:CN,t:CN,b:PC},{sub:false,phys:false,skip:'nsew'});   // the ceilings
  // the railings (the user's gray lines): along the hall's side of the space under the return flight
  const guard=(a,b,c,d)=>{const hz=Math.abs(c-a)>Math.abs(d-b),L=hz?c-a:d-b,n=Math.max(2,Math.round(Math.abs(L)/(5/12))),o={sub:false,phys:false};
    if(hz){W.box(a,b-.05,c,b+.05,Y+3.4,Y+3.5,M.glowRail,o);W.box(a,b-.04,c,b+.04,Y+.1,Y+.22,M.railCream,o);for(let i=1;i<n;i++){const x=a+L*i/n;W.box(x-.021,b-.021,x+.021,b+.021,Y+.22,Y+3.4,M.railCream,o)}W.addPhys((a+c)/2,b,Math.abs(L)/2,.06,0,Y,Y+3.5,'guard')}
    else{W.box(a-.05,b,a+.05,d,Y+3.4,Y+3.5,M.glowRail,o);W.box(a-.04,b,a+.04,d,Y+.1,Y+.22,M.railCream,o);for(let i=1;i<n;i++){const z=b+L*i/n;W.box(a-.021,z-.021,a+.021,z+.021,Y+.22,Y+3.4,M.railCream,o)}W.addPhys(a,(b+d)/2,.06,Math.abs(L)/2,0,Y,Y+3.5,'guard')}};
  guard(r[0]+.07,zb+.33,r[0]+.07,78.44);guard(r[0]+.02,78.5,(r[0]+r[2])/2-.2,78.5);W.box(r[0]-.03,78.4,r[0]+.17,78.6,Y,Y+3.5,M.railCream,{tag:'guard',sub:false});
  for(const x of [-118,-109.5])strip(ES,x,yv,64.9,'x');strip(ES,-117.8,yv,71.8,'x');strip(EH,-117.8,yh,79.6,'z');strip(EH,-119.1,yh,94,'z');
  exitSign({x:-116.05,z:zb-.33,n:[0,-1],y:Y+7.75,over:true,cid:'erpcsl3a:20'});exitSign({x:xw,z:83.2,n:[1,0],y:Y+6.6,cid:'erpcsl3a:20'});
  KIT.take(signPlate(r[2]-.02,Y+5.1,80.3,[-1,0],1.0,.75,'STAIRWAY K-1','FLOOR','#000','B1'))}
 // ---- the toilets (MEN under bank B's lobby, WOMEN under A's: E-A-7; the 2001 plan: the door at one end of the stub's wall, a closet's at the other)
 {const [a,b]=LB.B,[c,d]=LB.A,T2=.02,zs=B1.ZW.B-.335,TW=(p,q,u,v)=>W.box(p,q,u,v,Y,Y+8.5,M.tileW,{sub:false});
  for(const r of [[a,-22,b,zs],[c,-22,d,zs]]){for(const [p,q,u,v] of [[r[0],r[1],r[0]+T2,r[3]],[r[2]-T2,r[1],r[2],r[3]],[r[0]+T2,r[1],r[2]-T2,r[1]+T2]])W.box(p,q,u,v,Y,Y+8.5,M.tileW,NP);
   W.box(r[0],r[1],r[2],r[3],Y,Y+.012,M.floorTile,NP);W.box(r[0],r[1],r[2],r[3],Y+8.5,Y+8.58,{s:PC,t:M.slab,b:PC},NP)}
  TW(27.5,-11.5,27.65,zs);TW(27.65,-11.5,b-T2,-11.35);TW(52.7,-11.5,52.85,zs);TW(c+T2,-11.5,52.7,-11.35);                          // the closets' partitions
  toiletRoom(Y,{stalls:[{x:25.95,z:-22+T2,n:[0,1],L:5.9,D:5,k:2,hr:-1}],urinals:[{x:b-T2,z:-15.5,n:[-1,0],k:2,s:2.6}],lavs:[{x:29.35,z:-11.5,n:[0,-1],L:3.4,k:2}]});   // (the lavatories on the closet's wall: the room is 8'-1" wide)
  toiletRoom(Y,{stalls:[{x:(c+d)/2,z:-22+T2,n:[0,1],L:d-c-.04,D:5,k:3,snd:true,hr:-1}],lavs:[{x:51,z:-11.5,n:[0,-1],L:3.4,k:2}]});
  // WTC construction's toilet (south-west): two water closets, a lavatory
  {const r=[-72.97,33.63,-67.5,40.17];for(const [p,q,u,v] of [[r[0],r[1],r[0]+T2,r[3]],[r[2]-T2,r[1],r[2],r[3]],[r[0]+T2,r[1],r[2]-T2,r[1]+T2],[r[0]+T2,r[3]-T2,r[2]-T2,r[3]]])if(!(q>40&&p<-69))W.box(p,q,u,v,Y,Y+8.5,M.tileW,NP);
   W.box(r[0],r[1],r[2],r[3],Y,Y+.012,M.floorTile,NP);W.box(r[0],r[1],r[2],r[3],Y+8.5,Y+8.58,{s:PC,t:M.slab,b:PC},NP);
   waterCloset(-71.4,r[1]+T2,Y,[0,1]);toiletRoom(Y,{lavs:[{x:-68.8,z:r[1]+T2,n:[0,1],L:2.4,k:1}]})}}
 // ---- the substation SS-PA (E-A-72): four transformers with their network protectors, the 4000A bus, switchboards SPAR (north) / SPAL (south), load center
 //      LCAL on the south wall, the emergency power center EPC-SLA and its transformer, the pull boxes, the ground bus
 const pad=(x0,z0,x1,z1)=>W.box(x0-.25,z0-.25,x1+.25,z1+.25,Y,Y+.33,CN,{tag:'pad',sub:false}),gear=(x0,z0,x1,z1,h,m,np_)=>{if(!np_)pad(x0,z0,x1,z1);W.box(x0,z0,x1,z1,Y+.33,Y+.33+h,m||GEAR,{tag:'gear',sub:false})};
 const hd=[];   // a breaker on a gear front: its handle, its plate; E throws it
 const brk=(x,y,z,n,id,w)=>{const g=grp(x,y,z,n);part(g,new T.BoxGeometry(w||1.3,.95,.02),GDK,0,0,.01);lbox(g,(w||1.3)*.86,.2,.008,0,.3,.024,ELEC.plate('np:'+id,POWER.C[id].label,'#ece8dc','#111',(w||1.3)*.86,.2));KIT.take(g);
  const h=new T.Mesh(new T.BoxGeometry(.11,.34,.09),MAT.handleBlack||BLK),g2=grp(x,y,z,n);g2.add(h);const set=()=>{h.position.set(0,-.14+(POWER.C[id].on?.09:-.09),.06);h.rotation.x=POWER.C[id].on?-.5:.5};set();hd.push(set);
  const p=new T.Vector3(x+n[0]*.3,y-.1,z+n[1]*.3);INTER.push({p,r:.3,n,label:()=>'switch '+(POWER.C[id].on?'off ':'on ')+POWER.C[id].label,use:()=>{POWER.toggle(id);set();AUD.click(p)},ok:()=>true})};
 add('sspa','SUBSTATION SS-PA  13.8 kV PRIMARY (T-PA1 .. T-PA4)',null,Y);
 for(const [b,L] of [['spal',[['L3','F-SPAL-3  1200A  MCC "MNSS"'],['L4','F-SPAL-4  1600A  LOAD CENTER "LCAL"'],['L6','F-SPAL-6  600A  WATER SUPPLY PUMPS'],['LBT','L-BT  2500A  300 HP FIRE PUMP']]],
   ['spar',[['RBT1','F-SPAR-BT1  ATS-SLA (EPC-SLA)'],['R1','F-SPAR-1  1200A  MCC "MNSS"'],['R4','F-SPAR-4  800A  WATER SUPPLY PUMPS'],['R8','F-SPAR-8  800A  SPKLR + JOCKEY PUMPS']]]]){
  add(b,'SWBD "'+b.toUpperCase()+'"  MAIN 4000A 480/277V',"sspa",Y);for(const [k,l] of L)add(b+':'+k,l,b,Y)}
 if(POWER.C.lcal)POWER.C.lcal.parent='spal:L4';else add('lcal','LOAD CENTER "LCAL"','spal:L4',Y);
 for(const [k,l] of [[3,'F-LCAL-3  BALCONY LTG (400A SW)'],[5,'F-LCAL-5  LTG PNLS LPC-SLA .. LPC-6A'],[6,'F-LCAL-6  LTG PNLS LPC-SL5A .. SL1A'],[8,'F-LCAL-8  EL 294 POWER (60A SW)'],[15,'F-LCAL-15  REC. PNLS RPC'],[16,'F-LCAL-16  BALCONY LTG (600A SW)']])add('lcal:'+k,l,'lcal',Y);
 for(const [id,par] of [['f2sw600','lcal:16'],['lpc1a','lcal:5'],['f2main','lcal:5']])if(POWER.C[id])POWER.C[id].parent=par;
 const LPL={1:'MAIN SERVICE CORRIDOR LTG',2:'STOCK ROOM LTG (MAIL RM)',3:'NORTH + SERVICE CORRIDOR LTG',4:'STOCK ROOM LTG (MAIL RM)',5:'EAST CORRIDOR + HALL LTG',6:'STOCK ROOM LTG (MAIL RM)',7:'PUMP ROOM LTG',8:'ELEV. LOBBY LTG (J CARS)',
  9:'CORE ROOMS + CLOSET LTG',10:'NORTH ROOMS LTG',11:'WEST VEST. + CORRIDOR LTG',12:'SUBSTATION LTG',13:'EAST LOBBY LTG',14:'WEST + SOUTH ROOMS LTG',15:'FE-5 CAR LTG',16:'TOILET RMS LTG'};
 add('lpcsla','LPC-SLA  277/480V','lcal:5',Y);const BRL=[];for(let i=1;i<=16;i++)BRL.push({id:add('lpcsla:'+i,LPL[i],'lpcsla',Y),label:LPL[i]});
 add('rpcsla','RPC-SLA  120/208V','lcal:15',Y);const BRR=[];for(let i=1;i<=8;i++)BRR.push({id:add('rpcsla:'+i,i<7?'RECEPTACLES':'SPARE','rpcsla',Y),label:i<7?'RECEPTACLES':'SPARE'});
 add('atssla','ATS-SLA  (NORMAL F-SPAR-BT1 / EMERG. F-ESB-19)',null,Y);add('epcsla','EMERGENCY POWER CENTER "EPC-SLA"','atssla',Y);add('epcsla:1','F-ESB  EMERG. PANELS, CL. "C"','epcsla',Y);add('epcsla:2','F-ESB  LOBBY EMERG. RISER','epcsla',Y);
 if(POWER.C.emr)POWER.C.emr.parent='epcsla:2';
 const EPL={1:'WEST VEST. LTG',3:'WEST CORRIDOR LTG',5:'EAST LOBBY (LOADING DOCK VEST.) LTG',7:'MAIN SERVICE CORRIDOR LTG',8:'SERVICE CORRIDOR LTG / EXIT',9:'CORE STUBS LTG',10:'SERVICE ALCOVE LTG',11:'SUBSTATION LTG',12:'SOUTH CORRIDOR LTG',13:'NORTH CORRIDOR + ELEV. LOBBY LTG',14:'NORTH-EAST CORRIDOR + PUMP RM LTG',15:'NORTH JUNCTION LTG',16:'EAST CORRIDOR + HALL LTG'};
 add('erpc1a','ERPC-1A  (1ST FL. CL. "C")','epcsla:1',Y1);const BRE=[];for(let i=1;i<=16;i++){const l=EPL[i]||'SPARE';BRE.push({id:add('erpc1a:'+i,l,'erpc1a',Y1),label:l})}
 add('erpc4a','ERPC-4A  (4TH FL. CL. "C": not built)','epcsla:1',FY(4));for(const [k,l] of [[2,'STAIR #3 LTG (2ND FL. UP)'],[6,'STAIR #3 EXIT LTS'],[3,'STAIRS #1 / #2 LTG'],[7,'STAIRS #1 / #2 + BALCONY EXIT LTS']])add('erpc4a:'+k,l,'erpc4a',FY(2));
 add('erpcsl5a','ERPC-SL5A  (SUB-LEVEL 5: not built)','epcsla:1',Y);for(const [k,l] of [[1,'CELLAR STAIR #3 EXIT LTS'],[3,'CELLAR STAIR #3 LTG'],[5,'STAIR VEST. LTG']])add('erpcsl5a:'+k,l,'erpcsl5a',Y);
 add('erpcsl3a','ERPC-SL3A  (SUB-LEVEL 3: not built)','epcsla:1',Y);for(const [k,l] of [[18,'STAIR K-1 LTG'],[20,'STAIR K-1 EXIT LTS'],[22,'STAIR VEST. LTG']])add('erpcsl3a:'+k,l,'erpcsl3a',Y);
 {const z0=-91.6,z1=-82;for(const [x0,x1,n] of [[-46.5,-42.6,'T-PA4'],[-39.5,-35.3,'T-PA3'],[-12.1,-7.9,'T-PA2'],[-5.1,-.9,'T-PA1']]){pad(x0,z0-2.6,x1,z1+1.7);gear(x0,z0,x1,z1,8,null,1);gear(x0+.3,z0-2.6,x1-.3,z0-.1,6.2,GDK,1);gear(x0+.2,z1+.1,x1-.2,z1+1.7,6.6,null,1);
    np((x0+x1)/2,Y+5.6,z1+1.71,[0,1],'SUBSTATION TRANSFORMER  '+n+'\n13.8 kV - 480/277V',2.6,.7);np((x0+x1)/2,Y+4.6,z1+1.71,[0,1],'DANGER\nHIGH VOLTAGE',1.6,.8,'#b3261e','#fff');np((x0+x1)/2,Y+4.9,z0-2.61,[0,-1],'2500A NETWORK PROTECTOR',2.2,.4);
    W.box((x0+x1)/2-.5,z0-1.9,(x0+x1)/2+.5,z0-.9,Y+6.53,Y+9.4,GEAR,NP)}
  W.box(-45,-93.6,-2.5,-92.4,Y+9.4,Y+10.4,GEAR,NP);W.box(-23.6,-92.4,-22.4,-89,Y+9.4,Y+10.4,GEAR,NP);W.box(-23.6,-90,-22.4,-89,Y+7.83,Y+9.4,GEAR,NP);np(-30,Y+9.9,-92.39,[0,1],'4000A BUS',2.4,.5);
  pad(-27.2,-91.4,-18.8,-83);gear(-27.2,-91.4,-18.8,-87.2,7.5,null,1);gear(-27.2,-87.2,-18.8,-83,7.5,null,1);gear(-34.5,-91,-29,-84,6,GDK);gear(-17,-91,-13.5,-84,6,GDK);
  np(-23,Y+7.3,-91.41,[0,-1],'SUBSTATION SWITCHBOARD  "SPAR"',5,.5);np(-23,Y+7.3,-82.99,[0,1],'SUBSTATION SWITCHBOARD  "SPAL"',5,.5);
  brk(-26.2,Y+5.6,-91.41,[0,-1],'spar',1.7);['RBT1','R1','R4','R8'].forEach((k,i)=>brk(-24.6+(i%2)*1.7+(i>1?1.7*0:0)+(i>1?0:0),Y+(i<2?5.6:4.2)-(0),-91.41,[0,-1],'spar:'+k,1.5));
  brk(-19.8,Y+5.6,-82.99,[0,1],'spal',1.7);['L3','L4','L6','LBT'].forEach((k,i)=>brk(-21.6-(i%2)*1.7,Y+(i<2?5.6:4.2),-82.99,[0,1],'spal:'+k,1.5));
  // LCAL on the south wall (between cols 1103 / 1104), EPC-SLA + ATS-SLA + the 150 kVA transformer at the north-west, the pull boxes
  const zs=-72.9;W.box(-18,zs-1.5,-10.3,zs,Y+.5,Y+7,GEAR,{tag:'gear',sub:false});np(-14.15,Y+6.6,zs-1.51,[0,-1],'LOAD CENTER  "LCAL"',3.4,.45);brk(-17,Y+5.6,zs-1.51,[0,-1],'lcal',1.6);
  [3,5,6,8,15,16].forEach((k,i)=>brk(-15.2+(i%3)*1.75,Y+(i<3?5.6:4.2),zs-1.51,[0,-1],'lcal:'+k,1.6));
  gear(-50.6,-102.6,-46.6,-100.4,6.5);np(-48.6,Y+6.4,-100.39,[0,1],'EMERGENCY POWER CENTER  "EPC-SLA"',3.2,.45);brk(-49.6,Y+5.2,-100.39,[0,1],'epcsla',1.5);brk(-47.9,Y+5.2,-100.39,[0,1],'epcsla:1',1.5);brk(-48.75,Y+3.8,-100.39,[0,1],'epcsla:2',1.5);
  gear(-42,-102.4,-38.5,-99.6,4.2);np(-40.25,Y+3.4,-99.59,[0,1],'150 KVA  480 - 208/120V',2,.4);W.box(-33.5,-102.7,-30.5,-101.6,Y+1.5,Y+6.5,GEAR,{tag:'gear',sub:false});np(-32,Y+5.9,-101.59,[0,1],'AUTOMATIC TRANSFER SWITCH\n"ATS-SLA"',2.2,.6);
  gear(-2.3,-77.4,3,-73.6,5,GDK);np(.35,Y+4.6,-77.41,[0,-1],'PULL BOX',1.4,.35);gear(5,-75.3,9.8,-73.4,6,GDK);W.box(-51,zs-.03,11.2,zs,Y+1.4,Y+1.62,CU,NP)}
 // ---- the pump room -- PUMPING STATION NO. 1, EL. 294' (the user's plumbing PART PLAN, round 073b; "ignore the little stair down to b2 inside the room. it
 //      was removed"; the 2001 plan's outlines for where things stand, the plan being NO SCALE): the house pumps No. 1 - 4 in a row in the north-west,
 //      their suction main from the meter and the 10" backflow preventer on the east wall; three hot water heaters on the west wall and the two
 //      circulating pumps by the shaft; south of columns 1108 / 1109 the FIRE PUMP, the SPKLR PUMP and the SPKLR JOCKEY PUMP with their starters;
 //      the 8" fire main under the slab.  ASSUMED: the pipes' heights, the pumps' shapes
 {const PIPE=mat('pipeGray',0x8d9496),INS=mat('pipeInsul',0xd9d6cc),HT=YT-Y,o={sub:false,phys:false};
  // a round pipe along one axis between two points (a group handed to KIT), a ball at an elbow
  const run=(a,b,r,m)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=Math.hypot(d[0],d[1],d[2]),g=grp((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
    part(g,new T.CylinderGeometry(r,r,L,14),m,0,0,0,Math.abs(d[2])>.01?PI/2:0,0,Math.abs(d[0])>.01?PI/2:0);KIT.take(g)},
   ell=(p,r,m)=>{const g=grp(p[0],p[1],p[2]);part(g,new T.SphereGeometry(r*1.12,12,8),m,0,0,0);KIT.take(g)},
   line=(pts,r,m)=>{for(let i=0;i<pts.length-1;i++){run(pts[i],pts[i+1],r,m);if(i)ell(pts[i],r,m)}},
   valve=(x,y,z,r,ax,m)=>{const g=grp(x,y,z);part(g,new T.CylinderGeometry(r*1.5,r*1.5,r*1.7,14),m,0,0,0,ax=='z'?PI/2:0,0,ax=='x'?PI/2:0);part(g,new T.CylinderGeometry(r*.28,r*.28,r*3.2,8),m,0,r*2.2,0);
    part(g,new T.CylinderGeometry(r*1.25,r*1.25,r*.22,14),m,0,r*3.8,0);KIT.take(g)};                                                          // a gate valve: its body, the rising stem, the handwheel
  // a horizontal pump on a pad: the motor, the pump's casing, the coupling; its plate on the motor's end.  ox: its length along x; fl: turned end for end
  const pump=(x,z,len,wd,name,ox,fl,m)=>{const w=wd/2,s_=fl?-1:1,Bx=(a0,c0,a1,c1,y0,y1,mm,oo)=>{const A0=Math.min(a0*s_,a1*s_),A1=Math.max(a0*s_,a1*s_);return ox?W.box(x+A0,z+c0,x+A1,z+c1,y0,y1,mm,oo):W.box(x+c0,z+A0,x+c1,z+A1,y0,y1,mm,oo)};
    Bx(-len/2,-w,len/2,w,Y,Y+.5,CN,{tag:'pad',sub:false});Bx(-len/2+.25,-w*.72,-len*.06,w*.72,Y+.5,Y+.5+w*1.5,GEAR,{tag:'gear',sub:false});
    Bx(len*.06,-w*.8,len/2-.25,w*.8,Y+.5,Y+.5+w*1.7,m,{tag:'gear',sub:false});Bx(-len*.06,-.12,len*.06,.12,Y+.5+w*.6,Y+.5+w*.85,M.steel,NP);
    const e=-s_*(len/2-.24);if(ox)np(x+e,Y+.5+w*.95,z,[-s_,0],name,Math.min(1.9,w*1.3),.36);else np(x,Y+.5+w*.95,z+e,[0,-s_],name,Math.min(1.9,w*1.3),.36);
    const q=s_*len*.28;return ox?[x+q,Y+.5+w*1.7,z]:[x,Y+.5+w*1.7,z+q]};                                                                   // -> the top of its casing (where its pipes rise)
  // ---- the fire pumps (red), their starters, the 8" fire main and the 6" line north
  const yF=Y+HT-2.1,fp=pump(76.6,-66.9,8.8,3.8,'FIRE PUMP',0,1,RED),sp=pump(83.45,-66.45,7.5,3.6,'SPKLR PUMP',0,1,RED),jp=pump(90.1,-67.2,4.6,2.2,'SPKLR JOCKEY PUMP',0,1,RED);
  line([[72.6,yF,-74.4],[97.02,yF,-74.4]],.36,RED);for(const [x,pz,r] of [[fp[0]-1.1,fp[2],.36],[fp[0]+1.1,fp[2],.36],[sp[0],sp[2],.28],[jp[0],jp[2],.12]]){line([[x,Y+.5+1.6,pz],[x,yF,pz],[x,yF,-74.4]],r,RED);if(r>.2)valve(x,Y+5.2,pz,r,'y',RED)}
  line([[82,yF-.5,-74.4+.36],[82,yF-.5,-93.95]],.27,RED);
  for(const [x0,x1,t] of [[73.9,77.5,'FIRE PUMP\nSTARTER'],[81.5,85.1,'SPKLR\nSTARTER']]){W.box(x0,-59,x1,-57,Y,Y+6.8,RED,{tag:'gear',sub:false});np((x0+x1)/2,Y+5.9,-59.01,[0,-1],t,2.2,.7)}
  // ---- the house pumps No. 4 .. 1 (north to south): vertical, a motor over each casing; the suction main low along the west wall, the discharge main overhead
  const yS=Y+1.5,yD=Y+HT-2.6,xs=61.2,xd=68.9;
  [-91.3,-86.1,-81.1,-76.0].forEach((z,i)=>{const x=65.6;W.box(x-1.4,z-1.4,x+1.4,z+1.4,Y,Y+.5,CN,{tag:'pad',sub:false});const g=grp(x,Y,z);
    part(g,new T.CylinderGeometry(.62,.72,1.5,18),GEAR,0,.5+.75,0);part(g,new T.CylinderGeometry(.5,.5,.5,16),M.steel,0,2.25,0);part(g,new T.CylinderGeometry(.56,.56,2.6,18),GEAR,0,3.8,0);part(g,new T.CylinderGeometry(.6,.6,.12,18),GDK,0,5.16,0);KIT.take(g);
    W.addPhys(x,z,.72,.72,0,Y,Y+5.3,'gear');np(x+.57,Y+3.9,z,[1,0],'PUMP NO. '+(4-i),1.0,.3);
    line([[xs,yS,z],[x-.6,yS,z]],.3,PIPE);valve(xs+1.5,yS,z,.3,'x',PIPE);line([[x+.6,yS,z],[xd,yS,z],[xd,yD,z]],.26,PIPE);valve(xd-1.1,yS,z,.26,'x',PIPE)});
  line([[xs,yS,-75.2],[xs,yS,-94.4],[xs,yD+.9,-94.4]],.4,PIPE);                                                                               // the suction main (10") and its rise
  line([[xs,yD+.9,-94.4],[70.6,yD+.9,-94.4],[70.6,yD+.9,-92.2],[94.6,yD+.9,-92.2],[94.6,yD+.9,-95.9],[94.6,Y+3,-95.9],[94.6,Y+3,-80.9],[94.6,Y+HT-.05,-80.9]],.4,PIPE);   // ... from the 10" C.W. down to the meter, the backflow preventer and round under the slab
  for(const z of [-93.6,-86.4,-82.0])valve(94.6,Y+3,z,.4,'z',PIPE);W.box(93.95,-84.9,95.25,-82.9,Y+2.2,Y+3.8,GDK,{tag:'gear',sub:false});np(93.94,Y+3,-83.9,[-1,0],'6" METER',.9,.3);
  {const g=grp(94.6,Y+3,-89.7);part(g,new T.CylinderGeometry(.75,.75,3.4,16),PIPE,0,0,0,PI/2,0,0);for(const z of [-1.1,1.1])part(g,new T.CylinderGeometry(.5,.5,.9,12),PIPE,0,.9,z);KIT.take(g);np(93.84,Y+3,-89.7,[-1,0],'10" BACKFLOW\nPREVENTER',1.3,.5)}
  for(const z of [-95.9,-89.7,-83.9,-80.9])W.box(94.45,z-.15,94.75,z+.15,Y,Y+2.6-.4,M.steel,NP);W.addPhys(94.6,-88.4,.8,7.7,0,Y,Y+4,'gear');
  line([[xd,yD,-91.3],[xd,yD,-73.2],[66.9,yD,-73.2],[66.9,yD,-58.5]],.33,PIPE);                                                              // the discharge main to the shaft
  // ---- the hot water heaters (three tanks on the west wall), the circulating pumps, the recording thermometer
  for(const z of [-70.8,-65.85,-60.8]){const x=62.75,g=grp(x,Y,z);W.box(x-1.5,z-1.5,x+1.5,z+1.5,Y,Y+.33,CN,{tag:'pad',sub:false});part(g,new T.CylinderGeometry(1.45,1.45,6.2,24),INS,0,.33+.5+3.1,0);part(g,new T.SphereGeometry(1.45,24,10,0,PI*2,0,PI/2),INS,0,7.03,0);
    for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]])part(g,new T.CylinderGeometry(.09,.09,.5,8),M.steel,a*.95,.58,b*.95);KIT.take(g);W.addPhys(x,z,1.45,1.45,0,Y,Y+8.5,'gear');np(x+1.47,Y+4.6,z,[1,0],'H.W. HEATER NO. 1',1.5,.3);
    line([[x,Y+8.4,z],[x,yD-.9,z],[66.2,yD-.9,z]],.14,INS)}
  line([[66.2,yD-.9,-70.8],[66.2,yD-.9,-58.5]],.16,INS);
  for(const x of [66.6,69.3]){W.box(x-.65,-56.2,x+.65,-54.4,Y,Y+.4,CN,{tag:'pad',sub:false});W.box(x-.4,-55.9,x+.4,-54.7,Y+.4,Y+1.5,GEAR,{tag:'gear',sub:false});line([[x,Y+1.5,-55.3],[x,yD-.9,-55.3]],.1,INS)}
  line([[66.2,yD-.9,-58.5],[66.2,yD-.9,-55.3],[69.3,yD-.9,-55.3]],.1,INS);np(67.95,Y+2.4,-53.81,[0,-1],'H.W.C. PUMPS NO. 1',1.5,.3);
  W.box(63.9,-58.38,64.9,-58.2,Y+4.4,Y+5.5,GDK,NP);np(64.4,Y+4.95,-58.39,[0,-1],'RECORDING\nTHERMOMETER',.8,.5);
  for(const [x,z] of [[75.9,-75.5],[87,-69.2],[66.3,-63.3]])W.box(x-.3,z-.3,x+.3,z+.3,Y,Y+.012,GDK,o)}                                           // the floor drains (3" F.D. "C")
 // ---- the fan room: the metal plenum against its east wall and the fan (the 2001 plan's outlines and labels)
 W.box(-89.3,-88.6,-69.7,-80.6,Y,Y+11,GALV,{tag:'gear',sub:false});gear(-98.8,-88.2,-92.8,-81.6,5,GALV);W.box(-92.8,-86.6,-89.3,-83.4,Y+1.2,Y+4.6,GALV,NP);np(-79.5,Y+6,-80.59,[0,1],'METAL PLENUM',2.4,.45);
 // ---- Elec. closet 'C': LPC-SLA and RPC-SLA on its north wall (E-A-7: "LP-C", "RPC"), the risers in the shaft's corner; ERPC-1A in the closet over it
 panel({x:8.9,z:-2.58,n:[0,1],y:Y+3,w:2,h:3.4,name:'LPC-SLA',main:{id:'lpcsla',label:'MAIN 277/480V 3PH 4W'},br:BRL});
 panel({x:6.3,z:-2.58,n:[0,1],y:Y+3.2,w:1.7,h:2.9,name:'RPC-SLA',main:{id:'rpcsla',label:'MAIN 120/208V 3PH 4W'},br:BRR});
 for(let i=0;i<6;i++)W.box(10.12,.4+i*.75,10.32,.6+i*.75,Y,YT,GEAR,NP);
 panel({x:5.03,z:5.3,n:[1,0],y:Y1+3.2,w:1.67,h:2.9,name:'ERPC-1A',nomain:true,main:{label:'MAIN LUGS 100A  120/208V 3PH 4W'},br:BRE});
 np(12.11,Y+5.4,-82.45,[1,0],'DANGER\nHIGH VOLTAGE\nSUBSTATION SS-PA',1.5,1.0,'#b3261e','#fff');np(-51.91,Y+5.4,-74.45,[-1,0],'DANGER\nHIGH VOLTAGE\nSUBSTATION SS-PA',1.5,1.0,'#b3261e','#fff');
 return{hd,sync:()=>hd.forEach(f=>f())}})();
