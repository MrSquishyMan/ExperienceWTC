// sprinkler head test (the user, 2026-11-13): a head opened flows (the floor control valve open), sprays, puddles (growing,
// walls stop it), WATERFLOW after the retard; SYSTEM RESET shuts it off; with the floor control valve shut it does not flow
(()=>{const q=__qa,R=[],S=FA.st,ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m);
 const PV=[-13.1,FY(78)+3.6,17.95],at=(lab,x,y,z)=>INTER.filter(i=>(!i.ok||i.ok())&&i.label()==lab).sort((a,b)=>Math.hypot(a.p.x-x,a.p.y-y,a.p.z-z)-Math.hypot(b.p.x-x,b.p.y-y,b.p.z-z))[0];
 const use=(lab,x,y,z)=>{const i=at(lab,x,y,z);if(!i){R.push('FAIL no "'+lab+'"');return false}i.use();return true};
 const H=FA.heads.filter(h=>h.f==78).sort((a,b)=>Math.hypot(a.x+40,a.z-40)-Math.hypot(b.x+40,b.z-40))[0];
 ok(FA.heads.length>500&&H,'heads: '+FA.heads.length+' (78: one at '+[H.x,H.z].map(v=>v.toFixed(1))+')');
 use('test the sprinkler head',H.x,H.y,H.z);q.frames(30);
 ok(H.open&&H.spray.visible&&H.cover.visible,'opened: the plate drops, it sprays');
 q.frames(300);ok(!S.floors.get(78),'10 s: no alarm yet (retard)');
 q.frames(360);ok(S.floors.get(78)&&S.floors.get(78).causes.includes('WATERFLOW'),'22 s: WATERFLOW on 78');
 const R1=H.R;q.frames(600);ok(H.R>R1+1,'the puddle grows ('+R1.toFixed(1)+' -> '+H.R.toFixed(1)+' ft)');
 ok(Math.max(...H.ext)<16.01&&Math.min(...H.ext)>=0,'walls bound it: '+Math.min(...H.ext).toFixed(1)+'..'+Math.max(...H.ext).toFixed(1)+' ft');
 {const o=at('open the fire alarm panel',...PV);if(o&&Math.hypot(o.p.x-PV[0],o.p.y-PV[1],o.p.z-PV[2])<2)o.use()}q.frames(40);use('SYSTEM RESET',...PV);q.frames(4);
 ok(!H.open&&!H.spray.visible&&!S.floors.get(78),'SYSTEM RESET: shut off, 78 normal');
 const R2=H.R;q.frames(300);ok(H.R<R2&&H.pud.visible,'the puddle dries off slowly');
 // the floor control valve shut: the head opens, nothing flows
 const v=FA.valves.find(v=>v.f==78);v.open=false;use('test the sprinkler head',H.x,H.y,H.z);q.frames(30);
 ok(H.open&&!H.spray.visible,'floor control valve shut: no water');v.open=true;q.frames(5);ok(H.spray.visible,'valve opened: it flows');
 use('SYSTEM RESET',...PV);q.frames(4);
 return R.join('\n')})()
