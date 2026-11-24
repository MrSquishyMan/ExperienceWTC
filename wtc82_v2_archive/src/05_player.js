// ---------------------------------------------------------------------------------------------------------------
// PLAYER: a vertical capsule r 0.75', 5'-10" tall (3'-8" crouched), eye 5'-5".  Walks on whatever solid is under
// him (steps up to 1.6'), falls under gravity, is pushed out of anything that overlaps his body.
// Input: keyboard + mouse (pointer lock), or touch (left half = move stick, right half = look, buttons).
// Shift = hold to sprint (seated: stand up), Ctrl = crouch on / off.  Use a chair to sit in it.  G = god mode (fly, no collision) -- temporary, for review.
// ---------------------------------------------------------------------------------------------------------------
const P={x:0,z:0,y:0,yaw:0,pit:0,vy:0,r:.75,crouch:0,crouchOn:false,god:false,started:false,bob:0,bobA:0};
const keys={},TJ={f:0,s:0},USE={held:false};   // USE.held: the use button (left mouse while the pointer is locked / touch USE) is down
const BODY=()=>P.crouch>.5?3.7:5.85,EYE=()=>P.seat?P.seat.h+2.3:5.42-2.2*P.crouch;   // (seated: over the seat)
addEventListener('keydown',e=>{if(e.code=='Space'||e.code.startsWith('Arrow'))e.preventDefault();keys[e.code]=1;
 if(e.code=='KeyE'&&!e.isTrusted&&!e.repeat){USE.held=true;useAct()}                    // (the touch USE button)
 if(e.code=='ControlLeft'||e.code=='ControlRight'){e.preventDefault();if(!e.repeat)P.crouchOn=!P.crouchOn}
 if(e.code=='KeyG'){if(P.aerial){aerial(false);return}P.god=!P.god;P.vy=0;if(!P.god){const g=groundAt(P.x,P.z,P.y+2,P.r);if(g>-1e8)P.y=g}}
 if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){const h=HOT[e.code];if(h)goPlace(h());else if(e.code=='KeyV')aerial(!P.aerial)}});
// ---- hot keys (the user, 2026-11-15): 1 outside the main doors of Tower 1 (the West Street entrance), 2 inside the plaza level's entry doors, 3 the fire command
//      center; 7 the 78th floor sky lobby, 8 the 82nd floor elevator lobby, 9 the roof stair; G god mode; V the aerial view -- fixed, from the north-east at the
//      78th floor's level, far enough to take the tower in (V or G again: back where you were).  A place is [x, z, a height to find the floor under, yaw]
const HOT={Digit1:()=>[-109,-5,10,-PI/2]   /* (round 072: under the carport, the start -- x -124 is the driveway now) */,Digit2:()=>[90,0,32,PI/2],Digit3:()=>[-83.9,-99.0,10,PI],Digit7:()=>[-45,-15.6,FY(78)+2,-PI/2],Digit8:()=>[SPAWN.x,SPAWN.z,SPAWN.y+2,SPAWN.yaw],Digit9:()=>[-59.5,1.5,FY(110)+11,PI/4]};
for(const k of [1,2,3,7,8,9])HOT['Numpad'+k]=HOT['Digit'+k];
const AER={x:1250,z:-1250,yaw:2.3562,pit:-.04};let AER0=null;
function goPlace([x,z,yh,yaw]){if(P.aerial){P.aerial=false;AER0=null}if(P.seat)FURN.stand();const g=groundAt(x,z,yh,P.r);P.god=false;P.x=x;P.z=z;P.y=g>-1e8?g:yh-2;P.yaw=yaw;P.pit=0;P.vy=0;P.crouchOn=false;P.crouch=0}
function aerial(on){if(on&&!P.aerial){if(P.seat)FURN.stand();AER0={x:P.x,y:P.y,z:P.z,yaw:P.yaw,pit:P.pit,god:P.god};P.aerial=true;P.god=true;P.vy=0}
 else if(!on&&P.aerial){P.aerial=false;if(AER0)Object.assign(P,AER0);AER0=null;P.vy=0}}
addEventListener('keyup',e=>{keys[e.code]=0;if(e.code=='KeyE'&&!e.isTrusted)USE.held=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
const el=ren.domElement;let lock=false,drag=false;
document.addEventListener('pointerlockchange',()=>lock=document.pointerLockElement==el);
el.addEventListener('mousedown',e=>{if(e.button!=0)return;if(P.started&&lock){USE.held=true;useAct();return}drag=true;if(P.started&&!lock)try{const pr=el.requestPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}});   // left button: use (the first click only takes the pointer)
addEventListener('mouseup',e=>{if(e.button==0){USE.held=false;drag=false}});el.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(lock||drag){P.yaw-=(e.movementX||0)*.0023;P.pit=Math.max(-1.45,Math.min(1.45,P.pit-(e.movementY||0)*.0023))}});
$('intro').addEventListener('click',()=>{$('intro').style.display='none';P.started=true;try{const pr=el.requestPointerLock();if(pr&&pr.catch)pr.catch(()=>{})}catch(e){}});
// ---- touch
const TOUCH_UI=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;
if(TOUCH_UI){
 $('touch').style.display='block';$('hint').style.display='none';
 const stick=$('tstick'),knob=$('tknob'),R=46;let sId=null,sx=0,sy=0,lId=null,lx=0,ly=0;
 const kd=c=>dispatchEvent(new KeyboardEvent('keydown',{code:c})),ku=c=>dispatchEvent(new KeyboardEvent('keyup',{code:c}));
 for(const b of document.querySelectorAll('#tbtns button')){const c=b.dataset.k;
  b.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();kd(c);if(b.dataset.t)b.classList.toggle('on',P.crouchOn);else b.classList.add('on')},{passive:false});
  const up=e=>{e.preventDefault();ku(c);if(!b.dataset.t)b.classList.remove('on')};b.addEventListener('touchend',up,{passive:false});b.addEventListener('touchcancel',up,{passive:false})}
 el.addEventListener('touchstart',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.clientX<innerWidth*.45&&sId===null){sId=t.identifier;sx=t.clientX;sy=t.clientY;stick.style.display='block';stick.style.left=sx+'px';stick.style.top=sy+'px';knob.style.transform=''}else if(lId===null){lId=t.identifier;lx=t.clientX;ly=t.clientY}}},{passive:false});
 el.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===sId){let dx=t.clientX-sx,dy=t.clientY-sy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d}knob.style.transform='translate('+dx+'px,'+dy+'px)';const dz=v=>Math.abs(v)<.15?0:v;TJ.f=dz(-dy/R);TJ.s=dz(dx/R)}
  else if(t.identifier===lId){P.yaw-=(t.clientX-lx)*.0045;P.pit=Math.max(-1.45,Math.min(1.45,P.pit-(t.clientY-ly)*.0045));lx=t.clientX;ly=t.clientY}}},{passive:false});
 const end=e=>{for(const t of e.changedTouches){if(t.identifier===sId){sId=null;TJ.f=TJ.s=0;stick.style.display='none'}if(t.identifier===lId)lId=null}};el.addEventListener('touchend',end);el.addEventListener('touchcancel',end);
 $('intro').addEventListener('touchend',e=>{e.preventDefault();$('intro').click()},{passive:false})}

// ---- doors: the nearest leaf in front of the player within reach
// the door the player is looking at: the view ray onto its leaf (wherever it stands), within reach
function nearDoor(){const o=cam.position,cp=Math.cos(P.pit),dv=[-Math.sin(P.yaw)*cp,Math.sin(P.pit),-Math.cos(P.yaw)*cp];let best=null,bt=4.5;
 const hit=(px,pz,nx,nz,ux,uz,hw,y0,y1)=>{const dn=dv[0]*nx+dv[2]*nz;if(Math.abs(dn)<.03)return;const t=((px-o.x)*nx+(pz-o.z)*nz)/dn;if(t<.15||t>=bt)return;
  const hx=o.x+dv[0]*t,hy=o.y+dv[1]*t,hz=o.z+dv[2]*t;if(Math.abs((hx-px)*ux+(hz-pz)*uz)>hw||hy<y0||hy>y1)return;return t};
 for(const d of DOORS){if(Math.abs(d.y0-P.y)>3||Math.hypot(d.o.cx-P.x,d.o.cz-P.z)>7)continue;const q=d.o,c=d.col;
  const t=hit(c.cx,c.cz,c.s,c.c,c.c,-c.s,c.hx+.1,c.y0,c.y1);if(t!=null&&t<bt){bt=t;best=d}}   // (the leaf itself, open or shut: not the empty opening -- the user)
 return best}
function useAct(){if(P.god)return;const it=pickTarget();if(it){it.use();if(MP)MP.sent('use',INTER.indexOf(it));return}const d=nearDoor();if(!d)return;doorAct(d,P.yaw);if(MP)MP.sent('door',DOORS.indexOf(d),P.yaw)}
// a door opened / closed by a player looking along yaw (also another player's, from 95_mp.js)
// (round 076b, the user: "random doors will jam and not open. that's not limited to or from any doors in the building. that sway really messed things up inside")
// -- a door jammed (from its time on the day's clock, 35_damage.js) does not move either way: the latch rattles, the leaf thumps in its frame
const jammed=d=>d.jamAt!=null&&typeof clk=='number'&&clkDay*86400+clk>=d.jamAt;
function doorAct(d,yaw){if(jammed(d)){const p=new T.Vector3(d.cx,d.y0+3.2,d.cz);AUD.click(p);AUD.door(false,p);return}
 if(d.lock&&!(d.tgt>0)){AUD.click(new T.Vector3(d.cx,d.y0+3.2,d.cz));return}   /* (round 073: a door kept locked -- what is beyond it is not built) */
 const open=d.tgt>0?0:1,L=d.pair?[d,d.pair]:[d];
 // a double-acting pair opens away from the player: toward the side he is looking at
 if(open&&d.o.both&&L.every(q=>q.ang==0)){const s=(-Math.sin(yaw)*d.o.uz+Math.cos(yaw)*d.o.ux)>=0?1:-1;for(const q of L){setSwing(q,s);doorClearance(q)}}
 for(const q of L){q.tgt=open?q.max:0;if(open)q.lev=.45}if(open)AUD.door(true,new T.Vector3(d.cx,d.y0+3.5,d.cz))}   // (the close sound plays when the leaf lands)
const tipEl=$('tip');let tipTxt='';

// ---- per-frame update
function stepPlayer(dt){
 if(P.aerial){P.x=AER.x;P.y=FY(78);P.z=AER.z;P.yaw=AER.yaw;P.pit=AER.pit;return}   // the aerial view is fixed: nothing moves or turns it
 const f=Math.max(-1,Math.min(1,(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+TJ.f)),s=Math.max(-1,Math.min(1,(keys.KeyD?1:0)-(keys.KeyA?1:0)+TJ.s));
 if(keys.ArrowLeft)P.yaw+=dt*1.6;if(keys.ArrowRight)P.yaw-=dt*1.6;
 if(P.seat){if(keys.ShiftLeft||keys.ShiftRight||Math.abs(TJ.f)+Math.abs(TJ.s)>.3||P.god)FURN.stand();else{const q=P.seat;P.x=q.x;P.z=q.z;P.y=q.y;P.vy=0;P.bobA=0;return}}   // seated (25_furn): Shift / the stick stands him up
 const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
 const run=keys.ShiftLeft||keys.ShiftRight;
 if(P.god){const v=(run?220:45)*dt;P.x+=(-sy*Math.cos(P.pit)*f+cy*s)*v;P.z+=(-cy*Math.cos(P.pit)*f-sy*s)*v;P.y+=(Math.sin(P.pit)*f+(keys.Space?1:0)-(keys.KeyC?1:0))*v;return}
 const want=P.crouchOn?1:0;
 if(!want&&P.crouch>0&&blockedAt(P.x,P.z,P.y,P.r,5.85)){}else P.crouch+=(want-P.crouch)*Math.min(1,dt*9);   // can't stand up under something low
 const sp=P.crouch>.5?2.6:(run?9.5:5.0);let nx=P.x+(-sy*f+cy*s)*sp*dt,nz=P.z+(-cy*f-sy*s)*sp*dt;
 const rc=ELEV.aboard();[nx,nz]=resolve(nx,nz,P.y,P.r,BODY(),!!rc);
 // ground: step up onto anything within STEP, otherwise fall
 const g=rc?rc.y:groundAt(nx,nz,P.y,P.r);   // (riding a moving car: its floor, whatever slab it is passing)
 if(g>-1e8&&g>P.y-.01&&g<=P.y+STEP&&P.vy<=0){P.y=g;P.vy=0}
 else if(g>-1e8&&P.vy==0&&g>=P.y-1.0){P.y=g}                         // walking down a step: stay on the ground
 else{P.vy-=32*dt;let ny=P.y+P.vy*dt;if(g>-1e8&&ny<=g){ny=g;P.vy=0}P.y=ny}
 if(keys.Space&&P.vy==0&&P.crouch<.3&&g>-1e8&&Math.abs(P.y-g)<.01)P.vy=9.5;
 // view bob: one cycle per two strides, only while walking on the ground; fades in and out with speed
 const moved=Math.hypot(nx-P.x,nz-P.z);P.bobA+=((P.vy==0&&moved>1e-3?Math.min(1,moved/dt/5):0)-P.bobA)*Math.min(1,dt*6);P.bob+=moved*PI/2.6;
 if(P.vy==0&&Math.floor(P.bob/PI)!=Math.floor((P.bob-moved*PI/2.6)/PI))AUD.step(surfaceAt(nx,P.y,nz));   // a footstep at each stride
 P.x=nx;P.z=nz;
 if(P.y<-400){const S_=typeof START!='undefined'?START:SPAWN;P.y=S_.y;P.x=S_.x;P.z=S_.z;P.vy=0}   // fell out of the world: back to the start
}
function stepDoors(dt){for(const d of DOORS){if(jammed(d))continue;   /* (round 076b: a jammed leaf stays where it stuck) */
  if(d.lev>0){d.lev=Math.max(0,d.lev-dt);const a=.55*Math.sin(Math.min(1,(.45-d.lev)/.45)*PI);for(const l of d.levers)l.rotation.z=a;for(const p of d.pads)p.g.position.z=p.f*(LT/2-a*.11)}   // the levers turn down and back as it opens
  if(d.o.panic){if(d.tgt>0&&d.ang==d.tgt){d.hold=(d.hold||0)+dt;if(d.hold>2.5){d.hold=0;d.tgt=0}}else d.hold=0}   // exit doors: the closer pulls them shut after 2.5 s (it waits while you stand in the way)
  if(d.closing&&d.ang==0){d.closing=false;AUD.door(false,new T.Vector3(d.cx,d.y0+3.5,d.cz))}
  if(d.ang!=d.tgt){if(d.tgt==0&&d.ang>0)d.closing=true;const v=dt*1.9;d.ang=d.ang<d.tgt?Math.min(d.tgt,d.ang+v):Math.max(d.tgt,d.ang-v);
  // a leaf never swings into the player: stop where it would touch him
  const sv=d.ang;leafPose(d);if(circleOBB(P.x,P.z,P.r,d.col)&&!P.god&&Math.abs(P.y-d.y0)<3){d.ang=sv-(d.tgt>sv?v:-v);d.tgt=d.ang;leafPose(d)}}}}
let SPAWN={x:0,y:0,z:0,yaw:0};
