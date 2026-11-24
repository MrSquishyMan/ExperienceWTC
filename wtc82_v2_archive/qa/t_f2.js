// phase 3: the 2nd floor core (A-A-22), the lobby's and its lighting circuits, the fire command centre's fittings
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),Y=30;
 const D2=q.DOORS.filter(d=>d.g&&Math.abs(d.g.position.y-Y)<1.5&&Math.abs(d.g.position.x)<70&&Math.abs(d.g.position.z)<32);ok(D2.length==22,'22 doors on the 2nd floor: 17 room doors (round 072b: stair B\'s from the centre hall), 5 toilet stalls -- A-A-22 (round 069) ('+D2.length+')');
 // the way out (the doors swing with it): the corridor -> the east stair vestibule -> the balcony; then back in from the balcony
 for(const e of q.DOORS){e.ang=e.tgt=0;e.g.rotation.y=e.base0}
 q.set({x:58,y:Y,z:11.4,yaw:-Math.PI/2,pit:0,god:false});q.frames(3);ok(Math.abs(q.state().y-Y)<.05,'stands in the 2nd floor corridor');
 q.use();keys.KeyW=1;q.frames(52);keys.KeyW=0;ok(q.state().x>62.2&&q.state().x<67.2,'through the vestibule door (x '+q.state().x.toFixed(1)+')');
 q.set({x:65.4,z:15.25,yaw:-Math.PI/2});q.frames(2);q.use();keys.KeyW=1;q.frames(90);keys.KeyW=0;ok(q.state().x>69&&Math.abs(q.state().y-Y)<.05,'out through the marble-clad exit door onto the balcony (x '+q.state().x.toFixed(1)+')');
 q.frames(240);q.set({x:72.4,z:15.25,yaw:Math.PI/2});q.frames(2);q.use();keys.KeyW=1;q.frames(110);keys.KeyW=0;ok(q.state().x<67,'and back in from the balcony (x '+q.state().x.toFixed(1)+')');
 // a storage room off the corridor; the men's room
 q.set({x:29.5,z:9.3,yaw:0});q.frames(2);q.use();keys.KeyW=1;q.frames(80);keys.KeyW=0;ok(q.state().z<6.5,'into building storage through its door (z '+q.state().z.toFixed(1)+')');
 q.set({x:-17.75,z:11.4,yaw:Math.PI});q.frames(2);q.use();keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(q.state().z>14.3,'into the men\'s vestibule (z '+q.state().z.toFixed(1)+')');
 q.set({x:-18,z:15.4,yaw:-Math.PI/2});q.frames(2);keys.KeyW=1;q.frames(55);keys.KeyW=0;ok(q.state().x>-12.5&&Math.abs(q.state().y-Y-.25)<.03,'up the men\'s ramp onto the toilets\' raised floor (x '+q.state().x.toFixed(1)+', y '+q.state().y.toFixed(2)+')');
 q.set({x:-11.1,z:15.6,yaw:Math.PI});q.frames(2);keys.KeyW=1;q.frames(50);keys.KeyW=0;ok(q.state().z>19.5,'round the vestibule\'s end into the men\'s room (z '+q.state().z.toFixed(1)+')');
 q.set({x:-31.6,z:11.4,yaw:Math.PI});q.frames(2);q.use();keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(q.state().z>14.3,'into the women\'s vestibule (z '+q.state().z.toFixed(1)+')');
 q.set({x:-31.2,z:15.4,yaw:Math.PI/2});q.frames(2);keys.KeyW=1;q.frames(70);keys.KeyW=0;ok(q.state().x<-38&&Math.abs(q.state().y-Y-.25)<.03,'up the women\'s ramp to the powder room (x '+q.state().x.toFixed(1)+', y '+q.state().y.toFixed(2)+')');
 q.set({x:-39.5,z:18.3,yaw:-Math.PI/2});q.frames(2);keys.KeyW=1;q.frames(110);keys.KeyW=0;ok(q.state().x>-27.5,'through the lavatory room into the water closets\' (x '+q.state().x.toFixed(1)+')');
 // walls stop you: the corridor's north wall between doors, the men's screen
 q.set({x:40,z:9,yaw:0});q.frames(2);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(q.state().z>7.5,'the corridor\'s wall stops you (z '+q.state().z.toFixed(2)+')');
 // out of the west exit onto the balcony
 q.set({x:-65.5,z:15.25,yaw:Math.PI/2});q.frames(2);q.use();keys.KeyW=1;q.frames(90);keys.KeyW=0;ok(q.state().x<-68.6&&Math.abs(q.state().y-Y)<.05,'out through the west exit door onto the balcony (x '+q.state().x.toFixed(1)+')');
 // lights on circuits: the 2nd floor's corridor, the lobby's corridor
 for(const id of ['f2cor','lp2mle:1','lobChand']){const m=MAT['lens:'+id],c0=m&&m.color.r;q.POWER.toggle(id);const c1=m&&m.color.r;q.POWER.toggle(id);ok(m&&c1<c0*.6&&Math.abs(m.color.r-c0)<.01,'breaker '+id+': its lenses go dim and come back')}
 {const up=id=>{const r=[];for(let c=q.POWER.C[id];c;c=q.POWER.C[c.parent])r.push(c.id);return r};for(const id of ['erpc4a:2','erpc4a:3','erpc4a:6','erpc4a:7','erpcsl5a:3'])ok(up(id).includes('epcsla')&&!up(id).some(k=>/^lpe:r|^lcal/.test(k)),'round 073 (E-A-94): '+id+' ('+(q.POWER.C[id]&&q.POWER.C[id].label)+') on the emergency power center, unswitched');ok(!q.POWER.C.f2exit,'no exit signs left on a normal panel');
  const ex=FIX.filter(f=>f.P==.22&&f.col&&f.y<FY(7)&&f.cid),bad=ex.filter(f=>!up(f.cid).includes('epcsla')&&!up(f.cid).includes('emr'));ok(ex.length>0&&bad.length==0,'every exit sign at the base ('+ex.length+') is on an emergency panel ('+bad.map(f=>f.cid).join(' ')+')')}
 // the fire command centre: its printed faces exist; the starter's live panel redraws
 ok(!!(MAT.fccSign&&MAT.fccKeys3&&MAT.fccSheet&&MAT.fccIcm),'the fire command centre\'s fittings are built');
 q.set({x:-63.5,y:8,z:-94,yaw:Math.PI,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(40);keys.KeyW=0;ok(Math.abs(q.state().y-8)<.05&&q.state().z<-92,'the elevator starter\'s desk stops you (z '+q.state().z.toFixed(2)+')');
 // (round 071a) FE 50 stops at the 2nd floor (A-A-22's opening); FE 48 / CE 5 have their entrances there (not run: shut)
 {const C=ELEV.cars.find(k=>k.id=='FE 50'),E2=HWD.filter(e=>e.f==2);ok(C&&C.func.includes(2)&&C.ents[2],'FE 50 serves the 2nd floor through its entrance on the corridor\'s north wall');
  ok(E2.some(e=>e.car=='lobby:FE 48')&&E2.some(e=>e.car=='lobby:CE 5'),'FE 48 and CE 5 have their 2nd floor entrances on the corridor\'s south wall');ok(LOBBY.fcc.VC['CE 5'].fl.includes(2)&&LOBBY.fcc.VC['FE 48'].fl.includes(2),'their readouts at the starter serve 2');
  const st=HALL.filter(s=>s.f==2).sort((a,b)=>Math.hypot(a.x+8.95,a.z-7)-Math.hypot(b.x+8.95,b.z-7))[0];ok(st&&Math.hypot(st.x+8.95,st.z-7)<7,'a call station by FE 50 on the 2nd floor');
  q.set({x:-8.95,y:Y,z:10,yaw:0,pit:0,god:false});q.frames(3);ok(ELEV.hall(st,C.y>FY(2)?-1:1)===true,'the call registers');let n=0;while(n<3000&&!(C.at==2&&C.ds=='open'&&C.door>.9)){q.frames(30);n+=30}
  ok(C.at==2&&C.door>.9,'FE 50 comes to the 2nd floor and opens ('+n+' frames)');keys.KeyW=1;q.frames(50);keys.KeyW=0;ok(q.state().z<6.8&&Math.abs(q.state().y-Y)<.2,'you walk into the car (z '+q.state().z.toFixed(2)+')');
  q.set({x:-8.95,y:Y,z:10,yaw:0,pit:0,god:false});q.frames(400)}
 q.set(S0);q.frames(2);return R.join('\n')})()
