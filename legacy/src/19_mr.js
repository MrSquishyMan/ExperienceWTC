// ---------------------------------------------------------------------------------------------------------------
// SHUTTLE ELEVATOR MACHINE ROOMS, 81st floor (Zone III shuttle elevator machine room sheet: elevators 12-17 west, 18-23 east;
// B-143 for the levels; the 1994 elevator manual's upper-level photos and the Otis machine photo for the equipment).
//   floor: finished 1'-3-1/2" below the corridor (slab -1'-9", 5" fill); the door in the room's inner corner opens on a
//          concrete landing at corridor level, two risers down to the machine floor on its room side, a 3'-0" guard rail on its
//          open edge
//   upset beams: floor beams standing up out of the lowered floor between the hoistway line and the corridor wall, each with a
//          concrete step-over (two risers up, 1'-1" top, two down) at its north end and a 3'-0" guard rail along it
//   machines: one Otis DC gearless machine over each car's hoistway, set diagonally over its rope slot as drawn (moved along the floor where it would reach through a room wall): steel bedplate
//          on two rails, the motor (field frame, end bells), the grooved traction sheave, the brake (drum, shoe arms, magnet
//          and spring on a tall frame), the outboard bearing; hoist ropes down through the curbed rope slot; the selector (open
//          steel frame with its relay deck and tape) beside it
//   along the corridor wall: the controllers (free-standing, long side across the room), relay panel, dispatching panel (east),
//          the remote cut-off switch rack; smoke holes with flush gratings along the north wall; a trolley beam over each
//          machine; fluorescent strips hung in two rows
// o: {room, landing, steps (the landing's step side 'n'), rail ([x, z0, z1] the open edge), cars: [{no,x,z,slot ('\'|'/'),sel}],
//     ctrl: [[kind,x,z0]], cutoff:[x0,z0,x1,z1], over: [[x, z0, z1, xWall]], smoke: [[x,z]]}
// ---------------------------------------------------------------------------------------------------------------
const MR_DROP=1.29;
// how far a group has to move (x, z) for everything in it above y0 to lie inside [ax,az]-[bx,bz]
function fitIn(g,y0,ax,az,bx,bz){g.updateMatrixWorld(true);let lo=[1e9,1e9],hi=[-1e9,-1e9];const v=new T.Vector3();
 g.traverse(o=>{if(!(o.isMesh||o.type=='Mesh'))return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){v.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(o.matrixWorld);
  if(v.y<y0+.05)continue;lo=[Math.min(lo[0],v.x),Math.min(lo[1],v.z)];hi=[Math.max(hi[0],v.x),Math.max(hi[1],v.z)]}});
 const d=(l,h,a,b)=>l<a?a-l:h>b?b-h:0;return [d(lo[0],hi[0],ax,bx),d(lo[1],hi[1],az,bz)]}
function mrHoles(o){const e=.006;return rectMinus(o.room[0]+e,o.room[1]+e,o.room[2]-e,o.room[3]-e,[o.landing])}   // (cut just inside the walls' faces)       // where floor f's slab gives way to the machine floor
function machineRoom(f,o,cid){const Y=FY(f),Yf=Y-MR_DROP,[x0,z0,x1,z1]=o.room,L=o.landing,M=MAT,S={phys:false},zw=z1-.225;
 // ---- the lowered floor, its edges lined up to the slab, the landing and its step
 for(const r of mrHoles(o))W.box(r[0],r[1],r[2],r[3],Yf-.33,Yf,{s:M.slab,t:M.concrete,b:M.slab});
 // the walls carried down to the machine floor along the room's sides, their base there
 const SOL=FLOOR_DATA[f].masses.filter(m=>m.type=='solid').map(m=>[m.x0,m.z0,m.x1,m.z1]);
 for(const [a,b,c,d,bx] of [[x0,z0,x1,z0+.25,[x0,z0+.25,x1,z0+.27]],[x0,z1-.25,x1,z1,[x0,z1-.27,x1,z1-.25]],[x0,z0+.25,x0+.25,z1-.25,[x0+.25,z0,x0+.27,z1]],[x1-.25,z0+.25,x1,z1-.25,[x1-.27,z0,x1-.25,z1]]]){   // (the side liners between the end ones)
  for(const q of rectMinus(a,b,c,d,[L].concat(SOL)))W.box(q[0],q[1],q[2],q[3],Yf,Y,M.paintCore,{phys:false,skip:'b'});W.box(bx[0],bx[1],bx[2],bx[3],Yf,Yf+.33,M.base,S)}   // (not through the landing or a column standing in the floor)
 W.box(L[0],L[1],L[2],L[3],Yf,Y-.33,M.concrete,{skip:'b'});                                 // the landing: the slab left in place, solid under itW.box(L[0],L[1]-1,L[2],L[1],Yf,Yf+MR_DROP/2,{s:M.concrete,t:M.concrete,b:M.concrete});
 // ---- 1-1/2" pipe guard rail: two rails, posts at most 4' apart, base flanges; along a polyline of [x, z, floor level]
 const rail=pts=>{for(let i=0;i+1<pts.length;i++){const [ax,az,ay]=pts[i],[bx,bz,by]=pts[i+1],n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/4));
   for(const h of [1.5,3])W.seg([ax,ay+h,az],[bx,by+h,bz],.13,.13,M.machineSteel);W.addPhys((ax+bx)/2,(az+bz)/2,Math.max(.07,Math.abs(bx-ax)/2),Math.max(.07,Math.abs(bz-az)/2),0,Math.min(ay,by),Math.max(ay,by)+3.1,'guard');
   for(let k=i?1:0;k<=n;k++){const t=k/n,x=ax+(bx-ax)*t,z=az+(bz-az)*t,y=ay+(by-ay)*t,g=grp(x,y,z);part(g,new T.CylinderGeometry(.065,.065,3.05,10),M.machineSteel,0,1.52,0);
    part(g,new T.CylinderGeometry(.16,.16,.04,12),M.machineSteel,0,.02,0);part(g,new T.SphereGeometry(.08,10,8),M.machineSteel,0,3.04,0);KIT.take(g)}}};
 {const rx=o.rail[0][0],sd=Math.sign(L[1]-L[3]);rail([[rx,L[3],Y],[rx,L[1],Y],[rx,L[1]+sd*1.5,Yf]])}   // along the landing's open edge, sloping down with the steps
 // ---- upset beams with their step-overs and rails
 for(const [x,za,zb,xw] of o.over){const bw=1.08,ang=Math.atan2(xw-x,zw-zb),Lb=Math.hypot(xw-x,zw-zb),cx=(x+xw)/2,cz=(zb+zw)/2;   // the beam runs on from the step-over to the wall
  W.obox(cx,cz,bw,Lb,ang,Yf,Y,{s:M.concrete,t:M.concrete,b:M.concrete},{tag:'beam'});W.box(x-bw/2,za,x+bw/2,zb,Yf,Y,{s:M.concrete,t:M.concrete,b:M.concrete},{tag:'beam'});
  for(const sd of [-1,1])W.box(sd<0?x-bw/2-1:x+bw/2,za,sd<0?x-bw/2:x+bw/2+1,zb,Yf,Yf+MR_DROP/2,{s:M.concrete,t:M.concrete,b:M.concrete});   // the step each side
  rail([[x,zb+.25,Y],[xw,zw-.3,Y]])}
 // ---- machines over the hoistways
 const placed=[];
 for(const car0 of o.cars){const g=grp(car0.x,Yf,car0.z),r=car0.slot=='\\'?PI/4:3*PI/4;g.rotation.y=r;const h=new T.Group();h.position.x=1.8;g.add(h);machine(h);   // (the machine's own origin is 1.8 ft off its middle)
  // kept inside the room: where the diagonal machine would reach through a wall it is moved along the floor, clear of the wall faces by 0.1'
  const e=fitIn(g,Yf,x0+.35,z0+.35,x1-.35,z1-.35),car={...car0,x:car0.x+e[0],z:car0.z+e[1]};placed.push(car);g.position.x=car.x;g.position.z=car.z;KIT.take(g);
  W.addPhys(car.x,car.z,3.6,3.4,g.rotation.y,Yf,Yf+9,'machine');
  // its selector beside it (on the side the sheet shows, clear of the columns), facing the machine
  const at=(lx,lz)=>[car.x+lx*Math.cos(r)+lz*Math.sin(r),car.z-lx*Math.sin(r)+lz*Math.cos(r)],hit=p=>(o.cols||[]).some(c=>Math.abs(c[0]-p[0])<2.3&&Math.abs(c[1]-p[1])<2.3)||p[1]>z1-4.5||p[1]<z0+1.2;
  let p=at(1.2,car.sel*4.4);if(hit(p))p=at(1.2,-car.sel*4.4);const dx=car.x-p[0],dz=car.z-p[1],dl=Math.hypot(dx,dz);
  selector(p[0],Yf,p[1],car.no,[dx/dl,dz/dl])}
 // ---- smoke holes with flush gratings
 for(const [x,z] of o.smoke){W.box(x-.5,z-.5,x+.5,z+.5,Yf-.6,Yf-.55,M.grilleBack,S);for(const [a,b,c,d] of [[-.56,-.56,.56,-.5],[-.56,.5,.56,.56],[-.56,-.5,-.5,.5],[.5,-.5,.56,.5]])W.box(x+a,z+b,x+c,z+d,Yf-.33,Yf+.005,M.machineSteel,S);
  for(let k=-4;k<=4;k++)W.box(x-.5,z+k*.11-.012,x+.5,z+k*.11+.012,Yf-.08,Yf+.004,M.machineSteel,S)}
 // ---- along the corridor wall
 for(const [k,x,za] of o.ctrl)controller(x-.95,za,x+.95,zw-.05,Yf,k=='D'?7.6:7.0,k);
 {const [a,b,c,d]=o.cutoff,units=[];for(const [k,x,za] of o.ctrl){if(k=='C')units.push([x,Yf+7.0,(za+zw)/2]);if(k=='C2')units.push([x,Yf+7.0,za+1.2],[x,Yf+7.0,zw-1.2])}
  cutoffRack(a,b,c,d,Yf,units,Y+8.9)}
 // ---- trolley beams over the machines (10" I, hung from the framing), fluorescent strips on chains in two rows
 for(const car of placed){const za=z0+.5,zb=-22.5,yb=Y+8.17;W.box(car.x-.25,za,car.x+.25,zb,yb+.75,yb+.83,M.machine,S);W.box(car.x-.25,za,car.x+.25,zb,yb,yb+.08,M.machine,S);W.box(car.x-.03,za,car.x+.03,zb,yb+.08,yb+.75,M.machine,S);
  for(const z of [za+.4,zb-.4])W.box(car.x-.04,z-.04,car.x+.04,z+.04,yb+.83,Y+SH(f)-SLAB_T-DECK_D,M.machineSteel,S)}
 const hang=(x,z,o)=>{surfaceStrip(x,Y+8.4,z,o,cid,null);for(const s of [-1.6,1.6]){const p=o=='x'?[x+s,z]:[x,z+s];W.box(p[0]-.015,p[1]-.015,p[0]+.015,p[1]+.015,Y+8.4,Y+SH(f)-SLAB_T-DECK_D,M.machineSteel,S)}};   // rods up to the deck (through any beam in the way)
 for(let x=x0+6;x<x1-3;x+=9)hang(x,-20.4,'x');                                                            // over the aisle
 const cx=placed.map(c=>c.x).sort((a,b)=>a-b);for(let i=0;i+1<cx.length;i++)hang((cx[i]+cx[i+1])/2,(z0-23)/2,'z')}   // between the trolley beams
// one Otis DC gearless machine (the colour photo, figs 5.1 / 5.4) in a group at its centre on the machine floor; local x = the shaft
// axis.  A deep cast bedplate on the floor; on it the motor: the great field frame (bolted flanges, ribs, cast feet), the end bell
// with its bearing housing and cap on the outboard end, the commutator end with the brush ring and its cables; the brake on the
// commutator end (drum, two shoe arms standing on the bed, the spring rod and magnet across the top); past the brake the
// traction sheave on its own pedestal bearing, the hoist ropes leaving it both sides down through the rope-hole covers.
const SHEAVE=(()=>{const p=[[.4,-.7],[1.95,-.7],[2.05,-.62]];for(let i=0;i<8;i++){const y=-.55+i*.15;p.push([2.05,y],[1.97,y+.045],[1.97,y+.085],[2.05,y+.13])}p.push([2.05,.62],[1.95,.7],[.4,.7]);return p})();
const FRAME=(()=>{const r=3.3,p=[[0,-1.75],[r-.25,-1.75],[r-.25,-1.62],[r+.12,-1.62],[r+.12,-1.38],[r,-1.38],[r,-.62],[r+.06,-.6],[r+.06,-.5],[r,-.48],[r,.48],[r+.06,.5],[r+.06,.6],[r,.62],[r,1.38],[r+.12,1.38],[r+.12,1.62],[r-.25,1.62]];
 return p.concat([[2.9,1.62],[2.75,1.9],[2.0,2.15],[1.55,2.2],[1.55,2.75],[1.1,2.8],[1.0,3.1],[.55,3.15],[.5,3.3],[0,3.3]])})();   // field frame -> end bell -> bearing housing -> cap
function machine(g){const M=MAT,G=M.machine,S=M.machineSteel,ay=5.4,rx=(geo)=>{geo.rotateZ(-PI/2);return geo};
 // bedplate: a deep cast box with a moulded top edge, cored pockets on its faces, hold-down bolts
 part(g,new T.BoxGeometry(7.6,1.9,6.2),G,-.6,.95,0);part(g,new T.BoxGeometry(7.9,.22,6.5),G,-.6,2.0,0);part(g,new T.BoxGeometry(7.7,.08,6.3),G,-.6,2.15,0);
 for(const sz of [-1,1])for(let k=0;k<3;k++)part(g,new T.BoxGeometry(1.7,1.0,.06),G,-3.1+k*2.5,.95,sz*3.12);
 for(const sz of [-1,1])for(let k=0;k<6;k++){part(g,new T.CylinderGeometry(.11,.11,.1,6),S,-4.0+k*1.36,2.24,sz*2.95)}
 // motor: field frame, flanges and end bell (one lathe), the commutator-end cover, feet, ribs, bolt ring
 part(g,rx(lathe(FRAME,48)),G,.3,ay,0);
 part(g,rx(new T.CylinderGeometry(3.05,3.2,.5,48)),G,-1.7,ay,0);part(g,new T.TorusGeometry(2.75,.07,8,48),M.handleBlack,-2.0,ay,0,0,PI/2);
 for(let k=0;k<16;k++){const a=k/16*2*PI;part(g,rx(new T.CylinderGeometry(.08,.08,.12,6)),S,1.98,ay+Math.sin(a)*3.33,Math.cos(a)*3.33)}
 for(const sz of [-1,1]){part(g,new T.BoxGeometry(3.0,ay-2.2-1.5,.7),G,.3,2.2+(ay-3.7)/2,sz*2.75);part(g,new T.BoxGeometry(3.4,.3,1.4),G,.3,2.35,sz*2.6)}   // feet
 for(const a of [.6,1.2,1.9,2.5])for(const sz of [-1,1])part(g,new T.BoxGeometry(2.6,.12,.25),G,.3,ay+Math.sin(a)*3.36,sz*Math.cos(a)*3.36,a*sz);   // ribs over the top
 // brush cables round the commutator end, the conduit box on top
 for(let k=0;k<4;k++)part(g,new T.TorusGeometry(2.95+k*.06,.035,6,40,PI*1.1),M.handleBlack,-1.95-k*.05,ay,0,0,PI/2,PI*.05+k*.2);
 part(g,new T.BoxGeometry(1.0,.6,.8),G,-.6,ay+3.45,0);part(g,new T.CylinderGeometry(.09,.09,2.6,8),M.conduit,-.6,ay+4.9,.25);
 // brake: drum, the two shoe arms standing on the bed, the shoes, the spring rod and the magnet across the top
 const bx=-3.1;part(g,rx(new T.CylinderGeometry(1.75,1.75,.9,40)),S,bx,ay,0);part(g,rx(new T.CylinderGeometry(.55,.55,1.6,20)),S,bx+.2,ay,0);
 for(const sz of [-1,1]){part(g,new T.BoxGeometry(.5,ay+2.2-2.2,.45),G,bx,2.2+(ay)/2,sz*2.15);part(g,new T.TorusGeometry(1.85,.16,8,20,PI*.45),G,bx,ay,0,0,PI/2,sz>0?-PI*.22:PI*.78)
  part(g,new T.BoxGeometry(.6,.35,.7),G,bx,2.4,sz*2.15)}
 part(g,new T.CylinderGeometry(.06,.06,4.8,10),S,bx,ay+2.3,0,PI/2);for(const sz of [-1,1])part(g,new T.CylinderGeometry(.2,.2,.9,16),S,bx,ay+2.3,sz*1.6,PI/2);
 part(g,new T.BoxGeometry(.9,.9,1.3),G,bx,ay+2.55,0);part(g,new T.CylinderGeometry(.42,.42,.3,20),G,bx,ay+3.1,0);
 // shaft, traction sheave, its pedestal bearing on its own base
 part(g,rx(new T.CylinderGeometry(.42,.42,3.2,20)),S,-4.6,ay,0);
 part(g,rx(lathe(SHEAVE,48)),S,-5.2,ay,0);part(g,rx(new T.CylinderGeometry(.9,.9,1.5,24)),G,-5.2,ay,0);
 part(g,new T.BoxGeometry(.9,ay-.6,1.6),G,-6.35,(ay+.6)/2-.3,0);part(g,rx(new T.CylinderGeometry(.75,.75,1.0,24)),G,-6.35,ay,0);part(g,new T.BoxGeometry(1.6,.6,2.6),G,-6.35,.3,0);
 // hoist ropes off the sheave both sides, down through the rope-hole covers (curb + plate)
 for(const sz of [-1,1]){for(let k=0;k<8;k++){const x=-5.65+k*.13;part(g,new T.CylinderGeometry(.032,.032,ay+.3,6),S,x,(ay-.3)/2,sz*2.0)}
  part(g,new T.BoxGeometry(1.5,.05,.7),S,-5.2,.025,sz*2.0);for(const dx of [-.78,.78])part(g,new T.BoxGeometry(.06,.22,.8),S,-5.2+dx,.11,sz*2.0)}
 // the hold-down tag and the car number stencil on the frame
 part(g,new T.BoxGeometry(.04,.32,.2),M.signWhite,2.0,ay-1.2,-2.7)}
// selector: the tall open steel frame (two channels, the top platform), the relay deck with its contactors and wiring, the car's
// number plate, the driving-tape cover (the round-topped box) at its foot
const TAPE=(()=>{const s=new T.Shape();s.moveTo(-.85,0);s.lineTo(.85,0);s.lineTo(.85,1.1);for(let i=0;i<=12;i++){const a=i/12*PI;s.lineTo(.85*Math.cos(a),1.1+.85*Math.sin(a))}s.lineTo(-.85,0);return s})();
function selector(x,y,z,no,face){const M=MAT,g=grp(x,y,z,face),K=M.handleBlack,h=10.2;
 for(const sx of [-.7,.7]){part(g,new T.BoxGeometry(.2,h,.35),K,sx,h/2,0);part(g,new T.BoxGeometry(.32,.06,.5),M.machineSteel,sx,.03,0)}
 part(g,new T.BoxGeometry(1.8,.12,1.6),K,0,h,.4);for(const sx of [-.85,.85])part(g,new T.CylinderGeometry(.04,.04,1.2,8),M.machineSteel,sx,h+.6,.4);part(g,new T.BoxGeometry(1.8,.06,.06),M.machineSteel,0,h+1.2,1.2);
 for(const y of [1.2,3.4,5.6,7.8])part(g,new T.BoxGeometry(1.6,.14,.2),K,0,y,.1);
 part(g,new T.BoxGeometry(1.3,3.6,.12),M.cabinet,0,4.9,.25);
 for(let r=0;r<7;r++)for(let c=0;c<3;c++){const yy=3.4+r*.5,xx=-.42+c*.42;part(g,new T.BoxGeometry(.28,.3,.18),K,xx,yy,.38);part(g,new T.BoxGeometry(.2,.06,.04),M.panelGray,xx,yy+.1,.48)}
 for(let k=0;k<5;k++)part(g,new T.CylinderGeometry(.025,.025,5.5,6),M.signWhite,-.62+k*.05,5.4,.35);
 const k='car:'+no;if(!MAT[k])texMat(k,canvasTex(96,96,(c,W_,H_)=>{c.fillStyle='#141414';c.fillRect(0,0,W_,H_);c.fillStyle='#f4f2ea';c.textAlign='center';fitFont(c,String(no),60,'bold',W_*.8);c.fillText(String(no),W_/2,H_*.7)}));
 part(g,new T.BoxGeometry(.9,1.2,.3),K,.55,5.3,.55);lbox(g,.36,.36,.004,.55,5.6,.705,MAT[k]);
 part(g,xt(TAPE,.55,.03),K,0,0,1.3);part(g,new T.BoxGeometry(.12,4.0,.12),M.machineSteel,-.4,2.0,.8);
 KIT.take(g);W.addPhys(x,z,1.0,1.0,0,y,y+h,'machine')}
// a free-standing motion control panel / relay panel / dispatching panel (Otis, fig 5.4): a row of tall dark enamel cabinets with
// its long side across the room on a plinth, doors on both long faces with recessed handles, louvers top and bottom, a ventilated
// top, the name plate.  kind: C controller, C2 double controller, R relay, D dispatching
function controller(x0,z0,x1,z1,y0,h,kind){const M=MAT,g=grp((x0+x1)/2,y0,(z0+z1)/2),w=x1-x0,d=z1-z0,n=Math.max(2,Math.round(d/2.2)),E=M.ctrlEnamel;
 part(g,new T.BoxGeometry(w-.12,.33,d-.12),M.handleBlack,0,.165,0);part(g,new T.BoxGeometry(w,h-.55,d),E,0,.33+(h-.55)/2,0);
 part(g,new T.BoxGeometry(w+.08,.1,d+.08),E,0,h-.17,0);part(g,new T.BoxGeometry(w-.3,.12,d-.3),E,0,h-.06,0);for(let k=0;k<Math.floor(d/.4);k++)part(g,new T.BoxGeometry(w-.4,.03,.06),M.handleBlack,0,h,-d/2+.3+k*.4);
 for(const s of [-1,1])for(let i=0;i<n;i++){const zc=-d/2+(i+.5)*d/n,dw=d/n-.05,X=s*(w/2);
  part(g,new T.BoxGeometry(.03,h-.75,dw),E,X+s*.015,.33+(h-.75)/2+.05,zc);                                                        // door
  for(const yy of [.5,h-.75])part(g,new T.BoxGeometry(.035,.04,dw),M.handleBlack,X+s*.03,yy,zc);                                    // its edges
  part(g,new T.BoxGeometry(.05,.5,.1),M.steel,X+s*.05,3.4,zc+dw/2-.22);part(g,new T.BoxGeometry(.06,.12,.12),M.steel,X+s*.06,3.6,zc+dw/2-.22);   // handle
  for(let k=0;k<7;k++){part(g,new T.BoxGeometry(.04,.05,dw-.6),M.handleBlack,X+s*.035,.65+k*.12,zc);part(g,new T.BoxGeometry(.04,.05,dw-.6),M.handleBlack,X+s*.035,h-1.6+k*.12,zc)}
  if(i==0){part(g,new T.BoxGeometry(.035,.2,.7),M.brass,X+s*.035,h-1.95,zc);if(kind!='C')part(g,new T.BoxGeometry(.035,.28,1.0),M.signWhite,X+s*.035,h-2.4,zc)}}
 KIT.take(g);W.addPhys((x0+x1)/2,(z0+z1)/2,w/2,d/2,0,y0,y0+h,'cabinet')}
// remote cut-off switches: a row of fused disconnects on a strut rack against the wall (operating handles on their sides)
// remote cut-off switches: a row of fused disconnects on a strut rack against the wall; a conduit up from each into the wide pull
// box on the wall over them; from the pull box one conduit per car up to the ceiling run and along it to that car's controller,
// dropping into its top.  units: [x, z (top centre of each controller)], yc = the height of the ceiling run
function cutoffRack(x0,z0,x1,z1,y0,units,yc){const M=MAT,g=grp(0,y0,0),n=units.length,s=(x1-x0)/n,zb=z1-.05;
 for(const x of [x0+.2,x1-.2])part(g,new T.BoxGeometry(.14,5.3,.14),M.machineSteel,x,2.65,zb-.1);for(const y of [2.6,5.2])part(g,new T.BoxGeometry(x1-x0,.14,.14),M.machineSteel,(x0+x1)/2,y,zb-.1);
 part(g,new T.BoxGeometry(x1-x0+.2,.9,.45),M.panelGray,(x0+x1)/2,7.25,zb-.225);part(g,new T.BoxGeometry(x1-x0+.1,.8,.02),M.conduit,(x0+x1)/2,7.25,zb-.46);   // pull box + its cover
 for(let i=0;i<n;i++){const x=x0+(i+.5)*s;part(g,new T.BoxGeometry(s*.7,1.9,.75),M.panelGray,x,4.0,zb-.55);part(g,new T.BoxGeometry(.08,.6,.12),M.handleBlack,x+s*.35+.04,4.1,zb-.5);
  part(g,new T.BoxGeometry(s*.5,.14,.03),M.signWhite,x,4.75,zb-.94);part(g,new T.CylinderGeometry(.06,.06,1.85,10),M.conduit,x,5.87,zb-.45)}
 KIT.take(g);W.addPhys((x0+x1)/2,(z0+z1)/2,(x1-x0)/2,(z1-z0)/2,0,y0,y0+5.3,'cabinet');
 // the runs: up out of the pull box, out along the ceiling (each at its own offset from the wall), down into the controller
 units.slice().sort((a,b)=>Math.abs(a[0]-(x0+x1)/2)-Math.abs(b[0]-(x0+x1)/2)).forEach(([ux,uy,uz],i)=>{const x=x0+(i+.5)*s,zr=zb-.3-i*.22,y=yc-i*.0;
  pipeRun([[x,y0+7.7,zb-.22],[x,y,zb-.22],[x,y,zr],[ux,y,zr],[ux,y,uz],[ux,uy,uz]],.06,M.conduit)})}
// a conduit through points (straight runs, a ball at each bend)
function pipeRun(pts,r,m){const g=grp(0,0,0);for(let i=0;i+1<pts.length;i++){const a=new T.Vector3(...pts[i]),b=new T.Vector3(...pts[i+1]),L=a.distanceTo(b);if(L<.01)continue;
  const k=part(g,new T.CylinderGeometry(r,r,L,10),m);k.position.copy(a).add(b).multiplyScalar(.5);k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
  if(i>0)part(g,new T.SphereGeometry(r*1.25,10,8),m,a.x,a.y,a.z)}KIT.take(g)}
