// round 077b: the user's fifteen notes on 077 (2026-11-23) -- the lamps through the smoke, the clock's 10 s steps, the broken lights by the blown
// entrances, the marble by the elevator doors, the damage only after the blast, 1 WTC's floors from outside, the fire by bays (windows, soot, smoke), more
// FCC lights, the lobby's glass in two stages and not the railings, the escalators, the jams, the cars held then resuming, the exits' pull stations
(()=>{const R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),q=__qa,D=q.DAY,TA=D.TA,TB=D.TB,L=q.LU;
 const at=(clk,o)=>{q.set(Object.assign({clk,day:0,x:300,y:900,z:-300,yaw:0,pit:0,god:true},o||{}));q.frames(2)};
 // 2: the clock -- a wheel notch over it is 10 s
 {at(30000);const C=document.getElementById('clock'),t0=clk;C.dispatchEvent(new WheelEvent('wheel',{deltaY:40,bubbles:true,cancelable:true}));q.frames(1,false);const d=clk-t0;
  C.dispatchEvent(new WheelEvent('wheel',{deltaY:-40,bubbles:true,cancelable:true}));ok(Math.abs(d-10)<1.5,'the clock: a notch is 10 s ('+d.toFixed(1)+')')}
 // 1 / 3: the broken lights, by the blown entrances; their lenses out in the shader; the rest lit
 {const B=q.DMG.blown(),LT=LIGHT._dbg().LT;at(TA+30);const dead=LT.filter(L_=>L_.f&&L_.f.dead),near=f=>Math.min(...B.filter(b=>f.y>=b.y0&&f.y<=b.hc).map(b=>Math.hypot(f.x-b.face[0],f.z-b.face[1])),1e9);
  const close=FIX.filter(f=>near(f)<12&&!(f.omni&&f.P<1)&&!String(f.cid).startsWith('flash')),cd=close.filter(f=>f.dead).length;
  ok(dead.length>20&&dead.every(L_=>!L_.on&&near(L_.f)<55),dead.length+' lights broken, every one within 55\' of a blown entrance');
  ok(cd>=close.length*.8,'within 12\' of a blown entrance '+cd+' of '+close.length+' are out');
  ok(L.uDeadN.value>=Math.min(256,LT.filter(L_=>L_.f&&L_.f.dead).length)&&L.tDead.value,'the broken lenses out in the shader ('+L.uDeadN.value+')');
  at(TA-30);ok(L.uDeadN.value==0,'before the impact: none')}
 // 5: the damage not before the blast reaches it
 {at(TA+.05,{god:false,x:-54.5,y:FY(78),z:15});const A=q.DMG.areas();const a78=A.filter(a=>a.y0>FY(78)-2&&a.y0<FY(78)+1);ok(a78.length>0&&a78.every(a=>!a.g.visible),'8:46:40.05 on 78: the damage not there yet ('+a78.length+' areas)');
  at(TA+3,{god:false,x:-54.5,y:FY(78),z:15});ok(a78.some(a=>a.g.visible),'... there once the blast has come down the shafts')}
 // 9: more calls at the FCC
 ok(D.CALLS[0].length==26&&D.CALLS[1].length==20,'the FCC\'s calls: 26 in 1 WTC, 20 in 2 WTC');
 // 11: the lobby's glass: a quarter at the impact, more when 2 WTC falls; not the railings (the shader's outer-wall test)
 {at(TA+60);const a=GLASSU.uShat.value;at(q.COL.TC[1]+20);const b=GLASSU.uShat.value;at(TA-60);ok(a==1&&b==2&&GLASSU.uShat.value==0,'the lobby\'s glass: some at 8:46:40, more at 9:59, none before');
  ok(/max\(abs\(vW\.x\),abs\(vW\.z\)\)>WHP-6\.0/.test(MAT.glassLobby.fragmentShader),'... only in the outer wall: the railings stay whole')}
 // 12: the escalators stop a minute after the impact
 {at(TA+30);const a=ESC.U.every(u=>u.run);at(TA+61);const b=ESC.U.every(u=>!u.run);at(TA-30);ok(a&&b&&ESC.U.every(u=>u.run),'the escalators stop a minute after the impact ('+ESC.U.length+'), and run again dragged back')}
 // 14: every car stops; the unaffected ones held a while, then free
 {at(TA-5);at(TA+.5);at(TA+3);const C=ELEV.cars.filter(c=>!c.out&&!c.stuck&&!c.drop),held=C.filter(c=>c.holdT>TA+2.2);
  ok(C.length>0&&held.length==C.length&&C.every(c=>c.holdT<TA+95),'8:46:43: '+held.length+' cars untouched by the impact held (to '+Math.round(Math.max(...C.map(c=>c.holdT))-TA)+' s after)');
  at(TA-60);ok(ELEV.cars.every(c=>c.holdT==null),'... free again dragged back')}
 // 15: a pull station at every exit
 {const S=FA.stations.filter(s=>s.f<=2).map(s=>s.label);for(const l of ['NORTH ENTRANCE','EAST ENTRANCE','SOUTH ENTRANCE','WEST VESTIBULE','6 WTC ENTRANCE','3 WTC ENTRANCE'])ok(S.includes(l),'a pull station: '+l)}
 // 6: 1 WTC's floors from outside: the low-detail model on foot too
 {at(TA-600,{god:false,x:0,y:BASE.Y2,z:-180});ok(q.VIS.low().length>50,'out on the plaza: 1 WTC\'s floors drawn ('+q.VIS.low().length+')')}
 // 7 / 8: the fire by bays -- the maps, spreading; the smoke darker as it burns
 {at(TA+600);const fA=L.tFireA.value,fB=L.tFireB.value;const cnt=(tx,s)=>{let n=0,m=0;for(let i=0;i<tx.image.data.length;i+=4){if(tx.image.data[i]>=0){m++;if(tx.image.data[i]<s)n++}}return [n,m]};
  const a10=cnt(fA,600),a60=cnt(fA,3600);ok(fA&&fB&&a10[0]>0&&a60[0]>a10[0]*1.5,'1 WTC\'s fire spreads: '+a10[0]+' bays burning 10 min on, '+a60[0]+' an hour on (of '+a10[1]+')');
  ok(Math.abs(L.uFireT.value.x-600)<1,'the shaders\' fire clock');
  at(TA+1500);const sm=D.fx()[0].g.children[1].material.uniforms;ok(sm.uDk.value>.99,'the smoke dark 25 min on');at(TA+60);ok(D.fx()[0].g.children[1].material.uniforms.uDk.value<.05,'... light at first')}
 // 13: the jams -- t_day
 return R.join('\n')})()
