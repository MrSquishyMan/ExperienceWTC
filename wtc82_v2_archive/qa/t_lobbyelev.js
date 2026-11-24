// phase 3: the lobby's elevators -- the cars the model runs (shuttles PE 12-16 / 18-23, CE 17, CE 6, FE 50) stop at 1; a shuttle's lobby entrance is its REAR one
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),C=id=>ELEV.cars.find(c=>c.id==id);
 for(const id of ['PE 12','PE 13','PE 14','PE 15','PE 16','PE 18','PE 19','PE 20','PE 21','PE 22','PE 23']){const c=C(id);if(!(c&&c.func.includes(1)&&c.entsR[1]&&!c.ents[1]&&c.panelsR&&c.panelsR.length)){ok(false,id+': lobby stop through its rear entrance');break}if(id=='PE 23')ok(true,'the eleven shuttles stop at 1 through their rear entrances')}
 ok(C('CE 17').ents[1]&&C('CE 17').entsR[1],'CE 17: its front entrance in the service room and its rear one on the lobby\'s north face');
 ok(C('CE 6').ents[1]&&C('CE 6').entsR[1],'CE 6: its front entrance on the corridor and its rear one on the lobby\'s south face');ok(C('FE 50').ents[1]&&C('FE 50').func[0]==-1&&C('FE 50').func[1]==1,'FE 50: its entrance on the corridor (B1 below it)');
 const loc=HALL.filter(s=>s.f==1&&Math.abs(s.z)<10&&Math.abs(s.x)>20)[0];ok(loc&&ELEV.hall(loc,1)===false,'a local bank\'s station calls nothing yet (its cars\' floors are not built)');
 // call a shuttle at the lobby, board through the rear doors, ride to 78, walk out of the front
 const c0=C('PE 14'),e=c0.entsR[1],st=HALL.filter(s=>s.f==1).sort((a,b)=>Math.hypot(a.x-e.x,a.z-e.z)-Math.hypot(b.x-e.x,b.z-e.z))[0];q.set({x:e.x,y:8,z:e.z-6,yaw:Math.PI,pit:0,god:false});q.frames(3);
 ok(ELEV.hall(st,1)===true,'the express bay\'s station registers the call');let n=0,k;while(n<2400&&!(k=ELEV.cars.find(k=>k.grp===c0.grp&&k.at==1&&k.ds=='open'))){q.frames(30);n+=30}
 ok(!!k,'a shuttle lands at 1 and opens ('+(k?k.id:'-')+', '+(n/30).toFixed(0)+' s)');
 if(k){const er=k.entsR[1];ok(er.open>.95&&k.panels.every(p=>Math.abs(p.m.position.x-p.x0)<.01),'its rear doors and the lobby\'s open; its front doors stay shut');
  q.set({x:er.x,y:8,z:er.z-4,yaw:Math.PI,pit:0,god:false});keys.KeyW=1;q.frames(50);keys.KeyW=0;ok(k.inside&&Math.abs(P.y-8)<.05,'walks in over the sill ('+P.z.toFixed(1)+')');
  k.btns.find(b=>b.f==78).inter.use();let m=0;while(m<2400&&!(k.at==78&&k.ds=='open')){q.frames(30);m+=30}
  ok(k.at==78&&Math.abs(P.y-FY(78))<.05&&k.inside,'rides to 78 with the car ('+(m/30).toFixed(0)+' s; y '+P.y.toFixed(1)+')');
  ok(k.panels.some(p=>Math.abs(p.m.position.x-p.x0)>1)&&k.panelsR.every(p=>Math.abs(p.m.position.x-p.x0)<.01),'at 78 the front doors open, the rear ones stay shut');
  P.yaw=Math.PI;keys.KeyW=1;q.frames(120);keys.KeyW=0;ok(!k.inside&&Math.abs(P.y-FY(78))<.05&&P.z>-24,'walks out onto the sky lobby ('+P.z.toFixed(1)+')')}
 // the lobby's escalators (concourse <-> plaza level): ride up, ride down; STOP and the key
 {const un=(f,n)=>{let i=0;while(i<n&&!f()){q.frames(10);i+=10}return i<n?i:0};
  for(const [u,f0,f1] of [[ESC.U[4],1,2],[ESC.U[5],2,1]]){const t0=u.dir<0?u.T+3.4:-3.4;q.set({x:u.xc,y:FY(f0),z:u.zl+u.e*t0,yaw:u.dir>0?0:Math.PI,pit:0,god:false});q.frames(2);
   P.yaw=Math.atan2(0,-(u.dir*u.e));keys.KeyW=1;q.frames(40);keys.KeyW=0;const n=un(()=>Math.abs(q.state().y-FY(f1))<.05&&Math.abs((q.state().z-u.zl)*u.e-(u.dir<0?-2.6:u.T+2.6))<3.5,1500);
   ok(n>0,'lobby escalator x '+u.xc+': rode '+f0+' -> '+f1+' ('+(n/30).toFixed(1)+' s; y '+q.state().y.toFixed(2)+')')}
  q.set({x:78.7,y:8,z:6,yaw:0,pit:0,god:false});q.frames(3);ok(ESC.U[4].sg.visible&&ESC.U[5].sg.visible&&ESC.U[4].bufs[0].P_.some(v=>v!==0),'from the lobby floor the escalators\' steps are drawn (round 069: they were hidden with the band over the base)');
  const u=ESC.U[4],INTER=q.INTER,st=INTER.find(i=>/STOP button/.test(i.label())&&Math.abs(Math.abs(i.p.x-u.xc)-1.5)<.05&&i.p.y<40);ok(!!st,'the lobby escalators have their STOP buttons');
  if(st){st.use();q.frames(300);const s0=u.s;q.frames(30);ok(!u.run&&Math.abs(u.s-s0)<.01,'STOP: the lobby escalator coasts to a stop');
   const k=INTER.find(i=>/escalator key/.test(i.label())&&Math.abs(Math.abs(i.p.x-u.xc)-1.5)<.05&&i.p.y<40);k.use();q.frames(90);ok(u.run&&Math.abs(u.v)>1,'key: running again up')}}
 q.set(S0);q.frames(2);return R.join('\n')})()
