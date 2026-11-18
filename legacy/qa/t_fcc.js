// round 070: the fire command centre works -- the starter console (zone I + the shuttles, the cars' keys, the firemen's recall), the fire alarm panels
// (WTC 1 primary on the model's system; the concourse, sub-grade and WTC 2 back-ups standing by), the network command centre's screens
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),I=q.INTER,find=re=>I.find(i=>{try{return re.test(i.label())}catch(e){return false}}),near=(re,x,y,z,d)=>I.filter(i=>{try{return re.test(i.label())&&i.p.distanceTo(new THREE.Vector3(x,y,z))<(d||3)}catch(e){return false}})[0];
 const fcs=FA.fcs,C=id=>ELEV.cars.find(c=>c.id==id);
 // the way in (the 3'-0" opening at the north-east), the console in the way
 q.set({x:-55.5,y:8,z:-99.7,yaw:Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(70);keys.KeyW=0;ok(q.state().x<-62.5&&Math.abs(q.state().y-8)<.05,'walks in through the north-east opening (x '+q.state().x.toFixed(1)+')');
 q.set({x:-80,y:8,z:-99.5,yaw:Math.PI,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(q.state().z<-97.6,'the fire command console stops you (z '+q.state().z.toFixed(2)+')');
 q.set({x:-63.5,y:8,z:-94,yaw:Math.PI,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(q.state().z<-92&&q.state().z>-93,'the starter\'s desk stops you (z '+q.state().z.toFixed(2)+')');
 q.set({x:-80,y:8,z:-80,yaw:0,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(90);keys.KeyW=0;ok(q.state().z>-87.5,'the enclosure wall stops you from the lobby (z '+q.state().z.toFixed(2)+')');
 // the starter console: every car has its window and its key (zone I's banks, the mid and high zone shuttles, the J cars, the freight cars); the keys and the
 // recall keys work on the cars the model runs and on the readout-only ones
 ok(['PE 1','PE 11','PE 12','PE 23','PE 24','PE 47','CE 6','FE 50','J1','J2','J3','FE 48'].every(id=>find(new RegExp('^'+id+' key'))),'a key for every car on the starter\'s sloped band (zone I banks A - D, mid and high zone shuttles, J1 - J3, the freight cars)');
 ok(!find(/^PE 7[5-9] key/),'no zone III car on the lobby\'s starter console');
 {const k=find(/^PE 14 key/),c=C('PE 14');k.use();ok(c.gen===false&&/OUT OF SERVICE/.test(k.label()),'PE 14\'s key: out of service');k.use();ok(c.gen===true,'and back in service')}
 {const k=find(/^PE 30 key/),v=LOBBY.fcc.VC['PE 30'];k.use();ok(v.ins===true&&/OUT OF SERVICE/.test(k.label()),'PE 30 (a readout-only car): its key takes it out of service');k.use();
  const v2=LOBBY.fcc.VC['PE 25'];v2.w=0;for(let i=0;i<8;i++)LOBBY.fcc.starter();q.frames(2);const moved=v2.tg!=null||v2.f!=1;const r=find(/^BANK A  ZONE I \/ BANK B  ZONE I firemen's recall/);r.use();ok(v2.fs&&moved,'a zone I car leaves on a trip; its bank\'s recall key puts it on FS1');
  v2.f=v2.fl[3];for(let i=0;i<30;i++){LOBBY.fcc.vstep(1)}ok(v2.f==1,'and brings it down to 1');r.use()}
 {const k=find(/^HIGH ZONE SHUTTLE firemen's recall/);k.use();q.frames(5);ok(ELEV.G.SHW.recall&&ELEV.G.SHE.recall&&C('PE 12').mode!='normal','the high zone shuttles\' recall key: both groups on firemen\'s recall');k.use();q.frames(5);ok(!ELEV.G.SHW.recall&&C('PE 12').mode=='normal','recall key off: back to normal')}
 // the fire alarm cabinets: shut, nothing inside can be reached; each of the ten opens
 const st=FA.st,T1='WTC 1 ',sw=(g,re)=>find(new RegExp('^'+g+' '+re));
 ok(fcs.doors.length==10&&!sw('WTC 1','speaker switch, FL 80:').ok(),'ten cabinet doors; shut, the switches behind them cannot be reached');
 for(const g of ['WTC 1','CONCOURSE','SUB-GRADE','WTC 2'])for(const i of I.filter(i=>{try{return new RegExp('^open the '+g+' fire alarm cabinet').test(i.label())}catch(e){return false}}))i.use();q.frames(40);
 ok(fcs.doors.every(d=>d.v>.9)&&sw('WTC 1','speaker switch, FL 80:').ok(),'all ten open');
 ok(fcs.sws.length>1300&&fcs.sws.every(w=>w.L&&w.L.length>1),fcs.sws.length+' switches and lamps, every one labelled');
 ok(FA.panels.some(p=>p.node=='MXL-V'),'the WTC 1 primary panel is the system\'s head end (MXL-V)');
 FA.trip(82,'PULL STATION TEST');q.frames(3);ok(st.floors.has(82)&&st.sounding.has(82),'an alarm on 82 reaches it');
 sw('WTC 1','ALARM ACK').use();ok(st.floors.get(82).acked,'ALARM ACK at the fire command station');sw('WTC 1','SIGNAL SILENCE').use();ok(!st.sounding.has(82)&&st.active.has(82),'SIGNAL SILENCE: speakers off, strobes on');
 sw('WTC 1','SYSTEM RESET').use();q.frames(3);ok(!st.floors.has(82)&&!st.active.size,'SYSTEM RESET clears it');
 // manual signals; the rest of the system knows of them
 sw('WTC 1','speaker switch, FL 80:').use();ok(fcs.spk.has(80)&&!st.active.size,'speaker switch FL 80 selects the floor (nothing sounds yet)');sw('WTC 1','common control switch, EVAC SIGNAL').use();ok(st.sounding.has(80)&&!st.sounding.has(82)&&st.mode[80]=='voice','EVAC SIGNAL: the evacuation signal on 80 only');
 {const vr=FA.panels.find(p=>p.node=='VR-75');q.set({x:0,y:FY(78),z:0,god:true});q.frames(6);const cv=vr.face.tex.image,d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;FA.st.dirty=true;q.frames(6);
  ok(vr&&vr.face&&/\|MANUAL EVAC - FIRE COMMAND,FL 80$/.test(vr.face.key()),'the 75th floor regional panel (VR-75) shows MANUAL EVAC - FIRE COMMAND, FL 80')}
 sw('WTC 1','speaker switch, FL 80:').ok();find(/key the WTC 1 paging microphone/).use();ok(!st.sounding.has(80)&&st.active.has(80),'the microphone keyed: the signal held off 80');q.frames(270);ok(st.sounding.has(80),'and back after the page');
 sw('WTC 1','common control switch, ALL CALL').use();ok(BUILT.every(f=>st.sounding.has(f)),'ALL CALL: every built floor');sw('WTC 1','common control switch, ALL CALL').use();sw('WTC 1','common control switch, EVAC SIGNAL').use();sw('WTC 1','speaker switch, FL 80:').use();ok(!st.active.size&&!fcs.spk.size,'switches off: quiet');
 sw('WTC 1','common control switch, ALERT SIGNAL').use();sw('WTC 1','speaker switch, FL 81:').use();ok(st.sounding.has(81)&&st.mode[81]=='tone','ALERT SIGNAL: the alert tone on 81');sw('WTC 1','common control switch, ALERT SIGNAL').use();sw('WTC 1','speaker switch, FL 81:').use();
 sw('WTC 1','group speaker switch, ZONE III').use();ok(fcs.spk.has(78)&&fcs.spk.has(110)&&!fcs.spk.has(77),'the ZONE III group switch selects 78 - 110');sw('WTC 1','group speaker switch, ZONE III').use();
 sw('WTC 1','common control switch, STAIRWAYS').use();ok(st.stairZone===true,'STAIRWAYS: the stairways\' speaker zone');sw('WTC 1','common control switch, STAIRWAYS').use();ok(st.stairZone===false,'and off');
 for(const t of ['8','2','#'])sw('WTC 1','key \\'+t+'$|^WTC 1 key '+t+'$').use();ok(fcs.spk.has(82),'the number pad: 8 2 # selects floor 82');sw('WTC 1','speaker switch, FL 82:').use();
 {const ph=FA.phones.find(p=>p.f==82&&p.kind=='ward');ph.ph.off=true;q.frames(3);ok(/RINGING/.test(sw('WTC 1','floor warden telephone switch, FL 82').label()),'82\'s warden telephone off its hook rings in at its switch');
  sw('WTC 1','floor warden telephone switch, FL 82').use();q.frames(3);ok(!ph.ph.conn,'the switch alone does not take it');find(/lift the WTC 1 red telephone/).use();q.frames(3);ok(ph.ph.conn===true,'red telephone lifted + the floor\'s switch: the call is taken');
  ph.ph.off=false;ph.ph.conn=false;find(/hang up the WTC 1 red telephone/).use();sw('WTC 1','floor warden telephone switch, FL 82').use()}
 // the back-up groups: their own switches, displays and telephones work on their own panels and touch nothing in the tower
 {const S=fcs.S;sw('WTC 2','speaker switch, FL 80:').use();sw('WTC 2','common control switch, EVAC SIGNAL').use();ok(S.T2.spk.has(80)&&S.T2.evac&&!st.active.size,'WTC 2 back-up: its switches work on its own panel; nothing sounds in 1 WTC');sw('WTC 2','speaker switch, FL 80:').use();sw('WTC 2','common control switch, EVAC SIGNAL').use();
  sw('CONCOURSE','speaker switch, CONC Z3:').use();ok(S.CC.spk.has(3),'the concourse back-up\'s zone switches');sw('CONCOURSE','speaker switch, CONC Z3:').use();sw('SUB-GRADE','fireman telephone switch, B2-1:').use();ok(S.SG.fman.has(11),'the sub-grade back-up\'s telephone switches');sw('SUB-GRADE','fireman telephone switch, B2-1:').use()}
 // the network command centers
 {const n=LOBBY.fcc.NS[1],kb=find(/pull out the NCC-WTC 1 keyboard/);ok(!find(/^NCC-WTC 1: F1/).ok(),'NCC keyboard in: its keys cannot be reached');kb.use();ok(n.out&&find(/^NCC-WTC 1: F1/).ok(),'pulled out');
  FA.trip(81,'PULL STATION TEST');q.frames(3);find(/^NCC-WTC 1: F1/).use();ok(st.floors.get(81).acked,'NCC-Tower 1 F1: ALARM ACK on the network');find(/^NCC-WTC 1: F5/).use();ok(st.floors.get(81).silenced,'F5: SIGNAL SILENCE');find(/^NCC-WTC 1: F3/).use();ok(n.pg==2,'F3: the floor map');
  find(/^NCC-WTC 1: F2/).use();ok(n.pg==0,'F2: back to the queue');find(/^NCC-WTC 1: F2/).use();ok(n.pg==1&&st.log.length>=4,'F2: the history log ('+st.log.length+' entries)');find(/^NCC-WTC 1: F6/).use();q.frames(3);ok(!st.floors.size,'F6: SYSTEM RESET');
  find(/pull out the NCC-WTC 2 keyboard/).use();find(/^NCC-WTC 2: F1/).use();ok(/NO EVENTS/.test(LOBBY.fcc.NS[11].msg),'a back-up NCC: its own (empty) network');find(/push the NCC-WTC 2 keyboard back/).use();find(/push the NCC-WTC 1 keyboard back/).use()}
 for(const d of fcs.doors)d.t=0;q.frames(40);
 // chairs, the lobby doors
 ok(FURN.SEATS.filter(s=>Math.abs(s.y-8)<.1).length==4,'four chairs in the fire command centre (you can sit in them)');
 {const L=q.DOORS.filter(d=>d.o&&d.o.style=='lobby'),out=d=>{const s=d.o.swing,nx=d.o.uz*s,nz=-d.o.ux*s;return Math.abs(d.o.cx)>Math.abs(d.o.cz)?nx*Math.sign(d.o.cx)>0:nz*Math.sign(d.o.cz)>0};
  const per=L.filter(d=>Math.max(Math.abs(d.o.cx),Math.abs(d.o.cz))>100);ok(per.length>=16&&per.every(out)&&L.every(d=>!d.o.both),per.length+' exterior leaves swing outward (none double-acting)');
  const vs=L.filter(d=>Math.abs(d.o.cx+89)<3);ok(vs.length==8&&vs.every(d=>d.o.uz*d.o.swing<0),'the west vestibule\'s eight leaves swing west, toward the street')}
 q.set(S0);q.frames(2);return R.join('\n')})()
