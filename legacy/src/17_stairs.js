// ---------------------------------------------------------------------------------------------------------------
// STAIRS (A-204 / A-205 typical stair details; 81-83 core plans; B-145 / B-147 for the two stairs between 82 and 83).
// Every stair is a switchback in plan coordinates of its own: u along the run, v across; two lanes, a floor landing at one end
// (the stair's door is on it), a mid landing at the other.  The flight leaving a floor rises in the up lane, the one arriving
// at a floor in the other lane (the door side).
//   treads: cement fill in a steel pan, steel risers, channel stringers both sides
//   guard: 1/2" sq balusters at 5" welded into 1-1/2" channels top and bottom, round handrail on top, 2-1/2" newel posts at the
//          turns; wall handrail on brackets on the outer walls
//   paint: slate-gray treads and landings; photoluminescent paint (cream, glows faintly in the dark) on every nosing and both
//          ends of every tread, along every landing edge, a U-shaped path band across each landing (1' wide, 1' off the walls), on the handrails
//   per floor: ceiling fluorescent under the landing above (on a unit battery, 90 min), wall fluorescent over the mid landing on the end wall; standpipe in
//          the landing corner away from the door with its hose valve, hose rack and the fire extinguisher cabinet beside it;
//          A / B / C: the stair + floor sign beside the door, the re-entry sign on the door's stair face, the stair letter plaque
//          on its corridor face
// fields: box = inner faces [x0,z0,x1,z1]; ax = the run axis; land / door = 'lo' | 'hi' (the floor landing's end of the run; the
//   side across the run the door / arriving lane is on); dl / ml = floor / mid landing depth; rise = [risers up to the mid
//   landing, risers on]; base = nothing below the first floor (else the stair visibly continues down one half-storey and its
//   enclosure is closed off a storey below); encl = floors with the enclosure furnishings (default: all); gap = between lanes;
//   div = on the first floor of a base stair, where the lane divider under the arriving flight ends (u); hall = {floor: [x, z, n]}:
//   the door from the corridor onto the stair's vestibule (82's transfer floor), which carries the stair plaque too, on its face n
// ---------------------------------------------------------------------------------------------------------------
const STAIRS=[
 {id:'C',box:[-81.43,-43.4,-73.79,-28.33],ax:'z',land:'lo',door:'hi',dl:4.8,ml:3.67,base:true,floors:[77,78,79,80,81,82],doorAt:-41.3,sign:true,hall:{82:[-70.49,-23.7,[0,1]]}},
 {id:'A',box:[73.64,-43.05,81.43,-27.92],ax:'z',land:'lo',door:'lo',dl:4.8,ml:3.67,base:true,floors:[77,78,79,80,81,82],doorAt:-41.3,sign:true,hall:{82:[70.36,-23.38,[0,1]]}},
 {id:'B',box:[3.45,5.33,12.94,24.26],ax:'z',land:'hi',door:'lo',dl:7.86,ml:4.47,base:true,floors:[77,78,79,80,81,82,83],doorAt:22.1,sign:true,up:true},
 // from 82 up (west #2 = stairway C, east #1 = stairway A above the transfer floor; B-145 / B-147): the first flight in the 82 core
 // hallway, the mid landing at the hallway's end, the second flight over the closet (west) / duct space (east) beside it; 19 risers
 // to the storey; 3'-10-1/2" mid landing, 9-1/2" treads; the door on 83 off the corridor
 {id:'2',letter:'C',box:[-21.65,-22.935,-4.28,-15.33],ax:'x',land:'lo',door:'hi',dl:6.36,ml:3.875,floors:[82,83],rise:[10,9],base:true,encl:[83],gap:.33,doorAt:-19.25,sign:true,up:true},
 {id:'1',letter:'A',box:[14.99,-22.715,33.15,-15.2],ax:'x',land:'hi',door:'hi',dl:7.16,ml:3.875,floors:[82,83],rise:[10,9],base:true,encl:[83],gap:.33,div:29.32,doorAt:30.1,sign:true,up:true}];
// a stair marked up continues past its top floor: its flights run on to the floor above (not built yet), where the enclosure is
// walled and closed over for now
const PIPES=[];   // each stair's standpipe: {id, x, z, out (into the stair), side (the way its valve / rack / cabinet run along the wall), ys (floors)}
const stairTop=s=>s.floors[s.floors.length-1]+(s.up?1:0);
// geometry of the storey from floor f up (f omitted: the stair's first): risers 20 to a 12'-0" storey, 24 to a 14'-0" one (half to the
// mid landing, half on) unless the stair gives its own (rise); a taller storey's flights start nearer the wall (the floor landing
// shortened to 3'-6" at least) so the treads keep 8-1/2" or more.  ue = the floor landing's edge at floor f (the up flight's
// foot and the last flight's head from the storey below, whichever reaches further)
function stairGeo(s,f){const z=s.ax!='x',b=s.box,[v0,u0,v1,u1]=z?b:[b[1],b[0],b[3],b[2]],lo=s.land=='lo',dir=lo?1:-1,vm=(v0+v1)/2,g=(s.gap||.24)/2;
 f=f==null?s.floors[0]:f;const h=SH(f),[nU,nA]=s.rise||(h>12.5?[12,12]:[10,10]),R=h/(nU+nA),L=u1-u0,dl=h>12.5&&!s.rise?Math.max(3.5,Math.min(s.dl,L-s.ml-(nU-1)*.72)):s.dl;
 const ul=lo?u0+dl:u1-dl,um=lo?u1-s.ml:u0+s.ml,t=Math.abs(um-ul)/(nU-1),ua=um-dir*(nA-1)*t;
 const pf=FLOORS_A[FLOORS_A.indexOf(f)-1],pa=s.floors.includes(pf)||(s.base?false:pf>=s.floors[0]-1)?stairGeo1(s,pf).ua:ua,ue=lo?Math.max(ul,pa):Math.min(ul,pa);
 const hi=s.door=='hi',arrH=hi?[vm+g,v1]:[v0,vm-g],upH=hi?[v0,vm-g]:[vm+g,v1];
 const P=(v,u)=>z?[v,u]:[u,v],Rw=(va,ua_,vb,ub)=>z?[Math.min(va,vb),Math.min(ua_,ub),Math.max(va,vb),Math.max(ua_,ub)]:[Math.min(ua_,ub),Math.min(va,vb),Math.max(ua_,ub),Math.max(va,vb)];
 return{f,h,z,v0,u0,v1,u1,vm,g,lo,dir,nU,nA,R,ul,um,t,ua,ue,uaP:pa,hi,arrH,upH,P,Rw,uWall:lo?u0:u1,uEnd:lo?u1:u0,
  land:lo?[v0,u0,v1,ue]:[v0,ue,v1,u1],mid:lo?[v0,um,v1,u1]:[v0,u0,v1,um],encl:s.encl||s.floors}}
// the arriving flight's head (ua) of the storey from floor f (no landing edge: avoids recursing down the stack)
function stairGeo1(s,f){const lo=s.land=='lo',dir=lo?1:-1,b=s.box,z=s.ax!='x',[u0,u1]=z?[b[1],b[3]]:[b[0],b[2]],h=SH(f),[nU,nA]=s.rise||(h>12.5?[12,12]:[10,10]),L=u1-u0,
 dl=h>12.5&&!s.rise?Math.max(3.5,Math.min(s.dl,L-s.ml-(nU-1)*.72)):s.dl,ul=lo?u0+dl:u1-dl,um=lo?u1-s.ml:u0+s.ml,t=Math.abs(um-ul)/(nU-1);return{ua:um-dir*(nA-1)*t}}
// slab openings at floor f: the well beyond the floor landing, on every floor the stair passes through
function stairHoles(f){const H=[];for(const s of STAIRS){const fl=s.floors;if(f<fl[0]+(s.base?1:0)||f>stairTop(s))continue;const G=stairGeo(s,f);
  // lane by lane: the up lane open from its flight's foot, the arriving lane from the last flight's head, the gap between from the
  // further of the two (the newel stands on it); a taller storey's flights start nearer the wall than the 12' storeys' end
  const e=G.uEnd+G.dir*.05,top=f==stairTop(s)&&!s.up,uu=top?G.ue:G.ul;
  H.push(G.Rw(G.upH[0]-(G.hi?.05:0),uu,G.upH[1]+(G.hi?0:.05),e),G.Rw(G.arrH[0]-(G.hi?0:.05),G.uaP,G.arrH[1]+(G.hi?.05:0),e),G.Rw(G.vm-G.g,G.ue,G.vm+G.g,e))}return H}
// the framing keep-out at a slab: every stairwell the slab's storey belongs to (the storey under it), and the one over a top floor
function stairKeepout(Y){const f=storeyAt(Y+.5),K=[];for(const s of STAIRS){const fl=s.floors;if(f>=fl[0]+(s.base?1:0)&&f<=stairTop(s)+1)K.push([s.box[0]-.3,s.box[1]-.3,s.box[2]+.3,s.box[3]+.3])}return K}
// the photoluminescent egress path on the floor of a transfer route (82: from the upper stair, down the transfer corridor, through
// the passage and the vestibule to the lower stair's door): a cream band 1' wide along the route's centre line, a square at each turn
const TRANSFER_PATHS={82:[[[-15.29,-21.2],[-55.15,-21.2],[-55.15,-25.25],[-70.4,-25.25],[-70.4,-41.3],[-73.54,-41.3]],
                          [[25.99,-20.89],[54.7,-20.89],[54.7,-25.01],[70.4,-25.01],[70.4,-41.3],[73.39,-41.3]]]};
function transferPaths(){for(const f in TRANSFER_PATHS){const Y=FY(+f);for(const P of TRANSFER_PATHS[f])for(let i=0;i+1<P.length;i++){const [a,b]=[P[i],P[i+1]],h=.5,e0=i>0?h:0,e1=i+2<P.length?h:0;
  const x0=Math.min(a[0],b[0]),x1=Math.max(a[0],b[0]),z0=Math.min(a[1],b[1]),z1=Math.max(a[1],b[1]),hz=a[1]==b[1];
  W.box(hz?x0-(a[0]<b[0]?e0:e1):x0-h,hz?z0-h:z0-(a[1]<b[1]?e0:e1),hz?x1+(a[0]<b[0]?e1:e0):x1+h,hz?z1+h:z1+(a[1]<b[1]?e1:e0),Y+.02+i*.001,Y+.026+i*.001,MAT.glowStripe,{phys:false})}}}
function buildStairs(){
 const M=MAT,ST={phys:false};transferPaths();
 // stair lights per floor: floor f's STAIR LTG breaker feeds its floor landing's fixture (stairL f, on a 90 min unit battery) and the
 // mid landing's just below it (stairM f); the mid landings' fixtures have no batteries
 const SC=(k,f)=>{const id='stair'+k+f;if(!POWER.C[id]){POWER.add(id,k=='L'?'STAIR LTG '+f+' (LANDING)':'STAIR LTG '+f+' (MID LANDING)','stair'+f);if(k=='L')POWER.battery(id,5400)}return id};   // do not
 for(const s of STAIRS){const G0=stairGeo(s),G=G0,fl=s.floors,bot=fl[0],top=fl[fl.length-1],last=stairTop(s),P=G.P,dir=G.dir;
  const B=(va,ua,vb,ub,y0,y1,m,o)=>{const r=G.Rw(va,ua,vb,ub);return W.box(r[0],r[1],r[2],r[3],y0,y1,m,o)};
  const S=(a,b,w,h,m)=>{const p=P(a[0],a[2]),q=P(b[0],b[2]);W.seg([p[0],a[1],p[1]],[q[0],b[1],q[1]],w,h,m)};      // a, b: [v, y, u]
  const phys=(va,ua,vb,ub,y0,y1)=>{const r=G.Rw(va,ua,vb,ub);W.addPhys((r[0]+r[2])/2,(r[1]+r[3])/2,Math.max(.05,(r[2]-r[0])/2),Math.max(.05,(r[3]-r[1])/2),0,y0,y1,'guard')};
  const SW=.25,nose=(va,vb,u,y,d,f)=>{B(va,u,vb,u+d*SW,y,y+.01,M.glowStripe,ST);if(f)B(va,u-d*.008,vb,u,y-f,y,M.glowStripe,ST)};   // photoluminescent stripe (3") at an edge (d: into the tread), wrapped f down its front face
  // the landing path (photo): a solid cream band 1' wide, set 1' in from the walls, from where one flight meets the landing round
  // the far end to where the other does -- a U; the gray margin is left between it and the walls.  uA / uU: the arriving / up
  // lane's edge of the landing, uFar: its far (end) wall
  const upath=(y,uA,uU,uFar)=>{const w=1,i=1,sg=Math.sign(uFar-uA),vA=G.hi?G.v1:G.v0,vU=G.hi?G.v0:G.v1,kA=G.hi?-1:1,kU=-kA,uc=uFar-sg*(i+w);
   B(vA+kA*i,uA+sg*SW,vA+kA*(i+w),uc,y,y+.01,M.glowStripe,ST);B(vU+kU*i,uU+sg*SW,vU+kU*(i+w),uc,y,y+.01,M.glowStripe,ST);   // the two legs
   B(vA+kA*i,uc,vU+kU*i,uFar-sg*i,y,y+.01,M.glowStripe,ST)};                                                                  // across the far end
  // one flight in lane [va,vb]: n risers from (uFrom, yFrom) running dirF; the last riser lands on the landing edge
  // each tread: the cement fill in its steel pan (2"), the riser plate under its nosing down to the tread below; under them the
  // flat steel soffit plate along the stair's underside line, the 12" channel stringers both sides from the nosing line down to it
  const flight=(va,vb,uFrom,yFrom,n,dirF,Q)=>{const t=Q.t,R=Q.R,uTo=uFrom+dirF*(n-1)*t,TH=.17,k=R/t;
   for(let i=0;i<n-1;i++){const ua=uFrom+dirF*i*t,y=yFrom+(i+1)*R;B(va+.06,ua,vb-.06,ua+dirF*t,y-TH,y,{s:M.stairSteel,t:M.stairFloor,b:M.stairSteel},ST);
    B(va+.06,ua,vb-.06,ua+dirF*.024,y-R,y-TH,M.stairSteel,ST);nose(va+.06,vb-.06,ua,y,dirF,.13);for(const [a,b] of [[va+.06,va+.06+SW],[vb-.06-SW,vb-.06]])B(a,ua+dirF*SW,b,ua+dirF*t,y,y+.01,M.glowStripe,ST);phys(va,Math.min(ua,ua+dirF*t),vb,Math.max(ua,ua+dirF*t),y-R,y)}
   const nl=u=>yFrom+R+dirF*(u-uFrom)*k,u0=uFrom-dirF*t*.9,u1=uTo,off=R+TH+.02;                                   // nosing line; the underside is off below it
   for(const v of [va+.03,vb-.03])S([v,nl(u0)+.15-(.15+off)/2,u0],[v,nl(u1)+.15-(.15+off)/2,u1],.06,.15+off,M.railCream);   // stringers (round 072b: up to the treads' ends, the risers behind the nosings -- neither runs into the other: the screen audit)
   S([(va+vb)/2,nl(u0+dirF*.4)-off-.025,u0+dirF*.4],[(va+vb)/2,nl(u1)-off-.025,u1],vb-va-.14,.05,M.stairSteel);              // soffit plate
   return{uA:uFrom,yA:yFrom,uB:uTo,yB:yFrom+n*R}};
  // guard along the well on a flight's inner edge (v = rail line), handrail 2'-10" over the nosings
  const guard=(v,a,h)=>{const n=Math.max(2,Math.round(Math.abs(a.uB-a.uA)/(5/12)));
   S([v,a.yA+.12,a.uA],[v,a.yB+.12,a.uB],.1,.06,M.railCream);S([v,a.yA+h-.1,a.uA],[v,a.yB+h-.1,a.uB],.1,.06,M.railCream);S([v,a.yA+h,a.uA],[v,a.yB+h,a.uB],.14,.14,M.glowRail);
   for(let i=1;i<n;i++){const k=i/n,u=a.uA+(a.uB-a.uA)*k,y=a.yA+(a.yB-a.yA)*k;B(v-.021,u-.021,v+.021,u+.021,y+.12,y+h-.1,M.railCream,ST)}
   phys(v-.06,a.uA,v+.06,a.uB,Math.min(a.yA,a.yB),Math.max(a.yA,a.yB)+h)};
  const newel=(u,y0,y1)=>B(G.vm-.1,u-.1,G.vm+.1,u+.1,y0,y1,M.railCream,{tag:'guard'});
  const wallRail=(v,a,side)=>{const vr=v-side*.25;S([vr,a.yA+2.83,a.uA],[vr,a.yB+2.83,a.uB],.13,.13,M.glowRail);
   for(const k of [.15,.85]){const u=a.uA+(a.uB-a.uA)*k,y=a.yA+(a.yB-a.yA)*k;B(Math.min(v,vr),u-.04,Math.max(v,vr),u+.04,y+2.7,y+2.76,M.railCream,ST)}};
  const vi=G.hi?G.vm-.06:G.vm+.06,vo=G.hi?G.vm+.06:G.vm-.06,vUpWall=G.hi?G.v0:G.v1,vArrWall=G.hi?G.v1:G.v0,sUp=G.hi?-1:1;   // rail lines: up lane / arriving lane side of the well
  const endN=G.z?[0,-dir]:[-dir,0],lenAx=G.z?'x':'z';
  // ---- per storey: the flight leaving each floor but the top, the mid landing, the flight arriving at the floor above
  for(let f=s.base?bot:FLOORS_A[FLOORS_A.indexOf(bot)-1];f<last;f=nextF(f)){const G=stairGeo(s,f),Y=FY(f),ym=Y+G.nU*G.R,Gn=stairGeo(s,nextF(f));
   if(f>=bot){const a=flight(G.upH[0],G.upH[1],G.ul,Y,G.nU,dir,G);guard(vi,a,2.83);wallRail(vUpWall,a,sUp)}
   B(G.mid[0],G.mid[1],G.mid[2],G.mid[3],ym-.5,ym,{s:M.stairSteel,t:M.stairFloor,b:M.stairSteel});nose(G.v0+.05,G.v1-.05,G.um,ym,dir,.13);upath(ym,G.um,G.um,G.uEnd);
   {const p=P(G.vm,G.uEnd);surfaceStrip(p[0],ym+7.2,p[1],lenAx,SC('M',nextF(f)),endN)}                           // wall fluorescent over the mid landing
   const a=flight(G.arrH[0],G.arrH[1],G.um,ym,G.nA,-dir,G);guard(vo,a,2.83);wallRail(vArrWall,a,-sUp);
   newel(G.um,ym-.5,ym+3.5);newel(Gn.ue,FY(nextF(f))-.5,FY(nextF(f))+3.5)}
  // ---- a base stair's first floor: the divider wall under the arriving flight along the lane gap, the partition across the up lane
  //      under the mid landing (the space under them is closed off)
  if(s.base){const G=stairGeo(s,bot),Y=FY(bot),ym=Y+G.nU*G.R,soff=u=>ym-.8+Math.abs(u-G.um)/G.t*G.R,ud=s.div!=null?s.div:G.ua;
   slopeWall(G,G.vm,Y,G.um,soff(G.um),G.ua,soff(G.ua));
   B(G.v0,G.ul-dir*.06,G.v1,G.ul+dir*.06,Y+CEIL-.02,Y+SH(bot)-.33,M.paint,{phys:false});                     // bulkhead from the floor landing above down to the corridor ceiling
   if(Math.abs(ud-G.ua)>.1)B(G.vm-.14,G.ua,G.vm+.14,ud,Y,Y+FT(Y),M.paintCore,{tag:'wall'});   // (the guard rails' faces inside it)
   B(G.upH[0],G.um-dir*.17,G.upH[1],G.um-dir*.01,Y,ym-.55,M.paintCore,{tag:'wall'})}
  // ---- each enclosed floor: landing edge stripes + the path, ceiling fluorescent under the landing above
  for(const f of G0.encl){const G=stairGeo(s,f),Y=FY(f),Gp=stairGeo1(s,FLOORS_A[FLOORS_A.indexOf(f)-1]);const ua=s.base&&f==bot?G.ua:Gp.ua;nose(G.arrH[0]+.05,G.arrH[1]-.05,ua,Y+.015,-dir,.14);if(G.ul!=ua)nose(G.upH[0]+.05,G.upH[1]-.05,G.ul,Y+.015,-dir);
   upath(Y+.015,ua,G.ul,G.uWall);const p=P(G.vm,(G.land[1]+G.land[3])/2);surfaceStrip(p[0],Y+FT(Y),p[1],lenAx,SC('L',f),null)}
  // guard along the landing edge over the up lane at the top floor (nothing leaves upward there); a stair that goes on up: its
  // enclosure on the floor above walled and closed over (the floor's own core goes in later)
  if(s.up){const G=stairGeo(s,last),Y=FY(last),[a,b,c,e]=s.box,yt=Y+SH(last)-.33;for(const [p,q,r,t] of [[a-.25,b-.25,c+.25,b],[a-.25,e,c+.25,e+.25],[a-.25,b,a,e],[c,b,c+.25,e]])W.box(p,q,r,t,Y,yt,M.paintCore);
   W.box(a,b,c,e,yt,yt+.33,{s:M.slab,t:M.slab,b:M.slab});const p=P(G.vm,(G.land[1]+G.land[3])/2);surfaceStrip(p[0],yt,p[1],lenAx,SC('L',last),null)}
  else{const G=stairGeo(s,top),Y=FY(top),u=G.upH,n=Math.round((u[1]-u[0])/(5/12));
   B(u[0],G.ue-.06,u[1],G.ue+.06,Y+3.4,Y+3.5,M.glowRail,ST);B(u[0],G.ue-.04,u[1],G.ue+.04,Y+.1,Y+.22,M.railCream,ST);
   for(let i=1;i<n;i++){const v=u[0]+(u[1]-u[0])*i/n;B(v-.021,G.ue-.021,v+.021,G.ue+.021,Y+.22,Y+3.4,M.railCream,ST)}
   phys(u[0],G.ue-.06,u[1],G.ue+.06,Y,Y+3.5);newel(G.ue,Y,Y+3.6)}
  // standpipe in the landing corner away from the door; hose valve, hose rack and extinguisher cabinet on each enclosed floor
  {const vs=G.hi?G.v0+.45:G.v1-.45,us=G.uWall+dir*.45,p=P(vs,us),y0=s.base?FY(G0.encl[0])-.33:FY(bot)-6.5,y1=FY(last)+SH(last)-.33;
   const out=G.z?[0,dir]:[dir,0],side=G.z?[G.hi?1:-1,0]:[0,G.hi?1:-1];
   standpipe(p[0],p[1],y0,y1,G0.encl.map(FY),out,side);PIPES.push({id:s.id,x:p[0],z:p[1],out,side,ys:G0.encl.map(FY)})}   // (the fire alarm puts the FD phone beside it)
  // A / B / C: signs beside the door (stair side), re-entry sign + letter plaque on the leaf
  if(s.sign)for(const f of fl){const Y=FY(f),vw=G.hi?G.v1:G.v0,nv=G.hi?-1:1,p=P(vw+nv*.02,s.doorAt+dir*2.3),n=G.z?[nv,0]:[0,nv],id=s.letter||s.id;
   const dw=P(vw,s.doorAt),d=DOORS.find(q=>Math.abs(q.cx-dw[0])<1.5&&Math.abs(q.cz-dw[1])<1.5&&Math.abs(q.y0-Y)<.5);if(!d)continue;   // only where the stair has a door
   KIT.take(signPlate(p[0],Y+5.1,p[1],n,1.0,.75,'STAIRWAY '+id,'FLOOR','#000',String(f)));
   {d.g.updateMatrixWorld(true);const lw=d.col.hx*2,a=new T.Vector3(lw/2,5.6,LT).applyMatrix4(d.body.matrixWorld),b=new T.Vector3(lw/2,5.6,-LT).applyMatrix4(d.body.matrixWorld);
    const side=(a.x-b.x)*n[0]+(a.z-b.z)*n[1]>0?1:-1;                                                       // the leaf face toward the stair
    const k=signPlate(0,0,0,[0,1],1.1,.55,'RE-ENTRY','RE-ENTRY ON THIS FLOOR','#000',null);k.position.set(lw/2,5.6,side*(LT/2+.014));k.rotation.y=side>0?0:PI;d.body.add(k);
    const q=doorPlaque(id);q.position.set(lw/2,5.0,-side*(LT/2+.014));q.rotation.y=side>0?PI:0;d.body.add(q)}
   const h=s.hall&&s.hall[f],hd=h&&DOORS.find(q=>Math.hypot(q.cx-h[0],q.cz-h[1])<1.5&&Math.abs(q.y0-Y)<.5);
   if(hd){hd.g.updateMatrixWorld(true);const lw=hd.col.hx*2,a=new T.Vector3(0,0,1).applyMatrix4(hd.body.matrixWorld),b=new T.Vector3(0,0,-1).applyMatrix4(hd.body.matrixWorld),
    side=(a.x-b.x)*h[2][0]+(a.z-b.z)*h[2][1]>0?1:-1,q=doorPlaque(id);q.position.set(lw/2,5.0,side*(LT/2+.014));q.rotation.y=side>0?0:PI;hd.body.add(q)}}
  // below the lowest floor the enclosure is closed off one storey down (the stair continues into floors not built yet)
  if(!s.base){const yb=FY(FLOORS_A[FLOORS_A.indexOf(bot)-1]),[a,b,c,e]=s.box;W.box(a,b,c,e,yb-.33,yb,{s:M.slab,t:M.stairFloor,b:M.slab});
   for(const [p,q,r,t] of [[a-.25,b-.25,c+.25,b],[a-.25,e,c+.25,e+.25],[a-.25,b,a,e],[c,b,c+.25,e]])W.box(p,q,r,t,yb,FY(bot)-.33,M.paintCore)}}}
// a partition along v (0.25' thick) from the floor up to a sloped top: u from uA (top yA) to uB (top yB); its faces are quads
function slopeWall(G,v,y0,uA,yA,uB,yB){const m=MAT.paintCore,h=.14,L=(vv,y,u)=>{const p=G.P(vv,u);return[p[0],y,p[1]]};
 const face=(pts,out)=>{const a=pts[0],b=pts[1],d=pts[3],n=[(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])];
  const l=Math.hypot(...n)||1;let k=n.map(c=>c/l);if(k[0]*out[0]+k[1]*out[1]+k[2]*out[2]<0){pts=[pts[0],pts[3],pts[2],pts[1]];k=k.map(c=>-c)}
  const s=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),t=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]);W.quad(m,pts,k,[0,s,s,0],[0,0,t,t])};
 const vn=G.z?[1,0,0]:[0,0,1],un=G.z?[0,0,1]:[1,0,0],sg=Math.sign(uB-uA);
 for(const sv of [-1,1])face([L(v+sv*h,y0,uA),L(v+sv*h,y0,uB),L(v+sv*h,yB,uB),L(v+sv*h,yA,uA)],vn.map(c=>c*sv));
 face([L(v-h,yA,uA),L(v-h,yB,uB),L(v+h,yB,uB),L(v+h,yA,uA)],[0,1,0]);
 face([L(v-h,y0,uA),L(v+h,y0,uA),L(v+h,yA,uA),L(v-h,yA,uA)],un.map(c=>-c*sg));face([L(v-h,y0,uB),L(v+h,y0,uB),L(v+h,yB,uB),L(v-h,yB,uB)],un.map(c=>c*sg));
 const n=Math.ceil(Math.abs(uB-uA));for(let i=0;i<n;i++){const a=uA+(uB-uA)*i/n,b=uA+(uB-uA)*(i+1)/n,r=G.Rw(v-h,a,v+h,b);W.addPhys((r[0]+r[2])/2,(r[1]+r[3])/2,(r[2]-r[0])/2,(r[3]-r[1])/2,0,y0,Math.min(yA,yB),'wall')}}
// a printed sign on a plate with rounded, eased corners: (x,y,z) centre on the wall face, n = facing; the text is set to fit
function signPlate(x,y,z,n,w,h,t1,t2,ink,big){const key='sign:'+t1+t2+big;
 if(!MAT[key]){const tex=canvasTex(512,Math.round(512*h/w),(c,W_,H_)=>{c.fillStyle='#f4f2ea';c.fillRect(0,0,W_,H_);c.textAlign='center';const mw=W_*.88;
   if(big){c.fillStyle=ink;fitFont(c,t1,60,'bold',mw);c.fillText(t1,W_/2,H_*.2);fitFont(c,t2,40,'',mw);c.fillText(t2,W_/2,H_*.34);fitFont(c,big,190,'bold',mw);c.fillText(big,W_/2,H_*.9)}
   else{c.fillStyle='#111';c.fillRect(0,0,W_,H_*.44);c.fillStyle='#f4f2ea';fitFont(c,t1,84,'bold',mw);c.fillText(t1,W_/2,H_*.34);c.fillStyle='#111';fitFont(c,t2,46,'bold',mw);c.fillText(t2,W_/2,H_*.8)}});
  texMat(key,tex)}
 const g=grp(x,y,z,n);part(g,xt(rrect(w,h,.05),.025,.005),MAT.signWhite,0,0,.0125);ldecal(g,w-.06,h-.06,0,0,.029,MAT[key]);return g}
// the stair letter plaque on the corridor face of a stair door (anodized, the letter large, the stairway name over it)
function doorPlaque(id){const key='plaque:'+id;
 if(!MAT[key]){const tex=canvasTex(256,340,(c,W_,H_)=>{c.fillStyle='#b4a582';c.fillRect(0,0,W_,H_);c.fillStyle='#3a352c';c.textAlign='center';
   fitFont(c,'STAIRWAY',34,'',W_*.8);c.fillText('STAIRWAY',W_/2,48);fitFont(c,id,200,'',W_*.8);c.fillText(id,W_/2,226);c.font='20px Arial';c.fillText('IN CASE OF FIRE',W_/2,282);c.fillText('USE STAIRS',W_/2,308)});
  texMat(key,tex)}
 const g=new T.Group();part(g,xt(rrect(.62,.82,.03),.02,.004),MAT.plaqueTan,0,0,.01);ldecal(g,.58,.78,0,0,.024,MAT[key]);return g}
// standpipe riser (6") with a coupling at each floor; on each floor in ys: the 2-1/2" angle hose valve with its handwheel and
// capped outlet, the pin rack with the folded linen hose and its nozzle on the wall beside it, the fire extinguisher cabinet
// past the rack.  (x,z) = the riser, out = away from the wall behind it (0.45' back), side = along that wall toward the rack
function standpipe(x,z,y0,y1,ys,out,side){const M=MAT,g=grp(x,0,z),Zv=new T.Vector3(out[0],0,out[1]),Yv=new T.Vector3(0,1,0),Xv=new T.Vector3().crossVectors(Yv,Zv);
 g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(Xv,Yv,Zv));const sx=Xv.x*side[0]+Xv.z*side[1]>0?1:-1,wz=-.45;
 part(g,new T.CylinderGeometry(.27,.27,y1-y0,20),M.standpipe,0,(y0+y1)/2,0);
 for(const Y of ys){
  for(const h of [1.2,9.2])part(g,new T.CylinderGeometry(.32,.32,.16,20),M.standpipe,0,Y+h,0);                                      // couplings
  // hose valve
  const vx=sx*.55,vy=Y+5;part(g,new T.CylinderGeometry(.12,.12,.32,14),M.standpipe,sx*.38,vy,0,0,0,PI/2);part(g,new T.SphereGeometry(.17,16,12),M.standpipe,vx,vy,0);
  part(g,new T.CylinderGeometry(.075,.09,.26,12),M.standpipe,vx,vy+.2,0);part(g,new T.CylinderGeometry(.025,.025,.2,8),M.steel,vx,vy+.4,0);
  part(g,new T.TorusGeometry(.16,.024,8,28),M.standpipe,vx,vy+.45,0,PI/2);part(g,new T.CylinderGeometry(.04,.04,.07,10),M.standpipe,vx,vy+.45,0);
  for(const a of [0,PI/2])part(g,new T.BoxGeometry(.32,.025,.025),M.standpipe,vx,vy+.45,0,0,a);
  part(g,new T.CylinderGeometry(.11,.11,.3,14),M.standpipe,vx,vy-.03,.2,PI/2);part(g,new T.CylinderGeometry(.15,.15,.12,16),M.brass,vx,vy-.03,.4,PI/2);   // outlet, cap
  for(const a of [-1,1])part(g,new T.BoxGeometry(.04,.06,.1),M.brass,vx+a*.16,vy-.03,.4);
  // pin rack: back plate, two pins out from the wall, hose folds hanging over them (front to back), nozzle on the front fold
  const rx=sx*1.25,ry=Y+5.75;part(g,new T.BoxGeometry(.72,.14,.05),M.standpipe,rx,ry,wz+.025);
  for(const a of [-.25,.25])part(g,new T.CylinderGeometry(.022,.022,.5,8),M.standpipe,rx+a,ry-.03,wz+.27,PI/2);
  for(let k=0;k<8;k++){const L=1.7+.14*((k*5)%3),zk=wz+.1+k*.045,xo=(k%2?.02:-.02);
   for(const a of [-.25,.25])part(g,new T.BoxGeometry(.045,L,.21),M.hose,rx+a+xo,ry-.03-L/2,zk);
   part(g,new T.TorusGeometry(.25,.026,6,16,PI),M.hose,rx+xo,ry-.03-L,zk,0,0,PI).scale.set(1,1,4);
   part(g,new T.TorusGeometry(.25,.026,6,10,PI),M.hose,rx+xo,ry-.03,zk).scale.set(1,1,4)}
  part(g,lathe([[0,0],[.05,0],[.06,.08],[.09,.12],[.08,.3],[.05,.42],[0,.42]],12),M.brass,rx+.28,ry-1.6,wz+.47,PI);
  // extinguisher cabinet: steel box on the wall, door with a tall vision panel, the extinguisher inside, the label over the panel
  const cx=sx*2.55,c0=Y+3.15,c1=Y+5.35,cw=1,cd=.5,zf=wz+cd,E=M.signWhite;
  part(g,new T.BoxGeometry(cw,c1-c0,.04),E,cx,(c0+c1)/2,wz+.02);
  for(const a of [-1,1])part(g,new T.BoxGeometry(.04,c1-c0,cd),E,cx+a*(cw/2-.02),(c0+c1)/2,wz+cd/2);
  for(const y of [c0+.02,c1-.02])part(g,new T.BoxGeometry(cw,.04,cd),E,cx,y,wz+cd/2);
  const ow=.42,oh=1.4,oy=(c0+c1)/2-.08,sw=(cw-ow)/2;
  for(const a of [-1,1])part(g,new T.BoxGeometry(sw,c1-c0,.05),E,cx+a*(ow/2+sw/2),(c0+c1)/2,zf+.01);
  part(g,new T.BoxGeometry(ow,c1-(oy+oh/2),.05),E,cx,(c1+oy+oh/2)/2,zf+.01);part(g,new T.BoxGeometry(ow,oy-oh/2-c0,.05),E,cx,(c0+oy-oh/2)/2,zf+.01);
  part(g,new T.BoxGeometry(ow,oh,.01),M.glass,cx,oy,zf+.005);part(g,new T.BoxGeometry(.04,.3,.05),M.handleBlack,cx+sx*.4,oy,zf+.06);
  lbox(g,.38,.13,.006,cx,c1-.17,zf+.038,extLabel());
  part(g,lathe([[0,0],[.17,0],[.19,.04],[.19,1.25],[.15,1.38],[.06,1.44],[0,1.44]],18),M.extRed,cx,c0+.06,wz+.24);
  part(g,new T.BoxGeometry(.1,.16,.12),M.handleBlack,cx,c0+1.58,wz+.24);part(g,new T.BoxGeometry(.04,.04,.3),M.handleBlack,cx,c0+1.68,wz+.3);
  part(g,new T.CylinderGeometry(.025,.025,.9,8),M.handleBlack,cx+.2,c0+1.1,wz+.24)}
 KIT.take(g)}
function extLabel(){if(!MAT['label:ext']){const t=canvasTex(256,88,(c,W_,H_)=>{c.fillStyle='#f4f2ea';c.fillRect(0,0,W_,H_);c.fillStyle='#b8261c';c.textAlign='center';fitFont(c,'FIRE',40,'bold',W_*.9);c.fillText('FIRE',W_/2,38);fitFont(c,'EXTINGUISHER',30,'bold',W_*.92);c.fillText('EXTINGUISHER',W_/2,76)});
  texMat('label:ext',t)}return MAT['label:ext']}
