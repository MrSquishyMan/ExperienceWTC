// ---------------------------------------------------------------------------------------------------------------
// TOILET ROOMS (A-AB-214 typical toilet plans and elevations; each floor's core plan for the layout; the finishes are the
// modernised ones already on the walls and floors).  Plan data per room (toilets in fN_plan.py):
//   stalls  {x,z (centre of the back wall face), n (into the room), L (along the wall), D (depth to the front line), k, snd, hr}
//           ceiling-hung pilasters, 1" enamel partitions and doors 1'-0" to 5'-10", wall-hung water closets with flush valves,
//           paper holders, sanitary napkin disposals (women), the 1-1/2" handrail in the end stall (hr: -1 / +1 end)
//   urinals {x,z (first), n, s (spacing), k}  wall-hung, flush valves
//   lavs    {x,z (centre on the wall face), n, L, k}  laminated counter with oval lavatories, faucets, soap dispensers, traps,
//           metal-framed mirror over it
//   vanity  {x,z,n,L}  the powder room's vanity shelf with its mirror
//   towel / napkin [x,z,nx,nz]  recessed towel cabinet & receptacle / napkin vendor;  screens [x0,z0,x1,z1] tiled walls (the urinal screen)
// ---------------------------------------------------------------------------------------------------------------
function toiletRoom(Y,t){
 for(const s of t.stalls||[])stalls(Y,s);
 for(const u of t.urinals||[])for(let i=0;i<u.k;i++){const p=[u.x-u.n[1]*u.s*i,u.z+u.n[0]*u.s*i];urinal(p[0],Y,p[1],u.n)}
 for(const l of t.lavs||[])lavCounter(Y,l);
 for(const v of t.vanity||[])vanity(Y,v);
 for(const [x,z,nx,nz] of t.towel||[])towelCabinet(x,Y,z,[nx,nz]);
 for(const [x,z,nx,nz] of t.napkin||[])napkinVendor(x,Y,z,[nx,nz]);
 for(const r of t.screens||[])for(const [y0,y1,m] of [[0,8,MAT.tileW],[8,8.08,MAT.tileTrim],[8.08,CEIL,MAT.paintW]])W.box(r[0],r[1],r[2],r[3],Y+y0,Y+y1,m,{tag:'wall'});   // urinal screen wall + its base
 for(const r of t.screens||[])W.box(r[0]-.02,r[1]-.02,r[2],r[3]+.02,Y,Y+.33,MAT.base,{phys:false})}
// a point d along the wall and o out from it, in a fixture's frame (n = out of the wall; along = n turned clockwise seen from above)
const wallPt=(x,z,n,d,o)=>[x+n[1]*d+n[0]*o,z-n[0]*d+n[1]*o];
function stalls(Y,s){const M=MAT,n=s.n,ry=Math.atan2(n[0],n[1]),w=s.L/s.k,yc=Y+CEIL,P=(d,o)=>wallPt(s.x,s.z,n,d,o);
 for(let i=0;i<=s.k;i++){const d=-s.L/2+i*w,end=i==0||i==s.k;
  if(!end){const c=P(d,s.D/2);W.obox(c[0],c[1],.085,s.D-.1,ry,Y+1.0,Y+5.83,M.partition,{tag:'partition'})}                         // partition
  const pw=end?.2:.27,pc=P(end?d+(i==0?pw/2:-pw/2):d,s.D);W.obox(pc[0],pc[1],pw,.105,ry,Y+1.0,yc,M.partition,{tag:'frame'});        // pilaster to the ceiling (the stall door's frame)
  W.obox(pc[0],pc[1],pw+.03,.14,ry,yc-.12,yc,M.mirrorSS,{phys:false})}                                                             // its ceiling shoe
 for(let i=0;i<s.k;i++){const d0=-s.L/2+i*w,dc=d0+w/2,a=d0+(i==0?.2:.135),b=d0+w-(i==s.k-1?.2:.135),c=P((a+b)/2,s.D),u=[n[1],-n[0]];
  makeDoor({cx:c[0],cz:c[1],ux:u[0],uz:u[1],t:.1,w:b-a,h:5.83,y0:Y,hinge:-1,swing:1,style:'stall',tag:'stall'});
  waterCloset(...P(dc,0),Y,n);
  const ph=P(d0+(i==0?.02:.06),1.9),g=grp(ph[0],Y,ph[1],[n[1],-n[0]]);paperHolder(g);KIT.take(g);                                 // paper holder on the left partition
  if(s.snd){const q=P(d0+w-(i==s.k-1?.02:.06),1.4),h=grp(q[0],Y,q[1],[-n[1],n[0]]);sndBox(h);KIT.take(h)}                          // napkin disposal on the right one
  if(s.hr&&i==(s.hr>0?s.k-1:0)){const e=s.hr>0?s.L/2:-s.L/2,a1=P(e,1.0),b1=P(e,4.6);handrail(a1,b1,Y+2.75,[s.hr>0?-n[1]:n[1],s.hr>0?n[0]:-n[0]])}}}
// wall-hung elongated water closet with its flush valve; (x,z) on the wall face, n out of it
const WC_BOWL=(()=>{const p=[[0,.62],[.3,.63],[.48,.75],[.58,.95],[.62,1.15],[.62,1.27],[.58,1.31],[.5,1.3],[.42,1.2],[.3,1.02],[.12,.92],[0,.9]];return p})();
// open-front seat: an elongated ring with the gap at the front, rounded edges
const WC_SEAT=(()=>{const s=new T.Shape(),ao=.6,bo=.84,ai=.36,bi=.55,g=.15,eo=Math.asin(g/ao),ei=Math.asin(g/ai),N=28;
 for(let i=0;i<=N;i++){const t=-PI/2+eo+(2*PI-2*eo)*i/N,p=[ao*Math.cos(t),bo*Math.sin(t)];i?s.lineTo(...p):s.moveTo(...p)}
 for(let i=N;i>=0;i--){const t=-PI/2+ei+(2*PI-2*ei)*i/N;s.lineTo(ai*Math.cos(t),bi*Math.sin(t))}return s})();
function waterCloset(x,z,Y,n){const M=MAT,g=grp(x,Y,z,n);g.scale.setScalar(1.1);const bw=part(g,lathe(WC_BOWL,28),M.porcelain,0,0,1.05);bw.scale.set(.88,1,1.3);
 const wt=new T.Mesh(new T.CylinderGeometry(.34,.3,.02,24),M.water);wt.scale.set(.88,1,1.25);wt.position.set(0,1.0,1.08);g.add(wt);fixture(g,wt,'flush',[0,2.55,.28]);
 part(g,xt(rrect(.78,.62,.12),.7,.03),M.porcelain,0,1.0,.35);                                                                          // the back, to the carrier
 const sg=xt(WC_SEAT,.09,.03);sg.rotateX(-PI/2);part(g,sg,M.seat,0,1.36,1.1);                                                        // open-front seat on the rim
 for(const sx of [-.2,.2])part(g,new T.CylinderGeometry(.05,.05,.12,10),M.mirrorSS,sx,1.36,.36,0,0,PI/2);                                // seat hinge posts
 flushValve(g,0,1.3,.28,2.55);KIT.take(g)}
// chrome flush valve: spud elbow from the fixture up to the valve body, the handle, the supply stop into the wall
function flushValve(g,x,y0,z,yv){const C=MAT.mirrorSS;part(g,new T.CylinderGeometry(.055,.055,yv-y0,12),C,x,(y0+yv)/2,z);
 part(g,new T.CylinderGeometry(.13,.13,.42,16),C,x,yv+.1,z);part(g,new T.CylinderGeometry(.1,.11,.16,16),C,x,yv+.38,z);
 part(g,new T.CylinderGeometry(.03,.03,.38,8),C,x+.17,yv,z+.06,0,0,PI/2.6);
 part(g,new T.CylinderGeometry(.05,.05,.5,10),C,x-.33,yv+.1,z,0,0,PI/2);part(g,new T.CylinderGeometry(.06,.06,.18,10),C,x-.55,yv+.1,z*.5,PI/2);
 part(g,new T.CylinderGeometry(.11,.11,.03,16),C,x-.55,yv+.1,.015,PI/2)}
// wall-hung urinal (the Washbrook type): a porcelain box with rounded front corners and a flat top.  Its face is one tall open
// rectangle between the two side posts, from under the top band down to the bowl; the bowl's front lip low in the middle,
// rising to the posts; the inside back sheeted by the flush water down to the strainer; the outlet under it.  Built from
// extrusions of its plan: the base and bowl floor, the two sides (the plan outside the opening's width), the top slab, the lip.
const URI=(()=>{const W=.6,D=1.05,R=.22,O=.47,yb=1.6,yfl=1.86,yo=3.2,yh=3.45;
 const out=[[W,0],[-W,0]];for(let k=0;k<=8;k++){const a=PI+k/8*PI/2;out.push([-W+R+R*Math.cos(a),D-R-R*Math.sin(a)])}   // back, left side, left front corner,
 for(let k=0;k<=8;k++){const a=PI*1.5+k/8*PI/2;out.push([W-R+R*Math.cos(a),D-R-R*Math.sin(a)])}                        // right front corner (then back down)
 const clip=(P,sg)=>{const r=[],inn=p=>sg*p[0]>=O;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(inn(a))r.push(a);
  if(inn(a)!=inn(b)){const t=(sg*O-a[0])/(b[0]-a[0]);r.push([sg*O,a[1]+(b[1]-a[1])*t])}}return r};
 const shape=(P,k)=>{const s=new T.Shape();P.forEach(([x,z],i)=>{const q=[x*(k||1),-(z*(k||1)+(k?(1-k)*.5:0))];i?s.lineTo(...q):s.moveTo(...q)});return s};
 const slab=(P,y0,y1,bev,k)=>{const g=xt(shape(P,k),y1-y0,bev||0);g.rotateX(-PI/2);g.translate(0,(y0+y1)/2,0);return g};
 const lip=new T.Shape();lip.moveTo(-O,0);lip.lineTo(O,0);lip.lineTo(O,.36);lip.lineTo(O-.12,.3);lip.lineTo(.24,.12);lip.lineTo(-.24,.12);lip.lineTo(-O+.12,.3);lip.lineTo(-O,.36);
 const lg=xt(lip,.1,.015);lg.translate(0,yfl,D-.06);
 return{parts:[slab(out,yb+.1,yfl),slab(out,yb,yb+.22,.08,.88),slab(clip(out,1),yfl,yo),slab(clip(out,-1),yfl,yo),slab(out,yo,yh,.015),lg],yb,yfl,yo,yh}})();
function urinal(x,Y,z,n){const M=MAT,g=grp(x,Y,z,n);
 for(const geo of URI.parts)part(g,geo,M.porcelain);part(g,new T.BoxGeometry(.96,URI.yo-URI.yfl,.06),M.porcelain,0,(URI.yo+URI.yfl)/2,.03);   // the shell, the inside back
 part(g,new T.CylinderGeometry(.09,.1,.3,16),M.porcelain,0,URI.yb-.12,.42);part(g,new T.CylinderGeometry(.075,.075,.42,14),M.porcelain,0,URI.yb-.27,.21,PI/2);   // the outlet down and back into the wall
 part(g,new T.CylinderGeometry(.075,.085,.03,16),M.mirrorSS,0,URI.yfl+.012,.5);for(let k=0;k<4;k++)part(g,new T.BoxGeometry(.13,.012,.012),M.handleBlack,0,URI.yfl+.03,.5,0,k*PI/4,0);   // strainer
 const wf=new T.Mesh(new T.BoxGeometry(.9,URI.yo-URI.yfl-.05,.01),M.water);wf.position.set(0,(URI.yo+URI.yfl)/2,.07);g.add(wf);fixture(g,wf,'flush',[0,4.25,.22],1);
 part(g,new T.CylinderGeometry(.12,.14,.06,20),M.mirrorSS,0,URI.yh+.03,.22);flushValve(g,0,URI.yh,.22,4.25);KIT.take(g)}
// laminated plastic counter with oval lavatories (A-AB-214 det. N): top with the bowl openings, front fascia, backsplash, the bowls,
// faucets, soap dispensers, traps; the metal-framed mirror over it
const LAV_O=[[.66,0],[.64,-.06],[.56,-.25],[.42,-.4],[.22,-.48],[0,-.5]],LAV_I=LAV_O.map(([r,y])=>[r*.93,y*.93+.005]).reverse();
function lavCounter(Y,l){const M=MAT,g=grp(l.x,Y,l.z,l.n),D=1.85,yt=2.83,w=l.L/l.k;
 const top=rrect(l.L,D,.02);top.holes=[];for(let i=0;i<l.k;i++){const h=new T.Path(),cx=-l.L/2+(i+.5)*w;for(let a=0;a<=24;a++){const t=a/24*2*PI;(a?h.lineTo:h.moveTo).call(h,cx+.62*Math.cos(t),-.05+.46*Math.sin(t))}top.holes.push(h)}
 const tg=xt(top,.12,0);tg.translate(0,-D/2,0);tg.rotateX(-PI/2);part(g,tg,M.laminate,0,yt-.06,0);
 part(g,new T.BoxGeometry(l.L,.55,.06),M.laminate,0,yt-.36,D-.03);part(g,new T.BoxGeometry(l.L,.33,.05),M.laminate,0,yt+.165,.025);
 for(let i=0;i<l.k;i++){const cx=-l.L/2+(i+.5)*w,cz=D/2+.05;
  for(const pts of [LAV_O,LAV_I]){const b=part(g,lathe(pts,28),M.porcelain,cx,yt-.12,cz);b.scale.set(.94,1,.7)}
  part(g,new T.CylinderGeometry(.05,.05,.03,12),M.mirrorSS,cx,yt-.58,cz);
  part(g,new T.CylinderGeometry(.075,.085,.14,14),M.mirrorSS,cx,yt+.07,.38);part(g,new T.TorusGeometry(.16,.032,8,16,PI*.9),M.mirrorSS,cx,yt+.14,.54,0,PI/2,0);   // spout
  for(const s of [-1,1]){part(g,new T.CylinderGeometry(.05,.05,.1,10),M.mirrorSS,cx+s*.32,yt+.05,.38);part(g,new T.BoxGeometry(.04,.03,.24),M.mirrorSS,cx+s*.32,yt+.12,.46)}
  part(g,lathe([[0,0],[.06,0],[.06,.05],[.045,.08],[.045,.2],[.02,.24],[.02,.3],[0,.3]],12),M.mirrorSS,cx+.58,yt,.3);                       // soap dispenser
  {const st=new T.Mesh(new T.CylinderGeometry(.022,.03,.5,10),M.water);st.position.set(cx,yt-.08,.66);g.add(st);fixture(g,st,'faucet',[cx,yt+.1,.42])}
  part(g,new T.CylinderGeometry(.045,.045,.9,10),M.mirrorSS,cx,yt-.98,cz);part(g,new T.TorusGeometry(.14,.045,8,14,PI),M.mirrorSS,cx,yt-1.43,cz-.14,0,PI/2,PI);
  part(g,new T.CylinderGeometry(.045,.045,cz-.28,10),M.mirrorSS,cx,yt-1.29,(cz-.28)/2,PI/2)}
 mirror(g,l.L,3.65,6.9);KIT.take(g);
 const c=wallPt(l.x,l.z,l.n,0,D/2);W.addPhys(c[0],c[1],l.n[0]?D/2:l.L/2,l.n[0]?l.L/2:D/2,0,Y,Y+yt,'counter')}
// metal-framed mirror (det. Q): the glass and the stainless frame, from y0 to y1 on the wall face of group g, length L
function mirror(g,L,y0,y1){const M=MAT,h=y1-y0;part(g,new T.BoxGeometry(L-.08,h-.08,.03),M.mirror,0,(y0+y1)/2,.03);
 for(const y of [y0+.03,y1-.03])part(g,new T.BoxGeometry(L,.07,.06),M.mirrorSS,0,y,.03);for(const x of [-L/2+.03,L/2-.03])part(g,new T.BoxGeometry(.07,h,.06),M.mirrorSS,x,(y0+y1)/2,.03)}
// powder room vanity shelf (det. N, elev. M): laminated shelf on brackets, fascia, mirror over it
function vanity(Y,v){const M=MAT,g=grp(v.x,Y,v.z,v.n),D=1.5,yt=2.5;part(g,new T.BoxGeometry(v.L,.1,D),M.laminate,0,yt-.05,D/2);part(g,new T.BoxGeometry(v.L,.4,.05),M.laminate,0,yt-.25,D-.025);
 for(const x of [-v.L/2+.4,v.L/2-.4])part(g,new T.BoxGeometry(.06,.3,D-.2),M.mirrorSS,x,yt-.25,D/2-.05);mirror(g,v.L,3.0,6.9);KIT.take(g);
 const c=wallPt(v.x,v.z,v.n,0,D/2);W.addPhys(c[0],c[1],v.n[0]?D/2:v.L/2,v.n[0]?v.L/2:D/2,0,Y+2.0,Y+yt,'counter')}
// recessed towel cabinet & receptacle: stainless face flush with the tile, the towel slot at the top, the waste flap below
function towelCabinet(x,Y,z,n){const M=MAT,g=grp(x,Y,z,n);part(g,xt(rrect(1.0,4.8,.03),.03,.006),M.mirrorSS,0,3.35,.015);
 part(g,new T.BoxGeometry(.62,.1,.02),M.handleBlack,0,4.9,.032);part(g,new T.BoxGeometry(.7,.85,.015),M.steel,0,2.2,.034);part(g,new T.BoxGeometry(.5,.05,.02),M.handleBlack,0,2.55,.04);KIT.take(g)}
// napkin vendor: surface stainless cabinet, two coin slides and the delivery trays
function napkinVendor(x,Y,z,n){const M=MAT,g=grp(x,Y,z,n);part(g,xt(rrect(1.05,2.1,.04),.42,.01),M.mirrorSS,0,4.55,.21);
 for(const s of [-1,1]){part(g,new T.BoxGeometry(.3,.12,.08),M.steel,s*.24,4.95,.44);part(g,new T.BoxGeometry(.34,.18,.06),M.handleBlack,s*.24,3.75,.43)}KIT.take(g)}
// stall accessories in group g (local +z out of the partition): double roll paper holder; sanitary napkin disposal
function paperHolder(g){const C=MAT.mirrorSS;part(g,xt(rrect(.75,.42,.04),.12,.01),C,0,2.25,.06);for(const s of [-1,1])part(g,new T.CylinderGeometry(.2,.2,.24,18),MAT.porcelain,s*.2,2.12,.2,0,0,PI/2)}
function sndBox(g){part(g,xt(rrect(.78,.9,.04),.3,.01),MAT.mirrorSS,0,2.1,.15);part(g,new T.BoxGeometry(.6,.05,.08),MAT.handleBlack,0,2.45,.31)}
// 1-1/2" OD handrail on standoffs (det. H): a, b = plan points of its ends, at height y, n = out of the wall
function handrail(a,b,y,n){const C=MAT.mirrorSS,o=.13;W.seg([a[0]+n[0]*o,y,a[1]+n[1]*o],[b[0]+n[0]*o,y,b[1]+n[1]*o],.125,.125,C);
 for(const p of [a,b]){const q=grp(p[0],y,p[1],n);part(q,new T.CylinderGeometry(.04,.04,o,10),C,0,0,o/2,PI/2);part(q,new T.CylinderGeometry(.13,.13,.02,16),C,0,0,.01,PI/2);KIT.take(q)}}
// ---- working fixtures: E at a faucet turns it on / off (the stream runs); E at a flush valve flushes (the water swirls down and
//      refills in a toilet, sheets down the back of a urinal).  The water is its own mesh, taken out of the merged fixture.
const FIXT=[];
function fixture(g,w,kind,at,film){g.remove(w);g.updateMatrixWorld(true);w.applyMatrix4(g.matrixWorld);scn.add(w);
 const p=new T.Vector3(...at).applyMatrix4(g.matrixWorld),f={w,kind,t:0,on:false,y0:w.position.y,film};w.visible=kind=='flush'&&!film;FIXT.push(f);
 INTER.push({p,r:.28,label:()=>kind=='faucet'?(f.on?'turn off the faucet':'turn on the faucet'):'flush',use:()=>{if(kind=='faucet'){f.on=!f.on;w.visible=f.on;if(f.on)f.stop=AUD.water(p);else if(f.stop)f.stop()}else if(f.t<=0){f.t=1;AUD.flush(p,!!film)}},ok:()=>true})}
function stepFixtures(dt){for(const f of FIXT){if(f.kind=='faucet'){if(f.on)f.w.scale.x=f.w.scale.z=.9+.12*Math.random();continue}
  if(f.t<=0)continue;f.t=Math.max(0,f.t-dt/4.5);const k=1-f.t;
  if(f.film){f.w.visible=f.t>.25;f.w.scale.y=Math.min(1,k*4)}
  else{f.w.rotation.y+=dt*9*f.t;f.w.position.y=f.y0-(k<.35?k/.35*.28:Math.max(0,.28*(1-(k-.35)/.65)));f.w.scale.x=f.w.scale.z=k<.35?1-k:.65+.35*(k-.35)/.65}}}
// ---- telephone closet (riser closet for phones and data): fire-rated plywood backboard on the wall facing the door, rows of 66
//      punch-down blocks with their cross-connect fields, a wall-mounted swing rack (patch panels, switch), the riser: conduit
//      sleeves through the slab in a back corner with the cable bundles running floor to ceiling, a ladder rack from the riser
//      along the top of the backboard.  r = room rectangle (wall centrelines); the door is found on its boundary
function telCloset(Y,r){const M=MAT,e=.25,[x0,z0,x1,z1]=[r[0]+e,r[1]+e,r[2]-e,r[3]-e];
 const d=DOORS.find(q=>Math.abs(q.y0-Y)<.5&&q.cx>r[0]-.6&&q.cx<r[2]+.6&&q.cz>r[1]-.6&&q.cz<r[3]+.6);if(!d)return;
 const dside=Math.abs(d.cz-r[1])<.5?'n':Math.abs(d.cz-r[3])<.5?'s':Math.abs(d.cx-r[0])<.5?'w':'e',opp={n:'s',s:'n',w:'e',e:'w'}[dside];
 // the wall: centre on its face, out of it, its length
 const W_={n:[[(x0+x1)/2,z0],[0,1],x1-x0],s:[[(x0+x1)/2,z1],[0,-1],x1-x0],w:[[x0,(z0+z1)/2],[1,0],z1-z0],e:[[x1,(z0+z1)/2],[-1,0],z1-z0]};
 const [c,n,L]=W_[opp],g=grp(c[0],Y,c[1],n),bw=L-.3;
 part(g,new T.BoxGeometry(bw,7.6,.06),M.plywood,0,4.4,.03);                                                                       // backboard
 const nb=Math.max(2,Math.floor((bw-3.2)/.42)),b0=-bw/2+1.35;                                                   // the riser is at the left end, the rack at the right
 for(let row=0;row<2;row++)for(let i=0;i<nb;i++){const x=b0+i*.42,y=4.6+row*1.25;part(g,new T.BoxGeometry(.3,.95,.12),M.signWhite,x,y,.12);
  for(let k=0;k<5;k++)part(g,new T.BoxGeometry(.26,.025,.03),M.handleBlack,x,y-.36+k*.18,.195)}                                   // 66 blocks (white, slotted)
 part(g,new T.BoxGeometry(nb*.42,.16,.1),M.handleBlack,b0+(nb-1)*.21,3.85,.11);                                            // wire management under them
 // swing rack: frame, two patch panels, a switch, cable management
 const rx=bw/2-.95;part(g,new T.BoxGeometry(1.75,2.3,.08),M.handleBlack,rx,5.2,.1);for(const s of [-1,1])part(g,new T.BoxGeometry(.08,2.3,1.3),M.handleBlack,rx+s*.83,5.2,.7);
 for(const [y,m] of [[5.95,M.cabinet],[5.55,M.cabinet],[5.05,M.panelGray],[4.6,M.handleBlack]]){part(g,new T.BoxGeometry(1.58,.14,.15),m,rx,y,1.3);
  for(let k=0;k<12;k++)part(g,new T.BoxGeometry(.07,.06,.02),y==5.05?M.glowStripe:M.handleBlack,rx-.66+k*.12,y,1.39)}
 KIT.take(g);W.addPhys(c[0]+n[0]*.75,c[1]+n[1]*.75,Math.abs(n[0])>.5?.75:L/2-.2,Math.abs(n[0])>.5?L/2-.2:.75,0,Y+3.9,Y+6.4,'rack');
 // riser in the corner at the backboard's far end from the door hinge side: four 4" sleeves, the cable bundles, the ladder rack
 const a=[n[1],-n[0]],cx=c[0]-a[0]*(L/2-.6)+n[0]*.6,cz=c[1]-a[1]*(L/2-.6)+n[1]*.6,h=grp(cx,Y,cz,n);
 for(const [dx,dz] of [[-.22,-.22],[.22,-.22],[-.22,.22],[.22,.22]]){part(h,new T.CylinderGeometry(.19,.19,.3,16),M.conduit,dx,.15,dz);part(h,new T.CylinderGeometry(.13,.13,FT(Y)-.15,10),M.cableGray,dx,(FT(Y)+.15)/2,dz)}
 part(h,new T.BoxGeometry(1.0,.04,.9),M.concrete,0,.02,0);                                                                       // grout patch
 KIT.take(h);W.addPhys(cx,cz,.45,.45,0,Y,Y+FT(Y),'riser');
 const rack=grp(c[0]+n[0]*.6,Y+8.1,c[1]+n[1]*.6,n);for(const s of [-1,1])part(rack,new T.BoxGeometry(L-.4,.12,.06),M.handleBlack,0,0,s*.4);
 for(let k=0;k*0.75<L-.6;k++)part(rack,new T.BoxGeometry(.06,.06,.86),M.handleBlack,-L/2+.4+k*.75,0,0);KIT.take(rack)}
