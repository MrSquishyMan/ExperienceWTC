// ---------------------------------------------------------------------------------------------------------------
// ELEVATORS (O&M Manual No. 20 (1986) for how they ran; BOCA / Merritt & Harris 2000 for what served what after the 1990s
// modernization; A-AB-220..225 for the cars and fixtures; L-A-11 / 13 / 14 for the hoistways)
//   Zone III Bank A  PE 75-80: 78 (sky lobby) - 86 (PE 78 / 79 also 77, 79), 3,500 lb at 500 FPM; banks B (PE 81-86: 78, 87-93),
//                    C (PE 87-92: 78, 94-100), D (PE 93-98: 78, 101-107) -- all parked at 78, their recall (designated) floor
//   shuttles         PE 12-16, 18-23: 1 (concourse) and 78, 10,000 lb at 1,600 FPM; CE 17 (zone II service car in the express
//                    bank): B1, 1, 44-74, 78.  Their cabs as CE 6's with verde marble panels, one entrance (wtc_elevators.xlsx, Manual 20)
//   CE 6             combination car (107 restaurant passenger / zone III freight): rear B1, 1, 3, 4, 5, 44, 75, 77-107,
//                    front 1 + 107; 10,000 lb at 1,600 FPM
//   FE 50            freight: B6, B4-B1, 1 (concourse)-7, 9-108 (B5 and 8 not served); 6,000 lb at 1,200 FPM
// Every car's buttons are all there; only the floors that are built (where the car has an entrance) take it anywhere.  A car is
// a controlled object on its hoistway's line (no physics of its own): it carries whoever stands in it.  While you ride with the
// doors shut only the car is drawn (VIS).
//   hall      the station's up / down call -> the bank assigns the car that gets there soonest; the ring stays lit until a car
//             answers; as it lands the hall lantern lights (upper white = going up, lower red = going down) and chimes (once
//             up, twice down)
//   car       floor buttons (lit red while registered), DOOR OPEN / CLOSE, the alarm bell, STOP (push to stop, pull to run);
//             the red LED position indicator over the door (arrow while moving); the electronic beep as the doors open and
//             before they close; the doors reopen on anyone in the doorway
//   Phase I   a smoke detector in an elevator lobby / service room (E: test) recalls every car serving that floor to its
//             lower terminal -- until the sky lobby and the lower floors are built, the lowest floor it can reach -- where it
//             stands with its doors open; hall and car calls are dead.  Cleared when the alarm is reset at that floor's panel
//             (the sky lobby's DR OPEN / RESET keyswitch comes with 78)
//   Phase II  the firemen's keyswitch in the car (ON): car calls only; the doors move only while DOOR OPEN / CLOSE is held
//             (let go before they finish and they go back); CALL CANCEL clears the calls; OFF with the doors open -> Phase I
//   starter   ELEV.status(): for the starter's panels (the 78 sky lobby's, the Concourse's -- built with those floors): each
//             car's floor, direction, target, the waiting hall calls, express running, and the trouble dots (STOP pushed, a
//             car delayed, out of service)
// ---------------------------------------------------------------------------------------------------------------
let ELEV_OUT=false;   // (round 076b) every car out of service after 8:46:40 -- 35_damage.js
const ELEV=(()=>{
 const LAND=FY;                                                                // the car's floor at landing f (the Tower A floor table)
 const NAME=f=>f<1?'B'+(-f):String(f),rng=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r};
 const P_=(a,b)=>rng(a,b).map(n=>'PE '+n);
 const G={A:{name:'ZONE III BANK A',cars:P_(75,80),floors:rng(77,86),fpm:500,acc:3.2,type:'local',park:78,home:78},
  B:{name:'ZONE III BANK B',cars:P_(81,86),floors:[78].concat(rng(87,93)),fpm:800,acc:3.6,type:'local',park:78,home:78},
  C:{name:'ZONE III BANK C',cars:P_(87,92),floors:[78].concat(rng(94,100)),fpm:800,acc:3.6,type:'local',park:78,home:78},
  D:{name:'ZONE III BANK D',cars:P_(93,98),floors:[78].concat(rng(101,107)),fpm:1000,acc:3.8,type:'local',park:78,home:78},
  SHW:{name:'EXPRESS 1-78 (PE 12-16)',cars:P_(12,16),floors:[1,78],fpm:1600,acc:4,type:'shuttle',park:78},   // the shuttles: two banks, each answering only its own
  SHE:{name:'EXPRESS 1-78 (PE 18-23)',cars:P_(18,23),floors:[1,78],fpm:1600,acc:4,type:'shuttle',park:78},   // stations (the west / east side of the main corridor)
  CE17:{name:'CE 17',cars:['CE 17'],floors:[-1,1].concat(rng(44,74),[78]),fpm:1600,acc:4,type:'shuttle',park:78},
  CE6:{name:'CE 6',cars:['CE 6'],floors:[-1,1,3,4,5,44,75].concat(rng(77,107)),fpm:1600,acc:4,type:'combo',park:107},
  J:{name:'SUB-GRADE J-1 - J-3',cars:['J1','J2','J3'],floors:[-6,-5,-4,-3,-2,-1,1],fpm:250,acc:2.6,type:'local',sub:true,park:1,home:1},   // (round 073) L-J-2; Manual 20 p. 2-25
  FE50:{name:'FE 50',cars:['FE 50'],floors:[-6,-4,-3,-2,-1].concat(rng(1,7),rng(9,108)),fpm:1200,acc:4,type:'freight',park:88}};
 const cars=[];
 // ---- a car (its cab, entrances, panels: CAB)
 // (phase 3, the lobby: an entrance on the far side of the hoistway from the car's front is a REAR entrance -- the shuttles' and CE 6's at the concourse, CE 17's on
 //  the lobby's north face; the cab's far doors work it.  Where a floor has both, both open)
 function makeCar(id,grp){const L=LIFTS[id],ents={},entsR={};for(const e of HWD)if(e.car==id)(e.n[0]*L.n[0]+e.n[1]*L.n[1]>0?ents:entsR)[e.f]=e;
  const e0=Object.values(ents).find(e=>e.f>=9)||Object.values(ents)[0],s=[-L.n[0],-L.n[1]],dp=e0.dd+.07-e0.t/2,ex=[L.x+s[0]*dp,L.z+s[1]*dp];   // the car's front: just behind the hoistway door line
  const g=new T.Group();g.userData.lift=true;g.rotation.y=Math.atan2(s[0],s[1]);g.position.set(ex[0],LAND(grp.park),ex[1]);scn.add(g);   // local +z into the car, x across
  const c={id,grp,L,ents,entsR,g,dw:e0.dw,dh:e0.dh,func:grp.floors.filter(f=>ents[f]||entsR[f]),y:LAND(grp.park),v:0,dir:0,stop:null,next:0,calls:new Set(),door:0,ds:'closed',dwell:0,
   at:grp.park,mode:'normal',key:false,limit:false,stopSw:false,bell:0,wait:0,inside:false,lantern:null,motor:null,shown:'',lastF:grp.park,ind:false,insp:false,gen:true,flash:{}};
  {const eR=Object.values(entsR)[0];if(eR){const sR=[-eR.n[0],-eR.n[1]],dl=[eR.x+sR[0]*(eR.dd-eR.t/2),eR.z+sR[1]*(eR.dd-eR.t/2)];c.lenWant=(dl[0]-ex[0])*s[0]+(dl[1]-ex[1])*s[1]-.07}}   /* (round 068a: a car with doors at both ends reaches from one door line to the other -- the user: "a gap between the cab doors and the lobby doors") */
  c.home=grp.home&&c.func.includes(grp.home)?grp.home:Math.min(...c.func);CAB.build(c,{press,label:LABEL});cars.push(c);return c}
 const L_=c=>[-Math.sin(c.g.rotation.y),-Math.cos(c.g.rotation.y)];   /* (from the car's back toward its front, in plan) */
 const EN=(c,f)=>c.ents[f]||c.entsR[f],AE=c=>Object.keys(c.ents).map(f=>[f,c.ents[f],0]).concat(Object.keys(c.entsR).map(f=>[f,c.entsR[f],1]));   // a floor's entrance (either side); all of a car's
 // world point of a car-local point
 const W_=(c,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(c.g.matrixWorld);
 const LABEL=(c,b)=>{const k=b.k;if(b.f!=null)return NAME(b.f)+(/^f-?\d+F$/.test(k)?' (front)':/^f-?\d+R$/.test(k)?' (rear)':'');
  const sw=k.startsWith('sw:')?k.slice(3):null,st=sw&&b.cab?b.cab.state[sw]:null;
  return k=='open'?'DOOR OPEN':k=='close'?'DOOR CLOSE':k=='go'?'START (attendant)':k=='bell'?'ALARM':k=='stop'?(c.stopSw?'pull STOP (run)':'push STOP'):k=='cancel'?'CALL CANCEL':
   k=='key'?(c.key?"turn the firemen's key OFF":"turn the firemen's key ON"):k=='limit'?(c.limit?'turn the floor limit key OFF':'turn the floor limit key ON'):k=='ptt'?'push to talk':k=='dead'?'(unmarked button)':
   k=='up'?'INSPECTION UP (hold)':k=='down'?'INSPECTION DOWN (hold)':sw?({light:'CAR LIGHT',insp:'INSPECTION',ind:'INDEPENDENT SERVICE',gen:'GENERATOR',fan:'FAN',speed:'SPEED',ann:'ANNUNCIATOR',att:'AUTO / ATTENDANT',recall:'RECALL',phone:'PHONE'}[sw]||sw)+' '+(st&&st.on?'(on): switch off':'(off): switch on'):k};
 const litF=(c,f,on)=>{for(const m of c.flit[f]||[])m.visible=on};
 // ---- buttons in the car
 function press(c,b){const k=b.k,p=b.inter.p;AUD.click(p);if(c.klit[k])c.flash[k]=.35;
  if(b.f!=null){const f=b.f;if(!c.func.includes(f)||c.stopSw||c.insp||!c.gen||c.mode=='recall')return;
   if(c.mode=='normal'&&c.at===f&&c.v==0){if(c.ds!='open')openDoors(c);else c.dwell=Math.max(c.dwell,3);return}
   if(c.at===f&&c.v==0&&c.mode=='fire2')return;c.calls.add(f);litF(c,f,true);return}
  if(k=='open'){if(c.mode=='fire2'){c.hold='open';return}if(c.v==0&&c.at!=null&&!c.stopSw&&c.ds!='open'&&EN(c,c.at)){openDoors(c)}else if(c.ds=='open')c.dwell=Math.max(c.dwell,3);return}
  if(k=='close'||k=='go'){if(c.mode=='fire2'){if(k=='close')c.hold='close';return}if(c.ds=='open'&&c.mode=='normal')c.dwell=0;return}
  if(k=='bell'){AUD.liftBell(p);c.bell=2;return}
  if(k=='stop'){c.stopSw=!c.stopSw;if(!c.stopSw)c.wait=0;return}
  if(k=='cancel'){if(c.mode=='fire2')clearCalls(c);return}
  if(k=='ptt'){if(c.ptt)c.ptt.stop();c.ptt={stop:AUD.ring(p),t:7};return}
  if(k=='limit'){c.limit=!c.limit;return}
  if(k=='cab'){b.cab.t=b.cab.t?0:1;return}
  if(k=='phone'){const ph=b.ph;ph.up=!ph.up;if(ph.up)ph.stop=AUD.ring(p);else if(ph.stop){ph.stop();ph.stop=null}return}
  if(k=='up'||k=='down'){c.hold=k;return}
  if(k.startsWith('sw:')){const n=k.slice(3),st=b.cab.state[n];st.on=!st.on;
   if(n=='light')c.light=st.on;if(n=='gen')c.gen=st.on;if(n=='insp'){c.insp=st.on;if(c.insp)unassign(c)}if(n=='ind'){c.ind=st.on;if(c.ind)unassign(c)}return}
  if(k=='key'){if(!c.key){c.key=true;if(c.mode=='recall')c.mode='fire2'}else{c.key=false;if(c.mode=='fire2'&&c.ds=='open'){c.mode=c.grp.recall?'recall':'normal';clearCalls(c);if(c.mode=='recall'){c.stop=c.at===c.home?null:c.home;c.dwell=c.at===c.home?Infinity:0}}}}}
 // a car taken out of group service (independent / inspection): its hall calls go to the others
 function unassign(c){for(const [key,car] of [...c.grp.hall])if(car===c){c.grp.hall.delete(key);const [f,d]=key.split('|');const st=HALL.find(s=>s.f==+f&&s.grp===c.grp);if(st){st.rings[+d]&&(st.rings[+d].on=false);hall(st,+d)}}}
 const clearCalls=c=>{for(const f of c.calls)litF(c,f,false);c.calls.clear()};
 // ---- the hall: a station's call goes to its bank (the bank of the nearest entrance on its floor)
 function stationGroup(st){let best=null,bd=1e9;for(const c of cars)for(const e of [c.ents[st.f],c.entsR[st.f]]){if(!e)continue;const d=Math.hypot(e.x-st.x,e.z-st.z);if(d<bd){bd=d;best=c.grp}}return st.f<9&&bd>14?null:best}   // (the lobby: a station far from every running car's entrance belongs to cars not built yet)
 function hall(st,d){if(st.virt)return st.virt(st,d);   /* (round 072b: a station of cars the model does not run -- FE 48 / CE 5 -- answers through the starter's readout cars) */const grp=st.grp||(st.grp=stationGroup(st));if(!grp||grp.recall)return false;const key=st.f+'|'+d;if(grp.hall.has(key))return true;
  // a car standing here with its doors open (or opening / closing) going that way -> it takes it now
  for(const c of grp.list)if(c.mode=='normal'&&!c.stopSw&&!c.ind&&!c.insp&&c.at===st.f&&c.v==0&&c.ds!='closed'&&(c.next==d||c.next==0)){c.next=d;openDoors(c);setLantern(c,st.f,d);return true}
  // only a car with an entrance on this floor can answer; one that serves a floor that way first (a down call on 78: the two cars that go to 77)
  const can=grp.list.filter(c=>c.func.includes(st.f)&&c.mode=='normal'&&!c.stopSw&&!c.ind&&!c.insp&&c.gen&&!c.out&&!c.stuck&&!c.drop&&!(c.holdT!=null&&clkDay*86400+clk<c.holdT)),way=can.filter(c=>c.func.some(f=>(f-st.f)*d>0));
  let best=null,bc=1e9;for(const c of way.length?way:can){const e=EN(c,st.f),cost=eta(c,st.f,d)+(e?Math.hypot(e.x-st.x,e.z-st.z)*.01:0);if(cost<bc){bc=cost;best=c}}   // (equal times: the car nearest the station)
  if(!best)return false;grp.hall.set(key,best);for(const s of HALL)if(s.f==st.f&&(s.grp||(s.grp=stationGroup(s)))===grp)s.rings[d]&&(s.rings[d].on=true);return true}
 // a rough time for car c to reach floor f to go d
 function eta(c,f,d){const y=LAND(f),dist=Math.abs(y-c.y),v=c.grp.fpm/60;let t=dist/v+4*(c.calls.size+[...c.grp.hall.values()].filter(q=>q===c).length);
  if(c.dir&&(y-c.y)*c.dir<0)t+=2*Math.abs(LAND(c.grp.floors[c.dir>0?c.grp.floors.length-1:0])-c.y)/v;if(c.ds!='closed')t+=3;return t}
 // ---- doors
 function openDoors(c){if(c.ds=='open'||c.ds=='opening'){c.dwell=Math.max(c.dwell,3);return}c.ds='opening';AUD.liftBeep(W_(c,0,7,.5));AUD.liftDoor(W_(c,0,4,0),true)}
 function closeDoors(c){c.ds='closing';AUD.liftBeep(W_(c,0,7,.5));AUD.liftDoor(W_(c,0,4,0),false)}
 function setLantern(c,f,d){if(c.lantern)lanternOff(c);const es=[c.ents[f],c.entsR[f]].filter(e=>e&&e.lens&&e.lens[d]);if(!es.length||!d)return;c.lantern={es,d};for(const e of es)e.lens[d].material=LANT[d];AUD.liftChime(es[0].lens.p,d>0?1:2)}
 function lanternOff(c){if(!c.lantern)return;for(const e of c.lantern.es)e.lens[c.lantern.d].material=LANT.off;c.lantern=null}
 // ---- where to go next (collective selective: keep going while there is a call ahead; the nearest car call or same-way hall
 //      call ahead first; a call the other way only at the far end)
 function reqs(c){const r=[...c.calls].map(f=>({f,d:0}));for(const [k,car] of c.grp.hall)if(car===c){const [f,d]=k.split('|');r.push({f:+f,d:+d})}return r}
 function choose(c,from){const r=reqs(c);if(!r.length)return null;const y0=from!=null?from:c.y,ahead=(q,d)=>(LAND(q.f)-y0)*d>.01;
  for(const d of c.dir?[c.dir,-c.dir]:[Math.sign(LAND(r[0].f)-c.y)||1,-(Math.sign(LAND(r[0].f)-c.y)||1)]){
   const A=r.filter(q=>ahead(q,d));if(!A.length)continue;const same=A.filter(q=>q.d==0||q.d==d);
   const pick=same.length?same.sort((a,b)=>Math.abs(LAND(a.f)-y0)-Math.abs(LAND(b.f)-y0))[0]:A.sort((a,b)=>Math.abs(LAND(b.f)-y0)-Math.abs(LAND(a.f)-y0))[0];
   return{f:pick.f,d,next:same.length?(pick.d||d):pick.d}}
  const here=r.find(q=>Math.abs(LAND(q.f)-c.y)<.01);return here?{f:here.f,d:0,next:here.d}:null}
 // ---- the frame
 function step(dt){t_+=dt;for(const c of cars)stepCar(c,dt);for(const c of cars){place(c);animate(c,dt)}ride()}
 // (round 076b, the user: "when 1 gets hit, random elevators should get stuck ... They all flicker and freeze or briefly fall but some will stop after breaks
 // engage and then not restart. THEN theres a low random chance that if you switch the elevator on and off (either at FCC or the generator switch in the cab)
 // that you can get it to start up again"; "Some elevators won't have working breaks and also fall"; "the elevators with shafts damaged by the impact zone
 // will not be usable") -- the day's states, set by 34_day.js: c.out ('DMG' its shaft damaged / 'FELL'), c.stuck (stopped, its brakes set), c.drop (falling:
 // d feet then the brakes catch; fail: on down to the pit)
 const RESTART=.15;
 function dropStep(c,dt){const D=c.drop;D.v=Math.min(D.fail?140:30,D.v+32*dt);const dy=D.v*dt;c.y-=dy;D.d-=dy;c.at=null;c.v=0;
  if(D.fail){const pit=LAND(c.grp.floors[0])-4;if(c.y<=pit){c.y=pit;c.drop=null;c.out='FELL';AUD.liftCrash(new T.Vector3(c.g.position.x,pit+4,c.g.position.z));if(c.inside&&typeof DAY!='undefined')DAY.kill(typeof clk=='number'?clkDay*86400+clk:0)}}
  else if(D.d<=0){c.drop=null;AUD.liftJolt(new T.Vector3(c.g.position.x,c.y+5,c.g.position.z))}}
 function stepCar(c,dt){const grp=c.grp,vmax=grp.fpm/60,a=grp.acc;c.bell=Math.max(0,c.bell-dt);
  if(c._g!==c.gen){if(c.gen&&c._g===false&&c.stuck&&Math.random()<RESTART)c.stuck=false;c._g=c.gen}   // (the power cycled: a stuck car may start again)
  if(c.drop){dropStep(c,dt);return}
  // doors
  const tg=c.hold?pickTarget():null,held=!!(c.hold&&USE.held&&tg&&tg.c===c&&tg.b&&tg.b.k==c.hold);
  if(c.ptt){c.ptt.t-=dt;if(c.ptt.t<=0){c.ptt.stop();c.ptt=null}}
  if(c.insp&&(c.hold=='up'||c.hold=='down')){if(!held)c.hold=null}
  if(c.mode=='fire2'&&(c.hold=='open'||c.hold=='close')){
   if(c.hold=='open'){if(held){c.ds='opening';c.door=Math.min(1,c.door+dt/1.6);if(c.door>=1){c.ds='open';c.hold=null}}else{c.hold=null;if(c.door<1)c.ds='closing'}}
   else{if(held){c.ds='closing';c.door=Math.max(0,c.door-dt/1.8);if(c.door<=0){c.ds='closed';c.hold=null}}else{c.hold=null;if(c.door>0)c.ds='opening'}}}
  else if(c.ds=='opening'){c.door=Math.min(1,c.door+dt/1.6);if(c.door>=1){c.ds='open';c.dwell=c.mode=='recall'?Infinity:c.dwell||(c.lantern?4.5:3.5)}}
  else if(c.ds=='open'){if(c.mode=='fire2'||((c.ind||c.insp)&&c.dwell>0)){}else{if(c.inDoor)c.dwell=Math.max(c.dwell,1.5);c.dwell-=dt;if(c.dwell<=0&&!c.stopSw){c.dwell=0;closeDoors(c);lanternOff(c)}}}
  else if(c.ds=='closing'){if(c.inDoor&&c.mode!='fire2'){openDoors(c);c.dwell=2}else{c.door=Math.max(0,c.door-dt/1.8);if(c.door<=0){c.ds='closed';c.door=0}}}
  if(c.ds!='closed'||c.door>0){c.v=0;return}
  // inspection: the car moves only while U / D is held in the service cabinet (slowly), and stops where it is let go
  if(c.insp){c.stop=null;c.v=0;if(c.hold=='up'||c.hold=='down'){const d=c.hold=='up'?1:-1,lo=LAND(c.grp.floors[0]),hi=LAND(c.grp.floors[c.grp.floors.length-1]);
    c.y=Math.min(hi,Math.max(lo,c.y+d*.75*dt));c.dir=d;c.at=null;c.v=.001}else{const f=c.grp.floors.find(q=>Math.abs(LAND(q)-c.y)<.03);if(f!=null){c.y=LAND(f);c.at=f}c.dir=0}return}
  // stopped by the STOP switch (or the generator stopped): hard stop, hold
  const hld=c.holdT!=null&&typeof clk=='number'&&clkDay*86400+clk<c.holdT;   /* (round 077b: stopped by the impact, starting again after a while) */
  if(c.stopSw||!c.gen||ELEV_OUT||c.out||c.stuck||hld){if(c.v>0){c.v=Math.max(0,c.v-10*dt);c.y+=c.dir*c.v*dt}c.wait+=dt;return}
  // where to
  if(c.mode=='recall'){if(c.stop==null&&c.at!==c.home)c.stop=c.home}
  else if(c.stop==null){const ch=choose(c);if(ch){if(ch.d==0){answer(c,ch.f,ch.next);return}c.stop=ch.f;c.dir=ch.d;c.next=ch.next}}
  else if(c.v>0&&c.mode=='normal'){const sd=c.v*c.v/(2*a)+.3,ch=choose(c,c.y+c.dir*sd);if(ch&&ch.d==c.dir&&(LAND(ch.f)-LAND(c.stop))*c.dir<0){c.stop=ch.f;c.next=ch.next}}
  if(c.stop==null&&c.at==null&&c.mode=='normal'){const f=c.func.reduce((a,q)=>Math.abs(LAND(q)-c.y)<Math.abs(LAND(a)-c.y)?q:a,c.func[0]);c.stop=f;c.dir=Math.sign(LAND(f)-c.y)||1}   // left between floors: level to the nearest
  if(c.stop==null){c.dir=0;c.wait=0;return}
  // move: accelerate to the contract speed, decelerate to land on the floor
  const ty=LAND(c.stop),dist=(ty-c.y)*(c.dir||Math.sign(ty-c.y));
  if(!c.dir)c.dir=Math.sign(ty-c.y);
  if(dist<0){c.v=Math.max(0,c.v-a*1.5*dt);c.y+=c.dir*c.v*dt;if(c.v==0)c.dir=-c.dir;return}   // running away from it (recalled): stop, turn
  const vs=Math.sqrt(2*a*Math.max(0,dist));c.v=Math.min(vmax,c.v+a*dt,vs);const dy=Math.min(dist,c.v*dt+(c.v<.05?.002:0));c.y+=c.dir*dy;c.at=null;
  if(!c.lantern&&dist<Math.max(2.5,c.v*1.6)&&c.mode=='normal'){const nd=c.next||0;if(EN(c,c.stop))setLantern(c,c.stop,nd||c.dir)}
  if(dist-dy<.002){c.y=ty;c.v=0;const f=c.stop;c.stop=null;if(c.mode=='recall'&&f!==c.home)return;answer(c,f,c.next)}}
 function answer(c,f,next){c.at=f;c.lastF=f;if(c.calls.delete(f))litF(c,f,false);
  if(c.mode=='fire2'){c.dir=0;return}                                              // Phase II: the doors stay shut until DOOR OPEN is held
  let d=next;if(d==null||d==0){const r=reqs(c).filter(q=>q.f!=f);d=r.length?Math.sign(LAND(r[0].f)-c.y):0}
  for(const dd of d?[d]:[1,-1]){const k=f+'|'+dd;if(c.grp.hall.get(k)===c){c.grp.hall.delete(k);for(const s of HALL)if(s.f==f&&s.grp===c.grp)s.rings[dd]&&(s.rings[dd].on=false);d=dd;break}}
  c.next=d;c.dir=d;if(EN(c,f)){if(!c.lantern&&c.mode=='normal')setLantern(c,f,d);c.dwell=0;openDoors(c)}}
 // ---- move the car and its doors, the entrance's doors, the colliders, the panel buttons' pick points, the indicator, the motor
 function place(c){c.g.position.y=c.y;c.g.updateMatrixWorld(true);const cs=Math.cos(c.g.rotation.y),sn=Math.sin(c.g.rotation.y),o=c.g.position;
  const set=(q)=>{q.cx=o.x+q.lx*cs+q.lz*sn;q.cz=o.z-q.lx*sn+q.lz*cs;q.c=Math.cos(c.g.rotation.y+q.lr);q.s=Math.sin(c.g.rotation.y+q.lr);q.y0=c.y+q.dy0;q.y1=c.y+q.dy1};
  for(const q of c.cols)set(q);set(c.floor);
  const dF=c.at!=null&&!c.ents[c.at]&&c.entsR[c.at]?0:c.door,dR=c.at!=null&&c.entsR[c.at]?c.door:0;   // the front doors stay shut where only the rear has an entrance, the rear ones where it has none
  for(const p of c.panels){const mv=(p.k==1||p.j==0)?c.dw/2:c.dw/4,x=p.x0+p.sg*mv*dF*.98;p.m.position.x=x;p.q.lx=x;set(p.q)}
  for(const p of c.panelsR||[]){const mv=(p.k==1||p.j==0)?c.dw/2:c.dw/4,x=p.x0+p.sg*mv*dR*.98;p.m.position.x=x;p.q.lx=-x;set(p.q)}
  // the entrance at this floor moves with the car's doors (the others stay shut)
  for(const [f,e] of AE(c)){const k=c.at==+f?c.door:0;if(e.open==k)continue;e.open=k;for(const p of e.panels){p.m.position.x=p.x0+p.dx*k*.98;p.m.position.z=p.z0+p.dz*k*.98;   // (as the car's: the open panel's edge stands just proud of the jamb, never in its plane)
   p.col.cx=p.m.position.x;p.col.cz=p.m.position.z}}
  for(const b of c.btns){const e=b.pg.matrixWorld.elements;if(b.inter.n)b.inter.n.set(e[8],e[9],e[10]).normalize();
   if(b.k=='cab'){const open=b.cab.a>.6;b.inter.r=open?.12:Math.min(b.cab.cw,1.5)*.42;if(open){b.inter.p.set(b.cab.cw-.05,0,.03).applyMatrix4(b.cab.door.matrixWorld);b.inter.n=null;continue}b.inter.n=b.inter.n||new T.Vector3()}
   b.inter.p.set(b.x,b.y,.05).applyMatrix4(b.pg.matrixWorld)}
  // the car's light out through its open doors onto the floor (on the car light's switch)
  for(const [f,e] of AE(c)){if(+f<9)continue;const on=c.light&&c.at==+f&&c.door>.25;if(e.lit!==on){e.lit=on;LIGHT.flash(e.cid,on)}}   /* (the lobby's light is not traced yet: no flash there) */
  const fl=c.at!=null?c.at:nearestFloor(c),txt=(c.v>0&&c.dir>0?'\u2191':c.v>0&&c.dir<0?'\u2193':' ')+NAME(fl);if(txt!=c.shown){c.shown=txt;c.drawPI(txt)}
  if(c.v>.05){if(!c.motor)c.motor=AUD.liftMotor(W_(c,0,4,c.len/2));c.motor.set(c.v/(c.grp.fpm/60),W_(c,0,4,c.len/2))}else if(c.motor){c.motor.stop();c.motor=null}}
 // the moving bits of the fixtures: keys, the STOP switch, cabinet doors and switches, the handset, flashes, lamps, jewels, triangles
 function animate(c,dt){const k=Math.min(1,dt*10);
  for(const b of c.btns){if(b.kg){const tg=(b.k=='key'?c.key:c.limit)?-PI/2:0;b.kg.rotation.z+=(tg-b.kg.rotation.z)*k}if(b.sm){const tg=c.stopSw?.055:.1;b.sm.position.z+=(tg-b.sm.position.z)*k}}
  for(const sc of c.cabs){sc.a+=((sc.t?1.9:0)-sc.a)*Math.min(1,dt*4);sc.door.rotation.y=-sc.a;for(const n in sc.state){const st=sc.state[n];st.kn.rotation.z+=((st.on?-.7:.7)-st.kn.rotation.z)*k}}
  for(const ph of c.phones){ph.a+=((ph.up?1:0)-ph.a)*k;ph.hs.position.z=.1+ph.a*.35;ph.hs.position.y=.08+ph.a*.15;ph.hs.rotation.x=-ph.a*.6}
  for(const n in c.flash){c.flash[n]=Math.max(0,c.flash[n]-dt);for(const m of c.klit[n]||[])m.visible=c.flash[n]>0}
  const on=c.light?1:0;if(c.lampOn!==on){c.lampOn=on;c.lamp.intensity=on?(c.grp.type=='combo'||c.grp.type=='shuttle'?1.7:1.5):0;for(const m of [c.glowT,c.tube])m.color.setHex(on?0xffffff:0x3a3a36)}
  const jw=c.mode=='fire2'||(c.mode=='recall'&&(t_%1)<.5);for(const j of c.jewels)j.material=jw?CAB.M.jewel:CAB.M.jewelOff;
  for(const f in c.tris){const t=c.tris[f];for(const d of [1,-1]){const v=c.grp.hall.has(f+'|'+d);for(const m of t[d])m.visible=v}}}
 let t_=0;
 const nearestFloor=c=>c.grp.floors.reduce((b,f)=>Math.abs(LAND(f)-c.y)<Math.abs(LAND(b)-c.y)?f:b,c.grp.floors[0]);
 // ---- who is in a car: carried with it; in its doorway: holds the doors; with the doors shut only the car is drawn
 let riding=null,aboard=null;   // aboard: the car the player stands in (05_player.js: its floor is his ground while it moves -- the slabs it passes do not catch him)
 function ride(){let now=null;for(const c of cars){const o=c.g.position,cs=Math.cos(c.g.rotation.y),sn=Math.sin(c.g.rotation.y),dx=P.x-o.x,dz=P.z-o.z,lx=dx*cs-dz*sn,lz=dx*sn+dz*cs,{w}=c.C;
   const ya=c.lastY!=null?Math.min(c.y,c.lastY):c.y,yb=c.lastY!=null?Math.max(c.y,c.lastY):c.y,inY=P.y>ya-.8&&P.y<yb+3;   // (the car has already moved this frame: at 1,600 FPM more than the old 0.8' margin)
c.inside=inY&&Math.abs(lx)<w/2+.05&&lz>.06&&lz<c.len-(c.panelsR?.06:0);c.inDoor=inY&&Math.abs(lx)<c.dw/2+.3&&((lz>-.9&&lz<c.fz+.25)||(!!c.panelsR&&lz>c.len-c.fz-.25&&lz<c.len+.9));
   if(!c.inDoor&&MP)for(const b of MP.bodies()){const ex=b.x-o.x,ez=b.z-o.z,bx=ex*cs-ez*sn,bz=ex*sn+ez*cs;if(b.y>c.y-.8&&b.y<c.y+3&&Math.abs(bx)<c.dw/2+.3&&((bz>-.9&&bz<c.fz+.25)||(!!c.panelsR&&bz>c.len-c.fz-.25&&bz<c.len+.9))){c.inDoor=true;break}}   // (another player in the doorway holds the doors too)
   if(c.inside){now=c;if(c.lastY!=null&&!P.god&&Math.abs(P.y-c.lastY)<.5)P.y+=c.y-c.lastY}c.lastY=c.y}
  aboard=now;riding=now&&now.ds=='closed'&&now.door==0?now:null}
 // for VIS: the car the player is shut in (only it is drawn)
 const shutIn=()=>riding?riding.g:null;
 // ---- Phase I: recall every car serving floor f to its lowest reachable floor
 function recallKey(st,on){const grp=st.grp||(st.grp=stationGroup(st));if(!grp)return;const tok='key'+HALL.indexOf(st);if(on){grp.src.add(tok);startRecall(grp)}else{grp.src.delete(tok);if(!grp.src.size)endRecall(grp)}}
 function recallGroup(k,on){const grp=G[k];if(!grp)return;if(on){grp.src.add('fcc');startRecall(grp)}else{grp.src.delete('fcc');if(!grp.src.size)endRecall(grp)}}   /* (round 070) a bank's firemen's recall key at the lobby's starter console */
 function recall(f){for(const k in G){const grp=G[k];if(!grp.floors.includes(f))continue;grp.src.add(f);startRecall(grp)}}
 function startRecall(grp){if(grp.recall)return;grp.recall=true;
   grp.hall.clear();for(const s of HALL)if(s.grp===grp)for(const d of [1,-1])s.rings[d]&&(s.rings[d].on=false);
   for(const c of grp.list){if(c.mode=='fire2')continue;c.mode='recall';clearCalls(c);c.stopSw=false;
    if(c.at===c.home&&c.v==0){c.stop=null;if(c.ds!='open')openDoors(c);c.dwell=Infinity}else{c.stop=c.home;if(c.ds=='open'||c.ds=='opening'){c.dwell=0;closeDoors(c);lanternOff(c)}}}}
 function recallClear(f){for(const k in G){const grp=G[k];if(!grp.src.delete(f)||grp.src.size)continue;endRecall(grp)}}
 function endRecall(grp){grp.recall=false;{
   for(const c of grp.list)if(c.mode=='recall'){c.mode='normal';c.stop=null;if(c.ds=='open')c.dwell=4}}}
 // ---- the starter's panels
 function status(){const out={};for(const k in G){const grp=G[k],up=[],dn=[];for(const key of grp.hall.keys()){const [f,d]=key.split('|');(+d>0?up:dn).push(+f)}
   out[k]={name:grp.name,recall:grp.recall,up:up.sort((a,b)=>a-b),down:dn.sort((a,b)=>a-b),cars:grp.list.map(c=>({id:c.id,floor:c.at!=null?c.at:nearestFloor(c),y:+c.y.toFixed(2),
    dir:c.v>0?c.dir:0,target:c.stop,doors:c.ds,mode:c.mode,express:c.v>0&&c.stop!=null&&Math.abs(LAND(c.stop)-c.y)>24&&!c.func.some(f=>(LAND(f)-c.y)*c.dir>0&&(LAND(c.stop)-LAND(f))*c.dir>0),
    out:c.out||null,stuck:!!c.stuck,trouble:!!c.out||!!c.stuck||!!c.drop||c.stopSw||!c.gen||c.wait>30||(c.ds=='open'&&c.dwell>60&&c.mode=='normal'&&!c.ind),alarm:c.bell>0,insp:c.insp||c.ind,full:false,calls:[...c.calls].sort((a,b)=>a-b)}))}}return out}
 // ---- build the cars
 for(const k in G){const grp=G[k];grp.hall=new Map();grp.src=new Set();grp.recall=false;grp.list=grp.cars.filter(id=>LIFTS[id]).map(id=>makeCar(id,grp))}
 for(const c of cars){for(const [f,e,r] of AE(c)){if(+f<9)continue;e.cid='flash:car:'+c.id+':'+f+(r?'R':'');FIX.push({x:e.x+e.n[0]*.6,y:e.y0+6.0,z:e.z+e.n[1]*.6,P:9,en:[e.n[0],-.25,e.n[1]],b:.15,m:2,col:[1,.96,.88],cid:e.cid})}place(c)}
 // a rear entrance stands off the car's back (the lobby's express doors are 1'-8" outside the hoistway the upper floors give): a sill plate from the car to the door
 // line, stainless returns each side and a head over it, so the way in is closed all round
 for(const c of cars)for(const f in c.entsR){const e=c.entsR[f],o=c.g.position,ax=Math.abs(e.n[0])>.5?0:1,rear=(ax?o.z:o.x)-(ax?L_(c)[1]:L_(c)[0])*c.len,line=(ax?e.z:e.x),a=Math.min(rear,line)-.02,b=Math.max(rear,line)+.02;
  if(b-a<.25)continue;const u=ax?e.x:e.z,hw=e.dw/2+.06,bx=(u0,u1,v0,v1,y0,y1,m,o2)=>ax?W.box(u0,v0,u1,v1,y0,y1,m,o2):W.box(v0,u0,v1,u1,y0,y1,m,o2);
  bx(u-hw,u+hw,a,b,e.y0-.25,e.y0,{s:MAT.steel,t:MAT.alum||MAT.steel,b:MAT.steel},{tag:'floor',sub:false});
  for(const sg of [-1,1])bx(u+sg*hw-(sg<0?.1:0),u+sg*hw+(sg>0?.1:0),a,b,e.y0,e.y0+e.dh+.2,MAT.steel,{tag:'frame',sub:false});bx(u-hw,u+hw,a,b,e.y0+e.dh+.1,e.y0+e.dh+.2,MAT.steel,{phys:false,sub:false});
  // (the lobby's door is not on the car's centre line -- A-AB-251's door centres against the upper floors' hoistways: stainless infill beside the car's own doors)
  const cu=ax?o.x:o.z,ch=c.dw/2+.02,rp=rear+(line<rear?-.04:.04),r0=Math.min(rear,rp),r1=Math.max(rear,rp);for(const [p0,p1] of [[u-hw,cu-ch],[cu+ch,u+hw]])if(p1-p0>.03)bx(p0,p1,r0,r1,e.y0,e.y0+e.dh+.1,MAT.steel,{tag:'frame',sub:false})}
 // multiplayer (95_mp.js): the host's cars, sent to the others every half second so the copies never drift apart
 const F_=['y','v','dir','door','ds','at','lastF','next','dwell','stop','mode'];
 function snapshot(){return{c:cars.map(c=>[F_.map(k=>c[k]===Infinity?'inf':c[k]),[...c.calls]]),h:Object.keys(G).map(k=>[k,[...G[k].hall].map(([key,car])=>[key,cars.indexOf(car)])])}}
 function apply(S){S.c.forEach(([v,calls],i)=>{const c=cars[i];if(!c)return;F_.forEach((k,j)=>c[k]=v[j]==='inf'?Infinity:v[j]);
   const nw=new Set(calls);for(const f of c.calls)if(!nw.has(f))litF(c,f,false);for(const f of nw)if(!c.calls.has(f))litF(c,f,true);c.calls=nw});
  for(const [k,L] of S.h){const grp=G[k];if(!grp)continue;grp.hall=new Map(L.map(([key,i])=>[key,cars[i]]));
   for(const st of HALL)if((st.grp||(st.grp=stationGroup(st)))===grp)for(const d of [1,-1])st.rings[d]&&(st.rings[d].on=grp.hall.has(st.f+'|'+d))}}
 return{step,hall,recall,recallGroup,recallKey,recallClear,status,shutIn,cars,G,LAND,isRiding:()=>!!riding,aboard:()=>aboard&&aboard.v>0?aboard:null,snapshot,apply}})();
