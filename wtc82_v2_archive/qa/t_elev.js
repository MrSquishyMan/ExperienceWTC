// elevators end to end: hall call -> a car comes up from the sky lobby (78), lantern + ring; ride 82 -> 83 -> 81 (carried, only the
// car drawn while shut in); a dead button (86); the doors reopen on someone in the doorway; STOP; Phase I recall from a lobby
// smoke detector test; Phase II (firemen's key, doors only while held); reset; the freight car and CE 6 answer their stations.
(()=>{const q=__qa,R=[],E=ELEV,ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m);
 const it=(lab,x,y,z)=>INTER.filter(i=>(!i.ok||i.ok())&&i.label()==lab).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y,a.p.z-z)-Math.hypot(b.p.x-x,b.p.y-y,b.p.z-z))[0];
 const use=(lab,x,y,z)=>{const i=it(lab,x,y,z);if(!i){R.push('FAIL no "'+lab+'" near '+[x,y,z].map(v=>v.toFixed(1)));return false}i.use();return true};
 const until=(f,n)=>{for(let i=0;i<(n||900);i++){if(f())return i;q.frames(1)}return -1};
 const car=id=>E.cars.find(c=>c.id==id),inside=(c,dz)=>{const o=c.g.position,cs=Math.cos(c.g.rotation.y),sn=Math.sin(c.g.rotation.y),z=.25+(dz!=null?dz:c.C.d/2);
  return{x:o.x+z*sn,z:o.z+z*cs,y:c.y}};
 const btn=(c,k)=>c.btns.find(b=>b.k==k).inter.p;
 const BLT=[-1,1,2,77,78,79,80,81,82,83];   /* (round 073: the service level -- J1 - J3, CE 17, CE 6, FE 50) */   /* (round 072: FE 50 stops at 2) */   /* (phase 3: the lobby is a stop for the shuttles, CE 17, CE 6, FE 50) */ok(E.cars.length==41&&E.cars.every(c=>c.func.every(f=>BLT.includes(f)&&c.grp.floors.includes(f))),'41 cars (J1 - J3 with them), each working only at the built floors it serves');
 ok(car('PE 78').func.join()=='77,78,79,80,81,82,83'&&car('PE 75').func.join()=='78,80,81,82,83'&&car('PE 12').func.join()=='1,78'&&car('CE 17').func.join()=='-1,1,78','PE 78 also at 77 / 79; PE 75 not; shuttles open at 1 and 78 only, CE 17 at B1, 1 and 78');
 ok(E.G.A.list.every(c=>Math.abs(c.y-E.LAND(78))<.01),'bank A parked at the 78 sky lobby');
 q.set({x:53.5,y:1010,z:3.6,yaw:Math.PI/2,pit:0,god:false});q.frames(2);
 use('call up',48.45,1014.1,3.6);const st=HALL.find(s=>s.f==82&&Math.abs(s.x-48.45)<.1);
 ok(st&&st.rings[1].on,'82 lobby: up call registered, ring lit');
 const n1=until(()=>E.G.A.list.some(c=>c.at==82&&c.ds=='open'),1500);const A=E.G.A.list.find(c=>c.at==82);
 ok(n1>0&&A,'a car came up from 78 and opened at 82 ('+(A&&A.id)+', '+(n1/30).toFixed(1)+' s)');
 ok(A&&A.lantern&&A.lantern.d==1&&!st.rings[1].on,'up lantern lit, hall ring out');
 const e82=A.ents[82];ok(e82.open>.99&&e82.panels.every(p=>Math.hypot(p.m.position.x-p.x0,p.m.position.z-p.z0)>1),'82 hoistway doors open with the car doors');
 // into the car, ride to 83
 let p=inside(A);q.set({x:p.x,y:A.y,z:p.z,god:false});q.frames(3);ok(A.inside,'standing in '+A.id);
 use('83',btn(A,'f83').x,btn(A,'f83').y,btn(A,'f83').z);ok(A.calls.has(83)&&A.flit[83][0].visible,'83 pressed: registered, lit');
 use('86',btn(A,'f86').x,btn(A,'f86').y,btn(A,'f86').z);ok(!A.calls.has(86),'86 (not built): nothing');
 const nc=until(()=>E.isRiding(),400);ok(nc>0&&!VIS.shown().length,'doors shut: riding, only the car drawn');
 until(()=>A.at==83&&A.ds=='open',900);ok(A.at==83&&Math.abs(q.state().y-FY(83))<.05,'arrived at 83, carried with it (feet '+q.state().y.toFixed(2)+')');
 ok(!E.isRiding()&&VIS.shown().includes(83),'doors open at 83: the floor drawn again');
 ok(A.ents[83].open>.99&&A.ents[82].open==0,'83 entrance open, 82 shut');
 // down to 81, then the doorway hold
 use('81',btn(A,'f81').x,btn(A,'f81').y,btn(A,'f81').z);until(()=>A.at==81&&A.ds=='open',1200);ok(A.at==81&&Math.abs(q.state().y-FY(81))<.05,'down to 81');
 p=inside(A,-.3);q.set({x:p.x,y:A.y,z:p.z});until(()=>A.ds=='closing',400);q.frames(5);ok(A.ds=='opening'||A.ds=='open','someone in the doorway: the doors reopen');
 p=inside(A);q.set({x:p.x,y:A.y,z:p.z});q.frames(2);
 // STOP between floors
 use('82',btn(A,'f82').x,btn(A,'f82').y,btn(A,'f82').z);until(()=>A.v>4,600);use('push STOP',btn(A,'stop').x,btn(A,'stop').y,btn(A,'stop').z);q.frames(60);
 const s1=E.status().A.cars.find(c=>c.id==A.id);ok(A.v==0&&A.at==null&&s1.trouble,'STOP: the car stops between floors (y '+A.y.toFixed(2)+'), trouble on the starter panel');
 use('pull STOP (run)',btn(A,'stop').x,btn(A,'stop').y,btn(A,'stop').z);until(()=>A.at==82&&A.ds=='open',900);ok(A.at==82,'pulled: runs on to 82');
 // Phase I: test the lobby smoke detector on 82
 q.set({x:50.05,y:1010,z:6.0,yaw:0,pit:1.2,god:false});q.frames(2);use('test the smoke detector',50.05,1018.5,3.6);q.frames(2);
 ok(FA.st.floors.get(82)&&E.G.A.recall&&E.G.FE50.recall&&E.G.CE6.recall,'lobby smoke detector test: 82 in alarm, banks recalled');
 use('call down',48.45,1013.9,3.6);ok(!st.rings[-1].on,'recall: hall calls dead');
 const RC=()=>E.cars.filter(c=>c.grp.recall);until(()=>RC().every(c=>c.at==c.home&&c.ds=='open'),3000);ok(RC().length==8&&RC().every(c=>c.at==c.home&&c.ds=='open')&&A.home==78,'every recalled car at its home (bank A: 78) with its doors open');
 q.frames(300);ok(RC().every(c=>c.ds=='open'),'and they stay open');
 // Phase II in the car we rode
 p=inside(A);q.set({x:p.x,y:A.y,z:p.z});q.frames(2);use("turn the firemen's key ON",btn(A,'key').x,btn(A,'key').y,btn(A,'key').z);ok(A.mode=='fire2','key ON: Phase II');
 use('83',btn(A,'f83').x,btn(A,'f83').y,btn(A,'f83').z);q.frames(90);ok(A.at==78&&A.ds=='open','a call alone does not shut the doors');
 const aim=(v)=>{const c=q.cam.position,dx=v.x-c.x,dy=v.y-c.y,dz=v.z-c.z;q.set({yaw:Math.atan2(-dx,-dz),pit:Math.atan2(dy,Math.hypot(dx,dz))});q.frames(1)};
 q.frames(1);aim(btn(A,'close'));const pk=q.pick();ok(pk&&pk.label()=='DOOR CLOSE','aimed at DOOR CLOSE');
 useAct();USE.held=true;q.frames(20);USE.held=false;q.frames(30);ok(A.door>.99,'DOOR CLOSE let go too soon: the doors go back open');
 aim(btn(A,'close'));useAct();USE.held=true;until(()=>A.ds=='closed',200);USE.held=false;ok(A.ds=='closed','DOOR CLOSE held: shut');
 until(()=>A.at==83,900);q.frames(30);ok(A.at==83&&A.ds=='closed','at 83 the doors stay shut');
 aim(btn(A,'open'));useAct();USE.held=true;until(()=>A.ds=='open',200);USE.held=false;ok(A.ds=='open'&&A.ents[83].open>.99,'DOOR OPEN held: open');
 use("turn the firemen's key OFF",btn(A,'key').x,btn(A,'key').y,btn(A,'key').z);ok(A.mode=='recall','key OFF (doors open): back on Phase I');
 until(()=>A.at==78&&A.ds=='open',1500);ok(A.at==78,'returned to 78');
 // reset the alarm at the regional panel (the keys are there: the MXL-VR in XNET CAB.1, 78's freight lobby): recall over
 const PV=[-13.1,FY(78)+3.6,17.95];q.set({x:-11.0,y:FY(78),z:17.95,god:false});q.frames(2);use('open the fire alarm panel',...PV);q.frames(40);use('SYSTEM RESET',...PV);q.frames(2);
 ok(!E.G.A.recall&&E.cars.every(c=>c.mode=='normal'),'82 reset: recall cleared, cars back to normal');
 until(()=>E.cars.every(c=>c.ds=='closed'),400);
 // freight + combination cars from their stations
 for(const [id,x,z] of [['FE 50',-5.3,7.25],['CE 6',-6.2,23.25]]){const s=HALL.find(h=>h.f==82&&Math.abs(h.x-x)<.1);q.set({x:-8,y:1010,z:15,god:false});q.frames(2);
  use('call up',x,1014.1,z);const c=car(id),lit=s&&s.rings[1].on;const n=until(()=>c.at==82&&c.ds=='open',3600);   /* (after the recall the car may stand at the lobby: 1,000 ft below) */ok(n>=0&&lit&&!s.rings[1].on,id+' answered 82 ('+(n/30).toFixed(1)+' s)')}
 // panels: every floor on every panel; FE 50 serves B6 not B5; CE 6 front / rear buttons at 1 and 107
 const fe=car('FE 50'),ce=car('CE 6');ok(fe.btns.some(b=>b.f==-6)&&!fe.btns.some(b=>b.f==-5)&&!fe.btns.some(b=>b.f==8)&&fe.btns.filter(b=>b.f!=null).length==112,'FE 50: B6, B4-B1, 1-7, 9-108 ('+fe.btns.filter(b=>b.f!=null).length+' buttons)');
 ok(['f1F','f1R','f106R','f107R'].every(k=>ce.btns.some(b=>b.k==k))&&!ce.btns.some(b=>b.k=='f107F')&&ce.btns.filter(b=>b.f==83).length==2,'CE 6: 1F / 1R, 106R / 107R; one selector per entrance');
 // service cabinet: car light, inspection (hold U / D), back to service
 p=inside(A);q.set({x:p.x,y:A.y,z:p.z,god:false});q.frames(2);
 const cb=A.btns.find(b=>b.k=='cab');use('open the service cabinet',cb.inter.p.x,cb.inter.p.y,cb.inter.p.z);q.frames(40);ok(A.cabs[0].a>1.5,'service cabinet opens');
 const sw=k=>A.btns.find(b=>b.k==k).inter.p;let v=sw('sw:light');use('CAR LIGHT (on): switch off',v.x,v.y,v.z);q.frames(3);ok(!A.light&&A.lamp.intensity==0,'car light off');
 v=sw('sw:light');use('CAR LIGHT (off): switch on',v.x,v.y,v.z);q.frames(3);ok(A.light&&A.lamp.intensity>0,'car light on');
 const y0=A.y;v=sw('sw:insp');use('INSPECTION (off): switch on',v.x,v.y,v.z);q.frames(2);ok(A.insp,'inspection on');
 until(()=>A.ds=='closed',200);use('DOOR CLOSE',btn(A,'close').x,btn(A,'close').y,btn(A,'close').z);until(()=>A.ds=='closed',200);
 aim(sw('up'));const pu=q.pick();useAct();USE.held=true;q.frames(60);USE.held=false;q.frames(10);ok(pu&&pu.label()=='INSPECTION UP (hold)'&&A.y>y0+1&&A.at==null,'U held: the car creeps up and stops between floors ('+(A.y-y0).toFixed(2)+' ft)');
 v=sw('sw:insp');use('INSPECTION (on): switch off',v.x,v.y,v.z);until(()=>A.at!=null&&A.v==0,600);ok(A.at!=null&&Math.abs(A.y-FY(A.at))<.01,'inspection off: levels to the nearest floor ('+A.at+')');
 // the recall key is only at a bank's designated level (not on 81-83); a call button is only picked from in front
 ok(HALL.every(h=>!h.key||[1,44,78].includes(h.f))&&HALL.some(h=>h.key&&h.f==78),'recall keys only at the designated level (78 here)');
 q.set({x:47.0,y:1010,z:3.6,yaw:-Math.PI/2,pit:.15,god:false});q.frames(1);const pb=q.pick();ok(!pb||!/call/.test(pb.label()),'call button not picked from behind the wall');
 // the car's light out of its open doors
 const lc=E.cars.find(c=>c.at==81&&c.ds=='open')||A;ok(!lc.ents[81]||lc.ents[81].lit===(lc.door>.25&&lc.light),'open car lights the floor (circuit '+(lc.ents[81]&&lc.ents[81].cid)+')');
 // escalators: ride the west pair down 78 -> 77, the east pair up 78 -> 79; STOP, then the key restarts it
 for(const [u,f0,f1] of [[ESC.U[0],78,77],[ESC.U[2],78,79]]){const t0=u.dir<0?u.T+3.4:-3.4;q.set({x:u.xc,y:FY(f0),z:u.zl+u.e*t0,yaw:Math.PI,pit:0,god:false});q.frames(2);
  keys.KeyW=1;q.frames(40);keys.KeyW=0;const n=until(()=>Math.abs(q.state().y-FY(f1))<.05&&Math.abs((q.state().z-u.zl)*u.e-(u.dir<0?-2.6:u.T+2.6))<3.5,1200);
  ok(n>0,'escalator x '+u.xc+': rode '+f0+' -> '+f1+' ('+(n/30).toFixed(1)+' s)')}
 {const u=ESC.U[1],st=INTER.find(i=>/STOP button/.test(i.label())&&Math.abs(Math.abs(i.p.x-u.xc)-1.5)<.05);st.use();q.frames(300);const s0=u.s;q.frames(30);ok(!u.run&&Math.abs(u.s-s0)<.01,'STOP: the escalator coasts to a stop');
  const k=INTER.find(i=>/escalator key/.test(i.label())&&Math.abs(Math.abs(i.p.x-u.xc)-1.5)<.05);k.use();q.frames(90);ok(u.run&&Math.abs(u.v)>1,'key: running again '+(u.dir>0?'up':'down'))}
 const s=E.status();R.push('status A: '+s.A.cars.map(c=>c.id+'@'+c.floor+(c.dir>0?'^':c.dir<0?'v':'')+' '+c.doors).join(', '));
 return R.join('\n')})()
