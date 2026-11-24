// ---------------------------------------------------------------------------------------------------------------
// THE BASE'S STAIRS (round 072b; the user, 2026-11-17 01:01: "2nd floor stair A layout all kinds of screwed + all stairs at base missing important details
// (signage, exit signs, pull station, THE STAIRS, etc)").  From the core plans: A-A-20 (1st floor core: STAIR #3 with the CELLAR STAIR #3 beside it) and
// A-A-22 (2nd floor core: STAIR #1 east, STAIR #2 west, STAIR #3 passing through).  #1 = stairway A, #2 = C, #3 = B (the upper floors' numbering).
//   B (#3)  from the lobby up through the 2nd floor and on: four flights of 9 risers to the 2nd floor's 22'-0" (7 1/3" risers, 10 3/8" treads), the
//           landings at the south (the doors: the service hall on the 1st floor, the centre hall on the 2nd) and the north; it goes on up two more flights
//           into the core floors (not built: its enclosure closed over there)
//   C (#2), A (#1)  the stairs that come down from the tower and end at the plaza level (the 2nd floor; their doors to the vestibules and the balcony's exit
//           doors): in these rooms (11'-11" / 12'-4" long) a storey of 12'-0" needs three flights -- 7 or 8 risers of 7.2" each, landings at both ends --
//           built from the 2nd floor up three flights into the closed core
// Each as the tower's stairs (17_stairs.js): steel pan treads with cement fill and the photoluminescent nosing stripes, steel risers, channel stringers,
// the soffit plate, a guard of balusters with its handrail on the well side, a wall rail on brackets, newels at the turns; landing edge stripes; painted
// walls; ceiling fixtures under each landing; the standpipe with its hose valve, rack and extinguisher cabinet at each floor; beside each door the STAIRWAY
// / FLOOR sign, on the door the re-entry sign (stair face) and the stair plaque (floor face); EXIT signs over the discharge doors; fire alarm pull stations
// beside each stair door and each exit door (the base's devices on their own PSR -- data/fire.json PSR-2, ASSUMED). The lights and exit signs on the emergency panel LPE-2MLA's spares 17 / 19 / 21 (round 072c, ASSUMED).
// ASSUMED: the flights' risers / treads (from the rooms' lengths and the storey heights); which lane each stair rises in first; the standpipes' corners;
// the cellar stair under B's second flight (A-A-20) is not built -- its lane closed off with a partition
// ---------------------------------------------------------------------------------------------------------------
const BSTAIRS=(()=>{const M=MAT,{Y1,Y2}=BASE,F2T=Y2+10,Y7=FY(7)-.34,ST={phys:false},PC=M.paintCore||M.paint,MB=BASE.MB,out=[];
 const YB=FY(-1);
 const S_=[
  // (round 073) CELLAR STAIR #3 (A-A-20 / E-A-7): from the service level (El 294) up four flights of 7 risers (6 7/8") under stair B's own flights to the lobby's
  // south landing, its door at the service level on the service corridor.  ASSUMED: its risers / landings (the well is the lobby stair's)
  {id:'B',num:3,cellar:true,open:true,r:[3.3,-23.9,12.6,-9.5],rb:[3.3,-23.9,12.6,-4.5],ax:'z',dEnd:1,upLane:'lo',FL:3.9,ML:5.0,y0:YB,n:7,R:16/28,NF:4,
   floors:[{f:-1,y:YB,door:[3.3,-7.5],n:[1,0],exitOut:[2.8,-7.5,-1,0],pull:[2.8,-5.0,-1,0]}],pipe:[12.15,-10.15,[-1,0],[0,-1]],cid:()=>'erpcsl5a:3',xcid:'erpc1a:8'},
  // (round 073) stair K-1 (outside the west wall, south of its vestibule: E-A-7) and stair J-4 (inside the north wall, in the pump room's north side: E-A-7,
  // the 2001 plan) from the service level: two flights up, closed over at the slab (where they come out above is not on the sheets in hand; E-A-7 marks J-4
  // "DN" -- the flights down are not built).  ASSUMED: their risers and which lane goes up
  {id:'K-1',r:[-113.67,68.73,-105.3,82],ax:'z',dEnd:1,upLane:'hi',FL:3.5,ML:3.3,y0:YB,n:7,R:16/28,NF:2,capY:Y1-1.34,fence:true,   /* (round 073b: entered from the hall on its south, open on the south and south-west; the user's arrow and railings) */
   holes:{s:[[-113.67,YB-1,-105.3,YB+7.5]],w:[[75.53,YB-1,82,YB+7.5]]},floors:[{f:-1,y:YB,open:true,pull:[-108.5,84.77,0,-1]}],pipe:[-105.75,81.55,[0,-1],[-1,0]],cid:()=>'erpcsl3a:18',xcid:'erpcsl3a:20'},
  {id:'J-4',r:[71.635,-103.2,89.665,-94.635],ax:'x',dEnd:-1,upLane:'lo',FL:8.4,ML:3.0,y0:YB,n:7,R:16/28,NF:2,capY:Y1-1.34,holes:{w:[[-102.27,YB-1,-98.63,YB+7.3]],n:[[74.93,YB-1,78.57,YB+7.3]]},
   floors:[{f:-1,y:YB,door:[71.635,-100.45],n:[1,0],exitOut:[70.965,-100.45,-1,0],pull:[69.4,-97.735,0,-1]}],pipe:[72.1,-95.1,[0,-1],[1,0]],cid:()=>'erpc1a:13',xcid:'erpc1a:13'},
  // the lobby's stair B (#3) from the concourse up, stairs C (#2) and A (#1) from the 2nd floor up (round 072b); their lights and exit signs on ERPC-4A (E-A-94)
  {id:'B',num:3,r:[3.3,-23.9,12.6,-9.5],r2:[3.3,-23.9,12.6,-4.8],ax:'z',dEnd:1,upLane:'lo',FL:3.9,ML:3.6,y0:Y1,n:9,R:22/36,NF:6,
   floors:[{f:1,y:Y1,door:[3.3,-11.7],n:[1,0],exit:true,pull:[2.78,-9.15,-1,0]},{f:2,y:Y2,door:[3.3,-7.0],n:[1,0],exitOut:[2.78,-7.0,-1,0],pull:[2.78,-4.0,-1,0]}],
   pipe:[12.15,-10.15,[-1,0],[0,-1]],cid:y=>y<Y2-1?'erpcsl5a:3':'erpc4a:2',xcid:'erpc4a:6'},
  {id:'C',num:2,r:[-60.5,14.1,-48.2,23.25],ax:'x',dEnd:-1,upLane:'lo',FL:3.67,ML:3.0,y0:Y2,n:8,R:.6,NF:3,
   floors:[{f:2,y:Y2,door:[-60.5,20.95],n:[1,0],exit:true,pull:[-61.02,22.9,-1,0]}],pipe:[-60.05,14.55,[0,1],[1,0]],cid:()=>'erpc4a:3',xcid:'erpc4a:7'},
  {id:'A',num:1,r:[52.1,16,64,23.25],ax:'x',dEnd:1,upLane:'hi',FL:3.67,ML:3.0,y0:Y2,n:7,R:.6,NF:3,
   floors:[{f:2,y:Y2,door:[64,17.75],n:[-1,0],exit:true,pull:[64.52,15.8,1,0]}],pipe:[63.55,22.8,[0,-1],[-1,0]],cid:()=>'erpc4a:3',xcid:'erpc4a:7'}];
 // the balcony exit doors' pull stations (inside, beside each door)
 // (round 077b, the user: "pull stations are required at every exit. there was one between each main set of 2 bays of swinging doors, at 3 and 6s exit
 // areas. (6s was on the exterior column next to the FCC) and 3s i think was in the little area with the chandelier before the big revolving door") -- on the
 // column between the two pairs of swinging doors of the plaza level's north, east and south entrances and the west vestibule's (floor 1); at 6 WTC's
 // entrance on the outer wall's column just west of it, the nearest the FCC; at 3 WTC's in its entrance area, on the column between its openings (ASSUMED)
 const EXITPULL=[[2,67.28,13.25,-1,0,'EAST EXIT'],[2,-67.28,17.4,1,0,'WEST EXIT'],
  [2,0,-101.6,0,1,'NORTH ENTRANCE'],[2,101.6,0,-1,0,'EAST ENTRANCE'],[2,0,101.6,0,-1,'SOUTH ENTRANCE'],[1,-101.6,0,1,0,'WEST VESTIBULE'],
  [1,-51.2,-101.6,0,1,'6 WTC ENTRANCE'],[1,0,103.95,0,1,'3 WTC ENTRANCE']],PULLS=[],T2=.02,YC1=326.75-302;
 for(const s of S_){const z=s.ax=='z',[x0,z0,x1,z1]=s.r,u0=z?z0:x0,u1=z?z1:x1,v0=z?x0:z0,v1=z?x1:z1,vm=(v0+v1)/2,g=.125,P=(v,u)=>z?[v,u]:[u,v];
  const B=(va,ua,vb,ub,y0,y1,m,o)=>{const p=P(va,ua),q=P(vb,ub);return W.box(Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1]),y0,y1,m,o)};
  const SG=(a,b,w,h,m)=>{const p=P(a[0],a[2]),q=P(b[0],b[2]);W.seg([p[0],a[1],p[1]],[q[0],b[1],q[1]],w,h,m)};          // a, b: [v, y, u]
  const phys=(va,ua,vb,ub,y0,y1,tag)=>{const p=P((va+vb)/2,(ua+ub)/2),hx=Math.max(.05,Math.abs(vb-va)/2),hu=Math.max(.05,Math.abs(ub-ua)/2);W.addPhys(p[0],p[1],z?hx:hu,z?hu:hx,0,y0,y1,tag||'guard')};
  const uD=s.dEnd>0?u1:u0,uF=s.dEnd>0?u0:u1,uDL=uD-s.dEnd*s.FL,uFL=uF+s.dEnd*s.ML,t=Math.abs(uDL-uFL)/(s.n-1),lane={lo:[v0+T2,vm-g],hi:[vm+g,v1-T2]},other=s.upLane=='lo'?'hi':'lo';
  const SW=.25,nose=(va,vb,u,y,d,f)=>{B(va,u,vb,u+d*SW,y,y+.01,M.glowStripe,ST);if(f)B(va,u-d*.008,vb,u,y-f,y,M.glowStripe,ST)};
  const flights=[],G={z,P,Rw:(va,ua,vb,ub)=>{const p=P(va,ua),q=P(vb,ub);return[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])]}};
  // ---- the flights
  for(let i=0;i<s.NF;i++){const fromD=i%2==0,L=lane[fromD?s.upLane:other],yi=s.y0+i*s.n*s.R,uS=fromD?uDL:uFL,dir=fromD?-s.dEnd:s.dEnd,R=s.R,TH=.17;
   for(let k=0;k<s.n-1;k++){const ua=uS+dir*k*t,y=yi+(k+1)*R;B(L[0]+.06,ua,L[1]-.06,ua+dir*t,y-TH,y,{s:M.stairSteel,t:M.stairFloor,b:M.stairSteel},ST);
    B(L[0]+.06,ua,L[1]-.06,ua+dir*.024,y-R,y-TH,M.stairSteel,ST);nose(L[0]+.06,L[1]-.06,ua,y,dir,.13);   /* (the riser behind the nosing's line, not standing on the tread below: no T into it) */
    for(const [a,b] of [[L[0]+.06,L[0]+.06+SW],[L[1]-.06-SW,L[1]-.06]])B(a,ua+dir*SW,b,ua+dir*t,y,y+.01,M.glowStripe,ST);phys(L[0],ua,L[1],ua+dir*t,y-R,y,'floor')}
   const uE=uS+dir*(s.n-1)*t,nl=u=>yi+R+dir*(u-uS)/t*R,ua0=uS-dir*t*.9,off=R+TH+.02;
   for(const v of [L[0]+.03,L[1]-.03])SG([v,nl(ua0)+.15-(.15+off)/2,ua0],[v,nl(uE)+.15-(.15+off)/2,uE],.06,.15+off,M.railCream);   /* (up to the treads' ends, not into them) */                        // stringers
   SG([(L[0]+L[1])/2,nl(ua0+dir*.4)-off-.025,ua0+dir*.4],[(L[0]+L[1])/2,nl(uE)-off-.025,uE],L[1]-L[0]-.14,.05,M.stairSteel);                              // soffit plate
   // the guard on the well side, its handrail 2'-10" over the nosings; the wall rail on brackets
   const vg=L===lane.lo?vm-g-.06:vm+g+.06,a={uA:uS,yA:yi,uB:uE,yB:yi+s.n*R},h=2.83,nb=Math.max(2,Math.round(Math.abs(a.uB-a.uA)/(5/12)));
   SG([vg,a.yA+.12,a.uA],[vg,a.yB+.12,a.uB],.1,.06,M.railCream);SG([vg,a.yA+h-.1,a.uA],[vg,a.yB+h-.1,a.uB],.1,.06,M.railCream);SG([vg,a.yA+h,a.uA],[vg,a.yB+h,a.uB],.14,.14,M.glowRail);
   for(let k=1;k<nb;k++){const q=k/nb,u=a.uA+(a.uB-a.uA)*q,y=a.yA+(a.yB-a.yA)*q;B(vg-.021,u-.021,vg+.021,u+.021,y+.12,y+h-.1,M.railCream,ST)}
   phys(vg-.06,a.uA,vg+.06,a.uB,Math.min(a.yA,a.yB),Math.max(a.yA,a.yB)+h);
   const vw=L===lane.lo?v0+T2:v1-T2,sd=L===lane.lo?1:-1,vr=vw+sd*.25;SG([vr,a.yA+2.83,a.uA],[vr,a.yB+2.83,a.uB],.13,.13,M.glowRail);
   for(const q of [.15,.85]){const u=a.uA+(a.uB-a.uA)*q,y=a.yA+(a.yB-a.yA)*q;B(Math.min(vw,vr),u-.04,Math.max(vw,vr),u+.04,y+2.7,y+2.76,M.railCream,ST)}
   flights.push({i,fromD,L,yi,yo:yi+s.n*R,uS,uE,dir})}
  // ---- the landings, at the end each flight reaches (the walls' paint is 1/4" inside the room's faces: the landings stop at it); the newel at the well's end
  const landY=[s.y0];for(const fl of flights)landY.push(fl.yo);
  landY.forEach((y,k)=>{const atD=k%2==0,uA=atD?uDL:uFL,uB=(atD?uD:uF)-(atD?s.dEnd:-s.dEnd)*T2,fl=s.floors.find(q=>Math.abs(q.y-y)<.01),topO=s.open&&k==landY.length-1,bot=(fl&&y==s.y0)||topO;   /* (an open top: the floor it reaches is the landing) */
   if(!bot)B(v0+T2,uA,v1-T2,uB,y-.5,y,{s:M.stairSteel,t:M.stairFloor,b:M.stairSteel});
   // B's landing at the 2nd floor runs on to its door (over the solid storey south of the well): one floor finish over both
   const ext=atD&&s.r2&&Math.abs(y-Y2)<.01;if(ext){const e=s.r2[3]-T2;W.box(v0+T2,uA,v1-T2,e,y,y+.012,M.stairFloor,{sub:false,phys:false})}
   if(topO)return;
   const yn=bot||ext?y+.015:y;nose(v0+T2+.03,v1-T2-.03,uA,yn,atD?s.dEnd:-s.dEnd,bot||ext?0:.13);   /* (into the landing) */
   B(vm-.1,uA-.1,vm+.1,uA+.1,bot?y:y-.58,y+3.5,M.railCream,{tag:'guard'});
   if(s.fence&&k==0)phys(lane[other][0],uA-.02,lane[other][1],uA+.02,y,y+3.5);   /* (round 073b: the space under the return flight railed off from the hall -- 29_yservice.js draws the railing) */   /* (round 073: the newel's foot an inch below the landing's underside -- it lay in that plane and flickered from below) */
   // its fixture under the landing above (lighting the one below); the top landing's on the closure
   if(k>0){const p=P(vm,(uA+(atD?uD:uF))/2);surfaceStrip(p[0],y-.5,p[1],z?'x':'z',s.cid(y-1),null)}
   // (the cellar stair: its room runs on past the well at the service level -- the landing over it has a guard along its open end)
   if(s.rb&&atD&&k>0){const yy=y;B(v0+T2,uB-.08,v1-T2,uB,yy+3.4,yy+3.5,M.glowRail,ST);B(v0+T2,uB-.07,v1-T2,uB-.01,yy+.1,yy+.22,M.railCream,ST);
    const nb=Math.round((v1-v0)/(5/12));for(let i=1;i<nb;i++){const v=v0+(v1-v0)*i/nb;B(v-.021,uB-.061,v+.021,uB-.019,yy+.22,yy+3.4,M.railCream,ST)}phys(v0,uB-.1,v1,uB,yy,yy+3.5)}});
  // the top landing: a guard across the lane the next flight would have risen in; the enclosure closed over 8'-6" above it
  if(s.open)s.yc=landY[landY.length-1]-.33;else{const k=landY.length-1,y=landY[k],atD=k%2==0,uA=atD?uDL:uFL,Lo=lane[atD?s.upLane:other];B(Lo[0],uA-.06,Lo[1],uA+.06,y+3.4,y+3.5,M.glowRail,ST);B(Lo[0],uA-.04,Lo[1],uA+.04,y+.1,y+.22,M.railCream,ST);
   const n=Math.round((Lo[1]-Lo[0])/(5/12));for(let i=1;i<n;i++){const v=Lo[0]+(Lo[1]-Lo[0])*i/n;B(v-.021,uA-.021,v+.021,uA+.021,y+.22,y+3.4,M.railCream,ST)}phys(Lo[0],uA-.06,Lo[1],uA+.06,y,y+3.5);
   const yc=s.capY||y+8.5,R2=s.r2||s.r;W.box(R2[0],R2[1],R2[2],R2[3],yc,yc+.33,{s:M.slab,t:M.slab,b:PC},{sub:false});if(!s.capY)W.box(R2[0],R2[1],R2[2],R2[3],yc+.33,Y7,{s:MB,t:M.concrete,b:M.concrete},{tag:'wall',sub:false});
   const p=P(vm,(uA+(atD?uD:uF))/2);surfaceStrip(p[0],yc,p[1],z?'x':'z',s.cid(y),null);s.yc=yc}
  // ---- the walls' paint: every face of the well, the end walls between the side walls' paint, round the doors (the doors' partitions keep their own faces)
  const skin=(face,a,b,y0,y1,holes,r)=>{if(b-a<.01||y1-y0<.01)return;for(const q of rectMinus(a,y0,b,y1,holes||[])){
    if(face=='n')W.box(q[0],r[1],q[2],r[1]+T2,q[1],q[3],PC,{sub:false,phys:false});else if(face=='s')W.box(q[0],r[3]-T2,q[2],r[3],q[1],q[3],PC,{sub:false,phys:false});
    else if(face=='w')W.box(r[0],q[0],r[0]+T2,q[2],q[1],q[3],PC,{sub:false,phys:false});else W.box(r[2]-T2,q[0],r[2],q[2],q[1],q[3],PC,{sub:false,phys:false})}};
  const walls=(r,y0,y1,o)=>{o=o||{};const has=k=>o[k]!==false;for(const k of 'we')if(has(k))skin(k,r[1],r[3],y0,y1,o[k],r);
   const xa=r[0]+(has('w')?T2:0),xb=r[2]-(has('e')?T2:0);for(const k of 'ns')if(has(k))skin(k,xa,xb,y0,y1,o[k],r)};
  if(s.cellar){}   /* (its walls are the service level's: 29_yservice.js) */
  else if(s.id=='B'){const r=s.r,r2=s.r2;
   W.box(2.8,r[1],3.3,r[3],Y1+9,YC1,M.concrete,{sub:false,phys:false});                                       // over the door's partition (9'-0") up to the block
   W.box(r[0]+T2,-13.4,r[2]-T2,r[3]-T2,Y1,Y1+.012,M.stairFloor,{sub:false,phys:false});                       // the floor landing's finish
   walls(r,Y1,Y1+9,{w:false});walls(r,Y1+9,Y2,{});walls(r2,Y2,s.yc,{w:[[-9.5,Y2-1,-4.5,F2T]],s:undefined});}
   /* (round 073: the cellar stair is built -- the partition and divider that closed its lane in round 072b are gone) */
  else if(s.capY)walls(s.r,s.y0,s.yc,s.holes||{});
  else walls(s.r,F2T,s.yc,{});
  // ---- the standpipe at each floor
  {const [px,pz,o,sd]=s.pipe;standpipe(px,pz,s.y0-.33,s.yc,s.floors.map(q=>q.y),o,sd)}
  // ---- each floor's door: the stair sign beside it, the re-entry sign / plaque on its leaf, EXIT over a discharge door, a pull station on the floor side
  for(const q of s.floors){if(q.open){if(q.pull)PULLS.push([q.f,[q.pull[0],q.pull[1],q.pull[2],q.pull[3],'STAIR '+s.id+' FL '+(q.f<1?'B'+(-q.f):q.f)]]);continue}   /* (a stair entered from an open hall: no door, its sign on the hall's wall) */
   const [dx,dz]=q.door,n=q.n,Y=q.y,al=[Math.abs(n[1]),Math.abs(n[0])],ins=[dx+n[0]*T2,dz+n[1]*T2];
   const rr=s.r2&&Y>=Y2?s.r2:s.rb&&Y==s.y0?s.rb:s.r,hi=al[1]?rr[3]:rr[2],c0=al[1]?dz:dx,off=(c0+2.35<hi-.6)?2.35:-2.35;
   KIT.take(signPlate(ins[0]+al[0]*off,Y+5.1,ins[1]+al[1]*off,n,1.0,.75,'STAIRWAY '+s.id,'FLOOR','#000',q.f<1?'B'+(-q.f):String(q.f)));
   const d=DOORS.find(o=>Math.abs(o.cx-dx)<1&&Math.abs(o.cz-dz)<1.2&&Math.abs(o.y0-Y)<.5);
   if(d){d.g.updateMatrixWorld(true);const lw=d.col.hx*2,a=new T.Vector3(lw/2,5.6,LT).applyMatrix4(d.body.matrixWorld),b=new T.Vector3(lw/2,5.6,-LT).applyMatrix4(d.body.matrixWorld),
     side=(a.x-b.x)*n[0]+(a.z-b.z)*n[1]>0?1:-1;
    const k=signPlate(0,0,0,[0,1],1.1,.55,'RE-ENTRY','RE-ENTRY ON THIS FLOOR','#000',null);k.position.set(lw/2,5.6,side*(LT/2+.014));k.rotation.y=side>0?0:PI;d.body.add(k);
    const pq=doorPlaque(s.id);pq.position.set(lw/2,5.0,-side*(LT/2+.014));pq.rotation.y=side>0?PI:0;d.body.add(pq);out.push({id:s.id,f:q.f,door:d})}
   if(q.exit)exitSign({x:ins[0],z:ins[1],n,y:Y+7.75,over:true,cid:s.xcid});
   if(q.exitOut)exitSign({x:q.exitOut[0],z:q.exitOut[1],n:[q.exitOut[2],q.exitOut[3]],y:Y+7.75,over:true,cid:s.xcid});
   if(q.pull)PULLS.push([q.f,[q.pull[0],q.pull[1],q.pull[2],q.pull[3],'STAIR '+s.id+' FL '+(q.f<1?'B'+(-q.f):q.f)]])}}
 for(const [f,x,zz,nx,nz,l] of EXITPULL)PULLS.push([f,[x,zz,nx,nz,l]]);   // (built by the fire alarm, 30_fire.js: PSR-2)
 return{S:S_,doors:out,pulls:PULLS}})();
