// THE DAY (round 076): the two aircraft and their impacts on the game clock -- 8:46:40 into 1 WTC's north face, 9:03:11 into 2 WTC's south face.
// The aircraft to scale; each one's roll and place solved from the NIST drawing's wing tips; the holes; the flicker; the automatic alarm; killed + Reset;
// everything back as it was when the clock is dragged back
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),D=q.DAY,TA=D.TA,TB=D.TB,I=D.info(),EV=D.ev(),f2=v=>v.toFixed(2);
 const auto=()=>[...FA.st.floors.values()].filter(o=>o.causes.includes('AUTOMATIC ALARM')).length;   // (the day's own alarm: other tests in the same page may leave theirs)
 const at=(clk,o)=>{q.set(Object.assign({clk,day:0,x:300,y:900,z:-300,yaw:0,pit:0,god:true},o||{}));q.frames(2)};
 ok(TA==31600&&TB==32591,'the times: 8:46:40 and 9:03:11');
 // ---- the aircraft
 for(const a of I)ok(Math.abs(a.len-159.17)<.3&&Math.abs(a.span-156.08)<.3&&Math.abs(a.top+14.3-52)<.6,a.liv+': a 767-200 to scale -- '+f2(a.len)+' long (159\'-2"), '+f2(a.span)+' span (156\'-1"), the fin\'s tip '+f2(a.top+14.3)+' over the wheels\' line (52\'-0")');
 ok(Math.abs(I[0].v-443*5280/3600)<.01&&Math.abs(I[1].v-542*5280/3600)<.01,'their speeds: 443 and 542 mph ('+f2(I[0].v)+' / '+f2(I[1].v)+' ft/s)');
 ok(Math.abs(I[0].roll-25)<=2&&Math.abs(I[1].roll-38)<=2,'the roll solved from the drawings\' wing tips: '+I[0].roll.toFixed(1)+' and '+I[1].roll.toFixed(1)+' deg, left wing down (NIST: 25 +- 2, 38 +- 2)');
 ok(I.every(a=>Math.max(...a.tipErr)<2.5),'the model\'s wing tips cross the face at the drawing\'s tip marks (within '+f2(Math.max(...I.flatMap(a=>a.tipErr)))+'\')');
 ok(I.every(a=>Math.max(...a.engErr)<6),'its engines at the drawing\'s engine rings (within '+f2(Math.max(...I.flatMap(a=>a.engErr)))+'\'; a ring is 9\' across)');
 ok(I.every(a=>a.finErr<10),'its fin\'s tip by the drawing\'s mark (within '+f2(Math.max(...I.map(a=>a.finErr)))+'\')');
 ok(I[0].hit[1]>FY(96)&&I[0].hit[1]<FY(97)&&Math.abs(I[0].hit[0])<8,'American 11\'s nose meets 1 WTC\'s north face on the 96th floor, '+f2(I[0].hit[0])+'\' off its centre');
 ok(I[1].hit[1]>q.TOWER2.FY(81)&&I[1].hit[1]<q.TOWER2.FY(82)&&I[1].hit[0]>q.TOWER2.CX+10,'United 175\'s nose meets 2 WTC\'s south face on its 81st floor, '+f2(I[1].hit[0]-q.TOWER2.CX)+'\' east of its centre');
 // ---- the masks
 {const M=DATA_IMPACT.t1,t=LU.tHoleA.value.image,px=(col,el,ch)=>{const x=Math.round(M.x57+(M.c0+57-col)*M.pxcol-M.x0),y=Math.round(M.yref-(el-M.elref)*M.pxft-M.y0);return x<0||y<0||x>=t.width||y>=t.height?0:t.data[(y*t.width+x)*4+ch]};
  ok(px(128,1480,0)==255&&px(132,1470,0)==255&&px(150,1480,0)==0&&px(120,1460,0)==0,'1 WTC\'s mask: gone at columns 128 / 132 on 95 - 96, standing at 150 and at 120 low');
  {let sc=0,gone=0;for(let e=1454;e<1464;e+=.2){sc+=px(148,e,1)==255;gone+=px(148,e,0)==255}ok(sc>0&&!gone,'the cladding scarred, not gone, out towards the left wing\'s tip (column 148)')}}
 // ---- before, the approach, after
 at(TA-200);ok(!EV[0].box.visible&&LU.uHoleSA.value.z==0&&!D.fx()[0].g.visible&&LU.uBurnA.value.x>1e8,'8:43:20: no aircraft, no hole, no fire');
 at(TA-10);{const p=EV[0].place(-10),d=p.distanceTo(new T.Vector3(...I[0].hit));ok(EV[0].box.visible&&Math.abs(d-6497.3)<.5&&p.z<-6000&&p.y>I[0].hit[1]+1100,'10 s before: American 11 is 6,497\' out to the north, '+Math.round(p.y-I[0].hit[1])+'\' above its mark, coming down 10.6 deg')}
 at(TA+1);ok(!EV[0].box.visible&&LU.uHoleSA.value.z==1&&D.fx()[0].g.visible&&LU.uBurnA.value.x==FY(92)&&LU.uHoleSB.value.z==0,'8:46:41: the aircraft is in, the hole is there, the fire floors 92 - 99 burnt; 2 WTC whole');
 // ---- the flicker and the screens
 at(TA+.35);{const m=MAT['lens:'+Object.keys(POWER.C).find(id=>MAT['lens:'+id]&&POWER.fed(id))];ok(LU.uPow.value<.2&&FA.faces[0].mesh.material.color.r<.1&&LOBBY.fcc.screens.length>=5&&LOBBY.fcc.screens.every(m=>m.color.r<.1),'0.4 s after: the light is out ('+LU.uPow.value+'), the fire alarm\'s faces and the fire command centre\'s '+LOBBY.fcc.screens.length+' screens dark');ok(m&&m.color.r<m.userData.base.r*.5,'a mains-fed lens dims with it')}
 at(TA+.65);ok(LU.uPow.value>.5,'a stutter at 0.7 s ('+LU.uPow.value+')');
 at(TA+3);ok(LU.uPow.value==1&&FA.faces[0].mesh.material.color.r==1&&LOBBY.fcc.screens.every(m=>m.color.r==1),'3 s after: back on (the flicker 2.2 s), the faces lit');
 ok(D.flick(-1)==1&&D.flick(2.3)==1&&D.flick(.4)<.1,'the flicker\'s length: under 2.3 s');
 // ---- the automatic alarm (round 076b: 8:47:10, after the flicker)
 at(TA+28);ok(auto()==0&&FA.EXT.T1.f.size==0,'8:47:08: no automatic alarm yet (the flicker over at 8:46:42)');
 at(TA+30.5);q.frames(8);{const fl=[...FA.st.floors.keys()].sort((a,b)=>a-b);ok(D.AL_D==30&&BUILT.every(f=>FA.st.floors.has(f))&&auto()>=BUILT.length,'8:47:10: the automatic alarm on every floor with a panel ('+fl.join(' ')+')');
  ok(BUILT.every(f=>FA.st.sounding.has(f)),'sounding on 77 - 83');ok(!FA.fcs.evac&&!FA.fcs.alert&&FA.st.manual.size==0,'no signal from the fire command station (no announcement)');
  const all=new Set([...FA.st.floors.keys(),...FA.EXT.T1.f.keys()].filter(f=>f>=1));ok(all.size==84&&[...all].every(f=>f<=84),'the fire command station: 1 WTC\'s floors 1 - 84 in alarm ('+all.size+')');
  ok(FA.fcs.lit('T1','spk',50)&&FA.fcs.lit('T1','spk',82)&&FA.fcs.lit('T1','spk',1)&&!FA.fcs.lit('T1','spk',90)&&!FA.fcs.lit('T2','spk',50),'their speaker switches lit at 1 WTC\'s cabinets (50, 82, 1 -- not 90; 2 WTC\'s dark)')}
 // the telephones: floors not built call in at random times; built floors only from their own handsets
 {const C=D.CALLS[0],c=C[0];ok(C.length==26&&C.every(c=>!BUILT.includes(c.f)&&c.f>=3&&c.f<=84),'1 WTC: 26 calls from floors that are not built ('+C.map(c=>c.kind[0]+c.f).join(' ')+')');
  at(c.t0-1);ok(!FA.fcs.calling('T1',c.kind,c.f),'before its call, '+c.kind+' switch FL '+c.f+' dark');
  at(c.t0+1);ok(FA.fcs.calling('T1',c.kind,c.f)&&FA.EXT.T1.calls.length>0,'its call: the '+c.kind+' switch FL '+c.f+' flashing');
  FA.fcs[c.kind].add(c.f);FA.fcs.hand=true;q.frames(2);ok(!FA.fcs.calling('T1',c.kind,c.f)&&FA.fcs.lit('T1',c.kind,c.f),'answered (its switch closed, the red telephone lifted): steady');FA.fcs[c.kind].delete(c.f);FA.fcs.hand=false;
  at(c.t1+1);ok(!FA.fcs.calling('T1',c.kind,c.f),'hung up after '+Math.round(c.t1-c.t0)+' s');
  ok(!BUILT.some(f=>FA.fcs.calling('T1','ward',f)),'no built floor flashes on its own')}
 // ---- inside 1 WTC after the impact (round 076b: the user's answer 5)
 {const B=q.DMG.blown(),nm=B.map(b=>String(b.e.car).replace('lobby:','')+'@'+b.e.f);
  ok(['PE 81','PE 86','PE 87','PE 92','PE 93','PE 98'].every(c=>nm.includes(c+'@78'))&&!nm.some(n=>/^PE 7[5-9]@78|^PE 80@78/.test(n)),'78: banks B - D blown out (PE 81 - 98), bank A not');
  ok(BUILT.every(f=>nm.includes('FE 50@'+f)&&nm.includes('CE 6@'+f))&&nm.includes('FE 50@1')&&nm.includes('CE 6@1')&&nm.includes('PE 7@1'),'FE 50 and CE 6 on every built floor down to the lobby, and the lobby\'s 7');
  at(TA-30);ok(B.every(b=>b.e.panels.every(p=>p.m.visible))&&!ELEV_OUT&&GLASSU.uShat.value==0&&!q.DMG.areas()[0].g.parent.visible,'8:46:10: every hoistway door there, the cars running, the lobby glass whole');
  at(TA+20);ok(B.every(b=>b.e.panels.every(p=>!p.m.visible&&p.col.y1<-9000)),'8:47:00: their hoistway doors gone');
  const b=B.find(b=>b.e.f==78),e=b.e,fx=b.face[0]+e.n[0]*.6,fz=b.face[1]+e.n[1]*.6;ok(!!blockedAt(b.face[0]-e.n[0]*.3,b.face[1]-e.n[1]*.3,e.y0,.3,5.8),'the doorway stays solid (nobody walks into the hoistway)');
  ok(GLASSU.uShat.value==1,'the lobby\'s glass shattered');
  // the elevators
  at(TA-30);at(TA+1);ok(ELEV_OUT,'through the flicker every car frozen');for(let i=0;i<20;i++)q.frames(30);at(TA+20);q.frames(2);
  const C=ELEV.cars,dmg=C.filter(c=>c.out=='DMG').map(c=>c.id),st=C.filter(c=>c.stuck),fell=C.filter(c=>c.out=='FELL'||(c.drop&&c.drop.fail)),run=C.filter(c=>!c.out&&!c.stuck&&!c.drop);
  ok(!ELEV_OUT&&dmg.length==20&&dmg.includes('CE 6')&&dmg.includes('FE 50')&&dmg.includes('PE 90'),'after the flicker: banks B - D, CE 6, FE 50 out for good ('+dmg.length+')');
  ok(fell.length==1&&st.length>2&&run.length>5,'one car lost its brakes ('+fell.map(c=>c.id)+'), '+st.length+' stuck, '+run.length+' running');
  {const S=ELEV.status(),all=Object.values(S).flatMap(g=>g.cars);ok(all.filter(c=>c.out).length>=20&&all.filter(c=>c.stuck).length==st.length&&all.filter(c=>c.out||c.stuck).every(c=>c.trouble),'the starter panels: the dead and stuck cars OUT / STP with their trouble lights');
   const VC=LOBBY.fcc.VC;ok(VC['PE 8']&&VC['PE 8'].out&&Object.values(VC).some(v=>v.stuck),'the fire command centre\'s readouts: PE 8 OUT (fell), others STP')}
  {const c=st[0];let n=0;while(c.stuck&&n<200){c.gen=false;q.frames(1);c.gen=true;q.frames(1);n++}ok(!c.stuck,'a stuck car ('+c.id+') started again after its power was cycled '+n+' times (1 in 7)')}
  const hc=ELEV.cars.find(c=>!c.out&&!c.stuck&&!c.drop);ok(!!hc,'a car still running: '+(hc&&hc.id));
  // the doors that jam
  {const J=DOORS.filter(d=>d.jamAt!=null),d=J.sort((a,b)=>a.jamAt-b.jamAt)[0],a0=d.ang;const up=J.filter(d=>d.y0>FY(70)).length/Math.max(1,DOORS.filter(d=>d.y0>FY(70)).length),lo=J.filter(d=>d.y0<FY(9)).length/Math.max(1,DOORS.filter(d=>d.y0<FY(9)).length);ok(J.length>DOORS.length*.04&&up>lo*2.5,J.length+' of '+DOORS.length+' doors jam after the impact -- '+(up*100).toFixed(0)+'% up high, '+(lo*100).toFixed(0)+'% low down');
   at(d.jamAt+1);doorAct(d,0);for(let i=0;i<40;i++)q.frames(1);ok(Math.abs(d.ang-a0)<1e-6,'a jammed door does not move ('+Math.round(d.jamAt-TA)+' s after)')}
  // the water
  {at(TA+300);const n0=q.DMG.wet().filter(w=>w.on()).length;at(9*3600+40*60);const n1=q.DMG.wet().filter(w=>w.on()).length;ok(n0==0&&n1>=q.DMG.wet().length-1,'8:51:40 dry; 9:40: water across the concourse level\'s east side, out of stairs A and C, the leaks in the main corridor, by stair B ('+n1+')')}
  q.set({clk:TA+1800,day:0,x:-80,y:BASE.Y2,z:0,god:false});q.frames(3);ok(q.DMG.haze().material.uniforms.uA.value>.06&&q.LU.uFogD.value>.004,'the lobby\'s haze half an hour on: veil '+q.DMG.haze().material.uniforms.uA.value.toFixed(2)+', fog '+q.LU.uFogD.value.toFixed(4)+'/ft (never clears)');
  q.set({clk:TA+60,day:0,x:-54.5,y:FY(78),z:8,yaw:0,god:false});q.frames(3);const h78=q.DMG.haze().material.uniforms.uA.value;q.set({x:-80,y:BASE.Y2,z:0});q.frames(3);const hl=q.DMG.haze().material.uniforms.uA.value;
  q.set({x:400,y:BASE.Y2,z:0});q.frames(2);ok(h78>.18&&hl>.12&&!q.DMG.haze().visible,'smoke indoors a minute on: 78 '+h78.toFixed(2)+', the lobby '+hl.toFixed(2)+'; none out of doors');
  at(TA-30);ok(B.every(b=>b.e.panels.every(p=>p.m.visible&&p.col.y1>-9000))&&!ELEV_OUT&&ELEV.cars.every(c=>!c.out&&!c.stuck&&!c.drop),'dragged back: the doors back, every car running')}
 // ---- United 175
 at(TB-200);ok(LU.uHoleSA.value.z==1&&LU.uHoleSB.value.z==0&&!EV[1].box.visible,'8:59:51: 1 WTC burning, 2 WTC whole');
 at(TB-5);{const p=EV[1].place(-5);ok(EV[1].box.visible&&p.z>I[1].hit[2]+3500&&p.x<I[1].hit[0]-800,'5 s before: United 175 is 3,975\' out to the south-south-west ('+Math.round(p.x)+', '+Math.round(p.z)+')')}
 at(TB+.35);{const t2f=FA.faces.filter(F=>F.gk=='T2'),t1f=FA.faces.filter(F=>F.gk!='T2'),ncc=LOBBY.fcc.screens;
  ok(LU.uHoleSB.value.z==1&&LU.uPow.value==1&&t1f.every(F=>F.mesh.material.color.r==1),'9:03:11: the hole in 2 WTC\'s south face; 1 WTC\'s lights and its own panels steady');
  ok(t2f.length>0&&t2f.every(F=>F.mesh.material.color.r<.1)&&ncc.find(m=>m.userData.ncc==11).color.r<.1&&ncc.filter(m=>m.userData.ncc!=11).every(m=>m.color.r==1),'only 2 WTC\'s back-up cabinet and its NCC blink')}
 at(TB+2);ok(FA.EXT.T2.f.size==0,'9:03:13: 2 WTC no alarm while its panel is dark');
 at(TB+3);ok(FA.faces.every(F=>F.mesh.material.color.r==1)&&D.fx()[1].g.visible&&LU.uBurnB.value.x==FY(78),'3 s after: 2 WTC\'s panels back; its fire floors 78 - 83 burnt');
 at(TB+3);q.frames(3);ok(D.AL_D2<3&&FA.EXT.T2.f.size==76&&FA.fcs.lit('T2','spk',40)&&FA.fcs.lit('T2','spk',76)&&!FA.fcs.lit('T2','spk',80),'9:03:13: as its panel comes back, 2 WTC\'s floors 1 - 76 in alarm at its own cabinets ('+FA.EXT.T2.f.size+'; 77 up dark)');
 {const c=D.CALLS[1][0];at(c.t0+1);ok(FA.fcs.calling('T2',c.kind,c.f),'2 WTC: a call from FL '+c.f+' flashes its '+c.kind+' switch');
  FA.extCmd('T2','ack');ok([...FA.EXT.T2.f.values()].every(o=>o.acked),'2 WTC\'s ALARM ACK acknowledges its floors')}
 // ---- the clock dragged back
 at(TA-60);q.frames(3);ok(LU.uHoleSA.value.z==0&&LU.uHoleSB.value.z==0&&!D.fx()[0].g.visible&&!D.fx()[1].g.visible&&auto()==0&&FA.EXT.T1.f.size==0&&FA.EXT.T2.f.size==0&&FA.EXT.T1.calls.length==0,'dragged back to 8:45:40: both towers whole, no fire, the alarms and calls cleared');
 // ---- on 82 at the impact: alive; on 95: killed, and Reset
 q.set({clk:TA-.06,day:0,x:53.5,y:FY(82),z:12,yaw:0,pit:0,god:false});q.frames(6);ok(!D.isDead()&&P.started,'on the 82nd floor at 8:46:40: alive');
 at(TA-60);q.set({clk:TA-.06,day:0,x:20,y:FY(95),z:-80,yaw:0,pit:0,god:false});q.frames(6);ok(D.isDead()&&!P.started&&document.getElementById('dead').style.opacity=='1','on the 95th floor at 8:46:40: killed -- the screen to black, the clock stopped');
 document.getElementById('deadB').click();q.frames(3);
 {const s=q.state();ok(!D.isDead()&&P.started&&Math.abs(s.x+109)<.5&&Math.abs(s.z+5)<.5&&$('clock').firstChild.nodeValue.startsWith('08:00:0')&&LU.uHoleSA.value.z==0,'Reset: at the start under the carport, 8:00, the tower whole ('+$('clock').firstChild.nodeValue+')')}
 q.set({clk:TA-.06,day:0,x:300,y:FY(95),z:-300,god:true});q.frames(6);ok(!D.isDead(),'god mode is not killed');
 {const X=__qa.DMG;ok(X.ceilAt(-10,9,48)>60&&X.ceilAt(0,31,40)>80&&X.ceilAt(-9,-7,20)<10,'no ceiling over the concourse\'s and the plaza\'s lobbies is made up (nothing hung there in the air); B1\'s is found ('+(X.ceilAt(-9,-7,20)+7).toFixed(1)+"' up)")}
 at(8*3600);q.frames(2);
 return R.join('\n')})()
