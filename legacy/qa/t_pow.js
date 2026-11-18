// power (E-A-83 / 91 / 113): L82S on Elec Cl S's east wall -- its CORE LTG breaker darkens the core; the LP feeder switch on 81 (the
// tap for 81-84) kills L81N-L84N but not the emergency; the closets' bulbs on the ERP-C
(()=>{const q=__qa,R=[],Y=FY(82),ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m);
 const it=(lab,x,y,z)=>q.INTER.filter(i=>(!i.ok||i.ok())&&i.label()==lab).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y,a.p.z-z)-Math.hypot(b.p.x-x,b.p.y-y,b.p.z-z))[0];
 q.set({x:-9.6,y:Y,z:40.54,yaw:-Math.PI/2,pit:-0.05});q.frames(2);let i=q.pick();ok(i&&i.label()=='open L82S','aim at L82S: '+(i?i.label():'none'));
 q.use();q.frames(30);
 const c0=q.cam.position,d2=i=>(i.p.x-c0.x)**2+(i.p.y-c0.y)**2+(i.p.z-c0.z)**2,tgt=q.INTER.filter(i=>i.label()=='switch off CORE LTG').sort((a,b)=>d2(a)-d2(b))[0];
 const dx=tgt.p.x-c0.x,dy=tgt.p.y-c0.y,dz=tgt.p.z-c0.z;
 q.set({yaw:Math.atan2(-dx,-dz),pit:Math.atan2(dy,Math.hypot(dx,dz))});q.frames(1);i=q.pick();ok(i&&i.label()=='switch off CORE LTG','aim breaker: '+(i?i.label():'none'));
 const l0=q.LIGHT.at(-30,Y+.01,-11,0,1,0).reduce((a,b)=>a+b,0),t0=performance.now();q.use();R.push('toggle ms '+(performance.now()-t0).toFixed(0));q.frames(2);
 const l1=q.LIGHT.at(-30,Y+.01,-11,0,1,0).reduce((a,b)=>a+b,0);
 ok(!q.POWER.live('core82')&&q.POWER.live('tenS82')&&q.POWER.live('emltg82')&&l1<l0*.8,'CORE LTG off: the core corridor dark ('+l0.toFixed(2)+' -> '+l1.toFixed(2)+'), tenant + emergency lit');
 q.POWER.toggle('core82');
 const sw=it('switch off LP FDR N 81-84',12.2,FY(81)+5,-39);ok(sw&&Math.abs(sw.p.y-FY(81)-5.6)<1.5,'the LP feeder switch on 81 (N)');
 sw.use();ok(!q.POWER.live('tenN82')&&q.POWER.live('tenN80')&&q.POWER.live('tenS82')&&q.POWER.live('emltg82'),'switch off: L81N-L83N dead, L80N (77\'s tap) + S + emergency on');
 it('switch on LP FDR N 81-84',12.2,FY(81)+5,-39).use();ok(q.POWER.live('tenN82'),'back on');
 ok(q.POWER.C.emltg82.parent=='erpc82'&&q.POWER.C.emltg79.parent=='erpc78'&&q.POWER.C.elob82.parent=='rpS82','circuits: CORE LTG & RECEPTS on the ERP-C, ELEV LOBBY LTG on R82S');
 q.frames(2);return R.join('\n')})()
