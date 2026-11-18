// round 072 / 072a: the carport, the start, the plaza stairs' gates
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),S0=q.state(),it=s=>INTER.filter(i=>{try{return i.label().startsWith(s)}catch(e){return false}});
 ok(Math.abs(START.x+109)<.01&&START.y==8&&dateTxt()=='Tuesday, September 11, 2001'&&document.getElementById('date').textContent.length>0,'the start: under the carport, '+dateTxt());
 {const c0=clk,d0=clkDay;clkAdd(86400-c0+60);ok(dateTxt()=='Wednesday, September 12, 2001','past midnight the date reads '+dateTxt());clkAdd(-3*86400);ok(dateTxt()=='Sunday, September 9, 2001','dragged back: '+dateTxt());clkAdd(3*86400-(86400-c0+60));ok(Math.abs(clk-c0)<.01&&clkDay==d0,'and back')}
 const pots=q.W.PH.filter(o=>o.tag=='planter'&&Math.abs(o.hx-2.75)<.01);ok(pots.length==21,'21 tubs along the walk\'s curb ('+pots.length+')');
 ok(pots.every(o=>!CARPORT.DRV.some((p,i)=>{const b=CARPORT.DRV[(i+1)%CARPORT.DRV.length],dx=b[0]-p[0],dz=b[1]-p[1],t=Math.max(0,Math.min(1,((o.cx-p[0])*dx+(o.cz-p[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]+t*dx-o.cx,p[1]+t*dz-o.cz)<3})),'none of them on the drive');
 // walking: off the walk onto the drive (7" down), the island's planting stops you, a post stops you
 q.set({x:-118,y:8,z:5,yaw:Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(60);keys.KeyW=0;ok(Math.abs(q.state().y-(8-7/12))<.06&&q.state().x<-124,'you step down onto the drive (y '+q.state().y.toFixed(2)+')');
 keys.KeyW=1;q.frames(200);keys.KeyW=0;ok(q.state().x>-151.5,'the island\'s planting stops you (x '+q.state().x.toFixed(1)+')');
 q.set({x:-140,y:8-7/12,z:10,yaw:Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(120);keys.KeyW=0;ok(q.state().x>-148.2,'a canopy post stops you (x '+q.state().x.toFixed(1)+')');
 // the sign's panels
 const sp=it('open the sign');ok(sp.length==2,'the sign: two panels to open');sp[0].use();q.frames(120);ok(CARPORT.SIGN.open[0]>.99&&it('close the sign').length==1,'a panel opens onto its tubes');it('close the sign')[0].use();q.frames(120);ok(CARPORT.SIGN.open[0]==0,'and closes');
 // the stair gates
 const gt=it('draw the stair gate across');ok(gt.length==2,'a gate at the foot of each plaza stair');
 q.set({x:-103,y:8,z:-111,yaw:-Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(120);keys.KeyW=0;const up=q.state().y;ok(up>9.5,'gate folded: you climb the north stair (y '+up.toFixed(1)+')');
 for(const g of gt)g.use();q.frames(140);q.set({x:-103,y:8,z:-111,yaw:-Math.PI/2,pit:0,god:false});q.frames(3);keys.KeyW=1;q.frames(120);keys.KeyW=0;ok(q.state().y<8.2&&q.state().x<-98,'gate drawn across: it stops you (x '+q.state().x.toFixed(1)+')');
 for(const g of it('fold the stair gate back'))g.use();q.frames(140);
 q.set(S0);q.frames(2);return R.join('\n')})()
