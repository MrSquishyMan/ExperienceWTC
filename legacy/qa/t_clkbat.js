// the batteries run on the game clock (the user, 2026-11-13): drag / scroll the clock forward with a circuit off and its battery
// runs flat; back, and it comes back
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),C=$('clock'),wheel=d=>C.dispatchEvent(new WheelEvent('wheel',{deltaY:d,bubbles:true,cancelable:true}));
 const b=POWER.C.stairL82.batt;b.left=b.full;POWER.toggle('stair82');q.frames(1);ok(POWER.live('stairL82')&&!POWER.fed('stairL82'),'82 STAIR LTG off: the landing light on its battery ('+Math.round(b.left/60)+' min)');
 const t0=$('clock').firstChild.nodeValue;wheel(240);q.frames(1);ok(Math.abs(b.left-(b.full-3600))<5,'clock scrolled +1 h ('+t0+' -> '+$('clock').firstChild.nodeValue+'): '+Math.round(b.left/60)+' min left');
 wheel(160);q.frames(1);ok(!POWER.live('stairL82'),'scrolled another 40 min: run flat, the landing dark');
 wheel(-200);q.frames(1);ok(POWER.live('stairL82')&&Math.abs(b.left-(b.full-5400+3000))<5,'scrolled back 50 min: lit again, '+Math.round(b.left/60)+' min left');
 POWER.toggle('stair82');b.left=b.full;q.frames(1);
 const e=POWER.C.exit82.batt;POWER.C.exit82.on=false;POWER.refresh();wheel(490);q.frames(1);ok(!POWER.live('exit82'),'exit signs: 2 h 2 min on the clock, dark');POWER.C.exit82.on=true;e.left=e.full;POWER.refresh();LIGHT.circuits();
 return R.join('\n')})()
