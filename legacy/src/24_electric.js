// ---------------------------------------------------------------------------------------------------------------
// FLOOR ELECTRICAL -- from the drawings: E-A-83 (electric closet plans and sections), E-A-91 (light and power riser diagram 59-92),
// E-A-96 (emergency lighting and receptacle riser 59-92), E-AB-3, WTC-802.071 (the 1995 substations); Dennis (Port Authority
// electrical engineer); the user's closet C list.
//   normal power   each Elec Cl N / S: a 1600A 3-phase 480/277V busduct and a 1600A 208/120V busduct side by side against the back
//                  wall, slab to slab, 77-92 off the 75 MER (SS-75N / SS-75S; the 208/120V one through a 500 kVA transformer on 76),
//                  in their 4" concrete curb with the floor closure plate, the vertical supports, a strap to a U channel on the wall,
//                  6" sleeves capped 6" above the floor; the lighting panel LP (480/277V, L82N ...) on one end wall, the receptacle
//                  panel RP (208/120V, R82N ...) on the other; Elec Cl S the same, opposite hand (E-A-83 type E).  The taps are on
//                  77 and 81 (type A): a cable tap box on each busduct, a 400A fused disconnect switch under it (600V for the LPs,
//                  250V for the RPs), a 4" x 6" wireway to the panels; each tap feeds four floors' panels, panel to panel up a 4"
//                  rigid steel conduit (77: 77-80, 81: 81-84).  The LP: the core's lights on that half, the tenant lighting (+ the
//                  service room in S); the RP: the receptacles.  No hung ceiling (the sections), a bare bulb from the slab.
//   emergency      closet C: the emergency feeder riser on every floor (E-AB-3, E-A-91) with the TSC (the lighting panels' remote
//                  control terminal strips, E-A-118) and the 30A relay (the elevator lobby lights, E-A-113 / 118); the ERP-C
//                  on 78 and 82 (the user) off a cable tap box + fused disconnect (E-AB-3), serving 77-80 / 81-84: each floor's
//                  CORE LTG & RECEPTS (the FE / FB-E fixtures, the closets' bare bulbs: E-A-96), stair lights, exit signs; 78A also
//                  78's MAIN CORRIDOR LTG and ELEV LOBBY LTG (E-A-115),
//                  and the fire alarm on a PSR floor among them.
//   fire alarm     "usually a control panel is fed with two 120v emergency circuits" (Dennis): on a PSR floor (77, 79, 83) the ERP-C's
//                  FIRE ALARM breaker feeds a two-pole 30A fused cut-out in closet C (NCSTAR 1-4C fig. 5-20, WTC-499.18;
//                  red-marked FIRE ALARM CIRCUIT CONTROL), on to the PSR and amplifier; their battery cabinet carries them 4 h + 15
//                  min without it (assumed: NFPA 72 with generators).  The PSR's network node goes down when that runs out.
// ---------------------------------------------------------------------------------------------------------------
const ELEC=(()=>{const M=MAT,ids={},anims=[];
 // a conduit run through world points [x, y, z] (r: radius), elbows at the corners
 function run(pts,r,m){const g=new T.Group();scn.add(g);m=m||M.conduit;
  for(let i=0;i+1<pts.length;i++){const a=new T.Vector3(...pts[i]),b=new T.Vector3(...pts[i+1]),d=b.clone().sub(a),L=d.length();if(L<1e-3)continue;
   const k=new T.Mesh(new T.CylinderGeometry(r,r,L,12),m);k.position.copy(a).add(b).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(k);
   if(L>3)for(let s=3;s<L-.5;s+=10){const c=new T.Mesh(new T.CylinderGeometry(r*1.25,r*1.25,.12,12),m);c.position.copy(a).addScaledVector(d,s);c.quaternion.copy(k.quaternion);g.add(c)}}   // couplings
  for(let i=1;i+1<pts.length;i++){const s=new T.Mesh(new T.SphereGeometry(r*1.15,12,8),m);s.position.set(...pts[i]);g.add(s)}
  KIT.take(g)}
 // a printed plate
 const plate=(key,txt,bg,fg,w,h)=>MAT[key]||texMat(key,canvasTex(Math.round(256*Math.max(1,w/h/3)),Math.round(256*Math.max(1,w/h/3)*h/w),(c,W_,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W_,H_);c.fillStyle=fg;
  c.textAlign='center';c.textBaseline='middle';const L=txt.split('\n');L.forEach((t,i)=>{fitFont(c,t,Math.round(H_/L.length*.62),'bold',W_*.9);c.fillText(t,W_/2,H_*(i+.5)/L.length+1)})}));
 // a fused switch on a wall or on a busway (the bus tap, the disconnect): a gray box, rounded edges, its door with the nameplate, the
 // operating handle on its right side -- up = ON, down = OFF; E flips it (POWER.toggle).  o: {x, z, n, y (bottom), w, h, d, id, name, warn}
 function fusedSwitch(o){const g=grp(o.x,o.y,o.z,o.n),w=o.w,h=o.h,d=o.d,F=M.panelGray,sd=o.side||1;   // sd: the handle's side (+1 right, -1 left)
  W.addPhys(o.x+o.n[0]*d/2,o.z+o.n[1]*d/2,w/2,d/2,Math.atan2(o.n[0],o.n[1]),o.y,o.y+h,'panel');
  const s=new T.Group();g.add(s);
  part(s,xt(rrect(w,h,.04),d-.03,.012),F,0,h/2,(d-.03)/2);                                                          // the box
  part(s,xt(rrect(w-.03,h-.03,.035),.03,.008),F,0,h/2,d-.015);                                                       // the door
  for(const y of [.18,h-.18])part(s,new T.CylinderGeometry(.018,.018,.12,8),M.steel,-sd*(w/2-.01),y,d-.015);         // hinges (away from the handle)
  lbox(s,w*.62,Math.min(.2,h*.14),.006,0,h*.8,d+.003,plate('np:'+o.name,o.name,'#ece8dc','#111',w*.62,Math.min(.2,h*.14)));
  if(o.warn)lbox(s,w*.62,w*.24,.006,0,h*.2,d+.003,plate('warn:'+o.warn,o.warn,'#f2c200','#111',w*.62,w*.24));
  for(const [x,y] of [[-w*.32,h*.07],[w*.32,h*.07]])part(s,new T.CylinderGeometry(.025,.025,.02,10),M.steel,x,y,d+.004,PI/2);   // door screws
  // the operating mechanism on the side: a housing, the pivot boss, ON / OFF cast on it; the red handle swings up (ON) / down (OFF),
  // thrown over in a quarter second with the switch's clack (the photos: Square D / Siemens / Eaton heavy-duty safety switches)
  part(s,new T.BoxGeometry(.08,.7,.32),F,sd*(w/2+.04),h*.62,d*.55);                                       // the housing (a plate on edge)
  part(s,new T.BoxGeometry(.035,.08,.3),M.steel,sd*(w/2+.03),h*.3,d*.55);                                          // the padlock hasp
  KIT.compact(s);
  lbox(g,w*.3,Math.min(w*.45,h*.32),.006,0,h*.5,d+.004,plate('onoff','ON\n\nOFF','#141414','#f4f4f4',w*.3,Math.min(w*.45,h*.32)));                  // the front's ON / OFF label
  const pv=new T.Group();pv.position.set(sd*(w/2+.11),h*.62,d*.55);g.add(pv);
  part(pv,new T.CylinderGeometry(.075,.075,.06,20),M.steel,0,0,0,0,0,PI/2);
  const lev=new T.Group();pv.add(lev);const RED=M.handleRed||M.faRed;
  part(lev,new T.CylinderGeometry(.06,.06,.08,16),RED,sd*.03,0,0,0,0,PI/2);
  part(lev,xt(rrect(.11,.62,.05),.05,.012),RED,sd*.03,.33,0,0,PI/2);                                              // the handle arm
  part(lev,new T.SphereGeometry(.075,14,10),RED,sd*.03,.66,0);                                                    // its grip
  const ang=on=>on?.55:PI-.55,st={a:ang(POWER.C[o.id].on),t:ang(POWER.C[o.id].on)};lev.rotation.x=st.a;           // (up and out from the wall: ON; down: OFF)
  anims.push({step:dt=>{if(st.a!=st.t){const k=dt*9;st.a=Math.abs(st.t-st.a)<k?st.t:st.a+Math.sign(st.t-st.a)*k;lev.rotation.x=st.a}}});
  g.updateMatrixWorld(true);const n=nOf(g),at=new T.Vector3(sd*(w/2+.12),h*.62,d*.55).applyMatrix4(g.matrixWorld);
  const sideN=new T.Vector3(sd,0,0).applyQuaternion(g.quaternion);
  INTER.push({p:at,r:.28,label:()=>'switch '+(POWER.C[o.id].on?'off ':'on ')+o.name,use:()=>{POWER.toggle(o.id);st.t=ang(POWER.C[o.id].on);AUD.throwSw(POWER.C[o.id].on,at)},ok:()=>true,n:n.clone().add(sideN).normalize()});
  return g}
 // the fire alarm's fused cut-out: a small gray box, red-marked FIRE ALARM CIRCUIT CONTROL; its cover opens, the two fuse pull-outs
 // inside come out (E) and go back
 function cutout(o){const g=grp(o.x,o.y,o.z,o.n),w=.75,h=.95,d=.4,F=M.panelGray,st={a:0,t:0};
  W.addPhys(o.x+o.n[0]*d/2,o.z+o.n[1]*d/2,w/2,d/2,Math.atan2(o.n[0],o.n[1]),o.y,o.y+h,'panel');
  const s=new T.Group();g.add(s);part(s,xt(rrect(w,h,.03),d-.03,.01),F,0,h/2,(d-.03)/2);
  part(s,new T.BoxGeometry(w-.14,h-.2,.02),M.handleBlack,0,h/2,d-.22);                                                // the inside, dark
  for(const x of [-.14,.14]){part(s,new T.BoxGeometry(.16,.5,.06),M.porcelain,x,h/2,d-.18)}                          // the fuse bases
  KIT.compact(s);
  const fz=[],F0=d-.15;for(const x of [-.14,.14]){const f=new T.Group();f.position.set(x,h/2,F0);g.add(f);
   lbox(f,.12,.42,.08,0,0,.04,M.handleBlack);lbox(f,.08,.08,.06,0,.12,.1,M.handleBlack);fz.push(f)}                    // pull-out (cartridge fuses on it)
  const dg=new T.Group();dg.position.set(-w/2,0,d);g.add(dg);
  lbox(dg,w,h,.025,w/2,h/2,.012,F);lbox(dg,w*.8,.26,.006,w/2,h*.6,.028,plate('fa:fcc','FIRE ALARM\nCIRCUIT CONTROL','#c8211a','#fff',w*.8,.26));
  lbox(dg,w*.6,.12,.006,w/2,h*.3,.028,plate('np:'+o.name,o.name,'#ece8dc','#111',w*.6,.12));
  g.updateMatrixWorld(true);const n=nOf(g),wp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(g.matrixWorld);
  const pulled=()=>!POWER.C[o.id].on,place=()=>fz.forEach((f,i)=>{f.position.z=F0+(pulled()?.3:0);f.position.y=h/2-(pulled()?.04*(i+1):0)});place();
  anims.push({st,step:dt=>{if(st.a!=st.t){st.a=st.a<st.t?Math.min(st.t,st.a+dt*3):Math.max(st.t,st.a-dt*3);dg.rotation.y=-st.a}}});
  INTER.push({p:wp(0,h/2,d+.1),r:.35,n,label:()=>'open the fused cut-out',use:()=>{st.t=1.9;AUD.click(wp(0,h/2,d))},ok:()=>st.a<.2});
  INTER.push({p:wp(-w/2-.3,h/2,d+.5),r:.3,n,label:()=>'close the fused cut-out',use:()=>{st.t=0;AUD.click(wp(0,h/2,d))},ok:()=>st.a>1.5});
  INTER.push({p:wp(0,h/2,d+.05),r:.2,n,label:()=>pulled()?'put the fuses back (fire alarm)':'pull the fuses (fire alarm)',use:()=>{POWER.toggle(o.id);place();AUD.breaker(false,wp(0,h/2,d))},ok:()=>st.a>1.5});
  return g}
 // a busduct, slab to slab: the housing (the bus between two side channels, its ribs), the joint over the slab with its bolts, the
 // fire barrier stencil; o: {x, z, n, Y, w, name}.  (The curb, supports, strap and sleeves are the closet's: elecCloset.)
 const BD=.5,BS=.18;                                                                                  // depth, standoff from the wall
 function busway(o){const Y=o.Y,L=FT(Y)+.33,g=grp(o.x,Y-.33,o.z,o.n),w=o.w,B=M.busway,zc=BS+BD/2;
  W.addPhys(o.x+o.n[0]*(BS+BD)/2,o.z+o.n[1]*(BS+BD)/2,w/2,(BD+BS)/2,Math.atan2(o.n[0],o.n[1]),Y,Y+FT(Y),'panel');
  lbox(g,w-.2,L,BD-.04,0,L/2,zc,B);                                                                   // the bus housing
  for(const s of [-1,1]){lbox(g,.1,L,BD,s*(w/2-.05),L/2,zc,B);lbox(g,.012,L,BD-.08,s*(w/2-.1),L/2,zc,M.handleBlack)}   // side channels, their shadow seam
  for(let y=.6;y<L;y+=1.2)lbox(g,w-.24,.025,.01,0,y,BS+BD-.015,M.handleBlack);                         // the housing's ribs
  const j=.33+1.6;lbox(g,w+.06,.42,BD+.06,0,j,zc,B);                                                   // the joint ...
  for(const s of [-1,1])for(const y of [-.12,0,.12])part(g,new T.CylinderGeometry(.025,.025,.03,8),M.steel,s*(w/2+.03),j+y,zc,0,0,PI/2);   // ... its bolts
  lbox(g,w*.78,.34,.006,0,.33+9.2,BS+BD+.004,plate('bus:'+o.name,o.name,'#f2c200','#111',w*.78,.34));
  KIT.take(g)}
 // an Elec Cl N / S (E-A-83): the two busducts in their curb, the panels on the end walls, the 4" conduits between floors' panels; on
 // a tap floor the cable tap boxes, the 400A switches and the wireway.  h: 'N' | 'S'
 const TAPS=[77,81],tapOf=f=>TAPS.filter(t=>t<=f).pop(),GROUP=t=>[t,t+1,t+2,t+3];                   // a tap feeds four floors' panels
 for(const h of ['N','S']){POWER.add('bus2'+h,'480/277V BUSDUCT (SS-75'+h+')',null);POWER.add('bus3'+h,'208/120V BUSDUCT (SS-75'+h+', 500 kVA)',null);
  for(const t of TAPS){POWER.add('sw6'+h+t,'LP FDR '+h+' '+t+'-'+(t+3),'bus2'+h);POWER.add('sw7'+h+t,'RP FDR '+h+' '+t+'-'+(t+3),'bus3'+h)}}
 function elecCloset(f,D,h){const Y=FY(f),top=Y+FT(Y),P_=k=>D.panels.find(p=>p.id==k);
  const b2=P_('B2'+h),b3=P_('B3'+h),lp=P_('LP'+h),rp=P_('RP'+h),n=[b2.nx,b2.nz],t=tapOf(f),G=GROUP(t),PY=Y+3.4;
  busway({x:b2.x,z:b2.z,n,Y,w:b2.w,name:'1600A 3Ø F.N. 480/277V BUSDUCT'});busway({x:b3.x,z:b3.z,n,Y,w:b3.w,name:'1600A 3Ø F.N. 208/120V BUSDUCT'});
  const cx=(b2.x+b3.x)/2,sx=Math.abs(b2.x-b3.x)/2+b2.w/2+.35,out=(q,d)=>[q.x+n[0]*d,q.z+n[1]*d],z0=b2.z;   // along the back wall
  {const zA=z0,zB=z0+n[1]*(BS+BD+.35),cz=(zA+zB)/2,hz=Math.abs(zB-zA)/2;
   W.box(cx-sx,cz-hz,cx+sx,cz+hz,Y,Y+.33,M.concrete,{tag:'curb'});                                                         // the 4" curb round the slot ...
   W.box(cx-sx+.05,cz-hz+.05,cx+sx-.05,cz+hz-.05,Y+.33,Y+.345,M.steel,{phys:false})}                                     // ... its closure plate
  const g=new T.Group();scn.add(g);const at=(x,y,d)=>{const q=out({x,z:z0},d);return [q[0],y,q[1]]};
  for(const b of [b2,b3]){for(const s of [-1,1]){const p=at(b.x+s*(b.w/2+.08),Y+.6,BS+BD/2);                             // the vertical supports: spring hangers on the curb
    part(g,new T.BoxGeometry(.12,.5,.35),M.unistrut,p[0],p[1],p[2]);part(g,new T.CylinderGeometry(.05,.05,.3,10),M.steel,p[0],p[1]+.1,p[2])}}
  {const p=at(cx,Y+10.0,BS+BD+.02);part(g,new T.BoxGeometry(2*sx-.3,.08,.03),M.steel,p[0],p[1],p[2]);                    // the 1/4" strap across them ...
   for(const s of [-1,1]){const q=at(cx+s*(sx-.15),Y+10.0,(BS+BD)/2);part(g,new T.BoxGeometry(.14,.14,BS+BD+.04),M.unistrut,q[0],q[1],q[2])}}   // ... to the U channels
  for(const [x,d] of [[cx-sx-.5,.45],[cx-sx-1.1,.45],[cx+sx+.5,.45],[cx+sx+1.1,.45]]){const p=at(x,Y+.25,d);                // 6" sleeves, capped 6" above the floor
   part(g,new T.CylinderGeometry(.29,.29,.5,18),M.conduit,p[0],p[1],p[2]);part(g,new T.CylinderGeometry(.31,.31,.06,18),M.conduit,p[0],Y+.53,p[2])}
  g.rotation.y=0;KIT.take(g);
  // the panels: LP on the 480 side, RP on the 208 side; fed from the tap floor's switch, panel to panel
  const lpm=POWER.add('lp'+h+f,'MAIN','sw6'+h+t,Y),rpm=POWER.add('rp'+h+f,'MAIN','sw7'+h+t,Y);
  // E-A-113: L82N tenant lighting only; L82S the core lighting (through its relay) + tenant; R82N core lighting + receptacles (120V);
  // R82S the elevator lobby's lighting (through the 30A relay in closet C) + tenant spares.  (The schedules' spares: not drawn.)
  const lb=h=='S'?[['core'+f,'CORE LTG'],['tenS'+f,'TENANT LTG']]:[['tenN'+f,'TENANT LTG']],rb=h=='S'?(f==78?[['rcS'+f,'TENANT RECEPTS']]:[['elob'+f,'ELEV LOBBY LTG'],['rcS'+f,'TENANT RECEPTS']]):[['rcN'+f,'CORE LTG & RECEPTS']];
  const brs=(L,m)=>L.map(([k,l])=>({id:POWER.add(k,l,m),label:l}));
  panel({x:lp.x,z:lp.z,n:[lp.nx,lp.nz],y:PY,w:lp.w,h:lp.h,name:'L'+f+h,main:{id:lpm,label:'MAIN SW 200A'},br:brs(lb,lpm)});
  panel({x:rp.x,z:rp.z,n:[rp.nx,rp.nz],y:PY,w:rp.w,h:rp.h,name:'R'+f+h,main:{id:rpm,label:'MAIN SW 200A'},br:brs(rb,rpm)});
  if(h=='S')POWER.add('svc'+f,'SERVICE RM','core'+f);                                                                         // (the service room's lights: core lighting)
  for(const p of [lp,rp]){const c=[p.x+p.nx*.25,p.z+p.nz*.25];                                                               // the 4" RSC: down to the panel below, up to the one above
   if(f>t)run([[c[0],PY,c[1]],[c[0],Y-.33,c[1]]],.19);if(f<G[3])run([[c[0],PY+p.h,c[1]],[c[0],top+.33,c[1]]],.19);
   for(const dx of [-.45,.45]){const q=[p.x+p.nx*.18+(p.nz?dx:0),p.z+p.nz*.18+(p.nx?dx:0)];run([[q[0],PY+p.h,q[1]],[q[0],top,q[1]]],.05)}}   // 1" homeruns to the ceiling junction boxes
  // the closet's bare bulb, from the slab (E-A-96: on the emergency panel)
  const L=h=='N'?[13.6,-40.4]:[-14.9,40.5];   // (off the room's middle: the smoke detector is there)
  lampholder(L[0],top,L[1],null,LTG(f,L[0],L[1],'R'));
  if(f!=t)return;
  // the tap floor: a cable tap box on each busduct, the 400A fused switch under it, the 4" x 6" wireway round to the panel
  for(const [b,p,id,v] of [[b2,lp,'sw6'+h+t,'600V'],[b3,rp,'sw7'+h+t,'250V']]){const fz=BS+BD,q=out(b,fz),side=Math.sign((b.x-cx)*n[1])||1;   // (the handle on the outer side)
   W.box(...(()=>{const a=out({x:b.x-.75,z:b.z},fz),c=out({x:b.x+.75,z:b.z},fz+.7);return [Math.min(a[0],c[0]),Math.min(a[1],c[1]),Math.max(a[0],c[0]),Math.max(a[1],c[1])]})(),Y+7.0,Y+9.3,M.busway,{tag:'tapbox'});   // cable tap box
   fusedSwitch({x:q[0],z:q[1],n,y:Y+3.5,w:1.5,h:3.2,d:1.0,id,side,name:(id[2]=='6'?'LP':'RP')+' FDR '+h+' '+t+'-'+(t+3),warn:'400A 3P '+v+'\nFUSED 400A'});
   run([[q[0]+n[0]*.5-.25*(n[1]?1:0),Y+6.7,q[1]+n[1]*.5],[q[0]+n[0]*.5-.25*(n[1]?1:0),Y+7.0,q[1]+n[1]*.5]],.19);run([[q[0]+n[0]*.5+.25*(n[1]?1:0),Y+6.7,q[1]+n[1]*.5],[q[0]+n[0]*.5+.25*(n[1]?1:0),Y+7.0,q[1]+n[1]*.5]],.19);   // tap box -> switch
   const wy=Y+2.95,wz=BS+BD+.32,a=out(b,wz),pc=[p.x+p.nx*.25,p.z+p.nz*.25];                                                 // the wireway: under the switch (in front of the bus), along the back wall, along the end wall
   const seg=(x0,z0,x1,z1)=>W.box(Math.min(x0,x1)-.25,Math.min(z0,z1)-.25,Math.max(x0,x1)+.25,Math.max(z0,z1)+.25,wy-.17,wy+.17,M.busway,{tag:'wireway',phys:false});
   const corner=[pc[0],a[1]];seg(a[0],a[1],corner[0],corner[1]);seg(corner[0],corner[1],pc[0],pc[1]);
   run([[a[0],Y+3.5,a[1]],[a[0],wy+.17,a[1]]],.19);run([[pc[0],wy+.17,pc[1]],[pc[0],PY,pc[1]]],.19)}}
 // ---- the emergency panels (ERP-C 78A, 82A; 75A in the 75 MER, not built) and their circuits by floor
 const PSR_F=DATA_FIRE.net.filter(n=>n.type=='PSR').map(n=>+n.id.split('-')[1]);
 const EGROUP={75:[75,76],78:[77,78,79,80],82:[81,82,83,84]};
 for(const [F_,fl] of Object.entries(EGROUP)){const F=+F_,built=!!FLOOR_DATA[F],Y=built?FY(F):null;
  const m=built?POWER.add('erpc'+F,'MAIN',POWER.add('dsw'+F,'DISC SW ERP-C '+F+'A',POWER.C.emr?'emr':POWER.add('emr','EMERGENCY FEEDER RISER',null),Y),Y):POWER.add('erpc'+F,'ERP-C '+F+'A (75 MER, not built)',null);
  const br=F==78?[['skylob78','MAIN CORRIDOR LTG 78'],['elob78','ELEV LOBBY LTG 78']]:[];                                    // E-A-115: ERPC 78A
  for(const g of fl)br.push(['emltg'+g,'CORE LTG & RECEPTS '+g],['stair'+g,'STAIR LTG '+g]);
  br.push(['exit'+F,'EXIT SIGNS '+fl[0]+'-'+fl[fl.length-1]]);for(const g of fl)if(PSR_F.includes(g))br.push(['fa'+g,'FIRE ALARM '+g]);
  ids[F]=br.map(([k,l])=>({id:POWER.add(k,l,m),label:l}));POWER.battery('exit'+F,7200);                                     // exit signs: 2 h on their batteries
  for(const g of fl){
   if(PSR_F.includes(g)){POWER.add('fc'+g,'FC-'+g+' (FIRE ALARM)','fa'+g);POWER.add('psr'+g,'PSR-'+g+' + AMP','fc'+g);POWER.battery('psr'+g,4*3600+15*60)}}}
 // closet C's terminal strip cabinet: a gray cabinet, its door opens onto the terminal strips
 function tscCab(o){const g=grp(o.x,o.y,o.z,o.n),w=o.w,h=o.h,d=.5,F=M.panelGray,st={a:0,t:0};
  W.addPhys(o.x+o.n[0]*d/2,o.z+o.n[1]*d/2,w/2,d/2,Math.atan2(o.n[0],o.n[1]),o.y,o.y+h,'panel');
  const s=new T.Group();g.add(s);part(s,xt(rrect(w,h,.04),d-.04,.01),F,0,h/2,(d-.04)/2);part(s,new T.BoxGeometry(w-.1,h-.1,.02),M.faInside,0,h/2,d-.05);
  for(let i=0;i<5;i++){const y=.45+i*(h-.9)/4;part(s,new T.BoxGeometry(w*.8,.035,.03),M.steel,0,y,d-.03);for(let k=0;k<18;k++)part(s,new T.BoxGeometry(w*.8/18*.8,.08,.05),M.faWhite,-w*.4+(k+.5)*w*.8/18,y,d-.01)}
  for(let i=0;i<6;i++)part(s,new T.CylinderGeometry(.018,.018,h-.3,6),i%2?M.wireRed:M.wireBlack,-w*.45+i*.04,h/2,d-.12);
  KIT.compact(s);
  const dg=new T.Group();dg.position.set(-w/2,0,d);g.add(dg);lbox(dg,w,h,.035,w/2,h/2,.018,F);
  lbox(dg,w*.5,.16,.006,w/2,h*.85,.038,plate('np:TSC','TSC','#ece8dc','#111',w*.5,.16));part(dg,new T.BoxGeometry(.05,.18,.04),M.steel,w-.12,h/2,.05);
  for(const y of [.25,h-.25])part(dg,new T.CylinderGeometry(.018,.018,.18,8),M.steel,.005,y,.01);KIT.compact(dg);
  anims.push({step:dt=>{if(st.a!=st.t){st.a=st.a<st.t?Math.min(st.t,st.a+dt*2.5):Math.max(st.t,st.a-dt*2.5);dg.rotation.y=-st.a}}});
  g.updateMatrixWorld(true);const n=nOf(g),wp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(g.matrixWorld);
  INTER.push({p:wp(0,h/2,d+.05),r:.5,n,label:()=>'open the TSC',use:()=>{st.t=1.8;AUD.click(wp(0,h/2,d))},ok:()=>st.a<.1});
  INTER.push({p:wp(-w/2-.4,h/2,d+.7),r:.3,n,label:()=>'close the TSC',use:()=>{st.t=0;AUD.click(wp(0,h/2,d))},ok:()=>st.a>1.6});return g}
 function electricFloor(f,D){const Y=FY(f),P_=k=>D.panels.find(p=>p.id==k),top=Y+FT(Y);
  const pnl=(p,name,main,brs,y,h)=>panel({x:p.x,z:p.z,n:[p.nx,p.nz],y,w:p.w,h:h||p.h,name,main,br:brs});
  for(const h of ['N','S'])elecCloset(f,D,h);
  {const t=P_('TSC');tscCab({x:t.x,z:t.z,n:[t.nx,t.nz],y:Y+3.2,w:t.w,h:t.h})}
  // closet C: the emergency feeder riser (rigid conduit slab to slab, the grouted patch round it, the pull box on the bundle), the
  // fire communication pull box, the 30A mechanically held relay; the ERPC and its disconnect; the fire alarm's fused cut-out
  const cyl=(x,z,r,y0,y1,m)=>{const c=new T.Mesh(new T.CylinderGeometry(r,r,y1-y0,14),m);c.position.set(x,(y0+y1)/2,z);scn.add(c)};
  for(const [x,z] of D.risers)cyl(x,z,.17,Y-.33,top,M.conduit);
  W.box(10.95,.75,12.85,4.42,Y,Y+.02,M.concrete,{phys:false});
  W.box(10.95,.75,12.85,2.08,Y+6.0,Y+7.4,M.conduit,{tag:'pullbox'});
  const c=D.cpb;W.box(c[0],c[1],c[2],c[3],Y+6.2,Y+7.6,M.conduit,{tag:'pullbox'});cyl((c[0]+c[2])/2,(c[1]+c[3])/2,.12,Y-.33,top,M.conduit);
  const r=D.relay;W.box(r[0],r[1],r[2],r[3],Y+6.4,Y+7.2,M.panelGray,{phys:false});cyl((r[0]+r[2])/2,(r[1]+r[3])/2,.06,Y+7.2,top,M.conduit);
  lampholder(5.6,top,2.4,null,LTG(f,5.6,2.4,'R'));                                                         // closet C's bare bulb, from the slab (no hung ceiling)
  const E=P_('ERPC'),S=P_('DSW'),zf=E.z+E.nz*.23,F=ERPC_OF(f),EY=Y+3.0;
  if(f==F){
   W.box(11.28,2.15,12.08,4.6,Y+7.9,Y+8.9,M.conduit,{tag:'pullbox'});                                                     // the cable tap box on the riser
   fusedSwitch({x:S.x,z:S.z,n:[S.nx,S.nz],y:Y+4.6,w:S.w,h:S.h,d:.55,id:'dsw'+f,name:'ERP-C '+f+'A DISC'});
   run([[11.28,Y+8.4,4.4],[S.x,Y+8.4,4.4],[S.x,Y+6.0,4.4]],.1);                                                             // tap box -> disconnect
   run([[S.x-S.w/2,Y+5.3,zf],[E.x+E.w/2,Y+5.3,zf]],.1);                                                                     // disconnect -> ERP-C
   pnl(E,'ERP-C '+f+'A',{id:'erpc'+f,label:'MAIN'},ids[f],EY);
   for(const [i,x] of [-.6,-.3,.3,.6].entries())run([[E.x+x,EY+E.h,4.7-(i%2)*.08],[E.x+x,top,4.7-(i%2)*.08]],.05);           // branch circuits up to the floors
   for(const g of EGROUP[f])if(g!=f&&PSR_F.includes(g))run(g>f?[[E.x,EY+E.h,4.6],[E.x,top+.33,4.6]]:[[E.x,EY,4.6],[E.x,Y-.33,4.6]],.07)}   // FIRE ALARM -> that floor's cut-out
  if(PSR_F.includes(f)){const own=f==F,x=own?S.x:E.x,y=own?Y+2.85:Y+4.2;
   cutout({x,z:E.z,n:[E.nx,E.nz],y,id:'fc'+f,name:'FC-'+f});
   if(own)run([[E.x+E.w/2,y+.45,zf],[x-.375,y+.45,zf]],.07);                                                               // ERP-C -> FC
   else run(F<f?[[x,y,zf],[x,Y-.33,zf]]:[[x,y+.95,zf],[x,top+.33,zf]],.07);                                                 // from the ERP-C below / above
   const xo=x+.2,yo=y+.95,zw=E.z;                                                                                            // out to the PSR closet: up to the slab, into the wall
   run([[xo,yo,zf],[xo,top-.25,zf],[xo,top-.25,zw]],.07)}}
 for(const f of Object.keys(FLOOR_DATA).map(Number))electricFloor(f,FLOOR_DATA[f]);
 // exit signs: on the ERPC of their floor's group
 for(const f of Object.keys(FLOOR_DATA).map(Number))for(const e of FLOOR_DATA[f].exits)exitSign({x:e.x,z:e.z,n:e.n,mount:e.mount,d:e.d,over:e.over,y:FY(f)+(e.y!=null?e.y:e.over?7.6:e.mount=='side'?7.85:7.5),cid:'exit'+ERPC_OF(f)});
 function step(dt){for(const a of anims)a.step(dt)}
 return{anims,step,run,fusedSwitch,tscCab,plate}})();
