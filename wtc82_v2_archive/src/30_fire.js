// ---------------------------------------------------------------------------------------------------------------
// FIRE ALARM AND SPRINKLERS (layout: tools/fire.py -> DATA_FIRE; E-082-1..4 riser / speakers / smoke detectors / strobes,
// SP-19 / SP-21 / SP-22 sprinkler part plans, valve assembly and riser; NIST NCSTAR 1-4C for how the system behaved)
//   strobes      Wheelock RSS wall strobes (4-3/4" red plate, FIRE above and below the lens), 15 / 30 / 75 / 110 cd: a real
//                light (a 'flash:' circuit) that fires 1 / s, every strobe of a floor in step
//   speakers     Wheelock E90 ceiling speakers (7-1/4" grille) at their watt taps: where the evacuation signal comes from
//   detectors    Siemens FP-11 (6" base): closets / machine rooms (area), service room + lobby (elevator recall), the tenant
//                ceiling's return-air detectors on relay bases; the LED polls green.  E tests one (as if it sensed smoke)
//   pull         Cerberus Pyrotronics manual stations at every stair door and the elevator lobby: pull -> alarm; the handle
//                stays down until it is pushed back up (reset)
//   network      the whole system as nodes (DATA_FIRE.net, tools/fire.py; NIST NCSTAR 1-4C sec. 5.2): the MXL-V head end at the
//                fire command station, the MXL-VR regional panels, the PSR floor transponders (each driving the strobes and
//                speakers of the floors it serves), each floor's ATC / TSC.  Nodes not built yet are already there to plug into;
//                a panel acts on what is in its reach (the floors it and everything under it serve).  ok: sound; power: the POWER
//                circuit it hangs on (a PSR: ERPC FIRE ALARM breaker -> fused cut-out -> PSR + AMP with their batteries), up = both;
//                link: its line to its parent.  FA.on(event, fn) is the bus other systems hang off (elevator recall now)
//   alarm        a station pulled or a sprinkler flowing on floor f reaches its PSR and the regional panel over it, which runs
//                the sequence: f in alarm, f-1 and f+1 alerted -- strobes + the slow whoop / PA message on all three (the voice
//                from the head end; without it the PSRs' back-up tone).  A PSR cut off from its regional panel goes to degrade
//                mode: a general alarm, tone only, over its own floors on an alarm from them; a PSR down leaves its floors
//                dark and their devices unheard.  The keys are at the regional panel (MXL-VR, its MKB-2 display / keyboard,
//                in XNET CAB.1 of the 75 MER lineup -- standing in 78's freight lobby until the MER is built), acting on the
//                alarms in its reach: ACK (stops its sounder), SILENCE (speakers off, strobes on), RESET (clears them, and
//                the alerts round them; a station still pulled or water still flowing brings its floor straight back).  The
//                floors' ATCs are terminal cabinets (E-3), no keys
//   stair horns  a black paging horn high on the floor landing's end wall, every 4-5 floors in each stairway; the stairways
//                are their own speaker zone (SPK-E), switched at the fire command station (FA.stairZone), not by a floor
//   phones       the floor warden station in the main corridor and the fire department phone in stair B: open the door,
//                lift the handset -> the ringback of the call to the fire command station
//   sprinklers   Reliable G4 concealed heads in every hung ceiling; the riser + floor control valve assembly in the janitor
//                closet (SP-21): the control valve's tamper switch (close it -> supervisory), the waterflow switch, the
//                inspector's test valve (open it -> water to the mop receptor, and after the 20 s retard a waterflow alarm)
// ---------------------------------------------------------------------------------------------------------------
const FA=(()=>{const M=MAT,STR_Y=7.0;
 // floors: floor -> its alarm (causes, silenced, acknowledged); active = the floors whose strobes flash, sounding = the floors
 // whose speakers sound (not silenced), mode = floor -> 'voice' | 'tone'; sup = supervisory {f, text}; lost = alarms nobody heard
 const st={floors:new Map(),active:new Set(),sounding:new Set(),mode:{},sup:[],lost:[],log:[],manual:new Set(),t:0,fn:0,act:-1e9,dirty:true,speakers:{}};
 // the fire command station's own switches (buildFCS): the floors whose speakers are selected, the group switches, ALL CALL / EVAC SIGNAL / STAIRWAYS, the
 // floors whose warden / fireman telephone switches are closed, the red telephone lifted, a page running until t; phones: every floor telephone
 const fcs={spk:new Set(),grp:[],ward:new Set(),fman:new Set(),all:false,evac:false,stair:false,hand:false,page:0,ring:0,p:null},phones=[];
 // ---- the network: nodes by id, each with its children and its reach; the PSR serving a floor; the bus
 const NET=(()=>{const N=new Map(DATA_FIRE.net.map(n=>[n.id,{...n,serves:n.serves||[],ok:true,link:true,kids:[]}]));
  for(const n of N.values())if(n.parent)N.get(n.parent).kids.push(n);
  const reach=n=>{const s=new Set(n.serves);for(const k of n.kids)for(const f of reach(k))s.add(f);return s};for(const n of N.values())n.scope=reach(n);
  const up=n=>!!n&&n.ok&&(!n.power||POWER.live(n.power));                          // sound, and powered (a PSR: its fused cut-out or its batteries)
  const get=id=>N.get(id),psrOf=f=>[...N.values()].find(n=>n.type=='PSR'&&n.serves.includes(f));
  const linked=p=>up(p)&&p.link&&up(get(p.parent)),                  // a PSR in touch with its regional panel
   headEnd=p=>{const v=get(p.parent);return v&&v.link&&up(get(v.parent))};   // ... and that panel with the head end (the voice)
  return{N,get,up,psrOf,linked,headEnd,set(id,k,v){get(id)[k]=v;refresh()}}})();
 const bus={},on=(e,fn)=>(bus[e]=bus[e]||[]).push(fn),emit=(e,...a)=>(bus[e]||[]).forEach(fn=>fn(...a));
 const stations=[],panels=[],anims=[],valves=[];
 // ---- printed faces
 const printed=(key,w,h,fn)=>MAT[key]||texMat(key,canvasTex(w,h,fn));
 const word=(key,txt,bg,fg,px,w,h,font)=>printed(key,w||256,h||72,(c,W_,H_)=>{c.fillStyle=bg;c.fillRect(0,0,W_,H_);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
  const lines=txt.split('\n');lines.forEach((t,i)=>{fitFont(c,t,px,font||'bold',W_*.92);c.fillText(t,W_/2,H_*(i+.5)/lines.length+1)})});
 const flashMat={},ledMat=new T.MeshBasicMaterial({color:0x1d3a1d});
 for(const f of BUILT)flashMat[f]=new T.MeshBasicMaterial({color:0xffffff,visible:false});
 // ---- strobe (RSS-24..W-FR): the plate, FIRE above and below, the lens base, the half-round lens (and its flash shell)
 const LENS=(()=>{const g=new T.CylinderGeometry(.045,.045,.27,12,1,false,-PI/2,PI);g.rotateZ(PI/2);return g})(),FLASHG=(()=>{const g=new T.CylinderGeometry(.048,.048,.275,12,1,false,-PI/2,PI);g.rotateZ(PI/2);return g})();
 function strobe(f,[x,z,nx,nz,cd]){const y=FY(f)+STR_Y,g=grp(x,y,z,[nx,nz]);
  part(g,xt(rrect(.396,.396,.03),.035,.008),M.faRed,0,0,.0175);
  for(const s of [1,-1])lbox(g,.25,.07,.004,0,s*.128,.037,word('fa:FIRE','FIRE','#b3261f','#f3f0e8',60));
  part(g,xt(rrect(.3,.095,.02),.13,.01),M.faIvory,0,0,.035+.065);part(g,LENS,M.faLens,0,0,.165);part(g,FLASHG,flashMat[f],0,0,.165);KIT.take(g);
  FIX.push({x:x+nx*.3,y,z:z+nz*.3,P:8+cd*.25,en:[nx,0,nz],b:.3,col:[.93,.96,1],cid:'flash:'+f})}
 // ---- ceiling speaker (E90): trim ring, perforated grille; on a 4" box where it hangs from the slab
 const grille=()=>MAT['fa:grille']||texMat('fa:grille',canvasTex(128,128,(c,W_)=>{c.fillStyle='#f3f2ed';c.fillRect(0,0,W_,W_);c.fillStyle='#5a5c5e';
  for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){const x=W_/2+i*7.2+(j%2?3.6:0),y=W_/2+j*6.3;if(Math.hypot(x-W_/2,y-W_/2)<W_*.44){c.beginPath();c.arc(x,y,1.9,0,2*PI);c.fill()}}}));
 const RING=lathe([[.236,-.04],[.24,-.04],[.275,-.032],[.298,-.012],[.302,0]],24),DISC=(()=>{const g=new T.CircleGeometry(.236,24);g.rotateX(PI/2);return g})();   // 7-1/4" overall
 const box4=(g,dy)=>part(g,new T.CylinderGeometry(.2,.2,dy,8),M.conduit,0,dy/2,0);
 function speaker(f,[x,z,y,surf,w]){const g=grp(x,y,z),d=surf=='slab'?.2:0;if(d)box4(g,-d);
  part(g,RING,M.faWhite,0,-d,0);part(g,DISC,grille(),0,-.04-d,0);KIT.take(g);(st.speakers[f]=st.speakers[f]||[]).push({x,y:y-.1-d,z,w})}
 // ---- smoke detector (FP-11 on a DB-11 base; the return-air ones on a relay base): body, smoke-entry band, heat-sensor guard, LED
 // (a lathe's faces look out when its profile runs upward: the points go from the bottom of the detector to the base)
 const SD_A=lathe([[.19,-.072],[.19,-.05],[.2,-.04],[.24,-.03],[.25,-.018],[.25,0]],20),SD_B=lathe([[.188,-.118],[.19,-.072]],20),
  SD_C=lathe([[0,-.19],[.09,-.185],[.15,-.165],[.18,-.14],[.19,-.118]],20);   // (20 sides: round at any distance it is seen from; SD_A open at the top -- the ceiling closes it)
 // (on an exposed deck -- the machine rooms -- it hangs from a strut channel across the deck's ribs on two threaded rods and beam
 //  clamps, its box under the channel)
 const SD_R=new T.CylinderGeometry(.27,.27,.04,20,1,true),SD_LED=new T.SphereGeometry(.014,6,4),SD_FIN=new T.BoxGeometry(.012,.03,.07);
 function detector(f,[x,z,y,surf,kind]){const g=grp(x,y,z),slab=surf=='slab',d=(slab?.2+.62:0)+(kind=='hvac'?.04:0);
  if(slab){const yc=-.55;part(g,new T.BoxGeometry(.135,.135,1.5),M.conduit,0,yc,0);part(g,new T.BoxGeometry(.05,.012,1.44),M.handleBlack,0,yc+.068,0);   // (the core's deck ribs run east-west: the strut north-south)   // the strut (its slot up)
   for(const sx of [-1,1]){part(g,new T.CylinderGeometry(.021,.021,-yc+.12,8),M.conduit,0,(yc-.12)/2,sx*.6);part(g,new T.BoxGeometry(.07,.04,.07),M.conduit,0,yc-.088,sx*.6);   // rods, nuts
    part(g,new T.BoxGeometry(.09,.06,.09),M.conduit,0,-.155,sx*.6)}                                                                               // beam clamps on the ribs
   part(g,new T.CylinderGeometry(.2,.2,.2,8),M.conduit,0,yc-.068-.1,0)}
  if(kind=='hvac')part(g,SD_R,M.faWhite,0,-d+.02,0);
  part(g,SD_A,M.faWhite,0,-d,0);part(g,SD_B,M.faBand,0,-d,0);part(g,SD_C,M.faWhite,0,-d,0);
  for(let k=0;k<4;k++)part(g,SD_FIN,M.faWhite,0,-.2-d,0,0,k*PI/4);
  part(g,SD_LED,ledMat,.188,-.095-d,0);KIT.take(g);
  // E tests it (the technician's smoke): into alarm as if it had sensed smoke; an elevator lobby / service room detector also
  // recalls the elevators serving the floor (Phase I)
  const p=new T.Vector3(x,y-.12-d,z);INTER.push({p,r:.25,n:new T.Vector3(0,-1,0),label:()=>'test the smoke detector',ok:()=>true,
   use:()=>{AUD.click(p);if(trip(f,kind=='elev'?'ELEV LOBBY SMOKE DET':'SMOKE DETECTOR')&&kind=='elev')emit('recall',f)}})}
 // ---- concealed sprinkler (G4): the flat cover plate in its cup, a hairline gap round it
 //      (flat discs facing down: their edges are a few hundredths of an inch -- not worth sides)
 const SPR_A=(()=>{const g=new T.CircleGeometry(.146,16);g.rotateX(PI/2);return g})(),SPR_B=(()=>{const g=new T.CircleGeometry(.136,16);g.rotateX(PI/2);return g})();
 //      E tests a head (the user, 2026-11-13 -- there is no fire yet): its cover plate drops off, the frame and deflector fall
 //      clear of the cup and it flows -- if the floor control valve is open (as the inspector's test: rule 13) -- spray to the floor
 //      and a puddle under it, growing the longer it runs and stopped short by the walls; the flow switch on the riser brings in
 //      WATERFLOW after its retard (20 s, as the inspector's test); a SYSTEM RESET over the floor shuts it off (the head swapped for
 //      a new one), and the puddle dries off slowly
 const heads=[],NDROP=560;
 function sprinkler(f,[x,z,y]){const g=grp(x,y,z);part(g,SPR_A,M.faBand,0,-.003,0);part(g,SPR_B,M.faWhite,0,-.012,0);KIT.take(g);
  const h={f,x,z,y,open:false,flow:0,wet:0};heads.push(h);const p=new T.Vector3(x,y-.03,z);h.at=p;
  INTER.push({p,r:.25,n:new T.Vector3(0,-1,0),label:()=>h.open?'sprinkler head flowing: reset the fire alarm to shut it off':'test the sprinkler head',ok:()=>!h.open,use:()=>{AUD.click(p);openHead(h)}})}
 function headParts(h){const g=new T.Group();g.position.set(h.x,h.y,h.z);scn.add(g);h.g=g;const B=M.brass;
  part(g,new T.CircleGeometry(.13,20).rotateX(PI/2),M.handleBlack,0,-.016,0);                                         // the cup, its plate gone
  part(g,new T.CylinderGeometry(.045,.055,.06,14),B,0,-.04,0);                                                         // the body
  for(const s of [-1,1])part(g,new T.BoxGeometry(.012,.11,.02),B,s*.07,-.1,0);                                         // the frame's arms, dropped clear
  part(g,new T.CylinderGeometry(.095,.095,.006,24),B,0,-.158,0);for(let k=0;k<12;k++){const a=k*PI/6;part(g,new T.BoxGeometry(.03,.006,.012),B,Math.cos(a)*.108,-.158,Math.sin(a)*.108,0,-a)}   // deflector + tines
  part(g,new T.CylinderGeometry(.008,.008,.12,8),B,0,-.1,0);                                                           // the pin
  const fy=groundAt(h.x,h.z,FY(h.f)+1,.3);h.fy=fy>-1e8?fy:FY(h.f);
  const c=new T.Mesh(new T.CylinderGeometry(.146,.146,.012,24),M.faWhite);const a=Math.random()*PI*2,r=.6+Math.random()*1.4;   // the cover plate where it fell
  c.position.set(h.x+Math.cos(a)*r,h.fy+.006,h.z+Math.sin(a)*r);scn.add(c);h.cover=c;
  // how far the water can spread each way: out from the head until a wall (or anything standing) stops it
  const N=40;h.ext=[];h.nz=[];for(let i=0;i<N;i++){const a=i/N*PI*2,cx=Math.cos(a),cz=Math.sin(a);let d=0;
   while(d<16&&!blockedAt(h.x+cx*(d+.25),h.z+cz*(d+.25),h.fy,.06,2))d+=.25;h.ext.push(d);h.nz.push(.82+.36*Math.random())}
  for(let k=0;k<3;k++)h.nz=h.nz.map((v,i,A)=>(A[(i+N-1)%N]+v*2+A[(i+1)%N])/4);                                        // a smooth, ragged edge
  const P=new Float32Array((N+1)*3),I=[];for(let i=0;i<N;i++)I.push(0,1+(i+1)%N,1+i);const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));pg.setIndex(I);
  h.pud=new T.Mesh(pg,M.puddle);h.pud.position.set(h.x,h.fy+.012,h.z);h.pud.visible=false;scn.add(h.pud);
  // the spray: streaks thrown off the deflector, falling to the floor
  h.dr=[];for(let i=0;i<NDROP;i++)h.dr.push(drop(h,Math.random()*.8));const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(NDROP*9),3));
  h.spray=new T.Mesh(sg,M.spray);h.spray.frustumCulled=false;h.spray.visible=false;scn.add(h.spray)}
 function drop(h,age){const a=Math.random()*PI*2,v=3+Math.random()*9,d={x:h.x,y:h.y-.16,z:h.z,vx:Math.cos(a)*v,vy:-1-Math.random()*4+Math.random()*2,vz:Math.sin(a)*v};
  for(let t=0;t<age;t+=.04)stepDrop(h,d,.04);return d}
 function stepDrop(h,d,dt){d.vy-=32*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<h.fy+.02)Object.assign(d,drop(h,0))}
 function openHead(h){if(h.open)return;if(!h.g)headParts(h);h.open=true;h.flow=0;h.tripped=false;h.g.visible=true;h.cover.visible=true;st.act=st.t}
 function closeHead(h){h.open=false;if(h.g){h.g.visible=false;h.cover.visible=false;h.spray.visible=false}if(h.stop){h.stop();h.stop=null}}
 function stepHeads(dt){for(const h of heads){if(!h.g||(!h.open&&h.wet<=0))continue;const v=valves.find(q=>q.f==h.f),run=h.open&&(!v||v.open);
   if(run!==!!h.stop){if(run)h.stop=AUD.water(new T.Vector3(h.x,h.y-1,h.z));else if(h.stop){h.stop();h.stop=null}}
   h.spray.visible=run;if(run){h.flow+=dt;h.wet=Math.min(400,h.wet+dt);if(h.flow>20&&!h.tripped){h.tripped=true;trip(h.f,'WATERFLOW')}}else h.wet=Math.max(0,h.wet-dt*.25);
   if(run){const A=h.spray.geometry.attributes.position,a=A.array;let j=0;
    for(const d of h.dr){stepDrop(h,d,dt);const L=.07,px=-d.vz,pz=d.vx,pl=Math.hypot(px,pz)||1,w=.008;
     a[j++]=d.x;a[j++]=d.y;a[j++]=d.z;a[j++]=d.x-d.vx*L+px/pl*w;a[j++]=d.y-d.vy*L;a[j++]=d.z-d.vz*L+pz/pl*w;a[j++]=d.x-d.vx*L-px/pl*w;a[j++]=d.y-d.vy*L;a[j++]=d.z-d.vz*L-pz/pl*w}
    A.needsUpdate=true}
   const R=1.1*Math.sqrt(h.wet);h.pud.visible=R>.05;if(h.pud.visible&&Math.abs(R-(h.R||0))>.01){h.R=R;const A=h.pud.geometry.attributes.position,a=A.array,N=h.ext.length;   // (the area grows with the water run)
    for(let i=0;i<N;i++){const t=i/N*PI*2,r=Math.min(h.ext[i],R*h.nz[i]);a[3+i*3]=Math.cos(t)*r;a[5+i*3]=Math.sin(t)*r}A.needsUpdate=true}}}
 // ---- a hinged door on a wall cabinet (animated): opens about its left edge; glazed = a steel frame round a window
 function door(g,w,h,d){const pv=new T.Group();pv.position.set(-w/2+.01,0,d);g.add(pv);                 // a rounded steel door, its hinge knuckles, a key lock
  part(pv,xt(rrect(w-.02,h-.02,.03),.035,.007),M.faRed,w/2-.01,0,.0175);
  const nk=Math.max(3,Math.round(h/.3));for(let i=0;i<nk;i++)part(pv,new T.CylinderGeometry(.013,.013,(h-.16)/nk-.015,10),M.steel,-.003,-h/2+.08+(i+.5)*(h-.16)/nk,.02);
  part(pv,lathe([[0,0],[.032,0],[.035,.007],[.035,.015],[.026,.022],[0,.022]],18),M.mirrorSS,w-.12,0,.035,PI/2);part(pv,new T.BoxGeometry(.006,.03,.004),M.handleBlack,w-.12,0,.058);
  part(pv,new T.BoxGeometry(.05,.16,.035),M.mirrorSS,w-.07,-.2,.05);                                        // the pull
  KIT.compact(pv);const a={o:pv,v:0,t:0,set:v=>pv.rotation.y=-v*1.9};anims.push(a);return a}
 // a mesh in a group, kept live (not merged): its world pose and material may change
 const live=(g,geo,m,x,y,z)=>{const k=new T.Mesh(geo,m);k.position.set(x,y,z);g.add(k);return k};
 const wp=(g,x,y,z)=>{g.updateMatrixWorld(true);return new T.Vector3(x,y,z).applyMatrix4(g.matrixWorld)};
 // ---- manual pull station: red body with the round white recess, the PULL handle on its stem (pivot at the bottom of the
 //      recess), FIRE in raised silver letters, the maker's plate
 function pullStation(f,[x,z,nx,nz,label]){const y0=FY(f)+3.9,g=grp(x,y0,z,[nx,nz]);
  const face=rrect(.41,.62,.06);const h=new T.Path();for(let i=0;i<=32;i++){const t=-i/32*2*PI;(i?h.lineTo:h.moveTo).call(h,.135*Math.cos(t),.07+.135*Math.sin(t))}face.holes=[h];
  part(g,xt(rrect(.41,.62,.06),.095,.01),M.faRed,0,0,.0475);part(g,xt(face,.045,0),M.faRed,0,0,.1175);
  part(g,new T.CylinderGeometry(.135,.135,.01,32),M.faWhite,0,.07,.1,PI/2);
  lbox(g,.32,.09,.012,0,-.15,.146,word('fa:pullFIRE','FIRE','#b3261f','#cfd2d4',62));
  lbox(g,.3,.045,.006,0,-.245,.143,word('fa:cerb','   CERBERUS PYROTRONICS   ','#c9ccce','#b3261f',30,256,40));
  for(const s of [-1,1])part(g,new T.CylinderGeometry(.009,.009,.01,8),M.mirrorSS,s*.137,-.245,.147,PI/2);
  KIT.take(g);while(g.children.length)g.remove(g.children[0]);scn.add(g);   /* (round 072b: the merged copy only -- the parts left in the group were drawn twice, a z-fight with themselves) */
  const hg=new T.Group();hg.position.set(0,-.045,.11);g.add(hg);
  live(hg,new T.BoxGeometry(.035,.12,.022),M.faRed,0,.06,.0);live(hg,new T.CylinderGeometry(.062,.062,.03,24),M.faRed,0,.115,.015).rotation.x=PI/2;
  live(hg,new T.BoxGeometry(.085,.035,.004),word('fa:PULL','PULL','#b3261f','#f3f0e8',64,128,52),0,.115,.032);
  const s={f,label,x,z,pulled:false,a:0,hg};stations.push(s);
  INTER.push({p:wp(g,0,.07,.2),r:.22,n:nOf(g),label:()=>s.pulled?'push the handle back (reset the station)':'pull the fire alarm',
   use:()=>{s.pulled=!s.pulled;AUD.click(wp(g,0,0,.2));if(s.pulled)trip(f,'PULL STATION '+label)},ok:()=>true})}
 // ---- a telephone cabinet with a door and a handset inside (floor warden station / fire department phone)
 function phoneBox(f,x,y,z,n,w,h,d,title,name,small){const g=grp(x,y,z,n);
  part(g,xt(frame(w,h,.035,.03),d,.006),M.faRed,0,0,d/2);part(g,new T.BoxGeometry(w-.03,h-.03,.02),M.faRed,0,0,.01);   // the box (eased edges), its back
  part(g,new T.BoxGeometry(w-.1,h-.1,.01),M.faIvory,0,0,.025);                                                  // the inside
  part(g,new T.BoxGeometry(.06,.1,.08),M.handleBlack,0,h*.18,.07);                                             // the hook
  lbox(g,w*.7,.08,.004,0,-h*.32,.032,word('fa:lift','LIFT HANDSET TO CALL\nFIRE COMMAND STATION','#eeeadd','#202020',22,256,64));
  KIT.take(g);while(g.children.length)g.remove(g.children[0]);scn.add(g);   /* (round 072b: the merged copy only -- the parts left in the group were drawn twice, a z-fight with themselves) */
  const dr=door(g,w,h,d);const t=new T.Mesh(new T.BoxGeometry(w*.8,small?.16:.22,.004),word('fa:'+title,title,'#b3261f','#f3f0e8',54,256,small?72:96));t.position.set(w/2,h*.22,.032);dr.o.add(t);
  const hs=new T.Group();hs.position.set(0,h*.02,.09);g.add(hs);
  live(hs,xt(rrect(.075,.42,.03),.045,.01),M.handleBlack,0,0,0);                                               // the handset: its grip ...
  for(const sy of [-1,1]){live(hs,new T.CylinderGeometry(.06,.05,.05,20),M.handleBlack,0,sy*.19,.035).rotation.x=PI/2;live(hs,new T.CylinderGeometry(.045,.045,.004,20),M.faGray,0,sy*.19,.061).rotation.x=PI/2}   // ... ear / mouth caps
  {const cg=new T.Group();hs.add(cg);let pr=null;for(let i=0;i<=112;i++){const t=i/112,a=t*PI*2*14,v=new T.Vector3(.025*Math.cos(a),-.21-t*.3,.02+.025*Math.sin(a));
   if(pr){const d=v.clone().sub(pr),k=new T.Mesh(new T.CylinderGeometry(.006,.006,d.length()+.002,5),M.handleBlack);k.position.copy(pr).add(v).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());cg.add(k)}pr=v}
   KIT.compact(cg)}                                                                                        // the coiled cord
  const ph={off:false,stop:null,conn:false},an={o:hs,v:0,t:0,set:v=>{hs.position.z=.09+v*.32;hs.position.y=h*.02+v*.05;hs.rotation.x=-v*.5}};anims.push(an);phones.push({f,kind:small?'fman':'ward',ph});   /* (round 070: it rings in at the fire command station) */
  const hang=()=>{ph.off=false;ph.conn=false;an.t=0;if(ph.stop){ph.stop();ph.stop=null}st.dirty=true};
  INTER.push({p:wp(g,0,0,d+.05),r:Math.min(.45,Math.max(w,h)/2),n:nOf(g),label:()=>'open the '+name,use:()=>{dr.t=1;AUD.click(wp(g,0,0,d))},ok:()=>dr.v<.1});
  INTER.push({p:wp(g,0,h*.02,.2),r:.2,n:nOf(g),label:()=>ph.off?'hang up':'lift the handset',ok:()=>dr.v>.9,
   use:()=>{if(ph.off)hang();else{ph.off=true;an.t=1;ph.stop=AUD.ring(wp(g,0,0,.4));st.dirty=true}}});
  INTER.push({p:wp(g,-w/2-.35,0,d+.6),r:.35,n:nOf(g),label:()=>'close the '+name,use:()=>{hang();dr.t=0;AUD.click(wp(g,0,0,d))},ok:()=>dr.v>.9})}
 // =============================================================================================================
 // ---- the cabinets (Cerberus Pyrotronics, as the photos show them: the user's PSR closet, 2 WTC's 7th floor lineup): a red back box
 //      with eased edges, hollow, its door set on it over a dark gasket, a piano hinge down the left, a cylinder key lock with its
 //      keyway; framed windows (black gasket, smoked glass) with the modules behind them showing the system's state (LEDs, the LCDs);
 //      every door opens (E) onto its insides: card cages, power supplies, terminal strips, wire bundles, batteries.
 //      yc: the cabinet's centre height above the slab (data); x along the wall, z out of it
 const RED=M.faRed,GL=M.faGlass,INS=M.faInside,BLK=M.handleBlack;
 const rpath=(w,h,r,cx,cy,P)=>{const s=P||new T.Path(),x=w/2,y=h/2;r=Math.min(r,x,y);cx=cx||0;cy=cy||0;s.moveTo(cx-x+r,cy-y);s.lineTo(cx+x-r,cy-y);s.quadraticCurveTo(cx+x,cy-y,cx+x,cy-y+r);s.lineTo(cx+x,cy+y-r);
  s.quadraticCurveTo(cx+x,cy+y,cx+x-r,cy+y);s.lineTo(cx-x+r,cy+y);s.quadraticCurveTo(cx-x,cy+y,cx-x,cy+y-r);s.lineTo(cx-x,cy-y+r);s.quadraticCurveTo(cx-x,cy-y,cx-x+r,cy-y);return s};
 const frame=(w,h,r,t)=>{const s=rpath(w,h,r,0,0,new T.Shape());s.holes=[rpath(w-2*t,h-2*t,Math.max(.005,r-t))];return s};
 const bake=s=>{s.parent.updateMatrixWorld(true);KIT.take(s)};
 // ---- module faces: a canvas behind a window, redrawn when what it shows changes (key())
 const faces=[];
 function face(par,w,h,x,y,z,draw,key,px){const W_=px||256,H_=Math.max(16,Math.round(W_*h/w)),tex=canvasTex(W_,H_,()=>{});tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.anisotropy=1;   // (redrawn live: no mip chain to rebuild each time)
 
  const k=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));k.position.set(x,y,z);par.add(k);
  {const fr=new T.Mesh(xt(frame(w+.05,h+.05,.02,.035),.035,.006),BLK);fr.position.set(x,y,z-.03);par.add(fr);              // the module's moulded bezel, proud of its face
   const cv=new T.Mesh(new T.PlaneGeometry(w,h),M.faCover);cv.position.set(x,y,z+.012);par.add(cv)}                       // its clear cover (a faint sheen)
  const F={tex,W:W_,H:H_,draw,key,last:null,mesh:k};faces.push(F);return F}
 const LEDC={g:['#2dff6a','#0c2a14'],r:['#ff3b2b','#3a0d0b'],a:['#ffb11c','#3a2a08'],y:['#f4ff5a','#30330c']};
 let LAMP_ON=false;                                                                                  // a lamp test lighting the face being drawn
 function ledDot(c,x,y,r,col,on){const [a,b]=LEDC[col];on=on||LAMP_ON;if(on){const g=c.createRadialGradient(x,y,0,x,y,r*2.4);g.addColorStop(0,a);g.addColorStop(.42,a);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.4,0,7);c.fill()}
  c.fillStyle=on?'#fff8':b;c.beginPath();c.arc(x,y,r,0,7);c.fill();if(on){c.fillStyle=a;c.beginPath();c.arc(x,y,r*.75,0,7);c.fill()}}
 const txt=(c,t,x,y,px,col,al,mw)=>{c.font='bold '+px+'px Arial';if(mw)while(px>6&&c.measureText(t).width>mw)c.font='bold '+(--px)+'px Arial';c.fillStyle=col||'#d8dadc';c.textAlign=al||'left';c.textBaseline='middle';c.fillText(t,x,y)};
 const plateBg=(c,W_,H_,n)=>{c.fillStyle='#1d1f22';c.fillRect(0,0,W_,H_);for(let i=0;i<n;i++){const y=i*H_/n;c.fillStyle='#2a2d31';c.fillRect(3,y+3,W_-6,H_/n-6);c.fillStyle='#111214';c.fillRect(3,y+H_/n-4,W_-6,2);
  for(const x of [10,W_-10])for(const yy of [y+10,y+H_/n-12]){c.fillStyle='#8a8d90';c.beginPath();c.arc(x,yy,3,0,7);c.fill()}}};   // module plates with their thumbscrews
 // an LCD: its backlight on for 2 min after anything happens (an alarm, a trouble, a key, a cabinet opened), then off -- the text
 // stays, faint on the dark glass (why the windows read black in photos of shut cabinets: the user's question).  on=false: no power
 const BL=()=>st.t-st.act<120;
 function lcd(c,x,y,w,h,lines,on,px){const lit=on&&BL();c.fillStyle='#0b0c0c';c.fillRect(x-4,y-4,w+8,h+8);c.fillStyle=lit?'#a9c43a':on?'#3b4426':'#20251a';c.fillRect(x,y,w,h);
  if(!on)return;const n=Math.max(16,...lines.map(t=>t.length)),P=Math.min(px||99,Math.round(h/lines.length*.62),Math.floor((w-12)/(n*.61)));
  c.fillStyle=lit?'#1a2208':'#151a0c';c.font='bold '+P+'px monospace';c.textAlign='left';c.textBaseline='middle';lines.forEach((t,i)=>c.fillText(t,x+6,y+h*(i+.5)/lines.length))}
 // ---- interiors
 const strip=(s,x,y,z,len,n)=>{part(s,new T.BoxGeometry(len,.035,.03),M.steel,x,y,z);const p=len/n;for(let i=0;i<n;i++){part(s,new T.BoxGeometry(p*.8,.08,.06),M.faWhite,x-len/2+(i+.5)*p,y,z+.04);
  part(s,new T.CylinderGeometry(.008,.008,.01,6),M.steel,x-len/2+(i+.5)*p,y+.022,z+.075,PI/2)}};                                   // terminal strip: rail, blocks, screws
 const card=(s,x,y,z,w,h)=>{part(s,new T.BoxGeometry(w,h,.012),M.pcb,x,y,z);for(let i=0;i<4;i++)part(s,new T.BoxGeometry(w*.3,h*.08,.02),BLK,x+(i%2-.5)*w*.4,y+(i-1.5)*h*.2,z+.015);
  part(s,new T.BoxGeometry(w,.03,.03),M.faWhite,x,y-h/2+.015,z-.01)};
 const bundle=(s,x,y0,y1,z,n,r)=>{const cols=[M.wireRed,M.wireBlack,M.wireRed,M.faWhite,M.wireBlack];for(let i=0;i<n;i++)part(s,new T.CylinderGeometry(r,r,y1-y0,6),cols[i%cols.length],x+((i%3)-1)*r*2.1,(y0+y1)/2,z+Math.floor(i/3)*r*2.1)};
 const cage=(s,x,y,z,w,h,n)=>{for(const yy of [y-h/2,y+h/2])part(s,new T.BoxGeometry(w,.04,.22),M.steel,x,yy,z);for(const xx of [x-w/2,x+w/2])part(s,new T.BoxGeometry(.04,h,.22),M.steel,xx,y,z);
  for(let i=0;i<n;i++)card(s,x-w/2+(i+.5)*w/n,y,z,.03,h-.08)};
 // a card: rotate it edge-on in the cage
 // ---- the enclosure.  o: {x (centre), y0 (bottom), w, h, d, win:[[x, y, w, h] about the door's centre], tag, inner(s, o), col, nodeor, name}
 function encl(g,o){const {w,h,d}=o,x=o.x||0,y0=o.y0||0,C=o.col||RED,s=new T.Group();g.add(s);
  part(s,xt(frame(w,h,.05,.035),d-.04,.006),C,x,y0+h/2,(d-.04)/2);                                                      // the back box's sides
  part(s,new T.BoxGeometry(w-.05,h-.05,.025),INS,x,y0+h/2,.02);                                                          // its back (galvanized inside)
  part(s,xt(frame(w-.02,h-.02,.045,.03),.008,0),BLK,x,y0+h/2,d-.044);                                                    // the door gasket
  if(o.inner)o.inner(s,o);
  const wins=(o.win||[]).map(([wx,wy,ww,wh])=>[wx,wy,ww,wh]);
  bake(s);
  // the door: one piece, its window holes cut; gaskets, glass, the hinge's knuckles, the lock
  const pv=new T.Group();pv.position.set(x-w/2+.012,y0,d-.04);g.add(pv);const dw=w-.024,dh=h-.02;
  const sh=rpath(dw,dh,.045,0,0,new T.Shape());sh.holes=wins.map(([wx,wy,ww,wh])=>rpath(ww,wh,.02,wx,wy));
  part(pv,xt(sh,.04,.008),C,dw/2,h/2,.02);
  for(const [wx,wy,ww,wh] of wins){part(pv,xt(frame(ww+.07,wh+.07,.04,.045),.028,.004),BLK,dw/2+wx,h/2+wy,.044);part(pv,new T.BoxGeometry(ww,wh,.004),GL,dw/2+wx,h/2+wy,.018)}
  const nk=Math.max(3,Math.round(h/.45));for(let i=0;i<nk;i++)part(pv,new T.CylinderGeometry(.016,.016,(h-.2)/nk-.02,10),M.steel,-.004,.1+(i+.5)*(h-.2)/nk,.03);   // piano hinge
  const lx=dw-Math.min(.16,dw*.18),ly=o.lockY!=null?o.lockY:h*.5;
  part(pv,lathe([[0,0],[.042,0],[.046,.008],[.046,.018],[.034,.026],[0,.026]],20),M.mirrorSS,lx,ly,.04,PI/2);              // the lock: its bezel ...
  part(pv,new T.BoxGeometry(.008,.04,.004),BLK,lx,ly,.067);                                                                 // ... and keyway
  if(o.tag){const tw=Math.min(dw*.62,.24+o.tag.length*.045);lbox(pv,tw,.1,.006,dw/2,h-.16,.043,word('fa:tag'+o.tag,o.tag,'#f3f0e8','#1a1a1a',40,256,64))}
  if(o.label){const [t,lw,lh]=o.label;lbox(pv,lw,lh,.006,dw/2,h*.8,.043,word('fa:lab'+t,t,'#f3f0e8','#b3261f',40,512,Math.round(512*lh/lw)))}
  if(o.plate)lbox(pv,Math.min(dw*.75,.9),.09,.004,dw*.55,.16,.043,word('fa:cerb','CERBERUS PYROTRONICS','#b3261f','#111111',44,512,64));
  KIT.compact(pv);
  const a={o:pv,v:0,t:0,set:v=>pv.rotation.y=-v*1.85};anims.push(a);
  const name=o.name||'cabinet';g.updateMatrixWorld(true);
  INTER.push({p:wp(g,x,y0+h/2,d+.05),r:Math.min(.5,Math.max(.25,Math.min(w,h)/2)),n:nOf(g),label:()=>'open the '+name,use:()=>{a.t=1;st.act=st.t;AUD.click(wp(g,x,y0+h/2,d))},ok:()=>a.v<.1});
  INTER.push({p:wp(g,x-w/2-Math.min(.45,w*.4),y0+h/2,d+Math.min(.7,w*.5)),r:.3,n:nOf(g),label:()=>'close the '+name,use:()=>{a.t=0;AUD.click(wp(g,x,y0+h/2,d))},ok:()=>a.v>.9});
  return{a,pv}}
 // ---- what the network shows: each node's troubles (on battery, link down, offline)
 const desc=id=>{const out=[],q=[NET.get(id)];while(q.length){const n=q.pop();out.push(n);q.push(...n.kids)}return out};
 const troubles=id=>{const L=[];for(const n of desc(id)){if(!n.built&&!n.power)continue;
  if(n.power&&!POWER.fed(n.power))L.push(POWER.live(n.power)?n.id+' AC POWER FAIL':n.id+' BATTERY DEPLETED');
  if(!n.link)L.push(n.id+' COMM FAULT');if(!n.ok)L.push(n.id+' OFF LINE')}return L};
 const blink=hz=>Math.floor(st.t*hz*2)%2==0;
 const POW=new T.MeshBasicMaterial({color:0x3cff6a});
 // what a panel sees: the alarms / supervisories in its reach, and alarms on floors next to it
 const inReach=p=>{const S=NET.get(p.node).scope,al=[...st.floors.keys()].filter(q=>S.has(q));
  return{al,o:al.length?st.floors.get(al[al.length-1]):null,adj:[...st.floors.keys()].filter(q=>!S.has(q)&&(S.has(q-1)||S.has(q+1))),sup:st.sup.filter(q=>S.has(q.f)),tr:troubles(p.node)}};
 // ---- the regional panel's operator module (MXL-VR, its MKB-2 display / keyboard) behind the glazed door of XNET CAB.1: the
 //      4-line LCD, the system LEDs, the function keys -- ALARM ACK / SUPV ACK / TRBL ACK / SIGNAL SILENCE / SYSTEM RESET / LAMP TEST --
 //      and the number pad; acting on its node's reach.  title over the module; idle: the LCD's last line
 function ctlPanel(x,y,z,nx,nz,node,title,idle,w=1.25,h=1.75,d=.4){const g=grp(x,y-h/2,z,[nx,nz]);
  const p={node,idle,keys:[],beep:0,beepAt:null,lamp:0,trAck:'',supAck:0};panels.push(p);
  const MW=w-.3,MH=h-.34,mz=d-.13,my=h/2;
  const E=encl(g,{w,h,d,name:'fire alarm panel',win:[[0,0,MW+.06,MH+.06]],tag:title,lockY:h*.5,inner:s=>{
   part(s,new T.BoxGeometry(MW,MH,.04),M.faGray,0,my,mz-.03);                                                             // the module's chassis
   cage(s,0,my,.18,MW*.9,MH*.6,8)}});
  const L=[['AC POWER','g'],['ALARM','r'],['SUPERVISORY','a'],['TROUBLE','a'],['SIGNAL SILENCED','a'],['CPU FAIL','a']];
  const F=face(g,MW,MH*.62,0,my+MH*.19,mz,(c,W_,H_)=>{const {al,o,adj,sup,tr}=inReach(p),lt=p.lamp>0,tra=tr.join()==p.trAck;
   c.fillStyle='#3c4044';c.fillRect(0,0,W_,H_);txt(c,title,W_/2,H_*.07,Math.round(H_*.055),'#dfe1e3','center');
   const lines=lt?['LAMP TEST','*'.repeat(30),'*'.repeat(30),'*'.repeat(30)]:
    [o?(o.silenced?'ALARM - SIGNALS SILENCED':'*** FIRE ALARM ***'):adj.length?'ALERT  FLOOR '+adj.join(' '):sup.length?'SUPERVISORY':tr.length?'TROUBLE':(fcsNote(NET.get(p.node).scope)||['SYSTEM NORMAL'])[0],
     o?'FL '+al[al.length-1]+' '+o.causes[o.causes.length-1]:sup.length?sup[sup.length-1].text:tr.length?tr[tr.length-1]:(fcsNote(NET.get(p.node).scope)||[0,'ALL SYSTEMS NORMAL'])[1],
     'ALM '+String(o?al.length:0).padStart(2,'0')+'  SUPV '+String(sup.length).padStart(2,'0')+'  TRBL '+String(tr.length).padStart(2,'0')+(o&&!o.acked?'  UNACK':''),idle];
   lcd(c,W_*.05,H_*.14,W_*.6,H_*.5,lines,true);
   const on=[true,lt||(al.length&&(o.acked||blink(1))),lt||(sup.length>0&&(p.supAck>=sup.length||blink(1))),lt||(tr.length>0&&(tra||blink(1))),lt||!!(o&&o.silenced),lt];
   L.forEach(([t,cl],i)=>{const yy=H_*(.17+i*.085);ledDot(c,W_*.7,yy,H_*.016,cl,!!on[i]);txt(c,t,W_*.73,yy,Math.round(H_*.032),'#e6e8ea','left',W_*.25)});
   txt(c,'CERBERUS PYROTRONICS   MXL-V',W_/2,H_*.93,Math.round(H_*.04),'#bfc2c5','center')},
   ()=>{const {al,o,adj,sup,tr}=inReach(p);return [p.lamp>0,al.join(),o&&o.causes.length,o&&o.acked,o&&o.silenced,adj.join(),sup.length,p.supAck,tr.join(),p.trAck,blink(1),fcsKey(NET.get(p.node).scope)].join('|')},1024);
  // the keyboard: the function keys (labelled caps) and the number pad
  const KEYS=[['ack','ALARM\nACK','#c8211a'],['supv','SUPV\nACK','#d08a12'],['trbl','TRBL\nACK','#d08a12'],['silence','SIGNAL\nSILENCE','#2f3236'],['reset','SYSTEM\nRESET','#2f3236'],['lamp','LAMP\nTEST','#2f3236']];
  const kb=new T.Group();kb.position.set(0,0,mz);g.add(kb);part(kb,new T.BoxGeometry(MW,MH*.36,.015),BLK,0,my-MH*.31,0);
  const kw=MW*.135,kh=MH*.085,keyAt=i=>[-MW*.42+(i%3)*(kw+.03),my-MH*.2-Math.floor(i/3)*(kh+.035)];
  const cap=(w_,h_,m,side)=>{const gg=new T.BoxGeometry(w_,h_,.03),ms=[side,side,side,side,m,side];return new T.Mesh(gg,ms)};
  const keys=KEYS.map(([k,t,col],i)=>{const [kx,ky]=keyAt(i),b=cap(kw,kh,word('fa:k'+k,t,col,'#f4f4f4',34,192,96),k=='ack'?M.faRed:k=='supv'||k=='trbl'?M.faAmber:M.faGray);b.position.set(kx,ky,mz+.02);g.add(b);
   return{k,b,kx,ky,dn:0,z0:mz+.02,lab:t.replace('\n',' ')}});
  for(let i=0;i<12;i++){const kx=MW*.1+(i%3)*(kw*.62+.025),ky=my-MH*.17-Math.floor(i/3)*(kh*.7+.022),t='123456789*0#'[i];
   const b=cap(kw*.62,kh*.7,word('fa:n'+t,t,'#d9dbdd','#1a1a1a',60,96,72),M.faKey);b.position.set(kx,ky,mz+.02);g.add(b);keys.push({k:'num',b,kx,ky,dn:0,z0:mz+.02,lab:'key '+t})}
  KIT.compact(kb);
  g.updateMatrixWorld(true);p.keys=keys;p.beepAt=wp(g,0,my,d);const dr=E.a;
  for(const q of keys)INTER.push({p:wp(g,q.kx,q.ky,q.z0+.03),r:q.k=='num'?.05:.07,n:nOf(g),label:()=>q.lab,ok:()=>dr.v>.9,
   use:()=>{q.dn=.25;st.act=st.t;AUD.click(wp(g,q.kx,q.ky,q.z0));if(q.k=='lamp'){p.lamp=5;p.lampAt=wp(g,0,my,d)}else if(q.k=='trbl')p.trAck=troubles(node).join();else if(q.k=='supv')p.supAck=inReach(p).sup.length;
    else if(q.k!='num')cmd(q.k,node);st.dirty=true}});
  p.face=F}
 // ---- the PSR (remote transponder): two windows -- the status module (LCD, its LEDs) over the floor modules (each floor it serves:
 //      alarm, alert, signals, strobes); a card cage, the power supply, terminal strips and the wiring inside
 function psr(f,g,Y,yc){const w=2.2,h=3.1,d=.6,n=NET.get('PSR-'+f);
  encl(g,{x:0,y0:-h/2,w,h,d,name:'PSR',tag:'PSR-'+f,plate:true,win:[[-.04,.78,1.62,.86],[-.04,-.33,1.62,1.05]],lockY:h/2+.25,inner:s=>{
   cage(s,-.04,-.33,.2,1.5,.95,10);part(s,new T.BoxGeometry(1.5,.75,.2),M.faGray,-.04,.78,.12);                         // floor modules' cage, the CPU / display chassis
   part(s,new T.BoxGeometry(.5,.3,.25),M.steel,.6,-1.25,.14);for(let i=0;i<6;i++)part(s,new T.BoxGeometry(.4,.02,.03),BLK,.6,-1.15-i*.035,.27);   // power supply, its vents
   strip(s,-.4,-1.3,.06,.9,14);bundle(s,-.9,-1.3,1.5,.1,6,.018)}});
  for(const sx of [-1,1])part(g,new T.BoxGeometry(.135,3.0,.135),M.conduit,sx*1.2,0,.07);                                      // the struts it hangs on
  const st_=()=>{const up=NET.up(n),fed=POWER.fed(n.power),lk=NET.linked(n),al=n.serves.filter(q=>st.floors.has(q)&&st.active.has(q));return{up,fed,lk,al,b:POWER.C[n.power]?POWER.C[n.power].batt:null}};
  face(g,1.5,.74,-.04,.78,d-.12,(c,W_,H_)=>{const q=st_();plateBg(c,W_,H_,1);
   const t=q.b?Math.max(0,Math.round(q.b.left)):0,hms=Math.floor(t/3600)+':'+String(Math.floor(t%3600/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
   lcd(c,W_*.05,H_*.2,W_*.48,H_*.5,[n.id+'  FL '+n.serves[0]+'-'+n.serves[n.serves.length-1],!q.up?'':q.al.length?'ALARM  FL '+q.al.join(' '):!q.lk?'COMM FAULT - DEGRADE':!q.fed?'AC FAIL  BATT '+hms:st.manual&&n.serves.some(f=>st.manual.has(f))?'MANUAL SIGNAL - FIRE CMD':'NORMAL'],q.up);
   [['AC POWER','g',q.fed],['BATTERY','a',q.up&&!q.fed],['ALARM','r',q.up&&q.al.length&&blink(1)],['TROUBLE','a',q.up&&(!q.fed||!q.lk)],['DEGRADE','a',q.up&&!q.lk],['NETWORK','g',q.up&&q.lk&&blink(.5)]]
    .forEach(([t,cl,on],i)=>{const xx=W_*(.58+(i%2)*.21),yy=H_*(.22+Math.floor(i/2)*.26);ledDot(c,xx,yy,H_*.035,cl,!!on);txt(c,t,xx+H_*.06,yy,Math.round(H_*.075),'#d8dadc','left',W_*.17)});
   txt(c,'CERBERUS PYROTRONICS  PSR',W_*.05,H_*.86,Math.round(H_*.07),'#9a9da0','left',W_*.5)},
   ()=>{const q=st_();return [q.up,q.fed,q.lk,q.al.join(),q.b&&!q.fed?Math.round(q.b.left):0,q.al.length&&blink(1),q.lk&&blink(.5),st.manual&&n.serves.filter(f=>st.manual.has(f)).join()].join()},512);
  face(g,1.5,.95,-.04,-.33,d-.12,(c,W_,H_)=>{const q=st_(),N_=n.serves.length+1;plateBg(c,W_,H_,N_);
   n.serves.forEach((fl,i)=>{const yy=(i+.5)*H_/N_,a=st.active.has(fl),o=st.floors.get(fl),snd=st.sounding.has(fl);txt(c,'FLOOR '+fl,W_*.06,yy,Math.round(H_/N_*.3));
    [['ALARM','r',q.up&&!!o&&blink(1)],['ALERT','a',q.up&&a&&!o],['SIGNALS','r',q.up&&snd],['STROBES','r',q.up&&a&&blink(1)]].forEach(([t,cl,on],j)=>{const xx=W_*(.33+j*.17);ledDot(c,xx,yy-H_/N_*.12,H_/N_*.09,cl,!!on);txt(c,t,xx,yy+H_/N_*.22,Math.round(H_/N_*.16),'#c9cbcd','center',W_*.16)})});
   const yy=(N_-.5)*H_/N_;txt(c,'AMP / STROBE SUPV',W_*.06,yy,Math.round(H_/N_*.24));ledDot(c,W_*.7,yy,H_/N_*.09,'g',q.up)},
   ()=>{const q=st_();return [q.up,...n.serves.map(fl=>[st.active.has(fl),!!st.floors.get(fl),st.sounding.has(fl)].join()),st.active.size&&blink(1)].join('|')},512)}
 // ---- the amplifier cabinet (the photo's tall cabinet: module rows, two slot windows to a row): the floors' amplifiers (power, the
 //      level meter while it sounds), the stand-by amplifier, the speaker / strobe circuit supervision; the amplifier chassis inside
 function amp(f,g,Y){const w=1.9,h=4.9,d=1.2,n=NET.get('PSR-'+f),rows=[...n.serves,0];
  part(g,new T.BoxGeometry(w,.12,d-.05),BLK,0,.06,d/2);                                                                     // the plinth
  const RY=[4.0,3.0,2.0,1.0],SW=.62,SH=.17;
  encl(g,{x:0,y0:.12,w,h:h-.12,d,name:'amplifier cabinet',tag:'AMP',win:RY.flatMap(y=>[[-.4,y-(h-.12)/2-.12,SW,SH],[.4,y-(h-.12)/2-.12,SW,SH]]),lockY:2.5,inner:s=>{
   RY.forEach(y=>{part(s,new T.BoxGeometry(1.6,.6,.7),M.faGray,0,y-.12,.4);for(let i=0;i<9;i++)part(s,new T.BoxGeometry(.04,.5,.12),BLK,-.7+i*.175,y-.12,.06)});   // amplifier chassis, heat sinks
   bundle(s,.82,.3,h-.2,.2,6,.022)}});
  // the module faces behind the slot windows
  RY.forEach((y,i)=>{const fl=rows[i];
   face(g,SW,SH,-.4,y,d-.12,(c,W_,H_)=>{const up=NET.up(n),on=up&&fl&&st.sounding.has(fl);c.fillStyle='#202225';c.fillRect(0,0,W_,H_);
    txt(c,fl?'AMP '+(i+1)+'  FL '+fl:'AMP 4  STANDBY',W_*.04,H_*.5,Math.round(H_*.32),'#d8dadc','left',W_*.42);ledDot(c,W_*.5,H_*.5,H_*.12,'g',up);
    for(let k=0;k<8;k++){const lv=on?(.5+.5*Math.sin(st.t*9+k*.7+i))*8:0;c.fillStyle=k<lv?(k>5?'#ff3b2b':'#2dff6a'):'#13301a';c.fillRect(W_*(.6+k*.045),H_*.3,W_*.035,H_*.4)}},
    ()=>{const up=NET.up(n),on=up&&fl&&st.sounding.has(fl);return on?Math.floor(st.t*12):'q'+up});
   face(g,SW,SH,.4,y,d-.12,(c,W_,H_)=>{const up=NET.up(n),a=up&&fl&&st.active.has(fl);c.fillStyle='#202225';c.fillRect(0,0,W_,H_);
    [['SPKR CKT','g',up&&!!fl],['STROBE CKT','r',a&&blink(1)],['TROUBLE','a',false]].forEach(([t,cl,on],j)=>{const xx=W_*(.08+j*.32);ledDot(c,xx,H_*.5,H_*.12,cl,!!on);txt(c,t,xx+H_*.2,H_*.5,Math.round(H_*.24),'#d8dadc','left',W_*.24)})},
    ()=>{const a=fl&&st.active.has(fl);return [NET.up(n),a,a&&blink(1)].join()})});
  part(g,new T.CylinderGeometry(.085,.085,FT(Y)-h,10),M.conduit,-.75,h+(FT(Y)-h)/2,.3)}
 // ---- the network terminal cabinet: the risers' terminations, its status window (the network channels' TX / RX)
 function ntc(f,g,Y,yc,id,tagT,w=2,h=2,d=.6,ox=0,oy=0){const n=NET.get(id||'PSR-'+f),sc=w/2;
  encl(g,{x:ox,y0:oy-h/2,w,h,d,name:'network terminal cabinet',tag:tagT||'NTC',win:[[.35*sc,h/2-.55,.9*sc,.45]],lockY:h/2-.55,inner:s=>{
   for(let i=0;i<4;i++)strip(s,ox-.2*sc,oy-h/2+.4+i*(h-.8)/3,.06,1.4*sc,16);bundle(s,ox-.7*sc,oy-h/2+.2,oy+h/2-.05,.12,9,.02)}});
  face(g,.86*sc,.42,ox+.35*sc,oy+h/2-.55,d-.1,(c,W_,H_)=>{const up=NET.up(n),lk=n.link&&up;plateBg(c,W_,H_,1);
   [['CH A  RX','g',lk&&Math.random()<.6],['CH A  TX','g',lk&&Math.random()<.5],['CH B  RX','g',lk&&Math.random()<.6],['CH B  TX','g',lk&&Math.random()<.5],['POWER','g',up],['FAULT','a',up&&!n.link]]
    .forEach(([t,cl,on],i)=>{const xx=W_*(.1+(i%2)*.48),yy=H_*(.22+Math.floor(i/2)*.28);ledDot(c,xx,yy,H_*.05,cl,!!on);txt(c,t,xx+H_*.1,yy,Math.round(H_*.11),'#d8dadc','left',W_*.34)})},
   ()=>{const up=NET.up(n);return n.link&&up?Math.floor(st.t*3):'s'+up+n.link});
  if(!id){part(g,new T.BoxGeometry(2.1,.135,.135),M.conduit,0,-1.12,.07);part(g,new T.BoxGeometry(2.1,.135,.135),M.conduit,0,1.12,.07);
   for(const s of [-.6,.6])part(g,new T.CylinderGeometry(.085,.085,FT(Y)-yc-1,10),M.conduit,s,1+(FT(Y)-yc-1)/2,.3)}}   // struts, its conduits up to the slab
 // ---- the battery cabinet over the battery box: two sealed lead-acid 12 V batteries in series (24 V) behind its door
 function bat(f,g){const d=.55;
  encl(g,{x:0,y0:.85,w:1.9,h:1.3,d,name:'battery cabinet',tag:'BATTERIES  24 VDC',lockY:.85,inner:s=>{
   for(const sx of [-.45,.45]){part(s,new T.BoxGeometry(.75,.62,.38),BLK,sx,.85+.04+.31,.24);part(s,new T.BoxGeometry(.76,.05,.39),M.faGray,sx,.85+.04+.645,.24);
    for(const [px,m] of [[-.25,M.wireRed],[.25,M.wireBlack]])part(s,new T.CylinderGeometry(.035,.035,.06,10),m,sx+px,.85+.04+.7,.24)}
   part(s,new T.CylinderGeometry(.022,.022,.6,8),M.wireBlack,0,.85+.79,.24,0,0,PI/2);bundle(s,-.8,1.6,2.1,.15,2,.025)}});
  part(g,xt(rrect(1.96,.62,.03),.82,.01),RED,0,.31,.41);part(g,new T.BoxGeometry(1.98,.04,.84),BLK,0,.64,.41);                  // the battery box, its lid
  for(const sx of [-.6,.6])part(g,new T.BoxGeometry(.3,.05,.06),M.steel,sx,.45,.84)}                                             // its handles
 // ---- the terminal strip cabinet: the floor's circuits (strobe circuits STR-A..F, speaker circuits) landed on its strips
 function tsc(f,g,nm){const w=2,h=2.5,d=.5;
  encl(g,{x:0,y0:-h/2,w,h,d,name:'terminal cabinet',label:[nm+'\nFIRE ALARM TERMINAL CABINET',.9,.22],lockY:h/2,inner:s=>{for(let i=0;i<4;i++)strip(s,0,-.8+i*.5,.06,1.6,20);bundle(s,-.85,-1.1,1.2,.1,9,.018);bundle(s,.85,-1.1,1.2,.1,6,.018)}});
}
 // ---- the ALD terminal cabinet (E-3): 12" x 12" x 6", the TRI-B6D and TB1 / TB2 inside, its two 1-1/2" GSCs in from the side
 function atc(f,g,Y,yc){encl(g,{x:0,y0:-.5,w:1,h:1,d:.5,name:'ALD terminal cabinet',lockY:.5,inner:s=>{card(s,-.15,.05,.08,.4,.5);strip(s,.25,.2,.06,.35,5);strip(s,.25,-.2,.06,.35,5)}});
  for(const zz of [.17,.33]){part(g,new T.CylinderGeometry(.08,.08,.45,10),M.conduit,.72,.25,zz,0,0,PI/2);part(g,new T.CylinderGeometry(.08,.08,FT(Y)-yc-.25,10),M.conduit,.95,.25+(FT(Y)-yc-.25)/2,zz)}}
 // ---- the tenant's fire alarm control panel (82, as drawn) and its interface module TD (E-2 detail J)
 function tfa(f,g){const w=1.33,h=1.67,d=.33;
  encl(g,{x:0,y0:-h/2,w,h,d,col:M.panelGray,name:'tenant fire alarm panel',win:[[0,.12,1.0,.7]],lockY:.33,inner:s=>part(s,new T.BoxGeometry(1.0,.7,.04),M.faGray,0,.12,d-.17)});
  face(g,.98,.68,0,.12,d-.1,(c,W_,H_)=>{const a=st.active.has(f),o=st.floors.get(f);c.fillStyle='#c4c7c9';c.fillRect(0,0,W_,H_);txt(c,'TENANT FIRE ALARM',W_/2,H_*.12,Math.round(H_*.1),'#1a1a1a','center');txt(c,'CONTROL PANEL',W_/2,H_*.26,Math.round(H_*.1),'#1a1a1a','center');
   [['AC POWER','g',true],['ALARM','r',!!o&&blink(1)],['BLDG ALARM','r',a],['TROUBLE','a',false]].forEach(([t,cl,on],i)=>{const xx=W_*(.18+(i%2)*.45),yy=H_*(.5+Math.floor(i/2)*.25);ledDot(c,xx,yy,H_*.04,cl,!!on);txt(c,t,xx+H_*.08,yy,Math.round(H_*.075),'#1a1a1a','left',W_*.3)})},
   ()=>{const o=!!st.floors.get(f);return [st.active.has(f),o,o&&blink(1)].join()})}
 function td(f,g){encl(g,{x:0,y0:-.25,w:.5,h:.5,d:.33,name:'TD module box',lockY:.25,inner:s=>card(s,0,0,.07,.3,.35)});
  part(g,new T.CylinderGeometry(.02,.02,.02,10),POW,.12,.12,.345,PI/2);lbox(g,.24,.08,.004,0,-.1,.332,word('fa:td','TD','#b3261f','#f3f0e8',50,128,48))}
 // the 75 MER's lineups (E-15 elevations A-A / B-B, n.t.s.): on concrete curbs against the wall, x along it
 const curb=(g,w,dp)=>part(g,new T.BoxGeometry(w,.33,dp),M.concrete,0,.165,dp/2),pipeUp=(g,Y,x,y,z,r)=>part(g,new T.CylinderGeometry(r,r,FT(Y)-y,10),M.conduit,x,y+(FT(Y)-y)/2,z);
 const zoneFace=(g,w,h,x,y,z,title,n,node)=>face(g,w,h,x,y,z,(c,W_,H_)=>{const up=NET.up(NET.get(node));plateBg(c,W_,H_,1);txt(c,title,W_*.05,H_*.18,Math.round(H_*.12),'#d8dadc','left',W_*.75);
  for(let i=0;i<n;i++){const xx=W_*(.08+(i%8)*.115),yy=H_*(.45+Math.floor(i/8)*.3);ledDot(c,xx,yy,H_*.035,'r',false);ledDot(c,xx+W_*.04,yy,H_*.035,'a',false);txt(c,String(i+1).padStart(2,'0'),xx,yy+H_*.1,Math.round(H_*.07),'#aeb1b4')}
  ledDot(c,W_*.9,H_*.18,H_*.04,'g',up)},()=>''+NET.up(NET.get(node)));
 function xl3(g,Y){curb(g,5.8,1.6);                                                                   // XL3 CAB.1 / CAB.2 (one enclosure, two doors), CAB.3 (its modules)
  encl(g,{x:-1.8,y0:.33,w:2,h:4.4,d:1.1,name:'XL3 cabinet 1',tag:'XL3 CAB.1',win:[[0,.6,1.4,1.4]],inner:s=>cage(s,-1.8,2.53+.6,.3,1.3,1.3,12)});
  encl(g,{x:.2,y0:.33,w:2,h:4.4,d:1.1,name:'XL3 cabinet 2',tag:'XL3 CAB.2',win:[[0,.6,1.4,1.4]],inner:s=>cage(s,.2,2.53+.6,.3,1.3,1.3,12)});
  zoneFace(g,1.38,1.38,-1.8,2.53+.6,1.0,'XL3  CPU / ZONES 1-16',16,'XL3-75');zoneFace(g,1.38,1.38,.2,2.53+.6,1.0,'XL3  ZONES 17-32',16,'XL3-75');
  encl(g,{x:2.0,y0:.33,w:1.6,h:4.4,d:1.1,name:'XL3 cabinet 3',tag:'XL3 CAB.3',win:[0,1,2,3,4,5].map(i=>[0,1.0+i*.55-2.53,1.0,.38])});
  for(let i=0;i<6;i++)zoneFace(g,.98,.36,2.0,1.0+i*.55,1.0,'MODULE '+(i+1),8,'XL3-75');
  part(g,new T.BoxGeometry(5.0,.5,.5),RED,-.6,5.2,.25);pipeUp(g,Y,.4,5.45,.25,.08);                       // the 6" x 6" wireway over them, its empty 1-1/2" stub
  part(g,new T.BoxGeometry(1.4,1.4,.5),RED,-1.4,6.9,.25);for(let i=0;i<5;i++)part(g,new T.CylinderGeometry(.05,.05,.75,8),M.conduit,-1.9+i*.25,5.82,.25);   // MAIN PB, its conduits down
  pipeUp(g,Y,-1.4,7.6,.25,.11);
  }                                                                                                   // (no bell or trouble horn: E-15 elevation A-A shows none)
 function xnet(g,Y,f,x,z,nx,nz){curb(g,6.6,1.7);                                                      // the interface cabinet; XNET CAB.1 (the MXL-VR, its MKB-2) over the NTC-X2; XNET CAB.2
  encl(g,{x:-2.3,y0:.33,w:1.8,h:4.6,d:1.1,name:'interface cabinet',tag:'INTERFACE CABINET',inner:s=>{for(let i=0;i<6;i++)strip(s,-2.3,1.0+i*.6,.06,1.4,16);bundle(s,-3.0,.5,4.8,.15,9,.02)}});
  pipeUp(g,Y,-2.7,4.93,.3,.1);pipeUp(g,Y,-2.4,4.93,.3,.1);
  ntc(f,g,Y,0,'VR-75','NTC-X2',1.4,1.5,.9,-.35,.33+.75);
  part(g,new T.CylinderGeometry(.08,.08,.5,10),M.conduit,-1.3,1.0,.5,0,0,PI/2);
  encl(g,{x:1.75,y0:1.3,w:2.0,h:3.8,d:.8,name:'XNET cabinet 2',tag:'XNET CAB.2',win:[[0,.8,1.4,1.0],[0,-.6,1.4,1.0]],inner:s=>{cage(s,1.75,3.2+.8,.25,1.3,.9,10);cage(s,1.75,3.2-.6,.25,1.3,.9,10)}});
  zoneFace(g,1.38,.98,1.75,3.2+.8,.7,'MNET  NETWORK',8,'VR-75');zoneFace(g,1.38,.98,1.75,3.2-.6,.7,'XNET  NODE 75',8,'VR-75');
  part(g,new T.CylinderGeometry(.08,.08,.9,10),M.conduit,2.0,.85,.4);
  for(const zz of [.2,.45])pipeUp(g,Y,2.85,3.6,zz,.1),part(g,new T.CylinderGeometry(.1,.1,.3,10),M.conduit,2.85,3.45,zz,0,0,PI/2);
  part(g,new T.BoxGeometry(2.0,.5,.5),RED,.7,5.85,.25);for(const xx of [.3,1.1])pipeUp(g,Y,xx,6.1,.25,.06);   // the 6" x 6" x 24" wireway, ALD loops 5-8 up
  part(g,new T.BoxGeometry(.2,.5,.2),M.conduit,.7,5.35,.25);
  const ry=Math.atan2(nx,nz),c=Math.cos(ry),sn=Math.sin(ry),lx=-.35;                                 // XNET CAB.1: the regional panel's display and keys
  ctlPanel(x+c*lx,Y+3.6,z-sn*lx,nx,nz,'VR-75','MXL-VR  REGIONAL  75','REGION 75  FL 73-84',2.0,3.0,.8)}
 function cabinet(f,[x,z,nx,nz,lab,yc]){const g=grp(x,FY(f)+5.2,z,[nx,nz]),Y=FY(f);
  if(lab=='ATC'){g.position.y=Y+yc;atc(f,g,Y,yc)}
  else if(lab.startsWith('TSC')){if(yc)g.position.y=Y+yc;tsc(f,g,lab=='TSC'?'TSC-F':lab)}
  else if(lab=='PSR'){g.position.y=Y+yc;psr(f,g,Y,yc)}
  else if(lab=='BAT'){g.position.y=Y;bat(f,g)}
  else if(lab=='NTC'){g.position.y=Y+yc;ntc(f,g,Y,yc)}
  else if(lab=='AMP'){g.position.y=Y;amp(f,g,Y)}
  else if(lab=='TFA'){g.position.y=FY(f)+5.0;tfa(f,g)}
  else if(lab=='XL3'){g.position.y=Y;xl3(g,Y)}else if(lab=='XNET'){g.position.y=Y;xnet(g,Y,f,x,z,nx,nz)}
  else{g.position.y=FY(f)+5.0;td(f,g)}
  // what is left directly in g (conduits, struts, curbs, plinths) merges; the doors, faces and interiors are handled above
  const fixed=new T.Group();g.add(fixed);for(const k of [...g.children])if(k.isMesh&&!faces.some(F=>F.mesh===k)){fixed.add(k)}bake(fixed)}
 // ---- the riser and floor control valve assembly, as SP-19 / SP-21's "Detail of floor control valve assembly" and NCSTAR 1-4B
 //      figs. 5-8 / 5-9 (the PA's photos), in the janitor closet: the riser out of the pipe shaft through its floor plate and riser
 //      clamp; at 4'-6" the 2-1/2" branch along the wall -- the floor control valve 10" out (its handwheel on the bonnet, the tamper
 //      switch on it with its armoured cable), the 2-1/2" union at 1'-10", the waterflow alarm on its saddle -- to the tee 3'-5" out;
 //      up from it the 2-1/2" sprinkler main to the hung ceiling (grooved coupling, escutcheon), the 1/2" gauge cock and pressure
 //      gauge on a stub beside it, a support anchored to the wall; down from it the union, the 1-1/4" auxiliary drain valve
 //      (non-rising stem, lockshield), the test loop -- the 1" inspector's test valve (lockshield) and the 1" union with the
 //      brass orifice, the 3/4" relief valve on its corner -- and the 1-1/4" drain line across to the mop receptor.  Pipe painted red
 function riser(f,R){const Y=FY(f),x0=R.x,z0=R.z,P=M.pipeRed,V=M.valve,dir=R.dir||1,V3=(x,y,z)=>new T.Vector3(x0+dir*x,Y+y,z0+z),g=new T.Group();scn.add(g);
  const add=k=>{g.add(k);return k},msh=(geo,m,p)=>{const k=new T.Mesh(geo,m);k.position.copy(p);return add(k)};
  const pipe=(r,a,b,m)=>{const d=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z),L=d.length(),k=new T.Mesh(new T.CylinderGeometry(r,r,L,24),m||P);k.position.copy(a).add(b).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return add(k)};
  const ring=(x,y,z,r,l,ax,m,seg)=>{const k=add(new T.Mesh(new T.CylinderGeometry(r,r,l,seg||24),m||P));k.position.copy(V3(x,y,z));if(ax=='x')k.rotation.z=PI/2;if(ax=='z')k.rotation.x=PI/2;return k};
  const elbow=(x,y,z,r,R_,a0,plane)=>{const k=add(new T.Mesh(new T.TorusGeometry(R_,r,12,16,PI/2),P));k.position.copy(V3(x,y,z));k.rotation.z=a0;if(plane=='xz')k.rotation.x=PI/2;if(dir<0)k.scale.x=-1;return k};
  const coupling=(x,y,z,r,ax)=>{ring(x,y,z,r*1.32,.13,ax,P);for(const s of [-1,1]){const b=ring(x,y,z+s*r*1.42,.025,.18,ax=='y'?'x':'y',M.steel,8)}};   // grooved coupling: housing + its two bolts
  const tee=(x,y,z,r,ax)=>{ring(x,y,z,r*1.25,r*3.4,ax);};
  const valveBody=(x,y,z,r,ax)=>{const k=add(new T.Mesh(new T.SphereGeometry(r*1.7,20,14),V));k.position.copy(V3(x,y,z));k.scale.set(ax=='x'?1.25:1,ax=='y'?1.25:1,ax=='z'?1.25:1);for(const s of [-1,1])ring(x+(ax=='x'?s*r*1.9:0),y+(ax=='y'?s*r*1.9:0),z,r*1.35,r*.6,ax,V)};   // body, its threaded ends
  const lockshield=(x,y,z,r)=>{ring(x,y,z+r*1.6,r*.7,r*1.4,'z',V,16);ring(x,y,z+r*2.6,r*.95,r*.8,'z',M.brass,6)};             // non-rising stem: bonnet, the lockshield cap (hex)
  const yb=4.5,xu=3.42,yc=CEIL+.45,r3=.146,r25=.12,r125=.07,r1=.055;
  // the riser: floor plate (two halves, screws), riser clamp with its ears, the pipe slab to slab
  pipe(r3,V3(0,-.33,0),V3(0,FT(Y),0));ring(0,.012,0,.34,.024,'y',M.mirrorSS,32);for(const a of [0,PI/2,PI,1.5*PI])ring(.26*Math.cos(a),.03,.26*Math.sin(a),.025,.02,'y',M.steel,8);
  ring(0,.42,0,r3*1.35,.16,'y',M.steel);for(const s of [-1,1])add(new T.Mesh(new T.BoxGeometry(.32,.05,.12),M.steel)).position.copy(V3(s*.32,.42,0));
  // the branch: tee on the riser, the floor control valve with handwheel and tamper switch, union, waterflow alarm, the tee at the main
  tee(0,yb,0,r3,'y');pipe(r25,V3(0,yb,0),V3(xu,yb,0));
  const xv=.83;valveBody(xv,yb,0,r25,'x');ring(xv,yb+.32,0,.1,.38,'y',V);ring(xv,yb+.52,0,.14,.06,'y',V);ring(xv,yb+.7,0,.03,.36,'y',M.steel,12);   // bonnet, packing nut, stem
  const hw=new T.Group();hw.position.copy(V3(xv,yb+.84,0));g.add(hw);
  {const rim=new T.Mesh(new T.TorusGeometry(.24,.032,12,40),V);rim.rotation.x=PI/2;hw.add(rim);const hub=new T.Mesh(new T.CylinderGeometry(.06,.06,.08,16),V);hw.add(hub);
   for(let i=0;i<5;i++){const a=i*2*PI/5,sp=new T.Mesh(new T.CylinderGeometry(.018,.022,.22,8),V);sp.rotation.z=PI/2;sp.rotation.y=a;sp.position.set(Math.cos(a)*.12,0,-Math.sin(a)*.12);hw.add(sp)}}
  const ts=msh(new T.BoxGeometry(.26,.3,.16),M.faRed,V3(xv,yb+.36,.22));msh(new T.CylinderGeometry(.04,.04,.06,12),M.steel,V3(xv,yb+.54,.22));   // tamper switch on the bonnet, its fitting
  {const pts=[V3(xv,yb+.57,.22),V3(xv+.05,yb+.9,.25),V3(xv+.35,yb+1.1,.2),V3(xv+.4,yc-.6,.05),V3(xv+.4,yc-.2,0)];const cr=t=>{const n=pts.length-1,u=Math.min(n-1e-6,t*n),i=Math.floor(u),f=u-i,p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(n,i+2)],c=(a,b,c_,d)=>.5*(2*b+(-a+c_)*f+(2*a-5*b+4*c_-d)*f*f+(-a+3*b-3*c_+d)*f*f*f);
    return new T.Vector3(c(p0.x,p1.x,p2.x,p3.x),c(p0.y,p1.y,p2.y,p3.y),c(p0.z,p1.z,p2.z,p3.z))};
   for(let i=0;i<24;i++)pipe(.022,cr(i/24),cr((i+1)/24),M.steel)}                                         // its armoured cable up to the ceiling
  const xn=1.83;ring(xn,yb,0,r25*1.45,.14,'x',M.mirrorSS,6);ring(xn-.09,yb,0,r25*1.25,.05,'x',V);ring(xn+.09,yb,0,r25*1.25,.05,'x',V);   // the 2-1/2" union (hex nut, its ends)
  const xw=2.65;msh(new T.BoxGeometry(.5,.32,.3),M.faGray,V3(xw,yb+.3,0));msh(new T.BoxGeometry(.52,.04,.32),M.faGray,V3(xw,yb+.47,0));ring(xw,yb,0,r25*1.3,.32,'x',M.faGray);
  for(const s of [-1,1])ring(xw+s*.12,yb,0,r25*1.38,.03,'x',M.steel);msh(new T.CylinderGeometry(.04,.04,.12,12),M.steel,V3(xw-.15,yb+.52,0));   // waterflow alarm: housing, cover, saddle + U-bolts, conduit hub
  pipe(.03,V3(xw-.15,yb+.58,0),V3(xw-.15,yc-.5,0),M.conduit);
  tee(xu,yb,0,r25,'y');
  // the main up to the ceiling: grooved coupling, support to the wall, the gauge stub, escutcheon
  pipe(r25,V3(xu,yb,0),V3(xu,yc,0));coupling(xu,yc-.7,0,r25,'y');ring(xu,CEIL-.01,0,.22,.02,'y',M.mirrorSS,32);
  ring(xu,5.25,0,r25*1.35,.14,'y',M.steel);msh(new T.BoxGeometry(.08,.14,.3),M.steel,V3(xu,5.25,-.2));msh(new T.BoxGeometry(.3,.3,.03),M.steel,V3(xu,5.25,-.35));   // support: clamp, arm, wall plate
  pipe(.035,V3(xu,5.7,0),V3(xu-.42,5.7,0));pipe(.035,V3(xu-.42,5.7,0),V3(xu-.42,6.15,0));ring(xu-.42,5.86,0,.06,.13,'y',V);ring(xu-.42,5.86,.08,.015,.1,'z',M.steel,8);   // 1/2" gauge cock
  const gg=add(new T.Group());gg.position.copy(V3(xu-.42,6.35,.0));
  {const body=new T.Mesh(new T.CylinderGeometry(.17,.17,.09,32),M.handleBlack);body.rotation.x=PI/2;gg.add(body);const face=new T.Mesh(new T.CircleGeometry(.15,32),M.gaugeFace||M.faWhite);face.position.z=.047;gg.add(face);
   const bez=new T.Mesh(new T.TorusGeometry(.155,.016,8,32),M.mirrorSS);bez.position.z=.047;gg.add(bez);const nd=new T.Mesh(new T.BoxGeometry(.012,.12,.005),M.faRed);nd.position.set(.03,.03,.052);nd.rotation.z=-.7;gg.add(nd)}
  ring(xu-.42,6.2,0,.04,.08,'y',M.brass);                                                                                    // gauge stem
  // down from the tee: union, auxiliary drain valve, the test loop, the drain line to the receptor
  const yl=3.85,yt=3.45,yd=2.85,xL=xu-1.25;
  pipe(r125,V3(xu,yb,0),V3(xu,yd,0));ring(xu,4.1,0,r125*1.5,.1,'y',M.mirrorSS,6);
  valveBody(xu,3.15,0,r125,'y');lockshield(xu,3.15,0,r125);                                                                  // 1-1/4" auxiliary drain valve
  tee(xu,yl,0,r125,'y');pipe(r1,V3(xu,yl,0),V3(xL,yl,0));pipe(r1,V3(xL,yl,0),V3(xL,yd,0));pipe(r1,V3(xL,yd,0),V3(xu,yd,0));   // the loop
  for(const [x,y] of [[xL,yl],[xL,yd]])add(new T.Mesh(new T.SphereGeometry(r1*1.3,14,10),P)).position.copy(V3(x,y,0));       // its elbows
  tee(xL,yt,0,r1,'y');pipe(r1,V3(xL,yt,0),V3(xu,yt,0));tee(xu,yt,0,r125,'y');
  const xi=xu-.5;valveBody(xi,yt,0,r1,'x');                                                                                  // 1" inspector's test valve
  ring(xi-.38,yt,0,r1*1.5,.09,'x',M.brass,6);                                                                                // 1" union with the brass orifice
  ring(xL,yl+.12,0,r1*1.1,.24,'y',M.brass);ring(xL,yl+.28,0,r1*1.4,.08,'y',M.brass,6);                                       // 3/4" relief valve
  tee(xu,yd,0,r125,'y');pipe(r125,V3(xu,yd,0),V3(xu+1.25,yd,0));add(new T.Mesh(new T.SphereGeometry(r125*1.3,14,10),P)).position.copy(V3(xu+1.25,yd,0));
  pipe(r125,V3(xu+1.25,yd,0),V3(xu+1.25,1.05,0));
  msh(new T.BoxGeometry(.06,.18,.32),M.steel,V3(xu+.7,yd,-.16));ring(xu+.7,yd,0,r125*1.4,.08,'x',M.steel);                  // drain line support
  for(const x of [1.4,2.2])msh(new T.BoxGeometry(.06,.16,.32),M.steel,V3(x,yb,-.16));                                         // branch supports to the wall
  // the inspector's test valve's handle (lockshield key turned): turned while it runs
  const lev=new T.Group();lev.position.copy(V3(xi,yt,.14));g.add(lev);
  lev.add(new T.Mesh(new T.CylinderGeometry(.05,.05,.06,6),M.brass));lev.children[0].rotation.x=PI/2;{const k=new T.Mesh(new T.BoxGeometry(.04,.04,.28),M.handleBlack);k.position.z=.14;k.rotation.x=0;const kk=new T.Mesh(new T.BoxGeometry(.24,.04,.04),M.handleBlack);kk.position.z=.27;lev.add(k);lev.add(kk)}
  scn.add(hw);scn.add(lev);KIT.take(g);                                                                     // (the handwheel and the test handle move: the rest merged)
  // the mop receptor under the drain: terrazzo curb round a sunken basin, the drain grate
  const mx=xu+1.25,mz=.75,X0=x0+dir*mx;for(const [a,b,c,e] of [[-1,-1,1,-.8],[-1,.8,1,1],[-1,-.8,-.8,.8],[.8,-.8,1,.8]])W.box(X0+a,z0+mz+b,X0+c,z0+mz+e,Y,Y+.5,M.terrazzo);
  W.box(X0-.8,z0+mz-.8,X0+.8,z0+mz+.8,Y,Y+.12,M.terrazzo,{phys:false});ring(mx,.125,mz,.14,.01,'y',M.mirrorSS);
  const wt=new T.Mesh(new T.CylinderGeometry(.035,.05,.93,10),M.water);wt.position.copy(V3(mx,.6,0));wt.visible=false;scn.add(wt);
  const v={f,open:true,hwA:0,test:false,flow:0,lev,hw,wt,stop:null,at:V3(mx,.6,mz)};valves.push(v);
  INTER.push({p:V3(xv,yb+.84,0),r:.3,label:()=>v.open?'close the floor control valve':'open the floor control valve',ok:()=>true,
   use:()=>{v.open=!v.open;AUD.click(V3(xv,yb+.84,0));const s='FL '+f+' VALVE TAMPER';if(!v.open)st.sup.push({f,text:s});else st.sup=st.sup.filter(q=>q.text!=s);st.dirty=true}});
  INTER.push({p:V3(xi,yt,.3),r:.2,label:()=>v.test?"close the inspector's test valve":"open the inspector's test valve",ok:()=>true,
   use:()=>{v.test=!v.test;AUD.click(V3(xi,yt,.2));v.flow=0;v.tripped=false}})}
 // ---- the alarm
 // the outputs: each alarm floor's sequence, run by the regional panel over its PSR (the floor and the ones above and below), or by
 // the PSR alone in degrade mode (its own floors, tone); every floor driven through the PSR serving it
 function refresh(){st.active.clear();st.sounding.clear();st.mode={};
  const out=(g,o,mode)=>{const p=NET.psrOf(g);if(!BUILT.includes(g)||!NET.up(p))return;st.active.add(g);if(!o.silenced)st.sounding.add(g);if(st.mode[g]!='voice')st.mode[g]=mode};
  for(const [f,o] of st.floors){const p=NET.psrOf(f);
   if(NET.linked(p)){const v=NET.headEnd(p)?'voice':'tone';for(const g of [f-1,f,f+1])if(NET.linked(NET.psrOf(g)))out(g,o,v)}
   else for(const g of p.serves)out(g,o,'tone')}
  // (round 070) the fire command station's manual signals: EVAC SIGNAL on the floors its speaker switches select (ALL CALL: every floor) -- through each
  // floor's PSR, the voice from the head end; a page holds the signal off those floors while the microphone is keyed
  {const sel=fcs.all?BUILT:[...fcs.spk].filter(g=>BUILT.includes(g));st.manual=new Set();if(fcs.evac||fcs.alert)for(const g of sel){const p=NET.psrOf(g);if(!p||!NET.up(p)||!NET.linked(p)||!NET.headEnd(p))continue;st.active.add(g);st.sounding.add(g);st.manual.add(g);if(fcs.evac||st.mode[g]!='voice')st.mode[g]=fcs.evac?'voice':'tone'}
   if(st.t<fcs.page)for(const g of sel)st.sounding.delete(g)}
  const spk=[];for(const f of st.sounding)spk.push(...(st.speakers[f]||[]));if(st.stairZone)spk.push(...st.speakers.stair);if(spk.length)AUD.alarmOn(spk);else AUD.alarmOff();st.dirty=true}
 // an alarm from floor f's devices: heard if its PSR is up (else lost -- the floor's devices unmonitored); a new alarm resounds
 function trip(f,what){st.act=st.t;st.log.push({t:typeof clk=='number'?clk:0,x:'ALARM  FL '+f+'  '+what});const p=NET.psrOf(f);if(!NET.up(p)){st.lost.push({f,what});return false}
  let o=st.floors.get(f);if(!o)st.floors.set(f,o={causes:[]});o.causes.push(what);o.silenced=false;o.acked=false;refresh();emit('alarm',f,what);return true}
 // (round 076) the day's automatic alarm taken back (the clock dragged back before it; Reset): every cause 'what' off every floor
 function untrip(what){for(const [f,o] of [...st.floors]){o.causes=o.causes.filter(c=>c!=what);if(!o.causes.length){st.floors.delete(f);emit('reset',f)}}st.lost=st.lost.filter(q=>q.what!=what);st.log=st.log.filter(q=>!q.x.endsWith(what));refresh()}
 // (round 076b) what the day adds to the fire command station beyond the model's own devices: alarms on the floors that are not built (1 WTC 1 - 84, the
 // user: "the FCC panels showed floors 1-84 had lights on"; 2 WTC below its impact zone) and calls from warden / fireman telephones on those floors -- the
 // user: "floors where warden phones or FD phones are picked up should have those respective buttons flashing. (can be a few randomized except for floors
 // that are built. those should have to be picked up for it to flash in the FCC)"; "two wtc should have the same FCC effects and alarms showing as 1 just for
 // its respective info".  EXT[k].f: floor -> {causes, acked, silenced}; EXT[k].calls: [{kind:'ward'|'fman', f}] calling now (34_day.js sets them)
 const EXT={T1:{f:new Map(),calls:[],ck:''},T2:{f:new Map(),calls:[],ck:''}};
 const touch=()=>{st.act=st.t;st.dirty=true;fcs.dirty=true};
 function extTrip(k,floors,what){const E=EXT[k];for(const f of floors){let o=E.f.get(f);if(!o)E.f.set(f,o={causes:[]});if(!o.causes.includes(what))o.causes.push(what);o.acked=o.silenced=false}
  st.log.push({t:typeof clk=='number'?clk:0,x:(k=='T2'?'WTC 2  ':'')+'ALARM  FL '+floors[0]+' - '+floors[floors.length-1]+'  '+what});touch()}
 function extUntrip(k,what){const E=EXT[k];for(const [f,o] of [...E.f]){o.causes=o.causes.filter(c=>c!=what);if(!o.causes.length)E.f.delete(f)}st.log=st.log.filter(q=>!q.x.endsWith(what));touch()}
 function extCalls(k,list){const E=EXT[k],key=list.map(c=>c.kind+c.f).join();if(key==E.ck)return;E.ck=key;E.calls=list;touch()}
 function extCmd(k,c){const E=EXT[k];if(c=='reset')E.f.clear();else for(const o of E.f.values()){o.acked=true;if(c=='silence')o.silenced=true}touch()}
 const extKey=()=>['T1','T2'].map(k=>[...EXT[k].f].map(([f,o])=>f+(o.acked?'a':'')+(o.silenced?'s':'')).join()+'/'+EXT[k].ck).join('|');
 // (round 076, the user: "the FA system monitors all blink a little too") the supply's flicker: every module face dark while dk
 // (round 076b) the flicker of the tower hit: 1 WTC's -- every face but 2 WTC's back-up cabinet; 2 WTC's -- only its cabinet's (the user: "only tower 2s backup
 // panels in tower 1 flicker in the south tower impact. building 1s lights and own systems weren't affected")
 const DKS={T1:false,T2:false};const scrBlink=(dk,k)=>{k=k||'T1';if(dk===DKS[k])return;DKS[k]=dk;for(const F of faces)if((F.gk=='T2')==(k=='T2'))F.mesh.material.color.setScalar(dk?.04:1)};
 // a panel's keys act on the alarms in its reach
 const reachOf=id=>[...st.floors.keys()].filter(f=>NET.get(id).scope.has(f));
 function ack(id){for(const f of reachOf(id))st.floors.get(f).acked=true;st.dirty=true}
 function silence(id){for(const f of reachOf(id)){const o=st.floors.get(f);o.silenced=o.acked=true}refresh()}
 function reset(id){const fs=reachOf(id);for(const f of fs)st.floors.delete(f);refresh();
  for(const f of fs){emit('reset',f);
   for(const s of stations)if(s.f==f&&s.pulled)trip(f,'PULL STATION '+s.label);                 // still pulled: straight back into alarm
   for(const v of valves)if(v.f==f&&v.test&&v.open&&v.tripped)trip(f,'WATERFLOW')}}
 const cmd=(k,id)=>{st.log.push({t:typeof clk=='number'?clk:0,x:({ack:'ALARM ACK',silence:'SIGNAL SILENCE',reset:'SYSTEM RESET'})[k]+'  AT '+id});if(id=='MXL-V'&&EXT.T1.f.size)extCmd('T1',k);return ({ack,silence,reset})[k](id)};   /* (round 076b: the head end's commands reach 1 WTC's floors the day added) */
 // ---- build
 const D=DATA_FIRE;
 for(const f of BUILT){const d=D[f];if(!d)continue;
  for(const s of d.strobes)strobe(f,s);for(const s of d.speakers)speaker(f,s);for(const s of d.detectors)detector(f,s);for(const s of d.sprinklers)sprinkler(f,s);
  for(const s of d.pulls)pullStation(f,s);for(const [x,z,nx,nz] of d.warden)phoneBox(f,x,FY(f)+4.6,z,[nx,nz],.8,1.05,.26,'FIRE WARDEN\nSTATION','fire warden station');
  for(const p of d.panels)cabinet(f,p);
  if(d.riser)riser(f,d.riser)}
 if(typeof BSTAIRS!='undefined')for(const [f,p] of BSTAIRS.pulls)if(BUILT.includes(f)||f<3)pullStation(f,p);   /* (round 072b) the base's stairs' and exit doors' stations (PSR-2, ASSUMED) */
 // the fire department phone in stair B, on the wall beyond the standpipe's hose rack and extinguisher cabinet
 for(const p of PIPES.filter(q=>q.id=='B'))for(const Y of p.ys){const f=storeyAt(Y+.5);if(!BUILT.includes(f))continue;
  const Z=new T.Vector3(p.out[0],0,p.out[1]),X=new T.Vector3().crossVectors(new T.Vector3(0,1,0),Z),sx=X.x*p.side[0]+X.z*p.side[1]>0?1:-1;
  phoneBox(f,p.x+X.x*sx*3.8-Z.x*.45,Y+5.0,p.z+X.z*sx*3.8-Z.z*.45,[p.out[0],p.out[1]],.58,.78,.24,'FIRE DEPT\nTELEPHONE','fire department phone',true)}
 // stair horns (NIST NCSTAR 1-4C fig. 3-11 + the stair photo): a re-entrant paging horn, black, its rounded-square bell on a
 // round driver can, on a wall plate high on the floor landing's end wall; EMT up the wall to a box under the slab.  One in each
 // stairway every 4-5 floors: here on 82 in A, B and C
 const HORN=(()=>{const g=lathe([[0,.035],[.17,.035],[.19,.055],[.19,.2],[.165,.23],[.15,.255],[.21,.32],[.285,.41],[.31,.455],[.31,.475],[.29,.475],[.265,.445],[.14,.3],[.06,.285],[0,.285]],32),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r<1e-6)continue;const a=Math.atan2(z,x),k=Math.min(1,Math.max(0,(p.getY(i)-.24)/.08)),   // the bell: round -> rounded square
   q=1+k*.92*(1/Math.pow(Math.abs(Math.cos(a))**4+Math.abs(Math.sin(a))**4,.25)-1);p.setX(i,x*q);p.setZ(i,z*q)}
  g.computeVertexNormals();return g})();
 st.speakers.stair=[];
 function horn(x,y,z,n,ceil){const g=grp(x,y,z,n),B=M.handleBlack,L=ceil-.35-(y+.17);
  part(g,new T.BoxGeometry(.3,.3,.03),B,0,0,.015);part(g,HORN,B,0,0,0,PI/2);                                            // wall plate, horn (axis out of the wall)
  part(g,new T.CylinderGeometry(.05,.06,.07,16),B,0,0,.32,PI/2);part(g,new T.SphereGeometry(.022,10,8),M.steel,0,0,.36);  // phase plug
  part(g,new T.CylinderGeometry(.04,.04,L,10),M.steel,0,.17+L/2,.07);part(g,new T.CylinderGeometry(.055,.055,.06,10),M.steel,0,.2,.07);   // EMT + connector
  part(g,new T.BoxGeometry(.36,.36,.18),M.steel,0,ceil-.18-y,.09);KIT.take(g);                                         // 4" box under the slab
  st.speakers.stair.push({x:x+n[0]*.45,y,z:z+n[1]*.45,w:15})}
 for(const s of STAIRS.filter(q=>'ABC'.includes(q.id))){const G=stairGeo(s),Y=FY(82),p=G.P(G.vm,G.uWall);horn(p[0],Y+10.25,p[1],G.z?[0,G.dir]:[G.dir,0],Y+SH(82)-.33)}
 // =============================================================================================================
 // ---- THE FIRE COMMAND STATION'S FIRE ALARM PANELS (the main lobby's north-west corner: WTC-861.089 P1 / E2 for where and how big; the 2001 photograph
 //      with its labels for what each cabinet holds; the user, round 070: "the rear panel isn't separated out into primary for 1wtc, and backup for 2wtc,
 //      mall, and subgrade").  Ten black Cerberus Pyrotronics cabinets behind the operators, in four groups, west to east:
 //        WTC 1 (PRIMARY -- this building's own head end, the MXL-V node; everything here acts on the model's system):
 //          1  the annunciator display with its LEDs and keys (ALARM ACK / SUPV ACK / TRBL ACK / SIGNAL SILENCE / SYSTEM RESET / LAMP TEST), the paging
 //             microphone, the red telephone; under them the voice evacuation common control switches (ALL CALL, EVAC SIGNAL, STAIRWAYS)
 //          2  the speaker floor switches -- two rows of seven modules of eight, a switch for each floor (1 .. 110) -- and the group speaker switches
 //          3  the floor warden telephone switches (two rows) and the fireman telephone switches (two rows), a switch for each floor
 //        CONCOURSE (2), SUB-GRADE (2), WTC 2 (3): the BACK-UP panels for the mall, the sub-grades and the other tower -- each group its own display and
 //          red telephone, then its switches.  Those buildings are not in the model: their panels stand at SYSTEM NORMAL and their switches are not wired
 //      What the primary's switches do: a speaker floor switch selects that floor; EVAC SIGNAL sounds the evacuation signal (speakers and strobes) on the
 //      selected floors, ALL CALL on every floor; STAIRWAYS is the stairways' speaker zone; the microphone, keyed, holds the signal off the selected floors
 //      for the page (8 s).  A floor's warden telephone or stair telephone off its hook rings in here (its switch blinks, the panel sounds): lift the red
 //      telephone and close that floor's switch to take the call.  Only the floors the model has built have devices to answer.
 //      (round 070a, the user: "make sure the rear cabinets are openable (you should have to in order to get to everything), the buttons are ALL labeled,
 //      everything is in 3D ... (yes for 1, 2wtc, conc, sub)"): every cabinet has its smoked-glass door -- shut, nothing behind it can be reached; every switch
 //      is a push button with its LED and its printed label; the keys, the number pad (floor + # selects a floor's speakers), the microphone and the red
 //      telephone are solid.  The back-up groups work the same on their own panels (their buildings are not in the model: nothing sounds anywhere).
 //      NIST NCSTAR 1-1H p. 52: six independent sub-systems, each linked to a Network Command Center in the fire command station of WTC 1, 2, 4 and 5 "with
 //      backup centers throughout".  NCSTAR 1-1D sec. 29 (LL 5 C26-1704.8(b)): the station shall display the floor in alarm, control the sounding devices
 //      on any floor or throughout, manually transmit a signal to the fire department (the FIRE DEPT SIGNAL switch), and silence the alarm signals while
 //      the loud speakers are in use, restoring them when that ends (the keyed microphone)
 //      ASSUMED: the common control, zone and group switches' names and order; that the floors run 1 .. 110 along the rows; the back-ups' zone names
 // what the fire command station is doing, as every other panel in reach of it shows it (the user, round 070a: "the 75th floor VR panel doesn't reflect
 // anything. the entire system should be functional and aware of each other"): S -- the floors a panel reaches
 const fcsNote=S=>{const man=[...(st.manual||[])].filter(q=>S.has(q)).sort((a,b)=>a-b),ph=phones.filter(q=>q.ph.off&&S.has(q.f));
  return man.length?[st.t<fcs.page?'PAGE FROM FIRE COMMAND':'MANUAL '+(fcs.evac?'EVAC':'ALERT')+' - FIRE COMMAND','FL '+man.join(' ')]:st.stairZone?['STAIRWAY SPEAKERS ON','FROM FIRE COMMAND']:
   ph.length?[(ph[0].kind=='ward'?'WARDEN':'FIREMAN')+' PHONE  FL '+ph[0].f,ph[0].ph.conn?'CONNECTED - FIRE COMMAND':'CALLING FIRE COMMAND']:null},fcsKey=S=>{const n=fcsNote(S);return n?n.join():''};
 function buildFCS(){if(typeof FCCG=='undefined')return;const Y=FCCG.Y,zF=FCCG.zF,FW=1.9,FH=3.2,YC=4.11,PXF=768,g=grp(0,Y,zF),gs=grp(0,Y,zF),N=new T.Vector3(0,0,1);
  const p={node:'MXL-V',idle:'WTC 1  FIRE COMMAND',keys:[],beep:0,beepAt:null,lamp:0,trAck:'',supAck:0};panels.push(p);fcs.p=p;
  const GN={T1:'WTC 1',CC:'CONCOURSE',SG:'SUB-GRADE',T2:'WTC 2'},S={T1:fcs};for(const k of ['CC','SG','T2'])S[k]={spk:new Set(),grp:[],ward:new Set(),fman:new Set(),all:false,evac:false,alert:false,stair:false,hand:false,page:0};
  for(const k in S){S[k].cc=[];S[k].sz=[];S[k].lamp=0;S[k].k=k}fcs.S=S;
  // every switch's name (ASSUMED but for the rows the photograph labels)
  const CCN=['ALL CALL','EVAC SIGNAL','ALERT SIGNAL','ALL CLEAR MSG','STAIRWAYS','ELEV CABS','PHONE PAGE','FIRE DEPT SIGNAL'],
   SZ=['STAIR A','STAIR B','STAIR C','ELEV LOBBIES','SKY LOBBY 44','SKY LOBBY 78','MAIN LOBBY','PLAZA MEZZ','Z1 BANK A','Z1 BANK B','Z1 BANK C','Z1 BANK D','Z2 BANK A','Z2 BANK B','Z2 BANK C','Z2 BANK D','Z3 BANK A','Z3 BANK B','Z3 BANK C','Z3 BANK D','SHUTTLES LO','SHUTTLES HI','FREIGHT'],
   GRP=[['ALL FLRS',1,110],['ZONE I',1,43],['ZONE II',44,77],['ZONE III',78,110],['LOBBY 1-2',1,2],['MER 7-8',7,8],['FL 9-16',9,16],['FL 17-24',17,24],['FL 25-31',25,31],['FL 32-40',32,40],['MER 41-42',41,42],['FL 43-44',43,44],['FL 45-54',45,54],['FL 55-58',55,58],['FL 59-66',59,66],['FL 67-74',67,74],['MER 75-76',75,76],['FL 77-78',77,78],['FL 79-86',79,86],['FL 87-93',87,93],['FL 94-100',94,100],['FL 101-107',101,107],['MER 108-110',108,110]];
  const lab=(gk,kind,q)=>kind=='cc'?CCN[q]:kind=='stat'?(q<16?'AMP '+(q+1):q<24?'SPKR RISER '+(q-15):'TEL RISER '+(q-23)):kind=='grp'?(GRP[q]?GRP[q][0]:'SPARE'):
   gk=='CC'?'CONC Z'+(q+1):gk=='SG'?(kind=='sz'?'SUB Z'+(q+1):'B'+(Math.floor(q/10)+1)+'-'+(q%10+1)):kind=='sz'?(SZ[q]||'SPARE'):q<110?'FL '+(q+1):'SPARE';
  const KN={cc:'common control',sz:'speaker zone',spk:'speaker',grp:'group speaker',ward:'floor warden telephone',fman:'fireman telephone'};
  const get=(s,kind,q)=>kind=='cc'?!!s.cc[q]:kind=='sz'?!!s.sz[q]:kind=='spk'?s.all||s.spk.has(q+1):kind=='grp'?!!s.grp[q]:kind=='stat'?false:s[kind].has(q+1);
  const flip=(s,kind,q)=>{st.act=st.t;if(kind=='cc'){s.cc[q]=!s.cc[q];s.all=!!s.cc[0];s.evac=!!s.cc[1];s.alert=!!s.cc[2];if(q==7&&s===fcs&&s.cc[7])st.log.push({t:typeof clk=='number'?clk:0,x:'FIRE DEPT SIGNAL  TRANSMITTED'})}
   else if(kind=='sz'){s.sz[q]=!s.sz[q];const f=[0,0,0,0,44,78,1,2][q];if(f&&s.k[0]=='T')s.sz[q]?s.spk.add(f):s.spk.delete(f)}
   else if(kind=='grp'){s.grp[q]=!s.grp[q];for(let v=GRP[q][1];v<=GRP[q][2];v++)s.grp[q]?s.spk.add(v):s.spk.delete(v)}
   else if(kind=='spk')s.spk.has(q+1)?s.spk.delete(q+1):s.spk.add(q+1);else s[kind].has(q+1)?s[kind].delete(q+1):s[kind].add(q+1);
   s.stair=!!(s.cc[4]||(s.k[0]=='T'&&(s.sz[0]||s.sz[1]||s.sz[2])));fcs.dirty=true;if(s===fcs){stairZone(fcs.stair)}};
  const ringing=(kind,f)=>phones.some(q=>q.kind==kind&&q.f==f&&q.ph.off&&!q.ph.conn);
  // the cabinets' rows: [top, modules, first module's x, kind, first index, dim]
  const MXm=m=>.145+m*.2314,CMDR=n=>[[1.52,1,.16,'cc',0],[1.52,n-1,.16+.2314,'sz',0],[.92,n,.16,'stat',0,1]],
   SPK=[[3.06,7,.145,'spk',0],[2.42,7,.145,'spk',56],[1.7,7,.145,'grp',0],[1.06,7,.145,null,0]],TEL=[[3.06,7,.145,'ward',0],[2.44,7,.145,'ward',56],[1.74,7,.145,'fman',0],[1.12,7,.145,'fman',56]],BK=[[3.06,7,.145,'spk',0],[2.4,7,.145,'ward',0],[1.7,7,.145,'fman',0]],
   HDR={spk:'SPEAKER FLOOR SWITCHES',grp:'GROUP SPEAKER SWITCHES',ward:'FLOOR WARDEN TELEPHONE SWITCHES',fman:'FIREMAN TELEPHONE SWITCHES',cc:'VOICE EVAC COMMON CONTROL',stat:'AMPLIFIER / RISER STATUS'};
  const SWS=[],BTN=new T.BoxGeometry(.034,.034,.022),LEDM=new T.MeshBasicMaterial({color:0xff3b2b}),FKEY=[['ack','ALARM\nACK','#c8211a'],['supv','SUPV\nACK','#d08a12'],['trbl','TRBL\nACK','#d08a12'],['silence','SIGNAL\nSILENCE','#2f3236'],['reset','SYSTEM\nRESET','#2f3236'],['lamp','LAMP\nTEST','#2f3236']];
  const first={},doors=[];
  for(const b of FCCG.boxes){const gk=b.g,s=S[gk],prim=gk=='T1',ord=first[gk]=(first[gk]||0)+1,isC=ord==1,X0=b.x-FW/2,Y0=YC-FH/2,at=(fx,fy,dz)=>new T.Vector3(X0+fx,Y+Y0+fy,zF+(dz||.05));
   const rows=isC?CMDR(gk[0]=='T'?4:5):gk[0]=='T'?(ord==2?SPK:TEL):BK;
   // the door: black frame, smoked glass, its pull; hinged at the left -- everything inside is reached with it open
   for(const [w_,h_,x_,y_] of [[.03,3.4,-1.04,4.11],[.03,3.4,1.04,4.11],[2.11,.03,0,5.8],[2.11,.03,0,2.42]])part(gs,new T.BoxGeometry(w_,h_,.14),BLK,b.x+x_,y_,.07);   /* the cabinet's rim, out to its door */
   const pv=new T.Group();pv.position.set(b.x-1.03,0,.14);g.add(pv);live(pv,xt(frame(2.06,3.36,.1,.02),.04,.004),BLK,1.03,4.11,0);live(pv,new T.BoxGeometry(1.88,3.18,.008),GL,1.03,4.11,.02);live(pv,new T.BoxGeometry(.035,.4,.05),M.mirrorSS,1.99,4.1,.06);
   live(pv,new T.CylinderGeometry(.03,.03,.012,12),M.mirrorSS,1.99,3.6,.045).rotation.x=PI/2;KIT.compact(pv);
   const dr={o:pv,v:0,t:0,set:v=>pv.rotation.y=-v*1.6};anims.push(dr);doors.push(dr);const open=()=>dr.v>.9,nm=GN[gk]+' fire alarm cabinet '+ord;
   INTER.push({p:at(.95,1.6,.22),r:.6,n:N,label:()=>'open the '+nm,use:()=>{dr.t=1;st.act=st.t;AUD.click(at(1.9,1.6))},ok:()=>dr.v<.1});
   INTER.push({p:at(-.05,1.6,1.1),r:.45,label:()=>'close the '+nm,use:()=>{dr.t=0;AUD.click(at(0,1.6))},ok:()=>dr.v>.9});
   // the switches: an LED, a push button, its printed label -- [fx, fy, kind, index]
   const mine=[];for(const [top,nm_,x0,kind,off,dim] of rows){if(!kind)continue;for(let m=0;m<nm_;m++)for(let i=0;i<8;i++){const q=off+m*8+i,fx=x0+m*.2314,fy=top-.033-i*.066,L=lab(gk,kind,q),w={s,gk,kind,q,L,fx,fy,x:X0+fx+.022,y:Y0+fy,i:SWS.length,dim};SWS.push(w);mine.push(w);
     if(kind=='stat'||L=='SPARE')continue;part(gs,BTN,M.faKey,X0+fx+.062,Y0+fy,.021);const sp=at(fx+.062,fy);
     INTER.push({p:sp,r:.034,n:N,label:()=>GN[gk]+' '+KN[kind]+' switch, '+L+(prim&&(kind=='ward'||kind=='fman')&&ringing(kind,q+1)?' -- RINGING':'')+': '+(get(s,kind,q)?'ON -- press for OFF':'OFF -- press for ON'),ok:open,use:()=>{AUD.click(sp);flip(s,kind,q);if(prim)refresh()}})}}
   // the printed face behind them: the module plates, every label, the row titles (drawn once)
   const tex=canvasTex(PXF,Math.round(PXF*FH/FW),(c,W_,H_)=>{const k=W_/FW,R_=(x0,y0,x1,y1,col)=>{c.fillStyle=col;c.fillRect(x0*k,H_-y1*k,(x1-x0)*k,(y1-y0)*k)},fr=(x0,y0,x1,y1)=>{c.strokeStyle='#2a2c30';c.lineWidth=.012*k;c.strokeRect(x0*k,H_-y1*k,(x1-x0)*k,(y1-y0)*k)};
     R_(0,0,FW,FH,'#0b0c0e');fr(.1,.3,1.8,isC?1.6:3.1);
     for(const [top,nm_,x0,kind,off,dim] of rows){if(HDR[kind]&&off==0)txt(c,(gk[0]=='T'||kind=='cc'||kind=='stat'?'':GN[gk]+' ')+HDR[kind],(x0+nm_*.2314/2)*k,H_-(top+.036)*k,.03*k,'#9a9da0','center',nm_*.23*k);
      for(let m=0;m<nm_;m++){const fx=x0+m*.2314;R_(fx-.008,top-.532,fx+.208,top+.004,'#17181b');if(!kind){c.strokeStyle='#26282b';c.lineWidth=1;c.strokeRect(fx*k,H_-top*k,.2*k,.53*k);continue}}}
     for(const w of mine){R_(w.fx+.008,w.fy-.015,w.fx+.036,w.fy+.015,w.dim?'#2a1210':'#5a1512');R_(w.fx+.086,w.fy-.023,w.fx+.203,w.fy+.023,w.L=='SPARE'?'#55575a':w.kind=='cc'?['#c8a02a','#b3203a','#d08a12','#3f8f4a','#3a7fc4','#3a7fc4','#7a5aa8','#8d9196'][w.q]:w.dim?'#b9b7ae':'#ecebe4');
      txt(c,w.L,(w.fx+.1445)*k,H_-w.fy*k+1,.03*k,w.kind=='cc'&&w.L!='SPARE'?'#fff':'#111','center',.11*k)}
     if(isC){fr(.1,1.72,1.8,3.1);R_(.14,2.87,.56,3.04,'#eceae2');txt(c,GN[gk]+' FIRE ALARM',.35*k,H_-2.985*k,.05*k,'#111','center',.4*k);txt(c,prim?'PRIMARY':'BACK-UP',.35*k,H_-2.92*k,.04*k,prim?'#b3261f':'#444','center');
      c.fillStyle='#1c1d20';c.beginPath();c.arc(.3*k,H_-2.3*k,.13*k,0,7);c.fill();R_(.14,1.84,.46,1.98,'#eceae2');txt(c,'PAGING MICROPHONE',.3*k,H_-1.91*k,.028*k,'#111','center',.3*k);
      R_(1.52,1.86,1.72,2.86,'#1c1d20');txt(c,'FIRE DEPT',1.62*k,H_-1.82*k,.026*k,'#d8dadc','center',.2*k);txt(c,'TELEPHONE',1.62*k,H_-1.785*k,.026*k,'#d8dadc','center',.2*k);R_(1.06,1.84,1.36,2.2,'#f1efe6');
      for(const [t,i] of [['FLOOR + # : SELECT',0],['* : CLEAR',1],['ACK - SIL - RESET',2],['IN THAT ORDER',3]])txt(c,t,1.21*k,H_-(2.15-i*.085)*k,.024*k,'#333','center',.28*k);
      if(gk[0]=='T'){R_(1.28,.96,1.64,1.32,'#8d9196')}R_(1.14,.37,1.7,.5,'#f2f1ec');R_(1.14,.388,1.7,.4,'#b3261f');R_(1.14,.373,1.7,.385,'#1a3a78');txt(c,'CERBERUS',1.42*k,H_-.46*k,.05*k,'#1a3a78','center');txt(c,'PYROTRONICS',1.42*k,H_-.42*k,.022*k,'#1a3a78','center')}});
   const pln=new T.Mesh(new T.PlaneGeometry(FW,FH),new T.MeshBasicMaterial({map:tex}));pln.position.set(b.x,YC,.006);g.add(pln);
   if(!isC)continue;
   // the display module (live): the system LEDs and the LCD
   // (round 076b) the model's own alarms and the day's added floors together: 2 WTC's command cabinet shows its own (EXT.T2) as 1 WTC's shows its
   const mix=(k,b)=>{const E=EXT[k],ef=[...E.f.keys()].filter(f=>!b.al.includes(f)),al=b.al.concat(ef).sort((x,y)=>x-y);if(!al.length)return b;const os=al.map(f=>st.floors.get(f)||E.f.get(f)).filter(Boolean),last=os[os.length-1];
     return Object.assign({},b,{al,o:{causes:last.causes,acked:os.every(o=>o.acked),silenced:os.every(o=>o.silenced)}})};
   const R=()=>prim?mix('T1',inReach(p)):gk=='T2'?mix('T2',{al:[],o:null,adj:[],sup:[],tr:[]}):{al:[],o:null,adj:[],sup:[],tr:[]},LD=[['AC POWER','g'],['ALARM','r'],['SUPERVISORY','a'],['TROUBLE','a'],['SIG SILENCED','a'],['PAGE','g']],man=()=>s.evac||s.alert;
   const FC=face(g,.92,.56,X0+1.03,Y0+2.76,.045,(c,W_,H_)=>{const {al,o,adj,sup,tr}=R(),lt=s.lamp>st.t,tra=tr.join()==p.trAck;c.fillStyle='#232528';c.fillRect(0,0,W_,H_);
     const on=[true,lt||(al.length&&(o.acked||blink(1))),lt||(sup.length>0&&(p.supAck>=sup.length||blink(1))),lt||(tr.length>0&&(tra||blink(1))),lt||!!(o&&o.silenced),lt||st.t<s.page];
     LD.forEach(([t,cl],i)=>{const yy=H_*(.1+i*.155);ledDot(c,W_*.05,yy,H_*.03,cl,!!on[i]);txt(c,t,W_*.09,yy,H_*.07,'#d9dbdd','left',W_*.3)});const sel=s.all?'ALL CALL':'FL '+[...s.spk].sort((a,b)=>a-b).slice(0,8).join(' ')+(s.spk.size>8?' ..':''),nt=prim?fcsNote(NET.get(p.node).scope):null;
     const lines=lt?['LAMP TEST','*'.repeat(24),'*'.repeat(24),'*'.repeat(24)]:[o?(o.silenced?'ALARM - SIGNALS SILENCED':'*** FIRE ALARM ***'):adj.length?'ALERT  FLOOR '+adj.join(' '):sup.length?'SUPERVISORY':tr.length?'TROUBLE':st.t<s.page?'PAGE - MICROPHONE LIVE':man()?'MANUAL '+(s.evac?'EVAC':'ALERT')+' SIGNAL':nt?nt[0]:'SYSTEM NORMAL',
      o?'FL '+al[al.length-1]+' '+o.causes[o.causes.length-1]:sup.length?sup[sup.length-1].text:tr.length?tr[tr.length-1]:man()||st.t<s.page?sel:nt?nt[1]:prim?'ALL SYSTEMS NORMAL':'BACK-UP PANEL',
      'ALM '+String(o?al.length:0).padStart(2,'0')+'  SUPV '+String(sup.length).padStart(2,'0')+'  TRBL '+String(tr.length).padStart(2,'0')+(o&&!o.acked?'  UNACK':''),prim?p.idle:GN[gk]+'  BACK-UP'];
     lcd(c,W_*.42,H_*.08,W_*.54,H_*.84,lines,true)},
    ()=>{const {al,o,adj,sup,tr}=R();return [s.lamp>st.t,al.join(),o&&o.causes.length,o&&o.acked,o&&o.silenced,adj.join(),sup.length,p.supAck,tr.join(),p.trAck,blink(1),s.all,s.evac,s.alert,st.t<s.page,[...s.spk].join(),prim&&fcsKey(NET.get(p.node).scope)].join('|')},512);FC.gk=gk;
   // its keys (ALARM ACK .. LAMP TEST, the number pad), the paging microphone in its clip, the red telephone on its cradle
   const kg=new T.Group();g.add(kg);FKEY.forEach(([kk,t,col],i)=>{const fx=.665+i*.15,fy=2.315;part(kg,new T.BoxGeometry(.13,.09,.03),kk=='ack'?M.faRed:kk=='supv'||kk=='trbl'?M.faAmber:M.faGray,X0+fx,Y0+fy,.022);part(kg,new T.PlaneGeometry(.125,.085),word('fa:k'+kk,t,col,'#f4f4f4',34,192,96),X0+fx,Y0+fy,.038);const kp=at(fx,fy);
     INTER.push({p:kp,r:.06,n:N,label:()=>GN[gk]+' '+t.replace('\n',' '),ok:open,use:()=>{st.act=st.t;AUD.click(kp);if(kk=='lamp'){s.lamp=st.t+5;if(prim)p.lamp=5}else if(prim){if(kk=='trbl')p.trAck=troubles(p.node).join();else if(kk=='supv')p.supAck=inReach(p).sup.length;else cmd(kk,p.node)}else if(gk=='T2'&&(kk=='ack'||kk=='silence'||kk=='reset'))extCmd('T2',kk);fcs.dirty=st.dirty=true}})});
   for(let i=0;i<12;i++){const fx=.64+(i%3)*.1,fy=2.14-Math.floor(i/3)*.1,t='123456789*0#'[i];part(kg,new T.BoxGeometry(.075,.075,.028),M.faKey,X0+fx,Y0+fy,.02);part(kg,new T.PlaneGeometry(.07,.07),word('fa:n'+t,t,'#d9dbdd','#1a1a1a',60,96,72),X0+fx,Y0+fy,.035);const kp=at(fx,fy);
    INTER.push({p:kp,r:.04,n:N,label:()=>GN[gk]+' key '+t,ok:open,use:()=>{AUD.click(kp);st.act=st.t;s.pad=t=='*'?'':((s.pad||'')+t).slice(-4);if(t=='#'){const f=parseInt(s.pad);if(f>=1&&f<=110)flip(s,'spk',f-1);s.pad='';if(prim)refresh()}}})}
   KIT.compact(kg);
   const hs=new T.Group();hs.position.set(X0+1.62,Y0+2.36,.035);g.add(hs);live(hs,xt(rrect(.085,.62,.035),.06,.012),M.faRed,0,0,0);for(const sy of [-1,1])live(hs,new T.CylinderGeometry(.075,.06,.07,18),M.faRed,0,sy*.27,.05).rotation.x=PI/2;live(hs,new T.CylinderGeometry(.012,.012,.3,6),M.faRed,.02,-.5,.02);
   const an={o:hs,v:0,t:0,set:v=>{hs.position.z=.035+v*.4;hs.position.y=Y0+2.36+v*.06;hs.rotation.x=-v*.4}};anims.push(an);const hp=at(1.62,2.36);s.beepAt=at(.95,2.6);if(prim){p.beepAt=s.beepAt;p.lampAt=p.beepAt}
   INTER.push({p:hp,r:.2,n:N,label:()=>s.hand?'hang up the '+GN[gk]+' red telephone':'lift the '+GN[gk]+' red telephone',ok:open,use:()=>{s.hand=!s.hand;an.t=s.hand?1:0;AUD.click(hp);st.dirty=true}});
   const mic=new T.Group();mic.position.set(X0+.3,Y0+2.3,.012);g.add(mic);live(mic,new T.CylinderGeometry(.06,.05,.2,14),BLK,0,0,.055);live(mic,new T.BoxGeometry(.05,.08,.02),M.steel,0,.02,.112);
   const mp=at(.3,2.3);INTER.push({p:mp,r:.14,n:N,label:()=>st.t<s.page?GN[gk]+' paging -- the signal is held off the selected floors':'key the '+GN[gk]+' paging microphone',ok:open,use:()=>{s.page=st.t+8;st.act=st.t;AUD.click(mp);fcs.dirty=true;if(prim)refresh()}})}
  // the LEDs: one mesh, each lit by its switch (a telephone ringing in blinks; LAMP TEST lights its group's)
  const LED=dynBoxes(SWS.length,.03,.03,.014,LEDM);g.add(LED.me);
  // (round 076b) a floor in alarm lights its speaker switch; a telephone calling from a floor flashes its warden / fireman switch until the call is taken
  // (the switch closed with the red telephone lifted: then it shows steady, as any closed switch).  1 WTC's built floors: their real handsets only
  const inAlarm=(gk,f)=>gk=='T1'?st.floors.has(f)||EXT.T1.f.has(f):gk=='T2'?EXT.T2.f.has(f):false;
  const extCalling=(s,kind,f)=>{const E=EXT[s.k];return !!E&&E.calls.some(c=>c.kind==kind&&c.f==f)&&!(s[kind].has(f)&&s.hand)};
  const calling=(w)=>(w.kind=='ward'||w.kind=='fman')&&((w.s===fcs&&ringing(w.kind,w.q+1))||extCalling(w.s,w.kind,w.q+1));
  const lit=w=>{if(w.s.lamp>st.t)return true;if(w.kind=='stat')return false;if(calling(w))return blink(2);return get(w.s,w.kind,w.q)||(w.kind=='spk'&&inAlarm(w.gk,w.q+1))};
  fcs.sync=()=>{for(const w of SWS)LED.set(w.i,w.x,w.y,.016,lit(w))};
  fcs.lit=(gk,kind,f)=>{const w=SWS.find(v=>v.gk==gk&&v.kind==kind&&v.q==f-1);return w?lit(w):null};fcs.calling=(gk,kind,f)=>{const w=SWS.find(v=>v.gk==gk&&v.kind==kind&&v.q==f-1);return w?calling(w):null};
  fcs.extWaiting=()=>Object.values(S).filter(s=>EXT[s.k]&&EXT[s.k].calls.some(c=>!(s[c.kind].has(c.f)&&s.hand)));
  fcs.busy=()=>phones.some(q=>q.ph.off&&!q.ph.conn)||fcs.extWaiting().length>0||Object.values(S).some(s=>s.lamp>st.t-1||(s.page&&st.t<s.page+1));fcs.doors=doors;fcs.sws=SWS;fcs.dirty=true;
  KIT.take(gs)}
 buildFCS();
 // ---- every frame
 function step(dt){st.t+=dt;
  if(fcs.p){const rg=phones.filter(q=>q.ph.off&&!q.ph.conn);for(const q of rg)if(fcs.hand&&fcs[q.kind].has(q.f)){q.ph.conn=true;if(q.ph.stop){q.ph.stop();q.ph.stop=null}st.dirty=true}   /* the red telephone lifted, the floor's switch closed: the call is taken */
   {const xw=fcs.extWaiting?fcs.extWaiting():[];if(rg.some(q=>!q.ph.conn)||xw.length){fcs.ring-=dt;if(fcs.ring<=0){fcs.ring=1.5;if(rg.some(q=>!q.ph.conn)||xw.includes(fcs))AUD.beep(fcs.p.beepAt);for(const s_ of xw)if(s_!==fcs&&s_.beepAt)AUD.beep(s_.beepAt)}}else fcs.ring=0}   /* (round 076b: the day's calls ring at their tower's cabinet) */if(fcs.page&&st.t>=fcs.page){fcs.page=0;refresh()}
   if(fcs.sync&&Math.abs(cam.position.y-FCCG.Y-6)<16){const k=Math.floor(st.t*4);if(fcs.dirty||(fcs.busy()&&k!=fcs.lk)||fcs.was){fcs.was=fcs.busy();fcs.lk=k;fcs.dirty=false;fcs.sync()}}}
  {const pw=[...NET.N.values()].filter(n=>n.power).map(n=>NET.up(n)).join();if(pw!=st.pw){if(st.pw!=null)refresh();st.pw=pw}}   // a PSR losing power (its batteries flat) or getting it back
 const on=st.active.size>0&&(st.t%1)<.1;
  for(const f of BUILT){const fl=on&&st.active.has(f);flashMat[f].visible=fl;LIGHT.flash('flash:'+f,fl)}
  ledMat.color.setHex((st.t%5)<.12?0x3cff6a:0x1d3a1d);
  for(const p of panels){const S=NET.get(p.node).scope,un=reachOf(p.node).some(f=>!st.floors.get(f).acked),sup=st.sup.filter(q=>S.has(q.f)).length>p.supAck,tr=troubles(p.node).join();
   if(!st.sup.some(q=>S.has(q.f)))p.supAck=0;if(!tr)p.trAck='';p.lamp=Math.max(0,p.lamp-dt);
   if(un||sup||(tr&&tr!=p.trAck)){p.beep-=dt;if(p.beep<=0){p.beep=un?1:2;AUD.beep(p.beepAt)}}else p.beep=0}
  AUD.alarmStep();
  for(const s of stations){const t=s.pulled?1:0;s.a+=(t-s.a)*Math.min(1,dt*12);s.hg.rotation.x=s.a*1.35}
  for(const a of anims){if(a.v!=a.t){a.v=a.v<a.t?Math.min(a.t,a.v+dt*2.2):Math.max(a.t,a.v-dt*2.2);a.set(a.v)}}
  for(const p of panels)for(const q of p.keys){q.dn=Math.max(0,q.dn-dt);q.b.position.z=q.z0-(q.dn>0?.015:0)}
  stepHeads(dt);
  for(const v of valves){v.hwA+=((v.open?0:1)-v.hwA)*Math.min(1,dt*3);v.hw.rotation.y=v.hwA*PI*6;v.lev.rotation.z=v.test?-PI/2:0;const run=v.test&&v.open;v.wt.visible=run;   // (no water through the test valve with the floor control valve shut: the user)
   if(run!==!!v.run){v.run=run;if(run)v.stop=AUD.water(v.at);else if(v.stop){v.stop();v.stop=null}}
   if(run){v.wt.scale.x=v.wt.scale.z=.85+.3*Math.random();v.flow+=dt;if(v.flow>20&&!v.tripped){v.tripped=true;trip(v.f,'WATERFLOW')}}}
  // the module faces: redrawn when what they show changes; one out of sight (another storey, far off) is left as it was
  if(st.dirty||++st.fn%3==0){st.dirty=false;const C=cam.position;for(const F of faces){if(!F.at)F.at=new T.Vector3().applyMatrix4(F.mesh.matrixWorld);
   if(F.last!=null&&(Math.abs(F.at.y-C.y)>14||Math.hypot(F.at.x-C.x,F.at.z-C.z)>45))continue;if(!F.at2)F.at2=F.at.clone();const lt=panels.some(p=>p.lamp>0&&p.lampAt&&p.lampAt.distanceTo(F.at2)<9);   // LAMP TEST: every LED in the panel's lineup
   const k=F.key()+(lt?'#L':'')+(BL()?'b':'');if(k===F.last)continue;F.last=k;const c=F.tex.image.getContext('2d');c.save();LAMP_ON=lt;F.draw(c,F.W,F.H);LAMP_ON=false;c.restore();F.tex.needsUpdate=true}}}
 const stairZone=on=>{st.stairZone=!!on;refresh()};   // the fire command station's stairway switch (the FCS is not built yet)
 // what hangs off the bus now: Phase I recall from the lobby / service room detectors, cleared with the floor's reset
 on('recall',f=>ELEV.recall(f));on('reset',f=>ELEV.recallClear(f));on('reset',f=>{for(const h of heads)if(h.f==f&&h.open)closeHead(h)});
 return{pullStation,stairZone,step,trip,untrip,blink:scrBlink,EXT,extTrip,extUntrip,extCalls,extCmd,extKey,cmd,on,net:NET,st,stations,valves,heads,openHead,flashMat,panels,faces,troubles,fcs,phones}})();
