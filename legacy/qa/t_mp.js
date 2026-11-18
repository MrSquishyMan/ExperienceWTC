// multiplayer without the network: messages fed straight in (a guest's pose, a use, a door, the host's elevator state)
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),T_=MP._t;
 T_.as('guest');T_.msg({t:'hi',id:'b',name:'Brother'});const o=T_.others.get('b');ok(!!o,'a player joins');
 q.set({x:0,y:FY(82),z:-15,yaw:0,god:false});T_.msg({t:'p',id:'b',x:2,y:FY(82),z:-20,yaw:1,c:0,g:0});q.frames(30);
 ok(o.fig.g.visible&&Math.hypot(o.fig.g.position.x-2,o.fig.g.position.z+20)<.1,'drawn where he is on 82');
 T_.msg({t:'p',id:'b',x:2,y:FY(78),z:-20,yaw:1,c:0,g:0});q.frames(30);ok(o.fig.g.visible&&!o.fig.tag.visible,'on 78 seen from 82: drawn (the slabs hide him), his name tag not shown through them (the user, 2026-11-15: visible everywhere)');
 const i=INTER.findIndex(x=>x.label()=='pull the fire alarm');const lab=INTER[i].label();T_.msg({t:'use',i});q.frames(3);ok(FA.st.floors.size>0,'his pull station: the alarm in this copy');
 const d=DOORS.findIndex(x=>Math.abs(x.y0-FY(82))<1&&x.tgt==0);T_.msg({t:'door',i:d,yaw:0});q.frames(30);ok(DOORS[d].tgt>0,'his door opens here');
 const S=ELEV.snapshot();S.c[0][0][0]+=0;const c0=ELEV.cars[0],y0=c0.y;S.c[0][0][0]=y0+12;S.c[0][1]=[];ELEV.apply(JSON.parse(JSON.stringify(S)));ok(Math.abs(c0.y-y0-12)<1e-6,'the host\'s car state taken');
 S.c[0][0][0]=y0;ELEV.apply(S);
 T_.msg({t:'bye',id:'b'});ok(!T_.others.has('b'),'he leaves');T_.as(null);
  // the user, 2026-11-15: players drawn everywhere (the lobby too), they collide, and sitting is each player's own
 {T_.as('host');T_.msg({t:'hi',id:'qa2',name:'QA'});T_.msg({t:'p',id:'qa2',x:0,y:FY(1),z:-70,yaw:0,c:0,g:0,s:0});MP.step(.1);const o=T_.others.get('qa2');
  ok(o&&o.fig.g.visible,'another player in the main lobby is drawn');ok(o&&DYN.includes(o.col)&&Math.abs(o.col.cx)<.5,'another player stops you (a collider where he stands)');
  const si=INTER.findIndex(it=>it.local);const was=P.seat;if(si>=0)T_.msg({t:'use',i:si,id:'qa2'});ok(si>=0&&P.seat===was,'another player sitting down does not seat you');
  T_.msg({t:'bye',id:'qa2'});ok(o&&!DYN.includes(o.col),'his collider goes when he leaves');T_.as(null)}
 return R.join('\n')})()
