// round 073: the SERVICE LEVEL (B1) -- a traced floor; the J cars run concourse <-> B1; the cellar stair walks lobby <-> B1; the core cars stop there;
// the corridors connect; FE-5's doors; the power from the substation (LCAL, the emergency panels)
(()=>{const q=__qa,R=[],ok=(c,m)=>R.push((c?'ok   ':'FAIL ')+m),C=id=>ELEV.cars.find(c=>c.id==id),Y=FY(-1),y=()=>q.state().y;try{
 const go=pts=>{let ax=P.x,az=P.z,n=0;   // (every door on the way is opened before setting off: one that swings toward you opens only as far as you leave it room)
  for(const [x,z] of pts){const L=Math.hypot(x-ax,z-az)||1;for(const d of DOORS){if(d.lock||d.tgt>0||Math.abs(d.y0-P.y)>3)continue;const t=Math.max(0,Math.min(1,((d.cx-ax)*(x-ax)+(d.cz-az)*(z-az))/(L*L)));
    if(!d.o.panic&&Math.hypot(ax+(x-ax)*t-d.cx,az+(z-az)*t-d.cz)<2.2){doorAct(d,Math.atan2(-(x-ax),-(z-az)));n++}}ax=x;az=z}if(n)q.frames(60);
  for(const [x,z] of pts){const L=Math.hypot(x-P.x,z-P.z)||1;let m=0;for(const d of DOORS){if(!d.o.panic||d.lock||d.tgt>0||Math.abs(d.y0-P.y)>3)continue;const t=Math.max(0,Math.min(1,((d.cx-P.x)*(x-P.x)+(d.cz-P.z)*(z-P.z))/(L*L)));
    if(Math.hypot(P.x+(x-P.x)*t-d.cx,P.z+(z-P.z)*t-d.cz)<1.5){doorAct(d,P.yaw);m++}}if(m)q.frames(50);   /* (an exit door's closer shuts it after 2.5 s: opened as you come to it) */
   if(!q.tm(x,z))return 'stuck near '+x+','+z+' at '+JSON.stringify(q.state())}return 'ok'};
 for(const d of DOORS)if(d.y0<9){d.tgt=0;d.ang=0;leafPose(d)}
 ok(typeof B1!='undefined'&&B1.Y==-8,'the service level is built at El 294 (y -8)');
 ok(LIGHT.floorsInfo().some(f=>f.Y==Y),'it is a traced floor ('+LIGHT.floorsInfo().length+' floors traced)');
 {const a=LIGHT.at(0,Y+5,15),b=LIGHT.at(-30,Y+5,-60);ok(a[0]>.15&&b[0]>.05,'its corridor and a room are lit by their fixtures ('+a[0].toFixed(2)+' / '+b[0].toFixed(2)+')')}
 for(const id of ['J1','J2','J3','CE 17','CE 6','FE 50']){const c=C(id);ok(!!c&&c.func.includes(-1)&&!!(c.ents[-1]||c.entsR[-1]),id+' stops at the service level')}
 {const s=HALL.find(s=>s.f==1&&Math.abs(s.x-10.5)<.1&&s.z<-100);ok(!!s&&!!s.rings[-1]&&!s.rings[1],'the concourse\'s sub-grade lobby station is DOWN only (the user; Manual 20 fig 2.48)')}
 // ride a J car down from the concourse
 {const c0=C('J2'),e=c0.ents[1],st=HALL.find(s=>s.f==1&&Math.abs(s.x-10.5)<.1&&s.z<-100);q.set({x:e.x,y:8,z:e.z+5,yaw:0,pit:0,god:false});q.frames(3);
  ok(ELEV.hall(st,-1)===true,'the station registers a DOWN call');let n=0,k;while(n<2400&&!(k=ELEV.cars.find(k=>k.grp===c0.grp&&k.at==1&&k.ds=='open'))){q.frames(30);n+=30}
  ok(!!k,'a J car opens at the concourse ('+(k?k.id:'-')+')');
  if(k){const er=k.ents[1];q.set({x:er.x,y:8,z:er.z+4,yaw:0,pit:0,god:false});keys.KeyW=1;q.frames(55);keys.KeyW=0;ok(k.inside,'walks into '+k.id);
   const b=k.btns.find(b=>b.f==-1);ok(!!b,'its panel has a B1 button');if(b){b.inter.use();let m=0;while(m<2400&&!(k.at==-1&&k.ds=='open')){q.frames(30);m+=30}
    ok(k.at==-1&&Math.abs(P.y-Y)<.06&&k.inside,'rides down to the service level (y '+P.y.toFixed(2)+', '+(m/30).toFixed(0)+' s)');
    P.yaw=Math.PI;keys.KeyW=1;q.frames(110);keys.KeyW=0;ok(!k.inside&&Math.abs(P.y-Y)<.06&&P.z>-113,'walks out into the J cars\' lobby at B1 ('+P.x.toFixed(1)+', '+P.z.toFixed(1)+')')}}}
 // from the J cars' lobby through the wall: the north corridor, the north-east corridor, the east hall round FE-5, the main corridor through its east
 // partition's opening, the service corridor north to the alcove and the junction, the unoccupied room, the field offices
 q.set({x:15.3,y:Y+.1,z:-108,yaw:Math.PI,god:false});q.frames(5);
 let r=go([[15.3,-101],[15,-60],[15,-49],[40,-48],[64,-48],[95,-48],[95,-25],[95,0],[72,2],[72,15.75],[60,15.75],[0,15],[0,-19],[-8,-19],[0,-19],[0,-46],[0,-52.5],[8,-52.5]]);
 ok(r=='ok'&&Math.abs(y()-Y)<.1,'walks the J lobby -> north corridor -> north-east corridor -> east hall -> main corridor -> service corridor -> alcove -> the junction ('+r+')');
 r=go([[15,-52.5],[8,-52.5]]);ok(r=='ok','the junction\'s double doors (opening west) to the north corridors -- the user, round 073b ('+r+')');
 r=go([[0,-52.5],[0,-58],[0,-64],[-12,-64],[-40,-60],[-60.5,-66],[-60.5,-78],[-60.5,-66],[-79.5,-66],[-79.5,-76]]);ok(r=='ok','the junction -> the unoccupied room -> the field offices -> the bay -> the fan room ('+r+')');
 // the west: the vestibule, the corridor to the west wall, south to K-1's vestibule; the corridor and the hall south of WTC construction's room
 q.set({x:-40,y:Y+.1,z:15.4,yaw:0,god:false});q.frames(5);
 r=go([[-55,15.4],[-55,3],[-55,-4],[-55,15.4],[-72,15.4],[-90,15.4],[-100.5,15.4],[-100.5,54.5],[-85,54.5],[-76,54.6],[-73.26,53.66],[-68.64,49.84],[-68.7,45.4],[-70.4,43],[-70.4,38.6],[-70.4,43],[-68.7,45.4],[-68.64,49.84],[-73.26,53.66]]);for(const d of DOORS)if(Math.abs(d.y0-Y)<.5&&d.tgt>0&&!d.pair_&&Math.hypot(d.cx+70.95,d.cz-51.75)<2.2){doorAct(d,0);break}q.frames(80);   /* (the pair's leaves stand 3' into the 5'-9" hall when open: shut behind you) */
 if(r=='ok')r=go([[-71.5,55.6],[-67.7,60.2],[-64.1,64.29],[-68.72,68.11],[-73.5,70.5],[-73.5,76.5],[-70.63,79.9],[-76,84],[-70.63,79.9],[-67.09,84.74],[-62,88],[-55,80],[-41.8,76],[-41.8,66],[-20,60],[-.1,55],[-.1,47],[0,30]]);
 ok(r=='ok'&&Math.abs(y()-Y)<.1,'main corridor -> a room under the local lobbies -> the west vestibule -> the west corridor -> the south-west hall -> the pair in the diagonal wall -> P.A. storage, its toilet -> the hall on to the stock room -> the door in the long diagonal -> P.A. storage south, the alcove -> the door by it -> the stock room, through the cage\'s opening -> back by the service corridor\'s south door ('+r+')');
 q.set({x:-25,y:Y+.1,z:75,yaw:0,god:false});q.frames(5);ok(!q.tm(-25,68),'the stock room\'s cage is not walked through');q.set({x:34,y:Y+.1,z:88.3,yaw:0,god:false});q.frames(5);ok(!q.tm(34,82),'nor the cages east');
 q.set({x:0,y:Y+.1,z:47.4,yaw:0,god:false});q.frames(5);r=go([[8,47.4],[1,47.4],[-.1,54],[-.1,61.75],[10,61.75],[21.2,61.75],[21.2,54],[36,54],[36,80],[39.4,83],[39.4,89.9],[53,89.9],[60,88.3],[75.3,88.3],[75.3,76],[75.3,60],[75.3,48],[75.5,40],[75.5,48],[75.3,60],[85,60],[85.35,45],[85.65,30],[85.65,25],[85.65,18],[72,18]]);
 ok(r=='ok'&&Math.abs(y()-Y)<.1,'the room east of the service corridor; the stock rooms east -> the south-east corridor -> the fire alarm room -> the lobby -> the vestibule -> the east hall ('+r+')');
 // the cellar stair: B1 up to the lobby
 q.set({x:0,y:Y+.1,z:-7.5,yaw:0,god:false});q.frames(5);
 r=go([[5.2,-7.5],[5.6,-12.6],[5.6,-18],[5.6,-21.5],[9.9,-21.5],[9.9,-18],[9.9,-13.6],[9.9,-11.6],[5.6,-11.6],[5.6,-18],[5.6,-21.5],[9.9,-21.5],[9.9,-18],[9.9,-13.6],[9.9,-11.4]]);
 ok(r=='ok'&&Math.abs(y()-8)<.2,'cellar stair #3: from its door on the service corridor up four flights to the lobby\'s landing ('+r+', y '+y().toFixed(2)+')');
 r=go([[5.6,-11.6],[5.6,-18]]);ok(r=='ok'&&y()>10,'and on up stair B from there ('+r+', y '+y().toFixed(2)+')');
 // stairs K-1 / J-4: their first flights
 q.set({x:-100.5,y:Y+.1,z:58,yaw:0,god:false});q.frames(5);r=go([[-100.5,64.9],[-116.05,64.9],[-116.05,71.8],[-116.05,77.5],[-116.5,80.3],[-107.3,80.3],[-107.3,70.4],[-111.6,70.4],[-111.6,80.3]]);ok(r=='ok'&&Math.abs(y()-(Y+8))<.2,'stair K-1 (the user\'s marked-up plan): the west corridor -> the corridor through the wall -> the vestibule (a door north, a door south) -> the hall -> two flights up from the south ('+r+', y '+y().toFixed(2)+')');
 q.set({x:-116.5,y:Y+.1,z:80.3,yaw:0,god:false});q.frames(5);ok(!q.tm(-111.6,76.5),'the space under K-1\'s return flight is railed off');q.set({x:-116.5,y:Y+.1,z:80.3,yaw:0,god:false});q.frames(3);r=go([[-119.1,84],[-119.1,100]]);ok(r=='ok','the corridor on south from the hall ('+r+')');
 q.set({x:60,y:Y+.1,z:-100.45,yaw:0,god:false});q.frames(5);r=go([[69,-100.45],[73.5,-100.45],[78,-101.1],[88.2,-101.1],[88.2,-96.7],[78,-96.7]]);ok(r=='ok'&&Math.abs(y()-(Y+8))<.2,'stair J-4: the north corridor\'s east end -> its door -> two flights up ('+r+', y '+y().toFixed(2)+')');
 // a core car from B1
 {const c=C('CE 17'),s=HALL.find(s=>s.f==-1&&Math.abs(s.x+5.75)<.1&&s.z<-20);ok(!!s&&ELEV.hall(s,1)===true,'CE 17\'s station in the alcove registers a call');let n=0;while(n<3600&&!(c.at==-1&&c.ds=='open')){q.frames(30);n+=30}ok(c.at==-1&&c.ds=='open','CE 17 comes down to B1 and opens ('+(n/30).toFixed(0)+' s)')}
 {const s=HALL.find(s=>s.f==-1&&Math.abs(s.x-14.35)<.1);ok(!!s&&!!s.virt&&ELEV.hall(s,1)===true,'FE 48 / CE 5\'s shared station at B1 calls a readout car')}
 // FE-5
 {const st=B1.fe5;q.set({x:82.4,y:Y+.1,z:-4,yaw:0,god:false});q.frames(5);ok(!q.tm(82.4,-14),'FE-5: its doors shut stop you');q.set({x:82.4,y:Y+.1,z:-4,yaw:0,god:false});st.t=1;q.frames(120);ok(st.a==1&&q.tm(82.4,-14)&&Math.abs(y()-Y)<.1,'FE-5: the bi-parting doors open; you walk onto the car');st.t=0;q.frames(120)}
 // locked doors
 {const d=DOORS.find(d=>d.lock&&/TRUCK/.test(d.lock));ok(DOORS.filter(d=>d.lock).length>=20,'the pits\' and closets\' doors on the corridors are kept locked ('+DOORS.filter(d=>d.lock).length+' leaves)');ok(!!d,'the truck dock\'s doors in the east wall are kept locked ('+(d&&d.lock)+')');if(d){doorAct(d,0);ok(!(d.tgt>0),'a locked door does not open')}}
 // the power
 {const C_=POWER.C,up=id=>{const r=[];for(let c=C_[id];c;c=C_[c.parent])r.push(c.id);return r};
  ok(up('lpcsla:1').join('>')=='lpcsla:1>lpcsla>lcal:5>lcal>spal:L4>spal>sspa','LPC-SLA is fed F-LCAL-5 <- LCAL <- F-SPAL-4 <- SPAL <- SS-PA (E-A-72 / E-A-89)');
  ok(up('f2sw600').includes('lcal:16')&&up('lpc1a').includes('lcal:5'),'the lobby\'s 600A switch is on F-LCAL-16, LP-C1A on F-LCAL-5');
  ok(up('erpc1a:7').join('>')=='erpc1a:7>erpc1a>epcsla:1>epcsla>atssla','ERPC-1A is fed from the emergency power center EPC-SLA through ATS-SLA');
  ok(up('erpc4a:2').includes('epcsla')&&up('erpcsl5a:3').includes('epcsla')&&up('emr').includes('epcsla'),'the stairs\' emergency panels (ERPC-4A, ERPC-SL5A) and the lobby\'s emergency riser are on EPC-SLA');
  ok(C_['lpe2mla:17'].label=='SPARE'&&!C_.f2exit,'round 072c\'s borrowed spares are spares again');
  const a0=LIGHT.at(-20,Y+5,15)[0];POWER.toggle('spal:L4');LIGHT.settle();const a1=LIGHT.at(-20,Y+5,15)[0];ok(a1<a0*.75&&a1>.03,'F-SPAL-4 off: the main corridor falls to its emergency fixtures ('+a0.toFixed(2)+' -> '+a1.toFixed(2)+')');
  ok(!POWER.live('lpc2mla:1')||!POWER.fed('f2sw600'),'... and the lobby\'s panels lose their feed');POWER.toggle('epcsla');LIGHT.settle();const a2=LIGHT.at(-20,Y+5,15)[0];ok(a2<a1*.7&&a2<.13,'EPC-SLA off too: dark ('+a2.toFixed(3)+')');
  POWER.toggle('epcsla');POWER.toggle('spal:L4');LIGHT.settle();ok(Math.abs(LIGHT.at(-20,Y+5,15)[0]-a0)<.02,'both back: as before');if(typeof B1X!='undefined')B1X.sync()}
 ok(where(0,Y+1,15).startsWith('Service Level'),'the location reads "'+where(0,Y+1,15)+'"');
}catch(e){R.push('FAIL '+e.stack)}return R.join('\n')})()
