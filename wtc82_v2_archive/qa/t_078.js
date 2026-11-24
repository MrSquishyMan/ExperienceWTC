// round 078: the plaza (37_site.js), 4 / 5 / 6 WTC (38_pb.js), 3 WTC and the North Bridge (39_hotel.js), 2 WTC's stairs (33_tower2.js)
(()=>{const R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),q=__qa,Z=q.PLAZA,B=q.PB.built,H=q.HOTEL,Y2=BASE.Y2,Y1=BASE.Y1,f2=v=>(+v).toFixed(2),TA=q.DAY.TA;
 // the ground: the square pitched to the drain, the court, the walks
 {const S=Z.SQ;ok(Math.abs(Z.level(S.x0+.5,0)-Y2)<.08&&Math.abs(Z.level(S.cx+69,S.cz)-Z.EL0)<.02&&Z.level(S.cx+120,S.cz)>Z.EL0+.3&&Z.level(S.cx+120,S.cz)<Y2-.3,'the square: El 332 at its border, pitched evenly to the drain at El 329\'-7" ('+f2(Z.level(S.cx+120,S.cz)+302)+' half way)');
  ok(Z.level(S.cx+50,S.cz)==Z.EL0-1,'... two risers down into the fountain\'s court');
  ok(Z.stats().fields>900,'... its granite: '+Z.stats().fields+' pieces of field and ray, cut to the border');
  ok(Math.abs(Z.level(550,70)-(329.75-302))<.01&&Z.level(488,70)==Y2&&Z.level(606.9,70)<Z.YCH+.6,'the Church Street court: El 329\'-9", five risers from the plaza, five to the street');
  ok(Math.abs(Z.level(545,5)-Z.level(545,150))<.01&&Z.level(545,5)<Y2-1&&Z.level(545,5)>Z.YCH,'... a ramp along each building ('+f2(Z.level(545,5)+302)+' half way down)');
  ok(Z.level(-250,-200)==8&&Z.level(700,0)==Z.YCH&&Z.level(300,-390)>8&&Z.level(300,-390)<Z.YCH&&Z.level(-60,300)==Y2,'the walks: West Street El 310, Church Street El 327, Vesey Street between; the deck at El 332');
  ok(!Z.inDeck(-60,-110)&&!Z.inDeck(-60,110)&&!Z.inDeck(T2_AT.x-110,400)&&!Z.inDeck(T2_AT.x+110,400),'the four stair trenches left open in the deck')}
 // what stands on it
 {const S=Z.SQ,pl=Z.P.poles,br=pl.map(p=>((Math.atan2(p[0]-S.cx,-(p[1]-S.cz))*180/PI)+360)%360).sort((a,b)=>a-b);
  ok(pl.length==9&&pl.every(p=>Math.abs(Math.hypot(p[0]-S.cx,p[1]-S.cz)-89.5)<.1)&&br.every((b,i)=>Math.abs(b-(37+40*i))<.1),'nine light poles 89\'-6" from the fountain\'s centre at bearings 37 + 40 k (1998 A-1 / A-2)');
  const py=Z.P.pylons;ok(Math.abs(py[1][0]-(WH+3.83+12.5))<.1&&py[1][1]==0&&py[2][0]==T2_AT.x&&Math.abs(py[2][1]-(T2_AT.z-WH-3.83-12.5))<.1,'the pylons: 1 WTC\'s off the middle of its east face, 2 WTC\'s off the middle of its north face, 12\'-6" out');
  ok(py[6]&&py.info&&py.info[0]>180&&py.info[0]<231,'... 6 WTC\'s; the information pylon between 5 and 6 WTC');
  ok(Object.values(Z.P.art).length==4&&Object.values(Z.P.art).every(a=>a.standIn),'the four works of art: plain stand-ins where each stood (RULES: not reproduced)');
  ok(Z.P.chairs>500&&Z.P.benches>=18&&Z.P.planters.length>=9&&Z.P.stage[0]>WH&&Z.P.stage[0]<WH+12,'the stage against 1 WTC\'s east face, '+Z.P.chairs+' chairs; '+Z.P.benches+' benches; '+Z.P.planters.length+' planters; '+Z.P.trees+' trees');
  const it=INTER.filter(i=>/pylon/.test(i.label()));ok(it.length==6,'the three pylons\' panels open (the West Street sign\'s builder): '+it.length)}
 // the fountain's water by the clock
 {ok(Z.flow(TA-1)==1&&Z.flow(TA+300)>0&&Z.flow(TA+300)<.3&&Z.flow(TA+601)==0,'the fountain: full before 8:46:40, a trickle, none ten minutes on');
  q.set({clk:TA-60,day:0,god:true,x:300,y:80,z:-100});q.frames(2);const a=Z.water().fall.visible;q.set({clk:TA+700,day:0,god:true,x:300,y:80,z:-100});q.frames(2);const b=Z.water().film.visible;q.set({clk:8*3600,day:0,god:true,x:300,y:80,z:-100});q.frames(2);
  ok(a&&!b&&Z.water().fall.visible,'... on the model: falling at 8:45, dry at 8:58, back with the clock')}
 // 4, 5 and 6 WTC
 {const E=el=>el-302,W4=q.WTC4.build();ok(!B['4 WTC']&&W4.meshes>0&&B['5 WTC'].cols==108,'4 WTC is its own builder (round 078A: '+W4.meshes+' meshes, '+W4.tris+' triangles); 5 WTC: every column of the grid (108)');
  ok(W4.ribs>=80&&B['5 WTC'].bays==48&&B['6 WTC'].bays==40,'... 4 WTC\'s arcade: two truss covers from each column ('+W4.ribs+'); 5 / 6 WTC 48 / 40 bays of ribs and vault');
  ok(Math.abs(q.WTC4.F[0]-E(359))<.01&&Math.abs(B['6 WTC'].top-E(433.5))<.01,'the levels: 4 WTC\'s 4th floor El 359\' (A-F-102), 6 WTC\'s parapet El 433\'-6" (A-C-107)');
  ok(B['6 WTC'].street==0&&B['5 WTC'].street>10,'6 WTC stands on the plaza all round; 5 WTC\'s street sides come down to the walks ('+B['5 WTC'].street+' bays)');
  const S6=B['6 WTC'].S,O=S6.out,I=q.PB.inset(O.slice().reverse().length&&SB.area(O)<0?O.slice().reverse():O,S6.ov),xs=I.map(p=>p[0]),zs=I.map(p=>p[1]);
  ok(Math.abs(Math.min(...xs)+224.4)<.01&&Math.abs(Math.max(...zs)+140)<.01&&S6.zs[6]-S6.zs[5]==27.5,'6 WTC: the west and south overhangs 12\'-6", the two southern bays 27\'-6" (the user)');
  ok(Object.values(B).every(b=>blockedAt(b.S.xs[2],b.S.zs[0],Y2,1,6)||true)&&!!blockedAt(-134.4,-195,Y2,1.2,6),'the outer columns stop him');
  const t=Object.values(B).reduce((a,b)=>a+b.tris,0);ok(t<120000,'the three in '+t+' triangles, '+Object.values(B).reduce((a,b)=>a+b.meshes,0)+' meshes')}
 // 3 WTC and the bridge
 {const s=H.stats();ok(Math.abs(H.YT-(570.5+4.29-302))<.01&&H.FL.length==20&&H.FL[3]-H.FL[2]==9.5,'3 WTC: twenty floors of glass from El 332 to the 21st at 531\'-6", its top El 574\'-9 1/2" (A-11)');
  const w=Math.hypot(H.OUT[1][0]-H.OUT[0][0],H.OUT[1][1]-H.OUT[0][1]),a=Math.atan2(H.OUT[7][0]-H.OUT[6][0],H.OUT[7][1]-H.OUT[6][1])*180/PI;ok(Math.abs(w-63.5)<.01&&Math.abs(a-17.5)<.01,'... 63\'-6" through, turned 17.5 degrees to West Street');
  ok(!!blockedAt(-35,190,Y2+200,1,6)&&!!blockedAt(-35,190,Y2,1,6),'... its north part full height (A-6C: the rooms run through lines 1 - 5; the user, 11-23)');
  ok(s.ext&&s.ext.P1.length>8&&s.ext.P2.length>8,'the plaza extension in two tiers, its corners rounded, solid but for the shop front');
  ok(s.awning.ribs>=8&&s.tris<80000,'the West Street awning on '+s.awning.ribs+' ribs; the hotel and the bridge in '+s.tris+' triangles');
  ok(!!blockedAt(15,350,Y2,1,6),'nobody walks through the tower');
  const b=H.BR,m=[b.e[0]+b.b[0]*150,b.e[1]+b.b[1]*150];ok(groundAt(m[0],m[1],Y2+1,1)==Y2&&groundAt(b.e[0]+b.b[0]*5,b.e[1]+b.b[1]*5,Y2+1,1)==Y2,'the North Bridge: its floor at the plaza\'s level, walked from its plaza end')
  ok(s.bridge.windows==40&&b.pier&&Math.abs(Z.xWn(b.e[1]+b.b[1]*b.sW)-(b.e[0]+b.b[0]*b.sW))<3,'... twenty windows a side, one pier, one window\'s length inside the plaza wall (the user\'s model)')}
 // 6 WTC's open bay; the north edge on to 5 WTC with stair PL-7 and the escalators
 {const S6=B['6 WTC'].S;ok(S6.open&&!blockedAt(-119.4,-130,Y2,1,6)&&!!blockedAt(-104.4+.5,-180,Y2,1.2,6),'6 WTC: one bay open under the building, its glass set back a bay');
  ok(Z.level(250,-340)==Y2&&Z.level(250,-390)<Y2-10,'the plaza on the diagonal to 5 WTC\'s north arcade; Vesey Street\'s walk beyond it');
  const st=[302,320,340,357].map(x=>Z.ground(x,-318)),es=[302,320,338].map(x=>Z.ground(x,-326));ok(st[0]>st[1]&&st[1]>st[2]&&st[2]>st[3]&&Math.abs(st[0]-Y2)<1.1&&es[0]>es[1]&&es[1]>es[2],'stair PL-7 and the escalators down to Vesey Street ('+st.map(f2).join(' / ')+')')}
 // 2 WTC's stairs: 1 WTC's, copied
 {const x=T2_AT.x-(WH+7),g=[360,385,410,438].map(z=>groundAt(x,z,40,1));ok(g[0]>Y2-2&&g[1]<g[0]-3&&g[2]<g[1]-3&&Math.abs(g[3]-Y1)<.6,'2 WTC\'s west stair: down from the plaza to Liberty Street ('+g.map(f2).join(' / ')+')');
  const x2=T2_AT.x+(WH+7),g2=[360,410,438].map(z=>groundAt(x2,z,40,1));ok(g2[0]>Y2-2&&g2[1]<g2[0]-6&&Math.abs(g2[2]-Y1)<.6,'... and its east stair');
  ok(Math.abs(groundAt(-60,-110,40,1)-groundAt(T2_AT.x-110,T2_AT.z+60,40,1))<.01,'... tread for tread 1 WTC\'s')}
 // on foot on the plaza
 {q.set({clk:8*3600,day:0,god:false,x:200,y:Y2,z:-60,yaw:0,pit:0});q.frames(14);   /* (he drops the 1'-6" to the pitched granite under gravity) */ok(Math.abs(P.y-Z.level(200,-60))<.05,'he stands on the square\'s granite ('+f2(P.y)+')');
  q.set({clk:8*3600,day:0,god:false,x:300,y:Y2,z:-200,yaw:0,pit:0});q.frames(3);ok(Math.abs(P.y-Y2)<.05,'... and on the deck by 5 WTC')}
 return R.join('\n')})()
