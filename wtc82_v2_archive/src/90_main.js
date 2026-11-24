// ---------------------------------------------------------------------------------------------------------------
// MAIN LOOP + the QA hook (#qa in the URL).
// ---------------------------------------------------------------------------------------------------------------
PLAZA.build();PB.build();WTC4.build();HOTEL.build();   /* (round 078: the plaza, 4 / 5 / 6 WTC, 3 WTC and the North Bridge -- before the flush: the pylons and railings are KIT's) */
ESC.init();W.flush();KIT.flush();
TOWER2.build();   /* (round 075: 2 WTC -- a copy of the skin just built) */
DAY.build();      /* (round 076: the aircraft, the holes, the fire -- 34_day.js) */
DMG.build();      /* (round 076b: inside 1 WTC after the impact -- 35_damage.js) */
COL.build();      /* (round 077: the collapses -- 36_collapse.js; after everything is built: it splits the towers' meshes and patches their materials) */
for(const d of DOORS)doorClearance(d);
VIS.init();
// (round 072, the user: "move spawn to under the carport at the front doors of 1wtc"; "Make sure the experience starts at 8:00 A.M., Tuesday, September 11th, 2001")
// the start: on the walk under the carport, facing the west entrance's doors.  The 82nd floor's elevator lobby stays the 8 key's place (SPAWN)
const START={x:-109,y:BASE.Y1,z:-5,yaw:-PI/2};   /* (facing the swinging pair at z -5) */P.x=START.x;P.z=START.z;P.y=START.y;P.yaw=START.yaw;
const LREADY=LIGHT.bakeAll(scn);   /* (round 074: after the start is set -- the light of the layer you start in is traced first, the rest in the background; 074b: with
   worker threads, a promise -- the first frame waits for it) */
const DIAL=$('dial');let clk=8*3600,clkDay=0,clkJump=0,last=performance.now();   // clkJump: the clock dragged since the last frame (s, signed); clkDay: days from Tuesday 11 September 2001
// the date under the clock: it keeps up with the clock both ways (run past midnight, or drag back before the 11th)
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MONS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const dateTxt=()=>{const d=new Date(Date.UTC(2001,8,11)+clkDay*86400000);return DAYS[d.getUTCDay()]+', '+MONS[d.getUTCMonth()]+' '+d.getUTCDate()+', '+d.getUTCFullYear()};
const clkAdd=d=>{const t=clkDay*86400+clk+d;clkDay=Math.floor(t/86400);clk=t-clkDay*86400};
const hms=t=>{t=Math.floor(t);const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=t%60;return(h<10?'0':'')+h+':'+(m<10?'0':'')+m+':'+(s<10?'0':'')+s};
// the clock: drag it left / right (or scroll over it) to set the time -- ten seconds a pixel, ten seconds a notch (round 077b, the user: "time scrubber
// should be in 10sec increments not minute"); the daylight follows it: dawn 6:45-7:00,
// dusk 18:45-19:00 (the user), night a faint city glow; the sky's colour with it
{const C=$('clock');C.style.pointerEvents='auto';C.style.cursor='ew-resize';C.style.userSelect='none';C.title='drag left / right to change the time';let dx=null;
 const set=d=>{clkAdd(d);clkJump+=d};   // (the batteries run on this clock: a drag drains / recharges them -- the user, 2026-11-13)
 C.addEventListener('mousedown',e=>{e.stopPropagation();e.preventDefault();dx=e.clientX;try{document.exitPointerLock()}catch(_){}});
 addEventListener('mousemove',e=>{if(dx==null)return;set((e.clientX-dx)*10);dx=e.clientX});addEventListener('mouseup',()=>{dx=null});
 let wa=0;C.addEventListener('wheel',e=>{e.preventDefault();wa+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?40:1);while(Math.abs(wa)>=40){const k=Math.sign(wa);wa-=40*k;set(10*k)}},{passive:false});
 C.addEventListener('touchstart',e=>{e.stopPropagation();dx=e.touches[0].clientX},{passive:true});C.addEventListener('touchmove',e=>{if(dx==null)return;set((e.touches[0].clientX-dx)*60);dx=e.touches[0].clientX},{passive:true});C.addEventListener('touchend',()=>{dx=null})}
const SKY0=new T.Color(0x8fb4d8),SKY_D=new T.Color(0x8fb4d8),SKY_N=new T.Color(0x0b1220),SKY_T=new T.Color(0xe39a6b);let dayK=-1;
// (round 076) killed: Reset -- back to 8:00 at the start, the clock running
DAY.hooks.hms=hms;DAY.hooks.reset=()=>{clk=8*3600;clkDay=0;clkJump=0;P.x=START.x;P.y=START.y;P.z=START.z;P.yaw=START.yaw;P.pit=0;P.god=false;P.vy=0;P.started=true;last=performance.now()};
function daylight(){const h=clk/3600,r=(a,b)=>Math.min(1,Math.max(0,(h-a)/(b-a))),k=h<12?r(6.75,7):1-r(18.75,19),K_=.05+.95*k;
 if(Math.abs(K_-dayK)<.002)return;dayK=K_;LIGHT.setDay(K_);const tw=Math.max(0,1-Math.abs(k-.5)*2);scn.background.copy(SKY_N).lerp(SKY_D,k).lerp(SKY_T,tw*.45);SKY0.copy(scn.background);GLASSU.uSky.value.copy(scn.background);GLASSU.uHz.value.copy(scn.background).lerp(new T.Color(1,1,1),.35*k);GLASSU.uGnd.value.setRGB(.05+.3*k,.055+.32*k,.06+.33*k)}
function frame(dt){if(P.started)clkAdd(dt);const gdt=(P.started?dt:0)+clkJump;clkJump=0;DAY.step(dt,clkDay*86400+clk);DMG.step(clkDay*86400+clk);COL.step(clkDay*86400+clk);/* gdt: game-clock time this frame */daylight();ELEV.step(dt);ESC.step(dt);BASE.step(dt);LOBBY.step(dt);STARTER.step(dt);stepPlayer(dt);stepDoors(dt);stepPanels(dt);ELEC.step(dt);stepFixtures(dt);stepCalls(dt);FA.step(dt);POWER.step(gdt);if(MP)MP.step(dt);VIS.step();TOWER2.step();PLAZA.step(clkDay*86400+clk);PB.step();LIGHT.doors();LIGHT.eye(dt);
 {const k=P.god?0:P.bobA*(P.crouch>.5?.6:1),by=Math.sin(2*P.bob)*.045*k,bx=Math.sin(P.bob)*.028*k;   // subtle view bob
  cam.position.set(P.x+Math.cos(P.yaw)*bx,P.y+(P.god?0:EYE())+by,P.z-Math.sin(P.yaw)*bx);cam.rotation.set(P.pit,P.yaw,0);DAY.eye()}
 const it=P.god?null:pickTarget(),d=P.god||it?null:nearDoor();const U=TOUCH_UI?'USE · ':'Click · ',t=it?U+it.label():d?(jammed(d)?'jammed -- it will not move':d.lock&&!(d.tgt>0)?'locked · '+d.lock:d.tgt>0?U+'close':U+'open'):'';if(t!=tipTxt){tipTxt=t;tipEl.textContent=t;tipEl.style.opacity=t?1:0}
 $('clock').firstChild.nodeValue=hms(clk);{const dt_=dateTxt();if($('date').textContent!==dt_)$('date').textContent=dt_}DIAL.setAttribute('transform','rotate('+(P.yaw*180/PI).toFixed(1)+')');$('loc').textContent=(P.god?'GOD MODE · ':'')+where(P.x,P.y,P.z)}
function loop(){requestAnimationFrame(loop);const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;frame(dt);AUD.listen();ren.render(scn,cam)}
{const tp=$('tip');tp.textContent='Lighting\u2026';LREADY.then(()=>{tp.textContent='';last=performance.now();loop()})}   /* (round 074b: the first frame once the light of the place you start in is traced) */
if(/[#&]qa\b/.test(location.hash))window.__qa={
 set(o){P.started=true;$('intro').style.display='none';for(const k of ['x','y','z','yaw','pit'])if(o[k]!=null)P[k]=o[k];if(o.god!=null)P.god=o.god;if(o.clk!=null)clk=o.clk;if(o.day!=null)clkDay=o.day;return 1},
 frames(n,r){for(let i=0;i<n;i++)frame(1/30);if(r){cam.position.set(P.x,P.y+(P.god?0:EYE()),P.z);cam.rotation.set(P.pit,P.yaw,0);ren.render(scn,cam)}},
 tm(x,z){const ox=P.x,oz=P.z;const L=Math.hypot(x-ox,z-oz);P.yaw=Math.atan2(-(x-ox),-(z-oz));keys.KeyW=1;const n=Math.max(1,Math.ceil(L/(4.4/30)));for(let i=0;i<n;i++){frame(1/30);if(Math.hypot(P.x-x,P.z-z)<.12)break}keys.KeyW=0;return Math.hypot(P.x-x,P.z-z)<.3},
 use(){useAct();for(let i=0;i<45;i++)frame(1/30)},POWER,INTER,LIGHT,pick:()=>pickTarget(),
 state(){return{x:P.x,y:P.y,z:P.z,yaw:P.yaw,god:P.god}},
 W,VIS,ELEV,ESC,DOORS,WALLS,DYN,TOWER2,SITE,DAY,FA,DMG,COL,LU,POWER,PLAZA,PB,WTC4,HOTEL,stats:()=>W.stats(),scn,cam,ren,circleOBB,groundAt,blockedAt};
