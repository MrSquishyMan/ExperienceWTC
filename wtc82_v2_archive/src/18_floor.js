// ---------------------------------------------------------------------------------------------------------------
// A TOWER FLOOR from its plan data (tools/fN_plan.py -> tools/build_floor.py -> DATA_FN): slab (open at shafts, slab openings
// and stairwells), perimeter, typical core, solid masses, walls with their face finishes, ceilings room by room, floor
// finishes.  o.circ(x,z,kind) -> the circuit a ceiling light is on.  A floor with no ceilings (a blank floor) has its walls
// run up to the slab and no wall angles.  Returns the helpers the floor's own module uses (lay, slabHoles ...).
// ---------------------------------------------------------------------------------------------------------------
function coreFloor(f,D,o){o=o||{};const Y=FY(f),Yc=Y+CEIL,inset=(q,m)=>[q.x0+m,q.z0+m,q.x1-m,q.z1-m],ceil=D.ceilings.length>0;
 const slabHoles=D.typical.shafts.map(shaftHole).concat(D.masses.filter(q=>q.type=='opening').map(q=>inset(q,.25))).concat(stairHoles(f),o.holes||[]);
 LIGHT.zones(Y,D.zones,D.mr?MR_DROP+.16:0,D.masses.filter(q=>q.type=='opening').map(q=>inset(q,.25)).concat(stairHoles(f)),(D.mr||[]).map(m=>m.room));   // slab openings: light passes to the floor below
 floorShell(Y,Object.assign({slabHoles,bare:!ceil||D.blank},o.shell));              // (o.shell: a floor's own perimeter finishes)                                       // a blank floor: the bare slab outside the core rooms
 // base + ceiling wall angle around the outside of a rectangle's given sides (n s w e); no angle on the sides in noAng (no ceiling there)
 const WR=D.walls.map(w=>{const h=w.t/2,v=w.a[0]==w.b[0];return[Math.min(w.a[0],w.b[0])-(v?h:0),Math.min(w.a[1],w.b[1])-(v?0:h),Math.max(w.a[0],w.b[0])+(v?h:0),Math.max(w.a[1],w.b[1])+(v?0:h)]});
 const buried=(x0,z0,x1,z1,k)=>[.1,.5,.9].every(t=>{const x=k=='w'?x0-.02:k=='e'?x1+.02:x0+(x1-x0)*t,z=k=='n'?z0-.02:k=='s'?z1+.02:z0+(z1-z0)*t;return WR.some(r=>x>r[0]&&x<r[2]&&z>r[1]&&z<r[3])});   // a side built into a wall: no trim
 const trimSides=(x0,z0,x1,z1,sides,noAng,yb,noBase)=>{sides=[...sides].filter(k=>!buried(x0,z0,x1,z1,k));const S={n:[x0-.03,z0-.03,x1+.03,z0-.01],s:[x0-.03,z1+.01,x1+.03,z1+.03],w:[x0-.03,z0,x0-.01,z1],e:[x1+.01,z0,x1+.03,z1]};yb=yb==null?Y:yb;
  for(const k of sides){const r=S[k];if(!(noBase||'').includes(k))W.box(r[0],r[1],r[2],r[3],yb,yb+.33,MAT.base,{phys:false});if(!ceil||(noAng||'').includes(k))continue;
   const a=k=='n'?[x0,z0-.1,x1,z0]:k=='s'?[x0,z1,x1,z1+.1]:k=='w'?[x0-.1,z0,x0,z1]:[x1,z0,x1+.1,z1];W.box(a[0],a[1],a[2],a[3],Yc-.012,Yc,MAT.grid,{phys:false,skip:'t'})}};
 // restroom wall tile (to 8'-0", dark trim course, painted band above) laid on the given sides of a mass, 3/8" thick
 const TILE=[[8,MAT.tileW],[8.08,MAT.tileTrim],[ceil?CEIL:FT(Y),MAT.paintW]];
 const tileSides=(q,sides)=>{for(const k of sides){const r=k=='n'?[q.x0,q.z0-.03,q.x1,q.z0]:k=='s'?[q.x0,q.z1,q.x1,q.z1+.03]:k=='w'?[q.x0-.03,q.z0,q.x0,q.z1]:[q.x1,q.z0,q.x1+.03,q.z1];
  let lo=0;for(const [top,m] of TILE){W.box(r[0],r[1],r[2],r[3],Y+lo,Y+top,m,{phys:false});lo=top}}};
 // ---- masses: enclosures / chases / casework solid (up to the slab where there is no ceiling); shafts and columns from the typical core.
 //      o.drop {rects, y}: a sunken floor (machine rooms): a mass standing in it runs down to it, its base there
 const sunk=q=>o.drop&&o.drop.rects.some(r=>q.x1>r[0]+.05&&q.x0<r[2]-.05&&q.z1>r[1]+.05&&q.z0<r[3]-.05);
 //      o.cap {rects, y}: the floor above's sunken floors hang into this storey -- what stands under them stops at their bottom
 if(o.cap)W.soffit(o.cap.rects,o.cap.y);
 const HOL=D.masses.filter(m=>m.type=='hollow'),onShaft=(q,k)=>HOL.some(h=>q.x0>=h.x0-.005&&q.x1<=h.x1+.005&&q.z0>=h.z0-.005&&q.z1<=h.z1+.005&&Math.abs(k=='w'?q.x0-h.x0:k=='e'?q.x1-h.x1:k=='n'?q.z0-h.z0:q.z1-h.z1)<.005);   // a solid's side in a shaft's own face (the shaft's wall is that face)
 const capT=(x0,z0,x1,z1,t)=>o.cap&&o.cap.rects.some(r=>x1>r[0]+.05&&x0<r[2]-.05&&z1>r[1]+.05&&z0<r[3]-.05)?Math.min(t,o.cap.y):t;
 for(const q of D.masses){
  if(q.type=='solid'){const y0=sunk(q)?o.drop.y:Y,hid=[...'nswe'].filter(k=>onShaft(q,k)).join('');W.box(q.x0,q.z0,q.x1,q.z1,y0,q.plen||!ceil?capT(q.x0,q.z0,q.x1,q.z1,Y+FT(Y)):Yc+.05,MAT.paintCore,{tag:'mass',skip:hid});
   trimSides(q.x0,q.z0,q.x1,q.z1,[...'nswe'].filter(k=>!hid.includes(k)).join(''),q.plen,y0,q.tile);tileSides(q,q.tile)}   // (a tiled side has no vinyl base)
  else if(q.type=='steel')wideFlange((q.x0+q.x1)/2,(q.z0+q.z1)/2,Y,Y+FT(Y))}
 const byShaft=new Map(D.masses.filter(q=>q.type=='hollow').map(q=>[q.x0+','+q.z0,q])),host=q=>byShaft.get(q.x0+','+q.z0)||{walled:'',tile:'',plen:''};
 // ---- walls: a wall facing a room with no ceiling runs up to the slab; faces with no lay-in ceiling get no wall angle
 const FIN={sky:MAT.paintSky,skyw:MAT.paint,paint:MAT.paint,core:MAT.paintCore,plen:MAT.paintCore,mr:MAT.paintCore,bare:MAT.paintCore,trav:MAT.travertine,panel:MAT.paintCore,tile:[[8,MAT.tileW],[8.08,MAT.tileTrim],[TYP_H,MAT.paintW]]},open=k=>k=='sky'||k=='skyw'||k=='plen'||k=='bare'||k=='mr',noAngle=k=>!ceil||k=='trav'||k=='panel'||open(k),
  noBase=k=>k=='mr'||k=='trav'||(o.noBase||[]).includes(k);   // (travertine stands on the floor without a base: the lobbies' side walls and winglets)
 // a shaft side carried by a plan wall that runs to the slab: its lining above the ceiling is that wall (not built again)
 const fullAlong=(q,k)=>{const ns=k=='n'||k=='s',c=ns?(k=='n'?q.z0:q.z1):(k=='w'?q.x0:q.x1),lo=ns?q.x0:q.z0,hi=ns?q.x1:q.z1;let L=0;   // (the full walls along it cover 90% of it)
  for(const w of D.walls){if(!(open(w.fp)||open(w.fm)||!ceil))continue;const i=ns?1:0;if(w.a[i]!=w.b[i]||Math.abs(w.a[i]-c)>.2)continue;const j=1-i;L+=Math.max(0,Math.min(hi,Math.max(w.a[j],w.b[j]))-Math.max(lo,Math.min(w.a[j],w.b[j])))}
  return L>=.9*(hi-lo)};
 typicalCore(Y,{typ:D.typical,walled:q=>host(q).walled,cap:capT,skip:(q,k)=>host(q).walled.includes(k)&&fullAlong(q,k),
  finish:(q,open)=>{const m=host(q);trimSides(q.x0,q.z0,q.x1,q.z1,open,m.plen,null,m.tile);tileSides(q,[...m.tile].filter(k=>open.includes(k)).join(''))}});   // a shaft's lining is a wall wherever it faces a room
 for(const w of D.walls){const full=!ceil||open(w.fp)||open(w.fm);
  wall({a:w.a,b:w.b,t:w.t,y0:Y,y1:full?capT(Math.min(w.a[0],w.b[0])-w.t/2,Math.min(w.a[1],w.b[1])-w.t/2,Math.max(w.a[0],w.b[0])+w.t/2,Math.max(w.a[1],w.b[1])+w.t/2,Y+FT(Y)):Yc,mp:FIN[w.fp],mm:FIN[w.fm],base:{p:!noBase(w.fp),m:!noBase(w.fm)},capa:w.capa,capb:w.capb,butta:(w.butt||'').includes('a'),buttb:(w.butt||'').includes('b'),ops:w.ops,entRet:o.entRet,angle:{p:!noAngle(w.fp),m:!noAngle(w.fm)},angleAt:Yc})}
 if(ceil)ceilings(Y,D.ceilings,D.breaks,o.circ,o.ceilCut);
 // a ceiling that stops with no wall under it (a passage open to a blank floor): a gypsum bulkhead from the ceiling to the slab
 for(const [k,c,a,b] of D.edges||[]){const r=k=='H'?[a,c-.1,b,c+.1]:[c-.1,a,c+.1,b];W.box(r[0],r[1],r[2],r[3],Yc-.02,Y+FT(Y),MAT.paint,{phys:false})}   // (the ceiling's edge dies into it)
 // ---- floor finishes laid over the slab (never over an opening)
 const FL={restroom:MAT.floorTile,powder:MAT.floorTile,concrete:MAT.concrete,plenum:MAT.concrete,stair:MAT.stairFloor,freight:MAT.vct};
 const lay=(r,m,y)=>{for(const p of rectMinus(r[0],r[1],r[2],r[3],slabHoles))W.box(p[0],p[1],p[2],p[3],Y,Y+(y||.015),m,{phys:false,skip:innerSides(p,r,slabHoles)})};
 const laid=[];for(const rm of D.rooms)if(FL[rm.kind])for(const r of rm.rects){for(const q of rectMinus(r[0],r[1],r[2],r[3],laid))lay(q,FL[rm.kind]);laid.push(r)}   // (overlapping rects laid once)
 if(D.blank){const own=(o.ownFloor||[]).concat(D.rooms.filter(r=>r.kind=='lobby').flatMap(r=>r.rects),laid),done=[];   // carpeted public corridors on a blank floor (not under
  for(const r of D.public){for(const q of rectMinus(r[0],r[1],r[2],r[3],own.concat(done)))lay(q,MAT.carpet);done.push(r)}}  // the lobbies or a floor's own finishes; once each)
 saddles(Y,D);
 for(const c of D.calls||[])hallButton(Y,c,f);
 for(const [x,z,nx,nz,t1,t2,on] of D.signs||[])if(on=='leaf')leafSign(x,Y,z,[nx,nz],t1,t2);else doorSign(x,Y+5.0,z,[nx,nz],t1,t2);
 for(const t of D.toilets||[])toiletRoom(Y,t);
 for(const rm of D.rooms)if(/tel cl/i.test(rm.name))telCloset(Y,rm.rects[0]);
 return{Y,Yc,lay,slabHoles}}
// thresholds: a door with a different floor on each side gets a saddle the depth of its frame under the leaf, bevelled both
// ways -- marble where a toilet room's tile meets the corridor, extruded aluminum everywhere else (carpet / concrete / VCT)
function floorKind(D,x,z){for(const rm of D.rooms)for(const r of rm.rects)if(x>r[0]&&x<r[2]&&z>r[1]&&z<r[3]){const k=rm.kind;
  return k=='restroom'||k=='powder'?'tile':k=='freight'?'vct':k=='lobby'?'lobby':k=='concrete'||k=='plenum'||k=='stair'||k=='mr'?'concrete':'carpet'}
 return D.blank&&!(D.public||[]).some(r=>x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3])?'concrete':'carpet'}
const SADDLE=(()=>{const d=.69,h=.04,b=.08,s=new T.Shape();s.moveTo(-d/2,0);s.lineTo(-d/2+b,h);s.lineTo(d/2-b,h);s.lineTo(d/2,0);s.lineTo(-d/2,0);return s})();
function saddles(Y,D){for(const w of D.walls){const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]),ux=(w.b[0]-w.a[0])/L,uz=(w.b[1]-w.a[1])/L,nx=uz,nz=-ux;
 for(const p of w.ops){if(p.type!='door'&&p.type!='pair')continue;const cx=w.a[0]+ux*p.c,cz=w.a[1]+uz*p.c,o=w.t/2+.5;
  const k1=floorKind(D,cx+nx*o,cz+nz*o),k2=floorKind(D,cx-nx*o,cz-nz*o);if(k1==k2)continue;
  const g=grp(cx,Y,cz,[ux,uz]);part(g,xt(SADDLE,p.w,0),k1=='tile'||k2=='tile'?MAT.marble:MAT.alum);KIT.take(g)}}}
// elevator hall button (Electronic Hall Button Fixture): a long cast stainless plate set into the wall 1/8" proud, a 3/8"
// sandblasted groove down the middle, the elliptical prism in the centre holding two acrylic buttons; the floor sign over it
// (a wide black anodized plate: WORLD TRADE CENTER, "Floor" over the number at the left, the window at the right, the fire notice across, NO SMOKING).  At a bank's designated (recall) level only -- the
// sky lobby, the ground lobby -- the firefighters' recall key switch between them: a small stainless plate with the lock cylinder
function hallButton(Y,c,f){const g=grp(c.x,Y,c.z,[c.nx,c.nz]),yc=4.05,pw=2.5/12,ph=19/12,gr=.375/12;
 const add=(geo,m,x,y,z,s)=>{const k=part(g,geo,m,x,y,z);if(s)k.scale.set(s[0],s[1],s[2]);return k};
 for(const s of [-1,1])add(new T.BoxGeometry((pw-gr)/2,ph,.04),MAT.mirrorSS,s*(pw+gr)/4,yc,-.01+.02);
 add(new T.BoxGeometry(gr,ph,.03),MAT.sandblast,0,yc,-.017+.02);
 add(new T.CylinderGeometry(.5,.5,.02,32),MAT.mirrorSS,0,yc,.02,[2.75/12,1,5.25/12]).rotation.x=PI/2;                                  // the elliptical prism
 const DIRS=c.dirs||[1,-1];   // the directions this landing calls (the bottom of a bank's run: up only; its top: down only)
 for(const s of DIRS)add(new T.CylinderGeometry(.5,.5,.02,24,1,false,s>0?PI/2:-PI/2,PI),MAT.acrylic,0,yc+s*.035,.03,[1.75/12,1,3.2/12]).rotation.x=PI/2;   // upper / lower half-ellipse
 add(new T.BoxGeometry(1.9/12,.05,.022),MAT.mirrorSS,0,yc,.031);                                                                         // stainless divider
 const recallLvl=[1,44,78].includes(f)&&c.key!==false,ky=yc+ph/2+.07+.17;   // (c.key false: a second station of the bank, without the key)
 if(recallLvl){add(new T.BoxGeometry(.23,.34,.03),MAT.mirrorSS,0,ky,.005);add(new T.CylinderGeometry(.045,.05,.03,20),MAT.mirrorSS,0,ky+.04,.034).rotation.x=PI/2}   // key switch plate 2-3/4" x 4", lock cylinder
 if(c.sign){const sy=recallLvl?ky+.17+.07+.5:yc+ph/2+.1+.5;part(g,xt(rrect(1.5,1.0,.03),.05,.008),MAT.handleBlack,0,sy,.025);lbox(g,1.42,.92,.004,0,sy,.052,floorSign(f));
  part(g,new T.BoxGeometry(.4,.4,.03),MAT.sandblast,.4,sy+.06,.04)}                                                                     // the window (right); local banks only (c.sign)
 g.updateMatrixWorld(true);const M4=g.matrixWorld.clone();KIT.take(g);
 const st={f,x:c.x,z:c.z,rings:{},n:new T.Vector3(c.nx,0,c.nz)};HALL.push(st);
 // the firemen's recall key in its cylinder (OFF / ON): ON brings the bank's cars down (Phase I) as a lobby smoke detector does
 if(recallLvl){const kg=new T.Group();kg.position.set(0,ky+.04,.05);kg.applyMatrix4(M4);scn.add(kg);part(kg,new T.CylinderGeometry(.03,.03,.012,16),MAT.brass,0,0,-.012,PI/2);part(kg,new T.BoxGeometry(.012,.05,.04),MAT.brass,0,0,.02);   // the plug, the key's shank
  part(kg,xt(rrect(.08,.06,.025),.012,.002),MAT.brass,0,0,.05).rotation.y=PI/2;                                                                     // its bow (as the cars' keys)
 st.key={kg,on:false,a:0,r0:kg.rotation.z};const p=new T.Vector3(0,ky+.04,.06).applyMatrix4(M4);
  INTER.push({p,r:.07,n:st.n,label:()=>st.key.on?"turn the firemen's recall key OFF":"turn the firemen's recall key ON",use:()=>{AUD.click(p);st.key.on=!st.key.on;ELEV.recallKey(st,st.key.on)},ok:()=>true})}
 // the call buttons: E registers the call with ELEV (the warm ring round the button stays lit until a car answers it) with a quiet click

 for(const s of DIRS){const r=new T.Group(),m=new T.MeshBasicMaterial({color:0xffb35c,transparent:true,opacity:0,depthWrite:false});r.applyMatrix4(M4);scn.add(r);
  const tr=new T.Mesh(HALL_RING,m);tr.position.set(0,yc+s*.035,.0405);if(s<0)tr.rotation.z=PI;r.add(tr);r.visible=false;
  const c2={r,m,t:0,on:false};CALLS.push(c2);st.rings[s]=c2;const p=new T.Vector3(0,yc+s*.09,.04).applyMatrix4(M4);
  INTER.push({p,r:.1,n:st.n,label:()=>s>0?'call up':'call down',use:()=>{AUD.click(p);ELEV.hall(st,s)},ok:()=>true})}}
const CALLS=[],HALL=[];   // HALL: the hall stations {f, x, z, rings:{1, -1}}
// the lit band round a hall button's half-ellipse lens, flat on its face: the arc and the straight edge, 1/8" wide (shared by every station)
const HALL_RING=(()=>{const a=.5*1.75/12,b=.5*3.2/12,w=.0105,n=28,P=[],I=[];
 for(let i=0;i<=n;i++){const t=PI*i/n,c=Math.cos(t),sn=Math.sin(t);P.push(a*c,b*sn,0,(a-w)*c,w+(b-2*w)*sn,0)}
 for(let i=0;i<n;i++){const k=2*i;I.push(k,k+2,k+1,k+1,k+2,k+3)}
 const o=P.length/3;P.push(-a,0,0,a,0,0,-(a-w),w,0,a-w,w,0);I.push(o,o+1,o+2,o+2,o+1,o+3);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(new T.BufferAttribute(new Uint16Array(I),1));g.computeBoundingSphere();return g})();
function stepCalls(dt){for(const st of HALL)if(st.key){const k=st.key;k.a+=((k.on?1:0)-k.a)*Math.min(1,dt*10);k.kg.rotation.z=k.r0-k.a*PI/2}
 for(const c of CALLS){if(c.on){c.r.visible=true;c.m.opacity=.7;c.t=.35;continue}if(c.t<=0)continue;c.t=Math.max(0,c.t-dt);c.m.opacity=.7*Math.min(1,c.t/.35);if(!c.t)c.r.visible=false}}
function floorSign(f){const k='floorsign:'+f;if(!MAT[k]){const t=canvasTex(568,368,(c,W_,H_)=>{c.fillStyle='#141414';c.fillRect(0,0,W_,H_);c.fillStyle='#f4f2ec';c.textAlign='center';
   c.font='17px Arial';c.fillText('WORLD TRADE CENTER',W_/2,30);c.textAlign='left';c.font='30px Arial';c.fillText('Floor',40,104);c.font='bold 104px Arial';c.fillText(String(f),36,206);
   c.fillStyle='#f2f0ea';c.fillRect(20,252,W_-40,54);c.fillStyle='#b3261d';c.textAlign='center';c.font='bold 24px Arial';c.fillText('IN CASE OF FIRE USE STAIRS',W_/2,288);
   c.fillStyle='#f4f2ec';c.font='17px Arial';c.fillText('NO SMOKING',W_/2,344)});
  texMat(k,t)}return MAT[k]}
// passenger elevator lobby: marble floor with a carpet runner the width of the corridor opening (an inlay at each pair of cars),
// drywall ceiling with a continuous luminous panel along each side wall over the cars (flush lens panels in 4' lengths), two
// downlights at the back, the back wall in wood paneling
function localLobby(f,D,Yc,lay,cid,o){o=o||{};const Y=FY(f),lobby=o.rect||D.rooms.find(r=>r.kind=='lobby').rects[0],LB=[lobby[0]+.25,lobby[1],lobby[2]-.25,lobby[3]-.25];
 const mouth=D.walls.flatMap(w=>w.ops.filter(o=>o.type=='open').map(o=>[w.a[0]+o.c-o.w/2,w.a[0]+o.c+o.w/2])).find(m=>m[0]>=LB[0]-.5&&m[1]<=LB[2]+.5),mx=(mouth[0]+mouth[1])/2;
 const BW=.5;lay([LB[0],LB[1],LB[0]+BW,LB[3]],MAT.marble,.018);lay([LB[2]-BW,LB[1],LB[2],LB[3]],MAT.marble,.018);lay([LB[0]+BW,LB[1],LB[2]-BW,LB[3]],o.carpet||MAT.carpet,.018);   // the border: 6" of marble along each side wall (it runs on into each entrance's recess: 04_walls.js)
 const cars=D.walls.filter(w=>Math.abs(w.a[0]-lobby[0])<.1&&w.a[0]==w.b[0]).flatMap(w=>w.ops.filter(o=>o.type=='elev').map(o=>w.a[1]+o.c));
 if(!o.noInlay)for(const z of cars)inlayDiamond(mx,z,Y+.018);
 const sl=1.0,rv=.06,WG=.45;W.box(LB[0]+sl,LB[1],LB[2]-sl,LB[3],Yc,Yc+.05,MAT.paintW,{phys:false});
 // the back end: a winglet each side from the side wall to the diffuser's edge (as at the mouth), the back wall's panels between them
 for(const [a,b] of [[LB[0],LB[0]+sl],[LB[2]-sl,LB[2]]])W.box(a,LB[3]-WG,b,LB[3],Y,Yc+.06,MAT.travertine,{tag:'wall'});   // (travertine: no base)
 for(const [a,b] of [[LB[0]+rv,LB[0]+sl],[LB[2]-sl,LB[2]-rv]]){const n=Math.max(1,Math.round((LB[3]-LB[1])/4)),L=(LB[3]-LB[1])/n;
  W.box(a,LB[1],b,LB[3]-WG,Yc+.04,Yc+.06,{s:MAT.paintW,t:MAT.paintW,b:POWER.lens(cid)},{phys:false});                                 // the lens (to the winglets at the back)
  for(let i=0;i<=n;i++){const z=LB[1]+i*L;W.box(a,z-.03,b,z+.03,Yc-.01,Yc+.04,MAT.grid,{phys:false})}                                     // the frame across at each joint
  W.box(a-.02,LB[1],a+.02,LB[3],Yc-.01,Yc+.04,MAT.grid,{phys:false});W.box(b-.02,LB[1],b+.02,LB[3],Yc-.01,Yc+.04,MAT.grid,{phys:false});
  const r=a<LB[0]+.5?[LB[0],a]:[b,LB[2]];W.box(r[0],LB[1],r[1],LB[3],Yc+.16,Yc+.2,MAT.paintW,{phys:false});                          // the reveal at the wall
  for(let i=0;i<n;i++)FIX.push({x:(a+b)/2,y:Yc-.02,z:LB[1]+(i+.5)*L,P:4,len:L,o:'z',cid})}
 for(const x of [LB[0]+3.2,LB[2]-3.2])downlight(Y,x,LB[3]-2.2,cid);
 const BX0=LB[0]+sl,BX1=LB[2]-sl,n=o.backN||4,gap=o.trim?.1:.03,pw=(BX1-BX0-gap*(n+1))/n;
 for(let i=0;i<n;i++){const x0=BX0+gap+i*(pw+gap);W.box(x0,LB[3]-.07,x0+pw,LB[3],Y+.33,Yc-.08,o.back||MAT.woodPanel,{tag:'panel'})}
 if(o.trim){for(let i=0;i<=n;i++){const x0=BX0+i*(pw+gap);W.box(x0,LB[3]-.1,x0+gap,LB[3],Y+.33,Yc-.04,MAT.mirrorSS,{phys:false})}   // stainless trim between and round the panels
  W.box(BX0,LB[3]-.1,BX1,LB[3],Yc-.12,Yc-.04,MAT.mirrorSS,{phys:false});W.box(BX0,LB[3]-.1,BX1,LB[3],Y,Y+.33,MAT.mirrorSS,{phys:false})}}   // (and along the floor: the only base in a sky lobby's bank)   // o: {rect: the lobby (default the floor's one), back: the back wall's material}
// o: {rect, back, backN, trim (stainless trim round the back panels, and as their base), carpet, noInlay (no diamonds: the sky lobby)}
// carpet inlay: light diamond, dark diamond, light diamond, dark centre -- flush with the carpet it sits in
function inlayDiamond(x,z,y){[[1.95,MAT.carpetLt],[1.5,MAT.carpetDk],[.86,MAT.carpetLt],[.29,MAT.carpetDk]].forEach(([r,m],i)=>W.prism([[x,z-r],[x+r,z],[x,z+r],[x-r,z]],y,y+.004+i*.002,m,{bottom:false}))}
