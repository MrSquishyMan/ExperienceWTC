// furniture on 82 (furnish82.py / 25_furn.js): built, solid, every door on 82 still opens fully, sit / stand
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),Y=FY(82);
 ok(FURN.SEATS.length>150,'82: '+DATA_FURN_F82.items.length+' items, '+FURN.SEATS.length+' seats');
 const D82=DOORS.filter(d=>Math.abs(d.y0-Y)<1),tight=D82.filter(d=>d.max<1.5);
 ok(tight.length==0,'every door on 82 opens past 86 deg ('+D82.length+' doors)'+(tight.length?': '+tight.map(d=>d.cx.toFixed(1)+','+d.cz.toFixed(1)+' '+(d.max*57.3).toFixed(0)).join(' | '):''));
 const fur=W.PH.filter(o=>o.tag=='furn'&&Math.abs(o.y0-Y)<1);ok(fur.length>300,'colliders: '+fur.length);
 // a desk is solid: walk into office 8204's desk from the guest side
 const s=FURN.SEATS.find(s=>s.t=='exec'&&Math.hypot(s.x+1.2,s.z+97)<4);ok(!!s,'8204 exec chair');
 const it=INTER.find(i=>i.label()=='sit down'&&Math.hypot(i.p.x-s.x,i.p.z-s.z)<.1);
 // a bookcase is solid: walk at 8201's from the room (its front at z -78.05)
 q.set({x:-94.0,y:Y,z:-83,yaw:PI,pit:-.3,god:false});q.frames(5);for(let i=0;i<60;i++){keys.KeyW=1;q.frames(1)}keys.KeyW=0;
 ok(Math.abs(P.z-(-78.05-P.r))<.08&&Math.abs(P.x+94)<.1,'the bookcase stops him at z '+P.z.toFixed(2));
 it.use();q.frames(5);ok(P.seat===s&&Math.hypot(P.x-s.x,P.z-s.z)<.01&&Math.abs(cam.position.y-(Y+s.h+2.3))<.2,'sat in the exec chair (eye '+(cam.position.y-Y).toFixed(2)+')');
 for(let i=0;i<30;i++){keys.KeyW=1;q.frames(1)}keys.KeyW=0;ok(P.seat===s,'W does not move him out of the chair');
 keys.ShiftLeft=1;q.frames(2);keys.ShiftLeft=0;q.frames(5);ok(!P.seat&&Math.hypot(P.x-s.x,P.z-s.z)>1.5&&!blockedAt(P.x,P.z,P.y,P.r,5.85),'Shift: up, beside the chair at '+P.x.toFixed(1)+','+P.z.toFixed(1));
 // a workstation chair, a conference chair: sit from the aisle
 for(const t of ['task','conf']){const c=FURN.SEATS.find(c=>c.t==t);const i2=INTER.find(i=>i.label()=='sit down'&&Math.hypot(i.p.x-c.x,i.p.z-c.z)<.1);i2.use();q.frames(3);ok(P.seat===c,'sat in a '+t+' chair');keys.ShiftLeft=1;q.frames(2);keys.ShiftLeft=0;q.frames(3);ok(!P.seat,'stood up')}
 return R.join('\n')})()
